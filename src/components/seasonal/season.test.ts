import { describe, expect, it } from 'vitest'
import { isChristmasSeason } from './season'

describe('isChristmasSeason', () => {
  it('is on throughout December', () => {
    expect(isChristmasSeason(new Date(2026, 11, 1))).toBe(true)
    expect(isChristmasSeason(new Date(2026, 11, 20))).toBe(true)
    expect(isChristmasSeason(new Date(2026, 11, 31))).toBe(true)
  })

  it('stays on through Epiphany (Jan 6)', () => {
    expect(isChristmasSeason(new Date(2027, 0, 1))).toBe(true)
    expect(isChristmasSeason(new Date(2027, 0, 6))).toBe(true)
  })

  it('is off the rest of the year', () => {
    expect(isChristmasSeason(new Date(2026, 10, 30))).toBe(false)
    expect(isChristmasSeason(new Date(2027, 0, 7))).toBe(false)
    expect(isChristmasSeason(new Date(2026, 5, 15))).toBe(false)
  })
})
