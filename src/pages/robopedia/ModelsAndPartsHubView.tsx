import { useEffect, useMemo, useState } from 'react'
import { Box, Check, Copy, Download, Layers3 } from 'lucide-react'
import {
  buildKitBomCsv,
  formatFileSize,
  type AssemblyGroupItem,
  type ComponentKit,
  type PartFamily,
  type PartsLibraryData,
  type TeamModel,
  type ZipCadPack,
} from '@/lib/robopedia'

export type HubSubTab = 'catalog' | 'kits' | 'step' | 'families' | 'assemblies' | 'zips' | 'teams' | 'cqupt'

export default function ModelsAndPartsHubView({
  activeSub,
  onSubChange,
  stepChildren,
  catalogSlot,
}: {
  activeSub: HubSubTab
  onSubChange: (sub: HubSubTab) => void
  stepChildren: React.ReactNode
  catalogSlot?: React.ReactNode
}) {
  const [data, setData] = useState<PartsLibraryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [kitOpenId, setKitOpenId] = useState<string | null>(null)
  const [famLibrary, setFamLibrary] = useState('')
  const [famCategory, setFamCategory] = useState('')
  const [famKeyword, setFamKeyword] = useState('')
  const [famOpenId, setFamOpenId] = useState<string | null>(null)
  const [famPage, setFamPage] = useState(1)

  const [asmGroupFilter, setAsmGroupFilter] = useState('')
  const [asmKeyword, setAsmKeyword] = useState('')
  const [asmPage, setAsmPage] = useState(1)
  const [zipKeyword, setZipKeyword] = useState('')
  const [zipCatFilter, setZipCatFilter] = useState('')
  const [zipPage, setZipPage] = useState(1)
  const [teamFilter, setTeamFilter] = useState('')
  const [teamKeyword, setTeamKeyword] = useState('')
  const [cquptKeyword, setCquptKeyword] = useState('')
  const [cquptCategory, setCquptCategory] = useState('')
  const [cquptDetail, setCquptDetail] = useState<PartFamily | null>(null)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/__robopedia/parts-library')
      .then(async (r) => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!alive) return
        if (!ok || !body?.summary) setError(body?.message || '本地零件库索引未就绪')
        else setData(body as PartsLibraryData)
      })
      .catch((e) => {
        if (alive) setError(String(e))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const copyPath = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1600)
    } catch {
      // ignore
    }
  }

  const famFiltered = useMemo(() => {
    if (!data) return []
    const kw = famKeyword.trim().toLowerCase()
    return data.families.filter((f) => {
      if (famLibrary && f.libraryName !== famLibrary) return false
      if (famCategory && f.category !== famCategory) return false
      if (kw) {
        const hay = `${f.title} ${f.category} ${f.subPath} ${f.libraryName} ${f.specTokens.join(' ')} ${f.items
          .slice(0, 30)
          .map((i) => i.fileName)
          .join(' ')}`.toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
  }, [data, famLibrary, famCategory, famKeyword])

  const famCats = useMemo(() => {
    if (!data) return []
    const s = new Set<string>()
    for (const f of data.families) {
      if (!famLibrary || f.libraryName === famLibrary) s.add(f.category)
    }
    return [...s].sort()
  }, [data, famLibrary])

  const asmFiltered = useMemo(() => {
    if (!data) return []
    const kw = asmKeyword.trim().toLowerCase()
    return data.assemblies.filter((a) => {
      if (asmGroupFilter && a.group !== asmGroupFilter) return false
      if (kw && !`${a.title} ${a.sourceDir} ${a.topAssemblies.map((t) => t.name).join(' ')}`.toLowerCase().includes(kw)) return false
      return true
    })
  }, [data, asmGroupFilter, asmKeyword])

  const zipFiltered = useMemo(() => {
    if (!data) return []
    const kw = zipKeyword.trim().toLowerCase()
    return data.zipPacks.filter((z) => {
      if (zipCatFilter && z.categoryLabel !== zipCatFilter) return false
      if (kw && !`${z.name} ${z.zipPath} ${z.sampleFiles.join(' ')}`.toLowerCase().includes(kw)) return false
      return true
    })
  }, [data, zipKeyword, zipCatFilter])

  const zipCats = useMemo(() => {
    if (!data) return []
    return [...new Set(data.zipPacks.map((z) => z.categoryLabel))].sort()
  }, [data])

  const teamFiltered = useMemo(() => {
    if (!data) return []
    const kw = teamKeyword.trim().toLowerCase()
    return (data.teamModels || []).filter((t) => {
      if (teamFilter && t.team !== teamFilter) return false
      if (kw && !`${t.team} ${t.title} ${t.sourcePath} ${t.sampleFiles.join(' ')}`.toLowerCase().includes(kw)) return false
      return true
    })
  }, [data, teamFilter, teamKeyword])

  const teamNames = useMemo(() => {
    if (!data) return []
    return Object.keys(data.summary.byTeam || {}).sort()
  }, [data])

  const cquptFamilies = useMemo(() => {
    if (!data) return []
    return data.families.filter((f) => f.libraryName === '重邮标准机械元件库')
  }, [data])

  const cquptFiltered = useMemo(() => {
    const kw = cquptKeyword.trim().toLowerCase()
    return cquptFamilies.filter((f) => {
      if (cquptCategory && !`${f.displayTitle || f.title}`.includes(cquptCategory)) return false
      if (!kw) return true
      const hay = `${f.displayTitle || f.title} ${f.title} ${f.category} ${f.subPath} ${f.specTokens.join(' ')} ${f.items
        .slice(0, 30)
        .map((i) => i.fileName)
        .join(' ')}`.toLowerCase()
      return hay.includes(kw)
    })
  }, [cquptFamilies, cquptCategory, cquptKeyword])

  const cquptCategories = useMemo(() => {
    const roots = new Set<string>()
    for (const f of cquptFamilies) {
      const first = (f.displayTitle || f.title).split(' / ')[0]
      roots.add(first)
    }
    return [...roots].sort()
  }, [cquptFamilies])

  const downloadKitBom = (kit: ComponentKit) => {
    const csv = '﻿' + buildKitBomCsv(kit)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${kit.title}-组合包BOM.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const PAGE_FAM = 18
  const isLocalPartsSub = activeSub !== 'step' && activeSub !== 'catalog'
  const famTotalPages = Math.max(1, Math.ceil(famFiltered.length / PAGE_FAM))
  const famPageSafe = Math.min(famPage, famTotalPages)
  const famPageItems = famFiltered.slice((famPageSafe - 1) * PAGE_FAM, famPageSafe * PAGE_FAM)

  const PAGE_ASM = 18
  const asmTotalPages = Math.max(1, Math.ceil(asmFiltered.length / PAGE_ASM))
  const asmPageSafe = Math.min(asmPage, asmTotalPages)
  const asmPageItems = asmFiltered.slice((asmPageSafe - 1) * PAGE_ASM, asmPageSafe * PAGE_ASM)

  const PAGE_ZIP = 24
  const zipTotalPages = Math.max(1, Math.ceil(zipFiltered.length / PAGE_ZIP))
  const zipPageSafe = Math.min(zipPage, zipTotalPages)
  const zipPageItems = zipFiltered.slice((zipPageSafe - 1) * PAGE_ZIP, zipPageSafe * PAGE_ZIP)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-1.5 text-xs">
        {(
          [
            ['catalog', '部件选型目录（参考 RoboWiki）'],
            ['kits', '组件组合包（跨库组合 + BOM 导出）'],
            ['step', 'STEP 三维模型'],
            ['families', '本地标准零件库（按族管理）'],
            ['assemblies', '装配组合（SLDASM 项目）'],
            ['zips', '零件包压缩资源'],
            ['teams', '队伍模型与开源图纸'],
            ['cqupt', '重邮标准机械元件库展板'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => onSubChange(key)}
            className={`rounded-[2px] px-3 py-1.5 font-medium transition ${
              activeSub === key ? 'bg-[#1FA9E8] text-[#070A1D] ring-1 ring-[#1FA9E8]' : 'text-[#94A3B8] hover:text-zinc-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeSub === 'catalog' && catalogSlot}
      {activeSub === 'step' && stepChildren}

      {isLocalPartsSub && loading && (
        <div className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 py-14 text-center text-sm text-[#94A3B8]">
          正在读取本机机械零件库、装配组合与组件包索引…
        </div>
      )}

      {isLocalPartsSub && !loading && (error || !data) && (
        <div className="rounded-[2px] border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">
          {error || '本地零件库数据为空'}
          <pre className="mt-3 rounded bg-[#070A1D] p-3 font-mono text-xs text-[#4FC3F7]">python scripts/robopedia/build_parts_library.py</pre>
        </div>
      )}

      {data && activeSub === 'kits' && (
        <div className="space-y-4">
          <div className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4 text-xs text-[#94A3B8]">
            跨库组件组合：从本机 SW 标准件库、装配项目目录与 STEP 模型库按工程用途自动组合成员，支持展开查看成员并一键导出组合包 BOM CSV（含真实本地路径与直链下载地址）。
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.kits.map((kit) => {
              const open = kitOpenId === kit.kitId
              return (
                <div key={kit.kitId} className="flex flex-col rounded-[2px] border border-[#1E285E] bg-zinc-900/45 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#F1F5F9]">
                      <Layers3 className="h-4 w-4 text-[#1FA9E8]" /> {kit.title}
                    </div>
                    <span className="rounded bg-[#141B5E] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">{kit.bomMemberCount} 成员项</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{kit.description}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded bg-[#070A1D]/85 py-2">
                      <div className="text-[10px] text-[#7E8BA8]">零件族</div>
                      <div className="font-mono text-base font-semibold text-[#F1F5F9]">{kit.familyCount}</div>
                    </div>
                    <div className="rounded bg-[#070A1D]/85 py-2">
                      <div className="text-[10px] text-[#7E8BA8]">装配组合</div>
                      <div className="font-mono text-base font-semibold text-[#F1F5F9]">{kit.assemblyCount}</div>
                    </div>
                    <div className="rounded bg-[#070A1D]/85 py-2">
                      <div className="text-[10px] text-[#7E8BA8]">STEP 模型</div>
                      <div className="font-mono text-base font-semibold text-[#F1F5F9]">{kit.stepCount}</div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1 text-[10px]">
                    {kit.sampleFamilies.map((f) => (
                      <span key={f.title} className="rounded bg-[#141B5E] px-1.5 py-0.5 text-[#CBD5E1]">
                        {f.title} ×{f.partCount}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1E285E] pt-3 text-xs">
                    <button
                      onClick={() => setKitOpenId(open ? null : kit.kitId)}
                      className="rounded border border-[#2A3880] px-2.5 py-1.5 text-[#E2E8F0] hover:border-[#1FA9E8]"
                    >
                      {open ? '收起成员预览' : '展开成员预览'}
                    </button>
                    <button
                      onClick={() => downloadKitBom(kit)}
                      className="inline-flex items-center gap-1 rounded bg-[#1FA9E8]/20 px-2.5 py-1.5 font-medium text-[#1FA9E8] hover:bg-[#1FA9E8]/30"
                    >
                      <Download className="h-3.5 w-3.5" /> 导出组合包 BOM CSV
                    </button>
                  </div>
                  {open && (
                    <div className="mt-3 max-h-64 space-y-1.5 overflow-y-auto rounded-[2px] border border-[#1E285E] bg-[#070A1D]/80 p-2 text-[11px]">
                      {kit.bomMembers.map((m, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 border-b border-zinc-900 pb-1">
                          <div className="min-w-0">
                            <span className="text-[#4FC3F7]">{m.kind}</span> · {m.name}
                            <div className="truncate text-[10px] text-[#7E8BA8]" title={m.path}>
                              {m.path}
                            </div>
                          </div>
                          {m.downloadUrl ? (
                            <a href={m.downloadUrl} download className="shrink-0 text-[#4FC3F7] hover:underline">
                              下载
                            </a>
                          ) : (
                            <button
                              onClick={() => copyPath(m.path, `kit-${kit.kitId}-${i}`)}
                              className="shrink-0 text-[#CBD5E1] hover:text-[#4FC3F7]"
                            >
                              {copied === `kit-${kit.kitId}-${i}` ? '已复制' : '复制路径'}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {data && activeSub === 'families' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['已索引零件文件', data.summary.totalPartFilesExact.toLocaleString()],
              ['零件族数量', data.summary.familyCount],
              ['SW 标准件库1 族数', data.summary.byLibrary['SW标准件1'] || 0],
              ['SW 标准件库2 族数', data.summary.byLibrary['SW标准件2'] || 0],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/90 p-3">
                <div className="text-xs text-[#94A3B8]">{k}</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[#F1F5F9]">{v}</div>
              </div>
            ))}
          </div>

          <div className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <select
                value={famLibrary}
                onChange={(e) => {
                  setFamLibrary(e.target.value)
                  setFamCategory('')
                  setFamPage(1)
                }}
                className="rounded border border-[#1E285E] bg-[#070A1D] px-2.5 py-1.5 text-xs text-[#E2E8F0]"
              >
                <option value="">全部零件库</option>
                {Object.entries(data.summary.byLibrary).map(([k, v]) => (
                  <option key={k} value={k}>
                    {k}（{v} 族）
                  </option>
                ))}
              </select>
              <select
                value={famCategory}
                onChange={(e) => {
                  setFamCategory(e.target.value)
                  setFamPage(1)
                }}
                className="rounded border border-[#1E285E] bg-[#070A1D] px-2.5 py-1.5 text-xs text-[#E2E8F0]"
              >
                <option value="">全部大类（轴承/螺栓/气动…）</option>
                {famCats.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="col-span-2">
                <input
                  value={famKeyword}
                  onChange={(e) => {
                    setFamKeyword(e.target.value)
                    setFamPage(1)
                  }}
                  placeholder="搜索零件族 / 型号 / 规格（如 6204、M6、气缸、脚轮、FESTO）"
                  className="w-full rounded border border-[#1E285E] bg-[#070A1D] px-3 py-1.5 text-xs text-[#F1F5F9]"
                />
              </div>
            </div>
            <div className="mt-2 text-xs text-[#94A3B8]">
              共筛选出 <span className="font-mono text-[#4FC3F7]">{famFiltered.length}</span> 个零件族
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {famPageItems.map((fam: PartFamily) => {
              const isOpen = famOpenId === fam.familyId
              return (
                <div key={fam.familyId} className="flex flex-col rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4">
                  <div className="text-xs text-[#7E8BA8]">
                    {fam.libraryName} · {fam.category}
                    {fam.parentPathLabel ? ` / ${fam.parentPathLabel}` : ''}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[#F1F5F9]">{fam.title}</h4>
                    <span className="rounded bg-[#1FA9E8]/15 px-2 py-0.5 font-mono text-xs text-[#4FC3F7]">{fam.partCount} 个规格</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {fam.specTokens.map((t) => (
                      <span key={t} className="rounded bg-[#141B5E] px-1.5 py-0.5 font-mono text-[10px] text-[#CBD5E1]">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 text-[11px] text-[#7E8BA8]">目录总占用 {formatFileSize(fam.totalSizeBytes)}</div>

                  <div className="mt-3 space-y-1.5 border-t border-[#1E285E] pt-2.5 text-[11px]">
                    {(isOpen ? fam.items : fam.items.slice(0, 3)).map((it) => (
                      <div key={it.id} className="flex items-center gap-2 rounded bg-[#070A1D]/80 px-2 py-1">
                        {it.previewUrl ? (
                          <img
                            src={it.previewUrl}
                            alt={it.displayName || it.name}
                            className="h-8 w-11 shrink-0 rounded border border-[#1E285E] bg-white object-contain"
                            loading="lazy"
                          />
                        ) : fam.previewUrl ? (
                          <img
                            src={fam.previewUrl}
                            alt={fam.displayTitle || fam.title}
                            className="h-8 w-11 shrink-0 rounded border border-[#1E285E] bg-white object-contain opacity-80"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-8 w-11 shrink-0 items-center justify-center rounded border border-[#1E285E] bg-[#0B1033]">
                            <Box className="h-3.5 w-3.5 text-[#5A6472]" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[#CBD5E1]" title={it.fileName}>
                            {it.displayName || it.fileName}
                          </div>
                          <div className="truncate text-[10px] text-[#7E8BA8]" title={it.libraryRelPath || it.localPath}>
                            {it.locationLabel || it.libraryRelPath || it.fileName}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <a href={it.downloadUrl} download className="text-[#4FC3F7] hover:underline">
                            下载
                          </a>
                          <button onClick={() => copyPath(it.localPath, `p-${it.id}`)} className="text-[#7E8BA8] hover:text-zinc-200">
                            {copied === `p-${it.id}` ? '已复制' : '路径'}
                          </button>
                        </div>
                      </div>
                    ))}
                    {fam.items.length > 3 && (
                      <button onClick={() => setFamOpenId(isOpen ? null : fam.familyId)} className="text-xs text-[#1FA9E8] hover:underline">
                        {isOpen ? '收起规格列表' : `展开规格列表（本页预览 ${fam.items.length} 个，完整 ${fam.partCount} 个见源目录）`}
                      </button>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E285E] pt-2.5 text-xs">
                    <button
                      onClick={() => copyPath(fam.sourceDir, `dir-${fam.familyId}`)}
                      className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-[#4FC3F7]"
                      title={fam.sourceDir}
                    >
                      {copied === `dir-${fam.familyId}` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      {copied === `dir-${fam.familyId}` ? '已复制源目录' : '复制零件源目录'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>
              第 {famPageSafe}/{famTotalPages} 页
            </span>
            <div className="flex gap-2">
              <button
                disabled={famPageSafe <= 1}
                onClick={() => setFamPage((p) => Math.max(1, p - 1))}
                className="rounded border border-[#2A3880] px-3 py-1 disabled:opacity-40"
              >
                上一页
              </button>
              <button
                disabled={famPageSafe >= famTotalPages}
                onClick={() => setFamPage((p) => Math.min(famTotalPages, p + 1))}
                className="rounded border border-[#2A3880] px-3 py-1 disabled:opacity-40"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      )}

      {data && activeSub === 'assemblies' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4 text-xs">
            <select
              value={asmGroupFilter}
              onChange={(e) => {
                setAsmGroupFilter(e.target.value)
                setAsmPage(1)
              }}
              className="rounded border border-[#1E285E] bg-[#070A1D] px-3 py-1.5 text-[#E2E8F0]"
            >
              <option value="">全部装配类别</option>
              {Object.entries(data.assemblyGroups).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              value={asmKeyword}
              onChange={(e) => {
                setAsmKeyword(e.target.value)
                setAsmPage(1)
              }}
              placeholder="搜索装配组合（如 舵轮、夹爪、平衡车、底盘、Duma）"
              className="min-w-[260px] flex-1 rounded border border-[#1E285E] bg-[#070A1D] px-3 py-1.5 text-[#F1F5F9]"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {asmPageItems.map((a: AssemblyGroupItem) => (
              <div key={a.assemblyId} className="flex flex-col rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4">
                <div className="text-xs text-[#7E8BA8]">{a.groupLabel}</div>
                <h4 className="mt-1 line-clamp-2 text-sm font-semibold text-[#F1F5F9]" title={a.title}>
                  {a.title}
                </h4>
                <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs text-[#CBD5E1]">
                  <span>SLDASM：{a.assemblyFileCount}</span>
                  <span>配套零件/模型：{a.companionPartCount}</span>
                </div>
                <div className="mt-2 space-y-1 rounded bg-[#070A1D]/80 p-2 text-[11px] text-[#94A3B8]">
                  {a.topAssemblies.slice(0, 4).map((t) => (
                    <div key={t.localPath} className="truncate" title={t.fileName}>
                      · {t.fileName}（{formatFileSize(t.sizeBytes)}）
                    </div>
                  ))}
                </div>
                <div className="mt-2 truncate text-[10px] text-[#7E8BA8]" title={a.sourceDir}>
                  {a.sourceDir}
                </div>
                <div className="mt-3 border-t border-[#1E285E] pt-2.5 text-xs">
                  <button
                    onClick={() => copyPath(a.sourceDir, `asm-${a.assemblyId}`)}
                    className="inline-flex items-center gap-1 text-[#4FC3F7] hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    {copied === `asm-${a.assemblyId}` ? '已复制装配目录路径' : '复制装配目录路径（SolidWorks 直接打开）'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>
              共 {asmFiltered.length} 组，第 {asmPageSafe}/{asmTotalPages} 页
            </span>
            <div className="flex gap-2">
              <button
                disabled={asmPageSafe <= 1}
                onClick={() => setAsmPage((p) => Math.max(1, p - 1))}
                className="rounded border border-[#2A3880] px-3 py-1 disabled:opacity-40"
              >
                上一页
              </button>
              <button
                disabled={asmPageSafe >= asmTotalPages}
                onClick={() => setAsmPage((p) => Math.min(asmTotalPages, p + 1))}
                className="rounded border border-[#2A3880] px-3 py-1 disabled:opacity-40"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      )}

      {data && activeSub === 'zips' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4 text-xs">
            <select
              value={zipCatFilter}
              onChange={(e) => {
                setZipCatFilter(e.target.value)
                setZipPage(1)
              }}
              className="rounded border border-[#1E285E] bg-[#070A1D] px-3 py-1.5 text-[#E2E8F0]"
            >
              <option value="">全部组件包类别</option>
              {zipCats.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              value={zipKeyword}
              onChange={(e) => {
                setZipKeyword(e.target.value)
                setZipPage(1)
              }}
              placeholder="搜索压缩包名称 / 内部文件（如 麦轮、底盘、RMD、舵轮）"
              className="min-w-[260px] flex-1 rounded border border-[#1E285E] bg-[#070A1D] px-3 py-1.5 text-[#F1F5F9]"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {zipPageItems.map((z: ZipCadPack) => (
              <div key={z.zipId} className="flex flex-col rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-4">
                <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span className="rounded bg-[#141B5E] px-1.5 py-0.5 text-[#E2E8F0]">{z.categoryLabel}</span>
                  <span className="font-mono">{formatFileSize(z.sizeBytes)}</span>
                </div>
                <h4 className="mt-2 line-clamp-2 text-sm font-semibold text-[#F1F5F9]" title={z.name}>
                  {z.name}
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] text-[#4FC3F7]">
                  {Object.entries(z.formatBreakdown).map(([ext, n]) => (
                    <span key={ext} className="rounded bg-[#1FA9E8]/10 px-1.5 py-0.5">
                      {ext.toUpperCase().replace('.', '')} × {n}
                    </span>
                  ))}
                </div>
                <div className="mt-2 space-y-0.5 text-[11px] text-[#7E8BA8]">
                  {z.sampleFiles.slice(0, 3).map((s, i) => (
                    <div key={i} className="truncate" title={s}>
                      · {s}
                    </div>
                  ))}
                </div>
                <div className="mt-3 border-t border-[#1E285E] pt-2.5 text-xs">
                  <button
                    onClick={() => copyPath(z.zipPath, `zip-${z.zipId}`)}
                    className="inline-flex items-center gap-1 text-[#4FC3F7] hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    {copied === `zip-${z.zipId}` ? '已复制压缩包路径' : '复制压缩包完整路径'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>
              共 {zipFiltered.length} 个压缩零件包，第 {zipPageSafe}/{zipTotalPages} 页
            </span>
            <div className="flex gap-2">
              <button
                disabled={zipPageSafe <= 1}
                onClick={() => setZipPage((p) => Math.max(1, p - 1))}
                className="rounded border border-[#2A3880] px-3 py-1 disabled:opacity-40"
              >
                上一页
              </button>
              <button
                disabled={zipPageSafe >= zipTotalPages}
                onClick={() => setZipPage((p) => Math.min(zipTotalPages, p + 1))}
                className="rounded border border-[#2A3880] px-3 py-1 disabled:opacity-40"
              >
                下一页
              </button>
            </div>
          </div>
        </div>
      )}

      {data && activeSub === 'cqupt' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-xs text-zinc-400">
            重庆邮电大学 HXC 战队开源模型库（CQUPT_Mechanical_Library_V4）。预览图取自 HXC 原帖分类展示与本地说明图，仅作识别参考；模型与实物可能存在差异，请以官方二维图/实物为准。
          </div>
          <div className="flex flex-wrap gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-xs">
            <select
              value={cquptCategory}
              onChange={(e) => setCquptCategory(e.target.value)}
              className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-zinc-200"
            >
              <option value="">全部类别</option>
              {cquptCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              value={cquptKeyword}
              onChange={(e) => setCquptKeyword(e.target.value)}
              placeholder="搜索名称 / 型号 / 规格（如 角码、HGH、M3508、气动接头）"
              className="min-w-[260px] flex-1 rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-zinc-100"
            />
            <span className="self-center text-zinc-400">
              共 <span className="font-mono text-cyan-300">{cquptFiltered.length}</span> 个族 /{' '}
              <span className="font-mono text-cyan-300">{cquptFiltered.reduce((s, f) => s + f.partCount, 0)}</span> 个模型
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {cquptFiltered.map((fam: PartFamily) => (
              <div key={fam.familyId} className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
                <div className="relative flex h-44 items-center justify-center bg-white">
                  {fam.previewUrl ? (
                    <img
                      src={fam.previewUrl}
                      alt={fam.previewAlt || fam.displayTitle || fam.title}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  ) : (
                    <span className="text-xs text-zinc-500">无预览图</span>
                  )}
                  <span className="absolute bottom-1 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">分类预览</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="text-[11px] text-zinc-500">{fam.partGroupLabel}</div>
                  <h4 className="mt-1 text-sm font-semibold leading-snug text-zinc-100" title={fam.displayTitle || fam.title}>
                    {fam.displayTitle || fam.title}
                  </h4>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {fam.specTokens.slice(0, 4).map((t) => (
                      <span key={t} className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 text-[11px] text-zinc-400">
                    {fam.partCount} 个规格 · {formatFileSize(fam.totalSizeBytes)}
                  </div>
                  <div className="mt-2 space-y-1 border-t border-zinc-800 pt-2 text-[11px]">
                    {fam.items.slice(0, 4).map((it) => (
                      <div key={it.id} className="flex items-center gap-2 rounded bg-zinc-950/70 px-2 py-1">
                        {it.previewUrl ? (
                          <img
                            src={it.previewUrl}
                            alt={it.displayName || it.name}
                            className="h-8 w-11 shrink-0 rounded border border-zinc-800 bg-white object-contain"
                            loading="lazy"
                          />
                        ) : fam.previewUrl ? (
                          <img
                            src={fam.previewUrl}
                            alt={fam.displayTitle || fam.title}
                            className="h-8 w-11 shrink-0 rounded border border-zinc-800 bg-white object-contain opacity-80"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-8 w-11 shrink-0 items-center justify-center rounded border border-zinc-800 bg-zinc-900">
                            <Box className="h-3.5 w-3.5 text-zinc-600" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-zinc-300" title={it.fileName}>
                            {it.displayName || it.name}
                          </div>
                          {it.libraryRelPath && (
                            <div className="truncate text-[10px] text-zinc-500" title={it.libraryRelPath}>
                              {it.locationLabel || it.libraryRelPath}
                            </div>
                          )}
                        </div>
                        <a href={it.downloadUrl} download className="shrink-0 text-cyan-300 hover:underline">
                          下载
                        </a>
                      </div>
                    ))}
                    {(fam.items.length > 4 || fam.partCount > fam.items.length) && (
                      <button
                        onClick={() => setCquptDetail(fam)}
                        className="mt-1 text-[10px] text-cyan-300 hover:underline"
                      >
                        查看全部 {fam.partCount} 个规格与位置 →
                      </button>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-800 pt-2.5 text-xs">
                    <button
                      onClick={() => copyPath(fam.sourceDir, `cq-${fam.familyId}`)}
                      className="inline-flex items-center gap-1 text-zinc-300 hover:text-cyan-200"
                      title={fam.sourceDir}
                    >
                      {copied === `cq-${fam.familyId}` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      {copied === `cq-${fam.familyId}` ? '已复制源目录' : '复制源目录'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {cquptFiltered.length === 0 && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-6 text-center text-xs text-zinc-400">
              没有匹配的重邮零件族
            </div>
          )}
        </div>
      )}

      {cquptDetail && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setCquptDetail(null)}>
          <div
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-800 p-4">
              <div className="min-w-0">
                <div className="text-[11px] text-zinc-500">{cquptDetail.partGroupLabel}</div>
                <h3 className="truncate text-base font-semibold text-zinc-100">{cquptDetail.displayTitle || cquptDetail.title}</h3>
                <div className="mt-1 truncate font-mono text-[10px] text-zinc-500" title={cquptDetail.sourceDir}>
                  源目录：{cquptDetail.sourceDir}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => copyPath(cquptDetail.sourceDir, `cqd-${cquptDetail.familyId}`)}
                  className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2 py-1 text-[11px] text-zinc-300 hover:border-cyan-500/60"
                >
                  {copied === `cqd-${cquptDetail.familyId}` ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  复制目录
                </button>
                <button onClick={() => setCquptDetail(null)} className="rounded border border-zinc-700 px-2 py-1 text-[11px] text-zinc-300 hover:border-cyan-500/60">
                  关闭
                </button>
              </div>
            </div>
            <div className="overflow-y-auto p-4">
              <div className="mb-3 text-[11px] text-zinc-400">
                共 {cquptDetail.partCount} 个规格，以下展示索引内 {cquptDetail.items.length} 个；缩略图来自 SolidWorks 内嵌预览，位置为库内相对路径。
              </div>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {cquptDetail.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-2">
                    {it.previewUrl ? (
                      <img
                        src={it.previewUrl}
                        alt={it.displayName || it.name}
                        className="h-16 w-24 shrink-0 rounded border border-zinc-800 bg-white object-contain"
                        loading="lazy"
                      />
                    ) : cquptDetail.previewUrl ? (
                      <img
                        src={cquptDetail.previewUrl}
                        alt={cquptDetail.displayTitle || cquptDetail.title}
                        className="h-16 w-24 shrink-0 rounded border border-zinc-800 bg-white object-contain opacity-80"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded border border-zinc-800 bg-zinc-900">
                        <Box className="h-5 w-5 text-zinc-600" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-zinc-200" title={it.fileName}>
                        {it.displayName || it.name}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-500" title={it.libraryRelPath || it.localPath}>
                        {it.locationLabel || it.libraryRelPath || it.fileName}
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-[10px] text-zinc-500">
                        <span>{formatFileSize(it.sizeBytes)}</span>
                        <button onClick={() => copyPath(it.localPath, `cqi-${it.id}`)} className="text-zinc-400 hover:text-cyan-300">
                          {copied === `cqi-${it.id}` ? '已复制路径' : '复制路径'}
                        </button>
                        <a href={it.downloadUrl} download className="text-cyan-300 hover:underline">
                          下载
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {data && activeSub === 'teams' && (
        <div className="space-y-4">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-xs text-zinc-400">
            各战队开源机械图纸与参考模型（电子科大、四川大学、河北科技大学、南京理工、FRC 等），按队伍分组统计 CAD 文件数量；本机路径可直接复制后用 SolidWorks 打开。
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['队伍/来源数', teamNames.length],
              ['模型条目数', data.summary.teamModelCount ?? (data.teamModels || []).length],
              ['可索引 CAD 文件', (data.summary.teamModelCadFileCount ?? 0).toLocaleString()],
              ['标准件库数量', Object.keys(data.summary.byLibrary || {}).length],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                <div className="text-xs text-zinc-400">{k}</div>
                <div className="mt-1 font-mono text-lg font-semibold text-zinc-100">{v}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-xs">
            <select
              value={teamFilter}
              onChange={(e) => setTeamFilter(e.target.value)}
              className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-zinc-200"
            >
              <option value="">全部队伍/来源</option>
              {teamNames.map((t) => (
                <option key={t} value={t}>
                  {t}（{data.summary.byTeam?.[t] || 0}）
                </option>
              ))}
            </select>
            <input
              value={teamKeyword}
              onChange={(e) => setTeamKeyword(e.target.value)}
              placeholder="搜索队伍 / 图纸名 / 样例文件（如 电子科大、大象、FRC、舵轮）"
              className="min-w-[260px] flex-1 rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-zinc-100"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {teamFiltered.map((t: TeamModel) => (
              <div key={t.sourcePath} className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-zinc-200">{t.team}</span>
                  <span className="font-mono">
                    {t.kind === 'dir' ? '目录' : t.kind.toUpperCase()} · {formatFileSize(t.totalBytes)}
                  </span>
                </div>
                <h4 className="mt-2 line-clamp-2 text-sm font-semibold text-zinc-100" title={t.title}>
                  {t.title}
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px] text-cyan-200">
                  {Object.entries(t.formatBreakdown).map(([ext, n]) => (
                    <span key={ext} className="rounded bg-cyan-500/10 px-1.5 py-0.5">
                      {ext.toUpperCase().replace('.', '')} × {n}
                    </span>
                  ))}
                  {t.packCount > 0 && (
                    <span className="rounded bg-cyan-500/10 px-1.5 py-0.5">压缩包 × {t.packCount}</span>
                  )}
                </div>
                <div className="mt-2 space-y-0.5 text-[11px] text-zinc-500">
                  {t.sampleFiles.slice(0, 4).map((s, i) => (
                    <div key={i} className="truncate" title={s}>
                      · {s}
                    </div>
                  ))}
                </div>
                <div className="mt-2 truncate text-[10px] text-zinc-600" title={t.sourcePath}>
                  {t.sourcePath}
                </div>
                <div className="mt-3 border-t border-zinc-800 pt-2.5 text-xs">
                  <button
                    onClick={() => copyPath(t.sourcePath, `team-${t.sourcePath}`)}
                    className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    {copied === `team-${t.sourcePath}` ? '已复制模型路径' : '复制模型路径（SolidWorks 直接打开）'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          {teamFiltered.length === 0 && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-6 text-center text-xs text-zinc-400">
              没有匹配的队伍模型条目
            </div>
          )}
        </div>
      )}
    </div>
  )
}
