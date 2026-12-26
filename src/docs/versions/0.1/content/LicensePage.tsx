import { CodeBlock, Section } from './blocks'

const LICENSE_NOTICE = `MIT License

Copyright (c) 2026 Harun Al Rasyid

Folio UI Framework is licensed under the MIT License.
See the LICENSE file for the complete terms.`

export function LicensePage() {
  return (
    <>
      <Section title="MIT">
        <p className="folio-docs-prose">
          Folio UI Framework and this showcase/docs site are released under the{' '}
          <strong>MIT License</strong>. You may use, copy, modify, merge,
          publish, distribute, sublicense, and sell copies of the software,
          provided the copyright and permission notice are included in all
          copies or substantial portions. The package manifest declares{' '}
          <code className="folio-docs-inline-code">"license": "MIT"</code>.
        </p>
        <CodeBlock>{LICENSE_NOTICE}</CodeBlock>
        <p className="folio-docs-prose">
          Read the complete license text in the{' '}
          <a
            className="folio-docs-link"
            href="https://github.com/goodmeow/folio-ui/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
          >
            repository LICENSE file
          </a>
          .
        </p>
      </Section>

      <Section title="Consuming applications">
        <p className="folio-docs-prose">
          Consuming applications may use Folio in commercial or proprietary
          projects. Keep the copyright and permission notice with any
          substantial copy of the library. The software is provided without
          warranty, and the license does not grant rights to the Folio name or
          logo beyond reasonable attribution.
        </p>
        <p className="folio-docs-prose">
          The library has zero runtime npm dependencies. React, ReactDOM, and
          your build tools remain separate works under their own licenses.
        </p>
      </Section>

      <Section title="Third-party attribution">
        <p className="folio-docs-prose">
          The Folio design system and implementation are adapted from the{' '}
          <strong>Google AI Studio</strong> “Interactive Data Dashboard”
          template. Credit to Google AI Studio for the original template and its
          interactive data dashboard patterns. The full attribution text is in{' '}
          <a
            className="folio-docs-link"
            href="https://github.com/goodmeow/folio-ui/blob/main/THIRD_PARTY_NOTICES.md"
            target="_blank"
            rel="noreferrer"
          >
            THIRD_PARTY_NOTICES.md
          </a>
          .
        </p>
      </Section>
    </>
  )
}
