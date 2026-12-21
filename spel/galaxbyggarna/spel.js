// Galaxbyggarna
{
const $=s=>document.querySelector(s),T=THREE,PI=Math.PI,{sin,cos,hypot,min,max,abs}=Math,klam=(v,a,b)=>max(a,min(b,v));
let R,soft=false;
try{if(/soft/.test(location.hash))throw 0;R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(min(devicePixelRatio||1,1.75))}catch(e){R=new SoftRenderer();soft=true}
$('#vy').append(R.domElement);
const scen=new T.Scene(),kam=new T.PerspectiveCamera(52,1,.4,1100),hemi=new T.HemisphereLight(0xffffff,0x6a5a9a,.7),sol=new T.DirectionalLight(0xfff0d0,.85),SOL=new T.Vector3(-.5,.8,.35).normalize();
scen.add(hemi,sol,sol.target);
FIG.use(soft?'soft':'fin');
if(!soft){R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;sol.castShadow=true;const c=sol.shadow.camera;c.left=c.bottom=-24;c.right=c.top=24;c.near=1;c.far=120;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.04}
const storlek=()=>{R.setSize(innerWidth,innerHeight,false);kam.aspect=innerWidth/innerHeight;kam.updateProjectionMatrix()};addEventListener('resize',storlek);storlek();

// ---------- Sparat ----------
const NYCKEL='galaxbyggarna',tomt=()=>({klara:0,niva:'latt',farg:'#ff8a2b',skott:0,g:[0,1,2].map(()=>({doda:[],delar:[],klar:false}))});
let D=tomt();try{const s=JSON.parse(localStorage.getItem(NYCKEL));if(s&&s.g&&s.g.length===3)D=Object.assign(tomt(),s)}catch(e){}
const spara=()=>{try{localStorage.setItem(NYCKEL,JSON.stringify(D))}catch(e){}};

// ---------- Ljud ----------
let AC,ljud=true;
const ton=(f,d=.12,at=0,typ='square',v=.05,till)=>{if(!ljud||!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;o.type=typ;o.frequency.setValueAtTime(f,t);if(till)o.frequency.exponentialRampToValueAtTime(till,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)};
const latt=(...n)=>n.forEach((f,i)=>ton(f,.2,i*.09,'triangle',.12));
const ljudPa=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume&&AC.resume()}catch(e){}};

// ---------- Byggklossar ----------
const {box,cyl,bake,copy}=FIG,GR=f=>{const g=new T.Group();f(g);return bake(g)},kula=(g,r,c,x,y,z,sx=1,sy=1,sz=1,n=18)=>{const m=cyl(g,1,1,1,3,c,x,y,z);m.geometry=new T.SphereGeometry(r,n,n*.7|0);m.scale.set(sx,sy,sz);return m},torus=(g,r,t,c,...p)=>{const m=cyl(g,1,1,1,3,c,...p);m.geometry=new T.TorusGeometry(r,t,8,24);return m};
const LYS=new T.MeshBasicMaterial({vertexColors:true}),lysande=m=>{m.material=LYS;return m};
const glas=(c,o)=>new T.MeshBasicMaterial({color:FIG.col(c),transparent:true,opacity:o,depthWrite:false});
const skugga=o=>{o.traverse(m=>{if(m.isMesh&&!m.material.transparent&&m.material!==LYS)m.castShadow=m.receiveShadow=true});return o};
const glodT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'#ffffffe0');a.addColorStop(.3,'#ffffff55');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const glod=(par,c,s,x=0,y=0,z=0)=>{if(soft)return;const m=new T.Sprite(new T.SpriteMaterial({map:glodT,color:FIG.col(c),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));m.position.set(x,y,z);m.scale.set(s,s,1);par.add(m);return m};

// eget skepp: runt som en humla, blått och orange, med glaskupol
const byggSkepp=()=>{
 const s=new T.Group(),B='#2476e0',O='#ff8a2b',W='#f4f7ff';
 s.add(GR(g=>{
  kula(g,2,B,0,0,0,1.05,.82,1.6,26);kula(g,1.5,O,0,-.5,.35,1.12,.86,1.75,22);kula(g,.5,W,0,-.2,3.1,1,.8,.6);
  torus(g,1.75,.3,O,0,.1,-1.7);torus(g,1.35,.16,W,0,.1,-2.25);
  cyl(g,1.1,1.35,.8,20,'#2a1a4a',0,.1,-2.7,PI/2);
  torus(g,1.18,.17,W,0,1.05,.85,PI/2);
  for(const x of[-1,1]){cyl(g,.28,.36,1.4,12,W,x*2.4,-.1,-.5,0,0,PI/2);kula(g,.85,B,x*3.3,-.1,-.5,.8,.8,1.5);torus(g,.62,.17,O,x*3.3,-.1,.25);cyl(g,.42,.56,.5,14,'#2a1a4a',x*3.3,-.1,-1.85,PI/2);kula(g,.3,'#ffe14d',x*3.3,-.1,.72)}
  box(g,.22,1.5,1.3,O,0,1.75,-1.5,-.45);kula(g,.24,'#ffe14d',0,2.5,-1.95);
  for(const x of[-.7,.7])kula(g,.17,'#ffe14d',x,.15,2.95)}));
 s.pilot=new T.Group();s.add(s.pilot);
 const k=new T.Mesh(new T.SphereGeometry(1.2,20,10,0,2*PI,0,PI/2),glas('#a8e8ff',.32));k.position.set(0,1.05,.85);k.scale.y=1.15;s.add(k);
 s.lagor=[[0,.1,-3.1,1],[3.3,-.1,-2.1,.5],[-3.3,-.1,-2.1,.5]].map(([x,y,z,r])=>{const f=lysande(GR(g=>{cyl(g,0,r*.75,2.4,12,'#58d8ff',0,0,-1.2,-PI/2);cyl(g,0,r*.4,1.5,10,'#ffffff',0,0,-.8,-PI/2)}));f.position.set(x,y,z);s.add(f);glod(f,'#58c8ff',r*5,0,0,-.4);return f});
 return skugga(s)};
const pistol=(c,d)=>GR(g=>{box(g,.24,.26,.8,c,0,.1,.25);box(g,.2,.42,.22,d,0,-.16,-.02);cyl(g,.19,.19,.14,12,d,0,.1,.68,PI/2);kula(g,.17,'#b9ff5a',0,.3,.1)});
const byggHjalte=c=>{const h=FIG.hero({color:c,skin:'#d99f70',hat:'racer',boots:'raket',weapon:''});const p=pistol('#3aa0ff','#ffffff');p.position.set(0,-.72,.2);p.rotation.x=PI/2;p.scale.setScalar(1.15);h.parts.arm1.add(p);return skugga(h)};
let zP;const byggZombie=sh=>{zP=zP||{};if(!zP[sh]){const z=FIG.zombie(sh);const a=new T.Group();a.position.set(-.95,1.15,.35);a.add(GR(g=>box(g,.24,.24,.7,sh?'#4f7f3c':'#74a84f',0,0,.1)));const p=pistol('#ff5a3c','#ffd93b');p.position.set(0,.05,.55);p.scale.setScalar(1.35);a.add(p);z.add(a);z.parts.gun=a;zP[sh]=skugga(z)}
 const z=zP[sh].clone(true);z.parts={};zP[sh].children.forEach((c,i)=>{for(const k in zP[sh].parts)if(zP[sh].parts[k]===c)z.parts[k]=z.children[i]});return z};
let badP;const byggBadkar=()=>(badP=badP||skugga(GR(g=>{cyl(g,1.65,1.15,1.2,18,'#f4f7ff',0,0,0);torus(g,1.65,.16,'#ffffff',0,.6,0,PI/2);for(const x of[-1,1]){cyl(g,.36,.42,1.5,12,'#ff5a3c',x*1.7,-.1,-.3,PI/2);cyl(g,.25,.4,.3,10,'#2a1a4a',x*1.7,-.1,-1.15,PI/2)}for(const[x,y,z,r]of[[.8,.75,.9,.35],[-.7,.8,1,.28],[.2,.75,1.25,.32],[-1.1,.75,.2,.3]])kula(g,r,'#d8f6ff',x,y,z,1,1,1,10)}))).clone();

// en del som 3D-form, gjord av samma ritning som pusselbiten
const delForm=i=>{const d=DELAR[i],pts=[];const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d.d);const L=p.getTotalLength();for(let k=0;k<44;k++){const q=p.getPointAtLength(L*k/44);pts.push(new T.Vector2(q.x/26,-q.y/26))}
 const geo=new T.ExtrudeGeometry(new T.Shape(pts),{depth:.55,bevelEnabled:false});geo.translate(0,0,-.27);
 return GR(g=>{const m=cyl(g,1,1,1,3,d.farg);m.geometry=geo})};

