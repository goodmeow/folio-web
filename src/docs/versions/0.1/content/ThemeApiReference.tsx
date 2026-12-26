import { DocsLink } from '../../../DocsLink'
import { CodeBlock, Section } from './blocks'

export function ThemeApiReference() {
  return (
    <>
      <Section title="Constants">
        <ul className="folio-docs-list">
          <li>
            <code className="folio-docs-inline-code">FOLIO_THEMES</code> —
            readonly array of seven{' '}
            <code className="folio-docs-inline-code">FolioTheme</code> objects:{' '}
            <code className="folio-docs-inline-code">{'id, label, note, dark, swatches'}</code>
            . Iterate it to build theme pickers instead of hardcoding labels.
          </li>
          <li>
            <code className="folio-docs-inline-code">FOLIO_THEME_IDS</code> —
            readonly tuple of the seven allowed ids:{' '}
            <code className="folio-docs-inline-code">lavender-press</code>,{' '}
            <code className="folio-docs-inline-code">newsprint</code>,{' '}
            <code className="folio-docs-inline-code">night-edition</code>,{' '}
            <code className="folio-docs-inline-code">gazette-mono</code>,{' '}
            <code className="folio-docs-inline-code">swiss-poster</code>,{' '}
            <code className="folio-docs-inline-code">forest-ochre</code>, and{' '}
            <code className="folio-docs-inline-code">riso-pastel</code>.
          </li>
          <li>
            <code className="folio-docs-inline-code">FOLIO_THEME_STORAGE_KEY</code>{' '}
            — the default localStorage key,{' '}
            <code className="folio-docs-inline-code">'folio-theme'</code>.
          </li>
          <li>
            <code className="folio-docs-inline-code">DEFAULT_FOLIO_THEME</code> —
            the fallback theme id,{' '}
            <code className="folio-docs-inline-code">'lavender-press'</code>.
          </li>
          <li>
            <code className="folio-docs-inline-code">DARK_FOLIO_THEME</code> — the
            theme chosen when{' '}
            <code className="folio-docs-inline-code">prefers-color-scheme: dark</code>{' '}
            matches and no valid saved theme exists,{' '}
            <code className="folio-docs-inline-code">'night-edition'</code>.
          </li>
          <li>
            <code className="folio-docs-inline-code">ThemeContext</code> — the
            React context object created by{' '}
            <code className="folio-docs-inline-code">createContext</code>. Its
            value type is{' '}
            <code className="folio-docs-inline-code">ThemeContextValue | null</code>
            . Prefer <code className="folio-docs-inline-code">useTheme()</code>{' '}
            over consuming the context directly so the missing-provider check is
            preserved.
          </li>
        </ul>
      </Section>

      <Section title="Types">
        <ul className="folio-docs-list">
          <li>
            <code className="folio-docs-inline-code">FolioThemeId</code> — union of
            the seven theme id literals derived from{' '}
            <code className="folio-docs-inline-code">FOLIO_THEME_IDS</code>.
          </li>
          <li>
            <code className="folio-docs-inline-code">FolioTheme</code> —{' '}
            <code className="folio-docs-inline-code">{`{ id: FolioThemeId; label: string; note: string; dark: boolean; swatches: readonly string[] }`}</code>
            .
          </li>
          <li>
            <code className="folio-docs-inline-code">ThemeContextValue</code> —{' '}
            <code className="folio-docs-inline-code">{`{ theme: FolioThemeId; setTheme: (theme: FolioThemeId) => void; themes: readonly FolioTheme[] }`}</code>
            .
          </li>
          <li>
            <code className="folio-docs-inline-code">ThemeProviderProps</code> —{' '}
            <code className="folio-docs-inline-code">{`{ defaultTheme?: FolioThemeId; storageKey?: string; persist?: boolean; children: ReactNode }`}</code>
            .
          </li>
          <li>
            <code className="folio-docs-inline-code">ApplyThemeOptions</code> —{' '}
            <code className="folio-docs-inline-code">{`{ animate?: boolean; persist?: boolean; storageKey?: string }`}</code>
            .
          </li>
          <li>
            <code className="folio-docs-inline-code">ThemeInitScriptOptions</code>{' '}
            —{' '}
            <code className="folio-docs-inline-code">{`{ storageKey?: string; defaultTheme?: FolioThemeId }`}</code>
            .
          </li>
        </ul>
      </Section>

      <Section title="ThemeProvider">
        <CodeBlock>{`function ThemeProvider(props: ThemeProviderProps): JSX.Element`}</CodeBlock>
        <p className="folio-docs-prose">
          Applies the resolved theme to{' '}
          <code className="folio-docs-inline-code">
            document.documentElement.dataset.theme
          </code>{' '}
          on mount and provides the context to descendants. On mount it reads
          the saved value only when{' '}
          <code className="folio-docs-inline-code">persist</code> is not{' '}
          <code className="folio-docs-inline-code">false</code>, resolves it
          through{' '}
          <code className="folio-docs-inline-code">resolveInitialTheme</code>, and
          applies it without writing to storage, so implicit fallbacks are not
          persisted. It also listens for{' '}
          <code className="folio-docs-inline-code">folio:themechange</code> so
          external{' '}
          <code className="folio-docs-inline-code">applyTheme()</code> calls keep
          the provider state in sync. Calling{' '}
          <code className="folio-docs-inline-code">setTheme(next)</code> ignores
          invalid ids, applies the theme with animation and persistence
          options, and updates state.
        </p>
        <div className="folio-data-table-wrap">
          <table className="folio-data-table">
            <caption>ThemeProvider props</caption>
            <thead>
              <tr>
                <th scope="col">Prop</th>
                <th scope="col">Type</th>
                <th scope="col">Default</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code className="folio-docs-inline-code">defaultTheme</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">FolioThemeId</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">lavender-press</code>
                </td>
                <td>
                  Theme used when no valid saved theme exists and dark mode is
                  not preferred. Invalid values resolve to lavender-press.
                </td>
              </tr>
              <tr>
                <td>
                  <code className="folio-docs-inline-code">storageKey</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">string</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">'folio-theme'</code>
                </td>
                <td>
                  localStorage key read and written for explicit theme choices.
                </td>
              </tr>
              <tr>
                <td>
                  <code className="folio-docs-inline-code">persist</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">boolean</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">true</code>
                </td>
                <td>
                  When false, skips reading storage on mount and stops
                  setTheme() from writing to storage.
                </td>
              </tr>
              <tr>
                <td>
                  <code className="folio-docs-inline-code">children</code>
                </td>
                <td>
                  <code className="folio-docs-inline-code">ReactNode</code>
                </td>
                <td>—</td>
                <td>Application tree that can call useTheme().</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="useTheme()">
        <CodeBlock>{`function useTheme(): ThemeContextValue`}</CodeBlock>
        <p className="folio-docs-prose">
          Reads the nearest{' '}
          <code className="folio-docs-inline-code">ThemeProvider</code> context.
          Returns{' '}
          <code className="folio-docs-inline-code">{'{ theme, setTheme, themes }'}</code>{' '}
          and throws{' '}
          <code className="folio-docs-inline-code">
            'useTheme must be used within ThemeProvider'
          </code>{' '}
          when rendered outside a provider. Use it to build theme pickers,
          display the active label from{' '}
          <code className="folio-docs-inline-code">themes</code>, or bridge to
          host dark-mode classes via{' '}
          <code className="folio-docs-inline-code">FolioTheme.dark</code>.
        </p>
      </Section>

      <Section title="Functions">
        <h3 className="folio-docs-subsection-title">isFolioThemeId(value)</h3>
        <CodeBlock>{'function isFolioThemeId(value: unknown): value is FolioThemeId'}</CodeBlock>
        <p className="folio-docs-prose">
          Type guard that returns true only for the seven allowlisted theme
          strings. Use it before trusting values from URLs, storage, or host
          messages.
        </p>

        <h3 className="folio-docs-subsection-title">resolveInitialTheme(saved, prefersDark)</h3>
        <CodeBlock>{`function resolveInitialTheme(
  saved?: string | null,
  prefersDark = false,
): FolioThemeId`}</CodeBlock>
        <p className="folio-docs-prose">
          Pure resolver for the initial theme: a valid saved id wins; otherwise
          returns{' '}
          <code className="folio-docs-inline-code">night-edition</code> when{' '}
          <code className="folio-docs-inline-code">prefersDark</code> is true,
          and{' '}
          <code className="folio-docs-inline-code">lavender-press</code>{' '}
          otherwise. It does not read storage or DOM APIs itself.
        </p>

        <h3 className="folio-docs-subsection-title">applyTheme(themeId, options)</h3>
        <CodeBlock>{`function applyTheme(
  themeId: string,
  options?: {
    animate?: boolean       // default false
    persist?: boolean       // default true
    storageKey?: string     // default 'folio-theme'
  },
): FolioThemeId`}</CodeBlock>
        <p className="folio-docs-prose">
          Resolves an invalid id to{' '}
          <code className="folio-docs-inline-code">lavender-press</code>, writes
          localStorage when{' '}
          <code className="folio-docs-inline-code">persist</code> is true inside a
          try/catch, sets{' '}
          <code className="folio-docs-inline-code">
            document.documentElement.dataset.theme
          </code>
          , syncs the{' '}
          <code className="folio-docs-inline-code">&lt;meta name="theme-color"&gt;</code>{' '}
          tag from the computed{' '}
          <code className="folio-docs-inline-code">--band</code> value, and
          dispatches a{' '}
          <code className="folio-docs-inline-code">folio:themechange</code> custom
          event with{' '}
          <code className="folio-docs-inline-code">{'{ detail: { theme } }'}</code>
          . With{' '}
          <code className="folio-docs-inline-code">animate: true</code> it prefers
          the View Transition API when available, otherwise adds{' '}
          <code className="folio-docs-inline-code">.theme-fading</code> to the
          document element for a 400ms crossfade. Reduced motion skips
          animation. Returns the applied theme id.
        </p>

        <h3 className="folio-docs-subsection-title">getThemeInitScript(options)</h3>
        <CodeBlock>{`function getThemeInitScript(options?: {
  storageKey?: string      // default 'folio-theme'
  defaultTheme?: FolioThemeId
}): string`}</CodeBlock>
        <p className="folio-docs-prose">
          Returns a self-contained inline script for{' '}
          <code className="folio-docs-inline-code">&lt;head&gt;</code> that sets
          the initial{' '}
          <code className="folio-docs-inline-code">data-theme</code> before first
          paint. It embeds the allowlisted ids, reads the configured storage key
          in a try/catch, resolves a valid saved theme first, then{' '}
          <code className="folio-docs-inline-code">prefers-color-scheme: dark</code>{' '}
          → <code className="folio-docs-inline-code">night-edition</code>, then
          the configured{' '}
          <code className="folio-docs-inline-code">defaultTheme</code> (falling
          back to{' '}
          <code className="folio-docs-inline-code">lavender-press</code> for an
          invalid value). Pass matching{' '}
          <code className="folio-docs-inline-code">storageKey</code> and{' '}
          <code className="folio-docs-inline-code">defaultTheme</code> to keep it
          aligned with{' '}
          <code className="folio-docs-inline-code">ThemeProvider</code>. The
          generated string escapes{' '}
          <code className="folio-docs-inline-code">&lt;</code> for safe inline
          embedding.
        </p>
        <p className="folio-docs-prose">
          Full runtime semantics and token-override examples live in the{' '}
          <DocsLink className="folio-docs-link" to="/docs/theming">
            Theming guide
          </DocsLink>
          .
        </p>
      </Section>
    </>
  )
}
