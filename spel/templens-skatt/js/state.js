// =====================================================================
//  Speltillstånd, vapen, gåtor, ryggsäck och dag/natt
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Speltillstånd ----------
let state = 'title', sel = 0, hero = HEROES[0], P = null, world = null, cur = null;
let mapId = 'by', grid = null, mons = [], picks = [], parts = [], shots = [], waves = [], floats = [], spikes = [], bg = null;
let opened = new Set(), clues = new Set(), bossDead = false, bossMet = false, pillarHits = {};
let dialog = null, shop = null, travel = null, toast = null, mapLabelT = 0, playTime = 0, spikeT = 0;
let shakeT = 0, shakeM = 0, fadeT = 0, gameT = 0, stunHint = false, clangHint = 0;
let arrows = [], portalFx = [], choice = null, portal = null;
let dayT = 0, daySeg = 0, nightT = 2;
let riddlesSolved = new Set(), usedRiddles = new Set(), unlocked = new Set(), owned = new Set(), visited = new Set();
let questGot = new Set(), questDone = new Set(), questMet = new Set();
let oreHits = {}, mineHint = 0, mineDone = false, minerMet = false, minerPaid = false, sphinxDone = false, riddleCount = 0;
const START = [9, 10];
const DAY_LEN = 200;   // sekunder för ett helt dygn

// ---------- Vapen ----------
// spr: figur som pekar åt höger [x, y, b, h, färg, ingenKontur]
const WEAPONS = {
  tra:     { n: 'Träsvärd', tip: 'vanligt svärd',     dmg: 0, cd: 1,    spr: [[6, -1, 10, 3, '#c9a36a'], [4, -3, 2, 7, '#8b5a2b'], [2, -1, 3, 3, '#5a3a1a']] },
  jarn:    { n: 'Järnsvärd', tip: 'starkare svärd',    dmg: 1, cd: 1,    spr: [[6, -1, 11, 3, '#bcd4ff'], [4, -3, 2, 7, '#8b5a2b'], [2, -1, 3, 3, '#5a3a1a']] },
  yxa:     { n: 'Stridsyxa', tip: 'slår jättehårt',    dmg: 2, cd: 1.6, kb: 1.5, spr: [[2, -1, 14, 2, '#8b5a2b'], [12, -6, 5, 9, '#9aa3ad'], [16, -5, 1, 7, '#e8eef4', 1]] },
  spjut:   { n: 'Spjut', tip: 'når långt',        dmg: 1, cd: 1.15, long: true, spr: [[0, -1, 22, 2, '#8b5a2b'], [21, -2, 6, 4, '#cfd8e2']] },
  bage:    { n: 'Pilbåge', tip: 'skjuter pilar',      dmg: 0, cd: 1.5, bow: true, spr: [[4, -7, 2, 14, '#8b5a2b'], [2, -8, 2, 2, '#8b5a2b'], [2, 6, 2, 2, '#8b5a2b'], [6, -7, 1, 14, '#eeeeee', 1]] },
  hacka:   { n: 'Hacka', tip: 'hugger diamanter',        dmg: 0, cd: 1.2, mine: true, spr: [[2, -1, 12, 2, '#8b5a2b'], [11, -6, 3, 12, '#8a8f99'], [12, -6, 1, 3, '#c8ced6', 1]] },
  diamant: { n: 'Diamantsvärd', tip: 'bästa svärdet', dmg: 3, cd: .85, spr: [[6, -1, 13, 3, '#7ff0ff'], [7, 0, 11, 1, '#e8ffff', 1], [4, -3, 2, 7, '#4a3a8a'], [2, -1, 3, 3, '#2a1e5a']] },
};
const hasW = k => P.weapons.includes(k);
function giveWeapon(k) { if (!hasW(k)) P.weapons.push(k); P.weapon = k; }
// Vrid en figur som pekar åt höger till rätt håll
function rotRects(rs, dir) {
  return rs.map(([x, y, w, h, c, f]) => dir === 'right' ? [x, y, w, h, c, f] : dir === 'left' ? [-x - w, y, w, h, c, f]
    : dir === 'down' ? [-y - h, x, h, w, c, f] : [y, -x - w, h, w, c, f]);
}