// ---------- Himlen ----------
let himmel,stjarnor;
const rut=(p,c,I,fog)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,fog:!!fog}));m.frustumCulled=false;return m};
const mk=(m,a,b,t)=>m.copy(a).lerp(b,klam(t,0,1));
const byggHimmel=(G,glans)=>{for(const o of[himmel,stjarnor])if(o){scen.remove(o);o.geometry.dispose()}
 const p=[],c=[],I=[],C=G.himmel.map(FIG.col),k=new T.Color(),nx=soft?40:144,ny=soft?20:72;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=i/nx*2*PI,b=j/ny*PI,x=sin(b)*cos(a),y=cos(b),z=sin(b)*sin(a);p.push(x*900,y*900,z*900);
  const n=sin(3*x+2*sin(2.6*y+z))*.5+sin(4.2*z-1.5*cos(3.1*x+y*2))*.5,m=sin(5*y+2.2*sin(2*x)-z*3)*cos(3*x-2*z);
  mk(k,C[0],C[1],n*.95+.12);k.lerp(C[2],klam(m*n*1.6,0,.85));k.multiplyScalar(glans);c.push(k.r,k.g,k.b);
  if(i<nx&&j<ny){const q=j*(nx+1)+i,r=q+nx+1;I.push(q,r,q+1,q+1,r,r+1)}}
 himmel=rut(p,c,I);himmel.material.side=T.DoubleSide;himmel.material.depthWrite=false;himmel.renderOrder=-3;scen.add(himmel);
 const P=[],K=[],J=[],v=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),st=['#ffffff','#ffe9b0','#bfe6ff','#ffc4e4'].map(FIG.col);
 for(let i=0;i<620;i++){v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5);if(v.length()>.5||v.length()<.05){i--;continue}v.normalize();const s=(.9+Math.pow(Math.random(),5)*5)*(soft?1.5:1),q=st[i%7<4?0:i%4];u.set(0,1,0).cross(v).normalize().multiplyScalar(s);w.copy(v).cross(u);v.multiplyScalar(820);
  P.push(v.x-u.x-w.x*.6,v.y-u.y-w.y*.6,v.z-u.z-w.z*.6,v.x+u.x-w.x*.6,v.y+u.y-w.y*.6,v.z+u.z-w.z*.6,v.x+w.x*1.1,v.y+w.y*1.1,v.z+w.z*1.1);for(let k=0;k<3;k++)K.push(q.r,q.g,q.b);J.push(i*3,i*3+2,i*3+1)}
 if(!soft)for(let i=0,n=P.length/3;i<n;i+=3){const c=[0,1,2].map(k=>(P[i*3+k]+P[i*3+3+k]+P[i*3+6+k])/3),m=P.length/3;for(let j=0;j<3;j++){for(let k=0;k<3;k++)P.push(2*c[k]-P[(i+j)*3+k]);K.push(K[i*3],K[i*3+1],K[i*3+2])}J.push(m,m+2,m+1)}
 stjarnor=rut(P,K,J);stjarnor.material.side=T.DoubleSide;stjarnor.renderOrder=-2;scen.add(stjarnor)};

