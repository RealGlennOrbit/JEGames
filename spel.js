// ALLA SPEL I PORTALEN
// Nytt spel: lägg spelets mapp i "spel", en bild i "bilder" och en rad här.
// Lägg också in raden med vakt.js överst i spelets index.html (se README.md).
// Skolspel: skriv grupp:'skolspel' på raden, så hamnar spelet under rubriken Skolspel.
// Kubvärlden visas inte i portalen men går att öppna direkt: spel/kubvarlden/ (data-olistad="ja" i spelets index.html).
const SPEL = [
  {id:'stjarnvaktarna',      namn:'Stjärnväktarna',      text:'Bygg din hjälte, rädda stjärndjuren och möt Zombiedirektören.', bild:'bilder/stjarnvaktarna.webp', farg:'#8f7bff'},
  {id:'portalspelet',        namn:'Portalspelet',        text:'Bygg portaler i fem klossvärldar och rädda prinsessan.', bild:'bilder/portalspelet.webp',        farg:'#58c8ff'},
  {id:'galaxbyggarna',       namn:'Galaxbyggarna',       text:'Flyg rymdskeppet, stoppa zombierna och bygg ihop tre galaxer.', bild:'bilder/galaxbyggarna.webp', farg:'#ff8a2b'},
  {id:'galaxcirkusen',       namn:'Galaxcirkusen',       text:'Bygg ett galaxskepp, gör monstren snälla och gå på cirkus.', bild:'bilder/galaxcirkusen.webp', farg:'#d92b2b'},
  {id:'templens-skatt',      namn:'Tvillingarna och Templens skatt', text:'Följ ledtrådarna, åk linbana upp på berget och hitta byns skatt.', bild:'bilder/templens-skatt.webp', farg:'#ffb84a'},
  {id:'biblioteksaventyret', namn:'Biblioteksäventyret', text:'Leta efter de försvunna bladen i fyra bibliotek.',         bild:'bilder/biblioteksaventyret.webp', farg:'#ff9a5c'},
  {id:'karatemastarna',      namn:'Karatemästarna',      text:'Möt datorn eller en kompis på karatemattan.',               bild:'bilder/karatemastarna.webp',      farg:'#ff6b6b'},
  {id:'underverkens-gator', grupp:'skolspel',  namn:'Underverkens gåtor',  text:'Lös mattegåtor i antikens sju underverk.',                 bild:'bilder/underverkens-gator.webp',  farg:'#ffe08a'},
];
