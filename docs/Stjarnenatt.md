# Stjärnenatt · Morgon i fönstret

Här finns lösningarna. Spelaren ska tidigt förstå att penseln behövs. Själva gåtan ligger i att se vad som saknas i motivet och hur färgen ska röra sig.

## Genomfört

- [x] Låt Vincent överlämna penseln efter samtalet på höjden.
- [x] Visa vad som går att måla. Låt spelaren själv be om ledtrådar eller ett exempel.
- [x] Bind ihop bron, hamnen, vindens väg, kvarnen och kvinnan vid brunnen.
- [x] Lägg ut två nya vandringsmål, postbacken och väderkvarnen. Uppdatera karta och framkomlighet.
- [x] Låt spelaren läsa av elva ljus i Van Goghs målning.
- [x] Låt pojken själv rita färdigt en av två morgnar. Bevara spelarens drag i fönstret och på himlen.
- [x] Samordna fötter, axlar, armar, skugga, ljud och spår där huvudpersonen går.
- [x] Låt oljefärgens kanter fånga ljuset i dalen och förstärk förändringen vid gryningen.
- [x] Lägg fyra valfria fynd i skissboken med åtskild fiktion och konsthistoria.

## Speltest med nya spelare

En timme är ett designmål. Tabellen fördelar den tänkta tiden på samtal, utforskning och problemlösning. Kolumnen med minuter innehåller inga mätvärden. Spelet har ingen nedräkning eller obligatorisk väntetid.

| Del | Vad spelaren upptäcker | Mål i minuter |
| --- | --- | ---: |
| Höjden och byn | Få penseln, slut en gul ögla runt gnistan och lyssna på kvinnan. | 5 |
| Österut | Måla ett bärande valv med plats för båten. Läs av tre speglingar i hamnen för att få segelduk. | 7 |
| Västerut | Väck båda vimplarna och led kråkan genom ovädret. | 6 |
| Kvarnen och brunnen | Läs av seglet som finns kvar. Klä tre vingar, led repet över trissan och fyll krukan med en blå båge. | 9 |
| Två lundar | Låt knoppar dela sav. Se antingen en skål eller två ansikten mellan träden. | 7 |
| Brevet | Följ alla åtta veck en gång. Hörnen fungerar som vilopunkter. | 5 |
| Observatoriet | Frigör stjärnan med en spiral. Hitta seglet, vingen och grenen bland elva ljus i tavlan. | 8 |
| Två händer | Rita med pojken, visa Vincent skissen, förbind motiven i boken och bryt speglingen i dammen. | 8 |
| Fönstret | Låt en solbåge bli en solros eller en spegling. Stanna på höjden och se hur himlen svarar. | 5 |
| **Totalt** | **15 målningar och ett samband i skissboken** | **60** |

### Kvar att mäta

- [ ] Låt nya spelare prova utan lösningsbeskrivning. Mät aktiv tid per del och anteckna när de använder **Ledtråd** respektive **Visa drag**. Håll frivilliga fynd och pauser utanför huvudtiden.
- [ ] Be spelarna beskriva vad de försöker göra. Om en spelare har rätt idé men inte får draget godkänt, kontrollera toleransen. Om spelaren missar penseln, kontrollera signalen på platsen.
- [ ] Testa en fysisk telefon i båda riktningarna. Kontrollera bildtider vid rörelse, läsbarhet vid dialog, penselns svar under fingret samt om spelaren ser var repet fäster.

## Kontroll efter ändringar

Kör `npm test` och `npm run build:standalone`. Öppna den fristående filen utan nätverk. Välj **Stjärnenatt** för hela berättelsen och **Prova pusslen** för enskilda motiv.

1. Gå till pojken tidigt. Gå sedan till Vincent och lämna första samtalet halvvägs genom att ladda om. Penseln ska fortfarande vara hans.
2. Prova båda ordningarna för resorna i öster och väster. Stå vid ett blivande räcke när bron signeras. Ångra mitt på bron och kontrollera att spelaren står på fast mark.
3. Prova ett rakt rep genom trissan och ett som går över den. Lyft det godkända repet, ångra och vrid skärmen. Kontrollera hinken, lodet och krukan.
4. På brevet ska en upprepad kant ge återkoppling. Samma färd i motsatt riktning ska fungera. I kikaren ska fel färg kunna rättas med nästa drag.
5. Ladda om efter signering och före slutdialogen. Besök pojken igen. Spela även från ett äldre sparläge där kapitlet redan var klart.
6. Jämför blomman med den speglade solen i fönstret, i boken och från höjden. Övning får aldrig skriva över det signerade originalet.

## Fyra minnen i marginalen

Personerna, replikerna, föremålen och mötet mellan två åldrar av Vincent är fiktion. De historiska texterna får en egen datering i skissboken. De tre stjärnbilderna är skapade för spelet.

