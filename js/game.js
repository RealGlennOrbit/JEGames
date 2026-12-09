// =====================================================================
//  Spellogik: monster, kollision, prata/öppna, bossen, butiken
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Monster ----------
const MSTATS = {
  slime:    { w: 10, h: 8,  hp: 2, dmg: 1, sp: 30 },
  bat:      { w: 10, h: 8,  hp: 2, dmg: 1, sp: 38 },
  spider:   { w: 12, h: 8,  hp: 3, dmg: 1, sp: 120 },
  skeleton: { w: 10, h: 12, hp: 3, dmg: 1, sp: 26 },
  boss:     { w: 24, h: 24, hp: 20, dmg: 2, sp: 28 },
  zombie:   { w: 10, h: 12, hp: 3, dmg: 1, sp: 20 },
  ghost:    { w: 10, h: 10, hp: 2, dmg: 1, sp: 30 },
};
function makeMon(type, px, py) {
  const st = MSTATS[type];
  return { type, x: px, y: py, w: st.w, h: st.h, hp: st.hp, maxHp: st.hp, dmg: st.dmg, sp: st.sp,
           inv: 0, kx: 0, ky: 0, t: 0.5 + Math.random(), hop: 0, vx: 0, vy: 0, ph: Math.random() * 6,
           mode: type === 'boss' ? 'recover' : 'wait', mt: 1.2, phase: 1, throwT: 2.5, summon: 7, anim: 0 };
}
const monAtTile = (type, tx, ty) => { const m = makeMon(type, 0, 0); m.x = tx * T + (T - m.w) / 2; m.y = ty * T + (T - m.h) / 2; return m; };

function spawnMonsters(spec, tx, ty) {
  const reach = bfs(grid, tx, ty);
  const c = shuffle([...reach].map(s => s.split(',').map(Number))
    .filter(([x, y]) => grid[y][x] === '.' && Math.abs(x - tx) + Math.abs(y - ty) >= 5));
  const n = R(spec.n[0], spec.n[1]);
  for (let i = 0; i < n && i < c.length; i++) mons.push(monAtTile(pick(spec.pool), c[i][0], c[i][1]));
}

const INTRO = {
  gruva: ['Du kliver ut ur portalen i GRUVVÄRLDEN!', 'Här under marken finns diamanter. Prata med gruvarbetaren!'],
  moln: ['Du svävar ut på mjuka moln... Det här är MOLNVÄRLDEN!', 'En mäktig sfinx bor här. Hon älskar gåtor.'],
  passet: ['Du har hittat ett hemligt BERGSPASS bakom grottorna!', 'Där borta står en gammal stuga. Undrar om någon bor där?'],
  is: ['Brrr! Du kliver ut i ISVÄRLDEN.', 'Akta! Isen är hal, så du glider när du går. Prata med pingvinen!'],
  djungel: ['Du kliver ut i den varma DJUNGELN!', 'Det låter som en apa någonstans. Gå och säg hej!'],
  godis: ['Mmm, det luktar sött! Det här är GODISLANDET!', 'Allt är gjort av godis. Bagaren vill visst ha hjälp.'],
  g0: ['Det är kallt och mörkt i Bergsgrottan...', 'Någonstans längre in sägs det finnas en väg ut i bergen.'],
};
function changeMap(id, tx, ty) {
  mapId = id; cur = world[id]; grid = cur.grid.map(r => r.slice());
  P.x = tx * T + 3; P.y = ty * T + 3; P.kx = P.ky = 0;
  mons = []; picks = []; parts = []; shots = []; waves = []; floats = []; pillarHits = {}; spikes = []; arrows = []; portalFx = [];
  nightT = 2;
  for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
    if (grid[y][x] === '^') spikes.push({ x, y, off: ((x + y) % 2) * 1.2 });
    if (grid[y][x] === 'O') portalFx.push({ x: x * T + 8, y: y * T + 8 });
  }
  if (!visited.has(id)) { visited.add(id); if (INTRO[id]) say(INTRO[id]); }
  P.vx = P.vy = 0;
  for (const [x, y] of cur.items || []) if (!questGot.has(`${id}:${x},${y}`))
    picks.push({ kind: 'quest', item: QUESTS[id].item, key: `${id}:${x},${y}`, x: x * T + 3, y: y * T + 3, w: 10, h: 10, t: Math.random() * 6 });
  if (cur.mon) spawnMonsters(cur.mon, tx, ty);
  if (cur.boss) {
    if (!bossDead) {
      const b = makeMon('boss', 0, 0); b.x = 160 - 12; b.y = 72 - 12; mons.push(b);
      if (!bossMet) {
        bossMet = true;
        say(['Monsterkungen: HA HA HA! Så ni hittade mig till slut...',
             'Monsterkungen: Min rustning av ben är hård som sten. Ingen kan skada mig!',
             'Monsterkungen: Skatten är MIN! Kom an då, lilla upptäckare!']);
      }
    } else picks.push({ kind: 'treasure', x: 154, y: 66, w: 12, h: 12, t: 0 });
  }
  buildBg(); mapLabelT = 2.2; fadeT = 0.35;
  saveGame();   // spara varje gång man kommer till ett nytt ställe
}

// ---------- Kollision ----------
function solidAt(px, py) {
  const tx = Math.floor(px / T), ty = Math.floor(py / T);
  if (tx < 0 || ty < 0 || tx >= 20 || ty >= 15) return true;
  return !WALK.has(grid[ty][tx]);
}
function blocked(x, y, w, h) {
  for (let yy = y; ; yy += 8) {
    const py = Math.min(yy, y + h - 0.01);
    for (let xx = x; ; xx += 8) {
      const px = Math.min(xx, x + w - 0.01);
      if (solidAt(px, py)) return true;
      if (px >= x + w - 0.01) break;
    }
    if (py >= y + h - 0.01) break;
  }
  return false;
}
function moveEnt(e, dx, dy) {
  if (dx && !blocked(e.x + dx, e.y, e.w, e.h)) e.x += dx;
  if (dy && !blocked(e.x, e.y + dy, e.w, e.h)) e.y += dy;
}
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const ctr = e => ({ x: e.x + e.w / 2, y: e.y + e.h / 2 });
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// ---------- Hjälpfunktioner ----------
function say(lines, onEnd) { dialog = { lines, i: 0, onEnd }; state = 'dialog'; }
function toastMsg(text) { toast = { text, t: 2.6 }; }
function shake(t, m) { shakeT = Math.max(shakeT, t); shakeM = Math.max(shakeM, m); }
function poof(x, y, c, n) { for (let i = 0; i < (n || 7); i++) parts.push({ x, y, vx: (Math.random() - .5) * 70, vy: (Math.random() - .5) * 70, t: .45, c }); }
function floatTxt(x, y, text, col) { floats.push({ x, y, text, col, t: .9 }); }
const bone = (x, y, a, sp) => ({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: 0, t: 3 });

