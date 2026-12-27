import { useState } from 'react'
import {
  Badge,
  BulletChart,
  Button,
  Dialog,
  Drawer,
  KpiStrip,
  RatingScale,
  Segmented,
  StatusCell,
  TextInput,
  Tooltip,
  TrendCell,
  VarianceTable,
  type BulletItem,
  type KpiItem,
  type SegmentedOption,
  type VarianceTableRow,
} from '@goodmeow-prj/folio-ui-prj'
import { Link } from '../router'

type FormatOption = 'print' | 'web' | 'audio'

const FORMAT_OPTIONS: readonly SegmentedOption<FormatOption>[] = [
  { value: 'print', label: 'Print' },
  { value: 'web', label: 'Web' },
  { value: 'audio', label: 'Audio' },
]

const GALLERY_KPIS: readonly KpiItem[] = [
  { label: 'Subscribers', value: '1.4M', delta: '+8.2%' },
  { label: 'Renewal rate', value: '72%', delta: '+3.1 pts' },
]

const VARIANCE_ROWS: readonly VarianceTableRow[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    actual: 1240,
    comparison: 1100,
    note: 'Higher volume',
  },
  {
    id: 'print',
    label: 'Print circulation',
    actual: 520,
    comparison: 560,
    level: 1,
  },
  {
    id: 'digital',
    label: 'Digital subscriptions',
    actual: 430,
    comparison: 340,
    level: 1,
    note: 'Subscriber growth',
  },
  {
    id: 'events',
    label: 'Events & licensing',
    actual: 290,
    comparison: 200,
    level: 1,
    note: 'Live editions',
  },
  {
    id: 'costs',
    label: 'Operating costs',
    actual: 610,
    comparison: 580,
    higherIsBetter: false,
  },
  {
    id: 'staff',
    label: 'Staff costs',
    actual: 440,
    comparison: 400,
    level: 1,
    higherIsBetter: false,
    note: 'Hiring',
  },
  {
    id: 'marketing',
    label: 'Marketing',
    actual: 170,
    comparison: 180,
    level: 1,
    higherIsBetter: false,
    note: 'Lower spend',
  },
  {
    id: 'profit',
    label: 'Operating profit',
    actual: 630,
    comparison: 520,
    total: true,
  },
]

const BULLET_ITEMS: readonly BulletItem[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    value: 132,
    target: 120,
    max: 180,
    ranges: [
      { to: 90, tone: 'low' },
      { to: 140, tone: 'mid' },
      { to: 180, tone: 'high' },
    ],
  },
  {
    id: 'margin',
    label: 'Margin',
    value: 0.34,
    target: 0.4,
    ranges: [
      { to: 0.25, tone: 'low' },
      { to: 0.4, tone: 'mid' },
      { to: 0.5, tone: 'high' },
    ],
  },
  {
    id: 'retention',
    label: 'Retention',
    value: 0.91,
    target: 0.94,
    ranges: [
      { to: 0.8, tone: 'low' },
      { to: 0.92, tone: 'mid' },
      { to: 1, tone: 'high' },
    ],
  },
  {
    id: 'delivery',
    label: 'On-time delivery',
    value: 0.96,
    target: 0.95,
    ranges: [
      { to: 0.7, tone: 'low' },
      { to: 0.9, tone: 'mid' },
      { to: 1, tone: 'high' },
    ],
  },
]

