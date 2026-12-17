// Portalernas ritningar, uppifrån och ner. a = lila cirkel, b = turkos trekant, c = rosa stjärna.
// Varje ritning har 10 klossar. Mitten måste vara tom nedtill så att man kan gå igenom.
const RITNINGAR={
jul:   ['......','.abba.','.c..c.','.a..a.','.b..b.'],
troll: ['..cc..','..bb..','.a..a.','.b..b.','.a..a.'],
hjalte:['......','......','.baab.','.c..c.','ab..ba'],
rymd:  ['......','.c..c.','.baab.','.a..c.','.c..b.'],
dino:  ['......','..ca..','.bccb.','.a..b.','.c..a.']};
const KLOSSAR={a:['●','Lila cirkel','#7a4ff0'],b:['▲','Turkos trekant','#1fb8a9'],c:['★','Rosa stjärna','#f0539b']};
// Pusslet: bygg likadant som ritningen
const RITBORD=c=>{
const $=s=>document.querySelector(s);let R,bygg,vald='a',klar,niva,dold,timer,pos=0,fel=new Set();
const mal=i=>{const k=R[i/6|0][i%6];return k==='.'?'':k};
const kvar=k=>[...R.join('')].filter(x=>x===k).length-Object.values(bygg).filter(x=>x===k).length;
const cell=k=>k?`<i class="k${k}">${KLOSSAR[k][0]}</i>`:'';
const rita=f=>{
 $('#plan').innerHTML=Array.from({length:30},(_,i)=>`<div>${dold?'':cell(mal(i))}</div>`).join('');$('#plan').classList.toggle('dold',dold);
 $('#yta').innerHTML=Array.from({length:30},(_,i)=>{const k=bygg[i];return`<button data-i="${i}" tabindex="${i===pos?0:-1}" class="${niva==='latt'&&mal(i)?'plats':''} ${fel.has(i)?'fel':''}" aria-label="Rad ${(i/6|0)+1}, ruta ${i%6+1}: ${k?KLOSSAR[k][1]:'tom'}" ${klar?'':'disabled'}>${cell(k)}</button>`}).join('');
 $('#val').innerHTML=Object.keys(KLOSSAR).map((k,i)=>`<button data-k="${k}" aria-pressed="${k===vald}" ${klar?'':'disabled'} aria-label="${KLOSSAR[k][1]}, ${kvar(k)} kvar">${cell(k)}<span>${kvar(k)} kvar</span></button>`).join('');
 $('#prova').hidden=$('#rensa').hidden=!klar;$('#titta').hidden=!(klar&&niva==='svar'&&dold);if(f)$(f)&&$(f).focus()};
const info=t=>$('#rit .res').textContent=t;
const visa=s=>{clearTimeout(timer);dold=false;if(niva==='svar'&&klar){timer=setTimeout(()=>{dold=true;rita();info('Nu är ritningen gömd. Kommer du ihåg den?')},s*1000)}};
const lagg=i=>{pos=i;fel.delete(i);if(bygg[i]){const samma=bygg[i]===vald;delete bygg[i];if(samma){c.tone(220,.08);c.spara(bygg);rita(`#yta [data-i="${i}"]`);return}}
 if(kvar(vald)<=0){info(`Det finns inga fler av ${KLOSSAR[vald][1].toLowerCase()}. Byt sort!`);c.tone(160,.12);rita(`#yta [data-i="${i}"]`);return}
 bygg[i]=vald;c.tone(380+Object.keys(bygg).length*45,.12);info('');if(niva==='latt'&&mal(i)!==vald){fel.add(i);info('Hoppsan, den ska inte sitta där. Titta på ritningen!')}
 if(kvar(vald)<=0)vald=Object.keys(KLOSSAR).find(k=>kvar(k)>0)||vald;c.spara(bygg);rita(`#yta [data-i="${i}"]`);if(Object.keys(bygg).length===10&&!fel.size)info('Alla klossar sitter! Prova portalen.')};
const prova=()=>{const n=Object.keys(bygg).length,f=Object.keys(bygg).map(Number).filter(i=>mal(i)!==bygg[i]);
 if(n===10&&!f.length){stang();c.klart();return}
 fel=new Set(niva==='svar'?[]:f);c.tone(170,.25);info(f.length?(f.length===1?'1 kloss sitter fel.':`${f.length} klossar sitter fel.`)+(niva==='svar'?' Klura vidare!':' De är markerade.'):`Så långt är det rätt! ${10-n} klossar kvar att sätta.`);rita('#prova')};
const stang=()=>{clearTimeout(timer);$('#rit').hidden=true;c.stang()};
$('#yta').addEventListener('click',e=>{const b=e.target.closest('button');if(b)lagg(+b.dataset.i)});
$('#val').addEventListener('click',e=>{const b=e.target.closest('button');if(b){vald=b.dataset.k;rita(`#val [data-k=${vald}]`)}});
$('#prova').onclick=prova;$('#rensa').onclick=()=>{bygg={};fel.clear();c.spara(bygg);info('');rita('#rensa')};$('#titta').onclick=()=>{visa(4);info('Titta noga, den försvinner snart!');rita('#prova')};$('#ritut').onclick=stang;
$('#rit').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){stang();return}if(!klar)return;const n='123'.indexOf(e.key);if(n>=0){vald='abc'[n];rita(`#yta [data-i="${pos}"]`);return}
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key];if(d&&e.target.dataset.i){e.preventDefault();const q=+e.target.dataset.i+d;if(q>=0&&q<30&&!(Math.abs(d)===1&&(q/6|0)!==(+e.target.dataset.i/6|0))){pos=q;rita(`#yta [data-i="${q}"]`)}}});
return{oppna:(id,sparat,antal,n)=>{R=RITNINGAR[id];bygg={...sparat};klar=antal>=10;niva=n;fel.clear();vald=Object.keys(KLOSSAR).find(k=>kvar(k)>0)||'a';pos=25;visa(10);$('#rit').hidden=false;
 $('#rit h2').textContent=klar?'Bygg portalen som på ritningen!':'Portalens ritning';info(klar?(n==='svar'?'Lägg ritningen på minnet! Den göms om 10 sekunder.':'Välj en kloss och tryck på rutan där den ska sitta.'):`Du har ${antal} av 10 klossar. Hitta resten, sedan kan du bygga!`);rita(klar?'#yta [data-i="25"]':'#ritut')},mal:i=>mal(i)}};
