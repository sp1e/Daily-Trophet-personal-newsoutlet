---
name: "Daily Trophet / Stillhet"
description: "News reading with Manrope, neutral surfaces, and a green accent."
colors:
  bg: "#f7f8f7"
  surface: "#fff"
  ink: "#191b1b"
  soft: "#545a5a"
  summary: "#414a46"
  accent: "#144d38"
  line: "#c9cecd"
  muted: "#e8ece9"
  focus: "#006cce"
  on-accent: "#fff"
  notice-bg: "#e8ece9"
  selection: "#c8dfd1"
  verified: "#144d38"
  bg-dark: "#141817"
  surface-dark: "#202622"
  ink-dark: "#f0f2ee"
  soft-dark: "#abb7b0"
  summary-dark: "#cdd5cf"
  accent-dark: "#b9e1ca"
  line-dark: "#4b5750"
  muted-dark: "#2b3830"
  focus-dark: "#9bcaff"
  on-accent-dark: "#10251c"
  notice-bg-dark: "#2b3830"
  selection-dark: "#385346"
  verified-dark: "#b9e1ca"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(48px,5.5vw,76px)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-.04em"
  display-mobile:
    fontFamily: "Manrope, sans-serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-.04em"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(32px,3.1vw,43px)"
    fontWeight: 600
    lineHeight: 1.13
    letterSpacing: "-.035em"
  title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-.035em"
  reader-headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(36px,4.2vw,58px)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-.035em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  control: "4px"
  tag: "3px"
  circle: "50%"
spacing:
  compact: "8px"
  control: "16px"
  section: "26px"
  grid-narrow: "28px"
  grid-wide: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
  input-search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 10px"
  nav-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.control}"
    padding: "8px 10px"
  media-tag:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.soft}"
    rounded: "{rounded.tag}"
    padding: "3px 7px"
  story:
    textColor: "{colors.ink}"
  filter-disclosure:
    textColor: "{colors.accent}"
---

# Design System: Daily Trophet / Stillhet

## Overview

The owner selected Stillhet from six clickable studies. Use Manrope, neutral surfaces, and a green accent to distinguish stories, source context, and reading controls. Establish hierarchy through type size and spacing; divide content with thin rules.

This specification describes `worker/stillhet.js`, `worker/theme.js`, `worker/view.js`, `worker/article.js`, and `worker/client.js`. The selected study is a direction reference. This document alone does not verify deployment.

## Colors

Frontmatter defines light colors and their `-dark` counterparts. CSS switches values under the same semantic variable names.

Use `accent` for the selected topic, reading links, and verified-source status; pair filled controls with `on-accent`. `focus` supplies the blue keyboard outline. `bg` is the page ground and `surface` the input background. Use `ink` for primary text, `soft` for metadata, and `summary` for summaries. `line` separates content, `muted` groups disclosures and publisher profiles, `notice-bg` marks edition status, and `selection` colors selected text.

## Typography

Manrope is embedded under its font license in `worker/styles.js`, with a sans-serif fallback. Headlines use weight 600, negative letter spacing, and balanced wrapping.

- Overview: the `display` token on desktop; 40px/1.08 at widths up to 700px, including the narrowest breakpoint.
- Lead headline: the `headline` token; 35px up to 700px and 32px up to 370px.
- Supporting headline: 24px on desktop and 25px on mobile.
- Article headline: the `reader-headline` token; 36px up to 700px and 33px up to 370px.
- Body: 15px/1.7. Overview summaries use line height 1.8; lead and mobile summaries use 16px, at 1.7 line height on mobile. Article introductions use 20px/1.85, or 19px/1.85 on mobile. Longer summaries have a 70ch maximum width.
- Metadata and controls: 12px labels, 13px on mobile; publisher names use weight 650. Dates and counts use tabular numerals. A story's language, source-type and access notes share one line, separated by a middle dot.

Keep source context after the headline. Distinguish headlines, summaries, and metadata through size and spacing.

## Layout

The centered page has a 1440px maximum width and 52px side padding. Padding decreases to 30px at 1100px, 22px at 700px, and 16px at 370px.

The overview pairs a 195px topic rail with a flexible reading area, separated by 66px. At 1100px these become 175px and 35px. Lead and supporting columns use a 1.5:1 ratio and a 48px gap. At 850px the lead stacks above two supporting stories; at 700px the content uses one column. Above 700px the topic rail stays in view while the page scrolls. A topic page shows every article in the topic: the lead, two supporting stories and the rest in the lower grid.

At widths up to 700px the masthead fits one row: the theme button shows only its icon and the language links show SV and EN, while their accessible names stay Svenska and English. The topics become a strip that scrolls sideways and sticks to the top of the viewport while the reader scrolls. The client scrolls the active topic into view, and a search button at the end of the strip opens the search disclosure and focuses its field. The strip works without JavaScript. On the article and connect pages the masthead back link moves to a navigation row under the masthead, so those headers also fit one row. The client collapses Breaking at widths up to 700px and opens it above that breakpoint; it arrives open in HTML.

