import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { renderNotFound, renderRoute } from '../src/ssr'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

function read(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf-8')
}

describe('server rendering', () => {
  it('renders showcase, guides, and versioned docs with real content', () => {
    const home = renderRoute('/')
    expect(home).toContain('Folio UI')
    expect(home).toContain('<main')
    expect(home).toContain('<h1')
    expect(home).toContain('id="visitors"')
    expect(home).toContain('Visitor pulse')
    expect(home.indexOf('id="start"')).toBeLessThan(
      home.indexOf('id="visitors"'),
    )

    const guide = renderRoute('/docs/getting-started')
    expect(guide).toContain('Requirements')
    expect(guide).toContain('Install')

    const agents = renderRoute('/docs/agents')
    expect(agents).toContain('AI Agents')
    expect(agents).toContain('/llms.txt')
    expect(agents).toContain('Machine-readable brief')

    const versioned = renderRoute('/docs/0.1/button')
    expect(versioned).toContain('Button')
    expect(versioned).toContain('Props and exports for')
    expect(versioned).toContain('folio-docs-version-select')

    expect(renderRoute('/docs/0.1/not-a-page')).toContain('Page not found')
    expect(renderRoute('/random')).toContain('Page not found')
    expect(renderNotFound()).toContain('Page not found')
  })

  it('renders crawlable recovery links on the static 404 page', () => {
    const html = renderNotFound()
    expect(html).toContain('href="/docs"')
    expect(html).toContain('href="/docs/getting-started"')
    expect(html).toContain('href="/"')
    expect(html).toContain('<a ')
  })

  it('does not leak a fake window global after rendering', () => {
    renderRoute('/')
    expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined')
  })
})

describe('prerender build contracts', () => {
  it('provides a post-build dist verification script', () => {
    const pkg = JSON.parse(read('package.json')) as {
      scripts?: Record<string, string>
    }
    expect(pkg.scripts?.['verify:dist']).toBe('node scripts/verify-dist.mjs')
    expect(existsSync(resolve(repoRoot, 'scripts/verify-dist.mjs'))).toBe(true)
  })

  it('uses the prerender script instead of route stub scripts', () => {
    const pkg = JSON.parse(read('package.json')) as {
      scripts?: Record<string, string>
    }
    expect(pkg.scripts?.build).toContain('node scripts/prerender.mjs')
    expect(pkg.scripts?.build).not.toContain('write-route-stubs')
    expect(existsSync(resolve(repoRoot, 'scripts/prerender.mjs'))).toBe(true)
    expect(existsSync(resolve(repoRoot, 'scripts/load-ssr.mjs'))).toBe(true)
    expect(read('scripts/prerender.mjs')).toContain('loadSsrModule')
    expect(existsSync(resolve(repoRoot, 'scripts/write-route-stubs.mjs'))).toBe(
      false,
    )
    expect(existsSync(resolve(repoRoot, 'scripts/route-stubs.mjs'))).toBe(false)
  })

  it('configures Cloudflare Worker with static assets, D1 binding, and custom 404', () => {
    const config = JSON.parse(read('wrangler.jsonc')) as {
      name?: string
      main?: string
      assets?: {
        directory?: string
        binding?: string
        not_found_handling?: string
        html_handling?: string
        run_worker_first?: string[]
      }
      d1_databases?: Array<{
        binding?: string
        database_name?: string
        database_id?: string
        migrations_dir?: string
      }>
      triggers?: { crons?: string[] }
    }
    expect(config.name).toBe('folio-web')
    expect(config.main).toBe('worker/folio-worker.js')
    expect(config.assets?.directory).toBe('./dist')
    expect(config.assets?.binding).toBe('ASSETS')
    expect(config.assets?.not_found_handling).toBe('404-page')
    expect(config.assets?.html_handling).toBe('drop-trailing-slash')
    expect(config.assets?.run_worker_first).toEqual([
      '/',
      '/docs',
      '/docs/*',
      '/visitor-metrics.json',
    ])
    expect(config.d1_databases).toEqual([
      {
        binding: 'DB',
        database_name: 'folio-visitor',
        database_id: 'e03c7f85-cd4b-429c-a5aa-c3b1751ca6a0',
        migrations_dir: 'worker/migrations',
      },
    ])
    expect(config.triggers?.crons).toEqual(['17 0 * * *'])
  })

  it('serves unknown page routes through a real 404 page in nginx', () => {
    const nginx = read('nginx.conf')
    expect(nginx).toContain('try_files $uri $uri/index.html =404;')
    expect(nginx).toContain('error_page 404 /404.html;')
    expect(nginx).toContain('location ^~ /assets/')
    expect(nginx).not.toContain('try_files $uri $uri/index.html /index.html;')
  })

  it('passes optional Search Console verification into the Docker build', () => {
    const dockerfile = read('Dockerfile')
    expect(dockerfile).toContain('ARG GOOGLE_SITE_VERIFICATION=""')
    expect(dockerfile).toContain(
      'ENV GOOGLE_SITE_VERIFICATION=$GOOGLE_SITE_VERIFICATION',
    )
  })
})
