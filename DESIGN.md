---
name: "World Brief / Stillhet"
description: "Nyhetsläsning med Manrope, neutrala ytor och grön accent."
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

# Design System: World Brief / Stillhet

## Overview

**Creative North Star: "Stillhet"**

Simon valde Stillhet bland sex klickbara studier. Den färdiga lokala implementationen använder Manrope, neutrala ytor och grön accent för att göra nyheter, källor och läsreglage lätta att skilja åt. Luft och storlek ger rubrikerna rang; tunna linjer delar innehållet.

Det här dokumentet beskriver koden i worker/stillhet.js, worker/theme.js, worker/view.js, worker/article.js och worker/client.js. Den valda studien anger riktning, inte en pixelmall. Dokumentationen bekräftar ingen produktionsdriftsättning.

**Key Characteristics:**

- Manrope i rubriker, brödtext och reglage.
- Neutrala ljusa och mörka teman med grön accent.
- Platta artikelytor, tunna avdelare och utfällbara fördjupningar.

## Colors

Paletten använder neutrala grågröna ytor och en grön accent. Frontmatter anger ljusvärdena samt mörka motsvarigheter med suffixet -dark; CSS byter värdena under samma semantiska variabelnamn.

### Primary

Accentgrönt markerar valt ämne, läslänkar och verifierad källstatus. On-accent ger textfärgen på fyllda reglage. Focus används för den blå tangentbordsmarkeringen och har en egen ljusare mörkvariant.

### Neutral

Bg är sidans grund, surface används i inmatningsfält, ink i rubriker och huvudsaklig text. Soft bär metadata och hjälpinformation, summary sammanfattningar. Line delar innehåll. Muted samlar medieprofiler och fördjupningar; notice-bg markerar utgåvestatus. Selection styr markerad text.

**The Semantic Theme Rule.** Byt tema via semantiska färgvariabler så att text, linjer och reglage följer samma val.

## Typography

**Display Font:** Manrope med sans-serif som reserv.
**Body Font:** Manrope med sans-serif som reserv.

Projektet bäddar in licensierad Manrope i worker/styles.js. Rubriker använder vikt 600, negativ teckenmellanrum och balanserad radbrytning. Inga separata dekorativa display- eller monospacefamiljer ingår.

### Hierarchy

- **Display:** översiktsrubriken använder display; på mobil gäller display-mobile även under den smalaste brytpunkten.
- **Headline:** huvudartikeln i översikten använder headline. Vid högst 700px blir storleken 35px, vid högst 370px 32px.
- **Title:** stödartiklar använder title; mobilstorleken är 25px.
- **Reader headline:** artikelsidans rubrik använder reader-headline; vid högst 700px 36px och vid högst 370px 33px.
- **Body:** grundtext använder body. Översiktens sammanfattningar har radavstånd 1.8; huvudartikeln och mobilens sammanfattningar använder 16px. Läsarsidans ingress använder 20px/1.85, på mobil 19px/1.85. Längre sammanfattningar begränsas till 70ch.
- **Label:** metadata, språkval och medieprofil använder label. Källnamn får vikt 650. Tabellsiffror används för datum och antal.

**The Reading Hierarchy Rule.** Skilj rubrik, sammanfattning och källuppgift med typstorlek och avstånd; behåll källkontexten efter rubriken.

## Layout

Sidan har en centrerad behållare med maxbredd 1440px och 52px sidutrymme. Vid högst 1100px minskar sidutrymmet till 30px, vid 700px till 22px och vid 370px till 16px. Avstånden är situationsbundna; spacing i frontmatter samlar återkommande värden utan att införa en ny skala.

Översikten har en 195px ämneskolumn och en flexibel huvudkolumn med 66px mellanrum. Vid högst 1100px gäller 175px och 35px. Huvudnyheten och stödspalten delar läsytan i proportionen 1.5:1 med 48px mellanrum. Vid högst 850px staplas huvudnyheten över två stödartiklar; vid högst 700px blir innehållet en kolumn.

På mobil ligger ämnesval och sök/filter före översiktsrubriken. Ämnen och Breaking använder native details som klienten stänger vid högst 700px och öppnar över brytpunkten. HTML levererar dem öppna, så innehållet finns tillgängligt utan JavaScript. Användaren kan öppna dem med tangentbord eller pekdon. Byte över brytpunkten återställer deras öppna/stängda läge.

