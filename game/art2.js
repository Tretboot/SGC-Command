'use strict';
// ===================== SGC COMMAND v2 – Art Extension (art2.js) =====================
// Prozedurale Grafiken: Rekruten, Feind-Gesichter, Waffen, Raum-Icons, Terrain, Akten.
// Laedt NACH art.js (nutzt shade(), LOOKS). Verwendet ausschliesslich c.fillStyle + c.fillRect
// -> kein Anti-Aliasing, kein drawImage, laeuft in Node mit Mock-Context.
// Interne Helfer tragen das Praefix _a2.

// ---------- interne Helfer ----------
// o = {x,y,s}: Ursprung + Skalierung. Alle Koordinaten sind Sprite-Pixel.
function _a2p(c,o,x,y,w,h,col){c.fillStyle=col;c.fillRect(o.x+x*o.s,o.y+y*o.s,w*o.s,h*o.s);}
// Pixel-Kreis (zeilenweise Spans, hartkantig)
function _a2disc(c,o,cx,cy,r,col){
 for(var dy=-r;dy<=r;dy++){var w=Math.floor(Math.sqrt(r*r-dy*dy+0.25));_a2p(c,o,cx-w,cy+dy,w*2+1,1,col);}}
// Pixel-Ring mit transparentem Loch
function _a2ring(c,o,cx,cy,r0,r1,col){
 for(var dy=-r1;dy<=r1;dy++){
  var wo=Math.floor(Math.sqrt(r1*r1-dy*dy+0.25));
  if(Math.abs(dy)<r0){var wi=Math.floor(Math.sqrt(r0*r0-dy*dy));
   if(wo>wi){_a2p(c,o,cx-wo,cy+dy,wo-wi,1,col);_a2p(c,o,cx+wi+1,cy+dy,wo-wi,1,col);}}
  else _a2p(c,o,cx-wo,cy+dy,wo*2+1,1,col);}}
function _a2ell(c,o,cx,cy,rx,ry,col){
 for(var dy=-ry;dy<=ry;dy++){var w=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry+0.01))));_a2p(c,o,cx-w,cy+dy,w*2+1,1,col);}}
// Seeded RNG: Zahl oder String -> uint32 -> mulberry32
function _a2hash(s,salt){
 var h=2166136261>>>0,str=String(s)+'|'+(salt||'');
 for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}
 h^=h>>>13;h=Math.imul(h,1274126177)>>>0;h^=h>>>16;return h>>>0;}
function _a2rng(seed,salt){var a=_a2hash(seed,salt);
 return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function _a2pick(r,arr){return arr[Math.floor(r()*arr.length)];}
// Positions-Rauschen fuer Tiles: gleicher Weltpixel = gleicher Wert -> nahtlos kachelbar
function _a2n(a,b,c){var h=(Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,1442695041))|0;
 h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;}

// ===================== 3.1 Rekruten-Generator =====================
var _A2SKIN=['#f0c8a4','#e8bc98','#e3b48e','#d9a07a','#b8845a','#6b4529'];
var _A2HAIR=['#1a1210','#3a2a1a','#6a4a2a','#a8a8a8','#d8d8d8','#e8c860'];
var _A2STYLES=['short','short','short','bob','long','ponytail','curly','dreads','slick','fringe','messy','bald'];
var _A2FIRST=['Marcus','Dana','Tom','Elena','Jamal','Priya','Lukas','Aiko','Carlos','Fatima','Ben','Nora','Viktor','Grace','Omar','Hannah','Diego','Mei','Isaac','Rosa','Kofi','Lena','Ryan','Zoe','Andre','Tess','Miguel','Ingrid'];
var _A2LAST=['Webb','Ruiz','Okafor','Lindqvist','Tanaka','Novak','Brooks','Haddad','Moreau','Kowalski','Reyes','Fischer','Adeyemi','Sullivan','Petrov','Nakamura','Dubois','Hayes','Romano','Kim','Bauer','Santos','Cole','Larsen','Mbeki','Walsh','Costa','Ivanova'];
var _A2RANKS=['Pvt.','Pvt.','Pvt.','Pvt.','Cpl.','Cpl.','Cpl.','Sgt.','Sgt.','Lt.'];

function genRecruitLook(seed){
 var r=_a2rng(seed,'look'),age=20+Math.floor(r()*36);
 var skin=_a2pick(r,_A2SKIN),style=_a2pick(r,_A2STYLES);
 var hair=_a2pick(r,[_A2HAIR[0],_A2HAIR[0],_A2HAIR[1],_A2HAIR[1],_A2HAIR[2],_A2HAIR[2],_A2HAIR[5]]);
 var g=r(); // Alter -> Grau/Weiss
 if(age>=52){if(g<0.5)hair=_A2HAIR[4];else if(g<0.9)hair=_A2HAIR[3];}
 else if(age>=45){if(g<0.6)hair=_A2HAIR[3];}
 else if(age>=38){if(g<0.25)hair=_A2HAIR[3];}
 var look={skin:skin,hair:hair,style:style,age:age};
 if(r()<0.40){if(r()<0.5)look.beard=true;else look.goatee=true;}
 if(r()<0.15)look.glasses=true;
 if(r()<0.10)look.scar=true;
 return look;}
function genRecruitName(seed){
 var r=_a2rng(seed,'name');
 return _a2pick(r,_A2RANKS)+' '+_a2pick(r,_A2FIRST)+' '+_a2pick(r,_A2LAST);}

// ===================== 3.2 Feind-Gesichter (32x32) =====================
function _a2head(c,o,skin){_a2p(c,o,10,6,12,1,skin);_a2p(c,o,9,7,14,14,skin);_a2p(c,o,10,21,12,1,skin);}
function _a2eyes(c,o,y,white,pupil){
 _a2p(c,o,12,y,3,2,white);_a2p(c,o,18,y,3,2,white);_a2p(c,o,13,y,2,2,pupil);_a2p(c,o,19,y,2,2,pupil);}
