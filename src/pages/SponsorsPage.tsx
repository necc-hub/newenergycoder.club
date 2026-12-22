import { useEffect, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Mail, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CHANNELS, CLIPS, PLATFORM_LABELS, PRESS_ITEMS, type ClipKind } from '@/data/mediaCoverage'
import { SPONSOR_CASES } from '@/data/sponsorCases'
import { SPONSOR_EVIDENCE, SPONSOR_EVIDENCE_STATUS } from '@/data/sponsorEvidence'
import videosData from '@/data/videos.json'
import { useLanguage, useTranslation } from '@/contexts/LanguageContext'
import { sponsorMetas } from '@/lib/i18n/constants/team'
import HeroPhoto from '@/image/横向项目合照.jpg?url'
import TeamPhoto from '@/image/合照1.jpg?url'
import LabPhoto from '@/image/合照2.jpg?url'

const CUT_CORNER = {
  clipPath:
    'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)',
}

const CLIP_KIND_LABELS: Record<ClipKind, { zh: string; en: string }> = {
  'sponsor-content': { zh: '合作内容记录', en: 'PARTNERSHIP CONTENT' },
  season: { zh: '赛季案例', en: 'SEASON CASE' },
  project: { zh: '项目案例', en: 'PROJECT CASE' },
}

interface VenueVideo {
  id: string
  title: string
  titleEn: string
  src: string
  poster: string
}

const venueVideos = videosData as VenueVideo[]

function SectionLabel({ index, tag, title }: { index: string; tag: string; title?: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-mono text-xs tracking-[0.18em] text-nec-cyan">
        {index} // {tag}
      </span>
      {title && <span className="text-sm text-nec-sub">{title}</span>}
    </div>
  )
}

