import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Cable,
  CircleDot,
  CircuitBoard,
  Cpu,
  Eye,
  Gauge,
  Image as ImageIcon,
  Layers,
  PenTool,
  Radio,
  RotateCcw,
  Settings,
  Wrench,
  Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ALL_POINTS,
  ALL_QUESTIONS,
  LEARNING_TRACKS,
  getTrack,
  pointsOfModule,
  type LearningTrackId,
  type ModuleId
} from '@/data/learning/catalog'

const MODULE_ICONS: Partial<Record<ModuleId, typeof Zap>> = {
  power: Zap,
  connector: Cable,
  motor: Gauge,
  feedback: RotateCcw,
  control: Cpu,
  comm: Radio,
  'mech-materials': Layers,
  'mech-chassis': CircleDot,
  'mech-transmission': Settings,
  'mech-actuator': Wrench,
  'mech-drawing': PenTool,
  'mech-assembly': Wrench,
  'hw-platform': Cpu,
  'hw-schematic': CircuitBoard,
  'hw-pcb': CircuitBoard,
  'hw-power': Zap,
  'hw-interface': Cable,
  'hw-debug': Wrench,
  'rec-fastener': Settings,
  'rec-actuator': Gauge,
  'rec-transmission': Settings,
  'rec-sensor': Eye,
  'rec-wheel': CircleDot
}