function _a2bg(c,o){_a2p(c,o,0,0,32,32,'#14202e');_a2p(c,o,0,0,32,10,'#1b2b3d');}
function drawEnemyFace(c,type,x,y,sc){
 var o={x:x,y:y,s:sc||1},sk,d;
 _a2bg(c,o);
 switch(type){
 case 'jaffa': case 'veteran': case 'elite':{
  var vet=type==='veteran',eli=type==='elite';
  sk=eli?'#b88a58':'#c8a060';d=shade(sk,-28);
  var robe=eli?'#5a2a7a':'#4a3a20',trim=eli?'#9a5ac8':vet?'#e87820':'#8a6a38';
  _a2p(c,o,4,24,24,8,robe);_a2p(c,o,4,24,24,1,trim);_a2p(c,o,11,22,10,3,trim);_a2p(c,o,13,20,6,5,d);
  _a2head(c,o,sk);
  // goldene Stirn-Markierung (Jaffa: Apophis-Symbol; Veteran: orange)
  _a2p(c,o,15,7,2,4,vet?'#e87820':'#e8c040');_a2p(c,o,14,9,4,1,vet?'#e87820':'#e8c040');
  if(eli){_a2p(c,o,11,12,5,1,'#8a3ac0');_a2p(c,o,17,12,5,1,'#8a3ac0');_a2p(c,o,11,15,5,1,'#8a3ac0');_a2p(c,o,17,15,5,1,'#8a3ac0');
   _a2eyes(c,o,13,'#e8e8e8','#b070ff');
   _a2p(c,o,12,11,3,1,'#2a1a30');_a2p(c,o,14,12,1,1,'#2a1a30');_a2p(c,o,18,11,3,1,'#2a1a30');_a2p(c,o,18,12,1,1,'#2a1a30');}
  else{_a2eyes(c,o,13,'#e8e8e8','#1a1a1a');_a2p(c,o,12,11,3,1,vet?'#8a8a8a':'#2a1a10');_a2p(c,o,18,11,3,1,vet?'#8a8a8a':'#2a1a10');}
  if(vet){_a2p(c,o,10,8,4,1,d);_a2p(c,o,18,8,4,1,d);_a2p(c,o,10,10,3,1,d);_a2p(c,o,19,10,3,1,d);_a2p(c,o,11,17,2,1,d);_a2p(c,o,19,17,2,1,d);}
  _a2p(c,o,15,15,2,3,shade(sk,-18));_a2p(c,o,14,19,5,1,shade(sk,-60));
  if(eli)_a2p(c,o,15,20,3,1,shade(sk,-45));
  break;}
 case 'goauld':{
  sk='#8a9a6a';d=shade(sk,-30);
  _a2p(c,o,4,24,24,8,'#3a3050');_a2p(c,o,4,24,24,1,'#e8c040');_a2p(c,o,10,22,12,3,'#e8c040');_a2p(c,o,13,20,6,5,d);
  _a2head(c,o,sk);
  _a2p(c,o,9,7,14,2,shade(sk,-14));_a2p(c,o,12,5,8,1,shade(sk,-14)); // glatte, leicht gewoelbte Stirn
  // schraege goldene Augen mit Schlitzpupille
  _a2p(c,o,10,12,3,1,'#ffd23a');_a2p(c,o,12,13,3,1,'#ffd23a');_a2p(c,o,14,14,1,1,'#ffd23a');
  _a2p(c,o,19,12,3,1,'#ffd23a');_a2p(c,o,17,13,3,1,'#ffd23a');_a2p(c,o,17,14,1,1,'#ffd23a');
  _a2p(c,o,12,13,1,1,'#1a1a1a');_a2p(c,o,19,13,1,1,'#1a1a1a');
  _a2p(c,o,15,16,1,2,d);_a2p(c,o,17,16,1,2,d); // zwei Nasenschlitze
  _a2p(c,o,13,19,7,1,shade(sk,-65));_a2p(c,o,12,18,1,1,shade(sk,-65));_a2p(c,o,20,18,1,1,shade(sk,-65));
  break;}
 case 'repl': case 'drone': case 'queen':{
  var q=type==='queen',dr=type==='drone',m=q?'#505050':'#909090',dk=shade(m,-45),lt=shade(m,30);
  _a2p(c,o,3,24,26,8,dk);_a2p(c,o,3,24,26,2,m);_a2p(c,o,8,27,2,2,lt);_a2p(c,o,22,27,2,2,lt);
  if(dr){_a2p(c,o,11,10,10,12,m);_a2p(c,o,11,10,10,1,lt);_a2p(c,o,10,12,1,8,dk);_a2p(c,o,21,12,1,8,dk);
   _a2p(c,o,15,6,2,4,dk);_a2p(c,o,14,5,4,1,'#ef4444');
   _a2p(c,o,12,13,3,3,'#1a1a1a');_a2p(c,o,17,13,3,3,'#1a1a1a');_a2p(c,o,13,14,2,2,'#ef4444');_a2p(c,o,18,14,2,2,'#ef4444');
   _a2p(c,o,13,19,6,1,dk);_a2p(c,o,16,10,1,12,dk);break;}
  _a2p(c,o,9,6,14,16,m);_a2p(c,o,9,6,14,1,lt);_a2p(c,o,9,6,1,16,lt);_a2p(c,o,22,6,1,16,dk);
  _a2p(c,o,16,6,1,16,dk);_a2p(c,o,9,12,14,1,dk);_a2p(c,o,9,18,14,1,dk); // Naehte
  if(q){ // Kronen-Struktur
   _a2p(c,o,9,3,14,3,lt);_a2p(c,o,9,1,2,2,lt);_a2p(c,o,15,0,2,3,lt);_a2p(c,o,21,1,2,2,lt);_a2p(c,o,12,2,1,1,'#ef4444');_a2p(c,o,19,2,1,1,'#ef4444');
   _a2p(c,o,10,14,3,3,'#1a1a1a');_a2p(c,o,15,10,3,3,'#1a1a1a');_a2p(c,o,19,14,3,3,'#1a1a1a');
   _a2p(c,o,11,15,2,2,'#ff3030');_a2p(c,o,16,11,2,2,'#ff3030');_a2p(c,o,20,15,2,2,'#ff3030');
  }else{
   _a2disc(c,o,16,14,5,'#1a1a1a');_a2disc(c,o,16,14,3,'#ef4444');_a2p(c,o,15,12,2,1,'#ffffff');}
  _a2p(c,o,12,19,8,2,'#1a1a1a');_a2p(c,o,13,19,1,2,m);_a2p(c,o,15,19,1,2,m);_a2p(c,o,17,19,1,2,m);_a2p(c,o,19,19,1,2,m);
  break;}
 case 'unas':{ // v0.67 (N27): Primitiver Krieger — Wildheit, Kriegsbemalung, Knochenpanzer
  sk='#a87850';d=shade(sk,-30);
  _a2p(c,o,4,24,24,8,'#5a3a1a');_a2p(c,o,4,24,24,1,'#8a5a2a');_a2p(c,o,11,22,10,3,'#6a4a2a');_a2p(c,o,13,20,6,5,d);
  _a2head(c,o,sk);
  _a2p(c,o,11,5,10,3,'#3a2a1a');_a2p(c,o,9,6,3,4,'#3a2a1a');_a2p(c,o,20,6,3,4,'#3a2a1a'); // wildes Haar
  _a2eyes(c,o,13,'#e8e8e8','#c85a28');
  _a2p(c,o,10,13,4,1,'#c85a28');_a2p(c,o,18,13,4,1,'#c85a28');_a2p(c,o,13,17,6,1,'#c85a28'); // Bemalung
  _a2p(c,o,12,11,3,1,'#3a2a1a');_a2p(c,o,18,11,3,1,'#3a2a1a');
  _a2p(c,o,15,16,2,3,shade(sk,-18));_a2p(c,o,13,19,6,1,shade(sk,-60));
  _a2p(c,o,5,25,5,2,'#d8c8a8');_a2p(c,o,22,25,5,2,'#d8c8a8'); // Knochen-Schultern
  break;}
 case 'kull':{ // v0.67 (N27): Anubis' unstoppbare Krieger — Schwerpanzer mit Visor-Glut
  sk='#8a9aa8';d=shade(sk,-30);
  _a2p(c,o,4,24,24,8,'#4a5a68');_a2p(c,o,4,24,24,1,'#9aa8b5');_a2p(c,o,10,22,12,3,'#5a6a78');_a2p(c,o,13,20,6,5,d);
  _a2p(c,o,11,24,10,4,'#5a6a78');_a2p(c,o,12,25,8,1,'#9aa8b5'); // Brustplatte
  _a2head(c,o,sk);
  _a2p(c,o,9,4,14,6,'#6a7a88');_a2p(c,o,9,4,14,1,'#9aa8b5');_a2p(c,o,10,10,12,2,'#4a5a68'); // Helm
  _a2p(c,o,11,12,10,2,'#1a2a3a');_a2p(c,o,12,12,3,1,'#7dd3fc');_a2p(c,o,17,12,3,1,'#7dd3fc'); // Visor
  _a2p(c,o,15,7,2,4,'#4a5a68');
  break;}
 case 'replblock':{ // v0.67 (N27): Geometrischer Silber-Block — paneelartiver Replicator-Riese
  var m='#a8a8b0',dk=shade(m,-45),lt=shade(m,30);
  _a2p(c,o,3,24,26,8,dk);_a2p(c,o,3,24,26,2,m);_a2p(c,o,8,27,2,2,lt);_a2p(c,o,22,27,2,2,lt);
  _a2p(c,o,8,6,16,16,m);_a2p(c,o,8,6,16,1,lt);_a2p(c,o,8,6,1,16,lt);_a2p(c,o,23,6,1,16,dk);
  _a2p(c,o,8,13,16,1,dk);_a2p(c,o,15,6,1,16,dk); // Paneele
  _a2p(c,o,10,8,4,4,'#1a1a1a');_a2p(c,o,18,8,4,4,'#1a1a1a');
  _a2p(c,o,11,9,2,2,'#ef4444');_a2p(c,o,19,9,2,2,'#ef4444'); // Sensoren
  _a2p(c,o,10,16,12,2,dk);_a2p(c,o,12,19,8,2,m);
  break;}
 default: // unbekannt: Fragezeichen
  _a2p(c,o,12,8,8,3,'#5a6a80');_a2p(c,o,18,11,3,4,'#5a6a80');_a2p(c,o,15,15,3,3,'#5a6a80');_a2p(c,o,15,20,3,3,'#5a6a80');}
}

