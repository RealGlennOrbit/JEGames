// =====================================================================
//  Startskärmen (välj spelare, fortsätt sparat spel) och "Skapa egen hjälte"
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Startskärmen ----------
// ← → välj hjälte, ↓ går till den lilla knappen "Egen hjälte", ↑ tillbaka.
let tFocus = 'cards', tMenu = null, tMsg = null, tScroll = 0;
const CARD_W = 140, CARD_GAP = 12, CARDS_VIS = 4;

function toTitle(msg) {
  state = 'title'; tMenu = null; tFocus = 'cards';
  const i = allHeroes().findIndex(h => h === hero); sel = Math.max(0, i); fixScroll();
  tMsg = msg ? { text: msg, t: 4 } : null;
}
function titleMenu(title, opts, onPick) { tMenu = { title, opts, sel: 0, onPick }; }

function pickHero(h) {
  const id = heroId(h), info = saveInfo(allSaves()[id]);
  const edit = h.custom ? ['Ändra hjälten', 'Ta bort hjälten'] : [];
  if (!info && !h.custom) { hero = h; newGame(); return; }
  const opts = (info ? [`Fortsätt i ${info.place}`, 'Börja om från början'] : ['Börja spela']).concat(edit, ['Tillbaka']);
  titleMenu(h.name.toUpperCase(), opts, i => {
    const o = opts[i];
    if (o.startsWith('Fortsätt')) loadGame(id);
    else if (o === 'Börja spela') { hero = h; newGame(); }
    else if (o === 'Börja om från början')
      titleMenu('BÖRJA OM?', ['Nej, tillbaka', 'Ja, börja om'], j => { if (j === 1) { deleteSave(id); hero = h; newGame(); } });
    else if (o === 'Ändra hjälten') openCreate(h);
    else if (o === 'Ta bort hjälten')
      titleMenu(`TA BORT ${h.name.toUpperCase()}?`, ['Nej, behåll', 'Ja, ta bort'], j => {
        if (j === 1) { deleteHero(id); sel = Math.min(sel, allHeroes().length - 1); tMsg = { text: `${h.name} är borttagen.`, t: 3 }; }
      });
  });
}
function updateTitle(dt) {
  if (tMsg) { tMsg.t -= dt; if (tMsg.t <= 0) tMsg = null; }
  const list = allHeroes();
  if (tMenu) {
    const n = tMenu.opts.length;
    if (pressed('up') || pressed('left')) tMenu.sel = (tMenu.sel + n - 1) % n;
    if (pressed('down') || pressed('right')) tMenu.sel = (tMenu.sel + 1) % n;
    if (pressed('act')) { const m = tMenu; tMenu = null; if (m.sel < n - 1 || m.title.endsWith('?')) m.onPick(m.sel); }
    else if (pressed('back')) tMenu = null;
    return;
  }
  if (tFocus === 'cards') {
    if (pressed('left')) sel = (sel + list.length - 1) % list.length;
    if (pressed('right')) sel = (sel + 1) % list.length;
    if (pressed('down')) tFocus = 'create';
    if (pressed('act')) pickHero(list[sel]);
  } else {
    if (pressed('up') || pressed('left') || pressed('right')) tFocus = 'cards';
    if (pressed('act')) {
      if (customHeroes.length >= MAX_CUSTOM) tMsg = { text: `Det får bara finnas ${MAX_CUSTOM} egna hjältar. Ta bort en först.`, t: 3.5 };
      else openCreate(null);
    }
  }
  fixScroll();
}
// Se till att den valda hjälten syns (även direkt efter att en hjälte tagits bort)
function fixScroll() {
  const n = allHeroes().length;
  sel = Math.max(0, Math.min(sel, n - 1));
  if (sel < tScroll) tScroll = sel;
  if (sel >= tScroll + CARDS_VIS) tScroll = sel - CARDS_VIS + 1;
  tScroll = Math.max(0, Math.min(tScroll, n - CARDS_VIS));
}

