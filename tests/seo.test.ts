import { describe, expect, it } from 'vitest'
import {
  applyDocumentMeta,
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

  it('updates head tags idempotently, removes canonical/JSON-LD on 404, and preserves verification meta', () => {
    class FakeElement {
      tagName: string
      attrs = new Map<string, string>()
      textContent = ''
      removed = false

      constructor(tagName: string) {
        this.tagName = tagName
      }

      setAttribute(name: string, value: string) {
        this.attrs.set(name, String(value))
      }

      remove() {
        this.removed = true
        const index = head.children.indexOf(this)
        if (index >= 0) head.children.splice(index, 1)
      }
    }

    const head = {
      children: [] as FakeElement[],
      querySelectorAll(selector: string): FakeElement[] {
        const metaMatch = /^meta\[(name|property)="([^"]+)"\]$/.exec(selector)
        if (metaMatch) {
          return head.children.filter(
            (element) =>
              element.tagName === 'meta' &&
              element.attrs.get(metaMatch[1]) === metaMatch[2],
          )
        }
        if (selector === 'link[rel="canonical"]') {
          return head.children.filter(
            (element) =>
              element.tagName === 'link' &&
              element.attrs.get('rel') === 'canonical',
          )
        }
        if (selector === 'script[data-folio-seo]') {
          return head.children.filter(
            (element) =>
              element.tagName === 'script' &&
              element.attrs.has('data-folio-seo'),
          )
        }
        return []
      },
      appendChild(element: FakeElement) {
        head.children.push(element)
        return element
      },
    }

    const documentStub = {
      title: '',
      head,
      createElement: (tagName: string) => new FakeElement(tagName),
    }

    const globals = globalThis as { document?: unknown }
    const previousDocument = globals.document
    globals.document = documentStub

    try {
      const verification = new FakeElement('meta')
      verification.setAttribute('name', 'google-site-verification')
      verification.setAttribute('content', 'token-123')
      head.appendChild(verification)

      const home = getRouteMeta('/')
      applyDocumentMeta(home)
      applyDocumentMeta(home)
      expect(documentStub.title).toBe(home.title)
      expect(
        head.children.filter(
          (element) =>
            element.tagName === 'meta' &&
            element.attrs.get('name') === 'description',
        ),
      ).toHaveLength(1)
      expect(
        head.children.filter(
          (element) => element.tagName === 'link' && element.attrs.get('rel') === 'canonical',
        ),
      ).toHaveLength(1)
      expect(
        head.children.filter(
          (element) => element.attrs.has('data-folio-seo'),
        ),
      ).toHaveLength(1)

      const page = getRouteMeta('/docs/button')
      applyDocumentMeta(page)
      expect(documentStub.title).toBe(page.title)
      const canonical = head.children.find(
        (element) => element.attrs.get('rel') === 'canonical',
      )
      expect(canonical?.attrs.get('href')).toBe(`${SITE_URL}/docs/button`)
      expect(
        head.children.find(
          (element) => element.tagName === 'meta' && element.attrs.get('name') === 'robots',
        ),
      ).toBeUndefined()
      expect(verification.removed).toBe(false)

      const notFound = getRouteMeta('/random')
      applyDocumentMeta(notFound)
      expect(documentStub.title).toBe(notFound.title)
      expect(
        head.children.filter((element) => element.attrs.get('rel') === 'canonical'),
      ).toHaveLength(0)
      expect(
        head.children.filter((element) => element.attrs.has('data-folio-seo')),
      ).toHaveLength(0)
      expect(
        head.children.find(
          (element) =>
            element.tagName === 'meta' &&
            element.attrs.get('name') === 'robots',
        )?.attrs.get('content'),
      ).toBe('noindex, nofollow')
      expect(verification.removed).toBe(false)
    } finally {
      if (previousDocument === undefined) delete globals.document
      else globals.document = previousDocument
    }
  })
})
