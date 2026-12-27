import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { getThemeInitScript } from '@goodmeow-prj/folio-ui-prj'
import { loadSsrModule } from './load-ssr.mjs'

const rootDir = resolve(import.meta.dirname, '..')
const distDir = join(rootDir, 'dist')
const {
  SITE_URL,
  getPrerenderPaths,
  getRouteMeta,
  getSitemapPaths,
} = await loadSsrModule(rootDir)

if (!existsSync(join(distDir, 'index.html'))) {
  throw new Error('dist/index.html is missing; run npm run build first')
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function canonicalHref(path) {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

function fileForRoute(route) {
  if (route === '/') return join(distDir, 'index.html')
  const segments = route.split('/').filter(Boolean)
  if (
    segments[0] !== 'docs' ||
    segments.some(
      (segment) =>
        segment === '.' ||
        segment === '..' ||
        !/^[a-z0-9.-]+$/.test(segment),
    )
  ) {
    throw new Error(`invalid prerender route: ${route}`)
  }
  return join(distDir, ...segments, 'index.html')
}

function countMatches(html, pattern) {
  return (html.match(pattern) ?? []).length
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

const themeScript = getThemeInitScript()

for (const route of getPrerenderPaths()) {
  const meta = getRouteMeta(route)
  const file = fileForRoute(route)
  assert(existsSync(file), `missing prerendered route ${route}`)
  const html = readFileSync(file, 'utf8')

  assert(
    html.includes(`<title>${escapeHtml(meta.title)}</title>`),
    `${route}: title mismatch`,
  )
  assert(
    html.includes(
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    ),
    `${route}: description mismatch`,
  )
  assert(
    countMatches(html, /<meta name="description"/g) === 1,
    `${route}: expected one meta description`,
  )
  assert(
    countMatches(html, /name="robots"/g) === (meta.robots ? 1 : 0),
    `${route}: unexpected robots meta`,
  )
  assert(
    countMatches(html, /rel="canonical"/g) === (meta.canonicalPath ? 1 : 0),
    `${route}: unexpected canonical link`,
  )
  if (meta.canonicalPath) {
    assert(
      html.includes(
        `<link rel="canonical" href="${escapeHtml(canonicalHref(meta.canonicalPath))}" />`,
      ),
      `${route}: canonical URL mismatch`,
    )
  }
  const jsonLdCount = countMatches(html, /data-folio-seo/g)
  assert(
    jsonLdCount === (meta.jsonLd.length > 0 ? 1 : 0),
    `${route}: unexpected JSON-LD script count`,
  )
  if (meta.jsonLd.length > 0) {
    const match =
      /<script type="application\/ld\+json" data-folio-seo>([\s\S]*?)<\/script>/.exec(
        html,
      )
    assert(match, `${route}: missing JSON-LD script`)
    JSON.parse(match[1])
  }
  const scriptMatch = /<script>([\s\S]*?)<\/script>/.exec(html)
  assert(
    scriptMatch && scriptMatch[1].trim() === themeScript,
    `${route}: zero-FOUC script mismatch`,
  )
  assert(
    html.includes('<div id="root"><') &&
      !html.includes('<div id="root"></div>'),
    `${route}: missing prerendered root content`,
  )
}

const notFound = readFileSync(join(distDir, '404.html'), 'utf8')
assert(
  notFound.includes('<title>Page not found — Folio UI Framework</title>'),
  '404.html: missing title',
)
assert(
  notFound.includes('name="robots" content="noindex, nofollow"'),
  '404.html: missing noindex robots meta',
)
assert(!notFound.includes('rel="canonical"'), '404.html: unexpected canonical')
assert(!notFound.includes('data-folio-seo'), '404.html: unexpected JSON-LD')
for (const href of ['/docs', '/docs/getting-started', '/']) {
  assert(notFound.includes(`href="${href}"`), `404.html: missing link ${href}`)
}
const notFoundScript = /<script>([\s\S]*?)<\/script>/.exec(notFound)
assert(
  notFoundScript && notFoundScript[1].trim() === themeScript,
  '404.html: zero-FOUC script mismatch',
)

const sitemap = readFileSync(join(distDir, 'sitemap.xml'), 'utf8')
assert(
  sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'),
  'sitemap.xml: missing XML declaration',
)
assert(
  !/priority|changefreq|lastmod/.test(sitemap),
  'sitemap.xml: unexpected priority/changefreq/lastmod',
)
for (const path of getSitemapPaths()) {
  assert(
    sitemap.includes(`<loc>${escapeHtml(canonicalHref(path))}</loc>`),
    `sitemap.xml: missing ${path}`,
  )
}
const locCount = countMatches(sitemap, /<loc>/g)
assert(
  locCount === getSitemapPaths().length,
  `sitemap.xml: expected ${getSitemapPaths().length} URLs, found ${locCount}`,
)

const robots = readFileSync(join(distDir, 'robots.txt'), 'utf8')
assert(robots.includes('User-agent: *'), 'robots.txt: missing user agent')
assert(robots.includes('Allow: /'), 'robots.txt: missing allow rule')
assert(
  robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`),
  'robots.txt: missing sitemap reference',
)

const headers = readFileSync(join(distDir, '_headers'), 'utf8')
assert(
  headers.includes('Content-Security-Policy:'),
  '_headers: missing CSP',
)
assert(
  headers.includes('max-age=31536000, immutable'),
  '_headers: missing immutable asset cache',
)

const llms = readFileSync(join(distDir, 'llms.txt'), 'utf8')
assert(
  llms === readFileSync(join(rootDir, 'public', 'llms.txt'), 'utf8'),
  'llms.txt: dist copy differs from public/llms.txt',
)
assert(llms.includes('# Folio UI Framework'), 'llms.txt: missing title')
assert(
  llms.includes('@goodmeow-prj/folio-ui-prj'),
  'llms.txt: missing package name',
)
assert(
  llms.includes('/docs/agents'),
  'llms.txt: missing agent guide link',
)

console.log(
  `Verified ${getPrerenderPaths().length} routes, 404.html, sitemap.xml, robots.txt, llms.txt`,
)