// ---------- Gåtor ---------- (första svaret är det rätta)
const RIDDLES = [
  { q: 'Vad blir blötare ju mer det torkar?', o: ['En handduk', 'En sten', 'En bok'] },
  { q: 'Vad har tänder men kan inte bita?', o: ['En kam', 'En haj', 'En hund'] },
  { q: 'Vad har fyra ben men kan inte gå?', o: ['Ett bord', 'En katt', 'En häst'] },
  { q: 'Vad har en hals men inget huvud?', o: ['En flaska', 'En giraff', 'En boll'] },
  { q: 'Vad har ett öga men kan inte se?', o: ['En nål', 'En uggla', 'En fisk'] },
  { q: 'Vad faller från himlen på vintern och är vitt?', o: ['Snö', 'Löv', 'Äpplen'] },
  { q: 'Vilken färg blir det om man blandar blått och gult?', o: ['Grönt', 'Rött', 'Lila'] },
  { q: 'Hur många ben har en spindel?', o: ['Åtta', 'Sex', 'Fyra'] },
  { q: 'Vad har tangenter men kan inte öppna dörrar?', o: ['Ett piano', 'En nyckel', 'En dörr'] },
  { q: 'Vad springer men har inga ben?', o: ['Vattnet i en bäck', 'En katt', 'En stol'] },
  { q: 'Vad blir större ju mer man gräver i det?', o: ['Ett hål', 'En sten', 'En kaka'] },
  { q: 'Jag har vingar men är ingen fågel. Jag flyger högt med människor i. Vad är jag?', o: ['Ett flygplan', 'En fjäril', 'En båt'] },
  { q: 'Vad är gult, böjt och växer på träd?', o: ['En banan', 'En gurka', 'En morot'] },
  { q: 'Vilket djur har en snabel?', o: ['Elefanten', 'Lejonet', 'Kon'] },
  { q: 'Vad är 4 + 4?', o: ['Åtta', 'Sju', 'Nio'] },
  { q: 'Vad har händer men kan inte vinka?', o: ['En klocka', 'En apa', 'En robot'] },
    { q: 'Ju mer du tar av mig, desto fler blir kvar efter dig. Vad är jag?', o: ['Fotsteg', 'Kakor', 'Mynt'] },
]
function nextRiddle() {
  if (usedRiddles.size >= RIDDLES.length) usedRiddles.clear();
  let i; do { i = R(0, RIDDLES.length - 1); } while (usedRiddles.has(i));
  usedRiddles.add(i); return RIDDLES[i];
}
// Fel svar? Då tas det svaret bort och man får försöka igen.
function askRiddle(title, onRight, r, opts) {
  r = r || nextRiddle(); opts = opts || shuffle(r.o.slice());
  ask(title, r.q, opts, i => {
    if (opts[i] === r.o[0]) return onRight();
    const left = opts.filter((_, j) => j !== i);
    say([`Hmm, "${opts[i]}" var inte rätt. Försök igen!`], () => askRiddle(title, onRight, r, left));
  });
}
function swapWeapon() {
  if (P.weapons.length > 1) { const i = (P.weapons.indexOf(P.weapon) + 1) % P.weapons.length; P.weapon = P.weapons[i]; toastMsg(`Vapen: ${WEAPONS[P.weapon].n}`); }
  else toastMsg('Du har bara ett vapen. Köp eller byt till dig fler!');
}
function drinkPotion(auto) {
  if (P.potions > 0 && P.hp < P.maxHp) {
    P.potions--; P.hp = Math.min(P.maxHp, P.hp + 6);
    toastMsg(auto ? 'Du drack en hälsodryck! Puh!' : 'Glugg glugg! Du mår bättre.');
    const c = ctr(P); poof(c.x, c.y, '#ff8a9a', 10);
  } else if (!auto) toastMsg(P.potions === 0 ? 'Du har inga hälsodrycker.' : 'Du är redan pigg!');
}
// Ryggsäcken: byt vapen eller drick – nås med joysticken och en knapp
function openBag() {
  const list = P.weapons.slice();
  const opts = list.map(k => (k === P.weapon ? '✓ ' : '') + WEAPONS[k].n + ' – ' + WEAPONS[k].tip);
  opts.push(`Drick hälsodryck (du har ${P.potions})`, 'Paus · spara · byt spelare', 'Stäng ryggsäcken');
  ask('RYGGSÄCKEN', 'Välj ett vapen, eller drick en hälsodryck.', opts, i => {
    if (i < list.length) { P.weapon = list[i]; toastMsg(`Nu har du: ${WEAPONS[P.weapon].n}`); }
    else if (i === list.length) drinkPotion();
    else if (i === list.length + 1) openPause();
  });
  choice.sel = list.indexOf(P.weapon);
}
const genitive = n => /[sxz]$/i.test(n) ? n : n + 's';   // Annas, Olles, men Hans
// Paus: spelet sparas, och nästa spelare kan ta över
function openPause() {
  saveGame();
  ask('PAUS', `${genitive(hero.name)} spel är sparat. Vill du spela vidare, eller ska någon annan spela?`,
      ['Spela vidare', 'Byt spelare'], i => {
        if (i === 1) { saveGame(); toTitle(`${genitive(hero.name)} spel är sparat. Vem spelar nu?`); }
      });
}
function ask(title, text, opts, onPick) { choice = { title, text, opts, sel: 0, onPick }; state = 'choice'; }

