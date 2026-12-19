import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { alumni, TRACK_LABELS, type AlumniTrack } from '@/data/engineeringRecord'
import SEO from '@/components/SEO'

const TRACKS: AlumniTrack[] = ['mechanical', 'electronics', 'vision', 'operations', 'system']

export function AlumniPage() {
  const { language } = useLanguage()
  const isZh = language === 'zh'

  const groups = useMemo(
    () =>
      TRACKS.map((track) => ({
        track,
        entries: alumni.filter((entry) => entry.track === track),
      })).filter((group) => group.entries.length > 0),
    [],
  )

  return (
    <div className="min-h-screen bg-nec-void text-white">
      <SEO
        title={isZh ? '往届成员与校友去向墙' : 'Alumni & Where They Are Now'}
        description={
          isZh
            ? '按届别和方向归档 NEC 往届成员：可核验的贡献记录、代表作与待确认的去向。'
            : 'NEC alumni archived by cohort and track: verifiable contributions, public work and destinations pending confirmation.'
        }
        path="/alumni"
      />

      <header className="border-b border-nec-line">
        <nav className="container flex flex-wrap items-center gap-x-2 py-4 text-sm">
          <Link to="/" className="text-nec-cyan transition-colors hover:text-nec-cyan-hover">
            New Energy Coder Club
          </Link>
          <span className="text-nec-mute">/</span>
          <Link to="/team" className="text-nec-cyan transition-colors hover:text-nec-cyan-hover">
            {isZh ? '团队' : 'Team'}
          </Link>
          <span className="text-nec-mute">/</span>
          <span className="text-nec-sub">{isZh ? '校友墙' : 'Alumni'}</span>
        </nav>
      </header>

      <section className="container pb-12 pt-14 sm:pt-20">
        <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">
          NEC // ALUMNI WALL
        </p>
        <h1 className="mt-6 max-w-5xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {isZh ? '从这里出发，' : 'Starting here,'}
          <br className="hidden sm:block" />
          {isZh ? '把工程能力带向更远处' : 'taking engineering further'}
        </h1>
        <p className="mt-6 max-w-3xl text-lg font-light leading-relaxed text-nec-sub">
          {isZh
            ? '按届别、赛季与方向归档往届成员。这里只写团队内可核验的贡献与公开代表作；毕业去向需本人确认后才展示。'
            : 'Alumni archived by cohort, season and track. Only verifiable contributions and public work are listed; destinations appear only after confirmation.'}
        </p>
      </section>

      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          <div className="md:border-l md:border-nec-line md:pl-5 md:first:border-l-0 md:first:pl-0">
            <p className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">{alumni.length}</p>
            <p className="mt-2 text-sm text-white">{isZh ? '位归档成员' : 'archived members'}</p>
            <p className="mt-1 text-xs leading-relaxed text-nec-sub">{isZh ? '持续补充中' : 'Growing archive'}</p>
          </div>
          <div className="md:border-l md:border-nec-line md:pl-5">
            <p className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">05</p>
            <p className="mt-2 text-sm text-white">{isZh ? '个技术方向' : 'technical tracks'}</p>
            <p className="mt-1 text-xs leading-relaxed text-nec-sub">{isZh ? '机械 / 电控 / 视觉 / 运营 / 系统' : 'Mechanical, electronics, vision, ops, systems'}</p>
          </div>
          <div className="md:border-l md:border-nec-line md:pl-5">
            <p className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">2024—</p>
            <p className="mt-2 text-sm text-white">{isZh ? '覆盖赛季' : 'seasons covered'}</p>
            <p className="mt-1 text-xs leading-relaxed text-nec-sub">{isZh ? '含创社期与现役成员' : 'Including founders and current members'}</p>
          </div>
          <div className="md:border-l md:border-nec-line md:pl-5">
            <p className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">0</p>
            <p className="mt-2 text-sm text-white">{isZh ? '条未经确认的去向' : 'unconfirmed destinations'}</p>
            <p className="mt-1 text-xs leading-relaxed text-nec-sub">{isZh ? '宁可留空，也不编造' : 'Left blank rather than invented'}</p>
          </div>
        </div>
      </section>

      <section className="container py-16">
        <div className="mb-10 flex flex-col gap-4 border-b border-nec-line pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-nec-cyan">01 // ARCHIVE</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {isZh ? '按方向归档' : 'Archived by track'}
            </h2>
          </div>
          <p className="font-mono text-xs tracking-[0.14em] text-nec-sub">
            {isZh ? '去向以本人确认信息为准' : 'Destinations subject to personal confirmation'}
          </p>
        </div>

        <div className="space-y-16">
          {groups.map((group) => (
            <div key={group.track}>
              <div className="mb-6 flex items-baseline gap-3">
                <span className="font-mono text-sm font-semibold tabular-nums text-nec-cyan">
                  {String(TRACKS.indexOf(group.track) + 1).padStart(2, '0')}
                </span>
                <h3 className="text-xl font-bold tracking-tight">
                  {isZh ? TRACK_LABELS[group.track] : group.track.toUpperCase()}
                </h3>
                <span className="font-mono text-xs tracking-[0.14em] text-nec-mute">
                  {String(group.entries.length).padStart(2, '0')} ENTRIES
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {group.entries.map((entry) => (
                  <article
                    key={entry.id}
                    className="flex flex-col border-t border-nec-line pt-6"
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={entry.image}
                        alt={entry.name}
                        loading="lazy"
                        className="h-16 w-16 shrink-0 rounded-[2px] border border-nec-line bg-nec-ink object-cover"
                      />
                      <div className="min-w-0">
                        <h4 className="text-lg font-bold tracking-tight">{entry.name}</h4>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-nec-cyan">
                          {entry.cohort}
                        </p>
                        <p className="mt-1 text-sm text-nec-sub">{entry.role}</p>
                      </div>
                    </div>

                    <p className="mt-5 flex-1 text-sm leading-relaxed text-nec-body">
                      {entry.contribution}
                    </p>

                    <div className="mt-5 border-t border-nec-line pt-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-nec-mute">
                        {isZh ? '去向 / NOW' : 'NOW'}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-nec-strong">
                        {entry.destination}
                      </p>
                      {entry.pending && (
                        <p className="mt-1 text-xs leading-relaxed text-nec-sub">
                          {isZh
                            ? '本条为待本人确认信息，欢迎补充正式去向。'
                            : 'Pending confirmation — official destination welcome.'}
                        </p>
                      )}
                    </div>

                    {entry.workUrl && (
                      <a
                        href={entry.workUrl}
                        target={entry.workUrl.startsWith('http') ? '_blank' : undefined}
                        rel={entry.workUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="mt-4 inline-flex items-center gap-1.5 text-sm text-nec-cyan transition-colors hover:text-nec-cyan-hover"
                      >
                        {isZh ? '查看代表作' : 'View public work'}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-nec-line bg-nec-ink">
        <div className="container py-14">
          <p className="font-mono text-xs tracking-[0.22em] text-nec-cyan">02 // CONTRIBUTE</p>
          <h2 className="mt-4 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
            {isZh ? '你的去向，应该由你告诉我们' : 'Your next chapter, in your own words'}
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-nec-body">
            {isZh
              ? '如果你是 NEC 往届成员，欢迎补充毕业去向、现职与公开主页。我们只展示你愿意公开的信息。'
              : 'If you are an NEC alumnus, send us your graduation destination, current role and public profile. We only publish what you are comfortable sharing.'}
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 border border-nec-line px-4 py-2 text-sm text-white transition-colors hover:border-nec-cyan hover:text-nec-cyan-hover"
          >
            {isZh ? '提交校友信息' : 'Submit alumni info'}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
