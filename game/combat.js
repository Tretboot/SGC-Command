'use strict';
// ===================== SGC COMMAND v2 – Combat =====================
// Taktischer Grid-Kampf (X-COM-Style). 64×48 Welt, Vollbildkamera, Deckung, LOS.
// Mission endet bei SIEG (alle Gegner tot) oder EXTRAKTION (Team am Gate).
// One-Way-Gate (Lore): ihr kommt durchs Gate, müsst es aber NEU WÄHLEN, um zurück.
// KEINE Zeit-Begrenzung – Runden laufen, bis die Mission fertig ist.
// Rekruten sterben permanent.
// Rendering: drawSoldier() (art.js) für Spieler, drawEnemyBody() für Feinde.
// FX-System: Schadenszahlen, Treffer-Flash, Mündungsfeuer, Tracer, Tod.
// Sound: SFX (sound.js). UX: Angriffsziele SOFORT bei Auswahl sichtbar.

const C={active:false,map:[],units:{},nextId:1,round:1,phase:'player',gatePos:null,objective:null,selected:null,moveRange:[],atkRange:[],coverRange:[],result:null,log:[],mission:null,teamIds:[],hover:null,fx:[],shake:0,firstHint:true,firstJaffa:false,tutorial:null,dialogueActive:false,sceneFlags:{},cameraX:0,cameraY:0,mapVersion:0,loot:[],
 distance(x0,y0,x1,y1){return hexOn()?hexDist(x0,y0,x1,y1):Math.max(Math.abs(x1-x0),Math.abs(y1-y0));}};
const TILE=48;
// v0.62 (N18): MALP-1 — 6-Rad-Telemetrie-Rover (Chassis, Kamera-Mast, drehende Schüssel, Arm, Blinklicht, Scan-Puls)
function drawMalpSprite(c,cx,cy,sc,now){
  const s=sc||1;const t=(now||0)*0.001;
  c.save();c.translate(cx,cy);c.scale(s,s);
  c.fillStyle='rgba(0,0,0,0.35)';c.beginPath();c.ellipse(0,2,13,4,0,0,7);c.fill();
  c.fillStyle='#111827';
  for(let i=-1;i<=1;i++){c.beginPath();c.arc(i*8,-1,3.4,0,7);c.fill();}
  c.fillStyle='#374151';
  for(let i=-1;i<=1;i++){c.beginPath();c.arc(i*8,-1,1.4,0,7);c.fill();}
  c.fillStyle='#5b6b52';c.fillRect(-11,-9,22,7);
  c.fillStyle='#6d7d62';c.fillRect(-11,-9,22,2.5);
  c.fillStyle='#414f3b';c.fillRect(-11,-4,22,2);
  c.strokeStyle='#8a9a7b';c.lineWidth=1.6;
  c.beginPath();c.moveTo(9,-7);c.lineTo(14,-11);c.lineTo(16,-8);c.stroke();
  c.strokeStyle='#94a3b8';c.lineWidth=1.8;
  c.beginPath();c.moveTo(-4,-9);c.lineTo(-4,-19);c.stroke();
  c.fillStyle='#cbd5e1';c.fillRect(-7,-23,7,4.5);
  c.fillStyle='#38bdf8';c.beginPath();c.arc(-1.5,-20.8,1.3,0,7);c.fill();
  c.save();c.translate(4,-12);c.rotate(Math.sin(t*0.8)*0.5);
  c.strokeStyle='#e2e8f0';c.lineWidth=1.4;
  c.beginPath();c.arc(0,0,3.6,Math.PI*0.15,Math.PI*0.85,true);c.stroke();
  c.beginPath();c.moveTo(0,0);c.lineTo(0,-4.5);c.stroke();
  c.restore();
  c.fillStyle=(Math.sin(t*4)>0)?'#4ade80':'#166534';c.fillRect(8,-11,2,2);
  c.strokeStyle='rgba(56,189,248,'+(0.25+0.2*Math.sin(t*2)).toFixed(2)+')';c.lineWidth=1;
  c.beginPath();c.ellipse(0,0,15+2*Math.sin(t*2),5,0,0,7);c.stroke();
  c.restore();
}
let VIEW_W=20,VIEW_H=15;
let GW=VIEW_W,GH=VIEW_H;
const sfx=n=>{if(typeof SFX!=='undefined'&&SFX[n]){try{SFX[n]();}catch(e){}}};

function facingToward(from,to){
 return {x:Math.sign(to.x-from.x),y:Math.sign(to.y-from.y)};
}
function terrainTile(ch){
 if(ch==='l')return 1;
 if(ch==='H')return 2;
 if(ch==='#')return 3;
 if(ch==='~')return 4;
 if(ch==='b')return 6;
 if(ch==='w')return 7;
 if(ch==='V')return 8;
 if(ch==='=')return 9;
 if(ch==='p')return 10;
 if(ch==='D')return 14; // v0.62 (N21): Tür/Innenraum-Eingang
 if(ch==='C')return 15; // v0.62 (N21): Höhlen-Eingang
 if(ch==='R')return 16; // v0.62 (N21): Antiker Ringtransporter
 return 0;
}
function createShipMap(theme){
 const width=64,height=48,tiles=Array.from({length:height},()=>Array(width).fill('.'));
 const set=(x,y,ch)=>{if(x>=0&&y>=0&&x<width&&y<height)tiles[y][x]=ch;};
 for(let x=0;x<width;x++){set(x,0,'#');set(x,height-1,'#');}
 for(let y=0;y<height;y++){set(0,y,'#');set(width-1,y,'#');}
 for(const x of [20,42])for(let y=1;y<height-1;y++)if(![4,5,6,7,13,14,15,16,22,23,24,25,31,32,33,34,40,41,42,43].includes(y))set(x,y,'#');
 for(const y of [15,31])for(let x=1;x<width-1;x++)if(![4,5,6,7,18,19,20,21,30,31,32,33,40,41,42,43,55,56,57,58].includes(x))set(x,y,'#');
 for(const [x,y]of[[5,5],[9,5],[25,5],[33,5],[47,5],[55,5],[5,23],[16,23],[25,23],[37,23],[47,23],[56,23],[5,40],[16,40],[25,40],[37,40],[47,40],[56,40]])set(x,y,'l');
 for(const [x,y]of[[7,8],[27,8],[37,8],[53,8],[7,26],[27,26],[37,26],[53,26],[7,37],[27,37],[37,37],[53,37]])set(x,y,'H');
 set(31,23,'G');
 return tiles.map(row=>row.join(''));
}
function createVillageMap(){
 const width=32,height=24,tiles=Array.from({length:height},()=>Array(width).fill('.'));
 const set=(x,y,ch)=>{if(x>=0&&y>=0&&x<width&&y<height)tiles[y][x]=ch;};
 for(let x=1;x<width-1;x++){set(x,7,'w');set(x,8,'w');}
 for(const x of [5,6,7, 14,15,16,17, 24,25,26]){set(x,7,'=');set(x,8,'=');}
 for(let y=0;y<height;y++){set(15,y,'p');set(16,y,'p');}
 for(let x=0;x<width;x++)set(x,13,'p');
 for(const [hx,hy]of[[3,3],[8,3],[22,3],[27,3],[3,17],[8,17],[22,17],[27,17]]){
  for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)set(hx+dx,hy+dy,'V');
 }
 set(15,20,'G');
 return tiles.map(row=>row.join(''));
}
function expandBattleMap(rows,mapName){
 const worldWidth=64,worldHeight=48,offsetX=Math.floor((worldWidth-Math.max(...rows.map(row=>row.length)))/2);
 const offsetY=Math.floor((worldHeight-rows.length)/2);
 const theme=mapName==='hatak'||mapName==='asgard'?mapName:(C.mission.theme||mapName);
 const cells=Array.from({length:worldWidth*worldHeight},()=>({t:0}));
 let gate=null;
 for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
  const ch=rows[y][x],wx=x+offsetX,wy=y+offsetY;
  if(ch==='G'&&!gate){gate={x:wx,y:wy};cells[wy*worldWidth+wx]={t:5};}
  else{
   const t=terrainTile(ch);
   cells[wy*worldWidth+wx]={t,hp:t===1?30:t===2?55:t===6?24:0};
  }
 }
 if(mapName==='hatak'||mapName==='asgard'||(typeof C!=='undefined'&&C&&C._pureN21))return {width:worldWidth,height:worldHeight,offsetX:0,offsetY:0,cells,gate}; // v0.62 (N21): Sections sind immer pur (Innenraum ohne Außenlandschaft)
 const sourceLeft=offsetX,sourceRight=offsetX+Math.max(...rows.map(row=>row.length))-1;
 const sourceTop=offsetY,sourceBottom=offsetY+rows.length-1;
 const landmarkTiles=mapName==='chulak'?[[1,2],[2,2],[16,2],[17,2],[1,11],[2,11],[16,11],[17,11]]:
  mapName==='abydos'?[[2,1],[3,1],[15,10],[16,10],[2,12],[3,12]]:[];
 landmarkTiles.forEach(([x,y])=>{
  const wx=x+offsetX,wy=y+offsetY,index=wy*worldWidth+wx;
  if(cells[index].t===0)cells[index]={t:3,hp:0};
 });
 const planetKey=(C.mission&&C.mission.planet)||mapName;
 const seed=Array.from(planetKey+'_'+mapName).reduce((sum,ch)=>sum+ch.charCodeAt(0),0);
 const hash=(x,y)=>{let n=Math.imul(x+seed,374761393)^Math.imul(y+seed*3,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;};
 const outer=(x,y)=>x<sourceLeft||x>sourceRight||y<sourceTop||y>sourceBottom;
 for(let y=1;y<worldHeight-1;y++)for(let x=1;x<worldWidth-1;x++){
  if(!outer(x,y))continue;
  const n=hash(x,y);
  let t=0;
  if(theme==='jungle'){
   const riverX=Math.floor(worldWidth*.2+Math.sin(y*.19+seed)*1.6);
   const farRiverX=Math.floor(worldWidth*.79+Math.sin(y*.17-seed)*1.8);
   const riverLane=Math.abs(x-riverX)<=0||Math.abs(x-farRiverX)<=0;
   const bridge=[5,12,19,26,33,40].includes(y);
   const village=([[7,9],[55,37]]).some(([vx,vy])=>Math.abs(x-vx)<=3&&Math.abs(y-vy)<=2);
   if(village){
    const road=Math.abs(y-(x<16?9:37))===0||Math.abs(x-(x<16?7:55))===0;
    const house=((x+seed)%5===0&&(y+seed)%3===0)||((x+seed)%5===1&&(y+seed)%3===0);
    if(house)t=8;else if(road)t=10;
   }else if(riverLane)t=bridge?9:7;
   else{
   const grove=(Math.sin(x*.71+seed)*Math.cos(y*.63-seed)+1)/2;
   if(grove>.74&&n>.24)t=n>.7?2:1;
   }
  }else if(theme==='volcanic'){
   // Proclarush Taonas / Vorash / Delmak: Magma-Fluesse mit Basaltbruecken & Obsidian-Felsen
   const lavaA=Math.floor(worldWidth*.24+Math.sin(y*.22+seed)*2.2);
   const lavaB=Math.floor(worldWidth*.76+Math.cos(y*.21-seed)*2.2);
   const bridge=[6,14,22,30,38].includes(y);
   if(Math.abs(x-lavaA)<=1||Math.abs(x-lavaB)<=1)t=bridge?9:4;
   else if(n>.935)t=3;
   else if(n>.86)t=2;
   else if(n>.79)t=1;
  }else if(theme==='nordic'){
   // Cimmeria / Camelot: neblige Kiefernwaelder, Fjord-Bach & Asgard-Runensteine
   const fjordX=Math.floor(worldWidth*.22+Math.sin(y*.15+seed)*1.8);
   const bridge=[7,17,27,37].includes(y);
   if(Math.abs(x-fjordX)<=0)t=bridge?9:7;
   else{
    const pine=(Math.sin(x*.58+seed)*Math.cos(y*.55-seed)+1)/2;
    if(pine>.72&&n>.3)t=n>.86?3:n>.55?2:1;
   }
  }else if(theme==='mystic'){
   // Kheb / Nox: stille Nebelteiche, Bambushaine & Zen-Schreine
   const pond=(Math.hypot(x-12,y-12)<4.5||Math.hypot(x-52,y-36)<4.5);
   if(pond)t=7;
   else if((x%11===5&&y%9===4)&&n>.45)t=3;
   else if(n>.82)t=n>.92?2:1;
  }else if(theme==='tollan'){
   // Tollana / Hebridan / Langara: kristalline Plazas, breite Alleen & Ionenkanonen-Tuerme
   const isAve=(x%10<=2||y%10<=2);
   if(isAve)t=10;
   else if((x%10===5&&y%10===5)&&n>.35)t=3;
   else if(n>.86)t=1;
  }else if(theme==='ancient'){
   // Dakara / Vis Uban / P3R-272: monumentale Antiker-Kolonnaden & Prozessionswege
   const isProc=(Math.abs(x-32)<=2||Math.abs(y-24)<=2);
   if(isProc)t=10;
   else if((x%8===3&&y%8===3)&&n>.3)t=3;
   else if((x%8===6&&y%8===3)&&n>.5)t=2;
   else if(n>.88)t=1;
  }else if(theme==='ash'){
   // v0.62 (N22): Vesta Prime — Aschefelder, Glutriffe & Obsidiannadeln
   const crack=(Math.sin(x*.31+seed)*Math.cos(y*.27-seed)+1)/2;
   if(crack>.92&&n>.5)t=4;
   else if(n>.945)t=3;
   else if(n>.875)t=1;
   else if(n>.82)t=6;
  }else if(theme==='ocean'){
   // v0.62 (N22): Pelagos — Riffe, Lagunen & Sandbänke
   const reef=(Math.sin(x*.33+seed*1.3)*Math.cos(y*.29-seed)+1)/2;
   const lagoon=(Math.hypot(x-worldWidth*.45,y-worldHeight*.5)<6.5||Math.hypot(x-worldWidth*.8,y-worldHeight*.82)<4.5);
   if(lagoon)t=7;
   else if(reef>.8)t=n>.62?2:1;
   else if(n>.965)t=6;
  }else if(theme==='desert'){
   const ridge=(Math.sin(x*.48+seed)*Math.cos(y*.52-seed)+1)/2;
   if(ridge>.88&&n>.44)t=n>.81?2:1;
   else if(n>.986)t=6;
  }else if(theme==='city'){
   const isMainRoad=(x%12<=2||y%10<=2);
   const isPlaza=(x>=22&&x<=42&&y>=16&&y<=32);
   if(isPlaza){
    t=10;
    if(n>.88)t=1;
    else if(n>.96)t=2;
   }else if(isMainRoad){
    t=10;
    if(n>.94)t=1;
   }else{
    const isWallEdge=((x%12===4||x%12===10||y%10===4||y%10===8)&&!(x%6===0||y%5===0));
    if(isWallEdge&&n>.35)t=3;
    else if(n>.78)t=1;
    else if(n>.93)t=2;
    else if(n>.985)t=6;
   }
  }else if(theme==='hatak'){
   if(n>.90)t=n>.975?2:1;
  }else if(theme==='sgc'){
   const serviceBay=(x%9>=2&&x%9<=5&&y%8>=1&&y%8<=5);
   if(serviceBay&&n>.3)t=n>.82?3:1;
   else if(n>.99)t=6;
  }else if(theme==='crystal'){
   // v0.66 (N26): Vyra — Kristallnadel-Felder, Geesten & Energieadern
   const vein=(Math.sin(x*.33+seed*1.3)*Math.cos(y*.29-seed)+1)/2;
   if(vein>.85)t=n>.6?2:1;
   else if(n>.965)t=6;
   else if(n>.93)t=3;
  }else if(theme==='aurora'){
   // v0.66 (N26): Solenne — Gletschriffe, Eispfade & Frostspalten
   const crev=(Math.sin(x*.31+seed)*Math.cos(y*.27-seed)+1)/2;
   if(crev>.92&&n>.5)t=4;
   else if(n>.945)t=3;
   else if(n>.875)t=1;
   else if(n>.82)t=6;
  }else if(n>.94)t=n>.985?2:1;
  if(t){const index=y*worldWidth+x;cells[index]={t,hp:t===1?30:t===2?55:t===6?24:0};}
 }
 return {width:worldWidth,height:worldHeight,offsetX,offsetY,cells,gate};
}
function panCombatCamera(x,y){
 C.cameraX=clamp(x,0,Math.max(0,GW-VIEW_W));
 C.cameraY=clamp(y,0,Math.max(0,GH-VIEW_H));
}
function resizeCombatViewport(){
 const cv=document.getElementById('combat-cv'),wrap=cv?cv.parentElement:null;
 if(!cv)return;
 const width=Math.max(1,wrap&&wrap.clientWidth?wrap.clientWidth:window.innerWidth);
 const height=Math.max(1,wrap&&wrap.clientHeight?wrap.clientHeight:(window.innerHeight-100));
 if(cv.width!==width)cv.width=width;
 if(cv.height!==height)cv.height=height;
 VIEW_W=Math.max(1,Math.ceil(width/TILE));VIEW_H=Math.max(1,Math.ceil(height/TILE));
 panCombatCamera(C.cameraX,C.cameraY);
}
function drawCombatMinimap(){
 const cv=document.getElementById('combat-minimap');
 if(!cv||!C.active||!C.map.length)return;
 const c=cv.getContext('2d'),w=cv.width,h=cv.height,tw=w/GW,th=h/GH;
 const cacheKey=`${C.mapVersion}_${w}_${h}_${GW}_${GH}`;
 if(!C._minimapCache||C._minimapCacheKey!==cacheKey){
  let mc=null,mctx=null;
  try{
   mc=typeof document!=='undefined'&&document.createElement?document.createElement('canvas'):null;
   if(mc){mc.width=w;mc.height=h;mctx=mc.getContext('2d');}
  }catch(e){}
  const tc=mctx||c;
  tc.clearRect(0,0,w,h);tc.fillStyle='#101822';tc.fillRect(0,0,w,h);
  const colors={0:'#536b3c',1:'#315831',2:'#193820',3:'#7c6951',4:'#236a91',5:'#4fc3f7',6:'#9b7350',7:'#276e92',8:'#b89661',9:'#c8b078',10:'#9a8457',11:'#4fc3f7',12:'#e8b040',13:'#7be1e8',14:'#a78bfa'};
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
   const type=C.map[idx(x,y)].t;
   tc.fillStyle=colors[type]||'#536b3c';tc.fillRect(x*tw,y*th,Math.ceil(tw),Math.ceil(th));
  }
  if(mc&&mctx){C._minimapCache=mc;C._minimapCacheKey=cacheKey;}
 }
 if(C._minimapCache){
  c.clearRect(0,0,w,h);c.drawImage(C._minimapCache,0,0);
 }
 for(const u of Object.values(C.units)){
  if(u.dead||u.downed)continue;
  c.fillStyle=u.side==='player'?'#51cfff':u.side==='enemy'?'#f05c57':'#ffe493';
  c.fillRect(u.x*tw,u.y*th,Math.max(2,tw*1.5),Math.max(2,th*1.5));
 }
 const zoom=(typeof ISO!=='undefined'&&ISO.zoom)?ISO.zoom:1.0;
 const baseVW=Math.min(VIEW_W,GW),baseVH=Math.min(VIEW_H,GH);
 const vw=clamp(baseVW/zoom,4,GW),vh=clamp(baseVH/zoom,3,GH);
 const cx=C.cameraX+baseVW/2,cy=C.cameraY+baseVH/2;
 const vx=clamp(cx-vw/2,0,Math.max(0,GW-vw)),vy=clamp(cy-vh/2,0,Math.max(0,GH-vh));
 C.minimapViewRect={x:vx,y:vy,w:vw,h:vh,zoom};
 c.strokeStyle='#effaff';c.lineWidth=2;
 c.strokeRect(vx*tw,vy*th,vw*tw,vh*th);
}
function panCombatToMinimap(e){
 if(!C.active)return;
 const cv=document.getElementById('combat-minimap'),rect=cv.getBoundingClientRect();
 const x=clamp((e.clientX-rect.left)/rect.width,0,1)*GW;
 const y=clamp((e.clientY-rect.top)/rect.height,0,1)*GH;
 panCombatCamera(Math.round(x-VIEW_W/2),Math.round(y-VIEW_H/2));
}

