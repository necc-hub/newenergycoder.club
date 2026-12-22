#!/usr/bin/env python3
import unittest

from build_wechat_analysis import (
    canonical_edu_key,
    classify_wechat_expense,
    compute_edu_comparison,
    mask_payment_method,
    merge_transactions,
    parse_partial_refund,
)


def mk_tx(trade_no: str, direction: str, ttype: str, cp: str, prod: str, amt: float, status: str = "支付成功", remark: str = ""):
    return {
        "tradeNo": trade_no, "tradeTime": "2026-04-30 16:07:42", "day": "2026-04-30", "month": "2026-04",
        "tradeType": ttype, "counterparty": cp, "product": prod, "direction": direction,
        "amountCny": amt, "payMethod": "零钱", "status": status, "remark": remark,
        "merchantNo": "M123", "sourceKind": "xlsx-bill", "sourceLabels": ["test"],
    }


class WechatAnalysisTest(unittest.TestCase):
    def test_partial_and_full_refund_net_amount(self) -> None:
        self.assertEqual(parse_partial_refund("已全额退款", 5396), (0.0, "全额退款"))
        self.assertEqual(parse_partial_refund("对方已退还", 2100), (0.0, "全额退款"))
        net, lbl = parse_partial_refund("已退款¥4.25", 10.0)
        self.assertAlmostEqual(net, 5.75)
        self.assertIn("部分退款", lbl)
        self.assertEqual(parse_partial_refund("支付成功", 100), (100.0, "无退款"))

    def test_bank_card_mask(self) -> None:
        self.assertEqual(mask_payment_method("招商银行信用卡(1969)"), "招商银行信用卡(****)")
        self.assertEqual(mask_payment_method("零钱"), "零钱")

    def test_transfer_only_confirmed_by_remark_not_nickname(self) -> None:
        # Counterparty nickname has NEC机械 but plain 微信转账 remark -> NOT confirmed
        tx = mk_tx("t1", "支出", "转账", "毕卫亭 NEC 机械⚙️", "转账备注:微信转账", 500, status="对方已收钱", remark="/")
        c = classify_wechat_expense(tx, {})
        self.assertNotEqual(c["bucket"], "confirmed")

        # Explicit motor remark -> confirmed mechanical
        tx2 = mk_tx("t2", "支出", "转账", "Sun.", "转账备注:19个3508", 2831, status="对方已收钱")
        c2 = classify_wechat_expense(tx2, {})
        self.assertEqual(c2["bucket"], "confirmed")

    def test_motor_transfer_keyword_3508(self) -> None:
        tx = mk_tx("t3", "支出", "转账", "Sun.", "转账备注:19个3508", 2831)
        c = classify_wechat_expense(tx, {})
        self.assertEqual(c["bucket"], "confirmed")
        self.assertIsNotNone(c["group"])

    def test_merchant_jd_order_enrichment(self) -> None:
        tx = mk_tx("t4", "支出", "商户消费", "京东", "京东-订单编号123", 2000)
        c = classify_wechat_expense(tx, {"123": ["创想三维K3 3D打印机 多色"]})
        self.assertEqual(c["bucket"], "confirmed")
        self.assertIn("创想三维", c["detailText"])

    def test_refund_and_neutral_excluded(self) -> None:
        tx_r = mk_tx("r1", "支出", "商户消费", "某商家", "商品", 100, status="已全额退款")
        self.assertEqual(classify_wechat_expense(tx_r, {})["bucket"], "refunded")

        tx_w = mk_tx("w1", "支出", "零钱提现", "银行", "提现", 500)
        self.assertEqual(classify_wechat_expense(tx_w, {})["bucket"], "excluded")

        tx_ai = mk_tx("ai1", "支出", "商户消费", "月之暗面", "Kimi Vip", 199)
        self.assertEqual(classify_wechat_expense(tx_ai, {})["bucket"], "excluded")

    def test_merge_dedup_prefers_xlsx_over_pdf(self) -> None:
        x_row = mk_tx("SAME1", "支出", "转账", "张三", "转账备注:M2006", 3300)
        pdf_row = dict(x_row, product="", remark="", sourceKind="pdf-proof", sourceLabels=[])
        merged, _ = merge_transactions([("pdf", [pdf_row]), ("xlsx", [x_row])])
        self.assertEqual(len(merged), 1)
        self.assertEqual(merged[0]["product"], "转账备注:M2006")
        self.assertEqual(len(merged[0]["sourceLabels"]), 2)

    def test_canonical_edu_keys_and_comparison(self) -> None:
        self.assertEqual(canonical_edu_key("2026 教育折扣：C620 2 ¥161", "C620"), "C620")
        self.assertEqual(canonical_edu_key("3508", None), "M3508 P19")
        entries = [
            {"sourceType": "nec_local_sheet", "sourceLabel": "清单", "name": "C620", "canonicalKey": "C620", "categoryLabel": "电调", "eduPriceCny": 239, "listOrMarketPriceCny": 399, "discountOffPct": 40, "quantityText": "", "partId": None, "note": ""},
            {"sourceType": "rw_edu", "sourceLabel": "2026 edu", "name": "C620", "canonicalKey": "C620", "categoryLabel": "电调", "eduPriceCny": 161, "listOrMarketPriceCny": 269, "discountOffPct": 40, "quantityText": "", "partId": "dji-c620", "note": ""},
        ]
        actuals = {"C620": [{"label": "本地发票品名单价", "unitPriceCny": 161, "note": "6台966元"}]}
        comp = compute_edu_comparison(entries, actuals)
        self.assertEqual(len(comp), 1)
        self.assertEqual(comp[0]["bestEduPriceCny"], 161)
        self.assertEqual(comp[0]["verdictCode"], "paid_at_or_below_official")
        self.assertTrue(comp[0]["savingsTips"])


if __name__ == "__main__":
    unittest.main()
