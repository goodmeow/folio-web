import { CodeBlock, Section } from './blocks'

const CSV_EXAMPLE = `import { downloadCsv, escapeCsvCell, toCsv } from '@goodmeow-prj/folio-ui-prj'

type Row = { name: string; total: number }

const columns = [
  { key: 'name', header: 'Name', value: (row: Row) => row.name },
  { key: 'total', header: 'Total', value: (row: Row) => row.total },
]

const rows: Row[] = [{ name: '=formula', total: 42 }]

escapeCsvCell('=SUM(A1:A2)') // '=SUM(A1:A2) — leading apostrophe neutralises the formula
escapeCsvCell('  =1+1') // "'  =1+1" — formula hidden behind whitespace is neutralised too
escapeCsvCell('\tplain') // "'\tplain" — leading control characters are neutralised
toCsv(rows, columns) // "Name,Total\\r\\n'=formula,42"
downloadCsv('readers.csv', rows, columns)`

const CONTRAST_EXAMPLE = `import { contrastRatio, hexToRgb, relativeLuminance } from '@goodmeow-prj/folio-ui-prj'

hexToRgb('#6C50F6') // [108, 80, 246]
relativeLuminance('#6C50F6') // 0.1558...
contrastRatio('#1A1714', '#F0EADB') // about 14.87 (passes WCAG AA and AAA)`

const CHART_MATH_EXAMPLE = `import {
  clamp,
  extent,
  linePoints,
  olsRegression,
  scaleLinear,
} from '@goodmeow-prj/folio-ui-prj'

clamp(120, 0, 100) // 100
extent([4, Number.NaN, 12, 7]) // [4, 12]
const x = scaleLinear(0, 10, 0, 200)
x(5) // 100
linePoints([2, 8, 4], 200, 100, 4) // "4.00,96.00 100.00,4.00 196.00,65.33"
olsRegression([
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 3, y: 7 },
]) // { slope: 2, intercept: 1, r2: 1 }`

