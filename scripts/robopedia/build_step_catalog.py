#!/usr/bin/env python3
"""Build local STEP/STP model catalog linking to RoboWiki parts & NEC assets (offline index step).

Inputs:
  - Local .step/.stp files under configured roots
  - Selected robotics STEP entries inside local .zip archives (extracted to .robopedia/step-models/from-zip)
  - .robopedia/downloaded_steps_manifest.json (from vendor download tool)

Output (gitignored):
  - .robopedia/step_catalog.json
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import zipfile
from pathlib import Path
from typing import Any

from build_taobao_dataset import alnum_upper, load_robowiki_parts, TIER_ORDER

DEFAULT_ROOTS = [
    "D:/Project_env",
    "D:/Work/P03_NEC竞赛",
    "D:/06_Materials",
    "D:/Code",
    "D:/Downloads",
]

PRUNE_DIRS = {"node_modules", ".git", "worktrees", "_NEC_ROBOCON_备份_20261215", "压缩包备份", ".pytest_cache", "dist", "__MACOSX"}

STEP_CATEGORY_LABELS: dict[str, str] = {
    "actuator": "关节与电机",
    "servo_gripper": "舵机与夹爪末端",
    "board": "控制板与板卡附件",
    "wheel": "轮组与传动件",
    "assembly": "整机与底盘总成",
    "motor_lib": "通用电机/减速机标准库",
    "pcb_3d": "电子元件封装 3D",
    "structural": "结构件与打印件",
}

ORIGIN_LABELS: dict[str, str] = {
    "local": "本机文件",
    "zip": "本地压缩包提取",
    "gitee-official": "达妙官方 Gitee 仓",
    "official": "达妙官方 GitHub 仓",
    "github": "GitHub 公开模型仓",
}

SPECIFIC_MODEL_IN_ZIP_RX = re.compile(
    r"(?:DM-?J\d{4}|RMD-[LX]\d+|M3508|GM6020|M2006|CyberGear|IM\d{4}|RS0\d[-_]?\d)", re.IGNORECASE
)

PART_TAG_PATTERNS: list[str] = [
    r"DM-?J\d{4}[A-Z]?(?:-2EC)?",
    r"DM-[A-Z]\d{4}[A-Z]?",
    r"RMD-[LX]\d+[A-Z0-9-]*",
    r"M3508|M2006|GM6020|C610|C620|C615",
    r"CyberGear",
    r"IM\d{4}",
    r"GO-M\d+(?:-\d+)?",
    r"HPS-\d+SG",
    r"DM-MC02|MC-Board02",
    r"RS0\d",
    r"X\d{1,2}(?:_\d+|S2V3|S2|V3)?",
]


def decode_zip_name(info: zipfile.ZipInfo) -> str:
    """Decode legacy Chinese zip filenames (CP936 stored under CP437 flag)."""
    name = info.filename
    if info.flag_bits & 0x800:
        return name
    try:
        return name.encode("cp437").decode("gbk")
    except Exception:
        return name


def is_step_header_ok(head_bytes: bytes) -> bool:
    cleaned = head_bytes.lstrip(b"\xef\xbb\xbf \t\r\n")
    return b"ISO-10303-21" in head_bytes[:1024] or b"ISO-10303-21" in cleaned[:1024]


def classify_step(name: str, context_path: str) -> str:
    n = name.lower()
    p = context_path.lower()
    if "kicad" in p or "3dmodels" in p or "封装" in n:
        return "pcb_3d"
    if any(k in n for k in ("ctrboard", "dm_tft")) or re.search(r"dm-?mc02|开发板|控制板|驱动板|lcd模块", p):
        return "board"
    if "sw标准库" in p:
        return "motor_lib"
    if re.search(r"外骨骼|exoskeleton|总装|整个狗|平衡小车|底盘|车架|necr\d|整体r\d|\br1\.step|\br2\.step|rc\.step|duma\d|microros|doggo|气动夹爪.*", p):
        # keep standalone gripper/servo before treating anything with 夹爪 as assembly
        if re.search(r"外骨骼|exoskeleton|总装|整个狗|平衡小车|底盘|车架|necr\d|整体r\d|duma\d|microros|doggo", p) or n in ("r1.step", "r2.step", "rc.step"):
            return "assembly"
    if re.search(r"麦克纳姆|麦轮|全向轮|轮胎|轮毂|联轴器|万向轮", n):
        return "wheel"
    if re.search(r"舵机|夹爪|机械手|灵巧手|hand\b|fist\b|hps-\d+sg", n):
        return "servo_gripper"
    if re.search(r"电机|马达|motor|dm-?j\d{4}|cybergear|\brs0\d\b|go-m\d+|a1_motor", n) or re.search(r"myactuator|rmd[-_]", p):
        return "actuator"
    return "structural"


def extract_model_tags(text: str) -> list[str]:
    tags: list[str] = []
    upper = text.upper()
    for pat in PART_TAG_PATTERNS:
        for m in re.finditer(pat, upper, re.IGNORECASE):
            tok = m.group(0)
            # filter bare Xxx motor dims false positives unless context has RMD/myactuator
            if re.fullmatch(r"X\d{1,2}.*", tok) and "RMD" not in upper and "MYACTUATOR" not in upper:
                continue
            if tok not in tags:
                tags.append(tok)
            if len(tags) >= 6:
                return tags
    if ("RMD" in upper or "MYACTUATOR" in upper) and "RMD-系列" not in tags:
        tags.append("RMD-系列")
    return tags


def compact_part_model(model: str) -> str:
    cleaned = re.sub(r"\b[Vv]\d+(?:\.\d+)+\b", " ", model or "")
    cleaned = re.sub(r"[（(][^)）]*[)）]", " ", cleaned)
    return alnum_upper(cleaned)


def compute_links(
    name: str,
    context: str,
    tags: list[str],
    parts: list[dict[str, Any]],
    assets_seed: list[dict[str, Any]],
    known_part_ids: list[str] | None = None,
) -> tuple[list[str], list[str]]:
    ctx_compact = alnum_upper(name + " " + context)
    known = set(known_part_ids or [])
    scored: list[tuple[int, int, str]] = []
    part_map = {p["id"]: p for p in parts}

    for p in parts:
        pid = p.get("id") or ""
        cm = compact_part_model(p.get("model") or "")
        if not cm or len(cm) < 4:
            continue
        score = 0
        if pid in known:
            # explicit repo mapping: score by model substring match to avoid attaching unrelated sibling variants blindly
            if cm in ctx_compact or len(parts) == 1:
                score = 40 + len(cm)
            elif any(t and compact_part_model(t) in ctx_compact for t in [cm[:6]]):
                score = 30 + len(cm)
            else:
                score = 12
        else:
            if len(cm) >= 5 and cm in ctx_compact:
                score = 50 + len(cm)
            else:
                for t in tags:
                    tc = alnum_upper(t)
                    if len(tc) >= 4 and (cm == tc or cm.startswith(tc)):
                        score = max(score, 30 + len(tc))
                    elif len(tc) >= 4 and cm.startswith(tc.rstrip("P")) and not tc.endswith("P"):
                        score = max(score, 24 + len(tc))
        if pid == "damiao-dm-mc-board02" and ("dm-mc02" in (name + context).lower() or "ctrboard" in (name + context).lower()):
            score = max(score, 75)
        if score <= 0:
            continue
        # prefer higher source tier on ties
        tier = TIER_ORDER.get(str(p.get("source_tier") or ""), 0)
        scored.append((score, tier, pid))

    scored.sort(key=lambda x: (-x[0], -x[1]))
    related_part_ids: list[str] = []
    for _, _, pid in scored:
        if pid not in related_part_ids:
            related_part_ids.append(pid)
        if len(related_part_ids) >= 3:
            break

    related_asset_ids: list[str] = []
    path_l = context.lower()
    ctx_u = (name + " " + context).upper()
    for a in assets_seed:
        aid = a.get("id") or ""
        matched = False
        if aid == "nec-dm-mc-board02":
            matched = any(k in ctx_u for k in ("DM-MC02", "DMM C02", "DMMC02", "MC-BOARD02", "CTRBOARD")) or "dm-mc02" in path_l or "damiao-dm-mc-board02" in path_l
        elif aid == "nec-rmd-5015":
            matched = "RMD" in ctx_u or "MYACTUATOR" in ctx_u or "5015" in ctx_u
        elif aid == "nec-m3508-motor":
            matched = "M3508" in ctx_u
        elif aid == "nec-c620-esc":
            matched = re.search(r"(?<![A-Z0-9])C620(?![A-Z0-9])", ctx_u) is not None
        elif aid == "nec-c610-esc":
            matched = re.search(r"(?<![A-Z0-9])C610(?![A-Z0-9])", ctx_u) is not None
        elif aid == "nec-motor-3508-2006-set":
            matched = "3508" in ctx_u or "M2006" in ctx_u or "N630" in ctx_u
        if matched and aid not in related_asset_ids:
            related_asset_ids.append(aid)
    return related_part_ids, related_asset_ids


def scan_loose_steps(roots: list[str]) -> list[dict[str, Any]]:
    raw: list[dict[str, Any]] = []
    for root_str in roots:
        root = Path(root_str)
        if not root.exists():
            continue
        for r, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and not d.startswith(".")]
            for fn in files:
                low = fn.lower()
                if not low.endswith((".step", ".stp")) or fn.startswith("._"):
                    continue
                fp = Path(r) / fn
                try:
                    sz = fp.stat().st_size
                    if sz < 1500:
                        continue
                    with open(fp, "rb") as fh:
                        if not is_step_header_ok(fh.read(1024)):
                            continue
                except OSError:
                    continue
                raw.append({"path": str(fp), "fileName": fn, "name": fp.stem, "sizeBytes": sz})

    # dedupe by (lower filename, size), prefer shorter path & canonical dirs
    dedup: dict[tuple[str, int], dict[str, Any]] = {}
    for item in raw:
        key = (item["fileName"].lower(), item["sizeBytes"])
        prev = dedup.get(key)
        if prev is None:
            dedup[key] = item
            continue
        p1, p0 = item["path"], prev["path"]
        score1 = (1 if "SW标准库" in p1 else 0, 1 if "WeChat Files" in p1 or "FileStorage" in p1 else 0, len(p1))
        score0 = (1 if "SW标准库" in p0 else 0, 1 if "WeChat Files" in p0 or "FileStorage" in p0 else 0, len(p0))
        if score1 < score0:
            dedup[key] = item

    out = []
    for item in dedup.values():
        if re.search(r"Speaker Surround|human body model|corpo humano", item["name"], re.I):
            continue
        item["originType"] = "local"
        item["sourceRef"] = str(Path(item["path"]).parent)
        item["sourceUrl"] = None
        item["localPath"] = item["path"]
        clean_parent = re.sub(r"wxid_[A-Za-z0-9]+", "wechat", str(Path(item["path"]).parent))
        item["repoContext"] = clean_parent
        item["knownPartIds"] = []
        out.append(item)
    return out


def extract_from_zips(
    roots: list[str],
    cache_dir: Path,
    manifest_dir: Path,
    rescan: bool = False,
    max_extract: int = 160,
) -> list[dict[str, Any]]:
    """Extract targeted model STEP entries from zip archives into cache_dir."""
    cache_dir.mkdir(parents=True, exist_ok=True)
    manifest_dir.mkdir(parents=True, exist_ok=True)
    idx_cache = manifest_dir / "zip_step_candidates.json"
    candidates: list[dict[str, Any]] | None = None
    if idx_cache.exists() and not rescan:
        try:
            candidates = json.loads(idx_cache.read_text(encoding="utf-8"))
        except Exception:
            candidates = None

    if candidates is None:
        candidates = []
        seen_arch_names = set()
        for root_str in roots:
            root = Path(root_str)
            if not root.exists():
                continue
            for r, dirs, files in os.walk(root):
                dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and not d.startswith(".")]
                for fn in files:
                    if not fn.lower().endswith(".zip"):
                        continue
                    zp = Path(r) / fn
                    try:
                        if zp.stat().st_size > 400_000_000:
                            continue
                        with zipfile.ZipFile(zp) as z:
                            for info in z.infolist():
                                inner = decode_zip_name(info)
                                if not inner.lower().endswith((".step", ".stp")):
                                    continue
                                base = os.path.basename(inner)
                                if not base or base.startswith("._"):
                                    continue
                                full_ctx = str(zp) + " " + inner
                                is_target_pack = "myactuator_rmd_ros" in full_ctx.lower() or "机构群" in str(zp) and "打印件" in fn
                                if not is_target_pack and not SPECIFIC_MODEL_IN_ZIP_RX.search(inner):
                                    continue
                                if info.file_size < 1500 or info.file_size > 30_000_000:
                                    continue
                                key = (zp.stat().st_size, zp.name, base.lower())
                                # dedupe identical zip names + base (skip backup folders)
                                if "_备份_" in str(zp):
                                    continue
                                candidates.append({
                                    "zipPath": str(zp),
                                    "innerName": base,
                                    "innerRawPath": info.filename,
                                    "sizeBytes": info.file_size,
                                    "targetPack": bool(is_target_pack),
                                })
                    except Exception:
                        continue
        idx_cache.write_text(json.dumps(candidates, ensure_ascii=False), encoding="utf-8")

    # dedupe candidates by (innerName.lower(), sizeBytes) prefer targetPack then smaller size
    cands = [c for c in candidates if isinstance(c, dict) and c.get("zipPath")]
    cands.sort(key=lambda c: (0 if c.get("targetPack") else 1, c.get("sizeBytes") or 0, len(c.get("zipPath", ""))))
    dedup_c: list[dict[str, Any]] = []
    seen_keys = set()
    seen_base_counts: dict[str, int] = {}
    for c in cands:
        k = (c["innerName"].lower(), c["sizeBytes"])
        if k in seen_keys:
            continue
        # limit multiple generic 2.stp/3.stp from many random chassis packs
        b_low = c["innerName"].lower()
        if not c.get("targetPack") and re.fullmatch(r"\d+\.st(?:ep|p)", b_low):
            continue
        seen_keys.add(k)
        dedup_c.append(c)
        if len(dedup_c) >= max_extract:
            break

    out: list[dict[str, Any]] = []
    for c in dedup_c:
        h = hashlib.md5((c["zipPath"] + "|" + c["innerRawPath"]).encode("utf-8")).hexdigest()[:10]
        safe_base = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", c["innerName"])
        dest = cache_dir / f"{h}_{safe_base}"
        try:
            if not (dest.exists() and dest.stat().st_size > 1500 and is_step_header_ok(dest.read_bytes()[:1024])):
                with zipfile.ZipFile(c["zipPath"]) as z:
                    data = z.read(c["innerRawPath"])
                if len(data) > 0 and is_step_header_ok(data[:1024]):
                    tmp = dest.with_suffix(dest.suffix + ".tmp")
                    tmp.write_bytes(data)
                    os.replace(tmp, dest)
            if not (dest.exists() and dest.stat().st_size > 1500):
                continue
        except Exception:
            continue
        # clean display name from inner path if generic name like 1.step vs decoded path
        nice_name = Path(safe_base).stem
        out.append({
            "path": str(dest),
            "localPath": str(dest),
            "fileName": dest.name.split("_", 1)[-1] if "_" in dest.name else dest.name,
            "name": nice_name,
            "sizeBytes": dest.stat().st_size,
            "originType": "zip",
            "sourceRef": f"{c['zipPath']}（包内：{c['innerName']}）",
            "sourceUrl": None,
            "repoContext": Path(c["zipPath"]).stem + " " + c["innerName"],
            "knownPartIds": [],
        })
    return out



def part_ids_for_dm_repo(repo_name: str, parts: list[dict[str, Any]]) -> list[str]:
    """Map a dmBots model repo name (e.g. DM-J4310-2EC / DM-J4310P-2EC) to catalog part ids with exact P/M variant discipline."""
    m = re.search(r"(?:J|G|H|S|D)(\d{4,5})([A-Z]?)", repo_name.upper())
    if not m:
        return []
    num, variant = m.group(1), m.group(2)
    out: list[str] = []
    for p in parts:
        pm = compact_part_model(p.get("model") or "")
        # locate number in part model; check prefix letter consistency loosely
        idx = pm.find(num)
        if idx < 0:
            continue
        after = pm[idx + len(num):]
        # variant letter immediately after number must match (P/M only if in repo name)
        after_char = after[0] if after else ""
        if after_char in ("P", "M") and variant != after_char:
            continue
        if after_char not in ("P", "M") and variant in ("P", "M"):
            continue
        if after_char == "L" and variant != "L":
            continue
        if variant == "L" and after_char != "L":
            continue
        if p.get("category") in ("actuator", "motor_bldc", "servo") or not related_cat_filter(p):
            out.append(p["id"])
        if len(out) >= 4:
            break
    return out


def related_cat_filter(p: dict[str, Any]) -> bool:
    return p.get("category") not in ("actuator", "motor_bldc", "servo")


def scan_downloaded_step_dirs(rb: Path, parts: list[dict[str, Any]], known_local_keys: set[tuple[str, int]]) -> list[dict[str, Any]]:
    """Index real STEP files physically present under .robopedia/step-models/ (truth from disk)."""
    base = rb / "step-models"
    if not base.exists():
        return []
    out: list[dict[str, Any]] = []
    subdirs = [
        ("dmBots-official", "official", "达妙官方 GitHub 仓"),
        ("dji-and-public", "github", "GitHub 公开模型仓"),
        ("github", "github", "GitHub 公开模型仓"),
    ]
    seen_local = set()
    for sub_name, otype, olabel in subdirs:
        sdir = base / sub_name
        if not sdir.exists():
            continue
        for fp in sorted(sdir.rglob("*")):
            if not fp.is_file() or fp.suffix.lower() not in (".step", ".stp"):
                continue
            if ".part" in fp.name:
                continue
            try:
                sz = fp.stat().st_size
            except OSError:
                continue
            if sz < 1500 or (fp.name.lower(), sz) in seen_local:
                continue
            try:
                if not is_step_header_ok(fp.read_bytes()[:1024]):
                    continue
            except Exception:
                continue
            seen_local.add((fp.name.lower(), sz))
            # skip exact duplicates of loose local files by (basename.lower(), size)
            if (fp.name.lower(), sz) in known_local_keys:
                continue
            rel_to_sub = fp.relative_to(sdir)
            repo_dir = rel_to_sub.parts[0] if len(rel_to_sub.parts) > 1 else fp.stem
            # for dji-and-public files the subfolder is model label (e.g. M3508)
            if sub_name == "dji-and-public":
                repo_dir = sub_name + " " + rel_to_sub.parts[0]
            known_ids = part_ids_for_dm_repo(repo_dir, parts) if otype == "official" else []
            gh_repo_guess = repo_dir.replace("__", "/")
            source_url = f"https://github.com/dmBots/{repo_dir}" if otype == "official" else None
            out.append({
                "path": str(fp), "localPath": str(fp), "fileName": fp.name, "name": fp.stem,
                "sizeBytes": sz, "originType": otype, "originLabelOverride": olabel if otype == "official" else None,
                "sourceRef": (f"达妙官方 GitHub 仓 dmBots/{repo_dir}（官方模型）" if otype == "official" else f"GitHub 公开模型文件（按 {repo_dir} 型号提取）"),
                "sourceUrl": source_url,
                "repoContext": f"{repo_dir} {fp.name}",
                "knownPartIds": known_ids,
            })
    return out


def build_step_catalog(
    repo_root: Path,
    roots: list[str] | None = None,
    download_manifest_path: Path | None = None,
) -> dict[str, Any]:
    rb = repo_root / ".robopedia"
    roots = roots or DEFAULT_ROOTS
    cache_dir = rb / "step-models" / "from-zip"
    cache_manifest = rb / "step-cache"
    parts = load_robowiki_parts(rb / "snapshot" / "data" / "catalog")
    assets_seed_path = repo_root / "scripts" / "robopedia" / "nec_assets_seed.json"
    assets_seed = json.loads(assets_seed_path.read_text(encoding="utf-8")) if assets_seed_path.exists() else []

    entries_raw: list[dict[str, Any]] = scan_loose_steps(roots)
    n_local = len(entries_raw)

    zip_items = extract_from_zips(roots, cache_dir, cache_manifest)
    # exclude zip-extracted items that duplicate an already-known local filename+size
    local_keys = {(x["fileName"].lower(), x["sizeBytes"]) for x in entries_raw}
    zip_added = []
    for z in zip_items:
        key = (Path(z["path"]).name.split("_", 1)[-1].lower(), z["sizeBytes"])
        # dedupe against loose by inner original base size
        orig_base = z["fileName"].lower()
        if any(abs(z["sizeBytes"] - lk[1]) <= 2 and (orig_base == lk[0] or orig_base in lk[0]) for lk in local_keys):
            continue
        zip_added.append(z)
    entries_raw.extend(zip_added)

    local_keys_for_dl = {(x["fileName"].lower(), x["sizeBytes"]) for x in entries_raw}
    dl_items = scan_downloaded_step_dirs(rb, parts, local_keys_for_dl)
    dl_existing_keys = {(d["fileName"].lower(), d["sizeBytes"]) for d in entries_raw}
    for d in dl_items:
        k = (d["fileName"].lower(), d["sizeBytes"])
        if k in dl_existing_keys:
            continue
        dl_existing_keys.add(k)
        entries_raw.append(d)

    catalog_items: list[dict[str, Any]] = []
    for item in entries_raw:
        origin = item["originType"]
        # for downloaded items, context should focus on model context, not full directory paths with unrelated numbers
        if origin in ("gitee-official", "github"):
            ctx_for_match = f"{item['repoContext']} {item['name']}"
        else:
            ctx_for_match = item["repoContext"]
        name_clean = item["name"]
        if origin == "local":
            # strip hash-free original file name for display
            name_clean = Path(item["fileName"]).stem
        tags = extract_model_tags(f"{name_clean} {ctx_for_match}")
        category = classify_step(name_clean, ctx_for_match)
        related_part_ids, related_asset_ids = compute_links(
            name_clean, ctx_for_match, tags, parts, assets_seed, item.get("knownPartIds")
        )
        sid = hashlib.sha1(item["localPath"].encode("utf-8")).hexdigest()[:14]
        ext = Path(item["fileName"]).suffix.lower() or ".step"
        catalog_items.append({
            "id": sid,
            "name": name_clean,
            "fileName": item["fileName"],
            "ext": ext,
            "category": category,
            "categoryLabel": STEP_CATEGORY_LABELS[category],
            "sizeBytes": item["sizeBytes"],
            "originType": origin,
            "originLabel": item.get("originLabelOverride") or ORIGIN_LABELS.get(origin, origin),
            "localPath": item["localPath"],
            "downloadUrl": f"/__robopedia/step-file/{sid}?download=1",
            "viewUrl": f"/__robopedia/step-file/{sid}",
            "sourceRef": item["sourceRef"],
            "sourceUrl": item.get("sourceUrl"),
            "modelTags": tags,
            "relatedPartIds": related_part_ids,
            "relatedAssetIds": related_asset_ids,
        })

    # Sort: gitee/github official & known NEC/matched models first, then actuators/boards, then smaller/other
    cat_rank = {"actuator": 0, "board": 1, "servo_gripper": 2, "wheel": 3, "structural": 4, "assembly": 5, "motor_lib": 6, "pcb_3d": 7}
    origin_rank = {"official": 0, "gitee-official": 0, "local": 1, "zip": 2, "github": 3}
    catalog_items.sort(
        key=lambda x: (
            0 if x["relatedAssetIds"] else 1,
            origin_rank.get(x["originType"], 5),
            cat_rank.get(x["category"], 9),
            -len(x["relatedPartIds"]),
            x["name"].lower(),
        )
    )

    # Summary counts
    by_cat: dict[str, int] = {}
    by_origin: dict[str, int] = {}
    for c in catalog_items:
        by_cat[c["category"]] = by_cat.get(c["category"], 0) + 1
        by_origin[c["originType"]] = by_origin.get(c["originType"], 0) + 1

    result = {
        "summary": {
            "total": len(catalog_items),
            "looseLocalScanned": n_local,
            "fromZipIncluded": sum(1 for c in catalog_items if c["originType"] == "zip"),
            "downloadedIncluded": sum(1 for c in catalog_items if c["originType"] in ("gitee-official", "official", "github")),
            "linkedToParts": sum(1 for c in catalog_items if c["relatedPartIds"]),
            "linkedToAssets": sum(1 for c in catalog_items if c["relatedAssetIds"]),
            "byCategory": by_cat,
            "byOrigin": by_origin,
        },
        "categories": STEP_CATEGORY_LABELS,
        "items": catalog_items,
    }
    out_path = rb / "step_catalog.json"
    tmp_path = rb / "step_catalog.json.tmp"
    tmp_path.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp_path, out_path)
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    ap.add_argument("--rescan-zips", action="store_true")
    args = ap.parse_args()
    if args.rescan_zips:
        cache_file = Path(args.root) / ".robopedia" / "step-cache" / "zip_step_candidates.json"
        if cache_file.exists():
            cache_file.unlink()
    res = build_step_catalog(Path(args.root))
    print(json.dumps(res["summary"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
