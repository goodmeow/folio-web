import type { DocsVersionData } from '../types'
import { versionData as v01 } from './0.1'

export type DocsVersionStatus = 'latest' | 'archived'

export interface DocsVersionEntry {
  id: string
  label: string
  status: DocsVersionStatus
  data: DocsVersionData
}

export const DOCS_VERSIONS: readonly DocsVersionEntry[] = [
  {
    id: '0.1',
    label: '0.1',
    status: 'latest',
    data: v01,
  },
]

export const LATEST_DOCS_VERSION = DOCS_VERSIONS[0].id

export function resolveDocsVersion(
  versionId?: string | null,
): DocsVersionEntry | undefined {
  if (!versionId) return DOCS_VERSIONS[0]
  return DOCS_VERSIONS.find((version) => version.id === versionId)
}
