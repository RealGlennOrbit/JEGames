// Portalspelet
{
const $=s=>document.querySelector(s),T=THREE;
// Lätt att ändra:
const REGLER={liv:10,klossar:10,flygtid:5,superkraft:20,fart:5.2,zombieFart:2.1};

let R,soft=false,Q='fin';
try{if(/soft/.test(location.hash))throw 0;R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));try{if(localStorage.getItem('portalspelet-grafik')==='snabb')Q='snabb'}catch(e){}}catch(e){R=new SoftRenderer();soft=true;Q='soft'}
$('#view').append(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.5,80),hemi=new T.HemisphereLight(0xffffff,0xb59ad0,.75),sun=new T.DirectionalLight(0xfff1d0,.65),SOL=new T.Vector3(-.52,.78,.35).normalize();
scene.add(hemi,sun,sun.target);
{const c=sun.shadow.camera;c.left=-17;c.right=17;c.top=17;c.bottom=-17;c.near=1;c.far=70;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=2.5}
const quality=q=>{Q=q;FIG.use(q);if(!soft){const f=q==='fin';R.outputEncoding=f?T.sRGBEncoding:T.LinearEncoding;R.shadowMap.enabled=f;R.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=f}};
quality(Q);
let far=1;const size=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;far=w<h?1.3:1;cam.updateProjectionMatrix()};addEventListener('resize',size);size();

// ---------- Sparat och utseende ----------
const OPT={color:{t:'Klädfärg',sw:1,v:[['#f47b20','Orange'],['#d92f3a','Röd'],['#2f6fe0','Blå'],['#7a3fc4','Lila'],['#3a3f4c','Svart'],['#f2f2f2','Vit']]},
 skin:{t:'Hudfärg',sw:1,v:[['#f6cfae','Ljus'],['#d99f70','Mellan'],['#a66a41','Brun'],['#6b4128','Mörkbrun']]},
 hat:{t:'På huvudet',v:[['huva','Ninjahuva'],['hjalm','Hjälm'],['har','Bara hår']]}};
const WEP=[['svard','Svärd'],['bage','Pilbåge'],['hammare','Hammare']];
let look={color:'#f47b20',skin:'#f6cfae',hat:'huva'},boots=false,puffs=0,nRatt=0,vid='jul',S=null,lopp={klar:false,bast:0,plats:0},track=null,back='play',P=null,pos=null;
const tom=SPARA.tom,SP={};ORDNING.forEach(k=>SP[k]=tom());const NV=()=>NIVAER[P?P.niva:'latt'];
// allt sparas på den spelare som är vald
const save=()=>{if(!P)return;if(mode==='play'&&zon===ZJ&&H.y<.1&&!blocked(H.x,H.z,0,.32)&&!inLava(H.x,H.z,.5))pos={vid,x:+H.x.toFixed(1),z:+H.z.toFixed(1),hp:H.hp};
 Object.assign(P,{look:{...look},boots,puffs,right:nRatt,vid,lopp,SP,pos});SPARA.skriv()};
const taIn=p=>{P=p;look={...p.look};boots=p.boots;puffs=p.puffs;nRatt=p.right;vid=p.vid;lopp=p.lopp;pos=p.pos;for(const k of ORDNING)SP[k]=p.SP[k];load(vid)};

// ---------- Ljud ----------
let AC,snd=true;
const tone=(f,d=.12,at=0,type='square',v=.05)=>{if(!snd||!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)};
const tune=(...n)=>n.forEach((f,i)=>tone(f,.18,i*.09,'triangle',.12));

