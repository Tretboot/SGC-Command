'use strict';
// ===================== SGC COMMAND v3 – Isometric Voxel & ASCII Engine (iso.js) =====================
// Fundamental überarbeitete Spielfeld- & Basis-Darstellung:
// 1. PIXEL-VOXEL-MODUS (S.gfxMode === 'pixel'):
//    2:1 Pixel-Art Isometric Projection (inspiriert von Obelisk.js [MIT], Syndicate, X-COM,
//    Jagged Alliance, Command & Conquer & SimCity 2000).
//    - 3D-Voxel-Geländesäulen mit Höhenstufen (baseZ + blockH), Top-Diamond, linkem und
//      rechtem Schatten-Face, Wasser-Wellen, Straßennetzen, mehrstöckigen City-Blöcken,
//      Abydos-Tempeln, C&C-artigen Offworld-Basen (Reaktor, Geschützturm, Bunker) und
//      3D-Stargate auf Stufenpodest.
// 2. ASCII-3D-MODUS (S.gfxMode === 'ascii'):
//    Isometrische CP437/ASCII-Pipeline nach Vorbild von Tretboot/asciiid & msokalski/asciicker (MIT).
//    - Sub-Cell Höhenstufen- & Silhouetten-Erkennung (Klippenkanten '─', '_', '│', '/', '\'),
//      schattierte Voxel-Blöcke ('█', '▓', '▒', '░', '▀', '▄', '▌', '▐'), Terrain-Dithering
//      (' ..::%', '≈~∽', '╬═║'), 3D-ASCII-Stargate und Multi-Cell-Agenten-Sprites ('@', '╬').
// 3. KLASSISCH 2D (S.gfxMode === 'topdown'):
//    Optionaler Fallback auf die alte Top-Down-Ansicht.
// Alle Modi teilen sich dieselbe Spiellogik und sind im Menü (ESC), Header oder per Taste [V]
// jederzeit live im Spiel umschaltbar und zu 100% spielbar!

const ISO={
  tileW:64,
  tileH:32,
  zStep:14,
  rot:0,     // 0..3 (90°-Schritte, Q/E zum Drehen)
  zoom:1.0,  // 0.7..1.5
  lastHitMap:[],
};

// Offworld-Gebäude (Command & Conquer / SimCity-Style Feldbau & Outpost-Skalierung)
const OFFWORLD_BUILDINGS={
  barricade:{type:1,name:'Sandsack-Stellung',icon:'🧱',cost:{ore:10},hp:45,desc:'Leichte Deckung (+20% Schutz), begehbar'},
  turret:{type:12,name:'Auto-Geschützturm',icon:'🗼',cost:{ore:25,tech:5},hp:70,desc:'Feuert automatisch auf Feinde in R.5 (8–12 Dmg)'},
  reactor:{type:11,name:'Naquadah-Generator',icon:'⚡',cost:{ore:30,tech:10},hp:80,desc:'+10% Schild/Heilung für Einheiten im Umkreis 3'},
  bunker:{type:13,name:'Kommando-Bunker',icon:'🏢',cost:{ore:40,tech:10},hp:110,desc:'Schwere Deckung + Radar-Sichtfeld'},
  // v0.62 (N20): Neue Off-World-Gebäude (etablierte Render-Typen, eigene Werte)
  aegis:{type:13,name:'Antiker Ableiter',nameEn:'Ancient Aegis Pylon',icon:'🛡',cost:{ore:35,tech:15},hp:90,desc:'Schwere Deckung; +15% Schild für Einheiten in R.3',descEn:'Heavy cover; +15% shield for units in R.3'},
  obs_tower:{type:12,name:'Obsidian-Wachturm',nameEn:'Obsidian Watchtower',icon:'🗼',cost:{ore:30,tech:5},hp:75,desc:'Feuert automatisch auf Feinde in R.6 (6–10 Dmg), hohe Sicht',descEn:'Automatically fires at foes in R.6 (6–10 dmg), high view'},
};

function getGfxMode(){
  return (typeof S!=='undefined'&&S&&S.gfxMode)?S.gfxMode:'webgl3d';
}

function setGfxMode(mode,force){
  if(!['webgl3d','pixel','ascii','topdown'].includes(mode))mode='webgl3d';
  // v0.62 (N16 Slice-C): Planetenanomalie sperrt den Modus — force umgeht die Sperre (intern für Lock/Release)
  if(!force&&typeof S!=='undefined'&&S&&S.gfxLockActive&&mode!==S.gfxLockActive){
    if(typeof toast==='function')toast((typeof I18N!=='undefined')?I18N.T('game.dyn.gfx.locked',[S.gfxLockActive]):('Gesperrt: '+S.gfxLockActive));
    return {ok:false,msg:'locked:'+S.gfxLockActive};
  }
  if(typeof S!=='undefined'&&S){
    S.gfxMode=mode;
    if(typeof save==='function')save();
  }
  // v0.62 (N17): CRT-Overlay für den ASCII-3D-Modus (guarded — headless hat kein classList)
  try{const bN17=(typeof document!=='undefined')?document.body:null;if(bN17&&bN17.classList)bN17.classList.toggle('gfx-ascii',mode==='ascii');}catch(e){/* noop */}
  // v0.62 (N19): Weicher Fade beim Grafikmodus-Wechsel
  try{const fN19=(typeof document!=='undefined')?document.getElementById('gfx-fade'):null;if(fN19){fN19.classList.add('on');if(typeof setTimeout==='function')setTimeout(function(){fN19.classList.remove('on');},200);}}catch(e){/* noop */}
  // Automatischer 8-Bit Chiptune Sound im ASCII-Modus
  if(typeof STRUDEL!=='undefined'&&typeof STRUDEL.setChiptune==='function'){
    if(mode==='ascii'){
      STRUDEL.setChiptune(true,false);
    }else if(!STRUDEL._manualChiptune){
      STRUDEL.setChiptune(false,false);
    }
  }
  const lbl=mode==='ascii'?'ASCII-3D (asciiid)':mode==='webgl3d'?'3D-Voxel WebGL (Standard)':mode==='topdown'?'2D Top-Down':'Pixel-Voxel (Isometrisch)';
  if(typeof note==='function'&&typeof S!=='undefined'&&S)note(`🖥 Grafik-Modus: ${lbl}`);
  return {ok:true,msg:`Grafik: ${lbl}`};
}

function cycleGfxMode(){
  // v0.62 (N16 Slice-C): Sperre während Planetenanomalie
  if(typeof S!=='undefined'&&S&&S.gfxLockActive){
    if(typeof toast==='function')toast((typeof I18N!=='undefined')?I18N.T('game.dyn.gfx.locked',[S.gfxLockActive]):('Gesperrt: '+S.gfxLockActive));
    return {ok:false,msg:'locked:'+S.gfxLockActive};
  }
  const order=['webgl3d','pixel','ascii','topdown'];
  const cur=getGfxMode();
  const next=order[(order.indexOf(cur)+1)%order.length];
  const res=setGfxMode(next);
  if(typeof act==='function')act(res);
  return res;
}

// v0.62 (N16 Slice-C): Nach der Mission — gesperrten Modus freigeben & vorherigen Zustand wiederherstellen
function releaseGfxLock(){
  if(typeof S==='undefined'||!S||!S.gfxLockActive)return;
  const prev=S.gfxModePrev||'webgl3d';
  S.gfxLockActive=null;S.gfxModePrev=null;
  setGfxMode(prev,true);
}

function rotateIsoCamera(dir){
  if(typeof getGfxMode==='function'&&getGfxMode()==='webgl3d'&&typeof GL3D!=='undefined'){
    GL3D.yawOffset=(GL3D.yawOffset||0)+(dir||1)*(Math.PI/6);
  }
  ISO.rot=(ISO.rot+(dir||1)+4)%4;
  if(typeof sfx==='function')sfx('click');
}

function zoomIsoCamera(delta){
  ISO.zoom=Math.max(0.50,Math.min(2.25,Math.round((ISO.zoom+delta)*100)/100));
  if(typeof renderCombatUI==='function')renderCombatUI();
}

function resetIsoZoom(){
  ISO.zoom=1.0;
  if(typeof GL3D!=='undefined'){
    GL3D.yawOffset=0;
    GL3D.pitchOffset=0;
  }
  if(typeof sfx==='function')sfx('click');
  if(typeof renderCombatUI==='function')renderCombatUI();
}

// Deterministischer Hash für Voxel-Details & Höhen
function _isoHash(x,y,salt){
  let n=Math.imul(x+13+(salt||0)*31,374761393)^Math.imul(y+29+(salt||0)*17,668265263);
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
}

// Berechnet Voxel-Grundhöhe (baseZ) und Struktur-Höhe (blockH) einer Zelle (x,y)
function getVoxelInfo(x,y){
  if(!C.active||!C.map||!inB(x,y))return {t:0,baseZ:1,blockH:0,topZ:1};
  const cell=C.map[idx(x,y)];
  const t=cell?cell.t:0;
  if(cell&&cell.baseZ!==undefined&&cell.blockH!==undefined){
    return {t,baseZ:cell.baseZ,blockH:cell.blockH,topZ:cell.baseZ+cell.blockH,hp:cell.hp||0};
  }
  const h=_isoHash(x,y,C.mapVersion||1);
  let baseZ=1.0;
  if(t===4||t===7){
    baseZ=0.25; // Wasser / Lava tiefer gelegt
  }else if(t===9){
    baseZ=1.15; // Brücke über Wasser
  }else if(t===5){
    baseZ=1.22; // Gate-Podest
  }else if(t===15){
    baseZ=0.42; // v0.62 (N21): Höhlen-Eingang — gesenkt
  }else if(t===14||t===16){
    baseZ=1.12; // v0.62 (N21): Tür-Schwelle / Ring-Podest
  }else{
    const distGate=C.gatePos?Math.max(Math.abs(x-C.gatePos.x),Math.abs(y-C.gatePos.y)):10;
    if(distGate>4&&t!==10&&t!==8){
      const w1=Math.sin(x*0.26+(C.mapVersion||1)*0.4)*Math.cos(y*0.24);
      const w2=Math.sin((x+y)*0.19)*0.5;
      const elev=w1+w2;
      if(C.theme==='volcanic'||C.theme==='nordic'||C.theme==='ash'||C.theme==='aurora'){
        // v0.62 (N22): mehr Höhen-Stufen — natürlichere Schrägen
        if(elev>0.55)baseZ=1.78;
        else if(elev>0.36)baseZ=1.62;
        else if(elev>0.18)baseZ=1.44;
        else if(elev>0.0)baseZ=1.26;
        else if(elev>-0.25)baseZ=1.08;
        else if(elev>-0.45)baseZ=0.92;
        else baseZ=0.82;
      }else if(C.theme==='desert'||C.theme==='jungle'||C.theme==='mystic'){
        // v0.62 (N22): sanftere Abstufung für bewachsenes Gelände
        if(elev>0.48)baseZ=1.58;
        else if(elev>0.34)baseZ=1.46;
        else if(elev>0.22)baseZ=1.34;
        else if(elev>0.12)baseZ=1.22;
        else if(elev>0.0)baseZ=1.10;
      }else if(C.theme==='ancient'||C.theme==='tollan'||C.theme==='crystal'){
        // Terrassierte Antiker-/Tollaner-Stufenplätze
        if(distGate>9)baseZ=1.55;
        else if(distGate>6)baseZ=1.26;
      }else if(C.theme==='city'||C.theme==='asgard'){
        if(elev>0.62)baseZ=1.32;
      }
    }
  }
  let blockH=0;
  if(t===1||t===6)blockH=0.85;       // Leichte Deckung / Trümmer / Sandsäcke
  else if(t===2)blockH=1.65;          // Hohe Deckung / Felsen / Mauer
  else if(t===14)blockH=0.45;         // v0.62 (N21): Tür-Schwelle
  else if(t===16)blockH=0.30;         // v0.62 (N21): Ring-Podest
  else if(t===3){                     // Gebäude / Tempelwand / City-Hochhaus
    blockH=C.theme==='city'?(2.8+Math.floor(h*3)*0.9):(2.3+Math.floor(h*2)*0.6);
  }
  else if(t===8)blockH=2.2;           // Siedlungs-Haus / Kolonie-Gebäude
  else if(t===11)blockH=2.1;          // Naquadah-Generator
  else if(t===12)blockH=1.75;         // Geschützturm
  else if(t===13)blockH=2.6;          // Kommando-Bunker
  else if(t===14)blockH=2.3;          // Raffinerie
  if(cell){cell.baseZ=baseZ;cell.blockH=blockH;}
  return {t,baseZ,blockH,topZ:baseZ+blockH,hp:cell?cell.hp||0:0};
}

// Weltkoordinaten (wx, wy, wz) -> Bildschirmkoordinaten (sx, sy)
function isoProject(wx,wy,wz,W,H){
  const cx=C.cameraX+VIEW_W*0.5;
  const cy=C.cameraY+VIEW_H*0.5;
  const rx0=wx-cx,ry0=wy-cy;
  let dx=rx0,dy=ry0;
  const r=((ISO.rot%4)+4)%4;
  if(r===1){dx=-ry0;dy=rx0;}
  else if(r===2){dx=-rx0;dy=-ry0;}
  else if(r===3){dx=ry0;dy=-rx0;}
  const tw=ISO.tileW*ISO.zoom;
  const th=ISO.tileH*ISO.zoom;
  const tz=ISO.zStep*ISO.zoom;
  const sx=W*0.5+(dx-dy)*(tw*0.5);
  const sy=H*0.50+(dx+dy)*(th*0.5)-(wz||0)*tz;
  return {x:sx,y:sy,depth:dx+dy};
}

