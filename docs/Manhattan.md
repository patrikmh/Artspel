# Manhattan, nyårsafton 1943

Femte tavlan, Piet Mondrian. Den platta brädan med fyra pussel ersätts av tre kvarter i Greenwich Village i skala 1:1. Beslut från Patrik 31 december 2026 står först.

## Beslutat
- **År:** 1943 ute, varje klubb har sitt eget år inne: Village Vanguard 1943, Smalls 1994, Blue Note 1981.
- **I klubbarna:** Vanguard: lägga färgad tejp som bandet spelar. Smalls: växla takter med en saxofonist. Blue Note: dansa med Mondrian, bara räta vinklar.
- **Gå fritt** i gatorna, som i Stjärnenatt. Inga tak från sidan.
- **Tavlan väcks av musiken:** staden börjar grå som de gamla fotografierna. Efter varje klubb vaknar en färg: gul, röd, blå. Vågen går ut från klubbens dörr.
- **Samtal:** inspelade scener med röst, och mellan låtarna får man skriva egna frågor till honom (svaras av Claude i sidan, bara text, bara i claude.ai).
- **Berättelse:** nyårsafton 1943, den ofärdiga tavlan. Han dog 1 februari 1944, Victory Boogie Woogie stod kvar med lös tejp.
- **Slut:** vid midnatt på Sheridan Square lägger man sista remsan tillsammans och hela staden blir tavlan.
- **Tolv New York-bor** med egna små berättelser. Var och en man hjälper ger staden ett ljud. Vid midnatt spelar alla i sista stycket.
- **Påskägg**, inte avslöjade i förväg.
- **Ljus:** natt efter regn hela vägen.
- **Gamla brädan** blir vägen in: man ser tavlan platt uppifrån, sedan reser sig gatorna. De fyra gamla pusslen utgår.
- **Äkta inspelningar:** bara sådant som är fritt i USA: utgivet till och med 1925, och 1926 från 1 januari 2027. Kräver att archive.org är tillåtet.
- **Stil:** hyperrealistisk som i Unravel Two: låg kamera, kort skärpedjup, vått, detaljer.
- Bygg allt, visa sedan. Engelska i spelet.

## Fakta att hålla sig till
Kom till New York i oktober 1940, 68 år. Bodde 353 East 56th Street, från hösten 1943 på 15 East 59th Street med vita väggar och färgade kartongbitar som flyttades nästan varje dag. Första kvällen spelade Harry Holtzman boogie-woogie för honom; hans ord var "Enormous! Enormous!". Dansade på Café Society (1 Sheridan Square) med bland andra Lee Krasner. Använde färgad tejp från 1941. Sa om tavlan att det fanns "too much of the old in the new". Tyckte illa om grönt. Född i Amersfoort 7 mars 1872. Hans ateljé i London skadades av bomberna.

## Kvällen, steg för steg
1. **Tavlan.** Kartan ligger platt som en målning. Linjerna böjer sig till de verkliga gatorna, husen växer och man landar vid Mondrian och hans kärra (`board.js`, `city.js`).
2. **Village Vanguard, 1943.** Tejp på duk. Linjer som ligger är vänsterhanden, linjer som står är slag för hela bandet, korsningar är toner. Man lägger, byter färg och tar bort en. Gult vaknar.
3. **Smalls, 1994.** June spelar två takter, spelaren två, June svarar med samma rytm upp och ner. Sex rundor. Rött vaknar.
4. **Blue Note, 1981.** Dans på ett golv med 9 × 9 rutor. Ett steg per slag, bara raka steg och hörn. Stegen är pianostämman. Blått vaknar.
5. **Sheridan Square, midnatt.** Alla man har hjälpt står runt tavlan. Man håller i sista remsan tillsammans, räknar ner och trycker. Hela staden får färg, och de spelar ett stycke av tejpen, växelspelet och dansen. Sedan lyfter man ur bilden tills staden är en tavla igen.

Mondrian går före med tavlan vänd mot sig (`companion.js`). Han följer gatunätet till nästa mål, håller höger, väntar när man är mer än åtta meter efter och hinner ikapp utom synhåll om man springer ifrån honom.

