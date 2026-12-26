import { resolve } from 'node:path'
import { writeRouteStubs } from './route-stubs.mjs'
import {
  COMPONENT_PAGE_IDS,
  GUIDE_PAGE_IDS,
} from '../src/docs/versions/0.1/page-ids.ts'

const rootDir = resolve(import.meta.dirname, '..')

try {
  const ids = [...COMPONENT_PAGE_IDS, ...GUIDE_PAGE_IDS]
  const written = writeRouteStubs(resolve(rootDir, 'dist'), ids)
  console.log(`Wrote ${written.length} route stubs`)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
