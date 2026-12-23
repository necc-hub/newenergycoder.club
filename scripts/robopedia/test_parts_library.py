#!/usr/bin/env python3
import unittest

from build_parts_library import (
    assembly_group_for_path,
    build_component_kits,
    extract_spec_tokens,
    part_group_for_category,
    scan_team_models,
)


class PartsLibraryPureTest(unittest.TestCase):
    def test_spec_tokens_extraction(self) -> None:
        self.assertIn("M6x20", extract_spec_tokens("内六角圆柱头螺钉 M6x20 GB70.1.sldprt") or extract_spec_tokens("M6X20"))
        toks = extract_spec_tokens("法兰直线轴承 LMF20UU 20x32x42.sldprt")
        self.assertTrue(any("20" in t for t in toks))
        self.assertIn("DN25", extract_spec_tokens("球阀 DN25 PN16"))

    def test_part_group_classification(self) -> None:
        self.assertEqual(part_group_for_category("螺栓", "六角头螺栓", "GB5783"), "fastener")
        self.assertEqual(part_group_for_category("气动元件", "AIRTAC", "电磁阀"), "pneumatic_hydraulic")
        self.assertEqual(part_group_for_category("轴承", "深沟球轴承", "6204"), "bearing_transmission")
        self.assertEqual(part_group_for_category("减速机", "行星减速机", "PLF90"), "motor_reducer")
        self.assertEqual(part_group_for_category("电子元件", "conn", "sot23"), "elec_mechanic")

    def test_assembly_group_classification(self) -> None:
        self.assertEqual(assembly_group_for_path("D:/舵轮方案1/u8总装"), "steering_wheel_module")
        self.assertEqual(assembly_group_for_path("D:/Duma 人形机器人/总成"), "humanoid_robot")

    def test_kits_combine_members(self) -> None:
        fams = [
            {"familyId": "f1", "title": "行星减速机", "category": "减速机", "subPath": "行星减速机", "libraryName": "SW标准件1", "partGroup": "motor_reducer", "partGroupLabel": "电机与减速机", "partCount": 5, "sourceDir": "/d/f1", "totalSizeBytes": 100},
            {"familyId": "f2", "title": "M6螺栓", "category": "螺栓", "subPath": "螺栓", "libraryName": "SW标准件2", "partGroup": "fastener", "partGroupLabel": "紧固与连接", "partCount": 10, "sourceDir": "/d/f2", "totalSizeBytes": 100},
        ]
        asms = [
            {"title": "电机模组", "group": "motor_actuator_mod", "groupLabel": "电机与关节模组", "sourceDir": "/d/a1", "totalDirBytes": 50, "isComponentLibraryDir": False},
        ]
        steps = [
            {"name": "DM-J4310-2EC", "category": "actuator", "categoryLabel": "关节与电机", "localPath": "/s/4310.stp", "sizeBytes": 500, "downloadUrl": "/u1"},
        ]
        kits = build_component_kits(fams, asms, steps)
        joint = next(k for k in kits if k["kitId"] == "kit-joint-actuator")
        self.assertEqual(joint["familyCount"], 1)
        self.assertEqual(joint["assemblyCount"], 1)
        self.assertEqual(joint["stepCount"], 1)
        self.assertTrue(any(m["kind"] == "STEP模型" and m["name"] == "DM-J4310-2EC" for m in joint["bomMembers"]))

    def test_scan_team_models_dir_and_zip(self) -> None:
        import tempfile
        import zipfile
        from pathlib import Path

        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            d = root / "teamA"
            d.mkdir()
            (d / "底盘.STEP").write_bytes(b"ISO-10303-21")
            (d / "车架.SLDPRT").write_bytes(b"x" * 10)
            zpath = root / "teamB.zip"
            with zipfile.ZipFile(zpath, "w") as z:
                z.writestr("总装/整车.step", "data")
                z.writestr("零件/板.sldprt", "data")
                z.writestr("说明.txt", "x")
            sources = [
                {"team": "A队", "title": "A 目录模型", "path": str(d)},
                {"team": "B队", "title": "B 压缩包模型", "path": str(zpath)},
                {"team": "C队", "title": "不存在的路径", "path": str(root / "missing")},
            ]
            out = scan_team_models(sources)
            self.assertEqual(len(out), 2)
            a = next(x for x in out if x["team"] == "A队")
            self.assertEqual(a["kind"], "dir")
            self.assertEqual(a["cadFileCount"], 2)
            self.assertEqual(a["formatBreakdown"][".step"], 1)
            b = next(x for x in out if x["team"] == "B队")
            self.assertEqual(b["kind"], "zip")
            self.assertEqual(b["cadFileCount"], 2)


if __name__ == "__main__":
    unittest.main()
