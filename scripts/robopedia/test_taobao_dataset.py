#!/usr/bin/env python3
import json
import tempfile
import unittest
from pathlib import Path

from build_taobao_dataset import (
    PartMatcher,
    classify_item,
    extract_brand,
    load_raw_orders,
    make_description,
    parse_money,
)


class ClassificationTest(unittest.TestCase):
    def test_robotics_core_categories(self) -> None:
        cases = [
            ("达妙DM4310关节电机 机器人伺服减速", "", "mechanical", "actuator"),
            ("DJI大疆Robomaster C620无刷电机调速器", "", "hardware", "esc_driver"),
            ("达妙STM32开发板H723 DM-MC02机器人轮足控制板", "主控板（含下载线）", "embedded", "mcu"),
            ("海康机器人工业相机 MV-CS060-10UC", "", "vision", "camera"),
            ("RPLIDAR思岚激光雷达A2M12", "", "vision", "lidar"),
            ("正点原子 T300B 双通道恒温焊台", "", "equipment", "solder"),
            ("特软硅胶线 12AWG 耐高温 汽车导线", "黑色;12AWG;10m", "hardware", "wire"),
        ]
        for title, sku, eg, es in cases:
            with self.subTest(title=title):
                g, s, _ = classify_item(title, sku)
                self.assertEqual((g, s), (eg, es))

    def test_non_robot_items_excluded(self) -> None:
        non_robot = [
            "澳洲进口和牛M9雪花牛排原切官方旗舰店",
            "【圣诞礼物】呈白小藏羊香水包包挂件车载香薰",
            "官方正版 图像 色彩 面孔 书籍套装",
            "邮费专拍 一元拍 补差价专用链接",
            "官方正版 汽车单片机应用技术 李晓艳 教材",
            "27能动考研 东南大学818传热学 真题资料",
        ]
        for t in non_robot:
            with self.subTest(title=t):
                self.assertIsNone(classify_item(t, "")[0])

    def test_substring_traps_do_not_exclude_tools_or_materials(self) -> None:
        # "扳手套" contains "手套", "车床" contains "床", "黄金色" contains "黄金"
        self.assertIsNotNone(classify_item("德国wera维拉五金工具内六角扳手52件螺丝刀套装")[0])
        self.assertIsNotNone(classify_item("3040小型数控雕刻机 雕铣床 大功率主轴CNC")[0])
        self.assertIsNotNone(classify_item("JAYO 3D打印耗材 PETG 黄金色 1.1KG")[0])
        self.assertIsNotNone(classify_item("24V电池组 21700电芯 平衡车电池7串")[0])
        self.assertIsNotNone(classify_item("wanptek固测可调直流稳压电源30V5A 笔记本维修电源")[0])


class MatcherAndParseTest(unittest.TestCase):
    def test_price_and_brand_parse(self) -> None:
        self.assertEqual(parse_money("￥1,299.50"), 1299.5)
        self.assertIsNone(parse_money(None))
        self.assertEqual(extract_brand("RoboMaster M3508 直流无刷电机"), "大疆/RoboMaster")
        desc = make_description("达妙DM4310电机", "24V高转速", "mechanical", "actuator", "达妙")
        self.assertIn("电机/执行器/舵机", desc)
        self.assertIn("24V高转速", desc)

    def test_part_matcher_boundaries_and_context(self) -> None:
        parts = [
            {"id": "esc-c620", "category": "esc", "model": "C620", "vendor_cn": "大疆", "source_tier": "A"},
            {"id": "dm-j4310", "category": "actuator", "model": "DM-J4310-2EC", "vendor_cn": "达妙", "source_tier": "A"},
            {"id": "damiao-dm-mc-board02", "category": "controller_low", "model": "DM-MC-Board02", "vendor_cn": "达妙", "source_tier": "A"},
        ]
        pm = PartMatcher(parts)
        p, _ = pm.match("RoboMaster C620无刷电机调速器", "", "hardware", "esc_driver")
        self.assertIsNotNone(p)
        self.assertEqual(p["id"], "esc-c620")

        # longer alphanumeric string containing C620 must not match bare C620 token
        p2, _ = pm.match("AC6200驱动器配件", "", "hardware", "esc_driver")
        self.assertIsNone(p2)

        p3, _ = pm.match("达妙关节电机 DM-J4310 24V", "", "mechanical", "actuator")
        self.assertEqual(p3["id"], "dm-j4310")
        p4, _ = pm.match("达妙 DM-MC02 控制板", "含下载线", "embedded", "mcu")
        self.assertEqual(p4["id"], "damiao-dm-mc-board02")


class RawOrderLoadTest(unittest.TestCase):
    def test_dedupes_and_filters_closed_and_refunded_orders(self) -> None:
        def make_page(oid: str, title: str, status: str, refund: str = "", price: str = "￥100.00"):
            return {
                "data": {
                    "data": {
                        f"shopInfo_{oid}": {
                            "fields": {
                                "orderId": oid,
                                "tradeTitle": status,
                                "createDay": "2026-03-01",
                                "createTime": "2026-03-01 10:00:00",
                                "shopName": "测试电机店",
                                "outUrl": "https://shop1.taobao.com/category.htm?a=1",
                            }
                        },
                        f"orderPayment_{oid}": {
                            "fields": {"actualFee": {"value": "￥100.00"}}
                        },
                        f"orderItemInfo_{oid}_{oid}": {
                            "id": f"{oid}_{oid}",
                            "fields": {
                                "orderId": oid,
                                "item": {
                                    "itemId": "123",
                                    "title": title,
                                    "skuText": "24V",
                                    "quantity": "1",
                                    "refundStatus": refund,
                                    "pic": "//img.alicdn.com/test.jpg_200x200.jpg",
                                    "priceInfo": {"actualTotalFee": price},
                                },
                            },
                        },
                    }
                }
            }

        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp)
            # page 1 and page 2 overlap on order o1 (simulating pagination overlap)
            (raw / "page_001.json").write_text(json.dumps(make_page("o1", "达妙DM4310电机", "交易成功")), encoding="utf-8")
            p2 = make_page("o2", "普通食品饼干零食", "交易成功")
            # merge overlap o1 into page 2 under same component id
            p2["data"]["data"].update(make_page("o1", "达妙DM4310电机", "交易成功")["data"]["data"])
            (raw / "page_002.json").write_text(json.dumps(p2), encoding="utf-8")
            (raw / "page_003.json").write_text(json.dumps(make_page("o3", "达妙DM4310电机", "交易关闭")), encoding="utf-8")
            (raw / "page_004.json").write_text(json.dumps(make_page("o4", "达妙DM4310电机", "交易成功", refund="退款成功")), encoding="utf-8")

            orders, stats = load_raw_orders(raw)
            self.assertEqual(len(orders), 1)
            self.assertEqual(orders[0]["orderId"], "o1")
            self.assertEqual(len(orders[0]["lines"]), 1)
            self.assertEqual(orders[0]["shopUrl"], "https://shop1.taobao.com/category.htm")
            self.assertEqual(stats["closedOrders"], 1)
            self.assertEqual(stats["refundedLines"], 1)
            self.assertGreaterEqual(stats["duplicateLineEntriesSkipped"], 1)


if __name__ == "__main__":
    unittest.main()