The article reader uses a 1.6:1 ratio, a source column at least 280px wide, and a 72px gap. At 850px comparisons move below the article, with sources in two columns; at 700px sources use one column.

## Surfaces and motion

Use thin borders, background tones, and spacing without box shadows. The focus outline is 2px with a 4px offset. Topic links and filter buttons change colour over 0.15 s. When the reader allows motion, moving between topics uses a cross-document view transition that slides the selected topic to its new place. Anchor scrolling is smooth unless the reader requests reduced motion.

Each page title has a topic emblem from `worker/emblems.js`: a line drawing in the ink, soft, line and accent tokens. A topic emblem plays once, ends within 4.5 seconds and rests on its final frame. Pointing at a finished emblem plays it again. The overview globe has twelve meridians and five parallels on a 23.4° axis; it turns once every 16 s and a satellite circles it every 7 s, without end. The globe sits in a pause button (`aria-pressed`) to meet WCAG 2.2.2. The masthead mark is a smaller globe from the same drawing, eight meridians turning every 16 s and a green satellite every 7 s, beside the Manrope wordmark at weight 500. The pause button stops both globes and stores the choice in `wb_motion_v1`, so article pages keep it. With reduced motion every emblem shows a still frame that fades in over 0.6 s. New emblems use the shared `line`, `node`, `pulse` and `ping` helpers and keep the same time limit.

Controls and fields use 4px corners; publisher tags use 3px corners. The masthead globe and unread indicators are circular. Articles sit on the page background with dividing rules.

## Components

The original-article link uses a filled accent background. Secondary article actions use a transparent background and thin border. Both have a minimum height of 46px and padding of 10px 16px. Filter buttons have a 44px minimum height and switch to accent/on-accent on hover. Disabled buttons use soft/muted colors and a waiting cursor.

Publisher-profile tags use 3px 7px padding inside a disclosure summary with a minimum 44px target. The expanded profile uses a tinted background and 15px 17px padding. Keep methodology and assessment scope beside the profile.

Stories contain a headline, topic and article type, summary, publisher, date, and reading links. Supporting stories use dividing rules and 26px spacing. Other lists use 25px vertical padding and a bottom rule. Source comparisons use a left border on wide screens and a top border when stacked.

A story with a publisher picture loads it from that feed's own image host, lazily and without a referrer. The lead has a 3:2 picture with its credit. Lower-grid stories have a 16:9 picture above the headline. Supporting and section stories have a 128px 4:3 thumbnail beside the headline; on mobile it is 96px and the lower grid uses it too. A headline beside a thumbnail is its own block, so every line keeps the same width. The client removes a picture that fails to load. Topic pages hide the topic label on cards and keep the section heading for screen readers only. The footer links the publishers in the current edition.

Search and profile inputs use surface/ink/line colors, 4px corners, at least 44px height, and 9px 10px padding. Their text is 12px on desktop and 16px on mobile. The filter disclosure starts closed and opens when a search or profile filter is active. GET forms retain language and topic; language and topic links retain search and profile filters.

Topic links use 13px text, at least 44px height, and 8px 10px padding. The active topic uses accent/on-accent and weight 600. Other links use muted/ink on hover. Mobile topic links keep 13px text and 8px 10px padding on one line in the strip; the strip fades out at its right edge.

The theme button combines text with an inline day/night SVG and has a minimum height of 44px. On mobile it shows only the icon at 44 by 44px; its label names the action. `aria-pressed` indicates dark mode. The client follows system preference until the reader chooses a theme and stores explicit choices in `wb_theme_v1` where possible. Without JavaScript, the button stays hidden and the base theme is light.

The connect page (`/connect`) uses the article reader's headline and introduction sizes in a single 760px column. The server address sits in a muted code box with a copy button that appears only when the clipboard is available. Sections are divided by rules. The footer of every page links to it; footer links are underlined in the line colour and have a 44px target.

The deep-dive section follows the open-source summary and reuses its rule, heading and status styles. Its primary link uses the accent fill and the copy button the outlined style. A saved deep dive sits under a dashed rule with a 12px soft label, a 23px heading, 18px paragraphs (17px on phones) and accent `[n]` links to a numbered source list. The task text appears in a muted pre block after a click.

Breaking, search, publisher profiles, and methodology use native details/summary with visible state indicators and at least 44px targets. Breaking precedes the lead story and remains visible across filters.

## Maintenance rules

Preserve Manrope and the current heading hierarchy. Use semantic colors in both themes. Keep Breaking open in server HTML. Retain source-methodology qualifiers beside disclosures.

Keep the overview's flat article layout. The mobile overview heading is 40px; do not restore the former 54px size. Publisher political profiles describe outlets and must not imply article reliability.
