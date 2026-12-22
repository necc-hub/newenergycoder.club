import { describe, expect, it } from 'vitest'
import { filterWechatPayments, summarizeEduVerdicts, type WechatEduComparison, type WechatPaymentItem } from './wechat'

function p(key: string, group: string | null, title: string, bomName?: string): WechatPaymentItem {
  return {
    key, tradeTime: '', day: '2026-04-30', month: '2026-04', tradeType: '转账', counterparty: 'x',
    title, detailText: title, amountCny: 100, netCny: 100, refundLabel: '无退款', payMethod: '', status: '',
    group, groupLabel: group, reason: '', tradeNoTail: null, sources: [],
    linkedBom: bomName ? { title: 'bom', totalCny: 100, items: [{ name: bomName, amountCny: 100 }], matchNote: '' } : undefined,
  }
}

describe('wechat payment filters & education summary', () => {
  it('filters by group and searches inside linked BOM item names', () => {
    const items = [p('1', 'mechanical', 'T1初号机', 'CDJ2B气缸'), p('2', 'hardware', 'P630电调')]
    expect(filterWechatPayments(items, { group: 'hardware' })).toHaveLength(1)
    expect(filterWechatPayments(items, { keyword: '气缸' })).toHaveLength(1)
  })

  it('summarizes education verdict categories', () => {
    const mk = (v: WechatEduComparison['verdictCode']) => ({ verdictCode: v }) as WechatEduComparison
    const res = summarizeEduVerdicts([mk('paid_at_or_below_official'), mk('paid_above_official'), mk('paid_above_official'), mk('no_paid_ref')])
    expect(res).toEqual({ atOrBelow: 1, above: 2, noRef: 1 })
  })
})
