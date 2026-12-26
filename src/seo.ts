import {
  DOCS_VERSIONS,
  resolveDocsVersion,
  type DocsVersionStatus,
} from './docs/versions'
import { parseRoute } from './router'

export const SITE_URL = 'https://folio.goodmeow.my.id'

const HOME_TITLE =
  'Folio UI Framework — Accessible React Editorial Components & Charts'
const HOME_DESCRIPTION =
  'Folio UI Framework: open-source React 18 editorial design system with 7 WCAG 2.2 AA themes, accessible charts, tables, and zero-FOUC theming.'
const NOT_FOUND_TITLE = 'Page not found — Folio UI Framework'
const NOT_FOUND_DESCRIPTION =
  'The page you requested does not exist or has moved.'

export interface RouteMeta {
  path: string
  title: string
  description: string
  canonicalPath: string | null
  robots?: string
  status: 200 | 404
  ogType: 'website' | 'article'
  jsonLd: readonly Record<string, unknown>[]
}

export function canonicalUrl(path: string): string {
  if (path === '/') return `${SITE_URL}/`
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function canonicalDocsPath(
  version: { id: string; status: DocsVersionStatus },
  pageId: string,
): string {
  const suffix = pageId === 'overview' ? '' : `/${pageId}`
  return version.status === 'latest'
    ? `/docs${suffix}`
    : `/docs/${version.id}${suffix}`
}

function truncateDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  const base = (space > 0 ? cut.slice(0, space) : cut).replace(
    /[.,;:!?-]+$/,
    '',
  )
  return `${base}…`
}

function notFoundMeta(pathname: string): RouteMeta {
  return {
    path: pathname,
    title: NOT_FOUND_TITLE,
    description: NOT_FOUND_DESCRIPTION,
    canonicalPath: null,
    robots: 'noindex, nofollow',
    status: 404,
    ogType: 'website',
    jsonLd: [],
  }
}

export function getRouteMeta(pathname: string): RouteMeta {
  const route = parseRoute(pathname)

  if (route.kind === 'showcase') {
    const latest = DOCS_VERSIONS[0]
    const homeUrl = canonicalUrl('/')
    return {
      path: '/',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      canonicalPath: '/',
      status: 200,
      ogType: 'website',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Folio UI Framework',
          url: homeUrl,
          description: HOME_DESCRIPTION,
          inLanguage: 'en',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Folio UI Framework',
          alternateName: '@goodmeow-prj/folio-ui-prj',
          description: HOME_DESCRIPTION,
          url: homeUrl,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Any',
          softwareVersion: latest.data.meta.packageVersion,
          codeRepository: 'https://github.com/goodmeow/folio-ui',
          license: 'https://github.com/goodmeow/folio-ui/blob/main/LICENSE',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      ],
    }
  }

  if (route.kind !== 'docs') return notFoundMeta(pathname)

  const version = resolveDocsVersion(route.versionId)
  if (!version) return notFoundMeta(pathname)

  const page = version.data.findDocPage(route.pageId ?? 'overview')
  if (!page) return notFoundMeta(pathname)

  const canonicalPath = canonicalDocsPath(version, page.id)
  const pageUrl = canonicalUrl(canonicalPath)
  const description = truncateDescription(page.description)
  const isLatest = version.status === 'latest'
  const docsRoot = canonicalDocsPath(version, 'overview')
  const breadcrumbItems: Record<string, unknown>[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: canonicalUrl('/'),
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Docs',
      item: canonicalUrl(docsRoot),
    },
  ]
  if (page.id !== 'overview') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: page.title,
      item: pageUrl,
    })
  }

  return {
    path: pathname,
    title: isLatest
      ? `${page.title} — Folio UI Framework Docs`
      : `${page.title} — Folio UI Framework Docs (${version.id})`,
    description,
    canonicalPath,
    status: 200,
    ogType: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: page.title,
        description,
        inLanguage: 'en',
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        isPartOf: {
          '@type': 'WebSite',
          name: 'Folio UI Framework',
          url: canonicalUrl('/'),
        },
        about: {
          '@type': 'SoftwareApplication',
          name: 'Folio UI Framework',
          softwareVersion: version.data.meta.packageVersion,
        },
        author: {
          '@type': 'Organization',
          name: 'goodmeow',
          url: 'https://github.com/goodmeow',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbItems,
      },
    ],
  }
}