function swordRect() {
  const c = ctr(P), long = WEAPONS[P.weapon].long, L = long ? 26 : 14, B = long ? 10 : 16;
  switch (P.dir) {
    case 'down':  return { x: c.x - B / 2, y: c.y + 3, w: B, h: L };
    case 'up':    return { x: c.x - B / 2, y: c.y - 3 - L, w: B, h: L };
    case 'left':  return { x: c.x - 3 - L, y: c.y - B / 2, w: L, h: B };
    default:      return { x: c.x + 3, y: c.y - B / 2, w: L, h: B };
  }
}

function nearInteract() {
  const c = ctr(P), ptx = Math.floor(c.x / T), pty = Math.floor(c.y / T);
  let best = null;
  for (let ty = pty - 1; ty <= pty + 1; ty++) for (let tx = ptx - 1; tx <= ptx + 1; tx++) {
    const ch = grid[ty] && grid[ty][tx];
    if (!ch || !ACTIVE.includes(ch)) continue;
    if (ch === 'C' && opened.has(`${mapId}:${tx},${ty}`)) continue;
    if (ch === 'K' && clues.has(cur.temple)) continue;
    if (ch === 'R' && riddlesSolved.has(`${mapId}:${tx},${ty}`)) continue;
    const dx = Math.max(tx * T - c.x, 0, c.x - (tx * T + T)), dy = Math.max(ty * T - c.y, 0, c.y - (ty * T + T));
    const d = Math.hypot(dx, dy);
    if (d <= 8 && (!best || d < best.d)) best = { ch, tx, ty, d };
  }
  return best;
}
const PROMPTS = { C: 'Öppna kistan', S: 'Gå in i butiken', U: 'Åk linbana upp (5 mynt)',
                  L: 'Åk linbana ner (gratis)', N: 'Prata', K: 'Titta', O: 'Gå genom portalen',
                  h: 'Gå in i huset', V: 'Byt saker', I: 'Prata med pingvinen', J: 'Prata med apan', B: 'Prata med bagaren', R: 'Läs gåtan', M: 'Prata', F: 'Prata med sfinxen' };
const promptFor = ch => '● ' + (ch === 'Z' ? (owned.has(cur.house) ? 'Sova' : 'Bo här?') : PROMPTS[ch]);
const TIPS = [
  'Byäldsten: Tips! Håll in knappen för att byta vapen. Spjutet når långt!',
  'Byäldsten: Tips! Handlaren byter diamanter mot fina vapen.',
  'Byäldsten: Tips! Har du ett eget hus kan du sova där.',
  'Byäldsten: Tips! Gåtstenarna ger mynt om du svarar rätt.',
  'Byäldsten: Tips! Grottan på Berget leder till ett hemligt ställe.',
  'Byäldsten: Tips! Det finns portaler på Berget, på Toppen, i gruvan och bland molnen. Skylten visar vart de går.',
];

function npcLines() {
  if (bossDead) return ['Byäldsten: Ni är byns hjältar! Hämta skatten i templet på Toppen!'];
  if (clues.size === 2) return ['Byäldsten: Monsterkungen!? Hans rustning är jättehård...',
                                'Byäldsten: Men om han springer in i en stenpelare blir han yr. Då kan du slå honom!',
                                'Byäldsten: Köp en sköld och ett extra hjärta i butiken först.'];
  if (clues.size === 1) return ['Byäldsten: En ledtråd! Bra! Det finns ett tempel till att undersöka.',
                                'Byäldsten: Akta spikfällorna! Titta noga – de åker upp och ner i takt.'];
  return ['Byäldsten: Templet här i byn är första stället att leta. Var försiktig!',
          'Byäldsten: Spindlarna hoppar plötsligt. När de darrar – kliv åt sidan!'];
}
function elderLines() { return npcLines().concat([pick(TIPS)]); }

