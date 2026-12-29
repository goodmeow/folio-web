import { useState } from 'react'
import {
  BodyColumns,
  Button,
  KpiStrip,
  MastheadBand,
  Page,
  Rule,
  Spread,
  ThemePanel,
  FOLIO_THEMES,
  useTheme,
  type KpiItem,
  type MastheadSection,
} from '@goodmeow-prj/folio-ui-prj'
import { Link, navigate } from '../router'
import { ShowcaseCharts } from './ShowcaseCharts'
import { ShowcaseGallery } from './ShowcaseGallery'
import { VisitorPulse } from './VisitorPulse'

const SECTIONS: readonly MastheadSection[] = [
  { id: 'themes', label: 'Themes' },
  { id: 'features', label: 'Features' },
  { id: 'components', label: 'Components' },
  { id: 'charts', label: 'Charts' },
  { id: 'start', label: 'Start' },
  { id: 'visitors', label: 'Visitors' },
]

const HERO_KPIS: readonly KpiItem[] = [
  { label: 'WCAG AA themes', value: '7', delta: 'One token grammar' },
  { label: 'Chart archetypes', value: '14', delta: 'Data table included' },
  { label: 'Runtime deps', value: '0', delta: 'React 18 peer only' },
]

const FEATURES = [
  {
    title: 'Seven print-inspired themes',
    copy: 'Lavender Press, Newsprint, Night Edition, Gazette Mono, Swiss Poster, Forest & Ochre, and Riso Pastel — every theme audited for WCAG 2.2 AA contrast.',
  },
  {
    title: 'Sharp editorial structure',
    copy: '0px corners, 1px hairlines, and no shadows or glass. Hierarchy comes from type, rules, and a disciplined 8pt spacing scale.',
  },
  {
    title: 'Zero runtime dependencies',
    copy: 'Typed React 18 components with only React and ReactDOM as peers. Strict TypeScript, ESM output, and no charting or icon libraries.',
  },
  {
    title: 'Accessible primitives by default',
    copy: 'Labelled inputs, native dialog overlays, roving-tabindex controls, visible focus rings, and reduced-motion-friendly behaviour.',
  },
  {
    title: 'Data tables that mean business',
    copy: 'Sortable DataTable and DataIndexTable primitives with sticky headers, filtering, and formula-safe CSV export for the visible rows.',
  },
  {
    title: 'Fourteen chart archetypes',
    copy: 'Custom SVG and HTML charts with keyboard navigation, polite live announcements, and a show-data-table toggle on every ChartFigure.',
  },
  {
    title: 'Theme runtime, zero FOUC',
    copy: 'An inline init script resolves the saved theme before first paint. ThemeProvider persists choices and syncs via folio:themechange.',
  },
  {
    title: 'Tailwind v4 friendly',
    copy: 'Use the documented layer(folio) recipe when adding Tailwind, keeping utilities in control while Folio tokens stay intact.',
  },
] as const

const CSS_EXPORTS = [
  { file: 'styles.css', copy: 'Tokens, components, and chart styles.' },
  { file: 'tokens.css', copy: 'Design tokens only, for custom shells.' },
  {
    file: 'base.css',
    copy: 'Opt-in global typography, focus ring, and reduced-motion rules.',
  },
] as const

const QUICKSTART_SNIPPET = `import { Button, Page, Spread, ThemeProvider } from '@goodmeow-prj/folio-ui-prj'
import '@goodmeow-prj/folio-ui-prj/styles.css'
import '@goodmeow-prj/folio-ui-prj/base.css'

export function App() {
  return (
    <ThemeProvider>
      <Spread spined>
        <Page side="left">
          <Button variant="solid">Publish edition</Button>
        </Page>
      </Spread>
    </ThemeProvider>
  )
}`

const TAILWIND_SNIPPET = `@layer theme, base, components, folio, utilities;
@import 'tailwindcss';
@import '@goodmeow-prj/folio-ui-prj/styles.css' layer(folio);`

function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  const top = target.getBoundingClientRect().top + window.scrollY - 40
  window.scrollTo(0, top)
}

