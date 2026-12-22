#!/usr/bin/env python3
"""Build a local SQLite index from a verified RoboWiki data snapshot (stdlib only)."""

from __future__ import annotations

import argparse
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

SCHEMA_SQL = """
PRAGMA journal_mode = DELETE;
PRAGMA foreign_keys = ON;

CREATE TABLE meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE parts (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    subtype TEXT,
    vendor TEXT,
    vendor_cn TEXT,
    model TEXT,
    title TEXT,
    url TEXT,
    source_tier TEXT,
    verified INTEGER,
    last_checked TEXT,
    price_cny REAL,
    image_url TEXT,
    specs_json TEXT NOT NULL,
    raw_json TEXT NOT NULL
);
CREATE INDEX idx_parts_category ON parts(category);
CREATE INDEX idx_parts_source_tier ON parts(source_tier);
CREATE INDEX idx_parts_price ON parts(price_cny);

CREATE TABLE part_specs (
    part_id TEXT NOT NULL REFERENCES parts(id) ON DELETE CASCADE,
    key TEXT NOT NULL,
    num_value REAL,
    text_value TEXT,
    PRIMARY KEY (part_id, key)
);
CREATE INDEX idx_part_specs_key_num ON part_specs(key, num_value);
CREATE INDEX idx_part_specs_key_text ON part_specs(key, text_value);

CREATE TABLE robots (
    id TEXT PRIMARY KEY,
    subtype TEXT,
    vendor TEXT,
    model TEXT,
    title TEXT,
    source_tier TEXT,
    price_cny REAL,
    specs_json TEXT NOT NULL,
    raw_json TEXT NOT NULL
);

CREATE TABLE boms (
    robot_id TEXT PRIMARY KEY,
    currency TEXT,
    price_basis TEXT,
    totals_json TEXT,
    raw_json TEXT NOT NULL
);

CREATE TABLE bom_lines (
    robot_id TEXT NOT NULL REFERENCES boms(robot_id) ON DELETE CASCADE,
    line_id TEXT NOT NULL,
    line_no INTEGER NOT NULL,
    category TEXT,
    name TEXT,
    spec TEXT,
    qty REAL,
    unit TEXT,
    unit_price REAL,
    currency TEXT,
    subtotal REAL,
    catalog_part_id TEXT,
    supplier_id TEXT,
    vendor TEXT,
    product_url TEXT,
    notes TEXT,
    PRIMARY KEY (robot_id, line_id)
);
CREATE INDEX idx_bom_lines_part ON bom_lines(catalog_part_id);

CREATE TABLE materials (
    id TEXT PRIMARY KEY,
    kind TEXT,
    group_name TEXT,
    family TEXT,
    name TEXT,
    model TEXT,
    source_tier TEXT,
    specs_json TEXT NOT NULL,
    raw_json TEXT NOT NULL
);

CREATE TABLE offers (
    id TEXT PRIMARY KEY,
    part_id TEXT,
    vendor TEXT,
    kind TEXT,
    title TEXT,
    price_cny REAL,
    starts_on TEXT,
    expires_on TEXT,
    raw_json TEXT NOT NULL
);
CREATE INDEX idx_offers_part ON offers(part_id);

CREATE TABLE suppliers (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    listing TEXT,
    channel TEXT,
    tier TEXT,
    raw_json TEXT NOT NULL
);

CREATE TABLE software (
    id TEXT PRIMARY KEY,
    grp TEXT,
    name TEXT,
    license TEXT,
    repo TEXT,
    raw_json TEXT NOT NULL
);

CREATE TABLE protocols (
    id TEXT PRIMARY KEY,
    vendor TEXT,
    driver TEXT,
    bus TEXT,
    current_full_scale_A REAL,
    raw_json TEXT NOT NULL
);

CREATE VIEW actuator_selection AS
SELECT
    id, subtype, model, vendor, source_tier, price_cny, verified, last_checked,
    json_extract(specs_json, '$.tau_peak_Nm') AS tau_peak_Nm,
    json_extract(specs_json, '$.tau_rated_Nm') AS tau_rated_Nm,
    json_extract(specs_json, '$.tau_basis') AS tau_basis,
    json_extract(specs_json, '$.speed_noload_rpm') AS speed_noload_rpm,
    json_extract(specs_json, '$.speed_rated_rpm') AS speed_rated_rpm,
    json_extract(specs_json, '$.mass_kg') AS mass_kg,
    json_extract(specs_json, '$.voltage_V') AS voltage_V,
    json_extract(specs_json, '$.voltage_range_V') AS voltage_range_V,
    json_extract(specs_json, '$.gear') AS gear,
    json_extract(specs_json, '$.comm') AS comm
FROM parts
WHERE category = 'actuator';
"""