// ---------- FX & Haptik-System ----------
function triggerHapticFeedback(intensity=0.4,durationMs=120){
  if(typeof navigator==='undefined'||!navigator.getGamepads)return;
  if(typeof S!=='undefined'&&S&&S.controllerVibration===false)return;
  try{
    const gamepads=navigator.getGamepads();
    if(!gamepads)return;
    for(let i=0;i<gamepads.length;i++){
      const gp=gamepads[i];
      if(gp&&gp.vibrationActuator&&typeof gp.vibrationActuator.playEffect==='function'){
        gp.vibrationActuator.playEffect('dual-rumble',{
          startDelay:0,
          duration:Math.max(30,Math.min(1000,durationMs)),
          weakMagnitude:Math.max(0,Math.min(1.0,intensity*0.7)),
          strongMagnitude:Math.max(0,Math.min(1.0,intensity))
        }).catch(()=>{});
      }
    }
  }catch(e){}
}
if(typeof window!=='undefined')window.triggerHapticFeedback=triggerHapticFeedback;

function addFx(fx){fx.t0=performance.now();C.fx.push(fx);if(C.fx.length>80)C.fx.shift();}
function spawnDamage(x,y,val,color){
  addFx({type:'dmg',x,y,val,color:color||'#fff'});
  triggerHapticFeedback(Math.min(1.0,0.25+(val||10)*0.02),120);
  if(typeof ISO!=='undefined')ISO.beatPulse=Math.max(ISO.beatPulse||0,0.7);
}
function spawnFlash(x,y,color){addFx({type:'flash',x,y,color:color||'#fff'});}
function spawnMuzzle(x,y){addFx({type:'muzzle',x,y});}
function spawnTrace(x0,y0,x1,y1,weapon){addFx({type:'trace',x0,y0,x1,y1,weapon:weapon||'rifle'});}
function spawnBlast(x,y){addFx({type:'blast',x,y});C.shake=Math.max(C.shake||0,10);triggerHapticFeedback(0.9,260);}
function spawnScanPulse(x,y){addFx({type:'scan',x,y});if(typeof sfx==='function')sfx('special');}
function spawnDebris(x,y,color,count){
  if(!C.debris)C.debris=[];
  const n=count||10;
  for(let i=0;i<n;i++){
    const ang=Math.random()*Math.PI*2, spd=1.4+Math.random()*2.8;
    C.debris.push({
      x:x+0.5, y:0.4+Math.random()*0.6, z:y+0.5,
      vx:Math.cos(ang)*spd, vy:2.6+Math.random()*2.5, vz:Math.sin(ang)*spd,
      size:0.08+Math.random()*0.09, color:color||'#94a3b8', life:1.0
    });
  }
  if(C.debris.length>90)C.debris.splice(0,C.debris.length-90);
}
function spawnDeath(x,y){addFx({type:'death',x,y});triggerHapticFeedback(0.7,240);}
function updateFx(){
  if(C.fx.length){const now=performance.now();C.fx=C.fx.filter(f=>now-f.t0<(f.type==='scan'?1100:850));}
  if(C.debris&&C.debris.length){
    for(const d of C.debris){
      d.x+=d.vx*0.03; d.z+=d.vz*0.03; d.y=Math.max(0.05,d.y+d.vy*0.03);
      d.vy-=0.24; d.life-=0.028;
    }
    C.debris=C.debris.filter(d=>d.life>0);
  }
  if(C.shake>0)C.shake=Math.max(0,C.shake*0.82-0.15);
}

// ---------- v0.42: 3-Tier Fog of War, MALP Recon, Destructible Voxels & Tactical Forecasts ----------
function updateFogOfWar(){
  if(!C.active||!C.map||!GW||!GH)return;
  if(!C.fog||C.fog.length!==GW*GH)C.fog=new Uint8Array(GW*GH);
  // Demote active vision (2) -> explored memory (1)
  for(let i=0;i<C.fog.length;i++)if(C.fog[i]===2)C.fog[i]=1;
  const revealAround=(cx,cy,rad)=>{
    for(let y=Math.max(0,cy-rad);y<=Math.min(GH-1,cy+rad);y++){
      for(let x=Math.max(0,cx-rad);x<=Math.min(GW-1,cx+rad);x++){
        if(C.distance(cx,cy,x,y)<=rad)C.fog[idx(x,y)]=2;
      }
    }
  };
  if(C.gatePos)revealAround(C.gatePos.x,C.gatePos.y,5);
  Object.values(C.units||{}).forEach(u=>{
    if(u.side==='player'&&!u.dead)revealAround(u.x,u.y,u.vision||(u.isMalp?8:6));
    if(u.side==='enemy'&&!u.dead&&u.scannedTurns>0)revealAround(u.x,u.y,2);
  });
  // OpenXcom Pod Activation: enemies revealed inside active vision (2) alert their nearby squad!
  Object.values(C.units||{}).forEach(e=>{
    if(e.side==='enemy'&&!e.dead&&e.aiState==='patrol'){
      const ef=C.fog[idx(e.x,e.y)]||0;
      if(ef===2) alertEnemyPod(e.x,e.y,6,'sight');
    }
  });
}
function alertEnemyPod(cx,cy,radius,reason){
  if(!C.units)return 0;
  let alerted=0;
  Object.values(C.units).forEach(e=>{
    if(e.side==='enemy'&&!e.dead&&e.aiState!=='alert'){
      if(C.distance(cx,cy,e.x,e.y)<=radius){
        e.aiState='alert';
        alerted++;
        if(alerted===1){
          const bark=(e.type==='repl'||e.type==='drone'||e.type==='queen')?'🕷 SCHWARM-ALARM!':'⚔ JAFFA, KREE!';
          spawnDamage(e.x,e.y,bark,'#fb923c');
          clog(reason==='sound'?`🔊 ${e.name}-Trupp hört Gefechtslärm und rückt vor!`:`👁 Feindkontakt! ${e.name} schlägt Alarm (${bark})`);
        }
      }
    }
  });
  return alerted;
}
function igniteTile(x,y,turns=3){
  if(!inB(x,y)||!C.map)return false;
  const cell=C.map[idx(x,y)];
  if(!cell||cell.t===4||cell.t===7)return false;
  cell.fireTurns=Math.max(cell.fireTurns||0,turns);
  return true;
}
function deploySmokeCloud(cx,cy,radius=1,turns=3){
  if(!C.map)return 0;
  let cnt=0;
  for(let dy=-radius;dy<=radius;dy++){
    for(let dx=-radius;dx<=radius;dx++){
      const x=cx+dx,y=cy+dy;
      if(inB(x,y)&&C.map[idx(x,y)]){
        C.map[idx(x,y)].smokeTurns=Math.max(C.map[idx(x,y)].smokeTurns||0,turns);
        cnt++;
      }
    }
  }
  return cnt;
}
function initSecondaryObjective(mission){
  if(!mission||mission.peaceful||mission.tutorial){C.secondaryObj=null;return;}
  const pool=[
    {id:'scan',label:'📡 MALP-Aufklärung: Scanne 1 Feind mit MALP [S]',target:1,progress:0,done:false,rp:25,tech:25},
    {id:'breach',label:'💥 Pionier-Taktik: Sprenge 1 Deckung/Gebäude',target:1,progress:0,done:false,rp:25,tech:30},
    {id:'salvage',label:'📦 Feld-Bergung: Sichere 1 PoI / Wrack-Container',target:1,progress:0,done:false,rp:25,tech:30},
    {id:'morale',label:'😱 Schock-Taktik: Bringe 1 Gegner in Panik',target:1,progress:0,done:false,rp:30,tech:25}
  ];
  const pick=mission.crashSite?pool[2]:pool[(S.day+Object.keys(C.units||{}).length)%pool.length];
  C.secondaryObj={...pick};
}
function progressSecondaryObjective(kind,amount=1){
  if(!C.secondaryObj||C.secondaryObj.done||C.secondaryObj.id!==kind)return;
  C.secondaryObj.progress=Math.min(C.secondaryObj.target,(C.secondaryObj.progress||0)+amount);
  if(C.secondaryObj.progress>=C.secondaryObj.target){
    C.secondaryObj.done=true;
    clog(`⭐ BONUSZIEL ERFÜLLT: ${C.secondaryObj.label} (+${C.secondaryObj.rp} RP, +${C.secondaryObj.tech} Tech bei Missionsende!)`);
    sfx('special');
  }
}
function applyMoraleShock(deadUnit){
  if(!deadUnit||deadUnit.side!=='enemy')return;
  const shock=deadUnit.type==='goauld'?40:deadUnit.type==='kull'?32:(deadUnit.type==='elite'||deadUnit.type==='veteran')?28:18;
  Object.values(C.units||{}).forEach(e=>{
    if(e.side==='enemy'&&!e.dead&&e.id!==deadUnit.id&&C.distance(deadUnit.x,deadUnit.y,e.x,e.y)<=7){
      e.morale=Math.max(0,(e.morale===undefined?80:e.morale)-shock);
      if(e.morale<38&&!(e.panickedTurns>0)){
        e.panickedTurns=2;
        spawnDamage(e.x,e.y,'😱 PANIK!','#facc15');
        clog(`😱 ${e.name} verliert die Nerven nach dem Fall von ${deadUnit.name} (Moral ${e.morale})!`);
        progressSecondaryObjective('morale',1);
      }
    }
  });
}
function getFogState(x,y){
  if(!C.fog||!inB(x,y))return 2;
  return C.fog[idx(x,y)]||0;
}
function malpScanPulse(unit){
  if(!unit||!unit.isMalp||unit.dead||unit.ap<1)return {ok:false,msg:'MALP hat keine AP mehr.'};
  if((unit.scanCd||0)>0)return {ok:false,msg:`MALP-Radar lädt noch (${unit.scanCd} Runden).`};
  unit.ap--;unit.scanCd=2;C.firstHint=false;
  spawnScanPulse(unit.x,unit.y);
  const rad=10;
  let spotted=0, pois=0;
  if(C.fog&&C.fog.length===GW*GH){
    for(let y=Math.max(0,unit.y-rad);y<=Math.min(GH-1,unit.y+rad);y++){
      for(let x=Math.max(0,unit.x-rad);x<=Math.min(GW-1,unit.x+rad);x++){
        if(C.distance(unit.x,unit.y,x,y)<=rad&&C.fog[idx(x,y)]<1)C.fog[idx(x,y)]=1;
      }
    }
  }
  Object.values(C.units||{}).forEach(e=>{
    if(e.side==='enemy'&&!e.dead&&C.distance(unit.x,unit.y,e.x,e.y)<=rad){
      e.scannedTurns=2;spotted++;
      spawnDamage(e.x,e.y,'📡 MARKIERT','#38bdf8');
    }
  });
  (C.loot||[]).forEach(l=>{
    if(!l.collected&&C.distance(unit.x,unit.y,l.x,l.y)<=rad){
      l.discovered=true;pois++;
      spawnDamage(l.x,l.y,'📡 SIGNAL!','#fbbf24');
    }
  });
  updateFogOfWar();
  if(typeof SFX!=='undefined'&&typeof SFX.radarPing==='function')SFX.radarPing();
  else sfx('special');
  if(spotted>0)progressSecondaryObjective('scan',spotted);
  clog(`📡 MALP-1 Radar-Impuls: ${spotted} Gegner markiert (+15% Treffer), ${pois} Fundorte geortet!`);
  if(unit.ap>0){C.selected=unit;C.moveRange=moveRange(unit);C.atkRange=[];C.coverRange=[];}
  else{nextUnit();}
  if(typeof renderCombatUI==='function')renderCombatUI(true);
  return {ok:true,spotted,pois,msg:`MALP-Scan: ${spotted} Gegner markiert, ${pois} PoIs entdeckt!`};
}
function damageVoxelTile(x,y,dmg){
  if(!inB(x,y)||!C.map)return false;
  const tile=C.map[idx(x,y)];
  if(!tile||![1,2,3,6,8,11,12,13].includes(tile.t))return false;
  if(!tile.hp||tile.hp<=0){
    tile.hp=tile.t===3||tile.t===8||tile.t===13?48:tile.t===2?30:16;
  }
  tile.hp=Math.max(0,tile.hp-dmg);
  spawnDebris(x,y,tile.t===3?'#cbd5e1':'#a88952',8);
  C.shake=Math.max(C.shake||0,4);
  if(tile.hp<=0){
    if(tile.t===3||tile.t===8||tile.t===13){
      tile.t=2; tile.hp=24; tile.damaged=true; tile.baseZ=undefined; tile.blockH=undefined;
      spawnDebris(x,y,'#94a3b8',16);
      spawnDamage(x,y,'💥 BRESCHE!','#fb923c');
      clog(`💥 Gebäude auf (${x+1},${y+1}) durchbrochen → Ruinen-Deckung!`);
    }else if(tile.t===2){
      tile.t=6; tile.hp=14; tile.damaged=true; tile.baseZ=undefined; tile.blockH=undefined;
      spawnDebris(x,y,'#b58b4c',14);
      spawnDamage(x,y,'💥 EINGESTÜRZT!','#fb923c');
      clog(`💥 Hohe Deckung (${x+1},${y+1}) zertrümmert → Schutt!`);
    }else{
      tile.t=0; tile.hp=0; tile.crater=true; tile.baseZ=undefined; tile.blockH=undefined;
      igniteTile(x,y,3);
      spawnDebris(x,y,'#57534e',14);
      spawnDamage(x,y,'💥 ZERSTÖRT!','#ef4444');
      clog(`💥 Deckung (${x+1},${y+1}) vollständig weggesprengt (Brandherd aktiv)!`);
    }
    progressSecondaryObjective('breach',1);
    alertEnemyPod(x,y,9,'sound');
    C.mapVersion++;C.tileCache={};
    updateFogOfWar();
    return true;
  }
  return false;
}
function computeAttackPreview(attacker,target){
  if(!attacker||!target||!attacker.weapon||!WEAPONS[attacker.weapon])return null;
  const w=WEAPONS[attacker.weapon];
  let hit=w.hit;
  if(attacker.x!==target.x&&attacker.y!==target.y)hit-=20;
  const cover=coverRating(target),coverAngle=coverFacing(target,attacker);
  let flanked=false,coverPen=0;
  if(cover&&coverAngle>=0.5){coverPen=cover===2?40:20;hit-=coverPen;}
  else if(cover&&coverAngle<=-0.5){flanked=true;hit+=15;}
  if(target.smokeTurns>0)hit-=25;
  if(target.overwatch)hit-=15;
  if(target.side==='player'&&C.tacticalOrder&&C.tacticalOrder.evadeBonus)hit-=C.tacticalOrder.evadeBonus;
  if(w.ignoreCover)hit+=25;
  const attackerCover=coverRating(attacker);
  if(attackerCover)hit+=attackerCover===2?12:7;
  if(attacker.side==='player'&&C.gdoBoostTurns>0)hit+=20;
  if(attacker.side==='player'&&target.scannedTurns>0)hit+=15;
  hit=clamp(Math.round(hit),10,95);
  let mult=1.0;
  if(attacker.side==='player'){
    if(C.tacticalOrder&&C.tacticalOrder.dmgMult)mult*=C.tacticalOrder.dmgMult;
    if(has('W3'))mult*=1.1;
    if(S.commander==='landry')mult*=1.1;
    mult*=diff().playerDmg;
  }
  return {
    hit, minDmg:Math.max(1,Math.round(w.min*mult)), maxDmg:Math.max(1,Math.round(w.max*mult)),
    flanked, coverPen, scanned:target.scannedTurns>0,
    zatKill:attacker.weapon==='zat'&&(target.zatHits||0)>=1
  };
}
function computeMovePath(unit,tx,ty){
  if(!unit||!inB(tx,ty))return [];
  const q=[{x:unit.x,y:unit.y,path:[{x:unit.x,y:unit.y}]}],seen=new Set([idx(unit.x,unit.y)]);
  const maxSteps=unit.move+(unit.tretoninTurns>0?1:0);
  for(let h=0;h<q.length;h++){
    const cur=q[h];
    if(cur.x===tx&&cur.y===ty)return cur.path;
    if(cur.path.length-1>=maxSteps)continue;
    for(const [dx,dy] of stepDirs(cur.x,cur.y)){
      const nx=cur.x+dx,ny=cur.y+dy,k=idx(nx,ny);
      if(seen.has(k)||!canWalkStep(cur.x,cur.y,nx,ny)||unitAt(nx,ny))continue;
      seen.add(k);q.push({x:nx,y:ny,path:cur.path.concat([{x:nx,y:ny}])});
    }
  }
  return [{x:unit.x,y:unit.y},{x:tx,y:ty}];
}