function interact() {
  const it = nearInteract(); if (!it) return;
  const { ch, tx, ty } = it;
  if (ch === 'C') {
    const key = `${mapId}:${tx},${ty}`; opened.add(key);
    const c = cur.chests[tx + ',' + ty] || { coins: 10 };
    P.coins += c.coins; if (c.potion) P.potions++;
    toastMsg(`+${c.coins} mynt` + (c.potion ? ' och en hälsodryck!' : '!'));
    poof(tx * T + 8, ty * T + 8, '#ffd84a', 12); buildBg();
  } else if (ch === 'K') {
    clues.add(cur.temple); buildBg();
    const text = cur.temple === 1
      ? ['Du hittar en gammal pergamentrulle på en sten.',
         'LEDTRÅD: "Stora klösmärken och utspillda guldmynt leder upp mot bergen..."']
      : ['Bakom stenen ligger en trasig krona gjord av ben!',
         'LEDTRÅD: "Bara MONSTERKUNGEN bär en krona av ben. Han bor i templet på Toppen."',
         'På baksidan är något inristat: "Ben är starkt – men sten är starkare. Låt honom rusa in i stenen."'];
    text.push(clues.size === 2 ? 'Nu har du båda ledtrådarna! Dörren till templet på Toppen kan öppnas.'
                               : 'Det behövs en ledtråd till. Leta i det andra templet!');
    say(text);
  } else if (ch === 'N') say(elderLines());
  else if (ch === 'S') openShop('shop');
  else if (ch === 'V') openShop('trade');
  else if (ch === 'O') { const i = portalTiles(grid).findIndex(p => p.x === tx && p.y === ty); startPortal(cur.portals[i]); }
  else if ('IJB'.includes(ch)) talkQuest();
  else if (ch === 'h') changeMap('hus_' + mapId, 9, 10);
  else if (ch === 'Z') useBed();
  else if (ch === 'R') riddleStone(tx, ty);
  else if (ch === 'M') talkMiner();
  else if (ch === 'F') talkSphinx();
  else if (ch === 'U') {
    if (P.coins < 5) say(['Linbaneskötaren: Det kostar 5 mynt att åka upp.',
                          'Linbaneskötaren: Leta i kistor eller besegra monster så får du mynt!']);
    else { P.coins -= 5; startTravel(UP[mapId], 'L', true); }
  } else if (ch === 'L') startTravel(DOWN[mapId], 'U', false);
}
function startPortal(dest) {
  if (!dest) return;
  // kom ut vid den portal i nästa värld som leder tillbaka hit
  const g = world[dest].grid, list = portalTiles(g), back = (world[dest].portals || []).indexOf(mapId);
  const o = list[Math.max(0, back)], a = freeNear(g, o.x, o.y);
  portal = { t: 0, dest, ax: a.x, ay: a.y }; state = 'portal';
}
const questCount = id => (world[id].items || []).filter(([x, y]) => questGot.has(`${id}:${x},${y}`)).length;
function talkQuest() {
  const q = QUESTS[mapId], got = questCount(mapId);
  if (questDone.has(mapId)) { say([`${q.who}: Tack för hjälpen! Kom och hälsa på igen.`]); return; }
  if (got >= q.n) {
    say(q.thanks, () => { questDone.add(mapId); q.reward(); toastMsg(`${SHORT[mapId]} är klarad!`); });
    return;
  }
  if (!questMet.has(mapId)) { questMet.add(mapId); say(q.hello.concat([`Du har hittat ${got} av ${q.n} ${q.things}.`])); return; }
  say([`${q.who}: Du har hittat ${got} av ${q.n} ${q.things}. Fortsätt leta!`]);
}
function useBed() {
  const hid = cur.house, h = HOUSES[hid];
  if (owned.has(hid)) {
    P.home = hid; P.hp = P.maxHp;
    const p = dayPhase(); if (p > .4) dayT = (Math.floor(dayT / DAY_LEN) + 1) * DAY_LEN + DAY_LEN * .02;
    daySeg = 0; fadeT = 1.4;
    say(['Zzz... zzz... Du sover gott i din säng.', 'God morgon! Solen skiner och du har full hälsa igen.']);
    return;
  }
  const moveIn = () => {
    owned.add(hid); P.home = hid; buildBg();
    say([`Nu är ${h.name.toLowerCase()} ditt hem!`, 'Sov i sängen för att vila och hoppa över natten.',
         'Om du svimmar vaknar du här hemma istället för i byn.']);
  };
  if (h.price === 0) ask('EN TOM STUGA', 'Stugan är övergiven och dammig, men sängen är skön. Vill du bo här?',
                         ['Ja, jag flyttar in!', 'Nej tack'], i => { if (i === 0) moveIn(); });
  else ask('HUS TILL SALU', `En skylt på sängen: "Till salu för ${h.price} mynt." Vill du köpa huset och bo här?`,
           [`Ja, köp huset (${h.price} mynt)`, 'Nej tack'], i => {
             if (i !== 0) return;
             if (P.coins < h.price) say([`Du har bara ${P.coins} mynt. Huset kostar ${h.price}.`, 'Leta i kistor, lös gåtor eller hugga diamanter!']);
             else { P.coins -= h.price; moveIn(); }
           });
}
function riddleStone(tx, ty) {
  const key = `${mapId}:${tx},${ty}`;
  askRiddle('GÅTSTENEN', () => {
    riddlesSolved.add(key); riddleCount++;
    const coins = R(8, 14), potion = Math.random() < .35;
    P.coins += coins; if (potion) P.potions = Math.min(5, P.potions + 1);
    poof(tx * T + 8, ty * T + 8, '#c9a0ff', 14);
    const lines = ['RÄTT SVAR! Gåtstenen lyser.', `Du får ${coins} mynt` + (potion ? ' och en hälsodryck!' : '!')];
    if (cur.lock && !unlocked.has(mapId)) { unlocked.add(mapId); lines.push('Det mullrar... Trappan längre in är inte spärrad längre!'); }
    buildBg(); say(lines);
  });
}
function talkMiner() {
  if (!minerMet) {
    say(['Gruvarbetaren: Hej på dig! Välkommen till Gruvvärlden!',
         'Gruvarbetaren: I gruvan finns DIAMANTER (10 poäng) och GULD (5 poäng).',
         'Gruvarbetaren: Här får du en HACKA! Den har du i handen nu. Slå på stenarna med knappen.',
         'Gruvarbetaren: Får du 100 poäng har du klarat Gruvvärlden!'],
        () => { minerMet = true; giveWeapon('hacka'); toastMsg('Du fick en HACKA!'); });
  } else if (mineDone && !minerPaid) {
    say(['Gruvarbetaren: 100 poäng! Du har klarat hela Gruvvärlden!',
         'Gruvarbetaren: Här får du min GRUVLAMPA och 40 mynt. Med lampan ser du bättre på natten!'],
        () => { minerPaid = true; P.lamp = true; P.coins += 40; toastMsg('Du fick en gruvlampa och 40 mynt!'); });
  } else if (mineDone) say(['Gruvarbetaren: Du är världens bästa gruvarbetare!']);
  else say([`Gruvarbetaren: Du har ${P.minePts} av 100 poäng. Bra jobbat!`,
            'Gruvarbetaren: Glöm inte att ha hackan i handen när du hugger.']);
}
function talkSphinx() {
  if (sphinxDone) { say(['Sfinxen: Du är så klok! Gåtstenarna har fler gåtor åt dig.']); return; }
  const round = n => askRiddle(`SFINXENS GÅTA ${n + 1} AV 3`, () => {
    if (n < 2) say(['Sfinxen: Rätt! Här kommer nästa gåta...'], () => round(n + 1));
    else {
      sphinxDone = true; riddleCount += 3;
      const bow = !hasW('bage');
      if (bow) giveWeapon('bage'); else P.coins += 40;
      say(['Sfinxen: Tre rätt! Du är verkligen klok.',
           bow ? 'Sfinxen: Här får du min PILBÅGE. Den skjuter pilar långt bort!'
               : 'Sfinxen: Du har redan en pilbåge. Du får 40 mynt istället.']);
    }
  });
  say(['Sfinxen: Hej och välkommen till Molnvärlden!',
       'Sfinxen: Svara på tre gåtor, så får du en present.'], () => round(0));
}
function startTravel(dest, station, up) {
  const g = world[dest].grid, st = findTile(g, station), a = freeNear(g, st.x, st.y);
  travel = { t: 0, dest, ax: a.x, ay: a.y, up }; state = 'travel';
}

