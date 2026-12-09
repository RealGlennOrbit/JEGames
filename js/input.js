// =====================================================================
//  Styrning: tangentbord, arkadjoystick och handkontroll
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Styrning: tangentbord, joystick och handkontroll ----------
// Allt i spelet går att göra med fyra riktningar och EN knapp ('act').
//   Knappen: prata/öppna om något finns nära, annars slå.
//   Håll in knappen en stund: öppna ryggsäcken (byta vapen, dricka).
// Extra genvägar på tangentbordet: Q = byt vapen, H = drick, Esc = tillbaka/paus, P = paus.
const KEYMAP = {
  arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
  ' ': 'act', enter: 'act', e: 'act', z: 'act', x: 'act', control: 'act', alt: 'act', shift: 'act',
  q: 'swap', h: 'drink', escape: 'back', tab: 'bag', p: 'pause',
  1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
};
const down = {}, hit = {}, keyDown = {}, padDown = {};
function setBtn(b, on) {
  const was = !!down[b];
  down[b] = on;
  if (on && !was) hit[b] = true;
}
const refresh = b => setBtn(b, !!(keyDown[b] || padDown[b]));
addEventListener('keydown', e => {
  if (typingKey(e)) { e.preventDefault(); return; }   // skriva namn på egen hjälte (menu.js)
  const b = KEYMAP[e.key.toLowerCase()]; if (!b) return;
  e.preventDefault();
  if (e.repeat) return;
  keyDown[b] = true; refresh(b);
});
addEventListener('keyup', e => { const b = KEYMAP[e.key.toLowerCase()]; if (b) { keyDown[b] = false; refresh(b); } });
addEventListener('blur', () => { for (const b in keyDown) keyDown[b] = false; for (const b in down) refresh(b); });
// Handkontroller och arkadjoystickar (Gamepad API): styrkors/spak + vilken knapp som helst
function pollPads() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const now = { up: false, down: false, left: false, right: false, act: false };
  for (const g of pads) {
    if (!g) continue;
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0, B = i => !!(g.buttons[i] && g.buttons[i].pressed);
    if (ay < -.5 || B(12)) now.up = true;
    if (ay > .5 || B(13)) now.down = true;
    if (ax < -.5 || B(14)) now.left = true;
    if (ax > .5 || B(15)) now.right = true;
    for (let i = 0; i < g.buttons.length; i++) if (i < 12 || i > 15) if (B(i)) now.act = true;
  }
  for (const b in now) if (!!padDown[b] !== now[b]) { padDown[b] = now[b]; refresh(b); }
}
const pressed = b => !!hit[b];
const okKey = () => pressed('act');
let actHeld = 0, actLock = false;   // för att känna igen "håll in knappen"