// ---------- Världen ----------
let benS=[],solids=[],things=[],chests=[],trees=[],granar=[],foes=[],pads=[],frame=[],W3=null,V=null,SITE={x:0,z:0},ghost,swirl,PA,PB,star,nisse,amb,ringar=[];
const solid=(x,z,hx,hz,h,y=0)=>{const s={x,z,hx,hz,h,y,on:true};solids.push(s);return s};
let cache={};const proto=(n,a=[])=>{const k=n+JSON.stringify(a);return cache[k]||(cache[k]=(FIG[n]||FIG.FI[n])(...a))};
const mk=(n,a)=>{const p=proto(n,a),m=new T.Mesh(p.geometry,p.material);m.castShadow=m.receiveShadow=true;return m};
const put=(m,x,z,y=0,ry=0,st=true)=>{m.position.set(x,y,z);m.rotation.y=ry;m.userData.st=st;W3.add(m);return m};
// mjukt sken runt saker som lyser
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'rgba(255,255,255,.9)');a.addColorStop(.3,'rgba(255,255,255,.35)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const glow=(x,y,z,c,s,par)=>{if(Q!=='fin')return null;const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:FIG.col(c),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false,opacity:.75}));m.position.set(x,y+(par?0:s*.32),z+(par?0:s*.34));m.scale.set(s,s,1);(par||W3).add(m);return m};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const ZJ={x:0,z:0,hx:27,hz:22},ZH={x:100,z:0,hx:8,hz:7};let zon=ZJ;
const onIce=(x,z)=>V.is&&Math.abs(x-V.is[0])<V.is[2]&&Math.abs(z-V.is[1])<V.is[3];
const inLava=(x,z,m=0)=>(V.lava||[]).find(l=>Math.hypot(x-l[0],z-l[1])<l[2]+m);
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const mix=(a,b,t)=>a.lerp(b,Math.max(0,Math.min(1,t)));
const roadD=(x,z)=>V.vagar?Math.min(...V.vagar.z.map(v=>Math.abs(z-v)),...V.vagar.x.map(v=>Math.abs(x-v)))-V.vagar.b:segD(x,z,V.start,V.plats)-1.3;
// marken: mjuka färger med inbakade skuggor
const ground=(x0,x1,z0,z1,main)=>{const C=c=>FIG.col(c),A=C(V.mark[0]),B=C(V.mark[1]),P=C(V.stig),W=new T.Color(1,1,1),k=new T.Color();
 const shade=(x,z)=>{let d=1;if(!main)return d;for(const s of solids){if(!s.on||s.y>0||s.x>50||s.tmp)continue;const ex=Math.max(0,Math.abs(x-s.x)-s.hx),ez=Math.max(0,Math.abs(z-s.z)-s.hz),e=ex*ex+ez*ez;if(e<5)d=Math.min(d,1-.3*Math.exp(-e*1.1));
   if(Q!=='fin')for(let t=.5;t<s.h&&t<5;t+=.8){const px=x+SOL.x/SOL.y*t,pz=z+SOL.z/SOL.y*t;if(Math.abs(px-s.x)<s.hx+.3&&Math.abs(pz-s.z)<s.hz+.3){d=Math.min(d,.68);break}}}return d};
 const color=(x,z)=>{const n=Math.sin(x*.55+Math.sin(z*.4)*1.7)*Math.sin(z*.47+Math.cos(x*.3)*1.4);k.copy(A);mix(k,B,n*.5+.5);
  if(main){mix(k,P,1-roadD(x,z)/.9);
   if(V.is){const e=Math.min(V.is[2]-Math.abs(x-V.is[0]),V.is[3]-Math.abs(z-V.is[1]));mix(k,C('#8fd6f2'),e/.8+.2)}
   for(const l of V.lava||[]){const e=Math.hypot(x-l[0],z-l[1])-l[2];mix(k,C('#5a3a2c'),1.4-e/1);mix(k,C('#ff7a1a'),.5-e/.8);mix(k,C('#ffd23f'),-.4-e/1.6)}
   for(const l of V.kratrar||[]){const e=Math.hypot(x-l[0],z-l[1])/l[2];if(e<1.4)mix(k,e<1?C('#5f557f'):W,e<1?.65-e*.35:.35*(1.4-e)/.4)}}
  const hot=main&&inLava(x,z);const s=hot?1:shade(x,z);k.multiplyScalar(LINJ(s));return k};
 const N=Q==='soft'?1:.5;
 for(let X=x0;X<x1;X+=14)for(let Z=z0;Z<z1;Z+=12){const w=Math.min(14,x1-X),d=Math.min(12,z1-Z),nx=w/N,nz=d/N,p=[],n=[],c=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X+i*N,z=Z+j*N,q=color(x,z);p.push(x,0,z);n.push(0,1,0);c.push(q.r,q.g,q.b);if(i<nx&&j<nz){const a=j*(nx+1)+i,b=a+1,e=a+nx+1;I.push(a,e,b,b,e,e+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);const m=new T.Mesh(g,FIG.VC);m.receiveShadow=true;m.userData.st=true;W3.add(m)}
 const e=new T.Group();for(let x=x0;x<x1;x+=4)for(const[y,h,dz]of[[-.45,.9,.2],[-1.8,1.8,.5]])FIG.box(e,3.96,h,1,y<-1?V.kant:V.mark[1],x+2,y,z1-dz);const m=FIG.bake(e);m.userData.st=true;W3.add(m)};
const LINJ=s=>Q==='fin'?Math.pow(s,2.2):s;
const mkPortal=(x,z,y)=>{const g=new T.Group();[-1,1].forEach(s=>FIG.box(g,.5,2.4,.5,'#5b4a8a',s*1.15,1.2,0));FIG.box(g,2.9,.5,.5,'#5b4a8a',0,2.5,0);const b=FIG.bake(g);b.castShadow=true;put(b,x,z,y);const r=put(mk('ring'),x,z,y+1.25,0,false);r.scale.setScalar(.75);glow(x,y+1.3,z+.2,'#a884ff',4);return{x,z,y,r}};
const thing=o=>{o.max=o.hp;o.shake=0;o.s.tmp=true;things.push(o);if(Q!=='fin')shadow(o.k==='kloss'?1.1:.9,o);return o};

const rensa=()=>{
 if(W3){scene.remove(W3);W3.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 W3=new T.Group();scene.add(W3);solids=[];things=[];chests=[];trees=[];granar=[];foes=[];pads=[];frame=[];arrows.length=0;shots.forEach(s=>{s.t=0;s.m.visible=false});ringar.forEach(r=>{r.t=0;r.m.visible=false});parts.forEach(p=>{p.t=0;p.m.visible=false})};
const skugga=n=>{const c=sun.shadow.camera;c.left=c.bottom=-n;c.right=c.top=n;c.updateProjectionMatrix()};
const ljusSatt=(l,d,n,fa)=>{const f=Q==='fin';hemi.color.copy(FIG.col(l[0]));hemi.groundColor.copy(FIG.col(l[1]));hemi.intensity=f?.6:.72;sun.color.copy(FIG.col(l[2]));sun.intensity=f?.78:.5;scene.fog=new T.Fog(FIG.col(d).getHex(),n,fa);
 if(soft){const a=(c,k)=>{c=new T.Color(c);return[c.r*k,c.g*k,c.b*k]};Object.assign(R.L,{sky:a(l[0],.74),gnd:a(l[1],.74),sun:a(l[2],.42),dir:SOL.toArray(),fog:a(d,255),near:n,far:fa})}};
// kollar att allt viktigt går att nå till fots, och tar bort träd som stänger vägen
const oppna=()=>{for(let n=0;n<8;n++){const N=.4,seen=new Set(),q=[[V.start[0],V.start[1]]],pts=[],key=(x,z)=>Math.round((x-V.start[0])/N)*1000+Math.round((z-V.start[1])/N);seen.add(key(...q[0]));
  while(q.length){const[x,z]=q.pop();pts.push([x,z]);for(const[a,b]of[[N,0],[-N,0],[0,N],[0,-N]]){const X=x+a,Z=z+b,k=key(X,Z);if(Math.abs(X)>26.6||Math.abs(Z)>21.6||seen.has(k)||inLava(X,Z)||blocked(X,Z,0,.52))continue;seen.add(k);q.push([X,Z])}}
  const bad=[...things,...chests.filter(c=>c.y<1&&c.x<50),...trees].filter(o=>!pts.some(p=>Math.hypot(p[0]-o.x,p[1]-o.z)<1.45));if(!bad.length)return;
  granar=granar.filter(g=>{if(g.so&&bad.some(o=>Math.hypot(o.x-g.x,o.z-g.z)<2.6+n)){g.so.on=false;W3.remove(g.m);return false}return true})}};
// bygger upp vald värld
const load=id=>{
 vid=id;V=VARLDAR[id];S=SP[id];zon=ZJ;seed=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0x3fffffff||7;
 rensa();track=null;back='play';cam.fov=40;cam.far=80;cam.updateProjectionMatrix();skugga(17);
 document.body.style.background=`linear-gradient(${V.himmel[0]},${V.himmel[1]})`;
 ljusSatt(V.ljus,V.dimma,21,52);
 SITE={x:V.plats[0],z:V.plats[1]};
 const b={put:(n,x,z,o={})=>{const m=put(mk(n,o.args),x,z,o.y||0,o.ry||0);m.scale.setScalar(o.s||1);return m},solid,glow,
  lykta:(x,z,c)=>{b.put('lykta',x,z,{args:[c]});solid(x,z,.15,.15,2.5);glow(x,2.35,z+.3,c,2.6)},
  studs:(x,z,c)=>{b.put('studs',x,z,{args:[c]});pads.push({x,z})},
  klippa:(x,z,hx,hz,h,c,top)=>{const g=new T.Group(),n=Math.round(hx),m=Math.round(hz);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=new T.Color(c).multiplyScalar(.93+rnd()*.14);FIG.box(g,hx*2/n+.02,h-.3,hz*2/m+.02,'#'+k.getHexString(),-hx+hx/n*(2*i+1),(h-.3)/2,-hz+hz/m*(2*j+1))}FIG.box(g,hx*2+.3,.4,hz*2+.3,top,0,h-.2,0);const q=FIG.bake(g);q.castShadow=q.receiveShadow=true;put(q,x,z);solid(x,z,hx,hz,h)}};
 V.bygg(b);
 // portalplatsen
 {const g=new T.Group();FIG.box(g,6.6,.2,2,'#8790b0',0,.1,0);FIG.box(g,6.1,.1,1.5,'#c3cae2',0,.22,0);const m=FIG.bake(g);m.receiveShadow=true;put(m,SITE.x,SITE.z);
  RITNINGAR[id].forEach((rad,j)=>[...rad].forEach((k,i)=>{if(k==='.')return;const q=put(mk('kloss',[k]),SITE.x+i-2.5,SITE.z,.22+4-j);q.scale.setScalar(.98);q.visible=false;frame.push(q)}));frame.reverse();
  const h=new T.Group();for(const x of[-1.3,1.3])FIG.box(h,.16,2.6,.16,'#8a5a2e',x,1.5,-.1);FIG.box(h,3.2,2,.14,'#e8f1ff',0,2.1,0);FIG.box(h,3,1.8,.14,'#2a62b8',0,2.1,.04);RITNINGAR[id].forEach((rad,j)=>[...rad].forEach((k,i)=>{if(k!=='.')FIG.box(h,.27,.27,.08,KLOSSAR[k][2],(i-2.5)*.32,2.1+(2-j)*.32,.13)}));ghost=put(FIG.bake(h),SITE.x,SITE.z);
  swirl=put(mk('ring'),SITE.x,SITE.z,1.8,0,false);swirl.scale.setScalar(1.15);swirl.visible=false;const l=glow(0,0,.3,'#a884ff',5,swirl);
  const hal=[4,3,2,1,0].findIndex(j=>RITNINGAR[id][j][2]!=='.');swirl.position.y=.22+hal/2;swirl.scale.setScalar(hal>2?1.15:.85);
  benS=[-1.5,1.5,...(RITNINGAR[id][4][0]!=='.'?[-2.5,2.5]:[])].map(x=>solid(SITE.x+x,SITE.z,.5,.5,Math.abs(x)>2?1.2:4));benS.forEach(b=>b.on=false)}
 PA=mkPortal(...[V.portal[0],V.portal[1],V.portal[2]]);PB=mkPortal(100,-5,0);star=put(mk('stjarna'),100,1,1.4,0,false);glow(0,0,.2,'#ffd23f',3,star);
 // leta upp lediga platser
 const taken=[{x:V.start[0],z:V.start[1],r:3},{x:SITE.x,z:SITE.z,r:4.2},{x:V.hjalp[0],z:V.hjalp[1],r:1.6},...pads.map(p=>({...p,r:2}))];
 const spot=(m,o={})=>{for(let i=0;i<900;i++){if(i&&i%250===0)m*=.75;const x=-25+rnd()*50,z=-20+rnd()*40;
   if(taken.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+m)||solids.some(s=>Math.abs(x-s.x)<s.hx+Math.min(m,1.7)&&Math.abs(z-s.z)<s.hz+Math.min(m,1.7))||inLava(x,z,1.6)||(o.far&&Math.hypot(x-V.start[0],z-V.start[1])<o.far)||(o.off&&(roadD(x,z)<.9||onIce(x,z))))continue;
   const p={x,z,r:o.r||.6};if(!o.free)taken.push(p);return[x,z]}return null};
 const list=(a,n,m,o)=>Array.isArray(a)?a.map(p=>{taken.push({x:p[0],z:p[1],r:.8});return p}):Array.from({length:n},()=>spot(m,o)).filter(Boolean);
 const kl=list(V.klossar,10,4.6),ch=V.kistor||[[V.start[0]+(V.start[0]>10?-5:5),V.start[1]-4.5,0],[...spot(3.5,{far:15}),0],[...spot(3.5,{far:15}),0],V.kistaHog,[...spot(3.5,{far:15}),0]];ch.forEach(c=>taken.push({x:c[0],z:c[1],r:1}));
 const lt=list(V.livtrad,2,3.4,{far:7,r:1.4});
 kl.forEach(([x,z],i)=>{const m=put(mk('kloss',[RITNINGAR[id].join('').replace(/\./g,'')[i]]),x,z,0,0,false);const gl=glow(x,.6,z,'#8f6bff',2.8);thing({gl,k:'kloss',id:i,x,z,hp:3,m,s:solid(x,z,.5,.5,1.05)})});
 [...ch,[103,2,0]].forEach(([x,z,y],i)=>chests.push({id:i,x,z,y,gift:['boots','liv','super','super','liv','super'][i],open:false,m:put(mk('kista',[false]),x,z,y),s:solid(x,z,.6,.42,y+.75,y)}));
 lt.forEach(([x,z])=>{put(mk('livtrad'),x,z);solid(x,z,.4,.4,3);const f=[[-.9,1.85,1.05],[0,2.2,1.05],[.9,1.9,1.05]].map(([a,b,c])=>put(mk('frukt'),x+a,z+c,b));trees.push({x,z,f,n:3,t:0})});
 nisse=put(id==='jul'?mk('nisse'):mk('hjalpare',[id]),V.hjalp[0],V.hjalp[1],0,0,false);nisse.scale.setScalar(.6);solid(V.hjalp[0],V.hjalp[1],.35,.35,1.4);
 for(let i=0;i<13;i++){const h=V.hugg[i%V.hugg.length],p=spot(1.5);if(p)thing({k:h[0],x:p[0],z:p[1],hp:h[2],m:put(mk(h[0],h[1]),p[0],p[1],0,rnd()*.8-.4,false),s:solid(p[0],p[1],.42,.42,h[0]==='snogubbe'?2:.8)})}
 for(const[n,a,count,soft0]of V.skog)for(let i=0;i<count;i++){const p=spot(1.35,{off:1});if(!p)continue;const s=.85+rnd()*.35,m=put(mk(n,a),p[0],p[1],0,rnd()*6);m.scale.setScalar(s);const so=soft0?null:solid(p[0],p[1],.35,.35,2.4);granar.push({x:p[0],z:p[1],m,s,q:1,so})}
 oppna();
 // fiender
 list(V.zombier,V.zombier,2,{far:8,free:1}).forEach(p=>mkF('zombie',...p));list(V.skold,V.skold,2,{far:13,free:1}).forEach(p=>mkF('skold',...p));
 if(V.special.length)list(0,V.special[1],3,{far:10}).forEach(p=>mkF(V.special[0],...p));
 ground(-28,28,-24,24,true);ground(90,110,-8,8,false);
 for(const l of V.lava||[])glow(l[0],.5,l[1],'#ff7a1a',l[2]*3.2);
 // svävande partiklar: snö, gnistor eller stjärndamm
 amb=null;if(V.partikel){const g=new T.Group();for(let i=0;i<60;i++){const x=rnd()*28-14,y=rnd()*9,z=rnd()*26-15,s=.05+rnd()*.05;for(const k of[0,9])FIG.box(g,s,s,s,V.partikel,x,y+k,z)}amb=FIG.bake(g);amb.material=PM;W3.add(amb)}
 // återställ sparat
 S.cr.forEach(i=>{const o=things.find(t=>t.k==='kloss'&&t.id===i);if(o){o.gone=true;o.m.visible=false;o.s.on=false;for(const k of['sd','gl'])if(o[k])o[k].visible=false}});S.ch.forEach(i=>chests[i]&&openChest(chests[i],true));
 if(S.placed>=REGLER.klossar){frame.forEach(f=>f.visible=true);openPortal()}star.visible=!S.star;
 Object.assign(H,{x:V.start[0],z:V.start[1],y:0,vx:0,vz:0,vy:0,a:0,hp:REGLER.liv,inv:0,sup:0,fuel:1});C.x=H.x;C.y=0;C.z=H.z;dress();hud()};

// ---------- Figurer ----------
const shadowG=new T.CircleGeometry(.55,10),shadowM=new T.MeshBasicMaterial({color:'#4a3f78',transparent:true,opacity:.25,depthWrite:false});
const PM=new T.MeshBasicMaterial({vertexColors:true});
const shadow=(s,o)=>{const m=new T.Mesh(shadowG,shadowM);m.rotation.x=-Math.PI/2;m.scale.setScalar(s);if(o){m.position.set(o.x,.03,o.z);o.sd=m}W3.add(m);m.visible=Q!=='fin';return m};
const TILT=-Math.atan2(10,10.5),bm={},bmat=c=>bm[c]||(bm[c]=new T.MeshBasicMaterial({color:FIG.col(c),fog:false})),plane=(g,c,w,h,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),bmat(c));m.position.set(x,0,z);g.add(m);return m};
const C={x:0,y:0,z:17};
// hjälparen växlar mellan tips om världen och ledtrådar till nästa kloss
const tips=()=>{const namn=V.hjalpText[0].split(':')[0],l=[...V.hjalpText];if(S.cr.length>=REGLER.klossar)return namn+': Du har alla klossar! Gå till den blå ritningen och bygg portalen.';
 if(P.niva!=='svar'){const o=things.filter(o=>o.k==='kloss'&&!o.gone).sort((a,b)=>dist(a,H)-dist(b,H))[0];if(o){const dx=o.x-H.x,dz=o.z-H.z,v=Math.abs(dx)>Math.abs(dz)*2?'':dz<0?'uppåt':'nedåt',h=Math.abs(dz)>Math.abs(dx)*2?'':dx<0?'åt vänster':'åt höger';l.unshift(`${namn}: Jag såg en portalkloss ${[v,h].filter(Boolean).join(' och ')}!`)}}
 V.hjalpI=((V.hjalpI===undefined?-1:V.hjalpI)+1)%l.length;return l[V.hjalpI]};