function hurt(dmg, sx, sy) {
  const d = Math.max(1, dmg - (P.shield ? 1 : 0));
  P.hp -= d; P.inv = 1.4;
  const a = ctr(P), dist = Math.hypot(a.x - sx, a.y - sy) || 1;
  P.kx = (a.x - sx) / dist * 160; P.ky = (a.y - sy) / dist * 160;
  floatTxt(a.x, a.y - 10, '-' + d, '#ff6060'); shake(0.15, 2);
  if (P.hp <= 2 && P.hp > 0 && P.potions > 0) drinkPotion(true);
  if (P.hp <= 0) { P.hp = 0; state = 'dead'; }
}

function killMon(m) {
  const c = ctr(m);
  poof(c.x, c.y, { slime: '#7ddc6a', bat: '#b07ad8', spider: '#6a4a3a', skeleton: '#f2efe4', boss: '#ff6a3a', zombie: '#7fb069', ghost: '#e8eeff' }[m.type], m.type === 'boss' ? 30 : 8);
  if (m.type === 'boss') {
    bossDead = true; shake(0.8, 7);
    mons.forEach(o => { if (o !== m) { o.hp = 0; const oc = ctr(o); poof(oc.x, oc.y, '#b07ad8'); } });
    shots = []; waves = [];
    picks.push({ kind: 'treasure', x: c.x - 6, y: c.y - 6, w: 12, h: 12, t: 0 });
    say(['Monsterkungen: NEEEJ! Min skatt... min vackra skatt...',
         'Monsterkungen försvann i ett moln av rök! Där han stod glimmar något...']);
    return;
  }
  const n = { slime: R(1, 2), bat: R(0, 1), spider: R(1, 2), skeleton: R(2, 3), zombie: R(1, 3), ghost: R(1, 2) }[m.type];
  for (let i = 0; i < n; i++) picks.push({ kind: 'coin', x: c.x - 3 + (Math.random() - .5) * 10, y: c.y - 3 + (Math.random() - .5) * 10, w: 6, h: 6, t: Math.random() * 6 });
  if (Math.random() < .08) picks.push({ kind: 'potion', x: c.x - 3, y: c.y - 3, w: 6, h: 8, t: 0 });
}

// ---------- Bossen ----------
function pillarAhead(m, mx, my) {
  const px = m.x + mx + m.ax * 3, py = m.y + my + m.ay * 3;
  for (let ty = Math.floor(py / T); ty <= Math.floor((py + m.h) / T); ty++)
    for (let tx = Math.floor(px / T); tx <= Math.floor((px + m.w) / T); tx++)
      if (tx > 0 && tx < 19 && ty > 0 && ty < 14 && grid[ty][tx] === '#') return { tx, ty };
  return null;
}
function pillarsLeft() { for (let y = 1; y < 14; y++) for (let x = 1; x < 19; x++) if (grid[y][x] === '#') return true; return false; }
function damagePillar(p) {
  const k = p.tx + ',' + p.ty; pillarHits[k] = (pillarHits[k] || 0) + 1;
  poof(p.tx * T + 8, p.ty * T + 8, '#a88a5a', 10);
  if (pillarHits[k] >= 2) {
    grid[p.ty][p.tx] = ','; buildBg(); poof(p.tx * T + 8, p.ty * T + 8, '#8a6a3a', 16);
    toastMsg('Pelaren rasade!' + (pillarsLeft() ? '' : ' Nu finns bara väggarna kvar...'));
  }
}
function updateBoss(m, dt, pc, add) {
  const mc = ctr(m), dx = pc.x - mc.x, dy = pc.y - mc.y, dist = Math.hypot(dx, dy) || .001;
  const ph = m.hp > m.maxHp * .6 ? 1 : m.hp > m.maxHp * .3 ? 2 : 3;
  if (ph > m.phase) {
    m.phase = ph; shake(.5, 5);
    toastMsg(ph === 2 ? 'Monsterkungen blir arg! Nu kastar han ben!' : 'Monsterkungen rasar! Akta stötvågen – spring långt bort!');
  }
  m.mt -= dt; m.ph += dt;
  switch (m.mode) {
    case 'walk': {
      const sp = ph === 3 ? 42 : 30;
      moveEnt(m, dx / dist * sp * dt, dy / dist * sp * dt);
      if (ph >= 2) {
        m.throwT -= dt;
        if (m.throwT <= 0) {
          m.throwT = ph === 3 ? 2.1 : 2.8; const a = Math.atan2(dy, dx);
          for (const o of (ph === 3 ? [-.5, -.25, 0, .25, .5] : [-.35, 0, .35])) shots.push(bone(mc.x, mc.y, a + o, 95));
        }
        m.summon -= dt;
        if (m.summon <= 0) { m.summon = 8; if (mons.filter(b => b.type === 'bat' && b.hp > 0).length < 2) add.push(makeMon('bat', mc.x - 5, mc.y - 4)); }
      }
      if (m.mt <= 0) { m.mode = 'windup'; m.mt = ph === 3 ? .6 : .9; m.ax = dx / dist; m.ay = dy / dist; }
      break; }
    case 'windup':
      if (m.mt > .3) { m.ax = dx / dist; m.ay = dy / dist; }
      if (m.mt <= 0) { m.mode = 'charge'; m.mt = 2.5; }
      break;
    case 'charge': {
      const sp = ph === 3 ? 215 : 180, mx = m.ax * sp * dt, my = m.ay * sp * dt;
      if (blocked(m.x + mx, m.y, m.w, m.h) || blocked(m.x, m.y + my, m.w, m.h)) {
        const p = pillarAhead(m, mx, my);
        if (p || !pillarsLeft()) {
          if (p) damagePillar(p);
          m.mode = 'stun'; m.mt = ph === 3 ? 2.0 : 2.7; shake(.4, 6);
          if (!stunHint) { stunHint = true; toastMsg('Han är yr! Slå honom NU!'); }
        } else { m.mode = 'recover'; m.mt = .6; shake(.2, 2); poof(mc.x + m.ax * 14, mc.y + m.ay * 14, '#888', 6); }
      } else { m.x += mx; m.y += my; if (Math.random() < .5) parts.push({ x: mc.x, y: m.y + m.h, vx: 0, vy: -10, t: .3, c: '#a88a5a' }); }
      if (m.mt <= 0) { m.mode = 'recover'; m.mt = .5; }
      break; }
    case 'stun':
      if (m.mt <= 0) { if (ph === 3) { m.mode = 'slam'; m.mt = .9; } else { m.mode = 'walk'; m.mt = 2 + Math.random() * 1.5; } }
      break;
    case 'slam':
      if (m.mt <= 0) { waves.push({ x: mc.x, y: mc.y, r: 12, max: 125 }); shake(.45, 7); m.mode = 'walk'; m.mt = 1.8 + Math.random(); }
      break;
    case 'recover':
      if (m.mt <= 0) { m.mode = 'walk'; m.mt = 1.5 + Math.random() * 1.5; }
      break;
  }
}

