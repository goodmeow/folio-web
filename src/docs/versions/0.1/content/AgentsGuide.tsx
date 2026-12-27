import { DocsLink } from '../../../DocsLink'
import { meta } from '../meta'
import { CodeBlock, Section } from './blocks'

const INSTALL = `npm install @goodmeow-prj/folio-ui-prj`

const SETUP = `import { ThemeProvider, Button, Page, Spread } from '@goodmeow-prj/folio-ui-prj'
import '@goodmeow-prj/folio-ui-prj/styles.css'
import '@goodmeow-prj/folio-ui-prj/base.css' // optional site-wide typography/focus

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

const AGENT_PROMPT = `Integrate @goodmeow-prj/folio-ui-prj v${meta.packageVersion} into my React 18 + TypeScript + Vite app.

Read the rules at https://folio.goodmeow.my.id/llms.txt and the docs at https://folio.goodmeow.my.id/docs first.

Requirements:
- Import components, types, and the theme runtime from '@goodmeow-prj/folio-ui-prj'.
- Import '@goodmeow-prj/folio-ui-prj/styles.css' before app CSS; use base.css only if the app does not own global typography/focus.
- Wrap the app in ThemeProvider and inject getThemeInitScript() in the document head before first paint.
- Use Folio tokens via CSS variables; never hardcode colors, add border-radius, or add shadows.
- Use the library components and charts instead of building lookalikes. Wrap charts in ChartFigure with caption, source, and a matching data table.
- Keep theme ids allowlisted and document-level only: document.documentElement.dataset.theme.
- Preserve accessible names, keyboard behavior, focus rings, and reduced-motion handling.
- Keep React and ReactDOM as peer dependencies (>=18.3.0 <20); add no runtime dependencies for UI, icons, or charts.`

export function AgentsGuide() {
  return (
    <>
      <Section title="Machine-readable brief">
        <p className="folio-docs-prose">
          This page is for people using an AI coding agent to integrate Folio.
          A plain-text version lives at{' '}
          <a
            className="folio-docs-link"
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
          >
            /llms.txt
          </a>
          ; point your agent at it before starting work. The site is built
          against{' '}
          <code className="folio-docs-inline-code">
            @goodmeow-prj/folio-ui-prj v{meta.packageVersion}
          </code>
          .
        </p>
        <p className="folio-docs-prose">
          Copy this brief into your agent or link it to the machine-readable
          file:
        </p>
        <CodeBlock>{AGENT_PROMPT}</CodeBlock>
      </Section>

      <Section title="Install and setup">
        <CodeBlock>{INSTALL}</CodeBlock>
        <CodeBlock>{SETUP}</CodeBlock>
        <ul className="folio-docs-list">
          <li>
            React and ReactDOM{' '}
            <code className="folio-docs-inline-code">{'>=18.3.0 <20'}</code> are
            peer dependencies. The package is ESM-only and has zero runtime
            dependencies.
          </li>
          <li>
            Import{' '}
            <code className="folio-docs-inline-code">styles.css</code> before
            your app styles. It contains tokens, components, and chart CSS with
            a <code className="folio-docs-inline-code">folio-</code> prefix and
            no global page rules;{' '}
            <code className="folio-docs-inline-code">tokens.css</code> exports
            design tokens and theme variables only for custom shells; and{' '}
            <code className="folio-docs-inline-code">base.css</code> is opt-in
            for global typography, focus ring, and reduced-motion rules.
          </li>
          <li>
            Follow <DocsLink className="folio-docs-link" to="/docs/getting-started">
              Getting Started
            </DocsLink>{' '}
            for the zero-FOUC theme script and Vite plugin setup, and{' '}
            <DocsLink className="folio-docs-link" to="/docs/tailwind">
              Tailwind CSS v4
            </DocsLink>{' '}
            for the <code className="folio-docs-inline-code">layer(folio)</code>{' '}
            import recipe when utilities must override component styles.
          </li>
        </ul>
      </Section>

      <Section title="Rules for generated code">
        <ul className="folio-docs-list">
          <li>
            <strong>Theme runtime:</strong> wrap the app in{' '}
            <code className="folio-docs-inline-code">ThemeProvider</code>; theme
            ids are allowlisted (<code className="folio-docs-inline-code">FOLIO_THEME_IDS</code>
            ) and set on{' '}
            <code className="folio-docs-inline-code">document.documentElement.dataset.theme</code>.
            Do not build a subtree theming API or write a second theme store.
            Use{' '}
            <DocsLink className="folio-docs-link" to="/docs/theming">
              Theming
            </DocsLink>{' '}
            for token overrides and{' '}
            <DocsLink className="folio-docs-link" to="/docs/theme-api">
              Theme API
            </DocsLink>{' '}
            for the hook and helper signatures.
          </li>
          <li>
            <strong>Visual language:</strong> use design tokens via{' '}
            <code className="folio-docs-inline-code">var(--...)</code>; no
            hardcoded hex colors, no rounded corners (0px), no shadows or glass.
            Keep 1px hairlines and the existing type scale. Site-specific CSS
            belongs behind app-owned class prefixes.
          </li>
          <li>
            <strong>Components:</strong> prefer exported primitives, overlays,
            data displays, and charts over hand-built lookalikes. Overlays use
            native <code className="folio-docs-inline-code">&lt;dialog&gt;</code>;
            never use{' '}
            <code className="folio-docs-inline-code">dangerouslySetInnerHTML</code>.
            Forward refs where a native element exists and pass native props
            through.
          </li>
          <li>
            <strong>Charts:</strong> use the bundled SVG/HTML chart components.
            Wrap each chart in{' '}
            <code className="folio-docs-inline-code">ChartFigure</code> with{' '}
            <code className="folio-docs-inline-code">fig</code>, caption,
            source, and a data table that matches the plotted values. Charts
            support keyboard navigation and live announcements; data must
            reconcile with its table and labels must not overlap.
          </li>
          <li>
            <strong>Data tables and CSV:</strong> use{' '}
            <code className="folio-docs-inline-code">DataTable</code>,{' '}
            <code className="folio-docs-inline-code">DataIndexTable</code>, and{' '}
            <code className="folio-docs-inline-code">VarianceTable</code> for
            tabular data, and{' '}
            <code className="folio-docs-inline-code">toCsv</code> /{' '}
            <code className="folio-docs-inline-code">escapeCsvCell</code> /{' '}
            <code className="folio-docs-inline-code">downloadCsv</code> for
            exports. CSV exports are formula-safe and include exactly the
            visible filtered/sorted rows.
          </li>
          <li>
            <strong>Accessibility:</strong> keep visible labels, accessible
            names, focus-visible rings, keyboard behavior, reduced-motion
            handling, and shape/text cues in addition to color. Follow{' '}
            <DocsLink className="folio-docs-link" to="/docs/accessibility">
              Accessibility
            </DocsLink>
            .
          </li>
        </ul>
      </Section>

      <Section title="What ships">
        <ul className="folio-docs-list">
          <li>
            <strong>Layout:</strong> Spread, Page, BodyColumns, Rule.
          </li>
          <li>
            <strong>Primitives and overlays:</strong> Button, Segmented,
            TextInput, Badge, Tooltip, Dialog, Drawer, ThemePanel, MastheadBand,
            GridOverlay.
          </li>
          <li>
            <strong>Data display:</strong> DataTable, DataIndexTable, KpiStrip,
            RatingScale, StatusCell, TrendCell, VarianceTable, BulletChart.
          </li>
          <li>
            <strong>Charts:</strong> ChartFigure and 14 archetypes — UnitMatrix,
            StackedBarChart, DumbbellChart, RotatedBarsStage, Heatmap,
            WaffleLattice, LikertBars, ScrollLineChart, ScrollyStackedColumns,
            ScatterPlot, WaterfallChart, LineChart, GroupedBarChart, RiskMatrix.
          </li>
          <li>
            <strong>Hooks and utilities:</strong> theme access, editorial
            shortcuts, modal dialog, reveal, count-up, scroll progress, and
            chart width hooks, plus CSV, contrast, and chart math helpers. See{' '}
            <DocsLink className="folio-docs-link" to="/docs/hooks">
              Hooks
            </DocsLink>{' '}
            and{' '}
            <DocsLink className="folio-docs-link" to="/docs/utilities">
              Utilities
            </DocsLink>
            .
          </li>
        </ul>
      </Section>

      <Section title="License and attribution">
        <p className="folio-docs-prose">
          Folio is released under the MIT License. Keep the copyright and
          permission notice with substantial copies, and preserve the Google AI
          Studio “Interactive Data Dashboard” attribution in{' '}
          <code className="folio-docs-inline-code">THIRD_PARTY_NOTICES.md</code>.
          See{' '}
          <DocsLink className="folio-docs-link" to="/docs/license">
            License
          </DocsLink>{' '}
          for the full terms.
        </p>
      </Section>
    </>
  )
}
