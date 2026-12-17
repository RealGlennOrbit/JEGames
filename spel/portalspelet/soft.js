// Reservritare: ritar 3D med vanlig processor när webbläsaren saknar WebGL.
// Mjuk skuggning, dimma och skärpa som anpassas efter hur snabb datorn är.
class SoftRenderer{
 constructor(){this.domElement=document.createElement('canvas');this.c=this.domElement.getContext('2d');this.s=.9;this.w=this.h=1;this.ms=20;this.n=0;
  this.M=new THREE.Matrix4();this.VP=new THREE.Matrix4();this.F=new THREE.Frustum();this.S=new THREE.Sphere();this.v=new Float32Array(9000);this.tw=new Float32Array(9000);this.tc=new Float32Array(9000);
  this.L={sky:[.8,.8,.8],gnd:[.5,.5,.6],sun:[.6,.6,.55],dir:[-.5,.8,.33],fog:[220,240,250],near:20,far:46}}
 setPixelRatio(){}
 setSize(w,h){this.w=w;this.h=h;this.alloc()}
 alloc(){const W=this.W=Math.max(2,Math.round(this.w*this.s)),H=this.H=Math.max(2,Math.round(this.h*this.s));
  this.domElement.width=W;this.domElement.height=H;this.img=this.c.createImageData(W,H);this.px=new Uint32Array(this.img.data.buffer);this.z=new Float32Array(W*H)}
 render(scene,cam){
  const t0=performance.now();
  scene.updateMatrixWorld();cam.updateMatrixWorld();this.VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.F.setFromProjectionMatrix(this.VP);
  this.px.fill(0);this.z.fill(0);const late=[];
  scene.traverseVisible(o=>{if(o.isMesh)o.material.transparent?late.push(o):this.mesh(o)});late.forEach(o=>this.mesh(o));
  this.c.putImageData(this.img,0,0);
  this.ms+=(performance.now()-t0-this.ms)*.2;
  if(++this.n%15===0){const s=this.ms>34?Math.max(.35,this.s*.85):this.ms<15?Math.min(1.6,this.s*1.12):this.s;if(s!==this.s){this.s=s;this.alloc()}}
 }
 // världskoordinater och belyst färg för varje hörn
 light(o,wp,wc,nv){
  const P=o.geometry.attributes.position.array,w=o.matrixWorld.elements,c=o.material.color,basic=o.material.isMeshBasicMaterial,C=o.material.vertexColors&&o.geometry.attributes.color.array,N=!basic&&o.geometry.attributes.normal.array,{sky,gnd,sun,dir}=this.L;
  for(let i=0;i<nv*3;i+=3){const x=P[i],y=P[i+1],z=P[i+2];
   wp[i]=w[0]*x+w[4]*y+w[8]*z+w[12];wp[i+1]=w[1]*x+w[5]*y+w[9]*z+w[13];wp[i+2]=w[2]*x+w[6]*y+w[10]*z+w[14];
   let r=C?C[i]:c.r,g=C?C[i+1]:c.g,b=C?C[i+2]:c.b;
   if(N){const a=N[i],d=N[i+1],e=N[i+2];let nx=w[0]*a+w[4]*d+w[8]*e,ny=w[1]*a+w[5]*d+w[9]*e,nz=w[2]*a+w[6]*d+w[10]*e;const l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=l;ny*=l;nz*=l;
    const k=ny*.5+.5,s=Math.max(0,nx*dir[0]+ny*dir[1]+nz*dir[2]);
    r*=gnd[0]+(sky[0]-gnd[0])*k+sun[0]*s;g*=gnd[1]+(sky[1]-gnd[1])*k+sun[1]*s;b*=gnd[2]+(sky[2]-gnd[2])*k+sun[2]*s}
   wc[i]=r*255;wc[i+1]=g*255;wc[i+2]=b*255}}
 mesh(o){
  const geo=o.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();
  if(!this.F.intersectsSphere(this.S.copy(geo.boundingSphere).applyMatrix4(o.matrixWorld)))return;
  const {W,H,L}=this,nv=geo.attributes.position.count,I=geo.index&&geo.index.array,op=o.material.transparent?o.material.opacity:1,m=this.VP.elements,hasFog=o.material.fog!==false;
  let wp,wc;
  if(o.userData.st){if(!o._w){o._w=new Float32Array(nv*3);o._c=new Float32Array(nv*3);this.light(o,o._w,o._c,nv)}wp=o._w;wc=o._c}
  else{if(this.tw.length<nv*3){this.tw=new Float32Array(nv*3);this.tc=new Float32Array(nv*3)}wp=this.tw;wc=this.tc;this.light(o,wp,wc,nv)}
  if(this.v.length<nv*6)this.v=new Float32Array(nv*6);const v=this.v,F=L.fog,fk=1/(L.far-L.near);
  for(let i=0,j=0;i<nv*3;i+=3,j+=6){const x=wp[i],y=wp[i+1],z=wp[i+2],d=m[3]*x+m[7]*y+m[11]*z+m[15],q=1/d;
   v[j]=((m[0]*x+m[4]*y+m[8]*z+m[12])*q*.5+.5)*W;v[j+1]=(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])*q*.5)*H;v[j+2]=q;
   let f=hasFog?(d-L.near)*fk:0;f=f<0?0:f>1?1:f;let r=wc[i],g=wc[i+1],b=wc[i+2];r+=(F[0]-r)*f;g+=(F[1]-g)*f;b+=(F[2]-b)*f;
   v[j+3]=r>255?255:r;v[j+4]=g>255?255:g;v[j+5]=b>255?255:b}
  const n=I?I.length:nv,px=this.px,zb=this.z;
  for(let i=0;i<n;i+=3){
   const a=(I?I[i]:i)*6,b=(I?I[i+1]:i+1)*6,d=(I?I[i+2]:i+2)*6,ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],dx=v[d],dy=v[d+1],A=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);
   if(A>=0)continue;const qa=v[a+2],qb=v[b+2],qd=v[d+2];if(qa<=0||qb<=0||qd<=0)continue;
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,dx)-.5)),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,dx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,dy)-.5)),y1=Math.min(H-1,Math.floor(Math.max(ay,by,dy)-.5));
   if(x0>x1||y0>y1)continue;
   const iA=1/A,ea=(by-dy)*iA,eb=(dy-ay)*iA,fa=(dx-bx)*iA,fb=(ax-dx)*iA,qx=ea*(qa-qd)+eb*(qb-qd),
    ra=v[a+3],ga=v[a+4],ba=v[a+5],rb=v[b+3],gb=v[b+4],bb=v[b+5],rd=v[d+3],gd=v[d+4],bd=v[d+5],
    flat=Math.abs(ra-rb)+Math.abs(ra-rd)+Math.abs(ga-gb)+Math.abs(ga-gd)+Math.abs(ba-bb)+Math.abs(ba-bd)<5,
    col=(255<<24|ba<<16|ga<<8|ra)>>>0,rx=ea*(ra-rd)+eb*(rb-rd),gx=ea*(ga-gd)+eb*(gb-gd),bX=ea*(ba-bd)+eb*(bb-bd);
   for(let y=y0;y<=y1;y++){
    const py=y+.5-dy,k0=x0+.5-dx,wa0=k0*ea+py*fa,wb0=k0*eb+py*fb;
    // räkna ut var raden börjar och slutar
    let lo=0,hi=x1-x0;
    if(ea>0)lo=Math.max(lo,-wa0/ea);else if(ea<0)hi=Math.min(hi,-wa0/ea);else if(wa0<0)continue;
    if(eb>0)lo=Math.max(lo,-wb0/eb);else if(eb<0)hi=Math.min(hi,-wb0/eb);else if(wb0<0)continue;
    const es=ea+eb,r0=1-wa0-wb0;if(es>0)hi=Math.min(hi,r0/es);else if(es<0)lo=Math.max(lo,r0/es);else if(r0<0)continue;
    lo=Math.ceil(lo-1e-6);hi=Math.floor(hi+1e-6);if(lo>hi)continue;
    const wa=wa0+lo*ea,wb=wb0+lo*eb;let q=qd+wa*(qa-qd)+wb*(qb-qd),k=y*W+x0+lo;const end=k+hi-lo;
    if(op<1){const f=1-op;for(;k<=end;k++,q+=qx)if(q>zb[k]){const u=px[k];if(u)px[k]=(255<<24|((u>>16&255)*f+ba*op)<<16|((u>>8&255)*f+ga*op)<<8|((u&255)*f+ra*op))>>>0;zb[k]=q}}
    else if(flat){for(;k<=end;k++,q+=qx)if(q>zb[k]){px[k]=col;zb[k]=q}}
    else{let r=rd+wa*(ra-rd)+wb*(rb-rd),g=gd+wa*(ga-gd)+wb*(gb-gd),l=bd+wa*(ba-bd)+wb*(bb-bd);
     for(;k<=end;k++,q+=qx,r+=rx,g+=gx,l+=bX)if(q>zb[k]){px[k]=(255<<24|(l<0?0:l>255?255:l)<<16|(g<0?0:g>255?255:g)<<8|(r<0?0:r>255?255:r))>>>0;zb[k]=q}}
   }}
 }
}