function centerCombatCameraOn(tx,ty){
  C.cameraX=Math.max(0,Math.min(GW-VIEW_W,Math.round(tx-VIEW_W/2)));
  C.cameraY=Math.max(0,Math.min(GH-VIEW_H,Math.round(ty-VIEW_H/2)));
}

function cycleSGMember(dir=1){
  if(!C.active||C.result)return;
  const playerUnits=Object.values(C.units).filter(u=>u.side==='player'&&!u.dead);
  if(!playerUnits.length)return;
  let idx=playerUnits.indexOf(C.selected);
  if(idx===-1)idx=0;
  else idx=(idx+dir+playerUnits.length)%playerUnits.length;
  const next=playerUnits[idx];
  playerSelect(next);
  centerCombatCameraOn(next.x,next.y);
  sfx('select');
  if(typeof renderCombatUI==='function')renderCombatUI();
}
if(typeof window!=='undefined'){
  window.cycleSGMember=cycleSGMember;
  window.centerCombatCameraOn=centerCombatCameraOn;
  window.playerOverwatch=playerOverwatch;
  window.checkReactionFire=checkReactionFire;
  window.alertEnemyPod=alertEnemyPod;
  window.igniteTile=igniteTile;
  window.deploySmokeCloud=deploySmokeCloud;
  window.applyMoraleShock=applyMoraleShock;
  window.initSecondaryObjective=initSecondaryObjective;
  window.toggleAutoSpeed=toggleAutoSpeed;
  window.setCinematicBanner=setCinematicBanner;
}

/* ============ v0.62 (N21): Section-System — Innenräume, Höhlen & Ringtransporter ============
   Levels können `sections` (24×16-Zeilen-Raster) + `doors` (Raster-Koordinaten auf der
   Haupt-Map) definieren. Link-Kacheln (t 14=Tür, 15=Höhle, 16=Ring) lösen den
   Transporter-Übergang aus: enterSection ↔ exitSection mit Atmosphäre, Musik,
   Section-Gegnern und positions-Rückkehr. applySectionN21/applyExitSectionN21 =
   synchroner Kern (headless-Testbar), enter/exit = FX-Wrapper. */
function findSpotN21(cx,cy){
  if(isWalkable(cx,cy)&&!unitAt(cx,cy))return{x:cx,y:cy};
  for(let r=1;r<=8;r++){
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      const x=cx+dx,y=cy+dy;
      if(isWalkable(x,y)&&!unitAt(x,y))return{x:x,y:y};
    }
  }
  return null;
}
function spawnSectionFoesN21(sec,ox,oy){
  if(!sec||!sec.enemies||!C.active)return;
  const entry=findSpotN21((sec.entry?sec.entry[0]:2)+ox,(sec.entry?sec.entry[1]:8)+oy)||{x:ox+2,y:oy+8};
  const walk=[];
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){
    const cell=C.map[idx(x,y)];
    if(cell&&isWalkable(x,y))walk.push({x:x,y:y,d:Math.abs(x-entry.x)+Math.abs(y-entry.y)});
  }
  walk.sort((a,b)=>b.d-a.d);
  const Dn=diff(),cs=1+(S&&S.chapter?S.chapter:0)*0.05;
  let wi=0;
  for(const type in sec.enemies){
    const E=ENEMIES[type];if(!E)continue;
    for(let i=0;i<sec.enemies[type];i++){
      const pos=walk[Math.min(wi,walk.length-1)]||entry;wi+=3;
      if(!pos||unitAt(pos.x,pos.y))continue;
      const uid=C.nextId++;
      const hp=Math.round(E.hp*Dn.enemyHp*cs);
      C.units[uid]={id:uid,side:'enemy',type:type,name:E.name,x:pos.x,y:pos.y,hp:hp,maxHp:hp,move:E.move,ap:2,morale:75,panickedTurns:0,aiState:'patrol',weapon:E.weapon,melee:E.melee,color:E.color,downed:false,dead:false,sectionKey:C.section,facing:{x:0,y:1}};
    }
  }
}
function playTransporterFx(mid){
  const el=(typeof document!=='undefined'&&document.getElementById)?document.getElementById('transporter-fx'):null;
  if(!el||typeof setTimeout!=='function'){if(typeof mid==='function')mid();return;}
  try{el.classList.add('on');}catch(e){/* noop */}
  setTimeout(function(){if(typeof mid==='function')mid();},420);
  setTimeout(function(){try{el.classList.remove('on');}catch(e){/* noop */}},880);
}
function applySectionN21(key){
  if(!C.active||!C.sections||!C.sections[key]||C.section===key||C._transN21)return false;
  const sec=C.sections[key];
  if(!C.section)C.sectionUnits={};
  Object.values(C.units).forEach(u=>{if(u.side==='player'&&!C.sectionUnits[u.id])C.sectionUnits[u.id]={x:u.x,y:u.y};});
  C._transN21=true;C._pureN21=true;
  let world=null;
  try{world=expandBattleMap(sec.rows,C.mission.map);}finally{C._pureN21=false;C._transN21=false;}
  if(!world)return false;
  const rows=sec.rows;
  const ox=Math.floor((world.width-Math.max(...rows.map(r=>r.length)))/2),oy=Math.floor((world.height-rows.length)/2);
  C.map=world.cells;C.mapVersion++;C.tileCache={};
  // v0.62 (N21): Outside der Section-Zeilen = Wände (Innenraum-Gefühl, keine Leere, Gegner bleiben drin)
  const wN21=Math.max(...rows.map(r=>r.length));
  for(let y=0;y<world.height;y++)for(let x=0;x<world.width;x++){
    const inN21=(x>=ox&&x<ox+wN21&&y>=oy&&y<oy+rows.length);
    if(!inN21)C.map[idx(x,y)]={t:3,hp:30};
  }
  C.section=key;C.atmo=sec.atmo||null;
  spawnSectionFoesN21(sec,ox,oy);
  const ex=(sec.entry?sec.entry[0]:2)+ox,ey=(sec.entry?sec.entry[1]:8)+oy;
  Object.values(C.units).forEach(u=>{if(u.side!=='player')return;const spot=findSpotN21(ex,ey);if(spot){u.x=spot.x;u.y=spot.y;}});
  updateFogOfWar();
  if(sec.music&&typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.playTrackKey){try{MUSIC_PROGRESS.playTrackKey(sec.music,1);}catch(e){/* noop */}}
  const en=(typeof I18N!=='undefined'&&I18N.lang==='en');
  const nm=en?(sec.nameEn||key):(sec.name||key);
  clog('🌀 '+nm);
  if(typeof toast==='function')toast('🌀 '+nm);
  C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];C.phase='player';
  return true;
}
function applyExitSectionN21(){
  if(!C.active||!C.section||C._transN21)return false;
  const backKey=C.section;
  Object.keys(C.units).forEach(k=>{const u=C.units[k];if(u&&u.side==='enemy'&&u.sectionKey===backKey)delete C.units[k];});
  if(C._mainCellsN21)C.map=C._mainCellsN21;
  C.mapVersion++;C.tileCache={};
  if(C.sectionUnits){const su=C.sectionUnits;Object.values(C.units).forEach(u=>{if(u.side==='player'&&su[u.id]){u.x=su[u.id].x;u.y=su[u.id].y;}});}
  C.section=null;C.atmo=null;C.sectionUnits=null;
  updateFogOfWar();
  if(typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.startBiomeTheme){try{MUSIC_PROGRESS.startBiomeTheme(C.theme,1);}catch(e){/* noop */}}
  clog('↩ Zurück zur Oberfläche.');
  C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];C.phase='player';
  return true;
}
function enterSectionN21(key){
  if(!C.active||C._transN21||!C.sections||!C.sections[key]||C.section===key)return;
  C._transN21=true;
  playTransporterFx(function(){C._transN21=false;applySectionN21(key);});
}
function exitSectionN21(){
  if(!C.active||C._transN21||!C.section)return;
  C._transN21=true;
  playTransporterFx(function(){C._transN21=false;applyExitSectionN21();});
}
function checkLinkN21(unit){
  if(!C.active||!unit||unit.dead||C._transN21)return;
  const cell=C.map[idx(unit.x,unit.y)];
  if(!cell||(cell.t!==14&&cell.t!==15&&cell.t!==16))return;
  if(C.section){exitSectionN21();return;}
  const door=C.doorsN21?C.doorsN21.find(d=>d.x===unit.x&&d.y===unit.y):null;
  if(door&&C.sections&&C.sections[door.to]){enterSectionN21(door.to);return;}
  if(cell.t===16&&typeof toast==='function'){
    toast((typeof I18N!=='undefined'&&I18N.lang==='en')?'⊛ The ring hums — no target registered.':'⊛ Der Ring summt — kein Ziel registriert.');
  }
}
function startCombat(mission,teamIds){
  if(typeof MUSIC_PROGRESS!=='undefined')MUSIC_PROGRESS.resetCombat();
  C.active=true;C.mission=mission;C.teamIds=teamIds;
  C.theme=mission.theme||mission.map;C.tileCache={};
  C.round=1;C.phase='player';
  // Schwierigkeit + Progression: D = gewählte Stufe, chapterScale = wird mit
  // jedem Kapitel +5% schwerer (unabhängig von der Stufe). Feind-HP/Schaden/
  // Anzahl skalieren mit D * chapterScale; Spieler-Schaden mit D.
  // KEIN Gate-Timer mehr: Runden laufen, bis Sieg oder Rückkehr zum Gate.
  const D=diff(),chapterScale=1+S.chapter*0.05;
  C.result=null;C.log=[];C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];C.nextId=1;C.units={};C.hover=null;C.fx=[];C.debris=[];C.fog=null;C.shake=0;C.cameraX=0;C.cameraY=0;C.mapVersion++;C.contactComplete=false;C.buildType=null;C.autoBattle=false;C.gdoBoostTurns=0;
  C.gateIntroStart=performance.now();
  // v0.61 (S6): Gate-Einzug serienhaft — Banner mit Planeten-Satz + Funk-Spruch + Cine-Punch
  const tl=CINE_THEME_LINES[C.theme]||CINE_THEME_LINES.desert;
  const langC=(typeof I18N!=='undefined'&&I18N.lang==='de')?'de':'en';
  setCinematicBanner((mission.name||mission.id||'')+' · '+((typeof PLANETS!=='undefined'&&PLANETS[mission.planet])?(PLANETS[mission.planet].name||mission.planet):mission.planet||''),tl[langC],'#38bdf8',null);
  setCine('gate',null,null);
  // v0.53: Planeten-Besuch markieren — Kolonien dürfen erst nach einem echten Einsatz dort gegründet werden
  if(mission.planet&&S){S.visited=S.visited||{};S.visited[mission.planet]=true;}
  C.tutorial=mission.tutorial?{step:0}:null;
  C.dialogueActive=false;C.sceneFlags={};
  C.firstHint=!mission.tutorial&&!mission.peaceful;
  C.firstJaffa=false;
  if(typeof SFX!=='undefined'&&SFX.syncContext){
    const isBoss=mission.enemies&&(mission.enemies.goauld||mission.enemies.queen);
    SFX.syncContext(mission.peaceful?'peaceful':isBoss?'boss':'combat');
  }
  // Erster Jaffa-Kontakt: einmaliger narrativer Beat – der erste Jaffa ist "etwas Besonderes".
  const hasJaffa=mission.enemies&&['jaffa','veteran','elite'].some(t=>mission.enemies[t]>0);
  if(hasJaffa&&!S.jaffaSeen){
    S.jaffaSeen=true;C.firstJaffa=true;
    clog(I18N.T('game.dyn.combat.first_contact'));
    clog(I18N.T('game.dyn.combat.first_contact_quote'));
  }
  const tmpl=mission.map==='hatak'||mission.map==='asgard'?createShipMap(mission.map):
   mission.map==='village'?createVillageMap():MAPS[mission.map]||MAPS.desert;
  const world=expandBattleMap(tmpl,mission.map);
  GW=world.width;GH=world.height;C.map=world.cells;let gatePos=world.gate;
  if(!gatePos){gatePos={x:Math.floor(GW/2),y:Math.floor(GH/2)};C.map[idx(gatePos.x,gatePos.y)]={t:5};}
  C.gatePos=gatePos;
  // v0.62 (N21): Section-System — Innenräume/Höhlen/Ringtransporter aus den Level-Daten (planet-keyed)
  C.section=null;C.atmo=null;C.sectionUnits=null;C._transN21=false;C._mainCellsN21=C.map;C.doorsN21=[];
  const lvN21=(typeof PLANET_LEVELS!=='undefined'&&PLANET_LEVELS.getLevelForPlanet)?PLANET_LEVELS.getLevelForPlanet(mission.planet):null;
  C.sections=(lvN21&&lvN21.sections)||null;
  if(Array.isArray(tmpl)&&tmpl.length&&C.sections){
    const maxLenN21=Math.max(...tmpl.map(r=>r.length));
    const oxN21=Math.floor((world.width-maxLenN21)/2),oyN21=Math.floor((world.height-tmpl.length)/2);
    ((lvN21.doors)||[]).forEach(dN21=>{
      const wx=dN21.x+oxN21,wy=dN21.y+oyN21,cellN21=C.map[idx(wx,wy)];
      if(cellN21&&isWalkable(wx,wy))cellN21.t=dN21.kind==='cave'?15:(dN21.kind==='ring'?16:14);
      C.doorsN21.push({x:wx,y:wy,to:dN21.to});
    });
  }
  panCombatCamera(gatePos.x-Math.floor(VIEW_W/2),gatePos.y-Math.floor(VIEW_H/2));
  // Ziel: defense = N Runden überleben, assault = alle Gegner besiegen.
  // Beides kann auch per EXTRAKTION (Rückkehr zum Gate) beendet werden.
  C.objective=mission.peaceful?{type:'contact'}:mission.type==='defense'?{type:'survive',rounds:10}:{type:'kill'};
  // Spawn: Das Team kommt durchs Gate -> spawnt in den freien Tiles direkt am
  // Gate (Chebyshev-Radius 2, nächstgelegene zuerst, ohne Kollision). So steht
  // das ganze Team am Start "am Gate" und kann bei Bedarf sofort extrahieren
  // (One-Way-Ausweg: Gate neu wählen). Gate-Tiles selbst sind nicht begehbar.
  const spawnTiles=[];
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
    const x=gatePos.x+dx,y=gatePos.y+dy;
    if(isWalkable(x,y))spawnTiles.push({x,y,d:Math.max(Math.abs(dx),Math.abs(dy))});
  }
  spawnTiles.sort((a,b)=>a.d-b.d);
  const usedSpawn=new Set();
  teamIds.forEach(id=>{
    const m=S.roster[id];if(!m||!m.recruited||m.dead)return;
    const pos=spawnTiles.find(t=>!usedSpawn.has(idx(t.x,t.y)))||{x:gatePos.x,y:gatePos.y};
    usedSpawn.add(idx(pos.x,pos.y));
    const uid=C.nextId++;
    const arm=typeof ARMORS!=='undefined'&&m.armor&&ARMORS[m.armor];
    const effMove=Math.max(2,m.move-(arm?arm.movePenalty:0));
    const tacOrd=(typeof TACTICAL_ORDERS!=='undefined'&&mission.tacticalOrder&&TACTICAL_ORDERS[mission.tacticalOrder])||null;
    C.tacticalOrder=tacOrd;
    C.units[uid]={id:uid,side:'player',name:m.name,cls:m.cls,
      x:pos.x,y:pos.y,
      hp:m.hp,maxHp:m.maxHp,move:effMove,ap:2+(tacOrd?tacOrd.startApBonus:0),
      weapon:m.weapon,melee:m.melee,armor:m.armor||null,special:m.special||null,
      shieldTurns:0,smokeTurns:0,tretoninTurns:0,sg1:m.sg1,vision:6,
      downed:false,dead:false,charId:m.id,specialUsed:false,facing:{x:0,y:1}};
  });
  // v0.42: Steuerbares MALP-Aufklärungsfahrzeug am Stargate (Entdecker-Spaß & Voraus-Aufklärung!)
  if(!mission.peaceful){
    const mPos=spawnTiles.find(t=>!usedSpawn.has(idx(t.x,t.y)));
    if(mPos){
      usedSpawn.add(idx(mPos.x,mPos.y));
      const mid=C.nextId++;
      C.units[mid]={id:mid,side:'player',isMalp:true,name:'MALP-1',cls:'engineer',
        x:mPos.x,y:mPos.y,hp:45,maxHp:45,move:7,ap:3,
        weapon:null,melee:null,armor:'medium',special:null,
        shieldTurns:0,smokeTurns:0,tretoninTurns:0,vision:8,scanCd:0,
        sg1:false,downed:false,dead:false,charId:-1,specialUsed:true,facing:{x:0,y:1}};
    }
  }
  // v0.42: Entdecker-PoIs & Crash-Site Wracks NACH Kartenerstellung spawnen + Fog of War initialisieren!
  spawnBattlefieldLoot(mission);
  updateFogOfWar();
  if(mission.peaceful&&mission.contact){
    let cx=mission.contact.x+world.offsetX,cy=mission.contact.y+world.offsetY;
    if(!isWalkable(cx,cy)||unitAt(cx,cy)){
      let found=null;
      for(let r=1;r<=6&&!found;r++){
        for(let dy=-r;dy<=r&&!found;dy++){
          for(let dx=-r;dx<=r&&!found;dx++){
            const tx=cx+dx,ty=cy+dy;
            if(isWalkable(tx,ty)&&!unitAt(tx,ty)){found={x:tx,y:ty};}
          }
        }
      }
      if(found){cx=found.x;cy=found.y;}
      else{cx=gatePos.x+2;cy=gatePos.y+2;}
    }
    const uid=C.nextId++;
    C.units[uid]={id:uid,side:'neutral',type:'civilian',name:mission.contact.name,x:cx,y:cy,
      hp:1,maxHp:1,move:0,ap:0,downed:false,dead:false,facing:{x:0,y:1},contactId:mission.contact.id};
  }
  const eCount=mission.enemies,edges=getSpawnEdges(),scriptedSpawns=(mission.enemySpawns||[]).map(p=>({x:p.x+world.offsetX,y:p.y+world.offsetY}));
  let spawnIndex=0;
  for(const type in eCount){
    // Anzahl: Leicht ~70% (min. 1), Normal 100%, Hart ~125% – skaliert mit Kapitel.
    const n=Math.max(1,Math.round(eCount[type]*D.enemyCount*chapterScale));
    for(let i=0;i<n;i++){
      const E=ENEMIES[type],uid=C.nextId++;
      let pos=scriptedSpawns[spawnIndex++];
      if(!pos||!isWalkable(pos.x,pos.y)||unitAt(pos.x,pos.y))pos=edges.find(p=>!unitAt(p.x,p.y))||{x:gatePos.x,y:gatePos.y};
      const hp=Math.round(E.hp*D.enemyHp*chapterScale);
      const baseMorale=type==='goauld'?110:type==='kull'?105:(type==='elite'||type==='veteran')?95:(type==='repl'||type==='replblock'||type==='queen')?120:type==='unas'?85:75;
      C.units[uid]={id:uid,side:'enemy',type,name:E.name,
        x:pos.x,y:pos.y,hp:hp,maxHp:hp,move:E.move,ap:2,
        morale:baseMorale,panickedTurns:0,aiState:'patrol',
        weapon:E.weapon,melee:E.melee,color:E.color,downed:false,dead:false,facing:{x:0,y:1}};
    }
  }
  initSecondaryObjective(mission);
  updateFogOfWar();
  Object.values(C.units).forEach(unit=>{
    const opposition=Object.values(C.units).filter(other=>other.side!==unit.side);
    const nearest=opposition.sort((a,b)=>C.distance(unit.x,unit.y,a.x,a.y)-C.distance(unit.x,unit.y,b.x,b.y))[0];
    if(nearest)unit.facing=facingToward(unit,nearest);
  });
  clog(`Mission: ${mission.name} · ${mission.goal}`);
  if(mission.peaceful){
    clog(I18N.T('game.dyn.combat.peaceful'));
    clog(I18N.T('game.dyn.combat.contact_hint',[mission.contact.name]));
  } else if(mission.tutorial){
    clog(I18N.T('game.dyn.combat.tealc_wait'));
    clog(I18N.T('game.dyn.combat.tutorial_hint'));
  } else {
    clog(I18N.T('game.dyn.combat.gate_hint'));
    clog(I18N.T('game.dyn.combat.objective_hint'));
  }
  nextUnit();
  playCombatScene('arrival');
}