const mkBar=(w,n)=>{const g=new T.Group();g.rotation.x=TILT;plane(g,FIG.DARK,w+.1,.24,0,0);g.seg=[];if(n)for(let i=0;i<n;i++)g.seg.push(plane(g,'#ff3d55',w/n-.03,.15,-w/2+w/n*(i+.5),.02));else{plane(g,'#ffffff',w,.15,0,.01);g.fill=plane(g,'#ff3d55',w,.15,0,.02);g.w=w}(W3||scene).add(g);return g};
const HS=.62;
const H={x:0,z:17,y:0,vy:0,vx:0,vz:0,a:0,hp:REGLER.liv,inv:0,fuel:1,sup:0,wep:'svard',atk:0,cd:0,hit:true,walk:0,bar:mkBar(1.5,REGLER.liv),sh:null,g:null};
const flame=(()=>{const g=new T.Group();for(const x of[-.22,.22]){const c=new T.Mesh(new T.CylinderGeometry(.17,0,.7,6),bmat('#ff7a1a'));c.position.set(x,-.35,0);g.add(c);const d=new T.Mesh(new T.CylinderGeometry(.1,0,.4,5),bmat('#ffe45c'));d.position.set(x,-.2,.12);g.add(d)}return g})();
const dress=()=>{if(H.g){scene.remove(H.g);H.g.remove(flame);H.g.traverse(o=>o.geometry&&o.geometry.dispose())}H.g=FIG.hero({...look,weapon:H.wep,boots:boots?'raket':'vanliga'});H.g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});H.g.scale.setScalar(HS);H.g.add(flame);scene.add(H.g);if(!H.sh||H.sh.parent!==W3)H.sh=shadow(.9)};
const mkPil=()=>{if(!cache.pil){const g=new T.Group();FIG.box(g,.07,.07,.9,'#d9a441',0,0,0);FIG.box(g,.16,.16,.2,'#56627a',0,0,.5);FIG.box(g,.22,.03,.25,'#ff3d55',0,0,-.4);cache.pil=FIG.bake(g)}return new T.Mesh(cache.pil.geometry,cache.pil.material)};
const arrows=[];
const guide=(()=>{const g=new T.Group(),c=new T.Mesh(new T.ConeGeometry(.2,.5,4),bmat('#ff5a3c'));c.rotation.x=Math.PI/2;g.add(c);scene.add(g);return g})();

// ---------- Fiender ----------
const FT={zombie:{s:.5,hp:3,r:.35,sh:.9,bw:.8,h:1.65},skold:{s:.78,hp:6,r:.5,sh:1.4,bw:1.3,h:2.3},drake:{s:.72,hp:6,r:.55,sh:1.4,bw:1.2,h:2.5,fly:.45},robot:{s:.72,hp:5,r:.5,sh:1.2,bw:1.1,h:2.2},ufo:{s:.75,hp:4,r:.5,sh:1.2,bw:1,h:2,fly:.75},dino:{s:.72,hp:7,r:.6,sh:1.6,bw:1.2,h:2}};
const mkF=(k,x,z)=>{const t=FT[k],p=proto(k==='zombie'?'zombie':k==='skold'?'zombie':k,k==='zombie'?[false]:k==='skold'?[true]:[]),g=FIG.copy(p);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});g.scale.setScalar(t.s);W3.add(g);
 foes.push({k,...t,f:t,hx:x,hz:z,x,z,y:t.fly||0,a:rnd()*6,shield:k==='skold'?2:0,hp:Math.max(2,Math.round(t.hp*NV().liv)),max:Math.max(2,Math.round(t.hp*NV().liv)),g,bar:mkBar(t.bw),sd:shadow(t.sh),t:0,cd:1+rnd()*2,kx:0,kz:0,dead:0,wx:x,wz:z,st:'',sT:0,w:rnd()*6})};
// skott: eld och ljusbollar
const shots=[],sg=new T.SphereGeometry(.5,8,6);for(let i=0;i<36;i++){const m=new T.Mesh(sg,bmat('#ff7a1a'));m.visible=false;scene.add(m);shots.push({m,t:0})}let si=0;
const shoot=(x,y,z,a,v,t,s,c,grow=0)=>{const o=shots[si++%shots.length];Object.assign(o,{x,y,z,vx:Math.sin(a)*v,vz:Math.cos(a)*v,t,l:t,s,grow});o.m.material=bmat(c);o.m.visible=true;o.m.position.set(x,y,z)};
for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(1,.09,5,26),bmat('#ffe45c'));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);ringar.push({m,t:0})}
const ring=(x,z)=>{const r=ringar.find(r=>r.t<=0)||ringar[0];r.t=.45;r.m.position.set(x,.2,z);r.m.visible=true};

const parts=[],pg=new T.BoxGeometry(1,1,1);
for(let i=0;i<44;i++){const m=new T.Mesh(pg,bmat('#ffffff'));m.visible=false;scene.add(m);parts.push({m,t:0})}
let pi=0;const puff=(x,y,z,cols,n=10,sp=2.2)=>{for(let i=0;i<n;i++){const p=parts[pi++%parts.length],a=Math.random()*6.28;p.t=p.l=.5+Math.random()*.4;p.s=.2+Math.random()*.3;p.vx=Math.cos(a)*sp*Math.random();p.vz=Math.sin(a)*sp*Math.random();p.vy=1+Math.random()*2;p.m.material=bmat(cols[i%cols.length]);p.m.position.set(x,y,z);p.m.visible=true}};
const SMOKE=['#ffffff','#e3e0ee','#c9c4dc','#b8e2a0'];