// Punkt-in-Raute Test für präzises Picking auf erhöhten Voxel-Oberflächen
function _pointInDiamond(px,py,cx,cy,hw,hh){
  return (Math.abs(px-cx)/Math.max(1,hw)+Math.abs(py-cy)/Math.max(1,hh))<=1.05;
}

// Punkt-in-Polygon Test für präzises 3D-WebGL Picking (Quadrat 4-Eck & Hex 6-Eck!)
function _pointInPoly(px,py,poly){
  if(!poly||poly.length<3)return false;
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i].x,yi=poly[i].y,xj=poly[j].x,yj=poly[j].y;
    const intersect=((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/((yj-yi)||1e-9)+xi);
    if(intersect)inside=!inside;
  }
  return inside;
}

// Bildschirmkoordinaten (mx, my) -> Welt-Tile {x, y}
function isoScreenToTile(mx,my,W,H){
  if(getGfxMode()==='topdown'){
    const z2d=(typeof ISO!=='undefined'&&ISO.zoom)?ISO.zoom:1.0;
    const wx=(mx-W*0.5)/z2d+W*0.5;
    const wy=(my-H*0.5)/z2d+H*0.5;
    return {x:Math.floor(wx/TILE)+C.cameraX,y:Math.floor(wy/TILE)+C.cameraY};
  }
  const tw=ISO.tileW*ISO.zoom,th=ISO.tileH*ISO.zoom,tz=ISO.zStep*ISO.zoom;
  // 1. Prüfe zuerst Einheiten-Hitboxen und projizierte 3D-Polygone (Hex 6-Eck / Quadrat 4-Eck) / Iso-Rauten (Front-to-Back)
  if(ISO.lastHitMap&&ISO.lastHitMap.length){
    for(let i=ISO.lastHitMap.length-1;i>=0;i--){
      const h=ISO.lastHitMap[i];
      if(h.unitBox){
        if(mx>=h.ux0&&mx<=h.ux1&&my>=h.uy0&&my<=h.uy1)return {x:h.x,y:h.y};
      }
      if(h.topPoly&&_pointInPoly(mx,my,h.topPoly))return {x:h.x,y:h.y};
      if(h.sx!==undefined&&_pointInDiamond(mx,my,h.sx,h.sy,tw*0.5,th*0.5))return {x:h.x,y:h.y};
    }
  }
  // 2. Exakte analytische Rückprojektion auf die Grundebene (wz = 1.0)
  const u=(mx-W*0.5)/(tw*0.5);
  const v=(my-H*0.50+1.0*tz)/(th*0.5);
  const dx=(u+v)*0.5;
  const dy=(v-u)*0.5;
  const r=((ISO.rot%4)+4)%4;
  let rx0=dx,ry0=dy;
  if(r===1){rx0=dy;ry0=-dx;}
  else if(r===2){rx0=-dx;ry0=-dy;}
  else if(r===3){rx0=-dy;ry0=dx;}
  const cx=C.cameraX+VIEW_W*0.5;
  const cy=C.cameraY+VIEW_H*0.5;
  return {x:Math.floor(cx+rx0),y:Math.floor(cy+ry0)};
}

// Farb-Palette pro Theme für Voxel-Blöcke (inkl. v0.40 Serien-Kanon-Biome)
const _ISO_PAL={
  desert:  {ground:'#c8a060',groundAlt:'#be9554',cliffL:'#9a7640',cliffR:'#785a2e',cover1:'#b58b4c',cover2:'#8e7955',wall:'#c4a46c',wallRoof:'#dfc48e',water:'#2670b8',waterHi:'#5cb0ee',road:'#a88f62'},
  jungle:  {ground:'#2f5731',groundAlt:'#294d2b',cliffL:'#4e3c28',cliffR:'#382a1b',cover1:'#3b6e38',cover2:'#234726',wall:'#5c6b4c',wallRoof:'#788864',water:'#22647e',waterHi:'#52a2b8',road:'#7c6d4d'},
  city:    {ground:'#43464e',groundAlt:'#3c3f47',cliffL:'#32353c',cliffR:'#23262c',cover1:'#7c828d',cover2:'#8e5042',wall:'#525a6b',wallRoof:'#6c768a',water:'#204260',waterHi:'#4a80a8',road:'#2b2d33'},
  sgc:     {ground:'#2f3847',groundAlt:'#29313f',cliffL:'#202733',cliffR:'#161b24',cover1:'#586878',cover2:'#485668',wall:'#3e4a59',wallRoof:'#5a6a7c',water:'#247ca8',waterHi:'#70d0ff',road:'#232a36'},
  hatak:   {ground:'#242e3a',groundAlt:'#1e2732',cliffL:'#161e28',cliffR:'#0f151d',cover1:'#5a4b2c',cover2:'#8c6d2c',wall:'#46525e',wallRoof:'#c29b38',water:'#1c3448',waterHi:'#58c7dc',road:'#333d4b'},
  asgard:  {ground:'#5c6a75',groundAlt:'#53606b',cliffL:'#3f4b54',cliffR:'#2e3840',cover1:'#788892',cover2:'#9caab2',wall:'#8c9aa2',wallRoof:'#b8c6cc',water:'#325866',waterHi:'#7ce8f0',road:'#4b5862'},
  volcanic:{ground:'#2e2422',groundAlt:'#241b1a',cliffL:'#452822',cliffR:'#2a1612',cover1:'#5c382c',cover2:'#3d231d',wall:'#4a332d',wallRoof:'#7c4a34',water:'#dc2626',waterHi:'#fb923c',road:'#3c2d29',isLava:true},
  nordic:  {ground:'#355243',groundAlt:'#2d4639',cliffL:'#475569',cliffR:'#334155',cover1:'#2d5a42',cover2:'#4b5e54',wall:'#64748b',wallRoof:'#94a3b8',water:'#1d4ed8',waterHi:'#60a5fa',road:'#57616a'},
  mystic:  {ground:'#234c43',groundAlt:'#1c3e37',cliffL:'#33534a',cliffR:'#213832',cover1:'#326e5c',cover2:'#5c6e58',wall:'#7c745e',wallRoof:'#b4aa8e',water:'#0f766e',waterHi:'#5eead4',road:'#5a685b'},
  tollan:  {ground:'#aebbc9',groundAlt:'#9eb0c2',cliffL:'#76889c',cliffR:'#58697c',cover1:'#cbd5e1',cover2:'#94a3b8',wall:'#dbe4ee',wallRoof:'#f8fafc',water:'#0891b2',waterHi:'#67e8f9',road:'#8898aa'},
  ancient: {ground:'#8c7856',groundAlt:'#7d6a4a',cliffL:'#635238',cliffR:'#493c28',cover1:'#a48e66',cover2:'#78674a',wall:'#9e8e6e',wallRoof:'#d4c398',water:'#0284c7',waterHi:'#7dd3fc',road:'#736348'},
  // v0.62 (N18): Neue Welten — Langara (Glassplitter-Wüste) & Hebridan (Serrakin-Tech)
  langara:  {ground:'#c9b280',groundAlt:'#bda572',cliffL:'#a08a58',cliffR:'#7d6a42',cover1:'#d8c493',cover2:'#9db3a4',wall:'#c9b98e',wallRoof:'#e8dcc0',water:'#3aa7c9',waterHi:'#8ad8ee',road:'#b3a077'},
  hebridan: {ground:'#4a5a66',groundAlt:'#41505b',cliffL:'#35424c',cliffR:'#26313a',cover1:'#6c8291',cover2:'#7fa3b5',wall:'#54677a',wallRoof:'#8fb4c9',water:'#0e7490',waterHi:'#67e8f9',road:'#39454f'},
  // v0.66 (N26): Neue Welten — Solenne (Polarlicht-Gletscher) & Vyra (Amethyst-Kristalle)
  aurora:  {ground:'#31435e',groundAlt:'#2a3a52',cliffL:'#41597a',cliffR:'#2e4059',cover1:'#4f7d94',cover2:'#5eead4',wall:'#3b4f6b',wallRoof:'#6fa3c9',water:'#1d4ed8',waterHi:'#7dd3fc',road:'#3a4a61'},
  crystal: {ground:'#3d2f57',groundAlt:'#35294c',cliffL:'#4c3a6b',cliffR:'#382b52',cover1:'#7c5cad',cover2:'#a78bfa',wall:'#4a3a68',wallRoof:'#8b6fc9',water:'#7c3aed',waterHi:'#c4b5fd',road:'#453660'},
  // v0.66 (N26.2 Feinschliff): Lücken geschlossen — ash/ocean (N20) & temple fielen bisher auf Desert zurück
  ash:    {ground:'#453a30',groundAlt:'#3c3228',cliffL:'#544437',cliffR:'#3f332a',cover1:'#63503f',cover2:'#78716c',wall:'#4a3b2e',wallRoof:'#6f5844',water:'#7c2d12',waterHi:'#fb923c',road:'#4a3e33'},
  ocean:  {ground:'#4a7a8a',groundAlt:'#41707f',cliffL:'#5a8a9a',cliffR:'#456e7d',cover1:'#5f93a3',cover2:'#8ad8ee',wall:'#3f6a7d',wallRoof:'#6aa3b8',water:'#1d6fa8',waterHi:'#7dd3fc',road:'#3a6275'},
  temple: {ground:'#9a8a68',groundAlt:'#8c7d5c',cliffL:'#7a6a4a',cliffR:'#5f5138',cover1:'#b0a080',cover2:'#8a7a5a',wall:'#a89878',wallRoof:'#d4c398',water:'#0284c7',waterHi:'#7dd3fc',road:'#8a7a5a'},
};

function _isoBiomePalette(theme){
  const p=_ISO_PAL[theme]||_ISO_PAL.desert;
  return {
    groundTop:[p.ground,p.groundAlt],
    groundLeft:p.cliffL,
    groundRight:p.cliffR,
    wallTop:p.wallRoof,
    wallLeft:p.wall,
    wallRight:p.cliffR,
    coverTop:p.cover1,
    coverLeft:p.cover2,
    waterTop:p.waterHi,
    waterSide:p.water,
    roadTop:p.road,
    isLava:!!p.isLava,
  };
}
if(typeof globalThis!=='undefined')globalThis._isoBiomePalette=_isoBiomePalette;

// Zeichnet eine isometrische 3D-Voxel-Säule (Top-Diamond + Left-Face + Right-Face + Bevel-Kanten)
// v0.63 (N23): Echte Slope-Geometrie — Rampen-Quad von der eigenen Oberkante zur
// tieferen Nachbars-Oberkante (dir 'e' = (+1,0), 's' = (0,+1) in Iso-Projektion)
function drawIsoSlopeN23(c,sx,syZero,tw,th,hSelf,hNb,dirN,col){
  const syTop=syZero-hSelf;
  let pts;
  if(dirN==='e'){
    pts=[[sx+tw/2,syTop],[sx,syTop+th/2],[sx,syZero+th/2-hNb],[sx+tw/2,syZero-hNb]];
  }else{
    pts=[[sx-tw/2,syTop],[sx,syTop+th/2],[sx,syZero+th-hNb],[sx-tw/2,syZero-hNb]];
  }
  c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<4;i++)c.lineTo(pts[i][0],pts[i][1]);
  c.closePath();
  c.fillStyle=col;c.fill();
  c.fillStyle='rgba(0,0,0,0.16)';c.fill();
  c.strokeStyle='rgba(0,0,0,0.2)';c.lineWidth=1;c.stroke();
}

function drawIsoPrism(c,sx,syBase,tw,th,hPx,topCol,leftCol,rightCol,strokeCol){
  const hw=tw*0.5,hh=th*0.5;
  const topY=syBase-hPx;
  if(hPx>0){
    // Linke Seitenfläche
    c.fillStyle=leftCol;
    c.beginPath();
    c.moveTo(sx-hw,topY);
    c.lineTo(sx,topY+hh);
    c.lineTo(sx,syBase+hh);
    c.lineTo(sx-hw,syBase);
    c.closePath();
    c.fill();
    // Rechte Seitenfläche
    c.fillStyle=rightCol;
    c.beginPath();
    c.moveTo(sx+hw,topY);
    c.lineTo(sx,topY+hh);
    c.lineTo(sx,syBase+hh);
    c.lineTo(sx+hw,syBase);
    c.closePath();
    c.fill();
    // Vertikale Mittelkante (3D-Bevel-Schatten)
    if(hPx>4){
      c.strokeStyle='rgba(0,0,0,0.22)';
      c.lineWidth=1;
      c.beginPath();
      c.moveTo(sx,topY+hh);
      c.lineTo(sx,syBase+hh);
      c.stroke();
    }
  }
  // Obere Raute (Top-Face)
  c.fillStyle=topCol;
  c.beginPath();
  c.moveTo(sx,topY-hh);
  c.lineTo(sx+hw,topY);
  c.lineTo(sx,topY+hh);
  c.lineTo(sx-hw,topY);
  c.closePath();
  c.fill();
  // Bevel-Lichtkante vorne
  if(hPx>3){
    c.strokeStyle='rgba(255,255,255,0.14)';
    c.lineWidth=1;
    c.beginPath();
    c.moveTo(sx-hw,topY);
    c.lineTo(sx,topY+hh);
    c.lineTo(sx+hw,topY);
    c.stroke();
  }
  if(strokeCol){
    c.strokeStyle=strokeCol;
    c.lineWidth=1;
    c.beginPath();
    c.moveTo(sx,topY-hh);
    c.lineTo(sx+hw,topY);
    c.lineTo(sx,topY+hh);
    c.lineTo(sx-hw,topY);
    c.closePath();
    c.stroke();
  }
}

