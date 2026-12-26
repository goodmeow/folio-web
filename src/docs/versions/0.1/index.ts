import type {
  ComponentPageMeta as SharedComponentPageMeta,
  DocsVersionData,
} from '../../types'
import { GUIDE_CONTENT } from './content'
import { DEMOS } from './demos'
import { meta } from './meta'
import { COMPONENT_PAGE_IDS, GUIDE_PAGE_IDS } from './page-ids'
import {
  DOC_GROUPS,
  DOC_ORDER,
  GUIDE_PAGES,
  PAGES,
  findDocPage,
  isComponentPage,
  pageKicker,
  type DocPage,
  type GuidePageId,
  type PageId,
} from './pages'

export const versionData: DocsVersionData = {
  meta,
  componentPageIds: COMPONENT_PAGE_IDS,
  guidePageIds: GUIDE_PAGE_IDS,
  pages: PAGES,
  guidePages: GUIDE_PAGES,
  docGroups: DOC_GROUPS,
  docOrder: DOC_ORDER,
  findDocPage: (id: string) => findDocPage(id),
  isComponentPage: (page): page is SharedComponentPageMeta =>
    isComponentPage(page as DocPage),
  pageKicker: (page) => pageKicker(page as DocPage),
  getGuideContent: (id: string) => GUIDE_CONTENT[id as GuidePageId],
  getDemo: (id: string) => DEMOS[id as PageId],
}

export { meta }
