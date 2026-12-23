import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ExternalLink,
  Search,
  FileText,
  Download,
  Cpu,
  BookOpen,
  ArrowLeft,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { PageLayout } from '@/components/layout/PageLayout'
import SEO from '@/components/SEO'
import { useLanguage } from '@/contexts/LanguageContext'
import { vendorDocKinds, vendorDocProfiles } from '@/data/vendorDocs'
import type { VendorDocKind, VendorProfile } from '@/types/vendor-doc'

const kindStyles: Record<VendorDocKind, string> = {
  catalog: 'bg-purple-500/10 text-purple-700 border-purple-200',
  manual: 'bg-blue-500/10 text-blue-700 border-blue-200',
  drawing: 'bg-cyan-500/10 text-cyan-700 border-cyan-200',
  firmware: 'bg-amber-500/10 text-amber-700 border-amber-200',
  software: 'bg-green-500/10 text-green-700 border-green-200',
  sdk: 'bg-indigo-500/10 text-indigo-700 border-indigo-200',
  download: 'bg-primary/10 text-primary border-primary/20',
}

const kindIcon = (kind: VendorDocKind) => {
  if (kind === 'download') return Download
  if (kind === 'catalog' || kind === 'manual') return BookOpen
  if (kind === 'firmware' || kind === 'sdk') return Cpu
  return FileText
}

function DocButton({
  label,
  url,
  kind,
  note,
}: {
  label: string
  url: string
  kind: VendorDocKind
  note?: string
}) {
  const Icon = kindIcon(kind)
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={note || label}
      className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-background/60 px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-primary/40 hover:text-primary"
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{label}</span>
      <ExternalLink className="h-3 w-3 opacity-60" />
    </a>
  )
}

