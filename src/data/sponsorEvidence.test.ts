import { describe, expect, it } from 'vitest'
import { sponsorMetas } from '@/lib/i18n/constants/team'
import { SPONSOR_EVIDENCE, SPONSOR_EVIDENCE_STATUS } from './sponsorEvidence'

describe('sponsor evidence data integrity', () => {
  it('has exactly one evidence record for every sponsor', () => {
    const ids = SPONSOR_EVIDENCE.map((item) => item.sponsorId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(ids)).toEqual(new Set(sponsorMetas.map((item) => item.id)))
  })

  it('uses known evidence statuses and complete bilingual copy', () => {
    for (const item of SPONSOR_EVIDENCE) {
      expect(Object.keys(SPONSOR_EVIDENCE_STATUS)).toContain(item.status)
      expect(item.usage.zh.length).toBeGreaterThan(0)
      expect(item.usage.en.length).toBeGreaterThan(0)
      expect(item.note.zh.length).toBeGreaterThan(0)
      expect(item.note.en.length).toBeGreaterThan(0)
    }
  })

  it('uses real public destinations with bilingual labels', () => {
    for (const link of SPONSOR_EVIDENCE.flatMap((item) => item.links ?? [])) {
      expect(link.url).toMatch(/^https:\/\//)
      expect(link.url).not.toContain('vd_source=')
      expect(link.label.zh.length).toBeGreaterThan(0)
      expect(link.label.en.length).toBeGreaterThan(0)
    }
  })

  it('keeps unconfirmed partners out of confirmed evidence states', () => {
    for (const sponsorId of ['unitree', 'wera']) {
      expect(SPONSOR_EVIDENCE.find((item) => item.sponsorId === sponsorId)?.status).toBe('in-discussion')
    }
    expect(SPONSOR_EVIDENCE.find((item) => item.sponsorId === 'benq')?.status).toBe('details-pending')
  })
})
