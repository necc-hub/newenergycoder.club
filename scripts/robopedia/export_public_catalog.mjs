import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const catalogDir = path.join(rootDir, '.robopedia', 'snapshot', 'data', 'catalog')
const lockFile = path.join(rootDir, 'robopedia.lock.json')
const outFile = path.join(rootDir, 'public', 'robopedia', 'catalog.json')
const imageCdnBase = process.env.ROBOPEDIA_IMAGE_CDN_BASE || 'https://cdn.newenergycoder.club/images/robopedia/parts'

if (!fs.existsSync(catalogDir)) {
  console.error(`未找到本地快照目录：${catalogDir}，请先执行 pnpm robopedia:sync`)
  process.exit(1)
}

const files = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (entry.name.endsWith('.json')) files.push(full)
  }
}
walk(catalogDir)

const items = []
for (const file of files.sort()) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (!Array.isArray(data)) continue
  for (const item of data) {
    if (!item || typeof item !== 'object') continue
    const specs = { ...(item.specs || {}) }
    const compact = { ...item }
    const localImage = typeof specs.image_url === 'string' ? specs.image_url : ''
    if (localImage.startsWith('/parts/')) {
      compact.image_url = `${imageCdnBase}/${localImage.slice('/parts/'.length)}`
    } else if (/^https:\/\//.test(localImage)) {
      compact.image_url = localImage
    }
    delete specs.image_url
    delete specs.doc_pdf
    delete compact.notes
    delete compact.search
    delete compact.origin
    items.push({ ...compact, specs })
  }
}

const lock = fs.existsSync(lockFile) ? JSON.parse(fs.readFileSync(lockFile, 'utf8')) : {}
fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(
  outFile,
  JSON.stringify({
    dataVersion: lock.dataVersion || 'unknown',
    semanticsVersion: lock.counts?.semantics_version || '1.2.0',
    license: lock.license || 'AGPL-3.0',
    parts: items,
  })
)

console.log(`已导出 ${items.length} 个公开部件到 ${outFile}（${Math.round(fs.statSync(outFile).size / 1024)} KB）`)
