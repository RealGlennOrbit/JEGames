// =====================================================================
//  Världen slumpas fram: utomhus, tempel, grottor, gruvor och hus
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Generering ----------
const gridFrom = rows => rows.map(r => r.split(''));
function findTile(g, ch) {
  for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(ch); if (x >= 0) return { x, y }; }
  return { x: 9, y: 9 };
}
function bfs(g, sx, sy) {
  const seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= 20 || ny >= 15) continue;
      const k = nx + ',' + ny;
      if (seen.has(k) || !WALK.has(g[ny][nx])) continue;
      seen.add(k); q.push([nx, ny]);
    }
  }
  return seen;
}
function accessTile(g, x, y) {
  for (const [dx, dy] of DIRS4) { const r = g[y + dy]; if (r && (r[x + dx] === '.' || r[x + dx] === ',')) return { x: x + dx, y: y + dy }; }
  return null;
}
function freeNear(g, x, y) {
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) {
    const r = g[y + dy]; if (r && (r[x + dx] === '.' || r[x + dx] === ',' || r[x + dx] === 'f')) return { x: x + dx, y: y + dy };
  }
  return { x, y: y + 1 };
}
function randFree(g, prot) {
  const c = [];
  for (let y = 1; y < 14; y++) for (let x = 1; x < 19; x++) if (g[y][x] === '.' && !prot.has(x + ',' + y)) c.push({ x, y });
  return c.length ? pick(c) : null;
}
function setIf(g, prot, x, y, ch) { if (x > 0 && y > 0 && x < 19 && y < 14 && !prot.has(x + ',' + y) && g[y][x] === '.') g[y][x] = ch; }
function placeBlob(g, prot, ch, w, h) {
  for (let a = 0; a < 30; a++) {
    const x0 = R(2, 18 - w), y0 = R(2, 13 - h); let ok = true;
    for (let y = y0 - 1; y <= y0 + h && ok; y++) for (let x = x0 - 1; x <= x0 + w; x++)
      if (prot.has(x + ',' + y) || (g[y] && g[y][x] !== '.' && y >= y0 && y < y0 + h && x >= x0 && x < x0 + w)) { ok = false; break; }
    if (!ok) continue;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) g[y][x] = ch;
    return true;
  }
  return false;
}
function carve(g, a, b, prot) {
  let x = a.x, y = a.y;
  const step = () => { if (g[y][x] === '.') g[y][x] = ','; prot.add(x + ',' + y); };
  const mx = () => { while (x !== b.x) { x += Math.sign(b.x - x); step(); } };
  const my = () => { while (y !== b.y) { y += Math.sign(b.y - y); step(); } };
  step(); if (Math.random() < .5) { mx(); my(); } else { my(); mx(); }
}
const chestReach = (reach, x, y) => DIRS4.some(([dx, dy]) => reach.has((x + dx) + ',' + (y + dy)));

function genOutdoor(id) {
  const o = OUT[id];
  for (let at = 0; at < 80; at++) {
    const g = gridFrom(o.rows), prot = new Set();
    const ring = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) prot.add((x + dx) + ',' + (y + dy)); };
    const targets = [];
    for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
      const ch = g[y][x];
      if ('123ULNVORMFGvIJB'.includes(ch) || ((ch === 'S' || ch === 'h') && g[y][x - 1] === ch && g[y][x + 1] === ch && g[y + 1][x] === '.')) {
        const a = accessTile(g, x, y); if (a) targets.push(a);
      }
    }
    const st = o.start ? { x: o.start[0], y: o.start[1] } : (() => { const l = findTile(g, o.from || 'L'); return accessTile(g, l.x, l.y); })();
    ring(st.x, st.y); targets.forEach(t => ring(t.x, t.y));
    targets.forEach(t => carve(g, st, t, prot));
    if (o.pond && Math.random() < .75) placeBlob(g, prot, '~', R(3, 4), R(2, 3));
    const n = R(14, 22);
    for (let i = 0; i < n; i++) {
      const c = randFree(g, prot); if (!c) break;
      const ch = pick(o.obst); g[c.y][c.x] = ch;
      if (Math.random() < .4) { const d = pick(DIRS4); setIf(g, prot, c.x + d[0], c.y + d[1], ch); }
    }
    for (let i = 0; i < o.flowers; i++) { const c = randFree(g, prot); if (c) g[c.y][c.x] = 'f'; }
    const chest = randFree(g, prot); if (chest) g[chest.y][chest.x] = 'C';
    const reach = bfs(g, st.x, st.y);
    const ok = targets.every(t => reach.has(t.x + ',' + t.y)) && (!chest || chestReach(reach, chest.x, chest.y));
    if (ok || at === 79) {
      const chests = {};
      if (chest) chests[chest.x + ',' + chest.y] = id === 'by' ? { coins: R(12, 18) } : { coins: R(14, 24), potion: Math.random() < .4 };
      const labels = o.labels.slice(), portals = PORTALS[id] || [];
      portalTiles(g).forEach((p, i) => { if (portals[i]) labels.push(['→ ' + SHORT[portals[i]], p.x + .5, p.y - .4]); });
      return { id, kind: 'out', name: o.name, theme: o.theme, grid: g, labels, mon: o.mon, chests, torches: [], portals,
               house: HOUSES[id] ? id : null, items: QUESTS[id] ? questSpots(g, st, QUESTS[id].n) : [] };
    }
  }
}

