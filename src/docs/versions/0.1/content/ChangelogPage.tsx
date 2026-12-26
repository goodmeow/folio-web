import changelog from '../CHANGELOG.md?raw'
import { meta } from '../meta'
import { CodeBlock, Section } from './blocks'

export function ChangelogPage() {
  return (
    <>
      <Section title="Release history">
        <p className="folio-docs-prose">
          This site is built against{' '}
          <code className="folio-docs-inline-code">
            @goodmeow-prj/folio-ui-prj v{meta.packageVersion}
          </code>
          . The full source of{' '}
          <code className="folio-docs-inline-code">CHANGELOG.md</code> is
          rendered below and also lives in the{' '}
          <a
            className="folio-docs-link"
            href="https://github.com/goodmeow/folio-ui/blob/main/CHANGELOG.md"
            target="_blank"
            rel="noreferrer"
          >
            GitHub repository
          </a>
          . Releases follow semantic versioning and Keep a Changelog headings.
        </p>
        <CodeBlock>{changelog}</CodeBlock>
      </Section>
    </>
  )
}
