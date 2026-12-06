# Handover

State on 2026-12-06 after PR 7. A new session can continue from this file without asking anything. Read [AGENTS.md](../AGENTS.md) first, then the docs this file links to.

## Where things stand

- `main` is at `3fcf41c` (PR 7, "Paste images into the chat with Ctrl+V") and is live on https://nyheter.sp1e.se. Cloudflare Workers Builds deploys every push to `main` within 20–40 seconds of the merge.
- There are no open pull requests. PRs 1–7 are squash-merged. The 14 older remote branches (`design/*`, `feat/mcp`, `feat/deep-dive` and others) contain nothing that is missing from `main`, so they can be deleted on GitHub.
- Nothing is half-finished in the working tree.
- The news service is healthy. `/api/editorial/status` reported `status: success`, 166 stories from 19 sources and 0 feed errors at 11:00 UTC on 2026-12-06. Editions refresh at 07:00, 12:00 and 20:00 Europe/Stockholm.

## What the product is

Daily Trophet is a bilingual (sv/en) news reader on a Cloudflare Worker with R2 storage. It has an MCP server at `/mcp` that Claude and Codex can use, reader deep dives, and a chat panel that runs the reader's own Claude Code through a local bridge. The site never calls a model and holds no model key. The connection to Claude is always the reader's own local Claude or Claude Code, never an API key or gateway.

| Area | Doc |
| --- | --- |
| Product scope | [PRODUCT.md](../PRODUCT.md) |
| Look and tokens | [DESIGN.md](../DESIGN.md) |
| Deploy, secrets, bindings, recovery | [DEPLOYMENT.md](DEPLOYMENT.md) |
| RSS schedule, feeds, archive | [NEWS_UPDATES.md](NEWS_UPDATES.md) |
| MCP server, deep dives, `/connect` | [MCP.md](MCP.md) |
| Chat panel and bridge | [CHAT.md](CHAT.md) |

## The chat, as built in PRs 3–7

Flow: page → `fetch http://127.0.0.1:8771` → bridge (`scripts/claude-bridge.mjs`) → `claude -p` → MCP back to the site's `/mcp`.

- **Bridge.** It is one file with no dependencies, served at `/claude-bridge.mjs` from the generated `worker/bridge-source.js`. After any change to the bridge, run `node scripts/sync-bridge.mjs`; the checks fail when the two copies differ.
  - Arguments: `claude -p --input-format stream-json --output-format stream-json --verbose --include-partial-messages --model <sonnet|TROPHET_MODEL> --tools WebSearch WebFetch --allowedTools WebSearch WebFetch mcp__daily-trophet --strict-mcp-config --mcp-config <site>/mcp --setting-sources "" --append-system-prompt … [--resume <id>]`.
  - The question goes in on stdin as one stream-json user message, holding the text plus up to four image blocks.
  - Requests are allowed only from `https://nyheter.sp1e.se`. Add more with `--origin <url>` (repeatable) or `TROPHET_ORIGINS`. The Host header must be `127.0.0.1:8771` or `localhost:8771`, which stops DNS rebinding.
  - It handles one question at a time (429 while busy), with text up to 6,000 characters and 10 minutes per turn. Images must be PNG, JPEG, GIF or WebP, at most 3.75 MB each, and the bytes must match the type. A request body can be up to 21 MB.
  - `--resume` is accepted only for session ids this bridge process handed out; anything else gets 409. Ids are registered as soon as Claude names them (`{type:'session'}` in the stream), so a stopped turn can still be continued.
  - On Windows, `findClaude` uses `claude.exe` on `PATH`. If it finds only the npm shim `claude.cmd`, it runs the program the shim points to, without a shell.
  - `/health` returns `{name:'daily-trophet-bridge', version:2, busy}`. Version 2 means the bridge takes images.
- **Panel.** `worker/chat.js` is included on every page through `chatBlock(lang, url)`; `url` is null outside story pages.
  - A round chat button sits in the lower right corner. The front page sidebar also has "Koppla Claude", which shows the last known state from `localStorage` `wb_bridge_v1` and is hidden under 700 px.
  - No page calls 127.0.0.1 until the reader opens the chat.
  - Answers are rendered as text nodes. Only `[label](https://…)` and bare https addresses become links, and a link label always shows the host.
  - Ctrl+V adds images. Each one is drawn again at most 1568 px on the long side and sent as PNG, or as JPEG when the PNG is over 1.5 MB. Thumbnails can be removed before sending.
  - The panel refuses to send images to a bridge older than version 2 and tells the reader to update it.
  - On a story page, "Fördjupa nyheten" borrows the deep-dive ticket from `window.dailyTrophetDeepDive` (`worker/deep-dive-view.js`).
- **Checks.** `scripts/check-bridge.mjs`, run by `npm run check`, covers origin, host, limits, sessions, UTF-8 splits, images, the Windows shim resolver, `--origin`, links and the markup on every page.

## Owner's machine

- The owner's bridge runs from `~/Downloads/claude-bridge.mjs` in its own PowerShell window and was restarted with version 2 after PR 7. The previous file is kept as `claude-bridge.mjs.bak`.
- Restart it whenever the bridge changes:
  1. Download `https://nyheter.sp1e.se/claude-bridge.mjs` over the old file.
  2. Stop the `node` process whose command line contains `claude-bridge`.
  3. Start `node claude-bridge.mjs` in that folder.
  4. Confirm that `/health` (with the header `Origin: https://nyheter.sp1e.se`) shows the new version.
- Never stop the owner's bridge on port 8771 for testing. Run a test bridge on another port instead (`TROPHET_PORT=8772 TROPHET_MODEL=haiku node scripts/claude-bridge.mjs --origin http://localhost:8770`) and use Playwright `page.route` to forward `127.0.0.1:8771` to it.
- Chromium blocks a public page from calling 127.0.0.1 until local network access is allowed. In Playwright, call `grantPermissions(['local-network-access'], {origin})`. The in-app Browser pane blocks these calls entirely, so use Playwright for live chat tests.

## Working rules for this repo

- The repo belongs to the private GitHub account `sp1e`. In a session where another `gh` account is active, use the token per command and never switch accounts globally:
  `export GH_TOKEN=$(gh auth token --user sp1e)` and `git -c credential.helper= -c "credential.helper=!gh auth git-credential" push|pull`.
- Commits, PR text and docs are written in English. The interface stays bilingual sv/en, and every new string needs both languages.
- Run `npm run check` before every push. Merge only on the owner's yes. Squash-merge and delete the branch.
- The working copy uses `core.autocrlf=true`. A script that matches multi-line text must normalise CRLF to LF first; the Edit tool handles this itself.
- `scripts/preview.mjs` imports the Worker at start-up, so restart the preview after code changes. The preview runs on port 8770 (`.claude/launch.json` entry `daily-trophet` in the parent folder).
- No endless animations while the page is idle; they make the owner's laptop screen flicker.

## Open items

1. Optional: run `npx wrangler r2 bucket lifecycle list world-brief` to check whether the R2 lifecycle rule for `deepdives/` exists. If it is missing, add it with the command in [DEPLOYMENT.md](DEPLOYMENT.md) once the owner approves.
2. Optional: delete the 14 merged remote branches on GitHub.
3. Not tested end to end: an npm-only Claude Code install on Windows. Only the unit check with a fake shim covers it, because the owner's machine has `claude.exe`.
4. Possible next features, none requested yet:
   - drag and drop of images into the panel
   - keeping the chat log across page loads
   - a per-page model choice in the panel
