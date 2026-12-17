// =====================================================================
//  Hjältar, rutor, teman och kartor
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Hjältarna ----------
// Namnen väljs i portalens föräldraläge (vakt.js) och sparas bara i webbläsaren.
const HEROES = [
  { id: 'rod', name: VAKT.figur(0),  shirt: '#2f6fd6', cap: '#c0392b', speed: 62, dmg: 2, cd: 0.38, desc: ['STARK', 'Slår hårdare'], col: '#7fb0ff' },
  { id: 'gul', name: VAKT.figur(1), shirt: '#2fa84f', cap: '#e0b020', speed: 92, dmg: 1, cd: 0.30, desc: ['SNABB', 'Springer fortare'], col: '#7fe39a' },
];

// ---------- Rutor ----------
// .=mark ,=stig f=blommor  #=sten/vägg T=lövträd Y=gran r=sten b=buske ~=vatten o=grop ^=spikfälla
// P=tempelsten 1/2/3=tempeldörr S=butik U/L=linbana upp/ner C=kista N=byäldste K=ledtråd x=utgång D=uppgång
// O=portal h=hus V=handlare M=gruvarbetare F=sfinx R=gåtsten G=grotta v=gruvgång
// Z=säng w=bord e=eldstad *=diamant &=guldmalm I=pingvin J=apa B=bagare
const WALK = new Set('.,f123xD^Gv'.split(''));
const ACTIVE = 'CSLUNKOhVRMFZIJB';
const DIRS4 = [[0, 1], [1, 0], [-1, 0], [0, -1]];

const THEMES = {
  by:     { g: '#5fa349', g2: '#4f8f3b', g3: '#7cc25e', path: '#c09a62', wall: '#2f6b2a', wallTop: '#3f8338', rock: '#8d8d86' },
  berg:   { g: '#9a9a5e', g2: '#86874f', g3: '#b2b274', path: '#a8916a', wall: '#5e574f', wallTop: '#7b7368', rock: '#8a8278' },
  topp:   { g: '#e3ebf0', g2: '#c9d6df', g3: '#f7fbfd', path: '#b9c2cc', wall: '#6d7581', wallTop: '#8e96a2', rock: '#7d8590' },
  temple: { g: '#c9a66b', g2: '#a8864e', g3: '#d9b97f', path: '#a88a5a', wall: '#5e4020', wallTop: '#8a6a3a', rock: '#7a6a5a' },
  gruva:  { g: '#7a6a55', g2: '#685a47', g3: '#8c7b64', path: '#9a8462', wall: '#3e342b', wallTop: '#574a3e', rock: '#77706a' },
  gang:   { g: '#5a4836', g2: '#4a3a2a', g3: '#6a5642', path: '#6e5a44', wall: '#2e2218', wallTop: '#4a3826', rock: '#6e5e4e' },
  grotta: { g: '#4f4b5c', g2: '#423e4e', g3: '#5e5a70', path: '#625c72', wall: '#26222e', wallTop: '#3a3546', rock: '#6a6478' },
  moln:   { g: '#dcecff', g2: '#c4dcf5', g3: '#ffffff', path: '#b8d2ee', wall: '#9cbde2', wallTop: '#c9def5', rock: '#e8f2ff' },
  is:      { g: '#cfe9f7', g2: '#b4d8ee', g3: '#eef8ff', path: '#a8cfe8', wall: '#6f9cc0', wallTop: '#9cc4e2', rock: '#b8d4ea' },
  djungel: { g: '#3f8f3a', g2: '#2f7a2e', g3: '#5aab48', path: '#9a7a4a', wall: '#1f4f1f', wallTop: '#2f6a2a', rock: '#7a8a6a' },
  godis:   { g: '#ffd6ea', g2: '#ffc0de', g3: '#fff0f8', path: '#ffe9a8', wall: '#8a4a2a', wallTop: '#a8603a', rock: '#ff9ac8' },
  hus:    { g: '#b0804a', g2: '#94693a', g3: '#c4925a', path: '#a8784a', wall: '#5a3a1e', wallTop: '#7a5230', rock: '#888888' },
};

