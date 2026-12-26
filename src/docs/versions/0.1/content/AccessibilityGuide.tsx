import { DocsLink } from '../../../DocsLink'
import { CodeBlock, Section } from './blocks'

const SHORTCUTS = `const [active, setActive] = useState(0)
const [shortcutsOn, setShortcutsOn] = useState(true)

useEditorialShortcuts({
  enabled: shortcutsOn,
  activeIndex: active,
  sectionCount: sections.length,
  onNavigate: setActive,
})`

export function AccessibilityGuide() {
  return (
    <>
      <Section title="Focus and motion">
        <p className="folio-docs-prose">
          Import{' '}
          <code className="folio-docs-inline-code">
            @goodmeow-prj/folio-ui-prj/base.css
          </code>{' '}
          for visible focus and a motion clamp. Focus rings use a 2px solid{' '}
          <code className="folio-docs-inline-code">var(--violet-ink)</code>{' '}
          outline with a 2px offset. Under{' '}
          <code className="folio-docs-inline-code">
            prefers-reduced-motion: reduce
          </code>{' '}
          the base stylesheet disables smooth scrolling and clamps transitions
          and animations to 120ms.
        </p>
        <p className="folio-docs-prose">
          Interactive components and hooks also check reduced motion directly.
          Reveal effects, count-up numbers, and theme transitions fall back to
          immediate, static states, and chart styles drop their transitions and
          animations under{' '}
          <code className="folio-docs-inline-code">
            prefers-reduced-motion: reduce
          </code>
          .
        </p>
      </Section>

      <Section title="Dialogs and focus">
        <p className="folio-docs-prose">
          <code className="folio-docs-inline-code">Dialog</code> and{' '}
          <code className="folio-docs-inline-code">Drawer</code> use the native{' '}
          <code className="folio-docs-inline-code">&lt;dialog&gt;</code> element
          with <code className="folio-docs-inline-code">showModal()</code>,
          giving keyboard focus containment, an inert background, and return
          focus to the trigger. Both close on Escape (the native cancel event)
          and on backdrop dismissal, and expose their title as the accessible
          name. For custom dialogs,{' '}
          <code className="folio-docs-inline-code">useModalDialog</code> wires
          the same behaviour.
        </p>
      </Section>

      <Section title="Character-key shortcuts">
        <p className="folio-docs-prose">
          <code className="folio-docs-inline-code">
            useEditorialShortcuts
          </code>{' '}
          binds single-character keys:{' '}
          <code className="folio-docs-inline-code">j</code>/
          <code className="folio-docs-inline-code">k</code> for next/previous
          section, <code className="folio-docs-inline-code">1</code>–
          <code className="folio-docs-inline-code">0</code> to jump to a
          section, <code className="folio-docs-inline-code">g</code> to toggle
          the grid, and <code className="folio-docs-inline-code">Escape</code>{' '}
          for dismissal. Shortcuts are ignored while typing in inputs,
          textareas, selects, or contenteditable regions, and while a modal
          dialog is open.
        </p>
        <CodeBlock>{SHORTCUTS}</CodeBlock>
        <p className="folio-docs-prose">
          Expose an explicit off switch via{' '}
          <code className="folio-docs-inline-code">enabled</code> to satisfy
          WCAG 2.1.4 Character Key Shortcuts: a user must be able to turn off,
          remap, or restrict character-key shortcuts. The hook skips Meta, Ctrl,
          and Alt combinations and events already handled with{' '}
          <code className="folio-docs-inline-code">preventDefault()</code>.
        </p>
      </Section>

      <Section title="Labels and errors">
        <p className="folio-docs-prose">
          <code className="folio-docs-inline-code">TextInput</code> generates an
          id and wires its label through{' '}
          <code className="folio-docs-inline-code">htmlFor</code>, merges hint
          and error ids into{' '}
          <code className="folio-docs-inline-code">aria-describedby</code>, and
          sets <code className="folio-docs-inline-code">aria-invalid</code>{' '}
          whenever the field is invalid or has an error. Error text is
          announced with the field rather than colour alone.
        </p>
        <p className="folio-docs-prose">
          <code className="folio-docs-inline-code">Button</code> sets{' '}
          <code className="folio-docs-inline-code">aria-busy</code> and disables
          itself while loading. Keep visible text labels rather than relying on
          icons or state colours.
        </p>
      </Section>

      <Section title="Charts and live announcements">
        <p className="folio-docs-prose">
          Every chart demo is wrapped in{' '}
          <code className="folio-docs-inline-code">ChartFigure</code>, which
          pairs the figure with a caption, source credit, and a{' '}
          <em>Show/Hide data table</em> toggle exposing the same values in a
          captioned semantic table. Chart marks and controls support keyboard
          navigation with roving tabindex or 2D arrow-key grids, where
          appropriate.
        </p>
        <p className="folio-docs-prose">
          Dynamic chart selections are announced through{' '}
          <code className="folio-docs-inline-code">announce(message)</code>,
          which writes to a shared polite live region (
          <code className="folio-docs-inline-code">aria-live="polite"</code>,{' '}
          <code className="folio-docs-inline-code">aria-atomic="true"</code>)
          after a frame so repeated messages are spoken again. Heatmaps,
          scatter plots, waffles, and line charts also expose summaries or
          focusable marks so information is never conveyed by colour alone.
        </p>
      </Section>

      <Section title="Contrast and themes">
        <p className="folio-docs-prose">
          All seven themes are tested for WCAG 2.2 AA contrast across text,
          controls, charts, and focus rings. The library exports{' '}
          <code className="folio-docs-inline-code">contrastRatio</code>,{' '}
          <code className="folio-docs-inline-code">hexToRgb</code>, and{' '}
          <code className="folio-docs-inline-code">relativeLuminance</code> so
          custom tokens and brand palettes can be checked with the same maths.
          See{' '}
          <DocsLink className="folio-docs-link" to="/docs/utilities">
            Utilities
          </DocsLink>{' '}
          for signatures and{' '}
          <DocsLink className="folio-docs-link" to="/docs/hooks">
            Hooks
          </DocsLink>{' '}
          for keyboard and dismissal hooks.
        </p>
      </Section>
    </>
  )
}