export function getPrerenderPaths(): string[] {
  const paths = ['/', '/docs', '/docs/overview']

  for (const version of DOCS_VERSIONS) {
    const base = `/docs/${version.id}`
    paths.push(base, `${base}/overview`)
    const ids = [...version.data.componentPageIds, ...version.data.guidePageIds]
    for (const id of ids) paths.push(`${base}/${id}`)
  }

  for (const version of DOCS_VERSIONS) {
    if (version.status !== 'latest') continue
    const ids = [...version.data.componentPageIds, ...version.data.guidePageIds]
    for (const id of ids) paths.push(`/docs/${id}`)
  }

  return [...new Set(paths)]
}

export function getSitemapPaths(): string[] {
  const paths = ['/', '/docs']

  for (const version of DOCS_VERSIONS) {
    const ids = [
      ...version.data.componentPageIds,
      ...version.data.guidePageIds,
    ].filter((id) => id !== 'overview')

    if (version.status === 'latest') {
      for (const id of ids) paths.push(`/docs/${id}`)
    } else {
      paths.push(`/docs/${version.id}`)
      for (const id of ids) paths.push(`/docs/${version.id}/${id}`)
    }
  }

  return [...new Set(paths)]
}

function upsertMeta(
  attribute: 'name' | 'property',
  key: string,
  content?: string,
): void {
  const selector = `meta[${attribute}="${key}"]`
  const existing = Array.from(
    document.head.querySelectorAll<HTMLMetaElement>(selector),
  )
  if (!content) {
    for (const element of existing) element.remove()
    return
  }
  const [first, ...rest] = existing
  for (const element of rest) element.remove()
  const element = first ?? document.createElement('meta')
  if (!first) {
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

export function applyDocumentMeta(meta: RouteMeta): void {
  if (typeof document === 'undefined') return
  document.title = meta.title

  upsertMeta('name', 'description', meta.description)
  upsertMeta('name', 'robots', meta.robots)

  const canonicalLinks = Array.from(
    document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]'),
  )
  if (!meta.canonicalPath) {
    for (const link of canonicalLinks) link.remove()
  } else {
    const [first, ...rest] = canonicalLinks
    for (const link of rest) link.remove()
    const link = first ?? document.createElement('link')
    if (!first) document.head.appendChild(link)
    link.setAttribute('rel', 'canonical')
    link.setAttribute('href', canonicalUrl(meta.canonicalPath))
  }

  const url = meta.canonicalPath
    ? canonicalUrl(meta.canonicalPath)
    : undefined
  upsertMeta('property', 'og:title', meta.title)
  upsertMeta('property', 'og:description', meta.description)
  upsertMeta('property', 'og:url', url)
  upsertMeta('property', 'og:type', meta.ogType)
  upsertMeta('property', 'og:site_name', 'Folio UI Framework')
  upsertMeta('name', 'twitter:card', 'summary')
  upsertMeta('name', 'twitter:title', meta.title)
  upsertMeta('name', 'twitter:description', meta.description)

  const scripts = document.head.querySelectorAll('script[data-folio-seo]')
  for (const script of scripts) script.remove()
  if (meta.jsonLd.length > 0) {
    const script = document.createElement('script')
    script.setAttribute('type', 'application/ld+json')
    script.setAttribute('data-folio-seo', '')
    script.textContent = JSON.stringify(meta.jsonLd)
    document.head.appendChild(script)
  }
}