function drawTitleBg() {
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
}
function drawTitle() {
  const t = gameT, list = allHeroes(), saves = allSaves();
  fixScroll();
  drawTitleBg();
  outlined('Tvillingarna', W / 2, 62, 'bold 46px sans-serif', '#f5dc84');
  outlined('och Templens Skatt', W / 2, 98, 'bold 28px sans-serif', '#fff');
  outlined('Vem spelar?', W / 2, 136, 'bold 18px sans-serif', '#ddd');
  const n = Math.min(CARDS_VIS, list.length), x0 = (W - (n * CARD_W + (n - 1) * CARD_GAP)) / 2;
  for (let k = 0; k < n; k++) {
    const i = tScroll + k, h = list[i], s = sel === i && tFocus === 'cards' && !tMenu;
    const x = x0 + k * (CARD_W + CARD_GAP), cx = x + CARD_W / 2, y = 150, info = saveInfo(saves[heroId(h)]);
    box(x, y, CARD_W, 236, s ? 'rgba(60,40,20,.95)' : 'rgba(20,14,8,.78)', s ? '#ffe680' : sel === i ? '#a08a50' : '#665');
    ctx.save(); ctx.scale(4, 4); drawHero(ctx, cx / 4, (y + 72) / 4, h, 'down', false, s ? t : 0); ctx.restore();
    outlined(h.name, cx, y + 132, 'bold 20px sans-serif', s ? '#ffe680' : '#fff');
    outlined(h.desc[0], cx, y + 152, 'bold 12px sans-serif', h.dmg > 1 ? '#ff9a7a' : '#8fe3ff');
    if (info) {
      ctx.fillStyle = 'rgba(127,227,154,.16)'; ctx.fillRect(x + 8, y + 162, CARD_W - 16, 64);
      ctx.textAlign = 'center'; ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#7fe39a';
      ctx.fillText('▶ SPARAT SPEL', cx, y + 178);
      ctx.font = '12px sans-serif'; ctx.fillStyle = '#fff';
      ctx.fillText(info.place, cx, y + 196);
      ctx.fillStyle = '#ddd'; ctx.fillText(`Ledtrådar ${info.clues}/2 · ${info.coins} mynt`, cx, y + 214);
    } else {
      ctx.textAlign = 'center'; ctx.font = '12px sans-serif'; ctx.fillStyle = '#aaa';
      ctx.fillText(h.desc[1], cx, y + 172);
      ctx.fillText('Nytt spel', cx, y + 214);
    }
  }
  // pilar om det finns fler hjältar än vad som syns
  if (tScroll > 0) outlined('◀', x0 - 11, 275, 'bold 18px sans-serif', '#ffe680');
  if (tScroll + n < list.length) outlined('▶', W - x0 + 11, 275, 'bold 18px sans-serif', '#ffe680');

  // Den diskreta knappen
  const bs = tFocus === 'create' && !tMenu, bw = 150, bx = W - bw - 14, by = H - 38;
  ctx.globalAlpha = bs ? 1 : .55;
  ctx.fillStyle = bs ? 'rgba(60,40,20,.95)' : 'rgba(20,14,8,.6)'; ctx.fillRect(bx, by, bw, 26);
  ctx.strokeStyle = bs ? '#ffe680' : '#887'; ctx.lineWidth = bs ? 2 : 1; ctx.strokeRect(bx + .5, by + .5, bw - 1, 25);
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = bs ? '#ffe680' : '#ddd';
  ctx.fillText('✎  Egen hjälte', bx + bw / 2, by + 18);
  ctx.globalAlpha = 1;

  outlined(tFocus === 'create' ? '↑ tillbaka till hjältarna · knappen = skapa' : '← → välj · knappen = spela · ↓ egen hjälte',
           W / 2 - 70, 424, 'bold 15px sans-serif', '#fff');
  if (tMsg) { ctx.globalAlpha = Math.min(1, tMsg.t * 2); outlined(tMsg.text, W / 2 - 80, 454, 'bold 16px sans-serif', '#7fe39a'); ctx.globalAlpha = 1; }
  else outlined('Spelet sparas av sig självt. Varje hjälte har sitt eget spel.', W / 2 - 70, 454, '13px sans-serif', '#c9b8ff');
  if (tMenu) drawTitleMenu();
}
function drawTitleMenu() {
  const m = tMenu, oh = 42, h = 84 + m.opts.length * oh, y0 = (H - h) / 2;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(0, 0, W, H);
  box(150, y0, 340, h, 'rgba(24,16,40,.96)', '#b98cff');
  outlined(m.title, W / 2, y0 + 36, 'bold 22px sans-serif', '#d9b8ff');
  m.opts.forEach((o, i) => {
    const y = y0 + 54 + i * oh, s = m.sel === i;
    ctx.fillStyle = s ? 'rgba(185,140,255,.35)' : 'rgba(255,255,255,.06)'; ctx.fillRect(170, y, 300, oh - 6);
    if (s) { ctx.strokeStyle = '#d9b8ff'; ctx.lineWidth = 2; ctx.strokeRect(170, y, 300, oh - 6); }
    ctx.textAlign = 'left'; ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText((s ? '▶ ' : '   ') + o, 184, y + oh / 2 + 2);
  });
}

