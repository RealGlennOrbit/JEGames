# JEGames – spelportalen

Alla spel på en sida, med föräldraläge och speltidsgräns. Inget behöver installeras och ingen server behövs.

## Så hänger det ihop
Portalen visas med GitHub Pages på `https://jegames.bikupan.it`. Filen `CNAME` innehåller adressen, så ta inte bort den.

Allt är vanliga webbfiler. Mappen går lika bra att lägga på ett webbhotell.

## Lägga till ett spel
1. Lägg spelets mapp i `spel`, till exempel `spel/nyttspel/`. Startsidan ska heta `index.html`.
2. Lägg en stående bild (4:5) i `bilder`.
3. Lägg till en rad i `spel.js`. `id` ska vara samma som mappens namn. Lägg till `grupp:'skolspel'` om spelet ska ligga under rubriken Skolspel.
4. Skriv den här raden direkt efter `<meta charset="utf-8">` i spelets `index.html`:

   `<script src="../../vakt.js" data-spel="nyttspel"></script>`

Raden ger spelet husknappen, speltiden och kontrollen av föräldrarnas val.

## Spelare
Knappen **Byt** uppe till höger i portalen byter spelare. Varje spelare har egna sparade spel i alla spel, även i nya spel som läggs till. Den som spelar nu har sina spel i `localStorage` som vanligt, de andra spelarnas spel ligger i webbläsarens IndexedDB. Byt namn eller ta bort spelare under **För föräldrar**. Varje spelare har också egen speltid, som ställs in under **För föräldrar**. En ny spelare får samma gräns som den som spelar nu. Om en PIN-kod finns måste en vuxen skriva den för att skapa en ny spelare. PIN-koden och tvillingarnas namn gäller alla spelare.

## Familjesynk
Spelen, spelarna, speltiden och PIN-koden kan följa med mellan familjens enheter. Det fungerar bara med familjekoden, och för alla andra är portalen som vanligt.

- Servern är mappen `server/jegames-synk`. Den ligger på webbhotellet, på `https://bikupan.it/jegames-synk/`. GitHub Pages kör inte PHP, så kopian här i repot används inte.
- Installera genom att öppna `installera.php` och välja familjekoden. Då skapas `config.php` och mappen `data`. Radera sedan `installera.php`. Ny kod: radera `config.php` och installera igen.
- Koppla en enhet: öppna `https://jegames.bikupan.it/#synk`, tryck på **För föräldrar** och fyll i **Synka mellan enheter**. Delen syns bara med `#synk` eller på enheter som redan är kopplade.
- Adressen och familjekoden sparas bara i webbläsaren, aldrig i repot.
- Portalen synkar när den öppnas, varje minut och innan man byter spelare. Spelen skickar sparade spel och speltid varje minut.
- Samma spelare ska inte spela på två enheter samtidigt. Den som sparar sist gäller.
- Servern sparar en kopia per dag i `data` och behåller de sju senaste.
- Om portalen ska ligga på en annan adress: lägg till den i `URSPRUNG` i `config.php`.

## Pekskärm
Spel som bara styrs med tangentbord kan få en spak och knappar på mobil och surfplatta. Skriv `data-pek` på raden med `vakt.js`, till exempel `data-pek='{"styr":"pilar","knappar":[["Hoppa","Space"],["Använd","KeyE"]]}'`. `styr` är `pilar` eller `wasd`. Knapparnas koder är samma som tangenternas (`KeyF`, `Space`, `Enter`, `Escape`). Högst fyra knappar, den första blir störst. Lägg till `"dold":"#meny"` (en CSS-väljare) om spaken ska gömmas medan spelets egna menyer syns.

## Figurkod
För att byta till en spelare behövs spelarens hemliga figurkod: fyra av nio figurer. Den väljs första gången man byter till spelaren. Har barnet glömt den trycker en vuxen på **Glömt koden?** och skriver PIN-koden, eller nollställer koden under **För föräldrar → Spelare och speltid**. Den som spelar nu behöver ingen kod. Bara ett kontrollvärde av koden sparas i webbläsaren.

## Spel som inte visas i portalen
Ta bort spelets rad i `spel.js` och skriv `data-olistad="ja"` på raden med `vakt.js`. Spelet öppnas då bara med sin adress. Kubvärlden är ett sådant: `https://jegames.bikupan.it/spel/kubvarlden/`.

## Efter en ändring i vakt.js eller spel.js
Kör `python3 stampla.py` innan du laddar upp. Då får länkarna ett nytt versionsnummer, och webbläsarna hämtar de nya filerna i stället för gamla sparade kopior.

## Filerna
| Fil | Innehåll |
|---|---|
| `index.html` | Portalen och föräldraläget |
| `spel.js` | Listan över spel |
| `vakt.js` | Speltid, PIN-kod, dolda spel och familjesynk |
| `server/jegames-synk/` | Familjesynkens PHP-filer, för webbhotellet |
| `spel/` | Spelen, ett i varje mapp |
| `bilder/`, `typsnitt/` | Bilder och typsnitt |

## Bra att veta
- Föräldrarnas val och sparade spel finns i webbläsaren på varje enhet.
- PIN-koden är en barnspärr, inget riktigt lås.
- Alla kan läsa filerna på GitHub. Skriv inte in riktiga namn på barn i dem.
- Utan internet kan du dubbelklicka på `index.html`. En del webbläsare delar då inte föräldrarnas val mellan portalen och spelen. Starta i så fall `python3 -m http.server` i mappen och öppna `http://localhost:8000`.
- Skolläget i Underverkens gåtor är avstängt här. Det slås på med adressen i `spel/underverkens-gator/js/config.js`.
- Tvillingarnas namn skrivs in under **För föräldrar** och sparas bara i webbläsaren.
- Om ett spel inte sparar själv: lägg till `data-sparas="nej"` på raden med `vakt.js`, så varnar husknappen.
