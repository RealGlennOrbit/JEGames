// Världarna. Varje värld har färger, ljus, landskap och en egen fiende.
// b = byggverktyg från spel.js: b.put(namn,x,z,{y,ry,s,args}), b.solid(x,z,halvbredd,halvdjup,höjd,[y]), b.klippa(...), b.glow(...)
const VARLDAR={
jul:{namn:'Julvärlden',kort:['#58c4ea','#e8f8ff'],himmel:['#3fa5d8','#d8f1fb'],dimma:'#d8f1fb',ljus:['#ffffff','#b9b2e6','#fff0d2'],
 mark:['#eef5ff','#d3e4f6'],stig:'#d3cbe6',kant:'#b9d3ea',partikel:'#ffffff',fiende:'sköldzombien',
 start:[0,17],plats:[0,-4],hjalp:[3,14.5],hjalpText:['Nissen: Det finns något häftigt i kistan här borta åt vänster!','Nissen: Det sägs att en gömd portal finns uppe på klippan...'],
 is:[-15,7,6,5],
 klossar:[[7,15],[-10,17],[-15,7],[-22,1],[16,6],[23,-4],[7,-10],[-7,-10],[-24,-11],[22,15]],
 kistor:[[-5,14,0],[24,10,0],[-22,13,0],[11,-17,3.35],[22,-9,0]],livtrad:[[5,8],[-10,-10]],
 zombier:[[11,8],[-8,7],[-18,9],[18,1],[21,-7],[-6,-7],[8,-7]],skold:[[-19,-7],[14,-9.5]],special:[],
 hugg:[['paket',['#d92f3a','#ffd23f'],1],['paket',['#2f6fe0','#ffffff'],1],['snogubbe',[],2]],
 skog:[['gran',[],46]],portal:[-19,-20,3.5],
 bygg(b){b.put('hus',13,-17);b.solid(13,-17,5.4,3.4,3.35);b.put('skorsten',16.5,-18.5,{y:3.35});b.solid(16.5,-18.5,.6,.6,5,3.35);b.klippa(-17,-18,6,4,3.5,'#8f9cc4','#f7fbff');b.put('julgran',0,-17);b.solid(0,-17,1.6,1.6,6);
  for(const x of[-3,3])for(const z of[12,4])b.lykta(x,z,'#ffe48a');
  for(const[x,z]of[[-21.3,-18.5],[-16.8,-18.8]]){b.put('gran',x,z,{y:3.5,s:.7});b.solid(x,z,.3,.3,6,3.5)}}},

troll:{namn:'Trollkarlsskolan',kort:['#4a2f96','#e58fd0'],himmel:['#2c1f66','#c98fd6'],dimma:'#a88ad0',ljus:['#e6dcff','#5a4a9a','#ffd9b0'],
 mark:['#4f9a86','#3f8378'],stig:'#b9a9d6',kant:'#5a4a86',partikel:'#ffe9a0',upp:1,fiende:'eldsprutande draken',
 start:[0,17],plats:[0,-8],hjalp:[3,14],hjalpText:['Trollmor: Studsa på de rosa svamparna så kommer du högt upp!','Trollmor: Draken drar ett djupt andetag före elden. Spring åt sidan!'],
 zombier:5,skold:1,special:['drake',4],
 hugg:[['kittel',[],2],['bocker',[],1]],skog:[['trolltrad',[],20],['svamptrad',['#c0489a'],14]],portal:[7.5,-19.5,4],
 bygg(b){b.put('slott',0,-19);b.solid(0,-19,11.6,2.3,4.02);for(const[x,r]of[[-11.5,1.9],[11.5,1.9],[-3.4,1.5],[3.4,1.5]])b.solid(x,-19,r,r,11);
  b.studs(-7.5,-14,'#ff6fb5');b.studs(8,-14,'#ff6fb5');b.studs(-14,6,'#ff6fb5');
  for(const x of[-3,3])for(const z of[12,5,-2])b.lykta(x,z,'#ffd98a')},
 kistaHog:[-7.5,-19,4.02]},

hjalte:{namn:'Superhjältestaden',kort:['#ff8a4c','#ffe08a'],himmel:['#4f8fe0','#ffd9b0'],dimma:'#f3d3bd',ljus:['#ffffff','#a58fb0','#ffe2b8'],
 mark:['#cfd4e2','#c3c9da'],stig:'#6c7390',kant:'#8087a3',partikel:null,fiende:'studsroboten',
 start:[-18,12.5],plats:[15,-8],hjalp:[-14.5,14.5],hjalpText:['Kapten Kappa: Hoppa när studsroboten landar, annars träffar stöten dig!','Kapten Kappa: Studsmattorna tar dig upp på taken!'],
 vagar:{z:[10,-10],x:[-18,9.5],b:2},
 zombier:5,skold:1,special:['robot',4],
 hugg:[['lada',[],1],['brandpost',[],2]],skog:[['stadstrad',[],22]],portal:[-11,-19,4.2],
 bygg(b){for(const[x,h,c,t]of[[-21,6.5,'#6f8fd8'],[-11,4,'#f2a65a','#e0364c'],[-1,8,'#7fc6b8'],[9,4.2,'#e87f7f','#2f6fe0'],[20,7,'#9a86d6']]){b.put('huskloss',x,-18.5,{args:[7.4,h,6,c,t]});b.solid(x,-18.5,3.75,3.05,h+.16)}
  for(const[x,z,c,t]of[[-7,1,'#f7c95c','#e0364c'],[2,2,'#8fc1f0','#ff8a3c'],[19,2,'#f3a3b8','#2f9e57'],[1,16.5,'#a5d88a','#7a3fc4']]){b.put('huskloss',x,z,{args:[5,2.2,3.6,c,t]});b.solid(x,z,2.55,1.85,2.36)}
  b.studs(-11,-13.3,'#37b6e6');b.studs(9.2,-13.3,'#37b6e6');b.studs(-12,4,'#37b6e6');for(const x of[-22,-13.5,-4,5])b.lykta(x,7.3,'#ffe48a')},
 kistaHog:[9,-18.5,4.36]},

rymd:{namn:'Rymdvärlden',kort:['#1b1d4f','#7d5bd6'],himmel:['#0b0d2e','#4b3a8c'],dimma:'#3c3276',ljus:['#d9dcff','#5b4f96','#fff1dc'],
 mark:['#9d93bd','#8a80ad'],stig:'#c3bce0',kant:'#5c5288',partikel:'#cfe6ff',upp:.4,tyngd:5.5,fiende:'rymdtefatet',
 start:[0,17],plats:[-13,-7],hjalp:[3.4,15],hjalpText:['Astro: Här väger man nästan ingenting. Prova att hoppa!','Astro: Tefatens ljusbollar är långsamma. Gå åt sidan!'],
 kratrar:[[-6,6,2.6],[10,3,3.2],[-19,14,2.4],[3,-9,2.2],[21,13,2.8],[-22,-3,2]],
 zombier:4,skold:1,special:['ufo',5],
 hugg:[['tunna',['#37b6e6'],1],['tunna',['#ff8a3c'],1]],skog:[['kristall',['#4f7be0','#a9d6ff'],16],['sten',['#7d739f'],16]],portal:[-4,-19.5,4],
 bygg(b){b.put('bas',15,-16);b.solid(15,-16,3.4,3.4,3.62);b.put('raketskepp',-19,-18);b.solid(-19,-18,1.5,1.5,7);b.klippa(-4,-18.5,5,3.5,4,'#6f6496','#a79dc8');for(const[x,z]of[[-3,11],[3,4],[-8,-3]])b.lykta(x,z,'#58d8ff')},
 kistaHog:[15,-16,3.62]},

dino:{namn:'Dinosaurievärlden',kort:['#2f9e57','#ffd98a'],himmel:['#48b8d8','#ffe9bd'],dimma:'#dfeecb',ljus:['#ffffff','#7f9a6a','#fff0c8'],
 mark:['#7cc356','#66b04d'],stig:'#d9bd84',kant:'#8d6a3d',partikel:'#fff3b0',upp:.3,fiende:'rusardinon',
 start:[18,16.5],plats:[-3,-5],hjalp:[15,14.2],hjalpText:['Grottis: Rusardinon springer rakt fram. Kliv åt sidan och slå när den är yr!','Grottis: Akta lavan, den är jättevarm!'],
 lava:[[10,-9,2.8],[-13,5,2.6],[4,8,2]],
 zombier:5,skold:1,special:['dino',4],
 hugg:[['agg',[],1],['ben',[],1]],skog:[['palm',[],22],['ormbunke',[],18,1]],portal:[-20,-19.5,3.6],
 bygg(b){b.put('vulkan',3,-22);b.solid(3,-22,6,5.6,8);b.klippa(-19,-18,6,4,3.6,'#a8794a','#86cc5e')},
 kistaHog:[-15,-17,3.6]}
};
const ORDNING=['jul','troll','hjalte','rymd','dino'];
