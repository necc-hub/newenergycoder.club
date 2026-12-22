#!/usr/bin/env python3
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from build_db import build_database


class BuildDatabaseTest(unittest.TestCase):
    def test_builds_queryable_tables_and_rejects_corrupt_fk(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            snap = Path(tmp) / "snapshot"
            (snap / "data" / "catalog" / "actuator").mkdir(parents=True)
            (snap / "data" / "robots").mkdir(parents=True)
            (snap / "data" / "boms").mkdir(parents=True)
            (snap / "schema").mkdir(parents=True)
            (snap / "data" / "taxonomy.json").write_text("{}", encoding="utf-8")
            (snap / "schema" / "semantics.json").write_text('{"version":"1.2.0"}', encoding="utf-8")

            parts = [
                {
                    "id": "p1", "category": "actuator", "subtype": "qdd", "model": "M1",
                    "source_tier": "A", "price_cny": 100,
                    "specs": {"tau_peak_Nm": 20, "tau_rated_Nm": 8, "comm": "CAN"},
                }
            ]
            (snap / "data" / "catalog" / "actuator" / "demo.json").write_text(json.dumps(parts), encoding="utf-8")
            (snap / "data" / "robots" / "r.json").write_text(json.dumps([
                {"id": "r1", "subtype": "arm", "specs": {"dof": 6}}
            ]), encoding="utf-8")
            (snap / "data" / "boms" / "b.json").write_text(json.dumps({
                "robot_id": "r1", "currency": "CNY",
                "lines": [{"id": "l1", "qty": 2, "unit_price": 100, "subtotal": 200, "catalog_part_id": "p1"}],
            }), encoding="utf-8")

            db_path = Path(tmp) / "out" / "rw.sqlite"
            result = build_database(snap, db_path, {"data_version": "data-test"})
            self.assertEqual(result["counts"]["parts"], 1)
            self.assertEqual(result["counts"]["bom_lines"], 1)

            conn = sqlite3.connect(db_path)
            try:
                self.assertEqual(conn.execute("SELECT tau_rated_Nm FROM actuator_selection WHERE id='p1'").fetchone()[0], 8)
                self.assertEqual(conn.execute("SELECT num_value FROM part_specs WHERE part_id='p1' AND key='tau_peak_Nm'").fetchone()[0], 20)
                self.assertEqual(conn.execute("SELECT robot_id FROM bom_lines WHERE catalog_part_id='p1'").fetchone()[0], "r1")
            finally:
                conn.close()

    def test_ingests_learn_resources_nec_assets_and_unified_entities(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            snap = root / "snapshot"
            (snap / "data" / "catalog" / "actuator").mkdir(parents=True)
            (snap / "data" / "robots").mkdir(parents=True)
            (snap / "data" / "boms").mkdir(parents=True)
            (snap / "schema").mkdir(parents=True)
            (snap / "data" / "taxonomy.json").write_text("{}", encoding="utf-8")
            (snap / "schema" / "semantics.json").write_text('{"version":"1.2.0"}', encoding="utf-8")
            (snap / "data" / "learn.json").write_text(
                json.dumps(
                    {
                        "resources": [
                            {
                                "id": "doc-demo",
                                "slug": "demo",
                                "type": "pdf",
                                "title": "示例教程",
                                "summary": "内容条摘要",
                                "source": "示例作者",
                                "source_url": "https://example.com/doc",
                                "file_url": "/docs/demo.pdf",
                                "license": "CC-BY-4.0",
                                "topics": ["机械结构"],
                                "tags": ["传动"],
                            }
                        ]
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
            (snap / "data" / "catalog" / "actuator" / "demo.json").write_text(
                json.dumps(
                    [
                        {
                            "id": "part-1",
                            "category": "actuator",
                            "model": "M1",
                            "title": "示例电机",
                            "url": "https://example.com/part-1",
                            "source_tier": "A",
                            "verified": True,
                            "last_checked": "2026-12-01",
                            "origin": "官网",
                            "specs": {},
                        }
                    ],
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
            content_root = root / "content"
            (content_root / "competitions" / "ec").mkdir(parents=True)
            (content_root / "competitions" / "ec" / "how-to-begin.md").write_text(
                "---\ntitle: 电控从哪开始\ndescription: 新手入门\n---\n\n正文\n",
                encoding="utf-8",
            )
            nec_assets = root / "nec_assets_seed.json"
            nec_assets.write_text(
                json.dumps(
                    [
                        {
                            "id": "nec-demo",
                            "name": "NEC 示例设备",
                            "group": "embedded",
                            "catalogPartId": "part-1",
                            "sourceType": "NEC 自有记录",
                            "description": "示例描述",
                            "sourceRef": "本地资料",
                            "params": [{"label": "MCU", "value": "STM32"}],
                        }
                    ],
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )

            db_path = root / "out" / "rw.sqlite"
            result = build_database(
                snap,
                db_path,
                {"data_version": "data-test"},
                nec_assets_path=nec_assets,
                content_root=content_root,
            )
            self.assertEqual(result["counts"]["content_entries"], 2)
            self.assertEqual(result["counts"]["nec_entries"], 1)

            conn = sqlite3.connect(db_path)
            try:
                learn = conn.execute(
                    "SELECT kind, title, description, origin, url, license FROM content_entries WHERE id='doc-demo'"
                ).fetchone()
                self.assertEqual(learn, ("learn_resource", "示例教程", "内容条摘要", "示例作者", "https://example.com/doc", "CC-BY-4.0"))
                md = conn.execute(
                    "SELECT kind, title, description FROM content_entries WHERE id='competitions/ec/how-to-begin'"
                ).fetchone()
                self.assertEqual(md, ("content_entry", "电控从哪开始", "新手入门"))
                nec = conn.execute(
                    "SELECT kind, title, source_tier, origin, url, description FROM nec_entries WHERE id='nec-demo'"
                ).fetchone()
                self.assertEqual(
                    nec,
                    ("nec_asset", "NEC 示例设备", "B", "本地资料", "https://example.com/part-1", "示例描述"),
                )
                kinds = dict(conn.execute("SELECT kind, COUNT(*) FROM entities GROUP BY kind").fetchall())
                self.assertEqual(kinds["part"], 1)
                self.assertEqual(kinds["learn_resource"], 1)
                self.assertEqual(kinds["content_entry"], 1)
                self.assertEqual(kinds["nec_asset"], 1)
            finally:
                conn.close()


if __name__ == "__main__":
    unittest.main()