// ===================== 3.3 Waffen-Sprites (32x16, Seitenansicht nach rechts) =====================
function drawWeapon(c,type,x,y,sc){
 var o={x:x,y:y,s:sc||1};
 switch(type){
 case 'rifle': // P90
  _a2p(c,o,3,5,21,6,'#3a3f46');_a2p(c,o,3,5,21,1,'#5a6068');_a2p(c,o,1,6,3,4,'#2a2e34');
  _a2p(c,o,24,6,6,2,'#22262c');_a2p(c,o,29,5,2,4,'#14161a');_a2p(c,o,8,11,5,4,'#2a2e34');_a2p(c,o,9,11,3,1,'#4a8a5a');
  _a2p(c,o,15,11,3,4,'#22262c');_a2p(c,o,12,3,6,2,'#14161a');_a2p(c,o,19,3,2,2,'#4fc3f7');break;
 case 'shotgun':
  _a2p(c,o,10,5,20,3,'#4a4f56');_a2p(c,o,10,5,20,1,'#6a7078');_a2p(c,o,12,8,14,2,'#3a3f46');_a2p(c,o,28,4,2,2,'#c8c8c8');
  _a2p(c,o,0,6,10,5,'#8a6a38');_a2p(c,o,0,6,10,1,'#aa8a52');_a2p(c,o,1,11,6,2,'#6a4a22');_a2p(c,o,10,9,4,5,'#22262c');_a2p(c,o,16,8,7,3,'#8a6a38');break;
 case 'pistol':
  _a2p(c,o,9,4,15,4,'#2e3238');_a2p(c,o,9,4,15,1,'#5a6068');_a2p(c,o,24,5,5,2,'#1a1c20');
  _a2p(c,o,9,8,5,2,'#22262c');_a2p(c,o,10,10,4,5,'#3a3f46');_a2p(c,o,16,8,3,3,'#22262c');_a2p(c,o,22,3,1,1,'#e8c040');break;
 case 'zat':
  _a2p(c,o,3,7,18,3,'#3a4048');_a2p(c,o,3,7,18,1,'#5a626c');_a2p(c,o,0,6,4,5,'#22262c');
  _a2p(c,o,13,5,5,7,'#1a2a3a');_a2p(c,o,14,6,3,5,'#4fc3f7');_a2p(c,o,15,7,1,3,'#d6f4ff');
  _a2p(c,o,21,3,3,11,'#3a4048');_a2p(c,o,24,3,6,2,'#4fc3f7');_a2p(c,o,24,12,6,2,'#4fc3f7');_a2p(c,o,29,2,2,4,'#a8e4ff');_a2p(c,o,29,11,2,4,'#a8e4ff');
  _a2p(c,o,25,6,4,1,'rgba(79,195,247,0.5)');_a2p(c,o,25,9,4,1,'rgba(79,195,247,0.5)');break;
 case 'staff': case 'staffLong':{
  var lg=type==='staffLong',end=lg?21:18,tip=lg?'#b070ff':'#e8c040',tipL=lg?'#e0c8ff':'#fff0a0';
  _a2p(c,o,0,7,end+2,2,'#4a3a20');_a2p(c,o,0,7,end+2,1,'#6a5430');
  for(var i=3;i<end;i+=6)_a2p(c,o,i,6,1,4,'#2a2010');
  _a2p(c,o,end,5,2,6,'#8a6a38');
  _a2p(c,o,end+2,6,2,4,tip);_a2p(c,o,end+4,4,3,8,tip);_a2p(c,o,end+7,5,2,6,tip);_a2p(c,o,end+9,7,2,2,tip);
  _a2p(c,o,end+5,6,2,4,tipL);_a2p(c,o,end+4,3,3,1,'rgba(255,255,255,0.3)');_a2p(c,o,end+4,12,3,1,'rgba(255,255,255,0.3)');break;}
 case 'chakram':
  _a2ring(c,o,16,8,6,7,'#e8c040');_a2ring(c,o,16,8,5,5,'#b88a20');
  _a2p(c,o,16,1,1,1,'#fff0a0');_a2p(c,o,10,6,1,1,'#fff0a0');_a2p(c,o,22,6,1,1,'#fff0a0');_a2p(c,o,16,14,1,1,'#fff0a0');
  _a2p(c,o,12,3,1,1,'#8a6a10');_a2p(c,o,20,3,1,1,'#8a6a10');_a2p(c,o,12,12,1,1,'#8a6a10');_a2p(c,o,20,12,1,1,'#8a6a10');
  _a2p(c,o,9,8,1,1,'#8a6a10');_a2p(c,o,23,8,1,1,'#8a6a10');break;
 case 'hammer':
  _a2p(c,o,1,7,16,3,'#6a4a22');_a2p(c,o,1,7,16,1,'#8a6a38');_a2p(c,o,0,6,2,5,'#2a2010');
  _a2p(c,o,15,2,15,11,'#6a6a6a');_a2p(c,o,15,2,15,2,'#9a9aa0');_a2p(c,o,15,11,15,2,'#44444a');_a2p(c,o,28,2,2,11,'#50505a');
  _a2p(c,o,17,6,10,2,'#4a4a50');_a2p(c,o,16,4,2,2,'#c8c8d0');break;
 default:
  _a2p(c,o,8,5,16,6,'#5a6a80');}
}
// Bonus: 16x16-Icon fuer Armory-Listen (Waffe halbiert, vertikal zentriert)
function drawWeaponIcon(c,type,x,y){drawWeapon(c,type,x,y+4,0.5);}

// ===================== 3.4 Raum-Icons (32x32) =====================
function drawRoomIcon(c,type,x,y,sc){
 var o={x:x,y:y,s:sc||1},P=function(a,b,w,h,col){_a2p(c,o,a,b,w,h,col);};
 P(0,0,32,32,'#0f1622');P(0,0,32,1,'#243248');P(0,31,32,1,'#243248');P(0,0,1,32,'#243248');P(31,0,1,32,'#243248');
 switch(type){
 case 'gate':{
  _a2ring(c,o,16,16,10,14,'#4fc3f7');_a2ring(c,o,16,16,10,10,'#2a7aa8');_a2disc(c,o,16,16,9,'#0a1a2a');_a2disc(c,o,16,16,6,'#1e5fbf');_a2disc(c,o,16,16,3,'#8ad8ff');
  for(var i=0;i<9;i++){var a=-Math.PI/2+i/9*Math.PI*2,cx=Math.round(16+Math.cos(a)*12.5),cy=Math.round(16+Math.sin(a)*12.5);P(cx-1,cy-1,3,3,'#ff8a1f');}
  break;}
 case 'generator':
  P(6,7,20,20,'#5a626c');P(6,7,20,3,'#8a92a0');P(6,24,20,3,'#3a4048');P(8,12,16,12,'#3a4048');
  P(17,9,3,1,'#e8c040');P(15,10,4,3,'#e8c040');P(13,13,6,3,'#e8c040');P(16,16,5,3,'#e8c040');P(14,19,4,3,'#e8c040');P(13,22,3,2,'#e8c040');
  P(8,28,4,2,'#2a2e34');P(20,28,4,2,'#2a2e34');P(4,12,2,8,'#e8c040');P(26,12,2,8,'#e8c040');break;
 case 'lab':
  P(7,5,6,2,'#8ab8c8');P(8,7,4,15,'#c8e4ee');P(8,14,4,8,'#4ade80');P(9,22,2,1,'#4ade80');P(9,15,1,1,'#d8ffe8');P(10,18,1,1,'#d8ffe8');
  P(5,24,10,2,'#8ab8c8');
  P(17,24,12,3,'#5a626c');P(24,10,3,14,'#7a8290');P(19,8,5,3,'#3a4048');P(18,11,3,8,'#3a4048');P(19,18,4,2,'#8a92a0');P(17,10,2,1,'#c8c8d0');break;
 case 'workshop':
  P(5,6,12,6,'#7a8290');P(5,6,12,1,'#b0b8c4');P(10,12,3,16,'#8a6a38');P(10,12,1,16,'#aa8a52');
  _a2ring(c,o,21,20,4,8,'#c8a050');_a2disc(c,o,21,20,2,'#0f1622');
  for(var k=0;k<8;k++){var ak=k/8*Math.PI*2,gx=Math.round(21+Math.cos(ak)*9),gy=Math.round(20+Math.sin(ak)*9);P(gx-1,gy-1,3,3,'#c8a050');}break;
 case 'barracks':
  P(3,17,20,6,'#4a5a3a');P(3,17,20,2,'#6a7a4a');P(3,15,6,3,'#e8e8e8');P(3,23,2,5,'#5a626c');P(21,23,2,5,'#5a626c');P(3,22,20,1,'#2a3a22');
  P(25,4,5,24,'#5a626c');P(26,5,3,10,'#3a4048');P(26,17,3,10,'#3a4048');P(27,9,1,2,'#c8c8d0');P(27,21,1,2,'#c8c8d0');P(3,8,16,2,'#3a4048');P(5,10,1,5,'#3a4048');P(16,10,1,5,'#3a4048');break;
 case 'medbay':
  P(3,3,26,26,'#c0392b');P(3,3,26,2,'#e05a4a');P(3,27,26,2,'#8a2a20');P(13,7,6,18,'#ffffff');P(7,13,18,6,'#ffffff');P(13,7,6,1,'#d8d8d8');break;
 case 'training':
  _a2disc(c,o,16,16,13,'#e8e8e8');_a2disc(c,o,16,16,10,'#c0392b');_a2disc(c,o,16,16,7,'#e8e8e8');_a2disc(c,o,16,16,4,'#c0392b');_a2disc(c,o,16,16,1,'#e8b040');
  P(17,15,10,1,'#8a6a38');P(26,14,3,3,'#ef4444');P(29,15,1,1,'#ef4444');P(5,6,2,2,'#4a4f56');P(24,24,2,2,'#4a4f56');break;
 case 'armory':
  drawWeapon(c,'rifle',o.x+1*o.s,o.y+3*o.s,o.s*0.9);
  P(4,17,24,11,'#6a4a22');P(4,17,24,2,'#8a6a38');P(4,26,24,2,'#4a3216');P(4,21,24,1,'#4a3216');P(14,20,4,3,'#e8b040');break;
 case 'water':
  P(11,3,2,2,'#4fc3f7');P(10,5,4,2,'#4fc3f7');P(9,7,6,3,'#4fc3f7');P(8,10,8,5,'#4fc3f7');P(9,15,6,3,'#4fc3f7');P(10,18,4,1,'#4fc3f7');P(10,8,1,5,'#a8e4ff');
  P(4,23,24,4,'#5a626c');P(4,23,24,1,'#8a92a0');P(4,26,24,1,'#3a4048');P(12,19,4,4,'#5a626c');P(8,22,2,6,'#7a8290');P(22,22,2,6,'#7a8290');break;
 case 'storage':
  P(3,17,12,12,'#8a6238');P(3,17,12,2,'#aa8250');P(3,17,2,12,'#6a4a22');P(15,17,12,12,'#9a7242');P(15,17,12,2,'#bc9462');P(7,22,4,1,'#4a3216');P(19,22,4,1,'#4a3216');
  P(9,5,12,12,'#8a6238');P(9,5,12,2,'#aa8250');P(9,5,2,12,'#6a4a22');P(13,10,4,1,'#4a3216');P(3,27,24,2,'#3a2810');break;
 case 'canteen':
  _a2disc(c,o,13,17,10,'#d8dce0');_a2disc(c,o,13,17,7,'#f2f4f6');_a2disc(c,o,13,17,3,'#e8d8a0');
  P(26,6,1,8,'#c8c8d0');P(28,6,1,8,'#c8c8d0');P(30,6,1,8,'#c8c8d0');P(26,13,5,2,'#c8c8d0');P(27,15,3,13,'#c8c8d0');break;
 default:
  P(12,8,8,3,'#5a6a80');P(18,11,3,5,'#5a6a80');P(14,16,5,3,'#5a6a80');P(14,22,4,3,'#5a6a80');}
}