| Fynd | Historisk anknytning | Källor |
| --- | --- | --- |
| Ett öra av lera | Händelsen i Arles i december 1888 och vården där. Motivet bakom händelsen är okänt. | Van Gogh Museum om [örat](https://www.vangoghmuseum.nl/en/art-and-stories/vincent-van-gogh-faq/why-did-vincent-van-gogh-cut-off-his-ear) och [sjukdomsförloppet](https://www.vangoghmuseum.nl/en/art-and-stories/stories/all-stories/van-goghs-illness) |
| Fönstret utan by | Vistelsen på Saint-Paul-de-Mausole i Saint-Rémy 1889–1890 och byn som tillkom i målningen. | [Van Gogh Museum](https://www.vangoghmuseum.nl/en/art-and-stories/vincents-life-1853-1890/hospitalization) och [MoMA](https://www.moma.org/collection/works/79802) |
| En vagga i ett nötskal | Mandelblom målades i samband med brorsonen Vincent Willems födelse 1890. | [Van Gogh Museum](https://www.vangoghmuseum.nl/en/art-and-stories/children/van-gogh-colouring-pages/colouring-page-almond-blossom) |
| En enda morgonstjärna | Venus i Stjärnenatt och Vincents arbete med nattbilden under dagtid. | [MoMA](https://www.moma.org/collection/works/79802) |

## Den röda tråden

- `cargo.js`: segelduk, rep, kruka, sigill och pojkens teckning syns på vandraren och i målraden. Allt räknas fram ur de signerade verken, inget extra sparas. Modellerna finns i `figure.js`.
- `paint.js`: gåtan först. Efter 11 sekunders stillhet, eller två missar, säger spelet vad man ska göra. Efter 13 till visas draget. Varför bilden behövs står alltid bredvid paletten. Bara färger som betyder något visas.
- `release.js`: efter signeringen lyfter spelarens drag från duken och landar där verket hör hemma. Dalen får veta om verket först när färgen är framme.
- `story.js`: fyra rader utan talare säger vem pojken är och varför han behöver en morgon. De är inte inspelade.
- `framing.js`: kameran tar ett steg åt sidan från väggar. På breda skärmar är objektivet längre när man går i dalen.
- `doorsteps.js`: det som står utanför dörrarna.
- `farsites.js`: kvarnen, stjärnhuset, brevkullen och hamnen, målade med samma hand och samma nattljus som byn. Allt växer runt vägarna, aldrig på dem.

Kontroll: `node test/errands.mjs`.

## Färg med kropp

Det som står nära målas av enskilda, laddade penseldrag (`src/pastose.js`). Sexton drag ligger på ett gemensamt ark med höjd, två pigment, lutning och kant. De läggs längs formen, får sitt ljus av månen och de tio närmaste lyktorna och tunnas ut med avståndet.

- `townsfolk.js` och `sitters.js` bestämmer vad byborna, Vincent och pojken gör. Kropparna finns i `src/provence/`, se nästa avsnitt. `faces.js` är det äldre ansiktet, som används utan grafikkort.
- `turf.js` är gräs, vass och blommor, `foliage.js` cypresser och buskar, `stonework.js` murar, bron, lyktor och strecken på husen.
- `nightwater.js` är bäcken och sjön. Varje drag speglar sin egen bit av himlen eller en lykta.
- `lens.js` målar det som är långt bort med samma drag.

Pekskärmar får färre och något bredare drag. Utan grafikkort används den äldre ytan. Kontroll: `node test/pastose.mjs`.

## Människorna har kroppar

Alla i dalen har anatomi under färgen: skelett, leder i fingrarna, muskler i ansiktet och kläder som hänger på kroppen. Ett ansikte rörs av tjugo muskler. Penseldragen läggs ut på huden och tyget när figuren laddas, i nattens ljus. Byborna, Vincent, pojken och spelaren gör samma saker som förut, men med riktiga armar, ben och händer.

| Fil i `src/provence/` | Gör |
| --- | --- |
| `bodies.js` | hämtar en person, målar den i korta stunder (den närmaste först) och rör ben, kläder och händer |
| `strokes.js`, `paint.js` | penseldragen på tyg och hår, och huden |
| `hero.js` | spelarens kropp. Den gamla figuren i `figure.js` går fortfarande och kroppen följer den. I de andra tavlorna och i museet syns den gamla |
| `follow.js`, `sitters.js` | Vincents och pojkens kroppar följer deras gamla rörelser. Vincent finns också i vinterrock och pälsmössa, för Gula huset och det sista minnet |
| `loose.js`, `hem.js` | hår som släpar efter och kjolar som går runt skorna |
| `things.js`, `knitting.js` | det folk håller i, och Fantines halsduk |
| `faces.js` | de små porträtten bredvid replikerna (`dist/assets/night/faces.webp`) |

- **En hand har vikt.** Ingen sätter en hand någonstans direkt. `rig.hold` ber om en plats, och handen tar sig dit runt kroppen med begränsad fart. Därför kan en gest avbrytas när som helst utan att armen hoppar.
- **Den som bär något pratar med den andra handen.** Stråken lyfts mot himlen och boken ligger öppen i vänster hand.
- **När spelaren svarar vänds bilden mot henne.** Hon syns med eget ansikte och egna gester (`frame` i `hero.js`, `answering` i `main.js`).
- **Ingen dyker upp ur tomma intet.** De som står nära är målade innan spelet öppnas (`gather`).
- Utan grafikkort används de äldre figurerna.

Kropparna byggs i förväg med `tools/provence/`, se läs mig-filen där. Kontroll: `node test/provence.mjs`.

## Halsduken och museet

`src/scarf.js` är tygfysik. Två remsor löses i världens rum: vikt, luftmotstånd mot tygets yta, längd, skjuvning och veck. De ligger mot rygg, rock, armar, väska och hår. Luften är nästan stilla i museet och olika i varje målning. `figure.js` ritar stickningen genom det glesa nätet och låter varje frans pendla för sig. Kontroll: `node test/scarf.mjs`.

`src/grandeur.js` används bara när det finns ett grafikkort.

- Golvet speglar salen på riktigt, i halv upplösning. Varje platta lutar en aning och är olika sliten. Om bilden går trögt (`userData.frugal`) används den målade speglingen.
- Guld, glasyr, marmor och tavlor speglar rummet från en kubkarta som tas en gång.
- Marmorn får ådror, sammeten och sidendamasten lyster. Draperier och blad rör sig i draget.

Kapitäl, baser, räfflor, lagerkransar, lamphuvar och blad är geometri i `museum.js` och finns även utan grafikkort.

## Ansikten, tal och rörelse

- **Bara den som har ordet talar.** Svarar spelaren mitt i en mening tystnar rösten, läpparna och händerna (`renderLine` i `main.js`, `hush` i `townsfolk.js`). Figuren lyssnar i stället: nickar efter varje mening och reagerar på vad som sägs.
- **Munnen följer ljuden.** `mouthing` och `lips` i `acting.js` gör texten till munformer: läpparna möts för m, b och p, rundas för o och u, underläppen går in för f. Inspelningens ljudstyrka avgör hur mycket.
- **Ansiktet är muskler** (`rig.face` i `provence/bodies.js`). Ögonlocken sluter sig över en rund iris och följer blicken, kinderna lyfter när någon ler och pannan rynkas på riktigt. Utan grafikkort är ögon, bryn och läppar penseldrag ovanpå huden (`features` i `faces.js`).
- **Tyngd.** Skägg hänger på käken, långt hår släpar efter huvudet, bröstkorgen andas och en gest tar sats innan den går. Vuxna tar högst tre steg i sekunden.
- **Levande färg.** Varje drag på figurerna kryper sakta längs sitt eget spår. Det stängs av med inställningen för mindre rörelse.
- **Kameran** lutar sig in mot ansiktet i samtal och backar när händerna har något att visa.

`test/speech.mjs` vaktar munformerna, tystnaden och takten.

## Källor till Vincents minnen

Samtalen är påhittade, men det han berättar om sitt liv ska gå att belägga. Breven citeras efter nummer i Van Gogh Museums utgåva.

| Vad som sägs | Källa |
| --- | --- |
| Sjuhundra meter ner, barn som lastar kol, gamla hästar, dagsljuset stort som en stjärna | [Brev 151](https://vangoghletters.org/en/let151) |
| Sängen till gruvarbetarna, halmen och kyrkans dom om värdighet | [New World Encyclopedia](https://www.newworldencyclopedia.org/entry/Vincent_van_Gogh) |
| En vecka till fots för att se en målare han inte vågade tala med | [Brev 158](https://vangoghletters.org/vg/letters/let158/letter.html) |
| Den lilla gula vagnen på den våta vägen när han var elva | [Brev 90](https://vangoghletters.org/vg/letters/let090/print.html) |
| Fyra dagar på kaffe och bröd | [Brev 699](https://vangoghletters.org/vg/letters/let699/letter.html) |
| Gauguin, Monet och solrosorna | [Brev 721](https://vangoghletters.org/en/let721) |
| Skatboet i den höga akacian på kyrkogården | [Brev 741](https://vangoghletters.org/en/let741) |
| Det muromgärdade vetefältet och soluppgången genom gallret | [Brev 776](https://vangoghletters.org/en/let776) |
| Cypresserna som ingen hade målat så som han såg dem | [Brev 783](https://vangoghletters.org/en/let783) |
| Den röda vingården, Anna Boch och fyrahundra franc | [The Red Vineyard](https://en.wikipedia.org/wiki/The_Red_Vineyard) |
| Mandelblom till brorsonen | [Van Gogh Museum](https://vangoghmuseum.nl/en/collection/s0176V1962) |
| Omkring niohundra målningar på tio år och fler än sexhundra brev till Theo | [HistoryHit](https://www.historyhit.com/facts-about-vincent-van-gogh/) |
| Konstnär vid tjugosju | [Van Gogh Museum](https://www.vangoghmuseum.nl/en/art-and-stories/vincents-life-1853-1890) |
| Rhône målad på natten i gaslyktans sken | [TheCollector](https://www.thecollector.com/van-gogh-starry-night-rhone/) |
| Utsikten från fönstret, minst tjugoen gånger | [The Starry Night](https://en.wikipedia.org/wiki/The_Starry_Night) |
