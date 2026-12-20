# Cloudflare deployment

The target Worker is `world-brief`, with the R2 bucket `world-brief` bound as `BUCKET`. Wrangler configuration is tracked in `wrangler.jsonc`. Use the pinned Wrangler version from `package-lock.json`.

## Git integration

The Cloudflare Workers Builds connection uses `sp1e/Daily-Trophet-personal-newsoutlet` (called `sp1e/world-brief` until December 2026) with:

- Production branch: `main`.
- Root directory: repository root.
- Build command: `node scripts/check-all.mjs`.
- Deploy command: `npx wrangler deploy`.
- Non-production branch deployments: disabled.

Cloudflare runs the checks before publishing the commit. A failed check prevents publication. GitHub Actions also runs the checks for pushes and pull requests. The Actions workflow does not deploy and requires no Cloudflare secret.

Production URL: https://nyheter.sp1e.se/ (Worker custom domain in the `sp1e.se` zone, declared in `wrangler.jsonc`). The workers.dev address https://world-brief.simon-pn.workers.dev/ stays enabled as a fallback.

The owner approved adding this repository to the existing Cloudflare GitHub app and creating the Cloudflare-managed build token `world-brief-builds`. The token remains in Cloudflare. Its account-wide permissions are broader than this Worker's requirements; review its scope if replacing it.

Wrangler is pinned to 4.152.0. The Undici override pins the patched 7.30.1 release used by the development tooling. Recheck this override when upgrading Wrangler.

Do not treat a local test or GitHub push as proof of publication. Check the Cloudflare build result and deployed commit, then verify the public URL and current edition.

## News service

Publisher RSS feeds are fetched by the Worker at 07:00, 12:00, and 20:00 Europe/Stockholm. Editions and the manual summary-request queue use the Cloudflare R2 bucket. No runtime call to the old Sites service remains.

The updater validates the payload, retains the previous edition, and preserves the last good edition when feed coverage is insufficient. See [NEWS_UPDATES.md](NEWS_UPDATES.md) for source limits, status checks, and recovery data.

Configure `BRIEFING_WRITE_TOKEN` using `npx wrangler secret put BRIEFING_WRITE_TOKEN`. Supply a random secret through the CLI prompt, never a tracked file. This protects manual refresh, edition publication, and queue reads. Anonymous or incorrect-token requests return 403. Public request creation only accepts articles in the current edition.

The MCP endpoint at `/mcp` needs no secret. Its `MCP_LIMITER` rate-limit binding is declared in `wrangler.jsonc` and deploys with the Worker. See [MCP.md](MCP.md).

Reader deep dives use the `DEEP_DIVE_LIMITER` rate-limit binding (30 requests a minute) from `wrangler.jsonc` and live in R2 under `deepdives/`. The Worker deletes an expired deep dive when it is read. Expired tickets and unread deep dives stay until an R2 lifecycle rule removes them. Add the rule once, with the owner's approval:

```sh
npx wrangler r2 bucket lifecycle add world-brief deepdives-expiry deepdives/ --expire-days 8
```

After verifying the first Cloudflare RSS edition, pause the old Sites research task to avoid redundant work. The old public URL is a historical copy and does not receive GitHub deployments. No Workers AI binding or model key is needed.

## Local commands

```sh
npm ci
node scripts/check-all.mjs
npx wrangler deploy --dry-run
```

After authenticated local setup, `npx wrangler deploy` can publish a manual recovery release. Normal releases should come from the connected `main` branch.
