import { DocsLink } from '../../../DocsLink'
import { CodeBlock, Section } from './blocks'

const INSTALL = `npm install @goodmeow-prj/folio-ui-prj`

const LOCAL_INSTALL = `# Optional: when testing local library changes
npm run build
npm pack -w @goodmeow-prj/folio-ui-prj

# In the consuming app, using the packed version number:
npm install ../folio/goodmeow-prj-folio-ui-prj-<version>.tgz
# Or link the built package directory:
npm install file:../folio/packages/ui`

const MINIMAL_APP = `import { Button, Page, Spread, ThemeProvider } from '@goodmeow-prj/folio-ui-prj'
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

const VITE_PLUGIN = `import react from '@vitejs/plugin-react'
import { getThemeInitScript } from '@goodmeow-prj/folio-ui-prj'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'folio-theme-init',
      transformIndexHtml() {
        return [
          {
            tag: 'script',
            children: getThemeInitScript(),
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  ],
})`

export function GettingStarted() {
  return (
    <>
      <Section title="Requirements">
        <ul className="folio-docs-list">
          <li>
            React and ReactDOM{' '}
            <code className="folio-docs-inline-code">{'>=18.3.0 <20'}</code> as
            peer dependencies. The host app provides both.
          </li>
          <li>
            ESM tooling — Vite is the recommended setup; the package is ESM-only.
          </li>
          <li>
            Contributing from the library repository needs Node.js{' '}
            <code className="folio-docs-inline-code">{'>=20.19.0'}</code>{' '}
            (Node 24 is current).
          </li>
        </ul>
        <p className="folio-docs-prose">
          Folio ships zero runtime dependencies. React, ReactDOM, and Vite stay
          in your application instead of being bundled by the library.
        </p>
      </Section>

      <Section title="Install">
        <CodeBlock>{INSTALL}</CodeBlock>
        <p className="folio-docs-prose">
          The package is published on npm as{' '}
          <code className="folio-docs-inline-code">
            @goodmeow-prj/folio-ui-prj
          </code>{' '}
          (MIT license). Use the npm install command above. While testing local
          library changes from a sibling checkout, pack or link it instead:
        </p>
        <CodeBlock>{LOCAL_INSTALL}</CodeBlock>
        <p className="folio-docs-prose">
          Keep the consuming app's React and ReactDOM inside the peer range and
          rebuild or re-pack after changing library source.
        </p>
      </Section>

      <Section title="Import the stylesheets">
        <ul className="folio-docs-list">
          <li>
            <code className="folio-docs-inline-code">
              @goodmeow-prj/folio-ui-prj/styles.css
            </code>{' '}
            — tokens, component styles, and chart styles. Everything is
            prefixed with <code className="folio-docs-inline-code">.folio-</code>{' '}
            and never restyles global <code className="folio-docs-inline-code">body</code>{' '}
            or headings.
          </li>
          <li>
            <code className="folio-docs-inline-code">
              @goodmeow-prj/folio-ui-prj/tokens.css
            </code>{' '}
            — design tokens and theme variables only, for custom shells.
          </li>
          <li>
            <code className="folio-docs-inline-code">
              @goodmeow-prj/folio-ui-prj/base.css
            </code>{' '}
            — opt-in global page typography, focus ring, and reduced-motion
            rules.
          </li>
        </ul>
        <p className="folio-docs-prose">
          Import <code className="folio-docs-inline-code">styles.css</code>{' '}
          always. Add <code className="folio-docs-inline-code">base.css</code>{' '}
          when Folio should own global typography and focus styles.
        </p>
      </Section>

      <Section title="Wrap your app in ThemeProvider">
        <CodeBlock>{MINIMAL_APP}</CodeBlock>
        <p className="folio-docs-prose">
          <code className="folio-docs-inline-code">ThemeProvider</code> applies
          the active theme to the document, persists explicit theme changes,
          and exposes <code className="folio-docs-inline-code">useTheme()</code>{' '}
          to components. Read the <DocsLink className="folio-docs-link" to="/docs/theming">Theming guide</DocsLink>{' '}
          for the full runtime semantics.
        </p>
      </Section>

      <Section title="Zero-FOUC theme init script">
        <p className="folio-docs-prose">
          <code className="folio-docs-inline-code">ThemeProvider</code> applies
          the active theme after mount. To set{' '}
          <code className="folio-docs-inline-code">data-theme</code> before
          first paint, inject{' '}
          <code className="folio-docs-inline-code">getThemeInitScript()</code>{' '}
          into <code className="folio-docs-inline-code">&lt;head&gt;</code> at
          build time:
        </p>
        <CodeBlock>{VITE_PLUGIN}</CodeBlock>
        <p className="folio-docs-prose">
          Pass{' '}
          <code className="folio-docs-inline-code">
            {"getThemeInitScript({ defaultTheme: 'newsprint', storageKey: 'folio-theme' })"}
          </code>{' '}
          to match <code className="folio-docs-inline-code">ThemeProvider</code>{' '}
          props. The script allowlists the seven theme ids, reads the configured
          localStorage key inside a try/catch, and resolves a saved theme first.
          With no saved choice it prefers{' '}
          <code className="folio-docs-inline-code">prefers-color-scheme: dark</code>{' '}
          → <code className="folio-docs-inline-code">night-edition</code>, then
          the configured <code className="folio-docs-inline-code">defaultTheme</code>{' '}
          (<code className="folio-docs-inline-code">lavender-press</code> when
          omitted or invalid). Implicit fallbacks are not written to storage.
        </p>
      </Section>

      <Section title="Next steps">
        <ul className="folio-docs-list">
          <li>
            <DocsLink className="folio-docs-link" to="/docs/theming">
              Theming
            </DocsLink>{' '}
            — themes, localStorage, token overrides, and dark-mode bridging.
          </li>
          <li>
            <DocsLink className="folio-docs-link" to="/docs/tailwind">
              Tailwind CSS v4
            </DocsLink>{' '}
            — the cascade-layer recipe and shared variable collisions.
          </li>
          <li>
            <DocsLink className="folio-docs-link" to="/docs/accessibility">
              Accessibility
            </DocsLink>{' '}
            — focus, dialogs, shortcuts, labels, and chart announcements.
          </li>
          <li>
            <DocsLink className="folio-docs-link" to="/docs/agents">
              AI Agents
            </DocsLink>{' '}
            — integration rules and a copy-ready brief for coding agents.
          </li>
          <li>
            <DocsLink className="folio-docs-link" to="/docs/license">
              License
            </DocsLink>{' '}
            — Folio is released under the MIT License.
          </li>
        </ul>
      </Section>
    </>
  )
}
