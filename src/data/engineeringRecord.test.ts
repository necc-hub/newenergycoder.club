import { describe, expect, it } from 'vitest'
import { alumni, hardwareModules, milestones, sponsorCredits } from './engineeringRecord'
import { sponsorMetas } from '@/lib/i18n/constants/team'

describe('engineeringRecord data integrity', () => {
  it('has unique ids for alumni, milestones and hardware modules', () => {
    const alumniIds = alumni.map((entry) => entry.id)
    const milestoneIds = milestones.map((entry) => entry.id)
    const hardwareIds = hardwareModules.map((entry) => entry.id)

    expect(new Set(alumniIds).size).toBe(alumniIds.length)
    expect(new Set(milestoneIds).size).toBe(milestoneIds.length)
    expect(new Set(hardwareIds).size).toBe(hardwareIds.length)
  })

  it('links every sponsor credit to an existing sponsor meta', () => {
    const sponsorIds = new Set(sponsorMetas.map((meta) => meta.id))
    for (const credit of sponsorCredits) {
      expect(sponsorIds.has(credit.sponsorId)).toBe(true)
    }
  })

  it('gives every hardware module a real repository url', () => {
    for (const item of hardwareModules) {
      expect(item.repoUrl).toMatch(/^https:\/\/(github|gitee)\.com\//)
    }
  })

  it('keeps alumni destinations honest when pending', () => {
    for (const entry of alumni) {
      expect(entry.destination.length).toBeGreaterThan(0)
      if (entry.pending) {
        expect(entry.destination).toMatch(/待|确认/)
      }
    }
  })
})
