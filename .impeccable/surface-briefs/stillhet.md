# Stillhet: news overview and article reader

Mode: Read. Code-led implementation. The approved study provides direction rather than a pixel-perfect production specification.

Use Manrope, light #f7f8f7 and dark #141817 backgrounds, a forest-green accent, and a 195px topic rail beside the reading area. The overview has a two-line title, a lead story, and a supporting column. Source context follows headlines. Publisher pictures appear when a feed provides them; a story without one keeps the text layout. Each page title carries a topic line drawing that plays once.

At widths up to 700px, the client collapses Topics and Breaking into native details; both remain open without JavaScript. Topic links wrap inside the open control. The overview title uses 40px/1.08. Search starts closed and opens for an active search or profile filter. Navigation preserves language and topic. The reader uses a separate comparison column that stacks below the article on narrower screens.

The owner requested six clickable designs inspired by Steve Jobs and Teenage Engineering, selected Stillhet, and authorized continuation. Preserve product behavior and editorial qualifiers. Do not introduce factual news claims through design work.

Implementation: worker/view.js, worker/article.js, worker/stillhet.js, worker/theme.js, with licensed Manrope embedded in worker/styles.js.

Original review evidence includes overview and article captures in both themes at desktop 1440px, mobile 390px, and an actual browser width of approximately 1265px. A mechanical detector reported no findings. The final review prompted a mobile reading-order fix; the follow-up verdict approved that bounded fix. It was not a new full review or deployment verification. Final tokens are in DESIGN.md and .impeccable/design.json.