## Mellan klubbarna (1 januari 2027)
De tre rummen ger staden dess färger. Vägen mellan dem handlar om mannen med kärran: "för mycket av det gamla i det nya". Ordningen står i `beatOf` i `beats.js`.

| Klockan | Händer | Vad han lär sig |
| --- | --- | --- |
| Efter gult | Han ger dig **kortet**, en pappbit med hål. Första fönstret: Seventh Avenue. | Gatan slutar låtsas vara djup. |
| Efter rött | **Trädet** i den lilla parken. Han går inte in. Du tittar åt honom, sedan berättar han. | Rött, grått, sedan bara det som håller trädet uppe. |
| | **Havet**: en vattenpöl på West Fourth. | Vågorna vid Domburg, plus och minus. |
| Efter blått | **Vinden** tar sista remsan. Han sätter sig på en bänk och tänker inte resa sig. Du springer efter den, folk du har hjälpt ropar vart den tog vägen. | |
| Strax före tolv | Remsan hänger i trädet han inte ville se. | "Jag hade bara låtit det gamla stå kvar utanför." |
| Midnatt | Kameran ser upp i himlen, och när den kommer ned har alla kommit. | "Nu är det gamla med också. Och se, det dansar." |
| Morgon | Målningens vita duk är snö. Du går ensam ned till en lapp där tavlan stod. | |

**Kortet** (`card.js`): sex fönster, tre hör till berättelsen. Man står på ett kryss av tejp och letar tills gatans linjer sammanfaller med tejpens. Sedan rätar de ut sig och blir en bild i skissboken.

**Andra halvan** (`tales` i `script.js`): sju berättelser som binder ihop de tolv. De öppnas när båda är hjälpta. Dansen Mr. Webb är skyldig, Willems brev hem, Dots skarv på Eddies fartyg, Ruths vakne patient och Sals radio, Ferrantes katt, namnen på sidan två, och Hanias bild.

**Att göra på vägen** (`pavement.js`):
- **Färgerna på gatan.** Gula, röda, blå och grå rutor lägger sig framför fötterna, längs vägen till nästa klubb. Varje steg på en ruta spelar en ton i takt. Många i rad: bas, trummor och vänsterhand kommer in, fönstren blinkar i takt. Rutorna flyger till tavlan på kärran. Den som missar förlorar ingenting, musiken tunnas bara ut.
- **Hjulet fastnar**, en gång på väg till Smalls och en gång på väg till Blue Note. Man ställer sig vid kärran och skjuter på när den gungar framåt. Fyra knuffar räcker, den som trycker fel i takten behöver några till.
- **Det som bara finns där:** en konservburk att sparka, duvor som lyfter med ett ackord, fyra krithagar med varsin skala, lyktstolpar, brandposter och brevlådor som klingar när handen stryker förbi, och fester på tredje våningen som släpper konfetti.

**Längd:** ungefär 75–100 minuter med allt, 40–50 minuter för huvudberättelsen. Uppskattat från gångvägar, repliker och spel, inte uppmätt med spelare.

**Sömmar:** musiken hörs genom klubbdörren och klarnar för varje trappsteg, kropparna och ljuden hämtas medan man går dit, midnatt börjar utan svart, och målningen blir morgon utan meny.

**Väder:** torrt till klockan elva, sedan de första flingorna, snö som lägger sig, och en vit stad på morgonen (`wind.js`, `uSnow` i `stuff.js`).

