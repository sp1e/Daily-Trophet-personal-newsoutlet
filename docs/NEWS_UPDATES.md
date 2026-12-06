# News updates

Daily Trophet runs its RSS updater and request queue on Cloudflare Workers and R2. No Sites service or AI provider is required.

## Schedule and sources

The edition refreshes at 07:00, 12:00, and 20:00 Europe/Stockholm. Wrangler schedules the possible UTC hours; the Worker checks Stockholm time before fetching. An R2 slot marker prevents a completed scheduled run from being repeated. Daylight-saving boundaries are covered by tests.

`worker/editorial-feeds.js` lists 32 feeds from BBC News, The Guardian, Ars Technica, Science News, Smithsonian Magazine, Archaeology Magazine (Archaeological Institute of America), ARTnews, Al Jazeera, TechCrunch, The Kyiv Independent, Ukrainska Pravda, SVT Nyheter, Computer Sweden, The Hacker News, The Record, NASA, Universe Today, KFF Health News and Inside Climate News. They fill twelve topics: Technology, Cybersecurity, Science, Space, Health, Climate, History & Archaeology, AI, Geopolitics, Sweden, War reports and Art. Category labels follow the feed section. General feeds cannot reliably distinguish every topic, and this selection does not provide comprehensive coverage.

Items dated within the last 48 hours are eligible. History & Archaeology accepts items up to seven days old: its three publishers (The Guardian, Smithsonian Magazine, Archaeology Magazine) post a few items a week, and with 48 hours the topic was often empty. `feedWindowHours` in `worker/view.js` sets the window, and an empty topic page names the window that applies to it. Publisher feed timestamps determine dates. The updater removes duplicate URLs and tracking parameters, prefers specialist categories for duplicates, and selects up to 15 items per category (180 with twelve topics; validation accepts up to 200). Publishers in a topic take turns, each with its next item in feed order, so two publishers share 15 places 8 and 7 and three share them 5, 5 and 5; places a publisher cannot fill go to the others (`topicPool` in `worker/rss-updates.js`). Until 2026-10-28 the first publishers in the feed list could take all 15 places, which left SVT Nyheter utrikes out of Geopolitics. A refresh requires at least seven valid items from at least three publishers. Missing categories and failed feeds are disclosed in the edition's source note.

Headlines and excerpts remain in their source language. SVT Nyheter and Computer Sweden write in Swedish: their feeds have `lang: 'sv'`, and their stories carry `"lang": "sv"` in the edition. A story without `lang` is English; the edition accepts no other values. The front page and story page mark a headline or excerpt in the other language with a `lang` attribute, a Swedish story needs no Swedish summary, and the front page offers an article-language filter (`?language=sv` or `en`) when the edition has stories in both languages. Excerpts are limited to 40 words. Entries are labelled **Feed item** and **Publisher excerpt; full article not checked**. The updater does not fetch full articles, bypass paywalls, independently verify claims, translate content, generate expanded summaries, or assign Breaking labels. Previously authored coverage is retained only when its canonical article URL remains in the edition.

Each story records `firstSeen`, the time it first entered an edition. A story carried over keeps its time; a story from an edition published before the field existed counts from that edition's `updatedAt`. The reader marks stories whose `firstSeen` equals the edition's `updatedAt` as **New**. When the browser remembers an earlier visit in `localStorage` (`wb_visit_v1`), the mark moves to the stories that arrived after that visit; the baseline stays fixed for the browser session. The Breaking box appears only while a story is marked as Breaking. Each topic shows how many stories come from each publisher and names a publisher that supplies more than two thirds.

When a feed item carries a picture (`media:content`, `media:thumbnail` or an image enclosure), the updater keeps the widest rendition served over HTTPS from that feed's image hosts, with its credit and description when present. BBC thumbnails are widened from the 240px to the 800px rendition. Stories store these as `image`, `imageCredit` and `imageAlt`; validation accepts HTTPS picture URLs up to 1,000 characters. The reader loads pictures from the publisher's host without a referrer.

### Pictures from article pages

The ARTnews, Al Jazeera, Archaeology Magazine, TechCrunch, SVT Nyheter, The Record, NASA and Universe Today feeds carry no pictures. Inside Climate News has none in its feed or its `og:image`, so its stories go without. These feeds have `pageImages: true`. After the updater selects the edition, it fetches the article page for up to 12 of their stories per refresh, three at a time, and reads the page's `og:image`:

- The request uses the feed's host allowlist, redirect checks and 12-second timeout. The updater drops the query string first; Al Jazeera's `robots.txt` disallows its `traffic_source` parameter.
- The updater reads at most 600 KB and stops at `</head>`. ARTnews pages end their head at about 450 KB.
- The picture must come over HTTPS from the feed's image hosts. File names containing `default`, `placeholder` or `logo` are skipped, because Archaeology Magazine falls back to a house picture. Al Jazeera's 1,920px share image is requested at 800px.
- `og:image:alt` becomes `imageAlt`. Share-image metadata carries no photographer credit, so these stories have no `imageCredit`.
- A story keeps a picture from the previous edition with the same URL, so the updater fetches each article page once while the story stays in the edition. A failed lookup leaves the story without a picture and the next refresh tries again.
- `editorial/status.json` reports `pageImages` with attempts, pictures found and errors. An edition with page pictures that fails validation or the size limit is published without them.

Cost and rate: one refresh makes 32 feed requests plus at most 12 page requests, 44 in all, below the 50 subrequests Workers Free allows per invocation. `scripts/check-topics.mjs` fails if feeds and page requests together exceed 46. Redirects count against that limit too. R2 reads and writes count against the separate limit of 1,000 calls to Cloudflare services. Each publisher receives a handful of page requests three times a day. CPU: parsing the 22 earlier feeds (1,283 KB) took 170.8 ms and the 12 candidate feeds for the new topics (858 KB) 51.9 ms, measured locally on 2026-10-28 (median of five runs, after download). The production refresh already exceeds the 10 ms CPU that Cloudflare documents for Workers Free cron runs and still completes.

Robots and rights: on 2026-10-27 the `robots.txt` files of ARTnews, Al Jazeera and Archaeology Magazine allowed general crawlers on article paths, and on 2026-10-28 so did TechCrunch's and SVT's. TechCrunch blocks named AI crawlers; SVT allows search and retrieval and forbids AI training. NASA and Universe Today allowed general crawlers on article paths on 2026-10-28; The Record's `robots.txt` answered 404, which sets no rules. ARTnews and Al Jazeera block named AI crawlers; DailyTrophetBot makes no AI calls and does not read article text. Publishers set `og:image` for link previews. Daily Trophet shows it the way a link preview does: loaded from the publisher's host, beside the headline and a link to the article, with no stored copy.

### Feeds added (2026-10-28)

Measured with `parseFeed` against the live feeds on 2026-10-28: feed size, items, items inside the topic window, items with a picture in the feed.

| Feed | Topic | Size | Items | In window | Pictures |
|---|---|---|---|---|---|
| Ars Technica AI | AI | 76 KB | 20 | 8 | 8 |
| TechCrunch AI | AI | 18 KB | 20 | 18 | 0, `og:image` on techcrunch.com |
| The Kyiv Independent | War reports | 19 KB | 15 | 15 | 15 |
| Ukrainska Pravda (English) | War reports | 71 KB | 20 | 20 | 20 |
| SVT Nyheter utrikes | Geopolitics | 56 KB | 100 | 30 | 0, `og:image` on svtstatic.se |
| Computer Sweden | Technology | 92 KB | 20 | 14 | 14 |

AllSides has not rated the new publishers, so their profiles say "not rated". The AllSides site answered with a Cloudflare challenge on 2026-10-28, and the project does not work around such checks. For SVT the profile adds the impartiality requirement in the Public Service Act (SFS 2025:986, chapter 2, section 5) with a link to the law's text at riksdagen.se (`notes` in `worker/media.js`). Left out: Sveriges Radio Ekot (about half domestic news, which fits poorly in Geopolitics), Dagens Nyheter and Svenska Dagbladet (paywalled).

### Topics added (2026-10-28)

Five topics came with ten feeds. The window is 48 hours for all five. Counts are items inside 48 hours on 2026-10-28.

| Feed | Topic | In 48 h | Pictures |
|---|---|---|---|
| The Hacker News | Cybersecurity | 24 | in the feed (blogger.googleusercontent.com) |
| The Record | Cybersecurity | 5 | `og:image` on cms.therecord.media |
| NASA news releases | Space | 10 | `og:image` on assets.science.nasa.gov |
| Universe Today | Space | 13 | `og:image` |
| The Guardian health | Health | 14 | in the feed |
| BBC News health | Health | 6 | in the feed |
| KFF Health News | Health | 4 (10 in 7 days) | not checked |
| The Guardian environment | Climate | 12 | in the feed |
| Inside Climate News | Climate | 10 | none |
| SVT Nyheter inrikes | Sweden | 12 | `og:image` on svtstatic.se |

The Guardian environment feed moved to `/uk/environment/rss`; the old address redirects, and each redirect costs a subrequest. Sweden has one publisher, so its topic page names SVT Nyheter as the source of more than two thirds of its stories.