export function SponsorsPage() {
  const t = useTranslation()
  const { language } = useLanguage()
  const isZh = language === 'zh'
  const location = useLocation()

  const sponsors = useMemo(
    () =>
      sponsorMetas.map((meta, idx) => {
        const text = t.team.sponsors[idx]
        return {
          id: meta.id,
          name: meta.name,
          level: meta.level,
          levelName: t.team.sponsorSection.levelNames[meta.level],
          role: text?.role ?? '',
          bio: text?.bio ?? '',
          tags: text?.tags ?? [],
          supports: text?.supports ?? [],
          image: meta.image ?? '',
          website: meta.website && meta.website !== '#' ? meta.website : undefined,
        }
      }),
    [t.team.sponsors, t.team.sponsorSection.levelNames],
  )

  const stats = useMemo(
    () => [
      { value: `${sponsors.length}`, unit: '家合作方', note: '资金、器件、算力与设备' },
      {
        value: `${sponsors.filter((s) => s.level === 'strategic' || s.level === 'gold').length}`,
        unit: '家战略与金牌',
        note: '长期支持社区主线项目',
      },
      {
        value: `${sponsors.filter((s) => s.level === 'silver' || s.level === 'bronze').length}`,
        unit: '家银牌与铜牌',
        note: '器件、加工与工具支持',
      },
      {
        value: `${sponsors.filter((s) => s.level === 'partner').length}`,
        unit: '家社区伙伴',
        note: '算力、云资源与技术社区',
      },
    ],
    [sponsors],
  )

  // 团队页链接优先定位合作方档案，本地案例使用 record- 前缀避免重复锚点
  useEffect(() => {
    if (!location.hash) return
    const id = decodeURIComponent(location.hash.slice(1))
    const targetId =
      !sponsorMetas.some((meta) => meta.id === id) && SPONSOR_CASES.some((item) => item.id === id)
        ? `record-${id}`
        : id

    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])

  return (
    <div className="bg-nec-void text-white">
      {/* 面包屑 */}
      <div className="border-b border-nec-line">
        <nav className="container flex flex-wrap items-center gap-x-2 py-4 text-sm">
          <Link to="/" className="text-nec-cyan transition-colors hover:text-nec-cyan-hover">
            New Energy Coder Club
          </Link>
          <span className="text-nec-mute">/</span>
          <Link to="/team" className="text-nec-cyan transition-colors hover:text-nec-cyan-hover">
            赞助与合作
          </Link>
          <span className="text-nec-mute">/</span>
          <span className="text-nec-sub">赞助案例</span>
        </nav>
      </div>

      {/* 标题 */}
      <header className="container pb-12 pt-14 sm:pt-20">
        <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">
          NEC // PARTNERSHIP CASE FILES
        </p>
        <h1 className="mt-6 max-w-5xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          把开发板、算力和工具，
          <br className="hidden sm:block" />
          交到学生手里
        </h1>
        <p className="mt-6 max-w-3xl text-lg font-light leading-relaxed text-nec-sub">
          {sponsors.length} 家合作方提供资金、器件、算力与设备，支撑 ROBOCON 备赛与开源项目。
        </p>
      </header>

      {/* 通栏主图 */}
      <figure className="border-y border-nec-line">
        <img
          src={HeroPhoto}
          alt="新能源编程俱乐部成员在实验室楼前合影"
          className="h-[42vh] w-full object-cover sm:h-[58vh]"
        />
        <figcaption className="container py-3 font-mono text-xs tracking-wide text-nec-mute">
          CHANGZHOU INSTITUTE OF TECHNOLOGY · NEC LAB
        </figcaption>
      </figure>

      {/* 引言 */}
      <section className="container grid gap-6 py-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-3">
          <SectionLabel index="01" tag="WHY" title="为什么赞助我们" />
        </div>
        <div className="space-y-6 text-lg leading-relaxed text-nec-body lg:col-span-8">
          <p>
            这是一个由学生自己跑起来的工程团队：机械、电控、视觉、上位机、运营与财务，
            全部由在校成员分工完成。我们没有采购部门，也没有代工产线，
            每一份赞助最后都会变成具体的东西——一块打过样的板子、一台能跑完赛程的机器、
            一次模型的训练任务。
          </p>
          <p>
            所以我们把赞助当成合作，而不是 logo 墙。资源到账后按项目分配，
            过程与结果记录在这个页面上：赞助方能看到自己的支持变成了哪台机器、哪个项目，
            后来的人也能顺着这些记录接手。
          </p>
        </div>
      </section>

      {/* 数据条 */}
      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.unit}
              className="md:border-l md:border-nec-line md:pl-5 md:first:border-l-0 md:first:pl-0"
            >
              <p className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">{stat.value}</p>
              <p className="mt-2 text-sm text-white">{stat.unit}</p>
              <p className="mt-1 text-xs leading-relaxed text-nec-sub">{stat.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 合作方档案 */}
      <section className="container py-16">
        <div className="mb-12 flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel index="02" tag="CASE FILES" />
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">合作方档案</h2>
          </div>
          <p className="font-mono text-xs tracking-[0.14em] text-nec-sub">
            共 {sponsors.length} 家 · 团队页 logo 可定位到此处
          </p>
        </div>

        <div className="space-y-16">
          {sponsors.map((sponsor, index) => {
            const evidence = SPONSOR_EVIDENCE.find((item) => item.sponsorId === sponsor.id)
            return (
            <article
              key={sponsor.id}
              id={sponsor.id}
              className="scroll-mt-24 grid gap-8 border-t border-nec-line pt-10 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-4">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-sm font-semibold tabular-nums text-nec-cyan">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="flex h-14 w-24 items-center justify-center rounded-[2px] border border-nec-line bg-white p-2">
                    {sponsor.image && (
                      <img
                        src={sponsor.image}
                        alt={`${sponsor.name} logo`}
                        className="max-h-10 w-full object-contain"
                        loading="lazy"
                      />
                    )}
                  </div>
                </div>
                <h3 className="mt-5 text-2xl font-bold tracking-tight">{sponsor.name}</h3>
                <p className="mt-2 text-sm font-semibold text-nec-cyan">{sponsor.levelName}</p>
                {sponsor.role && (
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-nec-mute">
                    {sponsor.role}
                  </p>
                )}
                {sponsor.website && (
                  <a
                    href={sponsor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm text-nec-sub transition-colors hover:text-nec-cyan-hover"
                  >
                    {t.team.sponsorSection.visitWebsite}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <div className="lg:col-span-8">
                {sponsor.bio && (
                  <p className="text-lg leading-relaxed text-nec-strong">{sponsor.bio}</p>
                )}

                {sponsor.supports.length > 0 && (
                  <>
                    <h4 className="mt-8 font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
                      {t.team.sponsorSection.supportLabel}
                    </h4>
                    <ul className="mt-4 space-y-3">
                      {sponsor.supports.map((support) => (
                        <li
                          key={support.item}
                          className="flex gap-3 text-base leading-relaxed text-nec-body"
                        >
                          <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-nec-cyan" />
                          <span>
                            {support.item}
                            {support.quantity && (
                              <span className="ml-2 font-mono text-xs tracking-[0.12em] text-nec-sub">
                                {support.quantity}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {evidence && (
                  <div className="mt-8 border-l-2 border-nec-cyan/70 pl-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
                        {isZh ? '实际用途与记录口径' : 'Usage & evidence basis'}
                      </h4>
                      <span className="border border-nec-line px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-nec-cyan">
                        {SPONSOR_EVIDENCE_STATUS[evidence.status][language]}
                      </span>
                    </div>
                    <p className="mt-3 text-base leading-relaxed text-nec-body">
                      {evidence.usage[language]}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-nec-sub">
                      {evidence.note[language]}
                    </p>
                    {evidence.links && evidence.links.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                        {evidence.links.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-nec-cyan transition-colors hover:text-nec-cyan-hover"
                          >
                            {link.label[language]}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {sponsor.tags.length > 0 && (
                  <div className="mt-8 flex flex-wrap gap-2">
                    {sponsor.tags.map((tag) => (
                      <span
                        key={tag}
                        className="border border-nec-line px-2 py-1 font-mono text-[11px] tracking-[0.12em] text-nec-sub"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </article>
            )
          })}
        </div>
      </section>

      {/* 图片对照 */}
      <section className="container grid gap-4 pb-16 md:grid-cols-2">
        <figure>
          <img
            src={LabPhoto}
            alt="俱乐部成员合影"
            className="h-64 w-full border border-nec-line object-cover sm:h-80"
            loading="lazy"
          />
          <figcaption className="mt-2 font-mono text-xs tracking-wide text-nec-mute">
            FIG.01 / NEC LAB
          </figcaption>
        </figure>
        <figure>
          <img
            src={TeamPhoto}
            alt="俱乐部成员合影"
            className="h-64 w-full border border-nec-line object-cover sm:h-80"
            loading="lazy"
          />
          <figcaption className="mt-2 font-mono text-xs tracking-wide text-nec-mute">
            FIG.02 / TEAM
          </figcaption>
        </figure>
      </section>

      {/* 本地案例收集 */}
      <section className="container py-16">
        <div className="mb-12 flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel index="03" tag="LOCAL CASES" title={t.team.sponsorCases.title} />
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {t.team.sponsorCases.title}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-nec-body">
              {t.team.sponsorCases.description}
            </p>
          </div>
          <p className="font-mono text-xs tracking-[0.14em] text-nec-sub">
            {t.team.sponsorCases.countLabel.replace('{count}', String(SPONSOR_CASES.length))}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {SPONSOR_CASES.map((item, index) => {
            const translation = t.team.sponsorCases.items[index]
            const evidence = SPONSOR_EVIDENCE.find((entry) => entry.sponsorId === item.id)
            return (
              <article
                key={item.id}
                id={`record-${item.id}`}
                className="flex scroll-mt-24 flex-col border border-nec-line bg-nec-ink/60 p-6 transition-colors hover:border-nec-cyan/60"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-24 items-center justify-center rounded-[2px] border border-nec-line bg-white p-2">
                    <img
                      src={item.logo}
                      alt={`${translation?.name ?? item.name} logo`}
                      className="max-h-10 w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-nec-cyan">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold tracking-tight">
                  {translation?.name ?? item.name}
                </h3>
                <p className="mt-2 text-sm font-semibold text-nec-cyan">
                  {translation?.tier ?? item.tier}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                  {t.team.sponsorCases.categories[item.category]}
                </p>
                <p className="mt-3 inline-flex w-fit border border-nec-line px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-nec-sub">
                  {isZh ? '团队内部记录 · 公开凭证待补' : 'INTERNAL RECORD · PUBLIC EVIDENCE PENDING'}
                </p>

                <p className="mt-5 text-sm leading-relaxed text-nec-body">
                  {translation?.intro ?? item.intro}
                </p>

                <h4 className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-nec-sub">
                  {t.team.sponsorCases.supportLabel}
                </h4>
                <ul className="mt-3 space-y-2">
                  {(translation?.support ?? item.support).map((line) => (
                    <li key={line} className="flex gap-2 text-sm leading-relaxed text-nec-body">
                      <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-nec-cyan" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <h4 className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-nec-sub">
                  {t.team.sponsorCases.landingLabel}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-nec-sub">
                  {translation?.landing ?? item.landing}
                </p>

                <h4 className="mt-6 font-mono text-[11px] uppercase tracking-[0.22em] text-nec-sub">
                  {t.team.sponsorCases.outcomeLabel}
                </h4>
                <ul className="mt-3 space-y-2">
                  {(translation?.outcomes ?? item.outcomes).map((line) => (
                    <li key={line} className="flex gap-2 text-sm leading-relaxed text-nec-body">
                      <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-nec-cyan" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                {evidence && (
                  <p className="mt-3 inline-flex w-fit border border-nec-cyan/30 bg-nec-cyan/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-nec-cyan">
                    {SPONSOR_EVIDENCE_STATUS[evidence.status][language]}
                  </p>
                )}
                {item.outcomeLinks && item.outcomeLinks.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                    {item.outcomeLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-nec-cyan transition-colors hover:text-nec-cyan-hover"
                      >
                        {isZh ? link.label.zh : link.label.en}
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-6">
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-nec-cyan transition-colors hover:text-nec-cyan-hover"
                  >
                    {t.team.sponsorCases.viewWebsite}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  {(translation?.links ?? [])
                    .map((link, linkIndex) => ({
                      label: link.label,
                      url: item.links?.[linkIndex]?.url ?? item.website,
                    }))
                    .filter((link) => link.url !== item.website)
                    .map((link, linkIndex) => (
                      <a
                        key={`${item.id}-${linkIndex}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-nec-sub transition-colors hover:text-nec-cyan-hover"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* 媒体报道与视频 */}
      <section id="archive" className="container scroll-mt-24 py-16" aria-labelledby="media-archive-title">
        <div className="mb-10">
          <SectionLabel index="04" tag="ARCHIVE" />
          <h2 id="media-archive-title" className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            {isZh ? '媒体报道与案例视频' : 'Media reports & project videos'}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-nec-body">
            {isZh
              ? '赛季原片、项目演示与媒体采访按内容关系归档。公开案例用于核对项目，不自动绑定到某家赞助方，也不替代资金或物资交付凭证。'
              : 'Season footage, project demos and interviews are grouped by their actual relationship. Public cases document the projects; they do not establish a sponsor relationship or prove delivery of funding or equipment.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {CHANNELS.filter((channel) => channel.url).map((channel) => (
              <a
                key={channel.label}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-nec-sub transition-colors hover:text-nec-cyan"
              >
                {channel.label}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>

        <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
          {isZh ? 'ROBOCON 2026 · 赛场原片' : 'ROBOCON 2026 · Original venue footage'}
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-nec-sub">
          {isZh
            ? 'NEC 赛季自存视频，点击后播放；页面打开时不预载视频文件。'
            : 'Original footage from the NEC season archive. Playback is on demand; video files are not preloaded.'}
        </p>
        <div className="mt-5 grid gap-6 md:grid-cols-3">
          {venueVideos.map((video) => (
            <article key={video.id} className="overflow-hidden border border-nec-line bg-nec-ink">
              <video
                className="aspect-video w-full bg-black object-contain"
                src={video.src}
                poster={video.poster}
                controls
                preload="none"
                playsInline
                width={1280}
                height={720}
                aria-label={isZh ? video.title : video.titleEn}
                {...{ loading: 'lazy' }}
              />
              <h4 className="p-4 text-sm font-semibold leading-snug text-white">
                {isZh ? video.title : video.titleEn}
              </h4>
              <p className="px-4 pb-4 font-mono text-[11px] uppercase tracking-[0.12em] text-nec-mute">
                NEC SEASON ARCHIVE · 2026
              </p>
            </article>
          ))}
        </div>

        <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
          {isZh ? '公开项目与合作内容' : 'Public projects & partnership content'}
        </h3>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {CLIPS.map((clip) => (
            <article
              key={clip.id}
              className="flex flex-col border border-nec-line bg-nec-ink/60 p-5 transition-colors hover:border-nec-cyan/60"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[2px] bg-nec-cyan px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-nec-ink">
                  {PLATFORM_LABELS[clip.platform]}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-nec-sub">
                  {CLIP_KIND_LABELS[clip.kind][language]}
                </span>
              </div>
              <h4 className="mt-4 text-base font-semibold leading-snug text-white">
                <a
                  href={clip.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 transition-colors hover:text-nec-cyan-hover"
                >
                  {isZh ? clip.title : clip.titleEn}
                  <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-nec-mute" />
                </a>
              </h4>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.1em] text-nec-mute">
                {clip.author ?? (isZh ? '公开作者待复核' : 'Author pending verification')}
                {clip.date ? ` · ${clip.date}` : ''}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-nec-sub">
                {isZh ? clip.note : clip.noteEn}
              </p>
            </article>
          ))}
        </div>

        <h3 className="mt-14 font-mono text-xs uppercase tracking-[0.22em] text-nec-sub">
          {isZh ? '公众号报道与战队采访' : 'WeChat reports & team interviews'}
        </h3>
        <ol className="mt-5 grid gap-x-10 md:grid-cols-2">
          {PRESS_ITEMS.map((item, index) => (
            <li key={item.url} className="border-t border-nec-line">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex gap-4 py-4 transition-colors hover:bg-white/[0.03]"
              >
                <span className="mt-1 shrink-0 font-mono text-xs tabular-nums text-nec-cyan">
                  [{String(index + 1).padStart(2, '0')}]
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base leading-snug text-nec-body transition-colors group-hover:text-white">
                    {item.title}
                  </span>
                  <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.14em] text-nec-mute">
                    {item.source} · {item.date}
                  </span>
                </span>
                <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-nec-mute transition-colors group-hover:text-nec-cyan" />
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* 合作方式 */}
      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container py-16">
          <SectionLabel index="05" tag="HOW" />
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">合作方式</h2>
          <p className="mt-3 max-w-2xl text-nec-sub">
            从一次沟通到长期合作，流程尽量简单，权益写清楚。
          </p>
          <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: '沟通需求',
                description: '说明支持方向：资金、器件、开发板、算力或设备，我们给出对应的使用场景与预算。',
              },
              {
                title: '确认合作',
                description: '对齐赞助等级与权益，明确物资清单、交付节点与致谢方式。',
              },
              {
                title: '落地使用',
                description: '资源按项目分配到备赛、研发与开源项目，过程记录留存。',
              },
              {
                title: '公开致谢',
                description: '在赞助案例页与团队页长期展示，并同步到项目与活动物料。',
              },
            ].map((step, index) => (
              <div key={step.title} className="border-t border-nec-line pt-5">
                <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">
                  {String(index + 1).padStart(2, '0')} // STEP
                </p>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-nec-sub">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 结尾 CTA */}
      <section className="container py-20">
        <div className="border border-nec-line bg-nec-navy p-8 sm:p-12">
          <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">06 // CONTACT</p>
          <h2 className="mt-5 max-w-3xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            如果您的企业或组织，愿意把资源投给一群还在上课的工程师
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-nec-body">
            资金、器件、开发板、算力或设备都可以。我们会给出具体的使用场景、交付节点与致谢方案，
            并把结果留在这个页面上。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              className="rounded-[2px] bg-nec-cyan font-bold text-nec-ink hover:bg-nec-cyan-hover"
              style={CUT_CORNER}
            >
              <a href="mailto:community@newenergycoder.club">
                <Mail className="mr-2 h-4 w-4" />
                community@newenergycoder.club
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-[2px] border-nec-line bg-transparent text-white hover:border-nec-cyan hover:text-nec-cyan-hover"
            >
              <a href="tel:+8615896000818">
                <Phone className="mr-2 h-4 w-4" />
                +86 158 9600 0818
              </a>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-[2px] text-nec-sub hover:bg-white/5 hover:text-nec-cyan-hover"
            >
              <Link to="/contact">
                填写合作意向
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
