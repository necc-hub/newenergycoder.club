import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  ACCESS_LABELS,
  BLUEPRINT_ITEMS,
  BUSINESS_ITEMS,
  DECISION_LABELS,
  DATASITE_ITEMS,
  EXCLUDED_ROUTES,
  FLOW_BY_ID,
  FLOW_STAGES,
  GROUP_LABELS,
  PRICING_BY_ID,
  PRICING_NODES,
  ROLE_IDS,
  ROLES,
  SENSITIVITY_LABELS,
  SITE_ITEMS,
  type BlueprintItem,
} from './siteBlueprint'

const VALID_ACCESS = ['view', 'edit', 'none']
const VALID_GROUPS = ['site', 'datasite', 'business']
const VALID_SENSITIVITY = ['public', 'local', 'internal']

function expectFourRoles(roles: BlueprintItem['roles'], label: string) {
  for (const role of ROLE_IDS) {
    expect(roles[role], `${label} 缺少角色 ${role}`).toBeTruthy()
    expect(VALID_ACCESS, `${label} 的 ${role} access 非法`).toContain(roles[role].access)
    expect(roles[role].note.trim().length, `${label} 的 ${role} note 为空`).toBeGreaterThan(0)
  }
  expect(Object.keys(roles).sort()).toEqual([...ROLE_IDS].sort())
}

function appRoutePaths(): string[] {
  const source = readFileSync(new URL('../App.tsx', import.meta.url), 'utf8')
  const routes: string[] = []
  const regex = /<Route\s+path="([^"]+)"/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(source)) !== null) routes.push(match[1])
  return [...new Set(routes)]
}

