// Racerbanan: genom alla fem världarna till prinsessan.
// Lätt att ändra:
// hopp: rampens slut. loop: kräver turbo. hinder: rörliga saker från varje värld.
const MOMENT={hopp:[{d:204,typ:'is'},{d:720,typ:'bussar'},{d:1275,typ:'lava'}],loop:[{d:510,r:8},{d:1062,r:10}],
 hinder:[['snoboll',84],['snoboll',128],['snoboll',150],['drake',330],['drake',385],['drake',432],['robot',598],['robot',636],['robot',672],['robot',790],['meteor',872],['meteor',902],['meteor',932],['meteor',962],['dino',1150],['dino',1192],['dino',1226],['dino',1338]]};
const GAP=18,LOOPFART=28;
const BANA={langd:1400,extraTid:20,fart:24,turbo:35,zombieFart:[20.6,21.4,22.1,22.8]};
const RACE=c=>{
const {T,FIG,cam,mk,glow,puff,tone,tune,say,dialog,ask,bmat,LINJ}=c,L=BANA.langd,HW=6;
const Xb=d=>{const k=Math.min(1,d/60)*Math.max(0,Math.min(1,(L+10-d)/70));return k*(26*Math.sin(d/70)+12*Math.sin(d/31+1))};
const Yb=d=>{const k=Math.min(1,Math.max(0,d)/50)*Math.max(0,Math.min(1,(L-d)/70));return k*(2.6*Math.sin(d/47)+1.3*Math.sin(d/22))};
// banan rätas ut runt hopp och loopar
const FL=[...MOMENT.hopp.map(h=>({c:h.d+4,w:32})),...MOMENT.loop.map(l=>({c:l.d,w:26}))].map(f=>({...f,x:Xb(f.c),k:(Xb(f.c+1)-Xb(f.c-1))/2,y:Yb(f.c)}));
const win=(d,f)=>{const t=Math.max(0,Math.min(1,(f.w+26-Math.abs(d-f.c))/26));return t*t*(3-2*t)};
const X=d=>{let x=Xb(d);for(const f of FL)if(Math.abs(d-f.c)<f.w+26)x+=(f.x+f.k*(d-f.c)-x)*win(d,f);return x};
const Y=d=>{let y=Yb(d);for(const f of FL)if(Math.abs(d-f.c)<f.w+26)y+=(f.y-y)*win(d,f);return y};
const ramp=d=>{for(const h of MOMENT.hopp)if(d>h.d-10&&d<=h.d){const t=(d-h.d+10)/10;return 2.2*t*t}return 0};
const gap=d=>MOMENT.hopp.find(h=>d>h.d&&d<h.d+GAP);
// en punkt i loopen: a = vinkel, o = sidled
const lp=(l,a,o,inn=0)=>{const th=slope(l.d),R=l.r-inn;return[X(l.d)+Math.sin(th)*R*Math.sin(a)+o+a/6.2832*6.4,Y(l.d)+l.r-R*Math.cos(a)+.05,-l.d-Math.cos(th)*R*Math.sin(a)]};
const nara=(d,f,b)=>MOMENT.hopp.some(h=>d>h.d-f&&d<h.d+GAP+b)||MOMENT.loop.some(l=>d>l.d-f&&d<l.d+b);
const slope=d=>Math.atan2(X(d+1)-X(d-1),2);
const zi=d=>Math.max(0,Math.min(4.999,d/L*5)),lerp=(a,b,t)=>a+(b-a)*t;
let camY=0,lb=0,sista=null,hinder,eld,cars,me,hero,prin,turboP,bolts,cones,state,t0,time,turbo,tOn,off,camH,zon,trana,tot,bgT,doneT,place,kEnd,steerV;
const kol=(key,i,d)=>{const z=zi(d),k=Math.floor(z),f=z-k,n=Math.min(4,k+1),u=f>.88?(f-.88)/.12:0;const v=j=>{const q=VARLDAR[ORDNING[j]][key];return FIG.col(Array.isArray(q)?q[i]:q)};return v(k).lerp(v(n),u)};

const carMesh=(col,trim)=>{const g=new T.Group(),P={},b=FIG.box,y=FIG.cyl;
 b(g,1.7,.5,3,col,0,.62,0);b(g,1.2,.36,1.2,col,0,.6,1.85);b(g,2.1,.14,.5,trim,0,.42,2.3);b(g,1.1,.34,.9,FIG.DARK,0,.92,-.15);b(g,1.5,.5,.5,trim,0,1.02,-.85);
 b(g,2.2,.12,.55,trim,0,1.6,-1.5);for(const x of[-.75,.75])b(g,.12,.7,.35,FIG.DARK,x,1.25,-1.45);for(const x of[-.35,.35]){y(g,.16,.2,.5,10,'#8592a6',x,.6,-1.7,Math.PI/2)}for(const x of[-.5,.5])b(g,.28,.18,.1,'#fff3b0',x,.74,2.42);
 b(g,.5,.06,.3,'#ffffff',0,.88,1);
 [[-1.05,1.3],[1.05,1.3],[-1.1,-1.05],[1.1,-1.05]].forEach(([x,z],i)=>{const w=P['w'+i]=new T.Group();w.position.set(x,.45,z);g.add(w);y(w,.46,.46,.42,16,'#2b2f3d',0,0,0,0,0,Math.PI/2);y(w,.24,.24,.45,8,'#dfe5f2',0,0,0,0,0,Math.PI/2);b(w,.46,.5,.1,'#8592a6',0,0,0)});
 return FIG.bakeParts(g,P)};
const shade=o=>{o.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});return o};

