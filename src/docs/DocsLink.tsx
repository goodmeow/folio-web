import { Link, type LinkProps } from '../router'
import { useDocsVersion } from './DocsVersionContext'
import type { DocsVersionStatus } from './versions'

export function docsHref(
  version: { id: string; status: DocsVersionStatus },
  pageId: string,
): string {
  const suffix = pageId === 'overview' ? '' : `/${pageId}`
  return version.status === 'latest'
    ? `/docs${suffix}`
    : `/docs/${version.id}${suffix}`
}

export function resolveDocsTo(
  to: string,
  version: {
    versionId: string
    packageVersion: string
    isLatest: boolean
  } | null,
): string {
  if (!version || version.isLatest || !to.startsWith('/docs')) return to
  if (to === '/docs') return `/docs/${version.versionId}`
  const versionRoot = `/docs/${version.versionId}`
  if (to === versionRoot || to.startsWith(`${versionRoot}/`)) return to
  return `${versionRoot}${to.slice('/docs'.length)}`
}

export function DocsLink({ to, ...rest }: LinkProps): JSX.Element {
  const version = useDocsVersion()
  return <Link {...rest} to={resolveDocsTo(to, version)} />
}
