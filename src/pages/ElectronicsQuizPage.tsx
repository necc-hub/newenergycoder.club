import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  ALL_QUESTIONS,
  LEARNING_TRACKS,
  MODULE_BY_ID,
  getTrack,
  getTrackForModule,
  type LearningTrackId,
  type ModuleId,
  type QuizQuestion
} from '@/data/learning/catalog'
import type { QuizImage } from '@/data/learning/electronicsQuiz'

type Phase = 'setup' | 'playing' | 'result'

const STORAGE_KEY = 'nec-electronics-quiz-v1'

interface StoredProgress {
  bestAccuracy: number
  worstIds: string[]
}

const TYPE_LABEL: Record<QuizQuestion['type'], string> = {
  single: '单选题',
  multiple: '多选题',
  judge: '判断题',
  image: '图片题'
}

const DIFFICULTY_LABEL: Record<QuizQuestion['difficulty'], string> = {
  1: '基础',
  2: '进阶',
  3: '应用'
}

function shuffle<T>(input: T[]): T[] {
  const list = [...input]
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

function isSameAnswer(correct: string[], selected: string[]): boolean {
  if (correct.length !== selected.length) return false
  const sortedCorrect = [...correct].sort()
  const sortedSelected = [...selected].sort()
  return sortedCorrect.every((value, index) => value === sortedSelected[index])
}

function readStored(): StoredProgress {
  if (typeof window === 'undefined') return { bestAccuracy: 0, worstIds: [] }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { bestAccuracy: 0, worstIds: [] }
    const parsed = JSON.parse(raw) as Partial<StoredProgress>
    return {
      bestAccuracy: typeof parsed.bestAccuracy === 'number' ? parsed.bestAccuracy : 0,
      worstIds: Array.isArray(parsed.worstIds) ? parsed.worstIds.filter((id) => typeof id === 'string') : []
    }
  } catch {
    return { bestAccuracy: 0, worstIds: [] }
  }
}

function QuestionFigure({ image }: { image: QuizImage }) {
  return (
    <figure className="mt-6 overflow-hidden rounded-[2px] border border-nec-line bg-nec-ink">
      <div className="flex min-h-[240px] items-center justify-center bg-white p-4 sm:min-h-[320px]">
        <img
          src={image.url}
          alt={image.alt}
          width={image.width}
          height={image.height}
          decoding="async"
          className="h-auto max-h-[360px] w-auto max-w-full object-contain"
        />
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-nec-line px-4 py-3 text-xs leading-relaxed text-nec-body">
        <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-nec-cyan hover:underline">
          {image.source}
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </a>
        <span aria-hidden="true">·</span>
        <span>{image.credit}</span>
      </figcaption>
    </figure>
  )
}