function inB(x,y){return x>=0&&y>=0&&x<GW&&y<GH;}
function idx(x,y){return y*GW+x;}
/* ===== v0.34 HEX-TAKTIK =====
   Das Kampfgitter bleibt ein Array GW×GH; im Hex-Modus wird es als
   "odd-r offset"-Layout gelesen: ungerade Reihen sind um ein halbes Feld
   nach rechts versetzt. Dadurch funktionieren Karten, Spawns und Speicherstände
   unverändert – nur Nachbarschaft, Distanz und Darstellung ändern sich.
   Referenz: Red Blob Games "Hexagonal Grids" (Offset- & Axial-Koordinaten). */
function hexOn(){return !!(typeof S!=='undefined'&&S&&S.hexMode!==false);}
const SQ_DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const HEX_DIRS_EVEN=[[1,0],[-1,0],[0,-1],[-1,-1],[0,1],[-1,1]]; // gerade Reihe: Diagonalen nach links
const HEX_DIRS_ODD=[[1,0],[-1,0],[1,-1],[0,-1],[1,1],[0,1]];    // ungerade Reihe: nach rechts versetzt
function stepDirs(x,y){return hexOn()?((y&1)?HEX_DIRS_ODD:HEX_DIRS_EVEN):SQ_DIRS;}
function offsetToAxial(x,y){return {q:x-((y-(y&1))>>1),r:y};}
function hexDist(x0,y0,x1,y1){const a=offsetToAxial(x0,y0),b=offsetToAxial(x1,y1);return (Math.abs(a.q-b.q)+Math.abs(a.q+a.r-b.q-b.r)+Math.abs(a.r-b.r))/2;}
function isWalkable(x,y){if(!inB(x,y))return false;const t=C.map[idx(x,y)].t;return t===0||t===1||t===2||t===6||t===9||t===10||t===14||t===15||t===16;}
function blocksLOS(x,y){if(!inB(x,y))return true;const t=C.map[idx(x,y)].t;return t===3||t===4||t===5||t===8||t===13;}
function coverRating(unit){
 if(!unit||!inB(unit.x,unit.y))return 0;
 const t=C.map[idx(unit.x,unit.y)].t;
 return t===2?2:(t===1||t===6?1:0);
}
function coverTargets(unit){
 if(!unit||!unit.weapon||!WEAPONS[unit.weapon])return [];
 const targets=[],range=WEAPONS[unit.weapon].range;
 for(let y=Math.max(0,unit.y-range);y<=Math.min(GH-1,unit.y+range);y++)
  for(let x=Math.max(0,unit.x-range);x<=Math.min(GW-1,unit.x+range);x++){
   const tile=C.map[idx(x,y)];
   if((tile.t===1||tile.t===2||tile.t===3||tile.t===6)&&C.distance(unit.x,unit.y,x,y)>0&&C.distance(unit.x,unit.y,x,y)<=range&&los(unit.x,unit.y,x,y))
    targets.push({x,y});
  }
 return targets;
}
function coverFacing(target,attacker){
 const facing=target.facing||{x:0,y:0},bearing=facingToward(target,attacker);
 return facing.x*bearing.x+facing.y*bearing.y;
}
function visibleCombatUnit(unit){
 const x=unit.x-C.cameraX,y=unit.y-C.cameraY;
 return x>=0&&y>=0&&x<VIEW_W&&y<VIEW_H;
}
function focusCombatUnit(unit){
 if(!visibleCombatUnit(unit))panCombatCamera(unit.x-Math.floor(VIEW_W/2),unit.y-Math.floor(VIEW_H/2));
}
function los(x0,y0,x1,y1){
  let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy,x=x0,y=y0;
  while(!(x===x1&&y===y1)){
    const e2=2*err;
    if(e2>-dy){err-=dy;x+=sx;}
    if(e2<dx){err+=dx;y+=sy;}
    if(x===x1&&y===y1)break;
    if(blocksLOS(x,y))return false;
  }
  return true;
}
function unitAt(x,y){return Object.values(C.units).find(u=>!u.dead&&!u.downed&&u.x===x&&u.y===y);}
function getSpawnEdges(){
  const candidates=[];
  for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){
   const distance=C.distance(x,y,C.gatePos.x,C.gatePos.y);
   const visible=x>=C.cameraX+1&&x<C.cameraX+VIEW_W-1&&y>=C.cameraY+1&&y<C.cameraY+VIEW_H-1;
   if(visible&&distance>=5&&distance<=9&&isWalkable(x,y))candidates.push({x,y});
  }
  if(candidates.length)return candidates;
  const e=[];
  for(let x=0;x<GW;x++){if(isWalkable(x,0))e.push({x,y:0});if(isWalkable(x,GH-1))e.push({x,y:GH-1});}
  for(let y=0;y<GH;y++){if(isWalkable(0,y))e.push({x:0,y});if(isWalkable(GW-1,y))e.push({x:GW-1,y});}
  return e.length?e:[{x:C.gatePos.x,y:C.gatePos.y}];
}
function moveRange(unit){
  const range=[],visited=new Map(),queue=[{x:unit.x,y:unit.y,cost:0}];
  visited.set(idx(unit.x,unit.y),0);
  while(queue.length){
    const cur=queue.shift();
    if(cur.cost>0)range.push({x:cur.x,y:cur.y});
    const maxSteps=(unit.ap||0)+(unit.tretoninTurns>0?1:0);
    if(cur.cost>=maxSteps)continue;
    for(const[dx,dy]of stepDirs(cur.x,cur.y)){ // v0.34: 6 (Hex) oder 8 (Quadrat) Nachbarn
      const nx=cur.x+dx,ny=cur.y+dy,ni=idx(nx,ny);
      if(visited.has(ni)||!canWalkStep(cur.x,cur.y,nx,ny)||unitAt(nx,ny))continue;
      visited.set(ni,cur.cost+1);
      queue.push({x:nx,y:ny,cost:cur.cost+1});
    }
  }
  return range;
}
function canWalkStep(x,y,nx,ny){
 if(!isWalkable(nx,ny))return false;
 if(hexOn())return true; // Hex: keine Diagonalen → keine Eck-Prüfung nötig
 const dx=nx-x,dy=ny-y;
 return !dx||!dy||(isWalkable(x+dx,y)&&isWalkable(x,y+dy));
}
function attackTargets(unit){
  if(!unit||!unit.weapon||!WEAPONS[unit.weapon])return [];
  const targets=[],w=WEAPONS[unit.weapon];
  for(const u of Object.values(C.units)){
    if(u.side===unit.side||u.dead||u.downed)continue;
    const d=C.distance(unit.x,unit.y,u.x,u.y);
    if(d<=w.range&&los(unit.x,unit.y,u.x,u.y))targets.push(u);
  }
  return targets;
}
function doAttack(attacker,target){
  const w=WEAPONS[attacker.weapon]||WEAPONS.rifle;
  attacker.facing=facingToward(attacker,target);
  attacker._fireT0=performance.now();
  if(C.autoBattle&&typeof setCinematicBanner==='function'){
    setCinematicBanner(`🎬 ${attacker.name.toUpperCase()} · ${(w.name||'FEUER').toUpperCase()}`, `Ziel: ${target.name}`, attacker.side==='player'?'#38bdf8':'#ef4444', target, 1.18);
  }
  let hit=w.hit;
  if(attacker.x!==target.x&&attacker.y!==target.y)hit-=20;
  const cover=coverRating(target),coverAngle=coverFacing(target,attacker);
  if(cover&&coverAngle>=0.5)hit-=cover===2?40:20;
  else if(cover&&coverAngle<=-0.5)hit+=15;
  if(target.smokeTurns>0)hit-=25;
  const tgtCell=inB(target.x,target.y)&&C.map?C.map[idx(target.x,target.y)]:null;
  if(tgtCell&&tgtCell.smokeTurns>0)hit-=25;
  if(attacker.panickedTurns>0)hit-=25;
  if(target.overwatch)hit-=15; // Wache & Reaktionsfeuer: defensive Wachhaltung (+15% Evasion)
  if(target.side==='player'&&C.tacticalOrder&&C.tacticalOrder.evadeBonus)hit-=C.tacticalOrder.evadeBonus;
  if(w.ignoreCover)hit+=25;
  const attackerCover=coverRating(attacker);
  if(attackerCover)hit+=attackerCover===2?12:7;
  if(attacker.side==='player'&&C.gdoBoostTurns>0)hit+=20;
  if(attacker.side==='player'&&target.scannedTurns>0)hit+=15;
  hit=clamp(hit,10,95);
  if(typeof S!=='undefined'&&S.reconIntel)hit=clamp(hit+10,10,95); // v0.61 (S6): Beobachtungs-Bonus
  // v0.62 (N16): Journey-Wetter — Sandsturm/Blizzard senken die Genauigkeit (Sturm als Deckung), Nebel begünstigt den Spieler
  if(typeof S!=='undefined'&&S.journeyWeather){
    const JW=S.journeyWeather;
    if(JW==='sandstorm'||JW==='blizzard'||JW==='ashfall'||JW==='squall'){hit-=5;if(target.side==='player')hit-=8;}
    else if(JW==='rain')hit-=3;
    else if(JW==='mist'&&attacker.side==='player')hit+=5;
    else if(JW==='aurorawind')hit-=2;
    else if(JW==='shardfall')hit-=3;
    hit=clamp(hit,10,95);
  }
  spawnTrace(attacker.x,attacker.y,target.x,target.y,attacker.weapon);
  spawnMuzzle(attacker.x,attacker.y);
  if(attacker.weapon==='shotgun')sfx('shotgun');
  else if(attacker.weapon==='zat'||attacker.weapon==='kullDisruptor'||attacker.weapon==='asgardPulse')sfx('zat');
  else if(attacker.weapon==='staff'||attacker.weapon==='staffLong'||attacker.weapon==='karaKesh')sfx('staff');
  else sfx('shoot');
  alertEnemyPod(target.x,target.y,8,'sound');
  if(Math.random()*100<hit){
    let dmg=rnd(w.min,w.max);
    if(attacker.name==="Teal'c"&&target.type&&target.type.startsWith('jaffa')&&C.distance(attacker.x,attacker.y,target.x,target.y)<=1&&attacker.melee==='chakram')dmg+=8;
    if(attacker.weapon==='zat'){
      target.zatHits=(target.zatHits||0)+1;
      if(target.type&&['goauld','repl','drone','queen'].includes(target.type))dmg=Math.round(dmg*1.25);
      if(target.zatHits===1){
        target.ap=Math.max(0,(target.ap||2)-1);
      }else if(target.zatHits>=2){
        dmg=Math.round(dmg*1.5);
        clog(`⚡ Zweiter Zat'nik'tel-Treffer auf ${target.name} — kanonisch tödlich (+50%)!`);
      }
    }
    if(attacker.weapon==='kullDisruptor'&&target.type&&['elite','goauld'].includes(target.type))dmg=Math.round(dmg*1.35);
    if(attacker.weapon==='asgardPulse'&&target.type&&['repl','drone','queen'].includes(target.type))dmg=Math.round(dmg*1.45);
    if(attacker.side==='player'){
      if(C.tacticalOrder&&C.tacticalOrder.dmgMult&&C.tacticalOrder.dmgMult!==1)dmg=Math.round(dmg*C.tacticalOrder.dmgMult);
      if(has('W2')&&target.type&&['goauld','repl','drone','queen'].includes(target.type))dmg=Math.round(dmg*1.2);
      if(has('W3'))dmg=Math.round(dmg*1.1);
      if(S.commander==='landry')dmg=Math.round(dmg*1.1);
      dmg=Math.round(dmg*diff().playerDmg); // Schwierigkeit: Spieler-Schaden
    }
    if(attacker.side==='enemy')dmg=Math.round(dmg*diff().enemyDmg); // Schwierigkeit: Gegner-Schaden
    const arm=target.armor&&typeof ARMORS!=='undefined'&&ARMORS[target.armor];
    if(arm)dmg=Math.max(1,Math.round(dmg*(1-arm.reduction)));
    if(target.shieldTurns>0)dmg=Math.max(1,Math.round(dmg*0.5));
    target.lastHitBy=attacker; // v0.61: Kill-Attribution für den Dienstbericht
    target.hp-=dmg;
    target._hitT0=performance.now();
    // v0.31: dynamische Musik – erster Treffer / eigener Verwundeter
    if(typeof MUSIC_PROGRESS!=='undefined')MUSIC_PROGRESS.onCombatEvent(target.side==='player'?'wound':'shot');
    spawnDamage(target.x,target.y,dmg,'#ffd23a');
    spawnFlash(target.x,target.y,'#ff5555');
    sfx('hit');
    if(dmg>15)C.shake=6;
    clog(I18N.T('game.dyn.combat.dmg',[attacker.name,target.name,dmg]));
    if(target.hp<=0){target.hp=0;killUnit(target);}
    return true;
  } else {
    // v0.42: Verfehlte Schüsse schlagen ins Voxel-Terrain neben dem Ziel ein (X-COM Kollateralschaden!)
    spawnDamage(target.x,target.y,'DANEBEN','#94a3b8');
    if(Math.random()<0.48){
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const cx=target.x+dx,cy=target.y+dy;
        if(inB(cx,cy)&&[1,2,3,6].includes(C.map[idx(cx,cy)].t)){
          damageVoxelTile(cx,cy,Math.max(8,Math.round(w.min*0.9)));
          break;
        }
      }
    }
    clog(`${attacker.name} verfehlt ${target.name}.`);sfx('miss');return false;
  }
}
function useSpecial(unit){
  if(!unit||unit.side!=='player'||unit.specialUsed||!unit.special||unit.ap<1)return false;
  unit.specialUsed=true;unit.ap--;C.firstHint=false;
  sfx('special');
  if(unit.special==='medkit'){
    unit.hp=Math.min(unit.maxHp,unit.hp+15);
    spawnFlash(unit.x,unit.y,'#4ade80');
    clog(`✚ ${unit.name} nutzt Medkit (+15 HP).`);
  }else if(unit.special==='shield'){
    unit.shieldTurns=2;
    spawnFlash(unit.x,unit.y,'#4fc3f7');
    clog(I18N.T('game.dyn.combat.shield',[unit.name]));
  }else if(unit.special==='smoke'){
    unit.smokeTurns=3;
    deploySmokeCloud(unit.x,unit.y,1,3);
    spawnFlash(unit.x,unit.y,'#94a3b8');
    clog(`💨 ${unit.name} wirft Rauchgranate (3×3 3D-Nebelwand, +25% Ausweichen für 3 Runden)!`);
  }else if(unit.special==='emp'){
    const enemies=Object.values(C.units).filter(e=>e.side==='enemy'&&!e.dead&&C.distance(unit.x,unit.y,e.x,e.y)<=5);
    enemies.sort((a,b)=>C.distance(unit.x,unit.y,a.x,a.y)-C.distance(unit.x,unit.y,b.x,b.y));
    if(enemies[0]){
      const t=enemies[0];
      t.ap=Math.max(0,(t.ap||2)-1);
      t.lastHitBy=unit; // v0.61: Kill-Attribution
      t.hp=Math.max(0,t.hp-8);
      spawnTrace(unit.x,unit.y,t.x,t.y);
      spawnDamage(t.x,t.y,8,'#4fc3f7');
      clog(I18N.T('game.dyn.combat.emp',[unit.name,t.name]));
      if(t.hp<=0)killUnit(t);
    }else{
      clog(I18N.T('game.dyn.combat.emp_none',[unit.name]));
    }
  }else if(unit.special==='c4'){
    const enemies=Object.values(C.units).filter(e=>e.side==='enemy'&&!e.dead&&C.distance(unit.x,unit.y,e.x,e.y)<=5);
    enemies.sort((a,b)=>C.distance(unit.x,unit.y,a.x,a.y)-C.distance(unit.x,unit.y,b.x,b.y));
    const center=enemies[0]?{x:enemies[0].x,y:enemies[0].y}:{x:unit.x+1,y:unit.y};
    spawnBlast(center.x,center.y);
    let hits=0;
    Object.values(C.units).forEach(e=>{
      if(e.side==='enemy'&&!e.dead&&C.distance(center.x,center.y,e.x,e.y)<=2){
        e.lastHitBy=unit; // v0.61: Kill-Attribution
        e.hp=Math.max(0,e.hp-18);
        spawnDamage(e.x,e.y,18,'#fb923c');
        hits++;
        if(e.hp<=0)killUnit(e);
      }
    });
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const tx=center.x+dx,ty=center.y+dy;
      if(inB(tx,ty)&&C.map[idx(tx,ty)]){
        if([1,2,3,6].includes(C.map[idx(tx,ty)].t))damageVoxelTile(tx,ty,50);
        if(dx===0&&dy===0)igniteTile(tx,ty,3);
      }
    }
    clog(`💣 ${unit.name} zündet C4-Sprengladung (${hits} Gegner getroffen, Deckung gesprengt)!`);
  }else if(unit.special==='gdo'){
    unit.ap=Math.min(3,(unit.ap||0)+1);
    C.gdoBoostTurns=2;
    spawnFlash(unit.x,unit.y,'#38bdf8');
    clog(`📡 ${unit.name} sendet GDO-Iris-Code — +1 AP & +20% Team-Trefferchance (2 Runden)!`);
  }else if(unit.special==='tretonin'){
    unit.hp=Math.min(unit.maxHp,unit.hp+25);
    unit.tretoninTurns=2;
    spawnFlash(unit.x,unit.y,'#a78bfa');
    clog(`💉 ${unit.name} injiziert Tretonin (+25 HP, +1 Bewegung für 2 Runden).`);
  }
  if(unit.ap>0){C.selected=unit;C.moveRange=moveRange(unit);C.atkRange=attackTargets(unit);C.coverRange=coverTargets(unit);}
  else{C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];nextUnit();}
  checkEnd();
  return {ok:true,msg:`${SPECIALS[unit.special]?SPECIALS[unit.special].name:'Spezial-Item'} eingesetzt!`};
}
function playerAttackTerrain(unit,x,y){
 if(unit.ap<1||!inB(x,y)||!coverTargets(unit).some(tile=>tile.x===x&&tile.y===y))return false;
 const tile=C.map[idx(x,y)],weapon=WEAPONS[unit.weapon];
 unit.facing=facingToward(unit,{x,y});unit.ap--;C.firstHint=false;
 spawnTrace(unit.x,unit.y,x,y);spawnMuzzle(unit.x,unit.y);sfx(weapon.name==='Shotgun'?'shotgun':'shoot');
 const hit=clamp(weapon.hit+(unit.x!==x&&unit.y!==y?-20:0),10,95);
 if(Math.random()*100<hit){
  const damage=rnd(weapon.min,weapon.max)+(weapon.name&&weapon.name.includes('Shotgun')?8:0);
  spawnDamage(x,y,damage,'#ffd23a');spawnFlash(x,y,'#ffc857');sfx('hit');
  if(!damageVoxelTile(x,y,damage)){
   clog(`Deckung getroffen (${tile.hp} Strukturpunkte verbleiben).`);
  }
 }else{clog('Schuss auf Deckung verfehlt.');sfx('miss');}
 if(unit.ap>0){C.selected=unit;C.moveRange=moveRange(unit);C.atkRange=attackTargets(unit);C.coverRange=coverTargets(unit);}
 else{C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];nextUnit();}
 return true;
}
function doMelee(attacker,target){
  const w=WEAPONS[attacker.melee]||WEAPONS.melee;
  let dmg=rnd(w.min,w.max);
  if(attacker.name==="Teal'c"&&target.type&&target.type.startsWith('jaffa'))dmg+=8;
  if(attacker.side==='player')dmg=Math.round(dmg*diff().playerDmg); // Schwierigkeit: Spieler-Schaden
  else dmg=Math.round(dmg*diff().enemyDmg); // Schwierigkeit: Gegner-Schaden
  target.lastHitBy=attacker; // v0.61: Kill-Attribution für den Dienstbericht
  target.hp-=dmg;
  sfx('melee');
  spawnFlash(target.x,target.y,'#ff8844');
  spawnDamage(target.x,target.y,dmg,'#ff8844');
  C.shake=4;
  clog(`${attacker.name} melee → ${target.name}: ${dmg}`);
  if(target.hp<=0){target.hp=0;killUnit(target);}
}
function killUnit(u){
  if(u.side==='enemy'){
    u.dead=true;spawnDeath(u.x,u.y);sfx('death');clog(I18N.T('game.dyn.combat.destroyed',[u.name]));
    // v0.61: Kill des letzten Angreifers verbuchen (Dienstbericht 📊)
    const hb=u.lastHitBy;
    if(hb&&hb.side==='player'&&hb.charId>=0){
      const km=(typeof S!=='undefined'&&S.roster)?S.roster[hb.charId]:null;
      if(km&&!km.dead)km.kills=(km.kills||0)+1;
    }
    // Jaffa-Toten: Zähler + einmaliger „First Blood"-Bonus (der erste Jaffa ist etwas Besonderes).
    if(u.type&&(u.type.startsWith('jaffa')||u.type==='veteran'||u.type==='elite'||u.type==='goauld')){
      S.jaffaKills=(S.jaffaKills||0)+1;
      if(S.jaffaKills===1){
        clog(I18N.T('game.dyn.combat.first_jaffa'));
        Object.values(C.units).forEach(p=>{if(p.side==='player'){const m=S.roster[p.charId];if(m){awardXp(m.id,30,'firstblood');m.morale=Math.min(100,m.morale+10);}}});
        setCine('firstblood',u,null); // v0.61 (S6): Bullet-Time auf den ersten Fall
      }
    }
    playCombatScene('firstKill');
    applyMoraleShock(u);
  }
  else{u.downed=true;sfx('death');clog(I18N.T('game.dyn.combat.downed',[u.name]));checkDowned();}
}
function checkDowned(){
  const downed=Object.values(C.units).filter(u=>u.side==='player'&&u.downed);
  if(downed.length>=2&&!C.result){C.result='extracted';clog('⚡ 2+ Mitglieder down → Auto-Extraktion!');setCine('downed',downed[0],null);}
}

