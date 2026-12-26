import { Button, Page, Spread } from 'folio-ui-prj'
import { navigate } from './router'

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
            <Button variant="solid" onClick={() => navigate('/docs/overview')}>
              Read the docs
            </Button>
            <Button variant="outline" onClick={() => navigate('/')}>
              Back to showcase
            </Button>
          </div>
        </Page>
      </Spread>
    </main>
  )
}
