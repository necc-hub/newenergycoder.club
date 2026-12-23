#!/usr/bin/env python3
"""Upload local RoboPedia part images to Cloudflare R2 (images/robopedia/parts/).

Credentials are read from R2_ENDPOINT / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY
(environment or local .env); R2_BUCKET defaults to "docs".
"""
from __future__ import annotations

import mimetypes
import os
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import boto3
from botocore.config import Config

ROOT = Path(__file__).resolve().parents[2]
SRC_DIR = ROOT / ".robopedia" / "snapshot" / "assets" / "parts"
PREFIX = "images/robopedia/parts/"


def load_dotenv(env_path: Path) -> None:
    if not env_path.is_file():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))


def main() -> int:
    load_dotenv(ROOT / ".env")
    endpoint = os.environ.get("R2_ENDPOINT", "")
    key_id = os.environ.get("R2_ACCESS_KEY_ID", "")
    secret = os.environ.get("R2_SECRET_ACCESS_KEY", "")
    bucket = os.environ.get("R2_BUCKET", "docs")
    if not all([endpoint, key_id, secret]):
        print("Missing R2_ENDPOINT / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY", file=sys.stderr)
        return 1
    if not SRC_DIR.is_dir():
        print(f"Missing snapshot image dir: {SRC_DIR}", file=sys.stderr)
        return 1

    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=key_id,
        aws_secret_access_key=secret,
        region_name="auto",
        config=Config(signature_version="s3v4", max_pool_connections=16),
    )

    files = sorted(p for p in SRC_DIR.iterdir() if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif"})
    force = "--force" in sys.argv
    existing: set[str] = set()
    if not force:
        resp = s3.list_objects_v2(Bucket=bucket, Prefix=PREFIX)
        existing.update(o["Key"] for o in resp.get("Contents", []))
        while resp.get("IsTruncated"):
            resp = s3.list_objects_v2(Bucket=bucket, Prefix=PREFIX, ContinuationToken=resp["NextContinuationToken"])
            existing.update(o["Key"] for o in resp.get("Contents", []))

    def put(p: Path) -> tuple[str, int]:
        key = f"{PREFIX}{p.name}"
        if key in existing:
            return ("skip", p.stat().st_size)
        ctype = mimetypes.guess_type(str(p))[0] or "application/octet-stream"
        s3.upload_file(
            str(p),
            bucket,
            key,
            ExtraArgs={"ContentType": ctype, "CacheControl": "public, max-age=31536000, immutable"},
        )
        return ("upload", p.stat().st_size)

    uploaded = skipped = 0
    total_bytes = 0
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(put, p) for p in files]
        for fut in as_completed(futs):
            kind, size = fut.result()
            if kind == "upload":
                uploaded += 1
                total_bytes += size
            else:
                skipped += 1
    print(f"Done: {uploaded} uploaded, {skipped} skipped, {len(files)} total, {total_bytes / 1024 / 1024:.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
