// Figurer och saker, byggda av enkla former och ihopslagna så att de går snabbt att rita.
const FIG=(()=>{
const T=THREE,DARK='#2a1a4a',mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
// FIG.use väljer material: 'fin' (moderna ljus och skuggor), 'snabb' eller 'soft'
let VC=null,LIN=false;const use=q=>{LIN=q==='fin';VC=LIN?new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}):new T.MeshLambertMaterial({vertexColors:true})};
const col=c=>{const k=new T.Color(c);return LIN?k.convertSRGBToLinear():k};
// kloss med mjukt rundade kanter
const rgeo={};const rbox=(w,h,d)=>{const key=w+','+h+','+d;if(rgeo[key])return rgeo[key];
 const H=[w/2,h/2,d/2],R=Math.min(.09,Math.min(w,h,d)*.24),P=[],N=[],I=[],id=(s,a)=>((s[0]>0?1:0)+(s[1]>0?2:0)+(s[2]>0?4:0))*3+a;
 for(let k=0;k<8;k++){const s=[k&1?1:-1,k&2?1:-1,k&4?1:-1];for(let a=0;a<3;a++)for(let b=0;b<3;b++){P.push(s[b]*(b===a?H[b]:H[b]-R));N.push(b===a?s[b]:0)}}
 const tri=(a,b,c)=>{const p=i=>new T.Vector3(P[i*3],P[i*3+1],P[i*3+2]),A=p(a),B=p(b),C=p(c),n=B.clone().sub(A).cross(C.clone().sub(A));n.dot(A.add(B).add(C))>0?I.push(a,b,c):I.push(a,c,b)},quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)},S=[-1,1];
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,v=(x,y,z,f)=>{const s=[];s[a]=x;s[b]=y;s[c]=z;return id(s,f)};
  for(const s of S){quad(v(s,-1,-1,a),v(s,1,-1,a),v(s,1,1,a),v(s,-1,1,a));for(const t of S)quad(v(s,t,-1,a),v(s,t,1,a),v(s,t,1,b),v(s,t,-1,b))}}
 for(let k=0;k<8;k++)tri(k*3,k*3+1,k*3+2);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return rgeo[key]=g};
const add=(g,geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m};
const box=(g,w,h,d,c,...p)=>add(g,rbox(w,h,d),c,...p);
const cyl=(g,a,b,h,n,c,...p)=>add(g,new T.CylinderGeometry(a,b,h,n),c,...p);
const ball=(g,r,c,...p)=>add(g,new T.SphereGeometry(r,8,6),c,...p);
const bake=root=>{
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),P=[],N=[],C=[],I=[];
 root.traverse(o=>{if(!o.isMesh)return;const s=o.geometry.clone();s.applyMatrix4(inv.clone().multiply(o.matrixWorld));
  const p=s.attributes.position.array,n=s.attributes.normal.array,c=LIN?o.material.color.clone().convertSRGBToLinear():o.material.color,k=P.length/3;
  for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c.r,c.g,c.b)}
  if(s.index)for(const i of s.index.array)I.push(i+k);else for(let i=0;i<p.length/3;i++)I.push(i+k)});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
 return new T.Mesh(g,VC)};
// rörliga delar (pivots) bakas var för sig
const bakeParts=(g,parts)=>{Object.values(parts).forEach(p=>g.remove(p));const out=new T.Group();out.add(bake(g));out.parts={};
 for(const k in parts){const p=parts[k],q=new T.Group();q.position.copy(p.position);p.position.set(0,0,0);p.rotation.set(0,0,0);p.updateMatrixWorld(true);q.add(bake(p));out.add(q);out.parts[k]=q}return out};
const copy=f=>{const o=new T.Group();o.parts={};f.children.forEach(c=>{const n=c.clone();o.add(n);for(const k in f.parts)if(f.parts[k]===c)o.parts[k]=n});return o};
const piv=(g,x,y,z)=>{const p=new T.Group();p.position.set(x,y,z);g.add(p);return p};