// ---------- Taktisches Beutesystem (XCOM/Jagged Alliance Caches & Banter) ----------
function spawnBattlefieldLoot(mission){
  C.loot=[];
  if(!C.gatePos)return;
  const count=mission.map==='city'?3:2;
  const candidates=[];
  for(let y=3;y<GH-3;y++){
    for(let x=3;x<GW-3;x++){
      if(!isWalkable(x,y))continue;
      const d=C.distance(C.gatePos.x,C.gatePos.y,x,y);
      if(d>=4&&d<=26){
        const isCover=coverRating({x,y})>0;
        candidates.push({x,y,d,score:(isCover?3:1)+Math.random()*2});
      }
    }
  }
  candidates.sort((a,b)=>b.score-a.score);

  const lootTypes=[
    {
      type:'crate',
      name:I18N.T('game.dyn.loot.goauld.name'),
      res:{ore:45+Math.floor(Math.random()*25),tech:15+Math.floor(Math.random()*15)},
      item:Math.random()<0.4?'medkit':null,
      dialog:[
        {portraitId:0,speaker:"Jack O'Neill",role:"SG-1 Commander",text:"Daniel, fass das nicht an, bevor wir wissen, ob es explodiert."},
        {portraitId:3,speaker:"Teal'c",role:I18N.T('game.dyn.loot.role.jaffa'),text:I18N.T('game.dyn.loot.goauld.t2')},
        {portraitId:0,speaker:"Jack O'Neill",role:I18N.T('game.dyn.loot.role.sgc'),text:I18N.T('game.dyn.loot.goauld.t3')}
      ]
    },
    {
      type:'naquadah',
      name:I18N.T('game.dyn.loot.naquadah.name'),
      res:{ore:85+Math.floor(Math.random()*45),tech:20},
      item:null,
      dialog:[
        {portraitId:1,speaker:"Samantha Carter",role:I18N.T('game.dyn.loot.role.astro'),text:I18N.T('game.dyn.loot.naquadah.t1')},
        {portraitId:0,speaker:"Jack O'Neill",role:I18N.T('game.dyn.loot.role.sgc'),text:I18N.T('game.dyn.loot.naquadah.t3')},
        {portraitId:1,speaker:"Samantha Carter",role:I18N.T('game.dyn.loot.role.astro'),text:I18N.T('game.dyn.loot.naquadah.t2')}
      ]
    },
    {
      type:'artifact',
      name:I18N.T('game.dyn.loot.crystal.name'),
      res:{tech:55+Math.floor(Math.random()*35),ore:20},
      item:Math.random()<0.5?'shield':'emp',
      dialog:[
        {portraitId:2,speaker:"Daniel Jackson",role:I18N.T('game.dyn.loot.role.arch'),text:I18N.T('game.dyn.loot.crystal.t1')},
        {portraitId:0,speaker:"Jack O'Neill",role:I18N.T('game.dyn.loot.role.sgc'),text:I18N.T('game.dyn.loot.crystal.t2')},
        {portraitId:2,speaker:"Daniel Jackson",role:I18N.T('game.dyn.loot.role.arch'),text:I18N.T('game.dyn.loot.crystal.t3')}
      ]
    },
    {
      type:'zat',
      name:I18N.T('game.dyn.loot.jaffa.name'),
      res:{tech:30,ore:40},
      item:'zat',
      dialog:[
        {portraitId:3,speaker:"Teal'c",role:I18N.T('game.dyn.loot.role.jaffa'),text:I18N.T('game.dyn.loot.jaffa.t1')},
        {portraitId:0,speaker:"Jack O'Neill",role:I18N.T('game.dyn.loot.role.sgc'),text:I18N.T('game.dyn.loot.jaffa.t2')},
        {portraitId:3,speaker:"Teal'c",role:I18N.T('game.dyn.loot.role.jaffa'),text:I18N.T('game.dyn.loot.jaffa.t3')}
      ]
    }
  ];

  const planetProf=(mission&&mission.planet&&typeof getPlanetProfile==='function')?getPlanetProfile(mission.planet):null;
  const picked=[];
  // v0.42: Auf Absturzstellen-Missionen spawnt ein rauchendes 3D-Goa'uld-Wrack mit fetter Beute!
  if(mission&&mission.crashSite&&candidates.length){
    const wCand=candidates.find(c=>c.d>=6&&c.d<=18)||candidates[0];
    picked.push(wCand);
    C.loot.push({
      id:'wreck_core_1',
      x:wCand.x,
      y:wCand.y,
      type:'wreck_core',
      poiKind:'wreck_core',
      name:"Abgestürzter Goa'uld-Wrackkern",
      res:{ore:110,tech:75},
      rpBonus:35,
      item:S.chapter>=2?'kullDisruptor':'zat',
      discovered:true,
      collected:false
    });
  }
  const poiMap={artifact:'ancient_terminal',naquadah:'naquadah_vein',crate:'crate',zat:'crate'};
  for(let i=0;i<count;i++){
    const cand=candidates.find(c=>!picked.some(p=>C.distance(p.x,p.y,c.x,c.y)<5));
    if(cand){
      picked.push(cand);
      const def=lootTypes[i%lootTypes.length];
      const dropItem=(i===0&&planetProf&&planetProf.canonDrop)?planetProf.canonDrop:def.item;
      C.loot.push({
        id:'loot_'+(i+1),
        x:cand.x,
        y:cand.y,
        type:def.type,
        poiKind:poiMap[def.type]||'crate',
        name:def.name,
        res:{...def.res},
        rpBonus:def.type==='artifact'?20:10,
        item:dropItem,
        dialog:def.dialog,
        discovered:false,
        collected:false
      });
    }
  }
}

function collectCombatLoot(unit,loot){
  if(!loot||loot.collected)return;
  loot.collected=true;
  sfx('craft');
  triggerHapticFeedback(0.5,180);
  if(loot.res){
    for(const k in loot.res){
      S.res[k]=(S.res[k]||0)+loot.res[k];
    }
  }
  if(loot.rpBonus&&S.research){
    S.research.rp=(S.research.rp||0)+loot.rpBonus;
  }
  if(loot.item&&S.inventory){
    if(typeof WEAPONS!=='undefined'&&WEAPONS[loot.item]&&S.inventory.weapons){
      S.inventory.weapons[loot.item]=(S.inventory.weapons[loot.item]||0)+1;
    }else if(S.inventory.special){
      S.inventory.special[loot.item]=(S.inventory.special[loot.item]||0)+1;
    }
  }
  spawnDamage(loot.x,loot.y,`+${loot.name}`,'#f59e0b');
  clog(I18N.T('game.dyn.combat.loot_buried',[unit.name,loot.name,loot.res.ore||0,loot.res.tech||0,loot.item?', +'+loot.item:'']));
  if(loot.dialog&&typeof showStorySequence==='function'&&!C.tutorial){
    showStorySequence(loot.dialog,I18N.T('game.dyn.combat.loot_kicker',[loot.name.toUpperCase()]),I18N.T('game.dyn.help.understood'),null,'field');
  }
}

function checkLootPickup(unit,x,y){
  if(!C.loot||!C.loot.length)return;
  const item=C.loot.find(l=>!l.collected&&l.x===x&&l.y===y);
  if(item){collectCombatLoot(unit,item);progressSecondaryObjective('salvage',1);}
}

