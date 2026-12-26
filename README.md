# Folio Web

Showcase and documentation site for Folio UI Framework:
https://folio.goodmeow.my.id

## Development

Requires a sibling `folio` checkout with a built `@goodmeow-prj/folio-ui-prj`
package (`../folio/packages/ui`), linked via `file:` in `package.json`.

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

Container `folio-web` joins the external Docker network `web`; the host Caddy
proxy forwards `folio.goodmeow.my.id` to `folio-web:80`.
