#!/usr/bin/env python3
"""Build unified NEC component registry for BOTH human engineers and AI agents.

Every local artifact attached to a component is verified to exist on disk (and for STEP
files, verified to start with ISO-10303-21). Download URLs point to the local dev server
route /__robopedia/registry/file/<artifactId> which streams the exact verified file.

Outputs (all inside gitignored .robopedia/registry/):
  - components.json      ({ schemaVersion, meta, components })
  - components.jsonl     (one component JSON object per line, for RAG/embedding ingestion)
  - artifact_map.json    (artifactId -> { localPath, fileName, sizeBytes, contentType } for server)
  - components.sqlite    (relational tables + FTS5 search index for SQL combination queries)
  - schema.json          (JSON Schema draft-07 for a component record)
  - README-AI.md         (field dictionary, HTTP/SQL/Python combination recipes with absolute paths)
"""
from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
import os
import re
import sqlite3
from pathlib import Path
from typing import Any

from build_taobao_dataset import load_robowiki_parts
from build_step_catalog import is_step_header_ok

DOMAIN_LABELS: dict[str, str] = {
    "mechanical": "机械结构与传动",
    "hardware": "硬件电子与电源",
    "embedded": "嵌入式与控制",
    "vision": "视觉与感知",
    "equipment": "工具与仪器",
}

CAT_DOMAIN: dict[str, str] = {
    "actuator": "mechanical", "motor_bldc": "mechanical", "servo": "mechanical", "wheel": "mechanical", "structural": "mechanical",
    "esc": "hardware", "motor_driver": "hardware", "battery": "hardware", "power": "hardware", "charger": "hardware",
    "chip": "hardware", "connector": "hardware", "sensor": "hardware", "imu": "hardware", "module": "hardware", "referee": "hardware",
    "controller_low": "embedded", "controller_high": "embedded", "open_hw": "embedded",
    "camera": "vision", "lidar": "vision",
    "equipment": "equipment",
}

CAT_LABEL_FALLBACK: dict[str, str] = {
    "actuator": "关节电机/执行器", "motor_bldc": "无刷电机", "servo": "舵机", "wheel": "轮组", "structural": "结构件",
    "esc": "无刷电调", "motor_driver": "电机驱动器", "battery": "电池", "power": "电源模块", "charger": "充电器",
    "chip": "芯片", "connector": "连接器", "sensor": "传感器", "imu": "IMU 惯性测量", "module": "功能模块", "referee": "裁判系统模块",
    "controller_low": "底层主控板", "controller_high": "上层算力板", "open_hw": "开源硬件",
    "camera": "相机/深度视觉", "lidar": "激光雷达", "equipment": "设备与仪器",
}

SPEC_LABELS: dict[str, tuple[str, str]] = {
    "tau_peak_Nm": ("峰值扭矩", " N·m"), "tau_rated_Nm": ("额定扭矩", " N·m"), "tau_basis": ("扭矩口径", ""),
    "speed_rated_rpm": ("额定转速", " rpm"), "speed_noload_rpm": ("空载转速", " rpm"),
    "voltage_V": ("额定电压", " V"), "voltage_in_V": ("输入电压", " V"), "voltage_range_V": ("电压范围", ""),
    "mass_kg": ("质量", " kg"), "od_mm": ("外径", " mm"), "l_mm": ("长度", " mm"), "dims": ("尺寸", " mm"),
    "gear": ("减速比", ":1"), "kt_Nm_per_A": ("转矩常数 kt", " N·m/A"), "kv_rpm_per_V": ("KV 值", " rpm/V"),
    "i_peak_A": ("峰值电流", " A"), "i_rated_A": ("额定电流", " A"), "current_cont_A": ("持续电流", " A"),
    "comm": ("通信接口", ""), "mcu": ("MCU", ""), "clock_mhz": ("主频", " MHz"), "flash_kb": ("Flash", " KB"), "ram_kb": ("RAM", " KB"),
    "can": ("CAN 总线/路数", ""), "canfd": ("CANFD 接口", ""), "can_speed_mbps": ("CAN 速率", " Mbps"), "iface": ("接口", ""),
    "encoder": ("编码器", ""), "ip": ("防护等级", ""), "range_m": ("测距范围", " m"), "range_min_m": ("最小测距", " m"),
    "points_per_s": ("点频", " 点/秒"), "fov": ("视场角", ""), "accuracy": ("测距精度", ""), "slam_accuracy": ("SLAM 精度", ""),
    "fps": ("帧率", " FPS"), "depth_resolution": ("深度分辨率", ""), "rgb_resolution": ("RGB 分辨率", ""),
    "power_w": ("功耗", " W"), "power_peak_w": ("峰值功耗", " W"), "size_mm": ("尺寸", " mm"),
    "wavelength_nm": ("激光波长", " nm"), "package": ("封装", ""), "category_cn": ("器件类型", ""),
}

SKIP_SPEC_KEYS = {
    "doc_url", "doc_url_2", "url", "image_url", "image_source", "doc_pdf", "price_tiers", "tags", "params", "notes", "stock", "stock_lead",
    "lead_time", "jlc_library", "coupon", "lcsc_part", "inertia_basis", "armature_kgm2", "rotor_inertia_kgm2",
}

MODEL_SPEC_PRIORITY = [
    "tau_rated_Nm", "tau_peak_Nm", "voltage_V", "voltage_in_V", "speed_rated_rpm", "speed_noload_rpm",
    "mass_kg", "gear", "mcu", "comm", "current_cont_A", "canfd", "range_m", "points_per_s", "fov",
    "clock_mhz", "encoder", "dims", "od_mm", "size_mm", "ip", "power_w", "package",
]

KIND_LABELS: dict[str, str] = {
    "catalog_part": "参数目录部件",
    "owned_equipment": "NEC 自有/合作设备",
    "step_model": "本地三维模型件",
    "part_family": "本地标准件零件族",
    "procured_item": "淘宝实购部件",
}


def fmt_num(v: Any) -> str:
    if isinstance(v, float):
        if v.is_integer():
            return str(int(v))
        return f"{v:.5f}".rstrip("0").rstrip(".")
    if isinstance(v, bool):
        return "支持" if v else "不支持"
    return str(v)


def extract_bus_protocols(text: str) -> list[str]:
    t = (text or "").upper()
    out: list[str] = []
    checks = [
        ("canfd", r"CAN\s*-?\s*FD|FDCAN|CANFD"),
        ("can", r"\bCAN\b|CAN总线|CAN 总线|CAN、"),
        ("rs485", r"RS\s*-?\s*485|RS485"),
        ("rs232", r"RS\s*-?\s*232"),
        ("uart", r"\bUART\b|\bTTL\b|串口"),
        ("pwm", r"\bPWM\b"),
        ("usb", r"\bUSB\b"),
        ("ethercat", r"ETHERCAT"),
        ("canopen", r"CAN\s*-?\s*OPEN"),
    ]
    for code, pat in checks:
        if re.search(pat, t):
            out.append(code)
    # if canfd explicitly present and can only matched via substring avoid missing plain CAN; above regex handles
    return out


