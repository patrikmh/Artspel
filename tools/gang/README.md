# Gången i Giverny

Stegen i Näckrosor är uppmätta. `src/allures.js` innehåller 45 inspelade promenader och 16 joggturer från Carnegie Mellon University, omräknade till mjuka kurvor av farten. Skripten här gör om inspelningarna till den filen. Spelet behöver dem inte.

```sh
pip install numpy scipy
python3 tools/gang/fetch.py /tmp/gang          # hämtar inspelningarna, 46 MB
python3 tools/gang/curves.py /tmp/gang         # hittar stegen och mäter dem
python3 tools/gang/fit.py /tmp/gang            # anpassar varje kurva till farten
python3 tools/gang/write.py /tmp/gang src/allures.js
```

## Från inspelning till kurva

1. `strides.py` letar upp var foten sätts ned och klipper ut varje hela steg där personen går rakt och jämnt.
2. `curves.py` mäter nitton rörelser över steget: höftens väg, vridning och lutning, bröstkorgen, armarna, fotens bana och vinkel. Längder räknas i benlängder, så att långa och korta personer går att jämföra.
3. `fit.py` anpassar varje rörelse till farten. Avvikande inspelningar väger lättare, och ingen person får dominera.
4. `fourier.py` och `write.py` sparar några få deltoner per rörelse. Hela gången ryms i sju kilobyte.

## Från kurva till figur

- `src/demarche.js` spelar upp kurvorna för den fart hon har. Vid ungefär två meter i sekunden går hon över från gång till jogg, som människor gör. Stövlarna låses i marken, rullar från häl till tå och hittar sin egen höjd i backar, på bron och vid kanter.
- `src/tempo.js` bestämmer farten. En lätt knuff på spaken ger 0,5 m/s, tre fjärdedelar en rask promenad och hela vägen ut en halvspring i 3,25 m/s. Tangenterna ger 1,55 m/s, med Skift 3,25. Här ändrar du om något känns för långsamt eller för snabbt.
- `src/robe.js` är kappans tyg. Det hänger från höfterna, skjuts fram av låren och svänger efter.
- `test/demarche.mjs` mäter att stövlarna inte glider eller sjunker ned, att knän och steg håller mänskliga mått och att ingenting hoppar när spaken far omkring.

Uträkningen tar ungefär lika lång tid per bildruta som den tidigare gången.

## Källa

The data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217.

Databasen får användas fritt i forskning och kommersiella projekt. BVH-versionen är gjord av Bruce Hahne och hämtas från [una-dinosauria/cmu-mocap](https://github.com/una-dinosauria/cmu-mocap).
