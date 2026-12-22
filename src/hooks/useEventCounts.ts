import { useMemo } from 'react'
import type { EventCategory, EventStatus, NecEvent } from '@/data/events'

interface EventCounts {
  all: number
  workshop: number
  hackathon: number
  seminar: number
  competition: number
  networking: number
  culture: number
}

/**
 * 计算各分类事件数量的Hook
 * 支持按状态过滤和实时更新
 */
export const useEventCounts = (
  events: NecEvent[],
  status?: EventStatus
): EventCounts => {
  const eventCounts = useMemo(() => {
    // 根据状态过滤事件
    const filteredEvents = status
      ? events.filter(event => event.status === status)
      : events

    // 计算各分类数量
    const counts: EventCounts = {
      all: filteredEvents.length,
      workshop: 0,
      hackathon: 0,
      seminar: 0,
      competition: 0,
      networking: 0,
      culture: 0
    }

    // 统计各分类事件数量（NecEvent.category 排除 'all'，计数键与分类同名）
    filteredEvents.forEach(event => {
      counts[event.category]++
    })

    return counts
  }, [events, status])

  return eventCounts
}

export default useEventCounts

// 导出类型供其他组件使用
export type { EventCounts, EventCategory, EventStatus }
