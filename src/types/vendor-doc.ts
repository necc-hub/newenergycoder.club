export type VendorDocKind =
  | 'catalog'
  | 'manual'
  | 'drawing'
  | 'firmware'
  | 'software'
  | 'sdk'
  | 'download'

export interface VendorDocLink {
  label: string
  url: string
  kind: VendorDocKind
  note?: string
}

export interface VendorProduct {
  name: string
  summary?: string
  docs: VendorDocLink[]
}

export interface VendorFamily {
  name: string
  description: string
  docs?: VendorDocLink[]
  products?: VendorProduct[]
}

export interface VendorProfile {
  id: string
  name: string
  role: string
  logo?: string
  website: string
  docsHub: string
  docsHubLabel: string
  summary: string
  tags: string[]
  updatedAt: string
  families: VendorFamily[]
}
