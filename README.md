# Daily Trophet

A bilingual news reader with the **Stillhet** design: topic filters, search, article summaries, source comparisons, and light and dark themes.

[Open Daily Trophet](https://nyheter.sp1e.se/?lang=en)

## Local preview

Use Node.js 24 and install the pinned dependencies with `npm ci`.

```sh
node scripts/preview.mjs
```

Open http://127.0.0.1:8770. The preview uses the bundled historical edition and in-memory storage. It does not write to production storage. Pass a JSON edition path as the first argument to preview another edition.

## Build and check

```sh
npm run build
npm run validate
node scripts/check-all.mjs
```

The build writes an ES module Worker to `dist/server/`. The Worker requires an R2 binding named `BUCKET`. Store `BRIEFING_WRITE_TOKEN` as a runtime secret; never commit its value.

## Project files

- `worker/`: server routes, page templates, client behavior, and styles.
- `scripts/`: local preview and project checks.
- [DESIGN.md](DESIGN.md): visual tokens and responsive behavior.
- [PRODUCT.md](PRODUCT.md): product scope and editorial boundaries.
- [News updates](docs/NEWS_UPDATES.md): RSS schedule, feed selection, and manual review queue.
- [Handover](docs/HANDOVER.md): current state, how the chat is built, the owner's bridge, working rules and open items.
- [Chat](docs/CHAT.md): the chat panel and the local bridge to the reader's own Claude Code.
- [MCP server](docs/MCP.md): the endpoint at `/mcp` that lets Claude and Codex read the edition and save a reader's deep dive, and the `/connect` instructions page.

Pushes to `main` trigger Cloudflare Workers Builds. Cloudflare runs the project checks before deploying to [nyheter.sp1e.se](https://nyheter.sp1e.se/?lang=en). See [DEPLOYMENT.md](docs/DEPLOYMENT.md) for configuration and recovery.

This repository began with Sites version 15, native source commit `65db5db0eba01fb44a5bb6c857b57d5c6bbb17ec`. The Cloudflare application now fetches publisher feeds and stores editions and requests in its own R2 bucket. It has no runtime dependency on Sites.

RSS editions refresh at **07:00, 12:00, and 20:00 Europe/Stockholm**, including daylight-saving changes. Headlines and short excerpts remain in their source language. No AI calls, new translations, or expanded summaries are generated. Summary requests are saved for manual review. See the public [refresh status](https://nyheter.sp1e.se/api/editorial/status).

Write documentation, commit messages, and project reports in English. The product retains its English and Swedish interface and editorial content.

## Fonts and news material

Manrope ships under the SIL Open Font License; see [FONT-LICENSE.txt](FONT-LICENSE.txt). `worker/initial.js` contains a historical fallback edition, not current news. Original articles belong to their respective publishers.
