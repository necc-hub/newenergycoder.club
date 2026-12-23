export const WORKBENCH_MODES = [
  'catalog',
  'suppliers',
  'wechat',
  'assets',
  'purchases',
  'steps',
  'registry',
  'selection',
] as const

export type WorkbenchTabMode = (typeof WORKBENCH_MODES)[number]

export function parseWorkbenchTab(value: string | null | undefined): WorkbenchTabMode | null {
  if (!value) return null
  const normalized = value.trim().toLowerCase()
  if (normalized === 'model' || normalized === 'mjcf') return 'selection'
  return (WORKBENCH_MODES as readonly string[]).includes(normalized) ? (normalized as WorkbenchTabMode) : null
}
