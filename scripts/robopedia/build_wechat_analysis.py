#!/usr/bin/env python3
"""Analyze local WeChat payment bills/proofs and cross-source education discounts.

Privacy rules:
  - Output ONLY inside gitignored .robopedia/wechat_analysis.json.
  - Never read or output personal ID card numbers (PDF header text is never extracted).
  - Mask bank card last-4 digits in payment method strings.
  - Personal transfers are only counted as confirmed robotics spend when the remark/product
    explicitly states a hardware/model token (never just because of counterparty nickname).
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sqlite3
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from build_taobao_dataset import classify_item, load_robowiki_parts, make_description, parse_money

JD_ORDER_XLSX = Path("D:/Work/P06_开票与报销/10月/01_已报销_第一批/京东订单付款明细_20261108.xlsx")


def wechat_file_dirs() -> list[Path]:
    dirs: list[Path] = []
    env_dir = os.environ.get("NEC_WECHAT_FILE_DIR")
    if env_dir and Path(env_dir).is_dir():
        dirs.append(Path(env_dir))
    roots: list[Path] = []
    for var in ("OneDrive", "OneDriveCommercial", "OneDriveConsumer"):
        if os.environ.get(var):
            roots.append(Path(os.environ[var]) / "xwechat_files")
    roots.extend([Path.home() / "OneDrive" / "xwechat_files", Path("D:/OneDrive/xwechat_files")])
    for root in roots:
        if root.is_dir():
            for d in sorted(root.glob("wxid_*/msg/file")):
                if d.is_dir() and d not in dirs:
                    dirs.append(d)
    return dirs


def iter_wx_files(relative_glob: str) -> list[Path]:
    found: list[Path] = []
    for base in wechat_file_dirs():
        found.extend(p for p in base.glob(relative_glob) if p.is_file())
    return sorted(set(found), key=lambda p: p.stat().st_mtime, reverse=True)


def finflow_bill_files() -> list[Path]:
    finflow = Path(os.environ.get("NEC_FINFLOW_DIR", "D:/Project_env/FinFlow"))
    if not finflow.is_dir():
        return []
    return sorted(finflow.glob("微信支付账单流水文件*.xlsx"), key=lambda p: p.stat().st_mtime)

GROUP_LABELS: dict[str, str] = {
    "mechanical": "机械结构/传动/加工",
    "hardware": "硬件电子/电源/电调",
    "embedded": "嵌入式/主控/通信",
    "vision": "视觉/雷达/传感",
    "equipment": "工具/仪器/加工设备",
}

AI_SUB_RX = re.compile(r"AiCodeWith|Kimi\s*Vip|月之暗面|零七科技.*充值|OpenAI|ChatGPT|Claude\s*Pro|Cursor.*订阅|GitHub\s*Copilot", re.I)

STRONG_TRANSFER_RX = re.compile(
    r"(?<![A-Z0-9])(?:3508|2006|6020)(?![A-Z0-9])|电机|马达|电调|舵机|减速器|气缸|电磁阀|轴承|联轴器|丝杆|导轨|"
    r"M\d+\s*[xX×*]\s*\d+|铝方管|铝型材|玻纤板|FR4|螺丝|螺母|法兰|初号机|BOM|加工费|打样|PCB|开发板|STM32|"
    r"单片机|编码器|激光雷达|机械臂|夹爪|减速电机|关节|电池组|焊台|万用表",
    re.I,
)

PENDING_TRANSFER_RX = re.compile(r"NEC|报销|预付款|备付|机械|硬件|物料|采购", re.I)

WEAK_SUB_TO_GROUP: list[tuple[str, str]] = [
    ("hardware", r"电调|电池|电源|充电器|传感器|电流|电压"),
    ("embedded", r"开发板|STM32|单片机|主控|模块|通信|CAN"),
    ("vision", r"相机|视觉|雷达|摄像头"),
    ("equipment", r"焊台|电烙铁|万用表|斜切机|手电钻|扳手"),
    ("mechanical", r"铝|丝杆|轴承|气缸|机械|加工|螺丝|夹爪|底盘|支架|齿轮"),
]


def mask_payment_method(s: str | None) -> str:
    if not s:
        return ""
    return re.sub(r"[（(]\d{4}[)）]", "(****)", str(s))


def parse_partial_refund(status: str, amount: float) -> tuple[float, str]:
    """Return (netAmount, refundStatusLabel) from WeChat status string."""
    st = status or ""
    if "已全额退款" in st or "对方已退还" in st or "已退还" in st:
        return 0.0, "全额退款"
    m = re.search(r"已退款[¥(￥]?\s*([\d.]+)", st)
    if m:
        r = float(m.group(1))
        return round(max(0.0, amount - r), 2), f"部分退款 ¥{r:g}"
    return round(amount, 2), "无退款"


def parse_bill_xlsx(path: Path) -> list[dict[str, Any]]:
    import openpyxl
    wb = openpyxl.load_workbook(str(path), data_only=True)
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    hi = next(i for i, r in enumerate(rows) if r and str(r[0] or "") == "交易时间")
    hdr = rows[hi]
    out: list[dict[str, Any]] = []
    for r in rows[hi + 1:]:
        if not r or not r[0]:
            continue
        d = dict(zip(hdr, r))
        t_time = str(d.get("交易时间") or "")
        amt = parse_money(d.get("金额(元)")) or 0.0
        out.append({
            "tradeNo": str(d.get("交易单号") or "").strip(),
            "tradeTime": t_time[:19],
            "day": t_time[:10],
            "month": t_time[:7],
            "tradeType": str(d.get("交易类型") or ""),
            "counterparty": str(d.get("交易对方") or ""),
            "product": str(d.get("商品") or ""),
            "direction": str(d.get("收/支") or ""),
            "amountCny": round(amt, 2),
            "payMethod": mask_payment_method(d.get("支付方式")),
            "status": str(d.get("当前状态") or ""),
            "remark": str(d.get("备注") or "") if d.get("备注") not in ("/", None) else "",
            "merchantNo": str(d.get("商户单号") or ""),
            "sourceKind": "xlsx-bill",
        })
    return out


def parse_proof_pdf(path: Path) -> list[dict[str, Any]]:
    import pdfplumber
    out: list[dict[str, Any]] = []
    date_rx = re.compile(r"^\d{4}-\d{2}-\d{2}$")
    with pdfplumber.open(str(path)) as pdf:
        for page in pdf.pages:
            # Only table extraction (never page header text containing personal ID number)
            tables = page.extract_tables()
            for tbl in tables:
                for row in tbl or []:
                    if not row or len(row) < 7:
                        continue
                    t_cell = (row[1] or "").replace("\n", " ").strip()
                    day = t_cell[:10]
                    if not date_rx.match(day):
                        continue
                    t_no = re.sub(r"\s+", "", row[0] or "")
                    t_type = re.sub(r"\s+", "", row[2] or "")
                    direction = (row[3] or "").strip()
                    amt = parse_money(row[5]) or 0.0
                    cp = re.sub(r"\s+", "", row[6] or "")
                    out.append({
                        "tradeNo": t_no,
                        "tradeTime": t_cell[:19],
                        "day": day,
                        "month": day[:7],
                        "tradeType": t_type,
                        "counterparty": cp,
                        "product": "",
                        "direction": direction,
                        "amountCny": round(amt, 2),
                        "payMethod": mask_payment_method(row[4] or ""),
                        "status": "证明明细行",
                        "remark": "",
                        "merchantNo": re.sub(r"\s+", "", row[7] or "") if len(row) > 7 and row[7] else "",
                        "sourceKind": "pdf-proof",
                    })
    return out


def merge_transactions(sources: list[tuple[str, list[dict[str, Any]]]]) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Merge deduped by tradeNo; XLSX rows preferred over PDF rows (XLSX has 商品/备注/refund status)."""
    by_no: dict[str, dict[str, Any]] = {}
    source_stats = []
    for label, rows in sources:
        source_stats.append({"label": label, "rawRows": len(rows)})
        for r in rows:
            key = r["tradeNo"] if r["tradeNo"] and r["tradeNo"] != "/" else f"{r['tradeTime']}|{r['amountCny']}|{r['tradeType']}|{r['counterparty']}"
            prev = by_no.get(key)
            if prev is None:
                r2 = dict(r)
                r2["sourceLabels"] = [label]
                by_no[key] = r2
            else:
                # prefer row richer in product/remark (XLSX beats PDF)
                prev_score = len(prev.get("product", "")) + len(prev.get("remark", "")) + (10 if prev["sourceKind"] == "xlsx-bill" else 0)
                new_score = len(r.get("product", "")) + len(r.get("remark", "")) + (10 if r["sourceKind"] == "xlsx-bill" else 0)
                label_list = prev["sourceLabels"] if label in prev["sourceLabels"] else prev["sourceLabels"] + [label]
                if new_score > prev_score:
                    r2 = dict(r)
                    r2["sourceLabels"] = label_list
                    by_no[key] = r2
                else:
                    prev["sourceLabels"] = label_list

    merged = sorted(by_no.values(), key=lambda x: x["tradeTime"], reverse=True)
    return merged, source_stats