const face=(g,y,z,mouth=true)=>{for(const x of[-.2,.2]){box(g,.12,.19,.05,DARK,x,y,z);box(g,.045,.06,.03,'#ffffff',x+.025,y+.045,z+.025)}if(mouth)add(g,new T.TorusGeometry(.16,.03,4,8,Math.PI),DARK,0,y-.17,z,0,0,Math.PI)};
const weapon=(a,k)=>{const w=new T.Group();w.position.set(0,-.66,.12);a.add(w);
 if(k==='svard'){cyl(w,.05,.05,.34,6,'#6b3f22',0,0,.05,Math.PI/2);box(w,.42,.1,.1,'#ffd23f',0,0,.25);box(w,.17,.06,1.15,'#dfe8f2',0,0,.86);cyl(w,0,.12,.2,4,'#dfe8f2',0,0,1.5,Math.PI/2,Math.PI/4)}
 if(k==='hammare'){cyl(w,.06,.06,1.1,6,'#8a5a2e',0,0,.4,Math.PI/2);box(w,.72,.42,.42,'#8592a6',0,0,1.05);for(const x of[-.38,.38])box(w,.08,.48,.48,'#56627a',x,0,1.05)}
 if(k==='bage'){add(w,new T.TorusGeometry(.75,.05,4,10,Math.PI),'#8a5a2e',0,0,-.1,0,-Math.PI/2,-Math.PI/2);box(w,.03,1.5,.03,'#fff',0,0,-.1);cyl(w,.025,.025,1.1,5,'#d9a441',0,0,.3,Math.PI/2)}
 w.rotation.x=k==='bage'?1:-.35};
const hero=look=>{
 const g=new T.Group(),c=look.color,sash=c==='#2f6fe0'?'#ffd23f':'#19b5b0',rk=look.boots==='raket',P={};
 [-1,1].forEach((s,i)=>{const l=P['leg'+i]=piv(g,s*.22,.76,0);box(l,.36,.62,.4,c,0,-.31,0);box(l,rk?.42:.38,rk?.36:.18,.5,rk?'#c7d0dc':DARK,0,rk?-.58:-.67,.04);if(rk)cyl(l,.1,.15,.3,8,'#d92f3a',0,-.5,-.34);
  const a=P['arm'+i]=piv(g,s*.57,1.45,0);box(a,.24,.62,.3,c,0,-.25,0);box(a,.22,.2,.28,look.skin,0,-.64,0);if(i)weapon(a,look.weapon)});
 box(g,.9,.78,.5,c,0,1.14,0);box(g,.95,.95,.85,look.skin,0,2.04,0);
 box(g,.94,.16,.54,sash,0,.84,0);box(g,.16,.34,.06,sash,.28,.66,.27);box(g,.1,.8,.03,DARK,0,1.14,.25,0,0,.5);box(g,1,.2,.72,sash,0,1.54,0);
 const t=P.tail=piv(g,-.3,1.54,-.36);box(t,.26,.1,.6,sash,0,0,-.3);box(t,.26,.1,.5,sash,0,-.1,-.8,-.4);
 if(look.hat!=='racer')face(g,2.08,.44,look.hat!=='huva');
 if(look.hat==='huva'){box(g,1.07,.3,.97,c,0,2.43,0);box(g,1.07,.36,.97,c,0,1.76,0);box(g,1.07,.9,.4,c,0,2.05,-.3);for(const x of[-.51,.51])box(g,.07,.5,.9,c,x,2.1,0);box(g,1.1,.12,1,sash,0,2.34,0)}
 if(look.hat==='hjalm'){add(g,new T.SphereGeometry(.76,12,6,0,6.2832,0,Math.PI/2),'#8f9db3',0,2.28,0);cyl(g,.8,.8,.1,12,'#56627a',0,2.29,0);box(g,.14,.4,.9,sash,0,2.92,0);for(const x of[-.52,.52])box(g,.1,.5,.45,'#8f9db3',x,2.05,0)}
 if(look.hat==='racer'){const st=c==='#f2f2f2'?'#d92f3a':'#ffffff',S=(R,k,...a)=>add(g,new T.SphereGeometry(R,...a),k,0,2.06,0);S(.84,c,20,12,0,6.2832,0,2.2);cyl(g,.7,.7,.1,16,DARK,0,1.6,0);S(.87,DARK,14,5,.4,2.34,1.12,.68);S(.86,st,3,6,1.36,.42,0,1.12);S(.86,st,3,10,1.36+Math.PI,.42,0,2.1);for(const x of[-.25,.25])box(g,.12,.18,.05,'#ffffff',x,2.1,.85,0,x*1.1,0)}
 if(look.hat==='har'){box(g,1.03,.24,.95,'#5b3420',0,2.52,-.02);box(g,1.03,.6,.25,'#5b3420',0,2.2,-.36);box(g,.5,.16,.2,'#5b3420',.2,2.42,.42);box(g,.3,.2,.3,'#5b3420',-.1,2.7,0,0,.5,.2)}
 return bakeParts(g,P)};