const build=()=>{
 const W=c.nyVarld(['#3fa5d8','#d8f1fb'],'#d8f1fb',['#ffffff','#a99fcf','#fff0d2'],45,118),rnd=c.rnd;
 // väg och mark
 const nat=(p,n,k,I)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setIndex(I);const m=new T.Mesh(g,FIG.VC);m.receiveShadow=true;m.userData.st=true;W.add(m);return m};
 const N=3,first=-30,last=L+96;
 for(let a=first;a<last;a+=30){const p=[],n=[],k=[],I=[];
  const quad=(d,o0,o1,c0,c1,h=0)=>{const d1=d+N,b=p.length/3;for(const[q,o,cc]of[[d,o0,c0],[d,o1,c0],[d1,o0,c1],[d1,o1,c1]]){p.push(X(q)+o,Y(q)+h-(Math.abs(o)>8?Math.min(1,(Math.abs(o)-8)/20)*.8*Math.sin(q*.13+o):0),-q);n.push(0,1,0);k.push(cc.r,cc.g,cc.b)}I.push(b,b+1,b+2,b+1,b+3,b+2)};
  for(let d=a;d<a+30;d+=N){const gp=gap(d+1.5);if(gp&&gp.typ!=='bussar'){const q=FIG.col(gp.typ==='is'?'#4db4e6':(d/3|0)%2?'#ff7a1a':'#ff9a2a');for(let o=-60;o<60;o+=12)quad(d,o,o+12,q,q,-1.6);continue}
   const i=Math.round((d-first)/N),mark=(o,q)=>kol('mark',0,q).lerp(kol('mark',1,q),.5+.5*Math.sin(q*.09+o*.2)).multiplyScalar(LINJ(Math.abs(o)<9?.9:1));
   const B=[-60,-46,-34,-24,-16,-10.5,-7];for(let j=0;j<6;j++)for(const s of[-1,1]){const u=s*B[j],v=s*B[j+1],x0=Math.min(u,v),x1=Math.max(u,v),m=(x0+x1)/2;quad(d,x0,x1,mark(m,d),mark(m,d+N))}
   const red=FIG.col(i%2?'#ff5a4c':'#ffffff');for(const s of[-1,1])quad(d,s<0?-7:6,s<0?-6:7,red,red,.05);
   const road=q=>FIG.col('#5d6482').lerp(kol('stig',0,q),.22),r0=road(d),r1=road(d+N);for(const[u,v]of[[-6,-2],[-2,2],[2,6]])quad(d,u,v,r0,r1);
   const w=FIG.col('#ffffff');if(i%3===0)quad(d,-.16,.16,w,w,.03);
   const st=Math.abs(d-3)<.1||Math.abs(d-L)<1.6;if(st)for(let j=0;j<12;j++){const q=FIG.col((j+i)%2?'#ffffff':'#20243a');quad(d,-6+j,-5+j,q,q,.04)}}
  nat(p,n,k,I)}
 // loopar: ett band som syns från båda håll
 for(const l of MOMENT.loop){const p=[],n=[],k=[],I=[],ST=40,B=[[-2.6,-2.1,'#ffffff'],[-2.1,2.1,0],[2.1,2.6,'#ffffff']];
  for(let i=0;i<ST;i++){const a=i/ST*6.2832,b=(i+1)/ST*6.2832;for(const[u,v,q]of B){const cc=FIG.col(q||(i%4<2?'#7a4ff0':'#37b6e6'));for(const side of[1,-1]){const z=p.length/3,nn=x=>[-Math.sin(slope(l.d))*Math.sin(x)*side,Math.cos(x)*side,Math.cos(slope(l.d))*Math.sin(x)*side];
   for(const[x,o]of[[a,u],[a,v],[b,u],[b,v]]){p.push(...lp(l,x,-3.2+o,side>0?.1:0));n.push(...nn(x));k.push(cc.r,cc.g,cc.b)}side>0?I.push(z,z+1,z+2,z+1,z+3,z+2):I.push(z,z+2,z+1,z+1,z+2,z+3)}}}
  nat(p,n,k,I).castShadow=true;for(const a of[1.2,3.14,5.1]){const q=lp(l,a,0);glow(q[0],q[1],q[2],'#58d8ff',5)}}
 // ramper
 for(const h of MOMENT.hopp){const p=[],n=[],k=[],I=[],qd=(A,nn,c0)=>{const z=p.length/3,cc=FIG.col(c0);for(const v of A){p.push(...v);n.push(...nn);k.push(cc.r,cc.g,cc.b)}I.push(z,z+1,z+2,z+1,z+3,z+2)};
  for(let j=0;j<8;j++){const a=h.d-10+j*1.25,b=a+1.25,f=(d,o)=>[X(d)+o,Y(d)+ramp(d-.001)+.07,-d];for(let o=-6;o<6;o+=3)qd([f(a,o),f(a,o+3),f(b,o),f(b,o+3)],[0,.96,.28],(j+Math.abs(o/3))%2?'#ffd23f':'#ff7a1a')}
  for(const s of[-1,1])for(let j=0;j<8;j++){const a=h.d-10+j*1.25,b=a+1.25,t=d=>[X(d)+s*6,Y(d)+ramp(d-.001)+.07,-d],g0=d=>[X(d)+s*6,Y(d),-d];s>0?qd([g0(a),g0(b),t(a),t(b)],[1,0,0],'#b3541e'):qd([g0(b),g0(a),t(b),t(a)],[-1,0,0],'#b3541e')}
  if(h.typ!=='bussar'){const d=h.d+GAP-.01;for(let o=-60;o<60;o+=12)qd([[X(d)+o,Y(d)-1.7,-d],[X(d)+o+12,Y(d)-1.7,-d],[X(d)+o,Y(d)+.05,-d],[X(d)+o+12,Y(d)+.05,-d]],[0,0,1],h.typ==='is'?'#b9d3ea':'#6b4a44')}
  nat(p,n,k,I);if(h.typ==='lava')glow(X(h.d+9),Y(h.d),-h.d-9,'#ff7a1a',5);
  if(h.typ==='bussar')['#e0364c','#2f6fe0','#ffd23f'].forEach((q,i)=>{const g=new T.Group(),b=FIG.box;b(g,11,1.7,3.2,q,0,1.25,0);b(g,10.6,.3,2.9,'#ffffff',0,2.2,0);for(let w=-4;w<=4;w+=2)b(g,1.5,.7,3.3,'#bfe9ff',w,1.5,0);for(const x of[-3.6,3.6])FIG.cyl(g,.5,.5,3.4,14,'#2b2f3d',x,.5,0,Math.PI/2);const m=FIG.bake(g),d=h.d+4+i*4.6;m.castShadow=true;m.position.set(X(d),Y(d),-d);m.rotation.y=-slope(d);m.userData.st=true;W.add(m)})}
 const at=(n,a,d,o,s=1,ry=0,y=0)=>{const m=mk(n,a);m.position.set(X(d)+o,Y(d)+y,-d);m.rotation.y=ry;m.scale.setScalar(s);m.userData.st=true;W.add(m);return m};
 // landskap från varje värld
 const S=[[['gran',[]],['gran',[]],['snogubbe',[]],['paket',['#d92f3a','#ffd23f']]],[['trolltrad',[]],['svamptrad',['#c0489a']],['svamptrad',['#7a5fd0']],['bocker',[]]],[['huskloss',[5,6,5,'#f2a65a','#e0364c']],['huskloss',[5,9,5,'#7fc6b8']],['huskloss',[5,7,5,'#9a86d6']],['stadstrad',[]]],[['kristall',['#4f7be0','#a9d6ff']],['sten',['#7d739f']],['kristall',['#b04fe0','#f0b0ff']],['raketskepp',[]]],[['palm',[]],['palm',[]],['ormbunke',[]],['agg',[]]]];
 for(let d=-6;d<L+20;d+=7.5)for(const s of[-1,1]){if(MOMENT.hopp.some(h=>d>h.d-6&&d<h.d+GAP+4)||s>0&&MOMENT.loop.some(l=>Math.abs(d-l.d)<30))continue;const z=Math.floor(zi(d)),q=S[z][Math.floor(rnd()*4)],big=q[0]==='huskloss'||q[0]==='raketskepp';at(q[0],q[1],d+rnd()*4,s*((big?14:10.5)+rnd()*(big?10:17)),big?1:1.1+rnd()*.7,big?0:rnd()*6)}
 // portaler mellan världarna
 const arch=(d,a,b)=>{const g=new T.Group();for(const s of[-1,1]){FIG.box(g,1.1,7,1.1,a,s*7.9,3.5,0);FIG.box(g,1.5,.6,1.5,b,s*7.9,7.1,0)}FIG.box(g,17,1.3,1,a,0,7.6,0);for(let i=0;i<9;i++)FIG.box(g,.7,.7,.3,i%2?b:'#ffffff',-6+i*1.5,7.6,.5);const m=FIG.bake(g);m.castShadow=true;m.position.set(X(d),Y(d),-d);m.userData.st=true;W.add(m);for(const s of[-1,1])glow(X(d)+s*7.9,Y(d)+6.5,-d,b,7)};
 arch(6,'#e0364c','#ffd23f');for(let i=1;i<5;i++)arch(L/5*i,'#7a4ff0','#37e6d4');arch(L,'#e0364c','#ffffff');
 // turboplattor, blixtar och koner
 turboP=[];bolts=[];cones=[];
 const pad=FIG.bake((()=>{const g=new T.Group();FIG.box(g,3,.08,3,'#1f9fd8',0,.04,0);for(const z of[-.8,.2])for(const s of[-1,1])FIG.box(g,1.3,.1,.35,'#e8fbff',s*.42,.07,z,0,s*.6,0);return g})());
 const bolt=FIG.bake((()=>{const g=new T.Group();FIG.box(g,.36,1,.34,'#ffd23f',.16,.5,0,0,0,-.45);FIG.box(g,1,.32,.34,'#ffe78a',0,.02,0,0,0,.2);FIG.box(g,.36,1,.34,'#ffd23f',-.16,-.48,0,0,0,-.45);return g})());
 const cone=FIG.bake((()=>{const g=new T.Group();FIG.box(g,.9,.1,.9,'#ff7a1a',0,.05,0);FIG.cyl(g,.06,.34,1,12,'#ff7a1a',0,.55,0);FIG.cyl(g,.17,.25,.25,12,'#ffffff',0,.6,0);return g})());
 const inst=(m,d,o,y)=>{const q=new T.Mesh(m.geometry,m.material);q.castShadow=true;q.position.set(X(d)+o,Y(d)+y,-d);q.rotation.y=-slope(d);W.add(q);return q};
 const laggPad=(d,o)=>{turboP.push({d,o,m:inst(pad,d,o,.03)});glow(X(d)+o,Y(d)+.3,-d,'#58d8ff',3.4)},laggBolt=(d,o)=>bolts.push({d,o,m:inst(bolt,d,o,1.1),on:true});
 for(const l of MOMENT.loop){laggPad(l.d-30,-3.2);for(const k of[92,80,68])laggBolt(l.d-k,-3+(92-k)*.12)}
 for(const h of MOMENT.hopp)laggBolt(h.d-46,2);
 for(let d=95;d<L-50;d+=131)if(!nara(d,60,30))laggPad(d,(rnd()-.5)*7);
 for(let d=50;d<L-40;d+=47)if(!nara(d,100,30))laggBolt(d,(rnd()-.5)*9);
 for(let d=130;d<L-60;d+=61){const o=(rnd()-.5)*10;if(!nara(d,50,36)&&!turboP.some(p=>Math.abs(p.d-d)<16)&&!MOMENT.hinder.some(h=>Math.abs(h[1]-d)<13)&&!bolts.some(b=>Math.abs(b.d-d)<6&&Math.abs(b.o-o)<2.5))cones.push({d,o,m:inst(cone,d,o,0),on:true,t:0})}
 // rörliga hinder
 eld=[];const form={},kopia=(n,f)=>shade(FIG.copy(form[n]||(form[n]=f())));const klump=(f)=>{const g=new T.Group();f(g);const o=new T.Group();o.add(FIG.bake(g));o.parts={};return o};
 hinder=MOMENT.hinder.map(([typ,d],i)=>{const h={typ,d,i,s:i%2?1:-1,o:0,y:0,r:1.6,t:i*1.7,farlig:true};
  if(typ==='snoboll'){h.g=kopia(typ,()=>klump(g=>{const b=new T.Mesh(new T.SphereGeometry(1.5,16,12),new T.MeshLambertMaterial({color:'#f4f9ff'}));g.add(b);for(let k=0;k<7;k++)FIG.box(g,.5,.5,.5,'#cfe3f5',Math.sin(k*2.1)*1.25,Math.cos(k*1.7)*1.1,Math.cos(k*2.9)*1.05)}));h.r=1.9}
  if(typ==='drake'){h.g=kopia(typ,FIG.FI.drake);h.g.scale.setScalar(1.5);h.o=h.s*9.2;h.eld=Array.from({length:7},(_,k)=>{const m=new T.Mesh(new T.SphereGeometry(.6,8,6),bmat(['#ff5a1c','#ff9a2a','#ffd23f'][k%3]));m.visible=false;W.add(m);return m})}
  if(typ==='robot'){h.g=kopia(typ,FIG.FI.robot);h.o=h.s*(1.5+(i%3)*1.2);h.r=1.7}
  if(typ==='meteor'){h.g=kopia(typ,()=>klump(g=>{const b=new T.Mesh(new T.DodecahedronGeometry(1.6),new T.MeshLambertMaterial({color:'#6b5a86'}));g.add(b);for(const[x,y]of[[.6,.8],[-.7,.5],[.1,-.6]])FIG.box(g,.5,.5,.3,'#ff9a2a',x,y,1.15)}));h.o=[-3.4,2.6,-.6,3.6][i%4];h.r=1.9;h.m=new T.Mesh(new T.TorusGeometry(1.7,.14,5,22),bmat('#ff5a3c'));h.m.rotation.x=-Math.PI/2;h.m.position.set(X(d)+h.o,Y(d)+.12,-d);W.add(h.m)}
  if(typ==='dino'){h.g=kopia(typ,FIG.FI.dino);h.g.scale.setScalar(1.15);h.r=2}
  W.add(h.g);h.sd=c.shadow(typ==='drake'?3:2.6);return h});
 // målet: slott och prinsessa
 at('slott',[],L+70,0,1.5);{const g=new T.Group();FIG.cyl(g,3,3.4,.5,24,'#c3cae2',0,.25,0);FIG.cyl(g,2.6,2.6,.1,24,'#ff8fc4',0,.52,0);const m=FIG.bake(g);m.receiveShadow=true;m.position.set(0,0,-(L+33));W.add(m)}
 prin=shade(FIG.princess());prin.scale.setScalar(.95);prin.position.set(0,.55,-(L+33));prin.visible=!trana;W.add(prin);
 // bilar
 const look=c.look(),mkCar=(col,trim)=>{const g=shade(carMesh(col,trim));W.add(g);return g};
 me={d:0,x:X(0)+0,h:0,v:0,y:0,vy:0,loop:null,rygg:0,snurr:0,osarb:0,flip:0,trick:false,g:mkCar(look.color,look.color==='#f2f2f2'?'#e0364c':'#ffffff'),r:0,o:0,sd:c.shadow(2.4)};seat(false);
 cars=BANA.zombieFart.map((v,i)=>{const g=mkCar(['#8ee06a','#b04fe0','#37b6e6','#ff8a3c'][i],'#3c4660'),z=shade(FIG.copy(FIG.zombie(false)));z.scale.setScalar(.58);z.position.set(0,.75,-.2);g.add(z);return{d:[5,5,-5,-5][i],o:[-3.4,3.4,-3.6,3.6][i],lane:0,v:0,base:v*c.niva().bil,g,t:i,bump:0,y:0,vy:0,loop:null,sd:c.shadow(2.4)}})};
