import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { milestones, MILESTONE_LABELS } from '@/data/engineeringRecord'
import SEO from '@/components/SEO'

export function TimelinePage() {
  const { language } = useLanguage()
  const isZh = language === 'zh'
  const kinds = Object.keys(MILESTONE_LABELS) as Array<keyof typeof MILESTONE_LABELS>

  return (
    <div className="min-h-screen bg-nec-void text-white">
      <SEO
        title={isZh ? '赛事与技术里程碑' : 'Competition & Engineering Timeline'}
        description={
          isZh
            ? '按时间轴串起 NEC 的 ROBOCON 赛季、开源版本发布、真实项目交付与社区建设节点。'
            : 'A timeline of NEC ROBOCON seasons, open-source releases, real project deliveries and community milestones.'
        }
        path="/timeline"
      />

      <header className="border-b border-nec-line">
        <nav className="container flex flex-wrap items-center gap-x-2 py-4 text-sm">
          <Link to="/" className="text-nec-cyan transition-colors hover:text-nec-cyan-hover">
            New Energy Coder Club
          </Link>
          <span className="text-nec-mute">/</span>
          <span className="text-nec-sub">{isZh ? '里程碑' : 'Timeline'}</span>
        </nav>
      </header>

      <section className="container pb-12 pt-14 sm:pt-20">
        <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">NEC // ENGINEERING TIMELINE</p>
        <h1 className="mt-6 max-w-5xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {isZh ? '一支队伍的积累，' : 'A record of accumulated work,'}
          <br className="hidden sm:block" />
          {isZh ? '按时间排开' : 'laid out in time'}
        </h1>
        <p className="mt-6 max-w-3xl text-lg font-light leading-relaxed text-nec-sub">
          {isZh
            ? '只看有公开出处的节点：ROBOCON 赛季目录、开源发布、横向项目交付与社区记录。这里不写未核实的名次。'
            : 'Only milestones with public sources: ROBOCON season archives, open-source releases, commissioned deliveries and community records. No unverified rankings.'}
        </p>
      </section>

      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container py-12">
          <div className="flex flex-wrap gap-3">
            {kinds.map((kind) => (
              <span
                key={kind}
                className="border border-nec-line px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-nec-sub"
              >
                {isZh ? MILESTONE_LABELS[kind].zh : MILESTONE_LABELS[kind].en}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-16">
        <div className="mb-10 flex flex-col gap-4 border-b border-nec-line pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">01 // RECORD</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {isZh ? '工程履历时间线' : 'Engineering record'}
            </h2>
          </div>
          <p className="font-mono text-xs tracking-[0.14em] text-nec-sub">
            {String(milestones.length).padStart(2, '0')} MILESTONES
          </p>
        </div>

        <ol className="relative ml-4 border-l border-nec-line sm:ml-6">
          {milestones.map((item, index) => (
            <li key={item.id} className="relative pb-14 pl-8 sm:pl-12">
              <span
                aria-hidden
                className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-[2px] bg-nec-cyan"
              />
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-mono text-sm font-bold tabular-nums text-nec-cyan">
                  {item.dateLabel}
                </span>
                <span className="border border-nec-line px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-nec-sub">
                  {isZh ? MILESTONE_LABELS[item.kind].zh : MILESTONE_LABELS[item.kind].en}
                </span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-nec-mute">
                  {String(index + 1).padStart(2, '0')} / {String(milestones.length).padStart(2, '0')}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                {isZh ? item.titleZh : item.titleEn}
              </h3>
              <p className="mt-3 max-w-3xl leading-relaxed text-nec-body">
                {isZh ? item.descriptionZh : item.descriptionEn}
              </p>

              <div className="mt-5 flex gap-3 border-t border-nec-line pt-4">
                <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-nec-cyan" />
                <p className="text-sm leading-relaxed text-nec-strong">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                    {isZh ? '结果 / OUTCOME' : 'OUTCOME'} ·{' '}
                  </span>
                  {isZh ? item.outcomeZh : item.outcomeEn}
                </p>
              </div>

              {item.links.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                  {item.links.map((link) => (
                    <a
                      key={`${item.id}-${link.url}`}
                      href={link.url}
                      target={link.url.startsWith('http') ? '_blank' : undefined}
                      rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-nec-sub transition-colors hover:text-nec-cyan"
                    >
                      {link.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-nec-line">
        <div className="container py-14">
          <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">02 // SOURCE</p>
          <h2 className="mt-4 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
            {isZh ? '每一条都有出处' : 'Every entry has a source'}
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-nec-body">
            {isZh
              ? '节点直接链接到赛季仓库、项目档案或公开报道。若你发现缺漏，欢迎提交更正，我们按证据更新。'
              : 'Each entry links to a season repo, project archive or public report. Corrections with sources are welcome.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/projects"
              className="border border-nec-line px-4 py-2 text-sm text-white transition-colors hover:border-nec-cyan hover:text-nec-cyan-hover"
            >
              {isZh ? '查看全部项目' : 'View all projects'}
            </Link>
            <Link
              to="/contact"
              className="border border-nec-line px-4 py-2 text-sm text-white transition-colors hover:border-nec-cyan hover:text-nec-cyan-hover"
            >
              {isZh ? '提交更正' : 'Submit a correction'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
