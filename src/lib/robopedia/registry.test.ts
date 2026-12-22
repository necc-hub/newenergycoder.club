import { describe, expect, it } from 'vitest'
import {
  buildArtifactAbsoluteDownloadUrl,
  buildComponentApiUrl,
  buildRegistryQueryString,
  formatFileSize,
} from './registry'

describe('registry URL & query helpers', () => {
  it('builds clean query strings omitting empty params', () => {
    const qs = buildRegistryQueryString({ q: ' DM4310 ', hasModelDownload: true, format: 'step', limit: 24, offset: 0 })
    expect(qs).toContain('q=DM4310')
    expect(qs).toContain('hasModelDownload=1')
    expect(qs).toContain('format=step')
    expect(buildRegistryQueryString({})).toBe('')
  })

  it('builds absolute AI-callable component & download URLs without double slashes', () => {
    expect(buildComponentApiUrl('http://localhost:5199/', 'cmp_abc')).toBe('http://localhost:5199/__robopedia/registry/components/cmp_abc')
    expect(buildArtifactAbsoluteDownloadUrl('http://localhost:5199', '/__robopedia/registry/file/art_123')).toBe(
      'http://localhost:5199/__robopedia/registry/file/art_123',
    )
  })

  it('formats file sizes readably', () => {
    expect(formatFileSize(2048)).toBe('2 KB')
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB')
  })
})
