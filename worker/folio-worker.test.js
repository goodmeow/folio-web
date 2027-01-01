import { describe, expect, it, vi } from 'vitest'
import worker from './folio-worker.js'

function makeDb({ rows = [], fail = false, missingTable = false } = {}) {
  const calls = []
  let hasTable = !missingTable

  return {
    calls,
    prepare(sql) {
      const statement = {
        args: [],
        bind(...args) {
          this.args = args
          return this
        },
        async run() {
          calls.push({ sql, args: this.args })
          if (fail) throw new Error('D1 unavailable')
          if (!hasTable) {
            if (sql.includes('CREATE TABLE IF NOT EXISTS daily_requests')) {
              hasTable = true
              return { success: true }
            }
            throw new Error(
              'D1_ERROR: no such table: daily_requests: SQLITE_ERROR',
            )
          }
          return { success: true }
        },
        async all() {
          calls.push({ sql, args: this.args })
          if (fail) throw new Error('D1 unavailable')
          if (!hasTable) {
            throw new Error(
              'D1_ERROR: no such table: daily_requests: SQLITE_ERROR',
            )
          }
          return { results: rows }
        },
      }

      return statement
    },
  }
}

function makeEnv({
  rows = [],
  fail = false,
  missingTable = false,
  assetStatus = 200,
} = {}) {
  return {
    DB: makeDb({ rows, fail, missingTable }),
    ASSETS: {
      async fetch(request) {
        const path = new URL(request.url).pathname
        if (assetStatus >= 300 && assetStatus < 400) {
          return new Response(null, {
            status: assetStatus,
            headers: { location: '/docs' },
          })
        }
        return new Response(`<html>${path}</html>`, {
          status: assetStatus,
          headers: { 'content-type': 'text/html; charset=utf-8' },
        })
      },
    },
  }
}

function call(path, { init, env } = {}) {
  const pending = []
  const context = {
    waitUntil(promise) {
      pending.push(promise)
    },
  }
  const testEnv = env ?? makeEnv()

  return {
    env: testEnv,
    pending,
    response: worker.fetch(
      new Request(`https://folio.goodmeow.my.id${path}`, init),
      testEnv,
      context,
    ),
  }
}

describe('folio Cloudflare Worker', () => {
  it('serves the asset response and records human page requests', async () => {
    const result = call('/', {
      init: { headers: { 'user-agent': 'Mozilla/5.0 Firefox/130' } },
    })

    const response = await result.response
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('<html>/</html>')

    await Promise.all(result.pending)
    expect(result.env.DB.calls).toHaveLength(1)
    expect(result.env.DB.calls[0].sql).toContain('INSERT INTO daily_requests')
    expect(result.env.DB.calls[0].args.slice(1)).toEqual([1, 0])
  })

  it('classifies crawlers and scanner paths as bots', async () => {
    const crawler = call('/docs/getting-started', {
      init: { headers: { 'user-agent': 'Googlebot/2.1' } },
    })
    await crawler.response
    await Promise.all(crawler.pending)
    expect(crawler.env.DB.calls[0].args.slice(1)).toEqual([0, 1])

    const scanner = call('/wp-login.php', {
      init: { headers: { 'user-agent': 'Mozilla/5.0' } },
    })
    await scanner.response
    await Promise.all(scanner.pending)
    expect(scanner.env.DB.calls[0].args.slice(1)).toEqual([0, 1])
  })

  it('skips API, asset, static file, non-GET, and redirect requests', async () => {
    const metrics = call('/visitor-metrics.json')
    await metrics.response
    expect(
      metrics.env.DB.calls.some((entry) =>
        entry.sql.includes('INSERT INTO daily_requests'),
      ),
    ).toBe(false)

    for (const path of [
      '/assets/index.js',
      '/favicon.ico',
      '/llms.txt',
      '/docs/app.js',
    ]) {
      const result = call(path)
      await result.response
      await Promise.all(result.pending)
      expect(result.env.DB.calls, path).toHaveLength(0)
    }

    const post = call('/', { init: { method: 'POST' } })
    await post.response
    await Promise.all(post.pending)
    expect(post.env.DB.calls).toHaveLength(0)

    const redirect = call('/docs/button/', {
      env: makeEnv({ assetStatus: 307 }),
    })
    await redirect.response
    await Promise.all(redirect.pending)
    expect(redirect.env.DB.calls).toHaveLength(0)
  })

  it('serves daily visitor metrics from D1 with no-store caching', async () => {
    const result = call('/visitor-metrics.json', {
      env: makeEnv({
        rows: [
          { date: '2026-12-28', human: 5, bot: 2 },
          { date: '2026-12-27', human: 9, bot: 1 },
        ],
      }),
    })
    const response = await result.response

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('content-type')).toContain('application/json')
    expect(await response.json()).toMatchObject({
      source: 'folio.goodmeow.my.id Cloudflare Worker requests',
      days: [
        { date: '2026-12-27', human: 9, bot: 1 },
        { date: '2026-12-28', human: 5, bot: 2 },
      ],
    })
    expect(result.env.DB.calls).toHaveLength(1)
  })

  it('creates daily_requests automatically and retries when D1 has not been migrated', async () => {
    const page = call('/', {
      init: { headers: { 'user-agent': 'Mozilla/5.0 Firefox/130' } },
      env: makeEnv({ missingTable: true }),
    })
    const pageResponse = await page.response
    expect(pageResponse.status).toBe(200)
    await Promise.all(page.pending)

    expect(page.env.DB.calls).toHaveLength(3)
    expect(page.env.DB.calls[0].sql).toContain('INSERT INTO daily_requests')
    expect(page.env.DB.calls[1].sql).toContain(
      'CREATE TABLE IF NOT EXISTS daily_requests',
    )
    expect(page.env.DB.calls[2].sql).toContain('INSERT INTO daily_requests')
    expect(page.env.DB.calls[2].args.slice(1)).toEqual([1, 0])

    const metrics = call('/visitor-metrics.json', {
      env: makeEnv({
        missingTable: true,
        rows: [{ date: '2027-01-01', human: 1, bot: 0 }],
      }),
    })
    const metricsResponse = await metrics.response
    expect(metricsResponse.status).toBe(200)
    expect(metrics.env.DB.calls).toHaveLength(3)
    expect(metrics.env.DB.calls[0].sql).toContain('SELECT date, human, bot')
    expect(metrics.env.DB.calls[1].sql).toContain(
      'CREATE TABLE IF NOT EXISTS daily_requests',
    )
    expect(metrics.env.DB.calls[2].sql).toContain('SELECT date, human, bot')
    expect(await metricsResponse.json()).toMatchObject({
      days: [{ date: '2027-01-01', human: 1, bot: 0 }],
    })
  })

  it('falls back to empty metrics and still serves pages when D1 fails', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const metrics = await call('/visitor-metrics.json', {
        env: makeEnv({ fail: true }),
      }).response

      expect(metrics.status).toBe(200)
      expect(await metrics.json()).toMatchObject({ days: [] })

      const page = call('/', { env: makeEnv({ fail: true }) })
      const response = await page.response
      expect(response.status).toBe(200)
      await Promise.all(page.pending)

      expect(errorSpy).toHaveBeenCalled()
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('prunes rows older than 90 days on the daily cron', async () => {
    const env = makeEnv()
    const pending = []
    await worker.scheduled({}, env, {
      waitUntil(promise) {
        pending.push(promise)
      },
    })
    await Promise.all(pending)

    expect(env.DB.calls).toHaveLength(1)
    expect(env.DB.calls[0].sql).toContain('DELETE FROM daily_requests')
  })
})
