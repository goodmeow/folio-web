import type { ComponentType } from 'react'
import type { GuidePageId } from '../pages'
import { AccessibilityGuide } from './AccessibilityGuide'
import { AgentsGuide } from './AgentsGuide'
import { ChangelogPage } from './ChangelogPage'
import { GettingStarted } from './GettingStarted'
import { HooksReference } from './HooksReference'
import { LicensePage } from './LicensePage'
import { TailwindGuide } from './TailwindGuide'
import { ThemeApiReference } from './ThemeApiReference'
import { ThemingGuide } from './ThemingGuide'
import { UtilitiesReference } from './UtilitiesReference'

export const GUIDE_CONTENT: Record<GuidePageId, ComponentType> = {
  'getting-started': GettingStarted,
  'tailwind': TailwindGuide,
  'accessibility': AccessibilityGuide,
  'theming': ThemingGuide,
  'agents': AgentsGuide,
  'hooks': HooksReference,
  'utilities': UtilitiesReference,
  'theme-api': ThemeApiReference,
  'changelog': ChangelogPage,
  'license': LicensePage,
}
