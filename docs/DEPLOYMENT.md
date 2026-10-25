# Cloudflare deployment

The target Worker is `world-brief`, with the R2 bucket `world-brief` bound as `BUCKET`. Wrangler configuration is tracked in `wrangler.jsonc`. Use the pinned Wrangler version from `package-lock.json`.

## Git integration

The Cloudflare Workers Builds connection uses `sp1e/world-brief` with:

- Production branch: `main`.
- Root directory: repository root.
- Build command: `node scripts/check-all.mjs`.
- Deploy command: `npx wrangler deploy`.
- Non-production branch deployments: disabled.

Cloudflare runs the checks before publishing the commit. A failed check prevents publication. GitHub Actions also runs the checks for pushes and pull requests. The Actions workflow does not deploy and requires no Cloudflare secret.

Production URL: https://world-brief.simon-pn.workers.dev/

The owner approved adding this repository to the existing Cloudflare GitHub app and creating the Cloudflare-managed build token `world-brief-builds`. The token remains in Cloudflare. Its account-wide permissions are broader than this Worker's requirements; review its scope if replacing it.

Wrangler is pinned to 4.152.0. The Undici override pins the patched 7.30.1 release used by the development tooling. Recheck this override when upgrading Wrangler.

Do not treat a local test or GitHub push as proof of publication. Check the Cloudflare build result and deployed commit, then verify the public URL and current edition.

## News service during migration

The existing Sites service remains the editorial source. Its research schedule continues at 00:00, 07:00, 12:00, 16:00, and 20:00 Europe/Stockholm.

The Cloudflare Worker copies the public edition every five minutes. It validates the payload, rejects older editions, retains the previous payload, and keeps the last good edition on a failed sync. It uses no Sites credential. A stale notice remains available through the existing reader behavior.

Summary requests go to the existing editorial queue so the research schedule can process them. The adapter forwards only the article URL, without visitor cookies or authorization headers. Direct edition writes on the Cloudflare reader return 403; publish editorial data through the established Sites procedure in NEWS_UPDATES.md.

This is a migration of reader hosting and source deployment. The editorial research service remains a dependency. Keep the original site and its schedule active until a separate editorial migration replaces them.

## Local commands

```sh
npm ci
node scripts/check-all.mjs
npx wrangler deploy --dry-run
```

After authenticated local setup, `npx wrangler deploy` can publish a manual recovery release. Normal releases should come from the connected `main` branch.