// ---------- Galaxen man är i ----------
let gi=0,G=GALAXER[0],V=null,oar=[],zomb=[],stenar=[],bitar=[],skott=[],rok=[],karna,snurr=null,mode='meny',tid=0,lagSkott=0;
let fro=1;const slump=()=>(fro=fro*16807%2147483647)/2147483647;
const R0=15,RD=19;
const byggO=(o)=>{const p=[],c=[],I=[],n=36,A=FIG.col(G.mark[0]),B=FIG.col(G.mark[1]),K=FIG.col(G.kant),k=new T.Color();
 const ring=[[0,0],[2,0],[4,0],[6,0],[8,0],[10,0],[12,0],[14,0],[R0,-.25],[R0*1.02,-1.4],[R0*.93,-3.4],[R0*.72,-7],[R0*.45,-11],[R0*.2,-15],[.01,-18]];
 ring.forEach(([r,y],j)=>{for(let i=0;i<=n;i++){const a=(i%n)/n*2*PI,f=j>8?1+.12*sin(a*5+o.nr+j)+.07*sin(a*9-j*2):1,x=sin(a)*r*f,z=cos(a)*r*f;p.push(x,y+(j>10?sin(a*4+j)*.9:0),z);
  if(j<9)mk(k,A,B,.5+.5*sin(x*.6+o.nr)*sin(z*.5));else mk(k,K,A,j===9?.45:.12*sin(a*6+j)+.05);c.push(k.r,k.g,k.b);
  if(i<n&&j<ring.length-1){const b=j*(n+1),s=b+n+1,e=(i+1)%n;I.push(b+i,s+i,b+e,b+e,s+i,s+e)}}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,FIG.VC);m.receiveShadow=true;m.userData.st=true;m.position.set(o.x,o.y,o.z);V.add(m)};
const PRYDNAD=[
 ()=>slump()<.75?[FIG.svamptrad(['#ff5a86','#ff9a3c','#8a5cf0'][slump()*3|0]),1.2+slump()*.7,.45]:[FIG.sten(G.sten),1.2,1],
 ()=>slump()<.5?[(()=>{const g=new T.Group();g.add(GR(q=>{cyl(q,.55,2,2.6,12,'#6b3b40',0,1.3,0);cyl(q,.9,1.35,.5,12,'#8a4a48',0,1.75,0)}),lysande(GR(q=>{cyl(q,.5,.5,.12,12,'#ffb03a',0,2.6,0);for(let i=0;i<4;i++)box(q,.2,1.5,.12,'#ff6a1a',sin(i*1.6)*1.12,1.6,cos(i*1.6)*1.12,.0,i*1.6)})));glod(g,'#ff7a2a',5,0,2.9,0);return g})(),.9+slump()*.5,1.7]:[FIG.sten(G.sten),1.3,1],
 ()=>slump()<.8?[FIG.kristall(...[['#5fb8f0','#c8f0ff'],['#d06ae0','#f8c8ff'],['#6a7cf0','#c8d0ff']][slump()*3|0]),1.3+slump()*.8,.8]:[FIG.sten(G.sten),1.2,1]];
const ladda=nr=>{
 gi=nr;G=GALAXER[nr];const S=D.g[nr];fro=4711+nr*97;
 if(V){scen.remove(V);}
 V=new T.Group();scen.add(V);oar=[];zomb=[];stenar=[];bitar=[];skott=[];rok=[];snurr=null;
 byggHimmel(G,S.klar?1.25:.8);
 hemi.color.copy(FIG.col(G.ljus[0]));hemi.groundColor.copy(FIG.col(G.ljus[1]));sol.color.copy(FIG.col(G.ljus[2]));
 const f=FIG.col(G.himmel[1]);scen.fog=new T.Fog(f.getHex(),110,420);
 if(soft){const a=(c,k)=>{c=new T.Color(c);return[c.r*k,c.g*k,c.b*k]};Object.assign(R.L,{sky:a(G.ljus[0],.78),gnd:a(G.ljus[1],.8),sun:a(G.ljus[2],.45),dir:SOL.toArray(),fog:a(G.himmel[1],255),near:110,far:420})}
 // fyra öar med fem zombier var
 for(let i=0;i<4;i++){const a=i*PI/2+PI/4+nr*.35,d=74+slump()*14,o={nr:i,x:sin(a)*d,z:cos(a)*d,y:[-6,7,-2,11][(i+nr)%4],solida:[]};oar.push(o);byggO(o);
  for(let k=0,forsok=0;k<7&&forsok<200;forsok++){const r=4.5+slump()*7,b=slump()*2*PI,x=sin(b)*r,z=cos(b)*r;if(o.solida.some(s=>hypot(s.x-x,s.z-z)<3.6))continue;const[m,s,rad]=PRYDNAD[nr]();skugga(m);m.position.set(o.x+x,o.y,o.z+z);m.rotation.y=slump()*6;m.scale.setScalar(s);m.traverse(q=>q.userData.st=true);V.add(m);o.solida.push({x,z,r:rad*s,h:2.6*s});k++}
  if(i%2===0){const l=skugga(FIG.livtrad());let b=0,x=0,z=0;for(let t=0;t<60;t++){b=slump()*2*PI;x=sin(b)*9;z=cos(b)*9;if(!o.solida.some(s=>hypot(s.x-x,s.z-z)<3))break}l.position.set(o.x+x,o.y,o.z+z);V.add(l);const fr=lysande(GR(g=>{for(const[q,w,e]of[[.9,1.9,1.05],[-.8,2,1.05],[.1,2.3,1.1],[1.35,2.1,0],[-1.35,2.2,.1]])kula(g,.24,'#ff3b55',q,w,e,1,1,1,8)}));fr.position.copy(l.position);V.add(fr);glod(fr,'#ff5a6a',4,0,2.2,0);o.frukt={m:fr,x:o.x+x,z:o.z+z,t:0};o.solida.push({x,z,r:.6,h:3})}
  for(let k=0;k<5;k++){const id=i*5+k;let x,z,t=0;do{const b=k/5*2*PI+slump(),r=3+slump()*8;x=sin(b)*r;z=cos(b)*r}while(o.solida.some(s=>hypot(s.x-x,s.z-z)<s.r+1.4)&&++t<50);if(!S.doda.includes(id))nyZombie(id,o,x,z,k===4)}
  o.kupol=new T.Mesh(new T.SphereGeometry(RD,28,16),glas(G.kupol,.13));o.kupol.position.set(o.x,o.y,o.z);o.kupol.renderOrder=5;V.add(o.kupol);
  o.kupol.visible=o.skydd=zomb.some(z=>z.o===o)}
 // fem zombier i flygande badkar
 for(let k=0;k<REGLER.zombier-20;k++)if(!S.doda.includes(20+k))nyFlygare(20+k,k);
 // rymdstenar
 for(let i=0;i<16;i++){const a=slump()*2*PI,d=24+slump()*120,x=sin(a)*d,z=cos(a)*d,y=slump()*44-22,r=1.6+slump()*2.6;if(oar.some(o=>hypot(o.x-x,o.z-z)<30)||hypot(x,z-34)<16)continue;const m=skugga(GR(g=>{const q=cyl(g,1,1,1,3,G.sten);q.geometry=new T.IcosahedronGeometry(1,1);const P=q.geometry.attributes.position.array;for(let j=0;j<P.length;j+=3){const f=1+.16*sin(P[j]*5+i)*cos(P[j+1]*4+P[j+2]*6);P[j]*=f;P[j+1]*=f;P[j+2]*=f}q.geometry.computeVertexNormals()}));m.position.set(x,y,z);m.scale.setScalar(r);V.add(m);stenar.push({m,x,y,z,r,v:slump()-.5})}
 // mitten: en trasig galax
 karna=new T.Group();V.add(karna);const ring=lysande(GR(g=>{for(let i=0;i<30;i++){const a=i/30*2*PI;box(g,.5,.5,1.5,i%2?'#ffffff':G.kupol,sin(a)*11,0,cos(a)*11,0,a+PI/2)}}));karna.add(ring);karna.ring=ring;const mj=GR(g=>{kula(g,2.6,'#3a3560',0,0,0,1,1,1,12)});karna.add(mj);glod(karna,G.kupol,14);
 if(S.klar)visaGalax(1);
 else if(!zomb.length)visaDelar(true);
 sk.x=0;sk.y=2;sk.z=36;sk.yaw=PI;sk.v=0;sk.vy=0;J.lage='skepp';J.hp=REGLER.liv;kyaw=sk.yaw;hud()};

const nyZombie=(id,o,x,z,sh)=>{const m=byggZombie(sh?1:0);m.scale.setScalar(sh?1.25:1);V.add(m);zomb.push({id,o,m,sh,x:o.x+x,y:o.y,z:o.z+z,yaw:slump()*6,hp:NIVA[D.niva].tal+(sh?2:0),cd:1+slump()*2,g:slump()*9,mx:o.x+x,mz:o.z+z,sikt:0,stot:0,sx:0,sz:0})};
const nyFlygare=(id,k)=>{const m=new T.Group(),z=byggZombie(0),b=byggBadkar();z.position.y=-.5;m.add(b,z);m.z=z;m.scale.setScalar(1.35);V.add(m);zomb.push({id,m,fly:true,x:0,y:0,z:0,a:k*1.257,rad:44+(k%3)*11,hh:[-5,8,2,-9,12][k],fart:(k%2?1:-1)*(.13+gi*.03),yaw:0,hp:NIVA[D.niva].tal+1,cd:2+k,g:k,sikt:0})};

// spiralgalaxen som tänds när allt är byggt
const visaGalax=s=>{const p=[],c=[],I=[],k=new T.Color(),A=FIG.col('#ffffff'),B=FIG.col(G.himmel[2]),C=FIG.col(G.kupol);const q=GR(g=>kula(g,3.6,'#fff3c4',0,0,0,1,.8,1));lysande(q);
 for(let i=0;i<1500;i++){const t=Math.pow(Math.random(),.75),r=3+t*30,a=r*.17+(i%4)*PI/2+(Math.random()-.5)*(1.1-t*.5),x=sin(a)*r+(Math.random()-.5)*2,z=cos(a)*r+(Math.random()-.5)*2,y=(Math.random()-.5)*(4-t*3),s=.14+Math.random()*.3,n=p.length/3;
  p.push(x-s,y,z-s,x+s,y,z-s*.4,x,y+s*1.7,z+s*.3,x,y-s*1.4,z+s);mk(k,A,i%3?B:C,t*1.4);k.multiplyScalar(1.25);for(let j=0;j<4;j++)c.push(k.r,k.g,k.b);I.push(n,n+2,n+1,n,n+1,n+3,n+1,n+2,n+3,n+2,n,n+3)}
 snurr=new T.Group();const m=rut(p,c,I);m.material.side=T.DoubleSide;snurr.add(m,q);glod(snurr,'#ffe9b0',30);glod(snurr,G.himmel[2],75);snurr.scale.setScalar(s);snurr.rotation.x=.28;V.add(snurr);karna.visible=false};

const visaDelar=(tyst)=>{const S=D.g[gi];DELAR.forEach((d,i)=>{if(S.delar.includes(i))return;let x,y,z;if(i<4){const o=oar[i];x=o.x;z=o.z;y=o.y+5.6}else{x=30;y=17;z=-26}
  const m=delForm(i);m.position.set(x,y,z);m.scale.setScalar(i<4?.8:1.7);V.add(m);const str=new T.Mesh(new T.CylinderGeometry(.5,.5,90,10,1,true),glas(d.farg,.3));str.position.set(x,y+46,z);V.add(str);glod(m,d.farg,7);bitar.push({i,x,y,z,m,str,o:oar[i]})});
 if(!tyst&&bitar.length){sag('Alla zombier är borta! Nu lyser delarna. Följ den gula pilen!',6);latt(523,659,784,1047)}};

// ---------- Spelaren ----------
const skepp=byggSkepp();scen.add(skepp);skepp.rotation.order='YXZ';
let hjalte,sits;const kla=()=>{if(hjalte)scen.remove(hjalte);hjalte=byggHjalte(D.farg);hjalte.scale.setScalar(.82);scen.add(hjalte);if(sits)skepp.pilot.remove(sits);sits=byggHjalte(D.farg);sits.scale.setScalar(.42);sits.position.set(0,1.02,.85);skepp.pilot.add(sits)};
const sk={x:0,y:0,z:0,yaw:0,v:0,vy:0,roll:0,pit:0},J={lage:'skepp',x:0,y:0,z:0,yaw:0,vx:0,vy:0,vz:0,mark:false,o:null,hp:10,raket:1,cd:0,od:0,gang:0};let kyaw=0;
const blob=new T.Mesh(new T.CircleGeometry(.75,16),glas('#000000',.35));blob.rotation.x=-PI/2;scen.add(blob);
kla();

// ---------- Text på skärmen ----------
let msgT=0;const sag=(t,s=3.5)=>{$('#msg').textContent=t;$('#msg').style.opacity=1;msgT=s};
$('#liv').innerHTML='<i></i>'.repeat(REGLER.liv);
const bitSvg=(i,rot=0,fyll=true)=>`<svg viewBox="-50 -50 100 100"><path d="${DELAR[i].d}" transform="rotate(${rot*90})" fill="${fyll?DELAR[i].farg:'#ffffff18'}" stroke="${fyll?'#1d1145':'#ffffffb0'}" stroke-width="${fyll?3:4}" ${fyll?'':'stroke-dasharray="8 6"'} stroke-linejoin="round"/></svg>`;
const hud=()=>{const S=D.g[gi];$('#gnamn').textContent=G.namn;$('#zn').textContent=S.klar?'0 kvar':`${REGLER.zombier-S.doda.length} kvar`;$('#delar').innerHTML=DELAR.map((d,i)=>bitSvg(i,0,S.klar||S.delar.includes(i))).join('');$('#delar').setAttribute('aria-label',`Delar ${S.delar.length} av 5`);[...$('#liv').children].forEach((e,i)=>e.className=i<J.hp?'p':'')};
let tipsNu='';const tips=t=>{if(t===tipsNu)return;tipsNu=t;$('#tips').textContent=t;$('#tips').hidden=!t};
let knLage='';const knappar=()=>{if(knLage===J.lage)return;knLage=J.lage;$('#knappar').innerHTML=J.lage==='skepp'?'Pilar eller WASD: flyg<br>Mellanslag: upp · Skift: ner<br>F eller klick: laser<br>E: hoppa ut':'Pilar eller WASD: gå<br>Mellanslag: hoppa, håll in för raket<br>F eller klick: skjut<br>E: tillbaka till skeppet'};

// ---------- Tangenter ----------
const ner={};let mus=false;
const K={KeyW:'fram',ArrowUp:'fram',KeyS:'bak',ArrowDown:'bak',KeyA:'v',ArrowLeft:'v',KeyD:'h',ArrowRight:'h',Space:'upp',ShiftLeft:'ned',ShiftRight:'ned',KeyC:'ned',KeyF:'skjut',Enter:'skjut'};
addEventListener('keydown',e=>{if(mode!=='spel')return;if(K[e.code]){ner[K[e.code]]=true;if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();e.preventDefault()}if(e.repeat)return;if(e.code==='KeyE')handling();if(e.code==='Escape'||e.code==='KeyP')paus()});
addEventListener('keyup',e=>{if(K[e.code])ner[K[e.code]]=false});
const slapp=()=>{for(const k in ner)ner[k]=false;mus=false};addEventListener('blur',slapp);
$('#vy').addEventListener('pointerdown',()=>{if(mode==='spel')mus=true});addEventListener('pointerup',()=>mus=false);

// ---------- E: hoppa ut, in eller bygga ----------
const naraO=(p,r)=>oar.find(o=>hypot(o.x-p.x,o.z-p.z)<r&&abs(o.y-p.y)<26);
const kanBygga=()=>{const S=D.g[gi],p=J.lage==='skepp'?sk:J;return!S.klar&&S.delar.length===REGLER.delar&&hypot(p.x,p.y,p.z)<30};
const flyttaTill=(x,y,z,efter)=>{const p=J.lage==='skepp'?sk:J;J.hopp={t:0,a:[p.x,p.y+(J.lage==='skepp'?1.5:0),p.z],b:[x,y,z],d:klam(hypot(x-p.x,y-p.y,z-p.z)/30,.6,1.5),efter};J.lage='hopp';ton(300,.35,0,'sine',.12,900)};
const handling=()=>{
 if(kanBygga())return oppnaBygge();
 if(J.lage==='skepp'){const o=naraO(sk,RD+18);sk.v*=.2;
  if(o){const a=Math.atan2(sk.x-o.x,sk.z-o.z);J.yaw=a+PI;flyttaTill(o.x+sin(a)*12.6,o.y+.3,o.z+cos(a)*12.6,()=>{J.lage='fot';J.o=o;J.vx=J.vy=J.vz=0;if(o.skydd)sag('Skjut zombierna med F. Se upp för det gröna slemmet!')})}
  else{J.yaw=sk.yaw;flyttaTill(sk.x+cos(sk.yaw)*5,sk.y+1,sk.z-sin(sk.yaw)*5,()=>{J.lage='fot';J.vx=J.vy=J.vz=0;sag('Du svävar i rymden! Mellanslag är upp och Skift är ner.')})}}
 else if(J.lage==='fot')flyttaTill(sk.x,sk.y+1,sk.z,()=>{J.lage='skepp';kyaw=sk.yaw})};

// ---------- Skott ----------
const PG=lysande(GR(g=>kula(g,.26,'#fff36b',0,0,0,1,1,2.4,8))),LG=lysande(GR(g=>kula(g,.34,'#7ff0ff',0,0,0,1,1,4.5,8))),SG=lysande(GR(g=>kula(g,.36,'#8dff3a',0,0,0,1,1,1,10)));
const nySkott=(typ,x,y,z,dx,dy,dz,v,mal)=>{const m=(typ==='slem'?SG:typ==='laser'?LG:PG).clone();V.add(m);const l=hypot(dx,dy,dz)||1;skott.push({typ,m,x,y,z,dx:dx/l*v,dy:dy/l*v,dz:dz/l*v,v,t:typ==='slem'?4:typ==='laser'?1.7:1.2,mal});};
const siktHojd=z=>z.y+(z.fly?1:1.2*(z.sh?1.25:1));
const sikta=(p,yaw,rackv,vinkel,filt)=>{let b=null,bv=1e9;const fx=sin(yaw),fz=cos(yaw);for(const z of zomb)if(filt(z)){const dx=z.x-p.x,dy=siktHojd(z)-p.y,dz=z.z-p.z,d=hypot(dx,dy,dz),h=hypot(dx,dz)||1;if(d>rackv)continue;const c=(dx*fx+dz*fz)/h;if(c<vinkel)continue;const v=d*(1.6-c);if(v<bv){bv=v;b=z}}return b};
const skjut=()=>{if(J.cd>0)return;D.skott++;
 if(J.lage==='skepp'){J.cd=.22;const m=sikta(sk,sk.yaw,110,.86,z=>z.fly),fx=sin(sk.yaw),fz=cos(sk.yaw);J.sida=-(J.sida||1);const x=sk.x+fx*3+fz*J.sida*2.4,z=sk.z+fz*3-fx*J.sida*2.4,y=sk.y;m?nySkott('laser',x,y,z,m.x-x,siktHojd(m)-y,m.z-z,95,m):nySkott('laser',x,y,z,fx,sk.vy*.02,fz,95);ton(880,.13,0,'sawtooth',.035,220)}
 else{J.cd=.27;const m=sikta(J,J.yaw,30,.45,()=>true),fx=sin(J.yaw),fz=cos(J.yaw),x=J.x+fx*.9-fz*.4,z=J.z+fz*.9+fx*.4,y=J.y+1.05;m?nySkott('hjalte',x,y,z,m.x-x,siktHojd(m)-y,m.z-z,34,m):nySkott('hjalte',x,y,z,fx,0,fz,34);J.arm=.25;ton(660,.1,0,'square',.04,330)}};
const puff=(x,y,z,n=9,c='#e6e2f4',s=1)=>{for(let i=0;i<n;i++){const m=puffM(c);m.position.set(x,y,z);V.add(m);rok.push({m,t:0,d:.5+Math.random()*.45,s:s*(.4+Math.random()*.55),vx:(Math.random()-.5)*7*s,vy:Math.random()*4.5*s,vz:(Math.random()-.5)*7*s})}};
const pc={},puffM=c=>(pc[c]=pc[c]||lysande(GR(g=>kula(g,1,c,0,0,0,1,1,1,8)))).clone();
const traffZ=(z,s)=>{z.hp--;z.blink=.15;if(!z.fly){const l=hypot(s.dx,s.dz)||1;z.sx=s.dx/l*6;z.sz=s.dz/l*6}
 if(z.hp>0){ton(200,.09,0,'square',.05);puff(s.x,s.y,s.z,3,'#fff36b',.4);return}
 puff(z.x,z.y+1.2,z.z,12);ton(420,.35,0,'triangle',.13,90);V.remove(z.m);zomb.splice(zomb.indexOf(z),1);const S=D.g[gi];S.doda.push(z.id);spara();hud();
 const o=z.o;if(o&&!zomb.some(q=>q.o===o)){o.skydd=false;o.kupol.visible=false;latt(392,523,659);if(zomb.length)sag('Ön är fri! Tryck E och flyg vidare.')}
 if(!zomb.length)visaDelar()};
const skada=()=>{if(J.od>0||J.lage==='hopp')return;J.hp--;J.od=1.1;$('#traff').style.opacity=.75;setTimeout(()=>$('#traff').style.opacity=0,120);ton(150,.25,0,'sawtooth',.08,70);hud();
 if(J.hp<=0){J.hp=REGLER.liv;const a=Math.atan2(-J.x,-J.z);if(J.lage==='fot')flyttaTill(sk.x,sk.y+1,sk.z,()=>{J.lage='skepp';kyaw=sk.yaw});else{sk.x=0;sk.y=2;sk.z=36;sk.yaw=PI;sk.v=0;kyaw=PI}J.od=3;hud();sag('Oj, du blev alldeles slemmig! Skeppet tvättade av dig och du har fullt liv igen.',5)}};

// ---------- Ett steg i spelet ----------
const F=new T.Vector3();
const stegSkepp=dt=>{const sv=(ner.v?1:0)-(ner.h?1:0),g=(ner.fram?1:0)-(ner.bak?.6:0);sk.yaw+=sv*1.55*dt;sk.v+=(g*REGLER.skeppsfart-sk.v)*min(1,dt*(g?1.7:1.1));const u=(ner.upp?1:0)-(ner.ned?1:0);sk.vy+=(u*14-sk.vy)*min(1,dt*3.5);
 sk.x+=sin(sk.yaw)*sk.v*dt;sk.z+=cos(sk.yaw)*sk.v*dt;sk.y=klam(sk.y+sk.vy*dt,-45,55);sk.roll+=(-sv*.45-sk.roll)*min(1,dt*5);sk.pit+=(-sk.vy*.025-sk.pit)*min(1,dt*5);
 for(const o of oar){const cy=o.skydd?o.y:o.y-9,r=o.skydd?RD+3.2:17.5;if(kant(sk,o.x,cy,o.z,r)&&o.skydd&&msgT<=0)sag('Kupolen stoppar skeppet. Tryck E och hoppa ut!')}
 for(const s of stenar)if(kant(sk,s.x,s.y,s.z,s.r+3))sk.v*=.9;
 const d=hypot(sk.x,sk.z);if(d>165){sk.x*=165/d;sk.z*=165/d;if(msgT<=0)sag('Här tar galaxen slut. Vänd om!')}};
const kant=(p,x,y,z,r)=>{const dx=p.x-x,dy=p.y-y,dz=p.z-z,d=hypot(dx,dy,dz)||1;if(d>=r)return false;const f=r/d;p.x=x+dx*f;p.y=y+dy*f;p.z=z+dz*f;return true};
const stegFot=dt=>{const sv=(ner.v?1:0)-(ner.h?1:0),g=(ner.fram?1:0)-(ner.bak?.7:0);J.yaw+=sv*2.5*dt;
 const o=oar.find(o=>hypot(o.x-J.x,o.z-J.z)<R0+1.5&&J.y>o.y-1.5&&J.y<o.y+16)||null;J.o=o;const fart=g*(o?REGLER.gangfart:11),m=min(1,dt*(o?12:2.5));J.vx+=(sin(J.yaw)*fart-J.vx)*m;J.vz+=(cos(J.yaw)*fart-J.vz)*m;
 if(o){if(J.mark&&ner.upp){J.vy=8.2;J.mark=false;J.sl=false;ton(260,.14,0,'sine',.09,520)}if(!ner.upp)J.sl=true;
  if(!J.mark&&ner.upp&&J.sl!==false&&J.raket>0||(!J.mark&&ner.upp&&J.vy<1.5&&J.raket>0)){J.vy=min(6.5,J.vy+42*dt);J.raket=max(0,J.raket-dt/REGLER.rakettid);J.eld=true}else J.eld=false;
  J.vy-=19*dt}
 else{const u=(ner.upp?1:0)-(ner.ned?1:0);J.vy+=(u*9-J.vy)*min(1,dt*3);J.mark=false;J.eld=!!(g||u)}
 J.x+=J.vx*dt;J.y+=J.vy*dt;J.z+=J.vz*dt;
 if(o){const r=hypot(J.x-o.x,J.z-o.z);if(J.y<=o.y&&J.vy<=0&&r<R0+.3){J.y=o.y;J.vy=0;J.mark=true;J.raket=min(1,J.raket+dt*1.3)}else J.mark=false;
  for(const s of o.solida){const dx=J.x-o.x-s.x,dz=J.z-o.z-s.z,d=hypot(dx,dz)||1;if(d<s.r+.45&&J.y<o.y+s.h){J.x=o.x+s.x+dx/d*(s.r+.45);J.z=o.z+s.z+dz/d*(s.r+.45)}}
  if(o.skydd&&hypot(J.x-o.x,J.z-o.z)>R0-.6){const f=(R0-.6)/hypot(J.x-o.x,J.z-o.z);J.x=o.x+(J.x-o.x)*f;J.z=o.z+(J.z-o.z)*f}
  if(o.frukt&&o.frukt.t<=0&&hypot(J.x-o.frukt.x,J.z-o.frukt.z)<2.3&&J.hp<REGLER.liv){J.hp=REGLER.liv;o.frukt.t=25;latt(659,784,988);sag('Mums! Fullt liv igen.');hud()}}
 else{const d=hypot(J.x,J.y,J.z);if(d>165){const f=165/d;J.x*=f;J.y*=f;J.z*=f}for(const q of oar)if(J.y<q.y-1)kant(J,q.x,q.y-9,q.z,13)}
 J.gang+=hypot(J.vx,J.vz)*dt};
const stegZ=(z,dt)=>{const N=NIVA[D.niva],p=J.lage==='skepp'?sk:J,py=p.y+(J.lage==='skepp'?0:1);z.g+=dt;z.cd-=dt;if(z.blink>0)z.blink-=dt;
 let ser=false;const dx=p.x-z.x,dz=p.z-z.z,d=hypot(dx,dz);
 if(z.fly){z.a+=z.fart*dt;z.x=sin(z.a)*z.rad;z.z=cos(z.a)*z.rad;z.y=z.hh+sin(z.g*.8)*2.5;ser=J.lage!=='hopp'&&hypot(d,p.y-z.y)<48;z.yaw=ser?Math.atan2(dx,dz):z.a+(z.fart>0?PI/2:-PI/2);z.m.position.set(z.x,z.y,z.z);z.m.rotation.set(sin(z.g*1.7)*.08,z.yaw,sin(z.g*1.3)*.12)}
 else{ser=J.lage==='fot'&&J.o===z.o&&d<24;let tx=0,tz=0;const v=(1.7+gi*.35)*(z.sh?.75:1);
  if(ser){z.yaw=Math.atan2(dx,dz);const s=d>8?1:d<4.5?-1:0;tx=dx/d*v*s+cos(z.yaw)*sin(z.g*.7+z.id)*v*.7;tz=dz/d*v*s-sin(z.yaw)*sin(z.g*.7+z.id)*v*.7}
  else{const ax=z.mx-z.x,az=z.mz-z.z,l=hypot(ax,az);if(l<.6||Math.random()<dt*.15){const a=Math.random()*6.28,r=Math.random()*11;z.mx=z.o.x+sin(a)*r;z.mz=z.o.z+cos(a)*r}else{tx=ax/l*v*.5;tz=az/l*v*.5;z.yaw=Math.atan2(ax,az)}}
  z.x+=(tx+z.sx)*dt;z.z+=(tz+z.sz)*dt;z.sx*=1-min(1,dt*6);z.sz*=1-min(1,dt*6);
  for(const s of z.o.solida){const ex=z.x-z.o.x-s.x,ez=z.z-z.o.z-s.z,l=hypot(ex,ez)||1;if(l<s.r+.8){z.x=z.o.x+s.x+ex/l*(s.r+.8);z.z=z.o.z+s.z+ez/l*(s.r+.8)}}
  for(const q of zomb)if(q!==z&&q.o===z.o){const ex=z.x-q.x,ez=z.z-q.z,l=hypot(ex,ez)||1;if(l<2){z.x+=ex/l*(2-l)*.5;z.z+=ez/l*(2-l)*.5}}
  const r=hypot(z.x-z.o.x,z.z-z.o.z);if(r>13){z.x=z.o.x+(z.x-z.o.x)*13/r;z.z=z.o.z+(z.z-z.o.z)*13/r}
  const gar=hypot(tx,tz)>.3;z.m.position.set(z.x,z.y+(gar?abs(sin(z.g*7))*.12:0),z.z);z.m.rotation.set(0,z.yaw,gar?sin(z.g*7)*.06:0);for(let i=0;i<4;i++)if(z.m.parts['leg'+i])z.m.parts['leg'+i].rotation.x=gar?sin(z.g*9+i*PI)*.5:0}
 const S=(z.sh?1.25:1)*(z.fly?1.35:1),b=z.blink>0?1.12:1;z.m.scale.setScalar(S*b);
 // skjuter: pistolen höjs och blinkar först, så att man hinner undan
 const gun=(z.fly?z.m.z:z.m).parts.gun;
 if(z.sikt>0){z.sikt-=dt;gun.rotation.x=-.35*sin(z.sikt*30)-.2;if(z.sikt<=0&&ser){const x=z.x-cos(z.yaw)*1.1+sin(z.yaw)*1.4,q=z.z+sin(z.yaw)*1.1+cos(z.yaw)*1.4,y=z.y+1.3;const v=N.kula*(z.fly?2.4:1);nySkott('slem',x,y,q,p.x-x,py-y,p.z-q,v);ton(180,.16,0,'sine',.08,420)}}
 else{gun.rotation.x=ser?0:.5;if(ser&&z.cd<=0&&lagSkott<=0&&J.od<=0){z.sikt=.55;z.cd=N.paus*(.8+Math.random()*.5);lagSkott=N.paus*.28}}};
const stegSkott=dt=>{for(let i=skott.length-1;i>=0;i--){const s=skott[i];s.t-=dt;if(s.mal&&zomb.includes(s.mal)){const dx=s.mal.x-s.x,dy=siktHojd(s.mal)-s.y,dz=s.mal.z-s.z,l=hypot(dx,dy,dz)||1;s.dx=dx/l*s.v;s.dy=dy/l*s.v;s.dz=dz/l*s.v}
  let bort=s.t<=0;const n=max(1,Math.ceil(s.v*dt/1)),h=dt/n;
  for(let k=0;k<n&&!bort;k++){s.x+=s.dx*h;s.y+=s.dy*h;s.z+=s.dz*h;
   if(s.typ==='slem'){const p=J.lage==='skepp'?sk:J,r=J.lage==='skepp'?2.6:.8;if(J.lage!=='hopp'&&hypot(p.x-s.x,p.y+(J.lage==='skepp'?0:1)-s.y,p.z-s.z)<r){skada();puff(s.x,s.y,s.z,5,'#8dff3a',.5);bort=true}}
   else{for(const z of zomb)if((s.typ==='hjalte'||z.fly)&&hypot(z.x-s.x,siktHojd(z)-s.y,z.z-s.z)<(z.fly?2.6:z.sh?1.7:1.35)){traffZ(z,s);bort=true;break}
    if(!bort&&s.typ==='laser'){for(const o of oar)if(o.skydd&&hypot(o.x-s.x,o.y-s.y,o.z-s.z)<RD){bort=true;puff(s.x,s.y,s.z,4,G.kupol,.5);if(msgT<=0)sag('Kupolen stoppar lasern. Tryck E och hoppa ut!');break}
     if(!bort)for(let q=stenar.length-1;q>=0;q--){const a=stenar[q];if(hypot(a.x-s.x,a.y-s.y,a.z-s.z)<a.r+.4){bort=true;puff(a.x,a.y,a.z,8,G.sten,1.2);V.remove(a.m);stenar.splice(q,1);ton(110,.3,0,'sawtooth',.07,50);if(J.hp<REGLER.liv){J.hp++;hud();sag('Ett hjärta i stenen! Ett liv till.',2)}break}}}}
   if(!bort)for(const o of oar)if(s.y<o.y&&s.y>o.y-3&&hypot(o.x-s.x,o.z-s.z)<R0){bort=true;break}
   if(!bort&&s.typ==='slem')for(const o of oar)for(const q of o.solida)if(s.y<o.y+q.h&&hypot(o.x+q.x-s.x,o.z+q.z-s.z)<q.r){bort=true;puff(s.x,s.y,s.z,3,'#8dff3a',.4);break}}
  if(bort){V.remove(s.m);skott.splice(i,1)}else{s.m.position.set(s.x,s.y,s.z);s.m.rotation.set(-Math.asin(klam(s.dy/s.v,-1,1)),Math.atan2(s.dx,s.dz),0,'YXZ')}}};
const stegBitar=dt=>{const S=D.g[gi],p=J.lage==='skepp'?sk:J;for(let i=bitar.length-1;i>=0;i--){const b=bitar[i];b.m.rotation.y+=dt*1.6;b.m.position.y=b.y+sin(tid*2+b.i)*.3;
  const d=hypot(b.x-p.x,b.y-p.y-(J.lage==='fot'?1:0),b.z-p.z);if(J.lage==='fot'&&d<2.7||J.lage==='skepp'&&!b.o&&d<7||J.lage==='fot'&&!b.o&&d<4.5){V.remove(b.m,b.str);bitar.splice(i,1);S.delar.push(b.i);spara();hud();puff(b.x,b.y,b.z,8,DELAR[b.i].farg,.6);latt(659,880,1175);
   sag(S.delar.length<5?`Du hittade ${DELAR[b.i].namn}! ${5-S.delar.length} delar kvar.`.replace('1 delar','1 del'):'Alla delar är hittade! Flyg till mitten och bygg galaxen.',4)}
  else if(J.lage==='skepp'&&b.o&&d<25&&msgT<=0)sag('Hoppa ut med E. Flyg upp till delen med mellanslag!',2)}};
const allmant=dt=>{for(let i=rok.length-1;i>=0;i--){const r=rok[i];r.t+=dt;if(r.t>r.d){V.remove(r.m);rok.splice(i,1);continue}r.m.position.x+=r.vx*dt;r.m.position.y+=r.vy*dt;r.m.position.z+=r.vz*dt;const q=r.t/r.d;r.m.scale.setScalar(max(.01,r.s*sin(min(1,q*1.15+.25)*PI)))}
 for(const s of stenar){s.m.rotation.y+=s.v*dt;s.m.rotation.x+=s.v*dt*.6}if(karna){karna.ring.rotation.y+=dt*.3;karna.ring.rotation.x=sin(tid*.4)*.2}if(snurr)snurr.rotation.y+=dt*.12;
 for(const o of oar)if(o.frukt){if(o.frukt.t>0)o.frukt.t-=dt;o.frukt.m.visible=o.frukt.t<=0}};
const steg=dt=>{tid+=dt;J.cd-=dt;J.od-=dt;lagSkott-=dt;J.arm=max(0,(J.arm||0)-dt);if(msgT>0&&(msgT-=dt)<=0)$('#msg').style.opacity=0;
 if(J.lage==='skepp')stegSkepp(dt);else{sk.v*=1-min(1,dt*2);sk.roll*=1-min(1,dt*3);sk.pit*=1-min(1,dt*3)}
 if(J.lage==='fot')stegFot(dt);
 if(J.lage==='hopp'){const h=J.hopp;h.t+=dt/h.d;const t=min(1,h.t),e=t*t*(3-2*t);J.x=h.a[0]+(h.b[0]-h.a[0])*e;J.y=h.a[1]+(h.b[1]-h.a[1])*e+sin(t*PI)*5;J.z=h.a[2]+(h.b[2]-h.a[2])*e;J.eld=true;if(t>=1)h.efter()}
 if((ner.skjut||mus)&&J.lage!=='hopp')skjut();
 for(const z of zomb.slice())stegZ(z,dt);stegSkott(dt);stegBitar(dt);allmant(dt);
 const S=D.g[gi];tips(kanBygga()?'E: Bygg galaxen!':J.lage==='skepp'&&naraO(sk,RD+18)?'E: Hoppa ut på ön':'');knappar();$('#raket').hidden=J.lage!=='fot'||!J.o;$('#raket b').style.width=J.raket*100+'%'};

// ---------- Figurernas läge och kameran ----------
const kp=new T.Vector3(),km=new T.Vector3();let kFast=true;
const figurer=()=>{const ute=J.lage!=='skepp';skepp.position.set(sk.x,sk.y+sin(tid*1.4)*.12,sk.z);skepp.rotation.set(sk.pit,sk.yaw,sk.roll);skepp.pilot.visible=!ute;skepp.lagor.forEach((f,i)=>f.scale.set(1,1,.25+abs(sk.v)/22+.12*sin(tid*31+i)));
 hjalte.visible=ute;blob.visible=false;if(ute){hjalte.position.set(J.x,J.y,J.z);hjalte.rotation.set(J.o||J.lage==='hopp'?0:.35,J.yaw,0,'YXZ');const P=hjalte.parts,g=J.mark?sin(J.gang*1.5)*min(1,hypot(J.vx,J.vz)/4)*.8:.25;P.leg0.rotation.x=g;P.leg1.rotation.x=-g;P.arm0.rotation.x=-g;P.arm1.rotation.x=J.arm>0?-1.5:-1.25;if(J.od>0)hjalte.visible=(tid*12|0)%2===0;
  if(J.o&&J.lage==='fot'){blob.visible=true;blob.position.set(J.x,J.o.y+.05,J.z)}if(J.eld&&mode==='spel'&&Math.random()<.5)puff(J.x,J.y+.1,J.z,1,'#ffb84a',.28)}
 else if(J.od>0)skepp.visible=(tid*12|0)%2===0;if(ute||J.od<=0)skepp.visible=true};
const kamera=dt=>{const ute=J.lage!=='skepp',p=ute?J:sk,yaw=ute?J.yaw:sk.yaw;let d=((yaw-kyaw)%(2*PI)+3*PI)%(2*PI)-PI;kyaw+=d*(kFast?1:min(1,dt*(ute?7:4)));const av=ute?9:17,h=ute?4.6:6;
 F.set(p.x-sin(kyaw)*av,p.y+h,p.z-cos(kyaw)*av);kp.lerp(F,kFast?1:min(1,dt*9));F.set(p.x+sin(kyaw)*(ute?4:9),p.y+(ute?1.7:1),p.z+cos(kyaw)*(ute?4:9));km.lerp(F,kFast?1:min(1,dt*12));kFast=false;kam.position.copy(kp);kam.lookAt(km);sol.target.position.set(p.x,p.y,p.z)};
const q=new T.Vector3();
const pilar=()=>{const S=D.g[gi],p=J.lage==='skepp'?sk:J;let m=null,b=1e9,txt='';const kolla=(x,y,z,t)=>{const d=hypot(x-p.x,y-p.y,z-p.z);if(d<b){b=d;m=[x,y,z];txt=t}};
 if(zomb.length){const pa=J.lage==='fot'&&J.o&&J.o.skydd;const oz=zomb.some(z=>z.o);for(const z of zomb)if(pa?z.o===J.o:!oz||z.o)z.o&&!pa?kolla(z.o.x,z.o.y+4,z.o.z,'Zombie-ö'):kolla(z.x,z.y+3,z.z,z.fly?'Badkarszombie':'Zombie')}
 else if(bitar.length)bitar.forEach(o=>kolla(o.x,o.y,o.z,'Del'));else if(!S.klar)kolla(0,0,0,'Bygg här');
 const W=innerWidth,H=innerHeight,e=$('#mal');e.hidden=!m;if(m){q.set(...m).project(kam);const bak=q.z>1;let x=q.x*(bak?-1:1),y=q.y*(bak?-1:1);const inne=!bak&&abs(x)<.86&&abs(y)<.72;let r=90;if(!inne){if(bak)y=-.6;const f=max(abs(x)/.86,abs(y)/.72);x/=f||1;y/=f||1;r=Math.atan2(-y*H,x*W)*180/PI}else y=min(.72,y+46/H);q.set(p.x,p.y+(J.lage==='skepp'?4.2:3.1),p.z).project(kam);if(inne&&abs(x-q.x)*W/2<140&&abs(y-q.y)*H/2<56)y=q.y+116/H;
  e.style.transform=`translate(${(x+1)/2*W}px,${(1-y)/2*H}px)`;e.firstElementChild.style.transform=`rotate(${r}deg)`;e.lastElementChild.textContent=`${txt} ${Math.round(b)} m`}
 q.set(p.x,p.y+(J.lage==='skepp'?4.2:3.1),p.z).project(kam);$('#liv').style.transform=`translate(${(q.x+1)/2*W}px,${(1-q.y)/2*H}px)`};

// ---------- Bygga galaxen (pussel) ----------
const PLATS=[[50,17],[82,41],[70,79],[30,79],[18,41]];let B=null;
const oppnaBygge=()=>{slapp();mode='bygge';const ord=[2,4,0,3,1].map((v,i)=>(v+gi*2+i*0)%5);B={plats:ord,mal:ord.map((_,i)=>G.vrid?[1,3,2,1,3][(i+gi)%5]:0),rot:[0,0,0,0,0],klar:[],vald:0};$('#bygge').hidden=false;$('#vrid').hidden=!G.vrid;$('#btext').textContent=G.vrid?'Välj en bit. Vrid den så att den passar och tryck på rätt plats.':'Välj en bit och tryck på platsen där den passar.';$('#bsvar').textContent='';ritaB()};
const ritaB=()=>{const arm=[0,1].map(k=>{let s='';for(let t=0;t<=60;t++){const r=4+t*.68,a=t*.13+k*PI;s+=(t?'L':'M')+(50+sin(a)*r).toFixed(1)+' '+(50-cos(a)*r).toFixed(1)}return`<path d="${s}" fill="none" stroke="${G.kupol}" stroke-width="7" stroke-linecap="round" opacity="${.12+B.klar.length*.13}"/>`}).join('');
 $('#karta').innerHTML=`<svg viewBox="0 0 100 100">${arm}<circle cx="50" cy="50" r="7" fill="#fff3c4" opacity="${.35+B.klar.length*.13}"/></svg>`+B.plats.map((d,i)=>`<button data-i="${i}" style="left:${PLATS[i][0]}%;top:${PLATS[i][1]}%" aria-label="Plats ${i+1}">${bitSvg(d,B.mal[i],B.klar.includes(d))}</button>`).join('');
 $('#bitar').innerHTML=DELAR.map((d,i)=>B.klar.includes(i)?'':`<button data-i="${i}" aria-pressed="${B.vald===i}" aria-label="${d.namn}">${bitSvg(i,B.rot[i])}</button>`).join('')};
$('#bitar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;B.vald=+b.dataset.i;ton(520,.06,0,'sine',.08);ritaB()});
$('#vrid').addEventListener('click',()=>{if(B.vald<0)return;B.rot[B.vald]=(B.rot[B.vald]+1)%4;ton(440,.06,0,'sine',.08);ritaB()});
$('#karta').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||mode!=='bygge')return;const i=+b.dataset.i,d=B.plats[i];if(B.klar.includes(d))return;
 if(d===B.vald&&B.rot[d]===B.mal[i]){B.klar.push(d);B.vald=[0,1,2,3,4].find(k=>!B.klar.includes(k));if(B.vald===undefined)B.vald=-1;$('#bsvar').textContent='Den passar!';latt(659,880);ritaB();if(B.klar.length===5){mode='vanta';setTimeout(fest,900)}}
 else{$('#bsvar').textContent=d===B.vald?'Rätt plats! Vrid biten så att den passar.':'Den biten har en annan form. Prova en annan plats.';b.classList.add('fel');setTimeout(()=>b.classList.remove('fel'),350);ton(160,.15,0,'square',.05)}});
