import { createContext, useContext, type ReactNode } from 'react'

export interface DocsVersionContextValue {
  versionId: string
  packageVersion: string
  isLatest: boolean
}

export const DocsVersionContext =
  createContext<DocsVersionContextValue | null>(null)

export function DocsVersionProvider({
  value,
  children,
}: {
  value: DocsVersionContextValue
  children: ReactNode
}): JSX.Element {
  return (
    <DocsVersionContext.Provider value={value}>
      {children}
    </DocsVersionContext.Provider>
  )
}

export function useDocsVersion(): DocsVersionContextValue | null {
  return useContext(DocsVersionContext)
}