// Zeichnet hochdetaillierte Pixel-Art-Voxel-Strukturen (skaliert dynamisch mit ISO.zoom)
function drawIsoVoxelDetails(c,x,y,v,sx,syGround,tw,th,tz,pal,now){
  const t=v.t,hw=tw*0.5,hh=th*0.5;
  const hPx=v.blockH*tz;
  const topY=syGround-hPx;
  const h=_isoHash(x,y,7);
  const z=ISO.zoom||1;

  if(t===0){
    // Boden-Mikrodetails (Grasbüschel, Wüsten-Sandwellen, SGC-Stahlplatten-Nieten)
    if(h>0.52){
      c.fillStyle=shade(h>0.86?pal.cover1:(h>0.78?pal.ground:pal.groundAlt),h>0.5?12:-12); // v0.62 (N22): Flecktarn — Dreifarb-Tönung
      c.fillRect(sx-3*z,syGround-2*z,4*z,2*z);
      if(C.theme==='jungle'&&h>0.68){
        c.fillStyle='#4ade80';
        c.fillRect(sx+2*z,syGround-4*z,1.5*z,3.5*z);
        c.fillRect(sx+4*z,syGround-3*z,1.5*z,2.5*z);
      }else if((C.theme==='sgc'||C.theme==='hatak')&&h>0.7){
        c.fillStyle='rgba(148,163,184,0.35)';
        c.fillRect(sx-6*z,syGround-1*z,2*z,2*z);
        c.fillRect(sx+5*z,syGround-1*z,2*z,2*z);
      }
    }
    return;
  }
  if(t===4||t===7){
    // Animierte Wasser-Glanzpixel & Uferschaum
    const wave=Math.sin(now/360+x*0.7+y*0.5);
    c.fillStyle=pal.waterHi;
    c.globalAlpha=0.48+0.25*wave;
    c.fillRect(sx-(8-wave*3)*z,syGround-2*z,7*z,2*z);
    c.fillRect(sx+(2-wave*2)*z,syGround+2*z,6*z,2*z);
    if(z>=1.1){
      c.fillStyle='#e0f2fe';
      c.fillRect(sx-2*z,syGround-5*z,4*z,1.5*z);
    }
    c.globalAlpha=1;
    return;
  }
  if(t===9){
    // Brücken-Planken & Geländer-Pfosten
    c.fillStyle='#6b5030';
    for(let p=-2;p<=2;p++){
      c.fillRect(sx+p*5*z-2*z,syGround-2*z,3*z,4*z);
    }
    c.strokeStyle='#d4b886';c.lineWidth=2*z;
    c.beginPath();c.moveTo(sx-hw*0.72,syGround-5*z);c.lineTo(sx,syGround-hh*0.72-5*z);c.stroke();
    c.beginPath();c.moveTo(sx,syGround+hh*0.72-5*z);c.lineTo(sx+hw*0.72,syGround-5*z);c.stroke();
    return;
  }
  if(t===10){
    // Straßen-Markierung & Bordstein-Kanten
    c.fillStyle=C.theme==='city'?'#eab308':'#d4bc8b';
    c.fillRect(sx-3*z,syGround-1*z,6*z,2*z);
    c.fillStyle='rgba(255,255,255,0.12)';
    c.fillRect(sx-hw*0.5,syGround-hh*0.4,3*z,1.5*z);
    return;
  }
  if(t===5){
    // 3D Isometrisches Stargate auf zweistufigem Stein-/Stahlpodest mit Rampe & DHD!
    drawIsoPrism(c,sx,syGround,tw*0.96,th*0.96,tz*0.28,'#2c3644','#1e2631','#141a22','rgba(120,180,220,0.35)');
    drawIsoPrism(c,sx,syGround-tz*0.28,tw*0.78,th*0.78,tz*0.24,'#3e4c5e','#2b3644','#1c242e','rgba(125,211,252,0.45)');
    // Stufen-Rampe nach vorne-rechts + Handlauf
    drawIsoPrism(c,sx+hw*0.32,syGround+hh*0.25,tw*0.34,th*0.34,tz*0.22,'#526274','#384452','#252e38');
    // Kleines DHD-Wählpult seitlich vor dem Gate
    drawIsoPrism(c,sx-hw*0.38,syGround+hh*0.18,tw*0.22,th*0.22,tz*0.38,'#475569','#334155','#1e293b');
    c.fillStyle='#ff8a1f';
    c.beginPath();c.arc(sx-hw*0.38,syGround+hh*0.18-tz*0.42,2.8*z,0,Math.PI*2);c.fill();

    const gateY=syGround-tz*0.52;
    const pulse=0.5+0.5*Math.sin(now/240);
    const rx=tw*0.36,ry=tw*0.44;
    c.save();
    c.translate(sx,gateY-ry*0.76);
    // Äußerer Naquadah-Ring (doppelt geschichtet für Tiefe)
    c.strokeStyle='#334155';c.lineWidth=7*z;
    c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke();
    c.strokeStyle='#64748b';c.lineWidth=4.5*z;
    c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke();
    // Glyphen-Segmentstriche bei höherem Zoom
    if(z>=0.95){
      c.strokeStyle='#94a3b8';c.lineWidth=1*z;
      for(let g=0;g<18;g++){
        const ga=g*Math.PI*2/18+(now*0.0002);
        c.beginPath();
        c.moveTo(Math.cos(ga)*rx*0.88,Math.sin(ga)*ry*0.88);
        c.lineTo(Math.cos(ga)*rx*1.04,Math.sin(ga)*ry*1.04);
        c.stroke();
      }
    }
    // Ereignishorizont (mehrschichtiges Kawoosh-Wurmloch)
    const eg=c.createRadialGradient(0,0,2*z,0,0,ry*0.88);
    eg.addColorStop(0,'#ffffff');
    eg.addColorStop(0.28,'#bae6fd');
    eg.addColorStop(0.65,'#0284c7');
    eg.addColorStop(1,'#0c4a6e');
    c.fillStyle=eg;
    c.globalAlpha=0.88+0.10*pulse;
    c.beginPath();c.ellipse(0,0,rx*0.84,ry*0.84,0,0,Math.PI*2);c.fill();
    // Wellenringe im Ereignishorizont
    c.strokeStyle='rgba(224,242,254,0.55)';c.lineWidth=1.2*z;
    const rWave=((now/900)%1)*0.78;
    c.beginPath();c.ellipse(0,0,rx*rWave,ry*rWave,0,0,Math.PI*2);c.stroke();
    c.globalAlpha=1;
    // 9 leuchtende Chevrons mit Gehäuse
    for(let i=0;i<9;i++){
      const a=-Math.PI/2+i*Math.PI*2/9;
      const cx=Math.cos(a)*rx,cy=Math.sin(a)*ry;
      c.fillStyle='#1e293b';
      c.fillRect(cx-3*z,cy-3*z,6*z,6*z);
      c.fillStyle='#ff8a1f';
      c.fillRect(cx-2*z,cy-2*z,4*z,4*z);
    }
    c.restore();
    c.fillStyle='#7dd3fc';c.font=`bold ${Math.max(8,Math.round(10*z))}px monospace`;c.textAlign='center';
    c.fillText('◎ STARGATE',sx,gateY-ry*1.68);
    return;
  }

  // Ab hier: Voxel-Aufbauten (Deckung, Gebäude, Siedlung, Offworld-Basis)
  if(t===1||t===6){
    if(C.theme==='jungle'&&t===1){
      // Detaillierter Nadel-/Dschungelbaum im Stil des Cheyenne-Mountain-Hangs
      drawIsoPrism(c,sx,syGround,tw*0.26,th*0.26,tz*0.72,'#6b4828','#54381e','#3d2814');
      drawIsoPrism(c,sx,syGround-tz*0.48,tw*0.72,th*0.72,tz*0.58,'#2e6630','#224e24','#173819');
      drawIsoPrism(c,sx,syGround-tz*0.92,tw*0.54,th*0.54,tz*0.50,'#3b7d3a','#2c602c','#1e4420');
      drawIsoPrism(c,sx,syGround-tz*1.30,tw*0.34,th*0.34,tz*0.38,'#4e9648','#387235','#285226');
    }else{
      // Taktische Militärkiste / geschichtete Sandsack-Barrikade
      const topC=t===6?'#b88c52':pal.cover1;
      drawIsoPrism(c,sx,syGround,tw*0.70,th*0.70,hPx,topC,shade(topC,-20),shade(topC,-40),'rgba(255,255,255,0.16)');
      // Kisten-Beschläge & Warnstreifen
      c.fillStyle='#eab308';
      c.fillRect(sx-7*z,topY-1*z,14*z,2*z);
      c.fillStyle='rgba(15,23,42,0.5)';
      c.fillRect(sx-4*z,topY+4*z,8*z,2*z);
    }
    return;
  }

  if(t===2){
    if(C.theme==='jungle'){
      // Zerklüfteter Fels-Monolith mit Moosdecke
      drawIsoPrism(c,sx,syGround,tw*0.82,th*0.82,hPx*0.72,'#3a4c3e','#2c3a30','#1e2820');
      drawIsoPrism(c,sx-3*z,syGround-hPx*0.62,tw*0.58,th*0.58,hPx*0.52,'#38743a','#28562a','#1c3e1e');
    }else{
      // Geschichteter Felsblock / Stahlbeton-Deckungsmauer
      const topC=pal.cover2;
      drawIsoPrism(c,sx,syGround,tw*0.86,th*0.86,hPx*0.78,shade(topC,-6),shade(topC,-24),shade(topC,-44),'rgba(255,255,255,0.14)');
      drawIsoPrism(c,sx,syGround-hPx*0.72,tw*0.64,th*0.64,hPx*0.34,shade(topC,8),shade(topC,-16),shade(topC,-34),'rgba(255,255,255,0.18)');
    }
    return;
  }

  if(t===3||t===8){
    // Mehrstöckiges Gebäude / Tempel / Siedlungshaus (Syndicate / SimCity-Look)
    const isHouse=t===8;
    const baseC=isHouse?'#b59362':pal.wall;
    const roofC=isHouse?'#6c4832':pal.wallRoof;
    const wScale=isHouse?0.88:0.96;
    drawIsoPrism(c,sx,syGround,tw*wScale,th*wScale,hPx,roofC,shade(baseC,-14),shade(baseC,-34),'rgba(255,255,255,0.14)');
    // Dach-Aufbau (Klimaanlage / Antenne in City/SGC, Zinnen in Desert)
    if(C.theme==='city'||C.theme==='sgc'||C.theme==='hatak'){
      drawIsoPrism(c,sx,topY,tw*0.40,th*0.40,tz*0.38,shade(roofC,14),shade(roofC,-15),shade(roofC,-30));
      // Antennenmast auf dem Dach
      c.strokeStyle='#94a3b8';c.lineWidth=1.5*z;
      c.beginPath();c.moveTo(sx+4*z,topY-tz*0.38);c.lineTo(sx+4*z,topY-tz*0.85);c.stroke();
      c.fillStyle='#ef4444';c.fillRect(sx+3*z,topY-tz*0.88,2.5*z,2.5*z);
      // Leuchtende Pixel-Fenster auf den beiden Seitenflächen
      const floors=Math.max(1,Math.floor(v.blockH));
      for(let f=0;f<floors;f++){
        const wy=syGround-8*z-f*(tz*0.85);
        if(wy<topY+6*z)break;
        const lit=((x+y+f)%3)!==0;
        c.fillStyle=lit?'#ffe082':'#283848';
        c.fillRect(sx-hw*0.55,wy,4*z,4*z);
        c.fillRect(sx-hw*0.25,wy+3*z,4*z,4*z);
        c.fillStyle=lit?'#d4b458':'#1c2834';
        c.fillRect(sx+hw*0.2,wy+3*z,4*z,4*z);
        c.fillRect(sx+hw*0.48,wy,4*z,4*z);
      }
    }else if(isHouse){
      // Abgestuftes Siedlungsdach + warme Tür & Fenster
      drawIsoPrism(c,sx,topY,tw*0.62,th*0.62,tz*0.42,shade(roofC,15),roofC,shade(roofC,-20));
      c.fillStyle='#ffe082';c.fillRect(sx-hw*0.38,syGround-12*z,5*z,5*z);
      c.fillStyle='#3e2c1e';c.fillRect(sx+hw*0.18,syGround-10*z,5*z,9*z);
    }else{
      // Antiker-/Wüsten-Tempelsims
      drawIsoPrism(c,sx,topY,tw*0.76,th*0.76,tz*0.28,shade(roofC,10),shade(baseC,-8),shade(baseC,-24));
    }
    return;
  }

  // Offworld Command & Conquer / SimCity Strukturen (t=11..14)
  if(t===11){
    // Naquadah-Generator (mit pulsierendem blauen Energiekern & Kühlrippen)
    drawIsoPrism(c,sx,syGround,tw*0.84,th*0.84,hPx*0.65,'#4a5a6a','#344250','#222c38','#4fc3f7');
    const pulse=0.6+0.4*Math.sin(now/220);
    const coreC=pulse>0.8?'#9be7ff':'#4fc3f7';
    drawIsoPrism(c,sx,syGround-hPx*0.6,tw*0.46,th*0.46,hPx*0.58,coreC,'#2998d0','#186898','#e0f2fe');
    return;
  }
  if(t===12){
    // Auto-Geschützturm (Basis + drehbarer Doppel-Lauf)
    drawIsoPrism(c,sx,syGround,tw*0.68,th*0.68,hPx*0.65,'#5a6670','#3e4852','#283038');
    drawIsoPrism(c,sx,syGround-hPx*0.6,tw*0.44,th*0.44,hPx*0.44,'#7c8a96','#586470','#3a444e','#e8b040');
    const dir=Math.sin(now/600+x)*8*z;
    c.strokeStyle='#e8b040';c.lineWidth=3*z;
    c.beginPath();c.moveTo(sx,topY-2*z);c.lineTo(sx+13*z+dir*0.4,topY+4*z-dir*0.3);c.stroke();
    return;
  }
  if(t===13){
    // Kommando-Bunker + rotierende Radar-Schüssel
    drawIsoPrism(c,sx,syGround,tw*0.9,th*0.9,hPx,'#4e5d6c','#384452','#26303a','#7be1e8');
    c.fillStyle='#7be1e8';c.fillRect(sx-10*z,topY+8*z,8*z,3*z);c.fillRect(sx+2*z,topY+8*z,8*z,3*z);
    c.strokeStyle='#cbd8e4';c.lineWidth=2*z;
    c.beginPath();c.arc(sx,topY-6*z,7*z,Math.PI*0.8,Math.PI*1.9);c.stroke();
    return;
  }
}