def build_spec_list(specs: dict[str, Any], limit: int = 14) -> list[dict[str, str]]:
    pairs: list[dict[str, str]] = []
    seen = set()
    for key in MODEL_SPEC_PRIORITY + sorted(k for k in specs if k not in MODEL_SPEC_PRIORITY):
        if key in SKIP_SPEC_KEYS or key in seen or key not in specs:
            continue
        val = specs[key]
        if val is None or val == "" or isinstance(val, (dict, list)):
            continue
        seen.add(key)
        label, unit = SPEC_LABELS.get(key, (key, ""))
        val_s = fmt_num(val)
        if unit and isinstance(val, (int, float)):
            val_s = val_s + unit
        pairs.append({"key": key, "label": label, "value": val_s})
        if len(pairs) >= limit:
            break
    return pairs


def load_taxonomy_labels(snap_data_dir: Path) -> dict[str, str]:
    labels = dict(CAT_LABEL_FALLBACK)
    tx = snap_data_dir / "taxonomy.json"
    if tx.exists():
        try:
            data = json.loads(tx.read_text(encoding="utf-8"))
            for c in data.get("categories", []):
                if c.get("id") and c.get("name"):
                    labels[c["id"]] = c["name"]
        except Exception:
            pass
    return labels


def slugify_ascii(s: str, fallback: str) -> str:
    s = s.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:48] or fallback


def make_aliases(model: str, brand: str | None) -> list[str]:
    aliases: list[str] = []
    m = (model or "").strip()
    compact = re.sub(r"[\s-]+", "", m)
    if compact and compact != m and len(compact) >= 4:
        aliases.append(compact)
    # core model without -2EC and version suffixes
    core = re.sub(r"\b[Vv]\d+(\.\d+)*\b", "", m).strip()
    core = re.sub(r"-2EC.*$", "", core, flags=re.I).strip()
    if core and core != m and core not in aliases and len(core) >= 3:
        aliases.append(core)
    m_dm = re.search(r"J(\d{4}[A-Z]?)", m.upper())
    if m_dm:
        code = m_dm.group(1)
        for cand in (f"DM{code}", f"J{code}"):
            if cand not in aliases and cand not in m.upper():
                aliases.append(cand)
            elif cand not in aliases:
                aliases.append(cand)
    # dedupe preserving order
    seen = set()
    out = []
    for a in aliases:
        if a.lower() not in seen and len(a) >= 3:
            seen.add(a.lower())
            out.append(a)
    return out[:5]


class ArtifactRegistry:
    def __init__(self):
        self.map: dict[str, dict[str, Any]] = {}
        self.by_path: dict[str, str] = {}

    def register(self, local_path: str | Path, label: str, fmt: str, source_type: str) -> dict[str, Any] | None:
        p = Path(str(local_path))
        try:
            if not p.is_file():
                return None
            sz = p.stat().st_size
            if sz <= 0:
                return None
            fmt_l = fmt.lower().lstrip(".")
            with open(p, "rb") as fh:
                head = fh.read(1024)
            if fmt_l in ("step", "stp") and not is_step_header_ok(head):
                return None
        except OSError:
            return None

        key = str(p.resolve()).lower()
        aid = self.by_path.get(key)
        if not aid:
            aid = "art_" + hashlib.sha1(key.encode("utf-8")).hexdigest()[:14]
            mime = mimetypes.guess_type(p.name)[0]
            if not mime:
                mime = {
                    "step": "application/step", "stp": "application/step", "sldprt": "application/octet-stream",
                    "pdf": "application/pdf", "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "zip": "application/zip",
                }.get(fmt_l, "application/octet-stream")
            self.by_path[key] = aid
            self.map[aid] = {
                "localPath": str(p.resolve()),
                "fileName": p.name,
                "sizeBytes": sz,
                "contentType": mime,
            }
        return {
            "artifactId": aid,
            "label": label,
            "format": fmt_l,
            "sizeBytes": self.map[aid]["sizeBytes"],
            "localPath": self.map[aid]["localPath"],
            "downloadUrl": f"/__robopedia/registry/file/{aid}",
            "sourceType": source_type,
            "verifiedOnDisk": True,
        }


def build_component_schema() -> dict[str, Any]:
    return {
        "$schema": "http://json-schema.org/draft-07/schema#",
        "title": "NEC Robopedia Component Registry Record",
        "type": "object",
        "required": [
            "id", "slug", "kind", "kindLabel", "name", "model", "domain", "domainLabel",
            "category", "categoryLabel", "description", "tags", "specs", "specList",
            "interfaces", "pricing", "artifacts", "downloadFormats", "hasLocalDownload",
            "hasModelDownload", "externalDownloads", "compatibilityNotes", "images", "relations", "searchText",
        ],
        "properties": {
            "id": {"type": "string", "description": "稳定唯一组件 ID，如 cmp_xxxx"},
            "slug": {"type": "string"},
            "kind": {"enum": list(KIND_LABELS.keys())},
            "kindLabel": {"type": "string"},
            "name": {"type": "string", "description": "面向成员阅读的中文/标准名称"},
            "model": {"type": "string", "description": "标准型号或零件族标识"},
            "brand": {"type": ["string", "null"]},
            "aliases": {"type": "array", "items": {"type": "string"}, "description": "常用别名与简写型号，便于 AI 与成员检索"},
            "domain": {"enum": list(DOMAIN_LABELS.keys())},
            "domainLabel": {"type": "string"},
            "category": {"type": "string"},
            "categoryLabel": {"type": "string"},
            "description": {"type": "string", "description": "一句话自然语言描述，含关键参数与来源说明"},
            "tags": {"type": "array", "items": {"type": "string"}},
            "specs": {"type": "object", "description": "结构化原始参数键值（数值型可直接用于筛选）"},
            "specList": {
                "type": "array",
                "items": {"type": "object", "required": ["label", "value"]},
                "description": "人类可读的中文参数标签值对列表",
            },
            "interfaces": {"type": "object", "description": "组合接口信息：bus 总线协议数组、voltageLabel 电压、voltageV 数值电压"},
            "pricing": {"type": "object", "description": "currency / catalogPriceCny / marketPriceCny / educationPriceCny / ownedAvgUnitPriceCny（null 表示未知，非 0）"},
            "supplier": {"type": ["object", "null"]},
            "artifacts": {
                "type": "array",
                "description": "经磁盘验证真实存在的本地可下载文件列表",
                "items": {
                    "type": "object",
                    "required": ["artifactId", "label", "format", "sizeBytes", "localPath", "downloadUrl", "sourceType"],
                    "properties": {
                        "artifactId": {"type": "string"},
                        "label": {"type": "string"},
                        "format": {"type": "string"},
                        "sizeBytes": {"type": "integer", "minimum": 1},
                        "localPath": {"type": "string", "description": "本机绝对路径，可直接交给 SolidWorks 打开"},
                        "downloadUrl": {"type": "string", "description": "本地开发服务器真实 HTTP 下载路径"},
                        "sourceType": {"type": "string"},
                    },
                },
            },
            "downloadFormats": {"type": "array", "items": {"type": "string"}},
            "hasLocalDownload": {"type": "boolean"},
            "hasModelDownload": {"type": "boolean", "description": "是否含 STEP / SLDPRT 三维模型或零件下载文件"},
            "externalDownloads": {"type": "array", "description": "外部官方资料/说明书 PDF 链接（区别于本地下载直链）"},
            "compatibilityNotes": {"type": "array", "items": {"type": "string"}},
            "images": {"type": "array", "items": {"type": "string"}},
            "primaryImage": {"type": ["string", "null"]},
            "relations": {
                "type": "array",
                "items": {"type": "object", "required": ["type", "targetId", "note"]},
            },
            "searchText": {"type": "string", "description": "供全文检索拼接的型号/别名/中文描述/参数值汇总"},
        },
    }