// ---------- Spieler-Aktionen ----------
function playerSelect(unit){
  if(unit.side!=='player'||unit.dead||unit.downed)return;
  if(C.tutorial&&C.tutorial.step===0&&unit.charId===0)C.tutorial.step=1;
  C.selected=unit;focusCombatUnit(unit);
  if(unit.ap>0){
    C.moveRange=moveRange(unit);
    C.atkRange=tutorialAllowsAttack(unit)?attackTargets(unit):[];
    C.coverRange=tutorialAllowsAttack(unit)?coverTargets(unit):[];
  }else{
    C.moveRange=[];C.atkRange=[];C.coverRange=[];
  }
}
function interactWithContact(contact){
 if(!C.mission.peaceful||C.contactComplete||C.dialogueActive)return;
 let unit=C.selected&&C.selected.side==='player'&&C.selected.ap>0?C.selected:null;
 if(!unit){
  unit=Object.values(C.units).filter(u=>u.side==='player'&&!u.dead&&!u.downed&&u.ap>0)
   .sort((a,b)=>C.distance(a.x,a.y,contact.x,contact.y)-C.distance(b.x,b.y,contact.x,contact.y))[0];
 }
 if(!unit){clog('⚠ Niemand kann den Kontakt aufnehmen.');return;}
 if(C.distance(unit.x,unit.y,contact.x,contact.y)<=1){playCombatScene('contact');return;}
 const reachable=moveRange(unit).sort((a,b)=>C.distance(a.x,a.y,contact.x,contact.y)-C.distance(b.x,b.y,contact.x,contact.y));
 const next=reachable.find(p=>C.distance(p.x,p.y,contact.x,contact.y)<=1)||reachable[0];
 if(!next){clog(I18N.T('game.dyn.combat.no_path',[unit.name,contact.name]));return;}
 playerMove(unit,next.x,next.y);
 if(C.distance(unit.x,unit.y,contact.x,contact.y)<=1)playCombatScene('contact');
}
function tutorialAllowsAttack(unit){return !C.tutorial||unit.charId!==0||C.tutorial.step>=2;}
function playerMove(unit,x,y){
  const d=C.distance(unit.x,unit.y,x,y);
  if(d>unit.move||!isWalkable(x,y)||unitAt(x,y))return;
  if(C.tutorial&&C.tutorial.step<=1&&unit.charId===0)C.tutorial.step=2;
  unit.facing=facingToward(unit,{x,y});
  unit._animFrom={x:unit.x,y:unit.y};unit._animT0=performance.now();
  unit.x=x;unit.y=y;unit.ap--;C.firstHint=false;
  if(typeof SFX!=='undefined'&&typeof SFX.step==='function')SFX.step();
  checkLootPickup(unit,x,y);updateFogOfWar();checkLinkN21(unit); // v0.62 (N21): Link-Kachel → Section-Wechsel
  if(unit.ap>0){C.selected=unit;C.moveRange=moveRange(unit);C.atkRange=attackTargets(unit);C.coverRange=coverTargets(unit);}
  else{C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];nextUnit();}
}
function playerAttack(unit,target){
  if(unit.ap<1)return;
  if(C.tutorial&&C.tutorial.step===2&&unit.charId===0)C.tutorial.step=3;
  unit.ap--;C.firstHint=false;
  doAttack(unit,target);
  if(unit.ap>0){C.selected=unit;C.moveRange=moveRange(unit);C.atkRange=attackTargets(unit);C.coverRange=coverTargets(unit);}
  else{C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];}
  checkEnd();
  if(!C.result&&unit.ap<=0)nextUnit();
}
function playerWait(unit){
  if(C.tutorial&&C.tutorial.step===3)C.tutorial.step=4;
  unit.ap=0;C.firstHint=false;C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];
  nextUnit();
}
function playerOverwatch(unit){
  if(!unit||unit.side!=='player'||unit.dead||unit.downed||unit.ap<1)return false;
  unit.overwatch=true;
  unit.ap=0;
  C.firstHint=false;
  C.selected=null;
  C.moveRange=[];
  C.atkRange=[];
  C.coverRange=[];
  spawnFlash(unit.x,unit.y,'#f59e0b');
  if(typeof sfx==='function')sfx('lock');
  clog(I18N.T('game.dyn.combat.overwatch_set',[unit.name]));
  if(typeof renderCombatUI==='function')renderCombatUI();
  nextUnit();
  return true;
}
function checkReactionFire(target){
  if(!target||target.dead||!C.active||C.result)return false;
  const oppSide=target.side==='player'?'enemy':'player';
  const candidates=Object.values(C.units).filter(p=>
    p.side===oppSide&&!p.dead&&!p.downed&&p.overwatch
  );
  let fired=false;
  for(const p of candidates){
    if(target.dead||C.result)break;
    const d=C.distance(p.x,p.y,target.x,target.y);
    const w=WEAPONS[p.weapon]||WEAPONS.rifle;
    if(d<=w.range&&los(p.x,p.y,target.x,target.y)){
      p.overwatch=false;
      p.facing=facingToward(p,target);
      clog(I18N.T('game.dyn.combat.reaction_fire_triggered',[p.name,target.name]));
      doAttack(p,target);
      fired=true;
      checkEnd();
    }
  }
  return fired;
}
function setCinematicBanner(title,sub,color,focusPos,zoom){
  C.cinematicBanner={title,sub:sub||'',color:color||'#38bdf8',t0:performance.now()};
  if(focusPos&&typeof focusPos.x==='number'){
    C.cinematicFocus={x:focusPos.x,y:focusPos.y,zoom:zoom||1.08,t0:performance.now()};
  }
}
// ===================== v0.61 (S6): Cine-Direktor — Bullet-Time & Erzähl-Kamera =====================
// Serien-Gefühl: bei Schlüsselmomenten (First Blood, Down, Sieg, Extraktion, Gate-Einzug)
// zoomt die Kamera kurz punched rein (Bullet-Time), Letterbox-Balken + Funk-Spruch
// erscheinen als Overlay — Wing-Commander-artige Erzählung zwischen den Zügen.
const CINE_THEME_LINES = {
  desert:   { de: 'Sand, Gräber und eine Sonne, die nichts vergisst.', en: 'Sand, tombs and a sun that forgets nothing.' },
  jungle:   { de: 'Dschungelrauschen — irgendwo atmet etwas, das keine Kameras mag.', en: 'Jungle noise — somewhere something breathes that hates cameras.' },
  nordic:   { de: 'Hier oben friert selbst das Wurmloch.', en: 'Up here even the wormhole freezes.' },
  ancient:  { de: 'Antike Mauern, neue Feinde — vertrautes Gemurmel.', en: 'Ancient walls, new enemies — familiar murmurs.' },
  city:     { de: 'Zivile Straßen unter Truppenmärschen.', en: 'Civilian streets under troop marches.' },
  hatak:    { de: 'Im Bauch des Pyramidenschiffs: Bronze und Drohung.', en: 'Inside the pyramid ship: bronze and dread.' },
  asgard:   { de: 'Kristalllicht — die Asgard lassen grüßen.', en: 'Crystal light — the Asgard say hello.' },
  volcanic: { de: 'Lavaglut und der Geruch von verbrannten Schilden.', en: 'Lava glow and the smell of burnt shields.' },
  mystic:   { de: 'Feuer, die keine Hitze haben.', en: 'Fire that carries no heat.' },
  tollan:   { de: 'Tolaner Licht — klar wie eine Warnung.', en: 'Tollan light — clear as a warning.' },
  sgc:      { de: 'Cheyenne im Rücken, das Unbekannte vor der Brust.', en: 'Cheyenne at our backs, the unknown in front.' },
  temple:   { de: 'Steine, die älter sind als unser Sternenhimmel.', en: 'Stones older than our sky.' },
  aurora:   { de: 'Grünes Licht über Eis — hier singt sogar das Vakuum.', en: 'Green light over ice — even the vacuum sings here.' },
  crystal:  { de: 'Jeder Schritt zwischen schimmernden Klingen — der Planet lauscht.', en: 'Every step between shimmering blades — the planet is listening.' },
  // v0.66 (N26.2 Feinschliff): ash/ocean/langara/hebridan — kein Desert-Fallback in der Cine-Zeile
  ash:      { de: 'Aschegrau und Glut — hier beißt sich die Sonne durch den Schleier.', en: 'Ash-gray and ember — here the sun bites through the veil.' },
  ocean:    { de: 'Salz, Riffe und steigende Flut — irgendetwas unter der Oberfläche wartet.', en: 'Salt, reef and rising tide — something beneath the surface is waiting.' },
  langara:  { de: 'Glassplitter unter den Stiefeln — Jonas Welt, instabil wie unser Bündnis.', en: 'Glass shards underfoot — Jonas’s world, as unstable as our alliance.' },
  hebridan: { de: 'Serrakin-Stahl und Ionen-Restglühen — die Werft hält die Luft an.', en: 'Serrakin steel and ion afterglow — the shipyard holds its breath.' },
};
function cineQuote(scene) {
  const Q = (typeof SGC_QUOTES !== 'undefined' && SGC_QUOTES) ? SGC_QUOTES : null;
  if (!Q) return null;
  const q = Q.pick(scene);
  if (!q) return null;
  const lang = (typeof I18N !== 'undefined' && I18N.lang) || 'de';
  return { who: q.who, line: (lang === 'de' ? (q.de || q.en) : q.en) };
}
function setCine(kind, focus, lineObj) {
  const now = (typeof performance !== 'undefined' ? performance.now() : 0);
  const q = lineObj || cineQuote(kind === 'firstblood' ? 'any' : (kind === 'victory' || kind === 'extracted' ? 'combat.win' : (kind === 'downed' ? 'combat.wound' : 'combat.start')));
  C.cine = { kind: kind || 'event', t0: now, line: q ? q.line : '', who: q ? q.who : '' };
  if (focus && typeof focus.x === 'number') C.cinematicFocus = { x: focus.x, y: focus.y, zoom: 1.22, t0: now };
  if (typeof document !== 'undefined' && document.body) {
    const old = document.getElementById('cine-overlay');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    const d = document.createElement('div');
    d.id = 'cine-overlay';
    d.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:60;overflow:hidden;';
    d.innerHTML =
      '<div style="position:absolute;left:0;right:0;top:0;height:30px;background:#000"></div>' +
      '<div style="position:absolute;left:0;right:0;bottom:0;height:40px;background:#000"></div>' +
      (C.cine.line ? '<div style="position:absolute;left:6%;right:6%;bottom:48px;text-align:center;font-family:monospace;color:#fde68a;font-size:13px;text-shadow:0 2px 8px #000">„' + C.cine.line + '”' + (C.cine.who ? ' — ' + C.cine.who : '') + '</div>' : '');
    const host = (typeof document !== 'undefined' && document.getElementById('combat-overlay')) || (typeof document !== 'undefined' && document.body);
    if (host && typeof host.appendChild === 'function') host.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }
}
function scheduleAutoBattle(delayMs){
  if(C._autoTimer){clearTimeout(C._autoTimer);C._autoTimer=null;}
  if(!C.active||C.result||!C.autoBattle)return;
  const spd=C.autoSpeed||1;
  const ms=Math.max(90,Math.round((delayMs||420)/spd));
  C._autoTimer=setTimeout(()=>{
    C._autoTimer=null;
    runAutoBattleTurn();
  },ms);
}
function nextUnit(){
  if(C.result)return;
  const units=Object.values(C.units).filter(u=>u.side==='player'&&!u.dead&&!u.downed&&u.ap>0);
  if(units.length===0){endPlayerPhase();return;}
  C.selected=units[0];focusCombatUnit(C.selected);C.moveRange=moveRange(C.selected);C.atkRange=tutorialAllowsAttack(C.selected)?attackTargets(C.selected):[];C.coverRange=tutorialAllowsAttack(C.selected)?coverTargets(C.selected):[];
  if(C.autoBattle&&C.phase==='player'&&!C.result){
    scheduleAutoBattle(360);
  }
}
function toggleAutoBattle(){
  C.autoBattle=!C.autoBattle;
  if(!C.autoSpeed)C.autoSpeed=1;
  if(C._autoTimer){clearTimeout(C._autoTimer);C._autoTimer=null;}
  if(C.autoBattle){
    clog(I18N.T('game.dyn.cui.autobattle_on')||'🤖 Cineastischer Auto-Kampf aktiviert: SG-Einheiten agieren taktisch.');
    setCinematicBanner('🎬 AUTO-KAMPF AKTIV · TAKTIK-KAMERA', `Runde ${C.round} · Tempo ${C.autoSpeed}×`, '#4ade80', C.selected);
    if(C.phase==='player'&&!C.result)scheduleAutoBattle(180);
  }else{
    clog(I18N.T('game.dyn.cui.autobattle_off')||'🤖 Auto-Kampf pausiert.');
    C.cinematicFocus=null;
  }
  if(typeof renderCombatUI==='function')renderCombatUI(true);
}
function toggleAutoSpeed(){
  C.autoSpeed=(C.autoSpeed===2)?1:2;
  if(typeof toast==='function')toast(`⏩ Auto-Kampf Tempo: ${C.autoSpeed}×`);
  if(typeof renderCombatUI==='function')renderCombatUI(true);
}
function nearestEnemyFor(u){
  let best=null,bd=999;
  for(const e of Object.values(C.units)){
    if(e.side!=='enemy'||e.dead||e.downed)continue;
    const d=C.distance(u.x,u.y,e.x,e.y);
    if(d<bd){bd=d;best=e;}
  }
  return best;
}
function runAutoBattleTurn(){
  if(!C.active||C.result||!C.autoBattle)return;
  if(C.phase!=='player'){scheduleAutoBattle(300);return;}
  // Auto-advance field banter dialogs so Auto-Battle NEVER freezes on a loot dialog!
  if(C.dialogueActive){
    const nxt=typeof document!=='undefined'&&document.getElementById('story-next');
    if(nxt&&typeof nxt.click==='function'){nxt.click();}
    else{C.dialogueActive=false;}
    scheduleAutoBattle(650);
    return;
  }
  const readyUnits=Object.values(C.units).filter(u=>u.side==='player'&&!u.dead&&!u.downed&&u.ap>0);
  if(readyUnits.length===0){
    setCinematicBanner('🎬 FEIND-PHASE', `Runde ${C.round} · Gegnerische Einheiten reagieren`, '#ef4444');
    endPlayerPhase();
    if(C.active&&!C.result&&C.autoBattle&&C.phase==='player'){
      scheduleAutoBattle(520);
    }
    return;
  }
  const u=readyUnits[0];
  C.selected=u;
  const apBefore=u.ap;
  if(typeof panCombatCamera==='function'&&typeof VIEW_W!=='undefined'&&typeof VIEW_H!=='undefined'){
    panCombatCamera(Math.round(u.x-VIEW_W/2),Math.round(u.y-VIEW_H/2));
  }

  // Helper: execute move via BFS pathStep fallback & guarantee progress (anti-oscillation!)
  const trySmartMoveTo=(dest)=>{
    if(!dest)return false;
    const range=moveRange(u).filter(p=>!(u._lastPos&&p.x===u._lastPos.x&&p.y===u._lastPos.y));
    const curDist=C.distance(u.x,u.y,dest.x,dest.y);
    let pick=null;
    if(range.length){
      range.sort((a,b)=>{
        const da=C.distance(a.x,a.y,dest.x,dest.y),db=C.distance(b.x,b.y,dest.x,dest.y);
        if(da!==db)return da-db;
        return coverRating(b)-coverRating(a);
      });
      if(C.distance(range[0].x,range[0].y,dest.x,dest.y)<curDist)pick=range[0];
    }
    if(!pick){
      const bfs=pathStep(u,dest);
      if(bfs&&!(u._lastPos&&bfs.x===u._lastPos.x&&bfs.y===u._lastPos.y)&&C.distance(u.x,u.y,bfs.x,bfs.y)<=u.move)pick=bfs;
    }
    if(pick&&isWalkable(pick.x,pick.y)&&!unitAt(pick.x,pick.y)){
      u._lastPos={x:u.x,y:u.y};
      playerMove(u,pick.x,pick.y);
      setCinematicBanner(`🎬 ${u.name.toUpperCase()} · VORSTOSS`, `Position (${u.x+1},${u.y+1})`, '#38bdf8', u, 1.06);
      return true;
    }
    return false;
  };

  // 0. Smart MALP-1 Auto-AI (Radar Scan + Scout PoIs — never tries to shoot!)
  if(u.isMalp){
    if((u.scanCd||0)===0&&typeof malpScanPulse==='function'){
      malpScanPulse(u);
      setCinematicBanner('🎬 MALP-1 · RADAR-IMPULS', 'Deckt Feinde & PoIs im Sektor auf (+15% Treffer)', '#38bdf8', u, 1.12);
    }else{
      const poi=(C.loot||[]).find(l=>!l.collected);
      if(!trySmartMoveTo(poi||nearestEnemyFor(u))){
        playerWait(u);
      }
    }
    if(u.ap===apBefore)playerWait(u); // Watchdog!
    if(typeof renderCombatUI==='function')renderCombatUI(false);
    scheduleAutoBattle(440);
    return;
  }

  // 1. Heal self if holding Medkit & HP < 65%
  if(u.special==='medkit'&&!u.specialUsed&&u.hp<u.maxHp*0.65&&u.ap>=1){
    useSpecial(u);
    setCinematicBanner(`🎬 ${u.name.toUpperCase()} · MEDKIT`, `Feldversorgung (+15 HP)`, '#4ade80', u, 1.10);
  }
  // 2. Attack enemy in range & LOS
  else{
    const targets=attackTargets(u);
    if(targets.length>0&&u.ap>=1){
      targets.sort((a,b)=>a.hp-b.hp);
      playerAttack(u,targets[0]);
    }else{
      const enemy=nearestEnemyFor(u);
      if(enemy&&u.ap>=1&&trySmartMoveTo(enemy)){
        // moved!
      }else if(u.ap>=1&&!u.overwatch){
        playerOverwatch(u);
        setCinematicBanner(`🎬 ${u.name.toUpperCase()} · FEUERBEREITSCHAFT`, 'Sichert Schussfeld per Reaktionsfeuer', '#f59e0b', u, 1.05);
      }else{
        playerWait(u);
      }
    }
  }
  // Hard Deadlock Watchdog: if AP did not decrease for ANY reason, force wait!
  if(!u.dead&&u.ap>=apBefore)playerWait(u);
  if(typeof renderCombatUI==='function')renderCombatUI(false);
  scheduleAutoBattle(480);
}
// ---------- Gegner-Phase (OpenXcom Tactical AI: Patrol / Alert / Panic / Flank) ----------
function endPlayerPhase(){
  if(C.result)return;
  C.phase='enemy';
  const enemies=Object.values(C.units).filter(u=>u.side==='enemy'&&!u.dead&&!u.downed);
  if(enemies.length&&typeof SFX!=='undefined'&&typeof SFX.alienTurn==='function')SFX.alienTurn();
  enemies.forEach(e=>{if(!C.result&&!e.dead)enemyAct(e);});
  if(!C.result)endRound();
}
function fleeStep(u,threat){
  let best=null,bd=C.distance(u.x,u.y,threat.x,threat.y);
  for(const [dx,dy] of stepDirs(u.x,u.y)){
    const nx=u.x+dx,ny=u.y+dy;
    if(!canWalkStep(u.x,u.y,nx,ny)||unitAt(nx,ny))continue;
    const nd=C.distance(nx,ny,threat.x,threat.y);
    if(nd>bd){bd=nd;best={x:nx,y:ny};}
  }
  return best;
}
function enemyAct(u){
  if(C.autoBattle&&typeof panCombatCamera==='function'&&typeof VIEW_W!=='undefined'&&typeof VIEW_H!=='undefined'){
    panCombatCamera(Math.round(u.x-VIEW_W/2),Math.round(u.y-VIEW_H/2));
  }
  const target0=nearestPlayer(u);
  if(!target0)return;
  const dist0=C.distance(u.x,u.y,target0.x,target0.y);

  // OpenXcom Patrol State: unalerted pod patrols quietly until spotting SG-1 or hearing gunfire!
  if(u.aiState==='patrol'){
    if(dist0<=8&&los(u.x,u.y,target0.x,target0.y)){
      alertEnemyPod(u.x,u.y,6,'sight');
    } else {
      const dirs=stepDirs(u.x,u.y);
      const pick=dirs[(C.round+u.id)%dirs.length];
      if(pick){
        const nx=u.x+pick[0],ny=u.y+pick[1];
        if(canWalkStep(u.x,u.y,nx,ny)&&!unitAt(nx,ny)){
          u._animFrom={x:u.x,y:u.y};u._animT0=performance.now();
          u.x=nx;u.y=ny;
        }
      }
      return;
    }
  }

  // OpenXcom Panic State: panicked unit flees away from SG-1 or takes a wild shot!
  if((u.panickedTurns||0)>0){
    spawnDamage(u.x,u.y,'😱 PANIK!','#facc15');
    const fs=fleeStep(u,target0);
    if(fs){
      u.facing=facingToward(u,fs);
      u._animFrom={x:u.x,y:u.y};u._animT0=performance.now();
      u.x=fs.x;u.y=fs.y;
      clog(`😱 ${u.name} flieht panisch vor SG-1!`);
      return;
    }
  }

  let ap=2;
  while(ap>0&&!C.result&&!u.dead){
    const target=nearestPlayer(u);
    if(!target)break;
    const d=C.distance(u.x,u.y,target.x,target.y);
    const w=WEAPONS[u.weapon];
    const inRange=d<=w.range&&los(u.x,u.y,target.x,target.y);
    if(inRange){
      if(checkReactionFire(u)){
        if(u.dead||C.result)break;
      }
      u.facing=facingToward(u,target);
      doAttack(u,target);
      ap--;
    }
    else if(d<=1&&u.melee){
      if(checkReactionFire(u)){
        if(u.dead||C.result)break;
      }
      u.facing=facingToward(u,target);
      doMelee(u,target);
      ap--;
    }
    else{
      const step=bestStep(u,target);
      if(step){
        u.facing=facingToward(u,step);
        u._animFrom={x:u.x,y:u.y};
        u._animT0=performance.now();
        u.x=step.x;
        u.y=step.y;
        ap--;
        if(checkReactionFire(u)){
          if(u.dead||C.result)break;
        }
      }
      else break;
    }
  }
}
function nearestPlayer(u){
  let best=null,bd=999;
  for(const p of Object.values(C.units)){
    if(p.side!=='player'||p.dead||p.downed)continue;
    const d=C.distance(u.x,u.y,p.x,p.y);
    if(d<bd){bd=d;best=p;}
  }
  return best;
}
function bestStep(u,target){
  const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  let best=null,bd=C.distance(u.x,u.y,target.x,target.y);
  for(const[dx,dy]of stepDirs(u.x,u.y)){
    const nx=u.x+dx,ny=u.y+dy;
    if(!canWalkStep(u.x,u.y,nx,ny)||unitAt(nx,ny))continue;
    const nd=C.distance(nx,ny,target.x,target.y);
    if(nd<bd){
      const t=C.map[idx(nx,ny)].t;
      const cover=t===2?0.35:(t===1||t===6?0.18:0);
      const score=nd-cover;
      if(!best||score<best.score)best={x:nx,y:ny,score};
    }
  }
  return best||pathStep(u,target);
}
function pathStep(unit,target){
 const queue=[{x:unit.x,y:unit.y,first:null}],visited=new Set([idx(unit.x,unit.y)]);
 const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(let head=0;head<queue.length;head++){
  const current=queue[head];
  for(const[dx,dy]of stepDirs(current.x,current.y)){
   const x=current.x+dx,y=current.y+dy,key=idx(x,y);
   if(visited.has(key)||!canWalkStep(current.x,current.y,x,y)||unitAt(x,y))continue;
   const first=current.first||{x,y};
   if(C.distance(x,y,target.x,target.y)<=1)return first;
   visited.add(key);queue.push({x,y,first});
  }
 }
 return null;
}
function endRound(){
  if(C.result)return;
  if(typeof tickOffworldStructures==='function')tickOffworldStructures();
  checkEnd();
  if(C.result)return;
  C.round++;
  Object.values(C.units).forEach(u=>{
    if(!u.dead&&!u.downed){
      u.ap=u.isMalp?3:2;
      u.overwatch=false;
      if(u.scanCd>0)u.scanCd--;
      if(u.scannedTurns>0)u.scannedTurns--;
      if(u.panickedTurns>0)u.panickedTurns--;
      if(u.shieldTurns>0)u.shieldTurns--;
      if(u.smokeTurns>0)u.smokeTurns--;
      if(u.tretoninTurns>0)u.tretoninTurns--;
      // OpenXcom Fire Tile Burn Damage
      if(inB(u.x,u.y)&&C.map&&C.map[idx(u.x,u.y)]&&C.map[idx(u.x,u.y)].fireTurns>0){
        u.hp=Math.max(0,u.hp-5);
        spawnDamage(u.x,u.y,'🔥 -5','#fb923c');
        clog(`🔥 ${u.name} erleidet 5 Feuerschaden im Brandfeld!`);
        if(u.hp<=0)killUnit(u);
      }
    }
  });
  // Decay OpenXcom Fire & Smoke Tiles
  if(C.map){
    for(let i=0;i<C.map.length;i++){
      if(C.map[i].fireTurns>0)C.map[i].fireTurns--;
      if(C.map[i].smokeTurns>0)C.map[i].smokeTurns--;
    }
  }
  if(C.gdoBoostTurns>0)C.gdoBoostTurns--;
  updateFogOfWar();
  checkEnd();
  if(!C.result){C.phase='player';nextUnit();}
}
function checkEnd(){
  if(C.result)return;
  const enemies=Object.values(C.units).filter(u=>u.side==='enemy'&&!u.dead);
  const players=Object.values(C.units).filter(u=>u.side==='player'&&!u.isMalp&&!u.dead);
  if(players.length===0||players.every(p=>p.downed)){C.result='defeat';sfx('defeat');clog(I18N.T('game.dyn.combat.team_wiped'));return;}
  if(C.mission&&C.mission.peaceful){
    if(C.contactComplete){C.result='victory';sfx('victory');clog(I18N.T('game.dyn.combat.contact_done'));}
    return;
  }
  if(enemies.length===0){C.result='victory';sfx('victory');clog(I18N.T('game.dyn.combat.all_enemies'));return;}
  if(C.objective.type==='survive'&&C.round>C.objective.rounds){C.result='victory';sfx('victory');clog(I18N.T('game.dyn.combat.hold_success'));return;}
}
// One-Way-Gate: Extraktion = das Gate NEU WÄHLEN, um zurück zu kommen.
// Funktioniert, wenn alle noch mobilen Teammitglieder am Gate stehen.
// Verwundete/downed Mitglieder werden dabei evakuiert!
function gateReady(){
  const players=Object.values(C.units).filter(u=>u.side==='player'&&!u.isMalp&&!u.dead);
  const conscious=players.filter(p=>!p.downed);
  if(conscious.length===0)return {at:0,total:1,downed:players.length};
  const atGate=conscious.filter(p=>C.distance(p.x,p.y,C.gatePos.x,C.gatePos.y)<=2);
  return {at:atGate.length,total:conscious.length,downed:players.length-conscious.length};
}
function extract(forceEmergency=false){
  if(C.result)return false;
  const g=gateReady();
  if(!forceEmergency&&g.at<g.total){clog(I18N.T('game.dyn.combat.extract_fail',[g.at,g.total]));return false;}
  C.result='extracted';sfx('gate');
  if(g.downed>0||forceEmergency){
    clog(I18N.T('game.dyn.combat.not_evac',[g.downed||0]));
  } else {
    clog(I18N.T('game.dyn.combat.gate_extracted'));
  }
  return true;
}
function emergencyRetreat(){
  if(!C.active||C.result)return;
  extract(true);
  if(typeof combatEnd==='function')combatEnd();
}
function clog(t){C.log.unshift(t);if(C.log.length>100)C.log.pop();}
function applyCombatResult(){
  const logNote=(typeof gameNote==='function'?gameNote:(typeof note==='function'?note:(t)=>{}));
  // Backfill für alte Saves (v4 ohne jaffaSeen/jaffaKills)
  if(S.jaffaSeen===undefined)S.jaffaSeen=false;
  if(S.jaffaKills===undefined)S.jaffaKills=0;
  if(!S.inventory&&typeof defaultInventory==='function')S.inventory=defaultInventory();
  const m=C.mission,result=C.result;
  const teamUnits=Object.values(C.units).filter(u=>u.side==='player');
  teamUnits.forEach(u=>{
    const m=S.roster[u.charId];if(!m)return;
    if(u.dead||u.downed){
      if(m.sg1){logNote(`⚠ ${m.name} down. Duplikat-Klausel greift.`);m.hp=Math.max(10,m.hp-30);m.injuries+=2;}
      else if(u.dead){m.dead=true;S.memorial.push(m.name);logNote(I18N.T('game.dyn.combat.killed',[m.name]));
        S.roster.forEach(x=>{if(x.recruited&&!x.dead)x.morale=Math.max(0,x.morale-10);});}
      else{m.hp=Math.max(15,Math.round(m.maxHp*0.35));m.injuries=(m.injuries||0)+1;logNote(I18N.T('game.dyn.combat.wounded_note',[m.name]));}
    } else {m.hp=u.hp;m.fatigue=Math.min(100,m.fatigue+20);m.morale=Math.max(0,m.morale-5);}
  });
  failQuests();
  // Extraktion schließt normale Missionen ab; der Pilotauftrag braucht den Sieg, damit Teal’c mitkommt.
  if(result==='victory'||result==='extracted'){
    S.qCount=S.qCount||{};S.qCount.mission_wins=(S.qCount.mission_wins||0)+1;
    if(m.tutorial&&result!=='victory'){
      logNote(I18N.T('game.dyn.combat.tealc_stays'));
    } else {
      const full=result==='victory';
      let lootPct=full?1:(0.5+(has('G1')?0.1:0));
      if(m.peaceful&&S.commander==='weir')lootPct*=1.15;
      if(!m.repeatable&&!S.done.includes(m.id))S.done.push(m.id);
      advanceQuests(m.id);
      if(typeof checkChapterAdvance==='function')checkChapterAdvance();
      if(typeof MUSIC_PROGRESS!=='undefined'&&typeof MUSIC_PROGRESS.unlockForPlanet==='function'&&m&&m.planet){
        MUSIC_PROGRESS.unlockForPlanet(m.planet);
      }
      // v0.55: Wer dort war & gewonnen hat, kennt die Adresse — Discovery via Einsatzbesieg.
      if(m&&m.planet&&typeof discover==='function')discover(m.planet);
      S.integrity=Math.min(100,(S.integrity||100)+2); // v0.61/N15: Sieg stabilisiert den Berg
      // Baupläne, deren unlockMission diese Mission war: einmalig notieren.
      Object.entries(RECIPES).forEach(([rk,rc])=>{
        if(rc.unlockMission===m.id&&!(S.unlockedNoted||[]).includes(rk)){
          (S.unlockedNoted=S.unlockedNoted||[]).push(rk);
          logNote(`📐 Bauplan entschlüsselt: ${rc.name} — jetzt im Werkstatt-Menü verfügbar.`);
        }
      });
      for(const k in m.reward)S.res[k]=(S.res[k]||0)+Math.round(m.reward[k]*lootPct);
      const rpReward = Math.round((12 + S.chapter * 6) * lootPct);
      if(!S.research) S.research = { rp: 0, queue: null, done: [] };
      S.research.rp = (S.research.rp || 0) + rpReward;
      if(C.secondaryObj && C.secondaryObj.done){
        S.research.rp += (C.secondaryObj.rp || 25);
        S.res.tech = (S.res.tech || 0) + (C.secondaryObj.tech || 25);
        logNote(`⭐ Bonusziel abgeschlossen: ${C.secondaryObj.label} (+${C.secondaryObj.rp} RP, +${C.secondaryObj.tech} Tech)!`);
      }
      logNote(full?`✔ ${m.name}: ${m.text} (+${rpReward} RP)`:`🌀 ${m.name}: Extraktion (${Math.round(lootPct*100)}% Beute, +${rpReward} RP).`);
      setCine(full?'victory':'extracted',null,null); // v0.61 (S6): Sieg-/Extraktions-Moment cineastisch
      if(typeof S!=='undefined')S.reconIntel=false; // v0.61 (S6): Aufklärung wird verbraucht
      if(typeof S!=='undefined')S.journeyWeather=null; // v0.62 (N16): Journey-Wetter wird mit dem Einsatz verbraucht
      teamUnits.forEach(u=>{const m=S.roster[u.charId];if(m&&!m.dead){awardXp(m.id,Math.round((20+S.chapter*5)*(full?1:0.5)),'mission');m.missions=(m.missions||0)+1;}});
      // Beute-Drops fürs Inventar (INVENTAR-SPEC.md §9)
      const defeated=Object.values(C.units).filter(u=>u.side==='enemy'&&u.dead).length;
      if(defeated>0&&S.inventory){
        const dropRoll=Math.random();
        if(dropRoll<0.45){
          S.inventory.special.medkit=(S.inventory.special.medkit||0)+1;
          logNote('🎁 Beute-Fund: +1 Medkit (Inventar)');
        }else if(dropRoll<0.75){
          const aKey=defeated>=4?'medium':'light';
          S.inventory.armor[aKey]=(S.inventory.armor[aKey]||0)+1;
          logNote(`🎁 Beute-Fund: +1 ${ARMORS[aKey].name} (Inventar)`);
        }else{
          const wKey=S.chapter>=1?'zat':'rifle';
          S.inventory.weapons[wKey]=(S.inventory.weapons[wKey]||0)+1;
          logNote(`🎁 Beute-Fund: +1 ${WEAPONS[wKey].name} (Inventar)`);
        }
      }
      if(m.recruit!==undefined&&!S.roster[m.recruit].recruited){
        S.roster[m.recruit].recruited=true;
        logNote(m.recruit===3&&m.id==='1-1'?I18N.T('game.dyn.combat.tealc_joins'):I18N.T('game.dyn.combat.new_recruit',[S.roster[m.recruit].name]));
      }
    }
  }
  else if(result==='defeat'){S.integrity=Math.max(0,S.integrity-((typeof diff==='function')?(diff().integrityLoss||10):10));logNote(I18N.T('game.dyn.combat.defeat_note',[m.name]));}
  C.active=false;save();
}