const princess=()=>{const g=new T.Group(),P={},h='#8a4b22',k='#f6cfae';
 [-1,1].forEach((s,i)=>{const a=P['arm'+i]=piv(g,s*.57,1.45,0);box(a,.24,.62,.3,'#ff8fc4',0,-.25,0);box(a,.22,.2,.28,k,0,-.64,0)});
 box(g,.9,.78,.5,'#ff8fc4',0,1.14,0);box(g,.95,.95,.85,k,0,2.04,0);cyl(g,.42,.92,.86,18,'#ff5fa8',0,.5,0);cyl(g,.93,.96,.12,18,'#ffd1e6',0,.12,0);cyl(g,.46,.46,.1,16,'#ffd23f',0,.92,0);
 face(g,2.08,.44,true);for(const x of[-.34,.34])box(g,.12,.07,.03,'#ff9db0',x,1.9,.43);
 box(g,1.07,.22,.97,h,0,2.5,0);box(g,1.07,1.35,.26,h,0,1.93,-.38);for(const x of[-.52,.52])box(g,.16,1.2,.6,h,x,1.98,-.12);box(g,.5,.16,.1,h,-.22,2.36,.46,0,0,.12);
 cyl(g,.4,.36,.16,12,'#ffd23f',0,2.69,0);for(let i=0;i<6;i++){const a=i/6*6.283;cyl(g,0,.11,.26,5,'#ffd23f',Math.sin(a)*.34,2.88,Math.cos(a)*.34)}box(g,.13,.13,.08,'#e5304d',0,2.7,.39,0,0,.78);return bakeParts(g,P)};
const zombie=sh=>{
 const g=new T.Group(),P={},c=sh?'#79b85a':'#a3d977',d=sh?'#4f7f3c':'#74a84f';
 const pts=[[0,0],[.92,0],[.84,.95],[.7,1.28],[.45,1.5],[.2,1.59],[0,1.61]].map(p=>new T.Vector2(...p));
 add(g,new T.LatheGeometry(pts,18),c,0,.6,0).scale.z=.75;cyl(g,.95,.95,.1,18,d,0,.62,0).scale.z=.76;
 [-.66,-.22,.22,.66].forEach((x,i)=>{const l=P['leg'+i]=piv(g,x,.6,0);box(l,.17,.6,.2,d,0,-.3,0)});
 for(const x of[-.34,.34]){box(g,.17,.22,.12,DARK,x,1.55,.57);box(g,.06,.07,.04,'#ffffff',x+.04,1.6,.63)}
 add(g,new T.TorusGeometry(.33,.05,4,10,Math.PI),DARK,0,1.3,.7,-.04,0,Math.PI);
 if(sh){const s=P.shield=piv(g,0,0,0),r=(R,d,col,z)=>cyl(s,R,R,d,20,col,.45,.98,z,Math.PI/2);r(.78,.12,'#6b3f22',.95);r(.64,.16,'#e8a13a',.96);r(.36,.2,'#d92f3a',.96);ball(s,.14,'#dfe8f2',.45,.98,1.07)}
 return bakeParts(g,P)};