// ===================== 3.5 Terrain-Tiles (48x48, nahtlos kachelbar) =====================
// Rauschen haengt an Weltkoordinaten (x,y = Pixelposition des Tiles, Vielfache von 2),
// Muster-Perioden (8/12/16/24) teilen 48 -> Raender passen immer zusammen.
var _A2TH={
 desert:{i:0,base:'#c8a060',a:'#b08a48',b:'#d8b878'},
 jungle:{i:1,base:'#2a4a2a',a:'#1f3a1f',b:'#3a6a34'},
 city:  {i:2,base:'#3a3a3a',a:'#2e2e2e',b:'#4a4a4a'},
 sgc:   {i:3,base:'#2a3040',a:'#222838',b:'#364050'}};
function _a2ground(c,o,th,x,y){
 _a2p(c,o,0,0,48,48,th.base);
 var wx=Math.floor(x/2),wy=Math.floor(y/2);
 for(var cy=0;cy<24;cy++)for(var cx=0;cx<24;cx++){
  var n=_a2n(th.i+1,wx+cx,wy+cy);
  if(n<0.16)_a2p(c,o,cx*2,cy*2,2,2,th.a);else if(n>0.9)_a2p(c,o,cx*2,cy*2,2,2,th.b);
  else if(th.i===1&&n>0.8)_a2p(c,o,cx*2,cy*2,cx<23?4:2,2,'#35603a');}
 if(th.i===2){ // Risse innerhalb von 12er-Zellen
  var gx=Math.floor(x/12),gy=Math.floor(y/12);
  for(var qy=0;qy<4;qy++)for(var qx=0;qx<4;qx++)if(_a2n(77,gx+qx,gy+qy)<0.22){
   var px0=qx*12+2,py0=qy*12+3+Math.floor(_a2n(78,gx+qx,gy+qy)*4);
   _a2p(c,o,px0,py0,4,1,'#1c1c1c');_a2p(c,o,px0+4,py0+1,3,1,'#1c1c1c');_a2p(c,o,px0+6,py0+2,2,1,'#1c1c1c');}}
 if(th.i===3){ // Metallplatten: Fugen auf der 24er-Teilung + Nieten
  _a2p(c,o,0,0,48,1,'#1a2030');_a2p(c,o,0,0,1,48,'#1a2030');_a2p(c,o,0,24,48,1,'#1a2030');_a2p(c,o,24,0,1,48,'#1a2030');
  var rv=[[3,3],[20,3],[3,20],[20,20],[27,3],[44,3],[27,20],[44,20],[3,27],[20,27],[3,44],[20,44],[27,27],[44,27],[27,44],[44,44]];
  for(var r=0;r<rv.length;r++)_a2p(c,o,rv[r][0],rv[r][1],2,2,'#4a5668');}
}
function _a2water(c,o,th,x,y,base,hi,lo){
 _a2p(c,o,0,0,48,48,base);
 var wx=Math.floor(x/4),wy=Math.floor(y/2);
 for(var cy=0;cy<24;cy++)for(var cx=0;cx<12;cx++){var n=_a2n(th.i+31,wx+cx,wy+cy);
  if(n<0.12)_a2p(c,o,cx*4,cy*2,4,1,lo);else if(n>0.86)_a2p(c,o,cx*4,cy*2,4,1,hi);}}
function _a2gate(c,o){
 _a2p(c,o,0,0,48,48,'#1c2230');_a2p(c,o,0,0,48,1,'#10141c');_a2p(c,o,0,0,1,48,'#10141c');_a2p(c,o,0,24,48,1,'#10141c');_a2p(c,o,24,0,1,48,'#10141c');
 _a2ring(c,o,24,24,16,22,'#3a4452');_a2ring(c,o,24,24,16,17,'#6b7888');_a2ring(c,o,24,24,21,22,'#6b7888');
 _a2disc(c,o,24,24,15,'#2a7ad0');_a2ring(c,o,24,24,10,12,'#5ac0ff');_a2disc(c,o,24,24,7,'#8ad8ff');_a2disc(c,o,24,24,3,'#e0f6ff');
 for(var i=0;i<9;i++){var a=-Math.PI/2+i/9*Math.PI*2,cx=Math.round(24+Math.cos(a)*19),cy=Math.round(24+Math.sin(a)*19);_a2p(c,o,cx-1,cy-1,3,3,'#ff8a1f');}}
