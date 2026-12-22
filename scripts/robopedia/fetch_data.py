#!/usr/bin/env python3
"""Download a pinned RoboWiki data release, verify SHA-256, extract and build SQLite."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import sys
import tarfile
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_db import build_database  # noqa: E402


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def download(url: str, dest: Path, attempts: int = 3) -> None:
    last_err: Exception | None = None
    for attempt in range(1, attempts + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "nec-robopedia-sync"})
            with urllib.request.urlopen(req, timeout=90) as resp, dest.open("wb") as out:
                shutil.copyfileobj(resp, out)
            return
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            print(f"下载第 {attempt}/{attempts} 次失败: {url} ({exc})", file=sys.stderr)
            time.sleep(2 * attempt)
    raise RuntimeError(f"下载失败: {url}") from last_err


def safe_extract(tar_path: Path, dest: Path) -> None:
    with tarfile.open(tar_path, "r:gz") as tf:
        for member in tf.getmembers():
            target = (dest / member.name).resolve()
            if not str(target).startswith(str(dest.resolve()) + os.sep) and target != dest.resolve():
                raise RuntimeError(f"压缩包含越界路径: {member.name}")
        tf.extractall(dest, filter="data")


def write_paths_cache(root: Path, lock: dict, snapshot: Path, db_result: dict) -> Path:
    cache = root / ".robopedia"
    cache.mkdir(parents=True, exist_ok=True)
    paths = {
        "dataVersion": lock["dataVersion"],
        "dataCommit": lock["dataCommit"],
        "siteCommit": lock["siteCommit"],
        "semanticsVersion": db_result["semanticsVersion"],
        "snapshotDir": str(snapshot.resolve()),
        "dataDir": str((snapshot / "data").resolve()),
        "schemaDir": str((snapshot / "schema").resolve()),
        "assetsDir": str((snapshot / "assets").resolve()),
        "dbPath": str((cache / "robopedia.sqlite").resolve()),
        "counts": db_result["counts"],
        "verifiedAt": datetime.now(timezone.utc).isoformat(),
    }
    (cache / "paths.json").write_text(json.dumps(paths, ensure_ascii=False, indent=2), encoding="utf-8")
    return cache / "paths.json"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    root = args.root.resolve()
    lock = json.loads((root / "robopedia.lock.json").read_text(encoding="utf-8"))
    cache_dir = root / ".robopedia" / "cache"
    cache_dir.mkdir(parents=True, exist_ok=True)
    snapshot_dir = root / ".robopedia" / "snapshot"
    meta_file = root / ".robopedia" / "snapshot.meta.json"

    if not args.force and meta_file.is_file() and snapshot_dir.is_dir():
        meta = json.loads(meta_file.read_text(encoding="utf-8"))
        db_path = root / ".robopedia" / "robopedia.sqlite"
        if meta.get("sha256") == lock["sha256"] and db_path.is_file():
            print(f"数据快照已是锁定版本 {lock['dataVersion']}，跳过下载（--force 可强制重建）")
            db_result = {
                "semanticsVersion": meta["semanticsVersion"],
                "counts": meta["counts"],
            }
            paths_file = write_paths_cache(root, lock, snapshot_dir, db_result)
            print(f"路径索引: {paths_file}")
            return

    base_url = os.environ.get(
        "ROBOWIKI_RELEASE_BASE_URL",
        f"https://github.com/{lock['sourceRepo']}/releases/download/{lock['dataVersion']}",
    ).rstrip("/")
    tarball = cache_dir / lock["releaseAsset"]
    manifest_file = cache_dir / "MANIFEST.json"

    if not tarball.is_file() or sha256_file(tarball) != lock["sha256"]:
        if tarball.exists():
            tarball.unlink()
        download(f"{base_url}/{lock['releaseAsset']}", tarball)
    if sha256_file(tarball) != lock["sha256"]:
        tarball.unlink(missing_ok=True)
        raise RuntimeError("Release 压缩包 SHA-256 与 robopedia.lock.json 不一致")

    download(f"{base_url}/MANIFEST.json", manifest_file)
    if sha256_file(manifest_file) != lock["manifestSha256"]:
        manifest_file.unlink(missing_ok=True)
        raise RuntimeError("MANIFEST.json SHA-256 与 robopedia.lock.json 不一致")

    manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
    for key, want in lock.get("counts", {}).items():
        got = manifest.get(key)
        if got is not None and got != want:
            raise RuntimeError(f"MANIFEST.{key}={got} 与锁定值 {want} 不一致")

    staging = root / ".robopedia" / "snapshot.new"
    if staging.exists():
        shutil.rmtree(staging)
    staging.mkdir(parents=True)
    try:
        safe_extract(tarball, staging)
        if not (staging / "data" / "taxonomy.json").is_file():
            raise RuntimeError("Release 解压后缺少 data/taxonomy.json")
        if not (staging / "schema" / "semantics.json").is_file():
            raise RuntimeError("Release 解压后缺少 schema/semantics.json")
        if not (staging / "assets" / "parts").is_dir():
            raise RuntimeError("Release 解压后缺少 assets/parts")

        workspace_dir = Path(
            os.environ.get("ROBOWIKI_WORKSPACE_DIR") or (root.parent)
        ).resolve()
        site_content_dir = workspace_dir / "RoboWiki.github.io" / "apps" / "web" / "src" / "content"
        nec_assets = root / "scripts" / "robopedia" / "nec_assets_seed.json"
        db_result = build_database(
            staging,
            root / ".robopedia" / "robopedia.sqlite.next",
            {"data_version": lock["dataVersion"], "source_sha256": lock["sha256"]},
            nec_assets_path=nec_assets if nec_assets.is_file() else None,
            content_root=site_content_dir if site_content_dir.is_dir() else None,
        )
        next_db = root / ".robopedia" / "robopedia.sqlite.next"
        final_db = root / ".robopedia" / "robopedia.sqlite"
        next_db.replace(final_db)
        db_result["dbPath"] = str(final_db.resolve())

        prev = root / ".robopedia" / "snapshot.prev"
        if prev.exists():
            shutil.rmtree(prev)
        if snapshot_dir.exists():
            snapshot_dir.replace(prev)
        staging.replace(snapshot_dir)
        if prev.exists():
            shutil.rmtree(prev)

        meta_file.write_text(
            json.dumps(
                {
                    "sha256": lock["sha256"],
                    "dataVersion": lock["dataVersion"],
                    "semanticsVersion": db_result["semanticsVersion"],
                    "counts": db_result["counts"],
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )
        paths_file = write_paths_cache(root, lock, snapshot_dir, db_result)
    finally:
        if staging.exists():
            shutil.rmtree(staging, ignore_errors=True)

    print(f"数据快照已就位: {snapshot_dir}")
    print(f"SQLite 数据库: {root / '.robopedia' / 'robopedia.sqlite'}")
    print(f"路径索引: {paths_file}")
    print("条目计数:", json.dumps(db_result["counts"], ensure_ascii=False))


if __name__ == "__main__":
    main()
