import { useEffect, useRef } from 'react'
import { ThemeProvider } from '@goodmeow-prj/folio-ui-prj'
import { DocsApp } from './docs/DocsApp'
import { NotFound } from './NotFound'
import {
  legacyHashTarget,
  navigate,
  usePathname,
  useRoute,
} from './router'
import { applyDocumentMeta, getRouteMeta } from './seo'
import { Showcase } from './showcase/Showcase'

function RouterView() {
  const route = useRoute()
  const pathname = usePathname()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    applyDocumentMeta(getRouteMeta(pathname))
  }, [pathname])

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
