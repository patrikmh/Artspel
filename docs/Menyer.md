# Menyer, dialog och skissbok

Allt är gjort av samma två saker: rå duk och breda penseldrag. Formen är alltid densamma. Varje tavla har egna färger.

- `duk.js`: duken, dragen och all gemensam stil. Färgerna per tavla står överst (`--p1`, `--p2`, `--deep`).
- `prefs.js`: inställningarna. Sparas för sig, så "Start over" rör dem inte.
- `visages.js`: ett porträtt av alla som talar, i färg i dialogen och i blyerts i boken. Samma beskrivning som kroppen i `cast.js`.
- `chapters.js`: ett uppslag per kapitel i Stjärnenatt. Skrivs när första steget är gjort.
- `journal.js`: boken med flikarna Story och Map. Kartan får färg där man har målat.
- `main.js`: pausmenyn, inställningarna, tipsen (`advise`) och när kontrollerna tonar bort (`hudRest`).

Sidan där man ritar en linje mellan staffliet och solen öppnas bara när berättelsen behöver den.

Kontroll: `node test/menus.mjs` och `node test/talks.mjs` (kontrast i alla sex paletterna).
