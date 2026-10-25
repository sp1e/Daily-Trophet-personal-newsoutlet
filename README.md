# World Brief

A bilingual news reader with the **Stillhet** design: topic filters, search, article summaries, source comparisons, and light and dark themes.

[Open World Brief](https://world-brief.simon-pn.workers.dev/?lang=en)

## Local preview

Use Node.js 24. The application has no npm runtime dependencies.

```sh
node scripts/preview.mjs
```

Open http://127.0.0.1:8770. The preview uses the bundled historical edition and in-memory storage. It does not write to production storage. Pass a JSON edition path as the first argument to preview another edition.

## Build and check

```sh
npm run build
npm run validate
node scripts/check-behaviour.mjs
node scripts/check-reader-features.mjs
node scripts/check-theme.mjs
node scripts/check-stillhet.mjs
node --test worker/comparison.test.mjs
```

The build writes an ES module Worker to `dist/server/`. The Worker requires an R2 binding named `BUCKET`. Store `BRIEFING_WRITE_TOKEN` as a runtime secret; never commit its value.

## Project files

- `worker/`: server routes, page templates, client behavior, and styles.
- `scripts/`: local preview and project checks.
- [DESIGN.md](DESIGN.md): visual tokens and responsive behavior.
- [PRODUCT.md](PRODUCT.md): product scope and editorial boundaries.
- [News updates](docs/NEWS_UPDATES.md): edition research and publication procedure.

Pushes to `main` trigger Cloudflare Workers Builds. Cloudflare runs the project checks before deploying to [world-brief.simon-pn.workers.dev](https://world-brief.simon-pn.workers.dev/?lang=en). See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for configuration and recovery.

This repository began with Sites version 15, native source commit `65db5db0eba01fb44a5bb6c857b57d5c6bbb17ec`. The original chatgpt.site URL remains the editorial backend and does not receive GitHub source deployments.

The Cloudflare reader mirrors the existing editorial service every five minutes. The research schedule and summary-request queue remain on Sites. Direct edition writes to the Cloudflare reader are disabled during this migration.

Write documentation, commit messages, and project reports in English. The product retains its English and Swedish interface and editorial content.

## Fonts and news material

Manrope ships under the SIL Open Font License; see [FONT-LICENSE.txt](FONT-LICENSE.txt). `worker/initial.js` contains a historical fallback edition, not current news. Original articles belong to their respective publishers.