// ---------- Feind-Body (Pixel-Stil, analog zu drawSoldier) ----------
function drawEnemyBody(c,x,y,sc,type,alpha){
  c.save();c.globalAlpha=alpha||1;
  const colors={
    jaffa:{skin:'#c8a060',robe:'#8a6a30',accent:'#e8c040',weapon:'#4a3a20'},
    veteran:{skin:'#b89050',robe:'#6a4a20',accent:'#d06030',weapon:'#4a3a20'},
    elite:{skin:'#a88040',robe:'#4a2a40',accent:'#a040a0',weapon:'#3a2a40'},
    goauld:{skin:'#d9a882',robe:'#c8a040',accent:'#ffd700',weapon:'#8a7030'},
    repl:{skin:'#909090',robe:'#606060',accent:'#c0c0c0',weapon:'#404040'},
    drone:{skin:'#c0c0c0',robe:'#808080',accent:'#e0e0e0',weapon:'#505050'},
    queen:{skin:'#606060',robe:'#404040',accent:'#808080',weapon:'#303030'},
    // v0.67 (N27): Fraktionenvielfalt — Unas (Bemalung), Kull (Metallpanzer), Replikatoren-Block
    unas:{skin:'#a87850',robe:'#6a4a2a',accent:'#c85a28',weapon:'#5a4020'},
    kull:{skin:'#8a9aa8',robe:'#5a6a78',accent:'#9aa8b5',weapon:'#4a5a68'},
    replblock:{skin:'#a8a8b0',robe:'#787880',accent:'#d0d0d8',weapon:'#606068'},
  };
  const col=colors[type]||colors.jaffa;
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y,8*sc,3*sc,0,0,7);c.fill();
  c.fillStyle=col.robe;c.fillRect(x-4*sc,y-10*sc,3*sc,10*sc);c.fillRect(x+1*sc,y-10*sc,3*sc,10*sc);
  c.fillStyle=col.robe;c.fillRect(x-6*sc,y-22*sc,12*sc,13*sc);
  c.fillStyle=col.accent;c.fillRect(x-6*sc,y-22*sc,12*sc,2*sc);
  if(type==='goauld')c.fillRect(x-2*sc,y-20*sc,4*sc,8*sc);
  if(type==='kull')c.fillRect(x-5*sc,y-31*sc,10*sc,3*sc); // v0.67 (N27): Kull-Helmplatte
  if(type==='unas'){c.fillStyle='#c85a28';c.fillRect(x-4*sc,y-29*sc,8*sc,1.5*sc);} // v0.67 (N27): Unas-Kriegsbemalung
  c.fillStyle=shade(col.robe,-20);c.fillRect(x-9*sc,y-21*sc,3*sc,9*sc);c.fillRect(x+6*sc,y-21*sc,3*sc,9*sc);
  c.fillStyle=col.weapon;c.fillRect(x+7*sc,y-24*sc,2*sc,14*sc);
  c.fillStyle=col.accent;c.fillRect(x+7*sc,y-25*sc,2*sc,2*sc);
  c.fillStyle=col.skin;c.beginPath();c.arc(x,y-26*sc,5*sc,0,7);c.fill();
  const eyeCol=type==='goauld'?'#ffd700':'#1a1a1a';
  c.fillStyle=eyeCol;c.fillRect(x-3*sc,y-27*sc,2*sc,1.5*sc);c.fillRect(x+1*sc,y-27*sc,2*sc,1.5*sc);
  if(type==='jaffa'||type==='veteran'||type==='elite'){c.fillStyle=col.accent;c.fillRect(x-1*sc,y-29*sc,2*sc,2*sc);}
  c.restore();
}
function drawUnitLabel(c,name,x,y,color,ow){
  const label=(ow?'🎯 ':'')+name.split(' ')[0].slice(0,5);
  c.font='bold 7px monospace';c.textAlign='center';
  const width=Math.min(TILE+6,c.measureText(label).width+4);
  c.fillStyle='rgba(5,10,16,0.9)';c.fillRect(x-width/2,y-8,width,10);
  c.fillStyle=color;c.fillText(label,x,y,width-2);
}
function drawCivilian(c,x,y){
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y,8,3,0,0,7);c.fill();
 c.fillStyle='#6e8d62';c.fillRect(x-5,y-22,10,13);c.fillStyle='#9bb48a';c.fillRect(x-5,y-22,10,2);
 c.fillStyle='#59463a';c.fillRect(x-4,y-9,3,9);c.fillRect(x+1,y-9,3,9);
 c.fillStyle='#d8b18d';c.beginPath();c.arc(x,y-26,5,0,7);c.fill();
 c.fillStyle='#463b35';c.fillRect(x-5,y-30,10,3);
}

