#!/usr/bin/env python3
"""Build unified local mechanical parts-library & assembly catalog (local-only JSON).

Reads local CAD part libraries (.sldprt/.sldlfp), mechanical assemblies (.sldasm),
and robotics component zip packs; combines them into managed groups and engineering kits.
Output is written ONLY to gitignored .robopedia/parts_library.json.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import zipfile
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

PART_LIB_ROOTS: list[tuple[str, str]] = [
    # (label, path)
    ("SW标准件1", "D:/Work/Assets/SolidWorks标准件/soildworks标准件1"),
    ("SW标准件2", "D:/Work/Assets/SolidWorks标准件/soildworks标准件2"),
    ("SW设计库", "C:/ProgramData/SOLIDWORKS/SOLIDWORKS 2025/design library"),
    ("CircuitWorks电子库", "C:/ProgramData/SOLIDWORKS/CircuitWorks/components"),
    ("项目与竞赛零件", "D:/06_Materials/project_files/项目与外包/图纸【机械】/SOLIDWORKS源文件"),
    ("熊工标准件", "D:/BaiduNetdiskDownload/G083  SW工具箱/熊工工具箱亲测可用 V5.7.5.34/配合熊工工具箱/熊工工具箱标准件库"),
    ("编码轮标准件库", "D:/06_Materials/print/编码轮打印版/编码轮3.0打印版/0530R2编码轮/标准件库"),
    ("增补电机与电调", "D:/Work/Assets/NEC_Supplement_Parts"),
]

# 重邮标准机械元件库：本机如有以下任一目录（或通过环境变量 ROBOPEDIA_CQUPT_LIB 指定）即自动入册
CQUPT_LIB_CANDIDATES: list[str] = [
    "D:/Work/Assets/重邮标准机械元件库",
    "D:/06_Materials/重邮标准机械元件库",
    "D:/Downloads/重邮标准机械元件库",
    "D:/BaiduNetdiskDownload/重邮标准机械元件库",
    "D:/BaiduNetdiskDownload/重邮标准机械元件库.zip",
]

TEAM_MODEL_SOURCES: list[dict[str, str]] = [
    {"team": "电子科大", "title": "电子科大 RC2023 大象（SW 装配/零件）", "path": "D:/BaiduNetdiskDownload/电子科大Robocon2023机械图纸分享/大象"},
    {"team": "电子科大", "title": "电子科大 RC2023 国际赛 RR 图纸", "path": "D:/BaiduNetdiskDownload/电子科大Robocon2023机械图纸分享/电子科大RC2023-国际赛RR图纸"},
    {"team": "电子科大", "title": "电子科大 RC2023 国内赛 ER 图纸（zip）", "path": "D:/BaiduNetdiskDownload/电子科大Robocon2023机械图纸分享/电子科大RC2023-国内赛ER图纸.zip"},
    {"team": "电子科大", "title": "电子科大 RC2023 国内赛 RR 图纸（zip）", "path": "D:/BaiduNetdiskDownload/电子科大Robocon2023机械图纸分享/电子科大RC2023-国内赛RR图纸.zip"},
    {"team": "电子科大", "title": "2024 UESTC R1 总装 / R2 日驭金乌 STEP", "path": "D:/BaiduNetdiskDownload/2024UESTC图纸分享"},
    {"team": "河北科技大学", "title": "河北科技大学 2025 赛季图纸（STEP）", "path": "D:/Project_env/NEC-Archive/_根目录文档/河北科技大学2025赛季图纸.zip"},
    {"team": "四川大学", "title": "四川大学 马术（8 自由度）", "path": "D:/Project_env/NEC-Archive/chats_resources/NEC2027-SummerCamp/四川大学马术（8自由度）.zip"},
    {"team": "南京理工大学", "title": "RM2022 南京理工大学 Alliance 步兵机器人机械开源", "path": "D:/BaiduNetdiskDownload/RM2022-南京理工大学-Alliance-机械结构开源-步兵机器人.rar"},
    {"team": "FRC 队伍", "title": "FRC 开源队伍 CAD 包（205 个队伍包）", "path": "D:/06_Materials/project_files/项目与外包/图纸【机械】/82 FRC"},
    {"team": "NEC 参考资源", "title": "NEC-Archive 机构群 STEP 参考模型", "path": "D:/Project_env/NEC-Archive/chats_resources/机构群"},
    {"team": "NEC 参考资源", "title": "NEC 舵轮文件汇总（zip）", "path": "D:/OneDrive/xwechat_files/wxid_bmhsmkv5h72v12_e0e7/msg/file/2026-10/舵轮文件汇总.zip"},
    {"team": "NEC 参考资源", "title": "Joes_Drive_Final 机器人开源驱动（zip）", "path": "D:/OneDrive/xwechat_files/wxid_bmhsmkv5h72v12_e0e7/msg/file/2026-12/Joes_Drive_Final.zip"},
    {"team": "赛题参考", "title": "ROBOCON2027 场地模型（SLDPRT/STEP）", "path": "D:/OneDrive/xwechat_files/wxid_bmhsmkv5h72v12_e0e7/msg/file/2026-12/ROBOCON2027_Field.zip"},
]

SUPPLEMENT_LIB = "增补电机与电调"
SUPPLEMENT_EXTS = {".stp", ".step", ".stl", ".3dm", ".pdf", ".xlsx", ".txt", ".zip"}

TEAM_CAD_EXTS = {".step", ".stp", ".sldprt", ".sldasm", ".stl", ".igs", ".iges"}

ASSEMBLY_SCAN_ROOTS: list[str] = [
    "D:/Work/Assets/SolidWorks标准件",
    "D:/06_Materials/project_files/项目与外包/图纸【机械】",
    "D:/06_Materials/competition/机器人竞赛_ROBOCON",
    "D:/Work/P03_NEC竞赛/NEC_ROBOCON",
    "D:/Project_env/dm-mc02/3D模型",
    "D:/Project_env/necc-hub",
    "D:/06_Materials/documents/【本地资料】软件+文档/Duma 人形机器人",
    "D:/06_Materials/documents/【本地资料】软件+文档/WHEELTEC ROS",
]

PRUNE_DIRS = {"node_modules", ".git", "worktrees", "__pycache__", ".robopedia", "__MACOSX", "dist"}

PART_GROUP_PREVIEW: dict[str, str] = {
    "fastener": "fasteners.png",
    "motor_reducer": "motors.png",
    "pneumatic_hydraulic": "pneumatics.png",
    "wheel_hardware": "wheels.png",
    "pipe_fitting": "pneumatics.png",
    "seal": "pneumatics.png",
    "elec_mechanic": "board.jpg",
    "profile_frame": "frame.jpg",
    "bearing_transmission": "fasteners.png",
    "other_mech": "misc.png",
}

PART_GROUP_LABELS: dict[str, str] = {
    "fastener": "紧固与连接",
    "pneumatic_hydraulic": "气动与液压",
    "bearing_transmission": "轴承与传动",
    "motor_reducer": "电机与减速机",
    "wheel_hardware": "脚轮与五金结构",
    "pipe_fitting": "管件与阀泵",
    "seal": "密封件",
    "elec_mechanic": "电子与电气",
    "profile_frame": "型材与角码配件",
    "other_mech": "其他机械件",
}

ASSEMBLY_GROUP_LABELS: dict[str, str] = {
    "steering_wheel_module": "舵轮与转向机构",
    "pneumatic_gripper": "气动与夹爪机构",
    "arm_hand_end": "机械臂/手掌与末端",
    "chassis_wheel_base": "轮式底盘与轮组",
    "motor_actuator_mod": "电机与关节模组",
    "humanoid_robot": "人形/机器狗整机",
    "board_elec_mod": "控制板与电子组件",
    "general_assembly": "其他机械装配",
}


def cqupt_family_display(sub_path: str, title: str) -> str:
    parts = [p for p in sub_path.split("/") if p and not p.startswith("CQUPT_Mechanical_Library") and not p.startswith("设计库")]
    clean = [re.sub(r"^\d+\.", "", p) for p in parts if p != "机械"]
    if clean and clean[-1] == title:
        clean = clean[:-1]
    label = " / ".join(clean + [title]) if clean else title
    return label


def cqupt_family_preview(sub_path: str, title: str) -> str:
    t = f"{sub_path} {title}".lower()
    if "线性导向" in t:
        key = title.lower()
        if key in ("hgh", "hgw", "egh", "egw"):
            return f"{key}.jpg"
        if key == "mgn":
            return "mgn-local.jpg"
        if key == "mgw":
            return "mgw-local.jpg"
        if "轴套" in t:
            return "fasteners.png"
        return "mgn.png" if key == "mgn" else "mgw.png"
    if "气动接头" in t:
        return "airtac.jpg"
    if "继电器" in t:
        return "board.jpg"
    if "电控" in t:
        return "board.jpg"
    if "裁判系统" in t:
        return "referee.jpg"
    if "全向轮" in t or "麦克纳姆" in t:
        return "wheels.png"
    if "大疆电池" in t:
        return "dji-battery.png"
    if "快速草图" in t or "特征库" in t:
        return "features.png"
    if "乱七八糟" in t:
        return "misc.png"
    if "传感器" in t:
        return "sensors.png"
    if "电机" in t or "舵机" in t or "马达" in t:
        return "motors.png"
    if any(k in t for k in ("气路", "气缸", "气瓶", "电磁阀", "消声器", "气源", "气动")):
        return "pneumatics.png"
    if "方形螺母" in t:
        return "square-nut.png"
    if any(k in t for k in ("角码", "角座", "角槽", "二通", "三通", "滑块", "口哨", "扣件")):
        return "frame.jpg"
    if any(k in t for k in ("标准件", "紧固", "螺母")):
        return "fasteners.png"
    return "frame.jpg"


def cqupt_item_display_name(file_name: str) -> str:
    name = os.path.splitext(file_name)[0]
    name = re.sub(r"(?i)(?:s?Muelsyse)+", "", name)
    name = re.sub(r"[_\-](?:标件|外购件)(?:_\d+)?$", "", name)
    name = re.sub(r"标件_\d+$", "", name)
    return name.strip(" _-") or os.path.splitext(file_name)[0]


def extract_spec_tokens(filename: str) -> list[str]:
    tokens: list[str] = []
    patterns = [
        r"\bM\d{1,2}(?:\.\d)?(?:[xX×*]\d+(?:\.\d+)?)?\b",
        r"\bDN\d{1,3}\b",
        r"φ\s*\d+(?:\.\d+)?",
        r"\b\d{1,3}(?:\.\d+)?\s*[xX×*]\s*\d{1,3}(?:\.\d+)?(?:\s*[xX×*]\s*\d{1,3}(?:\.\d+)?)?\b",
        r"\b(?:6[0-9]{3}|62\d{2}|63\d{2}|68\d{2}|69\d{2})(?:[-–]\d[RSZ]{1,3})?\b",
        r"\b\d{2,3}\s*系列\b",
    ]
    for pat in patterns:
        for m in re.finditer(pat, filename):
            tok = m.group(0).strip().replace(" ", "")
            if tok not in tokens:
                tokens.append(tok)
            if len(tokens) >= 5:
                return tokens
    return tokens


def part_group_for_category(category: str, sub: str, name: str) -> str:
    text = f"{category} {sub} {name}"
    if re.search(r"螺栓|螺母|螺钉|螺柱|销|键|铆钉|紧固", text):
        return "fastener"
    if re.search(r"气动|液压|气缸|电磁阀|FESTO|AIRTAC", text, re.I):
        return "pneumatic_hydraulic"
    if re.search(r"轴承|齿轮|链轮|链条|带轮|同步", text):
        return "bearing_transmission"
    if re.search(r"电机|减速机|减速器|马达", text):
        return "motor_reducer"
    if re.search(r"脚轮|五金|铰链|合页|拉扣|拉杆|手轮|手柄|支架|角", text):
        return "wheel_hardware"
    if re.search(r"管道|阀|泵|法兰|接头|封头", text):
        return "pipe_fitting"
    if re.search(r"密封|O型", text, re.I):
        return "seal"
    if re.search(r"电子|电气|CircuitWorks|sot|0402|conn", text, re.I):
        return "elec_mechanic"
    return "other_mech"


def assembly_group_for_path(path_text: str) -> str:
    t = path_text.lower()
    if re.search(r"舵轮|转向轮|swerve|steering", t):
        return "steering_wheel_module"
    if re.search(r"气缸|气动|夹爪|gripper|pneumatic", t):
        return "pneumatic_gripper"
    if re.search(r"机械手|手掌|机械臂|uHand|hand|arm|灵巧", t):
        return "arm_hand_end"
    if re.search(r"麦克纳姆|麦轮|底盘|平衡车|轮组|车轮|mecanum", t):
        return "chassis_wheel_base"
    if re.search(r"duma|人形|机器狗|dog|exoskeleton|外骨骼", t):
        return "humanoid_robot"
    if re.search(r"电机|关节|减速|motor|joint|odrive", t):
        return "motor_actuator_mod"
    if re.search(r"mc02|电路|板卡|board|circuit|pcb|ctrl", t):
        return "board_elec_mod"
    return "general_assembly"


CATALOG_IMAGE_RULES: list[tuple[str, str]] = [
    (r"2006", "M2006 P36"),
    (r"3508", "M3508 P19"),
    (r"C610", "C610"),
    (r"C615", "C610"),
    (r"C620", "C620"),
    (r"MG995", "MG995"),
    (r"SG90", "MG90S"),
    (r"GO-?M8010", "GO-M8010-6"),
    (r"A1电机", "A1 Motor"),
    (r"DM[_\- ]?4310", "DM-J4310-2EC V1.1"),
    (r"DM[_\- ]?4340", "DM-J4340-2EC"),
    (r"DM[_\- ]?8006", "DM-J8006-2EC V1.1"),
    (r"DM[_\- ]?8009", "DM-J8009-2EC"),
    (r"HTDW[-_]?4438", "HTDW-4438-30-NE-JC"),
    (r"M0601C", "M0601C_111"),
    (r"M0602C", "M0602C_112"),
    (r"M0603A", "M0603A_111"),
    (r"P1010B", "P1010B"),
    (r"P1010A", "P1010A"),
    (r"TB48", "TB47S"),
    (r"TB47", "TB47"),
    (r"DT35", "DT35-B15251"),
    (r"MID-?360", "Mid-360"),
    (r"微动开关|欧姆龙", "限位开关"),
    (r"全向轮", "6 寸全向轮"),
    (r"麦克纳姆轮", "100 mm 麦轮"),
    (r"Dji-?A板", "RoboMaster 开发板 A 型"),
    (r"Dji-?C板", "RoboMaster 开发板 C 型"),
    (r"DM-?MC-?02|DM-?MC-?Board02", "DM-MC-Board02"),
    (r"8318|5065|无刷电机", "MAD 5012 IPE V3.0"),
    (r"达妙.*驱动|DM100|DM43|DM60|DM80", "DM-MC-Board02"),
    (r"塞打", "塞打螺丝（轴肩螺钉）"),
    (r"防松螺母|方形螺母|螺母", "防松螺母"),
    (r"挡圈|铜柱|螺栓|螺钉|螺丝|内六角", "12.9 级内六角螺钉"),
    (r"角码|角座|型材", "2020 欧标"),
]


def _load_catalog_image_candidates() -> list[dict[str, str]]:
    base = Path(__file__).resolve().parents[2] / ".robopedia" / "snapshot" / "data" / "catalog"
    out: list[dict[str, str]] = []
    if not base.is_dir():
        return out
    for f in base.rglob("*.json"):
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        if not isinstance(data, list):
            continue
        for it in data:
            if not isinstance(it, dict):
                continue
            img = (it.get("specs") or {}).get("image_url")
            if isinstance(img, str) and img.startswith("/parts/"):
                out.append({"model": str(it.get("model") or ""), "title": str(it.get("title") or ""), "image": img})
    return out


def _prepare_fallback_preview(image: str, cache_dir: Path) -> str | None:
    src = Path(__file__).resolve().parents[2] / ".robopedia" / "snapshot" / "assets" / image.lstrip("/").replace("parts/", "parts/", 1)
    if not src.is_file():
        return None
    name = hashlib.sha1(f"catalog-fallback|{image}".encode("utf-8")).hexdigest()[:16] + ".jpg"
    dst = cache_dir / name
    if not dst.exists():
        try:
            from PIL import Image
            im = Image.open(src).convert("RGBA")
            bg = Image.new("RGB", im.size, "white")
            bg.paste(im, mask=im.split()[-1])
            bg.thumbnail((480, 360), Image.LANCZOS)
            bg.save(dst, "JPEG", quality=82, optimize=True)
        except Exception:
            return None
    return name


def assign_catalog_fallbacks(families: list[dict[str, Any]]) -> int:
    cache_dir = Path(__file__).resolve().parents[2] / ".robopedia" / "part-previews"
    cache_dir.mkdir(parents=True, exist_ok=True)
    candidates = _load_catalog_image_candidates()
    by_model = {}
    for c in candidates:
        by_model.setdefault(c["model"].lower(), c)
        by_model.setdefault(c["title"].lower(), c)
    prepared: dict[str, str | None] = {}

    def find_image(term: str) -> str | None:
        key = term.lower()
        hit = by_model.get(key)
        if not hit:
            for c in candidates:
                if key in c["model"].lower() or key in c["title"].lower():
                    hit = c
                    break
        return hit["image"] if hit else None

    count = 0
    for fam in families:
        for it in fam["items"]:
            if it.get("previewUrl"):
                continue
            label = f"{it.get('displayName') or it.get('name') or ''} {it.get('fileName') or ''} {fam.get('displayTitle') or fam.get('title') or ''}"
            for pattern, term in CATALOG_IMAGE_RULES:
                if re.search(pattern, label, re.I):
                    image = find_image(term)
                    if not image:
                        continue
                    if image not in prepared:
                        prepared[image] = _prepare_fallback_preview(image, cache_dir)
                    filename = prepared[image]
                    if filename:
                        it["previewUrl"] = f"/__robopedia/part-preview/{filename}"
                        it["previewSource"] = "catalog"
                        count += 1
                    break
    return count


def load_part_previews() -> dict[str, dict[str, Any]]:
    manifest = Path(__file__).resolve().parents[2] / ".robopedia" / "part-previews" / "manifest.json"
    if not manifest.is_file():
        return {}
    try:
        return json.loads(manifest.read_text(encoding="utf-8"))
    except Exception:
        return {}


def scan_part_libraries(roots: list[tuple[str, str]]) -> list[dict[str, Any]]:
    groups: dict[tuple[str, str, str], list[dict[str, Any]]] = defaultdict(list)
    dir_info: dict[tuple[str, str, str], tuple[str, str]] = {}

    for lib_name, root_str in roots:
        root = Path(root_str)
        if not root.exists():
            continue
        for r, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and not d.startswith(".")]
            rel_dir = os.path.relpath(r, root)
            if rel_dir == "." and lib_name in ("SW标准件1", "SW标准件2"):
                continue  # skip uncategorized root samples of large libraries
            rel_parts = ["电子元件封装"] if (rel_dir == "." and lib_name == "CircuitWorks电子库") else (["设计库通用件"] if rel_dir == "." else rel_dir.split(os.sep))
            rel_group_dir = rel_parts[0] if rel_dir == "." else "/".join(rel_parts)
            if lib_name in ("SW设计库", "CircuitWorks电子库"):
                category = rel_parts[0]
                rel_group_dir = "/".join(rel_parts)
            elif lib_name == "CircuitWorks电子库":
                prefix = (fn.split("_")[0] if "_" in fn else "misc")[:10]
                category = "电子元件封装"
                rel_group_dir = prefix
            else:
                category = rel_parts[0]
                rel_group_dir = "/".join(rel_parts)
            for fn in files:
                ext = os.path.splitext(fn.lower())[1]
                if lib_name == SUPPLEMENT_LIB:
                    if ext not in SUPPLEMENT_EXTS:
                        continue
                elif ext not in (".sldprt", ".sldlfp"):
                    continue
                if fn.startswith("~$") or fn.startswith("."):
                    continue  # lock file or hidden
                fp = Path(r) / fn
                try:
                    sz = fp.stat().st_size
                    min_size = 64 if lib_name == SUPPLEMENT_LIB else 2048
                    if sz < min_size:
                        continue
                except OSError:
                    continue
                gkey = (lib_name, category, rel_group_dir)
                pitem = {
                    "id": hashlib.sha1(str(fp).encode("utf-8")).hexdigest()[:14],
                    "name": fp.stem,
                    "fileName": fn,
                    "ext": ext,
                    "sizeBytes": sz,
                    "localPath": str(fp),
                    "libraryRelPath": os.path.relpath(fp, root).replace(os.sep, "/"),
                    "downloadUrl": f"/__robopedia/cad-file/{hashlib.sha1(str(fp).encode('utf-8')).hexdigest()[:14]}",
                    "specTokens": extract_spec_tokens(fn),
                }
                groups[gkey].append(pitem)
                dir_info[gkey] = (r, rel_group_dir)

    families: list[dict[str, Any]] = []
    previews = load_part_previews()
    for (lib_name, category, rel_group_dir), items in groups.items():
        items.sort(key=lambda x: x["name"])
        folder_title = Path(rel_group_dir).name if rel_group_dir else category
        # nicer title for generic english folders: append parent category context
        sub_path = rel_group_dir
        parent_chain = str(Path(rel_group_dir).parent).replace("\\", "/")
        if parent_chain == ".":
            parent_chain = ""
        spec_tokens: list[str] = []
        for it in items:
            for st in it["specTokens"]:
                if st not in spec_tokens:
                    spec_tokens.append(st)
                if len(spec_tokens) >= 12:
                    break
            if len(spec_tokens) >= 12:
                break
        group_key = part_group_for_category(category, sub_path, folder_title)
        sldasm_count = 0  # counted in assemblies separately
        fid = hashlib.sha1(f"{lib_name}|{category}|{rel_group_dir}".encode("utf-8")).hexdigest()[:12]
        total_bytes = sum(i["sizeBytes"] for i in items)
        source_dir = dir_info[(lib_name, category, rel_group_dir)][0]
        if lib_name == "重邮标准机械元件库":
            display_title = cqupt_family_display(sub_path, folder_title)
            for it in items:
                it["displayName"] = cqupt_item_display_name(it["fileName"])
        else:
            display_title = folder_title
        if lib_name == "重邮标准机械元件库" and any(
            k in display_title for k in ("型材", "角码", "角座", "角槽", "滑块", "扣件", "二通", "三通", "口哨", "方形螺母")
        ):
            group_key = "profile_frame"
        supplement_preview = ""
        if lib_name == SUPPLEMENT_LIB:
            preview_cache = Path(__file__).resolve().parents[2] / ".robopedia" / "part-previews"
            preview_cache.mkdir(parents=True, exist_ok=True)
            for jpg in Path(source_dir).glob("*.jpg"):
                try:
                    from PIL import Image
                    im = Image.open(jpg).convert("RGB")
                    im.thumbnail((480, 360), Image.LANCZOS)
                    name = hashlib.sha1(f"supplement|{jpg}|{jpg.stat().st_mtime}".encode("utf-8")).hexdigest()[:16] + ".jpg"
                    im.save(preview_cache / name, "JPEG", quality=84, optimize=True)
                    supplement_preview = f"/__robopedia/part-preview/{name}"
                    break
                except Exception:
                    continue
        for it in items:
            if supplement_preview and not it.get("previewUrl"):
                it["previewUrl"] = supplement_preview
                it["previewSource"] = "supplement"
            rel = it.get("libraryRelPath") or ""
            if lib_name == "重邮标准机械元件库":
                parts = [x for x in rel.split("/") if x and not x.startswith("CQUPT_Mechanical_Library") and not x.startswith("设计库") and x != "机械"]
                it["locationLabel"] = "/".join(parts) or it["fileName"]
            else:
                it["locationLabel"] = rel or it["fileName"]
            pv = previews.get(it["localPath"].replace("\\", "/"))
            if pv:
                it["previewUrl"] = f"/__robopedia/part-preview/{pv['file']}"
                it["previewWidth"] = pv.get("width")
                it["previewHeight"] = pv.get("height")
        families.append({
            "familyId": fid,
            "title": folder_title,
            "displayTitle": display_title,
            "previewUrl": (
                supplement_preview
                if lib_name == SUPPLEMENT_LIB and supplement_preview
                else f"/__robopedia/cqupt-preview/{cqupt_family_preview(sub_path, folder_title)}"
                if lib_name == "重邮标准机械元件库"
                else f"/__robopedia/cqupt-preview/{PART_GROUP_PREVIEW.get(group_key, 'misc.png')}"
            ),
            "previewAlt": f"{display_title}（分类预览图）",
            "category": category,
            "parentPathLabel": parent_chain,
            "subPath": sub_path,
            "libraryName": lib_name,
            "partGroup": group_key,
            "partGroupLabel": PART_GROUP_LABELS[group_key],
            "partCount": len(items),
            "totalSizeBytes": total_bytes,
            "specTokens": spec_tokens[:10],
            "sourceDir": source_dir,
            "items": items[:120],  # cap embedded per-family items for payload size; full summary kept
            "truncatedItems": max(0, len(items) - 120),
        })

    families.sort(key=lambda f: (-f["partCount"], f["libraryName"], f["category"], f["title"]))
    assign_catalog_fallbacks(families)
    return families


def scan_assembly_groups(roots: list[str]) -> list[dict[str, Any]]:
    # group real mechanical .sldasm by immediate containing directory, skipping KiCad .step.sldasm single-part exports
    by_dir: dict[str, list[dict[str, Any]]] = defaultdict(list)
    part_counts_in_dir: Counter[str] = Counter()
    dir_bytes: Counter[str] = Counter()

    for root_str in roots:
        root = Path(root_str)
        if not root.exists():
            continue
        for r, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and not d.startswith(".")]
            if "__MACOSX" in r:
                continue
            dir_key = r
            for fn in files:
                low = fn.lower()
                if fn.startswith("~$"):
                    continue
                fp = Path(r) / fn
                try:
                    sz = fp.stat().st_size
                except OSError:
                    continue
                if low.endswith((".sldprt", ".step", ".stp")):
                    part_counts_in_dir[dir_key] += 1
                    dir_bytes[dir_key] += sz
                elif low.endswith(".sldasm") and ".step.sldasm" not in low:
                    if sz < 6144:
                        continue
                    by_dir[dir_key].append({"name": fp.stem, "fileName": fn, "sizeBytes": sz, "localPath": str(fp)})

    out: list[dict[str, Any]] = []
    for d, asm_list in by_dir.items():
        # require real assembly context (at least 1 assembly with >= 2 sibling parts or multiple assemblies in dir)
        companion = part_counts_in_dir[d]
        if len(asm_list) == 0:
            continue
        if companion < 2 and len(asm_list) < 2 and ".sldasm" in asm_list[0]["name"].lower():
            # skip pure imported single-part .sldasm leftovers that sit alone
            pass
        # group folder label: for SW标准件 libraries use category/subdir relative label
        rel_label = d
        for marker in ("SolidWorks标准件\\", "图纸【机械】\\"):
            if marker in d:
                tail = d.split(marker, 1)[1]
                rel_label = tail
                break
        asm_group = assembly_group_for_path(d)
        gname = Path(d).name
        parent_name = Path(d).parent.name
        aid = hashlib.sha1(d.encode("utf-8")).hexdigest()[:12]
        asm_sorted = sorted(asm_list, key=lambda x: (-x["sizeBytes"], x["name"]))
        out.append({
            "assemblyId": aid,
            "title": f"{parent_name} / {gname}" if parent_name and parent_name not in gname else gname,
            "group": asm_group,
            "groupLabel": ASSEMBLY_GROUP_LABELS[asm_group],
            "sourceDir": d,
            "relLabel": rel_label,
            "assemblyFileCount": len(asm_list),
            "companionPartCount": companion,
            "totalDirBytes": dir_bytes[d] + sum(a["sizeBytes"] for a in asm_list),
            "topAssemblies": asm_sorted[:20],
            "isComponentLibraryDir": "SolidWorks标准件" in d,
        })

    # order: project assemblies first (non-library, high companion part count), then library dirs
    out.sort(key=lambda a: (a["isComponentLibraryDir"], -(a["companionPartCount"] + a["assemblyFileCount"] * 5)))
    return out


def scan_component_zip_packs(extra_zips: list[str]) -> list[dict[str, Any]]:
    zips_found: list[Path] = []
    search_roots = [
        Path("D:/06_Materials/project_files/项目与外包/图纸【机械】"),
        Path("D:/Work/P03_NEC竞赛/NEC_ROBOCON"),
    ]
    for root in search_roots:
        if not root.exists():
            continue
        for r, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and d != "82 FRC"]
            for fn in files:
                if fn.lower().endswith(".zip"):
                    zips_found.append(Path(r) / fn)
    for z in extra_zips:
        p = Path(z)
        if p.exists():
            zips_found.append(p)

    seen = set()
    out: list[dict[str, Any]] = []
    for zp in sorted(set(zips_found), key=lambda p: str(p)):
        key = str(zp).lower()
        if key in seen or "_备份_" in str(zp):
            continue
        seen.add(key)
        try:
            sz = zp.stat().st_size
            if sz > 300_000_000:
                continue
            ext_counts: Counter[str] = Counter()
            samples: list[str] = []
            with zipfile.ZipFile(zp) as z:
                for info in z.infolist():
                    low = info.filename.lower()
                    ext = os.path.splitext(low)[1]
                    if ext in (".step", ".stp", ".sldprt", ".sldasm", ".igs", ".iges", ".stl"):
                        ext_counts[ext] += 1
                        if len(samples) < 6 and ext in (".step", ".stp", ".sldprt"):
                            samples.append(os.path.basename(info.filename))
            cad_total = sum(ext_counts.values())
            if cad_total == 0:
                continue
            category_label = "机械组件包"
            ctx = str(zp)
            if "麦克纳姆" in ctx or "麦轮" in ctx:
                category_label = "轮组/麦克纳姆轮组件"
            elif "转向轮" in ctx or "舵轮" in ctx:
                category_label = "舵轮与转向机构"
            elif "气缸" in ctx or "气动" in ctx:
                category_label = "气缸与气动组件"
            elif "手掌" in ctx or "机械手" in ctx or "夹爪" in ctx:
                category_label = "末端执行器与机械手"
            elif "RMD" in ctx or "电机" in ctx:
                category_label = "电机与驱动组件"
            elif "R1" in ctx or "底盘" in ctx or "车架" in ctx:
                category_label = "底盘与车架图纸"
            out.append({
                "zipId": hashlib.sha1(str(zp).encode("utf-8")).hexdigest()[:12],
                "name": zp.stem,
                "fileName": zp.name,
                "categoryLabel": category_label,
                "zipPath": str(zp),
                "sizeBytes": sz,
                "cadFileCount": cad_total,
                "formatBreakdown": dict(ext_counts),
                "sampleFiles": samples,
            })
        except Exception:
            continue
    out.sort(key=lambda x: (-x["cadFileCount"], x["name"]))
    # cap for payload sanity while keeping category variety: take all up to 600
    return out[:600]


def build_component_kits(families: list[dict[str, Any]], assemblies: list[dict[str, Any]], steps: list[dict[str, Any]]) -> list[dict[str, Any]]:
    kit_defs = [
        {
            "kitId": "kit-wheel-chassis",
            "title": "轮式底盘与驱动组合包",
            "group": "mechanical",
            "description": "面向麦克纳姆/全向轮底盘与舵轮转向：轮组与联轴器标准件 + 舵轮/转向机构装配 + 本地轮组 STEP 模型。",
            "famMatch": lambda f: f["partGroup"] in ("bearing_transmission", "wheel_hardware") and bool(re.search(r"脚轮|万向轮|轴承|联轴", f["title"] + f["subPath"])),
            "asmGroup": ["steering_wheel_module", "chassis_wheel_base"],
            "stepMatch": lambda s: s["category"] == "wheel" or ("轮" in s["name"] and s["category"] != "motor_lib"),
        },
        {
            "kitId": "kit-joint-actuator",
            "title": "关节执行器与减速组合包",
            "group": "mechanical",
            "description": "达妙/脉塔/灵足/CyberGear 关节电机模型 + 减速机与轴承支撑零件族，用于关节模组选型与装配设计。",
            "famMatch": lambda f: f["partGroup"] in ("motor_reducer", "bearing_transmission"),
            "asmGroup": ["motor_actuator_mod"],
            "stepMatch": lambda s: s["category"] == "actuator",
        },
        {
            "kitId": "kit-motor-control-board",
            "title": "电机主控与驱动电路组合包",
            "group": "embedded",
            "description": "DM-MC02 主控板及其外壳/LCD 模型 + 电子元器件封装库 + 驱动板与电气元件零件族。",
            "famMatch": lambda f: f["partGroup"] == "elec_mechanic",
            "asmGroup": ["board_elec_mod"],
            "stepMatch": lambda s: s["category"] == "board",
        },
        {
            "kitId": "kit-pneumatic-gripper",
            "title": "气动与夹爪执行组合包",
            "group": "mechanical",
            "description": "FESTO / AIRTAC 气动元件与快插接头零件族 + KFS 夹爪、气动夹爪与气缸执行机构模型，适配气动末端与夹持机构设计。",
            "famMatch": lambda f: f["partGroup"] == "pneumatic_hydraulic" and re.search(r"气缸|电磁阀|气动|AIRTAC|FESTO|快插", f["subPath"] + f["title"], re.I),
            "asmGroup": ["pneumatic_gripper"],
            "stepMatch": lambda s: s["category"] == "servo_gripper" or "气缸" in s["name"],
        },
        {
            "kitId": "kit-structure-fastener",
            "title": "结构连接与紧固五金组合包",
            "group": "mechanical",
            "description": "内六角螺栓/螺母/销轴紧固件 + 合页铰链/拉扣/角件五金结构件 + 支架连接板 STEP，覆盖工装框架与结构装配。",
            "famMatch": lambda f: f["partGroup"] in ("fastener", "seal") or (f["partGroup"] == "wheel_hardware" and re.search(r"铰链|合页|拉扣|拉杆|手柄|支架|角", f["title"])),
            "asmGroup": ["general_assembly"],
            "stepMatch": lambda s: s["category"] == "structural",
        },
    ]

    kits = []
    for kd in kit_defs:
        fams = [f for f in families if not f["libraryName"].startswith("CircuitWorks") and kd["famMatch"](f)]
        # for elec kit include CircuitWorks families separately
        if kd["kitId"] == "kit-motor-control-board":
            fams = [f for f in families if kd["famMatch"](f)]
        asms = [a for a in assemblies if not a["isComponentLibraryDir"] and a["group"] in kd["asmGroup"]]
        stps = [s for s in steps if kd["stepMatch"](s)]

        # member items list for BOM export (bounded, deduped)
        bom_members: list[dict[str, Any]] = []
        for f in fams[:120]:
            bom_members.append({
                "kind": "零件族",
                "name": f"{f['category']} / {f['title']}" + (f" ({f['partCount']} 个规格)" if f["partCount"] > 1 else ""),
                "category": f["partGroupLabel"],
                "path": f["sourceDir"],
                "sizeBytes": f["totalSizeBytes"],
            })
        for a in asms[:40]:
            bom_members.append({
                "kind": "装配组合",
                "name": a["title"],
                "category": a["groupLabel"],
                "path": a["sourceDir"],
                "sizeBytes": a["totalDirBytes"],
            })
        for s in stps[:150]:
            bom_members.append({
                "kind": "STEP模型",
                "name": s["name"],
                "category": s["categoryLabel"],
                "path": s["localPath"],
                "sizeBytes": s["sizeBytes"],
                "downloadUrl": s["downloadUrl"],
            })

        kits.append({
            "kitId": kd["kitId"],
            "title": kd["title"],
            "group": kd["group"],
            "description": kd["description"],
            "familyCount": len(fams),
            "assemblyCount": len(asms),
            "stepCount": len(stps),
            "bomMemberCount": len(bom_members),
            "sampleFamilies": [{"title": f["title"], "partCount": f["partCount"], "libraryName": f["libraryName"]} for f in fams[:8]],
            "bomMembers": bom_members,
        })
    return kits


def resolve_part_lib_roots() -> list[tuple[str, str]]:
    roots = list(PART_LIB_ROOTS)
    env_path = os.environ.get("ROBOPEDIA_CQUPT_LIB", "").strip()
    candidates = ([env_path] if env_path else []) + CQUPT_LIB_CANDIDATES
    for cand in candidates:
        if os.path.isdir(cand):
            roots.append(("重邮标准机械元件库", cand))
            break
    return roots


def scan_team_models(sources: list[dict[str, str]] | None = None) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    for src in sources if sources is not None else TEAM_MODEL_SOURCES:
        p = Path(src["path"])
        if not p.exists():
            continue
        team = src["team"]
        title = src["title"]
        ext_counts: Counter[str] = Counter()
        samples: list[str] = []
        total_bytes = 0
        if p.is_dir():
            kind = "dir"
            pack_count = 0
            for r, dirs, files in os.walk(p):
                dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and not d.startswith(".")]
                for fn in files:
                    if fn.startswith("~$") or fn.startswith("._"):
                        continue
                    ext = os.path.splitext(fn.lower())[1]
                    if ext in TEAM_CAD_EXTS:
                        ext_counts[ext] += 1
                        try:
                            total_bytes += os.path.getsize(os.path.join(r, fn))
                        except OSError:
                            pass
                        if len(samples) < 6:
                            samples.append(fn)
                    elif ext in (".zip", ".rar", ".7z"):
                        pack_count += 1
                        if len(samples) < 6:
                            samples.append(fn)
            if pack_count:
                ext_counts[".zip"] = pack_count
            cad_total = sum(v for k, v in ext_counts.items() if k in TEAM_CAD_EXTS)
            if cad_total == 0 and pack_count == 0:
                continue
        elif p.suffix.lower() == ".zip":
            kind = "zip"
            try:
                with zipfile.ZipFile(p) as z:
                    for info in z.infolist():
                        name = info.filename
                        if not info.flag_bits & 0x800:
                            try:
                                name = name.encode("cp437").decode("gbk")
                            except Exception:
                                pass
                        ext = os.path.splitext(name.lower())[1]
                        if ext in TEAM_CAD_EXTS:
                            ext_counts[ext] += 1
                            if len(samples) < 6:
                                samples.append(os.path.basename(name))
                total_bytes = p.stat().st_size
            except Exception:
                continue
            cad_total = sum(ext_counts.values())
            pack_count = 0
            if cad_total == 0:
                continue
        else:
            kind = p.suffix.lower().lstrip(".")
            cad_total = 0
            pack_count = 1
            try:
                total_bytes = p.stat().st_size
            except OSError:
                continue
            samples.append(p.name)
        out.append({
            "team": team,
            "title": title,
            "kind": kind,
            "sourcePath": str(p),
            "cadFileCount": cad_total,
            "packCount": pack_count,
            "formatBreakdown": dict(ext_counts),
            "sampleFiles": samples,
            "totalBytes": total_bytes,
        })
    out.sort(key=lambda x: (-x["cadFileCount"], x["team"], x["title"]))
    return out


def build_parts_library(repo_root: Path) -> dict[str, Any]:
    rb = repo_root / ".robopedia"
    families = scan_part_libraries(resolve_part_lib_roots())
    assemblies = scan_assembly_groups(ASSEMBLY_SCAN_ROOTS)
    extra_zips = [
        "D:/Work/P03_NEC竞赛/NEC_ROBOCON/02_Asset_CarFrame/舵轮文件汇总.zip",
        "D:/Work/P03_NEC竞赛/NEC_ROBOCON/02_Asset_CarFrame/车架.zip",
        "D:/Project_env/NEC-Archive/_根目录文档/河北科技大学2025赛季图纸.zip",
    ]
    zip_packs = scan_component_zip_packs(extra_zips)

    steps: list[dict[str, Any]] = []
    step_file = rb / "step_catalog.json"
    if step_file.exists():
        steps = json.loads(step_file.read_text(encoding="utf-8")).get("items", [])
    kits = build_component_kits(families, assemblies, steps)
    team_models = scan_team_models()

    lib_names = Counter(f["libraryName"] for f in families)
    by_team: dict[str, int] = Counter(t["team"] for t in team_models)
    summary = {
        "familyCount": len(families),
        "totalPartFilesIndexed": sum(f["partCount"] for f in families) + sum(f.get("truncatedItems", 0) for f in families),
        # exact sum of items per family is partCount (items capped only for display)
        "totalPartFilesExact": sum(f["partCount"] for f in families),
        "assemblyGroupCount": len(assemblies),
        "zipPackCount": len(zip_packs),
        "kitCount": len(kits),
        "teamModelCount": len(team_models),
        "teamModelCadFileCount": sum(t["cadFileCount"] for t in team_models),
        "byTeam": dict(by_team),
        "byLibrary": dict(lib_names),
        "byPartGroup": {
            g: sum(f["partCount"] for f in families if f["partGroup"] == g) for g in PART_GROUP_LABELS
        },
    }

    data = {
        "summary": summary,
        "partGroups": PART_GROUP_LABELS,
        "assemblyGroups": ASSEMBLY_GROUP_LABELS,
        "kits": kits,
        "families": families,
        "assemblies": assemblies,
        "zipPacks": zip_packs,
        "teamModels": team_models,
    }
    out_path = rb / "parts_library.json"
    tmp_path = rb / "parts_library.json.tmp"
    tmp_path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp_path, out_path)
    return data


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(Path(__file__).resolve().parents[2]))
    args = ap.parse_args()
    data = build_parts_library(Path(args.root))
    print(json.dumps(data["summary"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
