import { describe, expect, it } from 'vitest'
import {
  canonicalDocsPath,
  getPrerenderPaths,
  getRouteMeta,
  getSitemapPaths,
  SITE_URL,
} from '../src/seo'

describe('SEO route metadata', () => {
  it('gives home unique title, description, canonical, and SoftwareApplication JSON-LD', () => {
    const meta = getRouteMeta('/')
    expect(meta.status).toBe(200)
    expect(meta.title).toBe(
      'Folio UI Framework — Accessible React Editorial Components & Charts',
    )
    expect(meta.description.length).toBeLessThanOrEqual(160)
    expect(meta.canonicalPath).toBe('/')
    expect(meta.jsonLd.some((item) => item['@type'] === 'SoftwareApplication')).toBe(
      true,
    )
    expect(JSON.stringify(meta.jsonLd)).toContain(SITE_URL)
  })

  it('uses canonical overview and version canonical policies', () => {
    expect(getRouteMeta('/docs').canonicalPath).toBe('/docs')
    expect(getRouteMeta('/docs/overview').canonicalPath).toBe('/docs')
    expect(getRouteMeta('/docs/button').canonicalPath).toBe('/docs/button')
    expect(getRouteMeta('/docs/0.1/button').canonicalPath).toBe('/docs/button')
    expect(getRouteMeta('/docs/0.1').canonicalPath).toBe('/docs')
    expect(canonicalDocsPath({ id: '0.1', status: 'archived' }, 'overview')).toBe(
      '/docs/0.1',
    )
    expect(canonicalDocsPath({ id: '0.1', status: 'archived' }, 'button')).toBe(
      '/docs/0.1/button',
    )
    expect(canonicalDocsPath({ id: '0.1', status: 'latest' }, 'button')).toBe(
      '/docs/button',
    )
  })

  it('marks unknown paths 404 with noindex and no canonical/JSON-LD', () => {
    const meta = getRouteMeta('/random')
    expect(meta).toMatchObject({
      status: 404,
      canonicalPath: null,
      robots: 'noindex, nofollow',
      jsonLd: [],
    })
    expect(getRouteMeta('/docs/9.9/button').status).toBe(404)
    expect(getRouteMeta('/docs/0.1/nope').status).toBe(404)
  })

  it('builds complete prerender paths and canonical-only sitemap paths', () => {
    const routes = getPrerenderPaths()
    expect(routes).toEqual(
      expect.arrayContaining([
        '/',
        '/docs',
        '/docs/overview',
        '/docs/button',
        '/docs/0.1',
        '/docs/0.1/button',
        '/docs/0.1/overview',
      ]),
    )
    expect(new Set(routes).size).toBe(routes.length)

    const sitemap = getSitemapPaths()
    expect(sitemap).toEqual(expect.arrayContaining(['/', '/docs', '/docs/button']))
    expect(sitemap).not.toContain('/docs/overview')
    expect(sitemap).not.toContain('/docs/0.1/button')
    expect(new Set(sitemap).size).toBe(sitemap.length)

    const canonicalTitles = sitemap.map((path) => getRouteMeta(path).title)
    expect(new Set(canonicalTitles).size).toBe(canonicalTitles.length)
    for (const path of routes) {
      const meta = getRouteMeta(path)
      expect(meta.description, path).not.toContain('\uFFFD')
      expect(meta.description.length, path).toBeLessThanOrEqual(160)
    }
  })

  it('keeps docs TechArticle and breadcrumb JSON-LD linked to absolute canonical URLs', () => {
    const meta = getRouteMeta('/docs/button')
    const article = meta.jsonLd.find((item) => item['@type'] === 'TechArticle')
    const breadcrumb = meta.jsonLd.find((item) => item['@type'] === 'BreadcrumbList')
    expect(article).toBeDefined()
    expect(breadcrumb).toBeDefined()
    expect(article?.url).toBe(`${SITE_URL}/docs/button`)
    expect(JSON.stringify(breadcrumb)).toContain(`${SITE_URL}/docs/button`)
  })
})
