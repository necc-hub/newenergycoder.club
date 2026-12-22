import type { CatalogPart } from './types'

export const ROBOWIKI_BASE_FIELDS = [
  'id',
  'kind',
  'title',
  'source_tier',
  'verified',
  'last_checked',
  'origin',
  'url',
  'sources',
  'license',
  'notes',
] as const

export const ROBOWIKI_BASE_REQUIRED_FIELDS = [
  'id',
  'kind',
  'title',
  'source_tier',
  'verified',
  'last_checked',
  'origin',
  'url',
] as const

import type { SourceTier } from './types'
export type { SourceTier }

export interface RoboWikiSource {
  url: string
  kind?: string
  checked_on?: string
}

export interface RoboWikiBaseEntity {
  id: string
  kind: string
  title: string
  source_tier: SourceTier | null
  verified: boolean | number | null
  last_checked: string | null
  origin: string | null
  url: string | null
  sources: RoboWikiSource[]
  license: string | null
  notes: string | null
}

export interface RoboWikiValidationResult {
  errors: string[]
  missing: string[]
}

const ID_RE = /^\S{2,96}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const HTTP_URL_RE = /https?:\/\/[^\s，、）)]+/

function asTier(value: unknown): SourceTier | null {
  return value === 'A' || value === 'B' || value === 'C' ? value : null
}

function asVerified(value: unknown): boolean | number | null {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value)
  return null
}

function asDate(value: unknown): string | null {
  return typeof value === 'string' && DATE_RE.test(value) ? value : null
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null
}

export function normalizeSources(value: unknown): RoboWikiSource[] {
  if (!Array.isArray(value)) return []
  const out: RoboWikiSource[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const src = item as Record<string, unknown>
    if (typeof src.url !== 'string') continue
    const entry: RoboWikiSource = { url: src.url }
    if (typeof src.kind === 'string') entry.kind = src.kind
    if (typeof src.checked_on === 'string' && DATE_RE.test(src.checked_on)) entry.checked_on = src.checked_on
    out.push(entry)
  }
  return out
}

export interface NecAssetLike {
  id: string
  name?: string | null
  model?: string | null
  description?: string | null
  sourceType?: string | null
  sourceRef?: string | null
  catalogPartId?: string | null
  catalogPart?: CatalogPart | null
  source_tier?: string | null
  verified?: boolean | number | null
  last_checked?: string | null
  origin?: string | null
  url?: string | null
  sources?: unknown
  license?: string | null
  notes?: string | null
}

export function toRoboWikiEntity(
  asset: NecAssetLike,
  options: { kind?: string; catalogUrl?: string | null } = {},
): RoboWikiBaseEntity {
  const sourceRef = asString(asset.sourceRef)
  const catalogUrl = asString(options.catalogUrl ?? asset.catalogPart?.url)
  const url = asString(asset.url) ?? catalogUrl ?? (sourceRef ? HTTP_URL_RE.exec(sourceRef)?.[0] ?? null : null)
  const existingSources = normalizeSources(asset.sources)
  const sources: RoboWikiSource[] = existingSources.length
    ? existingSources
    : url
      ? [{ url, kind: url.includes('/projects/') || url.includes('github.com') ? 'project' : 'official_site' }]
      : []

  return {
    id: asset.id,
    kind: options.kind ?? 'nec_asset',
    title: asString(asset.name) ?? asString(asset.model) ?? asset.id,
    source_tier: asTier(asset.source_tier) ?? 'B',
    verified: asVerified(asset.verified),
    last_checked: asDate(asset.last_checked),
    origin: asString(asset.origin) ?? sourceRef ?? asString(asset.sourceType),
    url,
    sources,
    license: asString(asset.license),
    notes: asString(asset.notes) ?? asString(asset.description),
  }
}

export function validateRoboWikiEntity(entity: Record<string, unknown>): RoboWikiValidationResult {
  const errors: string[] = []
  const missing = new Set<string>()

  for (const key of ROBOWIKI_BASE_FIELDS) {
    if (!(key in entity)) {
      missing.add(key)
      continue
    }
    if ((ROBOWIKI_BASE_REQUIRED_FIELDS as readonly string[]).includes(key) && entity[key] === null) {
      missing.add(key)
    }
  }

  if (typeof entity.id === 'string' && !ID_RE.test(entity.id)) errors.push('id must match ^\\S{2,96}$')
  if (entity.kind !== undefined && entity.kind !== null && typeof entity.kind !== 'string') {
    errors.push('kind must be a string')
  }
  if (entity.title !== undefined && entity.title !== null) {
    if (typeof entity.title !== 'string' || !entity.title.trim()) errors.push('title must be a non-empty string')
  }
  const tier = entity.source_tier
  if (tier !== undefined && tier !== null && tier !== 'A' && tier !== 'B' && tier !== 'C') {
    errors.push('source_tier must be A, B, C or null')
  }
  const verified = entity.verified
  if (
    verified !== undefined &&
    verified !== null &&
    typeof verified !== 'boolean' &&
    typeof verified !== 'number'
  ) {
    errors.push('verified must be boolean, integer or null')
  }
  const checked = entity.last_checked
  if (checked !== undefined && checked !== null) {
    if (typeof checked !== 'string' || !DATE_RE.test(checked)) errors.push('last_checked must be YYYY-MM-DD or null')
  }
  const origin = entity.origin
  if (origin !== undefined && origin !== null) {
    if (typeof origin !== 'string' || !origin.trim()) errors.push('origin must be a non-empty string or null')
  }
  const url = entity.url
  if (url !== undefined && url !== null && typeof url !== 'string') errors.push('url must be a string or null')
  if (entity.sources !== undefined && entity.sources !== null) {
    if (!Array.isArray(entity.sources)) {
      errors.push('sources must be an array')
    } else {
      for (const raw of entity.sources) {
        const src = raw as Record<string, unknown> | null
        if (!src || typeof src !== 'object' || typeof src.url !== 'string') {
          errors.push('sources[] items must be objects with string url')
          break
        }
        if (src.checked_on !== undefined && src.checked_on !== null) {
          if (typeof src.checked_on !== 'string' || !DATE_RE.test(src.checked_on)) {
            errors.push('sources[].checked_on must be YYYY-MM-DD')
            break
          }
        }
      }
    }
  }
  for (const key of ['license', 'notes'] as const) {
    const value = entity[key]
    if (value !== undefined && value !== null && typeof value !== 'string') {
      errors.push(`${key} must be a string or null`)
    }
  }

  return { errors, missing: [...missing].sort() }
}
