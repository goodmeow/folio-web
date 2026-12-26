import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { loadSsrModule } from './load-ssr.mjs'

const rootDir = resolve(import.meta.dirname, '..')
const distDir = join(rootDir, 'dist')
const {
  SITE_URL,
  getPrerenderPaths,
  getRouteMeta,
  getSitemapPaths,
  renderNotFound,
  renderRoute,
} = await loadSsrModule(rootDir)
const template = readFileSync(join(distDir, 'index.html'), 'utf8')

if (!template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html is missing the empty #root placeholder')
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function escapeXml(value) {
  return escapeHtml(value)
}

function fileForRoute(route) {
  if (route === '/') return join(distDir, 'index.html')
  if (!route.startsWith('/docs')) {
    throw new Error(`unexpected prerender route: ${route}`)
  }
  const segments = route.split('/').filter(Boolean)
  if (
    segments[0] !== 'docs' ||
    segments.some((segment) => !/^[a-z0-9.-]+$/.test(segment))
  ) {
    throw new Error(`invalid prerender route: ${route}`)
  }
  return join(distDir, ...segments, 'index.html')
}

function headTags(meta, verification) {
  const tags = [
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
  ]
  if (meta.robots) {
    tags.push(`<meta name="robots" content="${escapeHtml(meta.robots)}" />`)
  }
  if (meta.canonicalPath) {
    tags.push(
      `<link rel="canonical" href="${escapeHtml(canonicalHref(meta.canonicalPath))}" />`,
    )
  }
  tags.push(
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`,
    '<meta property="og:site_name" content="Folio UI Framework" />',
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
  )
  if (meta.canonicalPath) {
    tags.push(
      `<meta property="og:url" content="${escapeHtml(canonicalHref(meta.canonicalPath))}" />`,
    )
  }
  if (verification) {
    tags.push(
      `<meta name="google-site-verification" content="${escapeHtml(verification)}" />`,
    )
  }
  if (meta.jsonLd.length > 0) {
    tags.push(
      `<script type="application/ld+json" data-folio-seo>${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`,
    )
  }
  return tags.join('\n    ')
}

function canonicalHref(path) {
  if (path === '/') return `${SITE_URL}/`
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

function renderHtml(meta, markup, verification) {
  const tags = headTags(meta, verification)
  return template
    .replace(
      /<title>[\s\S]*?<\/title>/,
      () => `<title>${escapeHtml(meta.title)}</title>`,
    )
    .replace('</head>', () => `    ${tags}\n  </head>`)
    .replace(
      '<div id="root"></div>',
      () => `<div id="root">${markup}</div>`,
    )
}

const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim() ?? ''
const routes = getPrerenderPaths()

for (const route of routes) {
  const meta = getRouteMeta(route)
  const markup = renderRoute(route)
  const target = fileForRoute(route)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, renderHtml(meta, markup, verification))
}

const notFoundMeta = getRouteMeta('/__not-found__')
writeFileSync(
  join(distDir, '404.html'),
  renderHtml(notFoundMeta, renderNotFound(), verification),
)

const sitemapUrls = getSitemapPaths()
  .map(
    (path) =>
      `  <url>\n    <loc>${escapeXml(canonicalHref(path))}</loc>\n  </url>`,
  )
  .join('\n')
writeFileSync(
  join(distDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
)

writeFileSync(
  join(distDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
)

console.log(
  `Prerendered ${routes.length} routes + 404.html, sitemap.xml, robots.txt`,
)
