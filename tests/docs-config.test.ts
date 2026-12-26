import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { getThemeInitScript } from 'folio-ui-framework'

function fromTestDir(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, import.meta.url))
}

const repoRoot = fromTestDir('..')
const docsRoot = repoRoot

const THEME_IDS = [
  'lavender-press',
  'newsprint',
  'night-edition',
  'gazette-mono',
  'swiss-poster',
  'forest-ochre',
  'riso-pastel',
] as const

const PAGE_IDS = [
  'overview',
  'theme',
  'button',
  'segmented',
  'text-input',
  'badge',
  'tooltip',
  'dialog',
  'drawer',
  'theme-panel',
  'masthead-band',
  'kpi-strip',
  'grid-overlay',
  'data-table',
  'data-index-table',
  'chart-figure',
  'unit-matrix',
  'stacked-bar-chart',
  'dumbbell-chart',
  'rotated-bars-stage',
  'heatmap',
  'waffle-lattice',
  'likert-bars',
  'scroll-line-chart',
  'scrolly-stacked-columns',
  'scatter-plot',
] as const

function read(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf-8')
}

function sourceFiles(directory: string): string[] {
  if (!existsSync(directory)) return []
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = join(directory, entry)
    if (statSync(fullPath).isDirectory()) return sourceFiles(fullPath)
    return /\.(ts|tsx|css)$/.test(fullPath) ? [fullPath] : []
  })
}

