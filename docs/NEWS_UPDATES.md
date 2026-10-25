# World Brief daily update

The owner has requested public readership. Keep the Site public, with anonymous read access and an authenticated update endpoint. Latest edition: `briefing/current.json` in its platform R2 binding. The previous successful payload is retained as `briefing/previous.json`. Routine editions write JSON data only; do not rebuild or republish source. Source changes for the interface are a separate owner-authorised operation.

## Five daily updates — 00:00, 07:00, 12:00, 16:00, 20:00 Europe/Stockholm

1. Read this linked Site through Sites `get_site`. Verify active, published, owned by the user and public. Do not change its audience during routine refreshes. Obtain current live URL and supported `siwc_bypass_bearer_token`. Never disclose or write this credential to disk. Stop if ownership or supported writer authorization cannot be verified.
2. GET `/api/briefing` before research (public read; supported service access may also be supplied). Save its full response temporarily as the rollback payload (no credential). Every run researches fresh developments, even when an edition already exists on the same date. Do not skip later runs just because today's date or target article count is present. Retain existing canonical URLs for unchanged stories; remove outdated items thoughtfully and add newly verified reporting.
3. Research reporting published in the last 48 hours. Target **at least 10 distinct articles in each of the seven categories, normally 70–105 total**, with a maximum of 120 total enforced by the API. Prioritise significant reporting and breadth, not filler. Do not duplicate URLs or repeat substantially the same event across categories. Each category should normally draw on at least two publishers; aim for three when practical. Keep any single publisher below 40% of the full edition where source access permits. Seek a varied regional mix and multiple editorial perspectives without treating political ratings as quality scores.

### Source selection

Start with BBC News, The New York Times, Al Jazeera, Reuters and AP. Use reputable specialist sources to deepen each section:

| Category | Additional sources to consider |
| --- | --- |
| Technology | Financial Times, Bloomberg, The Verge, Ars Technica, Wired, The Guardian |
| Science | Science, Nature, Scientific American, New Scientist, BBC Science Focus; verify technical findings with accessible papers, NASA, ESA and university releases |
| AI | Financial Times, MIT Technology Review, Ars Technica, Wired, The Guardian; verify product and research claims with original announcements or papers |
| Geopolitics | Financial Times, The Economist, Politico, Le Monde, Deutsche Welle, The Guardian |
| War reports | Reuters, AP, BBC, Al Jazeera; add reputable local reporting and UN/humanitarian sources for corroboration |
| Art | The Art Newspaper, ARTnews, ArtReview, Hyperallergic, The Guardian; distinguish reporting from criticism |
| History & Archaeology | Smithsonian Magazine, Archaeology (Archaeological Institute of America), History Today, BBC History, The Guardian; corroborate discoveries using Antiquity, museum/heritage bodies, universities and original studies. Include historical scholarship, archives, heritage and archaeology across regions; distinguish evidence from interpretation and do not equate a new report with a discovery made that day. |

Use trusted retrieved content and verified original publisher HTTPS links. Never invent dates, URLs, facts or images. Do not bypass robots restrictions, paywalls or access controls. Omit inaccessible articles. A genuinely public publisher excerpt may support a narrowly worded entry only if its verification limit is explicitly labelled `access: "public-excerpt"`. Do not present a search snippet as full article verification. Read original pages to verify dates; distinguish publication from later updates. Identify institutional releases using `sourceKind: "institution"` and retain limitations on preliminary, animal or cell research. Label reviews, opinion and analysis. Attribute war and legal allegations, distinguish competing claims and independent confirmation.

If verified recent coverage is insufficient, publish fewer entries in that category and explain the shortfall; never fabricate filler or silently broaden the time window. Older background can be included only when clearly labelled in both summaries, with its actual publication date, and separately explained in the source note. Respect all retrieval copyright and summarisation limits across both languages combined.

### Bilingual payload

4. Prepare JSON:
   - `edition`: current YYYY-MM-DD in Europe/Stockholm.
   - `updatedAt`: current ISO timestamp.
   - `sourceNote` and `sourceNoteSv`: concise English/Swedish source-access and coverage limitations.
   - `stories`: normally 70–105 entries (API permits 7–120 for exceptional shortages).
   - Each story: `category` exactly Technology, Science, AI, Geopolitics, War reports, Art or History & Archaeology; `title` and `summary` in English; `sv: { "title": "…", "summary": "…" }` in natural Swedish; `source`; verified `url`; actual publisher `date` YYYY-MM-DD; `type` Reporting, Analysis, Opinion, Review, Feature or Roundup.
   - Optional: `access` and `accessSv`; `sourceKind: "institution"`.

