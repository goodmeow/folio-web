export const COMPONENT_PAGE_IDS = [
  'overview',
  'theme',
  'button',
  'segmented',
  'text-input',
  'badge',
  'tooltip',
  'dialog',
  'drawer',
  'theme-panel',
  'masthead-band',
  'kpi-strip',
  'grid-overlay',
  'data-table',
  'data-index-table',
  'chart-figure',
  'unit-matrix',
  'stacked-bar-chart',
  'dumbbell-chart',
  'rotated-bars-stage',
  'heatmap',
  'waffle-lattice',
  'likert-bars',
  'scroll-line-chart',
  'scrolly-stacked-columns',
  'scatter-plot',
] as const

export const GUIDE_PAGE_IDS = [
  'getting-started',
  'tailwind',
  'accessibility',
  'theming',
  'hooks',
  'utilities',
  'theme-api',
  'changelog',
  'license',
] as const

export type PageId = (typeof COMPONENT_PAGE_IDS)[number]
export type GuidePageId = (typeof GUIDE_PAGE_IDS)[number]
