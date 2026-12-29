import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

function read(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf-8')
}

function filesUnder(relativeDirectory: string, extensions: RegExp): string[] {
  return readdirSync(resolve(repoRoot, relativeDirectory)).flatMap((entry) => {
    const relativePath = join(relativeDirectory, entry)
    const fullPath = resolve(repoRoot, relativePath)
    if (statSync(fullPath).isDirectory()) {
      return filesUnder(relativePath, extensions)
    }
    return extensions.test(entry) ? [relativePath] : []
  })
}

describe('repo hygiene', () => {
  it('keeps package metadata synced with VERSION and MIT', () => {
    const pkg = JSON.parse(read('package.json')) as {
      name?: string
      version?: string
      license?: string
      private?: boolean
      dependencies?: Record<string, string>
    }

    expect(pkg.name).toBe('folio-ui-prj-web')
    expect(pkg.version).toBe(read('VERSION').trim())
    expect(pkg.license).toBe('MIT')
    const license = read('LICENSE')
    expect(license).toContain('MIT License')
    expect(license).toContain('Copyright (c) 2026 Harun Al Rasyid')
    expect(license).toContain('Permission is hereby granted')
    expect(pkg.private).toBe(true)
    expect(Object.keys(pkg.dependencies ?? {}).sort()).toEqual([
      '@goodmeow-prj/folio-ui-prj',
      'react',
      'react-dom',
    ])
  })

  it('pins Docker builds to the Node version declared in .nvmrc', () => {
    expect(read('Dockerfile')).toContain(
      `FROM node:${read('.nvmrc').trim()}-alpine AS build`,
    )
  })

  it('contains no machine-specific paths or old GitHub repository links', () => {
    const oldPackageName = ['folio', 'ui', 'framework'].join('-')
    const files = [
      ...filesUnder('src', /\.(ts|tsx|css)$/),
      ...filesUnder('scripts', /\.(mjs|mts)$/),
      ...filesUnder('worker', /\.(js|sql)$/),
      ...filesUnder('public', /.*/),
      'AGENTS.md',
      'index.html',
      'README.md',
      'wrangler.jsonc',
      'Dockerfile',
      'nginx.conf',
      'docker-compose.yml',
      '.dockerignore',
      '.gitignore',
      'package.json',
      'package-lock.json',
      'CHANGELOG.md',
      'THIRD_PARTY_NOTICES.md',
    ]
    const forbidden = new RegExp(
      `/mnt/data/|/home/[a-z]|github\\.com/goodmeow/${oldPackageName}\\b|${oldPackageName}`,
    )

    for (const file of files) {
      expect(read(file), file).not.toMatch(forbidden)
    }
  })

  it('keeps README short and focused on dev and deploy', () => {
    const readme = read('README.md')
    expect(readme).toContain('https://folio.goodmeow.my.id')
    expect(readme.split('\n').length).toBeLessThan(40)
  })

  it('ships agent guidance for conventions, tests, and deployment', () => {
    const agents = read('AGENTS.md')
    for (const text of [
      'npm test',
      'npm run build',
      'npm run verify:dist',
      'src/docs/versions',
      'wrangler.jsonc',
      'Cloudflare',
      'MIT',
    ]) {
      expect(agents).toContain(text)
    }
  })
})