def create_sqlite(sqlite_path: Path, components: list[dict[str, Any]], art_map: dict[str, dict[str, Any]]) -> None:
    tmp = sqlite_path.with_suffix(".sqlite.tmp")
    if tmp.exists():
        tmp.unlink()
    conn = sqlite3.connect(str(tmp))
    try:
        conn.executescript(
            """
            PRAGMA journal_mode = DELETE;
            CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
            CREATE TABLE components (
                id TEXT PRIMARY KEY,
                slug TEXT NOT NULL,
                kind TEXT NOT NULL,
                name TEXT NOT NULL,
                model TEXT NOT NULL,
                brand TEXT,
                domain TEXT NOT NULL,
                domain_label TEXT NOT NULL,
                category TEXT NOT NULL,
                category_label TEXT NOT NULL,
                description TEXT NOT NULL,
                tags_json TEXT NOT NULL,
                specs_json TEXT NOT NULL,
                spec_list_json TEXT NOT NULL,
                interfaces_json TEXT NOT NULL,
                pricing_json TEXT NOT NULL,
                primary_image TEXT,
                has_local_download INTEGER NOT NULL,
                has_model_download INTEGER NOT NULL,
                download_formats TEXT NOT NULL,
                search_text TEXT NOT NULL
            );
            CREATE INDEX idx_comp_domain ON components(domain);
            CREATE INDEX idx_comp_category ON components(category);
            CREATE INDEX idx_comp_kind ON components(kind);
            CREATE INDEX idx_comp_model ON components(model);
            CREATE INDEX idx_comp_model_dl ON components(has_model_download);

            CREATE TABLE artifacts (
                artifact_id TEXT PRIMARY KEY,
                format TEXT NOT NULL,
                size_bytes INTEGER NOT NULL,
                local_path TEXT NOT NULL,
                content_type TEXT NOT NULL,
                download_url TEXT NOT NULL
            );
            CREATE INDEX idx_art_format ON artifacts(format);

            CREATE TABLE component_artifacts (
                component_id TEXT NOT NULL REFERENCES components(id) ON DELETE CASCADE,
                artifact_id TEXT NOT NULL REFERENCES artifacts(artifact_id) ON DELETE CASCADE,
                label TEXT NOT NULL,
                PRIMARY KEY (component_id, artifact_id)
            );
            CREATE INDEX idx_ca_comp ON component_artifacts(component_id);
            CREATE INDEX idx_ca_art ON component_artifacts(artifact_id);

            CREATE TABLE component_tags (
                component_id TEXT NOT NULL REFERENCES components(id) ON DELETE CASCADE,
                tag TEXT NOT NULL,
                PRIMARY KEY (component_id, tag)
            );
            CREATE INDEX idx_ct_tag ON component_tags(tag);

            CREATE TABLE relations (
                src_id TEXT NOT NULL,
                rel_type TEXT NOT NULL,
                dst_id TEXT NOT NULL,
                note TEXT NOT NULL,
                PRIMARY KEY (src_id, rel_type, dst_id)
            );
            """
        )
        conn.execute("INSERT INTO meta VALUES (?, ?)", ("schemaVersion", "1.0.0"))

        for c in components:
            conn.execute(
                "INSERT INTO components VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (
                    c["id"], c["slug"], c["kind"], c["name"], c["model"], c["brand"], c["domain"], c["domainLabel"],
                    c["category"], c["categoryLabel"], c["description"],
                    json.dumps(c["tags"], ensure_ascii=False), json.dumps(c["specs"], ensure_ascii=False),
                    json.dumps(c["specList"], ensure_ascii=False), json.dumps(c["interfaces"], ensure_ascii=False),
                    json.dumps(c["pricing"], ensure_ascii=False), c["primaryImage"],
                    1 if c["hasLocalDownload"] else 0, 1 if c["hasModelDownload"] else 0,
                    "," + ",".join(c["downloadFormats"]) + "," if c["downloadFormats"] else "",
                    c["searchText"],
                ),
            )
            for t in c["tags"]:
                conn.execute("INSERT OR IGNORE INTO component_tags VALUES (?,?)", (c["id"], t))
            for a in c["artifacts"]:
                m = art_map[a["artifactId"]]
                conn.execute(
                    "INSERT OR REPLACE INTO artifacts VALUES (?,?,?,?,?,?)",
                    (a["artifactId"], a["format"], a["sizeBytes"], m["localPath"], m["contentType"], a["downloadUrl"]),
                )
                conn.execute(
                    "INSERT OR IGNORE INTO component_artifacts VALUES (?,?,?)",
                    (c["id"], a["artifactId"], a["label"]),
                )
            for r in c["relations"]:
                conn.execute(
                    "INSERT OR IGNORE INTO relations VALUES (?,?,?,?)",
                    (c["id"], r["type"], r["targetId"], r["note"]),
                )

        has_fts = True
        try:
            conn.execute("CREATE VIRTUAL TABLE components_fts USING fts5(component_id UNINDEXED, name, model, search_text)")
            for c in components:
                conn.execute(
                    "INSERT INTO components_fts VALUES (?,?,?,?)",
                    (c["id"], c["name"], c["model"], c["searchText"]),
                )
        except sqlite3.OperationalError:
            has_fts = False
        conn.execute("INSERT INTO meta VALUES (?,?)", ("fts5Enabled", "1" if has_fts else "0"))
        conn.commit()
        conn.close()
        os.replace(tmp, sqlite_path)
    except Exception:
        conn.close()
        tmp.unlink(missing_ok=True)
        raise


