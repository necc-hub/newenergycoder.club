#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const lock = JSON.parse(fs.readFileSync(path.join(root, 'robopedia.lock.json'), 'utf8'))
const args = process.argv.slice(2)
const codeOnly = args.includes('--code-only')
const dataOnly = args.includes('--data-only')

function argValue(flag) {
  const i = args.indexOf(flag)
  return i >= 0 ? args[i + 1] : undefined
}

const workspaceDir = path.resolve(
  argValue('--workspace')
    || process.env.ROBOWIKI_WORKSPACE_DIR
    || path.resolve(root, '..'),
)

function run(cmd, cmdArgs, cwd = root) {
  execFileSync(cmd, cmdArgs, { cwd, stdio: 'inherit' })
}

function capture(cmd, cmdArgs, cwd) {
  return execFileSync(cmd, cmdArgs, { cwd, encoding: 'utf8' }).trim()
}

function findPython() {
  for (const candidate of [process.env.PYTHON, 'python', 'python3', 'py'].filter(Boolean)) {
    const probe = spawnSync(candidate, ['-c', 'import sys'], { stdio: 'ignore' })
    if (!probe.error && probe.status === 0) return candidate
  }
  throw new Error('未找到可用的 Python 3（可设置 PYTHON 环境变量）')
}

function syncRepo(repoSlug, targetDir, commit) {
  const url = `https://github.com/${repoSlug}.git`
  if (!fs.existsSync(path.join(targetDir, '.git'))) {
    fs.mkdirSync(path.dirname(targetDir), { recursive: true })
    console.log(`克隆 ${url} -> ${targetDir}`)
    run('git', ['clone', url, targetDir])
  }

  const dirty = capture('git', ['status', '--porcelain'], targetDir)
  const current = capture('git', ['rev-parse', 'HEAD'], targetDir)
  if (current !== commit) {
    run('git', ['fetch', 'origin', commit], targetDir)
    if (dirty) {
      throw new Error(`${targetDir} 有未提交改动，拒绝切换到 ${commit.slice(0, 8)}；请先处理改动或另设 --workspace`)
    }
    run('git', ['checkout', '--detach', commit], targetDir)
  }
  const resolved = capture('git', ['rev-parse', 'HEAD'], targetDir)
  if (resolved !== commit) {
    throw new Error(`${targetDir} HEAD=${resolved}，期望 ${commit}`)
  }
  console.log(`${repoSlug} 已锁定在 ${resolved.slice(0, 12)}`)
  return targetDir
}

const manifest = {
  syncedAt: new Date().toISOString(),
  workspaceDir,
  repos: {},
  lock: path.join(root, 'robopedia.lock.json'),
}

if (!dataOnly) {
  const dataRepoDir = path.join(workspaceDir, 'RoboWiki')
  const siteRepoDir = path.join(workspaceDir, 'RoboWiki.github.io')
  syncRepo(lock.sourceRepo, dataRepoDir, lock.dataCommit)
  syncRepo(lock.siteRepo, siteRepoDir, lock.siteCommit)
  manifest.repos.data = { dir: dataRepoDir, commit: lock.dataCommit }
  manifest.repos.site = { dir: siteRepoDir, commit: lock.siteCommit }
}

if (!codeOnly) {
  const py = findPython()
  const pyArgs = [path.join(root, 'scripts', 'robopedia', 'fetch_data.py'), '--root', root]
  if (args.includes('--force')) pyArgs.push('--force')
  run(py, pyArgs, root)
}

const pathsFile = path.join(root, '.robopedia', 'paths.json')
if (fs.existsSync(pathsFile)) {
  manifest.paths = JSON.parse(fs.readFileSync(pathsFile, 'utf8'))
}
fs.mkdirSync(path.join(root, '.robopedia'), { recursive: true })
fs.writeFileSync(
  path.join(root, '.robopedia', 'sync-manifest.json'),
  JSON.stringify(manifest, null, 2),
)
console.log('RoboWiki 同步完成，记录见 .robopedia/sync-manifest.json')
