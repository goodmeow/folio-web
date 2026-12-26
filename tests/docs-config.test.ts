import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { getThemeInitScript } from 'folio-ui-prj'
import { GUIDE_CONTENT } from '../src/docs/content'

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

const COMPONENT_PAGE_IDS = [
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

const GUIDE_PAGE_IDS = [
  'getting-started',
  'tailwind',
  'accessibility',
  'theming',
  'hooks',
  'utilities',
  'theme-api',
  'changelog',
  'license',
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

  it('page registry, guide content, and demos cover every page id', () => {
    const source = read('src/docs/pages.tsx')
    const propsSource = read('src/docs/page-props.ts')
    const demosSource = read('src/docs/demos.tsx')
    const contentSource = read('src/docs/content/index.tsx')

    for (const pageId of COMPONENT_PAGE_IDS) {
      expect(source, `missing page id: ${pageId}`).toMatch(
        new RegExp(`['"]${pageId}['"]`),
      )
      const escaped = pageId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      expect(propsSource, `missing props metadata: ${pageId}`).toMatch(
        new RegExp(`(?:['"]${escaped}['"]|\\b${escaped})\\s*:\\s*\\[`),
      )
    }
    for (const pageId of GUIDE_PAGE_IDS) {
      expect(source, `missing guide page id: ${pageId}`).toMatch(
        new RegExp(`['"]${pageId}['"]`),
      )
      expect(contentSource, `missing guide content: ${pageId}`).toContain(
        pageId,
      )
    }

    expect(source).toContain('export type PageId = (typeof PAGE_LIST)[number][\'id\']')
    expect(source).toContain('GUIDE_PAGE_LIST')
    expect(source).toContain('DOC_GROUPS')
    expect(source).toContain('findDocPage')
    expect(source).not.toContain('pageIdFromHash')
    expect(demosSource).toContain('satisfies Record<PageId, ComponentType>')

    const manifest = JSON.parse(read('src/docs/page-ids.json')) as {
      component: string[]
      guide: string[]
    }
    expect(manifest.component).toEqual([...COMPONENT_PAGE_IDS])
    expect(manifest.guide).toEqual([...GUIDE_PAGE_IDS])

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
    expect(demoKeys.sort()).toEqual([...COMPONENT_PAGE_IDS].sort())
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

    expect(pkg.name).toBe('folio-ui-prj-web')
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
    expect(pkg.dependencies?.['folio-ui-prj']).toBe(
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
    expect(manifest.component).toEqual([...COMPONENT_PAGE_IDS])
    expect(manifest.guide).toEqual([...GUIDE_PAGE_IDS])
  })

  it('docs app uses the path router and links back to the showcase', () => {
    const app = read('src/docs/DocsApp.tsx')
    expect(app).toContain("from '../router'")
    expect(app).toContain('to="/"')
    expect(app).not.toContain('hashchange')
    expect(app).toContain('DOC_GROUPS')
    expect(app).toContain('GUIDE_CONTENT')
    expect(app).toContain('<Content')
    expect(app).toContain('folio-docs-pager')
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
    expect(showcase()).toContain('npm install folio-ui-prj')
    expect(showcase()).toContain("@import 'folio-ui-prj/styles.css' layer(folio);")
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

describe('guide content', () => {
  it('creates a content module for every guide page', () => {
    const files = [
      'blocks.tsx',
      'index.tsx',
      'GettingStarted.tsx',
      'TailwindGuide.tsx',
      'AccessibilityGuide.tsx',
      'ThemingGuide.tsx',
      'HooksReference.tsx',
      'UtilitiesReference.tsx',
      'ThemeApiReference.tsx',
      'ChangelogPage.tsx',
      'LicensePage.tsx',
    ]
    for (const file of files) {
      expect(existsSync(resolve(docsRoot, 'src/docs/content', file)), file).toBe(
        true,
      )
    }
    const index = read('src/docs/content/index.tsx')
    expect(index).toContain(
      'export const GUIDE_CONTENT: Record<GuidePageId, ComponentType>',
    )
    for (const id of GUIDE_PAGE_IDS) expect(index).toContain(`'${id}'`)
    const blocks = read('src/docs/content/blocks.tsx')
    expect(blocks).toContain('export function Section')
    expect(blocks).toContain('export function CodeBlock')
    expect(blocks).toContain('folio-docs-content-section')
    expect(blocks).toContain('folio-docs-code')
  })

  it('guide pages document setup, Tailwind, accessibility, and theming', () => {
    const gettingStarted = read('src/docs/content/GettingStarted.tsx')
    for (const text of [
      'npm install folio-ui-prj',
      '>=18.3.0 <20',
      '>=20.19.0',
      'getThemeInitScript',
      'ThemeProvider',
      'styles.css',
      'tokens.css',
      'base.css',
      'GPL-3.0-only',
      '/docs/theming',
      '/docs/tailwind',
      '/docs/accessibility',
    ]) {
      expect(gettingStarted, `GettingStarted missing ${text}`).toContain(text)
    }

    const tailwind = read('src/docs/content/TailwindGuide.tsx')
    for (const text of [
      '@layer theme, base, components, folio, utilities;',
      "@import 'tailwindcss';",
      "@import 'folio-ui-prj/styles.css' layer(folio);",
      '--font-sans',
      '--font-mono',
      '--ease-out',
      '--ease-in-out',
      'base.css',
      'FOLIO_THEMES',
      'useTheme',
    ]) {
      expect(tailwind, `TailwindGuide missing ${text}`).toContain(text)
    }

    const a11y = read('src/docs/content/AccessibilityGuide.tsx')
    for (const text of [
      'useEditorialShortcuts',
      '2.1.4',
      'aria-describedby',
      'aria-invalid',
      'htmlFor',
      'prefers-reduced-motion',
      'dialog',
      'contrastRatio',
      'WCAG 2.2 AA',
      '/docs/hooks',
    ]) {
      expect(a11y, `AccessibilityGuide missing ${text}`).toContain(text)
    }

    const theming = read('src/docs/content/ThemingGuide.tsx')
    for (const text of [
      'FOLIO_THEMES',
      'data-theme',
      'folio-theme',
      'folio:themechange',
      'prefers-color-scheme',
      'color-scheme',
      '[data-theme=',
      'document.documentElement',
    ]) {
      expect(theming, `ThemingGuide missing ${text}`).toContain(text)
    }
  })

  it('reference pages document hooks, utilities, theme API, changelog, and license', () => {
    const hooks = read('src/docs/content/HooksReference.tsx')
    for (const name of [
      'useTheme',
      'useEditorialShortcuts',
      'useModalDialog',
      'useReveal',
      'useCountUp',
      'useScrollProgress',
      'useChartWidth',
    ]) {
      expect(hooks, `HooksReference missing ${name}`).toContain(name)
    }

    const utilities = read('src/docs/content/UtilitiesReference.tsx')
    for (const name of [
      'cx',
      'escapeCsvCell',
      'toCsv',
      'downloadCsv',
      'announce',
      'contrastRatio',
      'hexToRgb',
      'relativeLuminance',
      'clamp',
      'scaleLinear',
      'extent',
      'linePoints',
      'olsRegression',
    ]) {
      expect(utilities, `UtilitiesReference missing ${name}`).toContain(name)
    }

    const themeApi = read('src/docs/content/ThemeApiReference.tsx')
    for (const name of [
      'FOLIO_THEMES',
      'FOLIO_THEME_IDS',
      'FOLIO_THEME_STORAGE_KEY',
      'DEFAULT_FOLIO_THEME',
      'DARK_FOLIO_THEME',
      'ThemeContext',
      'applyTheme',
      'resolveInitialTheme',
      'getThemeInitScript',
      'isFolioThemeId',
      'ThemeProvider',
      'useTheme',
      'FolioTheme',
      'FolioThemeId',
    ]) {
      expect(themeApi, `ThemeApiReference missing ${name}`).toContain(name)
    }

    const changelog = read('src/docs/content/ChangelogPage.tsx')
    expect(changelog).toContain('CHANGELOG.md?raw')
    expect(changelog).toContain('__FOLIO_VERSION__')
    expect(changelog).toContain(
      'https://github.com/goodmeow/folio-ui/blob/main/CHANGELOG.md',
    )
    expect(existsSync(resolve(docsRoot, 'CHANGELOG.md'))).toBe(true)

    const license = read('src/docs/content/LicensePage.tsx')
    for (const text of [
      'GPL-3.0-only',
      'https://github.com/goodmeow/folio-ui/blob/main/LICENSE',
      'THIRD_PARTY_NOTICES.md',
      'Google AI Studio',
      'Interactive Data Dashboard',
    ]) {
      expect(license, `LicensePage missing ${text}`).toContain(text)
    }
  })

  it('collapses the docs sidebar behind a labelled disclosure on mobile', () => {
    const app = read('src/docs/DocsApp.tsx')
    const css = read('src/styles/docs.css')

    expect(app).toContain('aria-expanded={navOpen}')
    expect(app).toContain('aria-controls="folio-docs-nav"')
    expect(app).toContain('folio-docs-nav-open')
    expect(css).toContain('.folio-docs-nav-toggle')
    expect(css).toContain('.folio-docs-nav-open')
  })

  it('renders every guide page to static HTML', () => {
    for (const id of GUIDE_PAGE_IDS) {
      const html = renderToStaticMarkup(createElement(GUIDE_CONTENT[id]))
      expect(html, id).toContain('folio-docs-content-section')
      expect(html.length, id).toBeGreaterThan(400)
    }
  })

  it('styles content sections and pager with folio-docs classes', () => {
    const css = read('src/styles/docs.css')
    expect(css).toContain('.folio-docs-content-section')
    expect(css).toContain('.folio-docs-pager')
    expect(css).toContain('.folio-docs-pager-link')
    expect(css).toMatch(/\.folio-docs-pager-link\s*\{[^}]*border:\s*1px solid var\(--rule\)/)
  })
})
