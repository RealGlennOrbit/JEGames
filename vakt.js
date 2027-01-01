/* VAKTEN: föräldrarnas val och speltiden. Används av portalen och av alla spel.
   Allt sparas i webbläsaren (localStorage, nyckeln "spelportal"). Det är en barnspärr, inget riktigt lås. */
(() => {
'use strict';
const NYCKEL = 'spelportal', tagg = document.currentScript, id = tagg && tagg.dataset.spel;
const hem = tagg ? new URL('index.html', tagg.src).href : 'index.html';
const tom = () => ({v:1, pin:null, reserv:null, salt:'', val:{}, nya:true, fel:0, vanta:0, figurer:[]});
let minne = null, sparar = true;
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
function las(){
  try{ const d = JSON.parse(localStorage.getItem(NYCKEL) || 'null'); const t = {...tom(), ...obj(d)};
    t.val = obj(t.val); return minne = t;
  }catch(e){ return minne || (minne = tom()); }
}
function andra(f){ const d = las(); f(d); minne = d;
  try{ localStorage.setItem(NYCKEL, JSON.stringify(d)); sparar = true; }catch(e){ sparar = false; } return d; }
const dag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function veckan(){ const n = new Date(), m = (n.getDay() + 6) % 7;                 // måndag till söndag
  return Array.from({length:7}, (_, i) => dag(new Date(n.getFullYear(), n.getMonth(), n.getDate() - m + i))); }
const summa = (o, dagar) => dagar.reduce((s, k) => s + (Number(o[k]) || 0), 0);
// Varje spelare har egen speltid: d.tid[spelarens id] = {perDag, perVecka (minuter, 0 = ingen gräns), anvant, extra (sekunder per dag)}
function tidFor(d, pid){ d.tid = obj(d.tid); pid = pid || d.aktiv || '-'; const t = d.tid[pid] = obj(d.tid[pid]);
  t.anvant = obj(t.anvant); t.extra = obj(t.extra); t.perDag = +t.perDag || 0; t.perVecka = +t.perVecka || 0; return t; }
const anvantIdag = pid => summa(tidFor(las(), pid).anvant, [dag()]), anvantVecka = pid => summa(tidFor(las(), pid).anvant, veckan());
const grans = pid => { const t = tidFor(las(), pid); return {perDag:t.perDag, perVecka:t.perVecka}; };
const satt = (pid, nyckel, min) => andra(d => { tidFor(d, pid)[nyckel] = +min || 0; });
// sekunder kvar, eller Infinity utan gräns
function kvar(pid){ const t = tidFor(las(), pid), v = veckan(), i = [dag()];
  return Math.max(0, Math.min(t.perDag ? t.perDag*60 + summa(t.extra, i) - summa(t.anvant, i) : Infinity,
    t.perVecka ? t.perVecka*60 + summa(t.extra, v) - summa(t.anvant, v) : Infinity)); }
const veckoslut = pid => { const t = tidFor(las(), pid), v = veckan(); return !!t.perVecka && t.perVecka*60 + summa(t.extra, v) - summa(t.anvant, v) <= 0; };
// extratiden räknas från nu, även om gränsen har passerats
function geExtra(min, pid){ let p, k, mer; andra(d => { const t = tidFor(d, pid), v = veckan(); k = dag(); p = pid || d.aktiv || '-';
  const over = Math.max(0, t.perDag ? summa(t.anvant,[k]) - t.perDag*60 - summa(t.extra,[k]) : 0, t.perVecka ? summa(t.anvant,v) - t.perVecka*60 - summa(t.extra,v) : 0);
  mer = over + min*60; t.extra[k] = (Number(t.extra[k]) || 0) + mer; }); notera('ext', p, k, mer); }
const nollstall = pid => { let p; andra(d => { const t = tidFor(d, pid); p = pid || d.aktiv || '-'; t.anvant = {}; t.extra = {}; });
  if(synkPa()) sa(s => { s.ops = (Array.isArray(s.ops) ? s.ops : []).concat({typ:'noll', pid:p}); const v = obj(s.vant); for(const t of ['anv', 'ext']) if(v[t]) delete v[t][p]; s.vant = v; }); };
function lagg(sek, pid){ let p; andra(d => { const t = tidFor(d, pid); p = pid || d.aktiv || '-'; t.anvant[dag()] = (Number(t.anvant[dag()]) || 0) + sek;
  for(const o of [t.anvant, t.extra]) Object.keys(o).sort().slice(0, -21).forEach(k => delete o[k]); }); notera('anv', p, dag(), sek); }
const synlig = i => { const d = las(); return Object.prototype.hasOwnProperty.call(d.val, i) ? !!d.val[i] : d.nya !== false; };
function hash(s){ let a = 2166136261, b = 5381; for(let r = 0; r < 3000; r++) for(let i = 0; i < s.length; i++){ a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = (Math.imul(b, 33) ^ s.charCodeAt(i) ^ (a >>> 13)) | 0; } return (a>>>0).toString(36) + (b>>>0).toString(36); }
// tvillingarnas namn: väljs i föräldraläget och sparas bara i webbläsaren, aldrig i filerna
const FIGURER = ['Röd keps', 'Gul keps'], rensa = t => String(t == null ? '' : t).replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
const figur = i => rensa((las().figurer || [])[i]) || FIGURER[i];
const slump = (n, t) => Array.from({length:n}, () => t[Math.floor(Math.random()*t.length)]).join('');
// sparar PIN-koden och ger tillbaka en reservkod som bara visas en gång
function nyPin(pin){ pin = String(pin).replace(/\D/g, ''); const r = slump(8, 'ABCDEFGHJKLMNPRSTUVXYZ23456789');
  andra(d => { d.salt = slump(8, 'abcdefghij0123456789'); d.pin = hash(d.salt + pin); d.reserv = hash(d.salt + r); d.fel = 0; d.vanta = 0; }); return r.slice(0,4) + '-' + r.slice(4); }
// svarar 'ok', 'reserv' (reservkoden användes), 'fel' eller antal sekunder att vänta
function prova(kod){ const d = las(), nu = Date.now(); if(d.vanta > nu) return Math.ceil((d.vanta - nu)/1000);
  const k = String(kod).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const svar = !d.pin || hash(d.salt + k) === d.pin ? 'ok' : hash(d.salt + k) === d.reserv ? 'reserv' : 'fel';
  andra(d => { d.fel = svar === 'fel' ? d.fel + 1 : 0; if(d.fel >= 5){ d.fel = 0; d.vanta = nu + 60000; } }); return svar; }
/* ---------- spelare: varje spelare har egna sparade spel ----------
   Den aktiva spelarens spel ligger i localStorage som vanligt, så spelen behöver inte ändras.
   Vid byte flyttas allt (utom portalens egen nyckel) till IndexedDB och nästa spelares spel tillbaka. */
const PFARG = ['#e8453c','#2f7fd8','#24a148','#f0a020','#8e5bd6','#e0569b','#1aa3a3','#7a5c3e'], MAXP = 8;
const egen = k => k === NYCKEL || k.startsWith(NYCKEL + '-');
function lsNycklar(){ const a = []; try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k != null && !egen(k)) a.push(k); } }catch(e){} return a; }
function idb(lage, f){ return new Promise((ok, nej) => { let r; try{ r = indexedDB.open('spelportal', 1); }catch(e){ return nej(e); }
  r.onupgradeneeded = () => r.result.createObjectStore('spelare'); r.onerror = () => nej(r.error);
  r.onsuccess = () => { const db = r.result, t = db.transaction('spelare', lage), q = f(t.objectStore('spelare')); let svar;
    if(q) q.onsuccess = () => { svar = q.result; }; t.oncomplete = () => { db.close(); ok(svar); }; t.onerror = t.onabort = () => { db.close(); nej(t.error); }; }; }); }