// ---------- Uppdatering: spel ----------
function updatePlay(dt) {
  playTime += dt; spikeT += dt;
  let mx = 0, my = 0;
  if (down.left) mx -= 1;
  if (down.right) mx += 1;
  if (down.up) my -= 1;
  if (down.down) my += 1;
  if (mx || my) {
    const l = Math.hypot(mx, my); mx /= l; my /= l;
    if (P.atk <= 0) P.dir = Math.abs(mx) > Math.abs(my) ? (mx < 0 ? 'left' : 'right') : (my < 0 ? 'up' : 'down');
    P.walk += dt;
  }
  const sp = hero.speed * (P.atk > 0 ? 0.4 : 1);
  if (cur.theme === 'is') {
    // Halt på isen: man glider lite innan man stannar
    const k = Math.min(1, 2.5 * dt);
    P.vx += (mx * sp * 1.1 - P.vx) * k; P.vy += (my * sp * 1.1 - P.vy) * k;
    const ox = P.x, oy = P.y;
    moveEnt(P, P.vx * dt + P.kx * dt, P.vy * dt + P.ky * dt);
    if (P.x === ox) P.vx = 0; if (P.y === oy) P.vy = 0;
  } else moveEnt(P, mx * sp * dt + P.kx * dt, my * sp * dt + P.ky * dt);
  P.kx *= Math.max(0, 1 - 8 * dt); P.ky *= Math.max(0, 1 - 8 * dt);
  P.atk -= dt; P.cd -= dt; P.inv -= dt;

  const wp = WEAPONS[P.weapon];
  // En knapp: prata/öppna om något finns nära, annars slå
  if (pressed('act')) {
    actHeld = 0; actLock = false;
    if (nearInteract()) { actLock = true; interact(); if (state !== 'play') return; }
    else if (P.cd <= 0) {
      P.atk = 0.18; P.cd = hero.cd * wp.cd; P.hits = new Set(); P.mined = false;
      if (wp.bow) fireArrow();
    }
  }
  // Håll in knappen = ryggsäcken
  if (down.act && !actLock) { actHeld += dt; if (actHeld > .75) { actLock = true; openBag(); return; } }
  if (!down.act) actHeld = 0;
  if (pressed('bag')) { openBag(); return; }
  if (pressed('pause') || pressed('back')) { openPause(); return; }
  if (pressed('swap')) swapWeapon();
  if (pressed('drink')) drinkPotion();
  updateNight(dt);
  mineHint -= dt;

  const pc = ctr(P), add = [];
  // Spikfällor
  for (const s of spikes) {
    if (spikeUp(s) && P.inv <= 0 && Math.floor(pc.x / T) === s.x && Math.floor(pc.y / T) === s.y) {
      hurt(1, s.x * T + 8, s.y * T + 8); if (state !== 'play') return;
    }
  }
  // Monster
  for (const m of mons) {
    if (m.hp <= 0) continue;
    if (m.rise > 0) { m.rise -= dt; continue; }
    m.inv -= dt; m.anim -= dt;
    moveEnt(m, m.kx * dt, m.ky * dt);
    m.kx *= Math.max(0, 1 - 7 * dt); m.ky *= Math.max(0, 1 - 7 * dt);
    const mc = ctr(m), dx = pc.x - mc.x, dy = pc.y - mc.y, dist = Math.hypot(dx, dy) || .001;
    if (m.type === 'slime') {
      m.t -= dt;
      if (m.t <= 0) {
        m.t = .9;
        if (dist < 110) { m.vx = dx / dist; m.vy = dy / dist; } else { const a = Math.random() * 6.28; m.vx = Math.cos(a) * .6; m.vy = Math.sin(a) * .6; }
        m.hop = .45;
      }
      if (m.hop > 0) { m.hop -= dt; moveEnt(m, m.vx * m.sp * dt, m.vy * m.sp * dt); }
    } else if (m.type === 'bat') {
      m.ph += dt * 6;
      let vx, vy;
      if (dist < 140) { vx = dx / dist; vy = dy / dist; } else { vx = Math.cos(m.ph * .3); vy = Math.sin(m.ph * .4); }
      moveEnt(m, (vx * m.sp + Math.sin(m.ph) * 22) * dt, (vy * m.sp + Math.cos(m.ph * 1.3) * 22) * dt);
    } else if (m.type === 'spider') {
      m.t -= dt; m.ph += dt * 10;
      if (m.mode === 'wait') {
        if (m.t <= 0 && dist < 150) { m.mode = 'dash'; m.t = .35; m.vx = dx / dist; m.vy = dy / dist; }
        else if (m.t <= 0) m.t = .5;
      } else {
        moveEnt(m, m.vx * m.sp * dt, m.vy * m.sp * dt);
        if (m.t <= 0) { m.mode = 'wait'; m.t = 1 + Math.random() * .7; }
      }
    } else if (m.type === 'skeleton') {
      m.ph += dt;
      let vx = 0, vy = 0;
      if (dist > 75) { vx = dx / dist; vy = dy / dist; }
      else if (dist < 45) { vx = -dx / dist; vy = -dy / dist; }
      else { vx = -dy / dist * .6 * Math.sign(Math.sin(m.ph * .7)); vy = dx / dist * .6 * Math.sign(Math.sin(m.ph * .7)); }
      moveEnt(m, vx * m.sp * dt, vy * m.sp * dt);
      m.t -= dt;
      if (m.t <= 0) { m.t = 2.4 + Math.random(); if (dist < 170) { shots.push(bone(mc.x, mc.y - 4, Math.atan2(dy, dx), 85)); m.anim = .3; } }
    } else if (m.type === 'zombie') {
      m.ph += dt;
      moveEnt(m, dx / dist * m.sp * dt, dy / dist * m.sp * dt);
    } else if (m.type === 'ghost') {
      m.ph += dt;
      m.x = Math.max(T, Math.min(19 * T - m.w, m.x + (dx / dist * m.sp + Math.sin(m.ph * 3) * 20) * dt));
      m.y = Math.max(T, Math.min(14 * T - m.h, m.y + (dy / dist * m.sp + Math.cos(m.ph * 2) * 14) * dt));
    } else if (m.type === 'boss') updateBoss(m, dt, pc, add);

    if (P.inv <= 0 && overlap(P, m) && !(m.type === 'boss' && m.mode === 'stun')) {
      hurt(m.dmg, mc.x, mc.y); if (state !== 'play') return;
    }
  }
  mons.push(...add);

  // Vapen (närstrid)
  if (P.atk > 0 && !wp.bow) {
    const r = swordRect();
    for (const m of mons) {
      if (m.hp <= 0 || P.hits.has(m) || !overlap(r, m)) continue;
      P.hits.add(m);
      hitMon(m, hero.dmg + wp.dmg, pc.x, pc.y, wp.kb || 1, true);
    }
    for (const s of shots) if (inRect(s.x, s.y, r)) { s.t = 0; poof(s.x, s.y, '#f2efe4', 4); }
    if (!P.mined) { P.mined = true; tryMine(r, wp); }
  }
  // Pilar
  for (const a of arrows) {
    a.t -= dt; a.x += a.vx * dt; a.y += a.vy * dt;
    if (a.t > 0 && solidAt(a.x, a.y) && !'~o'.includes((grid[Math.floor(a.y / T)] || [])[Math.floor(a.x / T)])) { a.t = 0; poof(a.x, a.y, '#c9a36a', 3); }
    for (const m of mons) {
      if (a.t <= 0 || m.hp <= 0 || !inRect(a.x, a.y, { x: m.x - 2, y: m.y - 2, w: m.w + 4, h: m.h + 4 })) continue;
      a.t = 0; hitMon(m, hero.dmg, a.x - a.vx, a.y - a.vy, .6, false);
    }
  }
  arrows = arrows.filter(a => a.t > 0);
  mons = mons.filter(m => m.hp > 0);

  // Ben som flyger
  for (const s of shots) {
    s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 14;
    if (s.t > 0 && solidAt(s.x, s.y)) { s.t = 0; poof(s.x, s.y, '#f2efe4', 3); }
    if (s.t > 0 && P.inv <= 0 && Math.hypot(s.x - pc.x, s.y - pc.y) < 7) { s.t = 0; hurt(1, s.x - s.vx, s.y - s.vy); if (state !== 'play') return; }
  }
  shots = shots.filter(s => s.t > 0);
  // Stötvågor
  for (const w of waves) {
    w.r += 150 * dt;
    if (P.inv <= 0 && Math.abs(Math.hypot(pc.x - w.x, pc.y - w.y) - w.r) < 8) { hurt(2, w.x, w.y); if (state !== 'play') return; }
  }
  waves = waves.filter(w => w.r < w.max);

  // Saker på marken
  for (const p of picks) {
    p.t += dt;
    if (!p.taken && overlap(P, p)) {
      p.taken = true;
      if (p.kind === 'coin') { P.coins++; poof(p.x + 3, p.y + 3, '#ffd84a', 3); }
      else if (p.kind === 'potion') { P.potions++; toastMsg('Du hittade en hälsodryck!'); }
      else if (p.kind === 'quest') {
        questGot.add(p.key); const q = QUESTS[mapId], n = questCount(mapId);
        poof(p.x + 5, p.y + 5, '#fff6b0', 10);
        toastMsg(n >= q.n ? `Alla ${q.things}! Gå till ${q.who.toLowerCase()}.` : `${n} av ${q.n} ${q.things}!`);
      }
      else if (p.kind === 'treasure') { state = 'win'; deleteSave(heroId(hero)); return; }
    }
  }
  picks = picks.filter(p => !p.taken);

  // Dörrar, trappor och grottor
  const c = ctr(P), tc = grid[Math.floor(c.y / T)][Math.floor(c.x / T)];
  if (tc === '1' || tc === '2' || tc === '3') {
    const n = +tc;
    if (n === 3 && clues.size < 2) {
      const d = findTile(grid, '3'); P.x = d.x * T + 3; P.y = (d.y + 1) * T + 3;
      say(['Dörren har två konstiga symboler. Den är låst!',
           `Du behöver båda ledtrådarna från tempel 1 och 2. Du har ${clues.size} av 2.`]);
      return;
    }
    changeMap(`t${n}r0`, 10, 13);
  } else if (tc === 'D') {
    if (cur.lock && !unlocked.has(mapId)) {
      P.y = T + 4;
      say(['Trappan är spärrad av en magisk kraft.', 'Lös gåtan på gåtstenen här inne för att öppna vägen!']);
      return;
    }
    goTo(cur.up, 10, 13);
  } else if (tc === 'x') goTo(cur.down, 10, 1);
  else if (tc === 'G') { if (mapId === 'berg') changeMap('g0', 10, 13); else changeMap('g2', 10, 1); }
  else if (tc === 'v') { ensureMap('m1'); changeMap('m1', 10, 13); }
}
// Gå till ett rum (id) eller ut till en karta vid en dörr ({ map, door } eller { map, at })
function goTo(dest, tx, ty) {
  if (!dest) return;
  if (typeof dest === 'string') { ensureMap(dest); changeMap(dest, tx, ty); return; }
  if (dest.at) { changeMap(dest.map, dest.at[0], dest.at[1]); return; }
  const g = world[dest.map].grid, d = findTile(g, dest.door), a = accessTile(g, d.x, d.y) || { x: d.x, y: d.y + 1 };
  changeMap(dest.map, a.x, a.y);
}
function hitMon(m, d, sx, sy, kbMul, melee) {
  const mc = ctr(m), pc = ctr(P), dist = Math.hypot(mc.x - sx, mc.y - sy) || 1;
  if (m.type === 'boss' && m.mode !== 'stun') {
    floatTxt(mc.x, mc.y - 16, 'KLANG!', '#dfe6ee');
    for (let i = 0; i < 5; i++) parts.push({ x: (mc.x + sx) / 2, y: (mc.y + sy) / 2, vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 120, t: .25, c: '#fff6a0' });
    if (melee) { P.kx = (pc.x - mc.x) / dist * 90; P.ky = (pc.y - mc.y) / dist * 90; }
    if (clangHint++ % 3 === 0) toastMsg('Rustningen är för hård! Lura honom att rusa in i en pelare!');
    return;
  }
  m.hp -= d; m.inv = .2;
  floatTxt(mc.x, mc.y - 10, String(d), '#fff');
  const kb = (m.type === 'boss' ? 40 : 170) * kbMul;
  m.kx = (mc.x - sx) / dist * kb; m.ky = (mc.y - sy) / dist * kb;
  if (m.type === 'spider') { m.mode = 'wait'; m.t = .8; }
  if (m.hp <= 0) killMon(m);
}
function fireArrow() {
  const c = ctr(P), v = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[P.dir];
  arrows.push({ x: c.x + v[0] * 6, y: c.y + v[1] * 6, vx: v[0] * 230, vy: v[1] * 230, t: 1.1 });
}
// Hugga diamanter och guld
function tryMine(r, wp) {
  const pc = ctr(P); let best = null;
  for (let ty = Math.floor(r.y / T); ty <= Math.floor((r.y + r.h) / T); ty++)
    for (let tx = Math.floor(r.x / T); tx <= Math.floor((r.x + r.w) / T); tx++) {
      const ch = (grid[ty] || [])[tx]; if (ch !== '*' && ch !== '&') continue;
      const d = Math.hypot(tx * T + 8 - pc.x, ty * T + 8 - pc.y);
      if (!best || d < best.d) best = { tx, ty, ch, d };
    }
  if (!best) return;
  const { tx, ty, ch } = best, X = tx * T + 8, Y = ty * T + 8;
  if (!wp.mine) {
    poof(X, Y, '#ccc', 3);
    if (mineHint <= 0) { mineHint = 3; toastMsg(hasW('hacka') ? 'Ta fram HACKAN! Håll in knappen.' : 'Du behöver en HACKA. Prata med gruvarbetaren!'); }
    return;
  }
  const k = `${mapId}:${tx},${ty}`; oreHits[k] = (oreHits[k] || 0) + 1;
  poof(X, Y, ch === '*' ? '#7ff0ff' : '#ffd84a', 6); shake(.08, 1.5);
  if (oreHits[k] < 2) return;
  grid[ty][tx] = ','; cur.grid[ty][tx] = ','; buildBg(); poof(X, Y, '#8a7a6a', 12);
  if (ch === '*') { P.gems++; P.minePts += 10; floatTxt(X, Y - 8, '+10 ◆', '#7ff0ff'); }
  else { P.coins += 3; P.minePts += 5; floatTxt(X, Y - 8, '+5', '#ffd84a'); }
  if (!mineDone && P.minePts >= 100) {
    mineDone = true; shake(.4, 4);
    say(['Du har 100 poäng!', 'GRUVVÄRLDEN ÄR KLARAD! Hurra!', 'Gå upp till gruvarbetaren. Han har en present åt dig.']);
  }
}
// Nattens monster
function updateNight(dt) {
  dayT += dt;
  const p = dayPhase(), seg = p < .5 ? 0 : p < .6 ? 1 : p < .9 ? 2 : 3;
  if (seg !== daySeg) {
    daySeg = seg;
    if (seg === 1) toastMsg('Det börjar bli kväll...');
    if (seg === 2) toastMsg('Det är natt! Busiga mosstroll och spöken är ute.');
  }
  if (cur.kind !== 'out') return;
  const d = darkness();
  if (d > .6) {
    nightT -= dt;
    if (nightT <= 0) { nightT = 5; if (mons.filter(m => m.night).length < (mapId === 'by' ? 2 : 3)) spawnNight(); }
  } else if (d < .3) {
    let any = false;
    for (const m of mons) if (m.night && m.hp > 0) { m.hp = 0; any = true; const c = ctr(m); poof(c.x, c.y, '#fff6b0', 8); }
    if (any) { mons = mons.filter(m => m.hp > 0); toastMsg('Solen går upp! Nattens monster flyr.'); }
  }
}
function spawnNight() {
  const pc = ctr(P), px = Math.floor(pc.x / T), py = Math.floor(pc.y / T);
  const c = [...bfs(grid, px, py)].map(k => k.split(',').map(Number))
    .filter(([x, y]) => '.,f'.includes(grid[y][x]) && Math.abs(x - px) + Math.abs(y - py) >= 6);
  if (!c.length) return;
  const [x, y] = pick(c), m = monAtTile(Math.random() < .6 ? 'zombie' : 'ghost', x, y);
  m.night = true; m.rise = .8; mons.push(m);
  poof(x * T + 8, y * T + 12, m.type === 'zombie' ? '#5a4a3a' : '#c8d4ff', 8);
}
const spikeUp = s => ((spikeT + s.off) % 2.4) < .9;
const spikeSoon = s => ((spikeT + s.off) % 2.4) > 2.05;

