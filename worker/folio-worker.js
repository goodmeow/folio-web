const BOT_UA =
  /bot|crawl|spider|slurp|headless|python|curl|wget|go-http|okhttp|libwww|scan|fetcher|preview|facebookexternalhit|bytespider|claudebot/i
const SCANNER_PATH =
  /\.(git|svn|hg|env|php|asp|aspx)|wp-|\.well-known|cgi-bin|actuator|vendor\/|config|backup/i
const STATIC_PATH =
  /\.(?:js|mjs|css|map|json|png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|eot|txt|xml|webmanifest)$/i
const METRICS_PATH = '/visitor-metrics.json'
const METRICS_SOURCE = 'folio.goodmeow.my.id Cloudflare Worker requests'
const RETENTION_DAYS = 90
const DAILY_REQUESTS_TABLE_SQL = `CREATE TABLE IF NOT EXISTS daily_requests (
  date TEXT PRIMARY KEY,
  human INTEGER NOT NULL DEFAULT 0,
  bot INTEGER NOT NULL DEFAULT 0
)`

function isMissingTableError(error) {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return /no such table/i.test(message)
}

async function withDailyRequestsTable(db, operation) {
  try {
    return await operation()
  } catch (error) {
    if (!isMissingTableError(error)) throw error
    await db.prepare(DAILY_REQUESTS_TABLE_SQL).run()
    return operation()
  }
}

function utcDate(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400000)
    .toISOString()
    .slice(0, 10)
}

function classify(request, pathname) {
  const userAgent = request.headers.get('user-agent') ?? ''
  return BOT_UA.test(userAgent) || SCANNER_PATH.test(pathname)
    ? 'bot'
    : 'human'
}

function shouldRecord(request, url) {
  if (request.method !== 'GET') return false
  const { pathname } = url
  if (
    pathname === METRICS_PATH ||
    pathname.startsWith('/api/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/cdn-cgi/')
  ) {
    return false
  }
  if (SCANNER_PATH.test(pathname)) return true
  return !STATIC_PATH.test(pathname)
}

async function recordRequest(env, request, url) {
  if (!env.DB || !shouldRecord(request, url)) return

  const isBot = classify(request, url.pathname) === 'bot'

  try {
    await withDailyRequestsTable(env.DB, () =>
      env.DB.prepare(
        `INSERT INTO daily_requests (date, human, bot)
         VALUES (?1, ?2, ?3)
         ON CONFLICT(date) DO UPDATE SET
           human = human + excluded.human,
           bot = bot + excluded.bot`,
      )
        .bind(utcDate(), isBot ? 0 : 1, isBot ? 1 : 0)
        .run(),
    )
  } catch (error) {
    console.error('[folio-worker] D1 write failed:', error)
  }
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

async function metricsResponse(env) {
  let results = []
  if (env.DB) {
    try {
      const query = await withDailyRequestsTable(env.DB, () =>
        env.DB.prepare(
          'SELECT date, human, bot FROM daily_requests ORDER BY date DESC LIMIT 90',
        ).all(),
      )
      if (Array.isArray(query.results)) results = query.results
    } catch (error) {
      console.error('[folio-worker] D1 read failed:', error)
    }
  }

  const days = results
    .map((row) => ({
      date: String(row.date),
      human: Number(row.human) || 0,
      bot: Number(row.bot) || 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  return jsonResponse({
    generatedAt: new Date().toISOString(),
    source: METRICS_SOURCE,
    days,
  })
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    if (url.pathname === METRICS_PATH) {
      if (request.method !== 'GET') {
        return new Response('Method Not Allowed', {
          status: 405,
          headers: { Allow: 'GET' },
        })
      }
      return metricsResponse(env)
    }

    const response = await env.ASSETS.fetch(request)
    const isRedirect = response.status >= 300 && response.status < 400

    if (
      !isRedirect &&
      ctx &&
      typeof ctx.waitUntil === 'function' &&
      shouldRecord(request, url)
    ) {
      ctx.waitUntil(recordRequest(env, request, url))
    }

    return response
  },

  async scheduled(_event, env, ctx) {
    if (!env.DB) return

    ctx.waitUntil(
      withDailyRequestsTable(env.DB, () =>
        env.DB.prepare('DELETE FROM daily_requests WHERE date < ?1')
          .bind(utcDate(-RETENTION_DAYS))
          .run(),
      ).catch((error) => {
        console.error('[folio-worker] D1 prune failed:', error)
      }),
    )
  },
}