const nisse=()=>{const g=new T.Group();box(g,.8,.8,.5,'#3f7fbf',0,.6,0);for(const x of[-.2,.2])box(g,.3,.25,.45,DARK,x,.12,.03);box(g,.8,.7,.7,'#f0c39a',0,1.3,0);box(g,.84,.5,.2,'#f4f1ea',0,1.05,.34);ball(g,.12,'#e88f78',0,1.32,.4);for(const x of[-.18,.18])box(g,.09,.13,.04,DARK,x,1.45,.36);cyl(g,.06,.58,1,8,'#c9283a',0,2.1,0);ball(g,.14,'#ffffff',0,2.62,0);for(const x of[-.5,.5])box(g,.2,.6,.28,'#3f7fbf',x,.65,0);return bake(g)};
const G=f=>(...a)=>{const g=new T.Group();f(g,...a);return bake(g)};
const gran=G(g=>{box(g,.35,.6,.35,'#7a4a28',0,.3,0);[[1.9,.95],[1.45,1.6],[.95,2.2]].forEach(([w,y])=>{box(g,w,.5,w,'#2f7d4f',0,y,0);box(g,w*.86,.14,w*.86,'#ffffff',0,y+.31,0)})});
const julgran=G(g=>{box(g,.8,1,.8,'#7a4a28',0,.5,0);[[4.4,1.4],[3.6,2.4],[2.7,3.4],[1.7,4.4]].forEach(([w,y],i)=>{box(g,w,1,w,'#23744a',0,y,0);for(let j=0;j<4;j++)box(g,.32,.32,.32,['#ff4d5e','#ffd23f','#58c4ea','#ff8fc4'][(i+j)%4],-w/2+w*(j+.5)/4,y-.2,w/2+.05)});box(g,.8,.8,.2,'#ffd23f',0,5.4,0,0,0,Math.PI/4);box(g,.8,.8,.2,'#ffd23f',0,5.4,0)});
const livtrad=G(g=>{box(g,.6,1.8,.6,'#8a5a2e',0,.9,0);box(g,2.6,.8,2,'#57b845',0,2.1,0);box(g,1.8,.7,1.5,'#74d05f',0,2.8,0);box(g,.9,.4,.8,'#fff',0,3.3,0)});
const frukt=G(g=>{box(g,.36,.36,.36,'#ff3d55');box(g,.08,.16,.08,'#6b3f22',0,.24,0)});
const kloss=G((g,k='a')=>{const[c,l,h]={a:['#7a4ff0','#c9b5ff','#37e6d4'],b:['#1fb8a9','#b8fff2','#7a4ff0'],c:['#f0539b','#ffd0e6','#ffd23f']}[k];box(g,.95,.95,.95,c,0,.55,0);for(const x of[-.42,.42])for(const z of[-.42,.42])box(g,.2,1.1,.2,h,x,.55,z);for(const r of[0,Math.PI/2]){const p=new T.Group();p.position.y=.55;p.rotation.y=r;g.add(p);for(const z of[-.5,.5]){if(k==='a')cyl(p,.25,.25,.06,16,l,0,0,z,Math.PI/2);if(k==='b')cyl(p,.32,.32,.06,3,l,0,-.04,z,Math.PI/2,z>0?Math.PI:Math.PI);if(k==='c'){box(p,.36,.36,.06,l,0,0,z);box(p,.36,.36,.06,l,0,0,z,0,0,Math.PI/4)}}}});
const kista=G((g,open)=>{box(g,1.1,.5,.75,'#a8642f',0,.25,0);for(const x of[-.42,.42])box(g,.14,.53,.79,'#ffd23f',x,.26,0);if(open){box(g,1,.04,.65,'#3a2010',0,.5,0);box(g,1.1,.7,.16,'#a8642f',0,.8,-.42)}else{box(g,1.14,.28,.79,'#c47a3c',0,.64,0);box(g,.22,.28,.1,'#ffd23f',0,.52,.4)}});
const paket=G((g,c,b)=>{box(g,.8,.7,.8,c,0,.35,0);box(g,.83,.73,.16,b,0,.35,0);box(g,.16,.73,.83,b,0,.35,0);for(const s of[-1,1])box(g,.3,.12,.16,b,s*.16,.78,0,0,0,s*.4)});
const snogubbe=G(g=>{box(g,1,.8,1,'#fff',0,.4,0);box(g,.75,.6,.75,'#fff',0,1.1,0);box(g,.55,.5,.55,'#fff',0,1.62,0);box(g,.1,.1,.35,'#ff8a2a',0,1.6,.4);for(const x of[-.14,.14])box(g,.08,.08,.04,DARK,x,1.73,.28);box(g,.65,.08,.65,DARK,0,1.9,0);box(g,.42,.35,.42,DARK,0,2.1,0);box(g,.8,.14,.8,'#d92f3a',0,1.38,0)});
const hus=G(g=>{box(g,10,3,6,'#b8433a',0,1.5,0);for(const x of[-5,5])for(const z of[-3,3])box(g,.4,3,.4,'#fff',x,1.5,z);box(g,10.8,.35,6.8,'#fff',0,3.18,0);box(g,1.5,2,.2,'#6b3f22',0,1,3.02);box(g,.16,.16,.16,'#ffd23f',.5,1,3.16);for(const x of[-3.2,3.2]){box(g,1.7,1.3,.12,'#fff',x,1.7,3.02);box(g,1.4,1,.14,'#ffe48a',x,1.7,3.05);box(g,.1,1,.18,'#fff',x,1.7,3.05)}for(let i=0;i<10;i++)box(g,.2,.2,.2,['#ffd23f','#58c4ea','#8ee06a'][i%3],-4.6+i*1.02,2.85,3.45)});
const skorsten=G(g=>{box(g,1,1.5,1,'#8c3b33',0,.75,0);box(g,1.15,.2,1.15,'#fff',0,1.55,0)});
const ring=G(g=>{const c=['#37e6d4','#7a4ff0','#ff8fc4','#c9b5ff'];for(let k=0;k<4;k++)for(let i=0;i<8;i++){const a=i/8*6.2832+k*.35,r=.22+k*.34;box(g,.3,.3,.08,c[(k+i)%4],Math.sin(a)*r,Math.cos(a)*r,0,0,0,-a)}});
const stjarna=G(g=>{box(g,.7,.7,.2,'#ffd23f',0,0,0);box(g,.7,.7,.2,'#ffe78a',0,0,0,0,0,Math.PI/4)});