export function ElectronicsQuizPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const track = getTrack(searchParams.get('track'))
  const [phase, setPhase] = useState<Phase>('setup')
  const [moduleFilter, setModuleFilter] = useState<ModuleId | 'all'>(() => {
    const initialTrack = getTrack(searchParams.get('track'))
    const requested = searchParams.get('module')
    return initialTrack.modules.some((module) => module.id === requested) ? (requested as ModuleId) : 'all'
  })
  const [questionCount, setQuestionCount] = useState(() => {
    const requested = Number(searchParams.get('count'))
    return requested === 20 || requested === 45 ? requested : 10
  })
  const [queue, setQueue] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({})
  const [wrongIds, setWrongIds] = useState<string[]>([])
  const [stored, setStored] = useState<StoredProgress>({ bestAccuracy: 0, worstIds: [] })

  useEffect(() => {
    setStored(readStored())
  }, [])

  const activeModule = moduleFilter === 'all' || track.modules.some((module) => module.id === moduleFilter) ? moduleFilter : 'all'
  const available = useMemo(
    () => (activeModule === 'all' ? track.questions : track.questions.filter((question) => question.moduleId === activeModule)),
    [activeModule, track]
  )
  const knownWrongIds = useMemo(
    () => stored.worstIds.filter((id) => ALL_QUESTIONS.some((question) => question.id === id)),
    [stored.worstIds]
  )

  const current = queue[index]
  const currentAnswer = current ? answers[current.id] ?? [] : []
  const currentSubmitted = current ? Boolean(submitted[current.id]) : false
  const correctCount = useMemo(
    () =>
      queue.filter((question) => {
        const selected = answers[question.id]
        return selected ? isSameAnswer(question.answer, selected) : false
      }).length,
    [queue, answers]
  )

  const start = (list: QuizQuestion[]) => {
    if (list.length === 0) return
    setQueue(list)
    setIndex(0)
    setAnswers({})
    setSubmitted({})
    setWrongIds([])
    setPhase('playing')
    window.scrollTo({ top: 0 })
  }

  const startFresh = () => {
    const pool = shuffle(available)
    start(questionCount >= pool.length ? pool : pool.slice(0, questionCount))
  }

  const retryWrong = () => {
    start(shuffle(ALL_QUESTIONS.filter((question) => knownWrongIds.includes(question.id))))
  }

  const selectTrack = (trackId: LearningTrackId) => {
    setModuleFilter('all')
    setQuestionCount(10)
    setSearchParams({ track: trackId })
  }

  const selectModule = (moduleId: ModuleId | 'all') => {
    setModuleFilter(moduleId)
    setQuestionCount(10)
  }

  const selectOption = (optionId: string) => {
    if (!current || currentSubmitted) return
    setAnswers((previous) => {
      const selected = previous[current.id] ?? []
      if (current.type === 'multiple') {
        const next = selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId]
        return { ...previous, [current.id]: next }
      }
      return { ...previous, [current.id]: [optionId] }
    })
  }

  const submitCurrent = () => {
    if (!current || currentAnswer.length === 0) return
    const correct = isSameAnswer(current.answer, currentAnswer)
    setSubmitted((previous) => ({ ...previous, [current.id]: true }))
    if (!correct) {
      setWrongIds((previous) => (previous.includes(current.id) ? previous : [...previous, current.id]))
    }
  }

  const goNext = () => {
    if (index + 1 < queue.length) {
      setIndex(index + 1)
      return
    }
    const mergedWrong = Array.from(new Set([...stored.worstIds, ...wrongIds]))
    const accuracy = queue.length === 0 ? 0 : Math.round((correctCount / queue.length) * 100)
    const next: StoredProgress = {
      bestAccuracy: Math.max(stored.bestAccuracy, accuracy),
      worstIds: mergedWrong
    }
    setStored(next)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }
    setPhase('result')
    window.scrollTo({ top: 0 })
  }

  useEffect(() => {
    if (phase !== 'playing' || !current) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '4') {
        const option = current.options[Number(event.key) - 1]
        if (option) selectOption(option.id)
        return
      }
      if (event.key === 'Enter') {
        if (currentSubmitted) goNext()
        else submitCurrent()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (phase === 'setup') {
    return (
      <div className="bg-nec-void">
        <div className="mx-auto w-full max-w-[960px] px-6 py-16 lg:px-10">
          <Link to={`/learning/electronics?track=${track.id}`} className="inline-flex items-center gap-1 text-sm text-nec-body hover:text-nec-fg">
            <ArrowLeft className="h-4 w-4" />
            返回{track.title}
          </Link>

          <h1 className="mt-6 text-[2rem] font-bold tracking-tight text-nec-fg lg:text-[2.5rem]">机器人工程刷题站</h1>
          <p className="mt-3 max-w-[64ch] text-base leading-[1.75] text-nec-body">
            电控、机械、硬件与图片认知共用错题本。每题提交后给出答案和判断依据，图片题同时标注来源。
          </p>

          <div className="mt-10 space-y-8">
            <div>
              <h2 className="text-sm font-medium text-nec-fg">学习方向</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="刷题方向">
                {LEARNING_TRACKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={item.id === track.id}
                    onClick={() => selectTrack(item.id)}
                    className={`rounded-[2px] border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      item.id === track.id
                        ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan'
                        : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
                    }`}
                  >
                    <span className="block text-base font-medium">{item.title}</span>
                    <span className="mt-1 block text-sm">{item.questions.length} 道题</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-medium text-nec-fg">题目范围</h2>
              <div className="mt-3 flex flex-wrap gap-2" aria-label="题目模块">
                <button
                  type="button"
                  aria-pressed={activeModule === 'all'}
                  onClick={() => selectModule('all')}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    activeModule === 'all' ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan' : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
                  }`}
                >
                  全部模块 · {track.questions.length}
                </button>
                {track.modules.map((module) => {
                  const size = track.questions.filter((question) => question.moduleId === module.id).length
                  return (
                    <button
                      key={module.id}
                      type="button"
                      disabled={size === 0}
                      aria-pressed={activeModule === module.id}
                      onClick={() => selectModule(module.id)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 ${
                        activeModule === module.id ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan' : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
                      }`}
                    >
                      {module.title} · {size}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-medium text-nec-fg">题目数量</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {[10, 20, 0].map((value) => {
                  const count = value === 0 ? available.length : value
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={value !== 0 && available.length < value}
                      aria-pressed={count === questionCount}
                      onClick={() => setQuestionCount(count)}
                      className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 ${
                        count === questionCount ? 'border-nec-cyan bg-nec-cyan/10 text-nec-cyan' : 'border-nec-line text-nec-body hover:border-nec-cyan/40 hover:text-nec-fg'
                      }`}
                    >
                      {value === 0 ? `全部 ${available.length} 题` : `${value} 题`}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={startFresh}>
                开始答题
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              {knownWrongIds.length > 0 && (
                <Button size="lg" variant="outline" className="border-nec-line" onClick={retryWrong}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  重做错题（{knownWrongIds.length}）
                </Button>
              )}
            </div>

            <div className="flex flex-wrap gap-x-8 gap-y-3 border-t border-nec-line pt-6 text-sm text-nec-body">
              <span className="inline-flex items-center gap-2">
                <Trophy className="h-4 w-4 text-nec-cyan" />
                历史最佳正确率：{stored.bestAccuracy}%
              </span>
              <span>错题本：{knownWrongIds.length} 题</span>
              <span>键盘：1–4 选项，Enter 提交/下一题</span>
              <Link to={`/learning/electronics?track=${track.id}`} className="text-nec-cyan hover:underline">先看知识点</Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'result') {
    const total = queue.length
    const accuracy = total === 0 ? 0 : Math.round((correctCount / total) * 100)
    const wrongQuestions = queue.filter((question) => {
      const selected = answers[question.id]
      return !selected || !isSameAnswer(question.answer, selected)
    })

    return (
      <div className="bg-nec-void">
        <div className="mx-auto w-full max-w-[860px] px-6 py-16 lg:px-10">
          <h1 className="text-[2rem] font-bold tracking-tight text-nec-fg">本次结果</h1>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: '答对', value: correctCount },
              { label: '答错', value: total - correctCount },
              { label: '正确率', value: `${accuracy}%` },
              { label: '历史最佳', value: `${stored.bestAccuracy}%` }
            ].map((item) => (
              <div key={item.label} className="rounded-[2px] border border-nec-line bg-nec-ink p-4">
                <p className="text-sm text-nec-body">{item.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-nec-fg">{item.value}</p>
              </div>
            ))}
          </div>

          {wrongQuestions.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-semibold text-nec-fg">错题回顾（{wrongQuestions.length}）</h2>
              <ul className="mt-4 space-y-4">
                {wrongQuestions.map((question) => {
                  const questionTrack = getTrackForModule(question.moduleId)
                  return (
                    <li key={question.id} className="rounded-[2px] border border-nec-line bg-nec-ink p-5">
                      <p className="text-base font-medium text-nec-fg">{question.stem}</p>
                      <p className="mt-2 text-sm text-nec-body">
                        正确答案：{question.options.filter((option) => question.answer.includes(option.id)).map((option) => option.text).join('、')}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-nec-body">{question.explanation}</p>
                      {question.pointId && (
                        <Link
                          to={`/learning/electronics?track=${questionTrack.id}#point-${question.pointId}`}
                          className="mt-2 inline-flex items-center gap-1 text-sm text-nec-cyan hover:underline"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          查看对应知识点
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => setPhase('setup')}>再练一轮</Button>
            {knownWrongIds.length > 0 && (
              <Button size="lg" variant="outline" className="border-nec-line" onClick={retryWrong}>
                <RotateCcw className="mr-2 h-4 w-4" />
                只做错题（{knownWrongIds.length}）
              </Button>
            )}
            <Button size="lg" variant="ghost" asChild>
              <Link to={`/learning/electronics?track=${track.id}`}>回到知识点</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (!current) return null
  const currentCorrect = isSameAnswer(current.answer, currentAnswer)
  const progress = Math.round(((index + (currentSubmitted ? 1 : 0)) / queue.length) * 100)
  const currentTrack = getTrackForModule(current.moduleId)

  return (
    <div className="bg-nec-void">
      <div className="mx-auto w-full max-w-[860px] px-6 py-10 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          <button type="button" onClick={() => setPhase('setup')} className="inline-flex items-center gap-1 text-sm text-nec-body hover:text-nec-fg">
            <ArrowLeft className="h-4 w-4" />
            退出本轮
          </button>
          <span className="text-sm tabular-nums text-nec-body">{index + 1} / {queue.length} · 已答对 {correctCount}</span>
        </div>

        <Progress value={progress} className="mt-4 h-1.5" />

        <div className="mt-8">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-nec-cyan/40 px-2 py-0.5 text-nec-cyan">{TYPE_LABEL[current.type]}</span>
            <span className="rounded-full border border-nec-line px-2 py-0.5 text-nec-body">{DIFFICULTY_LABEL[current.difficulty]}</span>
            <span className="rounded-full border border-nec-line px-2 py-0.5 text-nec-body">{currentTrack.shortTitle} · {MODULE_BY_ID.get(current.moduleId)?.title}</span>
          </div>

          <h2 className="mt-4 text-xl font-semibold leading-relaxed text-nec-fg lg:text-2xl">{current.stem}</h2>
          {current.image && <QuestionFigure image={current.image} />}

          <div className="mt-6 space-y-3">
            {current.options.map((option) => {
              const selected = currentAnswer.includes(option.id)
              const isAnswer = current.answer.includes(option.id)
              let stateClass = 'border-nec-line hover:border-nec-cyan/40'
              if (currentSubmitted) {
                if (isAnswer) stateClass = 'border-emerald-500/60 bg-emerald-500/[0.08]'
                else if (selected) stateClass = 'border-destructive/60 bg-destructive/[0.08]'
                else stateClass = 'border-nec-line opacity-70'
              } else if (selected) {
                stateClass = 'border-nec-cyan bg-nec-cyan/[0.08]'
              }

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => selectOption(option.id)}
                  disabled={currentSubmitted}
                  aria-pressed={selected}
                  className={`flex min-h-11 w-full items-start gap-3 rounded-[2px] border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default ${stateClass}`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-[11px] font-medium ${
                      current.type === 'multiple' ? 'rounded-[4px]' : 'rounded-full'
                    } ${selected ? 'border-nec-cyan bg-nec-cyan text-nec-void' : 'border-nec-line text-nec-body'}`}
                  >
                    {option.id.toUpperCase()}
                  </span>
                  <span className="text-base leading-relaxed text-nec-fg">{option.text}</span>
                  {currentSubmitted && isAnswer && <CheckCircle2 className="ml-auto mt-1 h-4 w-4 shrink-0 text-emerald-500" />}
                  {currentSubmitted && selected && !isAnswer && <XCircle className="ml-auto mt-1 h-4 w-4 shrink-0 text-destructive" />}
                </button>
              )
            })}
          </div>

          {currentSubmitted && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-6 rounded-[2px] border p-4 ${currentCorrect ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-destructive/40 bg-destructive/[0.06]'}`}
            >
              <p className="flex items-center gap-2 text-sm font-medium text-nec-fg">
                {currentCorrect ? <><CheckCircle2 className="h-4 w-4 text-emerald-500" />回答正确</> : <><XCircle className="h-4 w-4 text-destructive" />回答错误</>}
              </p>
              <p className="mt-2 text-sm leading-[1.75] text-nec-body">{current.explanation}</p>
              {current.pointId && (
                <Link
                  to={`/learning/electronics?track=${currentTrack.id}#point-${current.pointId}`}
                  className="mt-2 inline-flex items-center gap-1 text-sm text-nec-cyan hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  查看对应知识点
                </Link>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {!currentSubmitted ? (
              <Button size="lg" onClick={submitCurrent} disabled={currentAnswer.length === 0}>提交答案</Button>
            ) : (
              <Button size="lg" onClick={goNext}>
                {index + 1 === queue.length ? '查看结果' : '下一题'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
            <span className="self-center text-sm text-nec-body">{current.type === 'multiple' ? '多选题：选全才得分' : '单选，可按数字键选择'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ElectronicsQuizPage
