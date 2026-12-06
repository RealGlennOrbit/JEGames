// =====================================================================
//  Huvudloopen – startar spelet
//  Del av: Tvillingarna och Templens Skatt (se index.html)
// =====================================================================

// ---------- Huvudloop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  pollPads();
  update(dt); draw();
  for (const k in hit) delete hit[k];
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
