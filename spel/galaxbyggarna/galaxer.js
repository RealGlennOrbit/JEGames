// LÄTT ATT ÄNDRA: regler, svårighet och de tre galaxerna
const REGLER={liv:10,zombier:25,delar:5,skeppsfart:27,gangfart:7.5,rakettid:2.2};
const NIVA={
 latt: {namn:'Lätt', kula:7, paus:3.6,tal:1},   // kula = zombiekulans fart, paus = sekunder mellan skott, tal = träffar en zombie tål
 lagom:{namn:'Lagom',kula:9.5,paus:2.6,tal:2},
 svar: {namn:'Svår', kula:13,paus:1.8,tal:3}};
const GALAXER=[
 {namn:'Svampgalaxen',himmel:['#0d0a33','#5b2a9c','#1f7f9c'],mark:['#4fbf6a','#8fe07a'],kant:'#6a4a8a',kupol:'#8dff9a',ljus:['#dff0ff','#6a5a9a','#fff0d0'],vrid:false,sten:'#7d6aa8'},
 {namn:'Lavagalaxen', himmel:['#1f0820','#a3303a','#e0762a'],mark:['#5a3a4c','#8a4a48'],kant:'#3a2434',kupol:'#ffb04a',ljus:['#ffe6d0','#7a3a4a','#ffd9a0'],vrid:true,sten:'#6b4650'},
 {namn:'Kristallgalaxen',himmel:['#04142e','#1c5fb0','#c04fb8'],mark:['#7fb7e6','#c9ecff'],kant:'#4a5a9a',kupol:'#7ad8ff',ljus:['#e6f4ff','#5a5aa8','#ffe6fa'],vrid:true,sten:'#8aa4d8'}];
// de fem delarna: form och färg
const DELAR=[
 {namn:'stjärnan',farg:'#ffd93b',d:'M0-38L10-13L36-12L16 5L23 31L0 16L-23 31L-16 5L-36-12L-10-13Z'},
 {namn:'hjärtat', farg:'#ff5a86',d:'M0 34C-60-4-34-42 0-16C34-42 60-4 0 34Z'},
 {namn:'månen',   farg:'#8fe3ff',d:'M10-36A36 36 0 1 0 34 14A30 30 0 0 1 10-36Z'},
 {namn:'blixten', farg:'#ff9a3c',d:'M8-38L-26 6L-4 6L-10 38L26-8L4-8Z'},
 {namn:'raketen', farg:'#9be35a',d:'M0-38C16-24 16-4 14 10L28 32L10 24L-10 24L-28 32L-14 10C-16-4-16-24 0-38Z'}];