function VendorCard({
  vendor,
  isEn,
}: {
  vendor: VendorProfile
  isEn: boolean
}) {
  return (
    <Card id={vendor.id} className="glass-card overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border/50 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          {vendor.logo ? (
            <img
              src={vendor.logo}
              alt={vendor.name}
              className="h-14 w-14 shrink-0 rounded-lg border border-border/50 bg-white object-contain p-1.5"
              loading="lazy"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-primary/10 text-primary">
              <Cpu className="h-6 w-6" />
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold">{vendor.name}</h2>
              <Badge variant="secondary" className="text-xs">
                {vendor.role}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{vendor.summary}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {vendor.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button size="sm" variant="outline" asChild>
            <a href={vendor.website} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-1 h-3.5 w-3.5" />
              {isEn ? 'Website' : '官网'}
            </a>
          </Button>
          <Button size="sm" asChild>
            <a href={vendor.docsHub} target="_blank" rel="noopener noreferrer">
              <Download className="mr-1 h-3.5 w-3.5" />
              {vendor.docsHubLabel}
            </a>
          </Button>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {vendor.families.map((family) => (
          <div key={family.name} className="rounded-lg border border-border/50 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">{family.name}</h3>
              <p className="text-xs text-muted-foreground">{family.description}</p>
            </div>

            {family.docs && family.docs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {family.docs.map((doc) => (
                  <DocButton key={`${doc.kind}-${doc.url}`} {...doc} />
                ))}
              </div>
            )}

            {family.products && family.products.length > 0 && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {family.products.map((product) => (
                  <div
                    key={product.name}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/40 px-3 py-2"
                  >
                    <span className="text-sm font-medium">{product.name}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {product.docs.map((doc) => (
                        <DocButton key={`${doc.kind}-${doc.url}`} {...doc} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {isEn
              ? 'Links point to official vendor sites; versions subject to vendor updates'
              : '资料链接指向厂商官方站点，版本与可用性以官网为准'}
          </span>
          <span>
            {isEn ? 'Updated' : '索引更新'}：{vendor.updatedAt}
          </span>
        </div>
      </div>
    </Card>
  )
}

export function VendorDocsPage() {
  const { language } = useLanguage()
  const isEn = language === 'en'
  const [selectedVendor, setSelectedVendor] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredVendors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return vendorDocProfiles.filter((vendor) => {
      const matchesVendor =
        selectedVendor === 'all' || vendor.id === selectedVendor
      if (!matchesVendor) return false
      if (!query) return true
      const haystack = [
        vendor.name,
        vendor.role,
        vendor.summary,
        ...vendor.tags,
        ...vendor.families.flatMap((family) => [
          family.name,
          family.description,
          ...(family.products?.map((product) => product.name) ?? []),
        ]),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [selectedVendor, searchQuery])

  const totalProducts = useMemo(
    () =>
      vendorDocProfiles.reduce(
        (sum, vendor) =>
          sum +
          vendor.families.reduce(
            (count, family) => count + (family.products?.length ?? 0),
            0,
          ),
        0,
      ),
    [],
  )

  return (
    <PageLayout>
      <SEO
        title={isEn ? 'Vendor Manuals & Catalogs' : '厂商手册与选型资料'}
        description={
          isEn
            ? 'Official catalogs, user manuals and selection resources from NEC partners: CubeMars, MyActuator, Manifold Tech, OrangePi.'
            : 'NEC 合作伙伴与赞助商官方画册、用户手册、工程图与选型入口统一索引：CubeMars、脉塔智能、留形科技、香橙派等。'
        }
        path="/vendors"
      />
      <div className="min-h-screen bg-gradient-to-br from-background to-accent/5">
        <section className="relative bg-gradient-to-r from-primary/5 to-accent/5 py-14 lg:py-16">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="container relative text-center">
            <h1 className="mb-3 text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
              {isEn ? 'Vendor Manuals & Catalogs' : '厂商手册与选型资料'}
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              {isEn
                ? `Official catalogs, user manuals, drawings and download hubs from NEC sponsors and partners — ${vendorDocProfiles.length} vendors, ${totalProducts} product entries.`
                : `汇总 NEC 合作伙伴与赞助商的官方画册、用户手册、工程图与下载入口，覆盖 ${vendorDocProfiles.length} 家厂商、${totalProducts} 个型号。`}
            </p>
            <div className="mt-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/resources">
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  {isEn ? 'Back to Resources' : '返回学习资源'}
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="sticky top-16 z-40 border-b bg-background/95 py-5 backdrop-blur-sm">
          <div className="container">
            <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full max-w-md flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={
                    isEn
                      ? 'Search vendor, series or model (e.g. AK80-9 / RMD-X / Odin1)...'
                      : '搜索厂商、系列或型号，如 AK80-9 / RMD-X / Odin1...'
                  }
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="border-primary/20 bg-background/50 pl-10 focus:border-primary/40"
                />
              </div>
              <Badge variant="secondary" className="text-xs">
                {filteredVendors.length} {isEn ? 'vendors' : '家厂商'}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={selectedVendor === 'all' ? 'default' : 'outline'}
                onClick={() => setSelectedVendor('all')}
              >
                {isEn ? 'All Vendors' : '全部厂商'}
              </Button>
              {vendorDocProfiles.map((vendor) => (
                <Button
                  key={vendor.id}
                  size="sm"
                  variant={selectedVendor === vendor.id ? 'default' : 'outline'}
                  onClick={() => setSelectedVendor(vendor.id)}
                >
                  {vendor.name}
                </Button>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container">
            {filteredVendors.length > 0 ? (
              <div className="space-y-8">
                {filteredVendors.map((vendor) => (
                  <VendorCard key={vendor.id} vendor={vendor} isEn={isEn} />
                ))}
              </div>
            ) : (
              <div className="py-16 text-center">
                <Search className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
                <p className="text-lg text-muted-foreground">
                  {isEn ? 'No matching vendor or model' : '未找到匹配的厂商或型号'}
                </p>
              </div>
            )}

            <div className="mt-10 rounded-lg border border-border/50 bg-muted/30 p-4 text-xs text-muted-foreground">
              <div className="mb-2 font-medium text-foreground">
                {isEn ? 'Document Types' : '图例'}
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(vendorDocKinds).map(([kind, label]) => (
                  <Badge
                    key={kind}
                    className={`${kindStyles[kind as VendorDocKind]} border text-xs`}
                  >
                    {label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