$('#but').addEventListener('click',()=>{$('#bygge').hidden=true;mode='spel'});

let festT=0;const fest=()=>{$('#bygge').hidden=true;$('#hud').hidden=true;const S=D.g[gi];S.klar=true;D.klara=max(D.klara,gi+1);spara();byggHimmel(G,1.25);visaGalax(.02);mode='fest';festT=0;latt(523,659,784,1047,1319,1568)};
const stegFest=dt=>{tid+=dt;festT+=dt;allmant(dt);const s=1-Math.pow(1-min(1,festT/3.5),3);snurr.scale.setScalar(max(.02,s*1.1));snurr.rotation.y+=dt*(1.4-s);if(festT<3&&Math.random()<dt*9)puff((Math.random()-.5)*40,(Math.random()-.5)*16,(Math.random()-.5)*40,3,DELAR[Math.random()*5|0].farg,1.1);
 const a=festT*.16+.6;kam.position.set(sin(a)*46,24,cos(a)*46);kam.lookAt(0,-4,0);skepp.visible=true;const b=a+.35;skepp.position.set(sin(b)*27,8,cos(b)*27);skepp.rotation.set(0,b+PI/2,-.2);skepp.pilot.visible=true;hjalte.visible=blob.visible=false;
 if(festT>4&&mode==='fest'){mode='festkort';const sista=D.g.every(g=>g.klar);ruta(sista?'Alla tre galaxer lyser igen!':`${G.namn} lyser igen!`,sista?`Du stoppade alla ${REGLER.zombier*3} zombierna och byggde tre galaxer. Du är en riktig galaxbyggare!`:`Bra byggt! ${3-D.g.filter(g=>g.klar).length===1?'En galax är':'Två galaxer är'} kvar.`,sista?[['Till menyn',tillMeny]]:[[`Flyg till ${GALAXER[nasta()].namn}`,()=>warp(nasta())],['Till menyn',tillMeny]],true)}};
