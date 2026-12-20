# Daily Trophet

My personal news outlet: a bilingual (English and Swedish) news reader built from publisher RSS feeds. It collects
headlines and short excerpts from 19 publishers in twelve topics, refreshes three times a day and runs on one Cloudflare
Worker with R2 storage.

**Live: [nyheter.sp1e.se](https://nyheter.sp1e.se/?lang=en)**

The site makes no AI calls and holds no model key. Readers who want an assistant connect their own Claude or Codex over
[MCP](https://modelcontextprotocol.io), on their own subscription.

The repository was called `world-brief` until December 2026. The Worker, the R2 bucket and the npm package still use
that name.

## Contents

- [What a reader can do](#what-a-reader-can-do)
- [Topics and publishers](#topics-and-publishers)
- [How an edition is made](#how-an-edition-is-made)
- [Use it from Claude or Codex](#use-it-from-claude-or-codex)
- [Chat with your own Claude](#chat-with-your-own-claude)
- [Run it locally](#run-it-locally)
- [Build and check](#build-and-check)
- [Deploy](#deploy)
- [Privacy and security](#privacy-and-security)
- [Project layout](#project-layout)
- [Documentation](#documentation)
- [Limitations](#limitations)
- [Licence and news material](#licence-and-news-material)

## What a reader can do

- **Read by topic.** Filter on one of twelve topics, search the current edition, and filter by the language an article
  was written in. Stories that arrived after your last visit are marked **New**.
- **Compare publishers.** A story page shows the publisher's political-leaning profile from AllSides, when AllSides has
  rated it, and links to other publishers' reports on the same event.
- **Look back a week.** `/week` lists the headlines from the last seven days with search and a topic filter.
- **Ask for a deep dive.** Your own assistant researches a story in open sources and saves an account with numbered
  citations. Only you can see it, and it is kept for seven days. `/mine` lists your deep dives.
- **Make it yours.** Hide and reorder topics. Choose light or dark mode, accent colour, background tone, text size,
  pictures and animations. The page adjusts an accent colour of your own to 7:1 contrast.

The interface exists in English and Swedish. Headlines and excerpts stay in the language the publisher wrote them in.

## Topics and publishers

| | |
|---|---|
| **Topics** | Technology, Cybersecurity, Science, Space, Health and medicine, Climate and environment, History & Archaeology, AI, Geopolitics, Sweden, War and conflicts, Art and culture |
| **Publishers** | BBC News, The Guardian, Ars Technica, Science News, Smithsonian Magazine, Archaeology Magazine, ARTnews, Al Jazeera, TechCrunch, The Kyiv Independent, Ukrainska Pravda, SVT Nyheter, Computer Sweden, The Hacker News, The Record, NASA, Universe Today, KFF Health News, Inside Climate News |

The 32 feeds are listed in [`worker/editorial-feeds.js`](worker/editorial-feeds.js).
[NEWS_UPDATES.md](docs/NEWS_UPDATES.md) records the measurements behind each choice and the feeds that were left out.

## How an edition is made

Cloudflare starts the Worker on a schedule, and the Worker refreshes the edition at **07:00, 12:00 and 20:00
Europe/Stockholm**, in summer and winter time.

1. The Worker fetches the feeds. Each feed has a fixed list of allowed hosts, a timeout and a size limit.
2. It keeps items from the last 48 hours, or seven days for History & Archaeology, and removes duplicates.
3. It picks up to 15 stories per topic. Publishers take turns, so one busy feed cannot fill a topic.
4. For feeds without pictures it reads the link-preview image of up to 12 article pages.
5. It validates the edition, backs up the previous one and writes the new one to R2. An invalid or too small edition
   leaves the published one in place.

Excerpts are limited to 40 words and labelled as unchecked publisher text. The updater does not read full articles, get
around paywalls, translate or write summaries. The public
[refresh status](https://nyheter.sp1e.se/api/editorial/status) shows the time and result of the last run.

## Use it from Claude or Codex

The site is also an MCP server at `https://nyheter.sp1e.se/mcp`. It needs no account or key. The
[connect page](https://nyheter.sp1e.se/connect?lang=en) has steps for claude.ai, Claude Code and Codex. For the two
command-line tools:

```sh
claude mcp add --transport http daily-trophet https://nyheter.sp1e.se/mcp
codex mcp add daily-trophet --url https://nyheter.sp1e.se/mcp
```

| Tool | What it does |
|---|---|
| `get_briefing` | Returns the current edition, by topic or as a mix |
| `search_news` | Searches headlines, excerpts, publishers and topics in the edition |
| `get_story` | Returns one story with its publisher profile and other publishers' reports |
| `list_topics` | Lists topics and publishers with story counts |
| `search_archive` | Searches headlines from up to seven days back |
| `save_deep_dive` | Saves a deep dive that a reader asked for, with the one-time ticket from the story page |

Three ready-made prompts come with it: `morning_brief`, `compare_coverage` and `deep_dive`. [MCP.md](docs/MCP.md)
describes arguments, protocol versions, limits and one known risk with the save tool.

## Chat with your own Claude

Each page has a chat panel that talks to a small program on your computer, the bridge. The bridge runs Claude Code with
your own login.

```text
page in the browser  ->  bridge on 127.0.0.1:8771  ->  claude -p  ->  /mcp on the site
```

You need Node.js 18 or later and a signed-in Claude Code. Download
[claude-bridge.mjs](https://nyheter.sp1e.se/claude-bridge.mjs), start it and leave the terminal open:

```sh
node claude-bridge.mjs
```

The bridge answers only the site's own pages. It gives Claude Code web search, web fetch and the Daily Trophet server,
with no shell, no file tools and none of your own Claude settings. Safari blocks the connection from an https page to
your computer, so use another browser for the chat. See [CHAT.md](docs/CHAT.md).

## Run it locally

You need Node.js 24.

```sh
git clone https://github.com/sp1e/Daily-Trophet-personal-newsoutlet.git
cd Daily-Trophet-personal-newsoutlet
npm ci
node scripts/preview.mjs
```

Open http://127.0.0.1:8770. The preview shows a bundled edition from an earlier date and keeps its data in memory, so it
cannot touch the live site. To preview another edition, pass its JSON file as the first argument. Set `PORT` to use
another port.

## Build and check

```sh
npm run build      # write the Worker to dist/server/
npm run validate   # check the built files
npm run check      # build, validate and run every check
```

The checks cover page behaviour, themes and contrast, languages, topics, feed parsing, the archive, the MCP server, deep
dives and the bridge. GitHub Actions runs them on pull requests and on pushes to `main`.

## Deploy

A push to `main` starts Cloudflare Workers Builds, which runs the checks and then `npx wrangler deploy`. If a check fails,
nothing is published.

To run your own copy, change these parts of [`wrangler.jsonc`](wrangler.jsonc):

- `name`: your Worker's name
- `routes`: your domain, or remove the block and use the workers.dev address
- `r2_buckets`: a bucket you have created, bound as `BUCKET`

Links in MCP results and the bridge's allowed origin point at `nyheter.sp1e.se` in the code, so change those too. Then
store a random write token and deploy:

```sh
npx wrangler secret put BRIEFING_WRITE_TOKEN
npx wrangler deploy
```

The token protects manual refreshes and manual publishing. Keep it out of the repository.
[DEPLOYMENT.md](docs/DEPLOYMENT.md) covers configuration and recovery.

## Privacy and security

- Readers have no accounts. Theme, read marks and the last visit stay in the browser. Topic order is a cookie, so the
  server can draw the list in your order.
- Deep dives belong to an anonymous random key in your browser. The server stores only a hash of it. Copy the key to
  another device to see your deep dives there.
- Browsers load pictures straight from the publisher, without a referrer.
- Feed text is treated as untrusted. The Worker reduces HTML to text, rejects XML entity declarations, and tells
  connected assistants to treat the text as data.
- The MCP endpoint allows 120 requests a minute per address, and the deep-dive routes 30.

## Project layout

| Path | Contents |
|---|---|
| `worker/index.js`, `worker/cloudflare.js` | Routes and the Worker entry point with the scheduled refresh |
| `worker/editorial-feeds.js`, `worker/rss-updates.js` | Feed list and the edition updater |
| `worker/view.js`, `worker/stillhet.js`, `worker/article.js` | Page templates |
| `worker/styles.js`, `worker/theme.js`, `worker/look.js` | Styles, themes and the reader's own look |
| `worker/mcp.js`, `worker/connect.js` | MCP server and its instructions page |
| `worker/deep-dive.js`, `worker/mine.js` | Deep dives |
| `worker/archive.js`, `worker/week.js` | Seven-day archive |
| `worker/chat.js`, `scripts/claude-bridge.mjs` | Chat panel and the local bridge |
| `scripts/` | Build, local preview and checks |

The code is plain JavaScript modules without a front-end framework. It has two runtime dependencies, `fast-xml-parser`
and `linkedom`.

## Documentation

- [PRODUCT.md](PRODUCT.md): product scope and editorial boundaries
- [DESIGN.md](DESIGN.md): the Stillhet design, its tokens and responsive behaviour
- [NEWS_UPDATES.md](docs/NEWS_UPDATES.md): schedule, feeds, storage and the manual review queue
- [MCP.md](docs/MCP.md): protocol, tools, prompts and deep dives
- [CHAT.md](docs/CHAT.md): the chat panel and the bridge
- [DEPLOYMENT.md](docs/DEPLOYMENT.md): configuration and recovery
- [HANDOVER.md](docs/HANDOVER.md): current state, working rules and open items

## Limitations

- Nobody fact-checks the excerpts. Follow the link to the original article before you rely on a story.
- AllSides rates a publisher's US political leaning. The profile says nothing about whether one article is correct, and
  some publishers have no rating.
- The Sweden topic has one publisher, SVT Nyheter.
- The feeds do not cover everything that happened. Topics follow each publisher's own sections.

## Licence and news material

I have not chosen an open-source licence for the code, so ordinary copyright applies. You may read it here. Ask me before
you reuse it.

Manrope ships under the SIL Open Font License 1.1; see [FONT-LICENSE.txt](FONT-LICENSE.txt). Articles, headlines,
excerpts and pictures belong to their publishers. `worker/initial.js` holds an old edition as a fallback, so do not read
it as current news.