def load_jd_order_items(path: Path) -> dict[str, list[str]]:
    if not path.exists():
        return {}
    try:
        import openpyxl
        wb = openpyxl.load_workbook(str(path), data_only=True)
        ws = wb[wb.sheetnames[0]]
        rows = list(ws.iter_rows(values_only=True))
        hi = next(i for i, r in enumerate(rows) if r and "订单号" in r)
        hdr = rows[hi]
        by_order: dict[str, list[str]] = defaultdict(list)
        last_oid = None
        for r in rows[hi + 1:]:
            d = dict(zip(hdr, r))
            oid = d.get("订单号")
            if oid is not None and str(oid).strip():
                last_oid = str(oid).strip()
            title = d.get("商品名称")
            shop = d.get("店铺名称")
            if last_oid and title:
                label = f"[{shop}] {title}" if shop and shop != "京东" else str(title)
                if label not in by_order[last_oid]:
                    by_order[last_oid].append(label)
        return dict(by_order)
    except Exception:
        return {}



def clean_memo(prod: str, remark: str, trade_type: str, cp: str) -> str:
    for cand in (prod, remark):
        c = (cand or "").strip()
        if c and c != "/":
            c = re.sub(r"^(?:转账备注|收款方备注)\s*[:：]\s*", "", c).strip()
            if c:
                return c
    return f"{trade_type} · {cp}"


