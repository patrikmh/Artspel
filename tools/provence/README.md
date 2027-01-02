# Folket i Stjärnenatt

Här byggs kropparna i dalen: Vincent (en gång i vinterkläder), pojken, spelaren,
kvinnan vid brunnen, byborna och de två plockarna. Grunden är densamma som för
New York, MakeHumans bibliotek under **CC0 1.0** (se `tools/ny/human/README.md`),
ur npm-paketet `ara3d-data` 1.4.0. Kläder, frisyrer, hattar och penseldrag är gjorda här.

| Fil | Gör |
| --- | --- |
| `anatomy.py` | skelettet, ögonlocken och ansiktets muskler ovanpå modulerna i `tools/ny/human/` |
| `wardrobe.py` | rockar, kjolar, förkläden, hattar, halsdukar, stövlar och mönster |
| `hair.py` | frisyrer, skägg, flätor och långt hår i tunga lockar |
| `people.py` | alla personer: form, ansikte, kläder, hår och de ritade linjerna |
| `build.py` | sätter ihop en person, räknar ljuset i vecken, målar hudbilden och mäter hur långt ut kjolen hänger |
| `pack.mjs` | tre detaljnivåer och packning |
| `strokes.py`, `lay.c` | arken med penseldrag och linjer (`touch.webp`, `lines.webp`) |
| `sitting.js` | de små porträtten bredvid replikerna (`faces.webp`) |

Förberedelser:

    pip install embreex scipy pillow numpy
    npm pack ara3d-data@1.4.0 && tar xf ara3d-data-1.4.0.tgz
    npm i --no-save meshoptimizer
    (cd tools/ny/human && gcc -O3 -shared -fPIC -o ras.so ras.c -lm)

Bygg en eller flera personer, eller alla (drygt en minut):

    MHDATA=package/assets/ python3 tools/provence/people.py matthieu
    MHDATA=package/assets/ python3 tools/provence/people.py all

Resultatet hamnar i `dist/assets/night/` och listan över leder i `src/provence/index.json`.
`MESHOPT` pekar på mappen med `node_modules` om den ligger någon annanstans, `PROVENCE_OUT` på mappen för mellanfilerna.
`muscles.json` är samma fil som i `dist/assets/folk/` och görs av `tools/ny/human/ship.py`. Den ligger här också, eftersom spelet som en enda fil saknar New York.
Ändras ett ansikte, en hatt eller en krage behöver porträtten tas om. Hur det går till står överst i `sitting.js`.

Kontroll: `node test/provence.mjs`.
