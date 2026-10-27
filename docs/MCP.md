# MCP server

Claude and other MCP clients can read the current edition at `https://nyheter.sp1e.se/mcp`. The page at [/connect](https://nyheter.sp1e.se/connect?lang=en) explains how to add it, in Swedish and English. The code is in `worker/mcp.js`; the page is in `worker/connect.js`.

## Protocol

The endpoint speaks Streamable HTTP and answers each POST with one JSON response. It keeps no sessions.

- **2026-07-28 clients** send the protocol version in every request's `_meta` and mirror it in the `MCP-Protocol-Version`, `Mcp-Method` and `Mcp-Name` headers. The server checks that the headers match the body (`-32020`), answers `server/discover`, and returns `resultType`, `ttlMs` and `cacheScope` where the revision requires them.
- **2024-11-05 to 2025-11-25 clients** open with `initialize`. The server echoes a supported version, or offers 2025-11-25, and serves `ping`, `tools/list` and `tools/call` without a session ID.
- An unknown version returns `400` with `-32022` and the supported list. GET and DELETE return `405`. A browser GET is redirected to `/connect`.
- Requests from a browser must come from this site, `claude.ai`, `claude.com` or `localhost`; other `Origin` values get `403`. Claude's connectors call from Anthropic's servers and send no `Origin`.
- Bodies over 64 KB get `413`. The `MCP_LIMITER` rate-limit binding in `wrangler.jsonc` allows 120 requests a minute per IPv4 address, or per IPv6 /64 network, and Cloudflare location. If the limiter fails the request gets `503`. Without the binding, as in the local preview, there is no limit, and outside localhost the Worker logs a warning once per isolate.
- `worker/index.js` passes the endpoint only the `MCP_LIMITER` binding, a loader for the current edition and a body reader. The endpoint never sees `BUCKET` or the write token.
- Links in results point at `https://nyheter.sp1e.se`, also when the request reached the workers.dev address. The local preview links itself.

## Tools

Every tool is read-only and reads `briefing/current.json` from R2. Nothing writes to storage.

| Tool | Arguments | Returns |
|---|---|---|
| `get_briefing` | `topic`, `limit` (1–60, default 20) | Breaking items and stories. Without a topic the stories alternate between topics. |
| `search_news` | `query`, `topic`, `limit` (1–50, default 10) | Stories where every query word starts a word in the headline, excerpt, publisher or topic. Headline matches come first. |
| `get_story` | `url` | One story with its AllSides profile, other publishers' checked reports and the open-source summary when there is one. |
| `list_topics` | none | Topics with names, counts, time windows and links, and the publishers with their profiles. |

`topic` accepts the English keys (`Technology`, `War reports`), the English display names and the Swedish names. Input errors come back as tool results with `isError: true`, so the model can correct the call. Each tool checks its arguments before it reads storage.

Feed text is third-party content. The server instructions and a `notice` field in every result tell the model to treat it as data, and control and invisible format characters (bidi overrides, zero-width characters) are removed from it. Search words are computed once per edition and isolate.

## Checks

`scripts/check-mcp.mjs` runs in `npm run check`. It covers both protocol eras, header validation, input errors, origin and size limits, the rate limit and its IPv6 key, failing storage, limiter and body reads, nested ids, text cleaning, link domains, that no request writes to storage and that the MCP files never mention storage writes or the write token, and the connect page in both languages.

To try a real client against the local preview:

```
PORT=8771 node scripts/preview.mjs
claude mcp add --transport http daily-trophet-local http://127.0.0.1:8771/mcp
```