// ---------- Skapa egen hjälte ----------
// Allt går med joysticken och knappen. Namnet skrivs med en bokstavstavla
// (eller direkt på tangentbordet när tavlan är öppen).
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ'.split('');
const NAME_COLS = 10, NAME_MAX = 10;
const CR_ROWS = ['Namn', 'Tröja', 'Keps', 'Hår', 'Hud', 'Sort', 'Klar', 'Avbryt'];
let cr = null;
function openCreate(h) {
  cr = h ? { edit: h.id, name: h.name, look: Object.assign({}, h.look), kind: h.kind }
         : { edit: null, name: '', look: { shirt: R(0, 9), cap: R(0, 9), hair: R(0, 5), skin: R(0, 4) }, kind: 0 };
  cr.row = 0; cr.step = h ? 'form' : 'name'; cr.gx = 0; cr.gy = 0; cr.msg = h ? '' : 'Vad ska din hjälte heta?';
  tMenu = null; state = 'create';
}
const crHero = () => makeHero({ id: 'preview', name: cr.name || '?', kind: cr.kind, look: cr.look });
function addLetter(ch) {
  if (cr.name.length >= NAME_MAX) { cr.msg = `Namnet får vara högst ${NAME_MAX} bokstäver.`; return; }
  cr.name += cr.name ? ch.toLowerCase() : ch.toUpperCase(); cr.msg = '';
}
function finishName() {
  cr.name = cr.name.trim();
  if (!cr.name) { cr.msg = 'Skriv minst en bokstav!'; return; }
  cr.step = 'form'; cr.row = 1; cr.msg = 'Välj hur din hjälte ska se ut.';
}
function finishCreate() {
  const name = cr.name.trim();
  if (!name) { cr.row = 0; cr.msg = 'Hjälten behöver ett namn!'; return; }
  if (allHeroes().some(h => h.name.toLowerCase() === name.toLowerCase() && h.id !== cr.edit)) { cr.msg = `Det finns redan en hjälte som heter ${name}.`; return; }
  const h = makeHero({ id: cr.edit || 'h' + Date.now().toString(36), name, kind: cr.kind, look: cr.look });
  const i = customHeroes.findIndex(x => x.id === cr.edit);
  if (i >= 0) customHeroes[i] = h; else customHeroes.push(h);
  storeHeroes();
  hero = h; toTitle(cr.edit ? `${name} är ändrad!` : `Hej ${name}! Tryck på knappen för att börja spela.`);
  cr = null;
}
function cycleLook(key, d) { const n = LOOKS[key].length; cr.look[key] = (cr.look[key] + d + n) % n; }
function updateCreate() {
  if (cr.step === 'name') {
    const rows = Math.ceil(LETTERS.length / NAME_COLS) + 1, bottom = rows - 1;   // sista raden: Sudda / Klar
    const moveRow = ny => {
      if (ny === bottom && cr.gy !== bottom) cr.gx = cr.gx < 5 ? 0 : 1;
      else if (cr.gy === bottom && ny !== bottom) cr.gx = cr.gx ? 7 : 2;
      cr.gy = ny;
    };
    if (pressed('left')) cr.gx = cr.gy === bottom ? 1 - cr.gx : (cr.gx + NAME_COLS - 1) % NAME_COLS;
    if (pressed('right')) cr.gx = cr.gy === bottom ? 1 - cr.gx : (cr.gx + 1) % NAME_COLS;
    if (pressed('up')) moveRow((cr.gy + rows - 1) % rows);
    if (pressed('down')) moveRow((cr.gy + 1) % rows);
    if (cr.gy < bottom && cr.gy * NAME_COLS + cr.gx >= LETTERS.length) cr.gx = LETTERS.length - 1 - cr.gy * NAME_COLS;
    if (pressed('act')) {
      if (cr.gy === bottom) { if (cr.gx === 0) cr.name = cr.name.slice(0, -1); else finishName(); }
      else addLetter(LETTERS[cr.gy * NAME_COLS + cr.gx]);
    }
    if (pressed('back')) { if (cr.name) cr.name = cr.name.slice(0, -1); else if (cr.edit) cr.step = 'form'; else { cr = null; toTitle(); } }
    return;
  }
  const n = CR_ROWS.length, row = CR_ROWS[cr.row], d = pressed('left') ? -1 : pressed('right') ? 1 : 0;
  if (pressed('up')) cr.row = (cr.row + n - 1) % n;
  if (pressed('down')) cr.row = (cr.row + 1) % n;
  const key = { Tröja: 'shirt', Keps: 'cap', Hår: 'hair', Hud: 'skin' }[row];
  if (key && d) cycleLook(key, d);
  if (row === 'Sort' && d) cr.kind = 1 - cr.kind;
  if (pressed('act')) {
    if (key) cycleLook(key, 1);                   // med bara en knapp: knappen byter färg
    else if (row === 'Sort') cr.kind = 1 - cr.kind;
    else if (row === 'Namn') { cr.step = 'name'; cr.gx = 0; cr.gy = 0; cr.msg = ''; }
    else if (row === 'Klar') finishCreate();
    else { cr = null; toTitle(); }
  }
  if (pressed('back')) { cr = null; toTitle(); }
}
// Tangentbordet: när bokstavstavlan är öppen kan man skriva namnet direkt.
// Returnerar true om tangenten användes här (då blir den inte en styrknapp).
function typingKey(e) {
  if (state !== 'create' || !cr || cr.step !== 'name') return false;
  if (e.key === 'Backspace') { cr.name = cr.name.slice(0, -1); return true; }
  if (e.key === 'Enter') { finishName(); return true; }
  if (e.key.length === 1 && /[a-zåäöéü]/i.test(e.key)) {
    addLetter(e.key); cr.gy = Math.ceil(LETTERS.length / NAME_COLS); cr.gx = 1;   // markera "Klar"
    return true;
  }
  return false;
}

