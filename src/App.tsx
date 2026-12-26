import { useEffect, useRef } from 'react'
import { ThemeProvider } from 'folio-ui-prj'
import { DocsApp } from './docs/DocsApp'
import { resolveDocsVersion } from './docs/versions'
import { NotFound } from './NotFound'
import {
  legacyHashTarget,
  navigate,
  usePathname,
  useRoute,
} from './router'
import { Showcase } from './showcase/Showcase'

function routeTitle(route: ReturnType<typeof useRoute>): string {
  if (route.kind === 'showcase') {
    return 'Folio UI Framework — Editorial React components & charts'
  }
  if (route.kind === 'docs') {
    const page = resolveDocsVersion(route.versionId)?.data.findDocPage(
      route.pageId ?? 'overview',
    )
    if (page) return `${page.title} — Folio Docs`
  }
  return 'Page not found — Folio'
}

function RouterView() {
  const route = useRoute()
  const pathname = usePathname()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    document.title = routeTitle(route)
  }, [route])

  useEffect(() => {
    const target = legacyHashTarget(pathname, window.location.hash)
    if (target) navigate(target, { replace: true })
  }, [pathname])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname
      document.querySelector<HTMLElement>('main')?.focus({
        preventScroll: true,
      })
    }
  }, [pathname])

  if (route.kind === 'showcase') return <Showcase />
  if (route.kind === 'docs') {
    return <DocsApp versionId={route.versionId} pageId={route.pageId} />
  }
  return <NotFound />
}

export function App() {
  return (
    <ThemeProvider>
      <RouterView />
    </ThemeProvider>
  )
}