// Zeichnet ein Rauten-Overlay (Move, Attack, Cover, Selection) auf die Oberfläche eines Voxels
function drawIsoDiamondOverlay(c,sx,syTop,tw,th,fillCol,strokeCol,lineWidth){
  const hw=tw*0.46,hh=th*0.46;
  c.beginPath();
  c.moveTo(sx,syTop-hh);
  c.lineTo(sx+hw,syTop);
  c.lineTo(sx,syTop+hh);
  c.lineTo(sx-hw,syTop);
  c.closePath();
  if(fillCol){c.fillStyle=fillCol;c.fill();}
  if(strokeCol){c.strokeStyle=strokeCol;c.lineWidth=lineWidth||1.5;c.stroke();}
}

// ===================== HAUPT-RENDERER 1: ISOMETRIC PIXEL-VOXEL =====================
// v0.62 (N17): Gemeinsame Kampf-Atmosphäre — Journey-Wetter-Partikel + weiche Vignette (alle Render-Modi)
const _ATM_PARTS = [];
let _ATM_VIG = null;
function drawCombatAtmosphere(c, W, H, now) {
  if (!c || !W || !H) return;
  const vKey = W + 'x' + H;
  if (!_ATM_VIG || _ATM_VIG.key !== vKey) {
    const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.44, W / 2, H / 2, Math.max(W, H) * 0.74);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.32)');
    _ATM_VIG = { key: vKey, g: g };
  }
  c.fillStyle = _ATM_VIG.g;
  c.fillRect(0, 0, W, H);
  // v0.62 (N21): Section-Atmosphäre — Tint + Partikel (Staub/Funk/Glut/Dampf)
  const atmoN21 = (typeof C !== 'undefined' && C && C.atmo) ? C.atmo : null;
  if (atmoN21 && atmoN21.tint) {
    c.save();
    c.globalAlpha = (atmoN21.alpha != null) ? atmoN21.alpha : 0.25;
    c.fillStyle = atmoN21.tint;
    c.fillRect(0, 0, W, H);
    c.restore();
    const pN21 = atmoN21.parts;
    if (pN21) {
      const tN21 = now || 0;
      c.save();
      if (pN21 === 'dust') {
        c.fillStyle = '#cbd5e1'; c.globalAlpha = 0.35;
        for (let i = 0; i < 40; i++) { const x = ((i * 97 + Math.floor(tN21 / 60)) % W), y = ((i * 53 + Math.floor(tN21 / 90) * 2) % H); c.fillRect(x, y, 2, 2); }
      } else if (pN21 === 'sparks') {
        for (let i = 0; i < 26; i++) { const x = ((i * 131 + Math.floor(tN21 / 40)) % W), y = ((i * 71 + Math.floor(tN21 / 55)) % H); c.fillStyle = i % 3 === 0 ? '#fbbf24' : '#f97316'; c.globalAlpha = 0.6; c.fillRect(x, y, 2, 3); }
      } else if (pN21 === 'embers') {
        for (let i = 0; i < 30; i++) { const x = ((i * 89 + Math.floor(tN21 / 50)) % W), y = H - ((i * 61 + Math.floor(tN21 / 70)) % H); c.fillStyle = i % 4 === 0 ? '#fb923c' : '#9ca3af'; c.globalAlpha = 0.55; c.fillRect(x, y, 2, 2); }
      } else if (pN21 === 'steam') {
        c.fillStyle = '#a5f3fc'; c.globalAlpha = 0.12;
        for (let i = 0; i < 8; i++) { const x = ((i * 173 + Math.floor(tN21 / 80)) % W), y = H - ((i * 97 + Math.floor(tN21 / 110)) % (H * 0.7)); c.beginPath(); c.arc(x, y, 14 + (i % 3) * 8, 0, 7); c.fill(); }
      }
      c.restore();
    }
  }
  const wx = (typeof S !== 'undefined' && S) ? S.journeyWeather : null;
  if (!wx || wx === 'clear') return;
  if (!_ATM_PARTS.length) {
    for (let i = 0; i < 90; i++) _ATM_PARTS.push({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random(), o: Math.random() });
  }
  const t = (now || 0) * 0.001;
  c.save();
  if (wx === 'sandstorm' || wx === 'dust') {
    c.strokeStyle = 'rgba(232,217,160,0.5)';
    for (const p of _ATM_PARTS) {
      const x = ((p.x + t * (0.22 + p.s * 0.18)) % 1) * W;
      const y = ((p.y + Math.sin(t * 2 + p.o * 9) * 0.012) % 1) * H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9 + p.s * 9, y + 2); c.stroke();
    }
  } else if (wx === 'rain') {
    c.strokeStyle = 'rgba(159,199,238,0.5)';
    for (const p of _ATM_PARTS) {
      const x = ((((p.x - t * 0.015 * p.s) % 1) + 1) % 1) * W;
      const y = ((p.y + t * (0.45 + p.s * 0.35)) % 1) * H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 11); c.stroke();
    }
  } else if (wx === 'blizzard') {
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (const p of _ATM_PARTS) {
      const x = ((p.x + t * 0.05 * (0.4 + p.s)) % 1) * W;
      const y = ((p.y + t * (0.1 + p.s * 0.08) + Math.sin(t + p.o * 7) * 0.012) % 1) * H;
      c.fillRect(x, y, 2, 2);
    }
  } else if (wx === 'mist') {
    c.fillStyle = 'rgba(203,184,232,0.09)';
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      const p = _ATM_PARTS[i];
      const x = ((p.x + t * 0.012 * (i + 1)) % 1) * W;
      const y = (0.25 + p.y * 0.6) * H;
      c.beginPath(); c.ellipse(x, y, 90 + p.s * 70, 18, 0, 0, 7); c.fill();
    }
  } else if (wx === 'ashfall') {
    // v0.66 (N26.2): Vesta — sinkende Ascheflocken & aufsteigende Glut
    c.fillStyle = 'rgba(156,163,175,0.5)';
    for (const p of _ATM_PARTS) {
      const x = ((p.x + t * 0.01 + Math.sin(t * 0.8 + p.o * 8) * 0.02) % 1) * W;
      const y = ((p.y + t * (0.06 + p.s * 0.05)) % 1) * H;
      c.fillRect(x, y, 2, 2);
    }
    for (let i = 0; i < 10; i++) {
      const p = _ATM_PARTS[i];
      const x = ((p.x + t * 0.02) % 1) * W;
      const y = H - ((p.y + t * (0.1 + p.s * 0.08)) % (H * 0.8));
      c.fillStyle = i % 2 ? 'rgba(251,146,60,0.6)' : 'rgba(232,120,50,0.5)';
      c.fillRect(x, y, 2, 2);
    }
  } else if (wx === 'squall') {
    // v0.66 (N26.2): Pelagos — windgetriebener Regen in Schräglage
    c.strokeStyle = 'rgba(125,211,252,0.55)';
    for (const p of _ATM_PARTS) {
      const x = ((((p.x - t * 0.05 * p.s) % 1) + 1) % 1) * W;
      const y = ((p.y + t * (0.5 + p.s * 0.4)) % 1) * H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 9); c.stroke();
    }
  } else if (wx === 'aurorawind') {
    // v0.66 (N26.2): Solenne — ruhiges Polarlicht-Flimmern (teal/violett)
    for (let i = 0; i < 34; i++) {
      const p = _ATM_PARTS[i];
      const x = ((p.x + t * 0.014 * (0.5 + p.s) + Math.sin(t * 0.7 + p.o * 6) * 0.015) % 1) * W;
      const y = ((p.y + Math.cos(t * 0.5 + p.o * 5) * 0.02) % 1) * H;
      c.fillStyle = i % 3 === 0 ? 'rgba(167,139,250,0.4)' : 'rgba(94,234,212,0.4)';
      c.globalAlpha = 0.25 + 0.3 * Math.abs(Math.sin(t * 1.4 + p.o * 9));
      c.fillRect(x, y, 2, 2);
    }
    c.globalAlpha = 1;
  } else if (wx === 'shardfall') {
    // v0.66 (N26.2): Vyra — fallende Kristallplitter (Amethyst)
    c.strokeStyle = 'rgba(196,181,253,0.55)';
    for (const p of _ATM_PARTS) {
      const x = ((p.x + Math.sin(t * 1.1 + p.o * 7) * 0.01) % 1) * W;
      const y = ((p.y + t * (0.16 + p.s * 0.12)) % 1) * H;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y + 7); c.stroke();
    }
  }
  c.restore();
}