function _a2hatakTile(c,o,type,x,y){
 var P=function(a,b,w,h,col){_a2p(c,o,a,b,w,h,col);};
 if(type===0){
  P(0,0,48,48,'#222b35');P(0,0,48,2,'#35434f');P(0,45,48,3,'#111820');
  P(3,4,20,18,'#263542');P(4,5,18,16,'#1e2933');P(25,4,20,18,'#263542');P(26,5,18,16,'#1e2933');
  P(4,26,18,16,'#263542');P(5,27,16,14,'#1e2933');P(26,26,18,16,'#263542');P(27,27,16,14,'#1e2933');
  P(22,4,3,38,'#101720');P(4,22,40,3,'#101720');P(7,7,3,1,'#526575');P(30,30,3,1,'#526575');
  P(2,2,2,2,'#d4913e');P(43,43,2,2,'#dc594b');return;
 }
 if(type===1){
  P(6,10,36,28,'#394754');P(8,8,32,3,'#8997a0');P(9,13,30,13,'#101c26');
  P(12,16,7,6,'#2f9ba8');P(22,16,6,6,'#a4b55d');P(31,16,5,6,'#bd6e4d');
  P(9,28,30,6,'#53616a');P(13,30,5,2,'#d5b56e');P(30,30,5,2,'#77c5ca');return;
 }
 if(type===2){
  P(8,6,32,36,'#111923');P(12,8,24,32,'#47535c');P(15,4,18,5,'#849099');
  P(13,12,22,2,'#b1bbc0');P(13,34,22,2,'#28343f');P(20,10,8,28,'#35424d');
  P(4,18,4,8,'#d05c42');P(40,18,4,8,'#d05c42');return;
 }
 if(type===3){
  P(0,0,48,48,'#48545e');P(0,0,48,5,'#85919a');P(0,43,48,5,'#1c2630');
  P(4,7,40,34,'#37434c');P(7,9,34,30,'#2d3944');P(22,8,4,33,'#64717a');
  P(7,9,34,2,'#a2adb3');P(7,37,34,2,'#202a33');P(4,21,4,6,'#d44f3e');P(40,21,4,6,'#d44f3e');return;
 }
 if(type===4){
  P(0,0,48,48,'#161e29');P(0,6,48,36,'#293746');P(0,8,48,2,'#718390');P(0,38,48,2,'#111923');
  for(var i=0;i<7;i++){var px=3+i*7;P(px,14+(i%2)*9,4,3,i%2?'#58c7dc':'#d18142');P(px+1,15+(i%2)*9,2,1,'#e6f2d0');}
  P(0,4,48,2,'#b1493f');P(0,42,48,2,'#b1493f');return;
 }
 P(0,0,48,48,'#202a34');P(3,8,14,10,'#515e65');P(21,5,19,12,'#38444e');
 P(7,28,11,9,'#697276');P(26,24,15,13,'#4c5961');P(4,40,40,2,'#111820');
}
function _a2rubbleTile(c,o,theme,x,y){
 var P=function(a,b,w,h,col){_a2p(c,o,a,b,w,h,col);};
 var base=theme==='jungle'?'#29402b':theme==='desert'?'#756044':theme==='city'?'#45474d':'#4a5158';
 P(0,0,48,48,base);
 P(5,22,15,13,theme==='jungle'?'#576a45':theme==='desert'?'#b18c55':'#858381');
 P(7,20,14,3,theme==='desert'?'#d2b579':'#a5a19a');P(9,35,13,2,'#22272b');
 P(27,12,12,18,theme==='city'?'#707278':'#67726c');P(25,13,12,3,'#a7a398');
 P(19,38,11,5,'#252a2e');P(2,6,4,3,theme==='jungle'?'#6b9b4a':'#c4a16a');P(41,38,5,4,'#30353a');
}
function _a2asgardTile(c,o,type){
 var P=function(a,b,w,h,col){_a2p(c,o,a,b,w,h,col);};
 if(type===0){
  P(0,0,48,48,'#56636e');P(0,0,48,2,'#83919a');P(0,45,48,3,'#303b45');
  P(3,4,19,18,'#65727b');P(5,6,15,14,'#53616b');P(26,4,19,18,'#65727b');P(28,6,15,14,'#53616b');
  P(4,26,18,16,'#64717b');P(6,28,14,12,'#505e68');P(26,26,18,16,'#64717b');P(28,28,14,12,'#505e68');
  P(22,4,3,38,'#303e49');P(4,22,40,3,'#303e49');P(6,6,5,1,'#a4dce4');P(37,39,4,1,'#8ce0e6');return;
 }
 if(type===1){
  P(6,9,36,30,'#717f88');P(8,7,32,4,'#c6d1d4');P(9,13,30,12,'#1a2933');
  P(11,15,8,7,'#38b6c1');P(21,15,7,7,'#a3d5d5');P(31,15,6,7,'#69c8d0');
  P(9,28,30,7,'#91a0a6');P(13,30,5,2,'#d3ecdf');P(30,30,5,2,'#61d4dc');return;
 }
 if(type===2){
  P(8,6,32,36,'#35434f');P(12,8,24,32,'#a4afb3');P(15,4,18,5,'#d4dddc');
  P(13,12,22,2,'#f0f3e9');P(13,34,22,2,'#596771');P(20,10,8,28,'#829097');
  P(4,18,4,8,'#61d3d9');P(40,18,4,8,'#61d3d9');return;
 }
 if(type===3){
  P(0,0,48,48,'#9da9ad');P(0,0,48,5,'#d6dfdc');P(0,43,48,5,'#46545d');
  P(4,7,40,34,'#77858c');P(7,9,34,30,'#687780');P(22,8,4,33,'#b0babc');
  P(7,9,34,2,'#eef1e9');P(7,37,34,2,'#4b5961');P(4,21,4,6,'#52c9d2');P(40,21,4,6,'#52c9d2');return;
 }
 if(type===4){
  P(0,0,48,48,'#263944');P(0,6,48,36,'#4f6872');P(0,8,48,2,'#b0d8dc');P(0,38,48,2,'#26353e');
  for(var i=0;i<7;i++){var px=3+i*7;P(px,14+(i%2)*9,4,3,'#52d1dc');P(px+1,15+(i%2)*9,2,1,'#f0f8ec');}
  P(0,4,48,2,'#80e0e3');P(0,42,48,2,'#80e0e3');return;
 }
 P(0,0,48,48,'#44545e');P(3,8,14,10,'#a3afb1');P(21,5,19,12,'#75858b');
 P(7,28,11,9,'#d0d9d4');P(26,24,15,13,'#82949a');P(4,40,40,2,'#293741');
}
function drawTile(c,theme,type,x,y){
 var th=_A2TH[theme]||_A2TH.desert,o={x:x,y:y,s:1},P=function(a,b,w,h,col){_a2p(c,o,a,b,w,h,col);};
 if(type===5){_a2gate(c,o);return;}
 if(theme==='hatak'){_a2hatakTile(c,o,type,x,y);return;}
 if(theme==='asgard'){_a2asgardTile(c,o,type);return;}
 if(type===6){_a2rubbleTile(c,o,theme,x,y);return;}
 if(type===7){_a2water(c,o,th,x,y,'#286b82','#55a5b4','#174b67');return;}
 if(type===8){
  _a2ground(c,o,th,x,y);
  P(4,16,40,28,'#8f7857');P(7,13,34,8,'#4c382c');P(3,19,42,5,'#b08c60');
  P(8,24,32,18,'#aa936a');P(8,24,32,2,'#d1b682');P(7,41,34,3,'#62503c');
  P(13,29,7,10,'#564536');P(29,28,5,5,'#38515a');P(30,29,3,3,'#b3c2ae');
  P(0,44,48,4,'#716044');return;
 }
 if(type===9){
  _a2ground(c,o,th,x,y);
  P(0,5,48,38,'#735b3f');P(0,5,48,3,'#b99a65');P(0,37,48,3,'#4d4939');
  for(var by=10;by<37;by+=9){P(0,by,48,2,'#c3a573');P(0,by+3,48,1,'#493c31');}
  return;
 }
 if(type===10){
  _a2ground(c,o,th,x,y);
  var pathColor=theme==='desert'?'#b29a6c':'#887a57';
  P(17,0,14,48,pathColor);P(0,17,48,14,pathColor);
  P(17,0,2,48,'#c2aa78');P(0,17,48,2,'#c2aa78');
  P(29,0,2,48,'#554c3b');P(0,29,48,2,'#554c3b');
  for(var sx=3;sx<48;sx+=11){P(sx,20+(sx%3)*6,4,2,'#a89569');P(20+(sx%3)*6,sx,2,4,'#a89569');}
  return;
 }
 if(type===4&&theme!=='city'){
  if(theme==='desert')_a2water(c,o,th,x,y,'#2a7ac0','#5aa8e0','#1e5fa0');
  else if(theme==='jungle')_a2water(c,o,th,x,y,'#2a6a8a','#4a9ab8','#1e5470');
  else{ // sgc: Kuehlwasser-Becken, Rand nur oben/unten damit seitlich kachelbar
   _a2water(c,o,th,x,y,'#2a8ab8','#8ad8ff','#1e6a90');P(0,0,48,3,'#3a4452');P(0,3,48,1,'#6b7888');P(0,45,48,3,'#3a4452');P(0,44,48,1,'#1a5a7a');
   P(10,16,2,2,'#d6f4ff');P(30,28,2,2,'#d6f4ff');P(38,12,1,1,'#d6f4ff');}
  return;}
 if(type!==3)_a2ground(c,o,th,x,y); // Gebaeude fuellen das ganze Tile, alles andere steht auf Boden
 var t=theme;
 if(t==='desert'){
  if(type===0)return;
  if(type===1){for(var r=0;r<3;r++)for(var k=0;k<3;k++){var bx=8+k*10+(r%2)*5,by=14+r*8;
    if(bx+10>42)continue;P(bx,by,10,7,'#b89458');P(bx,by,10,1,'#d8b878');P(bx,by+6,10,1,'#7a5a28');P(bx+9,by,1,7,'#8a6a38');}
   P(8,38,34,2,'rgba(0,0,0,0.25)');}
  else if(type===2){P(0,8,48,32,'#8a7a5a');
   for(var r2=0;r2<4;r2++){var off=(r2%2)*8,yy=8+r2*8;P(0,yy,48,1,'#5a4a30');
    for(var vx=off;vx<48;vx+=16)P(vx,yy,1,8,'#5a4a30');
    for(var gx=0;gx<48;gx+=8)if(_a2n(5,gx+x,yy+y)<0.3)P(gx+2,yy+3,3,2,'#a8987a');}
   P(0,8,48,2,'#b0a07a');P(0,38,48,2,'#4a3a22');}
  else if(type===3){P(0,0,48,48,'#9a7a48');
   P(2,14,10,34,'#c8aa70');P(2,14,10,2,'#e0c890');P(10,14,2,34,'#9a7a48');P(18,26,12,22,'#c8aa70');P(18,26,12,2,'#e0c890');P(36,8,10,40,'#c8aa70');P(36,8,10,2,'#e0c890');P(44,8,2,40,'#9a7a48');
   P(14,34,4,14,'#7a5a30');P(32,38,4,10,'#7a5a30');P(0,44,48,4,'#7a5a30');
   P(5,22,2,3,'#7a5a30');P(39,18,2,3,'#7a5a30');P(22,34,2,2,'#7a5a30');P(8,42,3,2,'#b08a48');P(26,43,4,2,'#b08a48');}
 }else if(t==='jungle'){
  if(type===0)return;
  if(type===1){P(20,30,8,13,'#52391f');P(22,31,4,11,'#76502c');
   _a2disc(c,o,13,22,8,'#1c4825');_a2disc(c,o,24,16,10,'#28582c');_a2disc(c,o,35,23,8,'#1d4c27');_a2disc(c,o,24,26,9,'#326333');
   _a2disc(c,o,13,20,5,'#39733a');_a2disc(c,o,23,14,6,'#4b8540');_a2disc(c,o,34,21,5,'#3d7837');
   for(var lf=0;lf<7;lf++){var lx=Math.floor(_a2n(45,lf,x)*36)+6,ly=Math.floor(_a2n(46,lf,y)*21)+9;P(lx,ly,2,2,lf%2?'#6b9a45':'#85a94c');}
   P(16,42,16,2,'rgba(0,0,0,0.22)');}
  else if(type===2){_a2disc(c,o,12,28,11,'#14301a');_a2disc(c,o,26,22,14,'#14301a');_a2disc(c,o,36,28,11,'#14301a');_a2disc(c,o,24,34,12,'#14301a');
   _a2disc(c,o,12,26,9,'#1f4a26');_a2disc(c,o,26,20,12,'#1f4a26');_a2disc(c,o,36,26,9,'#1f4a26');_a2disc(c,o,24,32,10,'#1f4a26');
   for(var q=0;q<26;q++){var lx=Math.floor(_a2n(9,q,x)*42)+2,ly=Math.floor(_a2n(10,q,y)*30)+10;P(lx,ly,3,2,q%3?'#3a7a3a':'#5a9a44');}
   P(8,36,32,1,'rgba(0,0,0,0.3)');}
  else if(type===3){P(0,0,48,48,'#5a6a4a');
   for(var r3=0;r3<6;r3++){var o3=(r3%2)*8;P(0,r3*8,48,1,'#3a4a2c');for(var v3=o3;v3<48;v3+=16)P(v3,r3*8,1,8,'#3a4a2c');}
   P(0,0,48,4,'#7a8a66');P(14,18,20,30,'#1a2018');P(16,16,16,3,'#7a8a66');P(18,14,12,3,'#7a8a66');P(20,28,8,2,'#0a0e0a');
   P(10,18,3,30,'#4a5a3a');P(35,18,3,30,'#4a5a3a');
   for(var m=0;m<14;m++){var mx=Math.floor(_a2n(12,m,x)*46),my=Math.floor(_a2n(13,m,y)*40);P(mx,my,4,3,m%2?'#2a5a2a':'#3a7a34');}
   P(16,19,1,12,'#2a5a2a');P(30,19,1,9,'#2a5a2a');P(0,44,48,4,'#3a4a2c');}
 }else if(t==='city'){
  if(type===0)return;
  if(type===1){P(8,14,32,24,'#8a8a8a');P(8,14,32,3,'#b0b0b0');P(8,35,32,3,'#5a5a5a');P(8,14,2,24,'#9a9a9a');P(38,14,2,24,'#6a6a6a');
   P(20,17,1,18,'#6a6a6a');P(8,26,32,1,'#6a6a6a');for(var h=0;h<5;h++)P(12+h*6,30,3,3,'#e8c040');P(8,38,34,2,'rgba(0,0,0,0.3)');}
  else if(type===2){P(0,8,48,32,'#5a5a5a');
   for(var r4=0;r4<8;r4++){var yy4=8+r4*4,o4=(r4%2)*4;for(var bx4=0;bx4<=48;bx4+=8){var cb=_a2n(21,bx4+x,yy4+y)<0.5?'#8a4a3a':'#9a5444',pos=bx4-o4,bw=7;if(pos<0){bw+=pos;pos=0;}if(pos+bw>48)bw=48-pos;if(bw>0)P(pos,yy4+1,bw,3,cb);}}
   P(0,8,48,2,'#b0705a');P(0,38,48,2,'#3a3a3a');}
  else if(type===3){P(0,0,48,48,'#4a5060');P(0,0,48,3,'#6a7080');P(0,44,48,4,'#2a3040');
   for(var wy2=0;wy2<3;wy2++)for(var wx2=0;wx2<3;wx2++){var lit=_a2n(33,wx2+Math.floor(x/48)*3,wy2+Math.floor(y/48)*3)<0.4;
    P(4+wx2*15,6+wy2*13,10,9,'#1a2030');P(5+wx2*15,7+wy2*13,8,7,lit?'#e8c870':'#2a3a50');if(lit)P(5+wx2*15,7+wy2*13,8,2,'#f8e8a0');else P(5+wx2*15,7+wy2*13,3,2,'#4a6a8a');P(4+wx2*15,15+wy2*13,10,1,'#6a7080');}}
  else if(type===4){_a2ell(c,o,24,26,19,10,'#1e3048');_a2ell(c,o,24,25,17,8,'#2a4a6a');_a2ell(c,o,24,24,14,5,'#3a6a8a');P(14,22,8,1,'#a8d8f0');P(30,26,5,1,'#a8d8f0');}
 }else{ // sgc
  if(type===0)return;
  if(type===1){P(8,13,32,25,'#5a6a7a');P(8,13,32,3,'#8a9aaa');P(8,35,32,3,'#3a4654');P(8,13,3,25,'#4a5868');P(37,13,3,25,'#3a4654');
   for(var s=0;s<6;s++)P(12+s*5,23,3,3,s%2?'#1a1a1a':'#e8c040');P(8,28,32,1,'#3a4654');P(8,38,34,2,'rgba(0,0,0,0.3)');}
  else if(type===2){P(0,6,48,36,'#4a5668');P(0,6,48,2,'#7a8aa0');P(0,40,48,2,'#2a3444');
   P(0,8,1,32,'#2a3444');P(24,8,1,32,'#2a3444');P(0,22,48,1,'#2a3444');
   for(var bb=0;bb<4;bb++){P(4+bb*12,12,2,2,'#8a9aaa');P(4+bb*12,28,2,2,'#8a9aaa');}
   for(var hz=0;hz<12;hz++)P(hz*4,34,2,5,hz%2?'#1a1a1a':'#e8c040');}
  else if(type===3){P(0,0,48,48,'#38424f');P(0,0,48,3,'#5a6a7a');P(0,44,48,4,'#242c38');
   P(12,6,24,42,'#242c38');P(14,8,20,40,'#5a6a7a');P(14,8,20,3,'#8a9aaa');P(23,8,1,40,'#3a4654');
   P(17,16,5,3,'#4fc3f7');P(26,16,5,3,'#4fc3f7');P(17,30,5,2,'#3a4654');P(26,30,5,2,'#3a4654');P(21,24,1,5,'#c8c8d0');P(26,24,1,5,'#c8c8d0');
   P(21,2,6,3,'#242c38');P(22,3,2,1,'#4ade80');P(25,3,1,1,'#ef4444');P(2,20,6,10,'#2a3444');P(40,20,6,10,'#2a3444');}
  else if(type===4){}}
}

