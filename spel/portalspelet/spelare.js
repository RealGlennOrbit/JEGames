// Spelare, svårighetsnivåer och sparning
const NIVAER={
latt: {namn:'Lätt', text:'Röd pil visar vägen. Fienderna är långsammare och du får mer tid.',fart:.75,liv:.7,pil:true, tid:120,bil:.93},
lagom:{namn:'Lagom',text:'Ingen pil, men hjälparen i varje värld ger ledtrådar.',fart:1,liv:1,pil:false,tid:92,bil:1},
svar: {namn:'Svår', text:'Ingen pil och inga ledtrådar. Tuffare fiender, och ritningen göms!',fart:1.25,liv:1.4,pil:false,tid:78,bil:1.05}};
// hemlig kod som visar racerbanan (stora och små bokstäver spelar ingen roll)
const HEMLIGKOD='ninjago';
const SPARA=(()=>{const NY='portalspelet-spelare',GAMMAL='portalspelet-jul';
const tom=()=>({cr:[],ch:[],placed:0,bygg:{},star:false,done:false}),num=(v,a=0,b=1e6)=>Math.max(a,Math.min(b,Number(v)||0));
// städar allt som läses in, så att en trasig sparfil inte kan förstöra spelet
const stada=d=>{d=d&&typeof d==='object'?d:{};const l=d.look||{},ok=(v,r)=>typeof v==='string'&&r.test(v),q={id:ok(d.id,/^[a-z0-9]{4,20}$/)?d.id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),namn:String(d.namn||'Spelare').replace(/\s+/g,' ').trim().slice(0,14)||'Spelare',niva:Object.prototype.hasOwnProperty.call(NIVAER,d.niva)?d.niva:'latt',
 look:{color:ok(l.color,/^#[0-9a-f]{6}$/)?l.color:'#f47b20',skin:ok(l.skin,/^#[0-9a-f]{6}$/)?l.skin:'#f6cfae',hat:['huva','hjalm','har'].includes(l.hat)?l.hat:'huva'},kod:!!d.kod,boots:!!d.boots,puffs:num(d.puffs),right:num(d.right),vid:ORDNING.includes(d.vid)?d.vid:'jul',lopp:{klar:!!(d.lopp||{}).klar,bast:num((d.lopp||{}).bast),plats:num((d.lopp||{}).plats,0,5)},SP:{},pos:null};
 for(const k of ORDNING){const s=(d.SP||{})[k]||{},t=tom(),li=(a,n)=>Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<n))]:[];t.cr=li(s.cr,10);t.ch=li(s.ch,6);t.placed=s.placed>=10?10:0;if(t.placed)t.cr=[0,1,2,3,4,5,6,7,8,9];t.star=!!s.star;t.done=!!s.done;for(const i in s.bygg||{})if(+i>=0&&+i<30&&'abc'.includes(s.bygg[i])&&s.bygg[i].length===1)t.bygg[+i]=s.bygg[i];q.SP[k]=t}
 if(d.pos&&ORDNING.includes(d.pos.vid))q.pos={vid:d.pos.vid,x:num(d.pos.x,-27,27),z:num(d.pos.z,-22,22),hp:Math.round(num(d.pos.hp,1,10))};return q};
let lista=[],fungerar=true;
const skriv=()=>{try{localStorage.setItem(NY,JSON.stringify(lista));fungerar=true}catch(e){fungerar=false}return fungerar};
try{const a=JSON.parse(localStorage.getItem(NY)||'null');if(Array.isArray(a))lista=a.slice(0,12).map(stada);
 else{const g=JSON.parse(localStorage.getItem(GAMMAL)||'null');if(g){if(g.S){const o=g.S;g.boots=o.boots;g.puffs=o.puffs;g.right=o.right;g.SP={jul:{cr:o.cr,ch:o.ch,placed:o.placed,star:o.star,done:o.placed>=10}}}lista=[stada({...g,namn:'Spelare 1'})];skriv()}}}catch(e){fungerar=false}
const kod=p=>'PORTAL1-'+btoa(unescape(encodeURIComponent(JSON.stringify(p)))),las=t=>{try{const m=String(t).replace(/\s+/g,'').match(/PORTAL1-([A-Za-z0-9+/=]+)/);if(!m)return null;const d=JSON.parse(decodeURIComponent(escape(atob(m[1]))));return d&&d.namn?stada(d):null}catch(e){return null}};
return{tom,stada,skriv,kod,las,get lista(){return lista},set lista(v){lista=v},get fungerar(){return fungerar},delar:p=>ORDNING.filter(k=>p.SP[k].done).length}})();
