import type { ChartFigureColumn, GroupedBarSeries, KpiItem } from '@goodmeow-prj/folio-ui-prj'
import { useEffect, useState } from 'react'
import { ChartFigure, GroupedBarChart, KpiStrip } from '@goodmeow-prj/folio-ui-prj'

interface DailyMetric {
  date: string
  human: number
  bot: number
}

interface VisitorMetrics {
  generatedAt?: string
  source: string
  days: readonly DailyMetric[]
}

const SOURCE = 'folio.goodmeow.my.id Cloudflare Worker requests'
const EMPTY_METRICS: VisitorMetrics = { source: SOURCE, days: [] }
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

function formatDay(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return date
  const month = MONTH_LABELS[Number(match[2]) - 1] ?? match[2]
  return `${month} ${Number(match[3])}`
}

function normalizeMetrics(value: unknown): VisitorMetrics | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as {
    generatedAt?: unknown
    source?: unknown
    days?: unknown
  }
  if (!Array.isArray(raw.days)) return null

  const toCount = (input: unknown) => {
    const count = Number(input)
    return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0
  }
  const days: DailyMetric[] = []

  for (const entry of raw.days) {
    if (typeof entry !== 'object' || entry === null) continue
    const row = entry as Record<string, unknown>
    if (typeof row.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) {
      continue
    }
    days.push({
      date: row.date,
      human: toCount(row.human),
      bot: toCount(row.bot),
    })
  }
  if (days.length === 0) return null
  days.sort((a, b) => a.date.localeCompare(b.date))

  return {
    generatedAt:
      typeof raw.generatedAt === 'string' ? raw.generatedAt : undefined,
    source: typeof raw.source === 'string' && raw.source ? raw.source : SOURCE,
    days,
  }
}

function formatUpdated(value?: string): string {
  if (!value) return 'updated on request'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'updated on request'
  return `updated ${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`
}

function sum(days: readonly DailyMetric[], key: 'human' | 'bot'): number {
  return days.reduce((total, day) => total + day[key], 0)
}

export function VisitorPulse() {
  const [metrics, setMetrics] = useState<VisitorMetrics>(EMPTY_METRICS)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const response = await fetch('/visitor-metrics.json', {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!response.ok) return
        const next = normalizeMetrics(await response.json())
        if (next) setMetrics(next)
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }
      }
    }

    void load()
    return () => controller.abort()
  }, [])

  const days = metrics.days.slice(-7)
  const hasDays = days.length > 0
  const humanTotal = sum(days, 'human')
  const botTotal = sum(days, 'bot')
  const total = humanTotal + botTotal
  const latest = hasDays ? days[days.length - 1] : undefined
  const share = (value: number) =>
    total > 0 ? `${Math.round((value / total) * 1000) / 10}%` : '0%'

  const kpis: readonly KpiItem[] = [
    {
      label: 'Requests',
      value: hasDays ? total.toLocaleString('en-US') : '—',
      delta: hasDays
        ? `${days.length} day${days.length === 1 ? '' : 's'} tracked`
        : 'Awaiting traffic',
    },
    {
      label: 'Human requests',
      value: hasDays ? humanTotal.toLocaleString('en-US') : '—',
      delta: hasDays ? `${share(humanTotal)} of traffic` : 'No data yet',
    },
    {
      label: 'Bot / scanner',
      value: hasDays ? botTotal.toLocaleString('en-US') : '—',
      delta: hasDays ? `${share(botTotal)} of traffic` : 'No data yet',
    },
    {
      label: 'Latest day',
      value: latest ? (latest.human + latest.bot).toLocaleString('en-US') : '—',
      delta: latest ? formatDay(latest.date) : 'No data yet',
    },
  ]

  const labels = days.map((day) => formatDay(day.date))
  const series: readonly GroupedBarSeries[] = [
    { id: 'human', label: 'Human', values: days.map((day) => day.human) },
    {
      id: 'bot',
      label: 'Bot / scanner',
      values: days.map((day) => day.bot),
      tone: 'b',
    },
  ]

  const table: {
    columns: readonly ChartFigureColumn[]
    rows: readonly Record<string, string | number>[]
  } = {
    columns: [
      { key: 'date', header: 'Date' },
      { key: 'human', header: 'Human', align: 'num' },
      { key: 'bot', header: 'Bot / scanner', align: 'num' },
      { key: 'total', header: 'Total', align: 'num' },
    ],
    rows: days.map((day) => ({
      date: formatDay(day.date),
      human: day.human,
      bot: day.bot,
      total: day.human + day.bot,
    })),
  }

  return (
    <div className="folio-web-visitors">
      <KpiStrip items={kpis} />
      {hasDays ? (
        <ChartFigure
          caption="Daily human vs bot/scanner requests"
          fig="Fig. 08"
          source={`Source: ${metrics.source}`}
          table={table}
        >
          <GroupedBarChart
            labels={labels}
            series={series}
            title="Daily visitor requests"
          />
        </ChartFigure>
      ) : (
        <p className="folio-web-note folio-web-visitor-note">
          No requests recorded yet. Daily totals appear here once traffic
          reaches the Worker.
        </p>
      )}
      <p className="folio-web-note folio-web-visitor-note">
        Daily totals from Cloudflare Worker requests (
        {formatUpdated(metrics.generatedAt)}). Bot/scanner traffic is a
        heuristic from user-agent and suspicious paths; no cookies, client
        scripts, or raw IP addresses are stored.
      </p>
    </div>
  )
}