// ===================== 4.1 Neue LOOKS-Eintraege (handgemacht) =====================
// Erweiterte Felder (siehe drawFace-Patch in art.js): mark kann Farbstring sein, band:true = goldene Kopfbinde.
Object.assign(LOOKS,{
 // Goa'uld-Lords
 "Anubis":{skin:'#5a3a24',hair:'#1a1210',style:'slick',glow:true,band:true},
 "Amonet":{skin:'#c8946a',hair:'#1a1210',style:'long',glow:true,band:true,mark:'#4fc3f7'},
 "Khepra":{skin:'#d0a070',hair:'#3a2a1a',style:'short',glow:true,mark:'#4ade80'},
 "Heru-ur":{skin:'#b8845a',hair:'#a8a8a8',style:'short',glow:true,mark:'#9aa4b0'},
 // Zivilisten
 "Brack":{skin:'#d9a07a',hair:'#a8a8a8',style:'short',beard:true},
 "Skaara":{skin:'#b8845a',hair:'#1a1210',style:'short'},
 "Col. Sumner":{skin:'#e3b48e',hair:'#a8a8a8',style:'short',scar:true},
 "Tollan":{skin:'#f0c8a4',hair:'#e8e8e8',style:'long',beard:true},
 "Möbius-Prinzipal":{skin:'#e8bc98',hair:'#6a4a2a',style:'short',glasses:true},
 // Asgard
 "Thor":{skin:'#7a8a9a',hair:'#c0c8d0',style:'bald',glow:true}
});

