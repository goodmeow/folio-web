import { useState } from 'react'
import {
  Badge,
  Button,
  Dialog,
  Drawer,
  KpiStrip,
  Segmented,
  TextInput,
  Tooltip,
  type KpiItem,
  type SegmentedOption,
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
    </div>
  )
}
