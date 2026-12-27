import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

function read(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf-8')
}

const hostSitePath = join(homedir(), 'rev-prox/caddy/conf.d/folio.caddy')

describe('web deployment config', () => {
  it('builds the library and site in Docker and serves dist with nginx', () => {
    const dockerfile = read('Dockerfile')

    expect(dockerfile).toContain('FROM node:24-alpine AS build')
    expect(dockerfile).toContain('RUN npm ci')
    expect(dockerfile).toContain('RUN npm run build')
    expect(dockerfile).toContain('FROM nginx:alpine AS runtime')
    expect(dockerfile).toContain(
      'COPY --from=build /app/dist /usr/share/nginx/html',
    )
    expect(dockerfile).toContain(
      'COPY nginx.conf /etc/nginx/conf.d/default.conf',
    )
  })

  it('provides Cloudflare Pages security and cache headers', () => {
    const headers = read('public/_headers')

    expect(headers).toContain('Content-Security-Policy:')
    expect(headers).toContain("script-src 'self' 'unsafe-inline'")
    expect(headers).toContain('Strict-Transport-Security:')
    expect(headers).toContain('/assets/*')
    expect(headers).toContain('max-age=31536000, immutable')
  })

  it('serves route stubs with SPA fallback, caching, and no directory listing', () => {
    const nginx = read('nginx.conf')

    expect(nginx).toContain('root /usr/share/nginx/html;')
    expect(nginx).toContain('try_files $uri $uri/index.html =404;')
    expect(nginx).toContain('error_page 404 /404.html;')
    expect(nginx).toContain('autoindex off;')
    expect(nginx).toContain('charset utf-8;')
    expect(nginx).toContain('max-age=31536000, immutable')
    expect(nginx).toContain('Cache-Control "no-cache"')
    expect(nginx).toContain('gzip on;')
    expect(nginx).toContain('text/plain')
    expect(nginx).toContain('location ^~ /assets/')
    expect(nginx).not.toContain('~* \\.html')
    expect(nginx).toMatch(/location ~\* \\\.\(\?:js/)
  })

  it('attaches the container to the external web network without host ports', () => {
    const compose = read('docker-compose.yml')

    expect(compose).toContain('container_name: folio-web')
    expect(compose).toContain('dockerfile: Dockerfile')
    expect(compose).toMatch(/context:\s*\./)
    expect(compose).toMatch(/web:\s*\n\s*external: true/)
    expect(compose).not.toMatch(/^\s*ports:/m)
  })

  it('excludes dependencies, build output, and local scratch from Docker builds', () => {
    const dockerignore = read('.dockerignore')

    for (const entry of [
      'node_modules',
      '**/node_modules',
      'dist',
      '**/dist',
      '.git',
      '.github',
      '.opencode',
      '.superpowers',
      'docs/superpowers',
      '.ssr',
      '*.tgz',
      'coverage',
      '*.log',
    ]) {
      expect(dockerignore.split(/\r?\n/)).toContain(entry)
    }
  })

  it('keeps README short with the essential dev and deploy commands', () => {
    const readme = read('README.md')

    for (const text of [
      'npm install',
      'npm run dev',
      'npm run build',
      'npm run verify:dist',
      'docker compose up -d --build',
      'folio.goodmeow.my.id',
    ]) {
      expect(readme, `README missing ${text}`).toContain(text)
    }
    expect(readme.split('\n').length).toBeLessThan(40)
  })

  it.skipIf(!existsSync(hostSitePath))(
    'host Caddy site file proxies folio.goodmeow.my.id with CSP, TLS, and security headers',
    () => {
      const caddy = readFileSync(hostSitePath, 'utf-8')

      for (const text of [
        'folio.goodmeow.my.id',
        'import cf_origin_tls',
        'import sec_headers',
        'import hsts_preload',
        'reverse_proxy folio-web:80',
        "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "object-src 'none'",
        "base-uri 'none'",
        "frame-ancestors 'none'",
      ]) {
        expect(caddy, `host Caddy file missing ${text}`).toContain(text)
      }
    },
  )
})
