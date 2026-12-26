# Folio Web

The editorial showcase and complete documentation for
[`@goodmeow-prj/folio-ui-prj`](https://github.com/goodmeow/folio-ui), served at
[folio.goodmeow.my.id](https://folio.goodmeow.my.id).

- `/` — showcase: live themes, component gallery, charts, quickstart.
- `/docs` and `/docs/overview` — latest documentation overview.
- `/docs/<id>` — latest component, guide, reference, and project pages.
- `/docs/<version>` and `/docs/<version>/<id>` — frozen minor-version docs
  (currently `/docs/0.1/...`).
- Unknown page URLs return a real HTTP `404` with the editorial 404 page and
  `noindex, nofollow`.

The site is a Vite + React 18 + TypeScript app. It ships zero extra runtime
dependencies beyond React, ReactDOM, and `@goodmeow-prj/folio-ui-prj`. Production builds
prerender every route to static HTML (real content + per-page SEO metadata),
generate `sitemap.xml`, `robots.txt`, and `404.html`, and boot the interactive
React app over that markup.

## Local development

`@goodmeow-prj/folio-ui-prj` is consumed from a sibling checkout at `../folio/packages/ui`
via `"@goodmeow-prj/folio-ui-prj": "file:../folio/packages/ui"`. Place the `folio-ui`
repository next to this repo under the directory name `folio`, then build it so
its `dist/` exists:

```bash
git clone https://github.com/goodmeow/folio-web.git
git clone https://github.com/goodmeow/folio-ui.git folio
cd folio
npm install
npm run build

cd ../folio-web
npm install
npm run dev
```

Useful commands from the `folio-web` root:

```bash
npm run dev        # Vite dev server
npm test           # Vitest versioning, routing, SEO, SSR, deploy tests
npm run typecheck  # strict TypeScript
npm run build      # typecheck, client build, SSR/prerender output
npm run verify:dist # verify prerendered SEO, 404, sitemap, zero-FOUC script
npm run preview    # serve the production build locally
```

Because `@goodmeow-prj/folio-ui-prj` is linked, Vite dedupes `react` and `react-dom` to
avoid a duplicate React copy. Rebuild `../folio` after changing library source.

## Documentation versioning

Docs are versioned by **minor** release, not patch (`VERSION` 0.1.0 maps to docs
version `0.1`). Each version lives in its own frozen snapshot:

```
src/docs/versions/
├── index.ts          # DOCS_VERSIONS registry + resolveDocsVersion()
└── 0.1/
    ├── meta.ts       # { id: '0.1', packageVersion: '0.1.0' }
    ├── CHANGELOG.md  # frozen changelog for this version
    ├── page-ids.ts
    ├── pages.tsx
    ├── page-props.ts
    ├── demos.tsx     # latest version only
    └── content/      # guide, reference, project pages
```

- Latest docs: `/docs` and `/docs/<id>`.
- Frozen docs: `/docs/<version>` and `/docs/<version>/<id>`.
- Overview canonical URLs are `/docs` (latest) and `/docs/<version>`
  (specific version). `/docs/overview` and `/docs/<version>/overview` remain
  valid aliases but canonicalize to the bare docs root and are excluded from the
  sitemap.
- The versioned alias of the latest version (`/docs/0.1/<id>` while `0.1` is
  latest) canonicalizes to the unversioned latest URL and is excluded from the
  sitemap. Archived versions canonicalize to themselves and are included in the
  sitemap.
- `DocsLink` keeps internal `/docs/...` links inside the archived version being
  read; the sidebar version selector switches versions and preserves the current
  page when the target version has it (otherwise it lands on that version's
  overview).
- Archived component pages keep their frozen usage snippet, props table, and
  accessibility notes, but no live demo—live demos exist only for the latest
  version so frozen docs never import newer library APIs.

### Cutting a new docs minor

Docs are only versioned when documented behavior changes; keep the number of
versions small (under 10). To start `0.2` after releasing `@goodmeow-prj/folio-ui-prj` 0.2.0:

1. Copy `src/docs/versions/0.1/` to `src/docs/versions/0.2/`.
2. Write `src/docs/versions/0.2/meta.ts` with `{ id: '0.2', packageVersion:
   '0.2.0' }` and copy the current root `CHANGELOG.md` into that folder.
3. From the now-archived `0.1` folder, remove `demos.tsx` and its import/property
   from `index.ts`; its `archived` status is set in the registry in step 4. Edit
   only the new latest folder going forward.
4. In `src/docs/versions/index.ts`, register `0.2` at the top with `status:
   'latest'` and change `0.1` to `status: 'archived'`.

A test asserts the latest docs version and its `packageVersion` match `VERSION`.

## Build output and prerendering

`npm run build` runs `tsc --noEmit`, the client Vite build, an SSR Vite build
(`src/ssr.tsx` → `.ssr/ssr.js`), and `scripts/prerender.mjs`. The prerender step
reads `dist/index.html` as the template and writes full HTML for every route
from `getPrerenderPaths()`:

- `dist/index.html`, `dist/docs/index.html`, `dist/docs/<id>/index.html`
- `dist/docs/<version>/index.html`, `dist/docs/<version>/<id>/index.html`
- `dist/docs/overview/index.html` and versioned overview aliases

Each page includes real rendered content in `#root`, a unique `<title>`,
meta description, canonical URL, Open Graph/Twitter tags, JSON-LD
(`WebSite` + `SoftwareApplication` on home; `TechArticle` + `BreadcrumbList` on
docs), and the byte-identical zero-FOUC theme init script. The build also writes:

- `dist/404.html` — Designed `Page not found` markup with `noindex, nofollow`,
  served with HTTP 404 by nginx.
- `dist/sitemap.xml` — absolute canonical URLs only (no `priority`,
  `changefreq`, or unreliable `lastmod`; excludes aliases and 404).
- `dist/robots.txt` — allows crawling and references the sitemap.

Client-side navigation keeps `document.title`, description, canonical, robots,
Open Graph/Twitter tags, and JSON-LD in sync via the shared `src/seo.ts`
metadata model.

After building, run `npm run verify:dist` to check every prerendered route for
matching title/description/canonical/robots tags, valid JSON-LD, exactly one
zero-FOUC script identical to `getThemeInitScript()`, a real prerendered root,
and the expected `404.html`, `sitemap.xml`, and `robots.txt` contents.

## Documentation pages

Every latest page is served at `/docs/<id>`:

- **Start:** [Getting Started](https://folio.goodmeow.my.id/docs/getting-started), [Overview](https://folio.goodmeow.my.id/docs/overview), [Themes](https://folio.goodmeow.my.id/docs/theme)
- **Guides:** [Tailwind CSS v4](https://folio.goodmeow.my.id/docs/tailwind), [Accessibility](https://folio.goodmeow.my.id/docs/accessibility), [Theming](https://folio.goodmeow.my.id/docs/theming)
- **Primitives:** [Button](https://folio.goodmeow.my.id/docs/button), [Segmented](https://folio.goodmeow.my.id/docs/segmented), [TextInput](https://folio.goodmeow.my.id/docs/text-input), [Badge](https://folio.goodmeow.my.id/docs/badge), [Tooltip](https://folio.goodmeow.my.id/docs/tooltip)
- **Overlays & shell:** [Dialog](https://folio.goodmeow.my.id/docs/dialog), [Drawer](https://folio.goodmeow.my.id/docs/drawer), [ThemePanel](https://folio.goodmeow.my.id/docs/theme-panel), [MastheadBand](https://folio.goodmeow.my.id/docs/masthead-band), [KpiStrip](https://folio.goodmeow.my.id/docs/kpi-strip), [GridOverlay](https://folio.goodmeow.my.id/docs/grid-overlay)
- **Data display:** [DataTable](https://folio.goodmeow.my.id/docs/data-table), [DataIndexTable](https://folio.goodmeow.my.id/docs/data-index-table), [ChartFigure](https://folio.goodmeow.my.id/docs/chart-figure)
- **Charts:** [UnitMatrix](https://folio.goodmeow.my.id/docs/unit-matrix), [StackedBarChart](https://folio.goodmeow.my.id/docs/stacked-bar-chart), [DumbbellChart](https://folio.goodmeow.my.id/docs/dumbbell-chart), [RotatedBarsStage](https://folio.goodmeow.my.id/docs/rotated-bars-stage), [Heatmap](https://folio.goodmeow.my.id/docs/heatmap), [WaffleLattice](https://folio.goodmeow.my.id/docs/waffle-lattice), [LikertBars](https://folio.goodmeow.my.id/docs/likert-bars), [ScrollLineChart](https://folio.goodmeow.my.id/docs/scroll-line-chart), [ScrollyStackedColumns](https://folio.goodmeow.my.id/docs/scrolly-stacked-columns), [ScatterPlot](https://folio.goodmeow.my.id/docs/scatter-plot)
- **Reference:** [Hooks](https://folio.goodmeow.my.id/docs/hooks), [Utilities](https://folio.goodmeow.my.id/docs/utilities), [Theme API](https://folio.goodmeow.my.id/docs/theme-api)
- **Project:** [Changelog](https://folio.goodmeow.my.id/docs/changelog), [License](https://folio.goodmeow.my.id/docs/license)

## Search & discovery (Google Search Console)

The site ships technical SEO ready to submit, but ranking #1 is never guaranteed
by markup alone—Google uses content quality, links, and time. Recommended
launch steps:

1. Add `folio.goodmeow.my.id` as a property in
   [Google Search Console](https://search.google.com/search-console).
2. Verify ownership with a **Cloudflare DNS TXT** record (`sc-domain` property)
   or with the HTML meta tag by passing
   `GOOGLE_SITE_VERIFICATION=<token>` to the Docker build:

   ```bash
   GOOGLE_SITE_VERIFICATION="your-token" docker compose up -d --build
   ```

   The token is injected into all prerendered pages at build time.
3. Submit `https://folio.goodmeow.my.id/sitemap.xml` in Search Console →
   Sitemaps.
4. Use URL Inspection → Request indexing for `/` and key docs pages, then monitor
   Page indexing, Core Web Vitals, and Performance reports. Expect weeks to
   months for results.

Target natural phrases (do not keyword-stuff): `Folio UI Framework`,
`@goodmeow-prj/folio-ui-prj`, `accessible React editorial design system`, `WCAG 2.2 AA React
components`, `React SVG chart components with data tables`, and `zero-FOUC React
theme runtime`. Build backlinks by sharing the repo, docs, and package listing.

## Docker deployment

The Dockerfile is a multi-stage build: `node:24-alpine` checks out the pinned
`folio-ui` commit (`ARG FOLIO_UI_REF` in the Dockerfile) and builds it, installs
this repo and runs the prerender build; `nginx:alpine` serves `dist/` with the
configuration in `nginx.conf`. Update `FOLIO_UI_REF` when upgrading the library
and rebuild. `GOOGLE_SITE_VERIFICATION` is optional and forwarded as a build arg.

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f folio-web
docker compose down
```

The container is named `folio-web`, publishes no host ports, and joins the
external Docker network `web` so the host Caddy proxy can reach it as
`folio-web:80`.

`nginx.conf` serves prerendered page files, returns `=404` for unknown page
routes and serves the custom `404.html` with HTTP 404, keeps missing static
assets at 404, disables directory listings, gzips text assets, sets a one-year
immutable cache for hashed `/assets/`, and marks HTML `no-cache`.

## Caddy reverse proxy

Create `~/rev-prox/caddy/conf.d/folio.caddy` on the host (outside this repo)
with:

```caddy
folio.goodmeow.my.id {
	import cf_origin_tls
	import sec_headers
	import hsts_preload
	header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com https://static.cloudflareinsights.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"

	reverse_proxy folio-web:80
}
```

The CSP allows the inline zero-FOUC theme script, JSON-LD scripts, Google Fonts,
and Cloudflare Insights. Validate and reload the existing `caddy-proxy`
container:

```bash
docker exec caddy-proxy caddy validate --config /etc/caddy/Caddyfile
docker exec caddy-proxy caddy reload --config /etc/caddy/Caddyfile
```

Verify inside the Docker network and from the public hostname:

```bash
docker exec caddy-proxy wget -qO- http://folio-web:80/ | grep -q 'id="root"'
docker exec caddy-proxy wget -qO- http://folio-web:80/docs/button | grep -q 'id="root"'
docker exec caddy-proxy wget -qO- http://folio-web:80/docs/0.1 | grep -q 'id="root"'
curl -sS -o /dev/null -w '%{http_code}\n' https://folio.goodmeow.my.id/
curl -sS -o /dev/null -w '%{http_code}\n' https://folio.goodmeow.my.id/docs/button
curl -sS -o /dev/null -w '%{http_code}\n' https://folio.goodmeow.my.id/random
```

## License

GPL-3.0-only. See [LICENSE](LICENSE) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The design system is adapted
from the Google AI Studio "Interactive Data Dashboard" template.
