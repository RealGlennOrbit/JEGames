// =====================================================================
//  Grunden: rityta, skalning och slumpfunktioner
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

//  TVILLINGARNA OCH TEMPLENS SKATT  –  version 5
//  Ett äventyrsspel för barn (7–10 år). Spelas med pilar + en knapp,
//  arkadjoystick eller handkontroll. Världen slumpas fram varje gång.

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const W = 640, H = 480, T = 16, S = 2;

function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  cv.style.width = (W * k) + 'px'; cv.style.height = (H * k) + 'px';
}
addEventListener('resize', fit); fit();

// ---------- Slump ----------
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function hsh(x, y, i) { const s = Math.sin(x * 127.1 + y * 311.7 + (i || 0) * 74.7) * 43758.5453; return s - Math.floor(s); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