const seat=(helm)=>{if(hero){hero.parent&&hero.parent.remove(hero)}hero=shade(FIG.hero({...c.look(),hat:helm?'racer':c.look().hat,weapon:'',boots:'vanliga'}));hero.scale.setScalar(.68);me.g.add(hero);hero.position.set(0,.22,-.15);hero.parts.leg0.visible=hero.parts.leg1.visible=false;hero.parts.arm0.rotation.x=hero.parts.arm1.rotation.x=-1.25};

const start=tr=>{trana=tr;build();state='depa';time=c.niva().tid;turbo=0;tOn=0;tot=0;zon=-1;bgT=0;doneT=0;place=0;camH=camY=lb=0;steerV=0;for(const a of cars)a.fin=false;draw(0,0);
 dialog(trana?'Provkörning':'Superportalen tog dig till racerbanan!','Sätt på dig racerhjälmen!',[['Ta på racerhjälmen',()=>{seat(true);puff(me.x,2,0,['#ffffff','#ffd23f'],10,2);tune(523,784);ready('Snygg hjälm! Är du redo?')}]],true);
 $res(`Kör genom alla fem världarna på ${c.niva().tid} sekunder och försök slå zombiebilarna.`)};
const $res=t=>document.querySelector('#ask .res').textContent=t;
const ready=t=>{dialog('Klar för start',t,[['Kör!',()=>{c.close();state='ned';t0=3.2;kEnd=4}]],true);$res('Bilen gasar själv. Sväng med vänster och höger, bromsa med nedåt. Samla blixtar och tryck mellanslag för turbo. I looparna måste du ha turbo, och i luften gör mellanslag ett trick!')};
const useTurbo=()=>{if(state==='kor'&&me.y>1&&!me.loop&&!gnd(me)){if(!me.trick){me.trick=true;me.flip=.7;turbo=Math.min(1,turbo+.25);say('Snyggt trick! Mer turbo!',1.4);tune(659,880,1175)}return}if(state==='kor'&&!me.loop&&turbo>=.33&&tOn<=0){turbo=Math.max(0,turbo-.34);tOn=1.5;tone(300,.5,0,'sawtooth',.06);tone(600,.4,.1,'sawtooth',.05)}};
const gnd=q=>q.y<=ramp(q.d)+.02;
// höjd, hopp och loop för alla bilar. ger true när bilen är i en loop.
const luft=(q,dt,jag)=>{
 if(q.loop){const l=q.loop;if(l.dir>0){l.a+=Math.max(jag?24:20,q.v)/l.l.r*dt*(l.ok?1:.75);if(!l.ok&&l.a>1.25)l.dir=-1;if(l.a>=6.2832){q.loop=null;q.y=0;if(jag){me.x=X(l.l.d)+l.o+6.4;me.d=l.l.d+.6;me.h=slope(me.d);me.v=Math.max(me.v,26);say('Wow, vilken loop!',1.5);tune(784,988,1319)}else{q.o=l.o+6.4;q.d=l.l.d+.6}}}
  else{l.a-=dt*1.6;if(l.a<=0){q.loop=null;me.rygg=1.7;turbo=Math.max(turbo,.68);say('Du behöver turbo i loopen! Tryck på mellanslag.',3.5)}}return true}
 const r0=ramp(q.d);if(!gap(q.d)&&q.y<=r0+.02&&q.vy<=0){q.y=r0;q.mark=true}else q.mark=false;return false};