// ---------- Utomhuskartor (fasta delar – resten slumpas) ----------
const OPEN = 'T..................T';
const BOX = '#..................#', ROCKS = '####################';
// Ett rum med kanter av sten. mods = { radnummer: 'hela raden' }
const boxRows = mods => Array.from({ length: 15 }, (_, y) => mods[y] || (y === 0 || y === 14 ? ROCKS : BOX));
const OUT = {
  by: { name: 'Byn', theme: 'by', start: [9, 10], obst: ['T', 'T', 'T', 'b', 'b', 'r'], flowers: 12, pond: true, mon: null,
    labels: [['BUTIK', 4.5, 4.55], ['TEMPEL 1', 9.5, 1.6], ['LINBANA', 17.5, 2.75], ['HANDLARE', 12.5, 6.6],
             ['HUS TILL SALU', 14.5, 8.6]],
    rows: ['TTTTTTTTTTTTTTTTTTTT', 'T.......PPP......U.T', 'T.......P1P........T', OPEN,
           'T..SSS.............T', 'T..SSS.............T', OPEN, 'T......N....V......T',
           OPEN, 'T............hhh...T', 'T............hhh...T', OPEN, 'T..O...............T', OPEN, 'TTTTTTTTTTTTTTTTTTTT'] },
  berg: { name: 'Berget', theme: 'berg', obst: ['r', 'r', 'Y', 'Y', 'b'], flowers: 6, pond: false,
    mon: { n: [3, 4], pool: ['slime', 'bat', 'spider'] },
    labels: [['TEMPEL 2', 7.5, 1.6], ['LINBANA', 16.5, 2.75], ['LINBANA', 2.5, 12.9], ['GROTTA', 18.3, 6.6]],
    rows: boxRows({ 1: '#.....PPP.......U..#', 2: '#.....P2P..........#', 5: '#...............O..#', 7: '#..................G',
                    10: '#..........R.......#', 13: '#.L................#' }) },
  topp: { name: 'Toppen', theme: 'topp', obst: ['r', 'Y', 'Y', 'r'], flowers: 0, pond: false,
    mon: { n: [3, 5], pool: ['bat', 'spider', 'skeleton'] },
    labels: [['TEMPEL 3', 9.5, 1.6], ['LINBANA', 17.5, 12.9]],
    rows: boxRows({ 1: '#......PPPPP.......#', 2: '#......PP3PP.......#', 7: '#..O...............#',
                    10: '#.............R....#', 13: '#................L.#' }) },
  passet: { name: 'Bergspasset', theme: 'berg', from: 'G', obst: ['r', 'r', 'Y', '#', 'r', 'b'], flowers: 4, pond: false,
    mon: { n: [2, 3], pool: ['spider', 'bat', 'slime'] },
    labels: [['STUGA', 12, 1.6], ['GROTTA', 1.3, 6.6]],
    rows: boxRows({ 2: '#..........hhh.....#', 3: '#..........hhh.....#', 7: 'G..................#', 10: '#....R.............#' }) },
  gruva: { name: 'Gruvvärlden', theme: 'gruva', from: 'O', obst: ['r', 'r', 'r', '#'], flowers: 0, pond: false, mon: null,
    labels: [['GRUVAN', 9.5, 3.75], ['GRUVARBETAREN', 3.5, 4.6]],
    rows: boxRows({ 1: '#.......###........#', 2: '#.......#v#........#', 5: '#..M...............#', 9: '#..O...............#', 11: '#...............O..#' }) },
  moln: { name: 'Molnvärlden', theme: 'moln', from: 'O', obst: ['r', 'r', 'r'], flowers: 0, pond: false, mon: null,
    labels: [['SFINXEN', 9.5, 1.6]],
    rows: boxRows({ 2: '#........F.........#', 4: '#...............O..#', 7: '#...R..........R...#', 12: '#........O.........#' }) },
  is: { name: 'Isvärlden', theme: 'is', from: 'O', obst: ['r', 'Y', 'Y', 'r'], flowers: 0, pond: false,
    mon: { n: [1, 2], pool: ['bat'] },
    labels: [['PINGVINEN', 9.5, 1.6]],
    rows: boxRows({ 2: '#........I.........#', 12: '#........O.........#' }) },
  djungel: { name: 'Djungeln', theme: 'djungel', from: 'O', obst: ['T', 'T', 'b', 'b', 'Y'], flowers: 8, pond: true,
    mon: { n: [2, 3], pool: ['slime', 'slime', 'spider'] },
    labels: [['APAN', 9.5, 1.6]],
    rows: ['TTTTTTTTTTTTTTTTTTTT', 'T..................T', 'T........J.........T', 'T..................T', 'T..................T', 'T..................T', 'T..................T', 'T..................T', 'T..................T', 'T..................T', 'T..................T', 'T..................T',
           'T........O.........T', 'T..................T', 'TTTTTTTTTTTTTTTTTTTT'] },
  godis: { name: 'Godislandet', theme: 'godis', from: 'O', obst: ['T', 'b', 'r', 'b'], flowers: 0, pond: false, mon: null,
    labels: [['BAGAREN', 9.5, 1.6]],
    rows: boxRows({ 2: '#........B.........#', 12: '#........O.........#' }) },
};
// Portaler: i vilken ordning (uppifrån och ner) portalerna i varje värld leder vart
const PORTALS = { by: ['gruva'], gruva: ['djungel', 'by'], berg: ['is'], topp: ['moln'], moln: ['godis', 'topp'],
                  is: ['berg'], djungel: ['gruva'], godis: ['moln'] };
