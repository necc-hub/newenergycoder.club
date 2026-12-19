#!/usr/bin/env node
/**
 * Sync member photos that were still using nickname-fallback avatars.
 *
 * Reads the canonical Feishu bitable (NEC website application form table),
 * finds the given members by name, and downloads their submitted photo into
 * src/image/contributors so the CDN URLs in team.ts resolve.
 *
 * Usage:
 *   node scripts/sync-missing-member-photos.mjs
 *   BIWETING_PHOTO_SOURCE=/path/to/photo.jpg node scripts/sync-missing-member-photos.mjs
 */
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { execFileSync } from 'child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const BASE_TOKEN = 'PKQpbKTkzalCP0s9rAtci4fBnwe'
const TABLE_ID = 'tbl31R1eCgDy8G1I'
const larkBin = process.platform === 'win32' ? 'lark-cli.cmd' : 'lark-cli'
const IMAGE_SOURCE = process.env.BIWETING_PHOTO_SOURCE || ''

const TARGETS = ['夏汪禧', '蒋骋娇', '史正清']

function run(args) {
  return execFileSync(larkBin, args, {
    cwd: ROOT,
    encoding: 'utf-8',
    maxBuffer: 32 * 1024 * 1024,
    timeout: 120000,
    shell: process.platform === 'win32',
  })
}

function findRows(payload) {
  const container = payload?.data ?? {}
  const rows = container.data
  const ids = container.record_id_list ?? []
  const fields = container.fields ?? []
  const nameIdx = fields.findIndex(f => f.includes('真实姓名') || f === '姓名')
  const photoIdx = fields.findIndex(f => f.includes('照片') && !f.includes('其他'))
  if (!Array.isArray(rows) || nameIdx < 0 || photoIdx < 0) {
    throw new Error(`Unexpected table shape: fields=${JSON.stringify(fields)}`)
  }
  return rows.map((row, i) => ({
    recordId: ids[i],
    name: String(row[nameIdx] ?? '').trim(),
    photo: Array.isArray(row[photoIdx]) ? row[photoIdx][0] : null,
  }))
}

async function main() {
  if (IMAGE_SOURCE) {
    const dstDir = path.join(ROOT, 'src', 'image', 'contributors')
    await fs.mkdir(dstDir, { recursive: true })
    const dst = path.join(dstDir, '毕卫亭.jpg')
    await fs.copyFile(IMAGE_SOURCE, dst)
    console.log(`[copy] 毕卫亭 photo -> ${path.relative(ROOT, dst)}`)
  }

  const payload = JSON.parse(run([
    'base', '+record-list',
    '--base-token', BASE_TOKEN,
    '--table-id', TABLE_ID,
    '--limit', '200',
    '--format', 'json',
  ]))

  const rows = findRows(payload)
  const outDir = path.join(ROOT, 'src', 'image', 'contributors')
  await fs.mkdir(outDir, { recursive: true })

  for (const name of TARGETS) {
    const row = rows.find(r => r.name === name && r.photo?.file_token)
    if (!row) {
      console.error(`[skip] ${name}: no photo found in Feishu table`)
      process.exitCode = 1
      continue
    }
    const ext = (path.extname(row.photo.name || '') || '.jpg').toLowerCase()
    const relOut = path.relative(ROOT, path.join(outDir, `${name}${ext}`)).replace(/\\/g, '/')
    console.log(`[download] ${name} (${row.recordId}) -> ${relOut}`)
    try {
      run([
        'base', '+record-download-attachment',
        '--base-token', BASE_TOKEN,
        '--table-id', TABLE_ID,
        '--record-id', row.recordId,
        '--file-token', row.photo.file_token,
        '--output', `./${relOut}`,
        '--overwrite',
      ])
    } catch (err) {
      console.error(`[failed] ${name}: ${err.message}`)
      process.exitCode = 1
    }
  }

  console.log('\nNext: upload src/image/contributors to R2, then run pnpm run build to verify.')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