def classify_wechat_expense(tx: dict[str, Any], jd_items: dict[str, list[str]]) -> dict[str, Any]:
    """Return classification dict with bucket ('confirmed'|'pending'|'refunded'|'excluded'), group, reason, display title, detail text."""
    net, refund_label = parse_partial_refund(tx["status"], tx["amountCny"])
    ttype = tx["tradeType"]
    direction = tx["direction"]
    cp = tx["counterparty"]
    prod = tx["product"] if tx["product"] != "/" else ""
    remark = tx["remark"] if tx["remark"] != "/" else ""

    base = {
        "netCny": net,
        "refundLabel": refund_label,
        "group": None,
        "groupLabel": None,
        "reason": "",
        "title": "",
        "detailText": "",
    }

    # Non-expense & refund credit records & neutral flows excluded from spend
    if direction != "支出" or "退款" in ttype:
        base["bucket"] = "excluded"
        base["reason"] = "非支出或退款入账流水"
        base["title"] = f"{ttype} · {cp}"
        return base
    if refund_label == "全额退款":
        base["bucket"] = "refunded"
        base["reason"] = f"原付款已全额退款（状态：{tx['status']}），净支出计 0"
        base["title"] = clean_memo(prod, remark, ttype, cp)
        return base

    # Neutral types (recharge/withdraw/redpackets) excluded even when direction says 支出
    neutral_rx = re.compile(r"零钱提现|零钱充值|微信红包|信用卡还款|理财通|群收款")
    if neutral_rx.search(ttype):
        base["bucket"] = "excluded"
        base["reason"] = "红包/提现充值等中性资金流动，非采购支出"
        base["title"] = f"{ttype} · {cp}"
        return base

    # AI subscription payments explicitly separated (not robot hardware)
    if AI_SUB_RX.search(prod + " " + cp):
        base["bucket"] = "excluded"
        base["reason"] = "AI 软件订阅/平台余额充值（非机器人硬件采购）"
        base["title"] = prod or cp
        return base

    # JD order cross-link: enrich title with real ordered items
    enriched_text = prod + " " + remark
    jd_note = ""
    m_jd = re.search(r"京东-订单编号(\d+)", prod)
    if m_jd and m_jd.group(1) in jd_items:
        items = jd_items[m_jd.group(1)]
        jd_note = "；关联京东订单明细：" + "、".join(x[:40] for x in items[:3])
        enriched_text += " " + " ".join(items)

    # Group classification: reuse Taobao classifier on product+remark, and for transfers only remark/product
    classify_text = enriched_text if ttype in ("商户消费", "消费-其他") or "退款" in ttype else (prod + " " + remark)
    g, sub, reason_hit = classify_item(classify_text, "")

    # Specific WeChat strong transfer signal check on remark/product ONLY (never nickname)
    strong_tx_hit = bool(STRONG_TRANSFER_RX.search(prod + " " + remark))

    # For merchant payments, counterparty name also carries shop signal (e.g. 立创商城/雕刻机厂家)
    cp_merchant_hit = False
    if ttype in ("商户消费", "扫二维码付款", "消费-其他"):
        cp_merchant_hit = bool(STRONG_TRANSFER_RX.search(cp)) or g is not None

    if g is not None or strong_tx_hit or (ttype != "转账" and cp_merchant_hit):
        if g is None:
            # derive group from keyword hints for WeChat-specific matches
            for gg, rx in WEAK_SUB_TO_GROUP:
                if re.search(rx, prod + " " + remark, re.I):
                    g = gg
                    break
            else:
                g = "mechanical"
        title = clean_memo(prod, remark, ttype, cp)
        detail = make_description(title[:80], "", g, _sub_for_group(g), None)
        if jd_note:
            detail += jd_note
        extra_notes = []
        if tx["payMethod"]:
            extra_notes.append(f"支付方式：{tx['payMethod']}")
        if tx["merchantNo"] and tx["merchantNo"] != "/":
            extra_notes.append(f"商户单号尾号：{tx['merchantNo'][-8:]}")
        if refund_label != "无退款":
            extra_notes.append(f"部分退款后净支出 ¥{net:.2f}（原金额 ¥{tx['amountCny']:.2f}）")
        return {
            **base,
            "bucket": "confirmed",
            "group": g,
            "groupLabel": GROUP_LABELS.get(g, g),
            "reason": "备注/商品明确含机器人硬件或型号关键词" if strong_tx_hit else reason_hit,
            "title": title,
            "detailText": detail + ("；" + "；".join(extra_notes) if extra_notes else "") + jd_note,
            "partialRefundNote": extra_notes[-1] if refund_label != "无退款" else None,
        }

    # Pending bucket: transfers with partial project hint or to known robotics counterparties handled in second pass
    pending_reason = None
    if ttype == "转账":
        if PENDING_TRANSFER_RX.search(prod + " " + remark) or re.search(r"雕刻机|数控|机械|电机", cp):
            pending_reason = "备注或收款人名称含项目/机械线索但无明确型号品名，待核对报销单"
        elif tx["amountCny"] >= 300:
            pending_reason = "较大额个人转账且无具体品名备注，默认不计入确认采购，可核对"
    elif m_jd and m_jd.group(1) not in jd_items and tx["amountCny"] >= 100:
        pending_reason = "京东平台付款未在本地京东订单明细中找到对应订单号"

    if pending_reason:
        return {
            **base,
            "bucket": "pending",
            "reason": pending_reason,
            "title": clean_memo(prod, remark, "转账", cp),
            "detailText": (prod or "") + (" " + remark if remark else "") + ("；" + tx["payMethod"] if tx["payMethod"] else ""),
        }

    # Excluded non-robot (preserve classifier exclusion category for summary breakdown)
    excl_reason = reason_hit if reason_hit and not reason_hit.startswith("matched:") and reason_hit != "未命中机器人关键词" else "未命中机器人关键词的生活/个人消费"
    title = clean_memo(prod, remark, ttype, cp)
    return {
        **base,
        "bucket": "excluded",
        "reason": excl_reason,
        "title": title,
        "detailText": jd_note,
    }


def _sub_for_group(g: str) -> str:
    return {
        "mechanical": "structure",
        "hardware": "power",
        "embedded": "mcu",
        "vision": "camera",
        "equipment": "handtool",
    }.get(g, "structure")


# ---------- Education discount cross-source analysis ----------