const nasta=()=>max(0,D.g.findIndex(g=>!g.klar));
let warpT=0,warpTill=0;const warp=n=>{warpT=0;warpTill=n;mode='warp';sk.yaw=PI;sk.x=sk.z=0;sk.y=80;sk.roll=sk.pit=0;J.lage='skepp';kFast=true;ton(80,2,0,'sawtooth',.07,900)};
const stegWarp=dt=>{tid+=dt;warpT+=dt;sk.v=60;sk.z-=dt*(20+warpT*160);sk.roll=sin(warpT*3)*.15;kam.fov=52+min(1,warpT/1.6)*46;kam.updateProjectionMatrix();figurer();kamera(dt);kam.rotation.z+=warpT*.5;if(warpT>1.9){kam.fov=52;kam.updateProjectionMatrix();starta(warpTill)}};

// ---------- Rutor och meny ----------
const ruta=(h,t,kn,ned)=>{const r=$('#ruta');r.classList.toggle('ned',!!ned);r.querySelector('h2').textContent=h;r.querySelector('p').textContent=t;const d=r.querySelector('.rad');d.textContent='';kn.forEach(([n,f],i)=>{const b=document.createElement('button');b.textContent=n;if(!i)b.className='go';b.addEventListener('click',()=>{r.hidden=true;f()});d.append(b)});r.hidden=false;d.firstChild.focus()};
const paus=()=>{if(mode!=='spel')return;slapp();mode='paus';spara();ruta('Paus','Spelet är sparat.',[['Fortsätt',()=>{mode='spel'}],['Till menyn',tillMeny]])};
$('#paus').addEventListener('click',paus);$('#ljud').addEventListener('click',()=>{ljud=!ljud;$('#ljud').textContent=ljud?'Ljud på':'Ljud av'});
document.addEventListener('visibilitychange',()=>{if(document.hidden)paus()});
const starta=n=>{ladda(n);D.sist=n;spara();mode='spel';$('#meny').hidden=true;$('#ruta').hidden=true;$('#hud').hidden=false;kFast=true;slapp();knLage='';
 const S=D.g[n];sag(S.klar?'Den här galaxen är klar. Flyg runt och titta!':S.doda.length?'Välkommen tillbaka! Följ den gula pilen.':`Välkommen till ${G.namn}! Följ den gula pilen till zombierna.`,5)};
