import { useEffect, useState } from 'react'
import {
  BodyColumns,
  MastheadBand,
  Page,
  Rule,
  Spread,
  ThemePanel,
} from '@goodmeow-prj/folio-ui-prj'
import { NotFound } from '../NotFound'
import { Link, navigate } from '../router'
import { docsHref } from './DocsLink'
import { DocsVersionProvider } from './DocsVersionContext'
import {
  DOCS_VERSIONS,
  resolveDocsVersion,
} from './versions'

export function DocsApp({
  versionId,
  pageId,
}: {
  versionId: string | null
  pageId: string | null
}) {
  const [themePanelOpen, setThemePanelOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)

  const version = resolveDocsVersion(versionId)
  const resolvedId = pageId ?? 'overview'
  const page = version?.data.findDocPage(resolvedId)

  useEffect(() => {
    setNavOpen(false)
  }, [page?.id, version?.id])

  if (!version || !page) return <NotFound />

  const isLatest = version.status === 'latest'
  const docGroups = version.data.docGroups
  const docOrder = version.data.docOrder
  const activeGroupIndex = Math.max(
    0,
    docGroups.findIndex((group) => group.id === page.group),
  )
  const pageIndex = docOrder.findIndex((item) => item.id === page.id)
  const previous = pageIndex > 0 ? docOrder[pageIndex - 1] : undefined
  const next =
    pageIndex >= 0 && pageIndex < docOrder.length - 1
      ? docOrder[pageIndex + 1]
      : undefined
  const Content = version.data.isComponentPage(page)
    ? null
    : version.data.getGuideContent(page.id)
  const Demo =
    version.data.isComponentPage(page) && isLatest
      ? version.data.getDemo?.(page.id)
      : undefined
  const latestVersion = DOCS_VERSIONS[0]
  const latestPageId = latestVersion.data.findDocPage(page.id)
    ? page.id
    : 'overview'
  const latestHref = docsHref(latestVersion, latestPageId)

  const versionContext = {
    versionId: version.id,
    packageVersion: version.data.meta.packageVersion,
    isLatest,
  }

  return (
    <DocsVersionProvider value={versionContext}>
      <a
        className="folio-docs-skip"
        href="#docs-main"
        onClick={(event) => {
          event.preventDefault()
          const main = document.getElementById('docs-main')
          if (!main) return
          main.focus({ preventScroll: true })
          main.scrollIntoView({ block: 'start', behavior: 'auto' })
        }}
      >
        Skip to content
      </a>
      <MastheadBand
        folio="001"
        title="Folio UI Framework"
        logo={
          <Link to="/" className="folio-docs-logo">
            folio | Docs
          </Link>
        }
        sections={docGroups.map((group) => ({
          id: group.id,
          label: group.label,
        }))}
        activeSection={activeGroupIndex}
        onNavigate={(index) => {
          const group = docGroups[index]
          const firstPage = group?.pages[0]
          if (firstPage) navigate(docsHref(version, firstPage.id))
        }}
        actionLabel="Themes"
        onAction={() => setThemePanelOpen(true)}
      />

      <div className="folio-docs-shell">
        <aside className="folio-docs-sidebar">
          <div className="folio-docs-sidebar-head">
            <p className="folio-docs-sidebar-title">Documentation</p>
            <button
              type="button"
              className="folio-docs-nav-toggle"
              aria-expanded={navOpen}
              aria-controls="folio-docs-nav"
              onClick={() => setNavOpen((open) => !open)}
            >
              {navOpen ? 'Hide sections' : 'Sections'}
            </button>
          </div>
          <div className="folio-docs-version">
            <label
              className="folio-docs-version-label"
              htmlFor="folio-docs-version"
            >
              Version
            </label>
            <select
              id="folio-docs-version"
              className="folio-docs-version-select"
              value={version.id}
              onChange={(event) => {
                const target = resolveDocsVersion(event.target.value)
                if (!target) return
                const targetPageId = target.data.findDocPage(page.id)
                  ? page.id
                  : 'overview'
                navigate(docsHref(target, targetPageId))
              }}
            >
              {DOCS_VERSIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} ({item.status === 'latest' ? 'latest' : 'archived'})
                </option>
              ))}
            </select>
          </div>
          <nav
            id="folio-docs-nav"
            className={`folio-docs-nav${navOpen ? ' folio-docs-nav-open' : ''}`}
            aria-label="Documentation pages"
          >
            <div className="folio-docs-nav-groups">
              {docGroups.map((group) => (
                <div key={group.id} className="folio-docs-nav-group">
                  <h2 className="folio-docs-nav-heading">{group.label}</h2>
                  <ul className="folio-docs-nav-list">
                    {group.pages.map((item) => (
                      <li key={item.id}>
                        <Link
                          className="folio-docs-nav-link"
                          to={docsHref(version, item.id)}
                          aria-current={
                            item.id === page.id ? 'page' : undefined
                          }
                        >
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </aside>

        <main className="folio-docs-main" id="docs-main" tabIndex={-1}>
          <Spread>
            <Page side="left" className="folio-docs-page">
              <p className="folio-docs-kicker">
                {version.data.pageKicker(page)}
              </p>
              <h1 className="folio-docs-title">{page.title}</h1>
              <p className="folio-docs-lede">{page.description}</p>
              <Rule variant="strong" />

              {!isLatest ? (
                <div className="folio-docs-archive-banner" role="note">
                  <p className="folio-docs-archive-copy">
                    You are viewing archived docs for Folio v
                    {version.data.meta.packageVersion} ({version.label}).{' '}
                    <Link className="folio-docs-link" to={latestHref}>
                      Read the latest docs
                    </Link>
                    .
                  </p>
                </div>
              ) : null}

              {version.data.isComponentPage(page) ? (
                <>
                  {Demo ? (
                    <section
                      className="folio-docs-demo"
                      aria-label={`${page.title} live demo`}
                    >
                      <Demo />
                    </section>
                  ) : (
                    <section
                      className="folio-docs-demo"
                      aria-label={`${page.title} archived demo notice`}
                    >
                      <p className="folio-docs-prose">
                        Interactive demos are available in the latest docs.
                        This archived page preserves the usage snippet, props,
                        and accessibility notes for v
                        {version.data.meta.packageVersion}.
                      </p>
                    </section>
                  )}
                  <BodyColumns>
                    <div>
                      <h2 className="folio-docs-section-title">Usage</h2>
                      <pre className="folio-docs-code">
                        <code>{page.snippet}</code>
                      </pre>
                    </div>
                    <div>
                      <h2 className="folio-docs-section-title">Accessibility</h2>
                      <p className="folio-docs-prose">{page.accessibility}</p>
                    </div>
                  </BodyColumns>
                  <section className="folio-docs-props">
                    <h2 className="folio-docs-section-title">Props</h2>
                    <div className="folio-data-table-wrap">
                      <table className="folio-data-table">
                        <caption>Props and exports for {page.title}</caption>
                        <thead>
                          <tr>
                            <th scope="col">Name</th>
                            <th scope="col">Type</th>
                            <th scope="col">Default</th>
                            <th scope="col">Description</th>
                          </tr>
                        </thead>
                        <tbody>
                          {page.props.map((prop) => (
                            <tr key={prop.name}>
                              <td>
                                <code className="folio-docs-inline-code">
                                  {prop.name}
                                </code>
                              </td>
                              <td>
                                <code className="folio-docs-inline-code">
                                  {prop.type}
                                </code>
                              </td>
                              <td>
                                {prop.defaultValue ? (
                                  <code className="folio-docs-inline-code">
                                    {prop.defaultValue}
                                  </code>
                                ) : (
                                  '—'
                                )}
                              </td>
                              <td>{prop.description}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                  <Rule variant="light" />
                  <p className="folio-docs-prose">
                    Every example imports from{' '}
                    <code className="folio-docs-inline-code">
                      @goodmeow-prj/folio-ui-prj
                    </code>{' '}
                    and uses only Folio components and tokens. Styles come from{' '}
                    <code className="folio-docs-inline-code">
                      @goodmeow-prj/folio-ui-prj/styles.css
                    </code>{' '}
                    with opt-in page rules from{' '}
                    <code className="folio-docs-inline-code">
                      @goodmeow-prj/folio-ui-prj/base.css
                    </code>
                    .
                  </p>
                </>
              ) : Content ? (
                <>
                  <Content />
                  <Rule variant="light" />
                </>
              ) : null}

              <nav
                className="folio-docs-pager"
                aria-label="Documentation pagination"
              >
                {previous ? (
                  <Link
                    className="folio-docs-pager-link"
                    to={docsHref(version, previous.id)}
                    rel="prev"
                  >
                    <span className="folio-docs-pager-label">Previous</span>
                    <span className="folio-docs-pager-title">
                      {previous.title}
                    </span>
                  </Link>
                ) : null}
                {next ? (
                  <Link
                    className="folio-docs-pager-link folio-docs-pager-link-next"
                    to={docsHref(version, next.id)}
                    rel="next"
                  >
                    <span className="folio-docs-pager-label">Next</span>
                    <span className="folio-docs-pager-title">{next.title}</span>
                  </Link>
                ) : null}
              </nav>
            </Page>
          </Spread>
        </main>
      </div>

      <ThemePanel
        open={themePanelOpen}
        onClose={() => setThemePanelOpen(false)}
      />
    </DocsVersionProvider>
  )
}