// ---------- Butiken och handlaren ----------
// price: { coins, potions, gems }. weapon = vapnet man får. own() = har redan.
const SHOPS = {
  shop: { title: 'BUTIKEN', hello: 'Välkommen! Vad vill du köpa?', items: [
    { n: 'Hälsodryck', d: 'Ger tillbaka 3 hjärtan (tryck H)', price: { coins: 10 },
      can: () => P.potions < 5 || 'Du kan inte bära fler än 5 drycker.', give: () => P.potions++ },
    { n: 'Järnsvärd', d: 'Ett vasst svärd som slår hårdare', price: { coins: 30 }, weapon: 'jarn' },
    { n: 'Stridsyxa', d: 'Långsam, men slår väldigt hårt', price: { coins: 45 }, weapon: 'yxa' },
    { n: 'Sköld', d: 'Monster gör mindre skada', price: { coins: 25 }, own: () => P.shield, give: () => { P.shield = true; } },
    { n: 'Extra hjärta', d: 'Ett hjärta till att tåla skada med', price: { coins: 40 }, own: () => P.heart,
      give: () => { P.heart = true; P.maxHp += 2; P.hp += 2; } },
  ] },
  trade: { title: 'HANDLAREN', hello: 'Hej! Jag köper inget för mynt – jag BYTER saker!', items: [
    { n: 'Spjut', d: 'Når jättelångt. Byt mot 2 hälsodrycker', price: { potions: 2 }, weapon: 'spjut' },
    { n: 'Pilbåge', d: 'Skjut pilar på avstånd. Byt mot 3 diamanter', price: { gems: 3 }, weapon: 'bage' },
    { n: 'Diamantsvärd', d: 'Det allra bästa svärdet. Byt mot 8 diamanter', price: { gems: 8 }, weapon: 'diamant' },
    { n: 'Byt 1 diamant mot mynt', d: 'Du får 8 mynt för varje diamant', price: { gems: 1 }, give: () => { P.coins += 8; } },
    { n: 'Byt 15 mynt mot hälsodryck', d: 'En ny hälsodryck', price: { coins: 15 },
      can: () => P.potions < 5 || 'Du kan inte bära fler än 5 drycker.', give: () => P.potions++ },
  ] },
};
const priceText = p => p.coins ? p.coins + ' mynt' : p.potions ? p.potions + ' drycker' : p.gems + ' ◆';
const ownsItem = it => it.weapon ? hasW(it.weapon) : it.own ? it.own() : false;
function openShop(kind) { const sh = SHOPS[kind]; shop = { kind, sel: 0, msg: sh.hello }; state = 'shop'; }
function buy(i) {
  const items = SHOPS[shop.kind].items;
  if (i >= items.length) { state = 'play'; return; }
  const it = items[i], pr = it.price;
  if (ownsItem(it)) { shop.msg = `Du har redan: ${it.n}!`; return; }
  const ok = it.can ? it.can() : true; if (ok !== true) { shop.msg = ok; return; }
  if ((pr.coins || 0) > P.coins) { shop.msg = `Du har inte råd. Det kostar ${pr.coins} mynt.`; return; }
  if ((pr.potions || 0) > P.potions) { shop.msg = `Du behöver ${pr.potions} hälsodrycker att byta med.`; return; }
  if ((pr.gems || 0) > P.gems) { shop.msg = `Du behöver ${pr.gems} diamanter. Hugg fler i gruvan!`; return; }
  P.coins -= pr.coins || 0; P.potions -= pr.potions || 0; P.gems -= pr.gems || 0;
  if (it.weapon) { giveWeapon(it.weapon); shop.msg = `Du fick: ${it.n}! Nu har du den i handen.`; }
  else { it.give(); shop.msg = shop.kind === 'shop' ? `Du köpte: ${it.n}!` : 'Byte klart!'; }
}