Use short original summaries, ordinarily one or two sentences. Translate every story and the access note, keeping facts, numbers, attribution and uncertainty identical. The language control changes the interface and editorial summaries, not the external publishers' articles. Put the lead and two other important stories first. Validate count per category, uniqueness, all fields, source dates and both language versions before writing.

### Political media profiles

The interface reads publisher profiles from committed `worker/media.js`. Profiles reproduce attributed AllSides ratings, linked to the original assessment and methodology, verified on 2026-10-09. It states that these are US political-scale assessments of outlet coverage, not Swedish party affiliations, article-level judgements or factual reliability scores. AP's rating specifically applies only to US political news. Low/initial assessor confidence is disclosed. Unrated specialist and institutional sources display "Not rated" / "Ej bedömd".

Do not guess ratings, assign an outlet's label to the article's claims, or add self-invented political metadata to an edition. Use exactly consistent publisher names so registered profiles match. Daily JSON refreshes retain these profiles automatically. Changes to ratings need fresh verification and an explicitly authorised source change; no republish is needed for ordinary article refreshes.

### Authenticated write and readback

5. PUT the complete validated JSON to `/api/briefing`. For this Site only, send the credential returned by `get_site` in both `OAI-Sites-Authorization: Bearer …` and `X-World-Brief-Write-Token: …`. Dispatch consumes the platform header; the Worker independently checks the writer header against the secret runtime setting `BRIEFING_WRITE_TOKEN`. The owner configured that setting to the supported Site service credential at public launch. Anonymous or incorrect-token PUT requests return 403 before storage access. Never disclose, persist, place in source/browser code, or send this credential to research sources. If a future supported credential no longer matches (403), preserve the current edition and report that the owner must reconfigure the runtime secret; do not weaken authorization or rotate settings during a routine run. This is a shared public edition. No connected workspace apps are needed.
6. GET `/api/briefing` with the same service access. Verify exact payload equality, including edition, updatedAt, count, English, Swedish and every story. Retry a transient failure at most once with the same payload. Never claim success without readback. On research or validation failure leave current data alone. On failed or mismatched write readback, restore the captured previous valid payload if needed, verify it and report failure. If restoration fails, report that explicitly.

The API validates the entire payload before writing and backs up the prior value before replacing current data. Repeating an identical payload is idempotent. The UI escapes content and displays a stale notice after 36 hours. Language preference is remembered in a device cookie; default is Swedish. Category lists use native expandable sections and work without JavaScript.

## Interface design

The owner selected the **Tidningen / Newspaper** design: warm paper, a restrained italic masthead, large serif headlines, terracotta accents and editorial columns. The refined layout gives reporting the lead position without decorative stock graphics; methodology and access notes remain available in native disclosures. Supporting controls and metadata use a quiet sans-serif rhythm. The production UI retains all articles and the original JSON contract. Navigation order is Teknik, Vetenskap, Historia & Arkeologi, AI, Geopolitik, Krig och konflikter, Konst och kultur. Stable topic IDs are Technology=0, Science=1, AI=2, Geopolitics=3, War reports=4, Art=6 and History & Archaeology=7. Topic 5 is retired and falls back to the full overview. Links preserve language and work without JavaScript. Gaming is excluded from all new editions; do not retain its articles or reintroduce its category.

## Read state and political filters

Unread status is browser-local, keyed by the canonical original article URL. A terracotta dot appears beside a category while any current article in it has not been opened. Opening a headline/original link marks only that article read; opening a category does not mark its stories read. All stories start unread on first use. Language changes and normal edition refreshes retain read state; a newly added URL is unread. Filtering does not clear unread indicators, which reflect the full current edition. A storage event updates other tabs.

The political selector filters committed publisher-level AllSides ratings with `?leaning=left`, `lean-left`, `center`, `lean-right`, `right`, or `unknown`. It preserves topic and language. Unrated sources remain unknown. AP has only a US-politics-specific rating, so its reporting is left unclassified for the filter rather than applying that rating globally. No article-level political leaning is inferred.

## Breaking News

Every refresh evaluates a strict editorial top section for newly verified developments with broad national (especially Sweden) or global significance: major security emergencies, war escalation or ceasefire, consequential elections or government changes, major economic/public-service disruption, or exceptional international developments. This is not a quota or generic popularity feed. Prefer corroboration from two independent reputable sources for disputed high-impact claims. Do not imply continuous real-time monitoring: selections are checked at scheduled updates.

Use at most three current stories with `breaking: true`, `breakingUntil` ISO timestamp (normally 6–12 hours, never more than 24 hours after the development), and short factual editorial notes in `breakingReason` / `breakingReasonSv`. These notes document selection internally and are not rendered as public filler. Do not explain the obvious significance of established institutions or awards (for example, why the Nobel Prize matters); headlines and summaries should report the concrete development. The flags are optional and API validation requires expiry plus both reasons when true. Include the story in its ordinary category as well, with one canonical URL. Expired flags disappear automatically and are not renewed unless there is a new substantive verified development. If nothing qualifies, show the honest empty state; never make routine news urgent to fill the section. Breaking stories are visible across all topic/political filters and use the same read receipt as their normal story.