## Kod, src/ny/
- **Staden:** `plan.js` gatunätet ur verkliga koordinater, `lots.js` tomter och hus, `houses.js` husen nära och långt bort, `ground.js` gata och trottoar, `props.js` lyktor, bilar, träd, `neon.js` neon ur enstreckade bokstäver, `signs.js`/`signmap.js` skyltar, `places.js` allt det bara finns ett av, `town.js` sätter ihop det.
- **Ytan:** `stuff.js` ett enda material för hela staden, lampor i ett rutnät, hud, hår och tyg. `film.js` spegel, glöd, skärpedjup, silver till färg. En färg vaknar som en våg i världens koordinater (`wakeY`, `wakeR`, `wakeB`, `wakeG`). Alfa 1 betyder alltid i färg, alfa 0,5 hud.
- **Människorna:** `human.js` skelett, fingrar, ansiktsmuskler och rockar, `reach.js` händer som måste vara någonstans på centimetern, `stride.js` stegen: varje sko låses i gatan, rullar från häl till tå och böjs vid tårna, `dances.js` danserna på takten och det händerna gör när inget händer, `together.js` du och Mondrian sida vid sida, `breath.js` andedräkten, `players.js` musikerna. Agerandet är samma motor som i Stjärnenatt, `src/townsfolk.js`.
- **Klubbarna:** `rooms.js` tre rum, `gear.js` instrument och möbler, `club.js` tejp, växelspel och dans, `tape.js` duken och tavlan på kärran.
- **Musiken:** `band.js` instrumenten, `samples.js` var varje ton ligger, `tunes.js` fyra stycken som inte är klara förrän någon spelar dem.
- **Berättelsen:** `script.js` allt som sägs, `voicebank.js` var varje inspelad replik ligger, `city.js` natten, sysslorna, kameran och midnatt, `beats.js` det som händer mellan klubbarna, `pavement.js` gatan som går att spela, `companion.js` Mondrian och kärran, `street.js` kärran, duvan, katten, tidningarna, `route.js` vägen dit, `ui.js` texter och karta, `notes.js` skissbokens uppslag.
- `plug.js` låter resten av spelet fråga staden om ledtrådar och kartor. Utan grafikkort visas det gamla, platta kapitlet (`src/boogie.js`).
- Bilder: `ny-stone.webp`, `ny-relief.webp`, `ny-signs.webp`, `ny-show.webp`. Verktygen som gjorde dem ligger i `tools/ny/`.

### Hur de rör sig
`test/movement.mjs` mäter fjorton New York-bor bild för bild: glidande skor, ryck i leder, händer genom bröstkorgen, skor under gatan och folk som står som stolpar. Kör med `-v` för en tabell per person. Innan skorna låstes gled 18 % av bilderna där en fot stod still, nu 1,8 %. Det som återstår är skon som just lyfter eller landar.

- **Steg:** foten landar där kroppen kommer att vara, inte där den är. Går man åt sidan eller bakåt följer fötterna med.
- **Huvudpersonen och Mondrian** går med uppmätta steg, samma inspelningar som i de andra målningarna (`src/allures.js`, `gauge.js`). Farten bestämmer hur ofta foten sätts ned, hur länge den står och hur höfter och axlar rör sig. I 1,42 m/s blir det 112 steg i minuten i stället för 150, och bakre benet hinner sträckas ut. Över två meter i sekunden joggar de: hälen sparkar upp bakom och båda fötterna lämnar marken. I trappor och vid trottoarkanter blir stegen kortare.
- **Helt om:** man bromsar, sätter ned foten och går runt den.
- **Sätta sig och resa sig:** skorna står kvar, överkroppen fälls fram och vikten flyttas.
- **Danserna** (`boogie`, `charleston`, `sway`, `clap`, `cheer`, och Mondrians egen `ruler` med bara räta vinklar) följer takten i det som spelas. Vem som dansar vad står i `joys` i `city.js`.
- **Sida vid sida:** Mondrian går först, men den som kommer ikapp har honom bredvid sig. Takten jämkas från båda håll, de går i steg, ser på varandra när någon säger något, och handen närmast lägger sig på tavlans kant. Det han anmärker på pekar han på med en arm, den andra håller kärran.
- **Stå still:** efter några sekunder åker händerna i fickorna, halsduken rättas till eller händerna värms (`waits` i `dances.js`). Mondrian släpper skaklarna, rättar till glasögonen, mäter gatan med tummen eller lägger händerna på ryggen. Nära en klubb börjar en fot följa musiken.
- **Kroppen är i vägen:** `girth` i `human.js` mäter hur tjock var och en är, skiva för skiva. Underarmar och händer skjuts ut till tyget i stället för in genom västen.