// ---------- Hjälpare i de andra världarna ----------
const hjalpare=G((g,k)=>{const O={troll:['#6a3fb5','#f0c39a'],hjalte:['#e0364c','#c68a5c'],rymd:['#eef2f8','#f0c39a'],dino:['#a8642f','#d99f70']}[k];
 box(g,.8,.8,.5,O[0],0,.6,0);for(const x of[-.2,.2])box(g,.3,.25,.45,DARK,x,.12,.03);for(const x of[-.5,.5])box(g,.2,.6,.28,O[0],x,.65,0);box(g,.8,.7,.7,O[1],0,1.3,0);for(const x of[-.18,.18])box(g,.1,.15,.04,DARK,x,1.4,.36);
 if(k==='troll'){cyl(g,.62,.62,.1,14,'#3f2a86',0,1.7,0);cyl(g,.05,.42,.9,12,'#6a3fb5',0,2.15,0,0,0,.12);box(g,.84,.4,.2,'#e8e4f4',0,1.02,.34);box(g,.2,.2,.06,'#ffd23f',0,1.95,.36,0,0,.78)}
 if(k==='hjalte'){box(g,.84,.2,.74,'#2f6fe0',0,1.42,0);for(const x of[-.18,.18])box(g,.15,.12,.04,'#ffffff',x,1.42,.38);box(g,.95,1,.1,'#ffd23f',0,.7,-.33,.15);box(g,.84,.22,.74,'#3a2418',0,1.72,0)}
 if(k==='rymd'){add(g,new T.SphereGeometry(.72,14,8,0,6.2832,0,1.3),'#eef2f8',0,1.3,-.05);box(g,.5,.6,.3,'#8592a6',0,.7,-.38);box(g,.3,.2,.06,'#37b6e6',0,.75,.26)}
 if(k==='dino'){box(g,.9,.35,.8,'#5b3420',0,1.72,0);box(g,.86,.35,.2,'#5b3420',0,1.05,.32);box(g,.6,.14,.14,'#f4f1ea',0,1.98,0)}});

// ---------- Nya fiender ----------
const FI={};
FI.drake=()=>{const g=new T.Group(),P={},c='#2fa7a0',d='#1f7470',m='#ffd98a';
 box(g,.95,.85,1.3,c,0,1,0);box(g,.7,.6,1.1,m,0,.8,.14);for(const x of[-.34,.34])for(const z of[-.35,.4])box(g,.28,.35,.32,d,x,.45,z);
 box(g,.5,.5,.5,c,0,1.4,.7);box(g,.85,.7,.75,c,0,1.85,.95);box(g,.62,.34,.5,c,0,1.75,1.45);for(const x of[-.15,.15])box(g,.09,.08,.05,d,x,1.83,1.71);
 for(const x of[-.36,.36]){box(g,.16,.26,.2,'#ffffff',x,2,1.22);box(g,.1,.17,.08,DARK,x,1.99,1.33);cyl(g,.02,.11,.42,7,'#fff3d0',x*.8,2.35,.75,-.5)}
 for(let i=0;i<4;i++)box(g,.14,.26,.26,'#ff8a3c',0,1.5-i*.06,-.1-i*.3,.78);
 const t=P.tail=piv(g,0,.95,-.6);box(t,.5,.45,.6,c,0,0,-.2);box(t,.32,.3,.6,c,0,.05,-.7);box(t,.4,.12,.4,'#ff8a3c',0,.1,-1.1,0,.78);
 const j=P.jaw=piv(g,0,1.58,1.1);box(j,.56,.16,.7,m,0,-.04,.2);
 [-1,1].forEach((s,i)=>{const w=P['wing'+i]=piv(g,s*.45,1.4,-.1);box(w,.9,.1,.16,d,s*.45,.05,.2);box(w,.85,.06,.7,'#ff8a3c',s*.45,0,-.12);box(w,.5,.06,.45,'#ff8a3c',s*1,0,-.02)});
 return bakeParts(g,P)};
FI.robot=()=>{const g=new T.Group(),P={},c='#e0364c',m='#8592a6';
 box(g,1.3,1,1,c,0,1.35,0);box(g,1.34,.16,1.04,'#3c4660',0,1.02,0);box(g,.95,.5,.1,'#17223a',0,1.5,.5);
 for(const x of[-.25,.25])box(g,.24,.14,.06,'#ffe45c',x,1.53,.55,0,0,x>0?.35:-.35);box(g,.4,.05,.06,'#ffe45c',0,1.34,.55);
 cyl(g,.04,.04,.4,6,m,0,2,0);ball(g,.12,'#ffe45c',0,2.25,0);for(const x of[-.6,.6])cyl(g,.2,.2,.2,10,m,x*1.12,1.4,0,0,0,Math.PI/2);
 const l=P.leg=piv(g,0,.85,0);for(let i=0;i<4;i++)cyl(l,.3,.3,.09,12,i%2?m:'#56627a',0,-.1-i*.16,0);cyl(l,.45,.55,.18,14,'#3c4660',0,-.76,0);
 [-1,1].forEach((s,i)=>{const a=P['arm'+i]=piv(g,s*.78,1.4,0);box(a,.2,.6,.24,m,0,-.3,0);box(a,.36,.36,.4,c,0,-.7,0)});return bakeParts(g,P)};
