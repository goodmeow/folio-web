import {
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from 'react'

export type Route =
  | { kind: 'showcase' }
  | { kind: 'docs'; pageId: string | null }
  | { kind: 'not-found' }

export function parseRoute(pathname: string): Route {
  if (pathname === '/') return { kind: 'showcase' }

  const path =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname

  if (path === '/docs') return { kind: 'docs', pageId: null }
  if (!path.startsWith('/docs/')) return { kind: 'not-found' }

  const raw = path.slice('/docs/'.length)
  if (!raw || raw.includes('/')) return { kind: 'not-found' }

  let pageId: string
  try {
    pageId = decodeURIComponent(raw)
  } catch {
    return { kind: 'not-found' }
  }
  if (!pageId || pageId.includes('/')) return { kind: 'not-found' }

  return { kind: 'docs', pageId }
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

export function usePathname(): string {
  return useSyncExternalStore(subscribe, getPathname, () => '/')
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
