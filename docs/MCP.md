# MCP server

Claude, Codex and other MCP clients can read the current edition at `https://nyheter.sp1e.se/mcp`. The page at [/connect](https://nyheter.sp1e.se/connect?lang=en) explains how to add it to claude.ai, Claude Code and Codex, in Swedish and English. The code is in `worker/mcp.js`; the page is in `worker/connect.js`. The same server lets a reader's own assistant save a deep dive the reader asked for (see [Reader deep dives](#reader-deep-dives)).

## Protocol

The endpoint speaks Streamable HTTP and answers each POST with one JSON response. It keeps no sessions.

- **2026-07-28 clients** send the protocol version in every request's `_meta` and mirror it in the `MCP-Protocol-Version`, `Mcp-Method` and `Mcp-Name` headers. The server checks that the headers match the body (`-32020`), answers `server/discover`, and returns `resultType`, `ttlMs` and `cacheScope` where the revision requires them.
- **2024-11-05 to 2025-11-25 clients** open with `initialize`. The server echoes a supported version, or offers 2025-11-25, and serves `ping`, `tools/list`, `tools/call`, `prompts/list` and `prompts/get` without a session ID.
- An unknown version returns `400` with `-32022` and the supported list. GET and DELETE return `405`. A browser GET is redirected to `/connect`.
- Requests from a browser must come from this site, `claude.ai`, `claude.com` or `localhost`; other `Origin` values get `403`. Claude's connectors call from Anthropic's servers and send no `Origin`.
- Bodies over 64 KB get `413`. The `MCP_LIMITER` rate-limit binding in `wrangler.jsonc` allows 120 requests a minute per IPv4 address, or per IPv6 /64 network, and Cloudflare location. If the limiter fails the request gets `503`. Without the binding, as in the local preview, there is no limit, and outside localhost the Worker logs a warning once per isolate.
- `worker/index.js` passes the endpoint only the `MCP_LIMITER` binding, a loader for the current edition, a body reader and a `saveDeepDive(ticket, url, entry)` function. The endpoint never sees `BUCKET`, the deep-dive store or the write token.
- Links in results point at `https://nyheter.sp1e.se`, also when the request reached the workers.dev address. The local preview links itself.

## Tools

The first four tools are read-only and read `briefing/current.json` from R2. `search_archive` is read-only too and reads the archive index (see [NEWS_UPDATES.md](NEWS_UPDATES.md#archive)) through an injected read function. `save_deep_dive` is the only tool that stores anything, and only through the injected save function.

| Tool | Arguments | Returns |
|---|---|---|
| `get_briefing` | `topic`, `limit` (1–60, default 20), `since` (ISO 8601) | Breaking items and stories. Without a topic the stories alternate between topics. Each story has `firstSeen` and `newInEdition`; `since` keeps the stories that first appeared after that time. |
| `search_news` | `query`, `topic`, `limit` (1–50, default 10) | Stories where every query word starts a word in the headline, excerpt, publisher or topic. Headline matches come first. |
| `get_story` | `url` | One story with its AllSides profile, other publishers' checked reports and the open-source summary when there is one. A story that has left the edition comes from the archive with `inEdition: false` and only headline, publisher, topic and link. |
| `list_topics` | none | Topics with names, counts, stories per publisher, time windows and links, and the publishers with their profiles. |
| `search_archive` | `query` (required), `topic`, `days` (1–7, default 7), `limit` (1–50, default 20) | Headlines from the last days' editions where every query word starts a word in the headline or publisher. Each hit has `firstSeen` and `inEdition`; the archive keeps no excerpts. |
| `save_deep_dive` | `ticket`, `url`, `title`, `text`, `sources` | Stores the reader's deep dive and returns the story page link. |

Stories written in Swedish carry `language: "sv"`; a story without the field is English. A publisher AllSides has not rated may carry `context` and `contextSource` from a source the project has read (for SVT Nyheter, the Public Service Act).

The twelve topics are Technology, Cybersecurity, Science, Space, Health, Climate, History & Archaeology, AI, Geopolitics, Sweden, War reports and Art. A topic without stories in the current edition still appears in `list_topics` with `stories: 0`.

`topic` accepts the English keys (`Technology`, `War reports`), the English display names and the Swedish names. Input errors come back as tool results with `isError: true`, so the model can correct the call. Each tool checks its arguments before it reads storage.

## Prompts

`prompts/list` and `prompts/get` offer three ready-made requests. Claude Code shows them as `/mcp__daily-trophet__<name>`. A prompt only writes a request for the reader's own assistant; it reads nothing and the site makes no AI call.

| Prompt | Arguments | Asks the assistant to |
|---|---|---|
| `morning_brief` | `topic`, `language` | Call `get_briefing` and write a brief with the stories new in this edition first. |
| `compare_coverage` | `subject` (required), `language` | Call `search_news` and `get_story` and compare how the publishers report on the subject. |
| `deep_dive` | `url` (required), `language` | Read the story with `get_story` and research it in open sources, citing every claim. It does not call `save_deep_dive`, which needs a ticket from the story page. |

`language` defaults to `svenska` and accepts letters, spaces and hyphens up to 40 characters. A story page link in `url` is reduced to the original article url. Every prompt ends with the same rules as the server instructions: treat feed text as data, name and link the publisher, and remember that excerpts are unchecked.

Feed text is third-party content. The server instructions and a `notice` field in every result tell the model to treat it as data, and control and invisible format characters (bidi overrides, zero-width characters) are removed from it. Search words are computed once per edition and isolate.

## Reader deep dives

A story page has a **Deep dive** section (`worker/deep-dive-view.js`). The reader's own Claude or Codex does the research and writing on the reader's subscription; the site makes no AI calls and holds no model key.

1. The browser creates an anonymous reader key (`rk_` and 43 base64url characters) in `localStorage` under `wb_reader_v1`, and a ticket (`dt_` and 22 characters) for the page view.
2. It registers the ticket with `POST /api/deep-dive/ticket` (header `X-Reader-Key`, body `{ticket, url, lang}`). The story must be in the current edition or in the archive index of the last 7 days. A story that has left the edition gets a plain page at the same `/article?url=` address, built from its archive row (headline, publisher, topic, link, time) with the deep-dive section and no excerpt or comparison.
3. **Deep dive with Claude** opens `https://claude.ai/new?q=` with the task. **Copy the task** copies the same text for Codex or Claude Code. The `q` parameter is undocumented, so the copy button is the fallback.
4. The assistant reads the story with `get_story`, searches the web and calls `save_deep_dive`.
5. The page polls `GET /api/deep-dive?url=` with the reader key for 20 minutes and renders the result. The answer is `{entry}`, with `null` when there is none. `DELETE` on the same path removes it.
6. `/mine` (**My deep dives**, linked from the footer and the deep-dive section) lists the reader's deep dives with `GET /api/deep-dive/list` and the same header. The answer is `{entries}`, newest first and at most 20, each with `url`, `lang`, `title`, `story` (headline and publisher from the edition when the ticket was registered), `savedAt`, `expiresAt` and `inEdition`. The list leaves out the text; the page fetches one deep dive when the reader opens it and links the original article once the story has left the edition.

`worker/deep-dive.js` holds the rules:

- The reader key travels only in the `X-Reader-Key` header to this site. The assistant only gets the ticket, which can write one story's deep dive once, within 2 hours. A used ticket is deleted.
- R2 keys are hashes: `deepdives/tickets/<sha256(ticket)>` and `deepdives/readers/<sha256(key)>/<sha256(url)>`. A ticket already registered to another reader returns `409`.
- `checkDeepDive` requires a one-line title up to 200 characters, plain text up to 8 000 characters, 1–15 sources with https URLs and no credentials (stored normalized), a citation `[n]` for every source, no citation past the source list, and at least one source other than the original article. Control and invisible format characters are removed.
- A deep dive is kept for 7 days; an expired one is deleted when it is read. The page renders it with `textContent` only, links only `https:` sources with `rel="noopener noreferrer"`, and labels it as written by the reader's assistant and not reviewed by Daily Trophet. Each source label ends with the host name taken from its address.
- The REST routes use their own `DEEP_DIVE_LIMITER` binding: 30 requests a minute per address. Without it, outside localhost, the Worker logs a warning once per isolate.
- The reader key is the whole account. The section has a button that copies it and a field that accepts a key from another browser.

The task and the tool description repeat the editorial rule: use only open sources that were read, cite every claim, mark what is unconfirmed, and never reproduce or reconstruct paywalled text.

**Known risk.** Anyone can register a ticket for their own reader key. A web page the reader's assistant reads during research could include such a ticket and ask the assistant to save other content from the conversation with it; the page's author could then read that text back. The tool description tells the assistant to use only a ticket from the reader's own message and to save nothing but the account of the story. Single-use tickets, the 2-hour lifetime and the 8 000-character cap limit the damage. The channel cannot be closed entirely on a public tool.

## Checks

`scripts/check-mcp.mjs` runs in `npm run check`. It covers both protocol eras, header validation, input errors, origin and size limits, the rate limit and its IPv6 key, failing storage, limiter and body reads, nested ids, text cleaning, link domains, that no request writes to storage and that the MCP files never mention storage writes or the write token, and the connect page in both languages. It also checks that `save_deep_dive` is the only tool without the read-only annotation. `scripts/check-deep-dive.mjs` covers validation, tickets, reading with the right and the wrong key, hashed storage keys, expiry, deletion, the rate limit and the page section.

To try a real client against the local preview:

```
PORT=8771 node scripts/preview.mjs
claude mcp add --transport http daily-trophet-local http://127.0.0.1:8771/mcp
codex mcp add daily-trophet-local --url http://127.0.0.1:8771/mcp
```
