import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Check, Copy } from 'lucide-react'
import { CHANNEL_COPIES, RELEASE_META } from '@/data/updates/electronicsLearning'
import { ALL_POINTS, ALL_QUESTIONS, LEARNING_TRACKS } from '@/data/learning/catalog'

const INK = 'text-[#0B1020]'
const BODY = 'text-[#38455C]'
const MUTED = 'text-[#66718A]'
const LINE = 'border-[#E4E9F2]'
const ACCENT = 'text-[#1A2FA0]'

const TRACK_ROWS = LEARNING_TRACKS.map((track) => ({
  title: track.title,
  points: track.points.length,
  questions: track.questions.length
}))

function Section({
  index,
  title,
  children
}: {
  index: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className={`mt-14 border-t pt-10 ${LINE}`}>
      <p className={`font-mono text-xs tracking-[0.2em] ${MUTED}`}>{index}</p>
      <h2 className={`mt-3 text-[1.5rem] font-semibold tracking-tight ${INK}`}>{title}</h2>
      <div className={`mt-5 space-y-4 text-[1.0625rem] leading-[1.85] ${BODY}`}>{children}</div>
    </section>
  )
}

export function UpdateLearningPage() {
  const [activeChannel, setActiveChannel] = useState(CHANNEL_COPIES[0].id)
  const [copied, setCopied] = useState<string | null>(null)
  const channel = CHANNEL_COPIES.find((item) => item.id === activeChannel) ?? CHANNEL_COPIES[0]

  const copy = async (text: string, key: string) => {
    const markCopied = () => {
      setCopied(key)
      window.setTimeout(() => setCopied(null), 2000)
    }
    try {
      await navigator.clipboard.writeText(text)
      markCopied()
      return
    } catch {
      // 无剪贴板权限时退回 execCommand
    }
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      if (document.execCommand('copy')) markCopied()
      document.body.removeChild(textarea)
    } catch {
      setCopied(null)
    }
  }

  return (
    <div className="bg-[#F4F6FB]">
      <article className="mx-auto w-full max-w-[860px] px-6 py-14 lg:px-8 lg:py-20">
        <Link
          to="/learning/electronics"
          className={`inline-flex items-center gap-1.5 text-sm ${MUTED} transition-colors hover:text-[#0B1020]`}
        >
          <ArrowLeft className="h-4 w-4" />
          返回工程知识库
        </Link>

        {/* 眉标 */}
        <div className={`mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs tracking-[0.14em] ${MUTED}`}>
          <span>RELEASE NOTE</span>
          <span className="text-[#C3CBDA]">/</span>
          <span>{RELEASE_META.version}</span>
          <span className="text-[#C3CBDA]">/</span>
          <span>{RELEASE_META.date}</span>
          <span className="text-[#C3CBDA]">/</span>
          <span>阅读约 6 分钟</span>
        </div>

        <h1 className={`mt-5 text-[2.25rem] font-bold leading-[1.2] tracking-tight sm:text-[2.75rem] ${INK}`}>
          {RELEASE_META.title}
        </h1>
        <p className={`mt-5 max-w-[62ch] text-[1.125rem] leading-[1.8] ${BODY}`}>
          {RELEASE_META.summary}
        </p>

        {/* 摘要 */}
        <div className={`mt-10 border-l-2 border-[#1A2FA0] bg-white px-6 py-5`}>
          <p className={`font-mono text-xs tracking-[0.14em] ${MUTED}`}>摘要</p>
          <ul className={`mt-3 space-y-2 text-[0.9375rem] leading-[1.8] ${BODY}`}>
            <li>· 学习区扩展为电控、机械、硬件、图片认知四个方向</li>
            <li>· 全站 30 个知识点、99 道题，新增图片认知与来源标注</li>
            <li>· 补齐页脚、导航、站点地图入口，并统一到品牌蓝黑 token</li>
          </ul>
        </div>

        <Section index="01 / 背景" title="入门材料缺的不是文章，是顺序">
          <p>
            新队员接触电控，最先遇到的不是控制理论，而是两根长得很像的线：这根是 GH 还是 PH，插反了会不会烧板。
            再往后，才知道驱动器里还套着三个环，而且它们不是并列的三个参数。
          </p>
          <p>
            所以这次没有写成一篇长文，而是按「方向 × 模块 × 能力层级」拆开：电控、机械、硬件和图片认知各自成体系，
            又能通过同一个错题本和刷题流程连起来。
          </p>
        </Section>

        <Section index="02 / 内容" title="30 个知识点，99 道题">
          <p>
            四个方向覆盖机器人装调中最常见的基础问题。每条知识点包含要点、常见错误与原始资料。
          </p>
          <div className={`mt-6 overflow-hidden border bg-white ${LINE}`}>
            <table className="w-full text-left text-sm">
              <thead className={`border-b ${LINE} font-mono text-xs tracking-[0.1em] ${MUTED}`}>
                <tr>
                  <th className="px-4 py-3 font-normal">方向</th>
                  <th className="px-4 py-3 font-normal">知识点</th>
                  <th className="px-4 py-3 font-normal">题目</th>
                </tr>
              </thead>
              <tbody className={BODY}>
                {TRACK_ROWS.map((row) => (
                  <tr key={row.title} className={`border-b last:border-0 ${LINE}`}>
                    <td className="px-4 py-3">{row.title}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{row.points}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{row.questions}</td>
                  </tr>
                ))}
                <tr className={INK}>
                  <td className="px-4 py-3 font-medium">合计</td>
                  <td className="px-4 py-3 font-mono font-medium tabular-nums">{ALL_POINTS.length}</td>
                  <td className="px-4 py-3 font-mono font-medium tabular-nums">{ALL_QUESTIONS.length}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            电控保留 GH/PH 与三环整定；机械新增材料、轮系、传动和工程图；硬件覆盖原理图到限流上电；
            图片认知则把 RoboWiki 实物图与 NEC 自绘示意图变成可判分、可回查的题目。
          </p>
        </Section>

        <Section index="03 / 交互" title="刷题站：答错要能看到理由">
          <p>
            题目按方向和模块组卷，单选、多选、判断与图片题混排。提交后显示判断依据和对应知识点。
            四个方向共用错题本，图片下方同时展示来源和版权说明。
          </p>
          <ul>
            <li>· 四方向切换，按模块与题量组卷：10 题、20 题或全部</li>
            <li>· 图片题：实物图与 NEC 示意图，含替代文本、尺寸和来源链接</li>
            <li>· 键盘操作：1–4 选择，Enter 提交或进入下一题</li>
            <li>· 结果页给出正确率与错题逐条回顾</li>
            <li>· 本地保存历史最佳正确率与错题 id，刷新不丢</li>
          </ul>
        </Section>

        <Section index="04 / 渠道版本" title="三份可直接发布的文案">
          <p>
            同一件事，三种场合需要三种长度。下面三段都已按渠道特性写好，可以整段复制。
          </p>
          <div className="mt-6 bg-white">
            <div className={`flex flex-wrap gap-1 border-b px-3 pt-3 ${LINE}`}>
              {CHANNEL_COPIES.map((item) => {
                const active = item.id === channel.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveChannel(item.id)}
                    className={`-mb-px border border-b-0 px-4 py-2 text-sm transition-colors ${
                      active
                        ? `border-[#E4E9F2] bg-white font-medium ${INK}`
                        : `border-transparent ${MUTED} hover:text-[#0B1020]`
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
            <div className={`border-x border-b px-5 py-5 ${LINE}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className={`max-w-[46ch] text-sm leading-relaxed ${MUTED}`}>{channel.hint}</p>
                <button
                  type="button"
                  onClick={() => copy(channel.body, channel.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 border border-[#C9D3E6] px-3 py-1.5 text-sm text-[#1A2FA0] transition-colors hover:border-[#1A2FA0] hover:bg-[#F4F7FF]"
                >
                  {copied === channel.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      复制全文
                    </>
                  )}
                </button>
              </div>
              <pre
                className={`mt-4 max-h-[520px] overflow-auto whitespace-pre-wrap break-words border bg-[#FBFCFE] p-4 font-sans text-[0.9375rem] leading-[1.9] ${LINE} ${BODY}`}
              >
                {channel.body}
              </pre>
            </div>
          </div>
        </Section>

        <Section index="05 / 品牌口径" title="对外统一说法">
          <p>不管发在哪个渠道，以下三句保持一致，避免每次都要重新想措辞。</p>
          <dl className={`mt-4 divide-y border bg-white text-sm ${LINE}`}>
            {[
              { label: '一句话定位', value: 'NEC 新能源开发者社区：用开源项目连接新能源与软件开发。' },
              { label: '常用标签', value: '开源 · 新能源 · 机器人 · 学生社区' },
              { label: '主入口', value: 'newenergycoder.club → 学习 → 工程知识库' },
              { label: '仓库入口', value: 'github.com/necc-hub/new_energy_coder_club（Gitee 为国内镜像）' }
            ].map((item) => (
              <div key={item.label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-6">
                <dt className={`w-28 shrink-0 ${MUTED}`}>{item.label}</dt>
                <dd className={BODY}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section index="06 / 下一步" title="还差的部分，写在明面上">
          <ul>
            <li>· 继续补齐技能树「待补」格子与更多真实装配图片</li>
            <li>· 重邮机械库待取得可核验原始链接后对照扩充</li>
            <li>· 题库需要按知识点补到每条至少一题</li>
            <li>· 英文版本尚未开始，当前内容为中文</li>
          </ul>
        </Section>

        {/* 文章页脚 */}
        <div className={`mt-16 flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between ${LINE}`}>
          <p className={`text-sm ${MUTED}`}>
            NEC 新能源开发者社区 · {LEARNING_TRACKS.length} 个学习方向 · {ALL_QUESTIONS.length} 道题
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <Link to="/learning/electronics" className={`${ACCENT} hover:underline`}>
              打开知识点
            </Link>
            <Link to="/learning/electronics/quiz" className={`${ACCENT} hover:underline`}>
              开始刷题
            </Link>
            <a
              href="https://github.com/necc-hub/new_energy_coder_club"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 ${ACCENT} hover:underline`}
            >
              仓库
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </article>
    </div>
  )
}

export default UpdateLearningPage
