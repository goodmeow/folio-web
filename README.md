# Folio Web

Showcase and documentation site for Folio UI Framework:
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

## Deploy

```bash
docker compose up -d --build
```

Cloudflare Workers static assets: build command `npm run build`, output
`dist`, `NODE_VERSION=24`, deploy with `npx wrangler deploy` (uses
`wrangler.jsonc`). Security headers for Cloudflare live in `public/_headers`.
