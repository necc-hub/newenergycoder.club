#!/usr/bin/env python3
"""RoboWiki-compatible entity envelope and content entry readers (stdlib only).

RoboWiki's site (RoboWiki.github.io) consumes two kinds of content:

1. Data entities defined by RoboWiki/RoboWiki `schema/base.schema.json`:
   every entity carries `id / kind / title / source_tier / verified /
   last_checked / origin / url / sources / license / notes`, with missing
   values written as `null` instead of omitted keys.
2. Content entries: Markdown files with `title` / `description` frontmatter
   under `apps/web/src/content/{learn,competitions,notice}/`, plus tutorial
   resources from `data/learn.json`.

This module normalizes NEC's own entries (assets, content items) into that
envelope so they can live in the same SQLite database and be exchanged with
RoboWiki without field translation.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Iterable

BASE_FIELDS: tuple[str, ...] = (
    "id",
    "kind",
    "title",
    "source_tier",
    "verified",
    "last_checked",
    "origin",
    "url",
    "sources",
    "license",
    "notes",
)

BASE_REQUIRED_FIELDS: tuple[str, ...] = (
    "id",
    "kind",
    "title",
    "source_tier",
    "verified",
    "last_checked",
    "origin",
    "url",
)

ID_PATTERN = re.compile(r"^\S{2,96}$")
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")
HTTP_URL_PATTERN = re.compile(r"https?://[^\s，、）)]+")

CONTENT_COLLECTIONS = ("learn", "competitions", "notice")


def normalize_verified(value: Any) -> bool | int | None:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return int(value)
    return None


def first_http_url(text: str | None) -> str | None:
    if not text:
        return None
    m = HTTP_URL_PATTERN.search(text)
    return m.group(0).rstrip("。.,;；") if m else None


def first_local_source(text: str | None) -> str | None:
    if not text:
        return None
    if "://" in text:
        return None
    return text if text.strip() else None


def normalize_sources(value: Any) -> list[dict[str, Any]]:
    if not isinstance(value, list):
        return []
    out: list[dict[str, Any]] = []
    for item in value:
        if isinstance(item, dict) and isinstance(item.get("url"), str):
            entry = {"url": item["url"]}
            if isinstance(item.get("kind"), str):
                entry["kind"] = item["kind"]
            if isinstance(item.get("checked_on"), str) and DATE_PATTERN.match(item["checked_on"]):
                entry["checked_on"] = item["checked_on"]
            out.append(entry)
    return out


def base_entity(
    *,
    id: str,
    kind: str,
    title: str,
    source_tier: str | None = None,
    verified: Any = None,
    last_checked: str | None = None,
    origin: str | None = None,
    url: str | None = None,
    sources: Any = None,
    license: str | None = None,
    notes: str | None = None,
) -> dict[str, Any]:
    """Return an entity with every base field present (missing → null)."""
    return {
        "id": id,
        "kind": kind,
        "title": title,
        "source_tier": source_tier if source_tier in ("A", "B", "C") else None,
        "verified": normalize_verified(verified),
        "last_checked": last_checked if isinstance(last_checked, str) and DATE_PATTERN.match(last_checked) else None,
        "origin": origin or None,
        "url": url or None,
        "sources": normalize_sources(sources),
        "license": license or None,
        "notes": notes or None,
    }


def entity_from_nec_asset(asset: dict[str, Any], *, catalog_part: dict[str, Any] | None = None) -> dict[str, Any]:
    """Map a NEC asset seed entry to RoboWiki's base envelope.

    NEC's own records (local asset archive, invoices, own repos, official
    site projects) are treated as tier B unless the seed explicitly sets
    `source_tier`. Unknown verification data stays `null` — never guessed.
    """
    source_ref = asset.get("sourceRef") if isinstance(asset.get("sourceRef"), str) else None
    cp = catalog_part or {}
    url = asset.get("url") if isinstance(asset.get("url"), str) else None
    if not url:
        url = cp.get("url") if isinstance(cp.get("url"), str) else None
    if not url:
        url = first_http_url(source_ref)

    sources = normalize_sources(asset.get("sources"))
    if not sources and url:
        sources = [{"url": url, "kind": "project" if "/projects/" in url or "github.com" in url else "official_site"}]

    return base_entity(
        id=str(asset.get("id") or ""),
        kind="nec_asset",
        title=str(asset.get("name") or asset.get("model") or asset.get("id") or ""),
        source_tier=asset.get("source_tier") or "B",
        verified=asset.get("verified"),
        last_checked=asset.get("last_checked"),
        origin=asset.get("origin") or source_ref or asset.get("sourceType"),
        url=url,
        sources=sources,
        license=asset.get("license"),
        notes=asset.get("notes") or asset.get("description"),
    )


def entity_from_learn_resource(resource: dict[str, Any]) -> dict[str, Any]:
    """Map a `data/learn.json` tutorial resource to the base envelope."""
    source_url = resource.get("source_url") if isinstance(resource.get("source_url"), str) else None
    file_url = resource.get("file_url") if isinstance(resource.get("file_url"), str) else None
    url = source_url or file_url
    sources: list[dict[str, Any]] = []
    if source_url:
        sources.append({"url": source_url, "kind": "source"})
    if file_url and file_url != source_url:
        sources.append({"url": file_url, "kind": "doc"})
    return base_entity(
        id=str(resource.get("id") or resource.get("slug") or ""),
        kind="learn_resource",
        title=str(resource.get("title") or resource.get("slug") or resource.get("id") or ""),
        source_tier=resource.get("source_tier"),
        verified=resource.get("verified"),
        last_checked=resource.get("last_checked"),
        origin=resource.get("source") or resource.get("note_slug"),
        url=url,
        sources=sources,
        license=resource.get("license"),
        notes=resource.get("summary"),
    )


def _parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    """Parse the simple YAML frontmatter used by RoboWiki content entries."""
    if not text.startswith("---"):
        return {}, text
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return {}, text
    end = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end = i
            break
    if end is None:
        return {}, text
    meta: dict[str, str] = {}
    for line in lines[1:end]:
        if ":" not in line or line.startswith((" ", "\t")):
            continue
        key, value = line.split(":", 1)
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        if key in ("title", "description"):
            meta[key] = value
    return meta, "\n".join(lines[end + 1 :])


def content_entry_from_markdown(
    path: Path,
    *,
    collection: str,
    content_root: Path,
) -> dict[str, Any]:
    """Build a content entry from a Silo/VitePress-style Markdown file."""
    rel = path.relative_to(content_root / collection).as_posix()
    slug = rel[:-3] if rel.endswith(".md") else rel
    text = path.read_text(encoding="utf-8")
    meta, body = _parse_frontmatter(text)
    entity = base_entity(
        id=f"{collection}/{slug}",
        kind="content_entry",
        title=meta.get("title", ""),
        origin=f"RoboWiki.github.io content/{collection}/{rel}",
        license=None,
        notes=meta.get("description"),
    )
    entity.update(
        {
            "collection": collection,
            "slug": slug,
            "description": meta.get("description"),
            "body_path": f"{collection}/{rel}",
            "body_chars": len(body.strip()),
        }
    )
    return entity


def load_site_content_entries(content_root: Path) -> list[dict[str, Any]]:
    """Read RoboWiki.github.io's content collections (learn/competitions/notice)."""
    entries: list[dict[str, Any]] = []
    if not content_root.is_dir():
        return entries
    for collection in CONTENT_COLLECTIONS:
        base = content_root / collection
        if not base.is_dir():
            continue
        for md in sorted(base.rglob("*.md")):
            entries.append(content_entry_from_markdown(md, collection=collection, content_root=content_root))
    return entries