// reserv om IndexedDB saknas: spara i localStorage under portalens egna nycklar
const hamta = id => idb('readonly', s => s.get(id)).catch(() => { try{ return JSON.parse(localStorage.getItem(NYCKEL + '-spelare-' + id) || 'null'); }catch(e){ return null; } });
const lagra = (id, o) => idb('readwrite', s => { s.put(o, id); }).catch(() => localStorage.setItem(NYCKEL + '-spelare-' + id, JSON.stringify(o)));
const radera = id => idb('readwrite', s => { s.delete(id); }).catch(() => {}).then(() => { try{ localStorage.removeItem(NYCKEL + '-spelare-' + id); }catch(e){} });
function spelare(){ let d = las();
  if(!Array.isArray(d.spelare) || !d.spelare.length) d = andra(d => { d.spelare = [{id:'s' + Date.now().toString(36), namn:'Spelare 1', farg:0}]; d.aktiv = d.spelare[0].id; });
  if(!d.spelare.some(p => p.id === d.aktiv)) d = andra(d => { d.aktiv = d.spelare[0].id; });
  // förr var speltiden gemensam: alla spelare får den gamla gränsen och den aktiva spelaren den spelade tiden
  if(!d.tid) d = andra(d => { for(const p of d.spelare) tidFor(d, p.id).perDag = +d.perDag || 0, tidFor(d, p.id).perVecka = +d.perVecka || 0;
    Object.assign(tidFor(d, d.aktiv), {anvant:obj(d.anvant), extra:obj(d.extra)}); delete d.perDag; delete d.perVecka; delete d.anvant; delete d.extra; });
  return d.spelare.map(p => ({id:String(p.id), namn:rensa(p.namn) || 'Spelare', farg:PFARG[(+p.farg || 0) % PFARG.length]})); }
const aktiv = () => { const l = spelare(), a = las().aktiv; return l.find(p => p.id === a) || l[0]; };
function nySpelare(namn){ const l = spelare(); if(l.length >= MAXP) return null; const id = 's' + Date.now().toString(36) + slump(3, 'abcdefgh');
  const fri = [...PFARG.keys()].find(i => !las().spelare.some(p => +p.farg === i)) ?? l.length;
  andra(d => { const a = tidFor(d, d.aktiv); d.spelare.push({id, namn:rensa(namn) || 'Spelare ' + (l.length + 1), farg:fri}); Object.assign(tidFor(d, id), {perDag:a.perDag, perVecka:a.perVecka}); }); return id; }