### Hur de ser ut
- **Tyg:** vecken räknas i vertexprogrammet (`drapeGLSL` i `stuff.js`) ur hur armar och ben är böjda. Tyg som ligger under ett annat plagg hålls stilla (`mark.z`).
- **Ansikten:** ögonbryn ritas hår för hår i fragmentprogrammet, mustascher med sex strån per remsa. Kvinnornas ögonbryn låg så brant att de såg arga ut på alla, `mild` lägger dem flatare.
- **Händer:** fyra fingrar, spridning, tumme och hur tummen ligger mot handen. Vänsterhandens halva fingrar var sparade som mun och saknades på håll, `glove` ger tillbaka dem.
- **Ljuset:** lamporna delas ut i rutor om fem meter. En ruta får en lampa om ett av hörnen ser den, och gränserna löses upp i ett korn som byts varje bild (`uTick`).

## Röster
Sexton röster från ElevenLabs, 174 repliker, engelska. Dialekten är vald, inte beskriven: varje roll läses av en röst som själv talar så. New York-borna har röster från New York (Brooklyn, Long Island, Harlem), Mondrian och Willem läses av holländare, Tomasz av en polack, Mr. Ferrante av en italiensk New York-bo. Ada är från Södern, som många av pianisterna. Rösternas namn, id och inställningar står i `tools/ny/sound/voices/cast.json`.

`tools/ny/sound/voices/accent.py` mäter hur mycket New York det är i en tagning: ett r efter vokal drar ner tredje formanten, i gammal New York-dialekt gör det inte det. Höj `similarity` till .85–.9 om dialekten blir för svag.

Nya repliker läggs till med `add.py`: den klipper tagningen, ger den samma klang som rösten hade förut och lägger den sist i filen. Sedan `lips.py`.

Varje person har en fil där varje replik är en egen liten mp3, `v-ny-<namn>.mp3`. En ny replik: skriv den i `script.js`, spela in, lägg till den i `tools/ny/sound/voices/lines.json` och `cut.py`, kör `pack.py`. Nedräkningen före midnatt läggs på samma puls för alla sju, och Lorettas ton stäms till G. `test/newyork.mjs` säger till om någon är stum. De fria frågorna till Mondrian har ingen röst. De besvaras av Claude i sidan och bara på claude.ai.

## Inspelningarna
Alla är utgivna i USA till och med 1926. De från 1925 och tidigare har varit fria där senast sedan 1 januari 2026, den från 1926 sedan 1 januari 2027. Hämtade hos Internet Archive, tvättade varsamt med `tools/ny/sound/recs.py`.

| Hörs | Vem | Låt | Inspelad |
| --- | --- | --- | --- |
| Mr. Webbs grammofon | James P. Johnson | Carolina Shout | 18 oktober 1921, OKeh 4495 |
| Sals bilradio | Fats Waller | Muscle Shoals Blues | 1922, OKeh |
| Seventh Avenue | King Oliver’s Creole Jazz Band med Louis Armstrong | Chimes Blues | 5 april 1923, Gennett |
| Sixth Avenue | King Oliver’s Creole Jazz Band med Louis Armstrong | Snake Rag | 1923 |
| Seventh Avenue | Jelly Roll Morton | Jelly Roll Blues | 9 juli 1924, Gennett 5552 |
| West 10th Street | Jimmy Blythe | Chicago Stomp | april 1924, Paramount 12207 |
| Sheridan Square | Bix Beiderbecke and His Rhythm Jugglers | Davenport Blues | 26 januari 1925, Gennett |
| Seventh Avenue vid Tenth Street | Louis Armstrong and his Hot Five | Muskrat Ramble | 26 februari 1926, OKeh 8300 |
| Sheridan Square | Bessie Smith | Dixie Flyer Blues | 15 maj 1925, Columbia |

Musiken i klubbarna är skriven för spelet och spelas ton för ton av inspelade instrument: Versilian Community Sample Library, Virtuosity Drums, Karoryfer Meatbass och Weresax (alla CC0) och Splendid Grand Piano (public domain).

## Material
- Människornas kroppar, hår och en del kläder: MakeHuman och dess gemenskap, CC0. Se `tools/ny/human/README.md`.
- Neonbokstäverna bygger på Hersheys enstrecksbokstäver. Skyltarna är satta i typsnitt med OFL-licens.
- Klubbarna är tolkningar. Skyltar, affischer och inredning är spelets egna, musiker och New York-bor är påhittade. Bara Mondrian är en verklig person, och hans repliker är fiktiva.
