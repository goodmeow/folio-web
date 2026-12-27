import type { ReactNode } from 'react'
import {
  ChartFigure,
  GroupedBarChart,
  Heatmap,
  LineChart,
  RiskMatrix,
  ScatterPlot,
  StackedBarChart,
  WaterfallChart,
  type ChartFigureColumn,
  type GroupedBarSeries,
  type LineChartSeries,
  type RiskMatrixItem,
  type ScatterPoint,
  type WaterfallItem,
} from '@goodmeow-prj/folio-ui-prj'

type FigureTable = {
  columns: readonly ChartFigureColumn[]
  rows: readonly Record<string, ReactNode>[]
}

const STACKED_SEGMENTS = [
  { key: 'print', label: 'Print', value: 54, series: 'a' },
  { key: 'digital', label: 'Digital', value: 32, series: 'b' },
  { key: 'audio', label: 'Audio', value: 14, series: 'c' },
] as const

const STACKED_TABLE: FigureTable = {
  columns: [
    { key: 'channel', header: 'Channel' },
    { key: 'share', header: 'Share', align: 'num' },
  ],
  rows: STACKED_SEGMENTS.map((segment) => ({
    channel: segment.label,
    share: segment.value + '%',
  })),
}

const HEATMAP_ROWS = ['Mon', 'Tue', 'Wed', 'Thu'] as const
const HEATMAP_COLUMNS = ['09:00', '12:00', '15:00', '18:00'] as const
const HEATMAP_VALUES: readonly (readonly number[])[] = [
  [12, 18, 24, 30],
  [14, 22, 28, 26],
  [16, 25, 34, 29],
  [10, 17, 21, 33],
]

const HEATMAP_TABLE: FigureTable = {
  columns: [
    { key: 'day', header: 'Day' },
    { key: '09:00', header: '09:00', align: 'num' },
    { key: '12:00', header: '12:00', align: 'num' },
    { key: '15:00', header: '15:00', align: 'num' },
    { key: '18:00', header: '18:00', align: 'num' },
  ],
  rows: HEATMAP_ROWS.map((day, rowIndex) => ({
    day,
    '09:00': HEATMAP_VALUES[rowIndex][0],
    '12:00': HEATMAP_VALUES[rowIndex][1],
    '15:00': HEATMAP_VALUES[rowIndex][2],
    '18:00': HEATMAP_VALUES[rowIndex][3],
  })),
}

const SCATTER_POINTS: readonly ScatterPoint[] = [
  { id: 'acme', label: 'Acme', x: 3, y: 62, category: 'Enterprise' },
  { id: 'atlas', label: 'Atlas', x: 9, y: 86, category: 'Enterprise' },
  { id: 'arbor', label: 'Arbor', x: 5, y: 71, category: 'Enterprise' },
  { id: 'north', label: 'North', x: 5, y: 74, category: 'SMB' },
  { id: 'pine', label: 'Pine', x: 2, y: 55, category: 'SMB' },
  { id: 'fern', label: 'Fern', x: 7, y: 68, category: 'SMB' },
  { id: 'civic', label: 'Civic', x: 7, y: 58, category: 'Public' },
  { id: 'harbor', label: 'Harbor', x: 4, y: 49, category: 'Public' },
  { id: 'metro', label: 'Metro', x: 8, y: 63, category: 'Public' },
  { id: 'beacon', label: 'Beacon', x: 1, y: 44, category: 'Public' },
]

const SCATTER_CATEGORIES = ['Enterprise', 'SMB', 'Public'] as const

const SCATTER_TABLE: FigureTable = {
  columns: [
    { key: 'company', header: 'Company' },
    { key: 'category', header: 'Category' },
    { key: 'retention', header: 'Retention', align: 'num' },
    { key: 'nps', header: 'NPS', align: 'num' },
  ],
  rows: SCATTER_POINTS.map((point) => ({
    company: point.label ?? point.id,
    category: point.category,
    retention: point.x,
    nps: point.y,
  })),
}

const WATERFALL_ITEMS: readonly WaterfallItem[] = [
  { id: 'revenue', label: 'Revenue', value: 140 },
  { id: 'newsprint', label: 'Newsprint', value: -42 },
  { id: 'production', label: 'Production', value: -26 },
  { id: 'gross', label: 'Gross profit', value: 72, kind: 'total' },
  { id: 'staff', label: 'Staff', value: -28 },
  { id: 'marketing', label: 'Marketing', value: -16 },
  { id: 'profit', label: 'Profit', value: 28, kind: 'total' },
]

function formatMillions(value: number): string {
  return value < 0 ? `-$${Math.abs(value)}M` : `$${value}M`
}

const WATERFALL_TABLE: FigureTable = {
  columns: [
    { key: 'step', header: 'Step' },
    { key: 'value', header: 'Value', align: 'num' },
    { key: 'kind', header: 'Kind' },
  ],
  rows: WATERFALL_ITEMS.map((item) => ({
    step: item.label,
    value: formatMillions(item.value),
    kind: item.kind ?? 'delta',
  })),
}

const LINE_LABELS = ['2021', '2022', '2023', '2024', '2025'] as const

const LINE_SERIES: readonly LineChartSeries[] = [
  { id: 'print', label: 'Print', values: [68, 63, 57, 51, 45] },
  { id: 'digital', label: 'Digital', values: [24, 28, 33, 38, 43], tone: 'b' },
  { id: 'audio', label: 'Audio', values: [8, 9, 10, 11, 12], tone: 'c' },
]