const flyg=(q,dt,fore,jag)=>{for(const h of MOMENT.hopp)if(fore<=h.d&&q.d>h.d&&q.y>=0&&q.y<3&&q.v>0){q.vy=jag?q.v*.3+2:9.4;q.y=2.25;if(jag){me.trick=false;tone(400,.3,0,'sine',.12)}}
 if(!q.mark||q.vy>0){q.vy-=22*dt;q.y+=q.vy*dt;const g=gap(q.d),b=g?(g.typ==='bussar'?2.1:-1.5):ramp(q.d);if(q.y<=b){if(g&&jag){puff(me.x,Y(me.d),-me.d,g.typ==='is'?['#58c4ea','#ffffff']:g.typ==='lava'?['#ff7a1a','#ffd23f']:['#ffd23f','#ffffff'],16,4);tone(110,.4,0,'sawtooth',.08);say('Plums! Ta fart och försök igen!',2.5);me.d=g.d-40;me.x=X(me.d);me.h=slope(me.d);me.v=16;me.y=me.vy=0;me.osarb=1.5;return}
   if(g&&!jag){q.y=g.typ==='bussar'?2.3:.2;q.vy=2;return}if(q.vy<-5&&jag){puff(me.x,Y(me.d)+.2,-me.d,['#ffffff','#e3e0ee'],7,2.5);tone(130,.12,0,'square',.06)}q.y=Math.max(0,b);q.vy=0}}
 for(const l of MOMENT.loop)if(fore<l.d&&q.d>=l.d&&!q.loop&&q.v>0){q.d=l.d;const o=jag?me.x-X(l.d):q.o;q.loop={l,a:0,dir:1,o:Math.max(-4.2,Math.min(-2.2,o)),ok:!jag||q.v>=LOOPFART}}};
