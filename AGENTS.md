# AGENTS.md

Guidance for AI agents working in the Folio Web repository.

## What this is

Standalone showcase and versioned documentation site for the **Folio** editorial
React UI framework: https://folio.goodmeow.my.id

- React 18 + Vite + strict TypeScript.
- Library dependency is the published npm package
  `@goodmeow-prj/folio-ui-prj` (pinned in `package.json`), not a local workspace.
- Vite prerenders every route through `scripts/prerender.mjs` and the SSR entry
  `src/ssr.tsx`, producing static HTML, `404.html`, `sitemap.xml`, and
  `robots.txt` in `dist/`.
- Production hosting is Cloudflare Workers with static assets via
  `wrangler.jsonc` (Git integration deploys on push to `main`). The Worker
  `worker/folio-worker.js` records daily human/bot page requests in the D1
  `DB` binding (`folio-visitor`) and serves `/visitor-metrics.json`. Docker +
  nginx remains as a local/host fallback.
- License: MIT (see `LICENSE`, copyright Harun Al Rasyid (Goodmeow)). Preserve
  the Google AI Studio attribution in `THIRD_PARTY_NOTICES.md`.

```
src/
  showcase/       # Landing page: hero, themes, features, gallery, charts, visitors, start
  docs/           # Path-routed docs shell and versioned content snapshots
    versions/0.1/ # Latest docs snapshot: page ids, meta, pages, props, demos, guides
  styles/         # Site styles layered after the library stylesheet
  router.tsx      # Path routing + Link (no hash routing)
  seo.ts          # Per-route title, description, canonical, OG, JSON-LD
  ssr.tsx         # Server render entry used by prerender
scripts/
  prerender.mjs   # Writes static route HTML, 404, sitemap, robots
  verify-dist.mjs # Post-build verification of dist routes/assets/headers
  load-ssr.mjs    # Finds Vite SSR bundle across output layouts
public/           # `_headers` (CSP/security/cache) and other static files
worker/           # Cloudflare Worker, tests, and D1 migrations for visitor metrics
tests/            # Vitest config, SSR, SEO, routing, repo-hygiene tests
```

## Commands

Run from the repository root:

```bash
npm install
npm run dev           # Vite dev server
npm test              # Vitest config/SSR/SEO/routing/hygiene tests
npm run typecheck     # tsc --noEmit
npm run build         # client build + SSR build + prerender
npm run verify:dist   # check routes, 404, sitemap, robots, _headers
docker compose up -d --build  # host fallback (nginx)
```

`verify:dist` requires `npm run build` first. There is no GitHub Actions
workflow in this repo; pushes to `main` trigger Cloudflare Workers Builds.

To test unpublished sibling library changes temporarily, link the local package
without committing the dependency change:

```bash
npm install --no-save --no-package-lock ../folio/packages/ui
```

Keep `package.json` and `package-lock.json` on a published registry version so
Cloudflare builds work. Never commit a `file:` dependency or local absolute path.

## Conventions

- **Copy and code:** English only (UI copy, docs, comments, commits).
- **Library first:** import components, CSS, theme helpers, and types from
  `@goodmeow-prj/folio-ui-prj`. Do not add charting or UI dependencies, and do
  not reimplement library components unless an explicit compatibility note is
  required. The library has zero runtime dependencies; this site only adds
  React/ReactDOM.
- **Styling:** start from the library's tokens (`var(--...)`); never hardcode
  hex colors in site CSS/JS. Site classes use `folio-web-` (showcase) and
  `folio-docs-` (docs) prefixes, except deliberate small component compat
  overrides. `src/main.tsx` imports the library stylesheet before site CSS.
- **Browser compatibility:** Vite targets Chrome 111+ and emits modern
  syntax/CSS directly (`color-mix`, `inset`, `svh`/`dvh` are available).
- **Theme runtime:** theme is document-level only
  (`document.documentElement.dataset.theme`). The inline zero-FOUC script in
  `index.html` must stay identical to `getThemeInitScript()`. Theme ids are
  allowlisted by the library; `localStorage` access stays guarded.
- **Routing/SEO:** routes are path-based (`/docs`, `/docs/<page>`,
  `/docs/<minor>/<page>`); do not reintroduce hash routing. Every route gets
  metadata/canonical/JSON-LD from `src/seo.ts` at prerender time. Unknown
  routes must render the semantic 404 page and return HTTP 404 in both nginx
  and Cloudflare (`wrangler.jsonc` uses `not_found_handling: "404-page"` and
  `html_handling: "drop-trailing-slash"`).