const LINE_TABLE: FigureTable = {
  columns: [
    { key: 'year', header: 'Year' },
    { key: 'print', header: 'Print', align: 'num' },
    { key: 'digital', header: 'Digital', align: 'num' },
    { key: 'audio', header: 'Audio', align: 'num' },
  ],
  rows: LINE_LABELS.map((year, index) => ({
    year,
    print: `${LINE_SERIES[0].values[index]}%`,
    digital: `${LINE_SERIES[1].values[index]}%`,
    audio: `${LINE_SERIES[2].values[index]}%`,
  })),
}

const GROUPED_LABELS = ['2022', '2023', '2024', '2025'] as const

const GROUPED_SERIES: readonly GroupedBarSeries[] = [
  { id: 'actual', label: 'Actual', values: [78, 92, 104, 118] },
  { id: 'budget', label: 'Budget', values: [80, 90, 100, 112], tone: 'b' },
]

const GROUPED_TABLE: FigureTable = {
  columns: [
    { key: 'year', header: 'Year' },
    { key: 'actual', header: 'Actual', align: 'num' },
    { key: 'budget', header: 'Budget', align: 'num' },
  ],
  rows: GROUPED_LABELS.map((year, index) => ({
    year,
    actual: `$${GROUPED_SERIES[0].values[index]}k`,
    budget: `$${GROUPED_SERIES[1].values[index]}k`,
  })),
}

const RISK_ITEMS: readonly RiskMatrixItem[] = [
  { id: 'breach', label: 'Data breach', likelihood: 1, impact: 5, tone: 'b' },
  { id: 'vendor', label: 'Vendor lock-in', likelihood: 5, impact: 5, tone: 'a' },
  { id: 'legacy', label: 'Legacy access', likelihood: 2, impact: 4, tone: 'c' },
  { id: 'drift', label: 'Model drift', likelihood: 3, impact: 3, tone: 'a' },
  { id: 'reporting', label: 'Reporting lag', likelihood: 5, impact: 2, tone: 'b' },
  { id: 'supply', label: 'Supply delay', likelihood: 1, impact: 1, tone: 'c' },
  { id: 'quality', label: 'Quality gap', likelihood: 4, impact: 1, tone: 'a' },
]

const RISK_TABLE: FigureTable = {
  columns: [
    { key: 'risk', header: 'Risk' },
    { key: 'likelihood', header: 'Likelihood', align: 'num' },
    { key: 'impact', header: 'Impact', align: 'num' },
  ],
  rows: RISK_ITEMS.map((item) => ({
    risk: item.label,
    likelihood: item.likelihood,
    impact: item.impact,
  })),
}

export function ShowcaseCharts() {
  return (
    <div className="folio-web-charts-grid">
      <ChartFigure
        className="folio-web-chart-wide"
        fig="Fig. 01"
        caption="Revenue mix by channel"
        source="Source: Folio sample data"
        table={STACKED_TABLE}
      >
        <StackedBarChart
          title="Revenue mix"
          format={(value) => value + '%'}
          segments={STACKED_SEGMENTS}
        />
      </ChartFigure>
      <ChartFigure
        fig="Fig. 02"
        caption="Engagement by weekday and time slot"
        source="Source: Folio sample data"
        table={HEATMAP_TABLE}
      >
        <Heatmap
          title="Engagement by slot"
          rows={HEATMAP_ROWS}
          columns={HEATMAP_COLUMNS}
          values={HEATMAP_VALUES}
          min={0}
          max={40}
        />
      </ChartFigure>
      <ChartFigure
        fig="Fig. 03"
        caption="Retention vs NPS by segment"
        source="Source: Folio sample data"
        table={SCATTER_TABLE}
      >
        <ScatterPlot
          title="Retention vs NPS"
          categories={SCATTER_CATEGORIES}
          points={SCATTER_POINTS}
          showTrend
        />
      </ChartFigure>
      <ChartFigure
        fig="Fig. 04"
        caption="Operating profit bridge from revenue to profit"
        source="Source: Folio sample data"
        table={WATERFALL_TABLE}
      >
        <WaterfallChart
          title="Operating profit bridge"
          items={WATERFALL_ITEMS}
          format={formatMillions}
        />
      </ChartFigure>
      <ChartFigure
        fig="Fig. 05"
        caption="Revenue mix share over five years"
        source="Source: Folio sample data"
        table={LINE_TABLE}
      >
        <LineChart
          title="Revenue mix share over five years"
          labels={LINE_LABELS}
          series={LINE_SERIES}
          format={(value) => `${value}%`}
        />
      </ChartFigure>
      <ChartFigure
        fig="Fig. 06"
        caption="Actual vs budget revenue by year"
        source="Source: Folio sample data"
        table={GROUPED_TABLE}
      >
        <GroupedBarChart
          title="Actual vs budget"
          labels={GROUPED_LABELS}
          series={GROUPED_SERIES}
          format={(value) => `$${value}k`}
        />
      </ChartFigure>
      <ChartFigure
        fig="Fig. 07"
        caption="Audit risk register plotted by likelihood and impact"
        source="Source: Folio sample data"
        table={RISK_TABLE}
      >
        <RiskMatrix
          title="Audit risk matrix"
          items={RISK_ITEMS}
          likelihoodLabel="Likelihood"
          impactLabel="Impact"
          max={5}
        />
      </ChartFigure>
    </div>
  )
}
