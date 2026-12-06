// =====================================================================
//  Ritning av text, menyer, mörker och hela bilden
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Ritning: text och menyer ----------
function wrap(text, maxW) {
  const words = text.split(' '), lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines;
}
function outlined(text, x, y, font, color, align) {
  ctx.font = font; ctx.textAlign = align || 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color || '#fff'; ctx.fillText(text, x, y);
}
function box(x, y, w, h, fill, border) {
  ctx.fillStyle = fill || 'rgba(20,14,8,.93)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border || '#e2c25a'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 1; ctx.strokeRect(x + 4.5, y + 4.5, w - 9, h - 9);
}
function heartPath(x, y) {
  ctx.beginPath(); ctx.moveTo(x + 9, y + 17);
  ctx.bezierCurveTo(x - 6, y + 7, x + 1, y - 4, x + 9, y + 4);
  ctx.bezierCurveTo(x + 17, y - 4, x + 24, y + 7, x + 9, y + 17); ctx.closePath();
}
function panel(x, w) {
  const gr = ctx.createLinearGradient(0, 0, 0, 34); gr.addColorStop(0, 'rgba(40,28,14,.88)'); gr.addColorStop(1, 'rgba(15,10,5,.88)');
  ctx.fillStyle = gr; ctx.fillRect(x, 0, w, 34);
  ctx.fillStyle = '#e2c25a'; ctx.fillRect(x, 33, w, 2);
}
function drawHUD() {
  panel(0, 285); panel(290, 105); panel(400, 240);
  // klocka: sol eller måne
  const night = darkness() > .5;
  if (night) {
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(305, 17, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4f0d0'; ctx.beginPath(); ctx.arc(305, 17, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1e10'; ctx.beginPath(); ctx.arc(309, 14, 7, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#ffb020'; for (let i = 0; i < 8; i++) { const a = i * .785 + gameT * .5; ctx.fillRect(305 + Math.cos(a) * 9 - 1.5, 17 + Math.sin(a) * 9 - 1.5, 3, 3); }
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(305, 17, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(305, 17, 6, 0, 7); ctx.fill();
  }
  ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = night ? '#b8c8ff' : '#ffe680'; ctx.fillText(dayName(), 320, 15);
  ctx.fillStyle = '#7ff0ff'; ctx.fillText('◆ ' + P.gems, 320, 29);
  const nH = Math.ceil(P.maxHp / 2), step = nH > 6 ? 120 / (nH - 1) : 22;
  for (let i = 0; i < nH; i++) {
    const x = 8 + i * step, y = 8, f = P.hp >= (i + 1) * 2 ? 2 : P.hp === i * 2 + 1 ? 1 : 0;
    heartPath(x, y); ctx.fillStyle = '#4a1010'; ctx.fill();
    if (f) { ctx.save(); if (f === 1) { ctx.beginPath(); ctx.rect(x - 6, y - 5, 15, 24); ctx.clip(); } heartPath(x, y); ctx.fillStyle = '#e8323c'; ctx.fill(); ctx.restore(); }
    heartPath(x, y); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
    if (f) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + 3, y + 3, 3, 2); }
  }
  const cx = 162;
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, 17, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(cx, 17, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#c99a1a'; ctx.fillRect(cx - 1, 12, 2, 10);
  ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(P.coins, cx + 13, 24);
  ctx.fillStyle = '#000'; ctx.fillRect(227, 11, 14, 16); ctx.fillRect(230, 5, 8, 8);
  ctx.fillStyle = '#e74c3c'; ctx.fillRect(228, 12, 12, 14); ctx.fillStyle = '#ccc'; ctx.fillRect(231, 6, 6, 6);
  ctx.fillStyle = '#fff'; ctx.fillText('×' + P.potions, 245, 24);
  ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#f5dc84'; ctx.fillText(`Ledtrådar ${clues.size}/2`, 410, 23);
  spr(ctx, WEAPONS[P.weapon].bow ? 528 : 526, WEAPONS[P.weapon].long ? 30 : 29, rotRects(WEAPONS[P.weapon].spr, 'up'));
  if (P.shield) spr(ctx, 541, 9, [[0, 0, 10, 13, '#8a8f99'], [3, 2, 4, 9, '#c0392b', 1]]);
  ctx.textAlign = 'right'; ctx.fillStyle = hero.col; ctx.font = 'bold 15px sans-serif'; ctx.fillText(hero.name, W - 10, 23);
}
function drawBossBar() {
  const b = mons.find(m => m.type === 'boss'); if (!b) return;
  const Y = H - 76;
  box(120, Y, 400, 30, 'rgba(20,14,8,.8)');
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#f5dc84'; ctx.fillText('MONSTERKUNGEN', 132, Y + 19);
  const bx = 250, bw = 255;
  ctx.fillStyle = '#300'; ctx.fillRect(bx, Y + 9, bw, 12);
  ctx.fillStyle = b.mode === 'stun' ? '#ffd84a' : '#e33'; ctx.fillRect(bx, Y + 9, bw * b.hp / b.maxHp, 12);
  ctx.fillStyle = '#000'; ctx.fillRect(bx + bw * .6, Y + 9, 2, 12); ctx.fillRect(bx + bw * .3, Y + 9, 2, 12);
}
function drawDialog() {
  box(20, H - 134, W - 40, 116);
  let txt = dialog.lines[dialog.i], who = '';
  const m = txt.match(/^([A-ZÅÄÖa-zåäö]+): (.*)$/);
  if (m && m[1].length < 18) { who = m[1]; txt = m[2]; }
  let y = H - 104;
  if (who) { ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = who === 'Monsterkungen' ? '#ff7a6a' : '#f5dc84'; ctx.fillText(who, 40, y); y += 24; }
  ctx.font = '18px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
  wrap(txt, W - 80).forEach((l, i) => ctx.fillText(l, 40, y + i * 23));
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#e2c25a';
  ctx.fillText(dialog.i < dialog.lines.length - 1 ? 'Knappen ▶' : 'Knappen ✓', W - 36, H - 30);
}
function drawShop() {
  const sh = SHOPS[shop.kind], rows = sh.items.concat([{ n: shop.kind === 'shop' ? 'Lämna butiken' : 'Hej då!' }]);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
  box(90, 30, 460, 420);
  outlined(sh.title, W / 2, 66, 'bold 26px sans-serif', '#f5dc84');
  ctx.font = '15px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctx.fillText(`Du har ${P.coins} mynt · ${P.potions} drycker · ${P.gems} diamanter`, W / 2, 90);
  rows.forEach((it, i) => {
    const y = 102 + i * 46, s = shop.sel === i;
    ctx.fillStyle = s ? 'rgba(226,194,90,.3)' : 'rgba(255,255,255,.05)'; ctx.fillRect(110, y, 420, 40);
    if (s) { ctx.strokeStyle = '#e2c25a'; ctx.lineWidth = 2; ctx.strokeRect(110, y, 420, 40); }
    ctx.textAlign = 'left'; ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#fff';
    const has = it.price && ownsItem(it);
    ctx.fillText((it.price ? (i + 1) + '. ' : '') + it.n + (has ? '  (har)' : ''), 122, y + 18);
    if (it.d) { ctx.font = '12px sans-serif'; ctx.fillStyle = '#ccc'; ctx.fillText(it.d, 122, y + 34); }
    if (it.price) { ctx.textAlign = 'right'; ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = it.price.gems ? '#7ff0ff' : it.price.potions ? '#ff8a9a' : '#ffd84a'; ctx.fillText(priceText(it.price), 518, y + 25); }
  });
  ctx.textAlign = 'center'; ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#9fe3a0'; ctx.fillText(shop.msg, W / 2, 400);
  ctx.font = '13px sans-serif'; ctx.fillStyle = '#aaa'; ctx.fillText('↑ ↓ välj · knappen ' + (shop.kind === 'shop' ? 'köper' : 'byter'), W / 2, 428);
}
function drawChoice() {
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H);
  const oh = choice.opts.length > 4 ? 34 : 44, ctxt = wrap(choice.text, 440);
  const h = 104 + ctxt.length * 22 + choice.opts.length * oh, y0 = (H - h) / 2;
  box(70, y0, 500, h, 'rgba(24,16,40,.95)', '#b98cff');
  outlined(choice.title, W / 2, y0 + 36, 'bold 22px sans-serif', '#d9b8ff');
  ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
  ctxt.forEach((l, i) => ctx.fillText(l, W / 2, y0 + 66 + i * 22));
  const oy = y0 + 62 + ctxt.length * 22;
  choice.opts.forEach((o, i) => {
    const y = oy + i * oh, s = choice.sel === i;
    ctx.fillStyle = s ? 'rgba(185,140,255,.35)' : 'rgba(255,255,255,.06)'; ctx.fillRect(100, y, 440, oh - 6);
    if (s) { ctx.strokeStyle = '#d9b8ff'; ctx.lineWidth = 2; ctx.strokeRect(100, y, 440, oh - 6); }
    ctx.textAlign = 'left'; ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText((s ? '▶ ' : '   ') + o, 112, y + oh / 2 + 2);
  });
  ctx.textAlign = 'center'; ctx.font = '13px sans-serif'; ctx.fillStyle = '#aaa';
  ctx.fillText('↑ ↓ välj · knappen väljer', W / 2, y0 + h - 14);
}
function drawPortalTravel() {
  const t = portal.t;
  ctx.fillStyle = '#12061f'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
    const r = ((i * 40 + t * 260) % 560);
    ctx.strokeStyle = ['#c58cff', '#7ff0ff', '#ff8ce8'][i % 3]; ctx.globalAlpha = Math.max(0, 1 - r / 560); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(W / 2, H / 2, r, r * .75, t * (i % 2 ? 1 : -1), 0, 5.5); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 3); ctx.scale(4, 4); drawHero(ctx, 0, 0, hero, 'down', false, t); ctx.restore();
  outlined(`Portalen tar dig till ${world[portal.dest].name}...`, W / 2, 60, 'bold 24px sans-serif', '#fff');
}
function drawTitle() {
  const t = gameT;
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1b3d'); gr.addColorStop(.6, '#3d2a5a'); gr.addColorStop(1, '#6a3a4a');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 50; i++) { const x = (i * 97) % W, y = (i * 53) % 220; ctx.fillStyle = `rgba(255,255,255,${.4 + .6 * Math.abs(Math.sin(t * 1.5 + i))})`; ctx.fillRect(x, y, 2, 2); }
  ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(540, 80, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#3d2a5a'; ctx.beginPath(); ctx.arc(530, 74, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#24163a';
  ctx.beginPath(); ctx.moveTo(0, 380); ctx.lineTo(90, 300); ctx.lineTo(180, 360); ctx.lineTo(300, 260); ctx.lineTo(420, 340); ctx.lineTo(520, 240); ctx.lineTo(W, 330); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  ctx.fillStyle = '#1a1030';
  ctx.beginPath(); ctx.moveTo(0, 420); ctx.lineTo(120, 340); ctx.lineTo(250, 410); ctx.lineTo(400, 300); ctx.lineTo(560, 400); ctx.lineTo(W, 360); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  ctx.fillRect(505, 205, 30, 35); ctx.beginPath(); ctx.moveTo(498, 207); ctx.lineTo(520, 190); ctx.lineTo(542, 207); ctx.fill();
  ctx.fillStyle = '#ffb84a'; ctx.fillRect(517, 220, 6, 10);
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(60, 390); ctx.lineTo(500, 215); ctx.stroke();
  const gp = (t * 0.08) % 1; ctx.fillStyle = '#c0392b'; ctx.fillRect(60 + gp * 440 - 6, 390 - gp * 175 + 2, 12, 9);
  outlined('Tvillingarna', W / 2, 66, 'bold 46px sans-serif', '#f5dc84');
  outlined('och Templens Skatt', W / 2, 104, 'bold 28px sans-serif', '#fff');
  outlined('Vem vill du spela?', W / 2, 146, 'bold 18px sans-serif', '#ddd');
  HEROES.forEach((h, i) => {
    const cx = i === 0 ? 200 : 440, s = sel === i;
    box(cx - 95, 160, 190, 225, s ? 'rgba(60,40,20,.95)' : 'rgba(20,14,8,.75)', s ? '#ffe680' : '#665');
    ctx.save(); ctx.scale(5, 5); drawHero(ctx, cx / 5, 250 / 5, h, 'down', false, s ? t : 0); ctx.restore();
    outlined(h.name, cx, 320, 'bold 24px sans-serif', s ? '#ffe680' : '#fff');
    outlined(h.desc[0], cx, 346, 'bold 15px sans-serif', i === 0 ? '#ff9a7a' : '#8fe3ff');
    outlined(h.desc[1], cx, 368, '14px sans-serif', '#ddd');
  });
  outlined('← → välj hjälte   ·   tryck på knappen', W / 2, 420, 'bold 18px sans-serif', '#fff');
  outlined('Portaler, gruvor, gåtor och nattens monster – och världen ser olika ut varje gång!', W / 2, 452, '14px sans-serif', '#c9b8ff');
}
function drawTravel() {
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5aa6e8'); gr.addColorStop(1, '#d6eefc');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(540, 70, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const [cx, cy] of [[120, 90], [330, 60]]) { const o = (gameT * 15) % 700; ctx.beginPath(); ctx.arc((cx + o) % 700 - 30, cy, 18, 0, 7); ctx.arc((cx + o) % 700 - 8, cy - 8, 20, 0, 7); ctx.arc((cx + o) % 700 + 16, cy, 16, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#8a8f99'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(160, 300); ctx.lineTo(300, 420); ctx.lineTo(480, 180); ctx.lineTo(W, 300); ctx.lineTo(W, H); ctx.fill();
  ctx.fillStyle = '#eef'; ctx.beginPath(); ctx.moveTo(440, 233); ctx.lineTo(480, 180); ctx.lineTo(520, 233); ctx.fill();
  ctx.fillStyle = '#5c9e46'; ctx.fillRect(0, 440, W, 40);
  const a = { x: 40, y: 400 }, b = { x: 600, y: 120 };
  ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  let p = Math.min(1, travel.t / 2.2); p = p * p * (3 - 2 * p); if (!travel.up) p = 1 - p;
  const gx = a.x + (b.x - a.x) * p, gy = a.y + (b.y - a.y) * p, sw = Math.sin(travel.t * 4) * 2;
  ctx.fillStyle = '#333'; ctx.fillRect(gx - 1, gy, 2, 22);
  ctx.fillStyle = '#1b1410'; ctx.fillRect(gx - 23 + sw, gy + 21, 46, 36);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(gx - 22 + sw, gy + 22, 44, 34);
  ctx.fillStyle = '#bfe3f5'; ctx.fillRect(gx - 17 + sw, gy + 27, 34, 14);
  ctx.fillStyle = '#f1c27d'; ctx.fillRect(gx - 4 + sw, gy + 31, 8, 10);
  ctx.fillStyle = hero.cap; ctx.fillRect(gx - 5 + sw, gy + 29, 10, 3);
  outlined(`Linbanan åker ${travel.up ? 'upp' : 'ner'} till ${world[travel.dest].name}...`, W / 2, 50, 'bold 24px sans-serif', '#fff');
}

let glowC = null;
function glow() {
  if (!glowC) {
    glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
    const g = glowC.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,190,90,.38)'); gr.addColorStop(.5, 'rgba(255,150,50,.14)'); gr.addColorStop(1, 'rgba(255,120,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  return glowC;
}
let nightC = null;
function drawNight(d, c) {
  if (!nightC) { nightC = document.createElement('canvas'); nightC.width = W; nightC.height = H; }
  const g = nightC.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  g.fillStyle = `rgba(6,8,32,${d * .82})`; g.fillRect(0, 0, W, H);
  if (d < .9 && dayPhase() < .7) { g.fillStyle = `rgba(255,110,40,${(1 - d) * .12})`; g.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.6, `rgba(0,0,0,${a * .6})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  hole(c.x * S, c.y * S, P.lamp ? 160 : 105, .95);
  for (const p of portalFx) hole(p.x * S, p.y * S, 60, .8);
  for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
    const ch = grid[y][x];
    if ((ch === 'h' || ch === 'S') && grid[y - 1][x] === ch) hole(x * T * S + 16, y * T * S + 16, 34, .7);
  }
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(nightC, 0, 0);
}
let vig = null;
function vignette() {
  if (!vig) {
    vig = document.createElement('canvas'); vig.width = 1280; vig.height = 960;
    const g = vig.getContext('2d'), gr = g.createRadialGradient(640, 480, 70, 640, 480, 360);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(8,4,0,.72)');
    g.fillStyle = gr; g.fillRect(0, 0, 1280, 960);
  }
  return vig;
}

function draw() {
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (state === 'title') return drawTitle();
  if (state === 'travel') return drawTravel();
  if (state === 'portal') return drawPortalTravel();

  ctx.save();
  if (shakeT > 0) ctx.translate((Math.random() - .5) * shakeM * 2, (Math.random() - .5) * shakeM * 2);
  ctx.drawImage(bg, 0, 0, W, H);
  ctx.save(); ctx.scale(S, S);
  spikes.forEach(drawSpike);
  cur.torches.forEach(drawTorch);
  portalFx.forEach(drawPortalFx);
  for (const w of waves) {
    ctx.strokeStyle = `rgba(255,140,40,${1 - w.r / w.max})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(255,240,180,${1 - w.r / w.max})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, 7); ctx.stroke();
  }
  picks.forEach(drawPick);
  const c = ctr(P), ents = mons.slice();
  ents.push({ hero: true, y: P.y });
  ents.sort((a, b) => (a.y + (a.h || 10)) - (b.y + (b.h || 10)));
  for (const e of ents) {
    if (e.hero) { if (!(P.inv > 0 && Math.floor(P.inv * 10) % 2 && state === 'play')) drawHero(ctx, c.x, c.y - 1, hero, P.dir, P.atk > 0, P.walk); }
    else { if (e.rise > 0) ctx.globalAlpha = 1 - e.rise / .8; drawMon(e); ctx.globalAlpha = 1; }
  }
  arrows.forEach(drawArrow);
  for (const s of shots) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot);
    ctx.fillStyle = '#1b1410'; ctx.fillRect(-5, -2, 10, 4);
    ctx.fillStyle = '#f2efe4'; ctx.fillRect(-4, -1, 8, 2); ctx.fillRect(-5, -2, 2, 4); ctx.fillRect(3, -2, 2, 4);
    ctx.restore();
  }
  for (const p of parts) { ctx.globalAlpha = Math.max(0, p.t / .45); ctx.fillStyle = p.c; ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (cur.kind === 'out' && darkness() > .01) drawNight(darkness(), c);
  if (cur.kind === 'room' && !cur.cozy) {
    ctx.drawImage(vignette(), c.x * S - 640, c.y * S - 480);
    for (const tc of cur.torches) {
      const r = 58 + Math.sin(gameT * 9 + tc.x) * 3;
      ctx.drawImage(glow(), tc.x * S - r, tc.y * S - 8 - r, r * 2, r * 2);
    }
  }
  for (const f of floats) { ctx.globalAlpha = Math.min(1, f.t * 2); outlined(f.text, f.x * S, f.y * S, 'bold 15px sans-serif', f.col); }
  ctx.globalAlpha = 1;
  ctx.restore();

  for (const [txt, x, y] of cur.labels) outlined(txt, x * T * S, y * T * S, 'bold 12px sans-serif', '#fff');
  drawHUD();
  if (cur.boss) drawBossBar();
  if (QUESTS[mapId]) {
    const q = QUESTS[mapId], n = questCount(mapId), done = questDone.has(mapId);
    box(8, H - 44, 210, 34, 'rgba(20,14,8,.85)', done ? '#7fe39a' : '#ffe680');
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = done ? '#7fe39a' : '#fff';
    ctx.fillText(done ? `${SHORT[mapId]} klarad! ✓` : `${q.things[0].toUpperCase() + q.things.slice(1)}: ${n} / ${q.n}`, 20, H - 22);
  }
  if (cur.mine || mapId === 'gruva') {
    box(8, H - 44, 196, 34, 'rgba(20,14,8,.85)', mineDone ? '#7fe39a' : '#7ff0ff');
    ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = mineDone ? '#7fe39a' : '#fff';
    ctx.fillText(mineDone ? 'Gruvvärlden klarad! ✓' : `Gruvpoäng: ${P.minePts} / 100`, 20, H - 22);
  }

  if (state === 'play' && down.act && !actLock && actHeld > .2) {
    const p = Math.min(1, (actHeld - .2) / .55);
    ctx.strokeStyle = '#ffe680'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.x * S, c.y * S - 4, 22, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
  }
  if (state === 'play') {
    ctx.globalAlpha = .7; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#fff';
    ctx.fillText('Håll in knappen = ryggsäck', W - 8, H - 6); ctx.globalAlpha = 1;
    const it = nearInteract(), txt = it && promptFor(it.ch);
    if (txt) { ctx.font = 'bold 16px sans-serif'; const w = ctx.measureText(txt).width + 30; box(W / 2 - w / 2, H - 50, w, 36); ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(txt, W / 2, H - 26); }
  }
  if (toast) { ctx.globalAlpha = Math.min(1, toast.t * 2); outlined(toast.text, W / 2, 64, 'bold 19px sans-serif', '#ffe680'); ctx.globalAlpha = 1; }
  if (mapLabelT > 0 && state !== 'dialog') { ctx.globalAlpha = Math.min(1, mapLabelT); outlined(cur.name, W / 2, 112, 'bold 30px sans-serif', '#fff'); ctx.globalAlpha = 1; }
  if (fadeT > 0) { ctx.fillStyle = `rgba(0,0,0,${fadeT / .35})`; ctx.fillRect(0, 0, W, H); }

  if (state === 'dialog') drawDialog();
  if (state === 'shop') drawShop();
  if (state === 'choice') drawChoice();
  if (state === 'dead') {
    ctx.fillStyle = 'rgba(60,0,0,.75)'; ctx.fillRect(0, 0, W, H);
    outlined('Du svimmade!', W / 2, 200, 'bold 40px sans-serif', '#ff8080');
    outlined(P.home ? 'Du vaknar upp hemma i din säng.' : 'Byäldsten hittade dig och bar hem dig till byn.', W / 2, 245, '18px sans-serif', '#fff');
    outlined('Tryck på knappen', W / 2, 300, 'bold 20px sans-serif', '#ffe680');
  }
  if (state === 'win') {
    ctx.fillStyle = 'rgba(40,25,0,.85)'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = ['#ffd84a', '#ff6b8a', '#7fb0ff', '#7fe39a'][i % 4]; ctx.fillRect((i * 83 + gameT * 40 * (1 + i % 3)) % W, (i * 47 + gameT * 60 * (1 + i % 2)) % H, 4, 4); }
    const m = Math.floor(playTime / 60), s = String(Math.floor(playTime % 60)).padStart(2, '0');
    outlined('SKATTEN ÄR HITTAD!', W / 2, 150, 'bold 40px sans-serif', '#ffd84a');
    outlined(`${hero.name} besegrade Monsterkungen`, W / 2, 200, '20px sans-serif', '#fff');
    outlined('och lämnade tillbaka skatten till byn!', W / 2, 228, '20px sans-serif', '#fff');
    outlined(`Mynt: ${P.coins}     Tid: ${m}:${s}`, W / 2, 285, 'bold 22px sans-serif', '#ffe680');
    outlined(`Diamanter: ${P.gems}   ·   Gåtor: ${riddleCount}   ·   Världar klarade: ${questDone.size + (mineDone ? 1 : 0)} av 4`, W / 2, 318, '16px sans-serif', '#c9e8ff');
    outlined('Tryck på knappen för att spela igen!', W / 2, 360, 'bold 18px sans-serif', '#fff');
  }
}
