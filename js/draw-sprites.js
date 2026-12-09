// =====================================================================
//  Ritning av hjältar, monster, pilar och portaler
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Ritning: figurer ----------
function drawHero(c, cx, cy, h, dir, atk, walk) {
  const st = Math.round(Math.sin(walk * 12) * 1.5), sk = h.skin || '#f1c27d', hair = h.hair || '#6b3e1f', r = [];
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(cx, cy + 8, 6, 2, 0, 0, 7); c.fill();
  r.push([-4, 4 + st, 3, 4, '#3b2a1a'], [1, 4 - st, 3, 4, '#3b2a1a']);
  if (dir === 'left') r.push([-6, -2, 2, 5, sk]);
  else if (dir === 'right') r.push([4, -2, 2, 5, sk]);
  else r.push([-7, -2, 2, 5, sk], [5, -2, 2, 5, sk]);
  r.push([-5, -3, 10, 8, h.shirt]);
  if (dir === 'up') r.push([-4, -3, 8, 6, '#8b5a2b'], [-4, -1, 8, 1, '#5a3a1a', 1]);
  else r.push([-5, 2, 10, 1, '#6b4a2a', 1], [-1, 2, 2, 1, '#ffd84a', 1], [-4, -3, 2, 1, 'rgba(255,255,255,.25)', 1]);
  if (dir === 'left') r.push([2, -2, 3, 5, '#8b5a2b']);
  if (dir === 'right') r.push([-5, -2, 3, 5, '#8b5a2b']);
  r.push([-4, -10, 8, 7, sk]);
  r.push(dir === 'up' ? [-4, -10, 8, 5, hair, 1] : [-4, -10, 8, 2, hair, 1]);
  r.push([-5, -12, 10, 3, h.cap]);
  if (dir === 'left') r.push([-8, -10, 4, 1, h.cap, 1]);
  else if (dir === 'right') r.push([4, -10, 4, 1, h.cap, 1]);
  else if (dir === 'down') r.push([-5, -9, 10, 1, h.cap, 1]);
  if (dir === 'down') r.push([-2, -7, 1, 2, '#222', 1], [1, -7, 1, 2, '#222', 1], [-3, -5, 1, 1, '#f0a080', 1], [2, -5, 1, 1, '#f0a080', 1]);
  if (dir === 'left') r.push([-3, -7, 1, 2, '#222', 1]);
  if (dir === 'right') r.push([2, -7, 1, 2, '#222', 1]);
  spr(c, cx, cy, r);
  if (atk) {
    const w = WEAPONS[P ? P.weapon : 'tra'];
    if (!w.bow) {
      const a = { down: Math.PI / 2, up: -Math.PI / 2, left: Math.PI, right: 0 }[dir];
      c.strokeStyle = P.weapon === 'diamant' ? 'rgba(127,240,255,.8)' : 'rgba(255,255,255,.7)'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(cx, cy, w.long ? 20 : 13, a - (w.long ? .4 : 1.1), a + (w.long ? .4 : 1.1)); c.stroke();
    }
    spr(c, cx, cy, rotRects(w.spr, dir));
  }
  if (P && P.shield && dir !== 'up' && c === ctx) {
    const sx = dir === 'left' ? 3 : dir === 'right' ? -7 : -8;
    spr(c, cx, cy, [[sx, -1, 4, 6, '#8a8f99'], [sx + 1, 0, 2, 4, '#c0392b', 1]]);
  }
}
function drawMon(m) {
  const c = ctr(m), wh = m.inv > 0, t = gameT;
  if (m.type === 'slime') {
    const sq = m.hop > 0 ? 1 : Math.sin(m.ph + t * 3) * .5;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 4, 6, 2, 0, 0, 7); ctx.fill();
    spr(ctx, c.x, c.y, [[-5 - sq, -3 + sq, 10 + sq * 2, 7 - sq, '#4caf50'], [-3, -5 + sq, 6, 2, '#4caf50'],
                        [-3, -2 + sq, 2, 1, '#b6f5a8', 1], [-3, -1, 2, 2, '#fff', 1], [1, -1, 2, 2, '#fff', 1],
                        [-2, 0, 1, 1, '#111', 1], [2, 0, 1, 1, '#111', 1]], wh);
  } else if (m.type === 'bat') {
    const f = Math.sin(m.ph * 3) * 3, y = c.y - 4;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 6, 4, 1.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = wh ? '#fff' : '#4a2a6a'; ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 1;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(c.x + 2 * s, y); ctx.lineTo(c.x + 10 * s, y - 3 + f); ctx.lineTo(c.x + 8 * s, y + 1 + f / 2); ctx.lineTo(c.x + 5 * s, y + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = wh ? '#fff' : '#6a3d9a'; ctx.beginPath(); ctx.arc(c.x, y, 4, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff4'; ctx.fillRect(c.x - 2, y - 1, 1, 1); ctx.fillRect(c.x + 1, y - 1, 1, 1);
    ctx.fillStyle = '#fff'; ctx.fillRect(c.x - 1, y + 2, 1, 1); ctx.fillRect(c.x + 1, y + 2, 1, 1);
  } else if (m.type === 'spider') {
    const trem = m.mode === 'wait' && m.t < .35 ? (Math.random() - .5) * 2 : 0, x = c.x + trem, y = c.y;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 7, 2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 1.2;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const l = Math.sin(m.ph + i) * 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * (5 + i), y - 3 + i * 2 + l); ctx.lineTo(x + s * (8 + i), y + 1 + i * 2); ctx.stroke();
    }
    ctx.fillStyle = wh ? '#fff' : '#4a3226'; ctx.beginPath(); ctx.ellipse(x, y, 5, 4, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = wh ? '#fff' : '#6a4a3a'; ctx.beginPath(); ctx.ellipse(x, y - 4, 3.5, 2.5, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = trem ? '#ff3' : '#f33'; for (const ex of [-2, -1, 1, 2]) ctx.fillRect(x + ex - .5, y - 5, 1, 1);
  } else if (m.type === 'skeleton') {
    const bn = '#e8e4d8', wl = Math.round(Math.sin(m.ph * 8));
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 7, 5, 2, 0, 0, 7); ctx.fill();
    spr(ctx, c.x, c.y, [[-3, 2 + wl, 2, 5, bn], [1, 2 - wl, 2, 5, bn], [-3, 1, 6, 2, bn], [-4, -6, 8, 7, bn],
                        [-3, -4, 6, 1, '#6a6458', 1], [-3, -2, 6, 1, '#6a6458', 1], [-6, -5, 2, 6, bn],
                        m.anim > 0 ? [4, -12, 2, 6, bn] : [4, -5, 2, 6, bn],
                        [-4, -13, 8, 7, '#f2efe4'], [-3, -10, 2, 2, '#111', 1], [1, -10, 2, 2, '#111', 1],
                        [-2, -9, 1, 1, '#f33', 1], [2, -9, 1, 1, '#f33', 1], [-2, -7, 4, 1, '#6a6458', 1]], wh);
  } else if (m.type === 'zombie') {
    const wl = Math.round(Math.sin(m.ph * 6)), sk = '#7fb069';
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 7, 5, 2, 0, 0, 7); ctx.fill();
    spr(ctx, c.x, c.y, [[-3, 2 + wl, 2, 5, '#5a4a2a'], [1, 2 - wl, 2, 5, '#5a4a2a'], [-5, -11, 10, 14, sk], [-5, -12, 10, 3, '#4f8a3a'],
                        [-2, -13, 2, 2, '#ff8ab0', 1], [-7, -4, 2, 3, sk], [5, -4, 2, 3, sk],
                        [-3, -8, 3, 3, '#fff', 1], [1, -8, 3, 3, '#fff', 1], [-2, -7, 1, 2, '#111', 1], [2, -7, 1, 2, '#111', 1],
                        [-2, -3, 4, 1, '#3a5a2a', 1], [-3, -4, 1, 1, '#3a5a2a', 1], [2, -4, 1, 1, '#3a5a2a', 1]], wh);
  } else if (m.type === 'ghost') {
    const y = c.y + Math.sin(gameT * 3 + m.ph) * 2;
    ctx.save(); ctx.globalAlpha *= .8;
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 9, 5, 1.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = wh ? '#fff' : '#e8eeff'; ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(c.x, y - 2, 6, Math.PI, 0); ctx.lineTo(c.x + 6, y + 6);
    for (let i = 0; i < 4; i++) ctx.lineTo(c.x + 6 - (i + .5) * 3, y + (i % 2 ? 6 : 3) + Math.sin(gameT * 8 + i) * .8);
    ctx.lineTo(c.x - 6, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#223'; ctx.fillRect(c.x - 3, y - 3, 2, 3); ctx.fillRect(c.x + 1, y - 3, 2, 3);
    ctx.fillRect(c.x - 1, y + 1, 2, 2);
    ctx.restore();
  } else drawBoss(m, c, wh);
}
function drawPortalFx(p) {
  const t = gameT;
  ctx.save(); ctx.translate(p.x, p.y + .5);
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = ['#c58cff', '#7ff0ff', '#ff8ce8'][i]; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.5 - i * 1.2, 5.5 - i * 1.4, t * (2 + i) * (i % 2 ? -1 : 1), 0, 4.2); ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const a = t * 3 + i * 1.57, r = 6 + Math.sin(t * 4 + i) * 2;
    ctx.fillStyle = '#e8d4ff'; ctx.fillRect(Math.cos(a) * r - .5, Math.sin(a) * r * 1.2 - .5, 1.5, 1.5);
  }
  ctx.restore();
}
function drawArrow(a) {
  ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(Math.atan2(a.vy, a.vx));
  ctx.fillStyle = '#1b1410'; ctx.fillRect(-7, -1.5, 13, 3);
  ctx.fillStyle = '#c9a36a'; ctx.fillRect(-6, -.5, 10, 1);
  ctx.fillStyle = '#dfe6ee'; ctx.fillRect(3, -1, 3, 2);
  ctx.fillStyle = '#e74c3c'; ctx.fillRect(-7, -1.5, 2, 1); ctx.fillRect(-7, .5, 2, 1);
  ctx.restore();
}
function drawBoss(m, c, wh) {
  const t = gameT, stun = m.mode === 'stun', wob = stun ? 0 : Math.sin(m.ph * 4);
  let ox = 0; if (m.mode === 'windup') ox = (Math.random() - .5) * 3;
  const x = c.x + ox, y = c.y + wob;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + 13, 14, 4, 0, 0, 7); ctx.fill();
  if (m.mode === 'windup') {
    ctx.strokeStyle = 'rgba(255,60,40,.7)'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + m.ax * 90, c.y + m.ay * 90); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,40,20,.25)'; ctx.beginPath(); ctx.arc(c.x, c.y, 18, 0, 7); ctx.fill();
  }
  if (m.mode === 'slam') {
    const p = 1 - m.mt / .9;
    ctx.strokeStyle = `rgba(255,80,30,${.3 + p * .5})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(c.x, c.y, 125, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = `rgba(255,80,30,${p * .25})`; ctx.beginPath(); ctx.arc(c.x, c.y, 125 * p, 0, 7); ctx.fill();
  }
  if (stun) { ctx.fillStyle = `rgba(255,240,100,${.25 + Math.sin(t * 12) * .15})`; ctx.beginPath(); ctx.arc(x, y, 19, 0, 7); ctx.fill(); }
  const body = m.mode === 'charge' || m.mode === 'windup' ? '#b82222' : stun ? '#a04060' : '#8e1b1b';
  const bn = stun ? '#9a968a' : '#ece8dc';
  const r = [[-14, -2, 4, 10, '#5a0f0f'], [10, -2, 4, 10, '#5a0f0f'], [-9, 9, 6, 5, '#5a0f0f'], [3, 9, 6, 5, '#5a0f0f'],
             [-11, -9, 22, 20, body], [-8, -12, 16, 4, body]];
  if (stun) r.push([-9, 6, 7, 5, bn], [3, 7, 7, 4, bn], [-14, 9, 5, 3, bn]);
  else r.push([-10, -6, 20, 3, bn], [-9, -1, 18, 3, bn], [-8, 4, 16, 3, bn], [-14, -5, 5, 4, bn], [9, -5, 5, 4, bn]);
  for (let i = 0; i < 5; i++) r.push([-9 + i * 4, -18 - (i % 2) * 3, 2, 6 + (i % 2) * 3, '#f4f0e4']);
  r.push([-10, -13, 20, 2, '#f4f0e4']);
  spr(ctx, x, y, r, wh);
  const eye = m.mode === 'windup' || m.mode === 'charge' ? '#ff2a10' : '#ffdd33';
  if (stun) {
    ctx.strokeStyle = '#ffdd33'; ctx.lineWidth = 1.2;
    for (const ex of [-5, 5]) { ctx.beginPath(); ctx.moveTo(x + ex - 2, y - 9); ctx.lineTo(x + ex + 2, y - 5); ctx.moveTo(x + ex + 2, y - 9); ctx.lineTo(x + ex - 2, y - 5); ctx.stroke(); }
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * 2.1; ctx.fillStyle = '#ffe14a';
      const sx = x + Math.cos(a) * 12, sy = y - 22 + Math.sin(a) * 3;
      ctx.fillRect(sx - 2, sy - .5, 4, 1); ctx.fillRect(sx - .5, sy - 2, 1, 4);
    }
  } else {
    ctx.fillStyle = eye; ctx.fillRect(x - 7, y - 9, 4, 3); ctx.fillRect(x + 3, y - 9, 4, 3);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 6 + i * 3.5, y - 4, 2, 3);
  }
}
function drawPick(p) {
  const bob = Math.sin(p.t * 5) * 1.5;
  if (p.kind === 'coin') {
    const w = Math.abs(Math.cos(p.t * 4)) * 3 + .5;
    ctx.fillStyle = '#1b1410'; ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 3 + bob, w + 1, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + 3 + bob, w, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6b0'; ctx.fillRect(p.x + 2, p.y + 1 + bob, 1, 2);
  } else if (p.kind === 'quest') {
    const x = p.x + 5, y = p.y + 5 + bob;
    ctx.fillStyle = 'rgba(255,255,200,.3)'; ctx.beginPath(); ctx.arc(x, y, 8 + Math.sin(p.t * 4), 0, 7); ctx.fill();
    if (p.item === 'star') {
      ctx.fillStyle = '#1b1410'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + p.t, r = i % 2 ? 3 : 7; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.fill(); ctx.fillStyle = '#9ff0ff'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5 + p.t, r = i % 2 ? 2.2 : 5.8; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.fill();
    } else if (p.item === 'banana') {
      ctx.strokeStyle = '#1b1410'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(x, y - 4, 7, .5, 2.6); ctx.stroke();
      ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y - 4, 7, .5, 2.6); ctx.stroke();
      ctx.fillStyle = '#6a4a1a'; ctx.fillRect(x + 5, y - 1, 2, 2);
    } else {
      spr(ctx, x, y, [[-3, -3, 6, 6, '#ff5a9a'], [-6, -2, 3, 4, '#ff9ac8'], [3, -2, 3, 4, '#ff9ac8'], [-2, -2, 2, 2, '#fff', 1]]);
    }
  } else if (p.kind === 'potion') {
    spr(ctx, p.x, p.y + bob, [[0, 3, 6, 5, '#e74c3c'], [2, 0, 2, 3, '#cccccc'], [1, 4, 1, 2, '#ff9a8a', 1]]);
  } else {
    ctx.fillStyle = 'rgba(255,230,120,.35)'; ctx.beginPath(); ctx.arc(p.x + 6, p.y + 6, 14 + Math.sin(p.t * 4) * 2, 0, 7); ctx.fill();
    spr(ctx, p.x, p.y + bob, [[-2, 3, 16, 10, '#8b5a2b'], [-2, 0, 16, 4, '#ffd84a'], [5, 3, 2, 5, '#ffd84a', 1], [-1, 1, 4, 1, '#fff6b0', 1]]);
    for (let i = 0; i < 3; i++) { const a = p.t * 2 + i * 2; ctx.fillStyle = '#fff6b0'; ctx.fillRect(p.x + 6 + Math.cos(a) * 12, p.y + 4 + Math.sin(a) * 7, 2, 2); }
  }
}
function drawSpike(s) {
  const X = s.x * T, Y = s.y * T, up = spikeUp(s), soon = spikeSoon(s);
  if (!up && !soon) return;
  const hgt = up ? 6 : 2;
  for (const [a, b] of [[4, 4], [10, 4], [4, 10], [10, 10], [7, 7]]) {
    ctx.fillStyle = '#dfe6ee'; ctx.beginPath(); ctx.moveTo(X + a - 1, Y + b + 2); ctx.lineTo(X + a + 3, Y + b + 2); ctx.lineTo(X + a + 1, Y + b + 2 - hgt); ctx.fill();
    ctx.fillStyle = '#8a95a2'; ctx.fillRect(X + a + 1, Y + b + 2 - hgt, 1, hgt);
  }
}
function drawTorch(tc) {
  const f = Math.sin(gameT * 13 + tc.x) * 1 + Math.sin(gameT * 7 + tc.y) * .8;
  spr(ctx, tc.x, tc.y, [[-1, 0, 3, 6, '#5a3a1a'], [-2, -1, 5, 2, '#8a8f99']]);
  ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.ellipse(tc.x + .5, tc.y - 4, 2.5, 4 + f * .5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.ellipse(tc.x + .5, tc.y - 3, 1.2, 2.2, 0, 0, 7); ctx.fill();
}
