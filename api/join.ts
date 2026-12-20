import type { VercelRequest, VercelResponse } from '@vercel/node'

/**
 * POST /api/join
 *
 * Receives NEC membership application data from the website join form and
 * writes a new record to the configured Feishu (Lark) Bitable.
 *
 * Required environment variables:
 *   FEISHU_APP_ID              - Feishu custom app ID
 *   FEISHU_APP_SECRET          - Feishu custom app secret
 *   FEISHU_JOIN_BASE_APP_TOKEN - Bitable app_token (the Base ID)
 *   FEISHU_JOIN_TABLE_ID       - Bitable table_id
 *   FEISHU_JOIN_FIELD_NAME     - Field name/id for applicant name
 *   FEISHU_JOIN_FIELD_EMAIL    - Field name/id for email
 *   FEISHU_JOIN_FIELD_PHONE    - Field name/id for phone
 *   FEISHU_JOIN_FIELD_ORG      - Field name/id for organization/school
 *   FEISHU_JOIN_FIELD_ROLE     - Field name/id for intended role
 *   FEISHU_JOIN_FIELD_BIO      - Field name/id for self-introduction
 *
 * Optional:
 *   FEISHU_JOIN_FIELD_SOURCE   - Field name/id for source (defaults to not sent)
 */

interface JoinFormData {
  name: string
  email: string
  phone: string
  organization: string
  role: string
  techStack: string[]
  experience: string
  motivation: string
  availability: string
  contribution: string
  expectations: string
}

/** 客户端可能额外携带的蜜罐字段（正常用户不可见、不会填写） */
interface JoinRequestBody extends Partial<JoinFormData> {
  website?: string
}

// ---------------------------------------------------------------------------
// 输入校验
// ---------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+\d][\d\s-]{4,19}$/

const FIELD_LIMITS: Record<string, number> = {
  name: 50,
  email: 100,
  phone: 30,
  organization: 100,
  role: 50,
  experience: 2000,
  motivation: 2000,
  availability: 500,
  contribution: 2000,
  expectations: 2000,
}

const asString = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/**
 * 校验并规范化请求体。返回错误信息字符串（400）或规范化后的数据。
 * 错误信息面向用户，不包含任何服务端细节。
 */
function validateBody(body: JoinRequestBody): { error?: string; data?: JoinFormData } {
  const data: JoinFormData = {
    name: asString(body.name),
    email: asString(body.email),
    phone: asString(body.phone),
    organization: asString(body.organization),
    role: asString(body.role),
    techStack: Array.isArray(body.techStack)
      ? body.techStack.filter((s): s is string => typeof s === 'string').map((s) => s.trim()).filter(Boolean).slice(0, 20)
      : [],
    experience: asString(body.experience),
    motivation: asString(body.motivation),
    availability: asString(body.availability),
    contribution: asString(body.contribution),
    expectations: asString(body.expectations),
  }

  if (!data.name || !data.email) {
    return { error: '请填写姓名和邮箱' }
  }
  for (const [field, limit] of Object.entries(FIELD_LIMITS)) {
    const value = data[field as keyof JoinFormData]
    if (typeof value === 'string' && value.length > limit) {
      return { error: `字段 ${field} 超出长度限制` }
    }
  }
  if (!EMAIL_RE.test(data.email)) {
    return { error: '邮箱格式不正确' }
  }
  if (data.phone && !PHONE_RE.test(data.phone)) {
    return { error: '手机号格式不正确' }
  }
  return { data }
}

// ---------------------------------------------------------------------------
// 限流与去重（实例内存级；serverless 多实例下为尽力而为，足够挡住简单刷接口）
// ---------------------------------------------------------------------------

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 分钟
const RATE_LIMIT_MAX = 5 // 每 IP 每窗口最多 5 次
const DEDUP_WINDOW_MS = 10 * 60 * 1000 // 同邮箱 10 分钟内去重

const ipHits = new Map<string, number[]>()
const emailSeen = new Map<string, number>()

/** 定期清理过期记录，避免内存膨胀 */
function prune(map: Map<string, number[] | number>, windowMs: number) {
  const now = Date.now()
  for (const [key, value] of map) {
    if (Array.isArray(value)) {
      const kept = value.filter((ts) => now - ts < windowMs)
      if (kept.length === 0) map.delete(key)
      else map.set(key, kept)
    } else if (now - value >= windowMs) {
      map.delete(key)
    }
  }
}

function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string') return fwd.split(',')[0].trim()
  if (Array.isArray(fwd) && fwd.length > 0) return fwd[0]
  return req.socket?.remoteAddress || 'unknown'
}

