# News updates

World Brief runs its RSS updater and request queue on Cloudflare Workers and R2. No Sites service or AI provider is required.

## Schedule and sources

The edition refreshes at 07:00, 12:00, and 20:00 Europe/Stockholm. Wrangler schedules the possible UTC hours; the Worker checks Stockholm time before fetching. An R2 slot marker prevents a completed scheduled run from being repeated. Daylight-saving boundaries are covered by tests.

`worker/editorial-feeds.js` lists 14 feeds from BBC News, The Guardian, Ars Technica, Science News, ARTnews, and Al Jazeera. Category labels follow the feed section. General feeds cannot reliably distinguish every topic, and this selection does not provide comprehensive coverage or balanced publisher quotas.

Only items dated within the last 48 hours are eligible. Publisher feed timestamps determine dates. The updater removes duplicate URLs and tracking parameters, prefers specialist categories for duplicates, and selects up to 15 items per category (105 total). A refresh requires at least seven valid items from at least three publishers. Missing categories and failed feeds are disclosed in the edition's source note.

Headlines and excerpts remain in their source language. Excerpts are limited to 40 words. Entries are labelled **Feed item** and **Publisher excerpt; full article not checked**. The updater does not fetch full articles, bypass paywalls, independently verify claims, translate content, generate expanded summaries, or assign Breaking labels. Previously authored coverage is retained only when its canonical article URL remains in the edition.

When a feed item carries a picture (`media:content`, `media:thumbnail` or an image enclosure), the updater keeps the widest rendition served over HTTPS from that feed's image hosts, with its credit and description when present. BBC thumbnails are widened from the 240px to the 800px rendition. Stories store these as `image`, `imageCredit` and `imageAlt`; validation accepts HTTPS picture URLs up to 1,000 characters. The ARTnews and Al Jazeera feeds carry no pictures. The reader loads pictures from the publisher's host without a referrer.

## Storage and failure handling

- `briefing/current.json`: current public edition.
- `briefing/previous.json`: previous edition for recovery.
- `editorial/status.json`: last refresh result, item count, publisher count, and feed failures.
- `editorial/last-slot.json`: completed scheduled slot.
- `comparison/requests/<URL SHA-256>`: one manual review request per article.

Feeds have fixed publisher allowlists, redirect checks, timeouts, and response-size limits. XML entity declarations are rejected, and HTML is reduced to text. An invalid or insufficient edition leaves the published edition unchanged. Conditional R2 writes prevent a refresh from replacing an edition changed concurrently. A failed feed can be omitted if the remaining feeds meet validation requirements.

Public health information is available at `GET /api/editorial/status`. Check both its status and the edition's `updatedAt`; successful source deployment alone does not prove a news refresh succeeded. The reader shows a stale notice after 36 hours. It checks for a newer edition every five minutes while open without interrupting reading.

## Manual operations

`BRIEFING_WRITE_TOKEN` is a Cloudflare runtime secret. Send it only to this Worker's protected endpoints in `X-World-Brief-Write-Token`. Never commit it, place it in a URL, log it, or forward it to publishers.

- `POST /api/editorial/refresh`: run an RSS refresh immediately.
- `GET /api/comparison-requests`: read requests for current edition articles.
- `PUT /api/briefing`: publish a fully validated manual edition, with backup of the prior edition.

Anonymous readers can `POST /api/comparison-request` with a current canonical article URL. Repeated requests are idempotent and contain no personal information. The queue is for manual review: RSS refreshes do not process it or promise a future summary. Old requests remain in storage when their articles leave the current edition; the API filters them from the current review list.

Any manually authored expanded summary must cite accessible original sources that were actually read, distinguish allegations and uncertainty, and respect copyright limits. Search metadata alone cannot support a summary. Never infer the contents of an inaccessible paywalled article. Existing publisher profiles are attributed outlet-level assessments, not article-level reliability ratings.

Automatic same-event discovery remains separate: the reader uses cached Bing News RSS results and labels them as unverified discovery metadata. It does not use these results to generate summaries.

## Cost boundary

This pipeline makes no AI calls and requires no model subscription or inference credits. Workers and R2 usage still counts toward the account's limits. At this refresh frequency and edition size, the updater is intended to fit included usage; that is not a guarantee of a zero bill for the whole account or unlimited reader traffic.
