import { CodeBlock, Section } from './blocks'

const LICENSE_HEADER = `Folio UI Framework
Copyright (C) the Folio contributors

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, version 3 only.`

export function LicensePage() {
  return (
    <>
      <Section title="GPL-3.0-only">
        <p className="folio-docs-prose">
          Folio UI Framework and this showcase/docs site are released under the{' '}
          <strong>GPL-3.0-only</strong> license. You may use, study, share, and
          modify the software under the terms of version 3 of the GNU General
          Public License, and not under any later version. The package manifest
          declares{' '}
          <code className="folio-docs-inline-code">"license": "GPL-3.0-only"</code>
          .
        </p>
        <CodeBlock>{LICENSE_HEADER}</CodeBlock>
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
          Consuming applications distributed with Folio must comply with
          GPL-3.0-only. If you distribute a combined work that includes the
          library, you need to provide the corresponding source and license
          notices for the covered work as required by the license. Internal or
          private evaluation use is governed by the same terms; consult your
          legal team before shipping a proprietary product that links Folio.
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