function renderCombatIsoPixel(cv){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height;
  c.clearRect(0,0,W,H);
  updateFx();
  const now=performance.now();
  const pal=_ISO_PAL[C.theme]||_ISO_PAL.desert;

  // Atmosphärischer Hintergrund
  const bg=c.createLinearGradient(0,0,0,H);
  if(C.theme==='hatak'){bg.addColorStop(0,'#080d14');bg.addColorStop(1,'#141e2c');}
  else if(C.theme==='asgard'){bg.addColorStop(0,'#1f2933');bg.addColorStop(1,'#384854');}
  else if(C.theme==='jungle'){bg.addColorStop(0,'#0b1911');bg.addColorStop(1,'#1a3322');}
  else if(C.theme==='city'){bg.addColorStop(0,'#12151e');bg.addColorStop(1,'#252a36');}
  else{bg.addColorStop(0,'#1c1610');bg.addColorStop(1,'#3a2e22');}
  c.fillStyle=bg;c.fillRect(0,0,W,H);

  c.save();
  if(C.shake>0.3)c.translate((Math.random()-0.5)*C.shake,(Math.random()-0.5)*C.shake);

  // Gate Emergence Camera Intro (Spiral-Zoom aus dem Stargate auf das zentrierte Spielfeld)
  const introAge=C.gateIntroStart?(now-C.gateIntroStart)/2100:1;
  if(introAge>=0&&introAge<1&&C.gatePos){
    const ease=1-Math.pow(1-introAge,3);
    const gp=isoProject(C.gatePos.x+0.5,C.gatePos.y+0.5,1.2,W,H);
    const pivX=gp.x*(1-ease)+(W*0.5)*ease;
    const pivY=gp.y*(1-ease)+(H*0.5)*ease;
    const introScale=1+(1-ease)*1.35;
    const introRot=(1-ease)*0.88;
    c.translate(W*0.5,H*0.5);
    c.scale(introScale,introScale);
    c.rotate(introRot);
    c.translate(-pivX,-pivY);
  }

  ISO.beatPulse = Math.max(0, (ISO.beatPulse || 0) * 0.92);
  const audioDanceOn = typeof S !== 'undefined' && S && S.audioDance !== false;
  const pulse = audioDanceOn ? (ISO.beatPulse || 0) : 0;
  if(pulse > 0.01){
    const bounceY = Math.sin(now * 0.016) * pulse * 2.4;
    c.translate(0, bounceY);
    if(pulse > 0.1){
      const sc = 1.0 + pulse * 0.004;
      c.scale(sc, sc);
    }
  }

  const tw=ISO.tileW*ISO.zoom,th=ISO.tileH*ISO.zoom,tz=ISO.zStep*ISO.zoom;
  const pad=Math.max(6,Math.ceil(10/(ISO.zoom||1)));
  const startX=Math.max(0,C.cameraX-pad),endX=Math.min(GW,C.cameraX+VIEW_W+pad);
  const startY=Math.max(0,C.cameraY-pad),endY=Math.min(GH,C.cameraY+VIEW_H+pad);

  // Lookup für Overlays & Einheiten pro Tile
  const moveSet=new Set(C.moveRange.map(p=>idx(p.x,p.y)));
  const coverSet=new Set(C.coverRange.map(p=>idx(p.x,p.y)));
  const atkMap=new Map();
  C.atkRange.forEach(u=>atkMap.set(idx(u.x,u.y),u));
  const unitMap=new Map();
  Object.values(C.units).forEach(u=>{if(!u.dead)unitMap.set(idx(u.x,u.y),u);});

  // Alle sichtbaren Zellen sammeln und nach isometrischer Tiefe (Painter's Algorithm) sortieren
  const renderList=[];
  for(let y=startY;y<endY;y++){
    for(let x=startX;x<endX;x++){
      const v=getVoxelInfo(x,y);
      const pGround=isoProject(x+0.5,y+0.5,v.baseZ,W,H);
      if(pGround.x<-tw*1.5||pGround.x>W+tw*1.5||pGround.y<-th*4||pGround.y>H+th*3)continue;
      renderList.push({x,y,v,pGround,depth:pGround.depth});
    }
  }
  renderList.sort((a,b)=>a.depth-b.depth);

  ISO.lastHitMap=[];

  // Back-to-Front Voxel- & Einheiten-Pass
  for(let i=0;i<renderList.length;i++){
    const item=renderList[i];
    const {x,y,v,pGround}=item;
    const sx=pGround.x,syGround=pGround.y;
    const groundPx=v.baseZ*tz;
    const syZero=syGround+groundPx;
    const cellKey=idx(x,y);

    // 1. Voxel-Grundsäule (Erde/Fels/Wasser/Straße)
    const isChecker=((x+y)&1)===0;
    let topCol=isChecker?pal.ground:pal.groundAlt;
    if(v.t===4||v.t===7)topCol=pal.water;
    else if(v.t===10)topCol=pal.road;
    else if(v.t===9)topCol='#8c6e46';
    drawIsoPrism(c,sx,syZero,tw,th,groundPx,topCol,pal.cliffL,pal.cliffR,'rgba(255,255,255,0.05)');
    // v0.63 (N23): Slope-Rampen zu tieferen Nachbarn (natürliche themes, nur wo Höhen differieren)
    const slopeThemesN23={volcanic:1,nordic:1,ash:1,aurora:1,desert:1,jungle:1,mystic:1,ancient:1};
    if(slopeThemesN23[C.theme]&&v.baseZ>0.3&&inB(x+1,y)&&inB(x,y+1)){
      const nbE=getVoxelInfo(x+1,y),nbS=getVoxelInfo(x,y+1);
      if(nbE&&nbE.baseZ<v.baseZ-0.02)drawIsoSlopeN23(c,sx,syZero,tw,th,groundPx,nbE.baseZ*tz,'e',topCol);
      if(nbS&&nbS.baseZ<v.baseZ-0.02)drawIsoSlopeN23(c,sx,syZero,tw,th,groundPx,nbS.baseZ*tz,'s',topCol);
    }

    // 2. Voxel-Strukturen (Deckung, Gebäude, Gate, Offworld-Anlagen)
    drawIsoVoxelDetails(c,x,y,v,sx,syGround,tw,th,tz,pal,now);

    const sySurface=syGround-(v.t===1||v.t===2||v.t===6?0:0);
    // Für Picking speichern (Oberfläche des begehbaren/anklickbaren Voxels)
    const pickY=v.blockH>0&&!isWalkable(x,y)?syGround-v.blockH*tz:syGround;
    const hitEntry={x,y,sx,sy:pickY,unitBox:false};

    // 3. Taktische Overlays (Bewegung, Zerstörbare Deckung, Angriffsziel, Hover, Offworld-Bau)
    if(moveSet.has(cellKey)){
      drawIsoDiamondOverlay(c,sx,syGround,tw,th,'rgba(79,195,247,0.24)','rgba(79,195,247,0.75)',1.5);
      c.fillStyle='#4fc3f7';c.fillRect(sx-2,syGround-2,4,4);
    }
    if(coverSet.has(cellKey)){
      const topCoverY=syGround-v.blockH*tz;
      drawIsoDiamondOverlay(c,sx,topCoverY,tw*0.75,th*0.75,'rgba(255,209,102,0.22)','rgba(255,209,102,0.9)',1.8);
    }
    if(atkMap.has(cellKey)){
      drawIsoDiamondOverlay(c,sx,syGround,tw,th,'rgba(239,68,68,0.32)','#ef4444',2);
    }
    if(C.hover&&C.hover.x===x&&C.hover.y===y){
      const hCol=C.buildType?(canPlaceOffworld(C.buildType,x,y)?'#4ade80':'#ef4444'):'rgba(255,255,255,0.75)';
      drawIsoDiamondOverlay(c,sx,syGround,tw,th,C.buildType?'rgba(74,222,128,0.18)':null,hCol,2);
    }

    // 3.5 Taktische Beute-Kiste auf diesem Voxel
    if(C.loot&&C.loot.length){
      const l=C.loot.find(item=>!item.collected&&item.x===x&&item.y===y);
      if(l){
        const pulse=0.5+0.5*Math.sin(now/260+x*2+y*3);
        c.save();
        c.fillStyle=`rgba(245,158,11,${0.24+0.16*pulse})`;
        c.beginPath();
        c.ellipse(sx,syGround-2,tw*0.35,th*0.35,0,0,Math.PI*2);
        c.fill();
        const cw=11*ISO.zoom,ch=7*ISO.zoom,cd=8*ISO.zoom;
        drawIsoPrism(c,sx,syGround-2,cw*2,ch*2,cd,'#f59e0b','#b45309','#78350f','#fde047');
        c.fillStyle='#fde047';
        c.font=`bold ${Math.max(10,Math.round(11*ISO.zoom))}px monospace`;
        c.textAlign='center';
        c.fillText('📦',sx,syGround-cd-8-2*pulse);
        c.restore();
      }
    }

    // 4. Einheit / Agent auf diesem Voxel (Syndicate / X-COM / Jagged Alliance Stil)
    const u=unitMap.get(cellKey);
    if(u){
      // Sanfte Schritt-/Walk-Interpolation, falls die Einheit sich gerade bewegt hat
      let ux=x,uy=y,walkPhase=0;
      if(u._animFrom&&now-u._animT0<260){
        const p=Math.min(1,(now-u._animT0)/260);
        ux=u._animFrom.x+(x-u._animFrom.x)*p;
        uy=u._animFrom.y+(y-u._animFrom.y)*p;
        walkPhase=now/45;
      }
      const pUnit=isoProject(ux+0.5,uy+0.5,v.baseZ,W,H);
      const usx=pUnit.x,usy=pUnit.y-2;
      const sc=0.82*ISO.zoom;

      if(C.selected===u){
        drawIsoDiamondOverlay(c,usx,usy+2,tw*0.88,th*0.88,'rgba(79,195,247,0.22)','#4fc3f7',2.5);
      }

      if(u.side==='player'){
        const m=S.roster[u.charId];
        if(u.isMalp){
          drawMalpSprite(c,usx,usy,sc*0.9,now);
        } else if(m){
          const alpha=u.downed?0.45:1;
          const bob=walkPhase?walkPhase:Math.sin(now/350+u.id)*0.35;
          drawSoldier(c,usx,usy,sc,m,bob,alpha);
          // Schild-Effekt falls aktiv
          if(u.shieldTurns>0){
            c.strokeStyle='rgba(79,195,247,0.75)';c.lineWidth=2;
            c.beginPath();c.ellipse(usx,usy-16*sc,14*sc,20*sc,0,0,Math.PI*2);c.stroke();
          }
          if(u.overwatch){
            c.strokeStyle='rgba(245,158,11,0.9)';c.lineWidth=1.5;
            c.beginPath();c.arc(usx,usy-16*sc,16*sc,0,Math.PI*2);c.stroke();
            c.fillStyle='#f59e0b';c.font=`bold ${Math.max(8,Math.round(10*ISO.zoom))}px monospace`;c.textAlign='center';
            c.fillText('🎯',usx+14*sc,usy-24*sc);
          }
          // HP-Balken + Label über dem Kopf
          const bw=32*ISO.zoom,bh=4;
          c.fillStyle='rgba(5,10,16,0.85)';c.fillRect(usx-bw/2-1,usy-38*sc-1,bw+2,bh+2);
          c.fillStyle=u.hp>u.maxHp*0.3?'#4ade80':'#ef4444';
          c.fillRect(usx-bw/2,usy-38*sc,bw*(u.hp/u.maxHp),bh);
          drawUnitLabel(c,u.name,usx,usy+10,'#7be1e8',u.overwatch);
        }
      }else if(u.side==='neutral'){
        drawCivilian(c,usx,usy);
        drawIsoDiamondOverlay(c,usx,usy+2,tw*0.75,th*0.75,null,'#ffe493',2);
        drawUnitLabel(c,u.name,usx,usy+10,'#ffe493');
        c.fillStyle='#ffe493';c.font='bold 12px monospace';c.textAlign='center';
        c.fillText('💬',usx,usy-34*sc);
      }else{
        const alpha=u.downed?0.45:1;
        drawEnemyBody(c,usx,usy,sc,u.type,alpha);
        const bw=30*ISO.zoom,bh=4;
        c.fillStyle='rgba(5,10,16,0.85)';c.fillRect(usx-bw/2-1,usy-36*sc-1,bw+2,bh+2);
        c.fillStyle='#ef4444';c.fillRect(usx-bw/2,usy-36*sc,bw*(u.hp/u.maxHp),bh);
        drawUnitLabel(c,u.name,usx,usy+10,'#f87171');
        if(atkMap.has(cellKey)){
          c.fillStyle='#ef4444';c.font=`bold ${Math.round(16*ISO.zoom)}px monospace`;c.textAlign='center';
          c.fillText('✛',usx,usy-42*sc);
        }
      }
      hitEntry.unitBox=true;
      hitEntry.ux0=usx-16*ISO.zoom;hitEntry.ux1=usx+16*ISO.zoom;
      hitEntry.uy0=usy-38*ISO.zoom;hitEntry.uy1=usy+8*ISO.zoom;
    }
    ISO.lastHitMap.push(hitEntry);
  }

  // 5. Partikel & Schuss-FX im isometrischen Raum
  const nowFx=performance.now();
  C.fx.forEach(f=>{
    const age=(nowFx-f.t0)/700;
    if(f.type==='trace'){
      const v0=getVoxelInfo(f.x0,f.y0),v1=getVoxelInfo(f.x1,f.y1);
      const p0=isoProject(f.x0+0.5,f.y0+0.5,v0.baseZ+0.9,W,H);
      const p1=isoProject(f.x1+0.5,f.y1+0.5,v1.baseZ+0.9,W,H);
      c.globalAlpha=(1-age)*0.85;c.strokeStyle=f.color||'#ffd23a';c.lineWidth=2.5;
      c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);c.stroke();c.globalAlpha=1;
      return;
    }
    const vf=getVoxelInfo(f.x,f.y);
    const pf=isoProject(f.x+0.5,f.y+0.5,vf.baseZ+1.1,W,H);
    if(f.type==='dmg'){
      c.globalAlpha=1-age;c.fillStyle=f.color||'#ffd23a';c.font='bold 15px monospace';c.textAlign='center';
      c.fillText((typeof f.val==='number'&&f.val>0?'-':'')+f.val,pf.x,pf.y-age*28);c.globalAlpha=1;
    }else if(f.type==='flash'){
      c.globalAlpha=(1-age)*0.7;c.fillStyle=f.color||'#ff5555';
      c.beginPath();c.arc(pf.x,pf.y,10+age*20,0,7);c.fill();c.globalAlpha=1;
    }else if(f.type==='muzzle'){
      c.globalAlpha=(1-age)*0.9;c.fillStyle='#ffd23a';
      c.beginPath();c.arc(pf.x,pf.y,6+age*8,0,7);c.fill();c.globalAlpha=1;
    }else if(f.type==='death'){
      c.globalAlpha=(1-age)*0.8;c.fillStyle='#ff7848';
      for(let k=0;k<6;k++){
        const a=k/6*6.28;
        c.beginPath();c.arc(pf.x+Math.cos(a)*age*22,pf.y+Math.sin(a)*age*14,4*(1-age),0,7);c.fill();
      }
      c.globalAlpha=1;
    }
  });
  c.restore();

  // 6. Isometrisches Kompass-/Steuerungs-Badge & Hover-Info
  drawCombatAtmosphere(c,W,H,now);
  drawIsoHudOverlay(c,W,H,'PIXEL-VOXEL ISO');
}