// ===================== 4.2 DOSSIERS =====================
function _a2rel(name,rel,trait,quest,relEn,traitEn,questEn){
 return {name:name,rel:rel,trait:trait,quest:quest,relEn:relEn||rel,traitEn:traitEn||trait,questEn:questEn||quest};
}
const DOSSIERS={
 "Jack O'Neill":{file:'SGC-001',relatives:[_a2rel("Sara O'Neill",'Frühere Ehefrau','Zivile Kontaktperson in Colorado','Erinnerungen an Charlie prägen O’Neills Schutzinstinkt.','Former wife','Civilian contact in Colorado','Memories of Charlie shape O’Neill’s instinct to protect his team.')],trait:"Chekhov's Pencil",traitEn:"Chekhov's Pencil",bio:'USAF-Colonel und pragmatischer Teamführer. Trockener Humor ist sein Schutzschild; seit dem Verlust seines Sohnes Charlie nimmt er kein Teammitglied als selbstverständlich hin.',bioEn:'A USAF colonel and pragmatic team leader. Dry humor is his shield; after the loss of his son Charlie, he never takes a teammate’s safety for granted.'},
 "Samantha Carter":{file:'SGC-002',relatives:[_a2rel('Maj. Gen. Jacob Carter','Vater','USAF-General und Tok’ra-Wirt von Selmak','Ein gemeinsamer Einsatz stellt Vater-Tochter-Bindung und Tok’ra-Pflicht auf die Probe.','Father','USAF general and Tok’ra host to Selmak','A joint operation tests both their family bond and their Tok’ra duty.')],trait:'Gate-Genius',traitEn:'Gate genius',bio:'USAF-Offizierin und Astrophysikerin, die Theorie in einsatzfähige Lösungen verwandelt. Sie verbindet wissenschaftliche Neugier mit militärischer Disziplin und besteht darauf, dass ihre Arbeit für das ganze Team zählt.',bioEn:'A USAF officer and astrophysicist who turns theory into field-ready solutions. She balances scientific curiosity with military discipline and insists that her work be judged on its merits.'},
 "Daniel Jackson":{file:'SGC-003',relatives:[_a2rel('Nick Ballard','Großvater','Archäologe und Mentor','Eine neue Inschrift führt Daniel zu einer Spur aus Ballards früheren Forschungen.','Grandfather','Archaeologist and mentor','A new inscription leads Daniel back to a trail in Ballard’s earlier research.')],trait:'Archäologie & Sprachen',traitEn:'Archaeology & languages',bio:'Archäologe und Linguist, dessen Arbeit den Erstkontakt mit Abydos möglich machte. Er sucht in fremden Kulturen zuerst nach Menschen und Geschichte — und widerspricht, wenn ein militärischer Auftrag deren Schutz gefährdet.',bioEn:'An archaeologist and linguist whose work made first contact with Abydos possible. He looks for people and history before strategic value, and speaks up when an order puts them at risk.'},
 "Teal'c":{file:'SGC-004',relatives:[_a2rel('Drey’auc','Ehefrau','Jaffa auf Chulak','Ihre Sicherheit hängt von den Folgen seines offenen Widerstands gegen Apophis ab.','Wife','Jaffa on Chulak','Her safety is tied to the consequences of his open defiance of Apophis.'),_a2rel('Rya’c','Sohn','Junger Jaffa-Krieger','Rya’c muss seinen eigenen Weg zwischen Jaffa-Tradition und Freiheit wählen.','Son','Young Jaffa warrior','Rya’c must choose his own path between Jaffa tradition and freedom.')],trait:'Chakram',traitEn:'Chakram',bio:'Ehemaliger Erster Primus von Apophis, der sich aus Überzeugung gegen die Goa’uld stellte. Seine ruhige Haltung verbirgt eine tiefe Loyalität zu Familie, Team und der Freiheit der Jaffa.',bioEn:'Former First Prime to Apophis who turned against the Goa’uld out of conviction. His calm bearing conceals fierce loyalty to his family, his team, and Jaffa freedom.'},
 "Teyla Emmagan":{file:'SGC-005',relatives:[_a2rel('Charin','Mutter','Heilerin der Athosianer','Teyla bewahrt die Lehren ihrer Mutter, während sie ihr Volk durch neue Gefahren führt.','Mother','Athosian healer','Teyla carries her mother’s teachings as she leads her people through new dangers.')],trait:'Athosianische Führung',traitEn:'Athosian leadership',bio:'Anführerin der Athosianer und erfahrene Vermittlerin zwischen Kulturen. Sie verbindet sorgfältige Beobachtung mit entschlossener Selbstverteidigung und stellt das Überleben ihrer Gemeinschaft an erste Stelle.',bioEn:'Leader of the Athosians and a skilled bridge between cultures. She pairs careful observation with decisive self-defense and puts her community’s survival first.'},
 "Cameron Mitchell":{file:'SGC-006',relatives:[_a2rel('Maj. Dan Mitchell','Bruder','USAF-Pilot','Ein vermisster Pilot aus der Familie zwingt Cameron, zwischen Auftrag und persönlicher Sorge abzuwägen.','Brother','USAF pilot','A missing pilot in the family forces Cameron to weigh duty against personal worry.')],trait:'Stoiker',traitEn:'Steadfast',bio:'F-302-Pilot und entschlossener Offizier, der nach einer langen Genesung die Führung von SG-1 übernimmt. Er begegnet Rückschlägen mit Tatkraft und verdient Vertrauen, indem er selbst vorangeht.',bioEn:'An F-302 pilot and determined officer who takes command of SG-1 after a long recovery. He meets setbacks head-on and earns trust by leading from the front.'},
 "Vala Mal Doran":{file:'SGC-007',relatives:[_a2rel('Tomin','Ehemann','Ehemaliger Prior, heute Verbündeter','Ihre Verbindung übersteht Loyalitätskonflikte, aber nicht ohne schwierige Entscheidungen.','Husband','Former Prior, now an ally','Their bond survives conflicts of loyalty, but never without difficult choices.')],trait:'Improvisation',traitEn:'Improvisation',bio:'Ehemalige Schmugglerin, die mit Witz und Einfallsreichtum aus fast jeder Lage entkommt. Hinter der schillernden Fassade sucht sie nach einem Platz, an dem sie nicht nur wegen ihres Nutzens willkommen ist.',bioEn:'A former smuggler who escapes trouble with wit and improvisation. Behind the bravado, she is looking for a place where she is valued for more than what she can provide.'},
 "Ronon Dex":{file:'SGC-008',relatives:[_a2rel('Satedanische Überlebende','Volk','Zerstreute Überlebende','Eine Begegnung mit Überlebenden zwingt Ronon, sich seiner Vergangenheit jenseits des Kampfes zu stellen.','People','Scattered survivors','An encounter with survivors forces Ronon to face a life beyond the fight.')],trait:'Hammer',traitEn:'Hammer',bio:'Satedanischer Überlebender, der jahrelang vor den Wraith floh. Er vertraut auf direkte Taten statt Versprechen und schützt die Menschen, die er als sein Team anerkennt.',bioEn:'A Satedan survivor who spent years running from the Wraith. He trusts actions over promises and protects the people he accepts as his team.'},
 "John Sheppard":{file:'SGC-009',relatives:[_a2rel('Dave Sheppard','Bruder','Anwalt in Boston','Ein Familienbesuch erinnert John daran, was seine Entscheidungen fern der Erde kosten.','Brother','Lawyer in Boston','A family visit reminds John what his choices far from Earth can cost.')],trait:'Improvisation',traitEn:'Improvisation',bio:'USAF-Pilot und Kommandant des Atlantis-Expeditionsteams. Sein lockerer Ton verdeckt schnelle Lageeinschätzung; das Antiker-Gen macht ihn zu einem wichtigen, aber nicht unfehlbaren Teil der Mission.',bioEn:'A USAF pilot and commander of the Atlantis expedition. His casual manner masks quick judgment; the Ancient gene makes him useful, not infallible.'},
 "Dr. Beale":{file:'SGC-010',relatives:[_a2rel('Dr. Anne Beale','Schwester','Chirurgin in Denver','Eine medizinische Nachschubmission bringt Beales Pflichtgefühl und familiäre Sorge zusammen.','Sister','Surgeon in Denver','A medical supply mission brings Beale’s professional duty and family concern together.')],trait:'MedBay-Boost',traitEn:'Medbay boost',bio:'Ärztin des SGC, die im Einsatz wie in der Krankenstation ruhig priorisiert. Für sie ist medizinische Versorgung keine Belohnung nach dem Kampf, sondern Teil des Auftrags.',bioEn:'An SGC physician who stays calm under pressure in the field and the infirmary. To Beale, medical care is not a reward after combat; it is part of the mission.'},
 "Eli Wallace":{file:'SGC-011',relatives:[_a2rel('Maryann Wallace','Mutter','Lehrerin in Ohio','Eli will seine Mutter schützen, ohne sie über die Wahrheit seines Lebens auszuschließen.','Mother','Teacher in Ohio','Eli wants to protect his mother without shutting her out of the truth about his life.')],trait:'Wissenschaftler',traitEn:'Scientist',bio:'Mathematisches Talent und autodidaktischer Problemlöser, der sich seinen Platz in einem Team aus Profis erst erarbeiten muss. Humor und Spiele helfen ihm, mit Isolation und enormer Verantwortung umzugehen.',bioEn:'A mathematical prodigy and self-taught problem solver who has to earn his place among seasoned professionals. Humor and games help him cope with isolation and enormous responsibility.'},
 "Ba'al":{file:'SGC-012',relatives:[_a2rel('Ba’al-Klone','Selbst','Verteilte Klone mit eigenen Interessen','Ein Klon kann Informationen besitzen, die Ba’al selbst lieber verborgen hielte.','Clones','Distributed copies with their own interests','A clone may hold information Ba’al himself would rather keep hidden.')],trait:"Goa'uld-Wissen",traitEn:"Goa'uld knowledge",bio:'Ehemaliger Systemlord, dessen Überleben auf Klonen, Täuschung und sorgfältiger Selbstinszenierung beruht. Er kooperiert selten aus Altruismus; jede Vereinbarung braucht überprüfbare Grenzen.',bioEn:'A former System Lord whose survival depends on clones, deception, and careful self-presentation. He rarely cooperates out of altruism, so every agreement needs verifiable limits.'},
 "General Hammond":{file:'SGC-013',relatives:[_a2rel('Jean Hammond','Tochter','Zivilistin in den USA','Hammond trägt die Sorge um seine Familie, ohne sie zur Schwachstelle des Kommandos werden zu lassen.','Daughter','Civilian in the United States','Hammond carries concern for his family without letting it compromise his command.')],trait:'Sandwich',traitEn:'Sandwich',bio:'USAF-General und Kommandant des Stargate Command. Er schützt sein Personal durch ruhige, klare Entscheidungen und übernimmt Verantwortung, wenn ein Einsatz schiefgeht.',bioEn:'A USAF general and commander of Stargate Command. He protects his people with calm, clear decisions and accepts responsibility when an operation goes wrong.'},
 "Major West":{file:'SGC-014',relatives:[_a2rel('Col. West','Vater','Pensionierter Offizier','Ein alter Familienkonflikt stellt Wests eigene Vorstellungen von Pflicht infrage.','Father','Retired officer','An old family conflict challenges West’s own ideas about duty.')],trait:'Diplomat',traitEn:'Diplomat',bio:'SGC-Offizier, der vor dem Schusswechsel nach einer tragfähigen Lösung sucht. Seine Diplomatie ist keine Naivität: Er liest Risiken sorgfältig und handelt, wenn Verhandlungen scheitern.',bioEn:'An SGC officer who looks for a workable solution before weapons are drawn. His diplomacy is not naivety: he weighs risks carefully and acts when talks fail.'},
 "Apophis":{file:'SGC-015',relatives:[_a2rel('Amaunet','Königin und Goa’uld-Wirtin','Ehemalige Königin; Wirtin war Sha’re','Ihre Geschichte mit Sha’re macht jede Begegnung mit Apophis persönlich und politisch brisant.','Queen and Goa’uld host','Former queen; her host was Sha’re','Her history with Sha’re makes every encounter with Apophis both personal and politically volatile.')],trait:'Systemlord-Charisma',traitEn:'System Lord charisma',bio:'Goa’uld-Systemlord und langjähriger Gegner des Stargate Command. Seine Macht beruhte auf Angst und Jaffa-Gefolgschaft; sein früherer Erster Primus Teal’c wurde zum stärksten Symbol seines Kontrollverlusts.',bioEn:'A Goa’uld System Lord and longtime enemy of Stargate Command. His rule relied on fear and Jaffa loyalty; his former First Prime Teal’c became the clearest sign that his control could be broken.'}
};
DOSSIERS["Apophis (Ra)"]=DOSSIERS.Apophis;
var _A2REL=['Mutter','Vater','Bruder','Schwester','Partner','Partnerin','Cousin','Onkel'];
var _A2REL_FN=['Anna','Paul','Sofia','Jonas','Maya','Leo','Clara','Felix','Nina','Jakob','Eva','Max'];
var _A2PLACE=['Denver','Seattle','Austin','Omaha','Boston','Phoenix','Tulsa','Portland','Atlanta','Duluth','Reno','Dayton'];
var _A2JOB=['Lehrer/in','Krankenpfleger/in','Mechaniker/in','Farmer/in','Polizist/in','Buchhalter/in','Pilot/in','Barkeeper/in'];
var _A2HOOK=['Wird in Kap. %K entfuehrt','Hat einen Bruder in der Armee','Will nach Hause','Braucht dringend Medizin (Kap. %K)','Schuldet jemandem Geld (Kap. %K)','Verschwindet bei einer Gate-Fehlsteuerung (Kap. %K)','Sucht verschollene Familie auf einem Planeten','Wird von einem Goa\'uld bedroht (Kap. %K)'];
var _A2TRAIT=['Zaeher Hund','Nerven aus Stahl','Immer hungrig','Glueckspilz','Schlechter Schlaefer','Treffsicher','Hilfsbereit','Dickkopf','Sarkastisch','Frueher Vogel'];
var _A2BIO=['Meldete sich freiwillig fuers Gate-Programm.','Kam direkt aus der Grundausbildung.','Hat drei Formulare falsch ausgefuellt und trotzdem bestanden.','Ueberlebte den Dschungel-Lehrgang als Einziger trocken.','Kennt jede Kaffeemaschine im Berg beim Vornamen.','Versetzung aus Fort Bragg. Grund: vertraulich.'];
function genDossier(seed){
 var r=_a2rng(seed,'dossier'),n=1+Math.floor(r()*2),rels=[],i,last=genRecruitName(seed).split(' ').pop();
 for(i=0;i<n;i++){
  var rel=_a2pick(r,_A2REL),first=_a2pick(r,_A2REL_FN),k=1+Math.floor(r()*5);
  rels.push(_a2rel(first+' '+last,rel,_a2pick(r,_A2JOB)+' in '+_a2pick(r,_A2PLACE),_a2pick(r,_A2HOOK).replace('%K',k)));}
 return {file:'SGC-'+(100+_a2hash(seed,'file')%900),relatives:rels,trait:_a2pick(r,_A2TRAIT),bio:_a2pick(r,_A2BIO)};}

