#!/usr/bin/env python3
"""Convert cached read-only Feishu (Lark) Base/Sheet exports into normalized price quotes.

The parser is pure and network-free so unit tests can feed synthetic fixtures.
It only reads whitelisted non-personal fields and never emits payer names,
invoice numbers, approver open_ids or attachment tokens.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path
from typing import Any

from import_local_quotes import (
    PartMatcher,
    clean_text,
    find_header,
    mask_mobile,
    norm_header,
    parse_positive_number,
    parse_qty,
)

FEISHU_BASE_MODES = {
    "报销记录": "reimburse",
    "采购清单": "list",
}

TRAVEL_RE = re.compile(r"客运|住宿|差旅|餐饮|打车|交通费|加油|过路费")


def unwrap_cell(value: Any) -> Any:
    if isinstance(value, list):
        if not value:
            return None
        if all(isinstance(x, str) for x in value):
            return "".join(value)
        texts = []
        for item in value:
            if isinstance(item, dict):
                if "text" in item:
                    texts.append(str(item["text"]))
                elif "name" in item:
                    texts.append(str(item["name"]))
                elif "link" in item:
                    texts.append(str(item["link"]))
        return " ".join(texts) if texts else None
    if isinstance(value, dict):
        for key in ("text", "name", "link", "value"):
            if key in value:
                return value[key]
    return value


def cell_str(value: Any, limit: int = 140) -> str | None:
    v = unwrap_cell(value)
    s = clean_text(v, limit)
    return mask_mobile(s) if s else None


def extract_url(value: Any) -> str | None:
    v = unwrap_cell(value)
    if not isinstance(v, str):
        return None
    m = re.search(r"https?://[A-Za-z0-9./_?=&%#:+\-~]+", v)
    return m.group(0)[:500] if m else None


def format_date(value: Any) -> str | None:
    v = unwrap_cell(value)
    if v is None:
        return None
    m = re.search(r"(\d{4})-(\d{1,2})-(\d{1,2})", str(v))
    if m:
        return f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    return None


def row_to_dict(fields: list[str], types: list[str], row: list[Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    for i, name in enumerate(fields):
        ftype = types[i] if i < len(types) else ""
        if ftype in ("attachment", "user", "person", "phone") or name in ("支付人", "审批人", "提交人", "申请人", "申请人 open_id"):
            continue
        if i < len(row):
            out[name] = row[i]
    return out


def pick_col(d: dict[str, Any], names: list[str]) -> Any:
    normalized = {norm_header(k): v for k, v in d.items()}
    for n in names:
        v = normalized.get(norm_header(n))
        if v is not None:
            return v
    return None


def make_quote(qid_seed: str, **fields: Any) -> dict[str, Any]:
    base = {
        "id": hashlib.sha1(qid_seed.encode("utf-8")).hexdigest()[:20],
        "sourceType": "feishu_quote",
        "partId": None,
        "name": "",
        "modelSpec": None,
        "priceCny": None,
        "currency": "CNY",
        "priceKind": "",
        "quantity": None,
        "vendor": None,
        "quotedAt": None,
        "dateBasis": "sheet",
        "url": None,
        "sourceFile": "",
        "sourcePath": "local-feishu-cache",
        "sheetName": None,
        "rowNo": None,
        "note": None,
        "warning": None,
        "reliableForBudget": False,
        "matchMethod": "none",
        "matchCode": None,
    }
    base.update(fields)
    return base


def convert_reimburse_row(d: dict[str, Any], matcher: PartMatcher, origin: str) -> dict[str, Any] | None:
    status = cell_str(d.get("报销状态"), 60) or ""
    if not re.search(r"已支付", status):
        return None
    name = cell_str(d.get("项目名称"), 120) or ""
    name = re.sub(r"[\*＊][^\*＊]+[\*＊]", " ", name)
    name = re.sub(r"\s+", " ", name).strip() or name
    if not name or TRAVEL_RE.search(name):
        return None
    amount = parse_positive_number(d.get("金额（以发票为准）"))
    if amount is None:
        return None
    part_id, method, code = matcher.match(name)
    warnings = ["飞书已支付发票单笔金额（数量未核对），仅作已付参考，不作单件单价自动预算"]
    if "核减" in status:
        warnings.append(f"报销状态为「{status}」，实际报销额可能有核减")
    return make_quote(
        f"{origin}|{d.get('序号')}|{name}|{amount}",
        sourceType="feishu_paid",
        partId=part_id,
        name=name,
        priceCny=round(amount, 6),
        priceKind="飞书已付发票金额(数量未核)",
        quotedAt=format_date(d.get("开票日期")) or format_date(d.get("报销提交日期")),
        dateBasis="invoice_date",
        sourceFile="飞书云表 · 报销记录（仅已支付）",
        note=cell_str(d.get("提交费用类别"), 60),
        warning="；".join(warnings),
        reliableForBudget=False,
        matchMethod=method,
        matchCode=code,
    )


def convert_list_row(d: dict[str, Any], matcher: PartMatcher, origin: str, row_idx: int) -> dict[str, Any] | None:
    name = cell_str(d.get("名称"), 120)
    if not name or re.match(r"^(合计|总计|小计)", name):
        return None
    raw_price = d.get("价格")
    price = parse_positive_number(raw_price)
    if price is None:
        return None
    multi = isinstance(raw_price, str) and len(re.findall(r"\d+(?:\.\d+)?", raw_price)) >= 2
    part_id, method, code = matcher.match(name)
    qty = parse_qty(d.get("数量"))
    reliable = part_id is not None and not multi
    warning = "价格文本含多个数值，仅提取首值，不进自动预算" if multi else None
    return make_quote(
        f"{origin}|{row_idx}|{name}|{price}",
        sourceType="feishu_quote",
        partId=part_id,
        name=name,
        priceCny=round(price, 6),
        priceKind="飞书采购清单价格",
        quantity=qty,
        url=extract_url(d.get("链接")),
        sourceFile="飞书多维表格 · 采购清单",
        warning=warning,
        reliableForBudget=reliable,
        matchMethod=method,
        matchCode=code,
    )


def convert_bom_sheet_quotes(cache_data: dict[str, Any], matcher: PartMatcher) -> tuple[list[dict[str, Any]], dict[str, int]]:
    rows = cache_data.get("rows") or []
    source_cfg = {
        "extraNameAliases": ["物料名称"],
        "extraPriceColumns": {"参考单价(元)": "飞书BOM参考单价", "参考单价": "飞书BOM参考单价"},
    }
    stats = {"bomSkippedNotBuying": 0, "bomSkippedEmptyPrice": 0}
    found = find_header(rows, 0, source_cfg)
    if not found:
        return [], stats
    header_idx, mapping = found
    header_norms = [norm_header(c) for c in rows[header_idx]]
    status_col = header_norms.index("状态") if "状态" in header_norms else None

    out: list[dict[str, Any]] = []
    label = f"飞书电子表格 · {cache_data.get('sheet_label')}（{cache_data.get('sheet_name')}）"
    for r_idx in range(header_idx + 1, len(rows)):
        row = rows[r_idx]
        if not row:
            continue
        name = clean_text(row[mapping["name"]]) if mapping["name"] < len(row) else None
        if not name or re.match(r"^(合计|总计|小计|填写说明)", name):
            continue
        status = str(row[status_col]).strip() if status_col is not None and status_col < len(row) and row[status_col] else ""
        note = clean_text(row[mapping["note"]], 120) if mapping["note"] is not None and mapping["note"] < len(row) else None
        if "不采购" in status or (note and "不计入预算" in note):
            stats["bomSkippedNotBuying"] += 1
            continue
        spec = clean_text(row[mapping["spec"]], 140) if mapping["spec"] is not None and mapping["spec"] < len(row) else None
        qty = parse_qty(row[mapping["qty"]]) if mapping["qty"] is not None and mapping["qty"] < len(row) else None
        col_idx, kind = mapping["prices"][0]
        raw_price = row[col_idx] if col_idx < len(row) else None
        price = parse_positive_number(raw_price)
        if price is None:
            stats["bomSkippedEmptyPrice"] += 1
            continue
        subtotal = parse_positive_number(row[mapping["subtotal"]]) if mapping.get("subtotal") is not None and mapping["subtotal"] < len(row) else None
        multi = isinstance(raw_price, str) and len(re.findall(r"\d+(?:\.\d+)?", raw_price)) >= 2

        reliable = True
        warnings: list[str] = []
        if status != "已确认":
            reliable = False
            warnings.append(f"状态为「{status or '未填'}」而非已确认，参数/型号可能未定，仅作参考不进自动预算")
        if multi:
            reliable = False
            warnings.append("参考单价含多个数值，仅取首值")
        if subtotal is not None and qty is not None and qty > 0 and abs(price * qty - subtotal) > max(1.0, 0.05 * subtotal):
            reliable = False
            warnings.append(f"参考单价×数量({price * qty:.2f})与小计({subtotal:.2f})不勾稽")

        part_id, method, code = matcher.match(f"{name} {spec or ''}")
        vendor = clean_text(row[mapping["vendor"]], 60) if mapping["vendor"] is not None and mapping["vendor"] < len(row) else None
        channel_note = f"采购渠道:{vendor}" if vendor else None
        combined_note = "；".join(filter(None, [note, channel_note])) or None

        out.append(make_quote(
            f"fs_bom|{cache_data.get('sheet_label')}|{cache_data.get('sheet_name')}|{r_idx + 1}|{col_idx}",
            sourceType="feishu_quote",
            partId=part_id,
            name=name,
            modelSpec=spec,
            priceCny=round(price, 6),
            priceKind=kind,
            quantity=qty,
            vendor=vendor if vendor and vendor not in ("—", "-") else None,
            quotedAt=format_date(row[mapping["date"]]) if mapping.get("date") is not None and mapping["date"] < len(row) else None,
            url=None,
            sourceFile=label,
            sheetName=str(cache_data.get("sheet_name") or ""),
            rowNo=r_idx + 1,
            note=combined_note,
            warning="；".join(warnings) if warnings else None,
            reliableForBudget=reliable,
            matchMethod=method,
            matchCode=code,
        ))
    return out, stats


def build_feishu_quotes(cache_dir: Path, matcher: PartMatcher) -> dict[str, Any]:
    quotes: list[dict[str, Any]] = []
    summary: dict[str, Any] = {"cacheFiles": 0, "skippedModes": [], "stats": {"bomSkippedNotBuying": 0, "bomSkippedEmptyPrice": 0}}

    for f in sorted(cache_dir.glob("*.json")):
        data = json.loads(f.read_text(encoding="utf-8"))
        summary["cacheFiles"] += 1
        if data.get("kind") == "base":
            label = str(data.get("base_label") or "")
            mode = FEISHU_BASE_MODES.get(label)
            if not mode:
                summary["skippedModes"].append(label)
                continue
            fields = data.get("fields") or []
            types = data.get("field_types") or []
            before = len(quotes)
            filtered = 0
            for idx, row in enumerate(data.get("rows") or []):
                if mode == "reimburse":
                    st = str(row[fields.index("报销状态")]) if "报销状态" in fields and fields.index("报销状态") < len(row) else ""
                    if "已支付" not in st:
                        filtered += 1
                d = row_to_dict(fields, types, row)
                q = convert_reimburse_row(d, matcher, label) if mode == "reimburse" else convert_list_row(d, matcher, label, idx)
                if q:
                    q["sheetName"] = str(data.get("table_name") or "")
                    quotes.append(q)
            summary.setdefault("bases", {})[label] = {
                "rawRows": len(data.get("rows") or []),
                "imported": len(quotes) - before,
                "skippedNotPaidStatus": filtered,
            }
        elif data.get("kind") == "sheet":
            if "项目采购标准BOM" not in str(data.get("sheet_label")):
                continue
            qs, st = convert_bom_sheet_quotes(data, matcher)
            quotes.extend(qs)
            summary["stats"]["bomSkippedNotBuying"] += st["bomSkippedNotBuying"]
            summary["stats"]["bomSkippedEmptyPrice"] += st["bomSkippedEmptyPrice"]

    # De-duplicate deterministically by id
    seen: set[str] = set()
    dedup: list[dict[str, Any]] = []
    for q in quotes:
        if q["id"] not in seen:
            seen.add(q["id"])
            dedup.append(q)
    summary["totalFeishuQuotes"] = len(dedup)
    summary["reliableFeishuUnitQuotes"] = sum(1 for q in dedup if q["reliableForBudget"])
    return {"quotes": dedup, "meta": summary}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", required=True, type=Path)
    parser.add_argument("--catalog-dir", required=True, type=Path, help="RoboWiki snapshot data/catalog 目录")
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()

    catalog: dict[str, dict[str, Any]] = {}
    for f in args.catalog_dir.rglob("*.json"):
        arr = json.loads(f.read_text(encoding="utf-8"))
        for item in arr if isinstance(arr, list) else []:
            if isinstance(item, dict) and item.get("id"):
                catalog[item["id"]] = item
    matcher = PartMatcher(catalog)
    result = build_feishu_quotes(args.cache.resolve(), matcher)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result["quotes"], ensure_ascii=False, indent=2), encoding="utf-8")
    meta_path = args.out.with_suffix(".meta.json")
    meta_path.write_text(json.dumps(result["meta"], ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result["meta"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