def validate_base_entity(entity: dict[str, Any]) -> dict[str, list[str]]:
    """Check an entity against base.schema.json's field constraints.

    Returns `{"errors": [...], "missing": [...]}`; `missing` lists required
    fields that are absent or null (allowed while legacy data is migrated,
    matching RoboWiki schema/README's staged tightening).
    """
    errors: list[str] = []
    missing: list[str] = []

    for key in BASE_FIELDS:
        if key not in entity:
            missing.append(key)
            if key in BASE_REQUIRED_FIELDS:
                continue
        elif key in BASE_REQUIRED_FIELDS and entity[key] is None:
            missing.append(key)

    if isinstance(entity.get("id"), str) and not ID_PATTERN.match(entity["id"]):
        errors.append("id must match ^\\S{2,96}$")
    if "kind" in entity and entity.get("kind") is not None and not isinstance(entity.get("kind"), str):
        errors.append("kind must be a string")
    if "title" in entity and entity.get("title") is not None:
        if not isinstance(entity.get("title"), str) or not entity["title"].strip():
            errors.append("title must be a non-empty string")
    tier = entity.get("source_tier")
    if tier is not None and tier not in ("A", "B", "C"):
        errors.append("source_tier must be A, B, C or null")
    if tier is None and "source_tier" in BASE_REQUIRED_FIELDS and "source_tier" not in missing:
        missing.append("source_tier")
    verified = entity.get("verified")
    if verified is not None and not isinstance(verified, (bool, int)):
        errors.append("verified must be boolean, integer or null")
    checked = entity.get("last_checked")
    if checked is not None and (not isinstance(checked, str) or not DATE_PATTERN.match(checked)):
        errors.append("last_checked must be YYYY-MM-DD or null")
    origin = entity.get("origin")
    if origin is not None and (not isinstance(origin, str) or not origin.strip()):
        errors.append("origin must be a non-empty string or null")
    url = entity.get("url")
    if url is not None and not isinstance(url, str):
        errors.append("url must be a string or null")
    sources = entity.get("sources")
    if sources is not None:
        if not isinstance(sources, list):
            errors.append("sources must be an array")
        else:
            for src in sources:
                if not isinstance(src, dict) or not isinstance(src.get("url"), str):
                    errors.append("sources[] items must be objects with string url")
                    break
                checked_on = src.get("checked_on")
                if checked_on is not None and (not isinstance(checked_on, str) or not DATE_PATTERN.match(checked_on)):
                    errors.append("sources[].checked_on must be YYYY-MM-DD")
                    break
    for key in ("license", "notes"):
        value = entity.get(key)
        if value is not None and not isinstance(value, str):
            errors.append(f"{key} must be a string or null")

    return {"errors": errors, "missing": sorted(set(missing))}