let vald=0;
const tillMeny=()=>{mode='meny';$('#hud').hidden=true;$('#meny').hidden=false;$('#bygge').hidden=true;vald=nasta();ladda(vald);meny()};
const oppen=i=>i===0||D.g[i-1].klar||D.g[i].klar;
const meny=()=>{$('#gval').innerHTML=GALAXER.map((g,i)=>`<button data-i="${i}" aria-pressed="${i===vald}" ${oppen(i)?'':'disabled style="opacity:.45;cursor:default"'}>${g.namn}${D.g[i].klar?' ✓':oppen(i)?'':' (låst)'}</button>`).join('');
 $('#nval').innerHTML=Object.entries(NIVA).map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===D.niva}">${n.namn}</button>`).join('');
 $('#farg').innerHTML=[['#ff8a2b','Orange'],['#2f8fff','Blå'],['#e23b4a','Röd'],['#35b56a','Grön'],['#8a4fe0','Lila'],['#f2f2f2','Vit']].map(([c,n])=>`<button data-c="${c}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${c===D.farg}"></button>`).join('');
 const nagot=D.g.some(g=>g.doda.length||g.klar);$('#spela').textContent=D.g[vald].klar?'Titta på galaxen':D.g[vald].doda.length?'Fortsätt':'Spela!';$('#om').hidden=!nagot};
