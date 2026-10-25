# World Brief

En tvåspråkig nyhetsöversikt med designen **Stillhet**: ämnesfilter, sökning, artikelläsning, källjämförelser och ljust/mörkt läge.

[Öppna den publicerade sajten](https://world-briefing-smen.chatgepetee.chatgpt.site/)

## Kör lokalt

Använd Node.js 24. Projektet har inga npm-beroenden.

```sh
node scripts/preview.mjs
```

Öppna http://127.0.0.1:8770. Förhandsvisningen använder den medföljande historiska nyhetsutgåvan och lokal lagring i minnet. Den skriver inte till den publicerade sajtens lagring. En egen JSON-utgåva kan anges som första argument till skriptet.

## Bygg och kontrollera

```sh
npm run build
npm run validate
node scripts/check-behaviour.mjs
node scripts/check-reader-features.mjs
node scripts/check-theme.mjs
node scripts/check-stillhet.mjs
node --test worker/comparison.test.mjs
```

Bygget skriver en Worker med ES-moduler till `dist/server/`. Sajten använder R2-bindningen `BUCKET`. Skrivtoken konfigureras som en hemlighet i driftmiljön; den ingår inte i detta repo.

## Projektfiler

- `worker/`: server, sidmallar, klientbeteende och design.
- `scripts/`: lokal förhandsvisning, byggning och kontroller.
- [DESIGN.md](DESIGN.md): färger, typografi, komponenter och mobilbeteende.
- [PRODUCT.md](PRODUCT.md): produktens syfte och avgränsningar.
- [Nyhetsuppdatering](docs/NEWS_UPDATES.md): befintlig rutin för utgåvor, källor och sammanfattningar.

Detta repo börjar med den publicerade Stillhet-versionens källkod (Sites version 15, källcommit `65db5db0eba01fb44a5bb6c857b57d5c6bbb17ec`). Det är en separat GitHub-kopia. Push till GitHub publicerar inte sajten automatiskt; den befintliga Sites-publiceringen och nyhetsuppdateringen hanteras separat.

## Typsnitt och nyhetsmaterial

Manrope ingår enligt SIL Open Font License; se [FONT-LICENSE.txt](FONT-LICENSE.txt). Nyhetsutgåvan i `worker/initial.js` är historiskt startmaterial, inte aktuella nyheter. Originalartiklar finns hos respektive mediehus.
