# Stillhet: nyhetsöversikt och artikel

Mode: Read. Code-led implementation. The approved six-study prototype is a direction reference, not a pixel-perfect production comp.

Selected direction: quiet Manrope typography; light #f7f8f7 and dark #141817 grounds; forest-green accent; a 195px topic rail beside a broad reading surface; two-line overview title; lead story plus supporting column; source context below headlines; no images required. På mobil (högst 700px) stänger klienten ämnesval och Breaking i native details; utan JavaScript förblir båda öppna. Ämneslänkarna radbryts när kontrollen öppnas. Översiktsrubriken är 40px/1.08. Sök/filter börjar stängd och öppnas vid aktiv sökning eller medieprofil. Sökningen behåller språk och ämne. The article reader extends the same system with a separate comparison column, stacked below the article on narrower screens.

User request: six different clickable designs inspired by Steve Jobs and Teenage Engineering. Confirmed choice: Stillhet. Follow-up: forts. Maintain current product behavior and editorial qualifiers. No new fact claims.

Implementation: worker/view.js, worker/article.js, worker/stillhet.js, worker/theme.js; embedded licensed Manrope in worker/styles.js. The existing Worker, storage identity and scheduled updates are retained.

Evidence: screenshots final-home and final-reader in light/dark at desktop 1440, mobile 390 and actual browser width approximately 1265. No raster assets ship in the interface. One mechanical detector pass returned no findings.

Slutgranskning: stillhet-finish-review.md följdes av en fix för mobilens första läsordning. stillhet-verdict.md anger ship för den avgränsade fixen, inte en ny fullständig granskning eller produktionsdriftsättning. Slutliga designtoken finns i DESIGN.md och .impeccable/design.json.
