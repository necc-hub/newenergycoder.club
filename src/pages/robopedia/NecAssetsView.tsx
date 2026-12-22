import { Fragment, useMemo, useState } from 'react'
import { Box, Boxes, Cpu, FileCheck2, FlaskConical, Layers, Link2, ShoppingBag } from 'lucide-react'
import { GROUP_LABELS, type CatalogPart, type ProcurementGroup, type StepCatalogItem, type TaobaoDataset } from '@/lib/robopedia'
import { GROUP_BADGE, PartSpecsPanel, ProductImage, formatCny } from './shared'

export default function NecAssetsView({
  dataset,
  onModelPart,
  steps = [],
  onOpenSteps,
}: {
  dataset: TaobaoDataset
  onModelPart: (part: CatalogPart, overridePriceCny?: number) => void
  steps?: StepCatalogItem[]
  onOpenSteps?: (opts: { assetId?: string; partId?: string; keyword?: string }) => void
}) {
  const [group, setGroup] = useState<ProcurementGroup | 'all'>('all')
  const [keyword, setKeyword] = useState('')
  const [activeImageIdx, setActiveImageIdx] = useState<Record<string, number>>({})
  const [expandedCatalog, setExpandedCatalog] = useState<Record<string, boolean>>({})
  const [expandedDiscountKey, setExpandedDiscountKey] = useState<string | null>(null)

  const assets = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return dataset.necAssets.filter((a) => {
      if (group !== 'all' && a.group !== group) return false
      if (kw) {
        const hay = [a.name, a.model, a.description, a.categoryLabel, ...a.params.map((p) => `${p.label} ${p.value}`)]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
  }, [dataset.necAssets, group, keyword])

  const summaryStats = useMemo(() => {
    const withOrders = dataset.necAssets.filter((a) => a.ownedEvidence.orderCount > 0).length
    const withNonOrder = dataset.necAssets.filter((a) => a.nonOrderEvidence).length
    const withCatalog = dataset.necAssets.filter((a) => a.catalogPart).length
    return { total: dataset.necAssets.length, withOrders, withNonOrder, withCatalog }
  }, [dataset.necAssets])

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs leading-relaxed text-emerald-100/90">
        <div className="font-semibold text-emerald-200">NEC 自有数据增强说明</div>
        <p className="mt-1 text-emerald-100/80">
          本页把 NEC 本地一手资料（dm-mc02 板卡参数原图与说明书、竞赛电机/电调档案、留形科技 Odin1 教育合作协议、官网项目库技术与实拍图）与淘宝真实订单交叉关联：
          展示 NEC 自有设备的技术参数，同时附上真实采购次数、累计件数、实际成交均价，以及协议优惠价/发票价与 RoboWiki 目录参考价的对比。
          非淘宝来源（协议采购、发票记录）单独标注，绝不计入淘宝复购次数。
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['自有设备/平台档案', `${summaryStats.total} 项`],
          ['关联到淘宝有效订单', `${summaryStats.withOrders} 项`],
          ['带协议/发票价格凭证', `${summaryStats.withNonOrder} 项`],
          ['已挂接目录参数部件', `${summaryStats.withCatalog} 项`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
            <div className="text-xs text-zinc-400">{k}</div>
            <div className="mt-1 font-mono text-xl font-semibold text-zinc-100">{v}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['all', 'mechanical', 'hardware', 'embedded', 'vision', 'equipment'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                group === g ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {g === 'all' ? '全部自有资产' : GROUP_LABELS[g]}
            </button>
          ))}
        </div>
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜索型号 / 参数关键词（如 CANFD、BMI088、24V）"
          className="w-full max-w-xs rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {assets.map((asset) => {
          const imgIdx = activeImageIdx[asset.id] || 0
          const gallery = asset.images || []
          const cover = gallery[imgIdx] || asset.coverImage || asset.ownedEvidence.sampleImage
          const paidRef = asset.nonOrderEvidence?.unitPriceCny ?? asset.ownedEvidence.avgUnitPriceCny ?? null
          return (
            <div key={asset.id} className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
              {cover ? (
                <div className="relative border-b border-zinc-800 bg-zinc-950 p-3">
                  <ProductImage
                    localSrc={cover}
                    remoteSrc={null}
                    alt={asset.name}
                    className="mx-auto h-44 w-full rounded-md object-contain"
                  />
                  {gallery.length > 1 && (
                    <div className="mt-2 flex justify-center gap-2">
                      {gallery.map((g, i) => (
                        <button
                          key={g}
                          onClick={() => setActiveImageIdx({ ...activeImageIdx, [asset.id]: i })}
                          className={`rounded px-2 py-0.5 text-[10px] ${
                            i === imgIdx ? 'bg-cyan-500/20 text-cyan-200' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {i === 0 ? '实物图' : i === 1 ? '参数原图' : `图 ${i + 1}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative flex h-44 flex-col items-center justify-center border-b border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-950 to-cyan-950/20 p-4">
                  <Cpu className="mb-2 h-9 w-9 text-cyan-400/60" />
                  <div className="font-mono text-lg font-bold tracking-wider text-zinc-100">{asset.model}</div>
                  <div className="mt-1 font-mono text-[11px] text-cyan-300/80">{asset.params.slice(0, 2).map((p) => p.value.split('（')[0]).join(' · ')}</div>
                </div>
              )}

              <div className="flex flex-1 flex-col p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] ${GROUP_BADGE[asset.group]}`}>
                    {GROUP_LABELS[asset.group]}
                  </span>
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300">{asset.sourceType}</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-zinc-100">{asset.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{asset.description}</p>

                {asset.nonOrderEvidence && (
                  <div className="mt-3 rounded-md border border-purple-500/30 bg-purple-500/5 p-2.5 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-purple-200">
                      <FileCheck2 className="h-3.5 w-3.5" /> {asset.nonOrderEvidence.channelNote}
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-purple-100/90">
                      <span>数量：{asset.nonOrderEvidence.quantity} 台</span>
                      <span>单价：{formatCny(asset.nonOrderEvidence.unitPriceCny)}</span>
                      {asset.nonOrderEvidence.listPriceCny && (
                        <span className="text-zinc-400 line-through">目录价 {formatCny(asset.nonOrderEvidence.listPriceCny)}</span>
                      )}
                      {asset.nonOrderEvidence.discountLabel && (
                        <span className="text-emerald-300">{asset.nonOrderEvidence.discountLabel}</span>
                      )}
                    </div>
                  </div>
                )}

                {asset.ownedEvidence.orderCount > 0 && (
                  <div className="mt-3 rounded-md border border-cyan-500/20 bg-cyan-500/5 p-2.5 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-cyan-200">
                      <ShoppingBag className="h-3.5 w-3.5" /> 淘宝有效订单交叉核对
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-zinc-200">
                      <span>购买 {asset.ownedEvidence.orderCount} 单 / 复购 {asset.ownedEvidence.repurchaseCount} 次</span>
                      <span>累计 {asset.ownedEvidence.quantity} 件</span>
                      <span>实付均价 {formatCny(asset.ownedEvidence.avgUnitPriceCny)}</span>
                      <span className="text-zinc-400">最近 {asset.ownedEvidence.lastOrderDay}</span>
                    </div>
                    {asset.ownedEvidence.topShops.length > 0 && (
                      <div className="mt-1.5 text-[11px] text-zinc-400">
                        供应商：{asset.ownedEvidence.topShops.join('、')}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-3 flex-1 rounded-md border border-zinc-800 bg-zinc-950/70 p-2.5">
                  <div className="mb-1.5 text-[11px] font-medium text-zinc-400">设备参数（本地档案口径）</div>
                  <div className="space-y-1 text-xs">
                    {asset.params.map((p) => (
                      <div key={p.label} className="flex gap-2">
                        <span className="w-24 shrink-0 text-zinc-500">{p.label}</span>
                        <span className="text-zinc-200">{p.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  {asset.catalogPart && (
                    <>
                      <button
                        onClick={() => setExpandedCatalog({ ...expandedCatalog, [asset.id]: !expandedCatalog[asset.id] })}
                        className="inline-flex items-center gap-1 rounded border border-cyan-500/40 px-2.5 py-1.5 text-cyan-200 hover:bg-cyan-500/10"
                      >
                        <Link2 className="h-3 w-3" /> {expandedCatalog[asset.id] ? '收起参数对比' : '目录参数与价格对比'}
                      </button>
                      {asset.catalogPart.category === 'actuator' && (
                        <button
                          onClick={() =>
                            onModelPart(asset.catalogPart!, asset.ownedEvidence.avgUnitPriceCny || undefined)
                          }
                          className="inline-flex items-center gap-1 rounded bg-cyan-500/20 px-2.5 py-1.5 text-cyan-100 hover:bg-cyan-500/30"
                        >
                          <Layers className="h-3 w-3" />
                          用于建模{asset.ownedEvidence.avgUnitPriceCny ? `（实付均价 ${formatCny(asset.ownedEvidence.avgUnitPriceCny)}）` : ''}
                        </button>
                      )}
                    </>
                  )}
                </div>

                {expandedCatalog[asset.id] && asset.catalogPart && (
                  <div className="mt-3">
                    <PartSpecsPanel
                      part={asset.catalogPart}
                      paidUnitPrice={paidRef}
                      onModelPart={
                        asset.catalogPart.category === 'actuator'
                          ? (p) => onModelPart(p, asset.ownedEvidence.avgUnitPriceCny || undefined)
                          : undefined
                      }
                    />
                  </div>
                )}

                {onOpenSteps && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {(() => {
                      const rel = steps.filter((st) => st.relatedAssetIds.includes(asset.id))
                      return (
                        <button
                          onClick={() =>
                            onOpenSteps(
                              rel.length
                                ? { assetId: asset.id }
                                : { keyword: asset.model.split(' ')[0] },
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1.5 text-zinc-300 hover:border-cyan-500 hover:text-cyan-200"
                        >
                          <Box className="h-3 w-3" />
                          {rel.length > 0 ? `查看相关 STEP 模型 (${rel.length})` : '搜索相关 STEP 模型'}
                        </button>
                      )
                    })()}
                  </div>
                )}

                <p className="mt-3 text-[10px] leading-relaxed text-zinc-500">来源：{asset.sourceRef}</p>
              </div>
            </div>
          )
        })}
      </div>

      {dataset.educationDiscounts && dataset.educationDiscounts.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Boxes className="h-5 w-5 text-cyan-400" />
              <h3 className="text-base font-semibold text-zinc-100">NEC 官方教育优惠价格与采购额度（本地折扣清单补齐）</h3>
            </div>
            <span className="text-xs text-zinc-500">来源：RC 2025物资折扣清单 + 26ROBOCON电控教育优惠采购清单</span>
          </div>
          <div className="mt-4 overflow-x-auto rounded-md border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-2 font-medium">物资名称</th>
                  <th className="px-3 py-2 font-medium">分类</th>
                  <th className="px-3 py-2 font-medium">市场销售参考价</th>
                  <th className="px-3 py-2 font-medium">教育优惠价</th>
                  <th className="px-3 py-2 font-medium">优惠幅度</th>
                  <th className="px-3 py-2 font-medium">数量额度</th>
                  <th className="px-3 py-2 font-medium">计划/已列数量</th>
                  <th className="px-3 py-2 font-medium">目录参数</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {dataset.educationDiscounts.map((r, idx) => (
                  <Fragment key={`${r.name}-${idx}`}>
                    <tr className="hover:bg-zinc-800/30">
                      <td className="px-3 py-2 font-medium text-zinc-100">
                        {r.name}
                        {r.note && <span className="ml-1.5 rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] text-red-300">{r.note}</span>}
                        <div className="mt-0.5 text-[10px] font-normal text-zinc-500">{r.sourceLabel}</div>
                      </td>
                      <td className="px-3 py-2 text-zinc-400">{r.category || '-'}</td>
                      <td className="px-3 py-2 font-mono text-zinc-300">{r.marketPriceCny !== null ? formatCny(r.marketPriceCny) : '未列'}</td>
                      <td className="px-3 py-2 font-mono font-semibold text-emerald-300">{r.eduPriceCny !== null ? formatCny(r.eduPriceCny) : '-'}</td>
                      <td className="px-3 py-2 font-mono">
                        {r.discountOffPct !== null ? (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">-{r.discountOffPct}%</span>
                        ) : (
                          <span className="text-zinc-500">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-zinc-200">{r.quotaText || '-'}</td>
                      <td className="px-3 py-2 font-mono text-zinc-200">{r.plannedQty !== null ? r.plannedQty : '-'}</td>
                      <td className="px-3 py-2">
                        {r.matchedPart ? (
                          <button
                            onClick={() => setExpandedDiscountKey(expandedDiscountKey === `${idx}` ? null : `${idx}`)}
                            className="rounded border border-cyan-500/30 px-2 py-1 text-cyan-300 hover:bg-cyan-500/10"
                          >
                            {expandedDiscountKey === `${idx}` ? '收起参数' : '参数比价'}
                          </button>
                        ) : (
                          <span className="text-zinc-600">未匹配</span>
                        )}
                      </td>
                    </tr>
                    {expandedDiscountKey === `${idx}` && r.matchedPart && (
                      <tr className="bg-zinc-950/70">
                        <td colSpan={8} className="p-3">
                          <PartSpecsPanel
                            part={r.matchedPart}
                            paidUnitPrice={r.eduPriceCny}
                            onModelPart={r.matchedPart.category === 'actuator' ? (p) => onModelPart(p, r.eduPriceCny || undefined) : undefined}
                            compact
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {dataset.labEquipment.items.length > 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-cyan-400" />
              <h3 className="text-base font-semibold text-zinc-100">25 平实验室设备配置单（NEC 本地实验装备台账）</h3>
            </div>
            <span className="text-xs text-zinc-500">来源：{dataset.labEquipment.sourceRef} · 参考价口径（非订单实付）</span>
          </div>
          <div className="mt-4 overflow-x-auto rounded-md border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-2 font-medium">序号</th>
                  <th className="px-3 py-2 font-medium">品名</th>
                  <th className="px-3 py-2 font-medium">型号 / 规格</th>
                  <th className="px-3 py-2 font-medium">配置数量</th>
                  <th className="px-3 py-2 font-medium">参考单价 (元)</th>
                  <th className="px-3 py-2 font-medium">小计 (元)</th>
                  <th className="px-3 py-2 font-medium">说明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {dataset.labEquipment.items.map((it) => (
                  <tr key={it.seq} className="hover:bg-zinc-800/30">
                    <td className="px-3 py-2 font-mono text-zinc-500">{it.seq}</td>
                    <td className="px-3 py-2 font-medium text-zinc-100">{it.name}</td>
                    <td className="max-w-xs px-3 py-2 text-zinc-300">{it.spec || '-'}</td>
                    <td className="px-3 py-2 font-mono text-zinc-200">{it.qty || '-'}</td>
                    <td className="px-3 py-2 font-mono text-zinc-200">{it.refPrice || '-'}</td>
                    <td className="px-3 py-2 font-mono text-zinc-300">{it.subtotal || '-'}</td>
                    <td className="max-w-sm px-3 py-2 text-zinc-500">{it.note || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-500">
            <Boxes className="h-3.5 w-3.5" /> 配置单备注：焊台按顶配 T300B 双通道（C115/C210/C245/T12 兼容）计；3D 打印机为 Ender-3 V3 Mega（420×420×420mm）。
          </div>
        </div>
      )}
    </div>
  )
}