export function UtilitiesReference() {
  return (
    <>
      <Section title="Class names">
        <h3 className="folio-docs-subsection-title">cx(...parts)</h3>
        <CodeBlock>{`function cx(...parts: Array<string | false | null | undefined>): string`}</CodeBlock>
        <p className="folio-docs-prose">
          Filters out falsy values and joins the remaining class names with a
          single space. Useful for conditional component classes without
          pulling in a dependency.
        </p>
        <CodeBlock>{`cx('folio-button', isActive && 'is-active', null) // "folio-button is-active"`}</CodeBlock>
      </Section>

      <Section title="CSV">
        <h3 className="folio-docs-subsection-title">escapeCsvCell(value)</h3>
        <CodeBlock>{`function escapeCsvCell(value: unknown): string`}</CodeBlock>
        <p className="folio-docs-prose">
          Converts a cell to text and neutralises spreadsheet formulas: a cell
          starting with a control character, or whose first non-whitespace
          character is <code className="folio-docs-inline-code">=</code>,{' '}
          <code className="folio-docs-inline-code">+</code>,{' '}
          <code className="folio-docs-inline-code">-</code>, or{' '}
          <code className="folio-docs-inline-code">@</code>, is prefixed with a
          single quote. Values containing a comma, double quote, newline, or
          carriage return are wrapped in double quotes, with inner quotes
          doubled. Null and undefined become an empty string.
        </p>

        <h3 className="folio-docs-subsection-title">toCsv(rows, columns)</h3>
        <CodeBlock>{`interface CsvColumn<T> {
  key: string
  header: string
  value: (row: T) => string | number | boolean | null | undefined
}

function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string`}</CodeBlock>
        <p className="folio-docs-prose">
          Builds a CSV document from the header row and each data row, escaping
          every cell through{' '}
          <code className="folio-docs-inline-code">escapeCsvCell</code> and
          joining rows with CRLF. Pass only the rows that are currently visible
          after filtering and sorting if the export should mirror the table.
        </p>

        <h3 className="folio-docs-subsection-title">downloadCsv(filename, rows, columns)</h3>
        <CodeBlock>{`function downloadCsv<T>(
  filename: string,
  rows: readonly T[],
  columns: readonly CsvColumn<T>[],
): void`}</CodeBlock>
        <p className="folio-docs-prose">
          Browser-only helper. Wraps{' '}
          <code className="folio-docs-inline-code">toCsv()</code> in a UTF-8 BOM
          and a <code className="folio-docs-inline-code">text/csv</code> Blob,
          triggers an anchor download with the given filename, and revokes the
          object URL afterwards.
        </p>
        <CodeBlock>{CSV_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="Live announcements">
        <h3 className="folio-docs-subsection-title">announce(message)</h3>
        <CodeBlock>{'function announce(message: string): void'}</CodeBlock>
        <p className="folio-docs-prose">
          Writes a polite status message for screen readers. It creates or reuses
          a hidden live region appended to{' '}
          <code className="folio-docs-inline-code">document.body</code> with{' '}
          <code className="folio-docs-inline-code">data-folio-live-region</code>,{' '}
          <code className="folio-docs-inline-code">class="folio-sr-only"</code>,{' '}
          <code className="folio-docs-inline-code">aria-live="polite"</code>, and{' '}
          <code className="folio-docs-inline-code">aria-atomic="true"</code>. It
          clears the region immediately, then writes the message on the next
          animation frame (or a zero-delay timeout fallback) so repeated
          identical messages are announced again. Calling it rapidly cancels the
          previous pending announcement. It is a no-op when no document body
          exists.
        </p>
        <CodeBlock>{`announce('Sorted by readers, descending.')`}</CodeBlock>
      </Section>

      <Section title="Contrast">
        <h3 className="folio-docs-subsection-title">hexToRgb(hex)</h3>
        <CodeBlock>{'function hexToRgb(hex: string): [number, number, number]'}</CodeBlock>
        <p className="folio-docs-prose">
          Parses a six-digit hex colour with a leading{' '}
          <code className="folio-docs-inline-code">#</code> into an{' '}
          <code className="folio-docs-inline-code">[red, green, blue]</code>{' '}
          tuple. Throws an error for any other format; three-digit shorthand and
          alpha values are rejected.
        </p>

        <h3 className="folio-docs-subsection-title">relativeLuminance(hex)</h3>
        <CodeBlock>{'function relativeLuminance(hex: string): number'}</CodeBlock>
        <p className="folio-docs-prose">
          Computes WCAG relative luminance from a six-digit hex colour using the
          sRGB linearisation threshold of{' '}
          <code className="folio-docs-inline-code">0.03928</code>.
        </p>

        <h3 className="folio-docs-subsection-title">contrastRatio(fgHex, bgHex)</h3>
        <CodeBlock>{'function contrastRatio(fgHex: string, bgHex: string): number'}</CodeBlock>
        <p className="folio-docs-prose">
          Returns the WCAG contrast ratio between two six-digit hex colours,
          from 1 to 21. Use it to check custom token overrides against the
          WCAG 2.2 AA thresholds: 4.5:1 for normal text and 3:1 for large text
          and non-text UI. The library's own theme matrix uses the same maths.
        </p>
        <CodeBlock>{CONTRAST_EXAMPLE}</CodeBlock>
      </Section>

      <Section title="Chart math">
        <p className="folio-docs-prose">
          These framework-neutral helpers are exported from the package root
          and power the built-in charts. They expect finite numeric inputs:{' '}
          <code className="folio-docs-inline-code">extent()</code> and{' '}
          <code className="folio-docs-inline-code">linePoints()</code> ignore
          non-finite entries,{' '}
          <code className="folio-docs-inline-code">clamp()</code> and{' '}
          <code className="folio-docs-inline-code">scaleLinear()</code> do not
          validate inputs, and{' '}
          <code className="folio-docs-inline-code">olsRegression()</code>{' '}
          returns <code className="folio-docs-inline-code">null</code> for
          invalid or degenerate input.
        </p>

        <h3 className="folio-docs-subsection-title">clamp(value, min, max)</h3>
        <CodeBlock>{'function clamp(value: number, min: number, max: number): number'}</CodeBlock>
        <p className="folio-docs-prose">
          Constrains a number to the closed interval{' '}
          <code className="folio-docs-inline-code">[min, max]</code>.
        </p>

        <h3 className="folio-docs-subsection-title">scaleLinear(d0, d1, r0, r1)</h3>
        <CodeBlock>{`function scaleLinear(
  d0: number,
  d1: number,
  r0: number,
  r1: number,
): (value: number) => number`}</CodeBlock>
        <p className="folio-docs-prose">
          Returns a linear scale mapping domain{' '}
          <code className="folio-docs-inline-code">[d0, d1]</code> to range{' '}
          <code className="folio-docs-inline-code">[r0, r1]</code>. If{' '}
          <code className="folio-docs-inline-code">d0 === d1</code>, the returned
          function always yields the range midpoint{' '}
          <code className="folio-docs-inline-code">(r0 + r1) / 2</code> instead of
          dividing by zero.
        </p>

        <h3 className="folio-docs-subsection-title">extent(values)</h3>
        <CodeBlock>{'function extent(values: readonly number[]): [number, number]'}</CodeBlock>
        <p className="folio-docs-prose">
          Returns the minimum and maximum finite values in the array, ignoring
          NaN and infinite entries. Returns{' '}
          <code className="folio-docs-inline-code">[0, 0]</code> when no finite
          values exist.
        </p>

        <h3 className="folio-docs-subsection-title">linePoints(values, width, height, padding)</h3>
        <CodeBlock>{`function linePoints(
  values: readonly number[],
  width: number,
  height: number,
  padding = 2,
): string`}</CodeBlock>
        <p className="folio-docs-prose">
          Converts finite values into an SVG polyline{' '}
          <code className="folio-docs-inline-code">points</code> string of
          space-separated <code className="folio-docs-inline-code">x,y</code>{' '}
          pairs, each with two decimals. Non-finite values are skipped; an empty
          result returns an empty string. Width, height, and padding are
          clamped to non-negative values, padding is limited to half the
          available dimensions, flat series are centred vertically, and a
          single point sits at the left padding.
        </p>

        <h3 className="folio-docs-subsection-title">olsRegression(points)</h3>
        <CodeBlock>{`function olsRegression(
  points: readonly { x: number; y: number }[],
): { slope: number; intercept: number; r2: number } | null`}</CodeBlock>
        <p className="folio-docs-prose">
          Fits an ordinary least-squares line through finite points and returns
          the slope, y-intercept, and coefficient of determination{' '}
          <code className="folio-docs-inline-code">r2</code> (clamped from 0 to
          1). Returns <code className="folio-docs-inline-code">null</code> when
          fewer than two finite points remain, when all x values or all y values
          are identical, or when the spread is too small to be numerically
          stable.
        </p>
        <CodeBlock>{CHART_MATH_EXAMPLE}</CodeBlock>
      </Section>
    </>
  )
}