const PATTERNS = [
  (g, prot) => { for (const x of [3, 6, 13, 16]) for (const y of [4, 7, 10]) if (Math.random() < .65) setIf(g, prot, x, y, '#'); },
  (g, prot) => { const c = R(16, 24); for (let i = 0; i < c; i++) { const p = randFree(g, prot); if (p) g[p.y][p.x] = Math.random() < .75 ? '#' : 'o'; } },
  (g, prot) => {
    const x0 = R(4, 6), y0 = R(4, 5), x1 = R(13, 15), y1 = R(9, 10);
    for (let x = x0; x <= x1; x++) { setIf(g, prot, x, y0, '#'); setIf(g, prot, x, y1, '#'); }
    for (let y = y0; y <= y1; y++) { setIf(g, prot, x0, y, '#'); setIf(g, prot, x1, y, '#'); }
    for (const [gx, gy, dx, dy] of [[R(x0 + 1, x1 - 2), y0, 1, 0], [R(x0 + 1, x1 - 2), y1, 1, 0], [x0, R(y0 + 1, y1 - 2), 0, 1], [x1, R(y0 + 1, y1 - 2), 0, 1]])
      if (Math.random() < .75) { g[gy][gx] = '.'; g[gy + dy][gx + dx] = '.'; }
    if (Math.random() < .5) for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = x0 + 3; x <= x1 - 3; x++) if (Math.random() < .5) g[y][x] = 'o';
  },
  (g, prot) => {
    for (const y of [R(4, 5), R(8, 9)]) {
      for (let x = 1; x < 19; x++) setIf(g, prot, x, y, '#');
      for (let i = 0; i < 2; i++) { const gx = R(1, 16); for (let d = 0; d < 3; d++) g[y][gx + d] = '.'; }
    }
  },
  (g, prot) => {
    const c = R(3, 5); for (let i = 0; i < c; i++) placeBlob(g, prot, 'o', R(2, 3), 2);
    for (let i = 0; i < 6; i++) { const p = randFree(g, prot); if (p) g[p.y][p.x] = '#'; }
  },
];