// ---------- Text och dialoger ----------
let msgT=0;const say=(t,s=3)=>{const m=$('#msg');m.textContent=t;m.style.opacity=1;msgT=s};
let mode='menu',deck=[];
const nextQ=()=>{if(!deck.length)deck=FRAGOR[SASONG].map((q,i)=>i).sort(()=>Math.random()-.5);return FRAGOR[SASONG][deck.pop()]};
const dialog=(intro,title,btns,ljus)=>{mode='ask';$('#ask').className=ljus?'ljus':'';sx=sz=0;keys.clear();fly=false;$('#ask').hidden=false;$('#ask .intro').textContent=intro;$('#ask h2').textContent=title;$('#ask .res').textContent='';const o=$('#opts');o.textContent='';
 btns.forEach(([t,f],i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>f(b);o.append(b);if(!i)b.focus({preventScroll:true})})};
const close=()=>{$('#ask').hidden=true;mode=back;if(document.activeElement)document.activeElement.blur()};
const ask=(intro,done)=>{const q=nextQ(),right=q[1],alt=q.slice(1).sort(()=>Math.random()-.5);let locked=false;
 dialog(intro,q[0],alt.map(t=>[t,b=>{if(locked)return;locked=true;const ok=t===right;b.className=ok?'ok':'no';if(!ok)[...$('#opts').children].forEach(x=>{if(x.textContent===right)x.className='ok'});
  $('#ask .res').textContent=ok?'Rätt! Bra jobbat!':`Nästan! Rätt svar är ${right}. Du får en ny fråga.`;ok?tune(523,659,784):tone(180,.3,0,'triangle',.1);if(ok)nRatt++;
  setTimeout(()=>{if(ok){close();done()}else ask(intro,done)},ok?1000:2600)}]))};

const hud=()=>{const left=REGLER.klossar-S.cr.length;
 $('#goal').textContent=S.placed>=REGLER.klossar?'Portalen är öppen. Gå in!':left>0?`Portalklossar: ${S.cr.length} av ${REGLER.klossar}`:'Gå till portalplatsen och bygg!';
 $('#wep').innerHTML=WEP.map(([k,n],i)=>`<button data-w="${k}" aria-pressed="${H.wep===k}">${i+1} ${n}</button>`).join('');$('#tFly').textContent=boots?'Flyg':'Hopp'};
const setWep=k=>{H.wep=k;H.atk=0;dress();hud()};
$('#wep').addEventListener('click',e=>{const b=e.target.closest('button');if(b){setWep(b.dataset.w);document.activeElement.blur()}});

// ---------- Regler ----------
const blocked=(x,z,y,r)=>solids.some(s=>s.on&&y<s.h-.35&&y+1.3>s.y&&Math.abs(x-s.x)<s.hx+r&&Math.abs(z-s.z)<s.hz+r);
const floorAt=(x,z,y,r)=>solids.reduce((f,s)=>s.on&&s.h<=y+.36&&s.h>f&&Math.abs(x-s.x)<s.hx+r&&Math.abs(z-s.z)<s.hz+r?s.h:f,0);
const move=(o,dx,dz,r,Z)=>{const cx=v=>Math.max(Z.x-Z.hx+r,Math.min(Z.x+Z.hx-r,v)),cz=v=>Math.max(Z.z-Z.hz+r,Math.min(Z.z+Z.hz-r,v));
 const stuck=blocked(o.x,o.z,o.y||0,r);let nx=cx(o.x+dx),nz=cz(o.z+dz),ok=true;if(stuck||!blocked(nx,o.z,o.y||0,r))o.x=nx;else ok=false;if(stuck||!blocked(o.x,nz,o.y||0,r))o.z=nz;else ok=false;return ok};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const dmg=()=>(H.wep==='hammare'?2:1)*(H.sup>0?3:1);

const breakThing=(o,n)=>{if(o.gone)return;o.hp-=n;o.shake=.25;tone(o.k==='kloss'?700:320,.07);if(o.hp>0){puff(o.x,1,o.z,o.k==='kloss'?['#37e6d4','#c9b5ff']:['#ffffff'],3);return}
 o.gone=true;o.m.visible=false;o.s.on=false;if(o.sd)o.sd.visible=false;if(o.gl)o.gl.visible=false;
 if(o.k==='kloss'){S.cr.push(o.id);puff(o.x,.8,o.z,['#37e6d4','#7a4ff0','#c9b5ff'],12,3);tune(660,880);const left=REGLER.klossar-S.cr.length;say(left>0?`Portalkloss! ${left} kvar.`:'Du har alla klossar! Gå till portalplatsen.');save();hud()}
 else{puff(o.x,.8,o.z,({snogubbe:['#ffffff','#dff1fb'],kittel:['#8ee06a','#c4f5a8','#3a3f4c'],lada:['#c98a4b','#a8642f'],brandpost:['#58c4ea','#bfe9ff'],agg:['#fff3d8','#58b7c9'],ben:['#f4ecd8']})[o.k]||['#ffd23f','#ff3d55','#58c4ea'],10);if(H.hp<REGLER.liv&&Math.random()<.6){H.hp++;say('Ett extra liv!',1.5);tune(784,988)}}};
const hitZ=(z,n,fx,fz,wep)=>{if(z.dead)return;const d=Math.hypot(fx-z.x,fz-z.z)||1,front=(Math.sin(z.a)*(fx-z.x)+Math.cos(z.a)*(fz-z.z))/d>.1;
 if(z.shield>0&&front){if(wep==='hammare'||H.sup>0){z.shield-=H.sup>0?2:1;tone(140,.15);if(z.shield<=0){z.g.parts.shield.visible=false;puff(z.x,1,z.z,['#e8a13a','#d92f3a','#6b3f22'],10,3);say('Skölden gick sönder!')}else say('Skölden sprack! En gång till!')}
  else{tone(900,.06);puff((z.x+fx)/2,1,(z.z+fz)/2,['#ffd23f'],3);say('Klong! Skölden tar emot. Prova hammaren eller smyg bakom!')}
  z.kx=(z.x-fx)/d*2;z.kz=(z.z-fz)/d*2;return}
 z.hp-=n;z.kx=(z.x-fx)/d*6;z.kz=(z.z-fz)/d*6;tone(260,.08);
 if(z.hp<=0){z.dead=z.k==='zombie'?40:1e9;z.st='';z.y=z.fly||0;z.g.visible=z.bar.visible=z.sd.visible=false;puff(z.x,.9,z.z,SMOKE,18,2.8);tone(220,.1);tone(150,.25,.08,'sine',.15);puffs++;save()}else puff(z.x,1,z.z,SMOKE,3)};
const hurt=(fx,fz)=>{if(H.inv>0||mode!=='play')return;H.hp--;H.inv=1.4;const d=Math.hypot(H.x-fx,H.z-fz)||1;H.vx=(H.x-fx)/d*9;H.vz=(H.z-fz)/d*9;tone(160,.2,0,'sawtooth',.06);
 if(H.hp<=0)ask('Oj, liven tog slut! Svara rätt så får du nya liv.',()=>{H.hp=REGLER.liv;H.inv=3;say('Full fart igen! Du har 10 liv.')});else if(H.hp===3)say('Akta, bara 3 liv kvar! Plocka frukt från ett livträd.')};

const targets=r=>[...foes.filter(z=>!z.dead&&zon===ZJ).map(z=>({o:z,z:1,d:dist(z,H)-z.r*.7})),...things.filter(o=>!o.gone).map(o=>({o,z:0,d:dist(o,H)-.3}))].filter(t=>t.d<r&&H.y<2.5).sort((a,b)=>(b.z-a.z)||a.d-b.d);
const attack=()=>{if(mode!=='play'||H.cd>0)return;H.atk=.3;H.hit=false;H.cd=H.wep==='hammare'?.6:H.wep==='bage'?.5:.34;
 // hjälp till att sikta på det närmaste
 const t=targets(H.wep==='bage'?9:2).filter(t=>H.wep!=='bage'||Math.cos(Math.atan2(t.o.x-H.x,t.o.z-H.z)-H.a)>.3||t.d<3)[0];if(t)H.a=Math.atan2(t.o.x-H.x,t.o.z-H.z);tone(420,.05,0,'triangle',.06)};
const strike=()=>{H.hit=true;if(H.wep==='bage'){const m=mkPil();m.rotation.y=H.a;m.position.set(H.x,H.y+.8,H.z);W3.add(m);arrows.push({m,x:H.x,z:H.z,a:H.a,t:.8});return}
 targets(1.75).forEach(t=>{const a=Math.atan2(t.o.x-H.x,t.o.z-H.z);if(Math.cos(a-H.a)>.25)t.z?hitZ(t.o,dmg(),H.x,H.z,H.wep):breakThing(t.o,H.wep==='hammare'?3:dmg())})};

// saker man använder med E
const usable=()=>{const c=chests.find(c=>!c.open&&dist(c,H)<1.7&&Math.abs(c.y-H.y)<1.2);if(c)return{t:'Öppna kistan',f:()=>ask('Svara rätt så öppnas kistan!',()=>openChest(c))};
 const tr=trees.find(t=>t.n>0&&dist(t,H)<2.3);if(tr)return{t:'Plocka frukt',f:()=>{tr.n--;tr.t=25;H.hp=REGLER.liv;puff(tr.x,1.8,tr.z+1,['#ff3d55','#74d05f'],8);tune(523,784,1047);say('Mums! Fullt liv.')}};
 if(Math.hypot(H.x-SITE.x,H.z-SITE.z)<3.4&&S.placed<REGLER.klossar&&!reser)return{t:S.cr.length>=REGLER.klossar?'Bygg portalen':'Titta på ritningen',f:()=>{mode='ask';sx=sz=0;keys.clear();fly=false;bord.oppna(vid,S.bygg,S.cr.length,P.niva)}}};
