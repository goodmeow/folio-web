import { DocsLink } from '../../../DocsLink'
import { CodeBlock, Section } from './blocks'

const LAYER_RECIPE = `@layer theme, base, components, folio, utilities;
@import 'tailwindcss';
@import '@goodmeow-prj/folio-ui-prj/styles.css' layer(folio);`

const DARK_BRIDGE = `import { useEffect } from 'react'
import { FOLIO_THEMES, useTheme } from '@goodmeow-prj/folio-ui-prj'

export function DarkModeBridge() {
  const { theme } = useTheme()
  const dark = FOLIO_THEMES.find((item) => item.id === theme)?.dark ?? false

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return null
}`

export function TailwindGuide() {
  return (
    <>
      <Section title="Layer recipe">
        <p className="folio-docs-prose">
          Folio CSS is unlayered by default. Imported directly, it outranks
          Tailwind CSS v4's layered utilities regardless of import order. Put
          Folio in its own cascade layer before{' '}
          <code className="folio-docs-inline-code">utilities</code> so Tailwind
          utilities can override component styles:
        </p>
        <CodeBlock>{LAYER_RECIPE}</CodeBlock>
        <p className="folio-docs-prose">
          The layer order must be declared before the imports. Keep{' '}
          <code className="folio-docs-inline-code">@import 'tailwindcss';</code>{' '}
          and the Folio import in the same stylesheet so both systems share one
          ordering.
        </p>
      </Section>

      <Section title="Shared CSS variables">
        <p className="folio-docs-prose">
          Both systems define unprefixed{' '}
          <code className="folio-docs-inline-code">--font-sans</code>,{' '}
          <code className="folio-docs-inline-code">--font-mono</code>,{' '}
          <code className="folio-docs-inline-code">--ease-out</code>, and{' '}
          <code className="folio-docs-inline-code">--ease-in-out</code>, so
          those variables can collide. Set the values you want after both
          imports, or theme one side explicitly:
        </p>
        <CodeBlock>{`:root {
  --font-sans: "Geist", system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;
}`}</CodeBlock>
        <p className="folio-docs-prose">
          Folio tokens remain authoritative for its own components. Overriding
          a shared variable changes the value both systems read unless you
          scope the override.
        </p>
      </Section>

      <Section title="Global page styles">
        <p className="folio-docs-prose">
          Skip{' '}
          <code className="folio-docs-inline-code">
            @goodmeow-prj/folio-ui-prj/base.css
          </code>{' '}
          when the host owns global typography, focus rings, and reduced-motion
          rules. <code className="folio-docs-inline-code">styles.css</code> is
          scoped to <code className="folio-docs-inline-code">.folio-</code> and
          leaves <code className="folio-docs-inline-code">body</code> and
          headings alone.
        </p>
      </Section>

      <Section title="Single-owner theme guidance">
        <p className="folio-docs-prose">
          One system should own{' '}
          <code className="folio-docs-inline-code">
            document.documentElement.dataset.theme
          </code>
          . Folio uses theme ids like{' '}
          <code className="folio-docs-inline-code">lavender-press</code>,{' '}
          <code className="folio-docs-inline-code">night-edition</code>, and{' '}
          <code className="folio-docs-inline-code">forest-ochre</code> rather
          than a <code className="folio-docs-inline-code">.dark</code> class. If
          your host needs class-based dark mode, bridge to it from{' '}
          <code className="folio-docs-inline-code">useTheme()</code> instead of
          running two theme writers:
        </p>
        <CodeBlock>{DARK_BRIDGE}</CodeBlock>
        <p className="folio-docs-prose">
          Folio theme tokens already set{' '}
          <code className="folio-docs-inline-code">color-scheme</code>. When the
          host manages <code className="folio-docs-inline-code">color-scheme</code>{' '}
          itself, update it from the same bridge so the document and Folio
          controls agree. See{' '}
          <DocsLink className="folio-docs-link" to="/docs/theming">
            Theming
          </DocsLink>{' '}
          and the{' '}
          <DocsLink className="folio-docs-link" to="/docs/theme-api">
            Theme API
          </DocsLink>{' '}
          for the full set of constants and helpers.
        </p>
      </Section>
    </>
  )
}