// ===================== HAUPT-RENDERER 2: ISOMETRIC 3D ASCII (asciiid / asciicker Mode) =====================
// Nutzt dieselbe isometrische Projektion & Hitmap wie der Pixel-Voxel-Modus, zeichnet aber
// die gesamte 3D-Szene als CP437/ASCII-Glyphen-Gitter mit Höhenkonturen ('─', '_', '│', '/', '\'),
// schattierten Voxel-Blöcken ('█', '▓', '▒', '░', '▀', '▄') und Multi-Cell-ASCII-Sprites!
function renderCombatIsoAscii(cv){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height;
  updateFx();
  const now=performance.now();

  // Terminal-Hintergrund mit feinen CRT-Scanlines
  c.fillStyle='#05080d';c.fillRect(0,0,W,H);
  c.fillStyle='rgba(18,32,46,0.22)';
  for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);

  c.save();
  ISO.beatPulse = Math.max(0, (ISO.beatPulse || 0) * 0.92);
  const audioDanceOn = typeof S !== 'undefined' && S && S.audioDance !== false;
  const pulse = audioDanceOn ? (ISO.beatPulse || 0) : 0;
  if(pulse > 0.01){
    const bounceY = Math.sin(now * 0.016) * pulse * 2.0;
    c.translate(0, bounceY);
  }

  const tw=ISO.tileW*ISO.zoom,th=ISO.tileH*ISO.zoom,tz=ISO.zStep*ISO.zoom;
  const pad=Math.max(6,Math.ceil(10/(ISO.zoom||1)));
  const startX=Math.max(0,C.cameraX-pad),endX=Math.min(GW,C.cameraX+VIEW_W+pad);
  const startY=Math.max(0,C.cameraY-pad),endY=Math.min(GH,C.cameraY+VIEW_H+pad);

  const moveSet=new Set(C.moveRange.map(p=>idx(p.x,p.y)));
  const coverSet=new Set(C.coverRange.map(p=>idx(p.x,p.y)));
  const atkMap=new Map();
  C.atkRange.forEach(u=>atkMap.set(idx(u.x,u.y),u));
  const unitMap=new Map();
  Object.values(C.units).forEach(u=>{if(!u.dead)unitMap.set(idx(u.x,u.y),u);});

  const renderList=[];
  for(let y=startY;y<endY;y++){
    for(let x=startX;x<endX;x++){
      const v=getVoxelInfo(x,y);
      const pGround=isoProject(x+0.5,y+0.5,v.baseZ,W,H);
      if(pGround.x<-tw*1.5||pGround.x>W+tw*1.5||pGround.y<-th*4||pGround.y>H+th*3)continue;
      renderList.push({x,y,v,pGround,depth:pGround.depth});
    }
  }
  renderList.sort((a,b)=>a.depth-b.depth);
  ISO.lastHitMap=[];

  const fontPx=Math.max(10,Math.round(12*ISO.zoom));
  c.font=`bold ${fontPx}px "Consolas","Courier New",monospace`;
  c.textAlign='center';

  // Theme-Farben für ASCII-Glyphen (wie xterm-216 Palette in asciicker)
  const themeGlyph={
    desert:{fg:'#d8b46c',bg:'#1b140b',wall:'#e8c888',shadeL:'#b08a48',shadeR:'#7a5c2e',g:'.·:;'},
    jungle:{fg:'#52b858',bg:'#09180d',wall:'#88a870',shadeL:'#38883c',shadeR:'#225826',g:',.\'"`'},
    city:  {fg:'#8fa0b4',bg:'#0d1118',wall:'#b8c8dc',shadeL:'#68788c',shadeR:'#424e5e',g:'·+┼╬'},
    sgc:   {fg:'#6498b8',bg:'#091018',wall:'#98bfd8',shadeL:'#48708c',shadeR:'#2c485c',g:'·÷┼╬'},
    hatak: {fg:'#d4913e',bg:'#080c12',wall:'#e8b058',shadeL:'#8a6028',shadeR:'#583c18',g:'·×╬¤'},
    asgard:{fg:'#7ce8f0',bg:'#0a141c',wall:'#b8f4f8',shadeL:'#4898a8',shadeR:'#2c6470',g:'·°¤┼'},
  }[C.theme]||{fg:'#52b858',bg:'#09180d',wall:'#88a870',shadeL:'#38883c',shadeR:'#225826',g:'.·:;'};

  for(let i=0;i<renderList.length;i++){
    const {x,y,v,pGround}=renderList[i];
    const sx=pGround.x,syGround=pGround.y;
    const cellKey=idx(x,y);
    const h=_isoHash(x,y,3);

    // 1. ASCII-Bodenkachel + Höhenstufen-Silhouetten (asciiid render.cpp Logik: z_lo - z_hi > 0 -> '─'/'_')
    let bgCol=themeGlyph.bg,fgCol=themeGlyph.fg;
    let gl=themeGlyph.g[Math.floor(h*themeGlyph.g.length)];
    if(v.t===4||v.t===7){
      bgCol='#071b2c';fgCol='#4fc3f7';
      gl=['≈','~','∽'][Math.floor((now/240+x+y)%3)];
    }else if(v.t===9){
      bgCol='#241a0e';fgCol='#e8c078';gl='═';
    }else if(v.t===10){
      bgCol='#16181e';fgCol='#b0b8c4';gl=(x%2===0)?'═':'╬';
    }else if(v.baseZ>1.1){
      // Erhöhtes Plateau -> Konturlinie '─' und Schattierungs-Glyphen '▒'/'░' an der Klippe
      c.fillStyle=themeGlyph.shadeL;
      c.fillText('▒░',sx,syGround+fontPx*0.85);
      gl='─';
    }

    // Hintergrund-Zelle des isometrischen ASCII-Tiles
    c.fillStyle=bgCol;
    c.fillRect(sx-tw*0.32,syGround-th*0.28,tw*0.64,th*0.56);
    if(ISO.zoom>=1.15){
      c.strokeStyle='rgba(120,160,190,0.16)';
      c.lineWidth=1;
      c.strokeRect(sx-tw*0.32,syGround-th*0.28,tw*0.64,th*0.56);
    }
    c.fillStyle=fgCol;
    c.fillText(ISO.zoom>=1.25?`·${gl}·${gl}·`:`${gl} ${gl} ${gl}`,sx,syGround+4);

    // 2. 3D-ASCII-Voxel-Blöcke (Mauern, Deckung, Gebäude, Stargate, Offworld-Turrets)
    const hPx=v.blockH*tz;
    const topY=syGround-hPx;
    if(v.t===5){
      // 3D ASCII Stargate + DHD & Stufenrampe!
      const wave=['≋','≈','*','◎'][Math.floor((now/180)%4)];
      c.fillStyle='#ff8a1f';c.fillText('╭─▲▲▲─╮',sx,syGround-fontPx*2.3);
      c.fillStyle='#4fc3f7';c.fillText(`◄║${wave}${wave}${wave}║►`,sx,syGround-fontPx*1.3);
      c.fillStyle='#cbd5e1';c.fillText('╘═╦GATE╦═╛',sx,syGround-fontPx*0.3);
      c.fillStyle='#eab308';c.fillText('[DHD] ═══',sx,syGround+fontPx*0.6);
    }else if(v.t===1||v.t===6){
      c.fillStyle=v.t===6?'#e8b040':themeGlyph.shadeL;
      c.fillText(C.theme==='jungle'&&v.t===1?'/♣♠♣\\':'[▄▀█▀▄]',sx,syGround-fontPx*0.4);
    }else if(v.t===2){
      c.fillStyle=themeGlyph.shadeL;c.fillText('▓███▓',sx,syGround-fontPx*0.3);
      c.fillStyle=themeGlyph.wall;c.fillText('╔▀▀▀╗',sx,syGround-fontPx*1.1);
    }else if(v.t===3||v.t===8){
      const layers=Math.max(2,Math.min(4,Math.round(v.blockH)));
      for(let l=0;l<layers;l++){
        const ly=syGround-l*fontPx*0.85;
        c.fillStyle='#0a0f16';c.fillRect(sx-tw*0.3,ly-fontPx,tw*0.6,fontPx+2);
        c.fillStyle=l===layers-1?themeGlyph.wall:(l%2?themeGlyph.shadeL:themeGlyph.shadeR);
        c.fillText(v.t===8?(l===layers-1?'/▲═▲\\':'│▪▓▫│'):(l===layers-1?'╔═══╗':'║█▓░║'),sx,ly);
      }
    }else if(v.t===11){
      c.fillStyle='#4fc3f7';c.fillText('╔⚡CORE⚡╗',sx,syGround-fontPx*0.9);
      c.fillStyle='#38bdf8';c.fillText('╚══╬╬══╝',sx,syGround-2);
    }else if(v.t===12){
      c.fillStyle='#e8b040';c.fillText('╔╦═══╤═',sx,syGround-fontPx*0.8);
      c.fillStyle='#8fa0b4';c.fillText('╚╩═══╝',sx,syGround-2);
    }else if(v.t===13){
      c.fillStyle='#7be1e8';c.fillText('╔═📡══╗',sx,syGround-fontPx*1.1);
      c.fillStyle='#9ab0bd';c.fillText('║██▓█║',sx,syGround-2);
    }

    // 3. Taktische ASCII-Overlays
    if(moveSet.has(cellKey)){
      c.fillStyle='rgba(79,195,247,0.22)';
      c.fillRect(sx-tw*0.28,syGround-th*0.24,tw*0.56,th*0.48);
      c.fillStyle='#4fc3f7';c.fillText('· · ·',sx,syGround+4);
    }
    if(coverSet.has(cellKey)){
      c.fillStyle='#ffd166';c.fillText('[✛]',sx,topY);
    }
    if(atkMap.has(cellKey)){
      c.fillStyle='rgba(239,68,68,0.28)';
      c.fillRect(sx-tw*0.32,syGround-th*0.3,tw*0.64,th*0.6);
    }
    if(C.hover&&C.hover.x===x&&C.hover.y===y){
      c.strokeStyle=C.buildType?(canPlaceOffworld(C.buildType,x,y)?'#4ade80':'#ef4444'):'#ffffff';
      c.lineWidth=1.5;c.strokeRect(sx-tw*0.32,syGround-th*0.28,tw*0.64,th*0.56);
    }
    if(C.loot&&C.loot.length){
      const l=C.loot.find(item=>!item.collected&&item.x===x&&item.y===y);
      if(l){
        c.fillStyle='#f59e0b';
        c.fillText('[$📦$]',sx,syGround-fontPx*0.7);
      }
    }

    // 4. Multi-Cell ASCII-Sprites für Einheiten (wie asciicker .xp Sprites)
    const u=unitMap.get(cellKey);
    const pickY=v.blockH>0&&!isWalkable(x,y)?topY:syGround;
    const hitEntry={x,y,sx,sy:pickY,unitBox:false};

    if(u){
      const usx=sx,usy=syGround-4;
      const isSel=C.selected===u;
      const col=u.side==='player'?(isSel?'#4fc3f7':'#4ade80'):u.side==='neutral'?'#ffe493':'#f87171';
      c.fillStyle='rgba(4,8,14,0.92)';
      c.fillRect(usx-22*ISO.zoom,usy-fontPx*2.6,44*ISO.zoom,fontPx*2.9);
      if(isSel){
        c.strokeStyle='#4fc3f7';c.lineWidth=2;
        c.strokeRect(usx-23*ISO.zoom,usy-fontPx*2.6,46*ISO.zoom,fontPx*2.9);
      }
      // Detaillierte Kopf- und Torso-Zeile nach Klasse & Gegner-Typ (CP437)
      let headGlyph=isSel?'[@]':' @ ';
      let bodyGlyph='/|═';
      if(u.side==='player'){
        if(u.cls==='heavy'){headGlyph='[☗]';bodyGlyph='/|=#=';}
        else if(u.cls==='sniper'){headGlyph='(◎)';bodyGlyph='/|-═-';}
        else if(u.cls==='engineer'){headGlyph='[⚙]';bodyGlyph='/|* ';}
        else if(u.cls==='leader'){headGlyph='[^]';bodyGlyph='/|═>';}
        else if(u.cls==='medic'){headGlyph='[✚]';bodyGlyph='/|~ ';}
      }else if(u.side==='neutral'){
        headGlyph='☺💬';bodyGlyph='/|\\';
      }else{
        const en=String(u.name||u.type||'').toLowerCase();
        if(en.includes('goa')||en.includes('lord')){headGlyph='[👑]';bodyGlyph='/|⚡';}
        else if(en.includes('repl')){headGlyph='><';bodyGlyph='[#]><';}
        else if(en.includes('drone')){headGlyph=' • ';bodyGlyph='-|-';}
        else if(en.includes('queen')){headGlyph='[[♛]]';bodyGlyph='//|\\\\';}
        else{headGlyph=atkMap.has(cellKey)?'{✛}':'[▲]';bodyGlyph='/|§';}
      }
      c.fillStyle=col;
      c.fillText(headGlyph,usx,usy-fontPx*1.45);
      if(u.overwatch){
        c.fillStyle='#f59e0b';
        c.fillText('🎯',usx+18*ISO.zoom,usy-fontPx*1.45);
      }
      c.fillStyle=u.side==='player'?'#e2e8f0':col;
      c.fillText(bodyGlyph,usx,usy-fontPx*0.45);
      // Name + HP-Balken in CP437
      const hpBars=Math.max(1,Math.round((u.hp/u.maxHp)*4));
      c.fillStyle=col;
      c.fillText(u.name.split(' ')[0].slice(0,5)+' '+('█'.repeat(hpBars))+('░'.repeat(4-hpBars)),usx,usy+fontPx*0.45);

      hitEntry.unitBox=true;
      hitEntry.ux0=usx-24*ISO.zoom;hitEntry.ux1=usx+24*ISO.zoom;
      hitEntry.uy0=usy-fontPx*2.8;hitEntry.uy1=usy+fontPx*0.6;
    }
    ISO.lastHitMap.push(hitEntry);
  }

  // ASCII-FX (Schadenszahlen, Tracer als '***'-Linie, Explosionen als '#*@')
  const nowFx=performance.now();
  C.fx.forEach(f=>{
    const age=(nowFx-f.t0)/700;
    if(f.type==='trace'){
      const v0=getVoxelInfo(f.x0,f.y0),v1=getVoxelInfo(f.x1,f.y1);
      const p0=isoProject(f.x0+0.5,f.y0+0.5,v0.baseZ+0.9,W,H);
      const p1=isoProject(f.x1+0.5,f.y1+0.5,v1.baseZ+0.9,W,H);
      c.fillStyle='#ffd23a';
      for(let s=1;s<=5;s++){
        const t=s/6;
        c.fillText('*',p0.x+(p1.x-p0.x)*t,p0.y+(p1.y-p0.y)*t);
      }
      return;
    }
    const vf=getVoxelInfo(f.x,f.y);
    const pf=isoProject(f.x+0.5,f.y+0.5,vf.baseZ+1.2,W,H);
    if(f.type==='dmg'){
      c.fillStyle=f.color||'#ffd23a';
      c.fillText(`[-${f.val}]`,pf.x,pf.y-age*26);
    }else if(f.type==='flash'||f.type==='death'){
      c.fillStyle='#ff5555';
      c.fillText(f.type==='death'?'# * @ * #':'*#*',pf.x,pf.y);
    }
  });

  drawCombatAtmosphere(c,W,H,now);
  drawIsoHudOverlay(c,W,H,'ASCII-3D (asciiid)');
  if (audioDanceOn && pulse > 0.04) {
    const barsCount = Math.min(14, Math.round(pulse * 14));
    c.font = '11px monospace';
    c.fillStyle = '#4ade80';
    c.fillText(`[♫ BEAT ${'█'.repeat(barsCount)}${'░'.repeat(14 - barsCount)}]`, 16, 20);
  }
  c.restore();
}

