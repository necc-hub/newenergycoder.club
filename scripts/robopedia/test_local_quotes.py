#!/usr/bin/env python3
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from import_local_quotes import PartMatcher, parse_positive_number, run


class LocalQuotesTest(unittest.TestCase):
    def test_imports_real_prices_skips_summary_and_pii_and_links_strict_models(self) -> None:
        import csv

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            cat_dir = root / ".robopedia" / "snapshot" / "data" / "catalog" / "actuator"
            cat_dir.mkdir(parents=True)
            (root / ".robopedia" / "snapshot" / "schema").mkdir(parents=True)
            catalog = [
                {"id": "dji-m3508", "category": "actuator", "model": "M3508 P19", "price_cny": None},
                {"id": "conn-24p", "category": "connector", "model": "FPC-05F-24PH20 0.5 mm 24P", "price_cny": 0.59},
                {"id": "has-price", "category": "actuator", "model": "X100", "price_cny": 400},
            ]
            (cat_dir / "a.json").write_text(json.dumps(catalog), encoding="utf-8")

            sheet_csv = root / "报价.csv"
            with sheet_csv.open("w", encoding="utf-8-sig", newline="") as fh:
                w = csv.writer(fh)
                w.writerow(["备注", "物资名称", "教育折扣价", "市场销售价", "数量", "收货人", "联系手机"])
                w.writerow(["官方渠道", "RoboMaster M3508 P19电机", "299", "499", "2", "张三", "13800000000"])
                w.writerow(["— 不报价", "未知物料", "—", "", "1", "李四", "13900000000"])
                w.writerow(["合计行不应入库", "合计", "798", "1000", "3", "", ""])
            no_price_csv = root / "无报价.csv"
            with no_price_csv.open("w", encoding="utf-8-sig", newline="") as fh:
                w = csv.writer(fh)
                w.writerow(["物料", "数量"])
                w.writerow(["608轴承", "10"])

            cfg_path = root / "cfg.json"
            cfg_path.write_text(json.dumps({
                "sources": [{"path": str(sheet_csv), "label": "测试表", "defaultDate": "2026-12-11"},
                            {"path": str(no_price_csv), "label": "无报价表"}],
                "includeRoboWikiOffers": False,
                "includeBomLines": False,
                "includeTaobaoOrders": False,
            }), encoding="utf-8")
            db_path = root / "out.sqlite"
            result = run(root, cfg_path, db_path)
            meta = result["meta"]
            self.assertEqual(meta["totalQuotes"], 2)
            self.assertEqual(meta["stats"]["skippedSummaryRows"], 1)
            self.assertEqual(meta["stats"]["skippedNoPriceRows"], 1)

            m3508_quotes = [q for q in result["quotes"] if q["partId"] == "dji-m3508"]
            self.assertEqual({q["priceKind"] for q in m3508_quotes}, {"教育折扣价", "市场销售价"})
            raw_text = (root / ".robopedia" / "local_quotes.json").read_text(encoding="utf-8")
            self.assertNotIn("张三", raw_text)
            self.assertNotIn("13800000000", raw_text)

            conn = sqlite3.connect(db_path)
            try:
                self.assertEqual(conn.execute("SELECT COUNT(*) FROM price_quotes").fetchone()[0], 2)
            finally:
                conn.close()

    def test_space_thousands_separator_and_primary_model_token(self) -> None:
        self.assertEqual(parse_positive_number("4 784"), 4784.0)
        self.assertIsNone(parse_positive_number("—"))
        cat = {"m": {"model": "M3508 P19", "category": "actuator"}}
        self.assertEqual(PartMatcher(cat).match("M3508 减速电机（教育折扣）")[0], "m")

    def test_strict_matcher_rejects_substring_false_positive_and_ambiguity(self) -> None:
        catalog = {
            "conn": {"model": "FPC-05F-24PH20"},
            "m1": {"model": "A100"},
            "m2": {"model": "A100-PRO"},
        }
        matcher = PartMatcher(catalog)
        self.assertEqual(matcher.match("WS2812 5050 RGB彩灯模块 PH20 排针")[0], None)
        self.assertEqual(matcher.match("FPC-05F-24PH20 连接器")[0], "conn")
        self.assertEqual(matcher.match("A100-PRO 电机")[0], "m2")

        board_catalog = {
            "board": {"model": "STM32F103C8T6 核心板", "title": "STM32F103C8T6 最小系统板", "category": "controller_low"},
        }
        bm = PartMatcher(board_catalog)
        self.assertIsNone(bm.match("STM32F103C8T6 LQFP48 32位微控制器 MCU")[0])
        self.assertEqual(bm.match("STM32F103C8T6 开发板核心板 TYPE-C")[0], "board")