describe('站点梳理数据契约', () => {
  it('主站 / 数据站 / 业务流程三组与四层角色元数据完整', () => {
    expect(Object.keys(ROLES)).toEqual(ROLE_IDS)
    expect(Object.keys(GROUP_LABELS).sort()).toEqual([...VALID_GROUPS].sort())
    expect(Object.keys(DECISION_LABELS)).toEqual(['undecided', 'keep', 'merge', 'remove'])
    expect(Object.keys(SENSITIVITY_LABELS).sort()).toEqual([...VALID_SENSITIVITY].sort())
    expect(Object.keys(ACCESS_LABELS)).toEqual(['view', 'edit', 'none'])
    for (const role of ROLE_IDS) {
      expect(ROLES[role].label.trim()).not.toBe('')
      expect(ROLES[role].summary.trim()).not.toBe('')
      expect(ROLES[role].scope.length).toBeGreaterThan(0)
    }
  })

  it('所有条目 id 唯一，分组与 kind 一致，四项角色权限齐全', () => {
    const ids = BLUEPRINT_ITEMS.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const item of BLUEPRINT_ITEMS) {
      expect(VALID_GROUPS).toContain(item.group)
      expect(VALID_SENSITIVITY).toContain(item.sensitivity)
      expect(item.title.trim()).not.toBe('')
      expect(item.path.trim()).not.toBe('')
      expect(item.summary.trim()).not.toBe('')
      expectFourRoles(item.roles, item.id)
      if (item.kind === 'page') {
        expect(['site', 'datasite']).toContain(item.group)
      } else {
        expect(item.group).toBe('business')
      }
      if (item.relatedPricing) {
        for (const ref of item.relatedPricing) {
          expect(PRICING_BY_ID[ref], `${item.id} 引用不存在的价格节点 ${ref}`).toBeTruthy()
        }
      }
      if (item.relatedFlow) {
        for (const ref of item.relatedFlow) {
          expect(FLOW_BY_ID[ref], `${item.id} 引用不存在的流程阶段 ${ref}`).toBeTruthy()
        }
      }
    }

    expect(SITE_ITEMS.length + DATASITE_ITEMS.length + BUSINESS_ITEMS.length).toBe(BLUEPRINT_ITEMS.length)
    expect(BUSINESS_ITEMS.some((item) => item.kind === 'pricing')).toBe(true)
    expect(BUSINESS_ITEMS.some((item) => item.kind === 'flow')).toBe(true)
  })

  it('App.tsx 中每条路由都有清单条目或显式排除', () => {
    const routes = appRoutePaths()
    expect(routes.length).toBeGreaterThan(25)

    const inventoryRoutes = new Set(
      BLUEPRINT_ITEMS.map((item) => item.path.split('?')[0]).filter((path) => path.startsWith('/')),
    )
    const excluded = new Set(EXCLUDED_ROUTES.map((route) => route.path))

    for (const route of routes) {
      expect(
        inventoryRoutes.has(route) || excluded.has(route),
        `路由 ${route} 既没有清单条目也没有显式排除`,
      ).toBe(true)
    }

    for (const exclusion of EXCLUDED_ROUTES) {
      expect(exclusion.reason.trim()).not.toBe('')
      expect(routes, `排除项 ${exclusion.path} 不在 App.tsx 路由中`).toContain(exclusion.path)
    }

    expect(inventoryRoutes.has('/')).toBe(true)
    expect(inventoryRoutes.has('/data')).toBe(true)
    expect(inventoryRoutes.has('/robopedia')).toBe(true)
    expect(inventoryRoutes.has('/robopedia-quotes')).toBe(true)
    expect(inventoryRoutes.has('/team/member/:memberId')).toBe(true)
    expect(inventoryRoutes.has('/docs/technical/:slug')).toBe(true)
  })

  it('Robopedia 八个工作台标签全部纳入数据站清单', () => {
    const tabs = [
      'catalog',
      'suppliers',
      'wechat',
      'assets',
      'purchases',
      'steps',
      'registry',
      'selection',
    ]
    const paths = new Set(DATASITE_ITEMS.map((item) => item.path))
    for (const tab of tabs) {
      expect(paths.has(`/robopedia?tab=${tab}`), `缺少工作台标签 ${tab}`).toBe(true)
    }
    expect(paths.has('/data')).toBe(true)
    expect(paths.has('/robopedia-quotes')).toBe(true)
    expect(paths.has('public/robopedia/catalog.json')).toBe(true)
    expect(paths.has('.robopedia/*.json')).toBe(true)
    expect(paths.has('/__robopedia/*')).toBe(true)
  })

  it('游客角色不接触本地数据、支付、供应商与管理后台', () => {
    const visitorHidden = [
      'admin',
      'dashboard',
      'robopedia-suppliers',
      'robopedia-wechat',
      'robopedia-assets',
      'robopedia-purchases',
      'robopedia-steps',
      'robopedia-registry',
      'robopedia-selection',
      'robopedia-quotes',
      'local-api',
      'local-data',
    ]
    for (const id of visitorHidden) {
      const item = BLUEPRINT_ITEMS.find((entry) => entry.id === id)
      expect(item, `缺少条目 ${id}`).toBeTruthy()
      expect(item!.roles.visitor.access, `${id} 应对游客不可见`).toBe('none')
    }
    for (const id of ['home', 'projects', 'data-hub', 'robopedia-catalog', 'public-catalog']) {
      const item = BLUEPRINT_ITEMS.find((entry) => entry.id === id)!
      expect(item.roles.visitor.access, `${id} 应对游客可见`).not.toBe('none')
    }
    expect(BLUEPRINT_ITEMS.find((i) => i.id === 'robopedia-quotes')!.sensitivity).toBe('local')
    expect(BLUEPRINT_ITEMS.find((i) => i.id === 'admin')!.sensitivity).toBe('internal')
    expect(BLUEPRINT_ITEMS.find((i) => i.id === 'public-catalog')!.sensitivity).toBe('public')
  })

  it('角色职责分工：开发者、维护者、运营各有明确可编辑范围', () => {
    const editIds = (role: 'developer' | 'maintainer' | 'operator') =>
      BLUEPRINT_ITEMS.filter((item) => item.roles[role].access === 'edit').map((item) => item.id)

    expect(editIds('developer')).toEqual(
      expect.arrayContaining(['robopedia-selection', 'robopedia-quotes', 'local-api']),
    )
    expect(editIds('maintainer')).toEqual(
      expect.arrayContaining(['team', 'robopedia-registry', 'robopedia-suppliers', 'admin']),
    )
    expect(editIds('operator')).toEqual(
      expect.arrayContaining(['events', 'join', 'sponsors', 'contact', 'robopedia-wechat', 'robopedia-purchases']),
    )
  })
})

