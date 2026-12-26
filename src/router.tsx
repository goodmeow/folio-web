import {
  createContext,
  useContext,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'

export type Route =
  | { kind: 'showcase' }
  | { kind: 'docs'; versionId: string | null; pageId: string | null }
  | { kind: 'not-found' }

const DOCS_VERSION_SEGMENT = /^\d+\.\d+$/

function decodePageId(raw: string): string | null {
  if (!raw || raw.includes('/')) return null
  try {
    const pageId = decodeURIComponent(raw)
    if (!pageId || pageId.includes('/')) return null
    return pageId
  } catch {
    return null
  }
}

export function parseRoute(pathname: string): Route {
  if (pathname === '/') return { kind: 'showcase' }

  const path =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname

  if (path === '/docs') {
    return { kind: 'docs', versionId: null, pageId: null }
  }
  if (!path.startsWith('/docs/')) return { kind: 'not-found' }

  const segments = path.slice('/docs/'.length).split('/')

  if (segments.length === 1) {
    const [segment] = segments
    if (DOCS_VERSION_SEGMENT.test(segment)) {
      return { kind: 'docs', versionId: segment, pageId: null }
    }
    const pageId = decodePageId(segment)
    return pageId
      ? { kind: 'docs', versionId: null, pageId }
      : { kind: 'not-found' }
  }

  if (segments.length === 2 && DOCS_VERSION_SEGMENT.test(segments[0])) {
    const pageId = decodePageId(segments[1])
    return pageId
      ? { kind: 'docs', versionId: segments[0], pageId }
      : { kind: 'not-found' }
  }

  return { kind: 'not-found' }
}

export function legacyHashTarget(pathname: string, hash: string): string | null {
  if (pathname !== '/') return null
  const match = /^#\/([a-z0-9-]+)$/.exec(hash)
  return match ? `/docs/${match[1]}` : null
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

function getPathname(): string {
  return window.location.pathname
}

const PathnameContext = createContext<string | null>(null)

export function PathnameProvider({
  value,
  children,
}: {
  value: string
  children: ReactNode
}): JSX.Element {
  return (
    <PathnameContext.Provider value={value}>
      {children}
    </PathnameContext.Provider>
  )
}

export function usePathname(): string {
  const contextPathname = useContext(PathnameContext)
  const browserPathname = useSyncExternalStore(
    subscribe,
    getPathname,
    () => '/',
  )
  return contextPathname ?? browserPathname
}

export function useRoute(): Route {
  return parseRoute(usePathname())
}

export function navigate(to: string, options: { replace?: boolean } = {}): void {
  const samePath =
    !to.includes('?') &&
    !to.includes('#') &&
    (to === window.location.pathname ||
      `${to}/` === window.location.pathname)
  if (options.replace) {
    window.history.replaceState(null, '', to)
  } else if (!samePath) {
    window.history.pushState(null, '', to)
  }
  window.dispatchEvent(new PopStateEvent('popstate'))
  if (samePath) {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string
}

export function Link({ to, onClick, target, ...rest }: LinkProps): JSX.Element {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target === '_blank'
    ) {
      return
    }
    event.preventDefault()
    navigate(to)
  }

  return <a {...rest} href={to} target={target} onClick={handleClick} />
}