const krock=t=>{if(me.osarb>0)return;me.snurr=.8;me.osarb=1.6;me.v*=.42;tOn=0;puff(me.x,Y(me.d)+me.y+1,-me.d,['#ffd23f','#ffffff','#ff5a3c'],10,3.5);tone(140,.3,0,'sawtooth',.08);say(t,1.5)};
const stepHinder=dt=>{for(const h of hinder){h.t+=dt;const dd=h.d-me.d;if(dd<-25||dd>130)continue;h.y=0;
  if(h.typ==='snoboll')h.o=6.2*Math.sin(h.t*1.05);
  if(h.typ==='robot')h.y=Math.abs(Math.sin(h.t*2.3))*3.8;
  if(h.typ==='dino'){const p=(h.t*.2)%1,q=p<.5?p*4-1:3-p*4;h.o=q*10.5;h.dir=p<.5?1:-1}
  if(h.typ==='meteor'){const p=h.t%3.1;h.y=p<1.3?26:p<1.9?26*(1-(p-1.3)/.6):p<2.8?0:(p-2.8)*-9;if(p>=1.9&&!h.ned){h.ned=true;if(dd<70){puff(X(h.d)+h.o,Y(h.d)+.5,-h.d,['#ff9a2a','#8a7aa8','#ffffff'],9,4);if(dd<45)tone(80,.25,0,'sawtooth',.06)}}if(p<1)h.ned=false}
  let traff=false;const nu=state==='kor'&&!me.loop&&me.rygg<=0;
  if(h.typ==='drake'){const p=h.t%3.2;h.blas=p>1.7&&p<2.8;h.laddar=p>1&&p<=1.7;if(h.blas&&Math.abs(dd)<2.2&&(me.x-X(me.d))*h.s>-1.2)traff=true}
  else if(Math.abs(dd)<h.r+.8&&Math.abs(h.o-(me.x-X(me.d)))<h.r+.3&&h.y<1.3&&h.y>-2)traff=true;
  if(nu&&traff&&me.y<1.6)krock({snoboll:'Splash, en snöboll!',drake:'Aj, varmt! Kör på andra sidan!',robot:'Boing! Kör när roboten är i luften!',meteor:'Pang, en meteor!',dino:'Oj, en rusardino!'}[h.typ])}};