const dopa = (id, namn) => andra(d => { const p = d.spelare.find(p => p.id === id); if(p) p.namn = rensa(namn) || p.namn; });
// Figurkod: varje spelare har en hemlig kod av fyra figurer (0–8). Bara ett kontrollvärde sparas, aldrig själva koden.
const harKod = id => !!obj(las().koder)[id];
function sattKod(id, seq){ andra(d => { d.koder = obj(d.koder); const s = slump(8, 'abcdefgh0123456789'); d.koder[id] = {s, h:hash(s + seq.join(','))}; d.kodfel = obj(d.kodfel); delete d.kodfel[id]; }); }
// svarar 'ok', 'fel' eller antal sekunder att vänta (efter fem fel i rad)
function provaKod(id, seq){ const d = las(), k = obj(d.koder)[id], f = obj(obj(d.kodfel)[id]), nu = Date.now();
  if(!k) return 'ok'; if(f.vanta > nu) return Math.ceil((f.vanta - nu)/1000);
  const ok = hash(k.s + seq.join(',')) === k.h;
  let las5 = false; andra(d => { d.kodfel = obj(d.kodfel); const g = d.kodfel[id] = obj(d.kodfel[id]); g.n = ok ? 0 : (g.n || 0) + 1; if(g.n >= 5){ g.n = 0; g.vanta = nu + 30000; las5 = true; } });
  return ok ? 'ok' : las5 ? 30 : 'fel'; }
const nollaKod = id => andra(d => { d.koder = obj(d.koder); delete d.koder[id]; d.kodfel = obj(d.kodfel); delete d.kodfel[id]; });
async function tabort(id){ if(id === las().aktiv) return false; andra(d => { d.spelare = d.spelare.filter(p => p.id !== id); if(d.tid) delete d.tid[id]; if(d.koder) delete d.koder[id]; }); await radera(id);
  if(synkPa()) sa(s => { delete obj(s.spelH)[id]; delete obj(s.spelT)[id]; }); return true; }
async function byt(id){ const fran = aktiv().id; if(id === fran || !spelare().some(p => p.id === id)) return;
  const nu = {}; for(const k of lsNycklar()) nu[k] = localStorage.getItem(k);
  const ny = (await hamta(id)) || {};
  await lagra(fran, nu);                                   // först sparas den gamla spelaren, sedan töms localStorage
  andra(d => { d.aktiv = id; });
  for(const k of lsNycklar()) localStorage.removeItem(k);
  let fel = 0; for(const [k, v] of Object.entries(ny)) try{ localStorage.setItem(k, v); }catch(e){ fel++; }
  return fel; }
// PIN-rutor: vanliga textrutor som visar prickar. Då sparar och fyller webbläsarens lösenordshanterare inte i PIN-koden.
function maska(i, bara){             // bara = 'siffror' för nya PIN-koder, annars går även reservkodens bokstäver
  i.type = 'text'; for(const [k, v] of [['autocomplete','off'],['autocorrect','off'],['autocapitalize','off'],['spellcheck','false'],['inputmode', bara ? 'numeric' : 'text'],['data-lpignore','true'],['data-1p-ignore','']]) i.setAttribute(k, v);
  i.name = 'p' + slump(6, 'abcdefgh'); i.removeAttribute('maxlength'); let v = '', visas = false;
  const tillat = s => String(s || '').toUpperCase().replace(bara ? /\D/g : /[^0-9A-Z]/g, '');
  const rita = () => { i.value = visas ? v : '\u2022'.repeat(v.length); try{ i.setSelectionRange(i.value.length, i.value.length); }catch(e){} };
  i.addEventListener('beforeinput', e => { const t = e.inputType || '', hela = i.selectionEnd - i.selectionStart > 0;
    if(t === 'insertLineBreak' || t === 'insertParagraph') return;           // Enter ska skicka formuläret
    if(t.startsWith('insert')){ if(hela) v = ''; v += tillat(e.data || (e.dataTransfer && e.dataTransfer.getData('text'))); }
    else if(t.startsWith('delete')) v = hela || t !== 'deleteContentBackward' ? '' : v.slice(0, -1);
    else return;
    e.preventDefault(); v = v.slice(0, 12); rita(); });
  // reserv för tangentbord som inte går att stoppa: nya siffror i rutan läggs till
  i.addEventListener('input', () => { if(i.value === (visas ? v : '\u2022'.repeat(v.length))) return; const n = i.value;
    v = (visas ? tillat(n) : v.slice(0, (n.match(/\u2022/g) || []).length) + tillat(n.replace(/\u2022/g, ''))).slice(0, 12); rita(); });
  i.addEventListener('focus', rita);
  Object.defineProperty(i, 'kod', {get: () => v}); i.visa = on => { visas = !!on; rita(); }; i.rensa = () => { v = ''; rita(); };
  return i; }
/* ---------- familjesynk: spelen följer med mellan familjens enheter ----------
   Avstängd tills en förälder kopplar enheten med familjekoden (öppna portalen med #synk, sedan För föräldrar).
   Serverns adress och koden sparas bara i den här webbläsaren (nyckeln "spelportal-synk"), aldrig i filerna.
   Servern: mappen server/jegames-synk, som läggs på familjens webbhotell. */
const SN = NYCKEL + '-synk', SYNK_URL = 'https://bikupan.it/jegames-synk/synk.php';
const LOKALT = ['v', 'aktiv', 'fel', 'vanta', 'kodfel', 'tid'];            // gäller bara den här enheten (tiden synkas för sig)
const fnv = s => { let h = 2166136261; for(let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + '.' + s.length.toString(36); };
const packa = o => JSON.stringify(Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]])));
function sl(){ try{ return obj(JSON.parse(localStorage.getItem(SN) || 'null')); }catch(e){ return {}; } }
function sa(f){ const s = sl(); f(s); try{ localStorage.setItem(SN, JSON.stringify(s)); }catch(e){} return s; }
function synkPa(){ return !!sl().kod; }
function instDel(d){ const o = {}; for(const k of Object.keys(d).sort()) if(!LOKALT.includes(k)) o[k] = d[k];
  const t = obj(d.tid); o.granser = {}; for(const p of Object.keys(t).sort()) o.granser[p] = {perDag:+obj(t[p]).perDag || 0, perVecka:+obj(t[p]).perVecka || 0}; return o; }
