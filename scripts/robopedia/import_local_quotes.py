#!/usr/bin/env python3
"""Import local spreadsheets and verified offer/order sources into price_quotes.

Only whitelisted non-personal fields are read from spreadsheets (never recipient,
phone, address or invoice-title cells). Missing/non-numeric prices stay excluded.
Outputs go only to gitignored `.robopedia/` (SQLite + JSON for local preview).
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

NAME_ALIASES = [
    "厂家型号", "名称/规格", "物品名称", "物资名称", "产品名称", "商品名称", "零件名称",
    "品名", "型号/规格", "电机型号", "型号", "项目名称", "名称", "物料", "物品", "商品", "name", "model",
]
SPEC_ALIASES = ["规格型号", "规格/型号", "型号/规格", "规格", "封装"]
VENDOR_ALIASES = ["供应商", "单位名称", "店铺", "厂商", "厂家", "品牌", "参考价来源", "vendor"]
QTY_ALIASES = ["数量", "订购数量(修改后)", "建议采购量", "qty", "quantity"]
SUBTOTAL_ALIASES = ["小计(元)", "小计", "合计", "总价", "商品金额", "金额"]
NOTE_ALIASES = ["备注", "说明", "参考价来源", "note"]

PRICE_HEADER_KINDS: list[tuple[str, str]] = [
    ("教育折扣价", "教育折扣价"),
    ("市场销售价", "市场销售价"),
    ("低配单价(元)", "低配单价"),
    ("低配单价", "低配单价"),
    ("高配单价(元)", "高配单价"),
    ("高配单价", "高配单价"),
    ("截图价(元)", "截图参考价"),
    ("截图价", "截图参考价"),
    ("商品单价", "实付单价"),
    ("单价(元)", "单价"),
    ("单价/元", "单价"),
    ("价格/件", "单价"),
    ("价格/台", "单价"),
    ("教育优惠", "教育优惠"),
    ("含税单价(元)", "单价"),
    ("含税单价", "单价"),
    ("单价", "单价"),
]

QUOTES_DDL = """
CREATE TABLE IF NOT EXISTS price_quotes (
    id TEXT PRIMARY KEY,
    source_type TEXT NOT NULL,
    part_id TEXT,
    name TEXT NOT NULL,
    model_spec TEXT,
    price_cny REAL NOT NULL CHECK (price_cny > 0),
    currency TEXT NOT NULL DEFAULT 'CNY',
    price_kind TEXT NOT NULL,
    quantity REAL,
    vendor TEXT,
    quoted_at TEXT,
    date_basis TEXT,
    url TEXT,
    source_file TEXT NOT NULL,
    sheet_name TEXT,
    row_no INTEGER,
    note TEXT,
    warning TEXT,
    reliable_for_budget INTEGER NOT NULL DEFAULT 0,
    match_method TEXT NOT NULL DEFAULT 'none',
    match_code TEXT
);
CREATE INDEX IF NOT EXISTS idx_price_quotes_part ON price_quotes(part_id, reliable_for_budget);
CREATE INDEX IF NOT EXISTS idx_price_quotes_type ON price_quotes(source_type);
"""


def norm_header(value: Any) -> str:
    if value is None:
        return ""
    s = str(value).strip().lower()
    s = s.replace("（", "(").replace("）", ")").replace("＆", "&")
    s = re.sub(r"\s+", "", s).replace("￥", "").replace("¥", "")
    return s


def mask_mobile(text: str) -> str:
    return re.sub(r"(?<!\d)1[3-9]\d{9}(?!\d)", "[手机号]", text)


def clean_text(value: Any, limit: int = 200) -> str | None:
    if value is None:
        return None
    s = mask_mobile(re.sub(r"\s+", " ", str(value)).strip())
    return s[:limit] if s else None


def parse_positive_number(value: Any) -> float | None:
    if isinstance(value, bool) or value is None:
        return None
    if isinstance(value, (int, float)):
        v = float(value)
        return v if v > 0 and v < 1e9 else None
    s = str(value).strip().replace(",", "").replace("￥", "").replace("¥", "")
    s = re.sub(r"^\s*估\s*", "", s)
    s = re.sub(r"(?<=\d)\s+(?=\d{3}(?:\D|$))", "", s)
    m = re.match(r"^(-?\d+(?:\.\d+)?)", s) or re.search(r"(\d+(?:\.\d+)?)", s)
    if not m:
        return None
    v = float(m.group(1))
    return v if v > 0 and v < 1e9 else None


def parse_qty(value: Any) -> float | None:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value) if value > 0 else None
    s = str(value).strip().replace(" ", "")
    if "=" in s:
        s = s.split("=")[-1]
    m = re.search(r"\d+(?:\.\d+)?", s)
    return float(m.group(0)) if m else None


def find_url(cells: list[Any]) -> str | None:
    for c in cells:
        if not isinstance(c, str) or "http" not in c:
            continue
        m = re.search(r"https?://[A-Za-z0-9./_?=&%#:+\-~]+", c)
        if m:
            return m.group(0)[:500]
    return None


def read_csv_rows(path: Path) -> dict[str, list[list[Any]]]:
    for enc in ("utf-8-sig", "gb18030"):
        try:
            with path.open("r", encoding=enc, newline="") as fh:
                return {path.stem: [row for row in csv.reader(fh)]}
        except UnicodeDecodeError:
            continue
    raise RuntimeError(f"CSV 编码无法识别: {path}")


def read_xlsx_rows(path: Path) -> dict[str, list[list[Any]]]:
    import openpyxl

    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    out: dict[str, list[list[Any]]] = {}
    try:
        for name in wb.sheetnames:
            ws = wb[name]
            ws.reset_dimensions()
            out[name] = [list(r) for r in ws.iter_rows(values_only=True)]
    finally:
        wb.close()
    return out


def read_xls_rows(path: Path) -> dict[str, list[list[Any]]]:
    import xlrd

    wb = xlrd.open_workbook(path)
    out: dict[str, list[list[Any]]] = {}
    for sh in wb.sheets():
        out[sh.name] = [sh.row_values(r) for r in range(sh.nrows)]
    return out


def read_sheets(path: Path) -> dict[str, list[list[Any]]]:
    suffix = path.suffix.lower()
    if suffix == ".csv":
        return read_csv_rows(path)
    if suffix == ".xlsx":
        return read_xlsx_rows(path)
    if suffix == ".xls":
        return read_xls_rows(path)
    raise ValueError(f"不支持的表格格式: {path.suffix}")


def find_order_date(rows: list[list[Any]]) -> str | None:
    for row in rows[:45]:
        for idx, cell in enumerate(row):
            s = clean_text(cell, 20) or ""
            if s.rstrip("：:") in ("下单日期", "订购日期", "订单日期"):
                for nxt in row[idx + 1 : idx + 5]:
                    m = re.search(r"\d{4}-\d{2}-\d{2}", str(nxt or ""))
                    if m:
                        return m.group(0)
    return None


def find_header(rows: list[list[Any]], start: int = 0, source_cfg: dict[str, Any] | None = None) -> tuple[int, dict[str, Any]] | None:
    source_cfg = source_cfg or {}
    extra_prices = [(norm_header(k), str(v)) for k, v in (source_cfg.get("extraPriceColumns") or {}).items()]
    price_aliases = [(norm_header(a), k) for a, k in PRICE_HEADER_KINDS] + extra_prices
    name_aliases = [norm_header(a) for a in source_cfg.get("extraNameAliases", [])] + NAME_ALIASES
    date_alias = norm_header(source_cfg["dateColumn"]) if source_cfg.get("dateColumn") else None
    filter_alias = norm_header(source_cfg["rowFilterColumn"]) if source_cfg.get("rowFilterColumn") else None

    for i in range(start, min(len(rows), start + 60)):
        row = rows[i]
        normed = [norm_header(c) for c in row]

        def pick(candidates: list[str], exclude: set[int] | None = None) -> int | None:
            exclude = exclude or set()
            for cand in candidates:
                for j, h in enumerate(normed):
                    if h == cand and j not in exclude:
                        return j
            return None

        name_col = pick(name_aliases)
        if name_col is None:
            continue
        spec_col = pick(SPEC_ALIASES, {name_col})
        vendor_col = pick(VENDOR_ALIASES)
        qty_col = pick(QTY_ALIASES)
        note_col = pick(NOTE_ALIASES)
        subtotal_col = pick(SUBTOTAL_ALIASES, {name_col})
        date_col = pick([date_alias]) if date_alias else None
        filter_col = pick([filter_alias]) if filter_alias else None

        price_cols: list[tuple[int, str]] = []
        seen_kinds: set[str] = set()
        for alias, kind in price_aliases:
            col = pick([alias])
            if col is not None and kind not in seen_kinds:
                price_cols.append((col, kind))
                seen_kinds.add(kind)

        if price_cols or (source_cfg.get('derivedUnitFromAmount') and subtotal_col is not None):
            return i, {
                "name": name_col,
                "spec": spec_col,
                "vendor": vendor_col,
                "qty": qty_col,
                "note": note_col,
                "subtotal": subtotal_col,
                "date": date_col,
                "filter": filter_col,
                "prices": price_cols,
            }
    return None


class PartMatcher:
    def __init__(self, catalog: dict[str, dict[str, Any]], overrides: list[dict[str, str]] | None = None) -> None:
        self.catalog = catalog
        self.overrides = overrides or []
        self.patterns: list[tuple[str, str, re.Pattern[str]]] = []
        seen: set[tuple[str, str]] = set()
        for part_id, part in catalog.items():
            model = str(part.get("model") or "").strip()
            if not model:
                continue
            tokens = re.findall(r"[A-Za-z0-9]+", model)
            candidates: list[list[str]] = []
            if tokens:
                head = tokens[:3]
                # Drop trailing pure decimal/dimension fragments such as "0.5 mm".
                while len(head) > 1 and (not any(ch.isalpha() for ch in head[-1])) and "." not in head[-1] and len(head[-1]) == 1:
                    head = head[:-1]
                candidates.append(head)
                if len(head) > 1 and len(head[0]) >= 4 and any(ch.isalpha() for ch in head[0]) and any(ch.isdigit() for ch in head[0]):
                    candidates.append(head[:1])
            for cand in candidates:
                joined = "".join(cand).upper()
                if len(joined) < 4 or not any(ch.isdigit() for ch in joined) or not any(ch.isalpha() for ch in joined):
                    continue
                key = (part_id, joined)
                if key in seen:
                    continue
                seen.add(key)
                sep = r"[-_ /\\.]*"
                rx = re.compile(r"(?<![A-Z0-9])" + sep.join(re.escape(t.upper()) for t in cand) + r"(?![A-Z0-9])")
                self.patterns.append((part_id, "-".join(cand).upper(), rx))

    def _compatible(self, part_id: str, upper_text: str) -> bool:
        part = self.catalog[part_id]
        cat = str(part.get("category") or "")
        label = f"{part.get('model') or ''} {part.get('title') or ''}"
        is_board = bool(re.search(r"开发板|核心板|最小系统板", label))
        has_board_word = bool(re.search(r"开发板|核心板|最小系统板", upper_text))
        if is_board and re.search(r"微控制器|LQFP|TSSOP|单片机芯片", upper_text) and not has_board_word:
            return False
        if cat == "chip" and has_board_word:
            return False
        if cat == "connector" and re.search(r"功率计|电池组|锂电池|驱动板", upper_text):
            return False
        return True

    def match(self, text: str) -> tuple[str | None, str, str | None]:
        for rule in self.overrides:
            if re.search(rule["pattern"], text, re.IGNORECASE) and rule["partId"] in self.catalog:
                return rule["partId"], "override", rule["pattern"]
        upper = text.upper()
        hits: list[tuple[int, str, str]] = []
        for part_id, label, rx in self.patterns:
            m = rx.search(upper)
            if m and self._compatible(part_id, upper):
                code_len = len(m.group(0).replace(" ", "").replace("-", "").replace("_", ""))
                hits.append((code_len, part_id, label))
        if not hits:
            return None, "none", None
        hits.sort(key=lambda x: -x[0])
        best_len = hits[0][0]
        best_parts = sorted({h[1] for h in hits if h[0] == best_len})
        if len(best_parts) != 1:
            return None, "ambiguous", None
        pid = best_parts[0]
        code = next(h[2] for h in hits if h[1] == pid and h[0] == best_len)
        return pid, "model_code", code


def assess_reliability(price_kind: str, note: str | None, unit_price: float, qty: float | None, subtotal: float | None) -> tuple[str | None, bool]:
    warning: str | None = None
    if note and ("定金" in note or "配件价" in note):
        warning = "备注提示可能为定金/配件价，使用前需与商家确认整件实价"
    elif note and "待询价" in note:
        warning = "来源备注为待询价，价格仅为预估"
    elif subtotal is not None and qty is not None and qty > 0:
        expected = unit_price * qty
        if abs(expected - subtotal) > max(1.0, 0.05 * subtotal):
            warning = f"单价×数量({expected:.2f})与小计({subtotal:.2f})不一致，可能含整包规格差异"
    return warning, warning is None


def iter_sheet_quotes(
    path: Path,
    source_cfg: dict[str, Any],
    matcher: PartMatcher,
    stats: dict[str, int],
) -> list[dict[str, Any]]:
    sheets = read_sheets(path)
    default_date = source_cfg.get("defaultDate")
    date_basis_default = "config_date" if default_date else "file_mtime"
    if not default_date:
        m = re.search(r"(20\d{2})(\d{2})(\d{2})", path.stem)
        default_date = f"{m.group(1)}-{m.group(2)}-{m.group(3)}" if m else datetime.fromtimestamp(path.stat().st_mtime).strftime("%Y-%m-%d")
        date_basis_default = "file_name" if m else "file_mtime"

    sheet_re = re.compile(source_cfg["sheetFilter"]) if source_cfg.get("sheetFilter") else None
    label = source_cfg.get("label") or path.stem
    results: list[dict[str, Any]] = []

    for sheet_name, rows in sheets.items():
        if sheet_re and not sheet_re.search(sheet_name):
            continue
        order_date = find_order_date(rows)
        pos = 0
        while True:
            found = find_header(rows, pos, source_cfg)
            if not found:
                break
            header_idx, mapping = found
            pos = header_idx + 1
            if source_cfg.get("columnOverrides"):
                for key, col_idx in source_cfg["columnOverrides"].items():
                    mapping[key] = int(col_idx)
            last_vendor: str | None = None
            source_type = str(source_cfg.get("sourceType") or "local_sheet")
            for r_idx in range(header_idx + 1, len(rows)):
                row = rows[r_idx]
                if not row:
                    continue
                next_hdr = find_header([row], 0, source_cfg)
                if next_hdr and next_hdr[0] == 0:
                    pos = r_idx
                    break
                name_val = row[mapping["name"]] if mapping["name"] < len(row) else None
                name = clean_text(name_val, 140)
                if not name:
                    last_vendor = None
                    continue
                if re.match(r"^(合计|总计|小计|汇总)", name):
                    stats["skippedSummaryRows"] += 1
                    continue
                if source_cfg.get("rowFilter") and mapping.get("filter") is not None:
                    fval = str(row[mapping["filter"]] if mapping["filter"] < len(row) else "") or ""
                    if not re.search(source_cfg["rowFilter"], fval):
                        stats["skippedFilteredStatusRows"] = stats.get("skippedFilteredStatusRows", 0) + 1
                        continue
                if source_cfg.get("stripInvoiceCategory"):
                    name = re.sub(r"[\*＊][^\*＊]+[\*＊]", " ", name).strip() or name

                spec = clean_text(row[mapping["spec"]], 140) if mapping["spec"] is not None and mapping["spec"] < len(row) else None
                raw_vendor = clean_text(row[mapping["vendor"]], 100) if mapping["vendor"] is not None and mapping["vendor"] < len(row) else None
                if source_cfg.get("excludeNamePattern") and re.search(source_cfg["excludeNamePattern"], name):
                    continue
                vendor = raw_vendor or (last_vendor if source_cfg.get("vendorForwardFill") else None)
                if vendor:
                    vendor = mask_mobile(vendor)
                if raw_vendor:
                    last_vendor = raw_vendor
                qty = parse_qty(row[mapping["qty"]]) if mapping["qty"] is not None and mapping["qty"] < len(row) else None
                note = clean_text(row[mapping["note"]], 160) if mapping["note"] is not None and mapping["note"] < len(row) else None
                if note:
                    note = mask_mobile(note)
                subtotal = parse_positive_number(row[mapping["subtotal"]]) if mapping["subtotal"] is not None and mapping["subtotal"] < len(row) else None
                url = find_url(row)
                quoted_at = order_date or default_date
                date_basis = "order_date" if order_date else date_basis_default
                if mapping.get("date") is not None and mapping["date"] < len(row):
                    raw_d = row[mapping["date"]]
                    if isinstance(raw_d, (int, float)) and 30000 < raw_d < 80000:
                        quoted_at = (datetime(1899, 12, 30) + timedelta(days=float(raw_d))).strftime("%Y-%m-%d")
                        date_basis = "excel_serial_date"
                    else:
                        dm = re.search(r"(\d{4})-(\d{1,2})-(\d{1,2})", str(raw_d or ""))
                        if dm:
                            quoted_at = f"{dm.group(1)}-{int(dm.group(2)):02d}-{int(dm.group(3)):02d}"
                            date_basis = "sheet_date_column"

                emitted = 0
                if source_cfg.get("derivedUnitFromAmount") and mapping.get("subtotal") is not None:
                    total_val = parse_positive_number(row[mapping["subtotal"]]) if mapping["subtotal"] < len(row) else None
                    if total_val and qty and qty > 0:
                        price = round(total_val / qty, 6)
                        extra_notes = ["单价由实付金额÷数量均摊（可能含运费或混规格），仅作学习参考不进自动预算"]
                        if source_cfg.get("rowFilter") and mapping.get("filter") is not None:
                            fval = str(row[mapping["filter"]])
                            if "核减" in fval:
                                extra_notes.append(f"报销状态为{fval}，金额可能有核减")
                        part_id, method, code = matcher.match(f"{name} {spec or ''}")
                        if part_id is not None and part_id not in matcher.catalog:
                            part_id, method, code = None, "none", None
                        kind_label = str(source_cfg.get("priceKindOverride") or "实付均摊单价")
                        raw_id = f"{path.resolve()}|{sheet_name}|{r_idx + 1}|derived|{kind_label}"
                        results.append({
                            "id": hashlib.sha1(raw_id.encode("utf-8")).hexdigest()[:20],
                            "sourceType": str(source_cfg.get("sourceType") or "payment_record"),
                            "partId": part_id,
                            "name": name,
                            "modelSpec": spec,
                            "priceCny": round(price, 6),
                            "currency": "CNY",
                            "priceKind": kind_label,
                            "quantity": qty,
                            "vendor": vendor,
                            "quotedAt": quoted_at,
                            "dateBasis": date_basis,
                            "url": url,
                            "sourceFile": label,
                            "sourcePath": str(path.resolve()),
                            "sheetName": sheet_name,
                            "rowNo": r_idx + 1,
                            "note": "；".join(extra_notes),
                            "warning": "；".join(extra_notes),
                            "reliableForBudget": False,
                            "matchMethod": method,
                            "matchCode": code,
                        })
                        emitted += 1
                        continue
                for col_idx, kind in mapping["prices"]:
                    raw_cell = row[col_idx] if col_idx < len(row) else None
                    price = parse_positive_number(raw_cell)
                    if price is None:
                        continue
                    kind_label = str(source_cfg.get("priceKindOverride") or kind)
                    warning, reliable = assess_reliability(kind, note, price, qty, subtotal)
                    extra_notes: list[str] = []
                    if isinstance(raw_cell, str) and re.match(r"^\s*估", raw_cell):
                        extra_notes.append('原表标注“估”的预算价，不进自动预算')
                        reliable = False
                    if isinstance(raw_cell, str) and len(re.findall(r"\d+(?:\.\d+)?", raw_cell)) >= 2 and not re.match(r"^\s*\d+(?:\.\d+)?\s*$", raw_cell.replace("¥", "").replace("￥", "")):
                        extra_notes.append(f"单元格含多个数值/规格报价({clean_text(raw_cell, 60)})，仅记录首值，不进自动预算")
                        reliable = False
                    if source_cfg.get("unverifiedQuantity"):
                        extra_notes.append("发票/清单金额为单笔合计（数量未逐项核对），不作单价自动预算")
                        reliable = False
                    if extra_notes:
                        warning = "；".join(filter(None, [warning] + extra_notes))
                        reliable = False

                    part_id, method, code = matcher.match(f"{name} {spec or ''}")
                    if part_id is not None and part_id not in matcher.catalog:
                        part_id, method, code = None, "none", None
                    raw_id = f"{path.resolve()}|{sheet_name}|{r_idx + 1}|{col_idx}|{kind_label}"
                    results.append(
                        {
                            "id": hashlib.sha1(raw_id.encode("utf-8")).hexdigest()[:20],
                            "sourceType": source_type,
                            "partId": part_id,
                            "name": name,
                            "modelSpec": spec,
                            "priceCny": round(price, 6),
                            "currency": "CNY",
                            "priceKind": kind_label,
                            "quantity": qty,
                            "vendor": vendor,
                            "quotedAt": quoted_at,
                            "dateBasis": date_basis,
                            "url": url,
                            "sourceFile": label,
                            "sourcePath": str(path.resolve()),
                            "sheetName": sheet_name,
                            "rowNo": r_idx + 1,
                            "note": note,
                            "warning": warning,
                            "reliableForBudget": reliable,
                            "matchMethod": method,
                            "matchCode": code,
                        }
                    )
                    emitted += 1
                if emitted == 0:
                    stats["skippedNoPriceRows"] += 1
            else:
                pos = len(rows)
            if pos <= header_idx:
                break
    return results


def iter_offer_quotes(snapshot_dir: Path, catalog: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    offers_dir = snapshot_dir / "data" / "offers"
    if not offers_dir.is_dir():
        return out
    for file in sorted(offers_dir.glob("*.json")):
        data = json.loads(file.read_text(encoding="utf-8"))
        for row_idx, item in enumerate(data if isinstance(data, list) else []):
            price = parse_positive_number(item.get("price_cny"))
            part_id = item.get("part_id")
            if price is None or not part_id or part_id not in catalog:
                continue
            title = clean_text(item.get("title"), 140) or part_id
            uid = f"offer|{file.name}|{row_idx}|{part_id}|{price}"
            out.append(
                {
                    "id": hashlib.sha1(uid.encode("utf-8")).hexdigest()[:20],
                    "sourceType": "robopedia_offer",
                    "partId": part_id,
                    "name": title,
                    "modelSpec": catalog[part_id].get("model"),
                    "priceCny": round(price, 6),
                    "currency": "CNY",
                    "priceKind": str(item.get("kind") or "渠道优惠"),
                    "quantity": None,
                    "vendor": clean_text(item.get("vendor"), 100),
                    "quotedAt": item.get("starts_on") or None,
                    "dateBasis": "offer",
                    "url": item.get("url") if isinstance(item.get("url"), str) and item.get("url", "").startswith("http") else None,
                    "sourceFile": f"RoboWiki offers/{file.name}",
                    "sourcePath": str(file.resolve()),
                    "sheetName": None,
                    "rowNo": None,
                    "note": clean_text(item.get("detail"), 140),
                    "warning": None,
                    "reliableForBudget": True,
                    "matchMethod": "offer_part_id",
                    "matchCode": None,
                }
            )
    return out


def iter_bom_quotes(snapshot_dir: Path, catalog: dict[str, dict[str, Any]], stats: dict[str, int]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    bom_dir = snapshot_dir / "data" / "boms"
    if not bom_dir.is_dir():
        return out
    for file in sorted(bom_dir.glob("*.json")):
        data = json.loads(file.read_text(encoding="utf-8"))
        if not isinstance(data, dict) or not isinstance(data.get("lines"), list):
            continue
        currency = str(data.get("currency") or "").upper()
        if currency and currency != "CNY":
            stats["skippedNonCnyBomFiles"] += 1
            continue
        fetched = (data.get("source") or {}).get("fetched_at") if isinstance(data.get("source"), dict) else None
        for line in data["lines"]:
            if not isinstance(line, dict):
                continue
            part_id = line.get("catalog_part_id")
            price = parse_positive_number(line.get("unit_price"))
            if not part_id or part_id not in catalog or price is None:
                continue
            if line.get("currency") and str(line["currency"]).upper() != "CNY":
                stats["skippedNonCnyBomLines"] += 1
                continue
            out.append(
                {
                    "id": hashlib.sha1(f"bom|{file.stem}|{line.get('id')}".encode("utf-8")).hexdigest()[:20],
                    "sourceType": "bom_reference",
                    "partId": part_id,
                    "name": clean_text(line.get("name"), 140) or catalog[part_id].get("model") or part_id,
                    "modelSpec": clean_text(line.get("spec"), 140),
                    "priceCny": round(price, 6),
                    "currency": "CNY",
                    "priceKind": "BOM参考价",
                    "quantity": line.get("qty") if isinstance(line.get("qty"), (int, float)) else None,
                    "vendor": clean_text(line.get("vendor"), 100),
                    "quotedAt": fetched or None,
                    "dateBasis": "bom_fetched_at" if fetched else "bom",
                    "url": line.get("product_url") if isinstance(line.get("product_url"), str) else None,
                    "sourceFile": f"RoboWiki BOM {file.stem}",
                    "sourcePath": str(file.resolve()),
                    "sheetName": None,
                    "rowNo": None,
                    "note": None,
                    "warning": None,
                    "reliableForBudget": True,
                    "matchMethod": "bom_part_id",
                    "matchCode": None,
                }
            )
    return out


def iter_taobao_quotes(root: Path, matcher: PartMatcher, stats: dict[str, int]) -> list[dict[str, Any]]:
    file = root / ".robopedia" / "taobao_dataset.json"
    if not file.is_file():
        return []
    data = json.loads(file.read_text(encoding="utf-8"))
    out: list[dict[str, Any]] = []
    for line in data.get("lines", []):
        if line.get("status") != "交易成功" or line.get("refundStatus"):
            stats["skippedNonCompletedOrders"] += 1
            continue
        price = parse_positive_number(line.get("unitPriceCny"))
        if price is None:
            continue
        title = clean_text(line.get("title"), 120) or "淘宝采购条目"
        sku = clean_text(line.get("skuText"), 100)
        # Strict model matching on title + SKU (do not blindly trust loose token matches).
        part_id, method, code = matcher.match(f"{title} {sku or ''}")
        part_info = matcher.catalog.get(part_id) or {}
        part_cat = str(part_info.get("category") or "")
        title_and_sku = f"{title} {sku or ''}"

        if part_id and re.search(r"包装清单|补差价|补运费|邮费专拍|定金专拍|专拍链接", sku or ""):
            is_accessory = True
            tb_warning = "SKU 为包装清单/补差/定金等非本体销售规格"
        elif part_id and re.search(r"适用|适配|兼容", title):
            is_accessory = True
            tb_warning = "标题含适用/适配/兼容字样，可能是配件而非本体"
        elif part_id and (
            (part_cat == "equipment" and re.search(r"配件|喷嘴|热端|热床|贴膜|硅胶|排线|保护套|散热块|显示屏", title_and_sku))
            or (part_cat not in ("chip", "connector", "structural") and "配件" in title)
        ):
            is_accessory = True
            tb_warning = "标题或 SKU 含耗材配件字样，可能不是该型号本体报价"
        else:
            is_accessory = False
            official_price = parse_positive_number(part_info.get("price_cny"))
            if official_price and official_price >= 10 and not (0.35 * official_price <= price <= 3 * official_price):
                is_accessory = True
                tb_warning = f"与目录参考价 ¥{official_price} 偏差超过 3 倍，可能为配件或不同规格，不进自动预算"
            else:
                tb_warning = None
        reliable = method in ("model_code", "override") and not is_accessory
        out.append(
            {
                "id": hashlib.sha1(f"tb|{line.get('key')}".encode("utf-8")).hexdigest()[:20],
                "sourceType": "taobao_order",
                "partId": part_id,
                "name": title,
                "modelSpec": sku,
                "priceCny": round(price, 6),
                "currency": "CNY",
                "priceKind": "淘宝实付单价",
                "quantity": line.get("quantity") if isinstance(line.get("quantity"), (int, float)) else None,
                "vendor": clean_text(line.get("shopName"), 100),
                "quotedAt": line.get("orderDay"),
                "dateBasis": "order_date",
                "url": line.get("itemUrl") if isinstance(line.get("itemUrl"), str) else None,
                "sourceFile": "本机淘宝订单快照（仅本地）",
                "sourcePath": "local-taobao-snapshot",
                "sheetName": None,
                "rowNo": None,
                "note": mask_mobile(f"SKU: {sku}") if sku else None,
                "warning": tb_warning,
                "reliableForBudget": reliable,
                "matchMethod": method,
                "matchCode": code,
            }
        )
    return out



def parse_pdf_motor_lines(lines: list[str], file_label: str, path: Path, source_cfg: dict[str, Any], matcher: PartMatcher) -> list[dict[str, Any]]:
    """Parse line-sequential PDF price exports formatted as: model -> color -> retail -> ship_price."""
    default_date = source_cfg.get("defaultDate") or datetime.fromtimestamp(path.stat().st_mtime).strftime("%Y-%m-%d")
    source_type = str(source_cfg.get("sourceType") or "wechat_file")
    model_rx = re.compile(r"^[A-Z]{2}[0-9A-Z]{6,}-[A-Z0-9]{1,2}$")
    non_empty = [(idx, ln.strip()) for idx, ln in enumerate(lines) if ln and ln.strip()]
    out: list[dict[str, Any]] = []
    seen: set[tuple[str, str, float]] = set()
    for pos, (_, text) in enumerate(non_empty):
        if not model_rx.match(text):
            continue
        if pos + 3 >= len(non_empty):
            continue
        color = non_empty[pos + 1][1]
        if len(color) > 3 or any(ch.isdigit() for ch in color):
            continue
        retail = parse_positive_number(non_empty[pos + 2][1])
        ship = parse_positive_number(non_empty[pos + 3][1])
        if not retail or not ship:
            continue
        part_id, method, code = matcher.match(text)
        for kind, price in (("单台零售价", retail), ("包邮价", ship)):
            key = (text, kind, round(price, 6))
            if key in seen:
                continue
            seen.add(key)
            out.append({
                "id": hashlib.sha1(f"pdf|{file_label}|{key}".encode("utf-8")).hexdigest()[:20],
                "sourceType": source_type,
                "partId": part_id,
                "name": text,
                "modelSpec": f"颜色 {color}",
                "priceCny": round(price, 6),
                "currency": "CNY",
                "priceKind": kind,
                "quantity": 1,
                "vendor": source_cfg.get("defaultVendor") or "微信电机报价 PDF",
                "quotedAt": default_date,
                "dateBasis": "config_date" if source_cfg.get("defaultDate") else "file_mtime",
                "url": None,
                "sourceFile": file_label,
                "sourcePath": str(path.resolve()),
                "sheetName": None,
                "rowNo": non_empty[pos][0] + 1,
                "note": "价格按 PDF 行序列提取，未把批发阶梯价混作单台价",
                "warning": None,
                "reliableForBudget": True,
                "matchMethod": method,
                "matchCode": code,
            })
    return out


def iter_pdf_lines_quotes(path: Path, source_cfg: dict[str, Any], matcher: PartMatcher) -> list[dict[str, Any]]:
    import fitz

    label = source_cfg.get("label") or path.stem
    doc = fitz.open(str(path))
    try:
        lines = [ln for page in doc for ln in page.get_text("text").splitlines()]
    finally:
        doc.close()
    return parse_pdf_motor_lines(lines, label, path, source_cfg, matcher)


def sanitize_wechat_text(text: str) -> str:
    clean = text.split("\x08")[0]
    if "<title>" in clean:
        m = re.search(r"<title>(.*?)</title>", clean, re.S)
        if m:
            clean = m.group(1)
    clean = re.sub(r"<[^>]+>", " ", clean)
    clean = re.sub(r"@[^\s\u2005@]{1,40}[\u2005\s]+", " ", clean)
    clean = re.sub(r"(?<!\d)1\d{10}(?!\d)", "", clean)
    clean = clean.replace("\u2005", " ")
    clean = re.sub(r"\s+", " ", clean).strip()
    return clean[:120]


CHAT_NOISE_RE = re.compile(
    r"报销|发票|转账|收款|众筹|集资|床位|住宿|队服|运费|邮费|打车|红包|预算|合计|总共|每人|奖学金|工资|奶茶|生活费|抽奖|免费领取"
)
EXPLICIT_PRICE_RES = [
    re.compile(r"(?:单价|报价|团购价|优惠价|折扣价|价格)\s*[:：是为]?\s*[¥￥]?\s*(\d+(?:\.\d+)?)\s*(?:元|块)?"),
    re.compile(r"(\d+(?:\.\d+)?)\s*(?:元|块)\s*/\s*(?:台|个|件|套)"),
]


def parse_wechat_chat_quote(text: str, day: str, source_label: str, matcher: PartMatcher, ts: int = 0) -> dict[str, Any] | None:
    clean = sanitize_wechat_text(text)
    if len(clean) < 5 or CHAT_NOISE_RE.search(clean):
        return None
    if re.search(r"\d+\s*套|一批|整批|合计|总共|总价|批发", clean):
        return None
    part_id, method, code = matcher.match(clean)
    if not part_id or method not in ("model_code", "override"):
        return None
    if re.search(r"\d+(?:\.\d+)?\s*[~～–至]\s*\d+(?:\.\d+)?", clean) or re.search(r"(?<![A-Z0-9])\d+(?:\.\d+)?\s+-\s+\d+(?:\.\d+)?", clean):
        return None

    price: float | None = None
    for rx in EXPLICIT_PRICE_RES:
        m = rx.search(clean)
        if m:
            price = parse_positive_number(m.group(1))
            break
    if price is None:
        yuan_amounts = re.findall(r"(\d+(?:\.\d+)?)\s*(?:元|块)", clean)
        yen_amounts = re.findall(r"[¥￥]\s*(\d+(?:\.\d+)?)", clean)
        distinct = {float(x) for x in yuan_amounts + yen_amounts if float(x) > 0}
        if len(distinct) == 1 and len(clean) <= 100:
            price = next(iter(distinct))
    if price is None or not (0.1 <= price <= 200000):
        return None
    # Exactly one price mention and exactly one catalog model code in the whole message.
    price_tokens = re.findall(
        r"[¥￥]\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:元|块)|(?:单价|报价|团购价|优惠价|折扣价|价格)\s*[:：是为]?\s*\d+(?:\.\d+)?",
        clean,
    )
    if len(price_tokens) != 1:
        return None
    upper_clean = clean.upper()
    mentioned_parts = {
        pid for pid, _label, rx in matcher.patterns
        if rx.search(upper_clean) and matcher._compatible(pid, upper_clean)
    }
    if len(mentioned_parts) != 1 or part_id not in mentioned_parts:
        return None

    approximate = bool(re.search(r"大概|左右|估计|可能|差不多", clean))
    warning = "口语约数报价，非精确单价，不进自动预算" if approximate else None
    raw_id = f"wx|{source_label}|{day}|{ts}|{part_id}|{round(price, 4)}|{clean[:24]}"
    model = str(matcher.catalog[part_id].get("model") or part_id)
    return {
        "id": hashlib.sha1(raw_id.encode("utf-8")).hexdigest()[:20],
        "sourceType": "wechat_quote",
        "partId": part_id,
        "name": f"{model}（微信报价）",
        "modelSpec": None,
        "priceCny": round(price, 6),
        "currency": "CNY",
        "priceKind": "微信群聊报价",
        "quantity": None,
        "vendor": None,
        "quotedAt": day,
        "dateBasis": "chat_date",
        "url": None,
        "sourceFile": source_label,
        "sourcePath": "local-wechat-messages",
        "sheetName": None,
        "rowNo": None,
        "note": clean,
        "warning": warning,
        "reliableForBudget": not approximate,
        "matchMethod": method,
        "matchCode": code,
    }


def iter_markdown_chat_quotes(path: Path, source_label: str, matcher: PartMatcher) -> list[dict[str, Any]]:
    raw = path.read_text(encoding="utf-8", errors="replace")
    blocks = re.findall(
        r"^- \[(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}(?::\d{2})?\] ([^\n:]+): ([\s\S]*?)(?=\n- \[|\Z)",
        raw,
        re.M,
    )
    out: list[dict[str, Any]] = []
    for day, sender, content in blocks:
        if "系统" in sender.strip():
            continue
        q = parse_wechat_chat_quote(content, day, source_label, matcher)
        if q:
            out.append(q)
    return out


def iter_live_wechat_fts_quotes(matcher: PartMatcher, stats: dict[str, int]) -> list[dict[str, Any]]:
    """Optional live query via local decrypted WeChat FTS cache (requires wechat_cli)."""
    import sqlite3
    try:
        from wechat_cli.core.context import AppContext
    except ImportError:
        stats["wechatFtsUnavailable"] = 1
        return []

    app = AppContext()
    fts_rel = r"message\message_fts.db"
    p = app.cache.get(fts_rel)
    if not p:
        stats["wechatFtsUnavailable"] = 1
        return []
    conn = sqlite3.connect(f"file:{p}?mode=ro", uri=True)
    out: list[dict[str, Any]] = []
    try:
        tables = [r[0] for r in conn.execute("select name from sqlite_master where type='table' and name like 'message_fts_v4_%_content'")]
        for t in tables:
            cur = conn.execute(
                f"select c0, c3, c6 from [{t}] where c0 like '%报价%' or c0 like '%单价%' or c0 like '%元/台%' or c0 like '%元/个%' or c0 like '%团购%'"
            )
            for txt, lt, ct in cur:
                if (int(lt or 0) & 0xFFFFFFFF) != 1 or not isinstance(txt, str):
                    continue
                stats["wechatFtsMessagesScanned"] = stats.get("wechatFtsMessagesScanned", 0) + 1
                if not ct:
                    continue
                day = datetime.fromtimestamp(int(ct)).strftime("%Y-%m-%d")
                q = parse_wechat_chat_quote(txt, day, "微信内部群聊（仅本地）", matcher, int(ct))
                if q:
                    out.append(q)
    finally:
        conn.close()

    out.sort(key=lambda q: (not q["reliableForBudget"], str(q["quotedAt"] or "")))
    dedup: dict[tuple[str | None, float, str | None], dict[str, Any]] = {}
    for q in out:
        key = (q["partId"], round(q["priceCny"], 4), q["quotedAt"])
        if key not in dedup:
            dedup[key] = q
    return list(dedup.values())

SOURCE_PRIORITY = {"taobao_order": 0, "local_sheet": 1, "wechat_file": 1, "robopedia_offer": 2, "bom_reference": 3, "wechat_quote": 4}


def build_local_price_map(quotes: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    best: dict[str, dict[str, Any]] = {}
    for q in sorted(
        quotes,
        key=lambda q: (
            str(q.get("quotedAt") or ""),
            -SOURCE_PRIORITY.get(q["sourceType"], 9),
        ),
        reverse=True,
    ):
        if not q["reliableForBudget"] or not q["partId"]:
            continue
        pid = q["partId"]
        if pid not in best:
            best[pid] = {
                "priceCny": q["priceCny"],
                "label": f"{q['priceKind']} · {q['sourceFile']}",
                "quotedAt": q.get("quotedAt"),
                "sourceType": q["sourceType"],
                "quoteId": q["id"],
            }
    return best


def run(root: Path, config_path: Path, db_path: Path | None = None) -> dict[str, Any]:
    config = json.loads(config_path.read_text(encoding="utf-8")) if config_path.is_file() else {}
    snapshot_dir = root / ".robopedia" / "snapshot"
    catalog: dict[str, dict[str, Any]] = {}
    for f in (snapshot_dir / "data" / "catalog").rglob("*.json"):
        arr = json.loads(f.read_text(encoding="utf-8"))
        for item in arr if isinstance(arr, list) else []:
            if isinstance(item, dict) and item.get("id"):
                catalog[item["id"]] = item
    if not catalog:
        raise RuntimeError("未找到本地 RoboWiki 快照目录，请先运行 pnpm robopedia:sync")

    matcher = PartMatcher(catalog, config.get("partOverrides"))
    stats = {
        "skippedSummaryRows": 0,
        "skippedNoPriceRows": 0,
        "skippedNonCnyBomFiles": 0,
        "skippedNonCnyBomLines": 0,
        "skippedNonCompletedOrders": 0,
        "missingSourceFiles": 0,
    }
    quotes: list[dict[str, Any]] = []
    files_read: list[str] = []
    for src in config.get("sources", []):
        p = Path(src["path"]).expanduser()
        if not p.is_absolute():
            p = (root / p).resolve()
        if not p.is_file():
            stats["missingSourceFiles"] += 1
            continue
        files_read.append(str(p))
        if src.get("type") == "pdf_lines":
            quotes.extend(iter_pdf_lines_quotes(p, src, matcher))
        else:
            quotes.extend(iter_sheet_quotes(p, src, matcher, stats))

    if config.get("wechatMarkdownPaths"):
        for md_path in config["wechatMarkdownPaths"]:
            mp = Path(md_path)
            if mp.is_file():
                quotes.extend(iter_markdown_chat_quotes(mp, str(config.get("wechatMarkdownLabel") or "NEC 微信群导出记录（仅本地）"), matcher))
    if config.get("includeWechatLiveFts", False):
        wx_quotes = iter_live_wechat_fts_quotes(matcher, stats)
        stats["wechatLiveFtsQuotesAdded"] = len(wx_quotes)
        quotes.extend(wx_quotes)
    for extra_path in config.get("extraQuoteJsonPaths", []):
        ep = Path(extra_path)
        if not ep.is_absolute():
            ep = (root / ep).resolve()
        if ep.is_file():
            payload = json.loads(ep.read_text(encoding="utf-8"))
            items = payload.get("quotes") if isinstance(payload, dict) else payload
            if isinstance(items, list):
                quotes.extend(x for x in items if isinstance(x, dict) and x.get("id") and x.get("priceCny"))

    if config.get("includeRoboWikiOffers", True):
        quotes.extend(iter_offer_quotes(snapshot_dir, catalog))
    if config.get("includeBomLines", True):
        quotes.extend(iter_bom_quotes(snapshot_dir, catalog, stats))
    if config.get("includeTaobaoOrders", True):
        quotes.extend(iter_taobao_quotes(root, matcher, stats))

    unique_quotes: dict[str, dict[str, Any]] = {}
    for q in quotes:
        unique_quotes.setdefault(q["id"], q)
    quotes = list(unique_quotes.values())
    quotes.sort(key=lambda q: (-(q["priceCny"] or 0), q["name"]))
    local_prices = build_local_price_map(quotes)

    official_unpriced_covered = [
        pid for pid in local_prices
        if not parse_positive_number(catalog[pid].get("price_cny"))
    ]
    by_type: dict[str, int] = {}
    for q in quotes:
        by_type[q["sourceType"]] = by_type.get(q["sourceType"], 0) + 1

    target_db = db_path or (root / ".robopedia" / "robopedia.sqlite")
    conn = sqlite3.connect(target_db)
    try:
        conn.executescript(QUOTES_DDL)
        conn.execute("DELETE FROM price_quotes")
        for q in quotes:
            conn.execute(
                """INSERT INTO price_quotes
                (id, source_type, part_id, name, model_spec, price_cny, currency, price_kind,
                 quantity, vendor, quoted_at, date_basis, url, source_file, sheet_name, row_no,
                 note, warning, reliable_for_budget, match_method, match_code)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                (
                    q["id"], q["sourceType"], q["partId"], q["name"], q["modelSpec"],
                    q["priceCny"], q["currency"], q["priceKind"], q["quantity"], q["vendor"],
                    q["quotedAt"], q["dateBasis"], q["url"], q["sourceFile"], q["sheetName"],
                    q["rowNo"], q["note"], q["warning"], 1 if q["reliableForBudget"] else 0,
                    q["matchMethod"], q["matchCode"],
                ),
            )
        conn.commit()
    finally:
        conn.close()

    # Strip absolute personal directory paths from browser JSON (basename + label suffice).
    public_quotes = [
        {k: v for k, v in q.items() if k != "sourcePath"}
        for q in quotes
    ]
    paid_learning: dict[str, Any] = {}
    tb_file = root / ".robopedia" / "taobao_dataset.json"
    if tb_file.is_file():
        try:
            tb = json.loads(tb_file.read_text(encoding="utf-8"))
            summary = tb.get("summary") or {}
            group_rows = []
            lines_all = tb.get("lines") or []
            for gid, ginfo in (summary.get("byGroup") or {}).items():
                unit_prices = sorted(
                    float(l["unitPriceCny"]) for l in lines_all
                    if l.get("group") == gid and isinstance(l.get("unitPriceCny"), (int, float)) and l.get("unitPriceCny") > 0
                )
                med = unit_prices[len(unit_prices) // 2] if unit_prices else None
                group_rows.append({
                    "group": gid,
                    "label": ginfo.get("label") or gid,
                    "goodsCny": ginfo.get("goodsCny") or 0,
                    "lineCount": ginfo.get("lineCount") or 0,
                    "orderCount": ginfo.get("orderCount") or 0,
                    "medianUnitPriceCny": round(med, 2) if med is not None else None,
                })
            group_rows.sort(key=lambda r: -r["goodsCny"])
            paid_learning["paidGroups"] = group_rows
            paid_learning["paidRange"] = summary.get("dateRange")
            paid_learning["roboticsGoodsCny"] = summary.get("roboticsGoodsCny")
        except Exception:
            pass

    output = {
        "learning": paid_learning,
        "meta": {
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "filesRead": len(files_read),
            "fileLabels": sorted({q["sourceFile"] for q in quotes if q["sourceType"] == "local_sheet"}),
            "totalQuotes": len(quotes),
            "bySourceType": by_type,
            "linkedQuotes": sum(1 for q in quotes if q["partId"]),
            "distinctPartsWithReliableQuote": len(local_prices),
            "officialUnpricedPartsCovered": len(official_unpriced_covered),
            "officialUnpricedPartIds": sorted(official_unpriced_covered),
            "stats": stats,
        },
        "localPrices": local_prices,
        "quotes": public_quotes,
    }
    out_file = root / ".robopedia" / "local_quotes.json"
    out_file.write_text(json.dumps(output, ensure_ascii=False), encoding="utf-8")
    return output


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    parser.add_argument("--config", type=Path, default=None)
    parser.add_argument("--db", type=Path, default=None)
    args = parser.parse_args()
    root = args.root.resolve()
    cfg = args.config or (root / ".robopedia" / "local-quote-sources.json")
    result = run(root, cfg, args.db)
    print(json.dumps(result["meta"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