$('#gval').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){vald=+b.dataset.i;ladda(vald);meny()}});
$('#nval').addEventListener('click',e=>{const b=e.target.closest('button');if(b){D.niva=b.dataset.k;spara();meny()}});
$('#farg').addEventListener('click',e=>{const b=e.target.closest('button');if(b){D.farg=b.dataset.c;spara();kla();meny()}});
$('#spela').addEventListener('click',()=>{ljudPa();starta(vald)});
$('#om').addEventListener('click',()=>ruta('Börja om?','Alla tre galaxer blir trasiga igen och zombierna kommer tillbaka.',[['Nej, behåll',()=>{}],['Ja, börja om',()=>{const n=D.niva,f=D.farg;D=tomt();D.niva=n;D.farg=f;spara();tillMeny()}]]));
// menybilden: skeppet svävar och hjälten står på en ö bredvid
const stegMeny=dt=>{tid+=dt;allmant(dt);const o=oar[0],smal=innerWidth<=700;sk.x=o.x+(smal?0:3);sk.z=o.z+24;sk.y=o.y+9;for(const z of zomb)if(z.fly)stegMenyFly(z,dt);
 skepp.visible=true;skepp.pilot.visible=true;skepp.position.set(o.x-1,o.y+12+sin(tid)*.5,o.z+22);skepp.rotation.set(.1,-.75+sin(tid*.5)*.12,sin(tid*.8)*.06);skepp.lagor.forEach((f,i)=>f.scale.set(1,1,.8+.15*sin(tid*31+i)));
 hjalte.visible=true;hjalte.position.set(o.x-1.5,o.y,o.z+13.2);hjalte.rotation.set(0,.25+sin(tid*.7)*.2,0);hjalte.parts.arm0.rotation.x=-2.7+sin(tid*5)*.25;hjalte.parts.arm1.rotation.x=-.4;hjalte.parts.leg0.rotation.x=hjalte.parts.leg1.rotation.x=0;blob.visible=false;
 for(const z of zomb)if(z.o===o){z.g+=dt;z.m.position.set(z.x,z.y,z.z);z.m.rotation.set(0,sin(z.g*.6)*.8,sin(z.g*3)*.05)}
 const s=smal?0:7;kam.position.set(o.x+s*.75,o.y+8,o.z+38);kam.lookAt(o.x+s*.75,o.y+(smal?2:7),o.z+10);sol.target.position.set(o.x,o.y,o.z+12)};