- **Showcase:** sections are numbered 01–06 in order: `themes`, `features`,
  `components`, `charts`, `start`, `visitors`. Keep `SECTIONS` in
  `Showcase.tsx` aligned with those six section ids; the pager test enforces
  this. New component and chart examples belong in the gallery
  (`ShowcaseGallery.tsx`) and chart grid (`ShowcaseCharts.tsx`), with docs
  links to their pages. The `Visitors` section uses `VisitorPulse.tsx` and
  `/visitor-metrics.json`.
- **Docs versioning:** snapshots live by minor version under
  `src/docs/versions/<minor>/`. Latest routes are canonical (`/docs/<page>`);
  frozen minor paths (`/docs/0.1/<page>`) remain supported. Adding a component
  page requires updating all of: `page-ids.ts`, `pages.tsx` metadata,
  `page-props.ts`, `demos.tsx` plus `DEMO_ENTRIES`; guides require content in
  `content/index.tsx`. Adding or renaming exported components, charts, hooks,
  utilities, or guides also requires updating `public/llms.txt` and
  `src/docs/versions/<minor>/content/AgentsGuide.tsx`. Tests verify full
  coverage.
- **Demos and accuracy:** every chart demo uses `ChartFigure` with caption,
  source, and data table; data must reconcile and match the displayed table.
  Keep sample data internally consistent (e.g. Waterfall revenue bridges start
  from total revenue and end at a reconciled profit; variance totals match
  their rows; risk labels do not collide; units are explicit). Keep currencies
  formatted with the sign before the symbol (`-$42M`), not `$-42M`.
- **Accessibility:** keep native buttons/links, labelled groups, keyboard
  navigation, visible focus, and reduced-motion behavior. Do not add "Skip to
  content" links; the owner removed them. Keep the "← Back to showcase" link in
  the docs sidebar.
- **Docs shell copy:** describe only features present in the installed library
  version; update `src/docs/versions/<minor>/meta.ts` `packageVersion` when the
  dependency is bumped. Charts use `ChartFigure`'s Show/Hide data table toggle.

## Versioning and deployment

- `VERSION`, `package.json`, `package-lock.json`, `public/llms.txt`, and the
  latest docs snapshot `meta.packageVersion` stay in sync. `CHANGELOG.md` and
  `src/docs/versions/<minor>/CHANGELOG.md` mirror the library changelog.
- Cloudflare Workers build settings: `npm run build`, output `dist`,
  `NODE_VERSION=24` (also `.nvmrc`), deploy command `npx wrangler deploy`.
  `wrangler.jsonc` names the Worker `folio-web`; the dashboard Worker name must
  match. `public/_headers` is copied to `dist/_headers` and supplies CSP,
  security headers, and immutable caching for `/assets/*`.
- Visitor metrics: `wrangler.jsonc` binds `ASSETS` and D1 `DB` (`folio-visitor`)
  plus a daily cron that prunes rows older than 90 days. `worker/folio-worker.js`
  auto-creates `daily_requests` if missing (you can also apply the schema
  explicitly with
  `npx wrangler d1 execute DB --remote --file worker/migrations/0001_daily_requests.sql`).
  The Worker uses `run_worker_first` with `["/*", "!/assets/*"]` so document,
  scanner/404, and `/visitor-metrics.json` GET requests invoke the Worker while
  `/assets/*` stays directly served by Static Assets.
- Docker/nginx config and tests must keep passing (true 404, no directory
  listing, gzip, asset cache). Do not break the host Caddy compatibility tests.
- Run the full check before committing:
  `npm test && npm run typecheck && npm run build && npm run verify:dist`.
  Commit with imperative messages and push to `main`; Cloudflare deploys on
  push. After deployment, verify the live asset hash/routes if possible.

## Security and hygiene

- Never commit secrets, API tokens, `.env` files, private keys, tarballs, or
  machine-specific absolute paths. Tests enforce repo hygiene.
- Do not add third-party analytics scripts or server secrets; CSP in
  `public/_headers` is intentionally tight (Google Fonts, Cloudflare Insights,
  inline theme/JSON-LD). The first-party visitor counter stores only daily
  human/bot counts in D1 — no cookies, client scripts, or raw IP addresses.
- Keep generated output (`node_modules/`, `dist/`, `.ssr/`, `.wrangler/`,
  `.superpowers/`, `docs/`) untracked; `.superpowers/screenshots/` can hold
  local verification screenshots.
