#!/usr/bin/env python3
import unittest

from build_step_catalog import (
    classify_step,
    compute_links,
    decode_zip_name,
    extract_model_tags,
    is_step_header_ok,
)
import zipfile
import io


class StepCatalogPureTest(unittest.TestCase):
    def test_step_header_validation(self) -> None:
        self.assertTrue(is_step_header_ok(b"\xef\xbb\xbfISO-10303-21;\nHEADER;"))
        self.assertTrue(is_step_header_ok(b"   ISO-10303-21;"))
        self.assertFalse(is_step_header_ok(b"<html><body>404 Not Found</body></html>"))

    def test_zip_gbk_filename_decode(self) -> None:
        raw_name = "丝杆导轨板1.STEP"
        # legacy zip stores raw GBK bytes while Python decodes undecorated names as cp437
        fake_bytes_name = raw_name.encode("gbk").decode("cp437")
        info = zipfile.ZipInfo(fake_bytes_name)
        info.flag_bits = 0
        self.assertEqual(decode_zip_name(info), raw_name)

        utf8_info = zipfile.ZipInfo(raw_name)
        utf8_info.flag_bits = 0x800
        self.assertEqual(decode_zip_name(utf8_info), raw_name)

    def test_classification_priorities(self) -> None:
        self.assertEqual(classify_step("dm-j4340-2ec-v1.1_3d.stp", "DM-J4340-2EC"), "actuator")
        self.assertEqual(classify_step("DM-J4310 外骨骼.step", "exoskeleton 4340_4310p.step"), "assembly")
        self.assertEqual(classify_step("CtrBoard-H7_V1.0.step", "dm-mc02 3D模型"), "board")
        self.assertEqual(classify_step("65麦克纳姆轮右.STEP", "Duma 人形机器人"), "wheel")
        self.assertEqual(classify_step("HPS-0618SG.stp", "舵机规格参数"), "servo_gripper")
        self.assertEqual(classify_step("三菱1KW伺服电机.stp", "7.我的SW标准库"), "motor_lib")
        self.assertEqual(classify_step("SHF-105.step", "KiCad Library/3dmodels"), "pcb_3d")

    def test_tags_and_links(self) -> None:
        parts = [
            {"id": "p-4310", "model": "DM-J4310-2EC", "source_tier": "A", "vendor_cn": "达妙"},
            {"id": "p-4310p", "model": "DM-J4310P-2EC", "source_tier": "A", "vendor_cn": "达妙"},
            {"id": "p-m3508", "model": "M3508 P19", "source_tier": "A", "vendor_cn": "大疆"},
        ]
        assets = [{"id": "nec-dm-mc-board02"}, {"id": "nec-rmd-5015"}, {"id": "nec-m3508-motor"}]
        tags = extract_model_tags("DM-J4310-2EC-3D-20261130.stp")
        self.assertTrue(any("4310" in t for t in tags))
        rp, ra = compute_links("DM-J4310-2EC-3D-20261130.stp", "DM-J4310-2EC", tags, parts, assets)
        self.assertEqual(rp[0], "p-4310")

        rp2, ra2 = compute_links("RMD-5015", "RMD-5015.STEP", extract_model_tags("RMD-5015"), parts, assets)
        self.assertIn("nec-rmd-5015", ra2)
        rp3, _ = compute_links("x10_motor", "myactuator_rmd_ros", ["X10_40"], parts, assets)
        self.assertIsInstance(rp3, list)


if __name__ == "__main__":
    unittest.main()