Artikelläsaren använder proportionen 1.6:1, minst 280px för källspalten och 72px mellanrum. Vid högst 850px hamnar jämförelsen under artikeln; källistan visar då två kolumner, och en vid högst 700px.

## Elevation & Depth

Stillhet använder inga boxskuggor. Tunna kantlinjer, bakgrundstoner och avstånd skiljer ytor. Fokusmarkeringen är en 2px kontur med 4px avstånd. Ingen övergångsanimation ingår i komponenterna; dokumentet använder mjuk ankarscrollning och stänger av den när användaren begär minskad rörelse.

**The Flat Surface Rule.** Använd avdelare och tonade fördjupningar för den befintliga artikelhierarkin.

## Shapes

Reglage, fält och fördjupningar har lätt rundade hörn enligt control. Medieprofilens etikett använder tag. Logotypens ring och olästmarkeringar är cirklar. Artiklar ligger direkt på sidans grund och skiljs åt med linjer; de har ingen omslutande kortram.

## Components

### Buttons

Originalartikeln får en fylld accentlänk. Sekundära artikelåtgärder använder transparent bakgrund och en tunn kantlinje. Båda har minst 46px höjd och 10px 16px utfyllnad. Filterknappen har minst 44px höjd; vid hover byter den till accentbakgrund och on-accent-text. Global focus-visible gäller. Inaktiva knappar använder soft och muted samt väntemarkör.

### Chips

Medieprofilen använder en liten neutral etikett med 3px 7px utfyllnad. Etiketten ingår i en details-sammanfattning med minst 44px träffyta. Profilens fördjupning har tonad bakgrund och 15px 17px utfyllnad. Behåll metodförbehåll och omfattning för bedömningen.

### Cards / Containers

Nyhetsartikeln består av rubrik, ämne och artikeltyp, sammanfattning, källa, datum och läslänkar. Stödartiklar skiljs med linjer och 26px avstånd. Övriga nyhetslistor använder 25px vertikal utfyllnad och bottenlinje. Källjämförelsen får en vänsterlinje på bred skärm och topplinje när den staplas.

### Inputs / Fields

Sökfält och medieprofilval använder surface, ink, line och control. Höjden är minst 44px och utfyllnaden 9px 10px. Texten är 12px på bred skärm och 16px på mobil. Filterkontrollen är stängd från början och öppnas när sökning eller medieprofil är aktiv. GET-formuläret behåller språk och valt ämne. Språk- och ämneslänkar behåller sökning och medieprofil.

### Navigation

Ämneslänkar använder 13px text, minst 44px höjd och 8px 10px utfyllnad. Valt ämne har accentbakgrund, on-accent-text och vikt 600. Övriga länkar får muted och ink vid hover. På mobil använder länkarna 12px text och 8px utfyllnad och radbryts i den öppnade ämneskontrollen.

### Theme control

Temaknappen visar text och inline-SVG för dag- eller nattläge. Knappen har minst 44px höjd och aria-pressed anger aktuellt mörkt läge. Klienten läser systempreferensen när inget uttryckligt val finns, sparar valet i wb_theme_v1 när lokal lagring fungerar och följer systemändringar tills användaren väljer själv. Utan JavaScript visas inte knappen och grundtemat är ljust.

### Disclosures

Ämnen, Breaking, sök/filter, medieprofiler och metodnoter använder details/summary. Öppet och stängt läge har synlig indikering. Sammanfattningskontrollerna har minst 44px träffyta. Breaking ligger före huvudnyheten i översikten och visas oberoende av filter.

## Do's and Don'ts

### Do:

- **Do** använd Manrope och den befintliga rubrikhierarkin.
- **Do** koppla färger till semantiska variabler i båda teman.
- **Do** behåll native details och öppet HTML-utgångsläge för ämnen och Breaking.
- **Do** behåll källornas metodförbehåll intill fördjupningen.

### Don't:

- **Don't** ersätt översiktens platta artikelytor med skuggade kort.
- **Don't** återinför den äldre mobilrubriken på 54px; slutlig översiktsrubrik är 40px.
- **Don't** behandla medieprofilens politiska skala som artikelns tillförlitlighet.
