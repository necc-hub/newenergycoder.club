import {
  KNOWLEDGE_POINTS as ELECTRONICS_POINTS,
  SKILL_LEVELS as ELECTRONICS_LEVELS,
  SKILL_MODULES as ELECTRONICS_MODULES,
  type KnowledgePoint,
  type ModuleId,
  type SkillLevel,
  type SkillModule
} from './electronicsBasics'
import { QUESTIONS as ELECTRONICS_QUESTIONS, type QuizQuestion } from './electronicsQuiz'
import { MECHANICAL_LEVELS, MECHANICAL_MODULES, MECHANICAL_POINTS, MECHANICAL_QUESTIONS } from './mechanical'
import { HARDWARE_LEVELS, HARDWARE_MODULES, HARDWARE_POINTS, HARDWARE_QUESTIONS } from './hardware'
import { RECOGNITION_LEVELS, RECOGNITION_MODULES, RECOGNITION_POINTS, RECOGNITION_QUESTIONS } from './recognition'

export type LearningTrackId = 'electronics' | 'mechanical' | 'hardware' | 'recognition'

export interface LearningTrack {
  id: LearningTrackId
  title: string
  shortTitle: string
  headline: string
  description: string
  levels: SkillLevel[]
  modules: SkillModule[]
  points: KnowledgePoint[]
  questions: QuizQuestion[]
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'electronics',
    title: '电控基础',
    shortTitle: '电控',
    headline: '从端子辨认到三环整定',
    description: '先认对连接器和线序，再理解位置环、速度环、电流环如何层层套住电机。',
    levels: ELECTRONICS_LEVELS,
    modules: ELECTRONICS_MODULES,
    points: ELECTRONICS_POINTS,
    questions: ELECTRONICS_QUESTIONS
  },
  {
    id: 'mechanical',
    title: '机械基础',
    shortTitle: '机械',
    headline: '从元件认知到装配识图',
    description: '覆盖材料、标准件、底盘轮系、传动、执行机构、工程图识读与装配配合。',
    levels: MECHANICAL_LEVELS,
    modules: MECHANICAL_MODULES,
    points: MECHANICAL_POINTS,
    questions: MECHANICAL_QUESTIONS
  },
  {
    id: 'hardware',
    title: '硬件基础',
    shortTitle: '硬件',
    headline: '从原理图到限流上电',
    description: '把主控选型、原理图、PCB、电源保护、接口与焊接排障连成一条硬件调试路径。',
    levels: HARDWARE_LEVELS,
    modules: HARDWARE_MODULES,
    points: HARDWARE_POINTS,
    questions: HARDWARE_QUESTIONS
  },
  {
    id: 'recognition',
    title: '图片认知',
    shortTitle: '识图',
    headline: '看图认元件，也要会选会用',
    description: '使用 RoboWiki 实物图与 NEC 教学示意图，考查元件识别、用途、选型与常见装配错误。',
    levels: RECOGNITION_LEVELS,
    modules: RECOGNITION_MODULES,
    points: RECOGNITION_POINTS,
    questions: RECOGNITION_QUESTIONS
  }
]

export const ALL_MODULES = LEARNING_TRACKS.flatMap((track) => track.modules)
export const ALL_POINTS = LEARNING_TRACKS.flatMap((track) => track.points)
export const ALL_QUESTIONS = LEARNING_TRACKS.flatMap((track) => track.questions)

export const MODULE_BY_ID = new Map(ALL_MODULES.map((module) => [module.id, module]))
export const POINT_BY_ID = new Map(ALL_POINTS.map((point) => [point.id, point]))

export function getTrack(trackId: string | null | undefined): LearningTrack {
  return LEARNING_TRACKS.find((track) => track.id === trackId) ?? LEARNING_TRACKS[0]
}

export function getTrackForModule(moduleId: ModuleId): LearningTrack {
  return LEARNING_TRACKS.find((track) => track.modules.some((module) => module.id === moduleId)) ?? LEARNING_TRACKS[0]
}

export function pointsOfModule(moduleId: ModuleId): KnowledgePoint[] {
  return ALL_POINTS.filter((point) => point.moduleId === moduleId).sort((a, b) => a.level - b.level)
}

export type { KnowledgePoint, ModuleId, SkillLevel, SkillModule, QuizQuestion }
