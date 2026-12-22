#!/usr/bin/env python3
import json
import unittest
from pathlib import Path
import tempfile

from import_feishu_tables import build_feishu_quotes, convert_reimburse_row
from import_local_quotes import PartMatcher


class FeishuQuotesTest(unittest.TestCase):
    def test_base_reimburse_only_paid_and_no_pii_and_bom_excludes_not_buying(self) -> None:
        matcher = PartMatcher({"c620": {"id": "c620", "model": "RoboMaster C620", "category": "esc"}})

        reimburse_cache = {
            "kind": "base",
            "base_label": "报销记录",
            "table_name": "数据表",
            "fields": ["项目名称", "金额（以发票为准）", "报销状态", "支付人", "发票号码", "开票日期"],
            "field_types": ["text", "number", "select", "select", "text", "datetime"],
            "rows": [
                ["*电子元件*RoboMaster C620 电调", 239, ["已支付"], ["张三"], "263620001234", "2026-07-01T00:00:00+08:00"],
                ["*电子元件*电机", 500, ["未报销"], ["李四"], "99999", "2026-07-02T00:00:00+08:00"],
                ["客运服务费 13800138000", 45, ["已支付"], ["王五"], "88888", "2026-07-03T00:00:00+08:00"],
            ],
        }

        bom_rows = [
            ["序号", "物料类别", "物料名称", "规格型号（必填）", "数量", "参考单价(元)", "小计(元)", "采购渠道", "状态", "备注"],
            ["1", "绝缘", "环氧板", "环氧板 3mm×300mm", "15", "22.00", "330.00", "淘宝", "已确认", None],
            ["2", "设备", "激光雕刻机", "创想三维 Falcon2 40W", "1", "6599.00", "6599.00", "京东", "不采购", "不计入预算"],
            ["3", "脚轮", "万向轮", "PU轮 M8", "8", "15.00", "120.00", "淘宝", "待补型号", "需补轮径"],
        ]

        with tempfile.TemporaryDirectory() as tmp:
            cdir = Path(tmp)
            (cdir / "a.json").write_text(json.dumps(reimburse_cache), encoding="utf-8")
            (cdir / "b.json").write_text(json.dumps({"kind": "sheet", "sheet_label": "项目采购标准BOM收集表_V1.0", "sheet_name": "采购BOM", "rows": bom_rows}), encoding="utf-8")

            res = build_feishu_quotes(cdir, matcher)
            qs = res["quotes"]
            by_type = {}
            for q in qs:
                by_type.setdefault(q["sourceType"], []).append(q)

            paid = by_type.get("feishu_paid", [])
            self.assertEqual(len(paid), 1)
            self.assertEqual(paid[0]["partId"], "c620")
            self.assertFalse(paid[0]["reliableForBudget"])
            raw_json = json.dumps(qs, ensure_ascii=False)
            for forbidden in ("张三", "李四", "王五", "263620001234", "13800138000"):
                self.assertNotIn(forbidden, raw_json)

            fs_quotes = by_type.get("feishu_quote", [])
            self.assertEqual(len(fs_quotes), 2)
            epoxy = next(q for q in fs_quotes if q["name"] == "环氧板")
            wheel = next(q for q in fs_quotes if q["name"] == "万向轮")
            self.assertTrue(epoxy["reliableForBudget"])
            self.assertFalse(wheel["reliableForBudget"])
            self.assertIn("待补型号", wheel["warning"])
            self.assertEqual(res["meta"]["stats"]["bomSkippedNotBuying"], 1)


if __name__ == "__main__":
    unittest.main()
