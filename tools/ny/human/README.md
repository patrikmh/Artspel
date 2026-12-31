# Folket i New York

Kropparna, ansiktena, händerna, håret och de flesta kläderna bygger på MakeHumans
grundbibliotek (basnät, former, skelett, hud, ögon, hår, kostymer), som gavs ut
under **CC0 1.0** i september 2020 av Data Collection AB, Joel Palmius och Jonas
Hauquier. Kostymerna i paketet *suits01*, klänningarna i *dress01* och frisyrerna
i *hair01* är gjorda av Margaret Toigo, Elvaerwyn m.fl. och är också CC0.
Data hämtas ur npm-paketet `ara3d-data` 1.4.0 (CC0-1.0); peka `MHDATA` på dess
mapp `assets/`.

| Fil | Gör |
| --- | --- |
| `mh.py` | läser biblioteket och blandar former: ålder, kön, vikt, ansiktsdrag |
| `body.py` | ställer kroppen på spelets egna leder, armarna ned, benen raka |
| `bake.py`, `make.py` | hud, ögon, tänder, hår och kläder till en bild och ett nät, med ljuset i vecken inbakat |
| `fold.py`, `ras.c` | vecken i tyget, räknade där leden böjer sig |
| `wear.py`, `garb.py`, `cast.py` | rockar, västar, kappor, halsdukar, hattar, glasögon, mustascher |
| `people.py` | alla personer: Mondrian, tolv New York-bor, åtta musiker och du |
| `ship.py`, `pack.mjs`, `index.py` | tre detaljnivåer, packning, `dist/assets/folk/` |

    gcc -O3 -shared -fPIC -o ras.so ras.c -lm
    pip install embreex scipy pillow; npm i meshoptimizer
    python3 people.py all