const lokalData = () => packa(Object.fromEntries(lsNycklar().map(k => [k, localStorage.getItem(k)])));
// spelad tid och extratid som inte har skickats än
function notera(typ, pid, k, sek){ if(!(sek > 0) || !pid || !synkPa()) return;
  sa(s => { s.vant = obj(s.vant); const a = s.vant[typ] = obj(s.vant[typ]), b = a[pid] = obj(a[pid]); b[k] = (Number(b[k]) || 0) + sek; }); }
function tillampaInst(str){ let n; try{ n = obj(JSON.parse(str)); }catch(e){ return; }
  andra(d => { for(const k of Object.keys(d)) if(!LOKALT.includes(k)) delete d[k];
    for(const [k, v] of Object.entries(n)) if(k !== 'granser' && !LOKALT.includes(k)) d[k] = v;
    const g = obj(n.granser); d.tid = obj(d.tid);
    for(const p of Object.keys(d.tid)) if(!(p in g)) delete d.tid[p];
    for(const [p, v] of Object.entries(g)){ const t = tidFor(d, p); t.perDag = +obj(v).perDag || 0; t.perVecka = +obj(v).perVecka || 0; } });
  spelare();                                                 // rättar den aktiva spelaren om den har tagits bort
  sa(x => { x.instH = fnv(JSON.stringify(instDel(las()))); }); }
function tillampaTid(st){ const v = obj(sl().vant), va = obj(v.anv), ve = obj(v.ext);
  const plus = (a, b) => { const o = {}; for(const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = (Number(a[k]) || 0) + (Number(b[k]) || 0); return o; };
  andra(d => { for(const [p, t] of Object.entries(obj(st))){ const l = tidFor(d, p); l.anvant = plus(obj(obj(t).a), obj(va[p])); l.extra = plus(obj(obj(t).e), obj(ve[p])); } }); }
async function tillampaSpel(sp){ const akt = las().aktiv, finns = spelare().map(p => p.id);
  for(const [p, o] of Object.entries(sp)){ if(!o || typeof o.d !== 'string' || !finns.includes(p)) continue;
    let data; try{ data = obj(JSON.parse(o.d)); }catch(e){ continue; }
    if(p === akt){ const kand = obj(sl().spelH)[p]; if(kand !== undefined && fnv(lokalData()) !== kand) continue;   // ändrat här: skickas nästa gång
      for(const k of lsNycklar()) localStorage.removeItem(k); for(const [k, v] of Object.entries(data)) try{ localStorage.setItem(k, String(v)); }catch(e){} }
    else await lagra(p, data);
    sa(x => { x.spelT = obj(x.spelT); x.spelH = obj(x.spelH); x.spelT[p] = +o.t || 0; x.spelH[p] = fnv(packa(data)); }); } }
async function anropa(url, body){
  const r = await fetch(url, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(body), cache:'no-store'})
    .catch(() => { throw new Error('Ingen kontakt med servern. Spelen sparas på den här enheten så länge.'); });
  let j = null; try{ j = await r.json(); }catch(e){}
  if(!r.ok || !j || !j.ok) throw new Error(j && j.fel ? j.fel : `Servern svarade med fel (${r.status}). Kontrollera adressen.`);
  return j; }
async function synkEn(portal){
  const s = sl(), d = las(), akt = d.aktiv, hamtar = !!s.hamtaNu;
  const body = {kod:s.kod, have:{instT:+s.instT || 0, spel:obj(s.spelT)}, ops:hamtar || !Array.isArray(s.ops) ? [] : s.ops, vant:hamtar ? {} : obj(s.vant)};
  const inst = JSON.stringify(instDel(d)), instH = fnv(inst), upp = {}, uppH = {};
  if(!hamtar){
    if(instH !== s.instH){ body.inst = inst; body.pids = spelare().map(p => p.id); }
    const lagg = (p, a) => { const h = fnv(a); if(h !== obj(s.spelH)[p]){ upp[p] = a; uppH[p] = h; } };
    if(akt) lagg(akt, lokalData());
    if(portal) for(const p of spelare()) if(p.id !== akt){ const o = await hamta(p.id); if(o) lagg(p.id, packa(obj(o))); }
    if(Object.keys(upp).length) body.spel = upp;
  }
  const j = await anropa(s.url, body);
  sa(x => { x.ops = (Array.isArray(x.ops) ? x.ops : []).slice(body.ops.length);
    const v = obj(x.vant);
    for(const typ of Object.keys(body.vant)){ const bt = obj(body.vant[typ]), vt = v[typ] = obj(v[typ]);
      for(const p of Object.keys(bt)){ const bp = obj(bt[p]), vp = vt[p] = obj(vt[p]);
        for(const k of Object.keys(bp)){ const n = (Number(vp[k]) || 0) - (Number(bp[k]) || 0); if(n > .01) vp[k] = n; else delete vp[k]; }
        if(!Object.keys(vp).length) delete vt[p]; } }
    x.vant = v; x.instT = +j.instT || 0; if(body.inst) x.instH = instH;
    x.spelT = obj(x.spelT); x.spelH = obj(x.spelH);
    for(const p of Object.keys(upp)){ x.spelT[p] = +obj(j.spelT)[p] || x.spelT[p] || 0; x.spelH[p] = uppH[p]; }
    x.sist = Date.now(); delete x.fel; });
  if(typeof j.inst === 'string') tillampaInst(j.inst);
  tillampaTid(j.tid);
  if(portal){
    const ny = las().aktiv;
    if(ny !== akt){ for(const k of lsNycklar()) localStorage.removeItem(k);                 // den här enhetens spelare finns inte längre
      for(const [k, v] of Object.entries(obj(await hamta(ny)))) try{ localStorage.setItem(k, String(v)); }catch(e){} }
    await tillampaSpel(obj(j.spel));
    const finns = spelare().map(p => p.id);
    for(const p of Object.keys(obj(sl().spelH))) if(!finns.includes(p)){ await radera(p); sa(x => { delete x.spelH[p]; delete obj(x.spelT)[p]; }); }
  }
  if(hamtar){ const finns = spelare().map(p => p.id); for(const p of Array.isArray(s.gamla) ? s.gamla : []) if(!finns.includes(p)) await radera(p); sa(x => { delete x.hamtaNu; delete x.gamla; }); }
  return j; }
