import { DocsLink } from '../../../DocsLink'
import { CodeBlock, Section } from './blocks'

const THEME_EXAMPLE = `import { useTheme } from '@goodmeow-prj/folio-ui-prj'

function ThemeControls() {
  const { theme, setTheme, themes } = useTheme()
  return (
    <select value={theme} onChange={(event) => setTheme(event.target.value as typeof theme)}>
      {themes.map((item) => (
        <option key={item.id} value={item.id}>
          {item.label}
        </option>
      ))}
    </select>
  )
}`

const SHORTCUTS_EXAMPLE = `import { useState } from 'react'
import { useEditorialShortcuts } from '@goodmeow-prj/folio-ui-prj'

export function StoryReader({ sections }: { sections: string[] }) {
  const [active, setActive] = useState(0)
  const [grid, setGrid] = useState(false)

  useEditorialShortcuts({
    sectionCount: sections.length,
    activeIndex: active,
    onNavigate: setActive,
    onToggleGrid: () => setGrid((open) => !open),
    onEscape: () => setGrid(false),
    enabled: true,
  })

  return <article data-grid={grid}>{sections[active]}</article>
}`

const DIALOG_EXAMPLE = `import { useModalDialog } from '@goodmeow-prj/folio-ui-prj'

function ConfirmDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    dialogRef,
    onCancel,
    onCloseEvent,
    onBackdropClick,
    onBackdropPointerDown,
  } = useModalDialog(open, onClose)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="confirm-title"
      onCancel={onCancel}
      onClose={onCloseEvent}
      onClick={onBackdropClick}
      onPointerDown={onBackdropPointerDown}
    >
      <h2 id="confirm-title">Publish this edition?</h2>
    </dialog>
  )
}`

const REVEAL_EXAMPLE = `import { useReveal } from '@goodmeow-prj/folio-ui-prj'

export function PullQuote({ children }: { children: string }) {
  const { ref, revealed } = useReveal<HTMLQuoteElement>({
    threshold: 0.25,
    once: true,
  })

  return (
    <blockquote ref={ref} data-revealed={revealed}>
      {children}
    </blockquote>
  )
}`

const COUNT_UP_EXAMPLE = `import { useCountUp } from '@goodmeow-prj/folio-ui-prj'

export function ReadersCount({ total }: { total: number }) {
  const shown = useCountUp(total, { duration: 900, enabled: true })
  return <span>{Math.round(shown).toLocaleString()}</span>
}`

const SCROLL_EXAMPLE = `import { useScrollProgress } from '@goodmeow-prj/folio-ui-prj'

export function ReadingProgress() {
  const progress = useScrollProgress()
  return (
    <div
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    />
  )
}`

const CHART_WIDTH_EXAMPLE = `import { useChartWidth } from '@goodmeow-prj/folio-ui-prj'

export function Sparkline({ values }: { values: number[] }) {
  const { containerRef, width } = useChartWidth<HTMLDivElement>(320)
  const height = 96
  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <svg width={width} height={height} viewBox={\`0 0 \${width} \${height}\`}>
        {/* draw the chart with the measured width */}
      </svg>
    </div>
  )
}`