def _json_load(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _as_list(data: Any) -> list[dict[str, Any]]:
    if isinstance(data, list):
        return [x for x in data if isinstance(x, dict)]
    if isinstance(data, dict):
        for key in ("items", "parts", "robots", "materials"):
            if isinstance(data.get(key), list):
                return [x for x in data[key] if isinstance(x, dict)]
    return []


def _verified_flag(value: Any) -> int | None:
    if value is True:
        return 1
    if value is False:
        return 0
    if isinstance(value, (int, float)):
        return int(value)
    return None


def _insert_specs(conn: sqlite3.Connection, part_id: str, specs: dict[str, Any]) -> None:
    rows = []
    for key, value in specs.items():
        if isinstance(value, bool):
            rows.append((part_id, key, None, "true" if value else "false"))
        elif isinstance(value, (int, float)):
            rows.append((part_id, key, float(value), None))
        elif value is None:
            rows.append((part_id, key, None, None))
        elif isinstance(value, str):
            rows.append((part_id, key, None, value))
        else:
            rows.append((part_id, key, None, json.dumps(value, ensure_ascii=False)))
    conn.executemany(
        "INSERT INTO part_specs (part_id, key, num_value, text_value) VALUES (?, ?, ?, ?)",
        rows,
    )


def build_database(snapshot_dir: Path, db_path: Path, extra_meta: dict[str, Any] | None = None) -> dict[str, Any]:
    data_dir = snapshot_dir / "data"
    if not (data_dir / "taxonomy.json").is_file():
        raise FileNotFoundError(f"快照缺少 data/taxonomy.json: {snapshot_dir}")

    db_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = db_path.with_suffix(db_path.suffix + ".tmp")
    if tmp_path.exists():
        tmp_path.unlink()

    conn = sqlite3.connect(tmp_path)
    try:
        conn.executescript(SCHEMA_SQL)

        catalog_files = sorted((data_dir / "catalog").rglob("*.json"))
        part_count = 0
        for file in catalog_files:
            rel_dir = file.parent.name
            for item in _as_list(_json_load(file)):
                part_id = str(item["id"])
                specs = item.get("specs") if isinstance(item.get("specs"), dict) else {}
                category = str(item.get("category") or rel_dir)
                conn.execute(
                    """INSERT OR REPLACE INTO parts
                    (id, category, subtype, vendor, vendor_cn, model, title, url, source_tier,
                     verified, last_checked, price_cny, image_url, specs_json, raw_json)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                    (
                        part_id, category, item.get("subtype"), item.get("vendor"),
                        item.get("vendor_cn"), item.get("model"), item.get("title"),
                        item.get("url"), item.get("source_tier"),
                        _verified_flag(item.get("verified")), item.get("last_checked"),
                        item.get("price_cny"), specs.get("image_url"),
                        json.dumps(specs, ensure_ascii=False),
                        json.dumps(item, ensure_ascii=False),
                    ),
                )
                _insert_specs(conn, part_id, specs)
                part_count += 1

        robot_count = 0
        for file in sorted((data_dir / "robots").glob("*.json")):
            for item in _as_list(_json_load(file)):
                specs = item.get("specs") if isinstance(item.get("specs"), dict) else {}
                conn.execute(
                    "INSERT OR REPLACE INTO robots VALUES (?,?,?,?,?,?,?,?,?)",
                    (
                        item["id"], item.get("subtype"), item.get("vendor"), item.get("model"),
                        item.get("title"), item.get("source_tier"), item.get("price_cny"),
                        json.dumps(specs, ensure_ascii=False), json.dumps(item, ensure_ascii=False),
                    ),
                )
                robot_count += 1

        bom_dir = data_dir / "boms"
        bom_count = 0
        line_count = 0
        if bom_dir.is_dir():
            for file in sorted(bom_dir.glob("*.json")):
                bom = _json_load(file)
                if not isinstance(bom, dict) or not isinstance(bom.get("lines"), list):
                    continue
                robot_id = bom.get("robot_id") or file.stem
                conn.execute(
                    "INSERT OR REPLACE INTO boms VALUES (?,?,?,?,?)",
                    (
                        robot_id, bom.get("currency"), bom.get("price_basis"),
                        json.dumps(bom.get("totals"), ensure_ascii=False),
                        json.dumps(bom, ensure_ascii=False),
                    ),
                )
                bom_count += 1
                for idx, line in enumerate(bom["lines"], start=1):
                    conn.execute(
                        """INSERT OR REPLACE INTO bom_lines
                        (robot_id, line_id, line_no, category, name, spec, qty, unit,
                         unit_price, currency, subtotal, catalog_part_id, supplier_id,
                         vendor, product_url, notes)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
                        (
                            robot_id, str(line.get("id") or f"line-{idx:03d}"), idx,
                            line.get("category"), line.get("name"), line.get("spec"),
                            line.get("qty"), line.get("unit"), line.get("unit_price"),
                            line.get("currency"), line.get("subtotal"),
                            line.get("catalog_part_id"), line.get("supplier_id"),
                            line.get("vendor"), line.get("product_url"), line.get("notes"),
                        ),
                    )
                    line_count += 1

        material_count = 0
        materials_dir = data_dir / "materials"
        if materials_dir.is_dir():
            for file in sorted(materials_dir.glob("*.json")):
                for item in _as_list(_json_load(file)):
                    specs = item.get("specs") if isinstance(item.get("specs"), dict) else {}
                    conn.execute(
                        "INSERT OR REPLACE INTO materials VALUES (?,?,?,?,?,?,?,?,?)",
                        (
                            item["id"], item.get("category") or file.stem, item.get("group"),
                            item.get("family"), item.get("name"), item.get("model"),
                            item.get("source_tier"), json.dumps(specs, ensure_ascii=False),
                            json.dumps(item, ensure_ascii=False),
                        ),
                    )
                    material_count += 1

        offer_count = 0
        offers_dir = data_dir / "offers"
        if offers_dir.is_dir():
            for file in sorted(offers_dir.glob("*.json")):
                for item in _as_list(_json_load(file)):
                    conn.execute(
                        "INSERT OR REPLACE INTO offers VALUES (?,?,?,?,?,?,?,?,?)",
                        (
                            item["id"], item.get("part_id"), item.get("vendor"), item.get("kind"),
                            item.get("title"), item.get("price_cny"), item.get("starts_on"),
                            item.get("expires_on"), json.dumps(item, ensure_ascii=False),
                        ),
                    )
                    offer_count += 1

        supplier_count = 0
        suppliers_file = data_dir / "suppliers.json"
        if suppliers_file.is_file():
            for item in _as_list(_json_load(suppliers_file)):
                conn.execute(
                    "INSERT OR REPLACE INTO suppliers VALUES (?,?,?,?,?,?,?)",
                    (
                        item["id"], item.get("name"), item.get("category"), item.get("listing"),
                        item.get("channel"), item.get("tier"), json.dumps(item, ensure_ascii=False),
                    ),
                )
                supplier_count += 1

        software_count = 0
        software_file = data_dir / "software.json"
        if software_file.is_file():
            for item in _as_list(_json_load(software_file)):
                conn.execute(
                    "INSERT OR REPLACE INTO software VALUES (?,?,?,?,?,?)",
                    (
                        item["id"], item.get("group"), item.get("name"), item.get("license"),
                        item.get("repo"), json.dumps(item, ensure_ascii=False),
                    ),
                )
                software_count += 1

        protocol_count = 0
        protocols_file = data_dir / "protocols.json"
        if protocols_file.is_file():
            pdata = _json_load(protocols_file)
            for item in pdata.get("protocols", []) if isinstance(pdata, dict) else []:
                conn.execute(
                    "INSERT OR REPLACE INTO protocols VALUES (?,?,?,?,?,?)",
                    (
                        item["id"], item.get("vendor"), item.get("driver"), item.get("bus"),
                        item.get("current_full_scale_A"), json.dumps(item, ensure_ascii=False),
                    ),
                )
                protocol_count += 1

        counts = {
            "parts": part_count,
            "robots": robot_count,
            "boms": bom_count,
            "bom_lines": line_count,
            "materials": material_count,
            "offers": offer_count,
            "suppliers": supplier_count,
            "software": software_count,
            "protocols": protocol_count,
        }

        semantics = _json_load(snapshot_dir / "schema" / "semantics.json")
        meta = {
            "schema_ddl_version": "1",
            "built_at": datetime.now(timezone.utc).isoformat(),
            "semantics_version": str(semantics.get("version")),
            "counts": json.dumps(counts, ensure_ascii=False),
            **(extra_meta or {}),
        }
        conn.executemany(
            "INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)",
            list(meta.items()),
        )

        fk_errors = conn.execute("PRAGMA foreign_key_check").fetchall()
        if fk_errors:
            raise RuntimeError(f"SQLite 外键校验失败: {fk_errors[:5]}")
        integrity = conn.execute("PRAGMA integrity_check").fetchone()[0]
        if integrity != "ok":
            raise RuntimeError(f"SQLite integrity_check 失败: {integrity}")

        conn.commit()
    except Exception:
        conn.close()
        tmp_path.unlink(missing_ok=True)
        raise
    conn.close()
    tmp_path.replace(db_path)
    return {"dbPath": str(db_path.resolve()), "counts": counts, "semanticsVersion": semantics.get("version")}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", required=True, type=Path)
    parser.add_argument("--db", required=True, type=Path)
    parser.add_argument("--data-version", default=None)
    args = parser.parse_args()
    extra = {"data_version": args.data_version} if args.data_version else {}
    result = build_database(args.snapshot.resolve(), args.db.resolve(), extra)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