let reser=false;
const bord=RITBORD({tone:(f,d)=>tone(f,d,0,'triangle',.12),spara:b=>{S.bygg={...b};save()},stang:()=>{mode='play';if(document.activeElement)document.activeElement.blur()},klart:()=>{
 S.placed=REGLER.klossar;save();reser=true;const id=vid;frame.forEach((f,i)=>setTimeout(()=>{if(vid!==id)return;f.visible=true;puff(f.position.x,f.position.y+.5,SITE.z+.5,['#37e6d4','#c9b5ff','#ff8fc4'],4);tone(340+i*60,.15,0,'triangle',.12)},i*130));
 ghost.visible=false;setTimeout(()=>{reser=false;if(vid!==id)return;openPortal();say('Rätt byggt! Portalen är öppen. Gå in!',5);tune(523,659,784,1047);hud()},1500)}});
const openPortal=()=>{swirl.visible=true;ghost.visible=false;benS.forEach(b=>b.on=true)};
const openChest=(c,quiet)=>{c.open=true;c.m.geometry=proto('kista',[true]).geometry;c.m._w=null;if(quiet)return;S.ch.push(c.id);puff(c.x,c.y+1,c.z,['#ffd23f','#fff','#ff8fc4'],14,2.5);tune(659,784,988,1319);
 if(c.gift==='boots'&&boots){H.sup=REGLER.superkraft;say('SUPERKRAFT! Nu puffar fienderna bort mycket lättare.',4)}
 else if(c.gift==='boots'){boots=true;H.fuel=1;dress();say('RAKETSTÖVLAR! Håll in F för att flyga i 5 sekunder.',6)}
 if(c.gift==='liv'){H.hp=REGLER.liv;say('Fullt liv!')}
 if(c.gift==='super'){H.sup=REGLER.superkraft;say('SUPERKRAFT! Nu puffar zombierna bort mycket lättare.',4)}save();hud()};
const win=()=>{S.done=true;save();tune(523,659,784,1047,1319);const n=ORDNING.filter(k=>SP[k].done).length,next=ORDNING.find(k=>!SP[k].done);
 dialog(`${V.namn} är klar!`,n===5?'Superportalen är hel! Nu kan du rädda prinsessan!':`Du fick en del av superportalen! ${n} av 5.`,[...(next?[[`Res till ${VARLDAR[next].namn}`,()=>go(next)]]:[['Res till racerbanan!',()=>race(false)]]),['Stanna kvar här',()=>{H.z=SITE.z+3;H.vx=H.vz=0;close()}],['Välj värld',toMenu]]);
 $('#ask .res').textContent=`Du har puffat bort ${puffs} fiender och svarat rätt på ${nRatt} frågor. ${S.star?'Du hittade den hemliga stjärnan!':'Det finns en hemlig stjärna kvar här. Leta högt uppe!'}`};
const go=id=>{pos=null;load(id);save();close();say(`${V.namn}! Akta dig för ${V.fiende}.`,5);tune(400,600,900)};
const delar=()=>ORDNING.filter(k=>SP[k].done).length;
const race=tr=>{$('#menu').hidden=true;$('#hud').hidden=false;back='race';track=loppet;H.g.visible=H.bar.visible=guide.visible=false;msgT=.01;loppet.start(tr)};
const loppet=RACE({niva:()=>NV(),T,FIG,cam,mk,glow,puff,tone,tune,say,bmat,LINJ,save,rnd,shadow:s=>shadow(s),dialog:(...a)=>dialog(...a),ask:(...a)=>ask(...a),close:()=>close(),look:()=>look,W:()=>W3,parts:d=>partiklar(d),
 input:()=>{let x=sx,z=sz;keys.forEach(k=>{x+=DIR[k][0];z+=DIR[k][1]});if(fly)z=1;return{x:Math.max(-1,Math.min(1,x)),z}},
 nyVarld:(h,d,l,n,f)=>{rensa();seed=4711;amb=null;ljusSatt(l,d,n,f);skugga(30);c0(h);return W3},himmel:(a,b,f)=>{c0([a,b]);scene.fog.color.copy(f);if(Q==='fin')scene.fog.color.convertSRGBToLinear();if(soft)R.L.fog=[f.r*255,f.g*255,f.b*255]},
 ljus:(x,y,z)=>{sun.target.position.set(x,y,z);sun.position.copy(sun.target.position).addScaledVector(SOL,40)},
 klar:o=>{const tid=o.tot.toFixed(1).replace('.',','),rek=!lopp.bast||o.tot<lopp.bast;if(rek)lopp.bast=o.tot;if(!lopp.plats||o.place<lopp.plats)lopp.plats=o.place;if(!o.trana)lopp.klar=true;save();const med=['Guldmedalj!','Silvermedalj!','Bronsmedalj!'][o.place-1]||'Bra kört!';
  if(o.trana)dialog('Provkörningen är klar!',`${med} Plats ${o.place} av 5.`,[['Kör igen',o.again],['Välj värld',toMenu]]);else dialog('Du klarade hela äventyret!','Du räddade prinsessan!',[['Kör igen',o.again],['Välj värld',toMenu]]);
  const topp=SPARA.lista.filter(p=>p.lopp.bast).sort((a,b)=>a.lopp.bast-b.lopp.bast).slice(0,3).map(p=>`${p.namn} ${p.lopp.bast.toFixed(1).replace('.',',')}`);$('#ask .res').textContent=`${o.trana?'':'Prinsessan: Tack, vad modig du är! Nästa gång kör jag! '+med+` Du kom på plats ${o.place} av 5. `}Din tid: ${tid} sekunder.${rek?' Nytt rekord!':''}${o.trana?` Du har ${delar()} av 5 delar till superportalen. Hitta alla så kan du rädda prinsessan!`:''}${topp.length>1?` Bästa tiderna: ${topp.join(' · ')}`:''}`}});
const c0=h=>document.body.style.background=`linear-gradient(${h[0]},${h[1]} 60%)`;
const toMenu=()=>{save();$('#ask').hidden=true;$('#hud').hidden=true;$('#menu').hidden=false;mode='menu';load(vid);menu()};

// ---------- Styrning ----------
const keys=new Set();let fly=false,jumpQ=false,sx=0,sz=0;
const DIR={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
const pause=()=>{dialog('Paus','Så här spelar du',[['Fortsätt',close],['Välj värld',toMenu],['Spara och avsluta',()=>{toMenu();vem('Spelet är sparat. Välkommen tillbaka!')}]]);$('#ask .res').innerHTML=track?'<table><tr><td>Svänga</td><td>Vänster och höger, eller A och D</td></tr><tr><td>Bromsa</td><td>Nedåt eller S</td></tr><tr><td>Turbo</td><td>Mellanslag, när du har blixtar</td></tr></table>':'<table><tr><td>Gå</td><td>Pilar eller W A S D</td></tr><tr><td>Slå</td><td>Mellanslag</td></tr><tr><td>Hoppa, flyga</td><td>F (håll in)</td></tr><tr><td>Öppna, plocka, bygga</td><td>E</td></tr><tr><td>Byt vapen</td><td>1, 2 och 3</td></tr></table>'};
addEventListener('keydown',e=>{
 if(mode==='ask'){const n=+e.key;if(!$('#rit').hidden)return;if(n>=1&&$('#opts').children[n-1]){e.preventDefault();$('#opts').children[n-1].click()}return}
 if(mode==='race'){if(DIR[e.code]||e.code==='Space')e.preventDefault();if(DIR[e.code])keys.add(e.code);if(e.code==='Space'&&!e.repeat)loppet.useTurbo();if(e.code==='KeyP'||e.code==='Escape')pause();return}
 if(mode!=='play')return;
 if(DIR[e.code]||['Space','KeyF','KeyE'].includes(e.code))e.preventDefault();
 if(DIR[e.code])keys.add(e.code);if(e.repeat)return;
 if(e.code==='Space')attack();if(e.code==='KeyF'){fly=true;jumpQ=true}if(e.code==='KeyE'){const u=usable();if(u)u.f()}
 if(e.code==='KeyP'||e.code==='Escape')pause();const w=WEP[+e.key-1];if(w)setWep(w[0])});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyF')fly=false});
addEventListener('blur',()=>{keys.clear();fly=false});
$('#pause').onclick=pause;$('#use').onclick=()=>{const u=usable();document.activeElement.blur();if(u)u.f()};
$('#snd').onclick=e=>{snd=!snd;e.target.textContent=snd?'Ljud på':'Ljud av';e.target.setAttribute('aria-pressed',snd);e.target.blur()};
const st=$('#stick');const stick=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/45,z=(e.clientY-r.top-r.height/2)/45;const l=Math.max(1,Math.hypot(x,z));sx=x/l;sz=z/l;st.firstChild.style.transform=`translate(${sx*36}px,${sz*36}px)`};
st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);stick(e)});st.addEventListener('pointermove',e=>{if(st.hasPointerCapture(e.pointerId))stick(e)});
for(const t of['pointerup','pointercancel'])st.addEventListener(t,()=>{sx=sz=0;st.firstChild.style.transform=''});
$('#tHit').addEventListener('pointerdown',()=>track?loppet.useTurbo():attack());$('#tFly').addEventListener('pointerdown',()=>{fly=jumpQ=true});for(const t of['pointerup','pointercancel','pointerleave'])$('#tFly').addEventListener(t,()=>fly=false);

