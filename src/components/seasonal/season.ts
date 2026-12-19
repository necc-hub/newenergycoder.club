/**
 * 圣诞季时间窗与偏好键。
 * 窗口：12 月 1 日 – 次年 1 月 6 日（主显节），过季组件不渲染任何内容。
 */

export const XMAS_STORAGE_KEY = 'nec-xmas-snow'

export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth() // 0-based：11 = 12 月，0 = 1 月
  const day = date.getDate()
  return month === 11 || (month === 0 && day <= 6)
}