let synkar = null;
function synk(portal){ if(!synkPa()) return Promise.resolve(null);
  return synkar || (synkar = synkEn(portal).catch(e => { sa(s => { s.fel = e.message || 'Synken misslyckades.'; }); return null; }).finally(() => { synkar = null; })); }
// första gången på en enhet: 'forsta' (servern är tom), 'hamta' (ersätt det som finns här) eller 'slaihop' (lägg till spelarna härifrån)
async function koppla(url, kod, lage, svar){
  const s = {url, kod, instT:0, instH:'', spelT:{}, spelH:{}, vant:{}, ops:[]};
  if(lage === 'hamta'){ s.hamtaNu = true; s.gamla = spelare().map(p => p.id); }
  else{
    if(lage === 'slaihop' && svar && typeof svar.inst === 'string'){
      const n = obj(JSON.parse(svar.inst)), lok = instDel(las()), namn = new Set((Array.isArray(n.spelare) ? n.spelare : []).map(p => String(p.namn).toLowerCase()));
      n.spelare = (Array.isArray(n.spelare) ? n.spelare : []).concat((lok.spelare || []).map(p => { let nm = rensa(p.namn) || 'Spelare', i = 2;
        while(namn.has(nm.toLowerCase())) nm = (rensa(p.namn) || 'Spelare').slice(0, 9) + ' ' + i++; namn.add(nm.toLowerCase()); return {...p, namn:nm}; }));
      n.koder = {...obj(lok.koder), ...obj(n.koder)}; n.granser = {...obj(lok.granser), ...obj(n.granser)};
      tillampaInst(JSON.stringify(n)); }
    const vant = {anv:{}, ext:{}};                           // tiden som redan spelats här följer med
    for(const [p, t] of Object.entries(obj(las().tid))){ const a = obj(obj(t).anvant), e = obj(obj(t).extra);
      if(Object.keys(a).length) vant.anv[p] = {...a}; if(Object.keys(e).length) vant.ext[p] = {...e}; }
    s.vant = vant; }
  try{ localStorage.setItem(SN, JSON.stringify(s)); }catch(e){ throw new Error('Webbläsaren tillåter inte att portalen sparar.'); }
  const j = await synk(true); if(!j){ const f = sl().fel; throw new Error(f || 'Synken misslyckades.'); } return j; }
const titta = (url, kod) => anropa(url, {kod, titta:true});
const kopplaBort = () => { try{ localStorage.removeItem(SN); }catch(e){} };
const synkInfo = () => { const s = sl(); return {pa:!!s.kod, url:s.url || '', sist:s.sist || 0, fel:s.fel || ''}; };
const text = s => { const m = Math.ceil(s/60), h = Math.floor(m/60); return h ? `${h} tim${m%60 ? ` ${m%60} min` : ''}` : `${m} min`; };
spelare();
window.VAKT = {synk:{pa:synkPa, nu:() => synk(!id).then(j => { if(j && !id) dispatchEvent(new Event('vakt-synk')); return j; }), titta, koppla, bort:kopplaBort, info:synkInfo, URL:SYNK_URL}, harKod, sattKod, provaKod, nollaKod, maska, grans, satt, nollstall, spelare, aktiv, nySpelare, dopa, tabort, byt, MAXP, figur, rensa, FIGURER, las, andra, synlig, kvar, anvantIdag, anvantVecka, veckoslut, geExtra, nyPin, prova, text, get sparar(){ return sparar; }};
if(!id){                                                   // i portalen: synka när sidan öppnas och varje minut
  const kor = () => { if(!document.hidden && synkPa()) synk(true).then(j => { if(j) dispatchEvent(new Event('vakt-synk')); }); };
  setTimeout(kor, 200); setInterval(kor, 60000); document.addEventListener('visibilitychange', kor);
  return; }

/* ---------- inne i ett spel ---------- */
// Om spelaren byts i en annan flik får det här spelet inte längre skriva sina sparade spel.
const minSpelare = spelare() && las().aktiv, bytt = () => las().aktiv !== minSpelare;
try{ const sp = Storage.prototype, set = sp.setItem, del = sp.removeItem, rens = sp.clear;
  sp.setItem = function(k, v){ if(this === localStorage && !egen(String(k)) && bytt()) return; return set.call(this, k, v); };
  sp.removeItem = function(k){ if(this === localStorage && !egen(String(k)) && bytt()) return; return del.call(this, k); };
  sp.clear = function(){ if(this === localStorage) return lsNycklar().forEach(k => this.removeItem(k)); return rens.call(this); };
}catch(e){}

