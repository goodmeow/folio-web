import { renderToString } from 'react-dom/server'
import { App } from './App'
import { PathnameProvider } from './router'
import {
  SITE_URL,
  getPrerenderPaths,
  getRouteMeta,
  getSitemapPaths,
} from './seo'

export { SITE_URL, getPrerenderPaths, getRouteMeta, getSitemapPaths }

function renderWithServerGlobals(pathname: string): string {
  const globals = globalThis as {
    window?: unknown
  }
  const previousWindow = globals.window

  if (previousWindow === undefined) {
    globals.window = {
      localStorage: {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
      matchMedia: () => ({
        matches: false,
        media: '',
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      }),
      addEventListener: () => {},
      removeEventListener: () => {},
      scrollTo: () => {},
      location: { pathname, search: '', hash: '' },
      history: {
        pushState: () => {},
        replaceState: () => {},
      },
    }
  }

  try {
    return renderToString(
      <PathnameProvider value={pathname}>
        <App />
      </PathnameProvider>,
    )
  } finally {
    if (previousWindow === undefined) delete globals.window
  }
}

export function renderRoute(pathname: string): string {
  return renderWithServerGlobals(pathname)
}

export function renderNotFound(): string {
  return renderWithServerGlobals('/__not-found__')
}