function drawCreate() {
  drawTitleBg();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H);
  outlined(cr.edit ? 'Ändra din hjälte' : 'Skapa din egen hjälte', W / 2, 46, 'bold 30px sans-serif', '#f5dc84');
  const h = crHero();
  // Förhandsvisning
  box(30, 70, 190, 340, 'rgba(20,14,8,.85)', '#665');
  ctx.save(); ctx.scale(6, 6); drawHero(ctx, 125 / 6, 175 / 6, h, 'down', false, gameT); ctx.restore();
  outlined(cr.name || '?', 125, 270, 'bold 24px sans-serif', '#ffe680');
  outlined(h.desc[0], 125, 296, 'bold 14px sans-serif', cr.kind ? '#8fe3ff' : '#ff9a7a');
  outlined(h.desc[1], 125, 318, '13px sans-serif', '#ddd');
  // små figurer åt alla håll
  ctx.save(); ctx.scale(2, 2); ['left', 'up', 'right'].forEach((dir, i) => drawHero(ctx, (85 + i * 40) / 2, 372 / 2, h, dir, false, gameT)); ctx.restore();

  if (cr.step === 'name') return drawNameBoard();
  box(240, 70, 370, 340, 'rgba(20,14,8,.9)');
  CR_ROWS.forEach((r, i) => {
    const y = 84 + i * 39, s = cr.row === i;
    ctx.fillStyle = s ? 'rgba(226,194,90,.3)' : 'rgba(255,255,255,.05)'; ctx.fillRect(256, y, 338, 33);
    if (s) { ctx.strokeStyle = '#e2c25a'; ctx.lineWidth = 2; ctx.strokeRect(256, y, 338, 33); }
    ctx.textAlign = 'left'; ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = r === 'Klar' ? '#7fe39a' : '#fff';
    const label = r === 'Klar' ? (cr.edit ? '✓ Spara ändringarna' : '✓ Klar! Spara hjälten') : r === 'Avbryt' ? 'Avbryt' : r;
    ctx.fillText(label, 268, y + 22);
    const key = { Tröja: 'shirt', Keps: 'cap', Hår: 'hair', Hud: 'skin' }[r];
    ctx.textAlign = 'right';
    if (r === 'Namn') { ctx.fillStyle = '#ffe680'; ctx.fillText((cr.name || '–') + '  ✎', 582, y + 22); }
    else if (r === 'Sort') { ctx.fillStyle = cr.kind ? '#8fe3ff' : '#ff9a7a'; ctx.fillText(`◀ ${h.desc[0]} ▶`, 582, y + 22); }
    else if (key) {
      const list = LOOKS[key];
      list.forEach((c, j) => {
        const sx = 582 - (list.length - j) * 20 + 4, on = cr.look[key] === j;
        ctx.fillStyle = '#000'; ctx.fillRect(sx - 1, y + 7, 18, 18);
        ctx.fillStyle = c; ctx.fillRect(sx, y + 8, 16, 16);
        if (on) { ctx.strokeStyle = '#ffe680'; ctx.lineWidth = 2; ctx.strokeRect(sx - 2.5, y + 5.5, 21, 21); }
      });
    }
  });
  outlined(cr.msg || '↑ ↓ välj rad · ← → eller knappen byter · knappen på Namn skriver namnet', W / 2, 440, 'bold 14px sans-serif', cr.msg ? '#7fe39a' : '#fff');
}
function drawNameBoard() {
  box(240, 70, 370, 340, 'rgba(20,14,8,.9)');
  outlined('Skriv namnet', 425, 104, 'bold 20px sans-serif', '#f5dc84');
  ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(270, 118, 310, 40);
  const blink = Math.floor(gameT * 2) % 2 ? '_' : ' ';
  outlined(cr.name + (cr.name.length < NAME_MAX ? blink : ''), 425, 147, 'bold 26px sans-serif', '#ffe680');
  const rows = Math.ceil(LETTERS.length / NAME_COLS);
  for (let y = 0; y < rows; y++) for (let x = 0; x < NAME_COLS; x++) {
    const i = y * NAME_COLS + x; if (i >= LETTERS.length) continue;
    const px = 262 + x * 33, py = 172 + y * 44, s = cr.gx === x && cr.gy === y;
    ctx.fillStyle = s ? '#e2c25a' : 'rgba(255,255,255,.08)'; ctx.fillRect(px, py, 29, 38);
    ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = s ? '#000' : '#fff'; ctx.fillText(LETTERS[i], px + 14.5, py + 27);
  }
  [['⌫ Sudda', 262], ['✓ Klar', 432]].forEach(([txt, px], i) => {
    const s = cr.gy === rows && cr.gx === i, py = 172 + rows * 44 + 6;
    ctx.fillStyle = s ? (i ? '#7fe39a' : '#e2c25a') : 'rgba(255,255,255,.08)'; ctx.fillRect(px, py, 160, 40);
    ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = s ? '#000' : '#fff'; ctx.fillText(txt, px + 80, py + 27);
  });
  outlined(cr.msg || 'Joysticken väljer bokstav · knappen skriver · eller skriv på tangentbordet', W / 2, 440, 'bold 14px sans-serif', cr.msg ? '#ff9a7a' : '#fff');
}