const SHORT = { by: 'BYN', gruva: 'GRUVAN', berg: 'BERGET', topp: 'TOPPEN', moln: 'MOLNEN', is: 'ISVÄRLDEN', djungel: 'DJUNGELN', godis: 'GODISLANDET' };
// Uppdrag i de nya världarna: samla saker och prata med figuren
const QUESTS = {
  is: { npc: 'I', who: 'Pingvinen', item: 'star', n: 5, things: 'isstjärnor',
    hello: ['Pingvinen: Hej! Jag har tappat mina fem ISSTJÄRNOR i snön.', 'Pingvinen: Kan du hitta dem åt mig? Det är halt här, så gå försiktigt!'],
    thanks: ['Pingvinen: Alla fem! Tack snälla du!', 'Pingvinen: Här får du ett EXTRA HJÄRTA. Nu tål du mer!'],
    reward: () => { P.maxHp += 2; P.hp = P.maxHp; } },
  djungel: { npc: 'J', who: 'Apan', item: 'banana', n: 6, things: 'bananer',
    hello: ['Apan: Uh uh! Jag är så hungrig! Mina sex BANANER har ramlat ner från träden.', 'Apan: Kan du plocka upp dem åt mig?'],
    thanks: ['Apan: Mums! Tack! Nu är jag mätt.', 'Apan: Här får du 3 DIAMANTER och 20 mynt som jag har hittat.'],
    reward: () => { P.gems += 3; P.coins += 20; } },
  godis: { npc: 'B', who: 'Bagaren', item: 'candy', n: 8, things: 'godisbitar',
    hello: ['Bagaren: Välkommen till Godislandet!', 'Bagaren: Jag ska baka en jättetårta, men jag behöver åtta GODISBITAR. Kan du hitta dem?'],
    thanks: ['Bagaren: Åtta godisbitar! Nu blir tårtan perfekt!', 'Bagaren: Här får du 3 HÄLSODRYCKER och 30 mynt. Tack!'],
    reward: () => { P.potions = Math.min(5, P.potions + 3); P.coins += 30; } },
};
const HOUSES = { by: { name: 'Huset i byn', price: 30 }, passet: { name: 'Den övergivna stugan', price: 0 } };
const HOUSE_ROWS = [ROCKS, ROCKS, ROCKS, ROCKS,
  '####.Z.....e....####', '####............####', '####.....ww.....####', '####............####',
  '####..........C.####', '####............####', '####............####', '#########xx#########', ROCKS, ROCKS, ROCKS];
const TEMPLES = {
  1: { rooms: 2, mon: { n: [3, 4], pool: ['slime', 'slime', 'bat', 'spider'] } },
  2: { rooms: 3, mon: { n: [4, 5], pool: ['slime', 'bat', 'spider', 'skeleton'] } },
  3: { rooms: 2, mon: { n: [5, 6], pool: ['bat', 'spider', 'skeleton', 'skeleton'] } },
};
const PARENT = { 1: 'by', 2: 'berg', 3: 'topp' };
const UP = { by: 'berg', berg: 'topp' };
const DOWN = { berg: 'by', topp: 'berg' };
const BOSS_LAYOUTS = [
  [[4, 4], [15, 4], [4, 10], [15, 10], [9, 7], [10, 7]],
  [[3, 3], [16, 3], [3, 10], [16, 10], [7, 7], [12, 7]],
  [[5, 3], [14, 3], [5, 10], [14, 10], [2, 7], [17, 7], [9, 5], [10, 5]],
  [[6, 4], [13, 4], [6, 9], [13, 9], [3, 7], [16, 7]],
];
