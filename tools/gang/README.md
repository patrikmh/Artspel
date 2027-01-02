# Gången

Huvudpersonens steg är uppmätta. Samma gång används i museet och i alla målningar. `src/allures.js` innehåller 45 inspelade promenader och 16 joggturer från Carnegie Mellon University, omräknade till mjuka kurvor av farten. Skripten här gör om inspelningarna till den filen. Spelet behöver dem inte.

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

- `src/demarche.js` spelar upp kurvorna för den fart hon har. Vid ungefär två meter i sekunden går hon över från gång till jogg, som människor gör. Stövlarna låses i marken, rullar från häl till tå och hittar sin egen höjd i backar, på broar och vid kanter. Hon är olika lång i olika målningar. Allt räknas ut i hennes eget mått och läggs sedan ut i världens.
- `src/tempo.js` bestämmer farten. Här ändrar du om något känns för långsamt eller för snabbt.

  | | Fart |
  | --- | --- |
  | En lätt knuff på spaken | 0,45 m/s |
  | Två tredjedelar, eller tangenterna | 1,55 m/s |
  | Hela vägen ut, eller Skift | 3,25 m/s |
  | Håll i ett par sekunder i Stjärnenatt, snön eller Dalís bukt | 4,6 m/s |
  | När kartan leder en lång väg | 3,25 i museet, 4 i Giverny, 4,6 i snön, 5,5 i Stjärnenatt och hos Dalí |

  Hos Dalí går hon halvt så fort väster om stigen och fyrtio procent snabbare öster om den. I våt färg och på is går det trögare.
- `src/walk.js` lägger höfterna på rätt höjd och vänder henne dit hon är på väg.
- `src/ny/gauge.js` läser samma kurvor åt huvudpersonen och Mondrian i New York, som har andra kroppar. `src/ny/stride.js` sätter deras skor i gatan. Där är farten 0,62 till 1,42 m/s på spaken och 3,15 när man drar den utanför kanten eller håller in Skift.
- `src/robe.js` är kappans tyg. Det hänger från höfterna, skjuts fram av låren, lägger sig över vaderna och svänger efter.
- `test/demarche.mjs` mäter att stövlarna inte glider eller sjunker ned, att knän och steg håller mänskliga mått och att ingenting hoppar när spaken far omkring. Den provar varje målning för sig. `test/movement.mjs` gör samma sak i New York.

Uträkningen tar 10–25 procent längre tid per bildruta än den tidigare gången.

## Källa

The data used in this project was obtained from [mocap.cs.cmu.edu](http://mocap.cs.cmu.edu). The database was created with funding from NSF EIA-0196217.

Databasen får användas fritt i forskning och kommersiella projekt. BVH-versionen är gjord av Bruce Hahne och hämtas från [una-dinosauria/cmu-mocap](https://github.com/una-dinosauria/cmu-mocap).
