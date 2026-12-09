# Tvillingarna och Templens Skatt

Ett äventyrsspel i webbläsaren för barn 7–10 år. Det är bara statiska filer, så spelet fungerar direkt på GitHub Pages eller när man öppnar `index.html` i en webbläsare.

## Styrning

Instruktionerna i spelet visar tangentbordet (piltangenter, Mellanslag, Tab, Q, H och P). Joystick med en knapp och handkontroll fungerar precis som förut.

Spelet går att spela med **fyrvägsjoystick och en knapp**, med tangentbord eller med en handkontroll (USB/Bluetooth via Gamepad API).

| Joystick / tangentbord | Gör |
|---|---|
| Joystick, pilar eller WASD | Gå, välja i menyer |
| **Knappen** (Mellanslag, Enter, E, Z, X, Ctrl, Alt, Shift eller valfri knapp på handkontrollen) | Prata och öppna om något finns nära, annars slå |
| **Håll in knappen** | Öppna ryggsäcken: byt vapen eller drick hälsodryck |

Extra genvägar på tangentbordet: Q byter vapen, H dricker hälsodryck, Esc eller P pausar och stänger menyer, och 1–9 väljer i menyer.

## Spara, byta spelare och egen hjälte

- **Varje hjälte har ett eget sparat spel.** Spelet sparas av sig självt när man kommer till ett nytt ställe, var 10:e sekund och när man stänger fliken. Det sparas i webbläsaren (localStorage), så det finns kvar på samma dator och i samma webbläsare.
- **Byta spelare:** håll in knappen för att öppna ryggsäcken och välj **Paus · spara · byt spelare** (eller tryck Esc/P). Välj **Byt spelare** så kommer startskärmen fram och nästa person väljer sin hjälte.
- **Fortsätta:** på startskärmen visar en hjälte med sparat spel var den är och hur långt den har kommit. Tryck på knappen och välj **Fortsätt**, eller **Börja om från början**.
- **Egen hjälte:** tryck ↓ på startskärmen till den lilla knappen **✎ Egen hjälte** längst ner till höger. Skriv namnet med bokstavstavlan (joysticken väljer, knappen skriver) eller direkt på tangentbordet. Välj sedan tröja, keps, hår, hud och om hjälten ska vara STARK eller SNABB. Egna hjältar kan ändras eller tas bort från startskärmen. Det får finnas 6 egna hjältar.
- När bokstavstavlan är öppen skriver bokstavstangenterna (även E, Z och X) bokstäver. Ctrl, Alt, Shift och knappar på handkontrollen fungerar fortfarande som knappen.
- När skatten är hittad tas hjältens sparade spel bort, så nästa gång börjar äventyret om med en ny värld.

## Anpassat för 7–10 år

- Kort och enkel text.
- Lättare gåtor. Svarar man fel tas det svaret bort och man får försöka igen.
- Snällare monster: de gör mindre skada och nattens mosstroll och spöken är färre och långsammare.
- Fler hjärtan från start, och en hälsodryck dricks automatiskt när hjärtana nästan är slut.

## Filer

| Fil | Innehåll |
|---|---|
| `index.html` | Sidan som laddar allt |
| `css/style.css` | Utseendet på sidan |
| `js/core.js` | Rityta och slumpfunktioner |
| `js/input.js` | Styrning: tangentbord, joystick och handkontroll |
| `js/data.js` | Hjältar, teman och kartor |
| `js/world.js` | Slumpar fram världen |
| `js/state.js` | Vapen, gåtor, ryggsäck, dag och natt |
| `js/game.js` | Spellogiken |
| `js/save.js` | Spara och fortsätta, egna hjältar |
| `js/menu.js` | Startskärmen och "Egen hjälte" |
| `js/draw-*.js` | Allt som ritas |
| `js/main.js` | Startar spelet |

Filerna är vanliga skript, inte moduler. Därför fungerar spelet både på GitHub Pages och om man bara dubbelklickar på `index.html`. Ingen byggprocess behövs.

## Det här finns i spelet

- **Byn, Berget och Toppen** med tre tempel, ledtrådar och Monsterkungen.
- **Portaler**: en skylt vid varje portal visar vart den går.
  - Byn ↔ Gruvvärlden ↔ Djungeln
  - Toppen ↔ Molnvärlden ↔ Godislandet
  - Berget ↔ Isvärlden
- **Isvärlden**: isen är hal så man glider. Hitta pingvinens 5 isstjärnor och få ett extra hjärta.
- **Djungeln**: plocka apans 6 bananer och få diamanter och mynt.
- **Godislandet**: hitta bagarens 8 godisbitar och få hälsodrycker och mynt.
- **Gruvvärlden**: prata med gruvarbetaren och få en hacka. Hugg diamanter (10 p) och guld (5 p). Vid 100 poäng är världen klarad.
- **Hus**: köp huset i Byn eller flytta in i den övergivna stugan i Bergspasset. Sov i sängen för att hoppa över natten. Svimmar du vaknar du hemma.
- **Dag och natt**: när det mörknar kommer mosstroll och spöken fram utomhus. När solen går upp flyr de.
- **Vapen**: träsvärd, järnsvärd, stridsyxa, spjut, pilbåge, hacka och diamantsvärd. Köp i butiken eller byt till dig hos handlaren. Byt vapen i ryggsäcken.
- **Gåtor**: gåtstenar finns på Berget, Toppen, i Bergspasset, i Molnvärlden och i grottan. Sfinxen i Molnvärlden har tre gåtor i rad.
- **Bergen**: grottan på Berget leder genom tre grottrum (ett är spärrat tills du löst en gåta) ut till det hemliga Bergspasset.

## Lägga upp på GitHub Pages

1. Gå till repot på GitHub → **Settings** → **Pages**.
2. Under **Build and deployment**, välj **Source: Deploy from a branch**.
3. Välj grenen (t.ex. `main`) och mappen **/ (root)**, tryck **Save**.
4. Efter någon minut finns spelet på `https://<användarnamn>.github.io/JEGames/`.

Observera: på ett gratiskonto måste repot vara **publikt** för att GitHub Pages ska fungera.
