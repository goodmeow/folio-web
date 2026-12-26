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

Cloudflare Pages: build command `npm run build`, output `dist`,
`NODE_VERSION=24`; direct upload with
`npx wrangler pages deploy dist --project-name folio-web`. Security headers
for Pages live in `public/_headers`.
