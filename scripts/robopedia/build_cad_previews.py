#!/usr/bin/env python3
"""Extract embedded SolidWorks preview images into a local cache + manifest.

Output (gitignored):
    .robopedia/part-previews/<hash>.jpg
    .robopedia/part-previews/manifest.json

Manifest maps absolute CAD path -> {file, width, height, sizeBytes, generatedAt}.
`build_parts_library.py` reads the manifest and attaches previewUrl to each item.
"""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import olefile
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_parts_library import (  # noqa: E402
    CQUPT_LIB_CANDIDATES,
    PART_LIB_ROOTS,
    PRUNE_DIRS,
    resolve_part_lib_roots,
)

ROOT = Path(__file__).resolve().parents[2]
CACHE_DIR = ROOT / ".robopedia" / "part-previews"
MANIFEST = CACHE_DIR / "manifest.json"
CAD_EXTS = {".sldprt", ".sldasm", ".sldlfp"}


def iter_cad_files(roots: list[tuple[str, str]], only: str | None = None):
    for lib_name, root_str in roots:
        if only and only not in lib_name.lower() and only not in root_str.lower():
            continue
        root = Path(root_str)
        if not root.exists():
            continue
        for dirpath, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d not in PRUNE_DIRS and not d.startswith(".")]
            for fn in files:
                p = Path(dirpath) / fn
                if p.suffix.lower() not in CAD_EXTS or fn.startswith("~$"):
                    continue
                try:
                    if p.stat().st_size < 2048:
                        continue
                except OSError:
                    continue
                yield lib_name, p


def preview_name(p: Path) -> str:
    st = p.stat()
    key = f"{str(p).lower()}|{st.st_size}|{int(st.st_mtime)}"
    return hashlib.sha1(key.encode("utf-8")).hexdigest()[:16] + ".jpg"


def extract(p: Path) -> dict | None:
    out = CACHE_DIR / preview_name(p)
    if out.exists():
        try:
            with Image.open(out) as im:
                return {"file": out.name, "width": im.width, "height": im.height}
        except Exception:
            out.unlink(missing_ok=True)
    try:
        ole = olefile.OleFileIO(str(p))
        try:
            if ole.exists("PreviewPNG"):
                data = ole.openstream("PreviewPNG").read()
            elif ole.exists("Preview"):
                data = ole.openstream("Preview").read()
            else:
                return None
        finally:
            ole.close()
        im = Image.open(io.BytesIO(data))
        im.load()
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, "white")
        bg.paste(im, mask=im.split()[-1])
        bg.thumbnail((480, 360), Image.LANCZOS)
        bg.save(out, "JPEG", quality=82, optimize=True)
        return {"file": out.name, "width": bg.width, "height": bg.height}
    except Exception:
        return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="仅处理库名/路径包含该字符串的库（如 cqupt/重邮/熊工）")
    ap.add_argument("--workers", type=int, default=8)
    args = ap.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    manifest: dict[str, dict] = {}
    if MANIFEST.exists():
        try:
            manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        except Exception:
            manifest = {}

    roots = resolve_part_lib_roots()
    files = list(iter_cad_files(roots, args.only))
    print(f"CAD files: {len(files)}", flush=True)
    done = 0
    start = time.time()
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(extract, p): (lib, p) for lib, p in files}
        for fut in as_completed(futs):
            lib, p = futs[fut]
            info = fut.result()
            if info:
                st = p.stat()
                manifest[str(p).replace("\\", "/")] = {
                    "file": info["file"],
                    "width": info["width"],
                    "height": info["height"],
                    "sizeBytes": st.st_size,
                    "generatedAt": int(st.st_mtime),
                }
            done += 1
            if done % 200 == 0:
                print(f"  {done}/{len(files)} ({time.time()-start:.1f}s)", flush=True)

    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"Done: {len(manifest)} previews cached in {CACHE_DIR} ({time.time()-start:.1f}s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
