// =====================================================================
//  Spara och fortsätta: varje hjälte har ett eget sparat spel
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// Allt sparas i webbläsaren (localStorage) på just den här datorn.
// Spelet sparas av sig självt när man byter rum, var 10:e sekund,
// när man stänger fliken och när man väljer "Spara och byt spelare".
const SAVE_KEY = 'templens-skatt:spel', HERO_KEY = 'templens-skatt:hjaltar';
function readLS(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

// ---------- Egna hjältar ----------
const LOOKS = {
  shirt: ['#2f6fd6', '#2fa84f', '#c0392b', '#8e44ad', '#e67e22', '#f1c40f', '#e84393', '#1abc9c', '#34495e', '#ecf0f1'],
  cap:   ['#c0392b', '#e0b020', '#2f6fd6', '#2fa84f', '#8e44ad', '#e84393', '#1abc9c', '#222222', '#ecf0f1', '#e67e22'],
  hair:  ['#6b3e1f', '#2b1a10', '#e0b050', '#c0602a', '#9a9a9a', '#111111'],
  skin:  ['#f1c27d', '#ffdbac', '#e0ac69', '#c68642', '#8d5524'],
};
const KINDS = [
  { speed: 62, dmg: 2, cd: 0.38, desc: ['STARK', 'Slår hårdare'] },
  { speed: 92, dmg: 1, cd: 0.30, desc: ['SNABB', 'Springer fortare'] },
];
const MAX_CUSTOM = 6;
// En egen hjälte sparas som namn + val (index), och blir en hel hjälte här
function makeHero(c) {
  const k = KINDS[c.kind] || KINDS[0];
  return { id: c.id, name: c.name, custom: true, look: c.look, kind: c.kind,
           shirt: LOOKS.shirt[c.look.shirt], cap: LOOKS.cap[c.look.cap], hair: LOOKS.hair[c.look.hair], skin: LOOKS.skin[c.look.skin],
           speed: k.speed, dmg: k.dmg, cd: k.cd, desc: k.desc, col: c.kind ? '#8fe3ff' : '#ff9a7a' };
}
let customHeroes = readLS(HERO_KEY, []).map(makeHero);
const allHeroes = () => HEROES.concat(customHeroes);
const heroId = h => h.id || h.name;
function storeHeroes() {
  writeLS(HERO_KEY, customHeroes.map(h => ({ id: h.id, name: h.name, kind: h.kind, look: h.look })));
}
function deleteHero(id) {
  customHeroes = customHeroes.filter(h => h.id !== id); storeHeroes(); deleteSave(id);
}

// ---------- Sparade spel ----------
let saveCache = null;   // läses bara en gång, så startskärmen inte läser om allt varje bildruta
const allSaves = () => saveCache || (saveCache = flyttaGamla(readLS(SAVE_KEY, {})));
// Förr sparades tvillingarnas spel under deras namn. Nu har de fasta id:n, så att man kan byta namn.
function flyttaGamla(s) {
  for (const h of HEROES) if (s[h.name] && !s[h.id]) { s[h.id] = Object.assign({}, s[h.name], { hero: h.id }); delete s[h.name]; writeLS(SAVE_KEY, s); }
  return s;
}
function deleteSave(id) { const s = allSaves(); delete s[id]; writeLS(SAVE_KEY, s); }
// Ett annat fönster med spelet kan ha sparat: läs om då
addEventListener('storage', e => { if (e.key === SAVE_KEY) saveCache = null; });
const NO_SAVE = new Set(['title', 'create', 'dead', 'win']);
function saveGame() {
  if (!P || !world || !cur || NO_SAVE.has(state)) return false;
  const w = {};
  for (const id in world) w[id] = Object.assign({}, world[id], { grid: world[id].grid.map(r => r.join('')) });
  const data = {
    v: 1, t: Date.now(), hero: heroId(hero), mapId, world: w,
    p: Object.assign({}, P, { hits: null, atk: 0, cd: 0, kx: 0, ky: 0 }),
    sets: { opened: [...opened], clues: [...clues], riddlesSolved: [...riddlesSolved], usedRiddles: [...usedRiddles],
            unlocked: [...unlocked], owned: [...owned], visited: [...visited], questGot: [...questGot],
            questDone: [...questDone], questMet: [...questMet] },
    vals: { bossDead, bossMet, playTime, stunHint, oreHits, mineDone, minerMet, minerPaid, sphinxDone, riddleCount, dayT },
  };
  const all = allSaves(); all[data.hero] = data;
  return writeLS(SAVE_KEY, all);
}
function loadGame(id) {
  const d = allSaves()[id], h = allHeroes().find(x => heroId(x) === id);
  if (!d || !h) return false;
  hero = h;
  world = {};
  for (const k in d.world) world[k] = Object.assign({}, d.world[k], { grid: d.world[k].grid.map(r => r.split('')) });
  P = d.p; P.hits = null; P.inv = 1;
  if (P.hp <= 0) P.hp = P.maxHp;
  const s = d.sets;
  opened = new Set(s.opened); clues = new Set(s.clues); riddlesSolved = new Set(s.riddlesSolved); usedRiddles = new Set(s.usedRiddles);
  unlocked = new Set(s.unlocked); owned = new Set(s.owned); visited = new Set(s.visited); questGot = new Set(s.questGot);
  questDone = new Set(s.questDone); questMet = new Set(s.questMet);
  ({ bossDead, bossMet, playTime, stunHint, oreHits, mineDone, minerMet, minerPaid, sphinxDone, riddleCount, dayT } = d.vals);
  clangHint = 0; mineHint = 0; nightT = 2;
  const p = dayPhase(); daySeg = p < .5 ? 0 : p < .6 ? 1 : p < .9 ? 2 : 3;
  state = 'play';
  const x = P.x, y = P.y;
  changeMap(d.mapId, Math.floor((x + 5) / T), Math.floor((y + 5) / T));
  P.x = x; P.y = y;
  toastMsg(`Välkommen tillbaka, ${hero.name}!`);
  return true;
}
// Kort text om ett sparat spel, till startskärmen
function saveInfo(d) {
  if (!d) return null;
  const m = d.world[d.mapId], name = m ? m.name : 'Byn';
  return { place: name.split(' · ')[0], clues: d.sets.clues.length, coins: d.p.coins, mins: Math.floor(d.vals.playTime / 60) };
}

let autoSaveT = 10;
function autoSave(dt) { autoSaveT -= dt; if (autoSaveT <= 0) { autoSaveT = 10; saveGame(); } }
addEventListener('pagehide', () => saveGame());
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
