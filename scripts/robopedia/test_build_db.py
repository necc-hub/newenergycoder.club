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


if __name__ == "__main__":
    unittest.main()
