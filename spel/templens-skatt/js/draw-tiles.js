// =====================================================================
//  Ritning av kartans rutor (bakgrunden)
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Ritning: sprites med kontur ----------
// rects: [x, y, w, h, färg, ingenKontur]
function spr(c, ox, oy, rects, white) {
  c.fillStyle = '#1b1410';
  for (const r of rects) if (!r[5]) c.fillRect(ox + r[0] - 1, oy + r[1] - 1, r[2] + 2, r[3] + 2);
  for (const r of rects) { c.fillStyle = white ? '#fff' : r[4]; c.fillRect(ox + r[0], oy + r[1], r[2], r[3]); }
}

// ---------- Ritning: bakgrund ----------
function buildBg() {
  bg = document.createElement('canvas'); bg.width = 320; bg.height = 240;
  const g = bg.getContext('2d'), th = THEMES[cur.theme];
  for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) drawTile(g, grid[y][x], x, y, th);
  // mjuka skuggor under väggar i templen
  if (cur.kind === 'room' && !cur.cave) {
    g.fillStyle = 'rgba(0,0,0,.18)';
    for (let y = 1; y < 15; y++) for (let x = 0; x < 20; x++) if (WALK.has(grid[y][x]) && !WALK.has(grid[y - 1][x])) g.fillRect(x * T, y * T, T, 3);
  }
}
function floor(g, x, y, th) {
  const X = x * T, Y = y * T;
  g.fillStyle = th.g; g.fillRect(X, Y, T, T);
  if (cur.cave) {
    for (let i = 0; i < 4; i++) if (hsh(x, y, i) < .6) {
      const px = X + 1 + Math.floor(hsh(x, y, i + 3) * 13), py = Y + 1 + Math.floor(hsh(x, y, i + 6) * 13);
      g.fillStyle = i % 2 ? th.g2 : th.g3; g.fillRect(px, py, 2, 1 + (i % 2));
    }
    if (hsh(x, y, 9) < .05) { g.fillStyle = cur.mine ? '#5ad0e8' : '#b98cff'; g.fillRect(X + 6, Y + 6, 2, 2); }
  } else if (cur.cozy) {
    g.fillStyle = th.g2; g.fillRect(X, Y + 7, T, 1); g.fillRect(X, Y + 15, T, 1);
    g.fillRect(X + ((x + y) % 2 ? 3 : 11), Y, 1, 7); g.fillRect(X + ((x + y) % 2 ? 9 : 5), Y + 8, 1, 7);
    g.fillStyle = th.g3; g.fillRect(X, Y, T, 1);
    if (x >= 7 && x <= 12 && y >= 8 && y <= 10) { g.fillStyle = 'rgba(160,40,60,.55)'; g.fillRect(X, Y, T, T); g.fillStyle = 'rgba(255,220,120,.35)'; g.fillRect(X, Y + 2, T, 1); }
  } else if (cur.kind === 'room') {
    g.fillStyle = th.g2; g.fillRect(X, Y, T, 1); g.fillRect(X, Y, 1, T);
    g.fillStyle = th.g3; g.fillRect(X + 1, Y + 1, T - 1, 1);
    if (hsh(x, y) < .15) { g.fillStyle = th.g2; g.fillRect(X + 4, Y + 6, 3, 1); g.fillRect(X + 6, Y + 7, 3, 1); g.fillRect(X + 8, Y + 8, 2, 1); }
    if (hsh(x, y, 5) < .08) { g.fillStyle = '#7a8a4a'; g.fillRect(X + 2, Y + 12, 4, 2); g.fillRect(X + 3, Y + 11, 2, 1); }
  } else {
    for (let i = 0; i < 3; i++) if (hsh(x, y, i) < .7) {
      const px = X + 1 + Math.floor(hsh(x, y, i + 3) * 13), py = Y + 2 + Math.floor(hsh(x, y, i + 6) * 12);
      g.fillStyle = th.g2; g.fillRect(px, py, 1, 3); g.fillRect(px + 2, py + 1, 1, 2);
      g.fillStyle = th.g3; g.fillRect(px + 1, py, 1, 2);
    }
  }
}
function shadowEl(g, X, Y, w) { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(X + 8, Y + 14, w, 2.5, 0, 0, 7); g.fill(); }
function drawTile(g, ch, x, y, th) {
  const X = x * T, Y = y * T, at = (dx, dy) => (grid[y + dy] || [])[x + dx];
  const snow = cur.theme === 'topp' || cur.theme === 'is', candy = cur.theme === 'godis';
  if (!'#PS123D~ohGve'.includes(ch)) floor(g, x, y, th);
  switch (ch) {
    case ',':
      g.fillStyle = th.path; g.fillRect(X, Y, T, T);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(X + Math.floor(hsh(x, y) * 12), Y + 3, 2, 2); g.fillRect(X + 3, Y + 9 + Math.floor(hsh(x, y, 2) * 4), 3, 2);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X + 9, Y + Math.floor(hsh(x, y, 4) * 12), 2, 1);
      break;
    case 'f':
      for (let i = 0; i < 3; i++) {
        const px = X + 2 + Math.floor(hsh(x, y, i + 9) * 11), py = Y + 3 + Math.floor(hsh(x, y, i + 12) * 10);
        g.fillStyle = '#3d7a30'; g.fillRect(px, py + 2, 1, 2);
        g.fillStyle = ['#ff6b8a', '#ffd84a', '#ffffff', '#b58cff'][Math.floor(hsh(x, y, i + 15) * 4)];
        g.fillRect(px - 1, py, 3, 2); g.fillStyle = '#ffe680'; g.fillRect(px, py, 1, 1);
      }
      break;
    case '#': {
      const below = at(0, 1), front = !!below && (WALK.has(below) || ACTIVE.includes(below));
      if (cur.kind === 'room' && !cur.cave) {
        g.fillStyle = th.wallTop; g.fillRect(X, Y, T, T);
        g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(X + 2, Y + 2, 5, 3); g.fillRect(X + 9, Y + 6, 4, 2);
        if (front) {
          g.fillStyle = th.wall; g.fillRect(X, Y + 6, T, 10);
          g.fillStyle = '#4a3018'; g.fillRect(X, Y + 10, T, 1); g.fillRect(X + ((x % 2) ? 4 : 11), Y + 6, 1, 4); g.fillRect(X + ((x % 2) ? 11 : 4), Y + 11, 1, 5);
          g.fillStyle = cur.cozy ? '#a07848' : '#b08a52'; g.fillRect(X, Y + 5, T, 1);
          if (cur.cozy && x % 4 === 2) { g.fillStyle = '#3e220c'; g.fillRect(X + 3, Y + 7, 10, 7); g.fillStyle = '#9fd3f0'; g.fillRect(X + 4, Y + 8, 8, 5); g.fillStyle = '#3e220c'; g.fillRect(X + 7, Y + 8, 1, 5); }
        }
      } else {
        g.fillStyle = th.wall; g.fillRect(X, Y, T, T);
        g.fillStyle = th.wallTop;
        g.beginPath(); g.ellipse(X + 5, Y + 5, 5, 4, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(X + 12, Y + 10, 4, 4, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(X + 3, Y + 2, 3, 1); g.fillRect(X + 11, Y + 7, 2, 1);
        if (snow) { g.fillStyle = '#f2f6f8'; g.fillRect(X + 1, Y + 1, 7, 2); g.fillRect(X + 9, Y + 6, 5, 2); }
      }
      break; }
    case 'T':
      shadowEl(g, X, Y, 7);
      if (candy) {   // klubba
        g.fillStyle = '#f4f0e4'; g.fillRect(X + 7, Y + 8, 2, 8);
        g.fillStyle = '#1b1410'; g.beginPath(); g.arc(X + 8, Y + 6, 6.5, 0, 7); g.fill();
        g.fillStyle = ['#ff5a9a', '#5ab8ff', '#ffb02a'][Math.floor(hsh(x, y) * 3)]; g.beginPath(); g.arc(X + 8, Y + 6, 5.5, 0, 7); g.fill();
        g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(X + 8, Y + 6, 3, 0, 4.5); g.stroke();
        break;
      }
      g.fillStyle = '#5a3a1c'; g.fillRect(X + 6, Y + 9, 4, 6);
      g.fillStyle = '#1e4f1f'; g.beginPath(); g.arc(X + 8, Y + 7, 7.5, 0, 7); g.fill();
      g.fillStyle = '#2f7a2e'; g.beginPath(); g.arc(X + 7, Y + 6, 6, 0, 7); g.fill();
      g.fillStyle = '#48a043'; g.beginPath(); g.arc(X + 5.5, Y + 4.5, 3, 0, 7); g.fill();
      g.fillStyle = '#6cc35c'; g.fillRect(X + 4, Y + 3, 2, 1);
      break;
    case 'Y':
      shadowEl(g, X, Y, 6);
      g.fillStyle = '#5a3a1c'; g.fillRect(X + 7, Y + 12, 2, 4);
      for (const [w, yy, c] of [[7, 13, '#1d4d2c'], [5.5, 9, '#26633a'], [4, 5, '#2f7a46']]) {
        g.fillStyle = c; g.beginPath(); g.moveTo(X + 8 - w, Y + yy); g.lineTo(X + 8 + w, Y + yy); g.lineTo(X + 8, Y + yy - 7); g.fill();
      }
      if (snow) { g.fillStyle = '#f7fbfd'; g.fillRect(X + 7, Y, 2, 2); g.fillRect(X + 5, Y + 6, 2, 1); g.fillRect(X + 10, Y + 9, 2, 1); }
      break;
    case 'r':
      shadowEl(g, X, Y, 6);
      if (candy) {   // chokladbit
        g.fillStyle = '#3a1e0e'; g.fillRect(X + 1, Y + 3, 14, 12);
        g.fillStyle = '#7a4424'; g.fillRect(X + 2, Y + 4, 12, 10);
        g.fillStyle = '#5a3018'; g.fillRect(X + 7, Y + 4, 1, 10); g.fillRect(X + 2, Y + 9, 12, 1);
        g.fillStyle = '#a0603a'; g.fillRect(X + 3, Y + 5, 3, 1); g.fillRect(X + 9, Y + 5, 3, 1);
        break;
      }
      g.fillStyle = '#4e4a44'; g.beginPath(); g.ellipse(X + 8, Y + 9, 7, 6, 0, 0, 7); g.fill();
      g.fillStyle = th.rock; g.beginPath(); g.ellipse(X + 7.5, Y + 8, 6, 5, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X + 4, Y + 5, 4, 2);
      if (snow) { g.fillStyle = '#f7fbfd'; g.beginPath(); g.ellipse(X + 7.5, Y + 5, 5, 2.5, 0, 0, 7); g.fill(); }
      break;
    case 'b':
      shadowEl(g, X, Y, 7);
      if (candy) {   // muffin
        g.fillStyle = '#1b1410'; g.fillRect(X + 3, Y + 8, 10, 7);
        g.fillStyle = '#c98a4a'; g.fillRect(X + 4, Y + 9, 8, 5);
        g.fillStyle = '#ff9ac8'; g.beginPath(); g.arc(X + 8, Y + 8, 6, Math.PI, 0); g.fill();
        g.fillStyle = '#d9304a'; g.fillRect(X + 7, Y + 1, 2, 2);
        g.fillStyle = '#fff'; g.fillRect(X + 5, Y + 6, 1, 1); g.fillRect(X + 10, Y + 5, 1, 1);
        break;
      }
      g.fillStyle = '#245a24'; g.beginPath(); g.arc(X + 5, Y + 9, 5, 0, 7); g.arc(X + 11, Y + 9, 5, 0, 7); g.fill();
      g.fillStyle = '#3a8a38'; g.beginPath(); g.arc(X + 8, Y + 7, 5, 0, 7); g.fill();
      g.fillStyle = '#d9304a'; g.fillRect(X + 5, Y + 8, 2, 2); g.fillRect(X + 10, Y + 6, 2, 2); g.fillRect(X + 8, Y + 11, 2, 2);
      break;
    case '~': {
      g.fillStyle = '#3577d0'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#2b64b4'; g.fillRect(X, Y + 10, T, 6);
      g.fillStyle = '#8cc0f5'; g.fillRect(X + 2 + (y % 2) * 5, Y + 5, 5, 1); g.fillRect(X + 9 - (y % 2) * 5, Y + 11, 4, 1);
      g.fillStyle = '#d9c58a';
      if (at(0, -1) !== '~') g.fillRect(X, Y, T, 2);
      if (at(0, 1) !== '~') g.fillRect(X, Y + 14, T, 2);
      if (at(-1, 0) !== '~') g.fillRect(X, Y, 2, T);
      if (at(1, 0) !== '~') g.fillRect(X + 14, Y, 2, T);
      break; }
    case 'o':
      g.fillStyle = '#0b0806'; g.fillRect(X, Y, T, T);
      if (at(0, -1) !== 'o') { g.fillStyle = '#3a2a18'; g.fillRect(X, Y, T, 4); g.fillStyle = '#1e140a'; g.fillRect(X, Y + 4, T, 2); }
      if (at(-1, 0) !== 'o') { g.fillStyle = '#2a1e10'; g.fillRect(X, Y, 2, T); }
      if (at(1, 0) !== 'o') { g.fillStyle = '#2a1e10'; g.fillRect(X + 14, Y, 2, T); }
      break;
    case '^':
      g.fillStyle = '#5c5c5c'; g.fillRect(X + 1, Y + 1, 14, 14);
      g.fillStyle = '#777'; g.fillRect(X + 1, Y + 1, 14, 1);
      g.fillStyle = '#2a2a2a'; for (const [a, b] of [[4, 4], [10, 4], [4, 10], [10, 10], [7, 7]]) g.fillRect(X + a, Y + b, 2, 2);
      break;
    case 'P':
      g.fillStyle = '#e2c25a'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#b8962e'; g.fillRect(X, Y + 7, T, 1); g.fillRect(X, Y + 15, T, 1);
      g.fillRect(X + ((y % 2) ? 4 : 11), Y, 1, 7); g.fillRect(X + ((y % 2) ? 11 : 4), Y + 8, 1, 7);
      g.fillStyle = '#f5dc84'; g.fillRect(X + 1, Y + 1, 3, 1);
      if (at(0, -1) !== 'P') { g.fillStyle = '#8a6a20'; g.fillRect(X, Y, T, 3); g.fillStyle = '#f5dc84'; g.fillRect(X, Y + 3, T, 1); }
      if (snow && at(0, -1) !== 'P') { g.fillStyle = '#f7fbfd'; g.fillRect(X, Y, T, 2); }
      break;
    case '1': case '2': case '3': {
      g.fillStyle = '#e2c25a'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#7a5a1a'; g.fillRect(X + 2, Y + 5, 12, 11); g.beginPath(); g.arc(X + 8, Y + 6, 6, Math.PI, 0); g.fill();
      g.fillStyle = '#140c06'; g.fillRect(X + 3, Y + 6, 10, 10); g.beginPath(); g.arc(X + 8, Y + 6, 5, Math.PI, 0); g.fill();
      g.fillStyle = '#ffe680'; const n = +ch;
      for (let i = 0; i < n; i++) g.fillRect(X + 8 - n * 2 + i * 4 + 1, Y + 1, 2, 2);
      if (ch === '3' && clues.size < 2) { g.fillStyle = '#8a6a3a'; for (let i = 0; i < 3; i++) g.fillRect(X + 3, Y + 7 + i * 3, 10, 1); g.fillRect(X + 7, Y + 6, 2, 10); g.fillStyle = '#c33'; g.fillRect(X + 6, Y + 10, 4, 3); }
      break; }
    case 'D':
      g.fillStyle = th.wallTop; g.fillRect(X, Y, T, T);
      g.fillStyle = '#140c06'; g.fillRect(X, Y + 2, T, 14);
      for (let i = 0; i < 4; i++) { g.fillStyle = ['#2a1d10', '#3d2b18', '#5a4224', '#7a5a32'][i]; g.fillRect(X, Y + 4 + i * 3, T, 2); }
      if (cur.lock && !unlocked.has(mapId)) {
        g.fillStyle = '#b98cff'; for (let i = 0; i < 4; i++) g.fillRect(X + 1 + i * 4, Y + 2, 2, 14);
        g.fillStyle = 'rgba(190,140,255,.3)'; g.fillRect(X, Y + 2, T, 14);
      }
      break;
    case 'S': {
      const roof = at(0, -1) !== 'S';
      g.fillStyle = '#b07a42'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#8a5a2e'; for (let i = 0; i < 4; i++) g.fillRect(X, Y + 3 + i * 4, T, 1);
      if (roof) {
        g.fillStyle = '#9e2f22'; g.fillRect(X, Y, T, 10);
        g.fillStyle = '#c4473a'; for (let i = 0; i < 3; i++) g.fillRect(X + ((i % 2) * 4), Y + 1 + i * 3, T, 2);
        g.fillStyle = '#6e1e16'; g.fillRect(X, Y + 9, T, 2);
      } else if (at(-1, 0) === 'S' && at(1, 0) === 'S') {
        g.fillStyle = '#3e220c'; g.fillRect(X + 4, Y + 3, 8, 13); g.fillStyle = '#5a3416'; g.fillRect(X + 5, Y + 4, 6, 12);
        g.fillStyle = '#ffd84a'; g.fillRect(X + 9, Y + 10, 1, 2);
      } else {
        g.fillStyle = '#3e220c'; g.fillRect(X + 3, Y + 3, 9, 8); g.fillStyle = '#9fd3f0'; g.fillRect(X + 4, Y + 4, 7, 6);
        g.fillStyle = '#fff'; g.fillRect(X + 5, Y + 5, 2, 1); g.fillStyle = '#3e220c'; g.fillRect(X + 7, Y + 4, 1, 6);
      }
      break; }
    case 'U': case 'L':
      shadowEl(g, X, Y, 6);
      g.fillStyle = '#4a2e14'; g.fillRect(X + 2, Y + 1, 3, 15); g.fillRect(X + 1, Y + 1, 9, 2);
      g.strokeStyle = '#222'; g.lineWidth = 1; g.beginPath();
      if (ch === 'U') { g.moveTo(X + 5, Y + 2); g.lineTo(X + 16, Y - 3); } else { g.moveTo(X + 5, Y + 2); g.lineTo(X + 16, Y + 7); }
      g.stroke();
      spr(g, X, Y, [[8, 6, 7, 6, '#c0392b'], [9, 7, 5, 2, '#bfe3f5', 1], [11, 3, 1, 3, '#333', 1]]);
      g.fillStyle = '#ffe680'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText(ch === 'U' ? '▲' : '▼', X + 11, Y + 16);
      break;
    case 'C': {
      const isOpen = opened.has(`${mapId}:${x},${y}`);
      shadowEl(g, X, Y, 7);
      if (isOpen) spr(g, X, Y, [[2, 6, 12, 8, '#5a3a1a'], [2, 2, 12, 3, '#6b4423'], [3, 6, 10, 2, '#1a0e06', 1]]);
      else spr(g, X, Y, [[2, 5, 12, 9, '#8b5a2b'], [2, 4, 12, 4, '#a5703a', 1], [2, 8, 12, 1, '#ffd84a', 1], [7, 7, 2, 3, '#ffd84a', 1], [3, 5, 3, 1, '#c99a5a', 1]]);
      break; }
    case 'N':
      shadowEl(g, X, Y, 5);
      spr(g, X, Y, [[4, 7, 8, 9, '#6a3d9a'], [5, 2, 6, 5, '#f1c27d'], [5, 6, 6, 4, '#eeeeee', 1], [4, 1, 8, 2, '#eeeeee', 1],
                    [6, 4, 1, 1, '#222', 1], [9, 4, 1, 1, '#222', 1], [13, 1, 1, 15, '#8b5a2b'], [12, 0, 3, 2, '#5ad1ff', 1], [4, 10, 8, 1, '#ffd84a', 1]]);
      break;
    case 'K':
      shadowEl(g, X, Y, 6);
      spr(g, X, Y, [[3, 8, 10, 8, '#8f8f8f'], [2, 7, 12, 2, '#b0b0b0', 1]]);
      if (!clues.has(cur.temple)) {
        g.fillStyle = 'rgba(255,240,150,.45)'; g.beginPath(); g.arc(X + 8, Y + 4, 6, 0, 7); g.fill();
        spr(g, X, Y, [[5, 2, 6, 4, cur.temple === 2 ? '#eeeeee' : '#f3e2b0']]);
      }
      break;
    case 'h': {
      const roof = at(0, -1) !== 'h', owns = owned.has(mapId);
      g.fillStyle = '#d8b77a'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#b8955a'; for (let i = 0; i < 4; i++) g.fillRect(X, Y + 3 + i * 4, T, 1);
      if (roof) {
        g.fillStyle = '#244f8a'; g.fillRect(X, Y, T, 10);
        g.fillStyle = '#3a6fb8'; for (let i = 0; i < 3; i++) g.fillRect(X + ((i % 2) * 4), Y + 1 + i * 3, T, 2);
        g.fillStyle = '#16325a'; g.fillRect(X, Y + 9, T, 2);
        if (at(-1, 0) === 'h' && at(1, 0) !== 'h') { g.fillStyle = '#7a4a3a'; g.fillRect(X + 9, Y - 4, 4, 6); }
      } else if (at(-1, 0) === 'h' && at(1, 0) === 'h') {
        g.fillStyle = '#3e220c'; g.fillRect(X + 4, Y + 3, 8, 13); g.fillStyle = owns ? '#2f7a2e' : '#5a3416'; g.fillRect(X + 5, Y + 4, 6, 12);
        g.fillStyle = '#ffd84a'; g.fillRect(X + 9, Y + 10, 1, 2);
        if (owns) { g.fillStyle = '#ff6b8a'; g.fillRect(X + 6, Y + 6, 4, 2); g.fillRect(X + 7, Y + 8, 2, 1); }
      } else {
        g.fillStyle = '#3e220c'; g.fillRect(X + 3, Y + 3, 9, 8); g.fillStyle = owns ? '#ffe08a' : '#9fd3f0'; g.fillRect(X + 4, Y + 4, 7, 6);
        g.fillStyle = '#fff'; g.fillRect(X + 5, Y + 5, 2, 1); g.fillStyle = '#3e220c'; g.fillRect(X + 7, Y + 4, 1, 6);
      }
      break; }
    case 'O':
      shadowEl(g, X, Y, 8);
      g.fillStyle = '#2a2238'; g.beginPath(); g.ellipse(X + 8, Y + 8, 8, 9, 0, 0, 7); g.fill();
      g.fillStyle = '#6a5e88'; g.beginPath(); g.ellipse(X + 8, Y + 8, 7, 8, 0, 0, 7); g.fill();
      g.fillStyle = '#9a8ec0'; g.fillRect(X + 2, Y + 3, 2, 2); g.fillRect(X + 12, Y + 3, 2, 2); g.fillRect(X + 7, Y, 2, 2);
      g.fillStyle = '#1a0f2e'; g.beginPath(); g.ellipse(X + 8, Y + 8.5, 5, 6, 0, 0, 7); g.fill();
      break;
    case 'G': case 'v':
      g.fillStyle = th.wall; g.fillRect(X, Y, T, T);
      g.fillStyle = th.wallTop; g.beginPath(); g.ellipse(X + 4, Y + 3, 4, 3, 0, 0, 7); g.fill();
      g.fillStyle = '#0b0806'; g.fillRect(X + 2, Y + 7, 12, 9); g.beginPath(); g.arc(X + 8, Y + 7, 6, Math.PI, 0); g.fill();
      if (ch === 'v') {
        g.fillStyle = '#8b5a2b'; g.fillRect(X + 1, Y + 3, 2, 13); g.fillRect(X + 13, Y + 3, 2, 13); g.fillRect(X + 1, Y + 2, 14, 2);
        g.fillStyle = '#777'; g.fillRect(X + 5, Y + 10, 1, 6); g.fillRect(X + 10, Y + 10, 1, 6);
        g.fillStyle = '#5a3a1a'; for (let i = 0; i < 3; i++) g.fillRect(X + 4, Y + 11 + i * 2, 8, 1);
      } else { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(X + 3, Y + 6, 2, 1); }
      break;
    case 'V':
      shadowEl(g, X, Y, 5);
      spr(g, X, Y, [[10, 6, 5, 8, '#a0703a'], [4, 7, 8, 9, '#2f8a5a'], [5, 2, 6, 5, '#f1c27d'], [3, 1, 10, 2, '#7a4a1a'], [5, -1, 6, 3, '#7a4a1a'],
                    [6, 4, 1, 1, '#222', 1], [9, 4, 1, 1, '#222', 1], [4, 10, 8, 1, '#ffd84a', 1], [11, 8, 3, 1, '#6a4a1a', 1]]);
      break;
    case 'M':
      shadowEl(g, X, Y, 5);
      spr(g, X, Y, [[12, 4, 2, 12, '#8b5a2b'], [10, 3, 6, 2, '#8a8f99'], [4, 7, 8, 9, '#c06a2a'], [5, 2, 6, 5, '#f1c27d'], [4, 0, 8, 3, '#f0c020'],
                    [7, 0, 2, 2, '#fff6a0', 1], [6, 4, 1, 1, '#222', 1], [9, 4, 1, 1, '#222', 1], [5, 6, 6, 2, '#6b3e1f', 1], [4, 11, 8, 1, '#3a3a3a', 1]]);
      break;
    case 'F':
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(X + 8, Y + 15, 11, 3, 0, 0, 7); g.fill();
      spr(g, X, Y, [[-3, 8, 20, 7, '#d9a84a'], [14, 5, 4, 4, '#d9a84a'], [1, -4, 10, 13, '#d9a84a'], [2, -2, 8, 8, '#f1c27d'],
                    [0, -6, 12, 4, '#3a6ad0'], [0, -2, 2, 9, '#3a6ad0'], [10, -2, 2, 9, '#3a6ad0'], [0, -1, 2, 1, '#ffd84a', 1], [10, 1, 2, 1, '#ffd84a', 1],
                    [4, 1, 1, 1, '#222', 1], [7, 1, 1, 1, '#222', 1], [5, 4, 2, 1, '#a0603a', 1], [-3, 13, 6, 2, '#b8862a', 1], [11, 13, 6, 2, '#b8862a', 1]]);
      break;
    case 'R': {
      const done = riddlesSolved.has(`${mapId}:${x},${y}`);
      shadowEl(g, X, Y, 7);
      spr(g, X, Y, [[2, 3, 12, 13, '#8a8a96'], [3, 2, 10, 2, '#a0a0ac'], [3, 4, 2, 10, '#9c9caa', 1]]);
      if (!done) { g.fillStyle = 'rgba(190,140,255,.35)'; g.beginPath(); g.arc(X + 8, Y + 9, 7, 0, 7); g.fill(); }
      g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillStyle = done ? '#7fe39a' : '#b98cff'; g.fillText(done ? '✓' : '?', X + 8, Y + 13);
      break; }
    case 'I':   // pingvin
      shadowEl(g, X, Y, 5);
      spr(g, X, Y, [[4, 3, 8, 12, '#22283a'], [6, 6, 4, 8, '#f4f8ff', 1], [5, 4, 2, 2, '#fff', 1], [9, 4, 2, 2, '#fff', 1],
                    [6, 5, 1, 1, '#111', 1], [9, 5, 1, 1, '#111', 1], [7, 7, 2, 2, '#ffb020', 1], [4, 15, 3, 1, '#ffb020'], [9, 15, 3, 1, '#ffb020'],
                    [3, 0, 10, 3, '#e74c3c'], [7, -2, 2, 2, '#fff']]);
      break;
    case 'J':   // apa
      shadowEl(g, X, Y, 5);
      spr(g, X, Y, [[12, 6, 3, 2, '#7a4a22'], [14, 2, 2, 5, '#7a4a22'], [4, 7, 8, 8, '#8a5a2a'], [6, 9, 4, 5, '#d9a870', 1],
                    [3, 1, 10, 7, '#8a5a2a'], [1, 3, 2, 3, '#d9a870'], [13, 3, 2, 3, '#d9a870'], [5, 3, 6, 5, '#d9a870', 1],
                    [6, 4, 1, 1, '#111', 1], [9, 4, 1, 1, '#111', 1], [7, 6, 2, 1, '#6a3a1a', 1]]);
      break;
    case 'B':   // bagare
      shadowEl(g, X, Y, 5);
      spr(g, X, Y, [[4, 7, 8, 9, '#ffffff'], [5, 2, 6, 5, '#f1c27d'], [4, -3, 8, 5, '#ffffff'], [5, -5, 6, 2, '#ffffff'],
                    [6, 4, 1, 1, '#222', 1], [9, 4, 1, 1, '#222', 1], [6, 6, 4, 1, '#c0392b', 1], [5, 10, 6, 1, '#ff9ac8', 1], [12, 8, 3, 3, '#c98a4a']]);
      break;
    case 'Z':
      spr(g, X, Y, [[1, 0, 14, 16, '#6b4423'], [2, 1, 12, 4, '#f4f0e4', 1], [2, 6, 12, 9, '#c0392b', 1], [2, 6, 12, 1, '#e05a4a', 1], [2, 10, 12, 1, '#a02a20', 1]]);
      break;
    case 'w':
      shadowEl(g, X, Y, 7);
      spr(g, X, Y, [[0, 4, 16, 8, '#8b5a2b'], [0, 4, 16, 2, '#a5703a', 1], [1, 12, 2, 3, '#5a3a1a'], [13, 12, 2, 3, '#5a3a1a']]);
      if (at(-1, 0) === 'w') spr(g, X, Y, [[3, 1, 4, 4, '#e8e4d8'], [4, 2, 2, 2, '#8a5a2a', 1]]);
      else spr(g, X, Y, [[6, 0, 3, 5, '#f4f0e4'], [7, -2, 1, 2, '#ffb84a', 1]]);
      break;
    case 'e':
      g.fillStyle = '#6e6a64'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#86827a'; g.fillRect(X, Y, T, 3); g.fillRect(X + 1, Y + 4, 6, 1); g.fillRect(X + 9, Y + 4, 6, 1);
      g.fillStyle = '#1a0e06'; g.fillRect(X + 3, Y + 7, 10, 9);
      g.fillStyle = '#5a3a1a'; g.fillRect(X + 4, Y + 14, 8, 2);
      break;
    case '*': case '&': {
      shadowEl(g, X, Y, 7);
      g.fillStyle = '#2e2620'; g.beginPath(); g.ellipse(X + 8, Y + 9, 8, 7, 0, 0, 7); g.fill();
      g.fillStyle = th.rock; g.beginPath(); g.ellipse(X + 7.5, Y + 8, 7, 6, 0, 0, 7); g.fill();
      if (ch === '*') {
        for (const [a, b, sz] of [[5, 7, 3], [10, 5, 2.5], [9, 11, 2]]) {
          g.fillStyle = '#2aa8c8'; g.beginPath(); g.moveTo(X + a, Y + b - sz); g.lineTo(X + a + sz, Y + b); g.lineTo(X + a, Y + b + sz); g.lineTo(X + a - sz, Y + b); g.fill();
          g.fillStyle = '#9ff6ff'; g.fillRect(X + a - 1, Y + b - 1, 1, 1);
        }
      } else {
        g.fillStyle = '#ffd84a'; for (const [a, b] of [[4, 6], [9, 5], [11, 10], [6, 11], [8, 8]]) g.fillRect(X + a, Y + b, 2, 2);
        g.fillStyle = '#fff6b0'; g.fillRect(X + 9, Y + 5, 1, 1);
      }
      break; }
    case 'x':
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(X, Y, T, T);
      g.fillStyle = '#ffe680'; g.beginPath(); g.moveTo(X + 4, Y + 6); g.lineTo(X + 12, Y + 6); g.lineTo(X + 8, Y + 12); g.fill();
      break;
  }
}
