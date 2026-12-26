import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const PAGE_ID = /^[a-z0-9-]+$/

export function stubPathsFor(pageIds) {
  return [
    'docs/index.html',
    ...pageIds.map((id) => {
      if (typeof id !== 'string' || !PAGE_ID.test(id)) {
        throw new Error(`invalid page id: ${String(id)}`)
      }
      return `docs/${id}/index.html`
    }),
  ]
}

export function writeRouteStubs(distDir, pageIds) {
  const html = readFileSync(join(distDir, 'index.html'))
  const paths = stubPathsFor(pageIds)
  for (const relativePath of paths) {
    const target = join(distDir, relativePath)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, html)
  }
  return paths
}