const tillaten = () => tagg.dataset.olistad === 'ja' || synlig(id);   // olistade spel nås bara med direktlänk och kan inte döljas
if(!tillaten()){ document.documentElement.style.visibility = 'hidden'; location.replace(hem); return; }
let fryst = false, ko = [], ruta = null, lage = '', sist = performance.now(), osparat = 0, sagt = {};
const raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = f => fryst ? (ko.push(f), 0) : raf(f);               // spelet står still bakom rutan
for(const t of ['keydown','keypress']) addEventListener(t, e => {
  if(!fryst) return; e.stopImmediatePropagation();
  if(e.type === 'keydown' && e.key === 'Escape' && lage === 'hem'){ e.preventDefault(); stang(); }
  if(e.key === 'Tab'){ const a = [...ruta.querySelectorAll('button,input')].filter(x => x.offsetParent), i = a.indexOf(document.activeElement); e.preventDefault(); if(a.length) a[(i + (e.shiftKey ? -1 : 1) + a.length) % a.length].focus(); }
}, true);
const spola = () => { if(osparat > 0){ const s = osparat; osparat = 0; lagg(s, minSpelare); } };
function visa(html, l){
  slappAlla();
  if(!fryst) dispatchEvent(new Event('pagehide'));                                  // spelen sparar när de får den här signalen
  fryst = true; lage = l; dispatchEvent(new Event('blur'));
  try{ if(document.pointerLockElement) document.exitPointerLock(); if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); }catch(e){}
  ruta.innerHTML = `<div class="vakt-kort" role="dialog" aria-modal="true">${html}</div>`; ruta.hidden = false;
  const f = ruta.querySelector('button,input'); if(f) f.focus();
}
function stang(){ ruta.hidden = true; ruta.innerHTML = ''; fryst = false; lage = ''; sist = performance.now();
  if(document.activeElement) document.activeElement.blur(); const k = ko; ko = []; k.forEach(f => raf(f)); }
const till = s => { ruta.querySelector(s.sel).onclick = s.gor; };
const gaHem = () => { spola(); location.href = hem; };
function fragaHem(){ if(fryst) return; spola(); const k = kvar();
  const vem = aktiv();
  visa(`<h2>Byta spel?</h2><p>Du spelar som <b>${vem.namn}</b>.</p>${tagg.dataset.sparas === 'nej' ? '<p>Det här spelet sparas inte. Då börjar äventyret om nästa gång.</p>' : ''}${k < Infinity ? `<p>Du har ${text(k)} kvar att spela.</p>` : ''}<button class="vakt-ja">Till alla spel</button><button class="vakt-nej">Spela vidare</button>`, 'hem');
  till({sel:'.vakt-ja', gor:gaHem}); till({sel:'.vakt-nej', gor:stang}); }
function slut(){ spola();
  visa(`<h2>Speltiden är slut</h2><p>Bra spelat, ${aktiv().namn}! ${veckoslut() ? 'Du kan spela igen på måndag.' : 'Du kan spela igen i morgon.'}</p><button class="vakt-ja">Till alla spel</button><button class="vakt-nej">Jag är vuxen</button>
   <form hidden><label>PIN-kod<input></label><button class="vakt-ja">Ge 15 minuter till</button><p class="vakt-fel" role="alert"></p></form>`, 'slut');
  const f = ruta.querySelector('form'), i = maska(f.querySelector('input')), fel = f.querySelector('.vakt-fel');
  till({sel:'.vakt-ja', gor:gaHem}); till({sel:'.vakt-nej', gor(){ this.hidden = true; f.hidden = false; i.focus(); }});
  f.onsubmit = e => { e.preventDefault(); const s = prova(i.kod); i.rensa();
    if(s === 'ok' || s === 'reserv'){ geExtra(15, minSpelare); sagt = {}; stang(); } else fel.textContent = s === 'fel' ? 'Fel PIN-kod.' : `Vänta ${s} sekunder och försök igen.`; }; }
let lappT; function lapp(t){ const l = document.querySelector('.vakt-lapp'); l.textContent = t; l.hidden = false; clearTimeout(lappT); lappT = setTimeout(() => l.hidden = true, 6000); }
function tick(){ const nu = performance.now(), dt = Math.min(5, (nu - sist)/1000); sist = nu;
  if(document.hidden || fryst) return;
  osparat += dt; if(osparat >= 5) spola();
  const k = kvar() - osparat; if(k === Infinity) return;
  if(k <= 0) return slut();
  for(const m of [1, 5]) if(k <= m*60){ if(!sagt[m]){ sagt = {...sagt, [m]:1, 5:1}; if(k > (m - 1)*60 + 5) lapp(m === 1 ? '1 minut kvar att spela' : `${Math.ceil(k/60)} minuter kvar att spela`); } break; } }
/* ---------- pekskärm: spak och knappar som låtsas vara tangentbordet ----------
   Slås på med data-pek på raden med vakt.js, till exempel
   data-pek='{"styr":"pilar","knappar":[["Hoppa","Space"],["Använd","KeyE"]],"dold":"#meny"}'
   styr: "pilar" eller "wasd". dold: CSS-väljare för spelets menyer, då göms spaken medan de syns. */