export function ShowcaseGallery() {
  const [published, setPublished] = useState(false)
  const [format, setFormat] = useState<FormatOption>('print')
  const [name, setName] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="folio-web-gallery-grid">
      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">Button</h3>
          <Link className="folio-web-gallery-link" to="/docs/button">
            Button docs
          </Link>
        </div>
        <div className="folio-web-gallery-row">
          <Button
            variant="solid"
            aria-pressed={published}
            onClick={() => setPublished((value) => !value)}
          >
            {published ? 'Published' : 'Publish edition'}
          </Button>
          <Button variant="outline">Save draft</Button>
          <Button variant="ghost">Preview</Button>
        </div>
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">Badge</h3>
          <Link className="folio-web-gallery-link" to="/docs/badge">
            Badge docs
          </Link>
        </div>
        <div className="folio-web-gallery-row">
          <Badge variant="band">Folio 001</Badge>
          <Badge variant="sub">Subscriber</Badge>
          <Badge variant="follow">Follow</Badge>
        </div>
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">Segmented</h3>
          <Link className="folio-web-gallery-link" to="/docs/segmented">
            Segmented docs
          </Link>
        </div>
        <div className="folio-web-gallery-stack">
          <Segmented
            options={FORMAT_OPTIONS}
            value={format}
            onChange={setFormat}
            ariaLabel="Edition format"
          />
          <p className="folio-web-note">Selected format: {format}</p>
        </div>
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">TextInput</h3>
          <Link className="folio-web-gallery-link" to="/docs/text-input">
            TextInput docs
          </Link>
        </div>
        <TextInput
          label="Reader name"
          hint="Shown on the letters page."
          placeholder="Ada Lovelace"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">KpiStrip</h3>
          <Link className="folio-web-gallery-link" to="/docs/kpi-strip">
            KpiStrip docs
          </Link>
        </div>
        <KpiStrip items={GALLERY_KPIS} />
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">Tooltip</h3>
          <Link className="folio-web-gallery-link" to="/docs/tooltip">
            Tooltip docs
          </Link>
        </div>
        <div className="folio-web-gallery-row">
          <Tooltip
            placement="top"
            content="Seven themes, one token grammar, zero FOUC."
          >
            <Button variant="outline">Hover or focus for details</Button>
          </Tooltip>
        </div>
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">Dialog &amp; Drawer</h3>
          <Link className="folio-web-gallery-link" to="/docs/dialog">
            Overlay docs
          </Link>
        </div>
        <div className="folio-web-gallery-row">
          <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Button variant="outline" onClick={() => setDrawerOpen(true)}>
            Open drawer
          </Button>
        </div>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Publish this edition?"
          footer={
            <>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setDialogOpen(false)}>Publish</Button>
            </>
          }
        >
          <p className="folio-web-gallery-copy">
            Native dialog semantics with focus management, Escape dismissal,
            and return focus to the trigger.
          </p>
        </Dialog>
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Reader notes"
          footer={
            <Button variant="outline" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
          }
        >
          <p className="folio-web-gallery-copy">
            Notes stay on this device until the next sync. Escape or the
            backdrop dismisses the drawer.
          </p>
        </Drawer>
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">RatingScale</h3>
          <Link className="folio-web-gallery-link" to="/docs/rating-scale">
            RatingScale docs
          </Link>
        </div>
        <div className="folio-web-gallery-stack">
          <div className="folio-web-gallery-row">
            <RatingScale value={3.5} label="Control maturity" showValue />
            <RatingScale value={2} max={5} label="Evidence quality" showValue />
          </div>
          <div className="folio-web-gallery-row">
            <RatingScale value={0} label="Not started" />
            <RatingScale value={1.25} label="Early" />
            <RatingScale value={2.5} label="Developing" />
            <RatingScale value={3.75} label="Managed" />
            <RatingScale value={4} label="Optimized" />
          </div>
        </div>
      </article>

      <article className="folio-web-gallery-card folio-web-gallery-card--wide">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">VarianceTable</h3>
          <Link className="folio-web-gallery-link" to="/docs/variance-table">
            VarianceTable docs
          </Link>
        </div>
        <VarianceTable
          caption="Budget vs actual"
          rows={VARIANCE_ROWS}
          actualLabel="Actual"
          comparisonLabel="Budget"
          format={(value) =>
            value === null ? '—' : `$${value.toLocaleString('en-US')}`
          }
        />
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">StatusCell &amp; TrendCell</h3>
          <Link className="folio-web-gallery-link" to="/docs/status-cell">
            Status docs
          </Link>
        </div>
        <div className="folio-web-gallery-stack">
          <div className="folio-web-gallery-row">
            <StatusCell tone="positive">Approved</StatusCell>
            <StatusCell tone="warning">Needs follow-up</StatusCell>
            <StatusCell tone="negative">Exception noted</StatusCell>
            <StatusCell tone="neutral">Pending</StatusCell>
          </div>
          <div className="folio-web-gallery-row">
            <TrendCell value={8.2} />
            <TrendCell value={-3.1} />
            <TrendCell value={4} invert />
            <TrendCell value={0} format={(value) => `${value} pts`} />
            <TrendCell value={Number.NaN} />
          </div>
        </div>
      </article>

      <article className="folio-web-gallery-card">
        <div className="folio-web-gallery-head">
          <h3 className="folio-web-gallery-title">BulletChart</h3>
          <Link className="folio-web-gallery-link" to="/docs/bullet-chart">
            BulletChart docs
          </Link>
        </div>
        <BulletChart
          title="KPI performance against target"
          items={BULLET_ITEMS}
          format={(value) =>
            value <= 1
              ? `${Math.round(value * 100)}%`
              : `$${Math.round(value)}M`
          }
        />
      </article>
    </div>
  )
}
