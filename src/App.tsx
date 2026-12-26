import { useEffect } from 'react'
import { ThemeProvider } from 'folio-ui-framework'
import { DocsApp } from './docs/DocsApp'
import { NotFound } from './NotFound'
import {
  legacyHashTarget,
  navigate,
  usePathname,
  useRoute,
} from './router'
import { Showcase } from './showcase/Showcase'

function RouterView() {
  const route = useRoute()
  const pathname = usePathname()

  useEffect(() => {
    const target = legacyHashTarget(pathname, window.location.hash)
    if (target) navigate(target, { replace: true })
  }, [pathname])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  if (route.kind === 'showcase') return <Showcase />
  if (route.kind === 'docs') return <DocsApp pageId={route.pageId} />
  return <NotFound />
}

export function App() {
  return (
    <ThemeProvider>
      <RouterView />
    </ThemeProvider>
  )
}
