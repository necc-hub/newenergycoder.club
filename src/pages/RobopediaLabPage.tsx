import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Bot,
  Boxes,
  CheckCircle2,
  Copy,
  Cpu,
  Database,
  Download,
  Layers,
  Scale,
  SlidersHorizontal,
  Store,
  Wallet,
  XCircle,
} from 'lucide-react'
import SEO from '@/components/SEO'
import {
  actuatorBus,
  buildBomCsv,
  buildMjcf,
  buildParametricModel,
  selectActuators,
  type ActuatorSelectionCriteria,
  type CandidateEvaluation,
  type CatalogPart,
  type StepCatalogResponse,
  type TaobaoDataset,
  type VoltageClass,
} from '@/lib/robopedia'
import SupplierBoardView from './robopedia/SupplierBoardView'
import NecAssetsView from './robopedia/NecAssetsView'
import PurchaseLinesView from './robopedia/PurchaseLinesView'
import StepLibraryView from './robopedia/StepLibraryView'
import CatalogExplorerView from './robopedia/CatalogExplorerView'
import ModelsAndPartsHubView, { type HubSubTab } from './robopedia/ModelsAndPartsHubView'
import ComponentRegistryView from './robopedia/ComponentRegistryView'
import WechatPaymentView from './robopedia/WechatPaymentView'

type WorkbenchMode = 'suppliers' | 'wechat' | 'assets' | 'purchases' | 'steps' | 'registry' | 'selection'

interface StatusInfo {
  dataVersion: string
  semanticsVersion: string
  counts: Record<string, number>
  dbPath: string
  license: string
}

const fieldClass =
  'w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none'

const labelClass = 'block text-xs text-zinc-400 mb-1'

function toNumOrUndef(s: string): number | undefined {
  if (s.trim() === '') return undefined
  const n = Number(s)
  return Number.isFinite(n) ? n : undefined
}

function statusBadge(status: string) {
  const map: Record<string, string> = {
    pass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    warn: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    unknown: 'bg-amber-500/10 text-amber-200/80 border-amber-500/20',
    fail: 'bg-red-500/15 text-red-300 border-red-500/30',
  }
  const labelMap: Record<string, string> = { pass: '通过', warn: '提醒', unknown: '待确认', fail: '不通过' }
  return (
    <span className={`inline-block rounded border px-1.5 py-0.5 text-[11px] ${map[status] || map.unknown}`}>
      {labelMap[status] || status}
    </span>
  )
}

function verdictTag(v: CandidateEvaluation['verdict']) {
  if (v === 'pass') return <span className="text-emerald-400 text-xs font-medium">推荐</span>
  if (v === 'conditional') return <span className="text-amber-300 text-xs font-medium">待复核</span>
  return <span className="text-red-400 text-xs">排除</span>
}

