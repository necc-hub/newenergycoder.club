import { describe, expect, it } from 'vitest'
import { parseWorkbenchTab } from './workbenchTabs'

describe('工作台 URL tab 深链解析', () => {
  it('支持合法页签与常用别名，非法值安全回退 null', () => {
    expect(parseWorkbenchTab('selection')).toBe('selection')
    expect(parseWorkbenchTab('catalog')).toBe('catalog')
    expect(parseWorkbenchTab('suppliers')).toBe('suppliers')
    expect(parseWorkbenchTab('MJCF')).toBe('selection')
    expect(parseWorkbenchTab('')).toBeNull()
    expect(parseWorkbenchTab(null)).toBeNull()
    expect(parseWorkbenchTab('../../admin')).toBeNull()
    expect(parseWorkbenchTab('unknown')).toBeNull()
  })
})
