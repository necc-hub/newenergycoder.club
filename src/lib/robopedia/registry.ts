export interface ComponentArtifact {
  artifactId: string
  label: string
  format: string
  sizeBytes: number
  localPath: string
  downloadUrl: string
  sourceType: string
  verifiedOnDisk: boolean
}

export interface ComponentRelation {
  type: string
  targetId: string
  note: string
}

export interface ComponentPricing {
  currency: 'CNY'
  catalogPriceCny: number | null
  marketPriceCny: number | null
  educationPriceCny: number | null
  ownedAvgUnitPriceCny: number | null
}

export interface RegistryComponent {
  id: string
  slug: string
  kind: 'catalog_part' | 'owned_equipment' | 'step_model' | 'part_family' | 'procured_item'
  kindLabel: string
  name: string
  model: string
  brand: string | null
  aliases: string[]
  domain: 'mechanical' | 'hardware' | 'embedded' | 'vision' | 'equipment'
  domainLabel: string
  category: string
  categoryLabel: string
  description: string
  tags: string[]
  specs: Record<string, unknown>
  specList: Array<{ key: string; label: string; value: string }>
  interfaces: {
    bus: string[]
    voltageLabel: string | null
    voltageV: number | null
    note?: string
  }
  pricing: ComponentPricing
  supplier: {
    shopName: string
    shopUrl: string | null
    orderCount: number
    repurchaseCount: number
    totalQuantityForPart: number
    source?: string
  } | null
  artifacts: ComponentArtifact[]
  downloadFormats: string[]
  hasLocalDownload: boolean
  hasModelDownload: boolean
  externalDownloads: Array<{ label: string; url: string }>
  compatibilityNotes: string[]
  images: string[]
  primaryImage: string | null
  relations: ComponentRelation[]
  searchText: string
  familyInfo?: {
    familyId: string
    sourceDir: string
    partCount: number
    truncatedDownloadSamples: number
  }
  ownedEquipment?: {
    assetId: string
    sourceType: string
    sourceRef: string
  }
}

export interface ComponentRegistryMetaResponse {
  ok: boolean
  schemaVersion: string
  meta: {
    componentCount: number
    uniqueArtifactCount: number
    componentsWithLocalDownload: number
    componentsWithModelDownload: number
    byKind: Record<string, number>
    fieldDictionary: Record<string, string>
    compatibilityGuide: string[]
  }
  files: {
    json: string
    jsonl: string
    sqlite: string
    schema: string
    readme: string
  }
  http: {
    metaUrl: string
    queryUrl: string
    fileUrlTemplate: string
  }
}

export interface RegistryQueryParams {
  q?: string
  domain?: string
  category?: string
  kind?: string
  brand?: string
  format?: string
  bus?: string
  hasModelDownload?: boolean
  hasLocalDownload?: boolean
  limit?: number
  offset?: number
}

export function buildRegistryQueryString(params: RegistryQueryParams): string {
  const sp = new URLSearchParams()
  if (params.q && params.q.trim()) sp.set('q', params.q.trim())
  if (params.domain) sp.set('domain', params.domain)
  if (params.category) sp.set('category', params.category)
  if (params.kind) sp.set('kind', params.kind)
  if (params.brand) sp.set('brand', params.brand)
  if (params.format) sp.set('format', params.format)
  if (params.bus) sp.set('bus', params.bus)
  if (params.hasModelDownload) sp.set('hasModelDownload', '1')
  if (params.hasLocalDownload) sp.set('hasLocalDownload', '1')
  if (params.limit !== undefined) sp.set('limit', String(params.limit))
  if (params.offset !== undefined) sp.set('offset', String(params.offset))
  const s = sp.toString()
  return s ? `?${s}` : ''
}

export function buildComponentApiUrl(origin: string, componentId: string): string {
  return `${origin.replace(/\/$/, '')}/__robopedia/registry/components/${encodeURIComponent(componentId)}`
}

export function buildArtifactAbsoluteDownloadUrl(origin: string, downloadUrl: string): string {
  return `${origin.replace(/\/$/, '')}${downloadUrl}`
}

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`
  return `${bytes} B`
}