// ---------- Dag och natt ----------
const dayPhase = () => (dayT % DAY_LEN) / DAY_LEN;
function darkness() {
  const p = dayPhase();
  if (p < .5) return 0;
  if (p < .6) return (p - .5) / .1;
  if (p < .9) return 1;
  return 1 - (p - .9) / .1;
}
const dayName = () => { const p = dayPhase(); return p < .5 ? 'DAG' : p < .6 ? 'KVÄLL' : p < .9 ? 'NATT' : 'GRYNING'; };

function newGame() {
  P = { x: 0, y: 0, w: 10, h: 10, dir: 'down', hp: 12, maxHp: 12, coins: 15, potions: 2,
        weapons: ['tra'], weapon: 'tra', gems: 0, minePts: 0, lamp: false, home: null,
        shield: false, heart: false, atk: 0, cd: 0, inv: 0, kx: 0, ky: 0, hits: null, walk: 0 };
  world = genWorld();
  opened = new Set(); clues = new Set(); bossDead = false; bossMet = false; playTime = 0; stunHint = false; clangHint = 0;
  riddlesSolved = new Set(); usedRiddles = new Set(); unlocked = new Set(); owned = new Set(); visited = new Set(['by']);
  questGot = new Set(); questDone = new Set(); questMet = new Set();
  oreHits = {}; mineDone = false; minerMet = false; minerPaid = false; sphinxDone = false; riddleCount = 0;
  dayT = DAY_LEN * .05; daySeg = 0; nightT = 2;
  state = 'play';
  changeMap('by', START[0], START[1]);
  const other = HEROES.find(h => h !== hero).name;
  say([
    hero.custom ? `Byäldsten: Hej ${hero.name}! Tvillingarna ${HEROES[0].name} och ${HEROES[1].name} är ute och letar. Lyssna nu!`
                : `Byäldsten: Hej ${hero.name}! Din bror ${other} är ute och letar. Lyssna nu!`,
    'Byäldsten: Byns stora skatt är borta! Någon har tagit den.',
    'Byäldsten: Leta efter ledtrådar i templen. Det första templet ligger här i byn.',
    'Byäldsten: Linbanan tar dig upp till bergen. Det kostar 5 mynt.',
    'Byäldsten: Den lila portalen leder till en gruva med diamanter! Det finns fler portaler till andra världar.',
    'Byäldsten: När det blir mörkt kommer busiga nattmonster. Men de är inte så starka.',
    'Så spelar du: Gå med PILTANGENTERNA.',
    'Tryck på MELLANSLAG för att slå, prata och öppna kistor.',
    'Tryck Q för att byta vapen och H för att dricka hälsodryck. TAB öppnar ryggsäcken.',
    'Tryck P när du vill pausa, spara eller byta spelare.',
  ]);
}
