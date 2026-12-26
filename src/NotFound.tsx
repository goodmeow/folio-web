import { Page, Spread } from '@goodmeow-prj/folio-ui-prj'
import { Link } from './router'

export function NotFound() {
  return (
    <main className="folio-web-notfound" tabIndex={-1}>
      <Spread>
        <Page side="left" className="folio-web-notfound-page">
          <p className="folio-docs-kicker">Folio / 404</p>
          <h1 className="folio-web-notfound-title">Page not found</h1>
          <p className="folio-web-notfound-copy">
            The page you requested does not exist or has moved. Try the
            documentation or return to the showcase.
          </p>
          <div className="folio-web-notfound-actions">
            <Link
              className="folio-btn folio-btn--solid folio-btn--md"
              to="/docs"
            >
              Read the docs
            </Link>
            <Link
              className="folio-btn folio-btn--outline folio-btn--md"
              to="/docs/getting-started"
            >
              Getting Started
            </Link>
            <Link
              className="folio-btn folio-btn--ghost folio-btn--md"
              to="/"
            >
              Back to showcase
            </Link>
          </div>
        </Page>
      </Spread>
    </main>
  )
}