export default function RobopediaLabPage() {
  const [mode, setMode] = useState<WorkbenchMode>('suppliers')
  const [taobaoDataset, setTaobaoDataset] = useState<TaobaoDataset | null>(null)
  const [taobaoLoading, setTaobaoLoading] = useState(true)
  const [taobaoError, setTaobaoError] = useState<string | null>(null)
  const [customModelPart, setCustomModelPart] = useState<CatalogPart | null>(null)
  const [stepsCatalog, setStepsCatalog] = useState<StepCatalogResponse | null>(null)
  const [stepsLoading, setStepsLoading] = useState(true)
  const [stepsError, setStepsError] = useState<string | null>(null)
  const [stepAssetFilter, setStepAssetFilter] = useState<string | null>(null)
  const [stepPartFilter, setStepPartFilter] = useState<string | null>(null)
  const [stepReloadTick, setStepReloadTick] = useState(0)

  const [status, setStatus] = useState<StatusInfo | null>(null)
  const [parts, setParts] = useState<CatalogPart[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [voltageClass, setVoltageClass] = useState<VoltageClass>(24)
  const [requiredBus, setRequiredBus] = useState('')
  const [minSourceTier, setMinSourceTier] = useState<'A' | 'B'>('B')
  const [minRated, setMinRated] = useState('8')
  const [minPeak, setMinPeak] = useState('20')
  const [maxPrice, setMaxPrice] = useState('')
  const [qty, setQty] = useState('12')
  const [budget, setBudget] = useState('')
  const [keyword, setKeyword] = useState('')
  const [tab, setTab] = useState<'pass' | 'conditional' | 'reject'>('pass')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [chosenId, setChosenId] = useState<string | null>(null)

  const [preset, setPreset] = useState<'quad' | 'arm'>('quad')
  const [baseMass, setBaseMass] = useState('4.5')
  const [linkLength, setLinkLength] = useState('0.2')
  const [linkMass, setLinkMass] = useState('0.15')
  const [reqRated, setReqRated] = useState('8')
  const [reqPeak, setReqPeak] = useState('20')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([
      fetch('/__robopedia/status').then(async (r) => ({ ok: r.ok, body: await r.json() })),
      fetch('/__robopedia/parts').then(async (r) => ({ ok: r.ok, body: await r.json() })),
    ])
      .then(([s, p]) => {
        if (!alive) return
        if (!s.ok || !s.body.ok || !p.ok || !Array.isArray(p.body)) {
          setError(s.body?.message || p.body?.message || '本地快照接口不可用')
        } else {
          setStatus(s.body)
          setParts(p.body)
        }
      })
      .catch((e) => {
        if (alive) setError(`加载失败：${String(e)}`)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    fetch('/__robopedia/taobao-suppliers')
      .then(async (r) => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!alive) return
        if (!ok || body?.summary == null) {
          setTaobaoError(body?.message || '本地淘宝供应商数据集接口不可用')
        } else {
          setTaobaoDataset(body as TaobaoDataset)
        }
      })
      .catch((e) => {
        if (alive) setTaobaoError(`加载供应商数据失败：${String(e)}`)
      })
      .finally(() => {
        if (alive) setTaobaoLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true
    setStepsLoading(true)
    setStepsError(null)
    fetch('/__robopedia/steps')
      .then(async (r) => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!alive) return
        if (!ok || !body?.summary) {
          setStepsError(body?.message || 'STEP 模型索引接口不可用')
        } else {
          setStepsCatalog(body as StepCatalogResponse)
        }
      })
      .catch((e) => {
        if (alive) setStepsError(`加载 STEP 索引失败：${String(e)}`)
      })
      .finally(() => {
        if (alive) setStepsLoading(false)
      })
    return () => {
      alive = false
    }
  }, [stepReloadTick])

  const criteria = useMemo<ActuatorSelectionCriteria>(() => {
    const bus = requiredBus || undefined
    return {
      categories: ['actuator'],
      voltageClass,
      minSourceTier,
      ...(bus ? { requiredBus: bus as ActuatorSelectionCriteria['requiredBus'] } : {}),
      minRatedTorqueNm: toNumOrUndef(minRated),
      minPeakTorqueNm: toNumOrUndef(minPeak),
      maxUnitPriceCny: toNumOrUndef(maxPrice),
      qty: toNumOrUndef(qty) || 1,
      budgetCny: toNumOrUndef(budget),
    }
  }, [voltageClass, requiredBus, minSourceTier, minRated, minPeak, maxPrice, qty, budget])

  const result = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    const pool = kw
      ? parts.filter((p) =>
          [p.id, p.model, p.vendor, p.title].some((v) => String(v ?? '').toLowerCase().includes(kw)),
        )
      : parts
    return selectActuators(pool, criteria)
  }, [parts, keyword, criteria])

  const activeRows = tab === 'pass' ? result.recommended : tab === 'conditional' ? result.conditional : result.rejected

  const modelPart = useMemo(() => {
    if (customModelPart) return customModelPart
    if (chosenId) {
      const found = parts.find((p) => p.id === chosenId)
      if (found) return found
    }
    return result.recommended[0]?.part ?? result.conditional[0]?.part ?? null
  }, [customModelPart, chosenId, parts, result])

  const parametric = useMemo(() => {
    if (!modelPart) return null
    const count = preset === 'quad' ? 12 : 6
    const bm = toNumOrUndef(baseMass) ?? 4.5
    const ll = toNumOrUndef(linkLength) ?? 0.2
    const lm = toNumOrUndef(linkMass) ?? 0.15
    const rr = toNumOrUndef(reqRated)
    const rp = toNumOrUndef(reqPeak)
    return buildParametricModel({
      modelName: `NEC-${preset === 'quad' ? 'Quad' : 'Arm'}-Lab`,
      type: preset === 'quad' ? 'quadruped' : 'arm',
      baseMassKg: bm,
      modules: Array.from({ length: count }, (_, i) => ({
        name: preset === 'quad' ? `J${String(i + 1).padStart(2, '0')}` : `Arm_J${i + 1}`,
        axis: i % 2 === 0 ? 'y' : 'x',
        linkLengthM: preset === 'quad' && i % 3 === 0 ? 0.04 : ll,
        linkRadiusM: 0.025,
        linkMassKg: lm,
        rangeRad: [-1.8, 1.8] as [number, number],
        actuator: modelPart,
        ...(rr !== undefined ? { requiredRatedTorqueNm: rr } : {}),
        ...(rp !== undefined ? { requiredPeakTorqueNm: rp } : {}),
      })),
    })
  }, [modelPart, preset, baseMass, linkLength, linkMass, reqRated, reqPeak])

  const mjcfXml = useMemo(() => (parametric ? buildMjcf(parametric) : ''), [parametric])

  const downloadXml = () => {
    const blob = new Blob([mjcfXml], { type: 'application/xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${parametric?.params.modelName || 'robopedia'}.mjcf.xml`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleModelPart = (part: CatalogPart, overridePriceCny?: number) => {
    setCustomModelPart(
      overridePriceCny !== undefined && overridePriceCny !== null
        ? { ...part, price_cny: overridePriceCny }
        : part,
    )
    if (part.category === 'actuator') setChosenId(part.id)
    setMode('selection')
    setTimeout(() => {
      document.getElementById('robopedia-modeling-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
  }

  const [stepInitialKeyword, setStepInitialKeyword] = useState('')
  const [stepViewKey, setStepViewKey] = useState(0)
  const [modelsSubTab, setModelsSubTab] = useState<HubSubTab>('catalog')

  const handleOpenSteps = (opts: { assetId?: string; partId?: string; keyword?: string }) => {
    setStepAssetFilter(opts.assetId ?? null)
    setStepPartFilter(opts.partId ?? null)
    setStepInitialKeyword(opts.keyword ?? '')
    setModelsSubTab('step')
    setStepViewKey((k) => k + 1)
    setMode('steps')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const assetNameMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const a of taobaoDataset?.necAssets || []) m[a.id] = a.name
    return m
  }, [taobaoDataset?.necAssets])

  const isTaobaoMode = mode === 'suppliers' || mode === 'assets' || mode === 'purchases'
  const torqueIssues = parametric ? parametric.bodies.flatMap((b) => b.torqueIssues) : []

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <SEO title="RoboWiki 内部选型与建模工作台" description="NEC 内部 RoboWiki 选型标准、参数建模与 MJCF 本地预览。" noindex />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-cyan-300">
              <ArrowLeft className="h-3.5 w-3.5" /> 返回 NEC 官网首页
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              RoboWiki 选型建模与机器人供应商管理工作台
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              NEC 内部工程工具 · 本地淘宝机器人采购与复购分析 + NEC 自有设备参数 + 选型参数建模（生产构建不打包任何个人订单数据）
            </p>
          </div>
          {status && (
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-cyan-200">
                {status.dataVersion}
              </span>
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-zinc-300">
                semantics {status.semanticsVersion}
              </span>
              <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-purple-200">
                数据与整理层 {status.license}
              </span>
            </div>
          )}
        </div>

        <div className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-100/90">
          <div className="flex items-start gap-2">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="space-y-1.5">
              <p className="font-semibold text-amber-200">许可与使用边界（内部本地预览）</p>
              <p>
                上游事实性参数本身不主张版权，但整理口径与集合按 AGPL-3.0 授权；本工作台不加载上游产品图——选型与比价仅用目录参数，图片一律来自您本人淘宝订单的商品缩略图（本地缓存）与 NEC 自有设备/项目图片。引用请注明：
                <code className="ml-1 rounded bg-zinc-900 px-1.5 py-0.5 text-amber-100">
                  RoboWiki Data, {status?.dataVersion || 'data-v2026.12.8'}, https://github.com/RoboWiki/RoboWiki
                </code>
              </p>
              <p className="text-amber-200/80">
                所有淘宝订单、供应商备注与评分接口均为 Vite 开发态专用（仅本机 localStorage 保存备注/标签/评分）；选型仅作工程初筛，null 一律视为“未公布”而非 0。
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-1.5">
          {(
            [
              ['suppliers', Store, '供应商看板与管理'],
              ['wechat', Wallet, '微信与教育优惠'],
              ['assets', Cpu, 'NEC 自有设备与参数'],
              ['purchases', Boxes, '带图采购明细'],
              ['steps', Box, '模型与零件管理'],
              ['registry', Bot, 'AI 组件库'],
              ['selection', SlidersHorizontal, '选型标准与 MJCF 建模'],
            ] as const
          ).map(([key, Icon, label]) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition ${
                mode === key
                  ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-500/40'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        {mode === 'registry' && <ComponentRegistryView />}
        {mode === 'wechat' && <WechatPaymentView />}

        {mode === 'steps' && (
          <ModelsAndPartsHubView
            activeSub={modelsSubTab}
            onSubChange={setModelsSubTab}
            catalogSlot={
              <CatalogExplorerView
                parts={parts}
                steps={stepsCatalog?.items || []}
                lines={taobaoDataset?.lines || []}
                educationDiscounts={taobaoDataset?.educationDiscounts || []}
                onModelPart={handleModelPart}
              />
            }
            stepChildren={
              <StepLibraryView
                key={stepViewKey}
                catalog={stepsCatalog}
                loading={stepsLoading}
                error={stepsError}
                parts={parts}
                assetNames={assetNameMap}
                assetFilter={stepAssetFilter}
                onAssetFilterChange={setStepAssetFilter}
                partFilter={stepPartFilter}
                onPartFilterChange={setStepPartFilter}
                initialKeyword={stepInitialKeyword}
                onRefresh={() => setStepReloadTick((t) => t + 1)}
              />
            }
          />
        )}

        {isTaobaoMode && taobaoLoading && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-12 text-center text-zinc-400">
            正在从本地读取淘宝机器人供应商与采购数据集…
          </div>
        )}
        {isTaobaoMode && !taobaoLoading && (taobaoError || !taobaoDataset) && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6">
            <div className="flex items-center gap-2 font-semibold text-red-200">
              <XCircle className="h-5 w-5" /> 本地供应商数据集未就绪
            </div>
            <p className="mt-2 text-sm text-red-100/80">{taobaoError || '数据集为空'}</p>
            <pre className="mt-4 overflow-x-auto rounded bg-zinc-950 p-4 font-mono text-xs text-cyan-200">python scripts/robopedia/build_taobao_dataset.py</pre>
          </div>
        )}
        {isTaobaoMode && !taobaoLoading && taobaoDataset && (
          <>
            {mode === 'suppliers' && <SupplierBoardView dataset={taobaoDataset} onModelPart={handleModelPart} />}
            {mode === 'assets' && (
              <NecAssetsView
                dataset={taobaoDataset}
                onModelPart={handleModelPart}
                steps={stepsCatalog?.items || []}
                onOpenSteps={handleOpenSteps}
              />
            )}
            {mode === 'purchases' && <PurchaseLinesView dataset={taobaoDataset} onModelPart={handleModelPart} />}
          </>
        )}

        {mode === 'selection' && loading && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-12 text-center text-zinc-400">
            正在从本地开发接口读取快照数据…
          </div>
        )}

        {mode === 'selection' && !loading && error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6">
            <div className="flex items-center gap-2 font-semibold text-red-200">
              <XCircle className="h-5 w-5" /> 本地快照未就绪
            </div>
            <p className="mt-2 text-sm text-red-100/80">{error}</p>
            <pre className="mt-4 overflow-x-auto rounded bg-zinc-950 p-4 font-mono text-xs text-cyan-200">pnpm robopedia:sync{"\n"}pnpm dev --port 5199</pre>
          </div>
        )}

        {mode === 'selection' && !loading && !error && status && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                ['目录条目', status.counts.parts],
                ['整机方案', status.counts.robots],
                ['BOM 行数', status.counts.bom_lines],
                ['材料/工艺', status.counts.materials],
                ['本地渠道', status.counts.suppliers],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
                  <div className="text-xs text-zinc-400">{label}</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-zinc-100">{value}</div>
                </div>
              ))}
              <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-3">
                <div className="flex items-center gap-1.5 text-xs text-cyan-300">
                  <Database className="h-3.5 w-3.5" /> 选型候选池
                </div>
                <div className="mt-1 font-mono text-xl font-semibold text-cyan-100">{result.stats.poolSize}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 lg:col-span-4">
                <h2 className="mb-4 text-base font-semibold text-zinc-100">选型标准参数</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>母线电压档位</label>
                    <select className={fieldClass} value={voltageClass} onChange={(e) => setVoltageClass(Number(e.target.value) as VoltageClass)}>
                      <option value={12}>12 V (3S)</option>
                      <option value={24}>24 V (6S)</option>
                      <option value={48}>48 V (12S)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>通信总线</label>
                    <select className={fieldClass} value={requiredBus} onChange={(e) => setRequiredBus(e.target.value)}>
                      <option value="">不限</option>
                      <option value="can">CAN</option>
                      <option value="canfd">CANFD</option>
                      <option value="rs485">RS-485</option>
                      <option value="uart">TTL / UART</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>来源等级门槛</label>
                    <select className={fieldClass} value={minSourceTier} onChange={(e) => setMinSourceTier(e.target.value as 'A' | 'B')}>
                      <option value="B">A / B 级（排除 C）</option>
                      <option value="A">仅 A 级手册核对</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>关键词（型号/厂商/ID）</label>
                    <input className={fieldClass} value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="如 达妙 / 灵足" />
                  </div>
                  <div>
                    <label className={labelClass}>最小额定扭矩 (N·m)</label>
                    <input type="number" step="any" className={fieldClass} value={minRated} onChange={(e) => setMinRated(e.target.value)} placeholder="留空=不限" />
                  </div>
                  <div>
                    <label className={labelClass}>最小峰值扭矩 (N·m)</label>
                    <input type="number" step="any" className={fieldClass} value={minPeak} onChange={(e) => setMinPeak(e.target.value)} placeholder="留空=不限" />
                  </div>
                  <div>
                    <label className={labelClass}>单价上限 (¥)</label>
                    <input type="number" step="any" className={fieldClass} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="留空=不限" />
                  </div>
                  <div>
                    <label className={labelClass}>采购数量</label>
                    <input type="number" step="any" className={fieldClass} value={qty} onChange={(e) => setQty(e.target.value)} />
                  </div>
                  <div className="col-span-2">
                    <label className={labelClass}>总预算 (¥)</label>
                    <input type="number" step="any" className={fieldClass} value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="留空不校验总价预算；无报价记为待复核" />
                  </div>
                </div>

                <div className="mt-5 rounded-md border border-zinc-800 bg-zinc-950/80 p-3 text-xs leading-relaxed text-zinc-400">
                  <div className="mb-1 font-medium text-zinc-200">硬规则说明</div>
                  <p>· 严格推荐只含全部通过且无缺项的部件，缺失额定值或价格的进入「待复核」。</p>
                  <p>· C 级来源、电压档位冲突、总线冲突、扭矩不足直接进「排除」。</p>
                  <p>· CANFD 硬件可兼容 CAN 需求，反向不兼容。</p>
                </div>

                <div className="mt-4 text-xs text-zinc-500">
                  本地 SQLite 路径：<span className="font-mono text-zinc-400 break-all">{status.dbPath}</span>
                </div>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {(
                    [
                      ['pass', `严格推荐 (${result.stats.pass})`],
                      ['conditional', `待复核 (${result.stats.conditional})`],
                      ['reject', `已排除 (${result.stats.reject})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setTab(key)}
                      className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                        tab === key
                          ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                          : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {activeRows.length === 0 ? (
                  <div className="py-12 text-center text-sm text-zinc-500">当前分类无匹配结果，可适当放宽扭矩或价格条件。</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-zinc-800 text-zinc-400">
                          <th className="pb-2 pr-2 font-medium">型号 / 厂商</th>
                          <th className="pb-2 pr-2 font-medium">额定 / 峰值</th>
                          <th className="pb-2 pr-2 font-medium">电压 / 总线</th>
                          <th className="pb-2 pr-2 font-medium">价格</th>
                          <th className="pb-2 pr-2 font-medium">来源</th>
                          <th className="pb-2 font-medium">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60">
                        {activeRows.slice(0, 80).map((ev) => {
                          const expanded = expandedId === ev.part.id
                          return [
                            <tr key={ev.part.id} className="hover:bg-zinc-800/30">
                              <td className="py-2.5 pr-2">
                                <div className="font-medium text-zinc-100">{ev.part.model || ev.part.title || ev.part.id}</div>
                                <div className="text-zinc-500">{ev.part.vendor || '-'}</div>
                              </td>
                              <td className="py-2.5 pr-2 font-mono text-zinc-200">
                                {ev.metrics.ratedTorqueNm ?? 'null'} / {ev.metrics.peakTorqueNm ?? 'null'}
                                <span className="ml-1 text-zinc-500">N·m</span>
                              </td>
                              <td className="py-2.5 pr-2 font-mono text-zinc-300">
                                {ev.metrics.voltageClass}V · {actuatorBus(ev.part).toUpperCase()}
                              </td>
                              <td className="py-2.5 pr-2 font-mono text-zinc-200">
                                {ev.metrics.unitPriceCny !== null ? `¥${ev.metrics.unitPriceCny}` : '未报价'}
                              </td>
                              <td className="py-2.5 pr-2">
                                <span
                                  className={`rounded px-1.5 py-0.5 font-mono ${
                                    ev.trace.sourceTier === 'A'
                                      ? 'bg-emerald-500/15 text-emerald-300'
                                      : ev.trace.sourceTier === 'B'
                                        ? 'bg-sky-500/15 text-sky-300'
                                        : 'bg-red-500/15 text-red-300'
                                  }`}
                                >
                                  {ev.trace.sourceTier || 'null'}
                                </span>
                                {verdictTag(ev.verdict)}
                              </td>
                              <td className="py-2.5">
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    onClick={() => setExpandedId(expanded ? null : ev.part.id)}
                                    className="rounded border border-zinc-700 px-2 py-1 text-zinc-300 hover:border-cyan-500 hover:text-cyan-200"
                                  >
                                    {expanded ? '收起' : '依据'}
                                  </button>
                                  <button
                                    onClick={() => {
                                      setCustomModelPart(null)
                                      setChosenId(ev.part.id)
                                    }}
                                    className={`rounded border px-2 py-1 ${
                                      modelPart?.id === ev.part.id
                                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-200'
                                        : 'border-zinc-700 text-zinc-300 hover:border-cyan-500 hover:text-cyan-200'
                                    }`}
                                  >
                                    {modelPart?.id === ev.part.id ? '建模中' : '用于建模'}
                                  </button>
                                </div>
                              </td>
                            </tr>,
                            expanded ? (
                              <tr key={`${ev.part.id}-detail`} className="bg-zinc-950/70">
                                <td colSpan={6} className="p-3">
                                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                    {ev.checks.map((c) => (
                                      <div key={c.code} className="flex items-start gap-2 text-xs">
                                        {statusBadge(c.status)}
                                        <div>
                                          <span className="text-zinc-300">{c.label}：</span>
                                          <span className="text-zinc-400">{c.detail}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="mt-2 text-[11px] text-zinc-500">
                                    核对日期：{ev.trace.lastChecked || '未填'} ·{' '}
                                    {ev.trace.url ? (
                                      <a href={ev.trace.url} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                                        上游来源链接
                                      </a>
                                    ) : (
                                      '无来源链接'
                                    )}{' '}
                                    · ID: {ev.part.id}
                                  </div>
                                </td>
                              </tr>
                            ) : null,
                          ]
                        })}
                      </tbody>
                    </table>
                    {activeRows.length > 80 && (
                      <p className="mt-2 text-xs text-zinc-500">仅展示前 80 条，可用关键词或预算条件缩小范围。</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {parametric && (
              <div id="robopedia-modeling-section" className="mt-8 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-cyan-400" />
                    <h2 className="text-lg font-semibold">模块化参数建模与 MJCF 导出</h2>
                  </div>
                  {modelPart && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span>
                        当前绑定执行器：<span className="font-medium text-cyan-200">{modelPart.model}</span>（{modelPart.id}）
                      </span>
                      {customModelPart && (
                        <button
                          onClick={() => {
                            setCustomModelPart(null)
                            setChosenId(null)
                          }}
                          title="清除外部载入的自有价格/型号覆盖"
                          className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300 hover:bg-emerald-500/20"
                        >
                          实付均价 ¥{customModelPart.price_cny ?? '未报价'}（点击恢复目录默认）
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-5">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelClass}>构型预设</label>
                        <select className={fieldClass} value={preset} onChange={(e) => setPreset(e.target.value as 'quad' | 'arm')}>
                          <option value="quad">四足 12 关节</option>
                          <option value="arm">机械臂 6 关节</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>基座质量 (kg)</label>
                        <input type="number" step="any" className={fieldClass} value={baseMass} onChange={(e) => setBaseMass(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>连杆长 (m)</label>
                        <input type="number" step="any" className={fieldClass} value={linkLength} onChange={(e) => setLinkLength(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>连杆质量 (kg)</label>
                        <input type="number" step="any" className={fieldClass} value={linkMass} onChange={(e) => setLinkMass(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>额定需求 (N·m)</label>
                        <input type="number" step="any" className={fieldClass} value={reqRated} onChange={(e) => setReqRated(e.target.value)} />
                      </div>
                      <div>
                        <label className={labelClass}>峰值需求 (N·m)</label>
                        <input type="number" step="any" className={fieldClass} value={reqPeak} onChange={(e) => setReqPeak(e.target.value)} />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center text-xs">
                      <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3">
                        <div className="text-zinc-400">已知总质量</div>
                        <div className="mt-1 font-mono text-base text-zinc-100">{parametric.mass.knownTotalKg.toFixed(3)} kg</div>
                        <div className={parametric.mass.complete ? 'text-emerald-400' : 'text-amber-300'}>
                          {parametric.mass.complete ? '质量台账完整' : `缺 ${parametric.mass.unknownActuatorMassCount} 件质量`}
                        </div>
                      </div>
                      <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3">
                        <div className="text-zinc-400">{parametric.bom.unpricedLineCount > 0 ? 'BOM 已报价部分' : 'BOM 总价'}</div>
                        <div className="mt-1 font-mono text-base text-zinc-100">
                          {parametric.bom.unpricedLineCount > 0 ? `¥${parametric.bom.knownCny}（部分）` : `¥${parametric.bom.knownCny}`}
                        </div>
                        <div className={parametric.bom.unpricedLineCount > 0 ? 'text-amber-300' : 'text-zinc-500'}>
                          {parametric.bom.unpricedLineCount > 0
                            ? `${parametric.bom.unpricedLineCount} 个型号未报价`
                            : `${parametric.bom.lines[0]?.qty || 0} 件执行器`}
                        </div>
                      </div>
                      <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3">
                        <div className="text-zinc-400">力矩校核问题</div>
                        <div className={`mt-1 font-mono text-base ${torqueIssues.length ? 'text-amber-300' : 'text-emerald-400'}`}>
                          {torqueIssues.length}
                        </div>
                        <div className="text-zinc-500">按每关节需求检查</div>
                      </div>
                    </div>

                    {(torqueIssues.length > 0 || parametric.assumptions.length > 0) && (
                      <div className="max-h-36 overflow-y-auto rounded-md border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-400">
                        {[...torqueIssues, ...parametric.assumptions].map((s, i) => (
                          <div key={i} className="flex items-start gap-1.5 py-0.5">
                            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                            <span>{s}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          const csv = buildBomCsv(parametric.bom)
                          const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
                          const url = URL.createObjectURL(blob)
                          const a = document.createElement('a')
                          a.href = url
                          a.download = `${parametric.params.modelName}-bom.csv`
                          a.click()
                          URL.revokeObjectURL(url)
                        }}
                        className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 hover:border-cyan-500 hover:text-cyan-200"
                      >
                        下载 BOM CSV
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-xs text-zinc-400">MJCF XML · {mjcfXml.length} bytes</span>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            await navigator.clipboard.writeText(mjcfXml)
                            setCopied(true)
                            setTimeout(() => setCopied(false), 1500)
                          }}
                          className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:border-cyan-500 hover:text-cyan-200"
                        >
                          {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                          {copied ? '已复制' : '复制 XML'}
                        </button>
                        <button
                          onClick={downloadXml}
                          className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20"
                        >
                          <Download className="h-3.5 w-3.5" /> 下载 .xml
                        </button>
                      </div>
                    </div>
                    <pre className="max-h-[420px] overflow-auto rounded-md border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                      {mjcfXml}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
