# Efterbild · Fem målningar

En museisal med fem spelbara målningar. Stjärnenatt innehåller det längre kapitlet. Näckrosor, Jägarna i snön, Broadway Boogie Woogie och Minnets envishet är mindre studier med var sin reversibel interaktion. Dialogen och situationerna i spelet är fiktiva. Det finns en museisal, en öppen dal, tre målningspussel och en avslutande upptäckt. Huvudpersonens symbol och de signerade penseldragen ingår i det lokala sparläget.

## Spela

Gå genom en tavla eller tryck G för att välja verk direkt. I Mondrians värld växlar C rektangelns färg. Tryck M för att hitta berättelsens nästa plats eller den tomma ramen som leder tillbaka. Gå med WASD eller piltangenterna. Dra för att se dig omkring. Håll inne ögonsymbolen eller R för att blunda i museet och för att se förlagan inne i en målning (i Dalís fall en bild från spelet), tryck på B för skissboken och M för kartan. Interagera med mellanslag, måla med P, pausa med Esc. På pekskärm använder du styrspaken, sveper i vyn och trycker på symbolerna. Välj ett namn i kartan för att gå till platsen. Du kan avbryta promenaden genom att styra själv.

Framsteg sparas i samma webbläsare under `efterbild-01-2026`. Rensa dem genom att välja Börja om och bekräfta. Hela spelupplevelsen körs lokalt i webbläsaren.

## Stjärnenatt

Välj Stjärnenatt. Följ spåret av färg eller tryck H för att gå till Vincent. Hämta penseln och lyssna på honom. Vid lyktan följer du den gula öglan med ett sammanhängande drag. Välj Signera, rita en egen symbol och tryck på Ge liv. Stäng av vägledningen i pausmenyn om du hellre vill leta själv.

Kartan växlar mellan byn och hela dalen. Där finns tretton mål, varav fyra är valfria utflykter med egna förändringar i landskapet. Din vandring avbryts om du styr manuellt.

## Bygga och kontrollera

Kör `npm ci`, `npm test` och `npm run build` med en aktuell installation av Node.js. För lokal körning kan du sedan använda `python3 -m http.server 8080 --directory dist` och öppna [localhost](http://localhost:8080/). Den färdiga webbplatsen finns i `dist` och kräver en statisk HTTP-server. Visningsläget använder Three.js och WebGL 2. Där WebGL saknas ritas samma 3D-geometri med en enklare WebAssembly-renderare i lägre upplösning. Ljus och material är förenklade i reservläget.

`dist/assets/soft.wasm` ingår i projektet. För att bygga om den från källkod behövs en C-kompilator med stöd för wasm32. Kommandot som användes var

```sh
zig cc -target wasm32-freestanding -O3 -nostdlib -Wl,--no-entry -Wl,--export-dynamic src/soft.c -o dist/assets/soft.wasm
```

Himlen finns färdig i `dist/assets/firmament.jpg`. För en separat omritning, kör `npm install --no-save --package-lock=false @napi-rs/canvas@1.2.1` och sedan `node scripts/firmament.cjs`.

## Innehåll

- `src/main.js` hanterar inmatning, vandring, kamera, scenbyten och sparning.
- `src/figure.js`, `src/museum.js`, `src/valley.js` och `src/objects.js` skapar figurer, byggnader, landskap och spelbara föremål.
- `src/landmarks.js` skapar utflyktsmålen. `src/guide.js` visar vägen i terrängen.
- `src/paint.js` tolkar formen på penseldragen och hanterar signaturer. `src/journal.js` står för kartan, teckningarna och ateljén.
- `src/story.js` innehåller dialog, villkor och ledtrådar. `src/path.js` planerar gångvägar.
- `src/audio.js` blandar omgivningsljud med syntetiserade steg, hjärtslag och kontaktljud. Nattmiljön är skapad för spelet.
- `test/paths.mjs` provar gångvägar med olika tidssteg, `test/chapter.mjs` testar villkoren för målning och kapitlets olika steg.

- `src/works.js` knyter de fyra korta studierna till kartan och de flyttbara ramarna.
- `src/monet.js`, `src/winter.js`, `src/boogie.js` och `src/dream.js` innehåller respektive värld.
- `src/passage.js`, `src/sky.js`, `src/shade.js` och `src/lens.js` sköter övergångar, himmel, skuggor och bildbehandling.
- `src/traces.js` lämnar penseldrag i oljefärgen, krusningar i dammen och skoavtryck i snön. Skuggans fördröjning finns i `src/shade.js` och Mondrians färgspår i `src/boogie.js`.


## Konst och teknik

Målningarnas reproduktioner kommer från Wikimedia Commons. För Dalí används en rendering från spelets egen tolkning.

- Vincent van Gogh, [Stjärnenatt](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg)
- Vincent van Gogh, [Självporträtt](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Self-Portrait_-_Google_Art_Project.jpg)
- Claude Monet, [Näckrosor](https://commons.wikimedia.org/wiki/File:Monet_Water_Lilies_1916.jpg)
- Pieter Bruegel den äldre, [Jägarna i snön](https://commons.wikimedia.org/wiki/File:Pieter_Bruegel_the_Elder_-_Hunters_in_the_Snow_(Winter)_-_Google_Art_Project.jpg)

- Piet Mondrian, [Broadway Boogie Woogie](https://commons.wikimedia.org/wiki/File:Piet_Mondrian,_1942_-_Broadway_Boogie_Woogie.jpg)
- Salvador Dalí, Minnets envishet. Fri spelstudie.

Typsnittet Cormorant Garamond och Three.js distribueras med licenser i `dist/assets/OFL.txt` respektive `dist/assets/three.txt`.