// ---------- Meny ----------
const banaOppen=()=>delar()===5||P.kod;
const menu=()=>{$('#hej').textContent=`Hej ${P.namn}!`;$('#nivaer').innerHTML=nivaKnappar(P.niva);$('#nivaT').textContent=NV().text;$('#worlds').innerHTML=ORDNING.map(k=>{const v=VARLDAR[k],s=SP[k];return`<button data-id="${k}" aria-pressed="${k===vid}" style="--a:${v.kort[0]};--b:${v.kort[1]}"><b>${v.namn}</b><span>${s.done?'Klar!':s.cr.length?`${s.cr.length} av 10 klossar`:'Ny!'}${s.star?' ★':''}</span></button>`}).join('')+(banaOppen()?`<button data-race style="--a:#e0364c;--b:#ffb84c"><b>Racerbanan</b><span>${lopp.klar?`Prinsessan räddad! Plats ${lopp.plats}`:'Rädda prinsessan!'}</span></button>`:'');$('#kodrad').hidden=banaOppen();$('#kodF').hidden=true;$('#kodB').hidden=false;$('#kodT').textContent='';
 $('#dress').innerHTML=Object.entries(OPT).map(([k,o])=>`<div><h2>${o.t}</h2><div class="row">${o.v.map(([v,n])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${look[k]===v}" ${o.sw?`class="sw" style="--c:${v}" aria-label="${n}" title="${n}"`:''}>${o.sw?'':n}</button>`).join('')}</div></div>`).join('');
 $('#start').textContent=S.cr.length||S.ch.length?'Fortsätt':'Spela!';$('#again').hidden=!(S.cr.length||S.ch.length);$('#gfx').hidden=soft;$('#gfx').textContent=`Grafik: ${Q==='fin'?'fin':'snabb'}`};
$('#kodB').onclick=()=>{$('#kodB').hidden=true;$('#kodF').hidden=false;$('#kodI').value='';$('#kodI').focus()};
$('#kodF').addEventListener('submit',e=>{e.preventDefault();if($('#kodI').value.trim().toLowerCase()===HEMLIGKOD){P.kod=true;save();menu();ljudPa();tune(523,659,784,1047);$('[data-race]').focus()}else{$('#kodT').textContent='Det var inte rätt kod.';$('#kodI').select()}});
$('#nivaer').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;P.niva=b.dataset.n;load(vid);save();menu();$(`#nivaer [data-n=${P.niva}]`).focus()});
$('#worlds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('race'in b.dataset){ljudPa();race(false);return}load(b.dataset.id);menu();$(`[data-id=${vid}]`).focus()});
$('#dress').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;look[k]=v;menu();dress();save();[...document.querySelectorAll(`[data-k=${k}]`)].find(x=>x.dataset.v===v).focus()});
$('#gfx').onclick=()=>{setQ(Q==='fin'?'snabb':'fin');menu()};
const setQ=q=>{quality(q);cache={};for(const k in bm)bm[k].color.copy(FIG.col(k));load(vid);try{localStorage.setItem('portalspelet-grafik',q)}catch(e){}};
$('#again').onclick=()=>{SP[vid]=tom();pos=null;load(vid);save();menu()};
// ---------- Vem spelar? ----------
const nivaKnappar=n=>Object.entries(NIVAER).map(([k,v])=>`<button type="button" data-n="${k}" aria-pressed="${k===n}">${v.namn}</button>`).join('');
const el=(t,o={},...b)=>{const e=Object.assign(document.createElement(t),o);e.append(...b);return e};
let nyNiva='latt',taBort=null;
const valj=p=>{taIn(p);$('#vem').hidden=true;$('#menu').hidden=false;menu();$('#start').focus()};
const vem=t=>{P=null;mode='menu';$('#menu').hidden=$('#hud').hidden=true;$('#ask').hidden=true;$('#vem').hidden=false;const L=SPARA.lista;
 $('#plista').replaceChildren(...L.map(p=>{const n=SPARA.delar(p),b=el('button',{type:'button',onclick:()=>valj(p)},el('i'),el('b',{textContent:p.namn}),el('span',{textContent:`${NIVAER[p.niva].namn} · ${p.lopp.klar?'Prinsessan räddad!':`${n} av 5 delar`}`}));b.firstChild.style.background=p.look.color;return b}));
 $('#vemT').textContent=L.length?'Vem ska spela?':'Skriv ditt namn så börjar äventyret!';$('#ny').open=!L.length;$('#nyN').innerHTML=nivaKnappar(nyNiva);$('#nyT').textContent=NIVAER[nyNiva].text;$('#flytt').hidden=false;
 $('#hantera').replaceChildren(...L.map(p=>el('div',{className:'row'},el('b',{textContent:p.namn}),el('button',{type:'button',textContent:'Visa sparkod',onclick:()=>{$('#kod').value=SPARA.kod(p);$('#kod').select();let t='Kopiera hela koden och spara den på ett säkert ställe.';try{navigator.clipboard.writeText($('#kod').value).then(()=>vemInfo('Koden är kopierad! Klistra in den på den andra datorn.'),()=>vemInfo(t))}catch(e){vemInfo(t)}}}),
  el('button',{type:'button',textContent:taBort===p.id?'Säker? Ta bort för alltid':'Ta bort',onclick:()=>{if(taBort===p.id){SPARA.lista=L.filter(q=>q!==p);SPARA.skriv();taBort=null;vem(`${p.namn} är borttagen.`)}else{taBort=p.id;vem()}}}))));
 vemInfo(t||(SPARA.fungerar?'':'Webbläsaren låter inte spelet spara. Använd sparkoden innan ni stänger.'))};
const vemInfo=t=>$('#vemI').textContent=t;
$('#nyN').addEventListener('click',e=>{const b=e.target.closest('button');if(b){nyNiva=b.dataset.n;$('#nyN').innerHTML=nivaKnappar(nyNiva);$('#nyT').textContent=NIVAER[nyNiva].text;$(`#nyN [data-n=${nyNiva}]`).focus()}});
$('#nyF').addEventListener('submit',e=>{e.preventDefault();const n=$('#namn').value.trim();if(!n){vemInfo('Skriv ett namn först!');$('#namn').focus();return}if(SPARA.lista.some(p=>p.namn.toLowerCase()===n.toLowerCase())){vemInfo('Det finns redan en spelare med det namnet. Välj ett annat!');return}if(SPARA.lista.length>=12){vemInfo('Det får plats 12 spelare. Ta bort en först.');return}
 const p=SPARA.stada({namn:n,niva:nyNiva});SPARA.lista=[...SPARA.lista,p];$('#namn').value='';valj(p);save()});
$('#hamta').onclick=()=>{const p=SPARA.las($('#kod').value);if(!p){vemInfo('Koden går inte att läsa. Kontrollera att hela koden är med.');return}
 if(SPARA.lista.some(q=>q.id===p.id))p.id=SPARA.stada({}).id;const bas=p.namn;for(let i=2;SPARA.lista.some(q=>q.namn===p.namn);i++)p.namn=bas.slice(0,11)+' '+i;if(SPARA.lista.length>=12){vemInfo('Det får plats 12 spelare. Ta bort en först.');return}SPARA.lista=[...SPARA.lista,p];SPARA.skriv();$('#kod').value='';vem(`${p.namn} är hämtad!`)};
$('#byt').onclick=()=>{save();vem()};
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
setInterval(()=>{if(mode==='play')save()},5000);
const ljudPa=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)()}catch(e){}};
$('#start').onclick=()=>{ljudPa();$('#menu').hidden=true;$('#hud').hidden=false;mode='play';document.activeElement.blur();if(pos&&pos.vid===vid&&!blocked(pos.x,pos.z,0,.32)&&!inLava(pos.x,pos.z,.3)){H.x=pos.x;H.z=pos.z;H.hp=pos.hp;H.inv=2}C.x=H.x;C.z=H.z;hud();save();
 say(matchMedia('(pointer:coarse)').matches?NV().pil?'Följ den röda pilen till en portalkloss!':'Leta efter lysande portalklossar!':vid==='jul'?'Gå med pilarna. Slå med mellanslag. '+(NV().pil?'Följ den röda pilen!':'Leta efter lysande portalklossar!'):`${V.namn}! Akta dig för ${V.fiende}.`,6)};