const step=dt=>{
 const inp=c.input();
 if(state==='ned'){t0-=dt;const n=Math.ceil(t0-.2);if(n<kEnd&&n>0){kEnd=n;say(String(n),1);tone(440,.15,0,'square',.06)}if(t0<=.2){state='kor';say('KÖR!',1.2);tone(880,.5,0,'square',.07)}return}
 const go=state==='kor';if(go){time-=dt;tot+=dt;
  if(time<=0){time=0;ask('Tiden tog slut! Rätt svar ger 20 sekunder till.',()=>{time=BANA.extraTid;say('20 sekunder till! Kör!')});return}}
 const road=slope(me.d);off=me.x-X(me.d);me.osarb=Math.max(0,me.osarb-dt);me.snurr=Math.max(0,me.snurr-dt);me.flip=Math.max(0,me.flip-dt);const fore=me.d,iLoop=luft(me,dt,true);stepHinder(dt);
 const grass=Math.abs(off)>7,vmax=tOn>0?BANA.turbo:grass?12:BANA.fart;tOn=Math.max(0,tOn-dt);
 if(iLoop||me.rygg>0){tOn=Math.max(tOn,0);if(me.rygg>0){me.rygg-=dt;me.v=me.rygg>0?-15:4;me.h=road;me.x+=(X(me.d)-3.2-me.x)*Math.min(1,dt*2)}}
 else if(go){const target=inp.z>.4?7:vmax;me.v+=Math.max(-26*dt,Math.min((tOn>0?30:11)*dt,target-me.v));
  steerV+=(inp.x-steerV)*Math.min(1,dt*9);me.h+=steerV*1.55*dt*Math.min(1,me.v/10);
  if(Math.abs(inp.x)<.1)me.h+=(road-me.h)*Math.min(1,dt*1.7);me.h=Math.max(road-.95,Math.min(road+.95,me.h))}
 else{me.v=Math.max(0,Math.min(me.v,(L+22-me.d)*1.6));me.h+=(road-off*.06-me.h)*Math.min(1,dt*3);steerV=0}
 if(!iLoop){me.x+=Math.sin(me.h)*me.v*dt;me.d+=Math.cos(me.h)*me.v*dt;const l=MOMENT.loop.find(l=>me.d<l.d&&me.d>l.d-24);if(l&&me.rygg<=0)me.x+=(X(me.d)-3.2-me.x)*Math.min(1,dt*(1+(24-l.d+me.d)*.3));flyg(me,dt,fore,true)}off=me.x-X(me.d);
 if(Math.abs(off)>9.5){me.x=X(me.d)+Math.sign(off)*9.5;me.v*=1-Math.min(.5,dt*1.2);me.h+=(slope(me.d)-Math.sign(off)*.12-me.h)*Math.min(1,dt*5);off=me.x-X(me.d)}
 if(grass&&me.y<.1&&me.v>6&&Math.random()<dt*14)puff(me.x,Y(me.d)+.2,-me.d+1.5,['#'+kol('mark',1,me.d).getHexString(),'#ffffff'],1,1.5);
 if(tOn>0&&!me.loop&&Math.random()<dt*40)puff(me.x-Math.sin(me.h)*2,Y(me.d)+me.y+.6,-me.d+Math.cos(me.h)*2,['#ffb020','#ff7a1a','#58d8ff'],1,1);
 if(go){for(const p of turboP)if(Math.abs(p.d-me.d)<2&&Math.abs(p.o-off)<2.3&&tOn<1){tOn=1.3;tone(500,.3,0,'sawtooth',.05);tone(900,.3,.08,'sawtooth',.04)}
  for(const b of bolts)if(b.on&&Math.abs(b.d-me.d)<1.8&&Math.abs(b.o-off)<1.8){b.on=false;b.m.visible=false;turbo=Math.min(1,turbo+.34);puff(b.m.position.x,b.m.position.y,b.m.position.z,['#ffd23f','#ffffff'],8,3);tune(784,1047)}
  for(const k of cones)if(k.on&&Math.abs(k.d-me.d)<1.8&&Math.abs(k.o-off)<1.35&&me.y<.8){k.on=false;k.t=.9;k.vx=(Math.random()-.5)*8;me.v*=.6;tone(150,.15,0,'square',.07)}}
 for(const a of cars){a.t+=dt;a.bump=Math.max(0,a.bump-dt);const rub=Math.max(-3.5,Math.min(4.5,(me.d-a.d)*.09));let tv=a.base+(a.d<me.d||a.d-me.d>8?rub:0);if(a.bump>0)tv*=.7;if(a.d>L)tv=Math.max(0,Math.min(tv,(L+13+cars.indexOf(a)*1.5-a.d)*1.2));a.v+=Math.max(-18*dt,Math.min(9.5*dt,tv-a.v));const af=a.d;if(luft(a,dt,false))continue;a.d+=a.v*dt*Math.cos(slope(a.d));flyg(a,dt,af,false);
  const want=a.d>L-20?[-4.6,4.6,-3.4,3.4][cars.indexOf(a)]*1.0:MOMENT.loop.some(l=>a.d<l.d&&a.d>l.d-45)?-3.2+(cars.indexOf(a)-1.5)*.5:Math.sin(a.t*.42+a.base)*4.1;a.o+=Math.max(-2.6*dt,Math.min(2.6*dt,want-a.o));
  if(a.d>=L&&!a.fin){a.fin=true;if(go)place++}
  for(const b of cars)if(b!==a&&Math.abs(a.d-b.d)<4&&Math.abs(a.o-b.o)<2.5)a.o+=(a.o>=b.o?1:-1)*2.4*dt;
  const dd=a.d-me.d,oo=a.o-off;if(go&&!me.loop&&!a.loop&&me.osarb<=0&&Math.abs(me.y-a.y)<1.4&&Math.abs(dd)<3.6&&Math.abs(oo)<2.3){const s=oo>=0?1:-1;a.o+=s*5*dt;me.x-=s*4*dt;if(a.bump<=0){a.bump=.5;tone(120,.12,0,'square',.07);puff((me.x+X(a.d)+a.o)/2,Y(me.d)+.8,-(me.d+a.d)/2,['#ffd23f','#ffffff'],5,3);if(dd>0)me.v*=.86;else{me.v=Math.min(BANA.turbo,me.v+1.5);a.v*=.75}}}}
 for(const k of cones)if(k.t>0){k.t-=dt;k.m.position.x+=k.vx*dt;k.m.position.z-=12*dt;k.m.position.y+=(k.t-.4)*9*dt;k.m.rotation.x-=9*dt;if(k.t<=0)k.m.visible=false}
 const z=Math.floor(zi(me.d));if(go&&z!==zon){if(zon>=0)say(VARLDAR[ORDNING[z]].namn+'!',2);zon=z}
 if(go&&me.d>=L){state='mal';place++;tune(523,659,784,1047,1319);say(place===1?'Du vann loppet!':`I mål på plats ${place}!`,3)}
 if(state==='mal'){doneT+=dt;if(Math.random()<dt*9)puff(me.x+(Math.random()-.5)*14,5+Math.random()*3,-me.d-6-Math.random()*8,['#ff3d55','#ffd23f','#58d8ff','#8ee06a','#ff8fc4'],6,3);
  if(doneT>1.6&&me.v<.6&&hero.parent===me.g&&!trana){me.g.remove(hero);hero.position.set(-2.3,0,-(L+29.5));hero.rotation.y=2.6;hero.scale.setScalar(.8);hero.parts.leg0.visible=hero.parts.leg1.visible=true;hero.parts.arm0.rotation.x=hero.parts.arm1.rotation.x=0;c.W().add(hero);puff(-2.3,1,-(L+29.5),['#ffffff'],8)}
  if(doneT>5){state='slut';c.klar({trana,place,tot,again:()=>start(trana)})}}
};
const draw=(dt,t)=>{
 const pose=(g,d,o,yaw,v,roll,q)=>{if(q.loop){const{l,a,o:lo}=q.loop,th=slope(l.d),f=new T.Vector3(Math.sin(th),0,-Math.cos(th)),u=new T.Vector3(0,1,0),z=f.clone().multiplyScalar(Math.cos(a)).addScaledVector(u,Math.sin(a)),yy=f.clone().multiplyScalar(-Math.sin(a)).addScaledVector(u,Math.cos(a)),x=yy.clone().cross(z);g.position.set(...lp(l,a,lo,.15));g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,yy,z));g.sp=(g.sp||0)+v*dt*2;return}
 const y=Y(d)+q.y;g.position.set(X(d)+o,y,-d);g.rotation.set(0,0,0);g.rotation.order='YXZ';g.rotation.y=Math.PI-yaw;g.rotation.x=-Math.atan2(Y(d+1)-Y(d-1),2);g.rotation.z=roll;g.sp=(g.sp||0)+v*dt*2.1;for(let i=0;i<4;i++)g.parts['w'+i].rotation.x=g.sp};
 off=me.x-X(me.d);pose(me.g,me.d,off,me.h,me.v,steerV*.06,me);if(!me.loop){const r=ramp(me.d),up=!me.mark||me.vy>0;me.g.rotation.x-=r>0&&!up?.3:up?Math.max(-.35,Math.min(.35,me.vy*.03)):0;if(me.flip>0)me.g.rotation.x-=(1-me.flip/.7)*6.2832;if(me.snurr>0)me.g.rotation.y+=(1-me.snurr/.8)*6.2832}for(const i of[0,1]){me.g.parts['w'+i].rotation.order='YXZ';me.g.parts['w'+i].rotation.y=-steerV*.4}me.sd.position.set(me.x,Y(me.d)+.06+ramp(me.d),-me.d);hero.parts.tail.rotation.x=.1+Math.sin(t*12)*.2;hero.parts.tail.rotation.y=.2;
 for(const a of cars){pose(a.g,a.d,a.o,slope(a.d),a.v,Math.sin(t*8+a.base)*.015*Math.min(1,a.v),a);a.sd.position.set(X(a.d)+a.o,Y(a.d)+.06,-a.d)}
 for(const b of bolts)if(b.on){b.m.rotation.y=Math.sin(t*2.5)*.7;b.m.position.y=Y(b.d)+1.2+Math.sin(t*3+b.d)*.15}
 const joy=state==='mal'||state==='slut';prin.rotation.y=joy?Math.sin(t*3)*.3:Math.sin(t)*.2;prin.position.y=.55+(joy?Math.abs(Math.sin(t*5))*.5:0);prin.parts.arm0.rotation.z=joy?-2.5+Math.sin(t*9)*.3:-.3;prin.parts.arm1.rotation.z=joy?2.5-Math.sin(t*9)*.3:.3;
 if(hero.parent!==me.g){hero.position.y=Math.abs(Math.sin(t*5+1))*.5;hero.parts.arm0.rotation.x=hero.parts.arm1.rotation.x=-2.8}
 for(const h of hinder){const n=Math.abs(h.d-me.d-40)<90;h.g.visible=n;if(!n){if(h.eld)for(const m of h.eld)m.visible=false;continue}const x=X(h.d)+h.o,y=Y(h.d);h.sd.position.set(x,y+.07,-h.d);
  if(h.typ==='snoboll'){h.g.position.set(x,y+1.5,-h.d);h.g.rotation.z=-h.o/1.5}
  if(h.typ==='robot'){h.g.position.set(x,y+h.y,-h.d);h.g.parts.leg.scale.y=h.y>.4?1.3:.8;h.g.parts.arm0.rotation.z=-.3-h.y*.4;h.g.parts.arm1.rotation.z=.3+h.y*.4}
  if(h.typ==='dino'){h.g.position.set(x,y,-h.d);h.g.rotation.y=h.dir*Math.PI/2;for(let i=0;i<4;i++)h.g.parts['leg'+i].rotation.x=Math.sin(t*14+(i===0||i===3?0:3.14))*.6;h.g.parts.head.rotation.x=.25}
  if(h.typ==='meteor'){h.g.position.set(x,y+Math.max(-3,h.y)+1.1,-h.d);h.g.visible=h.y<25.9&&h.y>-2.5;h.g.rotation.set(t,t*.7,0);const p=h.t%3.1;h.m.visible=p<1.9;h.m.scale.setScalar(1.5-Math.min(1,p/1.9)*.5)}
  if(h.typ==='drake'){h.g.position.set(x,y+Math.sin(t*2+h.i)*.2+.4,-h.d);h.g.rotation.y=-h.s*Math.PI/2;const f=Math.sin(t*8)*.5,q=h.g.parts;q.wing0.rotation.z=-f;q.wing1.rotation.z=f;q.jaw.rotation.x=h.blas?.6:h.laddar?.3:0;h.g.rotation.x=0;h.eld.forEach((m,k)=>{m.visible=!!h.blas||!!h.laddar&&k<1;const u=(k+(t*5%1))/7;m.position.set(x-h.s*(2.6+u*7.4),y+2.3-u*1.1+Math.sin(t*20+k)*.15,-h.d+Math.sin(k*2+t*9)*.3);m.scale.setScalar(.7+u*1.5)})}}
 c.parts(dt);
 const narrow=innerWidth<innerHeight;cam.fov=narrow?74:56+(tOn>0?7:0);cam.far=150;cam.updateProjectionMatrix();
 if(state==='depa'||state==='ned'&&t0>2.6){cam.position.set(me.x+(narrow?3.2:4.4),2.6,-me.d-(narrow?6:5.2));cam.lookAt(me.x+(narrow?0:.6),narrow?.2:.5,-me.d)}
 else if(joy&&doneT>1.2){cam.position.set(6.5,4.2,-(L+20));cam.lookAt(-.4,1.6,-(L+33))}
 else{camH+=(me.h-camH)*(1-Math.exp(-dt*4));const s=Math.sin(camH),k=Math.cos(camH),cy=Y(me.d);camY+=((me.loop?0:me.y)-camY)*(1-Math.exp(-dt*6));lb+=((me.loop?1:0)-lb)*(1-Math.exp(-dt*5));
  const P=new T.Vector3(me.x-s*8.6,Math.max(cy+4.7,Y(me.d-8)+3.6)+camY*.7,-me.d+k*8.6),Q=new T.Vector3(me.x+s*8,cy*.5+Y(me.d+9)*.5+1.1+camY*.7,-me.d-k*8);
  if(lb>.01){const l=me.loop?me.loop.l:sista||MOMENT.loop[0];sista=l;const th=slope(l.d),bx=X(l.d),by=Y(l.d);P.lerp(new T.Vector3(bx+(narrow?30:23),by+l.r*1.1,-l.d+(narrow?20:13)),lb);Q.lerp(new T.Vector3(bx,by+l.r*.9,-l.d),lb)}
  cam.position.copy(P);cam.lookAt(Q)}
 c.ljus(me.x,Y(me.d),-me.d-8);
 if((bgT-=dt)<=0){bgT=.2;const hx=(k,i)=>{const z=zi(me.d+25),a=Math.floor(z),f=z-a,u=f>.8?(f-.8)/.2:0,q=j=>{const v=VARLDAR[ORDNING[j]][k];return new T.Color(Array.isArray(v)?v[i]:v)};return q(a).lerp(q(Math.min(4,a+1)),u)};const f=hx('dimma',0);c.himmel('#'+hx('himmel',0).getHexString(),'#'+f.getHexString(),f)}
};
const hud=()=>{const p=state==='mal'||state==='slut'?place:1+cars.filter(a=>a.d>me.d).length;return{tid:Math.ceil(time),plats:p,turbo,kvar:Math.max(0,Math.min(1,me.d/L))}};
return{MOMENT,start,step,get turbo(){return turbo},get tOn(){return tOn},draw,hud,useTurbo,get me(){return me},get cars(){return cars},get state(){return state},get off(){return off},X,slope,set time(v){time=v}}};