While a page is open, the browser checks `/api/briefing` every five minutes and on returning to the tab. New URLs update category unread dots and reveal a link to load the new edition; the page does not jump or reload during reading. Expired Breaking items are hidden during these checks.

The political filter sits beside the masthead on desktop and below it on mobile. Explanatory filter guidance is available in a native disclosure. Narrow screens use one article column, full-width filter controls with 16px select text, and generous touch targets. Keep vertical document scrolling enabled.

## Same-event comparisons and open-source reading

Headlines now open `/article?url=<canonical-original-url>&lang=sv|en`. The publisher link remains available. Unread receipts still use the unchanged original URL. The article view automatically GETs `/api/compare?url=...`; only URLs in the current edition are accepted. The server reads public Bing News RSS for English and Swedish discovery, matches named events/headline terms within three days, filters known publisher domains and returns one entry per alternative outlet (up to 40). It does not fetch arbitrary visitor URLs. Search metadata is labelled automatic, original publication dates are not inferred from index timestamps, and these hits never ground a summary. A one-hour cache and five-minute minimum for explicit refresh limit repeated searches. Search failures retain editorial alternatives and show an honest status. Sources with no committed political assessment stay unrated. Comparisons ignore the overview's political filter so all available perspectives are visible.

Each story may carry optional `coverage`:

```json
{
  "query": "specific event and named participants",
  "requiredTerms": ["distinctive name", "event term"],
  "sources": [
    {"source":"AP","url":"https://original-publisher/article","title":"Short original headline","date":"2026-10-09","type":"Reporting","access":"open"}
  ],
  "openSummary": {
    "en":"Original English account of this event based on the listed open sources.",
    "sv":"Egen svensk sammanfattning av händelsen med samma fakta.",
    "sourceUrls":["https://original-publisher/article"]
  }
}
```

Only use real, verified publisher URLs in actual data. `coverage.query` is 1–350 characters, `requiredTerms` has 1–8 nonempty event terms (max100 characters each), and `sources` has 0–40 distinct URLs with actual dates, type labels and access `open`, `paywall` or `unchecked`. Use consistent publisher names. Never describe different events about the same person/company/country as the same event. Retain existing coverage for unchanged stories when still accurate. Keep total UTF-8 JSON below500000 bytes; alternatives are metadata on a story, not extra briefing stories.

At every news update, seek additional publishers covering the same event, with widest feasible editorial/regional diversity. Read accessible originals to confirm the specific event, article date and access. Do not mark RSS results as verified or open without reading the actual original. Prioritise demand first, then lead stories and remaining coverage, and disclose unavailable coverage. Anonymous readers can POST a current canonical URL to `/api/comparison-request` using the “Originalet låst?” or fuller-summary button. This saves one idempotent request per article, without personal data. GET `/api/comparison-requests` with the same supported writer headers as the briefing PUT; this owner-only route returns requests for current stories. Prioritise requested stories lacking a suitable open summary. No routine rebuild or republication is needed.

`openSummary` is an independently written account of the event from **other, actually read, open original news sources**. All cited `sourceUrls` must occur in `coverage.sources` with `access:"open"`, and differ from the story's original URL. Never infer the content of an inaccessible paywalled article. Seek substantial coverage: normally80–200 words per language when verified material and combined copyright budgets support it; use shorter text or omit it if they do not. Preserve attribution, disagreement, preliminary findings and legal/war uncertainty. Include only claims supported by cited open sources; clearly label opinion/reviews in alternatives. Apply retrieval word limits across both languages, base briefing summaries and coverage titles together. No full article reproduction or paywall bypass. Original publisher access can vary by location/session; show “Open when checked,” not an unconditional no-paywall guarantee.

The feature cannot inspect a paywall that appears inside another publisher's tab. Readers report it with “Originalet låst?”. Existing open-source summaries are displayed immediately. Missing ones are honestly labelled and requests are queued for the next scheduled research update. Automatic discovery is live/cached, while authored expanded summaries are editorial data updated by the research task. Do not claim instant model-generated synthesis or exhaustive internet coverage.

## Light and night mode

The overview and article view share a theme toggle in the utility bar, labelled in the active language. First visits follow `prefers-color-scheme`; an explicit light/dark choice is stored locally as `wb_theme_v1`, shared across tabs, languages and article navigation. The initial preference is applied in the head before first paint. Theme changes never touch the briefing data or read receipts. Restricted browser storage still permits toggling for the current page.
