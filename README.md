# Folio Web

The editorial showcase and complete documentation for
[`folio-ui-prj`](https://github.com/goodmeow/folio-ui), served at
[folio.goodmeow.my.id](https://folio.goodmeow.my.id).

- `/` — showcase: live themes, component gallery, charts, quickstart.
- `/docs` and `/docs/overview` — documentation overview.
- `/docs/<id>` — component, guide, reference, and project pages.
- Unknown paths render the in-app 404 page.

The site is a Vite + React 18 + TypeScript app. It ships zero extra runtime
dependencies beyond React, ReactDOM, and `folio-ui-prj`, and every route
has a static `index.html` stub in `dist/` for host-agnostic deep links.

## Local development

`folio-ui-prj` is consumed from a sibling checkout at `../folio/packages/ui`
via `"folio-ui-prj": "file:../folio/packages/ui"`. Place the `folio-ui`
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
npm test           # Vitest config and routing tests
npm run typecheck  # strict TypeScript
npm run build      # typecheck, Vite build, and route stubs
npm run preview    # serve the production build locally
```

Because `folio-ui-prj` is linked, Vite dedupes `react` and `react-dom` to
avoid a duplicate React copy. Rebuild `../folio` after changing library source.

## Routes and build output

`npm run build` writes the Vite bundle to `dist/` and then copies
`dist/index.html` into `dist/docs/index.html` and
`dist/docs/<id>/index.html` for every id in `src/docs/page-ids.json`. Assets are
served from `/` with absolute URLs.

## Documentation pages

Every page is served at `/docs/<id>`:

- **Start:** [Getting Started](https://folio.goodmeow.my.id/docs/getting-started), [Overview](https://folio.goodmeow.my.id/docs/overview), [Themes](https://folio.goodmeow.my.id/docs/theme)
- **Guides:** [Tailwind CSS v4](https://folio.goodmeow.my.id/docs/tailwind), [Accessibility](https://folio.goodmeow.my.id/docs/accessibility), [Theming](https://folio.goodmeow.my.id/docs/theming)
- **Primitives:** [Button](https://folio.goodmeow.my.id/docs/button), [Segmented](https://folio.goodmeow.my.id/docs/segmented), [TextInput](https://folio.goodmeow.my.id/docs/text-input), [Badge](https://folio.goodmeow.my.id/docs/badge), [Tooltip](https://folio.goodmeow.my.id/docs/tooltip)
- **Overlays & shell:** [Dialog](https://folio.goodmeow.my.id/docs/dialog), [Drawer](https://folio.goodmeow.my.id/docs/drawer), [ThemePanel](https://folio.goodmeow.my.id/docs/theme-panel), [MastheadBand](https://folio.goodmeow.my.id/docs/masthead-band), [KpiStrip](https://folio.goodmeow.my.id/docs/kpi-strip), [GridOverlay](https://folio.goodmeow.my.id/docs/grid-overlay)
- **Data display:** [DataTable](https://folio.goodmeow.my.id/docs/data-table), [DataIndexTable](https://folio.goodmeow.my.id/docs/data-index-table), [ChartFigure](https://folio.goodmeow.my.id/docs/chart-figure)
- **Charts:** [UnitMatrix](https://folio.goodmeow.my.id/docs/unit-matrix), [StackedBarChart](https://folio.goodmeow.my.id/docs/stacked-bar-chart), [DumbbellChart](https://folio.goodmeow.my.id/docs/dumbbell-chart), [RotatedBarsStage](https://folio.goodmeow.my.id/docs/rotated-bars-stage), [Heatmap](https://folio.goodmeow.my.id/docs/heatmap), [WaffleLattice](https://folio.goodmeow.my.id/docs/waffle-lattice), [LikertBars](https://folio.goodmeow.my.id/docs/likert-bars), [ScrollLineChart](https://folio.goodmeow.my.id/docs/scroll-line-chart), [ScrollyStackedColumns](https://folio.goodmeow.my.id/docs/scrolly-stacked-columns), [ScatterPlot](https://folio.goodmeow.my.id/docs/scatter-plot)
- **Reference:** [Hooks](https://folio.goodmeow.my.id/docs/hooks), [Utilities](https://folio.goodmeow.my.id/docs/utilities), [Theme API](https://folio.goodmeow.my.id/docs/theme-api)
- **Project:** [Changelog](https://folio.goodmeow.my.id/docs/changelog), [License](https://folio.goodmeow.my.id/docs/license)

## Docker deployment

The Dockerfile is a multi-stage build: `node:24-alpine` checks out the pinned
`folio-ui` commit (`ARG FOLIO_UI_REF` in the Dockerfile) and builds it, installs
this repo and builds the site; `nginx:alpine` serves `dist/` with the
configuration in `nginx.conf`. Update `FOLIO_UI_REF` when upgrading the library
and rebuild.

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f folio-web
docker compose down
```

The container is named `folio-web`, publishes no host ports, and joins the
external Docker network `web` so the host Caddy proxy can reach it as
`folio-web:80`.

`nginx.conf` serves route stubs and falls back to `/index.html` for in-app 404s,
disables directory listings, gzips text assets, sets a one-year immutable cache
for `/assets/`, and marks HTML as `no-cache`.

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

The CSP allows the inline zero-FOUC theme script, Google Fonts, and Cloudflare
Insights. Validate and reload the existing `caddy-proxy` container:

```bash
docker exec caddy-proxy caddy validate --config /etc/caddy/Caddyfile
docker exec caddy-proxy caddy reload --config /etc/caddy/Caddyfile
```

Verify inside the Docker network and from the public hostname:

```bash
docker exec caddy-proxy wget -qO- http://folio-web:80/ | grep -q 'id="root"'
docker exec caddy-proxy wget -qO- http://folio-web:80/docs/button | grep -q 'id="root"'
curl -sS -o /dev/null -w '%{http_code}\n' https://folio.goodmeow.my.id/
curl -sS -o /dev/null -w '%{http_code}\n' https://folio.goodmeow.my.id/docs/button
```

## License

GPL-3.0-only. See [LICENSE](LICENSE) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The design system is adapted
from the Google AI Studio "Interactive Data Dashboard" template.