// ---------- Rendering ----------
function renderCombat(cv){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height;
  const gfxMode=typeof getGfxMode==='function'?getGfxMode():'pixel';
  if(gfxMode==='ascii'&&typeof renderCombatIsoAscii==='function'){
    renderCombatIsoAscii(cv);
  }else if(gfxMode==='webgl3d'&&typeof GL3D!=='undefined'&&typeof GL3D.renderCombat==='function'){
    GL3D.renderCombat(cv);
  }else if(gfxMode==='pixel'&&typeof renderCombatIsoPixel==='function'){
    renderCombatIsoPixel(cv);
  }else{
  c.clearRect(0,0,W,H);
  updateFx();
  const z2d=(typeof ISO!=='undefined'&&ISO.zoom)?ISO.zoom:1.0;
  c.save();
  if(C.shake>0.3)c.translate((Math.random()-0.5)*C.shake,(Math.random()-0.5)*C.shake);
  c.translate(W*0.5,H*0.5);
  c.scale(z2d,z2d);
  c.translate(-W*0.5,-H*0.5);
  c.translate(-C.cameraX*TILE,-C.cameraY*TILE);
  const startX=Math.max(0,Math.floor(((0-W*0.5)/z2d+W*0.5)/TILE)+C.cameraX-1);
  const startY=Math.max(0,Math.floor(((0-H*0.5)/z2d+H*0.5)/TILE)+C.cameraY-1);
  const endX=Math.min(GW,Math.ceil(((W-W*0.5)/z2d+W*0.5)/TILE)+C.cameraX+1);
  const endY=Math.min(GH,Math.ceil(((H-H*0.5)/z2d+H*0.5)/TILE)+C.cameraY+1);
  const backdrop=c.createLinearGradient(0,0,0,H);
  if(C.theme==='hatak'){backdrop.addColorStop(0,'#141b26');backdrop.addColorStop(1,'#060b12');}
  else if(C.theme==='asgard'){backdrop.addColorStop(0,'#8ba2a6');backdrop.addColorStop(1,'#37444d');}
  else if(C.theme==='jungle'){backdrop.addColorStop(0,'#29482d');backdrop.addColorStop(1,'#0d1d17');}
  else if(C.theme==='city'){backdrop.addColorStop(0,'#616168');backdrop.addColorStop(1,'#24252d');}
  else if(C.theme==='aurora'){backdrop.addColorStop(0,'#16233f');backdrop.addColorStop(1,'#0a1120');}
  else if(C.theme==='crystal'){backdrop.addColorStop(0,'#241a3d');backdrop.addColorStop(1,'#120c1f');}
  else{backdrop.addColorStop(0,'#a98d60');backdrop.addColorStop(1,'#493d31');}
  c.fillStyle=backdrop;c.fillRect(startX*TILE,startY*TILE,(endX-startX)*TILE,(endY-startY)*TILE);
  // Cache only visible world tiles; world-space details remain stable while panning.
  for(let y=startY;y<endY;y++)for(let x=startX;x<endX;x++){
    const t=C.map[idx(x,y)].t,px=x*TILE,py=y*TILE;
    const key=C.mapVersion+'_'+C.theme+'_'+t+'_'+x+'_'+y;
    if(!C.tileCache[key]){
      const oc=document.createElement('canvas');oc.width=TILE;oc.height=TILE;
      const tileCtx=oc.getContext('2d');
      tileCtx.translate(-x*TILE,-y*TILE);
      drawTile(tileCtx,C.theme,t,x*TILE,y*TILE);
      C.tileCache[key]=oc;
    }
    c.drawImage(C.tileCache[key],px,py);
    c.strokeStyle='rgba(255,255,255,0.04)';c.lineWidth=1;c.strokeRect(px,py,TILE,TILE);
  }
  // Bewegungsbereich (blau)
  C.moveRange.forEach(({x,y})=>{c.fillStyle='rgba(79,195,247,0.18)';c.fillRect(x*TILE+1,y*TILE+1,TILE-2,TILE-2);
    c.fillStyle='rgba(79,195,247,0.5)';c.fillRect(x*TILE+TILE/2-2,y*TILE+TILE/2-2,4,4);});
  // Angriffsziele (rot) – SOFORT bei Auswahl sichtbar
  C.atkRange.forEach(u=>{c.fillStyle='rgba(239,68,68,0.28)';c.fillRect(u.x*TILE,u.y*TILE,TILE,TILE);
    c.strokeStyle='rgba(239,68,68,0.85)';c.lineWidth=2;c.strokeRect(u.x*TILE+2,u.y*TILE+2,TILE-4,TILE-4);
    c.fillStyle='#ef4444';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('✛',u.x*TILE+TILE/2,u.y*TILE+TILE/2+5);});
  C.coverRange.forEach(tile=>{c.strokeStyle='rgba(255,205,86,.9)';c.lineWidth=2;c.strokeRect(tile.x*TILE+5,tile.y*TILE+5,TILE-10,TILE-10);
    c.fillStyle='#ffd166';c.fillRect(tile.x*TILE+TILE/2-2,tile.y*TILE+TILE/2-2,4,4);});
  // Taktische Beute-Caches (C.loot)
  if(C.loot&&C.loot.length){
    const pn=performance.now();
    for(const l of C.loot){
      if(l.collected)continue;
      const lx=l.x*TILE,ly=l.y*TILE;
      const pulse=0.5+0.5*Math.sin(pn/260+l.x*2+l.y*3);
      c.fillStyle=`rgba(245,158,11,${0.18+0.12*pulse})`;
      c.beginPath();c.arc(lx+TILE/2,ly+TILE/2,16+3*pulse,0,Math.PI*2);c.fill();
      c.fillStyle='#78350f';c.fillRect(lx+10,ly+14,TILE-20,TILE-24);
      c.fillStyle='#f59e0b';c.fillRect(lx+12,ly+16,TILE-24,TILE-28);
      c.fillStyle='#fbbf24';c.fillRect(lx+10,ly+20,TILE-20,3);
      c.fillRect(lx+TILE/2-2,ly+19,5,6);
      c.fillStyle='#fde047';c.font='bold 11px monospace';c.textAlign='center';
      c.fillText('📦',lx+TILE/2,ly+12-2*pulse);
    }
  }

  // Gate-Marker: Detailliertes 2D-Stargate mit Stufenpodest, Rampe, DHD & 9 Chevrons
  {
    const pn=performance.now(),gx=C.gatePos.x*TILE+TILE/2,gy=C.gatePos.y*TILE+TILE/2;
    const pulse=0.5+0.5*Math.sin(pn/300);
    c.save();
    // Stufenpodest + Rampe
    c.fillStyle='rgba(30,41,59,0.85)';
    c.fillRect(gx-22,gy-20,44,40);
    c.strokeStyle='rgba(125,211,252,0.35)';c.lineWidth=1;
    c.strokeRect(gx-22,gy-20,44,40);
    c.fillStyle='#475569';
    c.fillRect(gx-10,gy+14,20,10);
    // DHD-Konsole links neben der Rampe
    c.fillStyle='#334155';
    c.beginPath();c.arc(gx-17,gy+15,5,0,Math.PI*2);c.fill();
    c.fillStyle='#ff8a1f';
    c.beginPath();c.arc(gx-17,gy+15,2.2,0,Math.PI*2);c.fill();
    // Ereignishorizont (Kawoosh-Gradient)
    const eg=c.createRadialGradient(gx,gy,2,gx,gy,18);
    eg.addColorStop(0,'#ffffff');
    eg.addColorStop(0.35,'#7dd3fc');
    eg.addColorStop(0.75,'#0284c7');
    eg.addColorStop(1,'#0c4a6e');
    c.fillStyle=eg;
    c.globalAlpha=0.82+0.15*pulse;
    c.beginPath();c.arc(gx,gy,16,0,Math.PI*2);c.fill();
    c.globalAlpha=1;
    // Naquadah-Ring + 9 Chevrons
    c.strokeStyle='#64748b';c.lineWidth=4;
    c.beginPath();c.arc(gx,gy,18,0,Math.PI*2);c.stroke();
    for(let i=0;i<9;i++){
      const a=-Math.PI/2+i*Math.PI*2/9;
      c.fillStyle='#ff8a1f';
      c.fillRect(gx+Math.cos(a)*18-2,gy+Math.sin(a)*18-2,4,4);
    }
    c.strokeStyle=`rgba(138,216,255,${0.3+0.3*pulse})`;c.lineWidth=1.5;
    c.beginPath();c.arc(gx,gy,23+3*pulse,0,Math.PI*2);c.stroke();
    c.fillStyle='#8ad8ff';c.font='bold 10px monospace';c.textAlign='center';
    c.fillText('◎ GATE',gx,gy-25);
    c.restore();
  }
  // Units
  const now=performance.now();
  for(const u of Object.values(C.units)){
    if(u.dead)continue;
    const px=u.x*TILE,py=u.y*TILE;
    const cx=px+TILE/2,cy=py+TILE-6;
    if(u.side==='player'){
      const m=S.roster[u.charId];
      if(u.isMalp){
        drawMalpSprite(c,cx,cy+2,0.9,now);
        c.fillStyle='#1a1a1a';c.fillRect(px+4,py+3,TILE-8,3);
        c.fillStyle='#38bdf8';c.fillRect(px+4,py+3,(TILE-8)*Math.max(0,u.hp)/Math.max(1,u.maxHp),3);
        drawUnitLabel(c,u.name,cx,py+TILE-2,'#7dd3fc');
      } else if(m){
        const alpha=u.downed?0.4:1;
        const bob=Math.sin(now/400+u.id)*0.4;
        drawSoldier(c,cx,cy+bob,0.75,m,0,alpha);
        c.fillStyle='#1a1a1a';c.fillRect(px+4,py+3,TILE-8,3);
        c.fillStyle=u.hp>u.maxHp*0.3?'#4ade80':'#ef4444';
        c.fillRect(px+4,py+3,(TILE-8)*u.hp/u.maxHp,3);
        drawUnitLabel(c,u.name,cx,py+TILE-2,'#d6e0ec',u.overwatch);
        if(u.downed){c.fillStyle='rgba(239,68,68,0.4)';c.fillRect(px,py,TILE,TILE);
          c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('✚',cx,py+TILE/2+5);}
      }
      if(C.selected===u){
        c.strokeStyle='#4fc3f7';c.lineWidth=3;c.strokeRect(px+1,py+1,TILE-2,TILE-2);
        c.strokeStyle='rgba(79,195,247,0.4)';c.lineWidth=1;c.strokeRect(px-1,py-1,TILE+2,TILE+2);
      }
    } else if(u.side==='neutral'){
      drawCivilian(c,cx,cy);
      c.strokeStyle='#ffe493';c.lineWidth=2;c.strokeRect(px+2,py+2,TILE-4,TILE-4);
      drawUnitLabel(c,u.name,cx,py+TILE-2,'#ffe493');
      c.fillStyle='#ffe493';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText('…',cx,py-3);
    } else {
      const alpha=u.downed?0.4:1;
      drawEnemyBody(c,cx,cy,0.75,u.type,alpha);
      c.fillStyle='#1a1a1a';c.fillRect(px+4,py+3,TILE-8,3);
      c.fillStyle='#ef4444';c.fillRect(px+4,py+3,(TILE-8)*u.hp/u.maxHp,3);
      drawUnitLabel(c,u.name,cx,py+TILE-2,'#f87171');
      if(C.atkRange.includes(u)){
        c.fillStyle='#ef4444';
        c.beginPath();c.moveTo(px+TILE/2,py-4);c.lineTo(px+TILE/2-4,py-10);c.lineTo(px+TILE/2+4,py-10);c.closePath();c.fill();
      }
    }
  }
  // FX
  const nowFx=performance.now();
  C.fx.forEach(f=>{
    const age=(nowFx-f.t0)/700;
    if(f.type==='dmg'){
      const px=f.x*TILE+TILE/2,py=f.y*TILE-age*24;
      c.globalAlpha=1-age;c.fillStyle=f.color;c.font='bold 16px monospace';c.textAlign='center';
      c.fillText('-'+f.val,px,py);c.globalAlpha=1;
    } else if(f.type==='flash'){
      const px=f.x*TILE+TILE/2,py=f.y*TILE+TILE/2;
      c.globalAlpha=(1-age)*0.7;c.fillStyle=f.color;c.beginPath();c.arc(px,py,10+age*20,0,7);c.fill();c.globalAlpha=1;
    } else if(f.type==='muzzle'){
      const px=f.x*TILE+TILE/2,py=f.y*TILE+TILE/2;
      c.globalAlpha=(1-age)*0.9;c.fillStyle='#ffd23a';c.beginPath();c.arc(px,py,6+age*8,0,7);c.fill();c.globalAlpha=1;
    } else if(f.type==='trace'){
      c.globalAlpha=(1-age)*0.6;c.strokeStyle='#ffd23a';c.lineWidth=2;
      c.beginPath();c.moveTo(f.x0*TILE+TILE/2,f.y0*TILE+TILE/2);c.lineTo(f.x1*TILE+TILE/2,f.y1*TILE+TILE/2);c.stroke();c.globalAlpha=1;
    } else if(f.type==='death'){
      const px=f.x*TILE+TILE/2,py=f.y*TILE+TILE/2;
      c.globalAlpha=(1-age)*0.8;c.fillStyle='#888';
      for(let i=0;i<6;i++){const a=i/6*6.28;c.beginPath();c.arc(px+Math.cos(a)*age*20,py+Math.sin(a)*age*20,4*(1-age),0,7);c.fill();}
      c.globalAlpha=1;
    }
  });
  c.restore(); // shake
  // Hover-Info
  if(C.hover&&C.hover.x!==undefined){
    const hx=C.hover.x,hy=C.hover.y;
    if(inB(hx,hy)&&visibleCombatUnit({x:hx,y:hy})){
      const hu=unitAt(hx,hy);
      if(hu){
        const sx=(hx-C.cameraX)*TILE,sy=(hy-C.cameraY)*TILE;
        const bx=Math.min(sx+TILE+4,W-150),by=Math.max(40,sy-10);
        c.fillStyle='rgba(6,10,16,0.92)';c.fillRect(bx,by,140,52);
        c.strokeStyle='#4fc3f7';c.lineWidth=1;c.strokeRect(bx,by,140,52);
        c.fillStyle=hu.side==='player'?'#4ade80':hu.side==='neutral'?'#ffe493':'#f87171';c.font='bold 11px monospace';c.textAlign='left';
        c.fillText(hu.name,bx+6,by+15);
        c.fillStyle='#d6e0ec';c.font='10px monospace';
        c.fillText(I18N.T('game.dyn.combat.hover_stats',[hu.hp,hu.maxHp,hu.move]),bx+6,by+29);
        const w=WEAPONS[hu.weapon];
        if(w)c.fillText(`${w.name} ${w.min}–${w.max} (R.${w.range})`,bx+6,by+43);
      }else{
        const tile=C.map[idx(hx,hy)],coverName=tile.t===2?I18N.T('game.dyn.combat.cover_heavy'):tile.t===1?I18N.T('game.dyn.combat.cover_light'):tile.t===6?I18N.T('game.dyn.combat.cover_rubble'):null;
        if(coverName){
          const sx=(hx-C.cameraX)*TILE,sy=(hy-C.cameraY)*TILE,bx=Math.min(sx+TILE+4,W-170),by=Math.max(40,sy-10);
          c.fillStyle='rgba(6,10,16,0.92)';c.fillRect(bx,by,160,36);
          c.strokeStyle='#ffd166';c.lineWidth=1;c.strokeRect(bx,by,160,36);
          c.fillStyle='#ffd166';c.font='bold 10px monospace';c.textAlign='left';c.fillText(coverName,bx+6,by+14);
          c.fillStyle='#d6e0ec';c.font='9px monospace';c.fillText(`${tile.hp||0} STRUKTUR · SCHIESSBAR`,bx+6,by+28);
        }
      }
    }
    c.fillStyle='rgba(4,10,17,.82)';c.fillRect(8,H-27,480,20);
    c.strokeStyle='rgba(122,157,179,.45)';c.strokeRect(8,H-27,480,20);
    c.fillStyle='#b9d0de';c.font='10px monospace';c.textAlign='left';
    c.fillText(`MAP ${C.cameraX+1}-${Math.min(GW,C.cameraX+VIEW_W)}/${GW} × ${C.cameraY+1}-${Math.min(GH,C.cameraY+VIEW_H)}/${GH} · 🔍 ${Math.round(z2d*100)}% · WASD / V`,15,H-13);
  }
  if(typeof drawCombatAtmosphere==='function')drawCombatAtmosphere(c,W,H,(typeof performance!=='undefined')?performance.now():0);
  if(typeof drawIsoHudOverlay==='function')drawIsoHudOverlay(c,W,H,'2D TOP-DOWN');
  } // end 2D topdown fallback
  // HUD (oben) — v0.53: Safe-Inset, damit Vollbild (F11) die Zeile nicht am Rand abschneidet
  const HUD_INSET=10;
  c.fillStyle='rgba(6,10,16,0.9)';c.fillRect(HUD_INSET,HUD_INSET,W-HUD_INSET*2,32);
  c.strokeStyle='#243248';c.lineWidth=1;c.strokeRect(HUD_INSET,HUD_INSET,W-HUD_INSET*2,32);
  c.fillStyle='#e8b040';c.font='bold 13px monospace';c.textAlign='left';
  const phase=C.phase==='player'?I18N.T('game.dyn.combat.phase_player'):I18N.T('game.dyn.combat.phase_enemy');
  const goal=C.objective.type==='survive'?I18N.T('game.dyn.combat.hold_rounds',[C.objective.rounds]):
   C.objective.type==='contact'?(C.contactComplete?I18N.T('game.dyn.combat.obj_contact_done'):I18N.T('game.dyn.combat.obj_contact_todo')):I18N.T('game.dyn.combat.obj_kill');
  c.fillText(`Runde ${C.round}  ·  ${phase}  ·  🎯 ${goal}`,HUD_INSET+10,HUD_INSET+19);
  const g=gateReady();
  c.fillStyle=(g.at===g.total&&g.total>0)?'#4ade80':'#8a9ab0';c.font='bold 12px monospace';c.textAlign='right';
  c.fillText(C.mission.peaceful?I18N.T('game.dyn.combat.obj_peaceful',[C.contactComplete?I18N.T('game.dyn.cui.contact_done'):I18N.T('game.dyn.combat.obj_open')]):I18N.T('game.dyn.combat.obj_gate',[g.at,g.total]),W-HUD_INSET-12,HUD_INSET+19);
  c.textAlign='left';
  // Ersthinweis
  if(C.firstHint&&!C.result){
    c.fillStyle='rgba(6,10,16,0.94)';c.fillRect(W/2-280,H-96,560,74);
    c.strokeStyle='#4fc3f7';c.lineWidth=2;c.strokeRect(W/2-280,H-96,560,74);
    c.fillStyle='#4fc3f7';c.font='bold 14px monospace';c.textAlign='center';
    c.fillText(I18N.T('game.dyn.combat.how_title'),W/2,H-74);
    c.fillStyle='#d6e0ec';c.font='12px monospace';
    c.fillText(I18N.T('game.dyn.combat.how_line'),W/2,H-52);
    c.fillStyle='#8a9ab0';c.font='10px monospace';
    c.fillText(I18N.T('game.dyn.combat.how_note'),W/2,H-32);
  }
  if(C.tutorial&&!C.result){
    const steps=[
      [I18N.T('game.dyn.combat.tut1'),I18N.T('game.dyn.combat.tut1d')],
      [I18N.T('game.dyn.combat.tut2'),I18N.T('game.dyn.combat.tut2d')],
      [I18N.T('game.dyn.combat.tut3'),I18N.T('game.dyn.combat.tut3d')],
      [I18N.T('game.dyn.combat.tut4'),I18N.T('game.dyn.combat.tut4d')],
      [I18N.T('game.dyn.combat.tut5'),I18N.T('game.dyn.combat.tut5d')],
    ];
    const [title,text]=steps[Math.min(C.tutorial.step,steps.length-1)];
    const tw=580,th=66,tx=(W-tw)/2,ty=H-100;
    c.fillStyle='rgba(5,10,18,.94)';c.fillRect(tx,ty,tw,th);
    c.strokeStyle='#e8b040';c.lineWidth=2;c.strokeRect(tx,ty,tw,th);
    c.fillStyle='#e8b040';c.font='bold 13px monospace';c.textAlign='center';
    c.fillText(I18N.T('game.dyn.combat.tutorial_head',[title]),W/2,ty+22);
    c.fillStyle='#d6e0ec';c.font='12px monospace';
    c.fillText(text,W/2,ty+46);
  }
  // Ergebnis
  if(C.result){
    c.fillStyle='rgba(0,0,0,0.6)';c.fillRect(0,0,W,H);
    c.fillStyle=C.result==='victory'?'#4ade80':'#ef4444';c.font='bold 36px monospace';c.textAlign='center';
    const tealcJoins=C.mission&&C.mission.tutorial&&C.result==='victory';
    const peacefulContact=C.mission&&C.mission.peaceful&&C.result==='victory';
    const rt=peacefulContact?'🤝 ERSTKONTAKT HERGESTELLT':tealcJoins?'TEAL’C WECHSELT DIE SEITEN':
      ({victory:I18N.T('game.dyn.combat.res_victory'),defeat:I18N.T('game.dyn.combat.res_defeat'),extracted:I18N.T('game.dyn.combat.res_extract')}[C.result]||C.result);
    c.fillText(rt,W/2,tealcJoins?H/2-40:H/2);
    if(tealcJoins&&S.roster[3])drawSoldier(c,W/2,H/2+105,1.25,S.roster[3],0,1);
    c.fillStyle='#d6e0ec';c.font='14px monospace';
    c.fillText(peacefulContact?I18N.T('game.dyn.combat.res_contact'):tealcJoins?I18N.T('game.dyn.combat.res_tealc'):I18N.T('game.dyn.combat.res_click'),W/2,tealcJoins?H/2+145:H/2+30);
  }
  drawCombatMinimap();
}