def parse_wechat_motor_edu_bom(path: Path) -> list[dict[str, Any]]:
    """Parse 电控 sheet with fixed column indices (0 部位, 1 电机型号, 2 数量, 3 单价, 4 教育优惠, 5 总价, 6 电调型号, 7 电调数量, 8 电调单价, 9 电调总价)."""
    if not path.exists():
        return []
    import openpyxl
    wb = openpyxl.load_workbook(str(path), data_only=True)
    ws = wb["电控"] if "电控" in wb.sheetnames else wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    hi = next((i for i, r in enumerate(rows) if r and len(r) > 4 and r[1] == "电机型号" and r[4] == "教育优惠"), None)
    if hi is None:
        return []

    merged: dict[str, dict[str, Any]] = {}
    last_part_pos = None
    esc_info = None
    for r in rows[hi + 1:]:
        if len(r) < 6 or r[1] is None:
            continue
        if r[0] is not None and str(r[0]).strip():
            last_part_pos = str(r[0]).strip()
        model = str(r[1]).strip()
        qty = int(parse_money(r[2]) or 0)
        unit_price = parse_money(r[3])
        edu_price = parse_money(r[4])
        if not model or unit_price is None:
            continue
        eff_price = edu_price if edu_price is not None else unit_price
        line_total = round(eff_price * qty, 2) if qty else (parse_money(r[5]) or 0)
        if r[6] is not None and parse_money(r[8]) is not None:
            esc_info = {
                "model": str(r[6]).strip(),
                "qty": int(parse_money(r[7]) or 0),
                "unitPriceCny": parse_money(r[8]),
                "totalCny": parse_money(r[9]) or 0,
            }
        rec = merged.get(model)
        if not rec:
            rec = {
                "model": model,
                "partPositions": [],
                "quantity": 0,
                "listUnitPriceCny": unit_price,
                "eduUnitPriceCny": edu_price,
                "effectiveLineTotalCny": 0.0,
                "pairedEsc": esc_info,
            }
            merged[model] = rec
        if last_part_pos and last_part_pos not in rec["partPositions"]:
            rec["partPositions"].append(last_part_pos)
        rec["quantity"] += qty
        rec["effectiveLineTotalCny"] = round(rec["effectiveLineTotalCny"] + line_total, 2)
        if edu_price is not None and rec["eduUnitPriceCny"] is None:
            rec["eduUnitPriceCny"] = edu_price

    out = []
    for m, rec in merged.items():
        lp = rec["listUnitPriceCny"]
        ep = rec["eduUnitPriceCny"]
        off = round((1 - ep / lp) * 1000) / 10 if lp and ep and lp > ep else None
        esc_txt = ""
        if rec["pairedEsc"]:
            e = rec["pairedEsc"]
            esc_txt = f"；配套电调 {e['model']}（{e['qty']} 台，单价 ¥{e['unitPriceCny']:.0f}）"
        out.append({
            "sourceType": "wechat_bom",
            "sourceLabel": "微信接收《硬件电控 bom.xlsx》· 电控 BOM",
            "name": m,
            "canonicalKey": canonical_edu_key(m, None),
            "categoryLabel": "电机（电控 BOM 教育价）",
            "eduPriceCny": ep,
            "hasExplicitEduPrice": ep is not None,
            "listOrMarketPriceCny": lp,
            "discountOffPct": off,
            "quantityText": f"{rec['quantity']} 台（{'+'.join(rec['partPositions'])}）" if rec["partPositions"] else f"{rec['quantity']} 台",
            "partId": None,
            "note": (f"教育优惠单价 ¥{ep:g}（原标价 ¥{lp:g}），BOM 总价按优惠价计" if ep is not None else f"无单独教育优惠，按原价 ¥{lp:g} 计") + esc_txt,
        })
    return out


def canonical_edu_key(name: str, part_model: str | None) -> str:
    base = f"{part_model or ''} {name or ''}"
    up = base.upper()
    if "附件包" in base or "线材包" in base or "小胶轮" in base:
        return re.sub(r"\s+", "", base)[:20]
    checks = [
        (r"DM-?J?8009P", "DM-J8009P-2EC"), (r"DM-?J?8009", "DM-J8009-2EC"),
        (r"DM-?J?8006", "DM-J8006-2EC"), (r"DM-?J?10010L", "DM-J10010L-2EC"), (r"DM-?J?10010", "DM-J10010-2EC"),
        (r"DM-?J?6248P?", "DM-J6248P-2EC"), (r"DM-?J?4310", "DM-J4310-2EC"),
        (r"GM6020", "GM6020"), (r"(?<![A-Z0-9])M?3508(?![0-9])", "M3508 P19"), (r"(?<![A-Z0-9])M?2006(?![0-9])", "M2006 P36"),
        (r"RMD-H-?5015|H-5015", "RMD-H-5015"),
        (r"C620", "C620"), (r"C610", "C610"), (r"C615", "C615"),
        (r"MID-?70", "Livox Mid-70"), (r"MID-?360S", "Livox Mid-360S"), (r"MID-?360", "Livox Mid-360"),
        (r"MATRICE\s*4D.*电池|4D\s*电池", "Matrice 4D 电池"),
        (r"S288", "宇树 S288"), (r"ODIN1", "Odin1"),
        (r"开发板.{0,3}C\s*型|开发板C型", "RoboMaster 开发板 C 型"),
        (r"开发板.{0,3}A\s*型|开发板A型", "RoboMaster 开发板 A 型"),
    ]
    for pat, label in checks:
        if re.search(pat, up, re.I):
            return label
    if re.fullmatch(r"\d{4}", (name or "").strip()):
        # numeric motor codes like 8010
        n = name.strip()
        if n.startswith("80"):
            return n + " 电机"
        return n
    # fallback cleaned name without brand prefix noise
    short = re.sub(r"^(?:2026 教育折扣：|RoboMaster\s*)", "", name or "").strip()
    return short[:26]