class WechatAndExtendedSourcesTest(unittest.TestCase):
    def test_wechat_chat_quote_filters_noise_masks_pii_and_marks_approx(self) -> None:
        from import_local_quotes import parse_wechat_chat_quote, sanitize_wechat_text

        cat = {"j4310": {"model": "DM-J4310-2EC", "category": "actuator"}}
        matcher = PartMatcher(cat)

        q = parse_wechat_chat_quote("达妙 DM-J4310-2EC 这款单价 539 元，需要的接龙", "2026-12-20", "测试群", matcher, 1)
        self.assertIsNotNone(q)
        self.assertEqual(q["priceCny"], 539.0)
        self.assertTrue(q["reliableForBudget"])
        self.assertEqual(q["sourceType"], "wechat_quote")
        self.assertIsNone(q["vendor"])

        approx = parse_wechat_chat_quote("DM-J4310-2EC 报价大概 540 元左右", "2026-12-20", "测试群", matcher, 2)
        self.assertIsNotNone(approx)
        self.assertFalse(approx["reliableForBudget"])
        self.assertIsNotNone(approx["warning"])

        noise = parse_wechat_chat_quote("DM-J4310-2EC 每人交150元住宿押金", "2026-12-20", "测试群", matcher)
        self.assertIsNone(noise)
        rng = parse_wechat_chat_quote("DM-J4310 价格 500-550 元", "2026-12-20", "测试群", matcher)
        self.assertIsNone(rng)

        sanitized = sanitize_wechat_text("@张三\u2005DM-J4310 联系 13800138000 价格539元")
        self.assertNotIn("13800138000", sanitized)
        self.assertNotIn("张三", sanitized)

    def test_pdf_lines_parser_dedup_and_forward_fill_and_invoice_options(self) -> None:
        import csv
        import tempfile
        from import_local_quotes import parse_pdf_motor_lines

        matcher = PartMatcher({})
        with tempfile.TemporaryDirectory() as tmp:
            pdf_path = Path(tmp) / "quote.pdf"
            pdf_path.write_bytes(b"%PDF-1.4")
            lines = ["NT130FL05FU-B", "黑", "19.99", "16.19", "NT130FL05FU-B", "黑", "19.99", "16.19"]
            pdf_rows = parse_pdf_motor_lines(lines, "测试PDF", pdf_path, {"sourceType": "wechat_file", "defaultDate": "2025-06-15"}, matcher)
            self.assertEqual(len(pdf_rows), 2)
            self.assertEqual({r["priceKind"] for r in pdf_rows}, {"单台零售价", "包邮价"})

            csv_path = Path(tmp) / "inv.csv"
            with csv_path.open("w", encoding="utf-8-sig", newline="") as fh:
                w = csv.writer(fh)
                w.writerow(["发票", "开票日期"])
                # Multi-line table for grouped vendor + invoice amount rules
            sheet_csv = Path(tmp) / "grouped.csv"
            with sheet_csv.open("w", encoding="utf-8-sig", newline="") as fh:
                w = csv.writer(fh)
                w.writerow(["单位名称", "产品名称", "价格/件"])
                w.writerow(["深圳佳源盛电子有限公司", "1-2S6A微型航模无刷电调", "3.1"])
                w.writerow(["", "焊接好线版", "5.8"])
                w.writerow(["另一供应商", "双色版", "红板3.25 绿板3.19"])
            inv_csv = Path(tmp) / "inv2.csv"
            with inv_csv.open("w", encoding="utf-8-sig", newline="") as fh:
                w = csv.writer(fh)
                w.writerow(["项目名称", "金额（以发票为准）", "开票日期"])
                w.writerow(["*导航遥控设备*RoboMaster C620", "322", "2026-03-28 00:00:00"])

            from import_local_quotes import iter_sheet_quotes
            stats = {"skippedSummaryRows": 0, "skippedNoPriceRows": 0}
            grouped = iter_sheet_quotes(sheet_csv, {"sourceType": "wechat_file", "vendorForwardFill": True}, matcher, stats)
            self.assertEqual(grouped[1]["vendor"], "深圳佳源盛电子有限公司")
            self.assertFalse(grouped[2]["reliableForBudget"])
            self.assertIn("多个数值", grouped[2]["warning"])

            inv = iter_sheet_quotes(inv_csv, {
                "sourceType": "payment_record",
                "extraPriceColumns": {"金额（以发票为准）": "报销发票金额"},
                "dateColumn": "开票日期",
                "stripInvoiceCategory": True,
                "unverifiedQuantity": True,
            }, matcher, stats)
            self.assertEqual(len(inv), 1)
            self.assertEqual(inv[0]["name"], "RoboMaster C620")
            self.assertEqual(inv[0]["quotedAt"], "2026-03-28")
            self.assertFalse(inv[0]["reliableForBudget"])


class PaidRowFilterTest(unittest.TestCase):
    def test_row_filter_only_paid_and_derived_unit_reference_only(self) -> None:
        import csv, tempfile
        from import_local_quotes import iter_sheet_quotes
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "paid.csv"
            with f.open("w", encoding="utf-8-sig", newline="") as fh:
                w = csv.writer(fh)
                w.writerow(["项目名称", "数量", "金额", "报销状态", "日期"])
                w.writerow(["*电子元件*电位器", "5", "2.9", "已支付", 45849])
                w.writerow(["*金属*螺丝", "10", "20", "未报销", 45848])
                w.writerow(["*电子元件*电容", "2", "4.0", "已支付--有核减", 45847])
            stats = {"skippedSummaryRows": 0, "skippedNoPriceRows": 0}
            rows = iter_sheet_quotes(f, {
                "sourceType": "payment_record",
                "extraNameAliases": ["项目名称"],
                "derivedUnitFromAmount": True,
                "dateColumn": "日期",
                "rowFilterColumn": "报销状态",
                "rowFilter": "^已支付",
                "stripInvoiceCategory": True,
            }, PartMatcher({}), stats)
            self.assertEqual(len(rows), 2)
            self.assertEqual(rows[0]["priceCny"], round(2.9 / 5, 6))
            self.assertRegex(rows[0]["quotedAt"], r"^\d{4}-\d{2}-\d{2}$")
            self.assertTrue(all(not r["reliableForBudget"] for r in rows))
            self.assertIn("核减", rows[1]["warning"])


if __name__ == "__main__":
    unittest.main()