// ===================== Bonus-Gadgets (wenig Aufwand, viel Nutzen) =====================
// 1) registerRecruit(seed): erzeugt Name+Look+Akte und traegt sie in LOOKS/DOSSIERS ein.
//    Danach funktionieren portrait(m)/drawSoldier(m) mit {name:...} sofort. Ergebnis ist deterministisch.
function registerRecruit(seed,cls){
 var name=genRecruitName(seed),look=genRecruitLook(seed),dos=genDossier(seed);
 LOOKS[name]=look;DOSSIERS[name]=dos;
 return {seed:seed,name:name,cls:cls||'fighter',look:look,dossier:dos,age:look.age};}
// 2) Rang-Abzeichen 12x8 (Pvt./Cpl./Sgt./Lt.) fuer Roster-Karten und Akten
function drawRankBadge(c,rank,x,y,sc){
 var o={x:x,y:y,s:sc||1},g='#e8b040',n={'Pvt.':1,'Cpl.':2,'Sgt.':3,'Lt.':0}[rank];
 _a2p(c,o,0,0,12,8,'#1b2b3d');_a2p(c,o,0,0,12,1,'#243248');
 if(n===0){_a2p(c,o,4,2,4,4,g);_a2p(c,o,5,3,2,2,'#1b2b3d');return;}
 for(var i=0;i<n;i++){var yy=1+i*2;_a2p(c,o,3,yy+2,6,1,g);_a2p(c,o,4,yy+1,4,1,g);_a2p(c,o,5,yy,2,1,g);}}
// 3) Jede Waffe -> Anzeigename + Statuswerte-Platzhalter (fuer Armory-Tooltips)
var _A2WNAME={rifle:'P90',shotgun:'Schrotflinte',pistol:'Pistole',zat:"Zat'nik'tel",staff:'Stabwaffe',staffLong:'Langer Stab',chakram:'Chakram',hammer:'Hammer'};
function weaponName(type){return _A2WNAME[type]||type;}
// 4) Selbsttest (laeuft mit beliebigem Mock-Context, gibt Liste fehlgeschlagener Checks zurueck)
function art2SelfTest(c){
 var bad=[],ok=function(n,v){if(!v)bad.push(n);};
 var a=JSON.stringify(genRecruitLook(7)),b=JSON.stringify(genRecruitLook(7)),d=JSON.stringify(genRecruitLook(8));
 ok('look deterministisch',a===b);ok('look seed 7!=8',a!==d);
 ok('name deterministisch',genRecruitName(7)===genRecruitName(7));
 ok('dossier deterministisch',genDossier(42).relatives[0].name===genDossier(42).relatives[0].name);
 ok('LOOKS>=25',Object.keys(LOOKS).length>=25);ok('DOSSIERS O\'Neill',DOSSIERS["Jack O'Neill"].relatives.length>=1);
 ['jaffa','veteran','elite','goauld','repl','drone','queen','unas','kull','replblock'].forEach(function(t){drawEnemyFace(c,t,0,0,1);});
 ['rifle','shotgun','pistol','zat','staff','staffLong','chakram','hammer'].forEach(function(t){drawWeapon(c,t,0,0,1);drawWeaponIcon(c,t,0,0);});
 ['gate','generator','lab','workshop','barracks','medbay','training','armory','water','storage','canteen'].forEach(function(t){drawRoomIcon(c,t,0,0,1);});
 ['desert','jungle','city','sgc'].forEach(function(th){for(var t=0;t<6;t++)drawTile(c,th,t,0,0);});
 return bad;}
