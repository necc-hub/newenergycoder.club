#!/usr/bin/env python3
import tempfile
import unittest
from pathlib import Path

from robowiki_compat import (
    BASE_FIELDS,
    content_entry_from_markdown,
    entity_from_learn_resource,
    entity_from_nec_asset,
    validate_base_entity,
)


class BaseEnvelopeTest(unittest.TestCase):
    def test_every_base_field_present_even_when_unknown(self) -> None:
        entity = entity_from_nec_asset(
            {
                "id": "nec-demo",
                "name": "NEC 示例设备",
                "description": "说明",
                "sourceRef": "本地资料",
                "catalogPartId": None,
            }
        )
        for field in BASE_FIELDS:
            self.assertIn(field, entity)
        self.assertEqual(entity["kind"], "nec_asset")
        self.assertEqual(entity["title"], "NEC 示例设备")
        self.assertEqual(entity["source_tier"], "B")
        self.assertIsNone(entity["verified"])
        self.assertIsNone(entity["last_checked"])
        self.assertIsNone(entity["url"])
        self.assertEqual(entity["sources"], [])
        self.assertEqual(entity["notes"], "说明")
        report = validate_base_entity(entity)
        self.assertEqual(report["errors"], [])
        self.assertIn("verified", report["missing"])

    def test_seed_overrides_and_url_sources(self) -> None:
        entity = entity_from_nec_asset(
            {
                "id": "nec-demo",
                "name": "Demo",
                "sourceRef": "见 https://example.com/project",
                "source_tier": "A",
                "verified": True,
                "last_checked": "2026-12-22",
                "license": "MIT",
            }
        )
        self.assertEqual(entity["source_tier"], "A")
        self.assertIs(entity["verified"], True)
        self.assertEqual(entity["last_checked"], "2026-12-22")
        self.assertEqual(entity["url"], "https://example.com/project")
        self.assertEqual(entity["sources"][0]["url"], "https://example.com/project")
        self.assertEqual(validate_base_entity(entity)["errors"], [])

    def test_rejects_malformed_fields(self) -> None:
        entity = entity_from_nec_asset({"id": "x", "name": "bad"})
        entity["source_tier"] = "D"
        report = validate_base_entity(entity)
        self.assertIn("id must match ^\\S{2,96}$", report["errors"])
        self.assertIn("source_tier must be A, B, C or null", report["errors"])

    def test_learn_resource_maps_to_content_entry(self) -> None:
        entry = entity_from_learn_resource(
            {
                "id": "doc-demo",
                "title": "示例教程",
                "summary": "摘要",
                "source": "某作者",
                "source_url": "https://example.com",
                "file_url": "/docs/demo.pdf",
                "license": "版权归原作者",
            }
        )
        self.assertEqual(entry["kind"], "learn_resource")
        self.assertEqual(entry["origin"], "某作者")
        self.assertEqual(entry["url"], "https://example.com")
        self.assertEqual(len(entry["sources"]), 2)
        self.assertEqual(validate_base_entity(entry)["errors"], [])

    def test_markdown_content_entry_frontmatter(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            md = root / "learn" / "index.md"
            md.parent.mkdir(parents=True)
            md.write_text(
                '---\ntitle: "从零开始学"\ndescription: 第一课\n---\n\n正文\n',
                encoding="utf-8",
            )
            entry = content_entry_from_markdown(md, collection="learn", content_root=root)
            self.assertEqual(entry["id"], "learn/index")
            self.assertEqual(entry["kind"], "content_entry")
            self.assertEqual(entry["title"], "从零开始学")
            self.assertEqual(entry["description"], "第一课")
            self.assertEqual(entry["slug"], "index")
            self.assertEqual(entry["body_path"], "learn/index.md")
            self.assertEqual(validate_base_entity(entry)["errors"], [])


if __name__ == "__main__":
    unittest.main()
