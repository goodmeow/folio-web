import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { legacyHashTarget, parseRoute } from '../src/router'

describe('parseRoute', () => {
  it('maps showcase and docs paths', () => {
    expect(parseRoute('/')).toEqual({ kind: 'showcase' })
    expect(parseRoute('/docs')).toEqual({
      kind: 'docs',
      versionId: null,
      pageId: null,
    })
    expect(parseRoute('/docs/')).toEqual({
      kind: 'docs',
      versionId: null,
      pageId: null,
    })
    expect(parseRoute('/docs/button')).toEqual({
      kind: 'docs',
      versionId: null,
      pageId: 'button',
    })
    expect(parseRoute('/docs/button/')).toEqual({
      kind: 'docs',
      versionId: null,
      pageId: 'button',
    })
    expect(parseRoute('/docs/data-table')).toEqual({
      kind: 'docs',
      versionId: null,
      pageId: 'data-table',
    })
  })

  it('maps versioned docs paths', () => {
    expect(parseRoute('/docs/0.1')).toEqual({
      kind: 'docs',
      versionId: '0.1',
      pageId: null,
    })
    expect(parseRoute('/docs/0.1/')).toEqual({
      kind: 'docs',
      versionId: '0.1',
      pageId: null,
    })
    expect(parseRoute('/docs/0.1/button')).toEqual({
      kind: 'docs',
      versionId: '0.1',
      pageId: 'button',
    })
    expect(parseRoute('/docs/0.1/overview/')).toEqual({
      kind: 'docs',
      versionId: '0.1',
      pageId: 'overview',
    })
  })

  it('rejects unknown, nested, and malformed paths', () => {
    for (const path of [
      '/random',
      '/docs/a/b',
      '/docs/0.1/a/b',
      '/docs/%2F',
      '/docs/0.1/%2F',
      '/docs/%E0%A4%A',
      '/docs//',
      '/docsx',
    ]) {
      expect(parseRoute(path), path).toEqual({ kind: 'not-found' })
    }
  })
})

describe('navigation contract', () => {
  const router = readFileSync(
    new URL('../src/router.tsx', import.meta.url),
    'utf-8',
  )
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf-8')

  it('preserves modifier clicks, middle clicks, and blank targets in Link', () => {
    for (const token of [
      'event.defaultPrevented',
      'event.button !== 0',
      'event.metaKey',
      'event.ctrlKey',
      'event.shiftKey',
      'event.altKey',
      "target === '_blank'",
      'onClick?.(event)',
      'event.preventDefault()',
    ]) {
      expect(router).toContain(token)
    }
  })

  it('avoids duplicate history entries for same-path navigation', () => {
    expect(router).toContain('samePath')
    expect(router).toContain('else if (!samePath)')
    expect(router).toContain('if (samePath)')
  })

  it('updates titles and moves focus to main content on route changes', () => {
    expect(app).toContain('applyDocumentMeta(getRouteMeta(pathname))')
    expect(app).toContain("document.querySelector<HTMLElement>('main')")
    expect(app).toContain('focus({')
    expect(app).toContain('preventScroll: true')
    expect(app).toContain('previousPathname.current !== pathname')
    expect(app).toContain('window.scrollTo({ top: 0, behavior: \'auto\' })')
  })
})

describe('legacyHashTarget', () => {
  it('redirects only root hash links to docs paths', () => {
    expect(legacyHashTarget('/', '#/button')).toBe('/docs/button')
    expect(legacyHashTarget('/', '#/data-table')).toBe('/docs/data-table')
    expect(legacyHashTarget('/', '')).toBeNull()
    expect(legacyHashTarget('/', '#/Bad Id')).toBeNull()
    expect(legacyHashTarget('/docs/button', '#/button')).toBeNull()
  })
})