def load_learn_resources(data_dir: Path) -> list[dict[str, Any]]:
    learn_file = data_dir / "learn.json"
    if not learn_file.is_file():
        return []
    data = json.loads(learn_file.read_text(encoding="utf-8"))
    resources = data.get("resources") if isinstance(data, dict) else None
    if not isinstance(resources, list):
        return []
    return [r for r in resources if isinstance(r, dict)]


def collect_compatible_entities(
    *,
    data_dir: Path,
    nec_assets_path: Path | None = None,
    content_root: Path | None = None,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Return (content_entries, nec_entries) ready for SQLite insertion."""
    content_entries: list[dict[str, Any]] = []
    for resource in load_learn_resources(data_dir):
        entry = entity_from_learn_resource(resource)
        entry.update(
            {
                "collection": "learn",
                "slug": resource.get("slug"),
                "description": resource.get("summary"),
                "entry_type": resource.get("type"),
                "topics": resource.get("topics") or [],
                "tags": resource.get("tags") or [],
                "level": resource.get("level"),
                "lang": resource.get("lang"),
                "authors": resource.get("authors") or [],
                "date": resource.get("date"),
                "pages": resource.get("pages"),
                "file_url": resource.get("file_url"),
                "cover_url": resource.get("cover_url"),
                "web_path": resource.get("web_path"),
                "body_path": None,
                "raw": resource,
            }
        )
        content_entries.append(entry)

    if content_root is not None:
        for entry in load_site_content_entries(content_root):
            entry["raw"] = {
                "id": entry["id"],
                "kind": entry["kind"],
                "collection": entry.get("collection"),
                "slug": entry.get("slug"),
                "title": entry.get("title"),
                "description": entry.get("description"),
                "body_path": entry.get("body_path"),
            }
            content_entries.append(entry)

    nec_entries: list[dict[str, Any]] = []
    if nec_assets_path is not None and nec_assets_path.is_file():
        assets = json.loads(nec_assets_path.read_text(encoding="utf-8"))
        if isinstance(assets, list):
            for asset in assets:
                if not isinstance(asset, dict):
                    continue
                entity = entity_from_nec_asset(asset)
                entity.update(
                    {
                        "grp": asset.get("group"),
                        "category_label": asset.get("categoryLabel"),
                        "model": asset.get("model"),
                        "source_type": asset.get("sourceType"),
                        "description": asset.get("description"),
                        "params": asset.get("params") or [],
                        "order_keywords": asset.get("orderKeywords") or [],
                        "catalog_part_id": asset.get("catalogPartId"),
                        "source_ref": asset.get("sourceRef"),
                        "raw": asset,
                    }
                )
                nec_entries.append(entity)

    return content_entries, nec_entries


def iter_base_fields(entities: Iterable[dict[str, Any]]) -> Iterable[dict[str, Any]]:
    for entity in entities:
        yield {key: entity.get(key) for key in BASE_FIELDS}
