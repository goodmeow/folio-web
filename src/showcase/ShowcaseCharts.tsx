import type { ReactNode } from 'react'
import {
  ChartFigure,
  Heatmap,
  ScatterPlot,
  StackedBarChart,
  type ChartFigureColumn,
  type ScatterPoint,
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
    </div>
  )
}
