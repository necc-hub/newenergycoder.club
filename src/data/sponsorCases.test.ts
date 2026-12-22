import { describe, expect, it } from 'vitest'
import { SPONSOR_CASES } from './sponsorCases'
import { SPONSOR_EVIDENCE, SPONSOR_EVIDENCE_STATUS } from './sponsorEvidence'
import { zhSponsorCasesTranslations } from '../lib/i18n/constants/sponsorCases'
import { enSponsorCasesTranslations } from '../lib/i18n/constants/sponsorCasesEn'

describe('sponsor case outcomes', () => {
  it('provides non-empty outcomes and matching evidence status for every case', () => {
    for (const item of SPONSOR_CASES) {
      expect(item.outcomes.length).toBeGreaterThan(0)
      const evidence = SPONSOR_EVIDENCE.find((entry) => entry.sponsorId === item.id)
      expect(evidence, item.id).toBeDefined()
      if (evidence) {
        expect(SPONSOR_EVIDENCE_STATUS[evidence.status]).toBeDefined()
      }
    }
  })

  it('keeps zh and en outcome lists aligned by index', () => {
    SPONSOR_CASES.forEach((item, index) => {
      expect(zhSponsorCasesTranslations.items[index].outcomes).toEqual(item.outcomes)
      expect(enSponsorCasesTranslations.items[index].outcomes.length).toBe(item.outcomes.length)
      for (const link of zhSponsorCasesTranslations.items[index].links) {
        if (index !== 0) expect(link.label).not.toBe('开源之夏官网')
      }
    })
  })

  it('does not overstate outcomes for pending partners', () => {
    const benq = SPONSOR_CASES.find((item) => item.id === 'benq')
    expect(benq?.outcomeLinks ?? []).toHaveLength(0)
    expect(benq?.outcomes[0]).toContain('尚无已确认')
  })
})
