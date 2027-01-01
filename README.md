# Folio Web

Showcase and documentation site for Folio UI:
https://folio.goodmeow.my.id

## Development

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
npm run verify:dist
```

## Visitor metrics

Cloudflare Worker `worker/folio-worker.js` records daily human and bot page
requests in the D1 `DB` binding (`folio-visitor`), auto-creates `daily_requests`
on first access (or apply manually below), and serves `/visitor-metrics.json`:

```bash
npx wrangler d1 execute DB --remote --file worker/migrations/0001_daily_requests.sql
```

## Deploy

```bash
docker compose up -d --build
```

Cloudflare Workers build settings: build command `npm run build`, output
`dist`, `NODE_VERSION=24`, deploy with `npx wrangler deploy` (uses
`wrangler.jsonc`). Security headers for Cloudflare live in `public/_headers`.