function isRateLimited(ip: string): boolean {
  prune(ipHits, RATE_LIMIT_WINDOW_MS)
  const now = Date.now()
  const hits = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS)
  if (hits.length >= RATE_LIMIT_MAX) return true
  hits.push(now)
  ipHits.set(ip, hits)
  return false
}

function isDuplicateEmail(email: string): boolean {
  prune(emailSeen, DEDUP_WINDOW_MS)
  const key = email.toLowerCase()
  const last = emailSeen.get(key)
  if (last && Date.now() - last < DEDUP_WINDOW_MS) return true
  emailSeen.set(key, Date.now())
  return false
}

// ---------------------------------------------------------------------------
// 飞书写入
// ---------------------------------------------------------------------------

function getEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`)
  }
  return value
}

async function getTenantAccessToken(appId: string, appSecret: string): Promise<string> {
  const res = await fetch('https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: appId, app_secret: appSecret }),
  })
  const data = await res.json()
  if (data.code !== 0 || !data.tenant_access_token) {
    throw new Error(`Feishu auth failed: ${data.msg || JSON.stringify(data)}`)
  }
  return data.tenant_access_token
}

function buildRecord(fields: JoinFormData): Record<string, unknown> {
  const record: Record<string, unknown> = {}

  const set = (envName: string, value: unknown) => {
    const field = process.env[envName]
    if (field && value !== undefined && value !== '') {
      record[field] = value
    }
  }

  set('FEISHU_JOIN_FIELD_NAME', fields.name)
  set('FEISHU_JOIN_FIELD_EMAIL', fields.email)
  set('FEISHU_JOIN_FIELD_PHONE', fields.phone)
  set('FEISHU_JOIN_FIELD_ORG', fields.organization)
  set('FEISHU_JOIN_FIELD_ROLE', fields.role)
  set('FEISHU_JOIN_FIELD_BIO', [
    fields.experience,
    fields.motivation,
    fields.availability,
    fields.contribution,
    fields.expectations,
  ].filter(Boolean).join('\n\n'))
  set('FEISHU_JOIN_FIELD_TECH_STACK', fields.techStack.join(', '))
  set('FEISHU_JOIN_FIELD_SOURCE', '新能源极客俱乐部官网')

  return record
}

async function writeToFeishuBase(record: Record<string, unknown>): Promise<void> {
  const appId = getEnv('FEISHU_APP_ID')
  const appSecret = getEnv('FEISHU_APP_SECRET')
  const appToken = getEnv('FEISHU_JOIN_BASE_APP_TOKEN')
  const tableId = getEnv('FEISHU_JOIN_TABLE_ID')

  const token = await getTenantAccessToken(appId, appSecret)

  const res = await fetch(
    `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ fields: record }),
    }
  )

  const data = await res.json()
  if (data.code !== 0) {
    throw new Error(`Feishu Bitable write failed: ${data.msg || JSON.stringify(data)}`)
  }
}

// ---------------------------------------------------------------------------
// 入口
// ---------------------------------------------------------------------------

const SUCCESS_RESPONSE = { success: true, message: '申请已提交' }

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  const contentType = req.headers['content-type'] || ''
  if (!contentType.includes('application/json')) {
    return res.status(415).json({ success: false, error: 'Content-Type must be application/json' })
  }

  // 每 IP 限流
  const ip = getClientIp(req)
  if (isRateLimited(ip)) {
    return res.status(429).json({ success: false, error: '提交过于频繁，请稍后再试' })
  }

  try {
    const body = (req.body || {}) as JoinRequestBody

    // 蜜罐：填了隐藏字段的视为机器人，假装成功但不写入
    if (body.website) {
      console.warn('[/api/join] honeypot triggered', { ip })
      return res.status(200).json(SUCCESS_RESPONSE)
    }

    const { error, data } = validateBody(body)
    if (error || !data) {
      return res.status(400).json({ success: false, error: error || '请求参数不正确' })
    }

    // 同邮箱短时间去重：返回成功但跳过写入，避免重复记录
    if (isDuplicateEmail(data.email)) {
      return res.status(200).json(SUCCESS_RESPONSE)
    }

    const record = buildRecord(data)

    if (Object.keys(record).length === 0) {
      console.error('[/api/join] no Feishu field mapping configured (FEISHU_JOIN_FIELD_*)')
      return res.status(500).json({ success: false, error: '提交失败，请稍后再试' })
    }

    await writeToFeishuBase(record)

    return res.status(200).json(SUCCESS_RESPONSE)
  } catch (error) {
    // 细节只进服务端日志，不把内部错误（环境变量缺失、飞书报错等）暴露给客户端
    console.error('[/api/join] error:', error)
    return res.status(500).json({ success: false, error: '提交失败，请稍后再试' })
  }
}
