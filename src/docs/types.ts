import type { ComponentType } from 'react'

export interface PageProp {
  name: string
  type: string
  defaultValue?: string
  description: string
}

export interface PageMeta {
  id: string
  title: string
  group: string
  description: string
  snippet: string
  accessibility: string
  props: readonly PageProp[]
}

export interface ComponentPageMeta extends PageMeta {
  kind: 'component'
}

export interface GuidePageMeta {
  id: string
  title: string
  group: string
  description: string
}

export type DocPage = ComponentPageMeta | GuidePageMeta

export interface DocGroup {
  id: string
  label: string
  pages: readonly DocPage[]
}

export interface DocsVersionData {
  meta: { id: string; packageVersion: string }
  componentPageIds: readonly string[]
  guidePageIds: readonly string[]
  pages: readonly ComponentPageMeta[]
  guidePages: readonly GuidePageMeta[]
  docGroups: readonly DocGroup[]
  docOrder: readonly DocPage[]
  findDocPage: (id: string) => DocPage | undefined
  isComponentPage: (page: DocPage) => page is ComponentPageMeta
  pageKicker: (page: DocPage) => string
  getGuideContent: (id: string) => ComponentType | undefined
  getDemo?: (id: string) => ComponentType | undefined
}
