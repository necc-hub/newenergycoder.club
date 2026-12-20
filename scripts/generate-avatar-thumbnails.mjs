// Run manually after changing team images. Requires curl; normal builds stay offline.
import { execFile } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import sharp from 'sharp'
import { normalizePath, runnerImport } from 'vite'

const { module: team } = await runnerImport('./src/lib/i18n/constants/team.ts', {
  configFile: false,
  resolve: { alias: { '@': normalizePath(resolve('src')) } },
})
const groups = ['maintainers', 'sigMaintainers', 'earlyFounders', 'developers', 'designers', 'contributors']
const members = groups.flatMap(group => team[group])
const queue = members.filter(m => m.image?.startsWith('https://cdn.newenergycoder.club/images/'))
const dir = 'public/images/avatars'
await mkdir(dir, { recursive: true })
const sources = new Map()
const bytes = { original: 0, 96: 0, 144: 0 }
const run = promisify(execFile)
async function worker() {
  while (queue.length) {
    const { id, image } = queue.shift()
    if (!/^[\w-]+$/.test(id)) throw new Error(`Invalid member id: ${id}`)
    try {
      const { stdout } = await run('curl', ['-fsS', '--max-time', '25', '--retry', '1', new URL(image).href], {
        encoding: 'buffer', maxBuffer: 16 * 1024 * 1024,
      })
      // Allow recoverable JPEG warnings, but still reject decoding errors.
      const input = sharp(stdout, { failOn: 'error' }).rotate()
      for (const size of [96, 144]) {
        const info = await input.clone().resize(size, size, { fit: 'cover' })
          .webp({ quality: 80 }).toFile(`${dir}/${id}-${size}.webp`)
        bytes[size] += info.size
      }
      bytes.original += stdout.length
      sources.set(image, id)
    } catch (error) {
      console.error(id, error.message)
      process.exitCode = 1
    }
  }
}
await Promise.all(Array.from({ length: 5 }, worker))
console.log('Generated:', sources.size, 'members:', members.length, 'bytes:', bytes)
if (!process.exitCode) {
  const manifest = Object.fromEntries([...sources].sort())
  await writeFile('src/lib/team/avatarThumbnails.json', JSON.stringify(manifest, null, 2) + '\n')
}