def build_component_registry(repo_root: Path) -> dict[str, Any]:
    rb = repo_root / ".robopedia"
    out_dir = rb / "registry"
    out_dir.mkdir(parents=True, exist_ok=True)

    parts = load_robowiki_parts(rb / "snapshot" / "data" / "catalog")
    parts_by_id = {p["id"]: p for p in parts}
    tax_labels = load_taxonomy_labels(rb / "snapshot" / "data")

    taobao_file = rb / "taobao_dataset.json"
    taobao = json.loads(taobao_file.read_text(encoding="utf-8")) if taobao_file.exists() else {}
    steps_file = rb / "step_catalog.json"
    steps_data = json.loads(steps_file.read_text(encoding="utf-8")) if steps_file.exists() else {"items": []}
    plib_file = rb / "parts_library.json"
    plib = json.loads(plib_file.read_text(encoding="utf-8")) if plib_file.exists() else {"families": [], "kits": []}

    art_reg = ArtifactRegistry()
    comps: dict[str, dict[str, Any]] = {}

    # Pre-index order line evidence by matched part
    lines_by_part: dict[str, list[dict[str, Any]]] = {}
    for ln in taobao.get("lines", []):
        mp = ln.get("matchedPart")
        if mp and mp.get("id"):
            lines_by_part.setdefault(mp["id"], []).append(ln)

    edu_by_part: dict[str, dict[str, Any]] = {}
    for r in taobao.get("educationDiscounts", []):
        mp = r.get("matchedPart")
        if mp and mp.get("id") and mp["id"] not in edu_by_part:
            edu_by_part[mp["id"]] = r

    steps_by_part: dict[str, list[dict[str, Any]]] = {}
    for s in steps_data["items"]:
        for pid in s.get("relatedPartIds", []):
            steps_by_part.setdefault(pid, []).append(s)

    def base_pricing() -> dict[str, Any]:
        return {
            "currency": "CNY", "catalogPriceCny": None, "marketPriceCny": None,
            "educationPriceCny": None, "ownedAvgUnitPriceCny": None,
        }

    def register_images_artifacts(image_url: str | None) -> tuple[list[str], list[dict[str, Any]]]:
        """Return browser-usable image URL + verified image file artifact (if cached locally)."""
        if not image_url:
            return [], []
        browser_urls = [image_url]
        local_file: Path | None = None
        if image_url.startswith("/__robopedia/tb-img/"):
            local_file = rb / "taobao-images" / image_url.rsplit("/", 1)[-1]
        elif image_url.startswith("/__robopedia/nec-asset/"):
            local_file = rb / "nec-assets" / image_url.rsplit("/", 1)[-1]
        arts = []
        if local_file and local_file.exists():
            ext = local_file.suffix.lower().lstrip(".") or "jpg"
            a = art_reg.register(local_file, "商品/设备实物参考图（本地原图）", ext, "本机图片文件")
            if a:
                arts.append(a)
        return browser_urls, arts

    # 1. Build components for parts with STEPs, purchase evidence, education prices, or actuator category
    candidate_parts = []
    for p in parts:
        if steps_by_part.get(p["id"]) or lines_by_part.get(p["id"]) or edu_by_part.get(p["id"]) or p.get("category") == "actuator":
            candidate_parts.append(p)

    for p in candidate_parts:
        pid = p["id"]
        cid = "cmp_" + hashlib.sha1(f"part:{pid}".encode("utf-8")).hexdigest()[:12]
        cat = p.get("category") or "other"
        domain = CAT_DOMAIN.get(cat, "hardware")
        cat_label = tax_labels.get(cat, cat)
        brand = (p.get("vendor_cn") or "").split(" ")[0] if p.get("vendor_cn") else ((p.get("vendor") or "").split(" ")[0] or None)
        model = p.get("model") or p.get("title") or pid
        specs = dict(p.get("specs") or {})
        spec_list = build_spec_list(specs)
        pricing = base_pricing()
        pricing["catalogPriceCny"] = p.get("price_cny")

        lns = lines_by_part.get(pid, [])
        owned_avg = None
        supplier = None
        order_count = 0
        images: list[str] = []
        image_arts: list[dict[str, Any]] = []
        if lns:
            priced = [x["unitPriceCny"] for x in lns if x.get("unitPriceCny") is not None]
            owned_avg = round(sum(priced) / len(priced), 2) if priced else None
            order_ids = {x["orderId"] for x in lns}
            order_count = len(order_ids)
            pricing["ownedAvgUnitPriceCny"] = owned_avg
            # primary supplier = shop with most lines
            shop_counts: dict[str, int] = {}
            for x in lns:
                shop_counts[x["shopName"]] = shop_counts.get(x["shopName"], 0) + 1
            top_shop = sorted(shop_counts.items(), key=lambda kv: -kv[1])[0][0]
            shop_lines = [x for x in lns if x["shopName"] == top_shop]
            so_ids = {x["orderId"] for x in shop_lines}
            supplier = {
                "shopName": top_shop,
                "shopUrl": shop_lines[0].get("shopUrl"),
                "orderCount": len(so_ids),
                "repurchaseCount": max(0, len(so_ids) - 1),
                "totalQuantityForPart": sum(x["quantity"] for x in shop_lines),
                "source": "淘宝有效订单（机器人相关行）",
            }
            # images up to 3 distinct local item images
            seen_im = set()
            for x in sorted(lns, key=lambda z: z["orderTime"], reverse=True):
                u = x.get("imageLocal") or x.get("imageRemote")
                if u and u not in seen_im:
                    seen_im.add(u)
                    urls, iarts = register_images_artifacts(u)
                    images.extend(urls)
                    for ia in iarts:
                        if ia["artifactId"] not in {a["artifactId"] for a in image_arts}:
                            image_arts.append(ia)
                if len(images) >= 3:
                    break

        edu = edu_by_part.get(pid)
        if edu:
            pricing["educationPriceCny"] = edu.get("eduPriceCny")
            pricing["marketPriceCny"] = edu.get("marketPriceCny")
        elif p.get("price_cny") and not pricing["marketPriceCny"]:
            # keep marketPrice null unless official market list states it; catalogPrice separate
            pass

        bus_text = " ".join(str(v) for k, v in specs.items() if k in ("comm", "iface") and isinstance(v, str))
        bus = extract_bus_protocols(bus_text)
        interfaces = {
            "bus": bus,
            "voltageLabel": next((s["value"] for s in spec_list if s["key"] in ("voltage_V", "voltage_in_V", "voltage_range_V")), None),
            "voltageV": next((specs[k] for k in ("voltage_V", "voltage_in_V") if isinstance(specs.get(k), (int, float))), None),
            "note": "bus 为部件支持的总线协议标识；CANFD 向下兼容 CAN 规则见选型标准。",
        }

        artifacts: list[dict[str, Any]] = []
        seen_aids = set()
        for a in image_arts:
            artifacts.append(a)
            seen_aids.add(a["artifactId"])
        for s in steps_by_part.get(pid, []):
            a = art_reg.register(s["localPath"], f"{s['originLabel']} STEP 模型（{s['fileName']}）", "step", s["originLabel"])
            if a and a["artifactId"] not in seen_aids:
                artifacts.append(a)
                seen_aids.add(a["artifactId"])

        aliases = make_aliases(model, brand)
        tags = list(dict.fromkeys(([brand] if brand else []) + [cat_label, model] + interfaces["bus"] + aliases[:2]))[:10]
        name = p.get("title") or (f"{brand or ''} {model}".strip())

        desc_parts = [f"{name}（{cat_label}）"]
        spec_sentence = "、".join(f"{x['label']} {x['value']}" for x in spec_list[:3])
        if spec_sentence:
            desc_parts.append(f"主要参数：{spec_sentence}")
        if edu and edu.get("eduPriceCny"):
            desc_parts.append(f"NEC 官方教育优惠价 ¥{edu['eduPriceCny']}")
        if owned_avg:
            desc_parts.append(f"淘宝实购均价约 ¥{owned_avg}（{order_count} 笔有效订单）")
        step_cnt = sum(1 for a in artifacts if a["format"] in ("step", "stp"))
        if step_cnt:
            desc_parts.append(f"已挂载 {step_cnt} 个本地验证可下载 STEP 三维模型")

        comp = {
            "id": cid,
            "slug": slugify_ascii(f"{brand or ''}-{model}", cid),
            "kind": "catalog_part",
            "kindLabel": KIND_LABELS["catalog_part"],
            "name": name,
            "model": model,
            "brand": brand,
            "aliases": aliases,
            "domain": domain,
            "domainLabel": DOMAIN_LABELS[domain],
            "category": cat,
            "categoryLabel": cat_label,
            "description": "；".join(desc_parts) + "。",
            "tags": tags,
            "specs": specs,
            "specList": spec_list,
            "interfaces": interfaces,
            "pricing": pricing,
            "supplier": supplier,
            "artifacts": artifacts,
            "downloadFormats": sorted({a["format"] for a in artifacts}),
            "hasLocalDownload": len(artifacts) > 0,
            "hasModelDownload": any(a["format"] in ("step", "stp", "sldprt") for a in artifacts),
            "externalDownloads": (
                ([{"label": "原厂说明书 PDF 下载（外部官方地址）", "url": specs["doc_pdf"]}] if specs.get("doc_pdf") else [])
                + ([{"label": "原厂/目录资料页", "url": p["url"]}] if p.get("url") else [])
            ),
            "compatibilityNotes": [],
            "images": images,
            "primaryImage": images[0] if images else None,
            "relations": [],
            "searchText": " ".join([
                name, model, brand or "", cat_label, domain, " ".join(aliases), " ".join(tags),
                " ".join(str(x["value"]) for x in spec_list),
                " ".join(str(ln["title"]) for ln in lns[:5]),
                "有本地STEP下载" if step_cnt else "",
            ]).lower(),
        }
        # raw specs doc_pdf kept out of specs? We left specs full clean from load_robowiki_parts (clean_part removed image fields, doc_pdf kept in specs) -> remove doc_pdf from specs to keep clean numeric specs tidy? Keep doc_pdf fine but remove from specs display; specs holds it harmlessly. Remove for tidiness:
        comp["specs"] = {k: v for k, v in specs.items() if k != "doc_pdf"}
        comps[cid] = comp

    # 2. Merge or create NEC owned_equipment components
    for asset in taobao.get("necAssets", []):
        cp = asset.get("catalogPart")
        # find matching catalog part component id directly
        target_cid = None
        if cp and cp.get("id"):
            target_cid = "cmp_" + hashlib.sha1(f"part:{cp['id']}".encode("utf-8")).hexdigest()[:12]
        if target_cid and target_cid in comps:
            comp = comps[target_cid]
            comp["ownedEquipment"] = {
                "assetId": asset["id"], "sourceType": asset["sourceType"], "sourceRef": asset["sourceRef"],
                "nonOrderEvidence": asset.get("nonOrderEvidence"), "ownedEvidence": asset.get("ownedEvidence"),
            }
            comp["kindLabel"] = f"{comp['kindLabel']} · NEC 自有档案"
            for u in asset.get("images", []):
                urls, _ = register_images_artifacts(u)
                for iu in urls:
                    if iu not in comp["images"]:
                        comp["images"].append(iu)
            if comp["images"]:
                comp["primaryImage"] = comp["images"][0]
            # attach asset-linked STEPs not already attached
            existing_aids = {a["artifactId"] for a in comp["artifacts"]}
            for s in steps_data["items"]:
                if asset["id"] in s.get("relatedAssetIds", []):
                    a = art_reg.register(s["localPath"], f"{s['originLabel']} STEP 模型（{s['fileName']}）", "step", s["originLabel"])
                    if a and a["artifactId"] not in existing_aids:
                        comp["artifacts"].append(a)
                        existing_aids.add(a["artifactId"])
            # local PDF manuals for dm-mc02 board
            if asset["id"] == "nec-dm-mc-board02":
                doc_dir = Path("D:/Project_env/dm-mc02/说明书")
                for pdf in sorted(doc_dir.glob("*.pdf")):
                    a = art_reg.register(pdf, f"官方说明书 PDF（{pdf.name}）", "pdf", "本地说明书文件")
                    if a and a["artifactId"] not in existing_aids:
                        comp["artifacts"].append(a)
                        existing_aids.add(a["artifactId"])
            comp["downloadFormats"] = sorted({a["format"] for a in comp["artifacts"]})
            comp["hasLocalDownload"] = len(comp["artifacts"]) > 0
            comp["hasModelDownload"] = any(a["format"] in ("step", "stp", "sldprt") for a in comp["artifacts"])
            comp["description"] = asset["description"] + " " + comp["description"]
            comp["searchText"] += " " + asset["description"] + " " + " ".join(p["value"] for p in asset.get("params", []))
            comp["searchText"] = comp["searchText"].lower()
        else:
            cid = "cmp_" + hashlib.sha1(f"asset:{asset['id']}".encode("utf-8")).hexdigest()[:12]
            if cid in comps:
                continue
            pricing = base_pricing()
            oe = asset.get("ownedEvidence") or {}
            pricing["ownedAvgUnitPriceCny"] = oe.get("avgUnitPriceCny")
            noe = asset.get("nonOrderEvidence") or {}
            if noe.get("unitPriceCny"):
                pricing["educationPriceCny"] = noe.get("unitPriceCny")
            if noe.get("listPriceCny"):
                pricing["marketPriceCny"] = noe.get("listPriceCny")
            specs = {p["label"]: p["value"] for p in asset.get("params", [])}
            spec_list = [{"key": p["label"], "label": p["label"], "value": p["value"]} for p in asset.get("params", [])][:12]
            bus = extract_bus_protocols(asset["description"] + " " + " ".join(p["value"] for p in asset.get("params", [])))
            images = list(asset.get("images") or [])
            if not images and oe.get("sampleImage"):
                images = [oe["sampleImage"]]
            artifacts = []
            seen_aids = set()
            for s in steps_data["items"]:
                if asset["id"] in s.get("relatedAssetIds", []):
                    a = art_reg.register(s["localPath"], f"{s['originLabel']} STEP（{s['fileName']}）", "step", s["originLabel"])
                    if a and a["artifactId"] not in seen_aids:
                        artifacts.append(a)
                        seen_aids.add(a["artifactId"])
            for u in asset.get("images", []):
                _, iarts = register_images_artifacts(u)
                for ia in iarts:
                    if ia["artifactId"] not in seen_aids:
                        artifacts.append(ia)
                        seen_aids.add(ia["artifactId"])
            if asset["id"] == "nec-dm-mc-board02":
                for pdf in sorted(Path("D:/Project_env/dm-mc02/说明书").glob("*.pdf")):
                    a = art_reg.register(pdf, f"官方说明书 PDF（{pdf.name}）", "pdf", "本地说明书文件")
                    if a and a["artifactId"] not in seen_aids:
                        artifacts.append(a)
                        seen_aids.add(a["artifactId"])

            comps[cid] = {
                "id": cid, "slug": slugify_ascii(asset["model"], cid), "kind": "owned_equipment", "kindLabel": KIND_LABELS["owned_equipment"],
                "name": asset["name"], "model": asset["model"], "brand": None, "aliases": make_aliases(asset["model"], None),
                "domain": asset["group"], "domainLabel": DOMAIN_LABELS.get(asset["group"], asset["group"]),
                "category": asset["group"], "categoryLabel": asset["categoryLabel"],
                "description": asset["description"], "tags": list(dict.fromkeys([asset["categoryLabel"], asset["sourceType"]] + asset.get("orderKeywords", [])[:3]))[:10],
                "specs": specs, "specList": spec_list,
                "interfaces": {"bus": bus, "voltageLabel": None, "voltageV": None},
                "pricing": pricing, "supplier": None,
                "artifacts": artifacts, "downloadFormats": sorted({a["format"] for a in artifacts}),
                "hasLocalDownload": len(artifacts) > 0,
                "hasModelDownload": any(a["format"] in ("step", "stp", "sldprt") for a in artifacts),
                "externalDownloads": [],
                "compatibilityNotes": [],
                "images": images, "primaryImage": images[0] if images else None,
                "ownedEquipment": {
                    "assetId": asset["id"], "sourceType": asset["sourceType"], "sourceRef": asset["sourceRef"],
                    "nonOrderEvidence": asset.get("nonOrderEvidence"), "ownedEvidence": asset.get("ownedEvidence"),
                },
                "relations": [],
                "searchText": (asset["name"] + " " + asset["model"] + " " + asset["description"] + " " + " ".join(p["value"] for p in asset.get("params", []))).lower(),
            }

    # 3. Attach leftover STEPs not referenced by any catalog part into step_model components grouped by tag/name
    referenced_step_paths = set()
    for c in comps.values():
        for a in c["artifacts"]:
            if a["format"] in ("step", "stp"):
                referenced_step_paths.add(a["localPath"].lower())

    step_groups: dict[str, list[dict[str, Any]]] = {}
    for s in steps_data["items"]:
        if s["localPath"].lower() in referenced_step_paths:
            continue
        if s["category"] == "pcb_3d":
            continue  # tiny SMD package footprints are in part families; skip cluttering AI registry with thousands of tiny chips
        if s["category"] == "motor_lib" and len(step_groups) > 3000:
            continue
        tag = s["modelTags"][0] if s.get("modelTags") else s["category"]
        key = f"{s['category']}|{tag}"
        step_groups.setdefault(key, []).append(s)

    for gkey, items in step_groups.items():
        # skip grouping entire motor_lib SW标准库 with generic labels into huge blobs -> one component per file for non-model-tag items
        if items[0]["category"] == "motor_lib":
            groups_to_emit = [[x] for x in items]
        else:
            groups_to_emit = [items[:8]]
        for grp in groups_to_emit:
            first = grp[0]
            gk = gkey if len(grp) > 1 else f"file:{first['id']}"
            cid = "cmp_" + hashlib.sha1(f"stepgrp:{gk}".encode("utf-8")).hexdigest()[:12]
            if cid in comps:
                continue
            model_label = first["modelTags"][0] if first.get("modelTags") else first["name"][:28]
            domain = "mechanical"
            if first["category"] == "board":
                domain = "embedded"
            elif first["category"] == "pcb_3d":
                domain = "hardware"
            artifacts = []
            seen_aids = set()
            for s in grp:
                a = art_reg.register(s["localPath"], f"{s['originLabel']}：{s['fileName']}", "step", s["originLabel"])
                if a and a["artifactId"] not in seen_aids:
                    artifacts.append(a)
                    seen_aids.add(a["artifactId"])
            tags = list(dict.fromkeys(first.get("modelTags", []) + [first["categoryLabel"]]))[:8]
            name = first["name"] if len(grp) == 1 else f"{model_label} 相关三维模型（{len(grp)} 个文件）"
            comps[cid] = {
                "id": cid, "slug": slugify_ascii(model_label, cid), "kind": "step_model", "kindLabel": KIND_LABELS["step_model"],
                "name": name, "model": model_label, "brand": None,
                "aliases": make_aliases(model_label, None),
                "domain": domain, "domainLabel": DOMAIN_LABELS[domain],
                "category": first["category"], "categoryLabel": first["categoryLabel"],
                "description": f"{name}，来源：{first['sourceRef']}。提供 {len(artifacts)} 个本地已验证的 STEP/STP 下载文件。",
                "tags": tags, "specs": {"文件数量": len(artifacts), "总大小MB": round(sum(a["sizeBytes"] for a in artifacts) / 1024 / 1024, 2)},
                "specList": [{"key": "文件数量", "label": "模型文件数", "value": f"{len(artifacts)} 个"}],
                "interfaces": {"bus": [], "voltageLabel": None, "voltageV": None},
                "pricing": base_pricing(), "supplier": None,
                "artifacts": artifacts, "downloadFormats": sorted({a["format"] for a in artifacts}),
                "hasLocalDownload": len(artifacts) > 0,
                "hasModelDownload": len(artifacts) > 0,
                "externalDownloads": ([{"label": "模型来源仓库页面", "url": first["sourceUrl"]}] if first.get("sourceUrl") else []),
                "compatibilityNotes": [],
                "images": [], "primaryImage": None,
                "relations": [],
                "searchText": (name + " " + model_label + " " + " ".join(tags) + " " + first["sourceRef"]).lower(),
            }

    # 4. Part families from local SolidWorks parts library (real .sldprt download samples per family)
    for fam in plib.get("families", []):
        cid = "cmp_" + hashlib.sha1(f"family:{fam['familyId']}".encode("utf-8")).hexdigest()[:12]
        artifacts = []
        seen_aids = set()
        for it in fam.get("items", [])[:6]:
            a = art_reg.register(it["localPath"], f"零件规格：{it['fileName']}", "sldprt", f"{fam['libraryName']} 本地零件库")
            if a and a["artifactId"] not in seen_aids:
                artifacts.append(a)
                seen_aids.add(a["artifactId"])
        domain = "hardware" if fam["partGroup"] == "elec_mechanic" else "mechanical"
        tags = list(dict.fromkeys([fam["partGroupLabel"], fam["category"], fam["libraryName"]] + fam.get("specTokens", [])[:4]))[:10]
        desc = (
            f"本地标准件零件族「{fam['title']}」（{fam['category']}，来源 {fam['libraryName']}），"
            f"共收录 {fam['partCount']} 个规格零件文件；已附 {len(artifacts)} 个代表性 .sldprt 规格直链下载，完整规格目录可一键复制路径。"
        )
        comps[cid] = {
            "id": cid, "slug": slugify_ascii(f"{fam['category']}-{fam['title']}", cid),
            "kind": "part_family", "kindLabel": KIND_LABELS["part_family"],
            "name": f"{fam['title']}（{fam['partCount']} 个规格零件族）",
            "model": fam["title"], "brand": None, "aliases": fam.get("specTokens", [])[:3],
            "domain": domain, "domainLabel": DOMAIN_LABELS[domain],
            "category": fam["partGroup"], "categoryLabel": fam["partGroupLabel"],
            "description": desc, "tags": tags,
            "specs": {"规格总数": fam["partCount"], "零件库来源": fam["libraryName"], "源目录": fam["sourceDir"]},
            "specList": [
                {"key": "规格总数", "label": "本地规格数量", "value": f"{fam['partCount']} 个"},
                {"key": "零件库来源", "label": "所属零件库", "value": fam["libraryName"]},
            ],
            "interfaces": {"bus": [], "voltageLabel": None, "voltageV": None},
            "pricing": base_pricing(), "supplier": None,
            "artifacts": artifacts, "downloadFormats": sorted({a["format"] for a in artifacts}),
            "hasLocalDownload": len(artifacts) > 0, "hasModelDownload": len(artifacts) > 0,
            "externalDownloads": [],
            "compatibilityNotes": [],
            "images": [], "primaryImage": None,
            "familyInfo": {"familyId": fam["familyId"], "sourceDir": fam["sourceDir"], "partCount": fam["partCount"], "truncatedDownloadSamples": max(0, fam["partCount"] - len(artifacts))},
            "relations": [],
            "searchText": (f"{fam['title']} {fam['category']} {fam['partGroupLabel']} {fam['libraryName']} " + " ".join(tags) + " " + desc).lower(),
        }

    # 4.5 Notable procured items not in catalog (real purchase price, supplier & downloadable product image)
    unmatched_lines = [ln for ln in taobao.get("lines", []) if not ln.get("matchedPart")]
    proc_by_item: dict[str, list[dict[str, Any]]] = {}
    for ln in unmatched_lines:
        k = ln.get("itemId") or f"{ln['title']}|{ln.get('skuText')}"
        proc_by_item.setdefault(k, []).append(ln)
    proc_ranked = sorted(proc_by_item.values(), key=lambda arr: -sum(x.get("lineGoodsCny") or 0 for x in arr))[:80]
    proc_subs = {"actuator", "esc_driver", "mcu", "edge_compute", "sensor", "power", "battery", "instrument", "comm"}
    for grp in proc_ranked:
        if grp[0].get("subcategory") not in proc_subs:
            continue
        cid = "cmp_" + hashlib.sha1(f"proc:{grp[0]['key'].split('_')[0]}_{grp[0]['itemId'] or grp[0]['title'][:20]}".encode("utf-8")).hexdigest()[:12]
        if cid in comps:
            continue
        first = grp[0]
        order_ids = {x["orderId"] for x in grp}
        prices = [x["unitPriceCny"] for x in grp if x.get("unitPriceCny") is not None]
        avg_p = round(sum(prices) / len(prices), 2) if prices else None
        pricing = base_pricing()
        pricing["ownedAvgUnitPriceCny"] = avg_p
        supplier = {
            "shopName": first["shopName"], "shopUrl": first.get("shopUrl"),
            "orderCount": len(order_ids), "repurchaseCount": max(0, len(order_ids) - 1),
            "totalQuantityForPart": sum(x["quantity"] for x in grp),
            "source": "淘宝有效订单",
        }
        images = []
        artifacts = []
        seen_aids = set()
        u = first.get("imageLocal") or first.get("imageRemote")
        if u:
            urls, iarts = register_images_artifacts(u)
            images.extend(urls)
            for ia in iarts:
                if ia["artifactId"] not in seen_aids:
                    artifacts.append(ia)
                    seen_aids.add(ia["artifactId"])
        domain = CAT_DOMAIN.get(first.get("subcategory"), "hardware")
        if first.get("subcategory") == "actuator":
            domain = "mechanical"
        desc = (
            f"淘宝有效采购部件：{first['title']}（购买规格：{first.get('skuText') or '默认'}）。"
            f"累计 {len(order_ids)} 笔有效订单（复购 {max(0, len(order_ids) - 1)} 次），实付均价约 ¥{avg_p}。"
            + ("附本地缓存商品图可直接下载。" if artifacts else "")
        )
        comps[cid] = {
            "id": cid, "slug": slugify_ascii(first.get("brand") or "item", cid) + "-" + cid[-6:],
            "kind": "procured_item", "kindLabel": KIND_LABELS["procured_item"],
            "name": first["title"][:60], "model": (first.get("skuText") or first["title"][:20])[:28],
            "brand": first.get("brand"), "aliases": [], "domain": domain, "domainLabel": DOMAIN_LABELS.get(domain, domain),
            "category": first.get("subcategory") or "procured", "categoryLabel": first.get("subcategory") or "采购部件",
            "description": desc, "tags": list(dict.fromkeys(([first.get("brand")] if first.get("brand") else []) + [domain]))[:8],
            "specs": {"购买数量": sum(x["quantity"] for x in grp), "实付均价元": avg_p},
            "specList": [
                {"key": "avg", "label": "实付均价", "value": f"¥{avg_p}" if avg_p is not None else "未报价"},
                {"key": "qty", "label": "累计件数", "value": str(sum(x["quantity"] for x in grp))},
                {"key": "sku", "label": "购买规格", "value": first.get("skuText") or "默认"},
            ],
            "interfaces": {"bus": extract_bus_protocols(first["title"] + " " + (first.get("skuText") or "")), "voltageLabel": None, "voltageV": None},
            "pricing": pricing, "supplier": supplier,
            "artifacts": artifacts, "downloadFormats": sorted({a["format"] for a in artifacts}),
            "hasLocalDownload": len(artifacts) > 0, "hasModelDownload": False,
            "externalDownloads": ([{"label": "淘宝商品链接", "url": first["itemUrl"]}] if first.get("itemUrl") else []),
            "compatibilityNotes": [], "images": images, "primaryImage": images[0] if images else None,
            "relations": [],
            "searchText": (first["title"] + " " + (first.get("skuText") or "") + " " + first["shopName"] + " 采购").lower(),
        }

    # 5. Grounded compatibility notes & relations from local 26RC电控预算清单 pairings (read evidence above)
    def find_comp_by_model(sub: str) -> str | None:
        sub_c = re.sub(r"[\s-]", "", sub.lower())
        for cid, c in comps.items():
            if sub_c and sub_c in re.sub(r"[\s-]", "", (c.get("model") or "").lower()) and c.get("category") in ("actuator", "esc"):
                return cid
        return None

    m3508_cid = find_comp_by_model("M3508")
    gm6020_cid = find_comp_by_model("GM6020")
    m2006_cid = find_comp_by_model("M2006")
    c620_cid = None
    c615_cid = None
    c610_cid = None
    for cid, c in comps.items():
        if c.get("category") == "esc":
            mu = (c.get("model") or "").upper()
            if mu == "C620":
                c620_cid = cid
            elif mu == "C615":
                c615_cid = cid
            elif mu == "C610":
                c610_cid = cid

    pair_evidence = [
        (m3508_cid, c620_cid, "26RC电控预算清单 / 采购发票资产：M3508 配套 C620 电调（或 50A 6S BLHeli32 平替电调，预算单价 ¥89）", "C620 驱动 M3508（依据：本地 26RC电控预算清单与发票资产）"),
        (gm6020_cid, c615_cid, "26RC电控预算清单：GM6020 配套 C615 或 60A 6S BLHeli32 平替电调（预算单价 ¥99）", "C615 配套 GM6020（依据：本地 26RC电控预算清单）"),
        (m2006_cid, c610_cid, "26RC电控预算清单：M2006 配套 C610 或 30A 6S BLHeli32 平替电调（预算单价 ¥59）", "C610/30A 电调配套 M2006（依据：本地 26RC电控预算清单）"),
    ]
    for m_cid, e_cid, note, rev_note in pair_evidence:
        if m_cid and m_cid in comps:
            comps[m_cid]["compatibilityNotes"].append(note)
        if m_cid and e_cid and m_cid in comps and e_cid in comps and e_cid != m_cid:
            comps[m_cid]["relations"].append({"type": "power_pair", "targetId": e_cid, "note": note})
            comps[e_cid]["relations"].append({"type": "power_pair", "targetId": m_cid, "note": rev_note})
            if rev_note not in comps[e_cid]["compatibilityNotes"]:
                comps[e_cid]["compatibilityNotes"].append(rev_note)

    # order artifacts: exact-model match first, then 3D models, PDFs, images
    fmt_prio = {"step": 0, "stp": 0, "sldprt": 1, "pdf": 2}
    for c in comps.values():
        model_tokens = [re.sub(r"[^A-Z0-9]", "", t.upper()) for t in (c.get("modelTagsForSort") or [])]
        m_base = re.search(r"(J\d{4}|RMD-?\d+|\d{4,5}|C6\d{2})", (c.get("model") or "").upper())
        exact_hint = m_base.group(1).replace("-", "") if m_base else ""

        def a_rank(a):
            fn_u = re.sub(r"[^A-Z0-9]", "", a["localPath"].split("\\")[-1].split("/")[-1].upper())
            exact_bonus = 0 if (exact_hint and exact_hint in fn_u) else 1
            return (exact_bonus, fmt_prio.get(a["format"], 5), a["sizeBytes"])

        c["artifacts"].sort(key=a_rank)
        c.pop("modelTagsForSort", None)

    # sort components deterministically
    out_list = sorted(
        comps.values(),
        key=lambda c: (
            0 if c["hasModelDownload"] else 1,
            0 if c.get("ownedEquipment") else 1,
            c["domain"], c["categoryLabel"], c["name"],
        ),
    )

    meta = {
        "schemaVersion": "1.0.0",
        "componentCount": len(out_list),
        "uniqueArtifactCount": len(art_reg.map),
        "componentsWithLocalDownload": sum(1 for c in out_list if c["hasLocalDownload"]),
        "componentsWithModelDownload": sum(1 for c in out_list if c["hasModelDownload"]),
        "byKind": {k: sum(1 for c in out_list if c["kind"] == k) for k in KIND_LABELS},
        "domainLabels": DOMAIN_LABELS,
        "kindLabels": KIND_LABELS,
        "fieldDictionary": {
            "id": "稳定组件 ID（确定性 sha1 生成，跨次重建不变）",
            "name / model / aliases": "中文名称 / 标准型号 / 常见别名，供人与 AI 共同辨认",
            "specs / specList": "specs 为结构化键值（可精确筛选数值）；specList 为中文标签参数对（可直接展示）",
            "interfaces": "组合接口：bus 总线数组（canfd/can/rs485/uart/pwm/usb/ethercat/canopen）与电压信息，用于 AI 组合兼容性判断",
            "pricing": "catalogPriceCny 目录参考价、marketPriceCny 官方市场参考价、educationPriceCny 教育优惠价、ownedAvgUnitPriceCny 淘宝实购均价（null=未知非 0）",
            "artifacts": "本地已验证真实文件：downloadUrl 为 HTTP 直链（开发服务器），localPath 为本机绝对路径（可直接 SolidWorks 打开）",
            "externalDownloads": "外部原厂说明书 PDF 或资料页（与本地直链区分）",
            "hasModelDownload": "是否包含 STEP / SLDPRT 三维模型或零件文件（AI 建模组合优先筛选）",
            "downloadFormats": "本地下载文件格式集合，如 ['step']、['sldprt']",
            "relations / compatibilityNotes": "有本地采购清单依据的配套关系与电调搭配说明",
        },
        "compatibilityGuide": [
            "电机关节组合：先按 interfaces.voltageV / 电压档位匹配电源与控制器电压，再取执行器与主控 interfaces.bus 交集（CANFD 向下兼容 CAN 需按项目选型标准判定）。",
            "驱动器配对：优先查 relations 中 type='power_pair' 的有本地预算清单依据边，其次参考 compatibilityNotes。",
            "模型文件获取：先筛选 hasModelDownload=true 的组件，遍历其 artifacts 取 format='step' 的 downloadUrl 下载文件或 localPath 直接打开。",
        ],
    }

    out = {"schemaVersion": "1.0.0", "meta": meta, "components": out_list}

    # Atomic writes
    for fname, data in (("components.json", out), ("artifact_map.json", art_reg.map)):
        tmp = out_dir / (fname + ".tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, out_dir / fname)

    jsonl_tmp = out_dir / "components.jsonl.tmp"
    with open(jsonl_tmp, "w", encoding="utf-8") as fh:
        for c in out_list:
            fh.write(json.dumps(c, ensure_ascii=False) + "\n")
    os.replace(jsonl_tmp, out_dir / "components.jsonl")

    (out_dir / "schema.json").write_text(json.dumps(build_component_schema(), ensure_ascii=False, indent=2), encoding="utf-8")
    create_sqlite(out_dir / "components.sqlite", out_list, art_reg.map)

    abs_sqlite = str((out_dir / "components.sqlite").resolve())
    abs_jsonl = str((out_dir / "components.jsonl").resolve())
    abs_json = str((out_dir / "components.json").resolve())
    readme = f"""# NEC 组件注册库（AI 与团队共用 · Component Registry v1.0.0）

本目录由 `scripts/robopedia/build_component_registry.py` 生成，全部文件只存本机 `.robopedia/`（已 gitignore），不进仓库与生产包。

## 文件清单（绝对路径）

- JSON 完整包：`{abs_json}`
- JSONL（每行一个组件，适合 RAG/embedding 入库）：`{abs_jsonl}`
- SQLite 关系库（推荐 AI 做多表组合查询）：`{abs_sqlite}`
- JSON Schema：`{(out_dir / 'schema.json').resolve()}`
- 本地 HTTP 查询与下载服务：`http://localhost:5199`（需运行 `pnpm dev --port 5199`）

## 规模统计

- 组件总数：**{meta['componentCount']}**（{meta['byKind']}）
- 带本地真实下载文件的组件：**{meta['componentsWithLocalDownload']}**
- 带 STEP / SLDPRT 三维模型或零件文件的组件：**{meta['componentsWithModelDownload']}**
- 去重后的真实本地文件数（全部经磁盘存在性校验）：**{meta['uniqueArtifactCount']}**

## AI 调用接口（HTTP）

```bash
# 查询有 STEP 模型的达妙 4310 相关组件
curl -s "http://localhost:5199/__robopedia/registry/components?q=4310&hasModelDownload=1&format=step&limit=10"

# 按接口总线 + 品类筛选（CANFD 关节执行器）
curl -s "http://localhost:5199/__robopedia/registry/components?domain=mechanical&category=actuator&hasModelDownload=1"

# 取单个组件完整 JSON（含所有本地下载链接）
curl -s "http://localhost:5199/__robopedia/registry/components/<组件ID>"
```

下载文件时把 `downloadUrl` 前面拼上 `http://localhost:5199` 即可（例如 `curl -L -o model.stp "http://localhost:5199/__robopedia/registry/file/art_xxx"`）。浏览器直接点击会触发下载。

## SQLite 组合查询示例（Python 标准库 sqlite3）

```python
import sqlite3
conn = sqlite3.connect(r"{abs_sqlite}")
conn.row_factory = sqlite3.Row

# 示例 1：找出有官方 STEP 下载的达妙电机，并附上可下载文件的本地路径和大小
rows = conn.execute('''
    SELECT c.id, c.name, c.model, c.pricing_json, a.local_path, a.download_url, a.size_bytes
    FROM components c
    JOIN component_artifacts ca ON ca.component_id = c.id
    JOIN artifacts a ON a.artifact_id = ca.artifact_id
    WHERE c.has_model_download = 1 AND (c.brand LIKE '%达妙%' OR c.model LIKE '%DM-%')
      AND a.format IN ('step', 'stp')
    LIMIT 20
''').fetchall()

# 示例 2：按标签做多条件组合（如：M6 规格的紧固件零件族）
m6 = conn.execute('''
    SELECT c.id, c.name, c.pricing_json, t2.tag
    FROM components c
    JOIN component_tags t1 ON t1.component_id = c.id AND t1.tag = '紧固与连接'
    JOIN component_tags t2 ON t2.component_id = c.id
    WHERE c.kind = 'part_family' AND c.search_text LIKE '%M6%'
''').fetchall()

# 示例 3：中文关键词用 LIKE（FTS5 unicode61 对中文整段不分词；英文型号代码可用 components_fts MATCH）
# SELECT id, name FROM components_fts WHERE components_fts MATCH 'DMJ4310' ;
```
"""
    (out_dir / "README-AI.md").write_text(readme, encoding="utf-8")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    args = ap.parse_args()
    res = build_component_registry(Path(args.root))
    print(json.dumps(res["meta"] and {k: v for k, v in res["meta"].items() if k not in ("fieldDictionary", "compatibilityGuide", "domainLabels", "kindLabels")}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