let lastState = '', stT = 0;
function update(dt) {
  gameT += dt;
  if (state !== lastState) { lastState = state; stT = 0; }
  stT += dt;
  if (state !== 'play') actLock = true;
  if (toast) { toast.t -= dt; if (toast.t <= 0) toast = null; }
  mapLabelT -= dt; shakeT -= dt; fadeT -= dt; if (shakeT <= 0) shakeM = 0;
  for (const p of parts) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  parts = parts.filter(p => p.t > 0);
  for (const f of floats) { f.t -= dt; f.y -= 18 * dt; }
  floats = floats.filter(f => f.t > 0);

  switch (state) {
    case 'title': updateTitle(dt); break;
    case 'create': updateCreate(); break;
    case 'play': autoSave(dt); updatePlay(dt); break;
    case 'dialog':
      if (okKey()) {
        dialog.i++;
        if (dialog.i >= dialog.lines.length) { const f = dialog.onEnd; dialog = null; state = 'play'; if (f) f(); }
      }
      break;
    case 'shop': {
      const n = SHOPS[shop.kind].items.length + 1;
      if (pressed('up') || pressed('left')) shop.sel = (shop.sel + n - 1) % n;
      if (pressed('down') || pressed('right')) shop.sel = (shop.sel + 1) % n;
      const num = [1, 2, 3, 4, 5].find(k => pressed(String(k)) && k < n);
      if (num) buy(num - 1);
      else if (pressed('act')) buy(shop.sel);
      else if (pressed('back')) state = 'play';
      break; }
    case 'choice': {
      const n = choice.opts.length;
      if (pressed('up') || pressed('left')) choice.sel = (choice.sel + n - 1) % n;
      if (pressed('down') || pressed('right')) choice.sel = (choice.sel + 1) % n;
      let pk = [1, 2, 3, 4, 5, 6, 7, 8, 9].findIndex(k => pressed(String(k)) && k <= n);
      if (pk < 0 && okKey()) pk = choice.sel;
      if (pk >= 0) { const f = choice.onPick; choice = null; state = 'play'; actLock = true; f(pk); }
      else if (pressed('back')) { choice = null; state = 'play'; }
      break; }
    case 'portal':
      portal.t += dt;
      if (portal.t >= 1.8 || pressed('act')) { state = 'play'; changeMap(portal.dest, portal.ax, portal.ay); }
      break;
    case 'travel':
      travel.t += dt;
      if (travel.t >= 2.4 || pressed('act')) { state = 'play'; changeMap(travel.dest, travel.ax, travel.ay); }
      break;
    case 'dead':
      if (pressed('act') && stT > 1) {
        P.hp = P.maxHp; P.inv = 1.5; state = 'play';
        if (P.home) changeMap('hus_' + P.home, 5, 5); else changeMap('by', START[0], START[1]);
      }
      break;
    case 'win':
      if (pressed('act') && stT > 1.5) toTitle();
      break;
  }
}