export function HooksReference() {
  return (
    <>
      <Section title="Importing hooks">
        <p className="folio-docs-prose">
          Every hook below is exported from the package root of{' '}
          <code className="folio-docs-inline-code">@goodmeow-prj/folio-ui-prj</code>.
          The types for options and return values are exported alongside them.
          Hooks follow React rules: call them at the top level of a component or
          another hook, never inside loops, conditions, or event handlers.
        </p>
      </Section>

      <Section title="useTheme()">
        <CodeBlock>{'function useTheme(): ThemeContextValue'}</CodeBlock>
        <p className="folio-docs-prose">
          Returns the active theme context:{' '}
          <code className="folio-docs-inline-code">{'{ theme, setTheme, themes }'}</code>
          . <code className="folio-docs-inline-code">theme</code> is the current{' '}
          <code className="folio-docs-inline-code">FolioThemeId</code>,{' '}
          <code className="folio-docs-inline-code">setTheme(id)</code> applies and
          persists an explicit change, and{' '}
          <code className="folio-docs-inline-code">themes</code> is the readonly{' '}
          <code className="folio-docs-inline-code">FOLIO_THEMES</code> list. Calling
          the hook outside{' '}
          <code className="folio-docs-inline-code">ThemeProvider</code> throws an
          error. See the{' '}
          <DocsLink className="folio-docs-link" to="/docs/theme-api">
            Theme API
          </DocsLink>{' '}
          for the context shape and provider props.
        </p>
        <CodeBlock>{THEME_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="useEditorialShortcuts(options)">
        <CodeBlock>{`function useEditorialShortcuts({
  sectionCount,
  activeIndex,
  onNavigate,
  onToggleGrid,
  onEscape,
  enabled,
}: UseEditorialShortcutsOptions = {}): void`}</CodeBlock>
        <ul className="folio-docs-list">
          <li>
            <code className="folio-docs-inline-code">sectionCount</code> — number
            of navigable sections. Digit keys and j/k only act when this is
            greater than zero and{' '}
            <code className="folio-docs-inline-code">onNavigate</code> is
            provided.
          </li>
          <li>
            <code className="folio-docs-inline-code">activeIndex</code> — keeps
            the internal cursor in sync with your controlled active section.
          </li>
          <li>
            <code className="folio-docs-inline-code">onNavigate(index)</code> —
            called with the next zero-based section index.
          </li>
          <li>
            <code className="folio-docs-inline-code">onToggleGrid()</code> —
            called for the g key.
          </li>
          <li>
            <code className="folio-docs-inline-code">onEscape()</code> — called
            for the Escape key.
          </li>
          <li>
            <code className="folio-docs-inline-code">enabled</code> — defaults to{' '}
            <code className="folio-docs-inline-code">true</code>; set it to{' '}
            <code className="folio-docs-inline-code">false</code> to turn the
            global listener off for WCAG 2.1.4 character-key shortcut
            compliance.
          </li>
        </ul>
        <p className="folio-docs-prose">
          Keys:{' '}
          <code className="folio-docs-inline-code">j</code> and{' '}
          <code className="folio-docs-inline-code">k</code> move to the next and
          previous section,{' '}
          <code className="folio-docs-inline-code">1</code>–
          <code className="folio-docs-inline-code">9</code> jump to sections
          1–9, <code className="folio-docs-inline-code">0</code> jumps to the
          tenth section, <code className="folio-docs-inline-code">g</code>{' '}
          toggles the grid, and{' '}
          <code className="folio-docs-inline-code">Escape</code> dismisses.
          Shortcuts are ignored when the event was already prevented, when
          Meta/Ctrl/Alt is held, while an input, textarea, select, or
          contenteditable region is focused, and while any{' '}
          <code className="folio-docs-inline-code">dialog[open]</code> exists.
        </p>
        <CodeBlock>{SHORTCUTS_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="useModalDialog(open, onClose)">
        <CodeBlock>{`function useModalDialog(open: boolean, onClose: () => void): {
  dialogRef: RefObject<HTMLDialogElement>
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void
  onCloseEvent: () => void
  onBackdropClick: (event: MouseEvent<HTMLDialogElement>) => void
  onBackdropPointerDown: (event: PointerEvent<HTMLDialogElement>) => void
}`}</CodeBlock>
        <p className="folio-docs-prose">
          Wires a native{' '}
          <code className="folio-docs-inline-code">&lt;dialog&gt;</code> element
          for modal use. When{' '}
          <code className="folio-docs-inline-code">open</code> becomes true it
          calls <code className="folio-docs-inline-code">showModal()</code>{' '}
          (falling back to setting{' '}
          <code className="folio-docs-inline-code">dialog.open</code>), and it
          closes the dialog when{' '}
          <code className="folio-docs-inline-code">open</code> becomes false.{' '}
          <code className="folio-docs-inline-code">onCancel</code> prevents the
          native cancel event and calls{' '}
          <code className="folio-docs-inline-code">onClose</code>;{' '}
          <code className="folio-docs-inline-code">onCloseEvent</code> reports
          non-programmatic closes; the pointer-down and click handlers close on
          backdrop clicks outside the dialog box without closing when a drag
          started inside.
        </p>
        <CodeBlock>{DIALOG_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="useReveal(options)">
        <CodeBlock>{`function useReveal<T extends HTMLElement = HTMLElement>(
  options?: {
    threshold?: number      // default 0.2
    rootMargin?: string     // default '0px 0px -10% 0px'
    once?: boolean          // default true
    disabled?: boolean      // default false
  },
): { ref: RefObject<T>; revealed: boolean }`}</CodeBlock>
        <p className="folio-docs-prose">
          Reveals an element when it enters the viewport using an{' '}
          <code className="folio-docs-inline-code">IntersectionObserver</code>.
          Attach <code className="folio-docs-inline-code">ref</code> to the
          element and use{' '}
          <code className="folio-docs-inline-code">revealed</code> for styling.
          When <code className="folio-docs-inline-code">disabled</code> is true,
          the user prefers reduced motion, or{' '}
          <code className="folio-docs-inline-code">IntersectionObserver</code> is
          unavailable, the element starts revealed so content is never hidden.
          Every intersection also adds the{' '}
          <code className="folio-docs-inline-code">is-in</code> class to the
          element.
        </p>
        <CodeBlock>{REVEAL_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="useCountUp(target, options)">
        <CodeBlock>{`function useCountUp(
  target: number,
  options?: { duration?: number; enabled?: boolean }, // defaults 900, true
): number`}</CodeBlock>
        <p className="folio-docs-prose">
          Animates a number from{' '}
          <code className="folio-docs-inline-code">0</code> to{' '}
          <code className="folio-docs-inline-code">target</code> with
          requestAnimationFrame and a cubic ease-out. Returns the current value.
          When <code className="folio-docs-inline-code">enabled</code> is false,
          the duration is zero or negative, or the user prefers reduced motion,
          it returns <code className="folio-docs-inline-code">target</code>{' '}
          immediately without starting an animation. Changing{' '}
          <code className="folio-docs-inline-code">target</code> restarts the
          animation from zero when animation is active.
        </p>
        <CodeBlock>{COUNT_UP_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="useScrollProgress()">
        <CodeBlock>{'function useScrollProgress(): number'}</CodeBlock>
        <p className="folio-docs-prose">
          Returns document scroll progress from{' '}
          <code className="folio-docs-inline-code">0</code> to{' '}
          <code className="folio-docs-inline-code">1</code>:{' '}
          <code className="folio-docs-inline-code">scrollY</code> divided by the
          scrollable height, clamped to the range. It subscribes to passive
          scroll and resize events, batches updates into an animation frame, and
          shares one listener across all callers. With no scrollable overflow,
          or during server rendering, it returns{' '}
          <code className="folio-docs-inline-code">0</code>.
        </p>
        <CodeBlock>{SCROLL_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="useChartWidth(fallbackWidth)">
        <CodeBlock>{`function useChartWidth<T extends HTMLElement = HTMLElement>(
  fallbackWidth: number,
): { containerRef: RefObject<T>; width: number }`}</CodeBlock>
        <p className="folio-docs-prose">
          Measures a chart container with a guarded{' '}
          <code className="folio-docs-inline-code">ResizeObserver</code> and
          returns{' '}
          <code className="folio-docs-inline-code">containerRef</code> and the
          rounded pixel{' '}
          <code className="folio-docs-inline-code">width</code>. A missing,
          non-finite, or non-positive fallback becomes{' '}
          <code className="folio-docs-inline-code">1</code>. Without{' '}
          <code className="folio-docs-inline-code">ResizeObserver</code>, the
          hook keeps the fallback width. When{' '}
          <code className="folio-docs-inline-code">ResizeObserver</code> is
          available, it measures the container once with{' '}
          <code className="folio-docs-inline-code">getBoundingClientRect</code>{' '}
          on mount, observes it, and ignores invalid observer values.
        </p>
        <CodeBlock>{CHART_WIDTH_EXAMPLE}</CodeBlock>
      </Section>
    </>
  )
}