const KODER = {ArrowUp:[38,'ArrowUp'], ArrowDown:[40,'ArrowDown'], ArrowLeft:[37,'ArrowLeft'], ArrowRight:[39,'ArrowRight'], Space:[32,' '], Enter:[13,'Enter'], Escape:[27,'Escape'], Tab:[9,'Tab'], ShiftLeft:[16,'Shift']};
const tangent = c => KODER[c] || (/^Key[A-Z]$/.test(c) ? [c.charCodeAt(3), c[3].toLowerCase()] : /^Digit\d$/.test(c) ? [48 + +c[5], c[5]] : [0, c]);
const nere = new Set();
function skicka(typ, c){ const [kc, key] = tangent(c), e = new KeyboardEvent(typ, {key, code:c, bubbles:true, cancelable:true});
  for(const p of ['keyCode', 'which']) try{ Object.defineProperty(e, p, {get: () => kc}); }catch(x){}
  document.body.dispatchEvent(e); }
const tryck = c => { if(fryst || nere.has(c)) return; nere.add(c); skicka('keydown', c); };
const slapp = c => { if(!nere.delete(c)) return; skicka('keyup', c); };
const slappAlla = () => [...nere].forEach(slapp);
function pekplatta(){
  let cfg; try{ cfg = JSON.parse(tagg.dataset.pek || 'null'); }catch(e){ cfg = null; } if(!cfg) return;
  const R = cfg.styr === 'wasd' ? {u:'KeyW', d:'KeyS', l:'KeyA', r:'KeyD'} : {u:'ArrowUp', d:'ArrowDown', l:'ArrowLeft', r:'ArrowRight'};
  const p = document.createElement('div'); p.className = 'vakt-pek'; p.hidden = true;
  p.innerHTML = `<div class="vakt-spak" aria-label="Spak"><i></i></div><div class="vakt-knappar">${(cfg.knappar || []).slice(0, 4).map((k, i) => `<button type="button" tabindex="-1" class="${i ? '' : 'stor'}" data-k="${String(k[1]).replace(/\W/g, '')}">${String(k[0]).replace(/[<>&"]/g, '')}</button>`).join('')}</div>`;
  document.body.append(p);
  const sp = p.querySelector('.vakt-spak'), kn = sp.firstElementChild; let id = null;
  const flytta = e => { const r = sp.getBoundingClientRect(), H = r.width / 2, dx = e.clientX - r.left - H, dy = e.clientY - r.top - H, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / H), x = dx / l * k, y = dy / l * k;
    kn.style.transform = `translate(${x * H * .6}px,${y * H * .6}px)`;
    const vill = {u:y < -.42, d:y > .42, l:x < -.42, r:x > .42};
    for(const q in R) vill[q] ? tryck(R[q]) : slapp(R[q]); };
  const sluta = e => { if(e.pointerId !== id) return; id = null; kn.style.transform = ''; for(const q in R) slapp(R[q]); };
  sp.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); id = e.pointerId; try{ sp.setPointerCapture(id); }catch(x){} flytta(e); });
  sp.addEventListener('pointermove', e => { if(e.pointerId === id) flytta(e); });
  sp.addEventListener('pointerup', sluta); sp.addEventListener('pointercancel', sluta);
  for(const b of p.querySelectorAll('button')){ const c = b.dataset.k;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try{ b.setPointerCapture(e.pointerId); }catch(x){} b.classList.add('nere'); tryck(c); });
    const upp = () => { b.classList.remove('nere'); slapp(c); };
    b.addEventListener('pointerup', upp); b.addEventListener('pointercancel', upp); b.addEventListener('lostpointercapture', upp); }
  for(const t of ['mousedown','mouseup','click','touchstart','touchend','contextmenu']) p.addEventListener(t, e => { e.stopPropagation(); if(t === 'contextmenu' || t === 'touchstart') e.preventDefault(); }, {passive:false});
  // "dold": spelets menyer. Medan någon av dem syns döljs spaken, så att menyn går att trycka på.
  // Spaken syns på mobil och surfplatta. På en dator (även med pekskärm) syns den först när man rör skärmen,
  // och den försvinner igen när man använder tangentbordet eller musen.
  let pek = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
  const syns = el => !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const koll = () => { let meny = false; try{ meny = !!cfg.dold && [...document.querySelectorAll(cfg.dold)].some(syns); }catch(e){}
    const dolj = !pek || meny; if(dolj && !p.hidden) slappAlla(); p.hidden = dolj; document.documentElement.classList.toggle('vakt-pek-pa', !dolj); };
  addEventListener('touchstart', () => { if(!pek){ pek = true; koll(); } }, {passive:true, capture:true});
  const bort = () => { if(pek){ pek = false; koll(); } };
  addEventListener('keydown', e => { if(e.isTrusted) bort(); }, true);
  addEventListener('pointerdown', e => { if(e.pointerType === 'mouse') bort(); }, true);
  koll(); setInterval(koll, 300);
}
function start(){
  const s = document.createElement('style');
  s.textContent = `.vakt-hem{position:fixed;z-index:2147483000;left:10px;bottom:10px;width:46px;height:46px;min-width:0;min-height:0;padding:0;margin:0;border:3px solid #fff;border-radius:14px;background:#20303f;cursor:pointer;opacity:.75;display:grid;place-items:center;box-shadow:none;transform:none}
.vakt-hem:hover,.vakt-hem:focus-visible{opacity:1;background:#20303f;outline:3px solid #ffd23f}.vakt-hem svg{width:26px;height:26px;display:block}
.vakt-ruta{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;padding:16px;background:rgba(18,28,38,.82);overflow:auto;user-select:none}
.vakt-ruta[hidden],.vakt-lapp[hidden],.vakt-ruta [hidden]{display:none!important}
.vakt-kort,.vakt-lapp,.vakt-kort *{font-family:"Baloo 2","Trebuchet MS",system-ui,sans-serif;letter-spacing:0;text-shadow:none;box-sizing:border-box}
.vakt-kort{width:min(400px,100%);background:#fff;color:#20303f;border-radius:22px;padding:24px;text-align:center;font-size:18px;line-height:1.4}
.vakt-kort h2{font-size:30px;line-height:1.1;margin:0 0 8px;color:#20303f;font-weight:800}.vakt-kort p{margin:0 0 14px;color:#20303f;font-size:18px}
.vakt-kort button{display:block;width:100%;min-width:0;min-height:50px;margin:10px 0 0;padding:8px 16px;border:0;border-radius:14px;font-size:19px;font-weight:700;cursor:pointer;color:#20303f;background:#e3e9ee;box-shadow:none;transform:none}
.vakt-kort .vakt-ja{background:#ffd23f}.vakt-kort button:focus-visible,.vakt-kort input:focus-visible{outline:4px solid #1f7fc4;outline-offset:2px}
.vakt-kort input{letter-spacing:3px}.vakt-kort label{display:block;text-align:left;font-size:17px;margin-top:14px;color:#20303f}.vakt-kort input{display:block;width:100%;min-height:50px;margin-top:4px;padding:6px 14px;border:2px solid #7b8b99;border-radius:14px;font-size:20px;background:#fff;color:#20303f}
.vakt-kort .vakt-fel{color:#b3261e;min-height:1.4em;margin:10px 0 0}
.vakt-pek{position:fixed;inset:auto 0 0 0;z-index:2147482990;height:0;font-family:"Baloo 2","Trebuchet MS",system-ui,sans-serif}.vakt-pek[hidden]{display:none!important}
.vakt-spak{position:fixed;left:max(72px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.22);border:4px solid rgba(255,255,255,.75);touch-action:none;box-sizing:border-box}
.vakt-spak i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:#fff;box-shadow:0 4px 0 rgba(0,0,0,.3);pointer-events:none}
.vakt-knappar{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(2,auto);gap:12px;direction:rtl;align-items:end}
.vakt-knappar button{direction:ltr;width:72px;height:72px;min-width:0;min-height:0;margin:0;padding:0;border-radius:50%;border:3px solid #fff;background:rgba(32,48,63,.82);color:#fff;font:700 15px/1.05 inherit;font-family:inherit;touch-action:none;-webkit-tap-highlight-color:transparent;box-shadow:0 4px 0 rgba(0,0,0,.3);user-select:none;-webkit-user-select:none}
.vakt-knappar button.stor{width:88px;height:88px;background:#ffd23f;color:#20303f;font-size:17px}.vakt-knappar button.nere{transform:translateY(3px);box-shadow:none}
.vakt-lapp{position:fixed;z-index:2147483000;left:50%;top:14px;transform:translateX(-50%);background:#ffd23f;color:#20303f;border-radius:14px;padding:8px 20px;font-size:19px;font-weight:700;pointer-events:none;white-space:nowrap}`;
  document.head.append(s);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'vakt-hem'; b.title = 'Alla spel'; b.setAttribute('aria-label', 'Alla spel');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 3 2.5 11.2H5V21h5v-6h4v6h5v-9.8h2.5z"/></svg>';
  b.tabIndex = -1; b.onclick = e => { e.stopPropagation(); b.blur(); fragaHem(); };
  for(const t of ['mousedown','pointerdown','touchstart']) b.addEventListener(t, e => e.stopPropagation(), {passive:true});
  ruta = document.createElement('div'); ruta.className = 'vakt-ruta'; ruta.hidden = true;
  for(const t of ['mousedown','mouseup','click','pointerdown','pointerup','touchstart','touchend','wheel']) ruta.addEventListener(t, e => e.stopPropagation(), {passive:true});
  const l = document.createElement('div'); l.className = 'vakt-lapp'; l.setAttribute('role','status'); l.hidden = true;
  document.body.append(b, l, ruta);
  pekplatta();
  if(kvar() <= 0) slut();
  setInterval(tick, 1000);
  if(synkPa()){                                              // spelet skickar sparade spel och speltid, och får nya gränser
    const kor = () => { spola(); synk(false).then(j => { if(!j) return; if(bytt()) return gaHem(); if(lage === 'slut' && kvar() > 0) stang(); else if(!fryst && kvar() <= 0) slut(); }); };
    setTimeout(kor, 4000); setInterval(() => { if(!document.hidden) kor(); }, 60000);
    document.addEventListener('visibilitychange', () => { if(document.hidden) kor(); }); }
}
addEventListener('pagehide', spola); document.addEventListener('visibilitychange', () => { if(document.hidden) spola(); else sist = performance.now(); });
// om föräldern döljer spelet eller ger mer tid i en annan flik
addEventListener('storage', e => { if(e.key !== NYCKEL) return; if(!tillaten() || bytt()) location.href = hem; else if(lage === 'slut' && kvar() > 0) stang(); });
addEventListener('pageshow', e => { if(e.persisted && (!tillaten() || bytt())) location.replace(hem); });
if(document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