// ---------- Spelets hjärtslag ----------
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const warp=(x,z,y,Z)=>{zon=Z;H.x=x;H.z=z;H.y=y;H.vx=H.vz=H.vy=0;C.x=x;C.y=y;C.z=z;puff(x,y+1,z,['#37e6d4','#7a4ff0','#ff8fc4'],14,3);tune(400,600,900)};
let nisT=0;
const step=dt=>{
 let mx=sx,mz=sz;keys.forEach(k=>{mx+=DIR[k][0];mz+=DIR[k][1]});const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
 const ice=H.y<.1&&zon===ZJ&&onIce(H.x,H.z),k=1-Math.exp(-dt*(ice?1.6:H.inv>1.1?5:13));
 H.vx+=(mx*REGLER.fart-H.vx)*k;H.vz+=(mz*REGLER.fart-H.vz)*k;
 const n=Math.ceil(Math.hypot(H.vx,H.vz)*dt/.25)||1;for(let i=0;i<n;i++)move(H,H.vx*dt/n,H.vz*dt/n,.32,zon);
 if(l>.1&&H.atk<=0)H.a=turn(H.a,Math.atan2(mx,mz),1-Math.exp(-dt*14));
 const fl=floorAt(H.x,H.z,H.y,.28),onG=H.y<=fl+.02;H.thrust=false;
 if(boots&&fly&&H.fuel>0&&!H.empty){H.thrust=true;H.vy+=((H.y>5.5?0:3.6)-H.vy)*Math.min(1,dt*7);H.fuel=Math.max(0,H.fuel-dt/REGLER.flygtid);if(!H.fuel)H.empty=true;if(Math.random()<dt*14)puff(H.x,H.y+.1,H.z,['#ffb020','#ff7a1a','#e3e0ee'],1,.6)}
 else{if(jumpQ&&onG){H.vy=5.6;H.boing=false}H.vy-=(V.tyngd||14)*dt;if(boots)H.vy=Math.max(H.vy,-5)}
 if(zon===ZJ){for(const p of pads)if(H.y<.5&&H.vy<=0&&Math.hypot(H.x-p.x,H.z-p.z)<.95){H.vy=11.6;tone(300,.25,0,'sine',.2);tone(600,.2,.06,'sine',.15);puff(p.x,.5,p.z,['#ffffff','#ff8fc4','#58d8ff'],6)}
  if(H.y<.1&&inLava(H.x,H.z,-.3)){const l=inLava(H.x,H.z,-.3);hurt(l[0],l[1]);if(mode!=='play')return;H.vy=5}}
 if(!fly)H.empty=false;jumpQ=false;H.y+=H.vy*dt;if(H.y<=fl&&H.vy<=0){H.y=fl;H.vy=0}if(H.y<=fl+.02&&!H.thrust)H.fuel=Math.min(1,H.fuel+dt/2);
 H.inv=Math.max(0,H.inv-dt);H.cd=Math.max(0,H.cd-dt);H.sup=Math.max(0,H.sup-dt);H.walk+=Math.hypot(H.vx,H.vz)*dt*(l>.1?1:0);
 if(H.atk>0){H.atk-=dt;if(!H.hit&&H.atk<.17)strike()}
 for(const z of foes){
  if(z.dead){z.dead-=dt;if(z.dead<=0&&dist({x:z.hx,z:z.hz},H)<13)z.dead=2;else if(z.dead<=0){z.dead=0;z.hp=z.max;z.x=z.hx;z.z=z.hz;z.g.visible=z.bar.visible=true;z.sd.visible=Q!=='fin'}continue}
  const d=dist(z,H),home=Math.hypot(z.x-z.hx,z.z-z.hz),see=zon===ZJ&&d<(z.f===FT.zombie||z.k==='skold'?6.5:8.5)&&home<12&&H.y<(z.fly?5:2.4),toH=Math.atan2(H.x-z.x,H.z-z.z);let sp=0,dir=z.a,ok=true;z.cd-=dt*NV().fart;z.t-=dt;z.sT-=dt;
  const turnTo=(a,k)=>{z.a=turn(z.a,a,Math.min(1,dt*k))},walk=v=>{ok=move(z,Math.sin(z.a)*v*dt,Math.cos(z.a)*v*dt,z.r,ZJ);z.w+=v*dt*5};
  if(!see&&!z.st){if(z.t<0){z.t=2+Math.random()*3;z.wx=z.hx+Math.random()*6-3;z.wz=z.hz+Math.random()*6-3;if(inLava(z.wx,z.wz,1)){z.wx=z.hx;z.wz=z.hz}}if(Math.hypot(z.wx-z.x,z.wz-z.z)>.3){turnTo(Math.atan2(z.wx-z.x,z.wz-z.z),5);walk(.9)}}
  else if(z.k==='zombie'||z.k==='skold'){turnTo(toH,z.k==='skold'?2.4:6);if(d>.75+z.s*.4)walk(REGLER.zombieFart*NV().fart*(z.k==='skold'?.8:1))}
  else if(z.k==='drake'){
   if(z.st==='ladda'){turnTo(toH,2.5);if(z.sT<=0){z.st='eld';z.sT=.9;z.n=0;tone(90,.7,0,'sawtooth',.07)}}
   else if(z.st==='eld'){z.n-=dt;if(z.n<=0){z.n=.07;shoot(z.x+Math.sin(z.a)*1.2,1.25,z.z+Math.cos(z.a)*1.2,z.a+(Math.random()-.5)*.4,6.2,.75,.32,['#ff5a1c','#ff9a2a','#ffd23f'][Math.random()*3|0],.9)}if(z.sT<=0){z.st='';z.cd=2.4+Math.random()}}
   else{turnTo(toH,4);if(d>4.4)walk(2.2);else if(d<2.6)walk(-1.6);if(z.cd<=0&&d<5.2){z.st='ladda';z.sT=.8;tone(200,.5,0,'sine',.1)}}}
  else if(z.k==='robot'){
   if(z.st==='redo'){turnTo(toH,6);if(z.sT<=0){z.st='hopp';z.sT=.75;z.v=Math.min(d,3.4)/.75;tone(260,.2,0,'square',.05)}}
   else if(z.st==='hopp'){walk(z.v);z.y=Math.max(0,Math.sin((1-z.sT/.75)*Math.PI)*2.3);if(z.sT<=0){z.y=0;z.st='vila';z.sT=.9;ring(z.x,z.z);puff(z.x,.2,z.z,['#ffe45c','#ffffff'],8,3);tone(70,.3,0,'sawtooth',.12);if(dist(z,H)<2.3&&H.y<.45)hurt(z.x,z.z)}}
   else if(z.st==='vila'){if(z.sT<=0)z.st=''}else{turnTo(toH,6);z.st='redo';z.sT=.65}}
  else if(z.k==='ufo'){turnTo(toH,5);if(d>4.8)walk(2.6);else if(d<3)walk(-2);move(z,Math.cos(z.a)*Math.sin(z.w*.1+z.hx)*1.4*dt,-Math.sin(z.a)*Math.sin(z.w*.1+z.hx)*1.4*dt,z.r,ZJ);z.w+=dt*4;
   if(z.cd<=0&&d<8){z.cd=2.3+Math.random()*.6;shoot(z.x+Math.sin(z.a),1,z.z+Math.cos(z.a),toH,4.4,2,.42,'#ff5fd0');tone(880,.15,0,'sine',.1);tone(520,.2,.08,'sine',.1)}}
  else if(z.k==='dino'){
   if(z.st==='sikta'){turnTo(toH,5);z.w+=dt*14;if(Math.random()<dt*10)puff(z.x-Math.sin(z.a),.2,z.z-Math.cos(z.a),['#d9bd84','#f4ecd8'],1,1);if(z.sT<=0){z.st='rusa';z.sT=1.15;tone(120,.4,0,'sawtooth',.08)}}
   else if(z.st==='rusa'){walk(8.4);if(!ok){puff(z.x+Math.sin(z.a),.8,z.z+Math.cos(z.a),SMOKE,8);tone(90,.25,0,'square',.1);z.st='yr';z.sT=2.1}else if(z.sT<=0){z.st='yr';z.sT=1.2}}
   else if(z.st==='yr'){if(Math.random()<dt*8)puff(z.x+Math.sin(z.a),1.9,z.z+Math.cos(z.a),['#ffd23f'],1,.7);if(z.sT<=0){z.st='';z.cd=.8}}
   else{turnTo(toH,4);if(d>4.5)walk(1.8);if(z.cd<=0&&d<7.5){z.st='sikta';z.sT=.85}}}
  if(!ok&&z.st!=='rusa'&&z.k!=='ufo')z.a+=dt*5;
  if(z.kx||z.kz){move(z,z.kx*dt,z.kz*dt,z.r,ZJ);const f=Math.exp(-dt*8);z.kx*=f;z.kz*=f}
  for(const o of foes)if(o!==z&&!o.dead){const e=dist(o,z),m=o.r+z.r+.3;if(e<m&&e>0){z.x+=(z.x-o.x)/e*dt;z.z+=(z.z-o.z)/e*dt}}
  z.hit=(z.hit||0)-dt;if(zon===ZJ&&dist(z,H)<(z.k==='dino'?1.15:.8+z.s*.5)&&H.y<1.2&&z.y<.9&&z.hit<=0&&z.st!=='yr'&&z.st!=='vila'){z.hit=1.3;hurt(z.x,z.z)}
  if(mode!=='play')return}
 for(const o of shots)if(o.t>0){o.t-=dt;o.x+=o.vx*dt;o.z+=o.vz*dt;if(Math.hypot(o.x-H.x,o.z-H.z)<.45+o.s*.5&&Math.abs(H.y+.7-o.y)<.95&&zon===ZJ){o.t=0;hurt(o.x-o.vx,o.z-o.vz)}if(o.t<=0)o.m.visible=false;if(mode!=='play')return}
 for(let i=arrows.length;i--;){const a=arrows[i];a.t-=dt;a.x+=Math.sin(a.a)*13*dt;a.z+=Math.cos(a.a)*13*dt;let gone=a.t<0;
  const z=foes.find(z=>!z.dead&&dist(z,a)<.35+z.r);if(z&&!gone){hitZ(z,dmg(),a.x-Math.sin(a.a),a.z-Math.cos(a.a),'bage');gone=true}
  const o=!gone&&things.find(o=>!o.gone&&dist(o,a)<.75);if(o){breakThing(o,dmg());gone=true}
  a.m.position.set(a.x,a.m.position.y,a.z);if(gone){W3.remove(a.m);arrows.splice(i,1)}}
 for(const t of trees)if(t.n<3&&(t.t-=dt)<0){t.n++;t.t=25}
 if(!S.star&&Math.hypot(H.x-100,H.z-1)<1.2){S.star=true;star.visible=false;tune(784,988,1175,1568);puff(100,1.5,1,['#ffd23f','#fff'],20,4);say('Du hittade den HEMLIGA STJÄRNAN!',5);save()}
 if(zon===ZJ&&Math.hypot(H.x-PA.x,H.z-PA.z)<.8&&H.y>3)  {warp(100,-2.6,0,ZH);say('Wow, en hemlig värld!',4)}
 else if(zon===ZH&&Math.hypot(H.x-PB.x,H.z-PB.z)<.8)warp(PA.x,PA.z+1.5,PA.y+.1,ZJ);
 if(swirl.visible&&zon===ZJ&&Math.abs(H.x-SITE.x)<.9&&Math.abs(H.z-SITE.z)<.45&&H.y<2)win();
 nisT-=dt;if(dist(nisse.position,H)<2.2&&nisT<0){nisT=8;say(S.placed>=REGLER.klossar?V.hjalpText[0].split(':')[0]+': Bra byggt! Hoppa in i portalen!':tips(),5.5)}
};
const animF=(z,t)=>{const p=z.g.parts,w=z.w,y=z.k==='zombie'||z.k==='skold'?Math.abs(Math.sin(w))*.06:z.fly?z.y+Math.sin(t*2.5+z.hx)*.14:z.y;z.g.position.set(z.x,y,z.z);z.g.rotation.y=z.a;z.g.scale.setScalar(z.s);
 if(z.k==='zombie'||z.k==='skold')for(let i=0;i<4;i++)p['leg'+i].rotation.x=Math.sin(w*1.5+i*1.7)*.45;
 if(z.k==='drake'){const f=Math.sin(t*9+z.hx)*.55;p.wing0.rotation.z=-f;p.wing1.rotation.z=f;p.tail.rotation.y=Math.sin(t*3)*.4;p.jaw.rotation.x=z.st==='eld'?.6:z.st==='ladda'?.25:0;z.g.rotation.x=z.st==='ladda'?-.25:0}
 if(z.k==='robot'){const q=z.st==='redo'?.78:z.st==='vila'&&z.sT>.7?.75:1;z.g.scale.set(z.s*(2-q),z.s*q,z.s*(2-q));p.leg.scale.y=z.y>.2?1.3:1;p.arm0.rotation.z=z.y>.2?-1.2:-.15;p.arm1.rotation.z=z.y>.2?1.2:.15}
 if(z.k==='ufo'){p.disc.rotation.y=t*2.5;z.g.rotation.z=Math.sin(t*2+z.hx)*.12}
 if(z.k==='dino'){for(let i=0;i<4;i++)p['leg'+i].rotation.x=Math.sin(w*1.4+(i===0||i===3?0:3.14))*.55;p.head.rotation.x=z.st==='rusa'?.35:z.st==='sikta'?.2:0;p.head.rotation.z=z.st==='yr'?Math.sin(t*9)*.2:0;p.tail.rotation.y=Math.sin(t*4)*.3}
 z.sd.position.set(z.x,.03,z.z);z.bar.position.set(z.x,y+z.h,z.z);const f=Math.max(.01,z.hp/z.max);z.bar.fill.scale.x=f;z.bar.fill.position.x=-z.bar.w*(1-f)/2};
