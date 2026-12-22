#!/usr/bin/env python3
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from build_component_registry import (
    ArtifactRegistry,
    build_component_schema,
    create_sqlite,
    extract_bus_protocols,
)


class ComponentRegistryPureTest(unittest.TestCase):
    def test_bus_extraction(self) -> None:
        self.assertEqual(extract_bus_protocols("CAN、CANFD"), ["canfd", "can"])
        self.assertIn("rs485", extract_bus_protocols("RS-485 接口"))
        self.assertIn("pwm", extract_bus_protocols("CAN 1 Mbps / PWM"))

    def test_artifact_registry_rejects_missing_and_non_step_and_accepts_real(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            ar = ArtifactRegistry()
            # nonexistent path must return None
            self.assertIsNone(ar.register(Path(tmp) / "nope.step", "x", "step", "test"))
            # HTML disguised as step must be rejected
            bad = Path(tmp) / "fake.stp"
            bad.write_bytes(b"<html>403 large file require login</html>")
            self.assertIsNone(ar.register(bad, "fake", "step", "test"))
            # real STEP bytes accepted
            good = Path(tmp) / "real.stp"
            good.write_bytes(b"ISO-10303-21;\nHEADER;\n" + b"A" * 200 + b"\nEND-ISO-10303-21;\n")
            a1 = ar.register(good, "模型", "step", "test")
            a2 = ar.register(good, "模型2", "step", "test")
            self.assertIsNotNone(a1)
            self.assertEqual(a1["artifactId"], a2["artifactId"])
            self.assertTrue(a1["verifiedOnDisk"])
            self.assertTrue(a1["downloadUrl"].startswith("/__robopedia/registry/file/art_"))
            self.assertEqual(a1["sizeBytes"], good.stat().st_size)
            self.assertEqual(len(ar.map), 1)

    def test_sqlite_creation_and_schema(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "model.stp"
            p.write_bytes(b"ISO-10303-21;\n" + b"B" * 100)
            art_reg = ArtifactRegistry()
            a = art_reg.register(p, "模型", "step", "test")
            comp = {
                "id": "cmp_test1", "slug": "test-1", "kind": "step_model", "name": "测试电机模型", "model": "DM-TEST1",
                "brand": None, "domain": "mechanical", "domainLabel": "机械", "category": "actuator", "categoryLabel": "电机",
                "description": "测试", "tags": ["电机"], "specs": {}, "specList": [],
                "interfaces": {"bus": ["canfd"]}, "pricing": {"currency": "CNY"}, "primaryImage": None,
                "hasLocalDownload": True, "hasModelDownload": True, "downloadFormats": ["step"],
                "searchText": "测试电机 dm-test1", "artifacts": [a], "tags_flat": [],
                "relations": [],
            }
            # add tags list expected by create_sqlite
            comp["tags"] = ["电机"]
            comp["kindLabel"] = "本地三维模型件"
            comp["aliases"] = []
            comp["externalDownloads"] = []
            comp["compatibilityNotes"] = []
            comp["images"] = []
            comp["searchText"] = comp["searchText"]
            db_path = Path(tmp) / "reg.sqlite"
            create_sqlite(db_path, [comp], art_reg.map)
            conn = sqlite3.connect(str(db_path))
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM components").fetchone()[0], 1)
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM component_artifacts").fetchone()[0], 1)
            row = conn.execute("SELECT local_path, download_url FROM artifacts a JOIN component_artifacts ca ON ca.artifact_id = a.artifact_id").fetchone()
            self.assertEqual(Path(row[0]), p.resolve())
            self.assertTrue(row[1].endswith(a["artifactId"]))
            conn.close()

        schema = build_component_schema()
        self.assertEqual(schema["type"], "object")
        self.assertIn("artifacts", schema["required"])
        try:
            import jsonschema
            jsonschema.validate(comp, schema)
        except ImportError:
            pass


if __name__ == "__main__":
    unittest.main()