const stegMenyFly=(z,dt)=>{z.a+=z.fart*dt;z.m.position.set(sin(z.a)*z.rad,z.hh,cos(z.a)*z.rad);z.m.rotation.y=z.a};

// ---------- Loop ----------
let seg=20,fr=0,sist=0;
const bild=dt=>{
 if(mode==='meny')stegMeny(dt);else if(mode==='fest'||mode==='festkort')stegFest(dt);else if(mode==='warp')stegWarp(dt);
 else{if(mode==='spel')steg(dt);if(mode==='spel'||mode==='bygge'||mode==='paus'||mode==='vanta'){figurer();kamera(dt);kam.updateMatrixWorld();pilar()}}
 himmel.position.copy(kam.position);stjarnor.position.copy(kam.position);sol.position.copy(sol.target.position).addScaledVector(SOL,60)};
const loop=nu=>{requestAnimationFrame(loop);if(window.GALAX.stopp)return;if(soft&&nu-sist<30)return;const raw=(nu-sist)/1000;sist=nu;bild(min(.05,raw||.016));R.render(scen,kam);
 if(!soft&&raw<.5){seg+=(raw*1000-seg)*.05;if(++fr%60===0&&seg>38){if(R.getPixelRatio()>1){R.setPixelRatio(1);storlek()}else if(sol.castShadow)sol.castShadow=false;else if(R.getPixelRatio()>.5){R.setPixelRatio(R.getPixelRatio()*.8);storlek()}seg=20}}};
// för provkörning
window.GALAX={stopp:false,steg:(n,dt=.033)=>{for(let i=0;i<n;i++)bild(dt)},rita:()=>R.render(scen,kam),ner,sk,J,D:()=>D,zomb:()=>zomb,oar:()=>oar,bitar:()=>bitar,mode:()=>mode,handling,starta,soft};
tillMeny();requestAnimationFrame(loop);
}