// Gemeinsames HUD-Overlay oben links im Kampf (Modus-Anzeige, Kameradrehung Q/E, Zoom, Hover-Tooltip)
function drawIsoHudOverlay(c,W,H,modeLabel){
  c.save();
  c.fillStyle='rgba(6,11,18,0.88)';
  c.fillRect(12,38,386,28);
  c.strokeStyle='#2a6fa8';c.lineWidth=1;c.strokeRect(12,38,386,28);
  c.fillStyle='#4fc3f7';c.font='bold 11px monospace';c.textAlign='left';
  const compass=['N-O','S-O','S-W','N-W'][((ISO.rot%4)+4)%4];
  const zPct=Math.round((ISO.zoom||1)*100);
  c.fillText(`🖥 ${modeLabel} · 🧭 ${compass} · 🔍 ${zPct}% (Q/E · V)`,20,56);
  // v0.62 (N21): Section-Badge — welcher Innenraum/Abschnitt? + Rückweg-Hinweis
  if(typeof C!=='undefined'&&C&&C.section&&C.sections&&C.sections[C.section]){
    const secN21=C.sections[C.section];
    const nmN21=((typeof I18N!=='undefined'&&I18N.lang==='en')?(secN21.nameEn||C.section):(secN21.name||C.section));
    c.fillStyle='rgba(6,11,18,0.88)';c.fillRect(12,68,386,20);
    c.strokeStyle='#a78bfa';c.lineWidth=1;c.strokeRect(12,68,386,20);
    c.fillStyle='#c4b5fd';c.font='bold 10px monospace';c.textAlign='left';
    c.fillText('🌀 '+nmN21+' · ▣/◉/⊛ = Transporter zurück',20,82);
  }

  if(C.buildType&&OFFWORLD_BUILDINGS[C.buildType]){
    const BLD=OFFWORLD_BUILDINGS[C.buildType];
    c.fillStyle='rgba(20,40,28,0.92)';c.fillRect(12,70,348,26);
    c.strokeStyle='#4ade80';c.strokeRect(12,70,348,26);
    c.fillStyle='#4ade80';
    c.fillText(`🏗 Offworld-Bau: ${BLD.icon} ${BLD.name} (Klick = Platzieren)`,20,87);
  }

  // Hover-Info-Box
  if(C.hover&&inB(C.hover.x,C.hover.y)){
    const hx=C.hover.x,hy=C.hover.y;
    const hu=unitAt(hx,hy);
    const v=getVoxelInfo(hx,hy);
    c.fillStyle='rgba(6,10,16,0.92)';
    c.fillRect(12,H-70,260,56);
    c.strokeStyle='#4fc3f7';c.lineWidth=1;c.strokeRect(12,H-70,260,56);
    c.font='bold 11px monospace';
    if(hu){
      c.fillStyle=hu.side==='player'?'#4ade80':hu.side==='neutral'?'#ffe493':'#f87171';
      c.fillText(`${hu.name} (${hu.x+1}/${hu.y+1} · Z:${v.baseZ.toFixed(1)})`,20,H-52);
      c.fillStyle='#d6e0ec';c.font='10px monospace';
      const w=WEAPONS[hu.weapon];
      c.fillText(`HP ${hu.hp}/${hu.maxHp} · AP ${hu.ap||0} · ${w?w.name:'Zivilist'}`,20,H-36);
      const cov=coverRating(hu);
      c.fillStyle='#8a9ab0';
      c.fillText(cov?`🛡 Deckung Stufe ${cov}`:'Offenes Feld',20,H-22);
    }else{
      const tNames={0:'Offenes Gelände',1:'Leichte Deckung',2:'Schwere Deckung',3:'Gebäude / Struktur',4:'Wasser',5:'Stargate',6:'Trümmer (zerstörbar)',7:'Flusslauf',8:'Siedlungsgebäude',9:'Brücke',10:'Befestigte Straße',11:'Naquadah-Generator',12:'Auto-Geschützturm',13:'Kommando-Bunker'};
      c.fillStyle='#8ad8ff';
      c.fillText(`Feld ${hx+1}/${hy+1} · ${tNames[v.t]||'Gelände'}`,20,H-50);
      c.fillStyle='#8a9ab0';c.font='10px monospace';
      c.fillText(`Voxel-Höhe Z=${v.topZ.toFixed(1)}${v.hp?` · Struktur ${v.hp} HP`:''}`,20,H-32);
    }
  }
  c.restore();
}

// ===================== OFFWORLD BASENBAU (C&C / SimCity Feld-Konstruktion) =====================
function canPlaceOffworld(buildKey,x,y){
  const spec=OFFWORLD_BUILDINGS[buildKey];
  if(!spec||!C.active||C.result||!inB(x,y))return false;
  if(unitAt(x,y))return false;
  const cell=C.map[idx(x,y)];
  if(!cell||(cell.t!==0&&cell.t!==10))return false;
  // Muss in Reichweite (Radius 5) eines eigenen Agenten oder des Gates liegen
  const nearGate=C.gatePos&&C.distance(x,y,C.gatePos.x,C.gatePos.y)<=6;
  const nearUnit=Object.values(C.units).some(u=>u.side==='player'&&!u.dead&&!u.downed&&C.distance(x,y,u.x,u.y)<=4);
  if(!nearGate&&!nearUnit)return false;
  for(const k in spec.cost)if((S.res[k]||0)<spec.cost[k])return false;
  return true;
}

function placeOffworldBuilding(buildKey,x,y){
  const spec=OFFWORLD_BUILDINGS[buildKey];
  if(!canPlaceOffworld(buildKey,x,y))return {ok:false,msg:'Hier nicht baubar (freies Feld nahe Team/Gate + Ressourcen nötig).'};
  for(const k in spec.cost)S.res[k]-=spec.cost[k];
  C.map[idx(x,y)]={t:spec.type,hp:spec.hp};
  if(!C.buildings)C.buildings=[];
  C.buildings.push({type:buildKey,tileType:spec.type,x,y,hp:spec.hp});
  C.mapVersion++;C.tileCache={};
  if(typeof sfx==='function')sfx('build');
  clog(`🏗 Offworld-Bau errichtet: ${spec.icon} ${spec.name} bei ${x+1}/${y+1}.`);
  C.buildType=null;
  save();
  return {ok:true,msg:`${spec.name} errichtet!`};
}

// Feuert alle gebauten Auto-Geschütztürme (t===12) und triggert Reaktor-Heilung (t===11) am Rundenende
function tickOffworldStructures(){
  if(!C.active||C.result)return;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
    const cell=C.map[idx(x,y)];
    if(!cell)continue;
    if(cell.t===12){
      // Geschützturm sucht nächsten sichtbaren Feind in Reichweite 5
      const enemies=Object.values(C.units).filter(u=>u.side==='enemy'&&!u.dead&&C.distance(x,y,u.x,u.y)<=5&&los(x,y,u.x,u.y));
      enemies.sort((a,b)=>C.distance(x,y,a.x,a.y)-C.distance(x,y,b.x,b.y));
      if(enemies[0]){
        const target=enemies[0],dmg=rnd(8,12);
        target.hp-=dmg;
        spawnTrace(x,y,target.x,target.y);
        spawnDamage(target.x,target.y,dmg,'#4fc3f7');
        if(typeof sfx==='function')sfx('turret');
        clog(`🗼 Geschützturm (${x+1}/${y+1}) → ${target.name}: ${dmg} Schaden`);
        if(target.hp<=0){target.hp=0;killUnit(target);}
      }
    }else if(cell.t===11){
      // Naquadah-Generator regeneriert +4 HP bei eigenen Einheiten im Radius 3
      Object.values(C.units).forEach(u=>{
        if(u.side==='player'&&!u.dead&&!u.downed&&u.hp<u.maxHp&&C.distance(x,y,u.x,u.y)<=3){
          u.hp=Math.min(u.maxHp,u.hp+4);
        }
      });
    }
  }
}

// ===================== ASCII-MODUS FÜR BASIS & STERNENKARTE =====================
function renderBaseAscii(cv){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height;
  c.fillStyle='#04080e';c.fillRect(0,0,W,H);
  c.font='bold 9.5px "Consolas","Courier New",monospace';
  c.textAlign='left';
  c.fillStyle='#4fc3f7';
  c.fillText('╔════════════════════════════════════════════════════════════════════════════╗',10,14);
  c.fillText('║ ⛰ CHEYENNE MOUNTAIN COMPLEX · ASCII TERMINAL VIEW (asciiid / CP437 MODE)  ║',10,26);
  c.fillText('╚════════════════════════════════════════════════════════════════════════════╝',10,38);
  c.fillStyle='#4ade80';
  c.fillText('  🌲/\\🌲/\\   ╭═══[CHEYENNE MOUNTAIN COMPLEX]═══╮   /\\🌲/\\   [GUARD CANOPY]',10,52);
  c.fillStyle='#cbd5e1';
  c.fillText(' @@@@@@@@   ║ ▓▓▓╭───────────────────────╮▓▓▓ ║  @@@@@@@@  ┌──────────────┐',10,65);
  c.fillStyle='#eab308';
  c.fillText(' ═══════════╩════╡  ║  :  [STOP]  :  ║  ╞════╩════════════╡ [LIFT: AKTIV]│',10,78);
  c.fillStyle='#64748b';
  c.fillText(' ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀',10,90);

  for(let y=0;y<BASE_LEVELS;y++){
    const level=y+1,screenY=GRID_Y+y*CH;
    const info=BASE_LEVEL_INFO[level]||['SECTOR','white'];
    c.fillStyle='#526879';
    c.fillText(`L${String(level).padStart(2,'0')} ${info[0].slice(0,10).padEnd(10,' ')}│`,6,screenY+18);
    for(let x=0;x<BASE_COLS;x++){
      const bx=GRID_X+x*CW;
      const gridY=BASE_LEVELS-1-y;
      const rid=S.base.grid[gridY*BASE_COLS+x];
      if(rid){
        const r=S.base.rooms[rid];
        if(r.type==='gate'){
          c.fillStyle='#38bdf8';
          const gStr=level===27?(x===0?'╭══[◎ GATE':' 2x2]══╮'):(x===0?'╰═╤═≋≋≋═╤═':'═╧═RAMPE╯');
          c.fillText(gStr,bx+2,screenY+18);
        }else{
          const tag=(ROOMS[r.type]&&ROOMS[r.type].name||r.type).slice(0,6).toUpperCase().padEnd(6,'═');
          c.fillStyle=B.selRoom===rid?'#ffd166':'#4ade80';
          c.fillText(`[${tag}]`,bx+2,screenY+18);
        }
      }else if(level===28&&x>=2&&x<=3){
        c.fillStyle='#38bdf8';c.fillText(x===2?'[💻WALTER':':CTRL] ',bx+2,screenY+18);
      }else if(level===27&&x>=2&&x<=3){
        c.fillStyle='#e2e8f0';c.fillText(x===2?'[🗺BRIEF.':':SG-1] ',bx+2,screenY+18);
      }else if(level===27&&x>=4&&x<=5){
        c.fillStyle='#f3d27a';c.fillText(x===4?'[📋BÜRO: ':'HAMMOND]',bx+2,screenY+18);
      }else if(level===28&&x>=4&&x<=5){
        c.fillStyle='#94a3b8';c.fillText(x===4?'[🚜MALP &':' EQUIP]',bx+2,screenY+18);
      }else{
        c.fillStyle='#243648';
        c.fillText(' ····· ',bx+2,screenY+18);
      }
    }
    c.fillStyle='#75e2e6';
    c.fillText('║▲▼║',ELEV_X+4,screenY+18);
  }
}

// ===================== PERSISTENTER OFFWORLD KOLONIEBAU (Civ / SimCity Layer) =====================
const COLONY_ISO={
  lastHitMap:[],
  hover:null,
};

function renderColonyCanvas(cv,planetId){
  if(!cv)return;
  const c=cv.getContext('2d'),W=cv.width,H=cv.height;
  const now=performance.now();
  const col=(typeof S!=='undefined'&&S&&S.colonies&&S.colonies[planetId]);
  const p=(typeof PLANETS!=='undefined'&&PLANETS[planetId])||{name:planetId,type:'neutral'};
  const mode=(typeof S!=='undefined'&&S&&S.gfxMode)||'pixel';

  ISO.beatPulse=Math.max(0,(ISO.beatPulse||0)*0.92);
  const pulse=(typeof S!=='undefined'&&S&&S.audioDance!==false)?(ISO.beatPulse||0):0;

  if(mode==='ascii'){
    renderColonyAscii(c,W,H,col,p,now,pulse);
  }else if(mode==='webgl3d'&&typeof GL3D!=='undefined'&&typeof GL3D.renderColony==='function'){
    GL3D.renderColony(cv,planetId,col,p,now,pulse);
  }else{
    renderColonyPixel(c,W,H,col,p,now,pulse);
  }
}

