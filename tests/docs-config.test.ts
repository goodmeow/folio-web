import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { URL, fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import * as FolioUi from '@goodmeow-prj/folio-ui-prj'
import { getThemeInitScript } from '@goodmeow-prj/folio-ui-prj'
import { DocsLink, docsHref, resolveDocsTo } from '../src/docs/DocsLink'
import { DocsVersionProvider } from '../src/docs/DocsVersionContext'
import {
  DOCS_VERSIONS,
  LATEST_DOCS_VERSION,
  resolveDocsVersion,
} from '../src/docs/versions'
import { getRouteMeta } from '../src/seo'

function fromTestDir(relativePath: string): string {
  return fileURLToPath(new URL(relativePath, import.meta.url))
}

const repoRoot = fromTestDir('..')
const docsRoot = repoRoot

const latestVersion = DOCS_VERSIONS[0]
const LATEST_SNAPSHOT = `src/docs/versions/${latestVersion.id}`
const COMPONENT_PAGE_IDS = latestVersion.data.componentPageIds
const GUIDE_PAGE_IDS = latestVersion.data.guidePageIds

const THEME_IDS = [
  'lavender-press',
  'newsprint',
  'night-edition',
  'gazette-mono',
  'swiss-poster',
  'forest-ochre',
  'riso-pastel',
] as const

function read(relativePath: string): string {
  return readFileSync(resolve(repoRoot, relativePath), 'utf-8')
}

function runtimeImportBlock(source: string): string {
  const blankLine = source.indexOf('\n\n')
  return blankLine === -1 ? source : source.slice(0, blankLine)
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
    const source = read(`${LATEST_SNAPSHOT}/pages.tsx`)
    const propsSource = read(`${LATEST_SNAPSHOT}/page-props.ts`)
    const demosSource = read(`${LATEST_SNAPSHOT}/demos.tsx`)
    const contentSource = read(`${LATEST_SNAPSHOT}/content/index.tsx`)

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

    expect(source).toContain("from './page-ids'")
    expect(source).toContain('COMPONENT_PAGE_META')
    expect(source).toContain('GUIDE_PAGE_META')
    expect(source).toContain('DOC_GROUPS')
    expect(source).toContain('findDocPage')
    expect(source).not.toContain('pageIdFromHash')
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
    expect(demoKeys.sort()).toEqual([...COMPONENT_PAGE_IDS].sort())
  })

  it('wraps every chart demo in ChartFigure with caption, source, and data table', () => {
    const demosSource = read(`${LATEST_SNAPSHOT}/demos.tsx`)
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
      'BulletChartDemo',
      'WaterfallChartDemo',
      'LineChartDemo',
      'GroupedBarChartDemo',
      'RiskMatrixDemo',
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
    const pagesSource = read(`${LATEST_SNAPSHOT}/pages.tsx`)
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
    expect(pkg.license).toBe('MIT')
    expect(pkg.private).toBe(true)
    expect(pkg.type).toBe('module')
    expect(pkg.scripts?.dev).toBe('vite')
    expect(pkg.scripts?.build).toContain('tsc --noEmit')
    expect(pkg.scripts?.build).toContain('vite build')
    expect(pkg.scripts?.build).toContain('prerender.mjs')
    expect(pkg.scripts?.preview).toBe('vite preview')
    expect(pkg.scripts?.test).toBe('vitest run')
    expect(pkg.scripts?.typecheck).toBe('tsc --noEmit')
    expect(pkg.dependencies?.['@goodmeow-prj/folio-ui-prj']).toBe(
      read('VERSION').trim(),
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

  it('docs version badge uses frozen snapshot meta while showcase uses Vite define', () => {
    const viteConfig = read('vite.config.ts')
    const envDeclaration = read('src/vite-env.d.ts')
    const showcase = read('src/showcase/Showcase.tsx')
    const demosSource = read(`${LATEST_SNAPSHOT}/demos.tsx`)

    expect(viteConfig).toContain('VERSION')
    expect(viteConfig).toContain('__FOLIO_VERSION__')
    expect(viteConfig).toContain("dedupe: ['react', 'react-dom']")
    expect(envDeclaration).toContain('__FOLIO_VERSION__')
    expect(showcase).toContain('__FOLIO_VERSION__')
    expect(demosSource).toContain('meta.packageVersion')
    expect(demosSource).not.toContain('__FOLIO_VERSION__')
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

  it('page-id registry is the single source with valid unique ids', () => {
    const registry = read(`${LATEST_SNAPSHOT}/page-ids.ts`)
    expect(registry).toContain('export const COMPONENT_PAGE_IDS')
    expect(registry).toContain('export const GUIDE_PAGE_IDS')
    expect(existsSync(resolve(repoRoot, `${LATEST_SNAPSHOT}/page-ids.json`))).toBe(false)

    for (const ids of [COMPONENT_PAGE_IDS, GUIDE_PAGE_IDS]) {
      expect(new Set(ids).size).toBe(ids.length)
      for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/)
    }
    expect(read(`${LATEST_SNAPSHOT}/pages.tsx`)).not.toMatch(
      /(?:id:\s*['"](?:overview|getting-started)['"])/,
    )
  })

  it('docs shell exposes version selector and archived banner accessibility hooks', () => {
    const app = read('src/docs/DocsApp.tsx')
    const css = read('src/styles/docs.css')

    expect(app).toContain('folio-docs-version-select')
    expect(app).toContain('aria-label="Documentation pages"')
    expect(app).toContain('folio-docs-archive-banner')
    expect(app).toContain('resolveDocsVersion(versionId)')
    expect(app).toContain('Interactive demos are available in the latest docs.')
    expect(css).toContain('.folio-docs-version')
    expect(css).toContain('.folio-docs-version-select')
    expect(css).toContain('.folio-docs-archive-banner')
  })

  it('omits skip links from the showcase and docs shell', () => {
    const showcaseSource = read('src/showcase/Showcase.tsx')
    const docsSource = read('src/docs/DocsApp.tsx')
    const showcaseCss = read('src/styles/showcase.css')
    const docsCss = read('src/styles/docs.css')

    expect(showcaseSource).not.toContain('Skip to content')
    expect(docsSource).not.toContain('Skip to content')
    expect(showcaseCss).not.toContain('.folio-web-skip')
    expect(docsCss).not.toContain('.folio-docs-skip')
    expect(docsCss).toMatch(/\.folio-docs-main:focus\s*\{[^}]*outline:/)
    expect(docsCss).toContain('scroll-margin-top: 40px')
  })

  it('publishes agent instructions in the docs and /llms.txt', () => {
    const guide = read(`${LATEST_SNAPSHOT}/content/AgentsGuide.tsx`)
    const llms = read('public/llms.txt')
    const version = read('VERSION').trim()

    expect(llms).toMatch(/^[\x09\x0A\x0D\x20-\x7E]*$/)
    for (const text of [
      '# Folio UI',
      '@goodmeow-prj/folio-ui-prj',
      `Current docs version: ${LATEST_DOCS_VERSION} (package ${version}).`,
      `Integrate @goodmeow-prj/folio-ui-prj v${version}`,
      'tokens.css',
      'ThemeProvider',
      'ChartFigure',
      '/docs/agents',
      'THIRD_PARTY_NOTICES.md',
      'MIT',
    ]) {
      expect(llms, `llms.txt missing ${text}`).toContain(text)
    }
    for (const name of Object.keys(FolioUi)) {
      expect(llms, `llms.txt missing export ${name}`).toMatch(
        new RegExp(`\\b${name}\\b`),
      )
    }
    for (const id of GUIDE_PAGE_IDS) {
      expect(llms, `llms.txt missing guide /docs/${id}`).toContain(
        `/docs/${id}`,
      )
    }
    for (const id of COMPONENT_PAGE_IDS) {
      if (id === 'overview') continue
      expect(llms, `llms.txt missing component /docs/${id}`).toContain(
        `/docs/${id}`,
      )
    }
    const referencedDocsPaths = new Set(
      llms.match(/\/docs(?:\/[a-z0-9-]+(?:\.[a-z0-9-]+)*)*/g) ?? [],
    )
    expect(referencedDocsPaths.size).toBeGreaterThan(0)
    for (const path of referencedDocsPaths) {
      expect(getRouteMeta(path).status, `llms.txt 404 route: ${path}`).toBe(200)
    }

    expect(guide).toContain('/llms.txt')
    expect(guide).toContain('tokens.css')
    expect(guide).toContain('ThemeProvider')
    expect(guide).toContain('FOLIO_THEME_IDS')
    expect(guide).toContain('ChartFigure')
    expect(guide).toContain('THIRD_PARTY_NOTICES.md')
    expect(read('src/showcase/Showcase.tsx')).toContain('to="/docs/agents"')
  })

  it('docs app uses the path router and links back to the showcase', () => {
    const app = read('src/docs/DocsApp.tsx')
    expect(app).toContain("from '../router'")
    expect(app).toContain('to="/"')
    expect(app).not.toContain('hashchange')
    expect(app).toContain('docGroups')
    expect(app).toContain('getGuideContent')
    expect(app).toContain('<Content')
    expect(app).toContain('folio-docs-pager')
    expect(app).toContain('folio-docs-back')
    expect(app).toContain('Back to showcase')
    const docsCss = read('src/styles/docs.css')
    expect(docsCss).toMatch(/\.folio-docs-back\s*\{[^}]*border:\s*1px solid var\(--rule\)/)
    expect(docsCss).toMatch(/\.folio-docs-back:hover\s*\{[^}]*border-color:\s*var\(--ink\)/)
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
    expect(showcase()).toContain('npm install @goodmeow-prj/folio-ui-prj')
    expect(showcase()).toContain("@import '@goodmeow-prj/folio-ui-prj/styles.css' layer(folio);")
    expect(showcase()).toContain('Released under MIT')
    expect(showcase()).toContain('<MastheadBand')
    expect(showcase()).toContain('<ThemePanel')
    const gallery = read('src/showcase/ShowcaseGallery.tsx')
    for (const name of [
      'RatingScale',
      'StatusCell',
      'TrendCell',
      'VarianceTable',
      'BulletChart',
    ]) {
      expect(gallery).toContain(name)
    }
  })
  it('pager sections cover all six showcase sections in order', () => {
    const source = showcase()
    const start = source.indexOf('const SECTIONS')
    const block = source.slice(start, source.indexOf('\n]', start))
    const ids = [...block.matchAll(/id:\s*'([^']+)'/g)].map((match) => match[1])
    expect(ids).toEqual([
      'themes',
      'features',
      'components',
      'charts',
      'start',
      'visitors',
    ])
  })
  it('renders the visitor pulse with KpiStrip human and bot categories', () => {
    expect(showcase()).toContain("import { VisitorPulse } from './VisitorPulse'")
    expect(showcase()).toContain('id="visitors"')
    expect(showcase()).toContain('<VisitorPulse />')
    const pulse = read('src/showcase/VisitorPulse.tsx')
    for (const text of [
      'KpiStrip',
      'Human requests',
      'Bot / scanner',
      'GroupedBarChart',
      'ChartFigure',
      "/visitor-metrics.json",
      'Cloudflare Worker requests',
    ]) {
      expect(pulse).toContain(text)
    }
  })
  it('targets Chrome 111 and newer', () => {
    const viteConfig = read('vite.config.ts')
    expect(viteConfig).toContain("'chrome111'")
    const docsCss = read('src/styles/docs.css')
    expect(docsCss).not.toContain('@supports not')
    const presentation = read('src/showcase/Showcase.tsx')
    expect(presentation).toContain('window.scrollTo(0, top)')
  })
  it('renders charts with captions, sources, and data tables', () => {
    const charts = read('src/showcase/ShowcaseCharts.tsx')
    expect(charts).toContain('<ChartFigure')
    expect(charts.match(/fig="Fig\. \d{2}"/g)?.length).toBe(7)
    expect(charts.match(/caption=/g)?.length).toBeGreaterThanOrEqual(7)
    expect(charts.match(/source=/g)?.length).toBeGreaterThanOrEqual(7)
    expect(charts.match(/table=/g)?.length).toBeGreaterThanOrEqual(7)
    for (const name of [
      '<WaterfallChart',
      '<LineChart',
      '<GroupedBarChart',
      '<RiskMatrix',
    ]) {
      expect(charts).toContain(name)
    }
  })
  it('styles showcase with tokens only and the folio-web prefix', () => {
    const css = read('src/styles/showcase.css')
    expect(css).toMatch(/\.folio-web-/)
    expect(css).toContain('var(--')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}/)
    expect(css).toMatch(/\.folio-web-hero\s*\{[^}]*min-height:\s*0/)
  })
  it('maps / to the showcase and uses a NotFound view', () => {
    const app = read('src/App.tsx')
    expect(app).toContain("route.kind === 'showcase'")
    expect(app).toContain('<DocsApp')
    expect(app).toContain('<NotFound')
    expect(read('src/NotFound.tsx')).toContain('to="/docs"')
    expect(read('src/NotFound.tsx')).toContain('to="/docs/getting-started"')
  })
})

describe('versioning', () => {
  it('latest docs version and frozen meta match VERSION', () => {
    const [major, minor] = read('VERSION').trim().split('.')
    const expectedVersion = `${major}.${minor}`
    const expectedPackage = read('VERSION').trim()
    const latest = DOCS_VERSIONS[0]
    expect(latest.id).toBe(expectedVersion)
    expect(latest.status).toBe('latest')
    expect(LATEST_DOCS_VERSION).toBe(expectedVersion)
    expect(latest.data.meta).toEqual({
      id: expectedVersion,
      packageVersion: expectedPackage,
    })
    expect(DOCS_VERSIONS.filter((v) => v.status === 'latest')).toHaveLength(1)
    expect(
      existsSync(resolve(repoRoot, `src/docs/versions/${latest.id}/CHANGELOG.md`)),
    ).toBe(true)
    expect(resolveDocsVersion(null)).toBe(latest)
    expect(resolveDocsVersion(expectedVersion)).toBe(latest)
    expect(resolveDocsVersion('9.9')).toBeUndefined()
  })

  it('docsHref maps latest and archived versions to canonical URL shapes', () => {
    expect(docsHref({ id: '0.1', status: 'latest' }, 'overview')).toBe('/docs')
    expect(docsHref({ id: '0.1', status: 'latest' }, 'button')).toBe(
      '/docs/button',
    )
    expect(docsHref({ id: '0.1', status: 'archived' }, 'overview')).toBe(
      '/docs/0.1',
    )
    expect(docsHref({ id: '0.1', status: 'archived' }, 'button')).toBe(
      '/docs/0.1/button',
    )
  })

  it('internal content links use the version-aware DocsLink', () => {
    const docsLink = read('src/docs/DocsLink.tsx')
    expect(DocsLink).toBeTypeOf('function')
    expect(docsLink).toContain('docsHref')
    expect(docsLink).toContain('useDocsVersion')
    const contentDir = resolve(repoRoot, `${LATEST_SNAPSHOT}/content`)
    for (const file of readdirSync(contentDir)) {
      if (!file.endsWith('.tsx')) continue
      const source = readFileSync(resolve(contentDir, file), 'utf-8')
      if (!source.includes('to="/docs/')) continue
      expect(source, file).toContain('DocsLink')
    }
  })

  it('resolveDocsTo and DocsLink preserve archived versions and keep latest canonical', () => {
    const latestContext = {
      versionId: latestVersion.id,
      packageVersion: latestVersion.data.meta.packageVersion,
      isLatest: true,
    }
    const archivedContext = {
      versionId: latestVersion.id,
      packageVersion: latestVersion.data.meta.packageVersion,
      isLatest: false,
    }

    expect(resolveDocsTo('/docs/button', null)).toBe('/docs/button')
    expect(resolveDocsTo('/docs/button', latestContext)).toBe('/docs/button')
    expect(resolveDocsTo('/docs/button', archivedContext)).toBe(
      `/docs/${latestVersion.id}/button`,
    )
    expect(resolveDocsTo('/docs', archivedContext)).toBe(
      `/docs/${latestVersion.id}`,
    )
    expect(
      resolveDocsTo(`/docs/${latestVersion.id}/button`, archivedContext),
    ).toBe(`/docs/${latestVersion.id}/button`)
    expect(resolveDocsTo('https://example.com', archivedContext)).toBe(
      'https://example.com',
    )

    const renderLink = (
      context: typeof latestContext,
      to: string,
    ): string =>
      renderToStaticMarkup(
        createElement(DocsVersionProvider, {
          value: context,
          children: createElement(DocsLink, { to }, 'Button'),
        }),
      )

    expect(renderLink(latestContext, '/docs/button')).toContain(
      'href="/docs/button"',
    )
    expect(renderLink(archivedContext, '/docs/button')).toContain(
      `href="/docs/${latestVersion.id}/button"`,
    )
  })

  it('frozen snapshot content does not import the moving library', () => {
    for (const version of DOCS_VERSIONS) {
      const dir = resolve(repoRoot, `src/docs/versions/${version.id}`)
      for (const file of sourceFiles(dir)) {
        if (file.endsWith('/demos.tsx')) {
          expect(version.status).toBe('latest')
          continue
        }
        const source = readFileSync(file, 'utf-8')
        expect(runtimeImportBlock(source), file).not.toContain(
          '@goodmeow-prj/folio-ui-prj',
        )
      }
    }
  })

  it('frozen theme guide data lives in the version snapshot', () => {
    const themesPath = resolve(repoRoot, `${LATEST_SNAPSHOT}/themes.ts`)
    expect(existsSync(themesPath)).toBe(true)
    const themesSource = readFileSync(themesPath, 'utf-8')
    const guide = read(`${LATEST_SNAPSHOT}/content/ThemingGuide.tsx`)
    for (const id of THEME_IDS) expect(themesSource).toContain(`'${id}'`)
    expect(runtimeImportBlock(guide)).not.toContain('@goodmeow-prj/folio-ui-prj')
    expect(guide).toMatch(/from '\.\.\/themes'/)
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
      'AgentsGuide.tsx',
      'HooksReference.tsx',
      'UtilitiesReference.tsx',
      'ThemeApiReference.tsx',
      'ChangelogPage.tsx',
      'LicensePage.tsx',
    ]
    for (const file of files) {
      expect(existsSync(resolve(docsRoot, `${LATEST_SNAPSHOT}/content`, file)), file).toBe(
        true,
      )
    }
    const index = read(`${LATEST_SNAPSHOT}/content/index.tsx`)
    expect(index).toContain(
      'export const GUIDE_CONTENT: Record<GuidePageId, ComponentType>',
    )
    for (const id of GUIDE_PAGE_IDS) expect(index).toContain(`'${id}'`)
    const blocks = read(`${LATEST_SNAPSHOT}/content/blocks.tsx`)
    expect(blocks).toContain('export function Section')
    expect(blocks).toContain('export function CodeBlock')
    expect(blocks).toContain('folio-docs-content-section')
    expect(blocks).toContain('folio-docs-code')
  })

  it('guide pages document setup, Tailwind, accessibility, and theming', () => {
    const gettingStarted = read(`${LATEST_SNAPSHOT}/content/GettingStarted.tsx`)
    for (const text of [
      'npm install @goodmeow-prj/folio-ui-prj',
      '>=18.3.0 <20',
      '>=20.19.0',
      'getThemeInitScript',
      'ThemeProvider',
      'styles.css',
      'tokens.css',
      'base.css',
      'MIT',
      '/docs/theming',
      '/docs/tailwind',
      '/docs/accessibility',
    ]) {
      expect(gettingStarted, `GettingStarted missing ${text}`).toContain(text)
    }

    const tailwind = read(`${LATEST_SNAPSHOT}/content/TailwindGuide.tsx`)
    for (const text of [
      '@layer theme, base, components, folio, utilities;',
      "@import 'tailwindcss';",
      "@import '@goodmeow-prj/folio-ui-prj/styles.css' layer(folio);",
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

    const a11y = read(`${LATEST_SNAPSHOT}/content/AccessibilityGuide.tsx`)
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

    const theming = read(`${LATEST_SNAPSHOT}/content/ThemingGuide.tsx`)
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
    const hooks = read(`${LATEST_SNAPSHOT}/content/HooksReference.tsx`)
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

    const utilities = read(`${LATEST_SNAPSHOT}/content/UtilitiesReference.tsx`)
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

    const themeApi = read(`${LATEST_SNAPSHOT}/content/ThemeApiReference.tsx`)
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

    const changelog = read(`${LATEST_SNAPSHOT}/content/ChangelogPage.tsx`)
    expect(changelog).toContain('CHANGELOG.md?raw')
    expect(changelog).toContain('meta.packageVersion')
    expect(changelog).toContain(
      'https://github.com/goodmeow/folio-ui/blob/main/CHANGELOG.md',
    )
    expect(existsSync(resolve(docsRoot, 'CHANGELOG.md'))).toBe(true)

    const license = read(`${LATEST_SNAPSHOT}/content/LicensePage.tsx`)
    for (const text of [
      'MIT',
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
      const html = renderToStaticMarkup(createElement(latestVersion.data.getGuideContent(id)!))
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
