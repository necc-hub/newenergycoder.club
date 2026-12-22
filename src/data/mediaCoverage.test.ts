import { describe, expect, it } from 'vitest'
import { CLIPS } from './mediaCoverage'

describe('public media archive', () => {
  it('has unique ids and real external destinations', () => {
    const ids = CLIPS.map((clip) => clip.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const clip of CLIPS) {
      expect(clip.url).toMatch(/^https:\/\//)
      expect(clip.title.length).toBeGreaterThan(0)
      expect(clip.titleEn.length).toBeGreaterThan(0)
      expect(clip.note.length).toBeGreaterThan(0)
      expect(clip.noteEn.length).toBeGreaterThan(0)
    }
  })

  it('keeps verified Bilibili titles, authors and dates attached', () => {
    for (const clip of CLIPS.filter((item) => item.platform === 'bilibili')) {
      expect(clip.author).toBeTruthy()
      expect(clip.date).toMatch(/^20\d{2}-\d{2}-\d{2}$/)
      expect(clip.url).toMatch(/^https:\/\/www\.bilibili\.com\/video\/BV[\w]+\/?$/)
      expect(clip.note).toContain(clip.sponsorId ? '不作为' : '已核对')
    }
  })

  it('does not present platform records as delivered sponsorship', () => {
    const unitree = CLIPS.find((clip) => clip.id === 'unitree-brand-note')
    expect(unitree?.sponsorId).toBe('unitree')
    expect(unitree?.note).toContain('不作为产品赞助证明')
    expect(CLIPS.find((clip) => clip.id === 'mica-humanoid-rt-thread')?.author).toBe('RT-Thread官方账号')
  })
})