FI.ufo=()=>{const g=new T.Group(),P={};const s=P.disc=piv(g,0,.6,0);cyl(s,.75,1.25,.22,20,'#b9c1da',0,.11,0);cyl(s,1.25,.6,.26,20,'#7a84a8',0,-.13,0);for(let i=0;i<8;i++){const a=i/8*6.2832;box(s,.18,.14,.18,i%2?'#ffd23f':'#ff5fa8',Math.sin(a)*1.14,0,Math.cos(a)*1.14)}
 ball(g,.5,'#b388ff',0,1.05,0);box(g,.42,.42,.1,'#ffffff',0,1.2,.42);box(g,.2,.24,.08,DARK,0,1.18,.49);for(const x of[-.2,.2]){cyl(g,.03,.03,.35,5,'#8a5fe0',x,1.6,0,0,0,-x);ball(g,.09,'#ffd23f',x*1.35,1.8,0)}return bakeParts(g,P)};
FI.dino=()=>{const g=new T.Group(),P={},c='#f0903a',d='#b85f22';
 box(g,1.15,1,1.8,c,0,1.05,-.2);box(g,.95,.3,1.5,'#ffe0a8',0,.6,-.15);for(let i=0;i<3;i++)box(g,.5,.12,.3,d,0,1.56,.3-i*.5);
 const h=P.head=piv(g,0,1.25,.7);box(h,1.6,1.25,.2,'#c8452f',0,.35,.05);for(let i=0;i<5;i++)cyl(h,0,.14,.25,6,'#ffe0a8',-.7+i*.35,1.05-Math.abs(i-2)*.08,.05);box(h,.85,.75,.8,c,0,.05,.5);box(h,.6,.45,.4,'#ffe0a8',0,-.08,1);
 for(const x of[-.3,.3]){cyl(h,.02,.12,.8,8,'#fff8e8',x,.5,1,1.05);box(h,.14,.22,.18,'#ffffff',x*1.35,.18,.72);box(h,.1,.14,.08,DARK,x*1.4,.17,.82)}cyl(h,.02,.11,.35,8,'#fff8e8',0,.22,1.2,.5);
 [[-.38,.4],[.38,.4],[-.38,-.8],[.38,-.8]].forEach(([x,z],i)=>{const l=P['leg'+i]=piv(g,x,.65,z);box(l,.36,.65,.4,d,0,-.32,0)});
 const t=P.tail=piv(g,0,1.05,-1.05);box(t,.5,.5,.6,c,0,0,-.2);box(t,.3,.3,.6,c,0,-.05,-.65);return bakeParts(g,P)};

// ---------- Landskap ----------
const svamptrad=G((g,c)=>{cyl(g,.22,.34,1.3,10,'#efe6ff',0,.65,0);add(g,new T.SphereGeometry(1.05,14,6,0,6.2832,0,1.6),c,0,1.15,0);cyl(g,1.04,.5,.14,14,'#d9c6ff',0,1.1,0);for(let i=0;i<5;i++){const a=i*1.26;ball(g,.15,'#fff6c9',Math.sin(a)*.65,1.95,Math.cos(a)*.65)}ball(g,.17,'#fff6c9',0,2.18,0)});
const trolltrad=G(g=>{cyl(g,.2,.34,1.4,8,'#5a3f7a',0,.7,0,0,0,.06);for(const[x,y,z,r,c]of[[0,2,0,.95,'#3d6fd1'],[.6,1.65,.2,.6,'#4f86e6'],[-.55,1.75,.1,.62,'#335eb8'],[.1,2.65,0,.6,'#6aa0f2']])add(g,new T.SphereGeometry(r,10,8),c,x,y,z)});
const slott=G(g=>{const s='#8c7fb8',l='#a497cf';box(g,23,4,4.4,s,0,2,0);for(let i=0;i<12;i++)box(g,1,.6,.6,l,-11+i*2,4.3,2);for(const x of[-7.5,7.5])for(const k of[-1.6,0,1.6]){box(g,.8,1.6,.2,'#ffe48a',x+k,2.2,2.2);box(g,1,.2,.3,l,x+k,1.35,2.25)}
 box(g,3,3.2,.3,l,0,1.6,2.15);box(g,2.3,2.7,.3,'#5b3420',0,1.35,2.3);box(g,.2,.2,.2,'#ffd23f',.7,1.3,2.5);
 for(const[x,h,r]of[[-11.5,7,1.9],[11.5,7,1.9],[-3.4,8,1.5],[3.4,8,1.5]]){cyl(g,r,r*1.08,h,16,l,x,h/2,0);cyl(g,r*1.2,r*1.2,.35,16,s,x,h,0);cyl(g,0,r*1.35,3,16,'#5a35a8',x,h+1.6,0);for(const y of[h*.45,h*.75])box(g,.6,1,.2,'#ffe48a',x,y,r);ball(g,.22,'#ffd23f',x,h+3.2,0)}});