export function Showcase() {
  const [themePanelOpen, setThemePanelOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(0)
  const { theme, setTheme } = useTheme()

  return (
    <div className="folio-web-showcase">
      <MastheadBand
        folio="001"
        title="Folio UI"
        logo={
          <Link to="/" className="folio-web-logo">
            folio
          </Link>
        }
        sections={SECTIONS}
        activeSection={activeSection}
        onNavigate={(index) => {
          setActiveSection(index)
          const section = SECTIONS[index]
          if (section) scrollToSection(section.id)
        }}
        actionLabel="Themes"
        onAction={() => setThemePanelOpen(true)}
      />

      <main className="folio-web-main" id="showcase-main" tabIndex={-1}>
        <Spread
          spined
          className="folio-web-hero"
          aria-labelledby="showcase-hero-title"
        >
          <Page side="left" className="folio-web-hero-copy">
            <p className="folio-web-kicker">
              Folio UI / Edition {__FOLIO_VERSION__}
            </p>
            <h1 className="folio-web-display" id="showcase-hero-title">
              Data, set like a newspaper.
            </h1>
            <p className="folio-web-lede">
              An editorial React UI framework for data-rich products: seven
              print-inspired themes, sharp hairlines, accessible tables, and fourteen
              custom chart archetypes — with zero runtime dependencies.
            </p>
            <div
              className="folio-web-install"
              role="group"
              aria-label="Install command"
            >
              <span className="folio-web-install-label">Install</span>
              <code className="folio-web-install-code">
                npm install @goodmeow-prj/folio-ui-prj
              </code>
            </div>
            <div className="folio-web-hero-actions">
              <Button
                variant="solid"
                size="lg"
                onClick={() => navigate('/docs/overview')}
              >
                Read the docs
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollToSection('components')}
              >
                Browse components
              </Button>
            </div>
            <p className="folio-web-note">
              Built for Vite, React 18, and TypeScript strict. Pair with
              Tailwind v4 through the documented <code>layer(folio)</code>{' '}
              bridge, or use the tokens on their own.
            </p>
          </Page>
          <Page side="right" className="folio-web-hero-kpi">
            <p className="folio-web-kicker">Live data strip</p>
            <div className="folio-web-kpi-panel">
              <KpiStrip items={HERO_KPIS} />
            </div>
            <Rule variant="light" />
            <p className="folio-web-note">
              Switch themes from the masthead; every surface, chart, and focus
              ring retunes from tokens.
            </p>
          </Page>
        </Spread>

        <section
          id="themes"
          className="folio-web-section folio-web-themes"
          aria-labelledby="showcase-themes-title"
        >
          <div className="folio-web-section-head">
            <p className="folio-web-section-number">01</p>
            <div>
              <p className="folio-web-kicker">Live theme band</p>
              <h2 className="folio-web-h2" id="showcase-themes-title">
                Seven editions, one token grammar.
              </h2>
            </div>
          </div>
          <div
            className="folio-web-theme-band"
            role="group"
            aria-label="Choose a theme"
          >
            {FOLIO_THEMES.map((item) => (
              <Button
                key={item.id}
                variant={item.id === theme ? 'solid' : 'outline'}
                aria-pressed={item.id === theme}
                onClick={() => setTheme(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <p className="folio-web-note">
            Every theme is tuned for WCAG 2.2 AA contrast.{' '}
            <code className="folio-web-inline-code">data-theme</code> is set on{' '}
            <code className="folio-web-inline-code">documentElement</code>{' '}
            before first paint by the inline zero-FOUC script; choices persist
            in localStorage under{' '}
            <code className="folio-web-inline-code">folio-theme</code>.
          </p>
        </section>

        <section
          id="features"
          className="folio-web-section"
          aria-labelledby="showcase-features-title"
        >
          <div className="folio-web-section-head">
            <p className="folio-web-section-number">02</p>
            <div>
              <p className="folio-web-kicker">What ships in the box</p>
              <h2 className="folio-web-h2" id="showcase-features-title">
                A complete editorial system, not a skin.
              </h2>
            </div>
          </div>
          <div className="folio-web-feature-grid">
            {FEATURES.map((feature, index) => (
              <article className="folio-web-feature" key={feature.title}>
                <p className="folio-web-feature-index">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="folio-web-feature-title">{feature.title}</h3>
                <p className="folio-web-feature-copy">{feature.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="components"
          className="folio-web-section"
          aria-labelledby="showcase-components-title"
        >
          <div className="folio-web-section-head">
            <p className="folio-web-section-number">03</p>
            <div>
              <p className="folio-web-kicker">Component gallery</p>
              <h2 className="folio-web-h2" id="showcase-components-title">
                Primitives with real states.
              </h2>
              <p className="folio-web-lede folio-web-section-lede">
                Buttons, badges, segmented controls, labelled inputs, KPI
                strips, rating scales, status cells, variance tables, bullet
                charts, tooltips, and native overlays — each rendered live with
                the same tokens as the docs.
              </p>
            </div>
          </div>
          <ShowcaseGallery />
        </section>

        <section
          id="charts"
          className="folio-web-section"
          aria-labelledby="showcase-charts-title"
        >
          <div className="folio-web-section-head">
            <p className="folio-web-section-number">04</p>
            <div>
              <p className="folio-web-kicker">Charts with tables</p>
              <h2 className="folio-web-h2" id="showcase-charts-title">
                Fourteen chart archetypes. One editorial hand.
              </h2>
              <p className="folio-web-lede folio-web-section-lede">
                Custom SVG and HTML charts with keyboard navigation, live
                announcements, and a data table behind every figure.
              </p>
            </div>
          </div>
          <ShowcaseCharts />
        </section>

        <section
          id="start"
          className="folio-web-section folio-web-start"
          aria-labelledby="showcase-start-title"
        >
          <div className="folio-web-section-head">
            <p className="folio-web-section-number">05</p>
            <div>
              <p className="folio-web-kicker">Quickstart &amp; integration</p>
              <h2 className="folio-web-h2" id="showcase-start-title">
                From install to front page in one import.
              </h2>
            </div>
          </div>
          <div className="folio-web-start-grid">
            <div className="folio-web-panel">
              <h3 className="folio-web-panel-title">Minimal app</h3>
              <pre className="folio-web-code">
                <code>{QUICKSTART_SNIPPET}</code>
              </pre>
              <p className="folio-web-note">
                Wrap the app in <code>ThemeProvider</code>, import{' '}
                <code>styles.css</code>, and opt into <code>base.css</code> for
                global typography, focus rings, and reduced-motion handling.
              </p>
            </div>
            <div className="folio-web-panel">
              <h3 className="folio-web-panel-title">Tailwind CSS v4 bridge</h3>
              <pre className="folio-web-code">
                <code>{TAILWIND_SNIPPET}</code>
              </pre>
              <p className="folio-web-note">
                Folio CSS is unlayered by default. The <code>layer(folio)</code>{' '}
                recipe puts it before utilities so Tailwind classes can still
                override.
              </p>
              <div className="folio-web-start-links">
                <Link className="folio-web-start-link" to="/docs/getting-started">
                  Getting Started guide
                </Link>
                <Link className="folio-web-start-link" to="/docs/tailwind">
                  Tailwind integration
                </Link>
              </div>
            </div>
          </div>
          <BodyColumns className="folio-web-exports">
            {CSS_EXPORTS.map((entry) => (
              <div className="folio-web-export" key={entry.file}>
                <code className="folio-web-export-file">{entry.file}</code>
                <p className="folio-web-note">{entry.copy}</p>
              </div>
            ))}
          </BodyColumns>
        </section>

        <section
          id="visitors"
          className="folio-web-section"
          aria-labelledby="showcase-visitors-title"
        >
          <div className="folio-web-section-head">
            <p className="folio-web-section-number">06</p>
            <div>
              <p className="folio-web-kicker">Visitor pulse</p>
              <h2 className="folio-web-h2" id="showcase-visitors-title">
                Who is reading.
              </h2>
              <p className="folio-web-lede folio-web-section-lede">
                A daily read of requests served by this site: human readers
                versus bots and scanner noise, rendered with Folio UI
                components.
              </p>
            </div>
          </div>
          <VisitorPulse />
        </section>
      </main>

      <footer className="folio-web-footer">
        <div className="folio-web-footer-inner">
          <div className="folio-web-footer-top">
            <div>
              <p className="folio-web-footer-brand">folio</p>
              <p className="folio-web-note">
                Editorial React components &amp; charts · v{__FOLIO_VERSION__}
              </p>
            </div>
            <nav className="folio-web-footer-nav" aria-label="Footer">
              <Link className="folio-web-footer-link" to="/docs/overview">
                Docs
              </Link>
              <Link className="folio-web-footer-link" to="/docs/getting-started">
                Getting Started
              </Link>
              <Link className="folio-web-footer-link" to="/docs/tailwind">
                Tailwind
              </Link>
              <Link className="folio-web-footer-link" to="/docs/agents">
                AI Agents
              </Link>
              <Link className="folio-web-footer-link" to="/docs/license">
                License
              </Link>
              <a
                className="folio-web-footer-link"
                href="https://github.com/goodmeow/folio-ui"
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            </nav>
          </div>
          <Rule variant="light" />
          <p className="folio-web-footer-meta">
            Released under MIT. Editorial layout inspiration from the
            Google AI Studio “Interactive Data Dashboard” template. See the{' '}
            <a
              className="folio-web-footer-link"
              href="https://github.com/goodmeow/folio-ui/blob/main/THIRD_PARTY_NOTICES.md"
              target="_blank"
              rel="noreferrer"
            >
              third-party notices
            </a>
            .
          </p>
        </div>
      </footer>

      <ThemePanel
        open={themePanelOpen}
        onClose={() => setThemePanelOpen(false)}
      />
    </div>
  )
}
