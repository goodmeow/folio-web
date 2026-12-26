import { FOLIO_THEMES } from 'folio-ui-prj'
import { DocsLink } from '../../../DocsLink'
import { CodeBlock, Section } from './blocks'

const TOKEN_OVERRIDE = `:root[data-theme="lavender-press"] {
  --paper: var(--custom-paper);
}

:root[data-theme="newsprint"] {
  --paper: var(--custom-newsprint-paper);
}`

const APPLY_THEME = `import { applyTheme } from 'folio-ui-prj'

applyTheme('forest-ochre', {
  animate: true,
  persist: true,
  storageKey: 'folio-theme',
})`

export function ThemingGuide() {
  return (
    <>
      <Section title="Built-in themes">
        <p className="folio-docs-prose">
          Folio ships seven print-inspired themes. Theme ids are a fixed
          allowlist; creating or registering a custom theme id is not
          supported. Override tokens to customize an existing theme. Every
          theme is exported in{' '}
          <code className="folio-docs-inline-code">FOLIO_THEMES</code> with its
          id, label, note, dark-mode flag, and preview swatches:
        </p>
        <div className="folio-data-table-wrap">
          <table className="folio-data-table">
            <caption>Built-in Folio themes</caption>
            <thead>
              <tr>
                <th scope="col">Id</th>
                <th scope="col">Label</th>
                <th scope="col">Mode</th>
                <th scope="col">Notes</th>
              </tr>
            </thead>
            <tbody>
              {FOLIO_THEMES.map((theme) => (
                <tr key={theme.id}>
                  <td>
                    <code className="folio-docs-inline-code">{theme.id}</code>
                  </td>
                  <td>{theme.label}</td>
                  <td>{theme.dark ? 'Dark' : 'Light'}</td>
                  <td>{theme.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Runtime semantics">
        <ul className="folio-docs-list">
          <li>
            The active theme is stored as{' '}
            <code className="folio-docs-inline-code">data-theme</code> on{' '}
            <code className="folio-docs-inline-code">
              document.documentElement
            </code>
            . Theming is document-level only; there is no subtree theming API.
          </li>
          <li>
            The saved theme lives in{' '}
            <code className="folio-docs-inline-code">localStorage['folio-theme']</code>{' '}
            and is read inside a try/catch so restricted storage cannot crash
            the app. Unknown or invalid stored values are ignored.
          </li>
          <li>
            Initial resolution order: a valid saved theme, then{' '}
            <code className="folio-docs-inline-code">
              prefers-color-scheme: dark
            </code>{' '}
            → <code className="folio-docs-inline-code">night-edition</code>,
            otherwise the configured{' '}
            <code className="folio-docs-inline-code">defaultTheme</code> (
            <code className="folio-docs-inline-code">lavender-press</code> by
            default). Implicit fallbacks are applied with{' '}
            <code className="folio-docs-inline-code">persist: false</code> and
            are not written to storage on mount.
          </li>
          <li>
            An explicit{' '}
            <code className="folio-docs-inline-code">setTheme()</code> call
            validates the id, animates when motion is allowed, persists the
            choice (honouring the provider's{' '}
            <code className="folio-docs-inline-code">persist</code> prop and{' '}
            <code className="folio-docs-inline-code">storageKey</code>), and
            updates mounted providers and hooks.
          </li>
          <li>
            <code className="folio-docs-inline-code">applyTheme()</code> sets
            the dataset attribute, updates{' '}
            <code className="folio-docs-inline-code">
              &lt;meta name="theme-color"&gt;
            </code>{' '}
            from the computed{' '}
            <code className="folio-docs-inline-code">--band</code> value, and
            dispatches a{' '}
            <code className="folio-docs-inline-code">folio:themechange</code>{' '}
            custom event (detail{' '}
            <code className="folio-docs-inline-code">{'{ theme }'}</code>) so
            external calls stay in sync with{' '}
            <code className="folio-docs-inline-code">ThemeProvider</code>.
            With <code className="folio-docs-inline-code">animate: true</code>{' '}
            it uses the View Transition API when available and respects
            reduced motion; otherwise it applies a 400ms{' '}
            <code className="folio-docs-inline-code">.theme-fading</code>{' '}
            crossfade.
          </li>
          <li>
            Theme tokens set <code className="folio-docs-inline-code">color-scheme</code>{' '}
            per theme. Keep one owner for{' '}
            <code className="folio-docs-inline-code">dataset.theme</code>; if a
            host needs a class-based dark mode, bridge it from{' '}
            <code className="folio-docs-inline-code">useTheme()</code> as shown
            in the{' '}
            <DocsLink className="folio-docs-link" to="/docs/tailwind">
              Tailwind guide
            </DocsLink>
            .
          </li>
        </ul>
        <CodeBlock>{APPLY_THEME}</CodeBlock>
      </Section>

      <Section title="Token overrides">
        <p className="folio-docs-prose">
          Font, spacing, and motion tokens are declared on{' '}
          <code className="folio-docs-inline-code">:root</code>, so a later{' '}
          <code className="folio-docs-inline-code">:root</code> rule can
          override them. Theme color tokens are declared on{' '}
          <code className="folio-docs-inline-code">
            {' :root[data-theme="…"]'}
          </code>
          , which has higher specificity than plain{' '}
          <code className="folio-docs-inline-code">:root</code> or{' '}
          <code className="folio-docs-inline-code">[data-theme="…"]</code>. Load
          your override after Folio and match the theme selector so it wins:
        </p>
        <CodeBlock>{TOKEN_OVERRIDE}</CodeBlock>
        <p className="folio-docs-prose">
          Prefer defining your own custom properties and referencing them from
          Folio tokens. Re-check contrast whenever you override surface, ink, or
          accent tokens; see{' '}
          <DocsLink className="folio-docs-link" to="/docs/accessibility">
            Accessibility
          </DocsLink>{' '}
          and the{' '}
          <DocsLink className="folio-docs-link" to="/docs/theme-api">
            Theme API
          </DocsLink>{' '}
          reference.
        </p>
      </Section>
    </>
  )
}