const kittel=G(g=>{add(g,new T.SphereGeometry(.5,12,8),'#3a3f4c',0,.48,0);cyl(g,.46,.46,.14,14,'#565d70',0,.85,0);cyl(g,.38,.38,.06,14,'#8ee06a',0,.91,0);ball(g,.12,'#c4f5a8',.12,.98,.05);ball(g,.08,'#c4f5a8',-.14,.97,.1)});
const bocker=G(g=>{[['#d92f3a',.1],['#2f6fe0',-.2],['#2f9e57',.25],['#ffd23f',0]].forEach(([c,r],i)=>{box(g,.85,.2,.62,c,0,.11+i*.21,0,0,r);box(g,.78,.13,.62,'#fff8e8',.02,.11+i*.21,.03,0,r)})});
const lykta=G((g,c)=>{cyl(g,.07,.1,2.2,8,'#3c4660',0,1.1,0);box(g,.44,.5,.44,c,0,2.35,0);box(g,.54,.1,.54,'#3c4660',0,2.65,0)});
const huskloss=G((g,w,h,d,c,t)=>{box(g,w,h,d,c,0,h/2,0);box(g,w+.3,.3,d+.3,'#eef2f8',0,h,0);const n=Math.floor(w/1.5);for(let y=1.5;y<h-.5;y+=1.35)for(let i=0;i<n;i++)box(g,.85,.8,.12,(i*7+y*3|0)%4?'#bfe9ff':'#ffe48a',(i-(n-1)/2)*1.5,y,d/2+.02);box(g,1.1,1,.14,'#3c4660',0,.5,d/2+.03);
 if(t){box(g,w*.8,.3,.9,t,0,1.25,d/2+.4,.25)}for(let y=1.5;y<h-.5;y+=1.35)for(const z of[-d/4,d/4])for(const s of[-1,1])box(g,.12,.8,.8,'#bfe9ff',s*(w/2+.02),y,z)});