describe('docs app configuration', () => {
  it('index.html sets theme-color, Geist fonts, and the zero-FOUC theme script', () => {
    const html = read('index.html')

    expect(html).toMatch(/<meta\s+name="theme-color"\s+content="#6C50F6"\s*\/?>/)
    expect(html).toContain('fonts.googleapis.com')
    expect(html).toContain('Geist+Mono')

    const scriptTags = [...html.matchAll(/<script\b([^>]*)>/g)]
    const inlineScript = scriptTags.find(
      (match) => !/\bsrc\s*=/.test(match[1] ?? ''),
    )
    expect(inlineScript, 'inline theme init script').toBeDefined()

    const remoteScripts = scriptTags
      .map((match) => /\bsrc\s*=\s*["']([^"']+)["']/.exec(match[1] ?? '')?.[1])
      .filter((src): src is string => Boolean(src) && !src!.startsWith('/src/'))
    expect(remoteScripts).toEqual([])

    const scriptMatch = /<script>([\s\S]*?)<\/script>/.exec(html)
    expect(scriptMatch, 'inline script body').not.toBeNull()
    const script = scriptMatch?.[1] ?? ''

    for (const themeId of THEME_IDS) {
      expect(script).toContain(themeId)
    }
    expect(script).toContain('folio-theme')
    expect(script).toContain('prefers-color-scheme: dark')
    expect(script).toContain('night-edition')
    expect(script).toContain('lavender-press')
    expect(script).toContain('localStorage')
    expect(script).toContain('try')
    expect(script).toContain('catch')
    expect(script).toContain('dataset.theme')
    expect(script.trim()).toBe(getThemeInitScript())

    expect(html.indexOf('localStorage')).toBeLessThan(html.indexOf('<div id="root"'))
    expect(html).toContain('<script type="module" src="/src/main.tsx">')
  })

  it('page registry and demos cover every page id', () => {
    const source = read('src/docs/pages.tsx')
    const propsSource = read('src/docs/page-props.ts')
    const demosSource = read('src/docs/demos.tsx')

    for (const pageId of PAGE_IDS) {
      expect(source, `missing page id: ${pageId}`).toMatch(
        new RegExp(`['"]${pageId}['"]`),
      )
      const escaped = pageId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      expect(propsSource, `missing props metadata: ${pageId}`).toMatch(
        new RegExp(`(?:['"]${escaped}['"]|\\b${escaped})\\s*:\\s*\\[`),
      )
    }

    expect(source).toContain('export type PageId = (typeof PAGE_LIST)[number][\'id\']')
    expect(demosSource).toContain('satisfies Record<PageId, ComponentType>')

    const entriesMatch =
      /const DEMO_ENTRIES = \{([\s\S]*?)\}\s*satisfies Record<PageId, ComponentType>/.exec(
        demosSource,
      )
    expect(entriesMatch, 'DEMO_ENTRIES block').not.toBeNull()
    const demoKeys = [
      ...(entriesMatch?.[1] ?? '').matchAll(
        /^\s{2}(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*)):/gm,
      ),
    ].map((match) => match[1] ?? match[2] ?? match[3])
    expect(demoKeys.sort()).toEqual([...PAGE_IDS].sort())
  })

  it('wraps every chart demo in ChartFigure with caption, source, and data table', () => {
    const demosSource = read('src/docs/demos.tsx')
    const chartDemos = [
      'ChartFigureDemo',
      'UnitMatrixDemo',
      'StackedBarChartDemo',
      'DumbbellChartDemo',
      'RotatedBarsStageDemo',
      'HeatmapDemo',
      'WaffleLatticeDemo',
      'LikertBarsDemo',
      'ScrollLineChartDemo',
      'ScrollyStackedColumnsDemo',
      'ScatterPlotDemo',
    ]
    for (const name of chartDemos) {
      const block =
        new RegExp(`function ${name}\\(\\)[\\s\\S]*?\\n\\}`).exec(
          demosSource,
        )?.[0] ?? ''
      expect(block, `${name} should render ChartFigure`).toContain(
        '<ChartFigure',
      )
      expect(block, `${name} should set a figure number`).toMatch(
        /fig="Fig\. \d{2}"/,
      )
      expect(block, `${name} should set a caption`).toContain('caption=')
      expect(block, `${name} should set a source`).toContain('source=')
      expect(block, `${name} should set a data table`).toContain('table=')
    }
  })

  it('keeps chart and overlay docs claims aligned with the implementation', () => {
    const pagesSource = read('src/docs/pages.tsx')
    expect(pagesSource).not.toContain('10 by 10')
    expect(pagesSource).toMatch(/WaffleLattice[\s\S]*?1000 cells/)
    expect(pagesSource).toContain('backdrop dismissal')
    expect(pagesSource).toContain('response-scale legend')
  })

  it('docs app renders a semantic props summary table for every page', () => {
    const app = read('src/docs/DocsApp.tsx')
    expect(app).toContain('page.props.map')
    expect(app).toContain('<table')
    expect(app).toContain('<caption>')
    expect(app).toContain('scope="col"')
  })

  it('docs package declares name, scripts, and dependencies', () => {
    const pkg = JSON.parse(read('package.json')) as {
      name?: string
      version?: string
      license?: string
      private?: boolean
      type?: string
      scripts?: Record<string, string>
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }

    expect(pkg.name).toBe('folio-ui-framework-web')
    expect(pkg.version).toBe(read('VERSION').trim())
    expect(pkg.license).toBe('GPL-3.0-only')
    expect(pkg.private).toBe(true)
    expect(pkg.type).toBe('module')
    expect(pkg.scripts?.dev).toBe('vite')
    expect(pkg.scripts?.build).toContain('tsc --noEmit')
    expect(pkg.scripts?.build).toContain('vite build')
    expect(pkg.scripts?.build).toContain('write-route-stubs.mjs')
    expect(pkg.scripts?.preview).toBe('vite preview')
    expect(pkg.scripts?.test).toBe('vitest run')
    expect(pkg.scripts?.typecheck).toBe('tsc --noEmit')
    expect(pkg.dependencies?.['folio-ui-framework']).toBe(
      'file:../folio/packages/ui',
    )
    expect(pkg.dependencies?.react).toBe('^18.3.1')
    expect(pkg.dependencies?.['react-dom']).toBe('^18.3.1')
    for (const devDependency of [
      '@types/node',
      '@types/react',
      '@types/react-dom',
      '@vitejs/plugin-react',
      'typescript',
      'vite',
      'vitest',
    ]) {
      expect(pkg.devDependencies, `missing devDependency: ${devDependency}`).toHaveProperty(
        devDependency,
      )
    }
  })

  it('docs version badge reads VERSION through a Vite define', () => {
    const viteConfig = read('vite.config.ts')
    const envDeclaration = read('src/vite-env.d.ts')
    const demosSource = read('src/docs/demos.tsx')

    expect(viteConfig).toContain('VERSION')
    expect(viteConfig).toContain('__FOLIO_VERSION__')
    expect(viteConfig).toContain("dedupe: ['react', 'react-dom']")
    expect(envDeclaration).toContain('__FOLIO_VERSION__')
    expect(demosSource).toContain('__FOLIO_VERSION__')
    expect(demosSource).not.toMatch(/\bv\d+\.\d+\.\d+\b/)
  })

  it('docs main page spans the full spread grid width', () => {
    const app = read('src/docs/DocsApp.tsx')
    const css = read('src/styles/docs.css')

    expect(app).toMatch(/<Page\s+side="left"\s+className="folio-docs-page"/)
    expect(css).toMatch(
      /\.folio-docs-main\s+\.folio-docs-page\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/,
    )
    expect(css).toMatch(
      /\.folio-docs-main\s+\.folio-docs-page\s*\{[^}]*padding:\s*0/,
    )
  })

  it('page-ids manifest lists valid component and guide ids', () => {
    const manifest = JSON.parse(read('src/docs/page-ids.json')) as {
      component?: unknown
      guide?: unknown
    }
    for (const key of ['component', 'guide'] as const) {
      const ids = manifest[key]
      expect(Array.isArray(ids), key).toBe(true)
      const list = ids as string[]
      expect(new Set(list).size).toBe(list.length)
      for (const id of list) expect(id).toMatch(/^[a-z0-9-]+$/)
    }
    expect(manifest.component).toEqual([...PAGE_IDS])
  })

  it('docs app uses the path router and links back to the showcase', () => {
    const app = read('src/docs/DocsApp.tsx')
    expect(app).toContain("from '../router'")
    expect(app).toContain('to="/"')
    expect(app).not.toContain('hashchange')
    const router = read('src/router.tsx')
    expect(router).toContain('pushState')
    expect(router).toContain('useSyncExternalStore')
  })

  it('docs source does not import antd, Ant Design, or HeroUI', () => {
    const files = sourceFiles(resolve(docsRoot, 'src'))
    expect(files.length).toBeGreaterThan(0)

    const forbiddenImport =
      /(?:\bfrom\s+|\bimport\s*\(?\s*|\brequire\s*\(\s*|\bimport\s+)['"](?:antd|@antd|@heroui|@ant-design)(?:\/[^'"]*)?['"]/
    for (const file of files) {
      expect(readFileSync(file, 'utf-8'), file).not.toMatch(forbiddenImport)
    }

    const pkg = JSON.parse(read('package.json')) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    for (const section of [pkg.dependencies, pkg.devDependencies]) {
      for (const dependency of Object.keys(section ?? {})) {
        expect(dependency).not.toMatch(/^(?:antd|@antd|@heroui|@ant-design)/)
      }
    }
  })
})

describe('showcase page', () => {
  const showcase = () => read('src/showcase/Showcase.tsx')
  it('shows themes, features, install, tailwind recipe, and docs links', () => {
    expect(showcase()).toContain('FOLIO_THEMES')
    expect(showcase()).toContain("navigate('/docs/overview')")
    expect(showcase()).toContain('npm install folio-ui-framework')
    expect(showcase()).toContain("@import 'folio-ui-framework/styles.css' layer(folio);")
    expect(showcase()).toContain('GPL-3.0-only')
    expect(showcase()).toContain('<MastheadBand')
    expect(showcase()).toContain('<ThemePanel')
  })
  it('renders charts with captions, sources, and data tables', () => {
    const charts = read('src/showcase/ShowcaseCharts.tsx')
    expect(charts).toContain('<ChartFigure')
    expect(charts.match(/fig="Fig\. \d{2}"/g)?.length).toBe(3)
    expect(charts.match(/caption=/g)?.length).toBeGreaterThanOrEqual(3)
    expect(charts.match(/source=/g)?.length).toBeGreaterThanOrEqual(3)
    expect(charts.match(/table=/g)?.length).toBeGreaterThanOrEqual(3)
  })
  it('styles showcase with tokens only and the folio-web prefix', () => {
    const css = read('src/styles/showcase.css')
    expect(css).toMatch(/\.folio-web-/)
    expect(css).toContain('var(--')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}/)
  })
  it('maps / to the showcase and uses a NotFound view', () => {
    const app = read('src/App.tsx')
    expect(app).toContain("route.kind === 'showcase'")
    expect(app).toContain('<DocsApp')
    expect(app).toContain('<NotFound')
    expect(read('src/NotFound.tsx')).toContain('/docs/overview')
  })
})