def compute_edu_comparison(
    entries: list[dict[str, Any]],
    actual_sources_map: dict[str, list[dict[str, Any]]],
) -> list[dict[str, Any]]:
    by_key: dict[str, dict[str, Any]] = {}
    for e in entries:
        k = e["canonicalKey"]
        rec = by_key.setdefault(k, {
            "canonicalKey": k,
            "label": e["name"] if e["sourceType"] != "wechat_bom" else k,
            "categoryLabel": e["categoryLabel"],
            "partId": e.get("partId"),
            "necSheetEduPriceCny": None,
            "rwEduPriceCny": None,
            "rwEventPriceCny": None,
            "wechatBomEduPriceCny": None,
            "wechatBomListPriceCny": None,
            "marketRefPriceCny": None,
            "variantNote": None,
            "entryCount": 0,
            "sources": [],
        })
        rec["entryCount"] += 1
        rec["sources"].append({
            "sourceLabel": e["sourceLabel"],
            "eduPriceCny": e.get("eduPriceCny"),
            "marketPriceCny": e.get("listOrMarketPriceCny"),
            "quantityText": e.get("quantityText"),
            "discountOffPct": e.get("discountOffPct"),
            "note": e.get("note"),
        })
        st = e["sourceType"]
        p = e.get("eduPriceCny")
        if st == "nec_local_sheet" and p is not None:
            rec["necSheetEduPriceCny"] = p
        elif st == "rw_edu" and p is not None:
            rec["rwEduPriceCny"] = p
        elif st == "rw_event" and p is not None:
            rec["rwEventPriceCny"] = p
        elif st == "wechat_bom":
            if e.get("eduPriceCny") is not None and ("教育优惠" in (e.get("note") or "")):
                rec["wechatBomEduPriceCny"] = p
            rec["wechatBomListPriceCny"] = e.get("listOrMarketPriceCny")
        if rec["marketRefPriceCny"] is None and e.get("listOrMarketPriceCny") is not None:
            rec["marketRefPriceCny"] = e["listOrMarketPriceCny"]
        if e.get("partId") and not rec["partId"]:
            rec["partId"] = e["partId"]
        if e.get("extraNote") and not rec["variantNote"]:
            rec["variantNote"] = e["extraNote"]

    # Build comparisons for items that have an actual education price (skip pure list-price-only BOM entries)
    out = []
    for k, rec in by_key.items():
        price_candidates = [
            (rec["rwEduPriceCny"], "RoboWiki 官方教育价"),
            (rec["rwEventPriceCny"], "达妙赛事优惠价"),
            (rec["wechatBomEduPriceCny"], "微信电控 BOM 教育价"),
            (rec["necSheetEduPriceCny"], "NEC 本地清单教育价"),
        ]
        valid = [(p, lbl) for p, lbl in price_candidates if p is not None]
        if not valid:
            continue
        valid_sorted = sorted(valid, key=lambda x: x[0])
        best_price, best_label = valid_sorted[0]
        # current best official external price (excluding older NEC local sheet unless that's only source)
        ext_valid = [(p, lbl) for p, lbl in price_candidates[:3] if p is not None]
        min_ext_price, min_ext_label = min(ext_valid, key=lambda x: x[0]) if ext_valid else (best_price, best_label)

        actuals = actual_sources_map.get(k, [])
        # credible actual unit price: prefer invoice, then taobao avg, then wechat batch estimate noted separately
        credible = [a for a in actuals if "均摊" not in a["label"]]
        primary_actual = min((a["unitPriceCny"] for a in credible), default=None) if credible else None

        if primary_actual is not None:
            ratio = primary_actual / min_ext_price
            if ratio <= 1.03:
                verdict_code = "paid_at_or_below_official"
                verdict_text = f"实付参考 ¥{primary_actual:.2f} ≤ {min_ext_label} ¥{min_ext_price:.0f}（已享优惠）"
            else:
                over = primary_actual - min_ext_price
                verdict_code = "paid_above_official"
                verdict_text = f"实付参考 ¥{primary_actual:.2f} 比{min_ext_label} ¥{min_ext_price:.0f} 高 ¥{over:.2f}/台（可核对优惠资格）"
        else:
            verdict_code = "no_paid_ref"
            verdict_text = f"最低可核优惠为「{best_label}」¥{best_price:.0f}，暂无匹配实付单价对照"

        savings_tips = []
        if rec["necSheetEduPriceCny"] is not None and min_ext_price < rec["necSheetEduPriceCny"]:
            diff = rec["necSheetEduPriceCny"] - min_ext_price
            savings_tips.append(f"当前其他官方渠道最低价比 NEC 本地清单价 ¥{rec['necSheetEduPriceCny']:.0f} 低 ¥{diff:.2f}/台")
        if rec["marketRefPriceCny"] is not None and best_price < rec["marketRefPriceCny"]:
            pct = round((1 - best_price / rec["marketRefPriceCny"]) * 100, 1)
            savings_tips.append(f"较市场参考价 ¥{rec['marketRefPriceCny']:.0f} 优惠 {pct}%")

        rec["label"] = k
        rec["bestEduPriceCny"] = best_price
        rec["bestChannelLabel"] = best_label
        rec["minExternalEduPriceCny"] = min_ext_price
        rec["minExternalLabel"] = min_ext_label
        rec["actualPaidSources"] = actuals
        rec["verdictCode"] = verdict_code
        rec["verdictText"] = verdict_text
        rec["savingsTips"] = savings_tips
        out.append(rec)

    out.sort(key=lambda r: (0 if r["verdictCode"] == "paid_above_official" else 1, -(r["bestEduPriceCny"] or 0)))
    return out


def build_actual_paid_sources(
    taobao: dict[str, Any],
    wechat_motor_transfers: list[dict[str, Any]],
    parts_by_id: dict[str, dict[str, Any]],
) -> dict[str, list[dict[str, Any]]]:
    out: dict[str, list[dict[str, Any]]] = defaultdict(list)

    # 1. Taobao actual paid per matched part, aggregated to canonical key
    lines_by_key: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for ln in taobao.get("lines", []):
        mp = ln.get("matchedPart")
        if mp and mp.get("model"):
            k = canonical_edu_key(mp["model"], mp["model"])
            lines_by_key[k].append(ln)
    for k, lns in lines_by_key.items():
        prices = [l["unitPriceCny"] for l in lns if l.get("unitPriceCny") is not None]
        if prices:
            avg = round(sum(prices) / len(prices), 2)
            ocnt = len({l["orderId"] for l in lns})
            out[k].append({
                "label": "淘宝订单实付均价",
                "unitPriceCny": avg,
                "note": f"{ocnt} 笔有效订单、共 {sum(l['quantity'] for l in lns)} 件均摊均价",
            })

    # 2. Invoice evidence from owned assets nonOrderEvidence
    for asset in taobao.get("necAssets", []):
        noe = asset.get("nonOrderEvidence")
        if noe and noe.get("unitPriceCny") and asset.get("model"):
            k = canonical_edu_key(asset["model"], asset["model"])
            out[k].append({
                "label": "本地发票品名单价",
                "unitPriceCny": noe["unitPriceCny"],
                "note": noe.get("channelNote", "发票品名记录"),
            })

    # 3. WeChat batch motor transfers (19个3508 etc.) as marked estimates
    for mt in wechat_motor_transfers:
        k = canonical_edu_key(mt["modelTag"], None)
        out[k].append({
            "label": f"微信批量电机转账均摊（{mt['label']}）",
            "unitPriceCny": mt["unitPriceCny"],
            "note": mt["note"],
        })
    return dict(out)