function renderColonyPixel(c,W,H,col,p,now,pulse){
  const bg=c.createLinearGradient(0,0,0,H);
  if(p.type==='hostile'){bg.addColorStop(0,'#1a1008');bg.addColorStop(1,'#362215');}
  else if(p.type==='space'){bg.addColorStop(0,'#060810');bg.addColorStop(1,'#141a2c');}
  else{bg.addColorStop(0,'#0d1720');bg.addColorStop(1,'#1b2d3e');}
  c.fillStyle=bg;c.fillRect(0,0,W,H);

  c.save();
  if(pulse>0.01){
    const bounceY=Math.sin(now*0.016)*pulse*2.2;
    c.translate(0,bounceY);
  }

  const gridW=col?col.gridW:6,gridH=col?col.gridH:5;
  const tw=76,th=38,tz=16;
  const ox=W*0.5,oy=H*0.28;

  COLONY_ISO.lastHitMap=[];

  for(let y=0;y<gridH;y++){
    for(let x=0;x<gridW;x++){
      const sx=ox+(x-y)*(tw*0.5);
      const sy=oy+(x+y)*(th*0.5);
      const s=col&&col.sectors?col.sectors.find(sec=>sec.x===x&&sec.y===y):null;
      const bType=s?s.building:(x===2&&y===2?'gate':null);
      const isSel=typeof COLONY_UI!=='undefined'&&COLONY_UI&&COLONY_UI.selX===x&&COLONY_UI.selY===y;

      COLONY_ISO.lastHitMap.push({x,y,sx,sy});

      const isAlt=((x+y)&1)===0;
      let topCol=isAlt?'#2a3a4c':'#223040';
      if(p.type==='hostile')topCol=isAlt?'#543a28':'#442d1d';
      drawIsoPrism(c,sx,sy+tz,tw,th,tz,topCol,'rgba(0,0,0,0.3)','rgba(0,0,0,0.45)','rgba(255,255,255,0.08)');

      if(bType==='gate'){
        // Zweistufiges Stargate-Podest + Rampe + DHD + 9 Chevrons
        drawIsoPrism(c,sx,sy,tw*0.86,th*0.86,6,'#334155','#1e293b','#0f172a','rgba(125,211,252,0.35)');
        drawIsoPrism(c,sx,sy-6,tw*0.68,th*0.68,5,'#475569','#334155','#1e293b','rgba(125,211,252,0.45)');
        drawIsoPrism(c,sx+12,sy+5,tw*0.30,th*0.30,4,'#64748b','#475569','#334155');
        // DHD-Wählpult links vorne
        drawIsoPrism(c,sx-14,sy+4,tw*0.20,th*0.20,8,'#475569','#334155','#1e293b');
        c.fillStyle='#ff8a1f';
        c.beginPath();c.arc(sx-14,sy-5,3,0,Math.PI*2);c.fill();
        const gRad=tw*0.32,gRy=tw*0.38,gy=sy-26;
        c.strokeStyle='#334155';c.lineWidth=6;
        c.beginPath();c.ellipse(sx,gy,gRad,gRy,0,0,Math.PI*2);c.stroke();
        c.strokeStyle='#94a3b8';c.lineWidth=3.5;
        c.beginPath();c.ellipse(sx,gy,gRad,gRy,0,0,Math.PI*2);c.stroke();
        const eg=c.createRadialGradient(sx,gy,2,sx,gy,gRy*0.85);
        eg.addColorStop(0,'#ffffff');
        eg.addColorStop(0.3,'#bae6fd');
        eg.addColorStop(0.7,'#0284c7');
        eg.addColorStop(1,'#0c4a6e');
        c.fillStyle=eg;
        c.beginPath();c.ellipse(sx,gy,gRad*0.82,gRy*0.82,0,0,Math.PI*2);c.fill();
        for(let a=0;a<9;a++){
          const ang=-Math.PI/2+a*(Math.PI*2/9);
          const cx=sx+Math.cos(ang)*gRad,cy=gy+Math.sin(ang)*gRy;
          c.fillStyle='#1e293b';c.fillRect(cx-3,cy-3,6,6);
          c.fillStyle='#ff8a1f';c.fillRect(cx-2,cy-2,4,4);
        }
      }else if(bType==='mine'){
        drawIsoPrism(c,sx,sy-6,tw*0.5,th*0.5,24,'#8b6e4e','#6b5035','#533e28');
        c.fillStyle='#38bdf8';c.fillRect(sx-3,sy-34,6,6);
        c.strokeStyle='#cbd5e1';c.lineWidth=1.5;
        c.beginPath();c.moveTo(sx,sy-34);c.lineTo(sx,sy);c.stroke();
      }else if(bType==='lab'){
        c.fillStyle='rgba(125,211,252,0.85)';
        c.beginPath();c.arc(sx,sy-12,tw*0.28,Math.PI,0);c.fill();
        c.strokeStyle='#38bdf8';c.lineWidth=2;c.stroke();
        c.fillStyle='#e0f2fe';c.fillRect(sx-2,sy-24,4,4);
      }else if(bType==='reactor'){
        const coreGlow=pulse*0.4;
        drawIsoPrism(c,sx,sy-4,tw*0.55,th*0.55,18,'#0284c7','#0369a1','#075985');
        c.fillStyle=`rgba(56,189,248,${0.6+coreGlow})`;
        c.beginPath();c.arc(sx,sy-14,8+pulse*3,0,Math.PI*2);c.fill();
      }else if(bType==='dome'){
        c.fillStyle='rgba(56,189,248,0.25)';
        c.beginPath();c.ellipse(sx,sy-10,tw*0.48,th*0.9,0,Math.PI,0);c.fill();
        c.strokeStyle='rgba(125,211,252,0.7)';c.lineWidth=2;c.stroke();
      }else if(bType==='hangar'){
        drawIsoPrism(c,sx,sy-2,tw*0.6,th*0.6,12,'#475569','#334155','#1e293b');
        c.fillStyle='#facc15';c.fillRect(sx-10,sy-8,20,3);
      }else if(bType==='gate_defense'){
        c.fillStyle='#b58b4c';c.fillRect(sx-tw*0.3,sy-8,tw*0.6,6);
        c.fillStyle='#e8b040';c.fillRect(sx-3,sy-16,6,8);
      }else if(bType==='hospital'){
        drawIsoPrism(c,sx,sy-4,tw*0.48,th*0.48,16,'#f1f5f9','#cbd5e1','#94a3b8');
        c.fillStyle='#ef4444';
        c.fillRect(sx-6,sy-16,12,3);c.fillRect(sx-1.5,sy-20.5,3,12);
      }else if(bType==='barracks'){
        drawIsoPrism(c,sx,sy-4,tw*0.5,th*0.5,14,'#3f5a36','#2e4228','#1e2b1b');
      }else{
        c.fillStyle='rgba(255,255,255,0.2)';
        c.font='9px monospace';c.textAlign='center';
        c.fillText(`${x},${y}`,sx,sy);
      }

      if(s&&s.lvl>1){
        c.fillStyle='#ffd166';c.font='bold 10px monospace';c.textAlign='center';
        c.fillText('★'.repeat(s.lvl),sx,sy-28);
      }

      if(isSel){
        drawIsoDiamondOverlay(c,sx,sy,tw*0.9,th*0.9,'rgba(255,209,102,0.22)','#ffd166',2.5);
      }
    }
  }

  c.fillStyle='rgba(4,8,14,0.85)';
  c.fillRect(16,16,340,58);
  c.strokeStyle='#e8b040';c.lineWidth=1.5;c.strokeRect(16,16,340,58);
  c.fillStyle='#ffd166';c.font='bold 14px "Segoe UI",sans-serif';c.textAlign='left';
  c.fillText(`🪐 ${p.name.toUpperCase()} · KOLONIE-VOXEL`,26,38);
  c.font='11px "Segoe UI",sans-serif';c.fillStyle='#94a3b8';
  const cStats=col?getColonyStats(col):null;
  c.fillText(col?`Energie: ${cStats.power-cStats.powerUsed>=0?'⚡ +':'⚡ '}${cStats.power-cStats.powerUsed} · Abwehr: 🛡 ${cStats.defense} · Ertrag: ⛏+${cStats.yield.ore} ⚙+${cStats.yield.tech}`:'Außenposten noch nicht gegründet.',26,58);

  c.restore();
}

function renderColonyAscii(c,W,H,col,p,now,pulse){
  c.fillStyle='#04080e';c.fillRect(0,0,W,H);
  c.fillStyle='rgba(18,32,46,0.2)';
  for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);

  c.font='11px "Consolas","Courier New",monospace';
  c.textAlign='left';
  c.fillStyle='#4fc3f7';
  c.fillText('╔═════════════════════════════════════════════════════════════════════════════════╗',16,20);
  c.fillText(`║ OFFWORLD TELEMETRY & COLONY MATRIX · ${p.name.slice(0,25).padEnd(25,' ')} [ASCII-3D MODE] ║`,16,36);
  c.fillText('╚═════════════════════════════════════════════════════════════════════════════════╝',16,52);

  if(pulse>0.04){
    const bars=Math.min(12,Math.round(pulse*12));
    c.fillStyle='#4ade80';
    c.fillText(`[♫ BEAT ${'█'.repeat(bars)}${'░'.repeat(12-bars)}]`,W-200,36);
  }

  const gridW=col?col.gridW:6,gridH=col?col.gridH:5;
  const cw=130,ch=78;
  const ox=24,oy=72;

  COLONY_ISO.lastHitMap=[];

  for(let y=0;y<gridH;y++){
    for(let x=0;x<gridW;x++){
      const bx=ox+x*(cw+8),by=oy+y*(ch+8);
      const s=col&&col.sectors?col.sectors.find(sec=>sec.x===x&&sec.y===y):null;
      const bType=s?s.building:null;
      const isSel=typeof COLONY_UI!=='undefined'&&COLONY_UI&&COLONY_UI.selX===x&&COLONY_UI.selY===y;

      COLONY_ISO.lastHitMap.push({x,y,sx:bx+cw*0.5,sy:by+ch*0.5,box:true,bx0:bx,bx1:bx+cw,by0:by,by1:by+ch});

      c.fillStyle=isSel?'rgba(255,209,102,0.12)':'rgba(15,23,42,0.85)';
      c.fillRect(bx,by,cw,ch);
      c.strokeStyle=isSel?'#ffd166':bType?'#38bdf8':'#334155';
      c.lineWidth=isSel?2:1;
      c.strokeRect(bx,by,cw,ch);

      if(bType==='gate'){
        const wave=['≋','≈','*','◎'][Math.floor((now/180)%4)];
        c.fillStyle='#ff8a1f';c.fillText('  ╭─▲─╮',bx+8,by+20);
        c.fillStyle='#4fc3f7';c.fillText(`◄${wave}${wave}${wave}►`,bx+20,by+36);
        c.fillStyle='#8fa0b4';c.fillText('╘═GATE═╛',bx+16,by+52);
        c.fillStyle='#4ade80';c.fillText('[STERNENTOR]',bx+8,by+66);
      }else if(bType==='mine'){
        c.fillStyle='#e8b040';c.fillText(`⛏ NAQ-MINE ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#38bdf8';c.fillText(' █▓▒░ [DRILL]',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('+6 Erz/Tag',bx+8,by+62);
      }else if(bType==='lab'){
        c.fillStyle='#7dd3fc';c.fillText(`🔬 FORSCHUNG ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#bae6fd';c.fillText(' (ANTIQUUS)',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('+5 Tech/Tag',bx+8,by+62);
      }else if(bType==='reactor'){
        c.fillStyle='#38bdf8';c.fillText(`⚡ REAKTOR ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#4ade80';c.fillText(' [NAQ-CORE █▓]',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('+12 Energie',bx+8,by+62);
      }else if(bType==='dome'){
        c.fillStyle='#38bdf8';c.fillText(`🛡 KRAFTFELD ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#7dd3fc';c.fillText(' ((SCHILD))',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('Def +30',bx+8,by+62);
      }else if(bType==='hangar'){
        c.fillStyle='#cbd5e1';c.fillText(`🛸 HANGAR ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#facc15';c.fillText(' ═══╤═══ [UAV]',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('Def +15 · +2 Tech',bx+8,by+62);
      }else if(bType==='gate_defense'){
        c.fillStyle='#e8b040';c.fillText(`🧱 ABWEHR ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#fbbf24';c.fillText(' ╔╦═╤ FLAK',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('Def +20',bx+8,by+62);
      }else if(bType==='hospital'){
        c.fillStyle='#f87171';c.fillText(`✚ LAZARETT ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#fca5a5';c.fillText(' [MED-STATION]',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('+2 Med/Tag',bx+8,by+62);
      }else if(bType==='barracks'){
        c.fillStyle='#86efac';c.fillText(`🏕 GARNISON ${'★'.repeat(s.lvl||1)}`,bx+8,by+22);
        c.fillStyle='#4ade80';c.fillText(' /|═ SG-WACHEN',bx+8,by+42);
        c.fillStyle='#94a3b8';c.fillText('Def +15',bx+8,by+62);
      }else{
        c.fillStyle='#475569';
        c.fillText(`· Sektor (${x},${y}) ·`,bx+8,by+26);
        c.fillText('   [LEER]',bx+8,by+46);
      }
    }
  }
}

function colonyPickSector(cv,planetId,mx,my){
  const mode=(typeof S!=='undefined'&&S&&S.gfxMode)||'pixel';
  if(mode==='ascii'){
    const hit=COLONY_ISO.lastHitMap.find(h=>h.box&&mx>=h.bx0&&mx<=h.bx1&&my>=h.by0&&my<=h.by1);
    return hit?{x:hit.x,y:hit.y}:null;
  }
  const tw=76,th=38;
  for(let i=0;i<COLONY_ISO.lastHitMap.length;i++){
    const h=COLONY_ISO.lastHitMap[i];
    if(_pointInDiamond(mx,my,h.sx,h.sy,tw*0.5,th*0.5))return {x:h.x,y:h.y};
  }
  return null;
}

if(typeof window!=='undefined'){
  window.renderColonyCanvas=renderColonyCanvas;
  window.colonyPickSector=colonyPickSector;
  window.COLONY_ISO=COLONY_ISO;
}
