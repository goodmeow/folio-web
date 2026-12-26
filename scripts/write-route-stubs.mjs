import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { writeRouteStubs } from './route-stubs.mjs'

const rootDir = resolve(import.meta.dirname, '..')

try {
  const manifest = JSON.parse(
    readFileSync(resolve(rootDir, 'src/docs/page-ids.json'), 'utf8'),
  )
  const ids = [...manifest.component, ...manifest.guide]
  const written = writeRouteStubs(resolve(rootDir, 'dist'), ids)
  console.log(`Wrote ${written.length} route stubs`)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