def load_local_t1_bom() -> dict[str, Any] | None:
    candidates = [p for p in iter_wx_files("2026-*/T1初号机价格报价表*.xlsx") if "副本" not in p.name]
    if not candidates:
        return None
    best = max(candidates, key=lambda p: p.stat().st_mtime)
    try:
        import openpyxl
        wb = openpyxl.load_workbook(str(best), data_only=True)
        ws = wb[wb.sheetnames[0]]
        items = []
        total = None
        for r in ws.iter_rows(values_only=True):
            if not r or r[0] is None:
                continue
            nm = str(r[0]).strip()
            if nm == "名称":
                continue
            if "合计" in nm:
                total = parse_money(r[1] if len(r) > 1 else None)
                continue
            p = parse_money(r[1] if len(r) > 1 else None)
            if p is not None:
                items.append({"name": nm, "amountCny": p})
        return {"fileName": best.name, "filePath": str(best), "items": items, "totalCny": total or round(sum(i["amountCny"] for i in items), 2)}
    except Exception:
        return None


def load_wechat_quotes_summary(db_path: Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Read-only query of price_quotes (parallel session's table) for WeChat-received quote files."""
    groups: list[dict[str, Any]] = []
    edu_extra: list[dict[str, Any]] = []
    if not db_path.exists():
        return groups, edu_extra
    try:
        uri = "file:" + str(db_path).replace("\\", "/") + "?mode=ro"
        conn = sqlite3.connect(uri, uri=True, timeout=5)
        conn.row_factory = sqlite3.Row
        # check table exists
        t = conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='price_quotes'").fetchone()
        if not t:
            conn.close()
            return groups, edu_extra
        rows = [dict(r) for r in conn.execute("SELECT * FROM price_quotes WHERE source_type='wechat_file'")]
        conn.close()

        by_src: dict[str, list[dict[str, Any]]] = defaultdict(list)
        for r in rows:
            by_src[r.get("source_file") or "未知微信文件"].append(r)
        for src, arr in sorted(by_src.items(), key=lambda kv: -len(kv[1])):
            kinds = Counter(r.get("price_kind") or "未标" for r in arr)
            names = []
            for r in arr:
                nm = str(r.get("name") or "")
                if nm and nm not in names:
                    names.append(nm)
                if len(names) >= 8:
                    break
            groups.append({
                "sourceFile": src,
                "rowCount": len(arr),
                "priceKinds": [f"{k}×{v}" for k, v in kinds.most_common(4)],
                "sampleNames": names,
                "eduRowCount": sum(1 for r in arr if "教育" in str(r.get("price_kind") or "") or "优惠" in str(r.get("price_kind") or "")),
            })
            for r in arr:
                pk = str(r.get("price_kind") or "")
                if "教育" in pk and r.get("price_cny"):
                    nm = str(r.get("name") or "")
                    ck = canonical_edu_key(nm, None)
                    edu_extra.append({
                        "sourceType": "wechat_bom",
                        "sourceLabel": f"报价库微信文件 · {src}",
                        "name": nm,
                        "canonicalKey": ck,
                        "categoryLabel": "微信 BOM 教育优惠",
                        "eduPriceCny": float(r["price_cny"]),
                        "listOrMarketPriceCny": None,
                        "discountOffPct": None,
                        "quantityText": f"数量 {r.get('quantity')}" if r.get("quantity") else "未标",
                        "partId": r.get("part_id"),
                        "note": r.get("note") or f"价格口径：{pk}",
                    })
    except Exception:
        return groups, edu_extra
    return groups, edu_extra


def load_offers_from_db(db_path: Path, parts_by_id: dict[str, dict[str, Any]]) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    entries: list[dict[str, Any]] = []
    rules: list[dict[str, Any]] = []
    if not db_path.exists():
        return entries, rules
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    for row in conn.execute("SELECT * FROM offers WHERE kind IN ('edu', 'event')"):
        d = json.loads(row["raw_json"])
        pid = row["part_id"]
        part_model = parts_by_id.get(pid, {}).get("model") if pid and pid in parts_by_id else None
        if d.get("price_cny") is None and d.get("discount"):
            disc = float(d["discount"])
            rules.append({
                "id": d.get("id"),
                "title": d.get("title"),
                "vendor": d.get("vendor"),
                "discountLabel": f"{disc*10:.1f} 折".replace(".0 折", " 折").replace(" 折", "折"),
                "detail": d.get("detail") or "",
                "expiresOn": d.get("expires_on"),
            })
            continue
        detail = d.get("detail") or ""
        m_mkt = re.search(r"市场价\s*(\d+(?:\.\d+)?)", detail) or re.search(r"原价\s*[¥￥]?(\d+(?:\.\d+)?)", detail)
        market_p = float(m_mkt.group(1)) if m_mkt else (parts_by_id.get(pid, {}).get("price_cny") if pid in parts_by_id else None)
        # variant note for 24V vs 48V
        variant_note = None
        m48 = re.search(r"(48V 版本[^；。]*)", detail)
        if m48:
            variant_note = f"该价格为 24V 版本报价；{m48.group(1)}（勿跨电压档直接比价）"
        # clean short note
        clean_note = detail[:140] + ("…" if len(detail) > 140 else "")
        entries.append({
            "sourceType": "rw_edu" if d.get("kind") == "edu" else "rw_event",
            "sourceLabel": f"{d.get('title')}" + (f"（至 {d.get('expires_on')}）" if d.get("expires_on") else ""),
            "name": part_model or d.get("title") or "",
            "canonicalKey": canonical_edu_key(part_model or d.get("title") or "", part_model),
            "categoryLabel": "官方教育/赛事优惠",
            "eduPriceCny": float(d["price_cny"]) if d.get("price_cny") is not None else None,
            "listOrMarketPriceCny": float(market_p) if market_p is not None else None,
            "discountOffPct": round((1 - float(d["price_cny"]) / float(market_p)) * 1000) / 10 if d.get("price_cny") and market_p and float(market_p) > float(d["price_cny"]) else None,
            "quantityText": "按赛季/资格限购",
            "partId": pid,
            "note": clean_note,
            "extraNote": variant_note,
        })
    conn.close()
    return entries, rules


def build_wechat_analysis(repo_root: Path) -> dict[str, Any]:
    rb = repo_root / ".robopedia"
    sources: list[tuple[str, list[dict[str, Any]]]] = []
    bill_files = list(finflow_bill_files())
    for p in iter_wx_files("2026-*/微信支付账单流水文件*.xlsx"):
        if all(p.name != q.name for q in bill_files):
            bill_files.append(p)
    for p in bill_files:
        rows = parse_bill_xlsx(p)
        label = f"{p.name}（{len(rows)} 行，XLSX 账单）"
        sources.append((label, rows))

    # PDF proofs: pick all 微信支付交易明细证明 PDFs found (dedup by tradeNo handles overlap)
    pdf_files = [
        p for p in iter_wx_files("2026-*/微信支付交易明细证明*.pdf")
        if "(2)" not in p.name and "副本" not in p.name
    ]
    seen_pdf_stems = set()
    for p in sorted(set(pdf_files), key=lambda x: x.stat().st_mtime, reverse=True):
        key = re.sub(r"\(\d+\)", "", p.stem)
        if key in seen_pdf_stems:
            continue
        seen_pdf_stems.add(key)
        try:
            rows = parse_proof_pdf(p)
            sources.append((f"{p.name}（{len(rows)} 行，PDF 交易明细证明）", rows))
        except Exception as e:
            print("warn: failed to parse proof PDF:", p.name, e)

    merged, source_stats = merge_transactions(sources)
    jd_items = load_jd_order_items(JD_ORDER_XLSX)

    # First pass to discover counterparties with explicit robotics confirmations
    first_pass = [(tx, classify_wechat_expense(tx, jd_items)) for tx in merged]
    confirmed_cps = {tx["counterparty"] for tx, c in first_pass if c["bucket"] == "confirmed" and tx["counterparty"] not in ("/", "") and tx["tradeType"] in ("转账", "扫二维码付款")}

    t1_bom = load_local_t1_bom()

    confirmed, pending, refunded, excluded_reasons = [], [], [], Counter()
    wechat_motor_transfers = []
    monthly_map: dict[str, dict[str, Any]] = defaultdict(lambda: {"confirmedCny": 0.0, "pendingCny": 0.0, "count": 0})
    group_stats: dict[str, dict[str, Any]] = {g: {"label": lbl, "count": 0, "netCny": 0.0} for g, lbl in GROUP_LABELS.items()}

    for tx, c in first_pass:
        # second-pass pending upgrade for plain transfers to confirmed robotics receivers
        if c["bucket"] == "pending" and tx["tradeType"] == "转账" and tx["counterparty"] in confirmed_cps and c["reason"].startswith("较大额"):
            c["reason"] = "收款人另有明确电机/硬件采购转账记录，本条无具体备注，归入待确认核对"
        c["netCny"] = round(c["netCny"], 2)
        trade_id_tail = (tx["tradeNo"] or "")[-6:] if tx["tradeNo"] and tx["tradeNo"] != "/" else None

        out_item = {
            "key": tx["tradeNo"] or f"{tx['tradeTime']}_{tx['amountCny']}_{abs(hash(tx['counterparty'])) % 10000}",
            "tradeTime": tx["tradeTime"],
            "day": tx["day"],
            "month": tx["month"],
            "tradeType": tx["tradeType"],
            "counterparty": tx["counterparty"],
            "title": c["title"],
            "detailText": c["detailText"],
            "amountCny": tx["amountCny"],
            "netCny": c["netCny"],
            "refundLabel": c["refundLabel"],
            "payMethod": tx["payMethod"],
            "status": tx["status"],
            "group": c["group"],
            "groupLabel": c["groupLabel"],
            "reason": c["reason"],
            "tradeNoTail": trade_id_tail,
            "sources": tx["sourceLabels"],
        }

        if c["bucket"] == "confirmed":
            # attach T1 BOM for matching transfer
            full_remark = (tx["product"] + " " + tx["remark"]).upper()
            if "初号机" in full_remark and t1_bom:
                diff = abs(tx["amountCny"] - (t1_bom["totalCny"] or 0))
                out_item["linkedBom"] = {
                    "title": f"本地报价表《{t1_bom['fileName']}》",
                    "totalCny": t1_bom["totalCny"],
                    "items": t1_bom["items"],
                    "matchNote": (
                        f"实转 ¥{tx['amountCny']:.2f} 与报价合计 ¥{t1_bom['totalCny']:.2f} 基本吻合（差额 ¥{diff:.2f}，凑整/抹零差）"
                        if diff <= 5 else f"实转金额与报价合计相差 ¥{diff:.2f}，供明细参考"
                    ),
                }
                # enrich searchability in detailText with BOM item names
                out_item["detailText"] += "；报价明细含：" + "、".join(f"{i['name']} ¥{i['amountCny']}" for i in t1_bom["items"])

            # detect batch motor remark for unit price estimate
            m_batch = re.search(r"(\d+)\s*个\s*(3508|M3508|2006|M2006)", full_remark)
            if m_batch and c["netCny"] > 0:
                q_n = int(m_batch.group(1))
                tag = m_batch.group(2)
                unit_est = round(c["netCny"] / q_n, 2)
                out_item["unitEstimateNote"] = f"备注“{m_batch.group(0)}”实转净额均摊约 ¥{unit_est}/个（批量转账，成色/规格待核）"
                if tag.lstrip("Mm") in ("3508", "2006"):
                    canon_tag = "M3508 P19" if tag.upper() == "M3508" else "M2006 P36"
                    wechat_motor_transfers.append({
                        "modelTag": canon_tag, "label": f"{q_n}个{tag}", "unitPriceCny": unit_est,
                        "note": f"微信转账（{tx['day']}）备注“{m_batch.group(0)}”净实付 ¥{c['netCny']} 均摊单价，批量渠道成色/是否含税待核",
                    })

            confirmed.append(out_item)
            group = out_item["group"] or "mechanical"
            group_stats[group]["count"] += 1
            group_stats[group]["netCny"] = round(group_stats[group]["netCny"] + c["netCny"], 2)
            monthly_map[out_item["month"]]["confirmedCny"] += c["netCny"]
            monthly_map[out_item["month"]]["count"] += 1
        elif c["bucket"] == "pending":
            pending.append(out_item)
            monthly_map[out_item["month"]]["pendingCny"] += c["netCny"]
        elif c["bucket"] == "refunded":
            refunded.append(out_item)
        else:
            excluded_reasons[c["reason"]] += 1

    monthly = [
        {"month": m, "confirmedNetCny": round(v["confirmedCny"], 2), "pendingCny": round(v["pendingCny"], 2), "count": v["count"]}
        for m, v in sorted(monthly_map.items()) if m
    ]

    # Merchant / counterparty aggregation over confirmed payments (purchase & repeat frequency)
    cp_map: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for p in confirmed:
        cp_map[p["counterparty"]].append(p)
    merchant_summary = []
    for name, arr in cp_map.items():
        days = {x["day"] for x in arr}
        merchant_summary.append({
            "counterparty": name,
            "paymentCount": len(arr),
            "activeDays": len(days),
            "totalNetCny": round(sum(x["netCny"] for x in arr), 2),
            "avgPaymentCny": round(sum(x["netCny"] for x in arr) / len(arr), 2),
            "groups": sorted({x["groupLabel"] for x in arr if x["groupLabel"]}),
            "sampleTitles": list(dict.fromkeys(x["title"][:36] for x in arr))[:5],
            "lastDay": max(x["day"] for x in arr),
        })
    merchant_summary.sort(key=lambda m: -m["totalNetCny"])

    # Education discounts
    taobao = {}
    tj_file = rb / "taobao_dataset.json"
    if tj_file.exists():
        taobao = json.loads(tj_file.read_text(encoding="utf-8"))
    parts = load_robowiki_parts(rb / "snapshot" / "data" / "catalog")
    parts_by_id = {p["id"]: p for p in parts}

    all_edu_entries: list[dict[str, Any]] = []
    # 1. local NEC sheets from taobao dataset
    for r in taobao.get("educationDiscounts", []):
        mp = r.get("matchedPart")
        all_edu_entries.append({
            "sourceType": "nec_local_sheet",
            "sourceLabel": f"本地清单 · {r['sourceLabel']}",
            "name": r["name"],
            "canonicalKey": canonical_edu_key(r["name"], mp.get("model") if mp else None),
            "categoryLabel": r.get("category") or "本地教育清单",
            "eduPriceCny": r.get("eduPriceCny"),
            "listOrMarketPriceCny": r.get("marketPriceCny"),
            "discountOffPct": r.get("discountOffPct"),
            "quantityText": f"额度 {r.get('quotaText') or '-'}" + (f" / 计划 {r['plannedQty']}" if r.get("plannedQty") else ""),
            "partId": mp.get("id") if mp else None,
            "note": r.get("note") or "",
        })

    # 2. RoboWiki offers (edu & event)
    db_path = rb / "robopedia.sqlite"
    offer_entries, edu_rules = load_offers_from_db(db_path, parts_by_id)
    all_edu_entries.extend(offer_entries)

    # 3. WeChat motor BOM sheet (explicit 教育优惠 column)
    wx_motor_bom_matches = [p for p in iter_wx_files("2026-*/硬件电控 bom.xlsx") if "副本" not in p.name]
    if wx_motor_bom_matches:
        all_edu_entries.extend(parse_wechat_motor_edu_bom(wx_motor_bom_matches[0]))

    # 4. Extra WeChat BOM rows from parallel session price_quotes (dedup against motor BOM keys)
    wx_quote_groups, extra_quote_edu = load_wechat_quotes_summary(db_path)
    existing_wechat_keys = {(e["canonicalKey"], round(e["eduPriceCny"] or 0, 1)) for e in all_edu_entries if e["sourceType"] == "wechat_bom"}
    for e in extra_quote_edu:
        key = (e["canonicalKey"], round(e["eduPriceCny"] or 0, 1))
        if key not in existing_wechat_keys and e["canonicalKey"] not in {x["canonicalKey"] for x in all_edu_entries if x["sourceType"] == "wechat_bom"}:
            all_edu_entries.append(e)

    actual_sources_map = build_actual_paid_sources(taobao, wechat_motor_transfers, parts_by_id)
    comparisons = compute_edu_comparison(all_edu_entries, actual_sources_map)

    # Attach compact matchedPart object for parameter expand in UI
    part_map_obj = {p["id"]: p for p in parts}
    for rec in comparisons:
        rec["matchedPart"] = part_map_obj.get(rec["partId"]) if rec.get("partId") else None

    # Deduplicate comparison keys that are noise/duplicates (e.g. generic title leftovers)
    comparisons = [c for c in comparisons if len(c["canonicalKey"]) >= 2 and not c["canonicalKey"].startswith("RoboMaster 机器人")]

    summary = {
        "generatedAt": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "sourceFiles": source_stats,
        "mergedUniqueTransactions": len(merged),
        "confirmedCount": len(confirmed),
        "confirmedNetCny": round(sum(p["netCny"] for p in confirmed), 2),
        "pendingCount": len(pending),
        "pendingTotalCny": round(sum(p["amountCny"] for p in pending), 2),
        "refundedExcludedCount": len(refunded),
        "refundedOriginalCny": round(sum(p["amountCny"] for p in refunded), 2),
        "excludedNonRobotCount": sum(excluded_reasons.values()),
        "excludedByReason": [{"reason": k, "count": v} for k, v in excluded_reasons.most_common()],
        "groupStats": list(group_stats.values()),
        "monthly": monthly,
        "merchantCount": len(merchant_summary),
        "eduRuleCount": len(edu_rules),
        "eduComparisonCount": len(comparisons),
        "eduEntryCount": len(all_edu_entries),
        "privacyNote": "个人微信账单/PDF 明细证明仅在本地读取分析；默认只把备注/商品明确写清机器人型号或硬件的支出计入确认采购，大额无备注转账单列“待确认”，红包/充值提现/全额退款/AI 订阅与生活消费均剔除；不提取身份证号，银行卡尾号已掩码。",
    }

    result = {
        "summary": summary,
        "confirmedPayments": confirmed,
        "pendingPayments": pending,
        "refundedPayments": refunded,
        "merchantSummary": merchant_summary,
        "education": {
            "rules": edu_rules,
            "comparisons": comparisons,
            "entries": all_edu_entries,
        },
        "wechatQuoteGroups": wx_quote_groups,
    }

    out_path = rb / "wechat_analysis.json"
    tmp = rb / "wechat_analysis.json.tmp"
    tmp.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, out_path)
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    args = ap.parse_args()
    res = build_wechat_analysis(Path(args.root))
    s = res["summary"]
    print(json.dumps(s, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
