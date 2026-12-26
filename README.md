# Folio Web

The editorial showcase and complete documentation for
[`folio-ui-framework`](https://github.com/goodmeow/folio-ui), served at
[folio.goodmeow.my.id](https://folio.goodmeow.my.id).

- `/` — showcase: live themes, component gallery, charts, quickstart.
- `/docs` and `/docs/overview` — documentation overview.
- `/docs/<id>` — component, guide, reference, and project pages.
- Unknown paths render the in-app 404 page.

The site is a Vite + React 18 + TypeScript app. It ships zero extra runtime
dependencies beyond React, ReactDOM, and `folio-ui-framework`, and every route
has a static `index.html` stub in `dist/` for host-agnostic deep links.

## Local development

`folio-ui-framework` is consumed from a sibling checkout at `../folio/packages/ui`
via `"folio-ui-framework": "file:../folio/packages/ui"`. Place the `folio-ui`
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

Because `folio-ui-framework` is linked, Vite dedupes `react` and `react-dom` to
avoid a duplicate React copy. Rebuild `../folio` after changing library source.

## Routes and build output

`npm run build` writes the Vite bundle to `dist/` and then copies
`dist/index.html` into `dist/docs/index.html` and
`dist/docs/<id>/index.html` for every id in `src/docs/page-ids.json`. Assets are
served from `/` with absolute URLs.

## Documentation pages

Every page is served at `/docs/<id>`:

- **Start:** [Getting Started](/docs/getting-started), [Overview](/docs/overview), [Themes](/docs/theme)
- **Guides:** [Tailwind CSS v4](/docs/tailwind), [Accessibility](/docs/accessibility), [Theming](/docs/theming)
- **Primitives:** [Button](/docs/button), [Segmented](/docs/segmented), [TextInput](/docs/text-input), [Badge](/docs/badge), [Tooltip](/docs/tooltip)
- **Overlays & shell:** [Dialog](/docs/dialog), [Drawer](/docs/drawer), [ThemePanel](/docs/theme-panel), [MastheadBand](/docs/masthead-band), [KpiStrip](/docs/kpi-strip), [GridOverlay](/docs/grid-overlay)
- **Data display:** [DataTable](/docs/data-table), [DataIndexTable](/docs/data-index-table), [ChartFigure](/docs/chart-figure)
- **Charts:** [UnitMatrix](/docs/unit-matrix), [StackedBarChart](/docs/stacked-bar-chart), [DumbbellChart](/docs/dumbbell-chart), [RotatedBarsStage](/docs/rotated-bars-stage), [Heatmap](/docs/heatmap), [WaffleLattice](/docs/waffle-lattice), [LikertBars](/docs/likert-bars), [ScrollLineChart](/docs/scroll-line-chart), [ScrollyStackedColumns](/docs/scrolly-stacked-columns), [ScatterPlot](/docs/scatter-plot)
- **Reference:** [Hooks](/docs/hooks), [Utilities](/docs/utilities), [Theme API](/docs/theme-api)
- **Project:** [Changelog](/docs/changelog), [License](/docs/license)

## Docker deployment

The Dockerfile is a multi-stage build: `node:24-alpine` clones and builds
`folio-ui` from GitHub, installs this repo and builds the site;
`nginx:alpine` serves `dist/` with the configuration in `nginx.conf`.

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