describe('价格逻辑节点', () => {
  it('价格节点 id 唯一且四层角色权限齐全，并关联有效流程', () => {
    const ids = PRICING_NODES.map((node) => node.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(PRICING_NODES.length).toBeGreaterThanOrEqual(10)
    for (const node of PRICING_NODES) {
      expect(node.title.trim()).not.toBe('')
      expect(node.rule.trim()).not.toBe('')
      expect(node.detail.trim()).not.toBe('')
      expect(node.sources.length).toBeGreaterThan(0)
      expect(VALID_SENSITIVITY).toContain(node.sensitivity)
      expectFourRoles(node.roles, node.id)
      for (const ref of node.relatedFlow) {
        expect(FLOW_BY_ID[ref], `${node.id} 引用未知流程 ${ref}`).toBeTruthy()
      }
      expect(PRICING_BY_ID[node.id]).toBe(node)
    }
  })

  it('覆盖官方价优先、缺价补位、可靠性、判定、预算、模拟与实付基准规则', () => {
    const text = PRICING_NODES.map(
      (node) => `${node.title}\n${node.rule}\n${node.formula ?? ''}\n${node.detail}\n${(node.exceptions ?? []).join('\n')}`,
    ).join('\n')

    expect(text).toContain('price_cny')
    expect(text).toContain('officialUnpricedPartIds')
    expect(text).toContain('localPrices')
    expect(text).toContain('reliableForBudget')
    expect(text).toContain('pass')
    expect(text).toContain('conditional')
    expect(text).toContain('reject')
    expect(text).toContain('budgetCny / qty')
    expect(text).toContain('selectActuators')
    expect(text).toContain('isUnitPaidRecord')
    expect(text).toContain('淘宝实付单价')
    expect(text).toContain('payment_record')
    expect(text).toContain('medianPaidCny')
    expect(text).toContain('paidToListRatio')
    expect(text).toContain('发票总额')
    expect(text).toContain('均摊价')
  })

  it('覆盖九类报价来源、采购分组、供应商四级分级与红黑榜', () => {
    const sources = [
      'local_sheet',
      'wechat_file',
      'wechat_quote',
      'payment_record',
      'feishu_paid',
      'feishu_quote',
      'taobao_order',
      'robopedia_offer',
      'bom_reference',
    ]
    const text = PRICING_NODES.map((node) => `${node.title}\n${node.rule}\n${node.detail}`).join('\n')
    for (const source of sources) expect(text).toContain(source)
    for (const group of ['hardware', 'mechanical', 'embedded', 'vision', 'equipment']) {
      expect(text).toContain(group)
    }
    for (const stage of ['core', 'repeat', 'backup', 'risk']) {
      expect(text).toContain(stage)
    }
    expect(text).toContain('红榜')
    expect(text).toContain('黑榜')
  })

  it('公开与本地数据边界口径明确', () => {
    const boundary = PRICING_BY_ID['price-data-boundary']
    expect(boundary).toBeTruthy()
    const text = `${boundary.rule}\n${boundary.detail}`
    expect(text).toContain('public/robopedia/catalog.json')
    expect(text).toContain('427')
    expect(text).toContain('.robopedia/*.json')
    expect(text).toContain('/__robopedia/*')
    expect(boundary.sensitivity).toBe('public')
  })
})

describe('开源业务流程', () => {
  it('八个阶段按序排列、权限齐全并关联有效价格节点', () => {
    expect(FLOW_STAGES).toHaveLength(8)
    expect(FLOW_STAGES.map((stage) => stage.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    const ids = FLOW_STAGES.map((stage) => stage.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const stage of FLOW_STAGES) {
      expect(stage.title.trim()).not.toBe('')
      expect(stage.summary.trim()).not.toBe('')
      expect(stage.commands.length).toBeGreaterThan(0)
      expect(stage.outputs.length).toBeGreaterThan(0)
      expect(VALID_SENSITIVITY).toContain(stage.sensitivity)
      expectFourRoles(stage.roles, stage.id)
      for (const ref of stage.relatedPricing) {
        expect(PRICING_BY_ID[ref], `${stage.id} 引用未知价格节点 ${ref}`).toBeTruthy()
      }
      expect(FLOW_BY_ID[stage.id]).toBe(stage)
    }
  })

  it('脚本命令覆盖同步、建模、选型、报价、预算、对账、供应商与公开导出', () => {
    const commands = FLOW_STAGES.flatMap((stage) => stage.commands).join('\n')
    const text = FLOW_STAGES.map(
      (stage) => `${stage.summary}\n${stage.commands.join('\n')}\n${stage.outputs.join('\n')}`,
    ).join('\n')

    for (const command of [
      'pnpm robopedia:sync',
      'pnpm robopedia:sync:code',
      'pnpm robopedia:sync:data',
      'pnpm robopedia:build-local',
      'pnpm robopedia:steps',
      'pnpm robopedia:registry',
      'pnpm robopedia:quotes',
      'pnpm robopedia:quotes:feishu',
      'pnpm robopedia:taobao',
      'pnpm robopedia:wechat',
      'pnpm robopedia:export-public',
      'pnpm robopedia:upload-images',
    ]) {
      expect(commands, `缺少脚本命令 ${command}`).toContain(command)
    }
    expect(text).toContain('selectActuators')
    expect(text).toContain('/robopedia?tab=selection')
    expect(text).toContain('BOM')
    expect(text).toContain('WechatPaymentView')
    expect(text).toContain('public/robopedia/catalog.json')
  })
})
