import type { ReactNode } from 'react'

export function Section({
  title,
  children,
}: {
  title: string
  children: ReactNode
}): JSX.Element {
  return (
    <section className="folio-docs-content-section">
      <h2 className="folio-docs-section-title">{title}</h2>
      {children}
    </section>
  )
}

export function CodeBlock({ children }: { children: string }): JSX.Element {
  return (
    <pre className="folio-docs-code">
      <code>{children}</code>
    </pre>
  )
}
