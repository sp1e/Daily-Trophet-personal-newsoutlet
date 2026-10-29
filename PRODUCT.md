# Daily Trophet

Daily Trophet collects publisher headlines, short RSS excerpts, and links to original articles. Readers can choose one of twelve topics (Technology, Cybersecurity, Science, Space, Health and medicine, Climate and environment, History & Archaeology, AI, Geopolitics, Sweden, War and conflicts, Art and culture), compare publishers, and find alternative sources. A Customise panel below Search and filter sets mode, accent colour (six presets or their own, which the page darkens or lightens to 7:1 contrast), background tone, text size, pictures and animations; the choices stay in the reader's browser and apply on every page. The interface supports English and Swedish; new feed content stays in its source language. Existing authored summaries can remain on matching articles.

Cloudflare refreshes the edition at 07:00, 12:00, and 20:00 Europe/Stockholm. RSS updates do not research full articles, assign Breaking labels, translate text, or generate expanded summaries. Summary requests enter a manual review queue without a promised response time.

The owner selected Stillhet from six clickable design studies. Its design uses Manrope, open spacing, neutral backgrounds, a dark green accent, and topic navigation beside the reading area. The Steve Jobs and Teenage Engineering references guide the hierarchy and clarity of controls.

Preserve original links, publisher-profile methodology, source comparisons, open-source summaries, summary requests, update indicators, language selection, and browser-local read receipts. News editions live in the R2 binding `BUCKET`; interface deployments must preserve them.

A story page offers a deep dive: the reader's own Claude or Codex, connected over MCP, researches open sources on the reader's subscription and saves an account with numbered citations. Only that reader sees it, for 7 days. The site makes no AI calls. The reader key in the browser is the optional account; copying it to another device brings the deep dives along. My deep dives (`/mine`) lists them, and the text stays readable there after the story has left the edition.

This week (`/week`) lists the headlines of the last 7 days' editions with search and a topic filter. It keeps headline, publisher, link and time only, so a reader can find a story that has left the edition. Each such row links to a plain story page (`/article`) with that information and the deep-dive section, so a reader can still ask their assistant for a deep dive for 7 days.

My topics, under Customise, lets a reader hide topics and change their order. The choice lives in the `wb_topics` cookie, so the server draws the topic list and the overview in that order. A hidden topic still opens from a link.

Search covers the current edition's headlines, summaries, and publisher names. Headlines stay in the language the publisher wrote them in; when an edition has both Swedish and English stories, readers can filter by article language. Search and political-profile filters share a disclosure that stays open while either filter is active. Navigation retains language, topic, and search context.

At widths up to 700px, the masthead fits one row and the topics form a strip that scrolls sideways and stays at the top while reading, with a search button at its end. The Breaking box appears only while a story is marked as Breaking. The client collapses it into a native details element; its HTML starts open so readers without JavaScript can access it. The mobile overview title uses 40px type with a 1.08 line height.

Both themes require readable controls and keyboard access. First visits follow the system theme; an explicit choice persists locally where storage is available.

The original Stillhet visual review used a captured edition dated 2026-10-24. That review checked presentation and interaction, not the factual freshness of the news. Keep deployment evidence separate from design-review evidence.

All project documentation and reports use English. Bilingual interface strings and editorial data retain their intended language.