function genRoom(n, k) {
  const total = TEMPLES[n].rooms, last = k === total - 1, boss = n === 3 && last;
  for (let at = 0; at < 100; at++) {
    const g = [];
    for (let y = 0; y < 15; y++) { g.push([]); for (let x = 0; x < 20; x++) g[y].push(x === 0 || y === 0 || x === 19 || y === 14 ? '#' : '.'); }
    for (let x = 9; x <= 11; x++) { g[14][x] = 'x'; if (!last) g[0][x] = 'D'; }
    const prot = new Set();
    for (let y = 11; y <= 13; y++) for (let x = 8; x <= 12; x++) prot.add(x + ',' + y);
    for (let y = 1; y <= 3; y++) for (let x = 8; x <= 12; x++) prot.add(x + ',' + y);
    const chests = {};
    if (boss) {
      for (const [x, y] of pick(BOSS_LAYOUTS)) g[y][x] = '#';
    } else {
      pick(PATTERNS)(g, prot);
      if (last) g[2][10] = 'K';
      if (n >= 2 || k >= 1) { const c = R(3, 7); for (let i = 0; i < c; i++) { const p = randFree(g, prot); if (p) g[p.y][p.x] = '^'; } }
      if (last || Math.random() < .5) {
        const p = randFree(g, prot);
        if (p) { g[p.y][p.x] = 'C'; chests[p.x + ',' + p.y] = { coins: R(10, 15) + n * 5, potion: Math.random() < .35 }; }
      }
    }
    const reach = bfs(g, 10, 13);
    let ok = reach.size > 90 && (last || reach.has('10,1')) && (!last || boss || reach.has('10,3'));
    for (const key in chests) { const [x, y] = key.split(',').map(Number); if (!chestReach(reach, x, y)) ok = false; }
    if (ok || at === 99) {
      const torches = [], cand = [];
      for (let y = 2; y <= 12; y++) {
        if (WALK.has(g[y][1])) cand.push({ x: 13, y: y * T + 6 });
        if (WALK.has(g[y][18])) cand.push({ x: 19 * T + 3, y: y * T + 6 });
      }
      shuffle(cand);
      for (let i = 0, c = boss ? 6 : R(2, 4); i < c && cand.length; i++) {
        const t = cand.pop(); if (torches.every(o => Math.abs(o.y - t.y) > 30 || o.x !== t.x)) torches.push(t);
      }
      return { id: `t${n}r${k}`, kind: 'room', temple: n, room: k, total, last, boss, theme: 'temple', grid: g, chests, torches,
               up: last ? null : `t${n}r${k + 1}`, down: k > 0 ? `t${n}r${k - 1}` : { map: PARENT[n], door: String(n) },
               name: boss ? 'Monsterkungens sal' : `Tempel ${n} · rum ${k + 1}/${total}`,
               mon: boss ? null : TEMPLES[n].mon,
               labels: last ? [['UTGÅNG', 10, 14.75]] : [['UTGÅNG', 10, 14.75], ['VIDARE', 10, 1.6]] };
    }
  }
}
// Grottor och gruvgångar: ett rum med utgång nere och trappa uppe.
function genDeep(o) {
  for (let at = 0; at < 100; at++) {
    const g = [];
    for (let y = 0; y < 15; y++) { g.push([]); for (let x = 0; x < 20; x++) g[y].push(x === 0 || y === 0 || x === 19 || y === 14 ? '#' : '.'); }
    for (let x = 9; x <= 11; x++) { g[14][x] = 'x'; g[0][x] = 'D'; }
    const prot = new Set();
    for (let y = 11; y <= 13; y++) for (let x = 8; x <= 12; x++) prot.add(x + ',' + y);
    for (let y = 1; y <= 3; y++) for (let x = 8; x <= 12; x++) prot.add(x + ',' + y);
    pick(PATTERNS)(g, prot);
    const chests = {}, need = [];
    o.extra(g, prot, chests, need);
    const reach = bfs(g, 10, 13);
    let ok = reach.size > 90 && reach.has('10,1');
    for (const key in chests) { const [x, y] = key.split(',').map(Number); if (!chestReach(reach, x, y)) ok = false; }
    for (const [x, y] of need) if (!chestReach(reach, x, y)) ok = false;
    if (ok || at === 99) {
      const torches = [], cand = [];
      for (let y = 2; y <= 12; y++) {
        if (WALK.has(g[y][1])) cand.push({ x: 13, y: y * T + 6 });
        if (WALK.has(g[y][18])) cand.push({ x: 19 * T + 3, y: y * T + 6 });
      }
      shuffle(cand);
      for (let i = 0, c = R(2, 3); i < c && cand.length; i++) {
        const t = cand.pop(); if (torches.every(q => Math.abs(q.y - t.y) > 30 || q.x !== t.x)) torches.push(t);
      }
      return { id: o.id, kind: 'room', cave: true, mine: !!o.mine, lock: !!o.lock, theme: o.theme, grid: g, chests, torches,
               name: o.name, mon: o.mon, labels: o.labels, up: o.up, down: o.down };
    }
  }
}
function placeOre(g, prot, need, ch, n) {
  for (let i = 0; i < n; i++) { const p = randFree(g, prot); if (p) { g[p.y][p.x] = ch; need.push([p.x, p.y]); } }
}
function genCave(k) {
  return genDeep({
    id: 'g' + k, name: `Bergsgrottan · ${k + 1}/3`, theme: 'grotta', lock: k === 1,
    mon: { n: [2, 4], pool: ['bat', 'bat', 'spider', 'slime'] },
    up: k < 2 ? 'g' + (k + 1) : { map: 'passet', door: 'G' },
    down: k > 0 ? 'g' + (k - 1) : { map: 'berg', door: 'G' },
    labels: [['TILLBAKA', 10, 14.75], [k < 2 ? 'DJUPARE IN' : 'UT I BERGEN', 10, 1.6]],
    extra: (g, prot, chests, need) => {
      if (k === 1) { g[2][14] = 'R'; need.push([14, 2]); }
      if (k === 2 || Math.random() < .5) {
        const p = randFree(g, prot);
        if (p) { g[p.y][p.x] = 'C'; chests[p.x + ',' + p.y] = { coins: R(12, 20), potion: k === 2 }; }
      }
    },
  });
}
function genMine(k) {
  return genDeep({
    id: 'm' + k, name: `Gruvan · nivå ${k}`, theme: 'gang', mine: true,
    mon: { n: [2, Math.min(5, 1 + k)], pool: k < 3 ? ['slime', 'bat', 'bat'] : ['slime', 'bat', 'spider', 'skeleton'] },
    up: 'm' + (k + 1), down: k > 1 ? 'm' + (k - 1) : { map: 'gruva', door: 'v' },
    labels: [['UPP', 10, 14.75], ['DJUPARE', 10, 1.6]],
    extra: (g, prot, chests, need) => {
      placeOre(g, prot, need, '*', R(3, 4) + Math.min(2, k - 1));
      placeOre(g, prot, need, '&', R(1, 3));
      if (Math.random() < .35) { const p = randFree(g, prot); if (p) { g[p.y][p.x] = 'C'; chests[p.x + ',' + p.y] = { coins: R(8, 14), potion: Math.random() < .5 }; } }
    },
  });
}
function findDoor(g, ch) {
  for (let y = 1; y < 14; y++) for (let x = 1; x < 19; x++)
    if (g[y][x] === ch && g[y][x - 1] === ch && g[y][x + 1] === ch && g[y + 1][x] !== ch) return { x, y };
  return findTile(g, ch);
}
function genHouse(pid, out) {
  const d = findDoor(out.grid, 'h');
  return { id: 'hus_' + pid, kind: 'room', cozy: true, house: pid, theme: 'hus', grid: gridFrom(HOUSE_ROWS),
           chests: { '14,8': { coins: R(6, 12), potion: true } }, torches: [{ x: 11 * T + 8, y: 4 * T + 4 }],
           name: HOUSES[pid].name, mon: null, labels: [['UT', 10, 11.8]], up: null, down: { map: pid, at: [d.x, d.y + 1] } };
}
function ensureMap(id) {
  if (!world[id] && /^m\d+$/.test(id)) world[id] = genMine(+id.slice(1));
}
function portalTiles(g) {
  const r = [];
  for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) if (g[y][x] === 'O') r.push({ x, y });
  return r;
}
// Platser för uppdragssaker: nåbara och utspridda
function questSpots(g, st, n) {
  const c = shuffle([...bfs(g, st.x, st.y)].map(k => k.split(',').map(Number)).filter(([x, y]) => '.,f'.includes(g[y][x])));
  const out = [];
  for (const [x, y] of c) {
    if (out.length >= n) break;
    if (out.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) >= 3) && Math.abs(st.x - x) + Math.abs(st.y - y) >= 3) out.push([x, y]);
  }
  for (const [x, y] of c) { if (out.length >= n) break; if (!out.some(([a, b]) => a === x && b === y)) out.push([x, y]); }
  return out;
}
function genWorld() {
  const w = {};
  for (const id in OUT) w[id] = genOutdoor(id);
  for (const n of [1, 2, 3]) for (let k = 0; k < TEMPLES[n].rooms; k++) { const r = genRoom(n, k); w[r.id] = r; }
  for (let k = 0; k < 3; k++) { const r = genCave(k); w[r.id] = r; }
  for (const pid in HOUSES) { const r = genHouse(pid, w[pid]); w[r.id] = r; }
  return w;
}