export function ElectronicsBasicsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const track = getTrack(searchParams.get('track'))
  const [activeModule, setActiveModule] = useState<ModuleId | 'all'>('all')

  useEffect(() => {
    setActiveModule('all')
  }, [track.id])

  // 懒加载内容挂载后再定位，保证从题目解析跳回知识点有效
  useEffect(() => {
    const hash = window.location.hash
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const frame = requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [track.id])

  const points = useMemo(
    () =>
      activeModule === 'all'
        ? track.points
        : track.points.filter((point) => point.moduleId === activeModule),
    [activeModule, track]
  )

  const selectTrack = (trackId: LearningTrackId) => {
    setSearchParams({ track: trackId })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="bg-nec-void">
      <section className="border-b border-nec-line">
        <div className="mx-auto w-full max-w-[1280px] px-6 py-16 lg:px-10 lg:py-20">
          <p className="text-sm font-medium tracking-[0.06em] text-nec-cyan">学习 · {track.title}</p>
          <h1 className="mt-4 max-w-[22ch] text-[2rem] font-bold leading-[1.2] tracking-tight text-nec-fg lg:text-[2.75rem]">
            {track.headline}
          </h1>
          <p className="mt-5 max-w-[68ch] text-base leading-[1.75] text-nec-body">{track.description}</p>

          <div className="mt-8 flex flex-wrap gap-2" aria-label="学习方向">
            {LEARNING_TRACKS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === track.id}
                onClick={() => selectTrack(item.id)}
                className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  item.id === track.id
                    ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan'
                    : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
                }`}
              >
                {item.shortTitle} · {item.questions.length} 题
              </button>
            ))}
          </div>

          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {[
              { label: '本方向知识点', value: track.points.length },
              { label: '能力层级', value: track.levels.length },
              { label: '全站题库', value: ALL_QUESTIONS.length }
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-nec-body">{item.label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums text-nec-fg">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to={`/learning/electronics/quiz?track=${track.id}`}>
                开始刷题
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-nec-line">
              <a href="#knowledge">
                浏览知识点
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link to="/updates/electronics-learning">更新说明</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-b border-nec-line py-14">
        <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="text-[1.75rem] font-semibold tracking-tight text-nec-fg">{track.title}技能树</h2>
            <p className="text-sm text-nec-body">模块主线 × 能力层级，点格子跳到对应知识点</p>
          </div>

          <div className="mt-8 overflow-x-auto">
            <div className="min-w-[960px]">
              <div className="grid grid-cols-[168px_repeat(6,minmax(0,1fr))] gap-2">
                <div />
                {track.levels.map((level) => (
                  <div key={level.code} className="px-2 pb-2">
                    <span className="text-xs font-medium tabular-nums text-nec-cyan">{level.code}</span>
                    <p className="mt-1 text-sm font-medium text-nec-fg">{level.title}</p>
                  </div>
                ))}

                {track.modules.map((module) => {
                  const Icon = MODULE_ICONS[module.id] ?? ImageIcon
                  return (
                    <div key={module.id} className="contents">
                      <div className="flex items-start gap-2 py-2">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-nec-cyan" aria-hidden="true" />
                        <div>
                          <p className="text-sm font-semibold text-nec-fg">{module.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-nec-body">{module.brief}</p>
                        </div>
                      </div>
                      {module.cells.map((cell, index) => {
                        const linked = Boolean(cell.pointId)
                        const classes =
                          'flex min-h-[76px] flex-col justify-between rounded-[2px] border px-3 py-2.5 text-xs leading-snug transition-colors'
                        return linked ? (
                          <a
                            key={`${module.id}-${index}`}
                            href={`#point-${cell.pointId}`}
                            className={`${classes} border-nec-cyan/30 bg-nec-cyan/[0.06] text-nec-fg hover:border-nec-cyan/60 hover:bg-nec-cyan/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                          >
                            <span>{cell.label}</span>
                            <span className="mt-1 text-[11px] text-nec-cyan">有知识点</span>
                          </a>
                        ) : (
                          <div key={`${module.id}-${index}`} className={`${classes} border-nec-line text-nec-body`}>
                            <span>{cell.label}</span>
                            <span className="mt-1 text-[11px] text-nec-body/60">待补</span>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="knowledge" className="scroll-mt-20 py-14">
        <div className="mx-auto w-full max-w-[1280px] px-6 lg:px-10">
          <h2 className="text-[1.75rem] font-semibold tracking-tight text-nec-fg">知识点大全</h2>
          <p className="mt-2 text-sm text-nec-body">按模块整理，每条包含要点、常见错误、关键参数与原始资料</p>

          <div className="mt-6 flex flex-wrap gap-2" aria-label="知识点模块筛选">
            <button
              type="button"
              aria-pressed={activeModule === 'all'}
              onClick={() => setActiveModule('all')}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeModule === 'all'
                  ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan'
                  : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
              }`}
            >
              全部 · {track.points.length}
            </button>
            {track.modules.map((module) => (
              <button
                key={module.id}
                type="button"
                aria-pressed={activeModule === module.id}
                onClick={() => setActiveModule(module.id)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  activeModule === module.id
                    ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan'
                    : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
                }`}
              >
                {module.title} · {pointsOfModule(module.id).length}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-6">
            {points.map((point) => (
              <article
                key={point.id}
                id={`point-${point.id}`}
                className="scroll-mt-24 rounded-[2px] border border-nec-line bg-nec-ink p-6 lg:p-8"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full border border-nec-cyan/40 px-2 py-0.5 text-nec-cyan">层级 {point.level}</span>
                  <span className="rounded-full border border-nec-line px-2 py-0.5 text-nec-body">
                    {track.modules.find((module) => module.id === point.moduleId)?.title}
                  </span>
                  <Link
                    to={`/learning/electronics/quiz?track=${track.id}&module=${point.moduleId}`}
                    className="rounded-full border border-nec-cyan/40 px-2 py-0.5 text-nec-cyan hover:bg-nec-cyan/10"
                  >
                    练这个模块
                  </Link>
                </div>
                <h3 className="mt-3 text-xl font-semibold text-nec-fg">{point.title}</h3>
                <p className="mt-2 max-w-[70ch] text-base leading-[1.75] text-nec-body">{point.summary}</p>

                <div className="mt-5 grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <h4 className="text-sm font-medium text-nec-fg">要点</h4>
                    <ul className="mt-2 space-y-2">
                      {point.keyPoints.map((item) => (
                        <li key={item} className="flex gap-2 text-sm leading-[1.75] text-nec-body">
                          <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-nec-cyan" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-5 lg:col-span-5">
                    {point.pitfalls && point.pitfalls.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-nec-fg">常见错误</h4>
                        <ul className="mt-2 space-y-2">
                          {point.pitfalls.map((item) => (
                            <li key={item} className="rounded-[2px] border border-destructive/30 bg-destructive/[0.06] px-3 py-2 text-sm leading-relaxed text-nec-body">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {point.parameters && point.parameters.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-nec-fg">关键参数</h4>
                        <dl className="mt-2 divide-y divide-nec-line rounded-[2px] border border-nec-line">
                          {point.parameters.map((parameter) => (
                            <div key={parameter.label} className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2 text-sm">
                              <dt className="text-nec-body">{parameter.label}</dt>
                              <dd className="font-medium tabular-nums text-nec-fg">{parameter.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </div>
                </div>

                {point.references && point.references.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-nec-line pt-4 text-sm">
                    <span className="text-nec-body">原始资料</span>
                    {point.references.map((reference) => (
                      <a
                        key={reference.url}
                        href={reference.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-nec-cyan hover:underline"
                      >
                        {reference.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-nec-line py-14">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <h2 className="text-xl font-semibold text-nec-fg">看完就练一遍</h2>
            <p className="mt-2 text-base text-nec-body">题库按方向与模块分类，答错会给出判断依据，可以只重做错题。</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to={`/learning/electronics/quiz?track=${track.id}`}>
                进入刷题站
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-nec-line">
              <Link to="/getting-started">
                <BookOpen className="mr-2 h-4 w-4" />
                入门文档
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <p className="mx-auto w-full max-w-[1280px] px-6 pb-12 text-xs leading-relaxed text-nec-body lg:px-10">
        全站 {ALL_POINTS.length} 个知识点、{ALL_QUESTIONS.length} 道题。内容由社团成员整理，选型与接线请以器件手册为准。
        {track.id === 'recognition' &&
          ' 实物图片来自 RoboWiki 部件库，原图版权归原厂商或原提供方；通用机械图由 NEC 重绘。重邮机械库暂未找到可核验公开来源，因此本版没有冒用该来源标注。'}
      </p>
    </div>
  )
}

export default ElectronicsBasicsPage