BleepingComputer was added and removed the same day: its feed answered the Worker with HTTP 403 on the first production refresh on 2026-10-28, while it answered 200 from a home connection. The project does not work around such blocks. Left out: Krebs on Security (no item in 48 hours), ESA (none), Spaceflight Now (1), SpaceNews (4), Space.com (982 KB, close to the 1 MB limit), STAT (14 of 20 headlines are STAT+, paywalled), WHO and Folkhälsomyndigheten (no item in 48 hours), Carbon Brief (634 KB for 4 items), and Sveriges Radio Ekot for Sweden (it mixes foreign and domestic news, and Swedish Radio no longer maintains its open API).

### Feeds tested and left out (2026-10-27)

- Live Science archaeology: about 1.15 MB of full article text, above the 1 MB feed limit.
- HistoryExtra: mostly quizzes and podcast episodes. History Today: mostly book reviews.
- New Scientist and Science News archaeology topics: no items in the last seven days.
- Phys.org and ScienceDaily: press-release aggregators without their own reporting.

## Storage and failure handling

- `briefing/current.json`: current public edition.
- `briefing/previous.json`: previous edition for recovery.
- `editorial/status.json`: last refresh result, item count, publisher count, feed failures, and article-page picture lookups.
- `editorial/last-slot.json`: completed scheduled slot.
- `comparison/requests/<URL SHA-256>`: one manual review request per article.

Feeds have fixed publisher allowlists, redirect checks, timeouts, and response-size limits. XML entity declarations are rejected, and HTML is reduced to text. An invalid or insufficient edition leaves the published edition unchanged. Conditional R2 writes prevent a refresh from replacing an edition changed concurrently. A failed feed can be omitted if the remaining feeds meet validation requirements.

Public health information is available at `GET /api/editorial/status`. It shows times and counts only: feed and page-picture errors are counted there, while their messages stay in `editorial/status.json` and the logs. Check both its status and the edition's `updatedAt`; successful source deployment alone does not prove a news refresh succeeded. The reader shows a stale notice after 36 hours. It checks for a newer edition every five minutes while open without interrupting reading.

## Archive

Every stored edition, from the RSS refresh or `PUT /api/briefing`, adds its new stories to `briefing/archive/<YYYY-MM-DD>.json` for its Stockholm day (`worker/archive.js`). A row holds the headline, publisher, url, topic and `firstSeen`, with no excerpt or picture. A day keeps at most 600 rows. Today's edition measured 290 bytes per row, so a full day file is about 170 KB and a year at most about 62 MB. Nothing deletes the files. A failed archive write is logged and the new edition stays published.

`/week` lists the last 7 days with search and a topic filter, rendered on the server. A story still in the edition links to its story page and the others to the original article. The MCP tool `search_archive` searches the same rows. Both read 7 day files per request.

## Manual operations

`BRIEFING_WRITE_TOKEN` is a Cloudflare runtime secret. Send it only to this Worker's protected endpoints in `X-World-Brief-Write-Token`. Never commit it, place it in a URL, log it, or forward it to publishers.

- `POST /api/editorial/refresh`: run an RSS refresh immediately.
- `GET /api/comparison-requests`: read requests for current edition articles.
- `PUT /api/briefing`: publish a fully validated manual edition, with backup of the prior edition.

Anonymous readers can `POST /api/comparison-request` with a current canonical article URL. Repeated requests are idempotent and contain no personal information. The queue is for manual review: RSS refreshes do not process it or promise a future summary. Old requests remain in storage when their articles leave the current edition; the API filters them from the current review list.

Any manually authored expanded summary must cite accessible original sources that were actually read, distinguish allegations and uncertainty, and respect copyright limits. Search metadata alone cannot support a summary. Never infer the contents of an inaccessible paywalled article. Reader deep dives follow the same rules: the reader's own assistant writes them, the task and the `save_deep_dive` tool description state the rules, and the site stores each one for that reader only (see [MCP.md](MCP.md#reader-deep-dives)). Existing publisher profiles are attributed outlet-level assessments, not article-level reliability ratings.

Automatic same-event discovery remains separate: the reader uses cached Bing News RSS results and labels them as unverified discovery metadata. It does not use these results to generate summaries. For feed stories without an editorial query, the search uses up to two names from the headline and excerpt plus one headline word. A candidate headline must contain one of those names and share at least three words with the story, or two words and two names, and it must be dated within three days of the story.

## Cost boundary

This pipeline makes no AI calls and requires no model subscription or inference credits. Workers and R2 usage still counts toward the account's limits. At this refresh frequency and edition size, the updater is intended to fit included usage; that is not a guarantee of a zero bill for the whole account or unlimited reader traffic.