const stadstrad=G(g=>{box(g,1,.4,1,'#b9c1da',0,.2,0);cyl(g,.13,.17,1.2,8,'#7a4a28',0,.9,0);for(const[x,y,z,r]of[[0,1.9,0,.75],[.4,1.6,.2,.5],[-.4,1.65,.15,.5]])add(g,new T.SphereGeometry(r,10,8),'#4fb35a',x,y,z)});
const lada=G(g=>{box(g,.85,.8,.85,'#c98a4b',0,.4,0);for(const y of[.1,.7])box(g,.9,.14,.9,'#a8642f',0,y,0);box(g,.14,.75,.9,'#a8642f',0,.4,0)});
const brandpost=G(g=>{cyl(g,.24,.28,.7,12,'#e0364c',0,.38,0);add(g,new T.SphereGeometry(.26,12,6),'#e0364c',0,.75,0);for(const x of[-.28,.28])cyl(g,.1,.1,.16,8,'#ffd23f',x,.5,0,0,0,Math.PI/2);cyl(g,.34,.34,.1,12,'#8592a6',0,.06,0)});
const studs=G((g,c)=>{cyl(g,.85,.95,.35,18,'#3c4660',0,.17,0);cyl(g,.72,.72,.12,18,c,0,.38,0);cyl(g,.4,.4,.06,16,'#ffffff',0,.46,0)});
const kristall=G((g,c,l)=>{for(const[x,z,h,r,a]of[[0,0,2.3,.42,0],[.45,.15,1.4,.28,-.35],[-.42,.1,1.6,.3,.3],[.05,.4,.9,.24,.1]]){cyl(g,r*.75,r,h*.7,6,c,x,h*.35,z,0,0,a);cyl(g,0,r*.75,h*.35,6,l,x-Math.sin(a)*h*.52,h*.87,z,0,0,a)}});
const sten=G((g,c)=>{add(g,new T.DodecahedronGeometry(.75),c,0,.45,0,.4,.3,.2);add(g,new T.DodecahedronGeometry(.42),c,.75,.25,.25,1,.3,0)});
const bas=G(g=>{cyl(g,4,4.3,3.4,24,'#dfe5f2',0,1.7,0);cyl(g,4.25,4.25,.35,24,'#8592a6',0,3.45,0);for(let i=0;i<9;i++){const a=-1.4+i*.35;box(g,.9,1,.2,'#58d8ff',Math.sin(a)*4.1,2.1,Math.cos(a)*4.1,0,a)}box(g,1.8,2.2,.4,'#3c4660',0,1.1,4.15);box(g,.1,2,.46,'#58d8ff',0,1.1,4.17)});
const raketskepp=G(g=>{cyl(g,1.2,1.2,4,18,'#f4f6fb',0,3,0);cyl(g,0,1.2,2,18,'#e0364c',0,6,0);cyl(g,1.24,1.24,.4,18,'#e0364c',0,2,0);cyl(g,.8,1.1,.7,14,'#56627a',0,.7,0);for(const y of[3.2,4.3]){cyl(g,.42,.42,.2,14,'#8592a6',0,y,1.16,Math.PI/2);cyl(g,.3,.3,.24,14,'#58d8ff',0,y,1.18,Math.PI/2)}for(let i=0;i<3;i++){const a=i*2.094+.5;box(g,.2,2,1.1,'#e0364c',Math.sin(a)*1.5,1.1,Math.cos(a)*1.5,0,a)}});
const tunna=G((g,c)=>{cyl(g,.42,.42,.95,14,c,0,.48,0);for(const y of[.2,.75])cyl(g,.46,.46,.1,14,'#3c4660',0,y,0);box(g,.3,.3,.06,'#ffd23f',0,.48,.42,0,0,.78)});
const palm=G(g=>{for(let i=0;i<5;i++)cyl(g,.16,.24,.55,8,i%2?'#a8743f':'#8f5f30',Math.sin(i*.35)*.25,.27+i*.5,0,0,0,-.08*i);for(let i=0;i<7;i++){const a=i*.9;const l=new T.Group();l.position.set(.25,2.65,0);l.rotation.y=a;g.add(l);box(l,.42,.09,1,'#3fa648',0,.05,.5,.1);box(l,.34,.08,.8,'#57c25a',0,-.2,1.2,.6)}for(const x of[.08,.42])ball(g,.17,'#6b3f22',x,2.5,.15)});
const ormbunke=G(g=>{for(let i=0;i<7;i++){const l=new T.Group();l.rotation.y=i*.9;g.add(l);box(l,.3,.07,.9,'#2f8a45',0,.45,.4,-.5);box(l,.24,.06,.6,'#4db35a',0,.6,.95,.35)}});
const agg=G(g=>{add(g,new T.SphereGeometry(.45,14,10),'#fff3d8',0,.5,0).scale.y=1.3;for(const[x,y,z]of[[.2,.7,.33],[-.25,.5,.35],[.05,.3,.4],[-.1,.95,.2]])ball(g,.1,'#58b7c9',x,y,z);cyl(g,.6,.5,.2,12,'#a8743f',0,.1,0)});
const ben=G(g=>{box(g,.25,.25,1.3,'#f4ecd8',0,.15,0,0,.6);for(const s of[-1,1])for(const k of[-.14,.14])ball(g,.2,'#f4ecd8',s*.37+k*.8,.18,s*.55-k*.6)});
const vulkan=G(g=>{cyl(g,2.4,7,7,20,'#6b4a44',0,3.5,0);cyl(g,2.5,3.3,1.2,20,'#574039',0,6.5,0);cyl(g,2.1,2.1,.2,18,'#ff7a1a',0,7.1,0);for(const[a,w]of[[-.2,.9],[.5,.7],[-.9,.6]]){const l=new T.Group();l.rotation.y=a;g.add(l);box(l,w,6.4,.35,'#ff8a2a',0,3.9,4.6,-.58);box(l,w*.45,6.2,.4,'#ffd23f',0,3.95,4.62,-.58)}});
return{T,use,col,bake,bakeParts,copy,princess,hero,zombie,nisse,gran,julgran,livtrad,frukt,kloss,kista,paket,snogubbe,hus,skorsten,ring,stjarna,hjalpare,FI,svamptrad,trolltrad,slott,kittel,bocker,lykta,huskloss,stadstrad,lada,brandpost,studs,kristall,sten,bas,raketskepp,tunna,palm,ormbunke,agg,ben,vulkan,box,cyl,DARK,get VC(){return VC}}})();