const partiklar=dt=>{for(const q of parts)if(q.t>0){q.t-=dt;const s=q.s*Math.max(0,q.t/q.l);q.m.scale.setScalar(s||.001);q.vy-=3*dt;q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;if(q.t<=0)q.m.visible=false}};
const draw=(dt,t)=>{
 const g=H.g,p=g.parts,w=Math.sin(H.walk*3.2)*.8,air=H.y>floorAt(H.x,H.z,H.y,.28)+.1;
 g.position.set(H.x,H.y,H.z);g.rotation.y=H.a;g.visible=!(H.inv>0&&Math.floor(t*12)%2);
 const moving=Math.hypot(H.vx,H.vz)>.6&&!air;p.leg0.rotation.x=moving?w:0;p.leg1.rotation.x=moving?-w:0;p.arm0.rotation.x=air?-.6:moving?-w*.8:.1;
 const u=H.atk>0?1-H.atk/.3:0;p.arm1.rotation.x=H.atk>0&&H.wep!=='bage'?-2.5+u*2.6:-1+(moving?w*.15:0);p.tail.rotation.x=moving||air?.1+Math.sin(t*9)*.15:-.7;p.tail.rotation.y=.4;
 flame.visible=!!H.thrust;flame.scale.y=.8+Math.sin(t*40)*.3;
 H.sh.visible=Q!=='fin';H.sh.position.set(H.x,floorAt(H.x,H.z,H.y,.28)+.03,H.z);H.bar.position.set(H.x,H.y+2.15,H.z);H.bar.seg.forEach((s,i)=>{s.visible=i<H.hp;s.material=bmat(H.sup>0?'#ffc21a':'#ff3d55')});H.bar.visible=mode!=='menu';
 for(const z of foes){if(z.dead)continue;animF(z,t)}
 for(const o of things)if(!o.gone){if(o.shake>0){o.shake-=dt;o.m.position.x=o.x+Math.sin(t*70)*.08}else o.m.position.x=o.x;if(o.k==='kloss')o.m.rotation.y=t*.6}
 for(const o of shots)if(o.t>0){o.m.position.set(o.x,o.y,o.z);o.m.scale.setScalar(o.s*(1+o.grow*(1-o.t/o.l))*(.9+Math.sin(t*30+o.l*99)*.12))}
 for(const o of ringar)if(o.t>0){o.t-=dt;o.m.scale.setScalar(.4+(1-o.t/.45)*2);if(o.t<=0)o.m.visible=false}
 for(const tr of trees)tr.f.forEach((f,i)=>f.visible=i<tr.n);
 for(const o of granar){const hide=o.z>H.z+.3&&o.z<H.z+3.6&&Math.abs(o.x-H.x)<1.5;const q=hide?.3:1;if(Math.abs(q-o.q)>.004){o.q+=(q-o.q)*Math.min(1,dt*9);o.m.scale.set(o.s,o.s*o.q,o.s);o.m._w=null}}
 partiklar(dt);
 swirl.rotation.z=-t*1.5;PA.r.rotation.z=PB.r.rotation.z=-t*2;star.rotation.y=t*2;nisse.position.y=Math.abs(Math.sin(t*2.5))*.06;
 // röd pil mot nästa mål
 let goal=null;if(S.cr.length>=REGLER.klossar)goal=SITE;else{let b=1e9;for(const o of things)if(o.k==='kloss'&&!o.gone&&dist(o,H)<b){b=dist(o,H);goal=o}}
 guide.visible=NV().pil&&mode!=='menu'&&zon===ZJ&&!!goal&&dist(goal,H)>2.2;if(guide.visible){const a=Math.atan2(goal.x-H.x,goal.z-H.z);guide.rotation.y=a;const r=1.25+Math.sin(t*5)*.1;guide.position.set(H.x+Math.sin(a)*r,H.y+.35,H.z+Math.cos(a)*r)}
 if(mode==='menu'){const n=innerWidth<=700;g.rotation.y=.25+Math.sin(t*.7)*.35;const o=n?0:1.5;cam.position.set(H.x+o,n?2.4:2,H.z+(n?9:6));cam.lookAt(H.x+o,n?-.9:.95,H.z)}
 else{const k=1-Math.exp(-dt*7);C.x+=(H.x-C.x)*k;C.y+=(H.y-C.y)*k;C.z+=(H.z-C.z)*k;cam.position.set(C.x,C.y+10*far,C.z+10.5*far);cam.lookAt(C.x,C.y+.5,C.z-.4)}
 if(amb){amb.position.set(C.x,C.y-1-(V.upp?9-(t*V.upp%9):t*1.4%9),C.z);amb.rotation.y=Math.sin(t*.1)*.1}
 sun.target.position.set(C.x,C.y,C.z-3);sun.position.copy(sun.target.position).addScaledVector(SOL,34);
 R.render(scene,cam)};
let last=0,ms=16,fr=0,lastU='';
const loop=now=>{requestAnimationFrame(loop);if(soft&&now-last<30)return;const raw=(now-last)/1000;last=now;const dt=Math.min(.1,raw||.016),t=now/1000;
 if(track){if(mode==='race')track.step(dt);track.draw(mode==='ask'&&track.state!=='depa'&&track.state!=='slut'?0:dt,t);R.render(scene,cam)}else{if(mode==='play')step(dt);draw(dt,t)}
 $('#rh').hidden=!track;$('#hud').className=track?'lopp':'';$('#goal').hidden=$('#wep').hidden=!!track;if(track){const h=track.hud();$('#rTid').textContent=h.tid;$('#rPl').textContent=h.plats;$('#rTu').style.width=h.turbo*100+'%';$('#rKv').style.width=h.kvar*100+'%';$('#tHit').textContent='Turbo';$('#tFly').textContent='Broms'}else $('#tHit').textContent='Slå';
 if(msgT>0&&(msgT-=dt)<=0)$('#msg').style.opacity=0;
 const u=mode==='play'&&usable(),ut=u?u.t:'';if(ut!==lastU){lastU=ut;$('#use').hidden=!u;$('#use').textContent=matchMedia('(pointer:coarse)').matches?ut:'E  '+ut}
 $('#fuel').hidden=!boots||!!track;$('#fuel b').style.width=H.fuel*100+'%';$('#sup').hidden=H.sup<=0||!!track;$('#sup b').style.width=H.sup/REGLER.superkraft*100+'%';
 // sänk skärpan om datorn är långsam
 if(!soft&&raw<.5){ms+=(raw*1000-ms)*.05;if(++fr%60===0&&ms>40){if(R.getPixelRatio()>1){R.setPixelRatio(1);size()}else if(Q==='fin'&&mode==='menu'){setQ('snabb');if(P)menu()}else if(sun.castShadow)sun.castShadow=false;else if(R.getPixelRatio()>.5){R.setPixelRatio(R.getPixelRatio()*.8);size()}ms=25}}};
load(vid);hud();vem();
requestAnimationFrame(loop);
window.G={get P(){return P},guide,bord,save,loppet,race,get track(){return track},H,C,SP,get S(){return S},get things(){return things},get chests(){return chests},get foes(){return foes},get trees(){return trees},get pads(){return pads},get V(){return V},get PA(){return PA},get SITE(){return SITE},get Q(){return Q},get boots(){return boots},R,get mode(){return mode},blocked,load,get zon(){return zon===ZJ?'jul':'hemlig'}};
}
