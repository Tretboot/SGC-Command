
function toggleCombatAudio(){
  if(typeof SFX!=='undefined'){
    if(typeof SFX.toggle==='function') SFX.toggle();
    else if(typeof SFX.toggleMute==='function') SFX.toggleMute();
    else SFX.muted = !SFX.muted;
    if(typeof B!=='undefined'&&B.ambienceCtrl&&typeof B.ambienceCtrl.mute==='function') B.ambienceCtrl.mute(!!SFX.muted);
    if(typeof renderCombatUI==='function')renderCombatUI(true);
    const cbBtn = document.getElementById('combat-mute-btn');
    if(cbBtn) cbBtn.textContent = SFX.muted ? '🔇' : '🔊';
  }
}
window.toggleCombatAudio = toggleCombatAudio;
'use strict';
// ===================== SGC COMMAND v2 – UI =====================
// Jagged-Alliance-Style: Bottom-Panel mit Unit-Info, Aktionen, Gate-Timer, Log.
// Inkl. Isometrischer Voxel-Steuerung, ASCII-3D Umschaltung, Offworld-Bau,
// Strudel Core Sound-Engine, Arsenal/Crafting & Hammonds Klemmbrett.

const $=id=>document.getElementById(id);
const UI={tab:'base',menuOpen:false};
const RES_ICON={ore:'⛏',tech:'⚙',medicine:'✚',food:'🍞'};
const RES_DE={ore:'Erz',tech:'Tech',medicine:'Medizin',food:'Nahrung'};
const TYPE_DE={hostile:'feindlich',neutral:'neutral',allied:'verbündet',empty:'unbewohnt',base:'Basis',space:'Orbit'};
const ENEMY_DE={jaffa:'Jaffa',veteran:'Veteran',elite:'Elite',goauld:"Goa'uld",repl:'Replikant',drone:'Drone',queen:'Königin'};
// i18n (v0.30 R3): Sprach-sensible Datenauswahl — DE = Originalfeld, nicht-DE = *En-Feld
const isEn=()=>typeof I18N!=='undefined'&&I18N.lang!=='de';
const L_=(o,f)=>(!o)?'':(isEn()&&o[f+'En'])?o[f+'En']:o[f];
const RES_EN={ore:'Ore',tech:'Tech',medicine:'Medicine',food:'Food'};
const TYPE_EN={hostile:'hostile',neutral:'neutral',allied:'allied',empty:'uninhabited',base:'Base',space:'Orbit'};
const ENEMY_EN={jaffa:'Jaffa',veteran:'Veteran',elite:'Elite',goauld:"Goa'uld",repl:'Replicator',drone:'Drone',queen:'Queen'};
const clsName=c=>(isEn()?(CLASS_EN[c]||CLASS_DE[c]):CLASS_DE[c])||c;
let GATE_STATE=null;
let combatPanDrag=null;
// sfx() kommt aus combat.js (global) – hier NICHT erneut deklarieren!
const _wCache={};
function weaponSprite(type){
 if(!type||typeof drawWeapon!=='function')return '';
 if(!_wCache[type]){
  const cv=document.createElement('canvas');cv.width=48;cv.height=24;
  drawWeapon(cv.getContext('2d'),type,8,4,1);
  _wCache[type]=cv.toDataURL();
 }
 return _wCache[type];
}

function toast(msg){if(!msg)return;const t=$('toast');if(!t)return;t.textContent=msg;t.className='show';clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',2600);}
function act(r){if(r&&r.msg)toast(r.msg);save();renderAll();}
function bar(v,col){return `<span class="bar"><i style="width:${Math.max(0,Math.min(100,v))}%;background:${col}"></i></span>`;}
function pic(m,cls){return `<img class="${cls||'pt'}" src="${portrait(m)}" title="${m.name}">`;}
// v0.62 (N22): Raum-Klick-Motiv (SFX.roomMotif) — weicher Department-Sound statt Standard-Click
function roomMotifN22(t){try{if(typeof SFX!=='undefined'&&SFX.roomMotif)SFX.roomMotif(t);}catch(e){/* noop */}}
function setTab(t){UI.tab=t;sfx('click');
 document.querySelectorAll('.pane').forEach(p=>p.style.display=p.id==='pane-'+t?'block':'none');
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
 if(typeof SFX!=='undefined'&&!C.active){
  if(t==='map'){
   SFX.music('map'); // Sternenkarte: Remix 3
  }else if(t==='base'||t==='roster'||t==='log'||t==='medbay'){
   SFX.music('base'); // Basis: Remix 1
  }else if(t==='colonies'){
   SFX.music('planet');
  }
 }
 renderAll();}

// ===================== Pause-Menü (Escape) =====================
function showMenu(){if(UI.menuOpen)return;UI.menuOpen=true;$('menu').style.display='flex';
 const sel=$('menu-diff');if(sel)sel.value=S.difficulty||'easy';
 const gfxSel=$('menu-gfx');if(gfxSel)gfxSel.value=S.gfxMode||'webgl3d';
 const cmdSel=$('menu-cmd');if(cmdSel)cmdSel.value=S.commander||'hammond';
 sfx('click');}
function hideMenu(){UI.menuOpen=false;$('menu').style.display='none';}
function toggleMenu(){if(UI.menuOpen)hideMenu();else showMenu();}
function replayOpeningCinematic(){
 hideMenu();
 startOpeningCinematic(()=>{
  S.introSeen=true;save();
  if(!S.pilotBriefingSeen&&!S.done.includes('1-1')&&S.day===1)showPilotOpening();
 });
}

// ===================== Hammonds Klemmbrett & Büro (ROADMAP §1.5.2) =====================
function showClipboardModal(){
 hideMenu();
 const m=$('modal');if(!m)return;
 const cmd=(typeof COMMANDERS!=='undefined'&&COMMANDERS[S.commander])||COMMANDERS.hammond;
 const rec=S.roster.filter(p=>p.recruited&&!p.dead);
 let h=`<div class="mbox clipboard-box">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e8b040;padding-bottom:8px">
   <div>
    <h3 style="margin:0;color:#e8b040">${I18N.T('game.dyn.clip.title')}</h3>
    <small>${I18N.T('game.dyn.clip.commander')} <b style="color:${cmd.color}">${cmd.name}</b> (${L_(cmd,'title')}) · ${I18N.T('game.dyn.clip.bonus')} ${L_(cmd,'bonus')}</small>
   </div>
   <select onchange="act(setCommander(this.value));if(typeof SFX!=='undefined'&&SFX.playTrack)SFX.playTrack('theme_promotion');toast(I18N.T('game.dyn.toast.promoted'));showClipboardModal()" style="background:#0f1622;border-color:#e8b040">
    ${Object.values(COMMANDERS).map(c=>`<option value="${c.id}" ${S.commander===c.id?'selected':''}>🎖 ${c.name}</option>`).join('')}
   </select>
  </div>
  <div class="mbody">
   <div style="background:#101824;border-left:3px solid ${cmd.color};padding:8px 12px;margin:6px 0;font-style:italic;color:#cbd8e4">${cmd.quote}</div>
   ${(S.memorial&&S.memorial.length)?`
    <div style="background:#1c0b13;border:1px solid #e11d48;border-radius:4px;padding:8px 12px;margin:6px 0;display:flex;justify-content:space-between;align-items:center">
      <div>
        <b style="color:#fda4af">${I18N.T('game.dyn.clip.memorial')}</b>
        <span style="color:#fecdd3;margin-left:6px">${S.memorial.join(', ')}</span>
      </div>
      <button class="winamp-btn" style="background:#4c0519;border-color:#f43f5e;color:#fff;padding:4px 8px;font-size:11px" onclick="if(typeof SFX!=='undefined'&&SFX.playTrack)SFX.playTrack('theme_funeral');toast(I18N.T('game.dyn.toast.funeral'))">${I18N.T('game.dyn.btn.funeral_music')}</button>
    </div>
   `:''}
   <h4>${I18N.T('game.dyn.clip.teams')}</h4>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px;margin-bottom:8px">
    ${Object.entries(SG_TEAMS).map(([tid,tinfo])=>{
     const members=rec.filter(p=>(p.team||(p.sg1?'sg1':'sg2'))===tid);
     return `<div class="item" style="border-color:${tinfo.color}"><b style="color:${tinfo.color}">${tinfo.name}</b> <small>${L_(tinfo,'role')}</small><br><small>${members.map(p=>p.name.split(' ')[0]).join(', ')||I18N.T('game.dyn.clip.none')}</small></div>`;
    }).join('')}
   </div>
   <h4>${I18N.T('game.dyn.clip.overview',[rec.length])}</h4>
   <table class="clipboard-table">
    <thead><tr><th>${I18N.T('game.dyn.clip.th.name')}</th><th>${I18N.T('game.dyn.clip.th.class')}</th><th>${I18N.T('game.dyn.clip.th.team')}</th><th>${I18N.T('game.dyn.clip.th.station')}</th><th>${I18N.T('game.dyn.clip.th.status')}</th><th>${I18N.T('game.dyn.clip.th.equip')}</th></tr></thead>
    <tbody>
     ${rec.map(p=>{
      const rm=p.room>=0&&S.base.rooms[p.room]?L_(ROOMS[S.base.rooms[p.room].type],'name'):I18N.T('game.dyn.standby');
      const w=WEAPONS[p.weapon]?L_(WEAPONS[p.weapon],'name'):p.weapon;
      const ar=ARMORS[p.armor||'light']?L_(ARMORS[p.armor||'light'],'name'):I18N.T('game.dyn.cui.light');
      const sp=p.special&&SPECIALS[p.special]?SPECIALS[p.special].icon+' '+L_(SPECIALS[p.special],'name'):'–';
      const curTeam=p.team||(p.sg1?'sg1':'sg2');
      return `<tr>
       <td><b>${p.name}</b> <small>Lv.${p.lvl}</small></td>
       <td>${clsName(p.cls)}</td>
       <td><select onchange="act(assignTeam(${p.id},this.value));showClipboardModal()">${Object.entries(SG_TEAMS).map(([tid,ti])=>`<option value="${tid}" ${curTeam===tid?'selected':''}>${ti.name}</option>`).join('')}</select></td>
       <td><select onchange="act(assignRoom(${p.id},parseInt(this.value)));showClipboardModal()"><option value="-1" ${p.room<0?'selected':''}>${I18N.T('game.dyn.standby')}</option>${Object.values(S.base.rooms).map(r=>`<option value="${r.id}" ${p.room===r.id?'selected':''}>${L_(ROOMS[r.type],'name')}</option>`).join('')}</select></td>
       <td>❤ ${p.hp}/${p.maxHp} · 💤 ${p.fatigue}%</td>
       <td><small>🔫 ${w} · 🛡 ${ar} · ${sp}</small></td>
      </tr>`;
     }).join('')}
    </tbody>
   </table>
  </div>
  <div style="display:flex;justify-content:space-between;gap:8px">
   ${S.roster[12]&&S.roster[12].recruited?`<button ${S.sandUsed?'disabled':''} onclick="act(sandwich());showClipboardModal()">${I18N.T('game.dyn.btn.sandwich_clip')}</button>`:'<span></span>'}
   <button onclick="$('modal').style.display='none'">${I18N.T('game.dyn.btn.close_clip')}</button>
  </div>
 </div>`;
 m.style.display='flex';
 m.innerHTML=h;
}

// ===================== SGC Waffenkammer, Werkstatt & Lager (Ebene 15/16 & 4) =====================
let _armoryModalTab='workshop';
let _armoryModalRaf=null;

function drawArmoryModalCanvas(cv,roomType){
 if(!cv)return;
 const c=cv.getContext('2d'),W=cv.width,H=cv.height;
 const now=performance.now();
 const wallGrad=c.createLinearGradient(0,0,0,H);
 wallGrad.addColorStop(0,'#0f1926');wallGrad.addColorStop(0.66,'#172434');wallGrad.addColorStop(0.67,'#1e293b');wallGrad.addColorStop(1,'#0b111a');
 c.fillStyle=wallGrad;c.fillRect(0,0,W,H);
 // Blast door ribs & floor perspective grid
 c.strokeStyle='rgba(56,189,248,0.12)';c.lineWidth=1;
 for(let gx=20;gx<W;gx+=45){
  c.beginPath();c.moveTo(gx,18);c.lineTo(gx,H*0.66);c.lineTo(gx+(gx-W/2)*0.35,H);c.stroke();
 }
 c.fillStyle='#eab308';
 for(let hx=0;hx<W;hx+=24){c.fillRect(hx,H*0.66-2,12,2);}

 if(roomType==='workshop'){
  // Left: Naquadah Plasma Forge & Anvil with live welding sparks
  c.fillStyle='#1e293b';c.fillRect(28,28,150,66);c.strokeStyle='#f59e0b';c.lineWidth=1.5;c.strokeRect(28,28,150,66);
  const pulse=0.5+0.5*Math.sin(now/110);
  const fg=c.createRadialGradient(103,62,4,103,62,38);
  fg.addColorStop(0,'#fff');fg.addColorStop(0.35,'#fde047');fg.addColorStop(0.75,'#ea580c');fg.addColorStop(1,'rgba(234,88,12,0)');
  c.fillStyle=fg;c.fillRect(42,36,122,48);
  c.fillStyle='#334155';c.fillRect(68,68,70,22); // Heavy Naquadah Anvil
  for(let s=0;s<6;s++){
   const ang=(now/90+s*1.05)%(Math.PI*2),dist=8+((now/18+s*11)%26);
   c.fillStyle=s%2===0?'#fef08a':'#fb923c';
   c.fillRect(103+Math.cos(ang)*dist,60-Math.abs(Math.sin(ang))*dist*0.7,2.5,2.5);
  }
  // Center: Precision Weapon & Armor CNC Workbench with Holographic Blueprint
  c.fillStyle='#0f172a';c.fillRect(210,30,220,38);c.strokeStyle='#38bdf8';c.strokeRect(210,30,220,38);
  c.fillStyle='rgba(56,189,248,0.18)';c.fillRect(214,34,212,30);
  if(typeof drawWeapon==='function'){
   drawWeapon(c,'rifle',245,42,1.3);
   drawWeapon(c,'zat',320,42,1.3);
   drawWeapon(c,'staff',380,42,1.3);
  }
  c.fillStyle='#334155';c.fillRect(202,70,236,26);c.strokeStyle='#64748b';c.strokeRect(202,70,236,26);
  // Right: MALP Telemetry Chassis & Diagnostic Rack
  c.fillStyle='#1e293b';c.fillRect(468,34,180,60);c.strokeStyle='#64748b';c.strokeRect(468,34,180,60);
  c.fillStyle='#475569';c.fillRect(495,62,88,18);
  [508,538,568].forEach(wx=>{c.fillStyle='#0f172a';c.beginPath();c.arc(wx,84,8,0,Math.PI*2);c.fill();c.strokeStyle='#94a3b8';c.stroke();});
  c.strokeStyle='#38bdf8';c.beginPath();c.moveTo(555,62);c.lineTo(555,42);c.lineTo(575,46);c.stroke();
 }else if(roomType==='armory'){
  // Illuminated SGC Weapon Vaults (P90, M16, Shotgun, Zat'nik'tel, Jaffa Staff)
  const vaults=[
   {x:26,title:'NATO / P90 & M16',col:'#38bdf8',w1:'rifle',w2:'shotgun'},
   {x:186,title:"ALIEN / ZAT & STAFF",col:'#a855f7',w1:'zat',w2:'staff'},
   {x:346,title:'SPEZIAL & GRANATEN',col:'#22c55e',w1:'pistol',w2:'rifle'}
  ];
  vaults.forEach(v=>{
   c.fillStyle='#09121e';c.fillRect(v.x,26,142,68);
   c.strokeStyle=v.col;c.lineWidth=1.5;c.strokeRect(v.x,26,142,68);
   c.fillStyle=v.col+'22';c.fillRect(v.x+3,29,136,14);
   c.fillStyle=v.col;c.font='bold 8.5px monospace';c.textAlign='center';c.fillText(v.title,v.x+71,39);
   if(typeof drawWeapon==='function'){
    drawWeapon(c,v.w1,v.x+25,50,1.25);
    drawWeapon(c,v.w2,v.x+82,50,1.25);
   }
   c.fillStyle='#eab308';c.fillRect(v.x+16,78,46,5);c.fillRect(v.x+78,78,46,5);
  });
  // Right: Composite & Heavy Naquadah Armor Stands
  [516,574,628].forEach((ax,i)=>{
   const col=i===0?'#60a5fa':i===1?'#38bdf8':'#f59e0b';
   c.fillStyle='#1e293b';c.fillRect(ax-18,30,36,64);c.strokeStyle=col;c.strokeRect(ax-18,30,36,64);
   c.fillStyle=col;c.fillRect(ax-10,42,20,24);
   c.fillStyle='#0f172a';c.fillRect(ax-6,46,12,8);
   c.fillStyle='#64748b';c.fillRect(ax-3,66,6,22);
  });
 }else{
  // Storage (Hauptlager Ebene 4): High-Bay Shelving, Overhead Gantry Crane & Resource Pallets
  c.strokeStyle='#eab308';c.lineWidth=2.5;c.beginPath();c.moveTo(16,24);c.lineTo(W-16,24);c.stroke();
  const craneX=120+Math.sin(now/900)*90;
  c.fillStyle='#eab308';c.fillRect(craneX-16,20,32,8);
  c.strokeStyle='#94a3b8';c.lineWidth=1.5;c.beginPath();c.moveTo(craneX,28);c.lineTo(craneX,46);c.stroke();
  c.fillStyle='#d97706';c.fillRect(craneX-12,46,24,14);c.strokeStyle='#fef08a';c.strokeRect(craneX-12,46,24,14);
  const bays=[
   {x:28,lbl:'SEKTOR A · NAQUADAH-ERZ',col:'#f59e0b',c1:'#b45309',c2:'#d97706'},
   {x:246,lbl:'SEKTOR B · ANTIKER-TECH',col:'#38bdf8',c1:'#0369a1',c2:'#0284c7'},
   {x:464,lbl:'SEKTOR C · MEDIZIN & RATIONEN',col:'#4ade80',c1:'#15803d',c2:'#dc2626'}
  ];
  bays.forEach(b=>{
   c.fillStyle='#0f172a';c.fillRect(b.x,32,188,62);c.strokeStyle='#475569';c.lineWidth=1.5;c.strokeRect(b.x,32,188,62);
   c.fillStyle='#334155';c.fillRect(b.x+2,62,184,3);
   c.fillStyle=b.col;c.font='bold 8px monospace';c.textAlign='left';c.fillText(b.lbl,b.x+8,43);
   for(let cx=b.x+10;cx<b.x+170;cx+=42){
    c.fillStyle=b.c1;c.fillRect(cx,47,34,14);c.strokeStyle=b.col;c.lineWidth=0.8;c.strokeRect(cx,47,34,14);
    c.fillStyle=b.c2;c.fillRect(cx,67,34,22);c.strokeStyle=b.col;c.strokeRect(cx,67,34,22);
   }
  });
 }

 // Draw SGC Quartermaster / Engineers walking in foreground
 const crew=(S&&S.roster)?S.roster.filter(m=>m.recruited&&!m.dead).slice(0,4):[];
 crew.forEach((m,idx)=>{
  const px=95+idx*165+Math.sin(now/650+idx*1.7)*14;
  const py=H-10;
  if(typeof drawSoldier==='function')drawSoldier(c,px,py,0.62,m,now/140+idx,1);
  c.fillStyle='rgba(5,10,18,0.85)';c.fillRect(px-34,py-2,68,11);
  c.fillStyle='#7dd3fc';c.font='bold 8px monospace';c.textAlign='center';
  c.fillText(m.name.split(' ').pop(),px,py+6);
 });

 c.fillStyle='rgba(5,10,18,0.88)';c.fillRect(0,0,W,18);
 c.fillStyle='#e8b040';c.font='bold 10px monospace';c.textAlign='left';
 const titles={
  workshop:isEn()?'🛠 LEVEL 16 · NAQUADAH FORGE & ENGINEERING WORKSHOP':'🛠 EBENE 16 · NAQUADAH-SCHMIEDE & TECHNIK-WERKSTATT',
  armory:isEn()?'🔫 LEVEL 15/16 · SGC ARMORY & QUARTERMASTER VAULT':'🔫 EBENE 15/16 · SGC WAFFENKAMMER & QUARTIERMEISTER-ARSENAL',
  storage:isEn()?'📦 LEVEL 4 · SGC LOGISTICS & RESOURCE DEPOT':'📦 EBENE 4 · SGC HAUPTLAGER & RESSOURCEN-DEPOT'
 };
 c.fillText(titles[roomType]||titles.workshop,10,13);
}

function closeArmoryModal(){
 if(_armoryModalRaf){cancelAnimationFrame(_armoryModalRaf);_armoryModalRaf=null;}
 if($('modal'))$('modal').style.display='none';
}

let _armoryFilter = 'all';
function setArmoryFilter(f){ _armoryFilter = f || 'all'; showArmoryModal(_armoryModalTab); }
if(typeof window!=='undefined') window.setArmoryFilter = setArmoryFilter;

function showArmoryModal(tab){
 hideMenu();
 if(tab&&['workshop','armory','storage'].includes(tab))_armoryModalTab=tab;
 const m=$('modal');if(!m)return;
 if(!S.inventory)S.inventory=defaultInventory();
 if(!S.inventory.specials)S.inventory.specials=S.inventory.special;
 const en=isEn();
 const rec=S.roster.filter(p=>p.recruited&&!p.dead);
 const rangedKeys=['pistol','mp5','p90','m16','sniper','mg','shotgun','zat','staff','staffLong','kullDisruptor','karaKesh','asgardPulse','rifle','hammer'].filter(k=>WEAPONS[k]);

 const wStock=Object.entries(WEAPONS).filter(([k,v])=>v.cost).map(([k,v])=>{
  const cnt=(S.inventory.weapons&&S.inventory.weapons[k])||0;
  const unlim=['pistol','rifle'].includes(k);
  return `<div style="background:#0b1320;border:1px solid #1e293b;border-radius:4px;padding:6px 8px;display:flex;justify-content:space-between;align-items:center">
   <span>🔫 <b>${L_(v,'name')}</b> <small style="color:#64748b">(${v.min}–${v.max}, R.${v.range})</small></span>
   <span class="tag" style="background:${cnt>0||unlim?'#064e3b':'#1e293b'};color:${cnt>0||unlim?'#4ade80':'#94a3b8'}">${unlim?'Std + '+cnt:cnt+'×'}</span>
  </div>`;
 }).join('');

 const aStock=Object.entries(ARMORS).map(([k,v])=>{
  const cnt=(S.inventory.armor&&S.inventory.armor[k])||0;
  return `<div style="background:#0b1320;border:1px solid #1e293b;border-radius:4px;padding:6px 8px;display:flex;justify-content:space-between;align-items:center">
   <span>🛡 <b>${L_(v,'name')}</b> <small style="color:#64748b">(${L_(v,'desc')})</small></span>
   <span class="tag" style="background:${cnt>0||k==='light'?'#064e3b':'#1e293b'};color:${cnt>0||k==='light'?'#4ade80':'#94a3b8'}">${k==='light'?'Std + '+cnt:cnt+'×'}</span>
  </div>`;
 }).join('');

 const sStock=Object.entries(SPECIALS).map(([k,v])=>{
  const cnt=(S.inventory.specials&&S.inventory.specials[k])||0;
  return `<div style="background:#0b1320;border:1px solid #1e293b;border-radius:4px;padding:6px 8px;display:flex;justify-content:space-between;align-items:center">
   <span>${v.icon} <b>${L_(v,'name')}</b> <small style="color:#64748b">(${L_(v,'desc')})</small></span>
   <span class="tag" style="background:${cnt>0?'#064e3b':'#1e293b'};color:${cnt>0?'#4ade80':'#94a3b8'}">${cnt}×</span>
  </div>`;
 }).join('');

 const filteredRecipes = Object.entries(RECIPES).filter(([k,rc])=>{
  const locked=!isRecipeOpen(rc);
  const canAfford=!locked&&Object.entries(rc.cost).every(([rk,rv])=>(S.res[rk]||0)>=rv);
  if(_armoryFilter==='weapons') return rc.cat==='weapons';
  if(_armoryFilter==='armor') return rc.cat==='armor';
  if(_armoryFilter==='specials') return rc.cat==='specials'||rc.cat==='special';
  if(_armoryFilter==='ready') return canAfford;
  return true;
 });

 const recipeCards=filteredRecipes.map(([k,rc])=>{
  const invCat = rc.cat==='special'?'specials':rc.cat;
  const equipSlot = rc.cat==='weapons'?'weapon':rc.cat==='armor'?'armor':'special';
  const count=(S.inventory[invCat]&&S.inventory[invCat][rc.item])||0;
  const locked=!isRecipeOpen(rc);
  const canAfford=!locked&&Object.entries(rc.cost).every(([rk,rv])=>(S.res[rk]||0)>=rv);
  const tbl=rc.cat==='weapons'?WEAPONS:rc.cat==='armor'?ARMORS:SPECIALS;
  const spec=tbl&&tbl[rc.item];
  const statDesc=spec?(rc.cat==='weapons'?`⚔ ${spec.min}–${spec.max} DMG · 🎯 ${spec.hit||75}% · 📏 R.${spec.range}${spec.ignoreCover?' · Ignoriert Deckung':''}`:L_(spec,'desc')):'';
  const costPills=Object.entries(rc.cost).map(([rk,rv])=>{
   const have=Math.floor(S.res[rk]||0), ok=have>=rv;
   return `<span class="tag" style="background:${ok?'#064e3b':'#450a0a'};color:${ok?'#86efac':'#fca5a5'};border:1px solid ${ok?'#16a34a':'#b91c1c'}">${RES_ICON[rk]} ${rv} <small>(${have})</small></span>`;
  }).join(' ');
  const reqTech = locked && typeof getTech==='function' ? getTech(rc.req) : null;
  const catLabel = rc.cat==='weapons'?'🔫 Waffe':rc.cat==='armor'?'🛡 Rüstung':'✚ Taktik';
  return `<div style="background:#0b1320;border:1px solid ${locked?'#334155':canAfford?'#22c55e':'#334155'};border-left:3px solid ${locked?'#64748b':canAfford?'#22c55e':'#f59e0b'};border-radius:6px;padding:9px 10px;display:flex;flex-direction:column;justify-content:space-between;gap:7px">
   <div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
     <b style="color:${locked?'#94a3b8':'#f8fafc'};font-size:13px">${L_(rc,'name')}</b>
     <span class="tag" style="background:${count>0?'#064e3b':'#162436'};color:${count>0?'#4ade80':'#94a3b8'}">${en?'Stock':'Lager'}: ${count}×</span>
    </div>
    <div style="font-size:10.5px;color:#38bdf8;margin-top:2px">${catLabel} · <span style="color:#cbd5e1">${statDesc}</span></div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px">${costPills}</div>
   </div>
   <div style="display:flex;gap:6px;align-items:center;border-top:1px solid #1e293b;padding-top:7px;flex-wrap:wrap">
    ${locked?`
     <button class="winamp-btn" style="flex:1;padding:5px 8px;background:#0c4a6e;border-color:#38bdf8;color:#e0f2fe;font-size:11px" onclick="closeArmoryModal();showResearchModal()">🔬 ${en?'Unlock via Research':'Forschung öffnen'}: ${rc.req?(reqTech?reqTech.name:rc.req):I18N.T('game.dyn.craft.mission_lock',[rc.unlockMission])}</button>
    `:`
     <button class="winamp-btn" style="flex:1;padding:5px 10px;background:${canAfford?'#166534':'#1e293b'};border-color:${canAfford?'#4ade80':'#475569'};color:${canAfford?'#fff':'#64748b'};font-size:11.5px" ${!canAfford?'disabled':''} onclick="act(craftItem('${k}'));showArmoryModal('${_armoryModalTab}')">🔨 ${canAfford?(en?'Craft Now':'Jetzt herstellen'):(en?'Need Resources':'Ressourcen fehlen')}</button>
    `}
    ${count>0?`
     <select style="font-size:11px;padding:4px 6px;background:#0f172a;border-color:#38bdf8;color:#e0f2fe;max-width:140px" onchange="if(this.value!==''){act(equipItem(parseInt(this.value),'${equipSlot}','${rc.item}'));showArmoryModal('${_armoryModalTab}');}">
      <option value="">🎖 ${en?'Equip on...':'Anlegen bei...'}</option>
      ${rec.map(p=>`<option value="${p.id}">${p.name.split(' ')[0]}</option>`).join('')}
     </select>
    `:''}
   </div>
  </div>`;
 }).join('');

 let h=`<div class="mbox" style="width:min(960px,96vw);max-height:92vh;border-color:#f59e0b;background:radial-gradient(ellipse at top,#172234,#090e17 80%)" onclick="event.stopPropagation()">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #f59e0b;padding-bottom:8px;flex-wrap:wrap;gap:8px">
   <div>
    <h3 style="margin:0;color:#fbbf24;font-size:17px">🛠 ${en?'SGC ARMORY, WORKSHOP & STORAGE DEPOT':'SGC WAFFENKAMMER, WERKSTATT & HAUPTLAGER'}</h3>
    <small style="color:#94a3b8">${en?'Master Sgt. Sylvester Siler · Craft gear and equip SG teams directly':'Master Sgt. Sylvester Siler · Ausrüstung herstellen & direkt an SG-Teams ausgeben'}</small>
   </div>
   <div style="display:flex;gap:8px;align-items:center">
    <div style="font-family:monospace;font-size:12px;background:#090d14;padding:5px 10px;border-radius:4px;border:1px solid #334155">
     ⛏ <b style="color:#fbbf24">${Math.floor(S.res.ore||0)}</b> · ⚙ <b style="color:#38bdf8">${Math.floor(S.res.tech||0)}</b> · ✚ <b style="color:#4ade80">${Math.floor(S.res.medicine||0)}</b> · 🍞 <b style="color:#a78bfa">${Math.floor(S.res.food||0)}</b>
    </div>
    <button class="winamp-btn" style="padding:5px 12px;background:#78350f;border-color:#f59e0b;color:#fff" onclick="closeArmoryModal()">✕ ${I18N.T('game.dyn.btn.close')||(en?'Close':'Schließen')}</button>
   </div>
  </div>

  <div class="mbody" style="overflow-y:auto;padding-right:4px">
   <!-- Room Switcher Tabs -->
   <div style="display:flex;gap:6px;margin:4px 0 8px">
    <button class="winamp-btn ${_armoryModalTab==='workshop'?'active':''}" style="flex:1;padding:7px;font-size:12px" onclick="showArmoryModal('workshop')">🛠 ${en?'Workshop (Level 16)':'Werkstatt (Ebene 16)'}</button>
    <button class="winamp-btn ${_armoryModalTab==='armory'?'active':''}" style="flex:1;padding:7px;font-size:12px" onclick="showArmoryModal('armory')">🔫 ${en?'Armory (Level 15/16)':'Waffenkammer (Ebene 15/16)'}</button>
    <button class="winamp-btn ${_armoryModalTab==='storage'?'active':''}" style="flex:1;padding:7px;font-size:12px" onclick="showArmoryModal('storage')">📦 ${en?'Main Storage (Level 4)':'Hauptlager (Ebene 4)'}</button>
   </div>

   <!-- Live Animated Room Graphic -->
   <div style="border:1px solid #334155;border-radius:6px;overflow:hidden;margin-bottom:10px;background:#070b12">
    <canvas id="armory-modal-cv" width="680" height="126" style="width:100%;height:auto;display:block"></canvas>
   </div>

   <!-- Section 1: Workshop Crafting with Filter Pills -->
   <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin:6px 0 8px">
    <h4 style="margin:0;color:#fbbf24;font-size:13px">🔨 ${en?'WORKSHOP FABRICATION & FORGE':'WERKSTATT-FERTIGUNG & BAUPLÄNE'} (${filteredRecipes.length})</h4>
    <div style="display:flex;gap:4px;flex-wrap:wrap">
     ${[['all','Alle'],['ready','✔ Baufertig'],['weapons','🔫 Waffen'],['armor','🛡 Rüstungen'],['specials','✚ Taktik']].map(([fk,fl])=>`<button class="winamp-btn ${_armoryFilter===fk?'active':''}" style="padding:3px 9px;font-size:11px" onclick="setArmoryFilter('${fk}')">${fl}</button>`).join('')}
    </div>
   </div>
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(285px,1fr));gap:8px;margin-bottom:14px">
    ${recipeCards || `<div style="grid-column:1/-1;color:#94a3b8;padding:12px;text-align:center;border:1px dashed #334155;border-radius:6px">${en?'No blueprints match this filter.':'Keine Baupläne für diesen Filter verfügbar.'}</div>`}
   </div>

   <!-- Section 2: Storage & Stockpile -->
   <h4 style="margin:8px 0 6px;color:#38bdf8;font-size:13px">📦 ${en?'STORAGE INVENTORY & DEPOT STOCKPILE':'LAGERBESTAND & ARSENAL-DEPOT'}</h4>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin-bottom:12px">
    <div style="background:#08101c;border:1px solid #1e293b;border-radius:6px;padding:8px">
     <div style="font-weight:bold;color:#7dd3fc;margin-bottom:6px;font-size:12px">🔫 ${en?'Weapons in Depot':'Waffen im Lager'}</div>
     <div style="display:flex;flex-direction:column;gap:4px">${wStock}</div>
    </div>
    <div style="background:#08101c;border:1px solid #1e293b;border-radius:6px;padding:8px">
     <div style="font-weight:bold;color:#7dd3fc;margin-bottom:6px;font-size:12px">🛡 ${en?'Armor in Depot':'Rüstungen im Lager'}</div>
     <div style="display:flex;flex-direction:column;gap:4px">${aStock}</div>
    </div>
    <div style="background:#08101c;border:1px solid #1e293b;border-radius:6px;padding:8px">
     <div style="font-weight:bold;color:#7dd3fc;margin-bottom:6px;font-size:12px">✚ ${en?'Tactical Specials in Depot':'Spezial-Ausrüstung im Lager'}</div>
     <div style="display:flex;flex-direction:column;gap:4px">${sStock}</div>
    </div>
   </div>

   <!-- Section 3: Quartermaster Squad Loadout -->
   <h4 style="margin:8px 0 6px;color:#4ade80;font-size:13px">🎖 ${en?'QUARTERMASTER SQUAD LOADOUT (DIRECT EQUIP)':'QUARTIERMEISTER: TRUPPEN-AUSRÜSTUNG (DIREKTVERGABE)'}</h4>
   <table class="clipboard-table" style="font-size:12px">
    <thead>
     <tr>
      <th>${I18N.T('game.dyn.clip.th.name')}</th>
      <th>${I18N.T('game.dyn.clip.th.team')}</th>
      <th>🔫 ${I18N.T('game.dyn.roster.st.weapon')}</th>
      <th>🛡 ${I18N.T('game.dyn.roster.st.armor')}</th>
      <th>✚ ${I18N.T('game.dyn.roster.st.special')}</th>
     </tr>
    </thead>
    <tbody>
     ${rec.map(p=>{
      const curTeam=p.team||(p.sg1?'sg1':'sg2');
      return `<tr>
       <td><b>${p.name}</b> <small style="color:#94a3b8">(${clsName(p.cls)} Lv.${p.lvl})</small></td>
       <td><select onchange="act(assignTeam(${p.id},this.value));showArmoryModal('${_armoryModalTab}')">${Object.entries(SG_TEAMS).map(([tid,ti])=>`<option value="${tid}" ${curTeam===tid?'selected':''}>${ti.name}</option>`).join('')}</select></td>
       <td><select onchange="act(equipItem(${p.id},'weapon',this.value));showArmoryModal('${_armoryModalTab}')">${rangedKeys.filter(k=>isWeaponOpen(k)).map(k=>{
        const cnt=(S.inventory.weapons&&S.inventory.weapons[k])||0;
        const unlim=['pistol','rifle'].includes(k);
        return `<option value="${k}" ${p.weapon===k?'selected':''}>${L_(WEAPONS[k],'name')}${unlim?'':` (${cnt})`}</option>`;
       }).join('')}</select></td>
       <td><select onchange="act(equipItem(${p.id},'armor',this.value));showArmoryModal('${_armoryModalTab}')">${Object.entries(ARMORS).filter(([ak])=>isArmorOpen(ak)).map(([ak,av])=>{
        const cnt=(S.inventory.armor&&S.inventory.armor[ak])||0;
        return `<option value="${ak}" ${(p.armor||'light')===ak?'selected':''}>${L_(av,'name')}${ak==='light'?'':` (${cnt})`}</option>`;
       }).join('')}</select></td>
       <td><select onchange="act(equipItem(${p.id},'special',this.value));showArmoryModal('${_armoryModalTab}')"><option value="" ${!p.special?'selected':''}>${I18N.T('game.dyn.roster.st.no_item')}</option>${Object.entries(SPECIALS).filter(([sk])=>isSpecialOpen(sk)).map(([sk,sv])=>{
        const cnt=(S.inventory.specials&&S.inventory.specials[sk])||0;
        return `<option value="${sk}" ${p.special===sk?'selected':''}>${sv.icon} ${L_(sv,'name')} (${cnt})</option>`;
       }).join('')}</select></td>
      </tr>`;
     }).join('')}
    </tbody>
   </table>
  </div>
 </div>`;

 m.style.display='flex';
 m.innerHTML=h;
 if(_armoryModalRaf){cancelAnimationFrame(_armoryModalRaf);_armoryModalRaf=null;}
 const animLoop=()=>{
  const cv=document.getElementById('armory-modal-cv');
  if(!cv||!$('modal')||$('modal').style.display==='none'){_armoryModalRaf=null;return;}
  drawArmoryModalCanvas(cv,_armoryModalTab);
  _armoryModalRaf=requestAnimationFrame(animLoop);
 };
 drawArmoryModalCanvas(document.getElementById('armory-modal-cv'),_armoryModalTab);
 if(typeof window!=='undefined'&&typeof requestAnimationFrame==='function'){
  _armoryModalRaf=requestAnimationFrame(animLoop);
 }
}
if(typeof window!=='undefined'){
 window.showArmoryModal=showArmoryModal;
 window.closeArmoryModal=closeArmoryModal;
}

// ===================== SGC Forschungslabor (Ebene 19) =====================
function selectResearchProject(techId, instant){
  const fn = instant && typeof completeResearchNow==='function' ? completeResearchNow : setResearch;
  if(typeof fn!=='function') return;
  const res = fn(techId);
  if(typeof act==='function') act(res);
  if(typeof sfx==='function') sfx(res&&res.ok?'click':'bad');
  showResearchModal();
}
if(typeof window!=='undefined'){
  window.selectResearchProject=selectResearchProject;
}

function showResearchModal(){
 hideMenu();
 const m=$('modal');if(!m)return;
 if(typeof ensureResearchState==='function') ensureResearchState();
 else if(!S.research) S.research={rp:0,queue:null,done:[]};
 const qTech=S.research&&S.research.queue?getTech(S.research.queue):null;
 const rp=Math.floor((S.research&&S.research.rp)||0);
 const en=isEn();
 let dailyRp=0;
 if(S.base&&S.base.rooms){
   Object.values(S.base.rooms).forEach(r=>{ if(r.type==='lab'&&typeof roomOutput==='function') dailyRp+=roomOutput(r); });
 }

 const branches=[
  {id:'g',name:I18N.T('game.dyn.branch.g')||(en?'Gate Network':'Gate-Netz'),icon:'🌀'},
  {id:'w',name:I18N.T('game.dyn.branch.w')||(en?'Weapon Tech':'Waffentechnik'),icon:'⚡'},
  {id:'s',name:I18N.T('game.dyn.branch.s')||(en?'Shields':'Schilde'),icon:'🛡'},
  {id:'a',name:I18N.T('game.dyn.branch.a')||(en?'Ancient Knowledge':'Antiker-Wissen'),icon:'🏛'}
 ];

 let h=`<div class="mbox research-box" onclick="event.stopPropagation()">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #38bdf8;padding-bottom:8px;gap:10px">
   <div>
    <h3 style="margin:0;color:#38bdf8">🔬 ${en?'SGC RESEARCH LAB & ASTROPHYSICS (LEVEL 19)':'SGC FORSCHUNGSLABOR &amp; ASTROPHYSIK (EBENE 19)'}</h3>
    <small style="color:#94a3b8">${en?'Lead: Maj. Samantha Carter & Dr. Daniel Jackson':'Leitung: Maj. Samantha Carter &amp; Dr. Daniel Jackson'} · <b style="color:#38bdf8">${rp} RP</b> · <span style="color:#4ade80">+${dailyRp} RP/${en?'day':'Tag'}</span></small>
   </div>
   <button class="winamp-btn" style="padding:5px 12px;background:#0c4a6e;border-color:#38bdf8;color:#fff" onclick="$('modal').style.display='none'">✕ ${I18N.T('game.dyn.btn.close')||(en?'Close':'Schließen')}</button>
  </div>
  <div class="mbody" style="overflow-y:auto;padding-right:4px">
   <div style="background:#0f172a;border-left:3px solid #38bdf8;padding:8px 12px;margin:6px 0;font-style:italic;color:#cbd5e1">
    ${en?'"Click any available project card below to start research. Lab staff generate RP daily and offworld missions grant bonus RP!"':'„Klicke unten auf eine verfügbare Forschungs-Karte, um das Projekt zu starten. Labor-Personal erzeugt täglich RP, und Missionen bringen Bonus-RP!“'}
   </div>

   <div style="background:#082f49;border:1px solid #0284c7;border-radius:6px;padding:10px;margin:8px 0">
    <div style="display:flex;justify-content:space-between;align-items:center">
     <b style="color:#e0f2fe">${I18N.T('game.dyn.research')}:</b>
     ${qTech?`<button class="winamp-btn" style="background:#7f1d1d;border-color:#ef4444;color:#fecaca;padding:3px 9px;font-size:11px" onclick="selectResearchProject('')">✕ ${I18N.T('game.dyn.btn.cancel')}</button>`:''}
    </div>
    ${qTech?`
     <div style="margin-top:6px">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:3px">
       <b style="color:#38bdf8">${qTech.id} · ${qTech.name}</b>
       <span>${rp} / ${qTech.cost} RP (${Math.min(100,Math.floor(rp/qTech.cost*100))}%)</span>
      </div>
      <div style="background:#0b1320;height:12px;border-radius:6px;overflow:hidden;border:1px solid #0369a1">
       <div style="background:linear-gradient(90deg,#0284c7,#38bdf8);height:100%;width:${Math.min(100,Math.floor(rp/qTech.cost*100))}%;transition:width .3s"></div>
      </div>
      <div style="font-size:12px;color:#cbd5e1;margin-top:4px">${qTech.desc}</div>
      ${(typeof TECH_LORE!=='undefined'&&TECH_LORE[qTech.id])?`<div style="margin-top:6px;display:flex;gap:8px;align-items:flex-start;background:#0b111c;border:1px solid #1e293b;border-radius:6px;padding:6px 8px"><img src="${vnPortraitData(TECH_LORE[qTech.id].sci,2)}" style="width:44px;height:44px;image-rendering:pixelated;border:1px solid #334155;border-radius:4px" alt=""><span style="font-size:11px;color:#94a3b8">„${en?TECH_LORE[qTech.id].qEn:TECH_LORE[qTech.id].q}" — <b style="color:#facc15">${TECH_LORE[qTech.id].sci}</b></span></div>`:''}
     </div>
    `:`<div style="color:#fde68a;font-size:13px;margin-top:4px">${I18N.T('game.dyn.research.none')} ${en?'Select a project below!':'Wähle unten ein Projekt aus dem Forschungsbaum!'}</div>`}
   </div>

   <div class="research-grid">
    ${branches.map(b=>{
      const bTechs=TECH.map(t=>getTech(t)).filter(t=>t&&t.branch===b.id);
      return `
       <div style="background:#071526;border:1px solid #1e293b;border-radius:6px;padding:8px">
        <h4 style="margin:0 0 8px;color:#38bdf8;border-bottom:1px solid #1e293b;padding-bottom:4px;font-size:13px">${b.icon} ${b.name}</h4>
        <div style="display:flex;flex-direction:column;gap:6px">
         ${bTechs.map(t=>{
           const done=S.research&&S.research.done&&S.research.done.includes(t.id);
           const isQueue=S.research&&S.research.queue===t.id;
           const av=techAvailable(t.id);
           const canInstant=av && rp>=t.cost;
           const preTech=t.prereq?getTech(t.prereq):null;
           let statusBadge='';
           if(done)statusBadge=`<span style="color:#4ade80;font-weight:bold;font-size:11px">✔ ${en?'Researched':'Erforscht'}</span>`;
           else if(isQueue)statusBadge=`<span style="color:#38bdf8;font-weight:bold;font-size:11px">⚙ ${en?'Active':'Aktiv'}</span>`;
           else if(canInstant)statusBadge=`<span style="color:#4ade80;font-weight:bold;font-size:11px">⚡ ${t.cost} RP</span>`;
           else if(av)statusBadge=`<span style="color:#facc15;font-size:11px">${t.cost} RP</span>`;
           else statusBadge=`<span style="color:#64748b;font-size:11px">🔒 ${preTech?preTech.id:t.prereq}</span>`;

           const clickAttr=(av||isQueue)?`onclick="selectResearchProject('${isQueue?'':t.id}')" style="cursor:pointer"`:'';
           return `
            <div class="tech-card ${done?'done':''} ${isQueue?'active':''} ${(!av&&!done)?'locked':''}" ${clickAttr}>
             <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px">
              <b style="font-size:12px;color:${done?'#4ade80':isQueue?'#38bdf8':av?'#f1f5f9':'#64748b'}">${t.id} ${t.name}</b>
              <span style="display:flex;gap:4px;align-items:center">${statusBadge}<button class="small" style="padding:1px 5px;font-size:10px" title="📄 Dossier" onclick="event.stopPropagation();showTechDossier('${t.id}')">📄</button></span>
             </div>
             <p style="font-size:11px;color:#94a3b8;margin:4px 0 6px">${t.desc}</p>
             ${done?'':`
              <button class="winamp-btn" style="width:100%;padding:5px 6px;font-size:11px;${isQueue?'background:#0369a1;color:#fff;border-color:#38bdf8':canInstant?'background:#166534;color:#dcfce7;border-color:#4ade80':av?'background:#0f2b46;color:#7dd3fc;border-color:#0284c7':'background:#1e293b;color:#475569'}" ${(!av&&!isQueue)?'disabled':''} onclick="event.stopPropagation();selectResearchProject('${isQueue?'':t.id}',${canInstant&&!isQueue?'true':'false'})">
               ${isQueue?`✕ ${I18N.T('game.dyn.btn.cancel')}`:canInstant?`⚡ ${en?'Complete Now':'Sofort abschließen'} (${t.cost} RP)`:av?`▶ ${en?'Research':'Erforschen'} (${t.cost} RP)`:`🔒 ${en?'Requires':'Benötigt'}: ${preTech?preTech.name:t.prereq}`}
              </button>
             `}
            </div>
           `;
         }).join('')}
        </div>
       </div>
      `;
    }).join('')}
   </div>
  </div>
 </div>`;

 m.style.display='flex';
 m.innerHTML=h;
}
if(typeof window!=='undefined'){ window.showResearchModal=showResearchModal; }


// ===================== SGC Speicherstand-Verwaltung & Export/Import =====================
function showSaveModal(){
 hideMenu();
 const m=$('modal');if(!m)return;
 const slots=['slot1','slot2','slot3'];
 const active=(typeof SGC_SAVES!=='undefined'&&SGC_SAVES.activeSlot)||'slot1';

 let h=`<div class="mbox" style="width:min(880px,96vw);max-height:90vh;border-color:#e8b040;background:radial-gradient(ellipse at top,#1e293b,#0b101b 75%)">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e8b040;padding-bottom:8px">
   <div>
    <h3 style="margin:0;color:#e8b040">💾 ${I18N.T('game.dyn.save.title')}</h3>
    <small style="color:#94a3b8">Cheyenne Mountain Sub-Ebene 28 Archiv · Aktiver Slot: <b style="color:#e8b040">${active.toUpperCase()}</b></small>
   </div>
   <button class="winamp-btn" style="padding:4px 10px;background:#78350f;border-color:#e8b040;color:#fff" onclick="$('modal').style.display='none'">✕ ${I18N.T('game.dyn.btn.close')||'Schließen'}</button>
  </div>

  <div class="mbody" style="overflow-y:auto;padding-right:4px">
   <h4 style="margin:8px 0 6px;color:#fde047">📁 Speicher-Slots (Browser-Speicher)</h4>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;margin-bottom:14px">
    ${slots.map(sId=>{
      const info=SGC_SAVES.getSlotInfo(sId);
      const isCur=sId===active;
      return `
       <div style="background:#0f172a;border:1px solid ${isCur?'#e8b040':'#334155'};border-radius:6px;padding:10px;display:flex;flex-direction:column;justify-content:space-between">
        <div>
         <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <b style="color:${isCur?'#e8b040':'#cbd5e1'};font-size:13px">💾 Slot ${sId.replace('slot','')} ${isCur?'<span class="tag" style="background:#78350f;color:#fef08a">Aktiv</span>':''}</b>
         </div>
         ${info?`
          <div style="font-size:11px;color:#94a3b8;line-height:1.5;margin-bottom:8px">
           <div>Tag <b>${info.day}</b> · Kapitel <b>${info.chapter}</b> · <b>${info.commander.toUpperCase()}</b></div>
           <div>⛏ ${info.ore} · ⚙ ${info.tech} · 🔬 ${info.rp} RP · 👥 ${info.units} Soldaten</div>
          </div>
         `:`<div style="font-size:12px;color:#64748b;margin:12px 0;font-style:italic">Leer / Nicht belegt</div>`}
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap">
         <button class="winamp-btn" style="flex:1;background:#1e3a5f;border-color:#38bdf8;color:#e0f2fe;padding:4px" onclick="SGC_SAVES.saveToSlot('${sId}');toast('In Slot ${sId} gespeichert!');showSaveModal()">💾 ${I18N.T('game.dyn.save.save')}</button>
         ${info?`
          <button class="winamp-btn" style="flex:1;background:#064e3b;border-color:#10b981;color:#a7f3d0;padding:4px" onclick="if(confirm('Slot ${sId} laden? Ungespeicherter Fortschritt geht verloren.')){SGC_SAVES.loadFromSlot('${sId}');renderAll();toast('Slot ${sId} geladen!');showSaveModal();}">📂 ${I18N.T('game.dyn.save.load')}</button>
          <button class="winamp-btn" style="background:#450a0a;border-color:#ef4444;color:#fca5a5;padding:4px" title="${I18N.T('game.dyn.save.del')}" onclick="if(confirm('Slot ${sId} wirklich löschen?')){SGC_SAVES.deleteSlot('${sId}');toast('Slot ${sId} gelöscht.');showSaveModal();}">✕</button>
         `:''}
        </div>
       </div>
      `;
    }).join('')}
   </div>

   <h4 style="margin:12px 0 6px;color:#38bdf8">📋 Cookie-Clicker Import &amp; Export (Text-String)</h4>
   <div style="background:#09101d;border:1px solid #1e293b;border-radius:6px;padding:10px;margin-bottom:14px">
    <div style="font-size:12px;color:#94a3b8;margin-bottom:6px">Kopiere deinen Speicherstand als handlichen Textcode oder füge einen Code ein:</div>
    <textarea id="sgc-save-text" style="width:100%;height:65px;background:#020617;border:1px solid #334155;color:#4ade80;font-family:monospace;font-size:11px;padding:6px;box-sizing:border-box;resize:vertical">${SGC_SAVES.exportString()}</textarea>
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
     <button class="winamp-btn" style="background:#0e4a7b;color:#fff;padding:4px 8px;font-size:11px" onclick="const t=$('sgc-save-text');t.select();navigator.clipboard.writeText(t.value);toast('Speicher-Code in Zwischenablage kopiert!')">📋 ${I18N.T('game.dyn.save.copy')}</button>
     <button class="winamp-btn" style="background:#065f46;color:#fff;padding:4px 8px;font-size:11px" onclick="const res=SGC_SAVES.importString($('sgc-save-text').value);if(res.ok){renderAll();toast('Speicherstand erfolgreich importiert!');showSaveModal();}else{alert(res.err);}">📥 ${I18N.T('game.dyn.save.import')}</button>
     <button class="winamp-btn" style="background:#374151;color:#e5e7eb;padding:4px 8px;font-size:11px" onclick="const b=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sgc-save-day'+S.day+'.json';a.click();">💾 ${I18N.T('game.dyn.save.json_dl')}</button>
     <input type="file" id="sgc-save-file" accept=".json" style="display:none" onchange="const f=this.files[0];if(f){const r=new FileReader();r.onload=e=>{const res=SGC_SAVES.importString(e.target.result);if(res.ok){renderAll();toast('Datei importiert!');showSaveModal();}else{alert(res.err);}};r.readAsText(f);}">
     <button class="winamp-btn" style="background:#374151;color:#e5e7eb;padding:4px 8px;font-size:11px" onclick="$('sgc-save-file').click()">📂 ${I18N.T('game.dyn.save.json_ul')}</button>
    </div>
   </div>

   <h4 style="margin:12px 0 6px;color:#a855f7">🧪 Entwickler- &amp; Test-Presets (Sofort-Testing ohne Grind)</h4>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px">
    ${Object.entries(SGC_SAVES.presets).map(([k,p])=>`
     <div style="background:#0e1222;border:1px solid #2e1065;border-radius:6px;padding:8px;display:flex;flex-direction:column;justify-content:space-between">
      <div>
       <b style="color:#d8b4fe;font-size:12px">${p.name}</b>
       <p style="font-size:11px;color:#94a3b8;margin:4px 0 8px">${p.desc}</p>
      </div>
      <button class="winamp-btn" style="background:#581c87;border-color:#9333ea;color:#f3e8ff;padding:4px;font-size:11px" onclick="if(confirm('Test-Preset „${p.name}“ laden? Aktueller Fortschritt wird überschrieben.')){SGC_SAVES.loadPreset('${k}');renderAll();toast('Preset „${p.name}“ aktiv!');$('modal').style.display='none';}">⚡ Preset laden</button>
     </div>
    `).join('')}
   </div>
  </div>
 </div>`;

 m.style.display='flex';
 m.innerHTML=h;
}

// ===================== SGC AMP v2.80 — Winamp Retro Audio Player =====================
const WINAMP = {
  visMode: 'wave', // 'wave' | 'spectrum'
  tab: 'theme',    // 'theme' | 'core' | 'sa' | 'seed' | 'midi' | 'settings'
  searchQuery: '',
  shuffle: false,
  loop: true,
  editorOpen: true, // Permanent sichtbares Live-Code Interface (wie strudel.cc)
  rackOpen: true,   // ReBirth 338 Rack mit Soundbanks & Drehreglern
  userEditing: false,
  raf: null,
  lastStep: -1,

  toggleVisMode(){
    this.visMode=(this.visMode==='wave')?'spectrum':'wave';
    const tag=document.getElementById('winamp-vis-label');
    if(tag)tag.textContent=this.visMode==='wave'?'OSCILLOSCOPE':'SPECTRUM 28-BAND';
    this.drawVis();
  },

  startVis(){
    if(this.raf)return;
    const loop=()=>{
      this.drawVis();
      this.updateElapsed();
      this.updateStepSequencer();
      this.raf=requestAnimationFrame(loop);
    };
    this.raf=requestAnimationFrame(loop);
  },

  stopVis(){
    if(this.raf){
      cancelAnimationFrame(this.raf);
      this.raf=null;
    }
  },

  updateStepSequencer(){
    if(typeof STRUDEL==='undefined'||!STRUDEL.playing||STRUDEL.paused)return;
    const ctx=typeof SFX!=='undefined'?SFX.ctx:null;
    const cycleDur=1/Math.max(0.15,STRUDEL.cps||0.45);
    const stepDur=cycleDur/16;
    const curTime=ctx?ctx.currentTime:(Date.now()/1000);
    const step=Math.floor((curTime/stepDur)%16);
    if(step!==this.lastStep){
      const prev=document.getElementById(`rebirth-step-${this.lastStep}`);
      if(prev)prev.classList.remove('active-step');
      const cur=document.getElementById(`rebirth-step-${step}`);
      if(cur)cur.classList.add('active-step');
      this.lastStep=step;
    }
  },

  beatPulse: 0.2,

  handleVoiceTrigger(voice, val){
    this.beatPulse = (voice === 'kick' || voice === 'sbd') ? 1.0 : Math.max(this.beatPulse || 0.2, 0.75);
    // Highlight voice badge (Strudel.cc style monitor)
    const badge=document.getElementById(`winamp-badge-${voice}`);
    if(badge){
      badge.classList.add('active-hit');
      setTimeout(()=>{if(badge)badge.classList.remove('active-hit');}, 110);
    }
    // Highlight editor border & backdrop pulse (Strudel.cc live feel)
    const edWrap=document.getElementById('strudel-editor-wrapper');
    if(edWrap){
      edWrap.classList.add('editor-pulse');
      setTimeout(()=>{if(edWrap)edWrap.classList.remove('editor-pulse');}, 80);
    }
  },

  drawVis(){
    const cv=document.getElementById('winamp-vis');
    if(!cv)return;
    const ctx=cv.getContext('2d');
    const w=cv.width,h=cv.height;

    // Smooth beat decay
    this.beatPulse = Math.max(0.18, (this.beatPulse || 0.18) * 0.92);

    ctx.fillStyle='#040805';
    ctx.fillRect(0,0,w,h);

    // Subtle Winamp LCD grid lines
    ctx.strokeStyle='rgba(22,101,52,0.25)';
    ctx.lineWidth=1;
    ctx.beginPath();
    for(let x=0;x<w;x+=16){ctx.moveTo(x,0);ctx.lineTo(x,h);}
    for(let y=0;y<h;y+=12){ctx.moveTo(0,y);ctx.lineTo(w,y);}
    ctx.stroke();

    const isPlaying=(typeof STRUDEL!=='undefined'&&STRUDEL.playing&&!STRUDEL.paused);
    const analyser=(typeof SFX!=='undefined'&&SFX.analyser);

    if(!isPlaying){
      // Idle retro standby line
      ctx.strokeStyle='#14532d';
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(0,h/2);
      ctx.lineTo(w,h/2);
      ctx.stroke();
      return;
    }

    if(this.visMode==='spectrum'){
      const bins=26;
      if(!this._freqBuf||(analyser&&this._freqBuf.length!==analyser.frequencyBinCount)){
        this._freqBuf=new Uint8Array(analyser?analyser.frequencyBinCount:64);
      }
      if(!this._peaks||this._peaks.length!==bins){
        this._peaks=new Float32Array(bins);
      }
      const freq=this._freqBuf;
      let hasSignal=false;
      if(analyser){
        analyser.getByteFrequencyData(freq);
        for(let i=0;i<Math.min(64,freq.length);i++){
          if(freq[i]>3){hasSignal=true;break;}
        }
      }
      const barW=Math.floor(w/bins);
      const totalBins=analyser?analyser.frequencyBinCount:64;
      const maxUsable=Math.min(totalBins,Math.floor(totalBins*0.72));

      for(let i=0;i<bins;i++){
        let v=0;
        if(hasSignal){
          const startRatio=Math.pow(i/bins,1.7);
          const endRatio=Math.pow((i+1)/bins,1.7);
          const b0=Math.floor(startRatio*maxUsable);
          const b1=Math.max(b0+1,Math.min(maxUsable,Math.ceil(endRatio*maxUsable)));
          let sum=0,count=0;
          for(let b=b0;b<b1;b++){
            sum+=freq[b]||0;
            count++;
          }
          v=(count>0?(sum/count):(freq[b0]||0))/255;
          v=Math.min(1.0,v*(1.0+(i/bins)*0.8));
        }else{
          const nowMs=performance.now()*0.005;
          const harmonic=Math.sin(nowMs*2.5+i*0.45)*0.5+0.5;
          const falloff=Math.max(0.12,1.0-(i/bins)*0.6);
          const pulse=Math.max(0.35,this.beatPulse||0.4);
          v=Math.min(1.0,harmonic*falloff*pulse);
        }

        const bH=Math.max(2,Math.floor(v*(h-4)));
        const grad=ctx.createLinearGradient(0,h,0,0);
        grad.addColorStop(0,'#16a34a');
        grad.addColorStop(0.55,'#eab308');
        grad.addColorStop(0.88,'#ef4444');
        ctx.fillStyle=grad;
        ctx.fillRect(i*barW+1,h-bH,barW-2,bH);

        // Authentic Winamp floating peak cap with gravity decay
        let curPeak=this._peaks[i]||0;
        if(bH>=curPeak){
          curPeak=bH;
        }else{
          curPeak=Math.max(0,curPeak-0.65);
        }
        this._peaks[i]=curPeak;

        if(curPeak>2){
          ctx.fillStyle=curPeak>(h*0.72)?'#fca5a5':'#86efac';
          ctx.fillRect(i*barW+1,Math.max(0,h-Math.round(curPeak)-2),barW-2,1);
        }
      }
    }else{
      // Oscilloscope Mode (authentic cathode phosphor trace)
      if(!this._timeBuf||(analyser&&this._timeBuf.length!==analyser.fftSize)){
        this._timeBuf=new Uint8Array(analyser?analyser.fftSize:256);
      }
      const timeData=this._timeBuf;
      let hasSignal=false;
      if(analyser){
        analyser.getByteTimeDomainData(timeData);
        for(let i=0;i<timeData.length;i+=4){
          if(Math.abs(timeData[i]-128)>3){hasSignal=true;break;}
        }
      }
      if(!hasSignal){
        const nowMs=performance.now();
        const pulse=Math.max(0.35,this.beatPulse||0.4);
        const cutoffMod=(typeof SFX!=='undefined'&&SFX.rebirth)?(SFX.rebirth.cutoff||2400)/2400:1;
        for(let i=0;i<timeData.length;i++){
          const t=i/timeData.length;
          const f1=Math.sin(t*8*Math.PI+nowMs*0.012)*28*pulse;
          const f2=Math.sin(t*18*Math.PI*cutoffMod-nowMs*0.022)*16*pulse;
          const noise=(Math.random()-0.5)*4*pulse;
          timeData[i]=Math.max(0,Math.min(255,Math.round(128+f1+f2+noise)));
        }
      }

      // Phosphor halo (glow pass)
      ctx.strokeStyle='rgba(74,222,128,0.35)';
      ctx.lineWidth=4;
      ctx.beginPath();
      const slice=w/timeData.length;
      let x=0;
      for(let i=0;i<timeData.length;i++){
        const v=timeData[i]/128.0;
        const y=(v*h)/2;
        if(i===0)ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
        x+=slice;
      }
      ctx.stroke();

      // Sharp electron beam center trace
      ctx.strokeStyle='#4ade80';
      ctx.lineWidth=1.8;
      ctx.shadowColor='#22c55e';
      ctx.shadowBlur=5;
      ctx.beginPath();
      x=0;
      for(let i=0;i<timeData.length;i++){
        const v=timeData[i]/128.0;
        const y=(v*h)/2;
        if(i===0)ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
        x+=slice;
      }
      ctx.stroke();
      ctx.shadowBlur=0;
    }
  },

  updateElapsed(){
    const el=document.getElementById('winamp-time');
    if(!el||typeof SFX==='undefined'||!SFX.ctx)return;
    if(typeof STRUDEL==='undefined'||!STRUDEL.playing||STRUDEL.paused)return;
    const t=Math.floor(SFX.ctx.currentTime);
    const m=String(Math.floor(t/60)).padStart(2,'0');
    const s=String(t%60).padStart(2,'0');
    el.textContent=`${m}:${s}`;
  }
};

function getWinampTracksForTab(tab, search='', onlyUnlocked=false){
  let list=[];
  const q=search.trim().toLowerCase();
  if(tab==='sa'){
    list=Object.keys(STRUDEL_TRACKS).filter(k=>k.startsWith('sa_'));
    if(typeof MUSIC_PROGRESS!=='undefined')list=MUSIC_PROGRESS.filter(list);
  }else if(tab==='planet'){
    list=Object.keys(STRUDEL_TRACKS).filter(k=>k.startsWith('planet_'));
  }else if(tab==='xcom'){
    list=Object.keys(STRUDEL_TRACKS).filter(k=>k.startsWith('xcom_')||k.startsWith('tftd_'));
  }else if(tab==='hit'){
    // 80s/90s Hits: gesamtliste (Freischaltung über Planeten, vgl. Codevault)
    list=Object.keys(STRUDEL_TRACKS).filter(k=>k.startsWith('hit_'));
  }else if(tab==='q4'){
    // v0.48: Qwen4-Album „Local Dreams" — Planeten-Songs schalten sich über
    // MUSIC_PROGRESS.planetMap (explizites Mapping) frei, der Opener sofort.
    list=Object.keys(STRUDEL_TRACKS).filter(k=>k.startsWith('q4_'));
  }else if(tab==='theme'){
    list=[
      'theme_fanfare',
      'theme_atlantis',
      'theme_asgard',
      'theme_funeral',
      'theme_promotion',
      'theme_outro',
      'theme_outro_ambient',
      'theme_remix_melancholy',
      'theme_remix_cnc',
      'theme_remix_lofi',
      'theme_midi',
      'theme_remix_0',
      'theme_remix_1',
      'theme_remix_2',
      'theme_remix_3',
      'theme_remix_foothold',
      'theme_remix_apophis',
      'theme_remix_atlantis_dnb'
    ].filter(k=>typeof STRUDEL_TRACKS==='undefined'||STRUDEL_TRACKS[k]);
  }else if(tab==='core'){
    list=['base','map','planet','gate','combat','peaceful','boss','armory','cheyenne'].filter(k=>typeof STRUDEL_TRACKS==='undefined'||STRUDEL_TRACKS[k]);
  }else if(tab==='seed'){
    list=Object.keys(STRUDEL_TRACKS).filter(k=>k.startsWith('custom_')||k==='generated_seed');
    if(!list.length)list=['generated_seed'];
  }
  if(onlyUnlocked&&typeof isTrackUnlocked==='function'){
    list=list.filter(isTrackUnlocked);
  }
  if(q){
    list=list.filter(k=>{
      const tr=STRUDEL_TRACKS[k];
      if(!tr)return false;
      return (tr.name&&tr.name.toLowerCase().includes(q))||
             (tr.title&&tr.title.toLowerCase().includes(q))||
             (tr.style&&tr.style.toLowerCase().includes(q))||
             k.toLowerCase().includes(q);
    });
  }
  return list;
}

function renderWinampPlaylistHTML(curTrack){
  if(WINAMP.tab==='midi'){
    const midiObj=(typeof SGC_MIDI!=='undefined')?SGC_MIDI:null;
    const isConn=midiObj&&midiObj.connected;
    const devName=(midiObj&&midiObj.inputs.length>0)?midiObj.inputs.map(i=>i.name).join(', '):I18N.T('game.dyn.str.midi_nodev');
    const isLearning=midiObj&&!!midiObj.learningParam;
    const kv=(midiObj&&midiObj.knobValues)||{cutoff:2400,resonance:6.0,volume:0.65,distortion:0.20,delay:0.28,tension:0.25,tempoBpm:140,decay:0.28};
    const lastEv=(midiObj&&midiObj.lastEvent)?
      (midiObj.lastEvent.type==='cc'?`CC #${midiObj.lastEvent.cc} = ${midiObj.lastEvent.val}`:
       midiObj.lastEvent.type==='noteon'?`Note ON #${midiObj.lastEvent.note} (Vel ${midiObj.lastEvent.vel})`:
       `Note OFF #${midiObj.lastEvent.note}`):I18N.T('game.dyn.str.midi_ready');

    const pads=[
      {note:36,label:'Pad 1: 909 Kick',sound:'bd'},
      {note:37,label:'Pad 2: Rimshot',sound:'rim'},
      {note:38,label:'Pad 3: Snare',sound:'sd'},
      {note:39,label:'Pad 4: Clap',sound:'cp'},
      {note:40,label:'Pad 5: Closed Hat',sound:'hh'},
      {note:41,label:'Pad 6: Open Hat',sound:'oh'},
      {note:42,label:'Pad 7: Crash',sound:'cr'},
      {note:43,label:'Pad 8: TB-303 Acid',sound:'tb303'}
    ];

    const knobs=[
      {key:'cutoff',label:'Filter Cutoff',val:Math.round(kv.cutoff)+' Hz',min:80,max:9200,unit:'Hz'},
      {key:'resonance',label:I18N.T('game.dyn.str.knob_resonance'),val:Number(kv.resonance).toFixed(1),min:0.5,max:18,unit:''},
      {key:'volume',label:'Master Volume',val:Math.round(kv.volume*100)+' %',min:0.0,max:1.0,unit:'%'},
      {key:'distortion',label:'Distortion / Drive',val:Math.round(kv.distortion*100)+' %',min:0.0,max:1.0,unit:'%'},
      {key:'delay',label:'Delay / Echo',val:Number(kv.delay).toFixed(2),min:0.0,max:0.85,unit:''},
      {key:'tension',label:I18N.T('game.dyn.str.knob_tension'),val:Number(kv.tension).toFixed(2),min:0.0,max:1.0,unit:''},
      {key:'tempoBpm',label:'Tempo / BPM',val:Math.round(kv.tempoBpm)+' BPM',min:65,max:175,unit:'BPM'},
      {key:'decay',label:I18N.T('game.dyn.str.knob_decay'),val:Number(kv.decay).toFixed(2)+' s',min:0.05,max:1.2,unit:'s'}
    ];

    return `<div style="padding:12px;background:#090d14;margin:8px;border:1px solid #1e293b;border-radius:4px;display:flex;flex-direction:column;gap:12px">
      <!-- Status & Preset Bar -->
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid #1e293b;padding-bottom:10px">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${isConn?'#22c55e':'#eab308'};box-shadow:0 0 8px ${isConn?'#22c55e':'#eab308'}"></span>
          <span style="font-weight:bold;color:#f8fafc;font-size:12px">HARDWARE MIDI:</span>
          <span style="color:#94a3b8;font-size:12px">${devName}</span>
        </div>
        <div style="display:flex;gap:6px">
          <button class="winamp-btn" onclick="if(window.SGC_MIDI)SGC_MIDI.resetDefaultAkaiPreset('plus');showStrudelModal()" title="${I18N.T('game.dyn.str.midi_akai_plus')}">🎛 Akai MPK Plus</button>
          <button class="winamp-btn" onclick="if(window.SGC_MIDI)SGC_MIDI.resetDefaultAkaiPreset('mk2');showStrudelModal()" title="${I18N.T('game.dyn.str.midi_akai_mk2')}">🎛 Akai MPK mk2</button>
          <button class="winamp-btn" onclick="if(window.SGC_MIDI)SGC_MIDI.init().then(()=>showStrudelModal())" title="${I18N.T('game.dyn.str.midi_scan')}">🔄 Scan</button>
        </div>
      </div>

      <!-- MIDI Learn Status Banner -->
      ${isLearning?`
        <div style="padding:8px 12px;background:rgba(234,179,8,0.18);border:1px solid #eab308;color:#fef08a;border-radius:4px;display:flex;justify-content:space-between;align-items:center;font-size:12px">
          <span>${I18N.T('game.dyn.str.midi_learn',[midiObj.learningParam.label])}</span>
          <button class="winamp-btn" onclick="if(window.SGC_MIDI)SGC_MIDI.cancelLearn();showStrudelModal()">${I18N.T('game.dyn.btn.cancel')}</button>
        </div>
      `:''}

      <!-- 8 Rotary Knobs Section -->
      <div>
        <div style="font-size:11px;color:#93c5fd;font-weight:bold;margin-bottom:6px;letter-spacing:1px">${I18N.T('game.dyn.str.knobs_head')}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px">
          ${knobs.map((k,idx)=>{
            return `<div style="background:#0f172a;border:1px solid #1e293b;border-radius:4px;padding:6px 8px;display:flex;flex-direction:column;gap:4px">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span style="font-size:11px;font-weight:bold;color:#e2e8f0">${k.label}</span>
                <span style="font-size:11px;color:#38bdf8;font-family:monospace">${k.val}</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px">
                <span style="font-size:10px;color:#64748b">KNOB #${idx+1}</span>
                <button class="winamp-btn" style="font-size:10px;padding:2px 6px" onclick="if(window.SGC_MIDI)SGC_MIDI.startLearn('${k.key}','${k.label}',${k.min},${k.max},'${k.unit}');showStrudelModal()">🎯 Learn</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <!-- 8 Drum Pads Section -->
      <div>
        <div style="font-size:11px;color:#f472b6;font-weight:bold;margin-bottom:6px;letter-spacing:1px">${I18N.T('game.dyn.str.pads_head')}</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">
          ${pads.map(p=>{
            return `<button class="winamp-btn" style="padding:10px 4px;text-align:center;font-size:11px;display:flex;flex-direction:column;align-items:center;gap:4px" onclick="if(typeof SFX!=='undefined'&&SFX.triggerDrum)SFX.triggerDrum('${p.sound}',0.85);if(typeof toast==='function')toast('🥁 ${p.label}');">
              <span style="font-weight:bold;color:#fbcfe8">${p.label}</span>
              <span style="font-size:10px;color:#64748b">MIDI Note ${p.note}</span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <!-- Live Keys & Monitor Footer -->
      <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #1e293b;padding-top:8px;font-size:11px;color:#94a3b8">
        <span>${I18N.T('game.dyn.str.keys25')}</span>
        <span style="font-family:monospace;color:#67e8f9">Signal: ${lastEv}</span>
      </div>

      <!-- Interactive MIDI Testing Guide -->
      <div style="background:#0c1322;border:1px solid #1d4ed8;border-radius:4px;padding:8px 12px;font-size:11px;color:#cbd5e1">
        <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" onclick="const g=document.getElementById('midi-test-guide');if(g)g.style.display=(g.style.display==='none'?'block':'none')">
          <span style="font-weight:bold;color:#60a5fa">${I18N.T('game.dyn.str.test_head')}</span>
          <span style="color:#93c5fd;font-size:10px">${I18N.T('game.dyn.str.test_toggle')}</span>
        </div>
        <div id="midi-test-guide" style="display:block;margin-top:8px;line-height:1.6;color:#94a3b8;border-top:1px solid #1e293b;padding-top:6px">
          <div>${I18N.T('game.dyn.str.test1')}</div>
          <div style="margin-top:4px">${I18N.T('game.dyn.str.test2')}
            <br>${I18N.T('game.dyn.str.test2a')}
            <br>${I18N.T('game.dyn.str.test2b')}
            <br>${I18N.T('game.dyn.str.test2c')}
            <br>${I18N.T('game.dyn.str.test2d')}
            <br>${I18N.T('game.dyn.str.test2e')}
            <br>${I18N.T('game.dyn.str.test2f')}
          </div>
        </div>
      </div>
    </div>`;
  }

  if(WINAMP.tab==='modmidi'){
    const rack=(typeof SGC_SHUFFLE!=='undefined')?SGC_SHUFFLE.getRack():{id:'orchestral',name:'🎺 Stargate Symphonic'};
    const autoShuf=typeof SGC_SHUFFLE!=='undefined'&&SGC_SHUFFLE.autoShuffle;
    const lib=(typeof SGC_MIDI_LIBRARY!=='undefined')?Object.values(SGC_MIDI_LIBRARY):[];
    const racks=(typeof INSTRUMENT_RACKS!=='undefined')?Object.values(INSTRUMENT_RACKS):[];
    const midiPlaying=typeof SGC_MIDI_PLAYER!=='undefined'&&SGC_MIDI_PLAYER.playing;
    const modPlaying=typeof SGC_MOD_PLAYER!=='undefined'&&SGC_MOD_PLAYER.state&&SGC_MOD_PLAYER.state.playing;
    const nowTitle=midiPlaying?`🎹 ${SGC_MIDI_PLAYER.currentTitle} (${SGC_MIDI_PLAYER.bpm} BPM)`:modPlaying?`🕹 ${SGC_MOD_PLAYER.currentTitle}`:'Bereit — MIDI oder Amiga .MOD wählen';
    const credits=(typeof SOUNDENGINE_CREDITS!=='undefined')?SOUNDENGINE_CREDITS.message:'Huge thanks to Switch Angel!';
    return `<div style="padding:12px;background:#090d14;margin:8px;border:1px solid #1e293b;border-radius:6px;display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid #1e293b;padding-bottom:8px">
        <div>
          <div style="font-size:11px;color:#38bdf8;font-weight:bold;letter-spacing:1px">MULTI-TIMBRAL MIDI · AMIGA PROTRACKER .MOD · INSTRUMENT SHUFFLE</div>
          <div style="font-size:12.5px;color:#f8fafc;margin-top:2px">Aktiv: <b>${nowTitle}</b> · Rack: <b style="color:#fbbf24">${rack.name}</b></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="winamp-btn" style="background:#0369a1;border-color:#38bdf8;color:#fff" onclick="if(typeof SGC_SHUFFLE!=='undefined')SGC_SHUFFLE.shuffleNow();showStrudelModal()">🔀 Instrumente mischen</button>
          <button class="winamp-btn" style="${autoShuf?'background:#166534;border-color:#4ade80;color:#fff':''}" onclick="if(typeof SGC_SHUFFLE!=='undefined')SGC_SHUFFLE.toggleAutoShuffle();showStrudelModal()">${autoShuf?'🔁 Auto-Shuffle AN (4 Takte)':'🔁 Auto-Shuffle AUS'}</button>
        </div>
      </div>

      <div>
        <div style="font-size:11px;color:#fbbf24;font-weight:bold;margin-bottom:6px">🎹 STARGATE MIDI &amp; AMIGA .MOD BIBLIOTHEK (100% OFFLINE)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px">
          ${lib.map(item=>`<button class="winamp-btn" style="text-align:left;padding:8px 10px;border-color:${midiPlaying&&SGC_MIDI_PLAYER.currentKey===item.id?'#4ade80':'#334155'}" onclick="if(typeof SGC_MIDI_PLAYER!=='undefined'){var r=SGC_MIDI_PLAYER.playLibrary('${item.id}');if(typeof toast==='function')toast('🎹 '+r.title);}showStrudelModal()">
            <div style="font-weight:bold;color:#e0f2fe">▶ ${item.title}</div>
            <div style="font-size:10px;color:#94a3b8">${item.artist} · Live Instrument Shuffle</div>
          </button>`).join('')}
          <button class="winamp-btn" style="text-align:left;padding:8px 10px;border-color:${modPlaying?'#4ade80':'#a855f7'}" onclick="if(typeof SGC_MOD_PLAYER!=='undefined'){var r=SGC_MOD_PLAYER.playBuiltinStargateMod();if(typeof toast==='function')toast('🕹 '+r.title);}showStrudelModal()">
            <div style="font-weight:bold;color:#e9d5ff">🕹 SGC Cheyenne Gate · Amiga 4-Ch .MOD</div>
            <div style="font-size:10px;color:#94a3b8">Solo Wing 1990 Paula Engine · 4-Kanal Tracker</div>
          </button>
        </div>
      </div>

      <div>
        <div style="font-size:11px;color:#7dd3fc;font-weight:bold;margin-bottom:6px">🎛 INSTRUMENTEN-RACKS (8 LIVE-KLANGWELTEN)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:6px">
          ${racks.map(rk=>`<button class="winamp-btn" style="padding:6px 8px;font-size:11px;${rk.id===rack.id?'background:#0284c7;border-color:#7dd3fc;color:#fff':''}" onclick="if(typeof SGC_SHUFFLE!=='undefined')SGC_SHUFFLE.selectRack('${rk.id}');showStrudelModal()">${rk.name}</button>`).join('')}
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#0c1322;border:1px solid #334155;border-radius:6px;padding:8px 10px">
        <div style="font-size:11.5px;color:#cbd5e1">📂 <b>Eigene .MID oder Amiga .MOD Datei abspielen:</b></div>
        <div style="display:flex;gap:6px;align-items:center">
          <input type="file" accept=".mid,.midi,.mod" style="font-size:11px;color:#94a3b8" onchange="if(this.files&&this.files[0]&&typeof loadCustomAudioFile==='function')loadCustomAudioFile(this.files[0])">
          <button class="winamp-btn" onclick="if(typeof SGC_MOD_PLAYER!=='undefined')SGC_MOD_PLAYER.shuffleSamples();showStrudelModal()">🎲 MOD Samples mischen</button>
        </div>
      </div>

      <div style="background:linear-gradient(90deg,rgba(124,58,237,0.16),rgba(14,165,233,0.16));border:1px solid #7c3aed;border-radius:6px;padding:8px 12px;font-size:11.5px;color:#e9d5ff;line-height:1.5">
        ♥ <b>CREDITS &amp; DANKSAGUNG:</b> ${credits}
      </div>
    </div>`;
  }

  if(WINAMP.tab==='settings'){
    const danceOn=typeof S!=='undefined'&&S&&S.audioDance!==false;
    const rumbleOn=typeof S!=='undefined'&&S&&S.controllerVibration!==false;
    return `<div style="padding:14px;background:#090d14;margin:8px;border:1px solid #1e293b;border-radius:4px;display:flex;flex-direction:column;gap:10px">
      <div style="font-size:12px;color:#cbd5e1;font-weight:bold;margin-bottom:4px">${I18N.T('game.dyn.str.settings_head')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="winamp-btn ${danceOn?'active':''}" onclick="toggleAudioDance()" title="${I18N.T('game.dyn.str.dance_title')}">${I18N.T('game.dyn.str.dance_label')}${danceOn?I18N.T('game.dyn.str.dance_on'):I18N.T('game.dyn.str.off')}</button>
        <button class="winamp-btn ${rumbleOn?'active':''}" onclick="toggleControllerRumble()" title="${I18N.T('game.dyn.str.rumble_title')}">${I18N.T('game.dyn.str.rumble_label')}${rumbleOn?I18N.T('game.dyn.str.on'):I18N.T('game.dyn.str.off')}</button>
        <button class="winamp-btn" onclick="showKeybindModal()">${I18N.T('game.dyn.str.keybinds_btn')}</button>
      </div>
      <div style="font-size:11px;color:#94a3b8;line-height:1.5;margin-top:6px">
        ${I18N.T('game.dyn.str.info_dance')}<br>
        ${I18N.T('game.dyn.str.info_8bit')}
      </div>
    </div>`;
  }

  const allTabTracks=getWinampTracksForTab(WINAMP.tab,WINAMP.searchQuery,false);
  const trackKeys=getWinampTracksForTab(WINAMP.tab,WINAMP.searchQuery,true);
  if(!trackKeys.length){
    if(!WINAMP.searchQuery && allTabTracks.length > 0){
      return `<div style="padding:22px 16px;text-align:center;color:#94a3b8;font-size:12px;background:#090f19;margin:8px;border:1px dashed #334155;border-radius:6px">
        <div style="font-size:18px;color:#38bdf8;margin-bottom:6px">🔒 0 / ${allTabTracks.length} Tracks entdeckt</div>
        <div>Erkunde neue Planeten durch das Stargate oder schließe Missionen ab, um versteckte Soundtracks für den SGC-AMP freizuschalten!</div>
      </div>`;
    }
    return `<div style="padding:20px;text-align:center;color:#64748b;font-size:12px">${I18N.T('game.dyn.str.no_tracks',[WINAMP.searchQuery])}</div>`;
  }

  return `<div class="winamp-playlist">
    <div style="padding:4px 10px;background:#0b1320;border-bottom:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#7dd3fc">
      <span>🎵 JUKEBOX-SAMMLUNG: <b>${trackKeys.length} / ${allTabTracks.length}</b> FREIGESCHALTET</span>
      <span style="color:#64748b">${allTabTracks.length>trackKeys.length?`🔒 ${allTabTracks.length-trackKeys.length} weitere durch Missionen, Planeten & Quests entdeckbar`:'✔ Alle Tracks dieser Kategorie entdeckt!'}</span>
    </div>
    ${trackKeys.map((k,idx)=>{
      const tr=STRUDEL_TRACKS[k]||{name:k,artist:'SGC',bpm:140,style:'Synth'};
      const isCur=(curTrack===k);
      const num=String(idx+1).padStart(2,'0');
      return `<div class="winamp-item ${isCur?'current':''}" data-track="${k}" onclick="SFX.playTrack('${k}');if(typeof unlockTrack==='function')unlockTrack('${k}');">
        <div>
          <span style="color:#64748b;margin-right:6px">[${num}]</span>
          <b>${isCur?'▶ ':''}${tr.title||tr.name||k}</b>
          <span style="color:#facc15;font-size:10px;margin-left:4px" title="${I18N.T('game.dyn.str.unlocked')}">⭐</span>
          <span style="color:#94a3b8;font-size:11px;margin-left:6px">· ${tr.artist||'SGC'}</span>
        </div>
        <div style="font-size:11px;color:#64748b">
          <span style="color:#38bdf8;margin-right:6px">${tr.style||''}</span>
          <span>${tr.bpm||140} BPM</span>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function renderWinampPlaylistItems(){
  const container=document.getElementById('winamp-playlist-container');
  if(container){
    const curTrack=(typeof STRUDEL!=='undefined'&&STRUDEL.currentTrack)||'base';
    container.innerHTML=renderWinampPlaylistHTML(curTrack);
  }
}

function updateWinampDisplay(){
  const cv=document.getElementById('winamp-vis');
  if(!cv)return;
  const curTrack=(typeof STRUDEL!=='undefined'&&STRUDEL.currentTrack)||'base';
  const tr=(typeof STRUDEL_TRACKS!=='undefined'&&STRUDEL_TRACKS[curTrack])||{name:curTrack,artist:'SGC',bpm:140,style:'Strudel'};
  const isPlaying=typeof STRUDEL!=='undefined'&&STRUDEL.playing&&!STRUDEL.paused;
  const isPaused=typeof STRUDEL!=='undefined'&&STRUDEL.paused;
  const is8Bit=typeof STRUDEL!=='undefined'&&STRUDEL.chiptuneMode;

  const marq=document.getElementById('winamp-marquee');
  if(marq){
    marq.textContent=`▶ [${tr.artist||'SGC'}] ${tr.title||tr.name||curTrack} · ${tr.style||'Strudel'} (${tr.bpm||140} BPM)`;
  }
  const badge=document.getElementById('winamp-status-badge');
  if(badge){
    badge.className=`winamp-badge ${isPlaying?'playing':isPaused?'paused':'stopped'}`;
    badge.textContent=isPlaying?'▶ PLAYING':isPaused?'⏸ PAUSED':'⏹ STOPPED';
  }
  const btn8=document.getElementById('winamp-8bit-btn');
  if(btn8){
    btn8.className=`winamp-btn ${is8Bit?'active':''}`;
    btn8.textContent=is8Bit?'👾 8-Bit: AN':'👾 8-Bit: AUS';
  }
  const badge8=document.getElementById('winamp-badge-8bit');
  if(badge8){
    badge8.style.display=is8Bit?'inline-block':'none';
  }

  document.querySelectorAll('.winamp-item').forEach(el=>{
    const k=el.dataset.track;
    if(k===curTrack){
      el.classList.add('current');
    }else{
      el.classList.remove('current');
    }
  });

  const ed=document.getElementById('strudel-editor');
  if(ed&&!WINAMP.userEditing){
    ed.value=STRUDEL.currentCode||(STRUDEL.patterns&&STRUDEL.patterns[curTrack])||'';
  }
}

function renderBankButtons(type, currentBank, options){
  return options.map(opt=>{
    const isAct = (currentBank === opt.id);
    return `<button class="rebirth-bank-btn ${isAct?'active':''}" onclick="SFX.setSoundBank('${type}','${opt.id}')" title="${opt.label}">${opt.label}</button>`;
  }).join(' ');
}

function renderSliderControl(param, label, val, min, max, unit){
  const step = (max - min > 50) ? 1 : (max - min > 5 ? 0.1 : 0.01);
  return `<div class="rebirth-knob-cell">
    <div class="rebirth-knob-lbl">${label}</div>
    <input type="range" class="rebirth-slider" min="${min}" max="${max}" step="${step}" value="${val}"
      oninput="SFX.setRebirthParam('${param}', this.value)"
      title="${label}: ${val}${unit}">
    <div id="rebirth-readout-${param}" class="rebirth-knob-val">${val} ${unit}</div>
  </div>`;
}

function updateRebirthParamReadout(param, val){
  const el = document.getElementById(`rebirth-readout-${param}`);
  if(!el) return;
  const units = {
    cutoff:'Hz', resonance:'Q', envMod:'%', decay:'s', distortion:'%', tune:'st',
    bdTune:'Hz', bdDecay:'s', hatDecay:'s', tempoBpm:'BPM'
  };
  const u = units[param] || '';
  if(param==='envMod'||param==='distortion'){
    el.textContent = `${Math.round(val*100)} ${u}`;
  }else if(param==='decay'||param==='bdDecay'||param==='hatDecay'||param==='resonance'){
    el.textContent = `${Number(val).toFixed(2)} ${u}`;
  }else{
    el.textContent = `${Math.round(val)} ${u}`;
  }
}

function updateRebirthUI(){
  const rb = typeof SFX!=='undefined' && SFX.rebirth;
  if(!rb) return;
  document.querySelectorAll('.rebirth-bank-btn').forEach(btn=>{
    const onclick = btn.getAttribute('onclick')||'';
    if(onclick.includes("'kick'")){
      const m = onclick.match(/'kick',\s*'([^']+)'/);
      if(m) btn.classList.toggle('active', m[1] === rb.kickBank);
    }else if(onclick.includes("'hat'")){
      const m = onclick.match(/'hat',\s*'([^']+)'/);
      if(m) btn.classList.toggle('active', m[1] === rb.hatBank);
    }else if(onclick.includes("'bass'")){
      const m = onclick.match(/'bass',\s*'([^']+)'/);
      if(m) btn.classList.toggle('active', m[1] === rb.bassBank);
    }
  });
}

function toggleRebirthRack(){
  WINAMP.rackOpen = !WINAMP.rackOpen;
  const r = document.getElementById('rebirth-rack');
  if(r) r.style.display = WINAMP.rackOpen ? 'block' : 'none';
}

function handleEditorKeyDown(e){
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){
    e.preventDefault();
    executeStrudelEditor();
  }
}

function executeStrudelEditor(){
  const ed=document.getElementById('strudel-editor');
  if(!ed)return;
  const code=ed.value;
  STRUDEL.evaluate(code,true);
  if(typeof toast==='function') toast(I18N.T('game.dyn.str.toast_run'));
}

function resetCurrentSong(){
  const curTrack=STRUDEL.currentTrack||'sa_lets_talk';
  const tr=STRUDEL_TRACKS[curTrack];
  if(tr&&tr.code){
    const ed=document.getElementById('strudel-editor');
    if(ed)ed.value=tr.code;
    STRUDEL.evaluate(tr.code,true);
    if(typeof toast==='function') toast(I18N.T('game.dyn.str.toast_reset',[tr.title||tr.name]));
  }
}

function applySoundbanksToCode(){
  const ed = document.getElementById('strudel-editor');
  if(!ed) return;
  let code = ed.value;
  const rb = (typeof SFX!=='undefined'&&SFX.rebirth)||{kickBank:'tr909',hatBank:'tr909',bassBank:'tb303_saw'};

  // 1. Kick bank in code
  if(rb.kickBank==='tr808'){
    code = code.replace(/\b(sbd|bd|tr909_bd|tr707_bd)\b/g, 'tr808_bd');
  }else if(rb.kickBank==='tr909'){
    code = code.replace(/\b(tr808_bd|bd|tr707_bd)\b/g, 'sbd');
  }else if(rb.kickBank==='tr707'){
    code = code.replace(/\b(sbd|bd|tr808_bd)\b/g, 'tr707_bd');
  }else if(rb.kickBank==='chiptune'){
    code = code.replace(/\b(sbd|bd|tr808_bd)\b/g, 'square');
  }

  // 2. Hat bank in code
  if(rb.hatBank==='tr808'){
    code = code.replace(/\b(oh|hh|tr909_oh|tr707_oh)\b/g, 'tr808_oh');
  }else if(rb.hatBank==='tr909'){
    code = code.replace(/\b(tr808_oh|tr707_oh)\b/g, 'oh');
  }else if(rb.hatBank==='tr707'){
    code = code.replace(/\b(oh|hh|tr808_oh)\b/g, 'tr707_oh');
  }else if(rb.hatBank==='chiptune'){
    code = code.replace(/\b(oh|hh|tr808_oh)\b/g, 'znoise');
  }

  // 3. Bass bank in code
  if(rb.bassBank==='tb303_sq'){
    code = code.replace(/\b(sawtooth|supersaw|triangle)\b/g, 'square');
  }else if(rb.bassBank==='tb303_saw'||rb.bassBank==='sh101'){
    code = code.replace(/\b(square|triangle)\b/g, 'sawtooth');
  }else if(rb.bassBank==='sub'){
    code = code.replace(/\b(sawtooth|supersaw|square)\b/g, 'sine');
  }

  ed.value = code;
  STRUDEL.evaluate(code, true);
  if(typeof toast==='function') toast(I18N.T('game.dyn.str.toast_banks'));
}

function closeWinampModal(){
  WINAMP.stopVis();
  $('modal').style.display='none';
}

function showStrudelModal(){
  hideMenu();
  const m=$('modal');if(!m)return;
  const curTrack=(typeof STRUDEL!=='undefined'&&STRUDEL.currentTrack)||'base';
  const curCode=(typeof STRUDEL!=='undefined'&&(STRUDEL.currentCode||(STRUDEL.patterns&&STRUDEL.patterns[curTrack])))||'';
  const playing=typeof STRUDEL!=='undefined'&&STRUDEL.playing&&!STRUDEL.paused;
  const paused=typeof STRUDEL!=='undefined'&&STRUDEL.paused;
  const is8Bit=typeof STRUDEL!=='undefined'&&STRUDEL.chiptuneMode;
  const tr=(typeof STRUDEL_TRACKS!=='undefined'&&STRUDEL_TRACKS[curTrack])||{name:curTrack,artist:'SGC',bpm:140,style:'Live Strudel'};
  const rb=(typeof SFX!=='undefined'&&SFX.rebirth)||{
    bassBank:'tb303_saw', kickBank:'tr909', hatBank:'tr909',
    cutoff:2400, resonance:6.0, envMod:0.60, decay:0.28, distortion:0.20, tune:0,
    bdTune:115, bdDecay:0.24, hatDecay:0.08, tempoBpm:140
  };

  let savedWinampSize = null;
  try { savedWinampSize = JSON.parse(localStorage.getItem('sgc_winamp_size')); } catch(e){}
  const winampSizeStyle = savedWinampSize && savedWinampSize.w ? `style="width:${savedWinampSize.w};${savedWinampSize.h ? 'height:'+savedWinampSize.h : ''}"` : '';

  m.style.display='flex';
  m.innerHTML=`<div class="winamp-chassis" ${winampSizeStyle}>
    <!-- Window Titlebar -->
    <div class="winamp-titlebar">
      <span>📻 SGC-AMP v2.80 · STRUDEL CORE SOUND-ENGINE &amp; REBIRTH-338</span>
      <div style="display:flex;gap:4px">
        <button class="winamp-title-btn" onclick="toggleRebirthRack()" title="${I18N.T('game.dyn.str.rack_title')}">🎛 RACK</button>
        <button class="winamp-title-btn" onclick="closeWinampModal()">✕</button>
      </div>
    </div>

    <!-- Main Deck: LCD & Oscilloscope -->
    <div class="winamp-display">
      <div class="winamp-lcd" onclick="triggerWinampEasterEgg()" style="cursor:pointer" title="${I18N.T('game.dyn.str.lcd_title')}">
        <div id="winamp-marquee" class="winamp-marquee">▶ [${tr.artist||'SGC'}] ${tr.title||tr.name||curTrack} · ${tr.style||'Strudel'} (${tr.bpm||140} BPM)</div>
        <div class="winamp-stats-row">
          <span id="winamp-time" class="winamp-time">00:00</span>
          <span id="winamp-status-badge" class="winamp-badge ${playing?'playing':paused?'paused':'stopped'}">${playing?'▶ PLAYING':paused?'⏸ PAUSED':'⏹ STOPPED'}</span>
          <span style="font-size:11px;color:#94a3b8">${tr.bpm||140} BPM · ${typeof STRUDEL!=='undefined'?STRUDEL.cps:0.5} CPS</span>
          <span id="winamp-badge-8bit" class="winamp-badge" style="background:#0e7490;color:#67e8f9;border:1px solid #06b6d4;display:${is8Bit?'inline-block':'none'}">👾 8-BIT</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
        <canvas id="winamp-vis" class="winamp-vis-canvas" width="160" height="48" title="${I18N.T('game.dyn.str.vis_title')}" onclick="WINAMP.toggleVisMode()"></canvas>
        <div id="winamp-vis-label" style="font-size:9px;color:#166534;letter-spacing:1px">${WINAMP.visMode==='wave'?'OSCILLOSCOPE':'SPECTRUM 28-BAND'}</div>
      </div>
    </div>

    <!-- Transport Controls -->
    <div class="winamp-controls">
      <button class="winamp-btn" onclick="SFX.prevTrack()" title="${I18N.T('game.dyn.str.prev')}">|◀◀</button>
      <button class="winamp-btn active" onclick="SFX.playTrack(STRUDEL.currentTrack||'sa_lets_talk')" title="${I18N.T('game.dyn.str.play')}">▶ PLAY</button>
      <button class="winamp-btn" onclick="SFX.pause()" title="${I18N.T('game.dyn.str.pause')}">⏸ PAUSE</button>
      <button class="winamp-btn" style="border-color:#ef4444;color:#f87171" onclick="SFX.stop()" title="${I18N.T('game.dyn.str.stop')}">⏹ STOP</button>
      <button class="winamp-btn" onclick="SFX.nextTrack()" title="${I18N.T('game.dyn.str.next')}">▶▶|</button>

      <div class="winamp-vol" style="margin-left:8px">
        <span>VOL:</span>
        <input type="range" id="winamp-vol-slider" min="0" max="100" value="${Math.round((SFX?SFX.getVolume():0.65)*100)}" oninput="if(SFX&&SFX.setVolume)SFX.setVolume(this.value/100)" title="${I18N.T('game.dyn.str.vol_title')}">
      </div>

      <div style="flex:1"></div>

      <button id="winamp-8bit-btn" class="winamp-btn ${is8Bit?'active':''}" onclick="STRUDEL.setChiptune(!STRUDEL.chiptuneMode,true)" title="${I18N.T('game.dyn.str.chip_title')}">👾 8-Bit: ${is8Bit?'AN':'AUS'}</button>
      <button class="winamp-btn ${STRUDEL.dynamicEnabled?'active':''}" onclick="STRUDEL.dynamicEnabled=!STRUDEL.dynamicEnabled;toast(I18N.T('game.dyn.str.toast_dyn')+(STRUDEL.dynamicEnabled?I18N.T('game.dyn.str.on'):I18N.T('game.dyn.str.off')));showStrudelModal()" title="${I18N.T('game.dyn.str.dyn_title')}">⚡ DYN: ${STRUDEL.dynamicEnabled?'AN':'AUS'}</button>
      <button class="winamp-btn" onclick="WM.openSliders()" title="Song-Slider + MIDI Learn">🎚 SLIDER</button><button class="winamp-btn" onclick="WM.openDJ()" title="Klangstil / DJ-Filter">🎧 DJ</button><button class="winamp-btn" onclick="FX_PAD.open()" title="Master-FX XY-Pad (Echo, Hall, Drive)">🎛 FX</button><button class="winamp-btn" onclick="MIDI_OUT.open()" title="MIDI Out an externe Synths">🔌 OUT</button><button class="winamp-btn" onclick="PIANOROLL.open()" title="Pianoroll-Fenster">🎹 ROLL</button><button class="winamp-btn" onclick="generateNewSongFromContext()" title="${I18N.T('game.dyn.str.songgen_title')}">🎲 SONGGEN</button>
    </div>
    <!-- v0.31: ReBirth-Rack entfernt; Drums laufen über game/drum808.js -->

    <!-- STRUDEL.CC LIVE CODE INTERFACE (FRONT AND CENTER!) -->
    <div class="winamp-code-panel">
      <!-- Active Voice Monitor & 16-Step Sequencer Lights -->
      <div class="strudel-monitor-bar">
        <div class="strudel-voice-badges">
          <span id="winamp-badge-kick" class="voice-badge">🥁 $KICK</span>
          <span id="winamp-badge-hat" class="voice-badge">🎩 $HAT</span>
          <span id="winamp-badge-snare" class="voice-badge">💥 $SNARE</span>
          <span id="winamp-badge-bass" class="voice-badge">🎸 $BASS</span>
          <span id="winamp-badge-melody" class="voice-badge">🎺 $MELODY</span>
        </div>

        <!-- 16-Step ReBirth Sequencer Running Light -->
        <div class="rebirth-step-lights">
          ${Array.from({length:16}, (_, i) => `
            <div id="rebirth-step-${i}" class="rebirth-led ${i%4===0?'beat-head':''}">${i+1}</div>
          `).join('')}
        </div>
      </div>

      <!-- Code Toolbar -->
      <div class="strudel-code-toolbar">
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-weight:bold;color:#38bdf8;font-size:12px">📝 STRUDEL.CC LIVE CODE INTERFACE</span>
          <small style="color:#94a3b8">Superdough WebAudio Engine</small>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="winamp-btn active" onclick="executeStrudelEditor()" title="${I18N.T('game.dyn.str.run_title')}">⚡ RUN (Ctrl+Enter)</button>
          <button class="winamp-btn" onclick="SFX.stop()" title="Wiedergabe stoppen">⏹ STOP</button>
          <button class="winamp-btn" onclick="mutateCurrentSong()" title="Mutiert das Pattern algorithmisch">🧬 MUTIEREN</button>
          <button class="winamp-btn" onclick="mutateAndMashup()" title="Mutiert das Pattern UND legt die MOD-Sample-Grid-Ebene darüber (Mashup)">🎛 MUTIEREN + MASHUP</button>
          <button class="winamp-btn" onclick="saveCustomSong()" title="Speichert die bearbeitete Version dauerhaft">💾 SPEICHERN</button>
          <button class="winamp-btn" onclick="resetCurrentSong()" title="${I18N.T('game.dyn.str.reset_title')}">↺ RESET</button>
          <button class="winamp-btn" onclick="applySoundbanksToCode()" title="${I18N.T('game.dyn.str.banks_title')}">${I18N.T('game.dyn.str.banks_btn')}</button>
        </div>
      </div>

      <!-- Code Editor with Live Flashing / Pulse -->
      <div id="strudel-editor-wrapper" class="strudel-editor-wrapper">
        <textarea id="strudel-editor" class="strudel-code" spellcheck="false" onfocus="WINAMP.userEditing=true" onblur="WINAMP.userEditing=false" onkeydown="handleEditorKeyDown(event)">${curCode}</textarea>
      </div>
    </div>

    <!-- v0.54: MOD-Sample-Mischer (Feedback: Mod-Samples witzig in die Strudel-Songs mashen) -->
    <div class="winamp-code-panel" style="margin-top:6px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span style="font-weight:bold;color:#c4b5fd;font-size:12px">${I18N.T('game.dyn.mix.title')}</span>
        <small style="color:#94a3b8">${I18N.T('game.dyn.mix.hint')}</small>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-top:6px">
        ${SGC_MOD_MIX.LANES.map(lk => {
          const st = SGC_MOD_MIX.laneState()[lk];
          return `<div class="item" style="padding:5px">
            <div style="display:flex;justify-content:space-between;font-size:11px"><b style="color:#7dd3fc">${lk.toUpperCase()}</b><small style="color:#64748b">${st && String(st.source).indexOf('user') === 0 ? 'USER' : 'SYNTH'}</small></div>
            <input type="range" min="0" max="100" value="${Math.round((st ? st.gain : 0.8) * 100)}" style="width:100%" oninput="SGC_MOD_MIX.setLane('${lk}',{gain:this.value/100})">
            <label style="font-size:10.5px;color:#94a3b8"><input type="checkbox" ${st && st.muted ? 'checked' : ''} onchange="SGC_MOD_MIX.setLane('${lk}',{muted:this.checked})"> Mute</label>
          </div>`;
        }).join('')}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        <button class="winamp-btn" onclick="SGC_MOD_MIX.playGrid(125,2,'groove')">${I18N.T('game.dyn.mix.test')}</button>
        <button class="winamp-btn" onclick="SGC_MOD_MIX.playHomage('lostpatrol',128)" title="Eigene Komposition im Amiga-Look (keine fremden Samples)">🛰 Lost-Patrol-Hommage</button>
        <button class="winamp-btn" onclick="SGC_MOD_MIX.playHomage('lotus',132)" title="Eigene Komposition im Amiga-Look (keine fremden Samples)">🏁 Lotus-Hommage</button>
        <label class="winamp-btn" style="cursor:pointer">${I18N.T('game.dyn.mix.user')}<input type="file" accept=".mod" style="display:none" onchange="if(this.files[0])SGC_MOD_MIX.loadUserFile(this.files[0]).then(r=>{if(typeof toast==='function')toast((r.ok?'🎛 ':'⚠ ')+r.msg);})"></label>
      </div>
    </div>

    <!-- Playlist Tabs -->
    <div class="winamp-tabs">
      <button class="winamp-tab ${WINAMP.tab==='theme'?'on':''}" onclick="WINAMP.tab='theme';showStrudelModal()">🎺 Stargate Themes (${getWinampTracksForTab('theme','',true).length}/${getWinampTracksForTab('theme','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='xcom'?'on':''}" onclick="WINAMP.tab='xcom';showStrudelModal()" title="6 klassische X-COM (1994) &amp; Terror from the Deep (1995) Tracks (4 Stufen)">🛸 X-COM / TFTD (${getWinampTracksForTab('xcom','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='planet'?'on':''}" onclick="WINAMP.tab='planet';showStrudelModal()" title="8 dynamische Planeten-Themes (4 Eskalationsstufen)">🪐 Planeten (${getWinampTracksForTab('planet','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='modmidi'?'on':''}" onclick="WINAMP.tab='modmidi';showStrudelModal()" title="Stargate MIDI-Bibliothek, Amiga .MOD Player &amp; Live Instrument Shuffle">🎹 MIDI / MOD &amp; Shuffle</button>
      <button class="winamp-tab ${WINAMP.tab==='core'?'on':''}" onclick="WINAMP.tab='core';showStrudelModal()">🛰 SGC Core (${getWinampTracksForTab('core','',true).length}/${getWinampTracksForTab('core','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='sa'?'on':''}" onclick="WINAMP.tab='sa';showStrudelModal()" title="${I18N.T('game.dyn.str.tab_sa_title')}">📦 Codevault (${getWinampTracksForTab('sa','',true).length}/${getWinampTracksForTab('sa','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='hit'?'on':''}" onclick="WINAMP.tab='hit';showStrudelModal()" title="80s/90s Hits – per Planetenfreischaltung (Codevault)">🎧 80s/90s Hits (${getWinampTracksForTab('hit','',true).length}/${getWinampTracksForTab('hit','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='q4'?'on':''}" onclick="WINAMP.tab='q4';showStrudelModal()" title="Qwen4 Local Subagent – Album „Local Dreams": Planeten-Songs werden durch Entdecken freigeschaltet">🎼 Qwen4 Album (${getWinampTracksForTab('q4','',true).length}/${getWinampTracksForTab('q4','',false).length})</button>
      <button class="winamp-tab ${WINAMP.tab==='seed'?'on':''}" onclick="WINAMP.tab='seed';showStrudelModal()">${I18N.T('game.dyn.str.tab_seed')}</button>
      <button class="winamp-tab ${WINAMP.tab==='midi'?'on':''}" onclick="WINAMP.tab='midi';showStrudelModal()">🎛 MIDI Controller</button>
      <button class="winamp-tab ${WINAMP.tab==='settings'?'on':''}" onclick="WINAMP.tab='settings';showStrudelModal()">${I18N.T('game.dyn.str.tab_settings')}</button>
      <div style="flex:1"></div>
      <button class="winamp-btn" style="padding:2px 8px;font-size:10.5px;border-color:#38bdf8;color:#7dd3fc" onclick="if(typeof SGC_SHUFFLE!=='undefined')SGC_SHUFFLE.shuffleNow();showStrudelModal()" title="Instrumenten-Rack sofort wechseln">🔀 ${typeof SGC_SHUFFLE!=='undefined'?SGC_SHUFFLE.getRack().icon:'🔀'} Shuffle</button>
      <input type="text" id="winamp-search" placeholder="${I18N.T('game.dyn.str.search_ph')}" value="${WINAMP.searchQuery}" oninput="WINAMP.searchQuery=this.value;renderWinampPlaylistItems()" style="background:#0b111a;color:#fff;border:1px solid #374151;font-size:11px;padding:2px 6px;border-radius:3px;max-width:120px">
    </div>
    ${(STRUDEL_TRACKS[curTrack]&&STRUDEL_TRACKS[curTrack].stages)?`
    <div style="display:flex;align-items:center;gap:6px;padding:5px 10px;background:#0a1320;border-bottom:1px solid #1e293b;font-size:11px">
      <span style="color:#38bdf8;font-weight:bold">🎚 DYNAMIK-STUFE:</span>
      ${['0: Recon','1: Kontakt','2: Gefecht','3: Climax'].map((lbl,si)=>`<button class="winamp-btn" style="padding:2px 8px;font-size:10px;${(STRUDEL.dynamicStage||0)===si?'background:#0284c7;border-color:#7dd3fc;color:#fff':''}" onclick="if(typeof MUSIC_PROGRESS!=='undefined')MUSIC_PROGRESS.setStage(${si});showStrudelModal()">${lbl}</button>`).join('')}
    </div>`:''}

    <!-- Playlist View -->
    <div id="winamp-playlist-container">
      ${renderWinampPlaylistHTML(curTrack)}
    </div>

    <!-- Bottom status bar -->
    <div style="padding:6px 10px;background:#111827;border-top:1px solid #374151;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8;gap:8px;flex-wrap:wrap">
      <span>SGC SoundEngine v0.43 · Strudel · X-COM/TFTD · MIDI/MOD Shuffle · <b style="color:#c4b5fd">♥ Huge Thanks to Switch Angel</b> · AGPL-3.0-or-later</span>
      <button class="winamp-btn" onclick="closeWinampModal()">${I18N.T('game.dyn.str.close_esc')}</button>
    </div>
  </div>`;

  WINAMP.startVis();
}

window.updateMidiStatusUI = function(){
  if(typeof WINAMP!=='undefined'&&WINAMP.tab==='midi'&&$('modal')&&$('modal').style.display==='flex'){
    const container=$('winamp-playlist-container');
    if(container){
      const curTrack=(typeof STRUDEL!=='undefined'&&STRUDEL.currentTrack)||'base';
      container.innerHTML=renderWinampPlaylistHTML(curTrack);
    }
  }
};

function generateNewSongFromContext(){
  if(typeof SONGGEN==='undefined'||!SONGGEN.generate)return;
  const ctx = (typeof C!=='undefined'&&C.active) ? SONGGEN.fromCombat(C,S) : null;
  const res = ctx || SONGGEN.generate({
    team: S ? S.roster.filter(m=>m.recruited&&!m.dead).map(m=>m.name).slice(0,4) : ['Jack O\'Neill','Samantha Carter'],
    planet: (typeof COLONY_UI!=='undefined'&&COLONY_UI.planet) || 'abydos',
    theme: 'desert',
    enemies: { jaffa: 6, elite: 2 },
    weapons: ['rifle','zat','staff'],
    day: S ? S.day : 1,
    title: 'SGC Seed Live Generation'
  });
  if(res && res.code){
    if(typeof STRUDEL!=='undefined'){
      STRUDEL.patterns.generated_seed = res.code;
      STRUDEL.currentTrack = 'generated_seed';
      STRUDEL.lastCode = res.code;
      if(typeof SFX!=='undefined') SFX.playTrack('generated_seed');
    }
    toast(I18N.T('game.dyn.str.toast_new_song',[res.seed.toString(16).toUpperCase(),res.scale,res.bpm]));
    WINAMP.tab = 'seed';
    showStrudelModal();
  }
}

function mutateCurrentSong(){
  if(typeof STRUDEL==='undefined'||typeof STRUDEL.mutateCode!=='function')return;
  const ed=$('strudel-editor');
  const fallback = STRUDEL.currentCode || (STRUDEL_TRACKS[STRUDEL.currentTrack] ? STRUDEL_TRACKS[STRUDEL.currentTrack].code : '');
  const curCode=(ed&&ed.value.trim())?ed.value:fallback;
  if(!curCode){
    toast(I18N.T('game.dyn.str.toast_no_mutate'));
    return;
  }
  const mutated=STRUDEL.mutateCode(curCode, 0.65);
  STRUDEL.customCode=mutated;
  STRUDEL.currentCode=mutated;
  if(ed)ed.value=mutated;
  STRUDEL.evaluate(mutated, true);
  toast(I18N.T('game.dyn.str.toast_mutated'));
  if(typeof updateWinampDisplay==='function')updateWinampDisplay();
}

// v0.54: Mutieren + Mashup — die Mutation läuft, darüber legt der MOD-Sample-Mischer
// seine eigene Groove-Ebene (Stil je Rack: X-COM-Rack → Lost-Patrol-Hommage, sonst groove).
function mutateAndMashup(){
  mutateCurrentSong();
  if(typeof SGC_MOD_MIX==='undefined')return;
  const bpm=(typeof STRUDEL!=='undefined'&&typeof STRUDEL.bpm==='number')?STRUDEL.bpm:125;
  const style=(typeof SGC_SHUFFLE!=='undefined'&&SGC_SHUFFLE.currentRackId==='xcom_sc55')?'lostpatrol':'groove';
  SGC_MOD_MIX.mashup(bpm,style);
  if(typeof setCinematicBanner==='function')setCinematicBanner('🎛 MASHUP AKTIV','Strudel-Mutation + MOD-Sample-Grid ('+style+')', '#c4b5fd');
}

function saveCustomSong(){
  const ed = $('strudel-editor');
  const code = ed ? ed.value : (STRUDEL.currentCode || '');
  if(typeof STRUDEL!=='undefined'&&typeof STRUDEL.saveCustomTrack==='function'){
    const res = STRUDEL.saveCustomTrack(`Remix ${STRUDEL.currentTrack}`, code);
    if(res && res.ok){
      toast(res.msg);
      WINAMP.tab = 'seed';
      showStrudelModal();
    }
  }
}

function toggleAudioDance(){
  if(typeof S!=='undefined'&&S){
    S.audioDance = (S.audioDance === false) ? true : false;
    save();
    toast(I18N.T('game.dyn.str.dance_label')+(S.audioDance ? I18N.T('game.dyn.str.dance_on') : I18N.T('game.dyn.str.off')));
    showStrudelModal();
  }
}

function toggleControllerRumble(){
  if(typeof S!=='undefined'&&S){
    S.controllerVibration = (S.controllerVibration === false) ? true : false;
    save();
    toast(I18N.T('game.dyn.str.rumble_label')+(S.controllerVibration ? I18N.T('game.dyn.str.on') : I18N.T('game.dyn.str.off')));
    showStrudelModal();
  }
}

// ===================== Tastenbelegung (Controls & Remapping) =====================
let remappingAction = null;

function showKeybindModal(){
 hideMenu();
 const m=$('modal');if(!m)return;
 const binds=(typeof S!=='undefined'&&S&&S.keybinds)||defaultKeybinds();
 const labels={
  moveUp:I18N.T('game.dyn.kb.act.moveUp'),
  moveDown:I18N.T('game.dyn.kb.act.moveDown'),
  moveLeft:I18N.T('game.dyn.kb.act.moveLeft'),
  moveRight:I18N.T('game.dyn.kb.act.moveRight'),
  rotateLeft:I18N.T('game.dyn.kb.act.rotateLeft'),
  rotateRight:I18N.T('game.dyn.kb.act.rotateRight'),
  cycleGfx:I18N.T('game.dyn.kb.act.cycleGfx'),
  nextUnit:I18N.T('game.dyn.kb.act.nextUnit'),
  endTurn:I18N.T('game.dyn.kb.act.endTurn'),
  pause:I18N.T('game.dyn.kb.act.pause'),
  zoomIn:I18N.T('game.dyn.kb.act.zoomIn'),
  zoomOut:I18N.T('game.dyn.kb.act.zoomOut'),
  overwatch:I18N.T('game.dyn.kb.act.overwatch')
 };
 m.style.display='flex';
 m.innerHTML=`<div class="mbox" style="max-width:540px">
  <h3>${I18N.T('game.dyn.kb.title')}</h3>
  <div class="mbody">
   <p style="color:#94a3b8;margin-bottom:8px">${I18N.T('game.dyn.kb.hint')}</p>
   <table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:13px">
    <thead><tr style="border-bottom:1px solid #334155;color:#e8b040;text-align:left"><th style="padding:6px">${I18N.T('game.dyn.kb.th.action')}</th><th style="padding:6px">${I18N.T('game.dyn.kb.th.key')}</th><th style="padding:6px;text-align:right">${I18N.T('game.dyn.kb.th.action')}</th></tr></thead>
    <tbody>
      ${Object.entries(labels).map(([actKey,label])=>{
        const curKey=binds[actKey]||'-';
        const isRemap=remappingAction===actKey;
        return `<tr style="border-bottom:1px solid #1e293b">
          <td style="padding:6px">${label}</td>
          <td style="padding:6px"><code style="background:#0f172a;padding:3px 8px;border-radius:4px;color:${isRemap?'#38bdf8':'#4ade80'};border:1px solid ${isRemap?'#38bdf8':'#334155'}">${isRemap?I18N.T('game.dyn.kb.press'):curKey}</code></td>
          <td style="padding:6px;text-align:right"><button class="small" onclick="startRemapKey('${actKey}')">${isRemap?I18N.T('game.dyn.btn.cancel'):I18N.T('game.dyn.kb.change')}</button></td>
        </tr>`;
      }).join('')}
    </tbody>
   </table>
   <div style="display:flex;gap:8px;margin-top:10px">
    <button class="small" onclick="resetKeybinds()">${I18N.T('game.dyn.kb.reset')}</button>
    <div style="flex:1"></div>
    <button onclick="$('modal').style.display='none';remappingAction=null">${I18N.T('game.dyn.kb.done')}</button>
   </div>
  </div>
 </div>`;
}

function startRemapKey(action){
 if(remappingAction===action)remappingAction=null;
 else remappingAction=action;
 showKeybindModal();
}

function resetKeybinds(){
 if(typeof S!=='undefined'&&S)S.keybinds=defaultKeybinds();
 try{localStorage.removeItem('sgc_keybinds');}catch(e){}
 remappingAction=null;
 toast(I18N.T('game.dyn.toast.keybinds_reset'));
 showKeybindModal();
}

// ===================== Hilfe-Modal =====================
function showHelp(){
 hideMenu();
 const m=$('modal');
 m.style.display='flex';
 m.innerHTML=`<div class="mbox help">
  <h3>${I18N.T('game.dyn.help.title')}</h3>
  <div class="mbody">
   <h4>${I18N.T('game.dyn.help.h1')}</h4>
   <div>${I18N.T('game.dyn.help.t1')}</div>
   <h4>${I18N.T('game.dyn.help.h2')}</h4>
   <div>${I18N.T('game.dyn.help.t2')}</div>
   <h4>${I18N.T('game.dyn.help.h3')}</h4>
   <div>${I18N.T('game.dyn.help.s1')}</div>
   <div>${I18N.T('game.dyn.help.s2')}</div>
   <div>${I18N.T('game.dyn.help.s3')}</div>
   <div>${I18N.T('game.dyn.help.s4')}</div>
   <h4>${I18N.T('game.dyn.help.h4')}</h4>
   <div>${I18N.T('game.dyn.help.t4')}</div>
  </div>
  <button onclick="$('modal').style.display='none'">${I18N.T('game.dyn.help.understood')}</button>
 </div>`;
}

// ===================== Header =====================
function renderHeader(){
 const ch=CHAPTERS[S.chapter]||CHAPTERS[0];
 $('res').innerHTML=Object.keys(S.res).map(k=>`<span class="res" title="${(isEn()?RES_EN:RES_DE)[k]}">${RES_ICON[k]} ${Math.floor(S.res[k])}</span>`).join('')+
  `<span class="res" title="${I18N.T('game.dyn.res.research')}">🔬 ${Math.floor(S.research.rp)}</span>`;
 const cmd=(typeof COMMANDERS!=='undefined'&&COMMANDERS[S.commander])||COMMANDERS.hammond;
 $('chap').innerHTML=`<b>${L_(ch,'title')}</b><small>${L_(ch,'sub')} · 🎖 ${cmd.name}</small>`;
 const pw=powerGen(),pu=powerUse();
 const D=diff();
 $('round').innerHTML=`${I18N.T('game.dyn.day')} <b>${S.day}</b> · <span class="integ" title="${I18N.T('game.dyn.power.tooltip')}">⚡ ${pw>=pu?pw-pu:0}/${pw} ${bar(pw>=pu?100:pu/pw*100,pw>=pu?'#4ade80':'#ef4444')}</span> · <span class="diff" style="color:${D.color}" title="${I18N.T('game.dyn.diff.tooltip')}">⚔ ${L_(D,'name')}</span>`;
 const gb=$('gfx-btn');
 if(gb){
  const gm=typeof getGfxMode==='function'?getGfxMode():'webgl3d';
  gb.textContent=gm==='ascii'?'⌨ ASCII':gm==='webgl3d'?'🌐 3D-VOXEL':gm==='topdown'?'🗺 2D':'🖥 PIXEL';
 }
 if(GR.phase!=='idle'&&(!$('gate-overlay')||$('gate-overlay').style.display==='none'||$('gate-overlay').style.display==='')){
  GR.phase='idle';
 }
  // v0.47-Self-Heal: Hängt C.active fest, während das Combat-Overlay schon versteckt
 // ist, bliebe der "Tag beenden"-Knopf für immer disabled — doDay() kann den Zustand
 // dann nicht mehr heilen, weil der Knopf nie geklickt werden kann. Dieselbe Regel
 // wie in doDay() hier anwenden, damit JEGLICHER Render den Knopf zurückerhält.
 if(C.active){
  const ov=$('combat-overlay');
  if(!ov||ov.style.display==='none'||ov.style.display===''){ C.active=false; }
 }
 $('go').disabled=!!S.over;
 $('go').title=S.over?I18N.T('game.dyn.go.over'):C.active?I18N.T('game.dyn.go.combat'):I18N.T('game.dyn.go.day');
 if(typeof updateDeskBadge==='function')updateDeskBadge();
}

// ===================== Basis (Shelter-Grid + Raum-Innenansicht + Entschlackte Seitenleiste) =====================
function renderBaseSide(){
 const pw=powerGen(),pu=powerUse(),ok=pw>=pu;
 const en=isEn();
 const headlines=[
  I18N.T('game.dyn.headline.0'),
  I18N.T('game.dyn.headline.1'),
  I18N.T('game.dyn.headline.2'),
  I18N.T('game.dyn.headline.3'),
  I18N.T('game.dyn.headline.4')
 ];
 const headline=headlines[(Math.max(1,S.day)-1)%headlines.length];
 const activeStaff=S.roster.filter(m=>m.recruited&&!m.dead).length;
 let h=`<section class="base-news" aria-label="Mountain Network Nachrichten">
  <div class="base-news-head"><span>⦿ MOUNTAIN NETWORK</span><b><i></i> ${I18N.T('game.dyn.mountain.news')}</b></div>
  <div class="base-news-tag">${I18N.T('game.dyn.mountain.issue')} ${String(S.day).padStart(2,'0')} · CHEYENNE MOUNTAIN</div>
  <div class="base-news-title">${headline}</div>
  <div class="base-news-footer"><span>${I18N.T('game.dyn.mountain.staff')} <b>${activeStaff}</b></span><span>${I18N.T('game.dyn.mountain.gfx')} <b>${(S.gfxMode||'pixel').toUpperCase()}${S.gfxLockActive?' 🔒':''}</b></span></div>
 </section>`;
 // Wenn ein Raum ausgewählt ist: Begehbare Innenansicht + Phase-6.2 Raum-Ambiente anzeigen (ROADMAP §1.5.3 / §6.2)
 if(B.selRoom&&S.base.rooms[B.selRoom]){
  const selR=S.base.rooms[B.selRoom];
  const ambLv=Math.max(1,Math.min(28,ROWS-selR.y));
  let ambBadge='';
  if(typeof ROOM_AMBIENCE!=='undefined'&&typeof ROOM_AMBIENCE.getAmbienceProfile==='function'){
   const lang=(typeof I18N!=='undefined'&&I18N.lang)?I18N.lang:'de';
   const prof=ROOM_AMBIENCE.getAmbienceProfile(ambLv,{asciiMode:(S.gfxMode==='ascii')});
   const lvInfo=ROOM_AMBIENCE.LEVELS[prof.level];
   ambBadge=`<div style="display:flex;justify-content:space-between;align-items:center;font-size:10.5px;color:#94a3b8;margin-top:4px;font-family:monospace"><span>🎧 ${ROOM_AMBIENCE.t(lang,'title')}: <b style="color:${lvInfo?lvInfo.color:'#7dd3fc'}">L${prof.level} · ${prof.zone}</b></span><span>${prof.baseFreqHz}Hz · ${prof.bpm} BPM</span></div>`;
  }
  h+=`<div class="item" style="border-color:#4fc3f7;padding:6px">
   <canvas id="room-interior-cv" width="290" height="128" style="width:100%;height:auto;border:1px solid #33465f"></canvas>
   ${ambBadge}
  </div>`;
 }
 h+=`<div style="display:flex;gap:6px;margin-bottom:6px">
  <button style="flex:1;border-color:#e8b040;color:#e8b040" onclick="showClipboardModal()">${I18N.T('game.dyn.btn.hammond')}</button>
  ${S.roster[12]&&S.roster[12].recruited?`<button ${S.sandUsed?'disabled':''} onclick="act(sandwich())" title="${I18N.T('game.dyn.sandwich.title')}">${I18N.T('game.dyn.btn.sandwich')}</button>`:''}
 </div>`;
 h+=`<h3>${I18N.T('game.dyn.power')}</h3><div class="gbox">${I18N.T('game.dyn.power.prod')} <b style="color:${ok?'#4ade80':'#ef4444'}">${pw}</b> · ${I18N.T('game.dyn.power.cons')} <b>${pu}</b> ${ok?'✔':I18N.T('game.dyn.power.offline')}</div>`;
 // Entschlacktes Seitenmenü: Kompakte Karte für Waffenkammer, Werkstatt & Hauptlager (statt langer Inline-Crafting-Liste)
 if(S.inventory){
  const totalWeapons=Object.values(S.inventory.weapons||{}).reduce((a,b)=>a+(b||0),0);
  const totalArmor=Object.values(S.inventory.armor||{}).reduce((a,b)=>a+(b||0),0);
  const totalSpecial=Object.values(S.inventory.specials||S.inventory.special||{}).reduce((a,b)=>a+(b||0),0);
  h+=`<div class="item" style="border-color:#f59e0b;margin:8px 0;background:linear-gradient(145deg,#1c160c,#0b111b);padding:10px">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
    <h3 style="margin:0;font-size:13px;color:#fbbf24">🛠 ${I18N.T('game.dyn.arsenal')}</h3>
    <span class="tag" style="background:#78350f;color:#fef08a">${en?'Level 15/16 & 4':'Ebene 15/16 & 4'}</span>
   </div>
   <div style="font-size:11.5px;color:#cbd5e1;margin-bottom:8px">
    🔫 ${en?'Weapons':'Waffen'}: <b>${totalWeapons}</b> · 🛡 ${en?'Armor':'Rüstung'}: <b>${totalArmor}</b> · ✚ ${en?'Specials':'Spezial'}: <b>${totalSpecial}</b>
   </div>
   <div style="display:flex;gap:5px">
    <button class="small" style="flex:1;background:#78350f;border-color:#f59e0b;color:#fef08a;font-weight:bold;padding:6px" onclick="showArmoryModal('workshop')">🛠 ${en?'Workshop & Crafting':'Werkstatt & Bau'}</button>
    <button class="small" style="flex:1;background:#1e293b;border-color:#38bdf8;color:#bae6fd;font-weight:bold;padding:6px" onclick="showArmoryModal('storage')">📦 ${en?'Storage & Armory':'Lager & Arsenal'}</button>
   </div>
  </div>`;
 }
 h+=`<h3>${I18N.T('game.dyn.build')}</h3>`;
 if(B.buildMode){
  h+=`<div class="warnbox item">${I18N.T('game.dyn.build.mode',[L_(ROOMS[B.buildType],'name')])} <button onclick="B.buildMode=false;renderAll()">${I18N.T('game.dyn.btn.cancel')}</button></div>`;
 } else {
  h+=`<div class="bgrid">`+Object.keys(ROOMS).filter(t=>t!=='gate').map(t=>{
   const R=ROOMS[t],cost=Object.entries(R.cost).map(e=>RES_ICON[e[0]]+e[1]).join(' ')||'–';
   return `<button class="item" style="text-align:left" onclick="B.buildMode=true;B.buildType='${t}';renderAll()"><b>${R.icon} ${L_(R,'name')}</b><br><small>${L_(R,'desc')} · ${cost} · ${R.power>0?'+':''}${R.power}P</small></button>`;
  }).join('')+`</div>`;
 }
 h+=`<h3>${I18N.T('game.dyn.rooms')} <small>${I18N.T('game.dyn.rooms.hint')}</small></h3>`;
 const rooms=Object.values(S.base.rooms);
 const allRec=S.roster.filter(m=>m&&m.recruited&&!m.dead);
 h+=rooms.map(r=>{
  const R=ROOMS[r.type],out=roomOutput(r);
  const staff=r.staff.map(id=>S.roster[id]).filter(m=>m&&m.recruited&&!m.dead);
  const canAdd=R.staff>0 && staff.length<R.staff;
  const assignable=canAdd?allRec.filter(m=>m.room!==r.id):[];
  return `<div class="item ${B.selRoom===r.id?'warnbox':''}" style="cursor:pointer" onclick="B.selRoom=${r.id};roomMotifN22('${r.type}');renderAll()">
   <b>${R.icon} ${L_(R,'name')}</b> ${r.type!=='gate'?`<button class="small" style="float:right" onclick="event.stopPropagation();act(demolishRoom(${r.id}))">✕</button>`:''}
   <br><small>${r.type==='medbay'?`🛏 ${staff.length}/${R.staff} Betten`:I18N.T('game.dyn.room.staff',[staff.length,R.staff])} ${out?`· Output ${out}`:''}</small>
   ${staff.length?`<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">${staff.map(m=>`<span class="tag" style="background:#16263a;border:1px solid #38bdf8;color:#e0f2fe;display:inline-flex;align-items:center;gap:4px">👤 ${m.name.split(' ')[0]} <button style="background:none;border:none;color:#f87171;padding:0 2px;font-size:10px;cursor:pointer" title="Abziehen" onclick="event.stopPropagation();act(assignRoom(${m.id},-1))">✕</button></span>`).join('')}</div>`:''}
   ${canAdd&&assignable.length?`<select style="width:100%;margin-top:5px;font-size:11px;padding:3px 5px;background:#0a1220;border-color:#334155" onclick="event.stopPropagation()" onchange="event.stopPropagation();if(this.value!=='')act(assignRoom(parseInt(this.value),${r.id}))">
    <option value="">+ ${r.type==='medbay'?I18N.T('game.dyn.base.assign_bed_ph'):I18N.T('game.dyn.base.assign_staff_ph')}</option>
    ${assignable.map(m=>`<option value="${m.id}">${m.name} (${m.hp}/${m.maxHp} HP${m.room>=0?' · versetzen':''})</option>`).join('')}
   </select>`:''}
   ${r.type==='medbay'?`<button class="small" style="background:#134e4a;border-color:#2dd4bf;color:#ccfbf1;margin-top:6px;width:100%" onclick="event.stopPropagation();setTab('medbay')">${I18N.T('game.dyn.btn.medbay_open')}</button>`:''}
   ${r.type==='lab'?`<button class="small" style="background:#0e7490;border-color:#38bdf8;color:#cffafe;margin-top:6px;width:100%" onclick="event.stopPropagation();showResearchModal()">${I18N.T('game.dyn.btn.lab_open')}</button>`:''}
   <div style="font-size:10px;color:#a78bfa;margin-top:4px;width:100%">👥 ${I18N.T('game.dyn.room.residents')}: ${sciNames(r.type)}</div>
   <div style="display:flex;gap:6px;margin-top:6px;width:100%">
     <button class="small" style="background:#3b0764;border-color:#a78bfa;color:#e9d5ff" onclick="event.stopPropagation();showRoomScene('${r.type}')">💬 ${I18N.T('game.dyn.room.talk')}</button>
     <span style="color:#facc15;font-size:11px" title="Raum-Stufe">${'★'.repeat(r.lvl||1)}${'☆'.repeat(3-(r.lvl||1))}</span>
     ${(r.lvl||1)<3?`<button class="small" style="flex:1;background:#713f12;border-color:#facc15;color:#fef08a" onclick="event.stopPropagation();upgradeRoom(${r.id})" title="⛏${40*(r.lvl||1)} ⚙${20*(r.lvl||1)}">${I18N.T('game.dyn.room.upgrade',[(r.lvl||1)+1])} ⛏${40*(r.lvl||1)} ⚙${20*(r.lvl||1)}</button>`:`<span style="flex:1;text-align:center;color:#facc15;font-size:11px">${I18N.T('game.dyn.room.max')}</span>`}
   </div>
   ${(r.type==='armory'||r.type==='workshop'||r.type==='storage')?`<button class="small" style="background:#78350f;border-color:#f59e0b;color:#fef08a;margin-top:6px;width:100%" onclick="event.stopPropagation();showArmoryModal('${r.type}')">🛠 ${en?'Open '+L_(R,'name'):L_(R,'name')+' öffnen'}</button>`:''}</div>`;
 }).join('');
 const qTech = S.research && S.research.queue ? getTech(S.research.queue) : null;
  const doneCount = (S.research && S.research.done && S.research.done.length) || 0;
  h+=`<div class="item" style="border-color:#0891b2;margin-top:12px;background:linear-gradient(145deg,#0c1a29,#09121c);padding:10px">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
    <h3 style="margin:0;font-size:13px;color:#38bdf8">🔬 ${I18N.T('game.dyn.research')}</h3>
    <span class="tag" style="background:#0e7490;color:#cffafe">${doneCount}/${TECH.length} ${en?'Researched':'Erforscht'}</span>
   </div>
   <div style="font-size:12px;margin-bottom:6px">
    ${qTech?`<b>${qTech.name}</b><br><small style="color:#94a3b8">${qTech.desc}</small><div style="margin-top:4px">${bar(S.research.rp/qTech.cost*100,'#38bdf8')} <span style="font-size:11px;color:#cbd5e1">${Math.floor(S.research.rp)}/${qTech.cost} RP</span></div>`:`<span style="color:#94a3b8">${I18N.T('game.dyn.research.none')}</span>`}
   </div>
   <button class="small" style="width:100%;background:#0e7490;border-color:#38bdf8;color:#cffafe;font-weight:bold;padding:5px" onclick="showResearchModal()">${I18N.T('game.dyn.btn.lab_open')}</button>
  </div>`;
  if(S.memorial.length){
  h+=`<h3>${I18N.T('game.dyn.memorial')}</h3><div class="gbox" style="border-color:#ef4444">${S.memorial.map(n=>`<div>🕯 ${n}</div>`).join('')}<button class="btn small" style="margin-top:6px;width:100%;background:#3b1e2a;border-color:#f43f5e;color:#fecdd3" onclick="if(typeof SFX!=='undefined'&&SFX.playTrack)SFX.playTrack('theme_funeral');toast(I18N.T('game.dyn.toast.funeral'))">${I18N.T('game.dyn.btn.funeral_play')}</button></div>`;
 }
 $('base-side').innerHTML=h;
 if(B.selRoom&&S.base.rooms[B.selRoom]&&typeof drawRoomInteriorCanvas==='function'){
  drawRoomInteriorCanvas($('room-interior-cv'),S.base.rooms[B.selRoom]);
 }
}

// ===================== Sternenkarte =====================
function drawMap(cv,now){
 if(((typeof getGfxMode==='function'&&getGfxMode()==='webgl3d')||(typeof GL3D!=='undefined'&&GL3D.mapHoloMode))&&typeof GL3D!=='undefined'&&typeof GL3D.renderStarMap==='function'){
  GL3D.renderStarMap(cv,now);return;
 }
 const c=cv.getContext('2d'),W=cv.width,Ht=cv.height;
 let g=c.createRadialGradient(W/2,Ht/2,50,W/2,Ht/2,W*.7);g.addColorStop(0,'#101a2e');g.addColorStop(1,'#04060b');c.fillStyle=g;c.fillRect(0,0,W,Ht);
 [[220,140,'#3b1d6e'],[640,360,'#0e3a55'],[820,150,'#5a1a2a']].forEach(([x,y,col])=>{const n=c.createRadialGradient(x,y,0,x,y,220);n.addColorStop(0,col+'66');n.addColorStop(1,col+'00');c.fillStyle=n;c.fillRect(x-220,y-220,440,440);});
 STARS.forEach(s=>{c.fillStyle=`rgba(255,255,255,${.35+.35*Math.sin(now/900+s.p)})`;c.fillRect(s.x,s.y,s.r,s.r);});
 c.strokeStyle='rgba(79,195,247,.07)';c.lineWidth=1;
 for(let x=0;x<W;x+=60){c.beginPath();c.moveTo(x,0);c.lineTo(x,Ht);c.stroke();}
 for(let y=0;y<Ht;y+=60){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
 MAP.nodes=[];const sgc=PLANETS.sgc;
 const vis=id=>PLANETS[id].ch<=S.chapter;
 const openList=openMissions();
 for(const id in PLANETS){if(!vis(id))continue;const P=PLANETS[id];if(P.sgc)continue;
  const disc=S.planets[id]&&S.planets[id].disc;
  if(!disc&&!openList.some(o=>o.planet===id))continue;
  c.setLineDash(disc?[]:[3,7]);
  c.strokeStyle=disc?'rgba(79,195,247,.4)':'rgba(120,140,170,.25)';
  c.globalAlpha=disc?.5+.25*Math.sin(now/500):1;
  c.beginPath();c.moveTo(sgc.x,sgc.y);c.lineTo(P.x,P.y);c.stroke();
  c.globalAlpha=1;c.setLineDash([]);}
 for(const id in PLANETS){if(!vis(id))continue;const P=PLANETS[id],disc=S.planets[id]&&S.planets[id].disc;
  const _sig=!disc&&openList.some(o=>o.planet===id);
  if(!disc&&!_sig)continue;
  const r=P.sgc?20:disc?14:11;MAP.nodes.push({id,x:P.x,y:P.y,r:r+8});
  if(MAP.sel===id){c.strokeStyle='#fff';c.lineWidth=2;c.setLineDash([4,3]);c.beginPath();c.arc(P.x,P.y,r+14,0,7);c.stroke();c.setLineDash([]);}
  const col=P.sgc?'#4fc3f7':disc?(P.type==='hostile'?'#ef4444':P.type==='empty'?'#4ade80':P.type==='space'?'#a78bfa':'#facc15'):'#5a6a80';
  const gl=c.createRadialGradient(P.x,P.y,2,P.x,P.y,r*2.4);gl.addColorStop(0,col+'88');gl.addColorStop(1,col+'00');c.fillStyle=gl;c.beginPath();c.arc(P.x,P.y,r*2.4,0,7);c.fill();
   if(!disc){c.fillStyle='rgba(27,36,51,.55)';c.strokeStyle='rgba(138,154,176,.5)';c.lineWidth=1.5;c.setLineDash([2,4]);c.beginPath();c.arc(P.x,P.y,7,0,7);c.fill();c.stroke();c.setLineDash([]);}

  else if(P.sgc){c.fillStyle='#0f2a3f';c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(P.x,P.y,r,0,7);c.fill();c.stroke();
   c.beginPath();c.arc(P.x,P.y,r-8,0,7);c.stroke();c.fillStyle=col;for(let i=0;i<7;i++){const a=i/7*6.28;c.fillRect(P.x+Math.cos(a)*(r-3)-1,P.y+Math.sin(a)*(r-3)-1,3,3);}}
  else{const pg=c.createRadialGradient(P.x-4,P.y-4,2,P.x,P.y,r);
   const base=P.type==='hostile'?'#7a2a2a':P.type==='empty'?'#2a5a4a':P.type==='space'?'#241a40':'#4a5a3a';
   pg.addColorStop(0,shade(base,50));pg.addColorStop(1,base);c.fillStyle=pg;c.beginPath();c.arc(P.x,P.y,r,0,7);c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke();}
  const hasM=openList.some(o=>o.planet===id);
  if(hasM){c.fillStyle='#f2c230';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText('!',P.x+r+6,P.y-r+4+Math.sin(now/250)*2);}
  if(disc||P.sgc){c.fillStyle=disc?'#d6e4f0':'#6b7a90';c.font='12px sans-serif';c.textAlign='center';c.fillText(P.name,P.x,P.y+r+18);}
 }
 c.textAlign='left';
 c.fillStyle='rgba(6,10,16,.7)';c.fillRect(8,Ht-40,232,32);c.font='11px sans-serif';
 [['#ef4444',I18N.T('game.dyn.legend.hostile')],['#facc15',I18N.T('game.dyn.legend.neutral')],['#4ade80',I18N.T('game.dyn.legend.empty')],['#a78bfa',I18N.T('game.dyn.legend.space')]].forEach(([col,l],i)=>{c.fillStyle=col;c.fillRect(14+(i%2)*116,Ht-32,8,8);c.fillStyle='#b8c6d6';c.fillText(l,26+(i%2)*116,Ht-24);});
}
function selectTeamPreset(teamId){
 document.querySelectorAll('.tpick').forEach(cb=>{
  const m=S.roster[parseInt(cb.value)];
  if(m&&!cb.disabled){
   const mt=m.team||(m.sg1?'sg1':'sg2');
   cb.checked=(mt===teamId);
  }
 });
}
function getAutoResolveForecast(mission, teamIds){
 if(!mission)return null;
 if(mission.tutorial||mission.peaceful||mission.type==='boss'||(mission.enemies&&mission.enemies.goauld)){
  return {eligible:false,reason:I18N.T('game.dyn.autoresolve.boss_locked')};
 }
 const squad=(teamIds||[]).map(id=>S.roster[id]).filter(m=>m&&!m.dead);
 if(!squad.length)return {eligible:false,reason:I18N.T('game.dyn.autoresolve.no_team')};
 let squadPower=0;
 squad.forEach(m=>{
  const w=WEAPONS[m.weapon]||WEAPONS.rifle;
  const avgDmg=((w.min||10)+(w.max||15))/2;
  const hpRatio=Math.max(0.35,m.hp/(m.maxHp||1)); // v0.61/N15: sanftere Verwundungs-Strafe in der Prognose
  const lvlBonus=1+((m.lvl||1)-1)*0.1;
  squadPower+=(avgDmg*2.5+m.hp*0.5)*lvlBonus*hpRatio;
 });
 let enemyPower=0;
 if(mission.enemies){
  Object.entries(mission.enemies).forEach(([type,count])=>{
   const edef=ENEMIES[type]||{hp:20,weapon:'staff'};
   const ew=WEAPONS[edef.weapon]||WEAPONS.staff;
   const eAvg=((ew.min||10)+(ew.max||15))/2;
   enemyPower+=count*(eAvg*2.2+(edef.hp||20)*0.5);
  });
 }
 if(enemyPower<10)enemyPower=10;
 // v0.61/N15: Schwierigkeit fließt in den Schnellkampf — vorher war easy==hard
 const D=diff();
 squadPower*=(D.playerDmg||1);
 enemyPower*=(D.enemyCount||1)*(((D.enemyHp||1)+(D.enemyDmg||1))/2);
 const ratio=squadPower/enemyPower;
 let winChance=Math.round((ratio/(ratio+0.8))*100); // v0.61/N15: mildere Kurve — Normal-Kap.0 lag bei 24–40%
 winChance=Math.max(10,Math.min(95,winChance));
 let injuryRisk='niedrig';
 if(winChance<55)injuryRisk='hoch';
 else if(winChance<75)injuryRisk='mittel';
 return {
  eligible:true,
  winChance,
  injuryRisk,
  squadPower:Math.round(squadPower),
  enemyPower:Math.round(enemyPower)
 };
}

function autoResolveMission(mission, teamIds){
 const forecast=getAutoResolveForecast(mission, teamIds);
 if(!forecast||!forecast.eligible){
  toast(forecast?forecast.reason:I18N.T('game.dyn.autoresolve.no_team'));
  return;
 }
 const roll=Math.random()*100;
 const victory=roll<forecast.winChance;
 const squad=(teamIds||[]).map(id=>S.roster[id]).filter(m=>m&&!m.dead);
 if(victory){
  if(typeof sfx==='function')sfx('victory');
  const lootEarned={};
  if(mission.reward){
   Object.entries(mission.reward).forEach(([k,v])=>{
    const amt=Math.max(1,Math.round(v*0.75));
    S.res[k]=(S.res[k]||0)+amt;
    lootEarned[k]=amt;
   });
  }
  if(S.research){
   const rpGain=Math.round(15*0.75);
   S.research.rp=(S.research.rp||0)+rpGain;
   S.integrity=Math.min(100,(S.integrity||100)+2); // v0.61/N15: Sieg stabilisiert den Berg (+2)
  }
  squad.forEach(m=>{
   m.xp=(m.xp||0)+Math.max(1,Math.round(15*0.75));
   const wound=rnd(4,16);
   m.hp=Math.max(1,m.hp-wound);
  });
  if(squad.length>0&&Math.random()<0.45){
   const victim=squad[Math.floor(Math.random()*squad.length)];
   victim.injuries=(victim.injuries||0)+1;
  }
  if(!mission.repeatable&&!S.done.includes(mission.id))S.done.push(mission.id);
  if(mission.recruit!==undefined&&S.roster[mission.recruit]&&!S.roster[mission.recruit].recruited){
   S.roster[mission.recruit].recruited=true;
  }
  if(typeof advanceQuests==='function')advanceQuests(mission.id);
  if(typeof checkChapterAdvance==='function')checkChapterAdvance();
  if(typeof MUSIC_PROGRESS!=='undefined'&&typeof MUSIC_PROGRESS.unlockForPlanet==='function'&&mission.planet){
   MUSIC_PROGRESS.unlockForPlanet(mission.planet);
  }
  const lootStr=Object.entries(lootEarned).map(([k,v])=>`${RES_ICON[k]||''}+${v}`).join(' ');
  toast(`${I18N.T('game.dyn.autoresolve.win')} (${lootStr||'Keine Beute'})`);
  if(typeof note==='function')note(`[SCHNELLKAMPF] ${L_(mission,'name')}: Sieg (${forecast.winChance}% Chance). Belohnungen verbucht (-25% Malus).`);
 }else{
  if(typeof sfx==='function')sfx('defeat');
  squad.forEach(m=>{
   m.hp=Math.max(1,Math.round(m.hp*0.4));
   if(Math.random()<0.6)m.injuries=(m.injuries||0)+1;
  });
  toast(I18N.T('game.dyn.autoresolve.defeat'));
  if(typeof note==='function')note(`[SCHNELLKAMPF] ${L_(mission,'name')}: Niederlage. Team evakuiert mit schweren Wunden.`);
 }
 if(typeof save==='function')save();
 renderAll();
}

function renderMapSide(){
 const en=isEn();
 const holoOn=typeof GL3D!=='undefined'&&((typeof getGfxMode==='function'&&getGfxMode()==='webgl3d')||GL3D.mapHoloMode);
 const holoBar=`<div style="margin-bottom:8px"><button class="btn small" style="width:100%;border-color:${holoOn?'#38bdf8':'#475569'};color:${holoOn?'#7dd3fc':'#cbd5e1'};background:${holoOn?'rgba(14,165,233,0.18)':'#0f172a'}" onclick="if(typeof GL3D!=='undefined'){GL3D.mapHoloMode=!GL3D.mapHoloMode;renderAll();}">🌐 ${en?'3D Hologram Projection: '+(holoOn?'ACTIVE':'OFF'):'3D-Hologramm-Projektion: '+(holoOn?'AKTIV':'AUS')}</button></div>`;
 const openList=openMissions();
 const _dp=id=>(S.planets[id]&&S.planets[id].disc)||id==='sgc';
 const openDisc=openList.filter(m=>!m.planet||_dp(m.planet));
 const signals=openList.filter(m=>m.planet&&!_dp(m.planet));
 if(!MAP.sel){
  $('map-side').innerHTML=holoBar+`<h3>${I18N.T('game.dyn.map.title')}</h3><p class="dim">${I18N.T('game.dyn.map.hint')}</p>
  <h3>${I18N.T('game.dyn.map.open')} (${openDisc.length})</h3>`+openDisc.map(m=>
   `<div class="item" onclick="MAP.sel='${m.planet}';renderAll()" style="cursor:pointer"><b>${L_(m,'name')}</b> <small style="color:#38bdf8">${(S.planets[m.planet]&&S.planets[m.planet].disc&&PLANETS[m.planet])?PLANETS[m.planet].name:I18N.T('game.dyn.map.unknown')}</small><br><small style="color:#94a3b8">${L_(m,'goal')}</small></div>`).join('')
    +(signals.length?`<h3 style="margin-top:10px">📡 ${I18N.T('game.dyn.map.signals')} (${signals.length})</h3>`+signals.map(m=>`<div class="item" style="border-color:#334155;opacity:.85" onclick="MAP.sel='${m.planet}';renderAll()"><b style="color:#94a3b8">📡 ${L_(m,'name')}</b><br><small style="color:#64748b">${L_(m,'goal')}</small></div>`).join(''):'');
  return;
 }
 const P=PLANETS[MAP.sel],disc=S.planets[MAP.sel]&&S.planets[MAP.sel].disc;
 let h=holoBar+`<h3>${disc?P.name:I18N.T('game.dyn.map.unk_signal')}</h3>`;
 if(!disc){
  const hasStoryM=openList.some(m=>m.planet===MAP.sel);
  h+=`<p class="dim">${I18N.T('game.dyn.map.unk_text')}</p>`;
  if(hasStoryM)h+=`<div class="item" style="border-color:#facc15;color:#fef08a;margin-bottom:8px">📡 ${en?'Active mission signal detected on this world! Send a MALP probe to unlock launch coordinates.':'Aktives Missionssignal geortet! Sende eine MALP-Sonde für die Anwahl-Koordinaten.'}</div>`;
  h+=`<button style="width:100%;background:#0284c7;border-color:#38bdf8;font-weight:bold" onclick="act(probeDiscover('${MAP.sel}'))" title="⛏ 40 · ⚙ 20">${I18N.T('game.dyn.map.probe')}</button>`;
  $('map-side').innerHTML=h;return;
 }
 h+=`<p>${(en?TYPE_EN:TYPE_DE)[P.type]||P.type}${P.address?` · <code style="color:#38bdf8">⛩ ${P.address}</code>`:''}</p>`;
 if(typeof PLANET_BACKDROPS!=='undefined'){
  const pbLang=(typeof I18N!=='undefined'&&I18N.lang)||'de';
  const pbProf=(typeof PLANET_PROFILES!=='undefined'&&PLANET_PROFILES[MAP.sel])||{};
  const pbId=PLANET_BACKDROPS.getPresetForPlanet({id:MAP.sel,theme:pbProf.theme||P.type,type:P.type,name:P.name});
  const pbMeta=PLANET_BACKDROPS.PRESETS[pbId]||PLANET_BACKDROPS.PRESETS.carina_cliffs;
  h+=`<div style="margin:6px 0 8px;border:1px solid #1e3a5f;border-radius:6px;overflow:hidden;background:#060c18">
   <canvas id="planet-backdrop-cv" width="290" height="106" style="display:block;width:100%;height:auto"></canvas>
   <div style="display:flex;justify-content:space-between;align-items:center;padding:3px 7px;font-size:10px;color:#93c5fd;background:#0a1526;font-family:monospace">
    <span>🛰 ${PLANET_BACKDROPS.t(pbLang,'surfaceVista')}: ${pbMeta.title}</span>
    <span style="color:#64748b">${pbMeta.nasaCatalog}</span>
   </div>
  </div>`;
 }
 if(P.desc||P.descEn)h+=`<p class="dim" style="font-size:11.5px;margin-top:-4px">${L_(P,'desc')}</p>`;
 let ms=openList.filter(m=>m.planet===MAP.sel);
 if(!ms.length&&!P.sgc&&typeof getPlanetPatrolMission==='function'){
  const patrol=getPlanetPatrolMission(MAP.sel);
  if(patrol)ms=[patrol];
 }
 if(ms.length){
  ms.forEach((m,idx)=>{
   const enemyTbl=en?ENEMY_EN:ENEMY_DE;
   h+=`<div class="item" style="${idx===0?'border-color:#4ade80':''}"><b>${m.repeatable?'🛰 ':'🎯 '}${L_(m,'name')}</b><br><small>${L_(m,'goal')}<br>${m.peaceful?I18N.T('game.dyn.map.contact_type'):`${I18N.T('game.dyn.map.enemy_count')}: ${Object.entries(m.enemies||{}).map(e=>e[1]+'× '+(enemyTbl[e[0]]||e[0])).join(', ')||I18N.T('game.dyn.map.none')}`}<br>${m.peaceful?I18N.T('game.dyn.map.contact_do'):m.tutorial?I18N.T('game.dyn.map.tutorial'):I18N.T('game.dyn.map.extract')}<br>${I18N.T('game.dyn.map.loot')}: ${Object.entries(m.reward||{}).map(e=>RES_ICON[e[0]]+e[1]).join(' ')||'–'}</small></div>`;
  });
  const avail=S.roster.filter(m=>m.recruited&&!m.dead);
  h+=`<h3>${I18N.T('game.dyn.map.team')} <small>${I18N.T('game.dyn.map.team_max')}</small></h3>`;
  if(!ms[0].tutorial&&typeof SG_TEAMS!=='undefined'){
   h+=`<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px">`+
    Object.entries(SG_TEAMS).map(([tid,ti])=>`<button class="small" style="border-color:${ti.color};color:${ti.color}" onclick="selectTeamPreset('${tid}')">${ti.name}</button>`).join('')+
    `</div>`;
  }
  h+=`<div id="team-pick">`+
   avail.map(m=>{
    const mt=m.team||(m.sg1?'sg1':'sg2');
    const ti=SG_TEAMS&&SG_TEAMS[mt];
    return `<label class="gl"><input type="checkbox" class="tpick" value="${m.id}" ${(ms[0].tutorial||mt==='sg1')?'checked':''} ${ms[0].tutorial?'disabled':''}> ${pic(m)} <span>${m.name.split(' ')[0]}</span> <small style="color:${ti?ti.color:'#8a9ab0'}">${ti?ti.name:''} · 🔫${WEAPONS[m.weapon]?L_(WEAPONS[m.weapon],'name'):m.weapon}</small></label>`;
   }).join('')+`</div>`;
  const defIds=avail.filter(m=>(ms[0].tutorial||(m.team||(m.sg1?'sg1':'sg2'))==='sg1')).map(m=>m.id);
  const forecast=getAutoResolveForecast(ms[0],defIds);
  h+=`<div style="display:flex;gap:6px;margin-top:8px">`;
  h+=`<button id="launch" style="flex:1;background:#1f6f3a;border-color:#34c76a">${I18N.T('game.dyn.btn.launch')}</button>`;
  h+=`<button id="launch-auto" style="flex:1;background:#065f46;border-color:#10b981;color:#a7f3d0;font-size:11px" title="Startet die Mission auf der Taktikkarte mit aktivem Autobattler zum Zuschauen">🤖 Auto-Mission</button>`;
  if(forecast&&forecast.eligible){
   h+=`<button id="auto-resolve" style="flex:1;background:#1e3a5f;border-color:#38bdf8;color:#e0f2fe;font-size:11px" title="${I18N.T('game.dyn.autoresolve.hint')}">⚡ ${I18N.T('game.dyn.btn.autoresolve')} (${forecast.winChance}%)</button>`;
  }
  h+=`</div>`;
  if(forecast&&forecast.eligible){
   h+=`<div style="font-size:10.5px;color:#94a3b8;margin-top:4px;text-align:center">${I18N.T('game.dyn.autoresolve.forecast',[forecast.winChance,forecast.injuryRisk])}</div>`;
  }
 } else {h+=`<p class="dim">${I18N.T('game.dyn.map.no_missions')}</p>`;}
 $('map-side').innerHTML=h;
 if(typeof PLANET_BACKDROPS!=='undefined'){
  const pbCv=$('planet-backdrop-cv');
  if(pbCv&&pbCv.getContext){
   const pbProf=(typeof PLANET_PROFILES!=='undefined'&&PLANET_PROFILES[MAP.sel])||{};
   const pbId=PLANET_BACKDROPS.getPresetForPlanet({id:MAP.sel,theme:pbProf.theme||P.type,type:P.type,name:P.name});
   const isAsc=(typeof getGfxMode==='function'&&getGfxMode()==='ascii');
   PLANET_BACKDROPS.renderBackdrop(pbCv.getContext('2d'),pbId,pbCv.width||290,pbCv.height||106,{
    timeMs:performance.now(),seed:MAP.sel,asciiMode:isAsc,showHud:!isAsc,scanlines:true,lang:(typeof I18N!=='undefined'&&I18N.lang)||'de'
   });
  }
 }
 const btn=$('launch');
 if(btn)btn.onclick=()=>{
  const ids=[...document.querySelectorAll('.tpick:checked')].map(c=>parseInt(c.value)).slice(0,6);
  if(!ids.length){toast(I18N.T('game.dyn.map.toast.select'));return;}
  launchMission(ms[0],ids,false);
 };
 const btnAuto=$('launch-auto');
 if(btnAuto)btnAuto.onclick=()=>{
  const ids=[...document.querySelectorAll('.tpick:checked')].map(c=>parseInt(c.value)).slice(0,6);
  if(!ids.length){toast(I18N.T('game.dyn.map.toast.select'));return;}
  launchMission(ms[0],ids,true);
 };
 const btnRes=$('auto-resolve');
 if(btnRes)btnRes.onclick=()=>{
  const ids=[...document.querySelectorAll('.tpick:checked')].map(c=>parseInt(c.value)).slice(0,6);
  if(!ids.length){toast(I18N.T('game.dyn.map.toast.select'));return;}
  autoResolveMission(ms[0],ids);
 };
}

// ===================== Mission-Flow =====================
// v0.50 (Phase 6.5): Branching-Dialoge im Briefing-Flow. Mapping Mission→Szene in
// content/dialogue-trees.js (DIALOGUE_MAP); choices schreiben Flags nach S.dlgFlags,
// die konditionierte Choices (condition:'flag:x') freischalten. Nach Dialog-Ende (oder
// Skip) läuft der klassische Briefing-/Gate-Flow unverändert weiter.
const DLG_UI={sceneId:null,nodeId:null,path:[],onDone:null};
let _skipGateN27=false; // v0.67 (N27): Flag — Journey-Missionen haben das Gate schon VOR der Reise abgespielt
function launchMission(mission,teamIds,startWithAuto,skipJourney,skipGate){
  if(skipGate)_skipGateN27=true;
  // v0.62 (N16): Planeten-Reiseebene — markierte Missionen laufen erst über die Zwischenkarte (einmalig pro Mission)
  // v0.67 (N27): Gate-Animation ZUERST (Dialing → Wurmloch → Landung), dann Reiseebene — narrativ richtige Reihenfolge
  if(mission&&mission.journey&&!skipJourney&&typeof startJourney==='function'&&!(S.journeyDone&&S.journeyDone[mission.id])){
   if(typeof playGate==='function'&&$('gate-overlay')){
    $('gate-overlay').style.display='flex';
    if(typeof sfx==='function')sfx('gate');
    if(typeof SFX!=='undefined')SFX.music('gate');
    playGate([mission.planet],[{planet:mission.planet,members:teamIds}],function(){startJourney(mission,teamIds,startWithAuto);},false);
   }else{startJourney(mission,teamIds,startWithAuto);}
   return;
  }
  // v0.61 (S6): Beobachtungs-Vignette vor markierten Missionen (einmalig pro Mission)
  if(mission&&mission.recon&&!(S.reconSeen&&S.reconSeen[mission.id])){showReconScene(mission,teamIds,startWithAuto);return;}
 const proceed=()=>{
  if(typeof showMissionBriefingRoom==='function'){
   showMissionBriefingRoom(mission,teamIds,startWithAuto);
   return;
  }
  const briefing=MISSION_BRIEFINGS&&MISSION_BRIEFINGS[mission.id];
  if(briefing){
   showStorySequence(briefing.lines,I18N.T('game.dyn.story.briefing_kicker',[mission.name]),I18N.T('game.dyn.story.btn_dial'),()=>activateMission(mission,teamIds,startWithAuto),'briefing',briefing.objective);
   return;
  }
  activateMission(mission,teamIds,startWithAuto);
 };
 const scene=(typeof sceneForMission==='function')?sceneForMission(mission.id):null;
 if(scene){
  showDialogueModal(scene.id,proceed);
  return;
 }
 proceed();
}
function showDialogueModal(sceneId,onDone){
 const scene=(typeof getScene==='function')?getScene(sceneId):null;
 if(!scene){if(onDone)onDone();return;}
 DLG_UI.sceneId=sceneId;DLG_UI.nodeId=scene.startNode;DLG_UI.path=[];DLG_UI.onDone=onDone||null;
 renderDialogueModal();
}
function renderDialogueModal(){
 const m=$('modal');
 if(!m||!DLG_UI.sceneId)return;
 const scene=getScene(DLG_UI.sceneId);
 const node=(scene.nodes||[]).find(n=>n.id===DLG_UI.nodeId);
 if(!node){dlgFinish();return;}
 const en=I18N.lang!=='de';
 const title=en?(scene.titleEn||scene.title):scene.title;
 const text=en?(node.textEn||node.text):node.text;
 const flags=(typeof S!=='undefined'&&S&&S.dlgFlags)||{};
 m.style.display='flex';
 m.innerHTML=`<div class="mbox" style="max-width:680px;width:95vw;border:2px solid #38bdf8">
  <div style="color:#38bdf8;font-weight:bold;font-size:11px;letter-spacing:2px;margin-bottom:4px">🗣 ${I18N.T('game.dyn.dialogue.title')} · ${title}</div>
  <div style="font-weight:bold;color:#f8fafc;margin:6px 0 2px">${node.speaker} <small style="color:#94a3b8;font-weight:normal">(${node.role})</small></div>
  <div class="mbody" style="color:#e2e8f0;font-size:13px;line-height:1.55;font-style:italic;margin-bottom:12px">${text}</div>
  <div style="display:flex;flex-direction:column;gap:6px">
   ${node.choices.map((c,ci)=>{
    const locked=!evalDialogueCondition(c.condition,flags);
    const cTxt=en?(c.textEn||c.text):c.text;
    return locked
      ?`<button class="winamp-btn" disabled style="text-align:left;padding:10px 14px;background:#0b111c;border-color:#334155;color:#64748b;font-size:12.5px;cursor:not-allowed">🔒 ${cTxt}<br><small>${I18N.T('game.dyn.dialogue.locked')}</small></button>`
      :`<button class="winamp-btn" style="text-align:left;padding:10px 14px;background:#131c2a;border-color:#38bdf8;color:#f8fafc;font-size:12.5px;cursor:pointer" onclick="dlgChoose(${ci})">▶ ${cTxt}</button>`;
   }).join('')}
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">
   <small style="color:#64748b">${DLG_UI.path.length?('Pfad: '+DLG_UI.path.join(' → ')):''}</small>
   <button class="small" onclick="dlgSkip()">${I18N.T('game.dyn.dialogue.skip')}</button>
  </div>
 </div>`;
}
function dlgChoose(ci){
 const scene=getScene(DLG_UI.sceneId);
 const node=(scene.nodes||[]).find(n=>n.id===DLG_UI.nodeId);
 if(!node)return;
 const c=node.choices[ci];
 if(!c)return;
 const flags=(S.dlgFlags=S.dlgFlags||{});
 if(!evalDialogueCondition(c.condition,flags))return;
 if(c.set)flags[c.set]=true;
 DLG_UI.path.push(c.id);
 if(c.next==='END'){dlgFinish();return;}
 DLG_UI.nodeId=c.next;
 renderDialogueModal();
}
function dlgSkip(){dlgFinish();}
function dlgFinish(){
 const done=DLG_UI.onDone;
 DLG_UI.sceneId=null;DLG_UI.nodeId=null;DLG_UI.path=[];DLG_UI.onDone=null;
 const m=$('modal');
 if(m)m.style.display='none';
 if(done)done();
}
function activateMission(mission,teamIds,startWithAuto,skipGate){
 const skipGateN27=!!skipGate||_skipGateN27;_skipGateN27=false;
 // v0.62 (N16 Slice-C): Planeten-GfxLock — Sensor-/Anomalie-Feed erzwingt den Render-Modus (Toast mit Begründung)
 try{
  if(mission&&typeof S!=='undefined'&&S&&!S.gfxLockActive){
   const prof=(typeof getPlanetProfile==='function')?getPlanetProfile(mission.planet):null;
   const lock=mission.gfxLock||(prof&&prof.gfxLock)||null;
   if(lock){
    S.gfxModePrev=S.gfxMode||'webgl3d';
    S.gfxLockActive=lock;
    if(typeof setGfxMode==='function')setGfxMode(lock,true);
    const enN=(typeof I18N!=='undefined'&&I18N.lang==='en');
    const reason=(prof&&((enN&&prof.gfxLockReasonEn)||prof.gfxLockReason))||'';
    if(typeof toast==='function')toast(I18N.T('game.dyn.gfx.lock_set',[String(lock).toUpperCase(),reason]));
   }
  }
 }catch(e){/* noop */}
 GATE_STATE={teams:[{members:teamIds,mission:0}],roster:S.roster};
 const enterCombatN22=()=>{
  try{
   const govlN22=(typeof document!=='undefined')?document.getElementById('gate-overlay'):null;
   if(govlN22&&govlN22.classList)govlN22.classList.remove('cinema');
   $('gate-overlay').style.display='none';
   startCombat(mission,teamIds);
    if(startWithAuto){ C.autoBattle=true; setTimeout(runAutoBattleTurn, 500); }
   document.body.style.overflow='hidden';
   $('combat-overlay').style.display='flex';
   $('combat-end').style.display='none';
   // "Stand Orders"-Song: evtl. altes generated_mission-Eintrag aus Playlist entfernen (0.39)
   if(typeof STRUDEL_TRACKS!=='undefined'&&STRUDEL_TRACKS.generated_mission&&/^stand orders$/i.test(STRUDEL_TRACKS.generated_mission.name||'')){
     delete STRUDEL_TRACKS.generated_mission;
     if(typeof STRUDEL!=='undefined'&&STRUDEL.patterns)delete STRUDEL.patterns.generated_mission;
   }
   if(typeof SFX!=='undefined'){
    if(mission.peaceful) {
     if(typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.startBiomeTheme) MUSIC_PROGRESS.startBiomeTheme(C.theme==='mystic'?'mystic':C.theme,0);
     else SFX.music('peaceful');
    }
    else if(mission.type==='boss'||(mission.enemies&&mission.enemies.goauld)) {
     if(typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.startBiomeTheme) MUSIC_PROGRESS.startBiomeTheme(C.theme,2);
     else SFX.music('boss');
    }
    else if(mission.type==='defense'&&typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.playTrackKey){
     MUSIC_PROGRESS.playTrackKey('planet_bastion',1); // v0.62 (N22): iMuse-Situation — Verteidigungslage
    }
    else if(mission.enemies&&mission.enemies.repl&&typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.playTrackKey){
     MUSIC_PROGRESS.playTrackKey('planet_abyss',1); // v0.62 (N22): Replikator-Schwarm
    }
    else if(mission.enemies&&mission.enemies.kull&&typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.playTrackKey){
     MUSIC_PROGRESS.playTrackKey('sgc_kull_march',1); // v0.67 (N27): Anubis' Kull-Krieger
    }
    else if(mission.enemies&&mission.enemies.unas&&typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.playTrackKey){
     MUSIC_PROGRESS.playTrackKey('sgc_unas_rites',1); // v0.67 (N27): Urzeitliche Krieger von P3X-888
    }
    else if(typeof MUSIC_PROGRESS!=='undefined'&&MUSIC_PROGRESS.startBiomeTheme){
     // v0.41: Dynamisches 4-Stufen-Planeten-Theme passend zum Biom starten (Stage 0 -> eskaliert im Gefecht!)
     MUSIC_PROGRESS.startBiomeTheme(C.theme,0);
    }else{
     SFX.music('combat');
    }
   }
   renderAll();
  }catch(err){
   console.error('[MISSION] Failed entering combat:', err);
   $('gate-overlay').style.display='none';
   $('combat-overlay').style.display='none';
   document.body.style.overflow='';
   C.active=false;
   GR.phase='idle';
   if(typeof toast==='function')toast(I18N.T('game.dyn.story.toast_mission_err',[err.message||err]));
   renderAll();
  }
 };
 // v0.64 (N24): Kontext-Cutscenes — Basenverteidigung: Cheyenne-Korridor-Run (aus den Räumen
 // durch die Gänge); Boarding/Staationen: Raumschiff-Umgebung; alles andere: alter Gate-Stil.
 const introEnvN24=(mission.type==='defense'&&(mission.map==='sgc'||mission.planet==='sgc'))?'sgc':((mission.map==='hatak'||mission.map==='asgard'||mission.planet==='flag')?'ship':null);
 if(skipGateN27){ enterCombatN22(); return; } // v0.67 (N27): Journey lief bereits — Gate-Sequenz war vorn (N27), hier nicht doppeln
 if(introEnvN24&&typeof playCorridorRunIntro==='function'){
  $('gate-overlay').style.display='none';
  if(typeof SFX!=='undefined')SFX.music(introEnvN24==='ship'?'gate':'base');
  setCine(introEnvN24==='ship'?'boarding':'barracks',null,null);
  playCorridorRunIntro(enterCombatN22,introEnvN24,teamIds);
 }else{
  $('gate-overlay').style.display='flex';
  sfx('gate');
  if(typeof SFX!=='undefined')SFX.music('gate');
  playGate([mission.planet],[{planet:mission.planet,members:teamIds}],enterCombatN22,false);
  if(mission.type==='defense')GR.sub='· ENTSATZ · DEFENSIVSTATUS ·';
 }
}
function showStorySequence(lines,title,buttonText,onComplete,kind,objective){
 const host=$('story-dialogue');
 let index=0;
 const isCombat=kind==='field';
 host.className=isCombat?'field-dialogue':'';
 if(isCombat)C.dialogueActive=true;
 const render=()=>{
  const line=lines[index],member=S.roster[line.portraitId],image=member?portrait(member):'';
  const last=index===lines.length-1;
  const enNow=(typeof isEn==='function'&&isEn());
  const lineTxt=(enNow&&line.textEn)?line.textEn:line.text;
  host.innerHTML=`<div class="story-box ${kind||''}">
   <div class="story-kicker">${isCombat?I18N.T('game.dyn.story.kicker_field'):I18N.T('game.dyn.story.kicker_briefing')}</div>
   <h2>${title}</h2>
   ${objective?`<div class="story-objective"><span>${I18N.T('game.dyn.story.objective_lbl')}</span>${objective}</div>`:''}
   <div class="story-speaker">
    ${image?`<img src="${image}" alt="">`:''}
    <div><b>${line.speaker}</b><small>${line.role}</small></div>
   </div>
   <p class="story-line">${lineTxt}</p>
   <div class="story-controls"><span>${String(index+1).padStart(2,'0')} / ${String(lines.length).padStart(2,'0')} · ${I18N.T('game.dyn.story.enter_click')}</span>
    <button id="story-next" style="cursor:pointer">${last?buttonText:I18N.T('game.combat.continue')} <span>›</span></button>
   </div>
  </div>`;
  host.style.display='flex';
  host.onclick=(e)=>{
   if(e.target&&e.target.tagName==='BUTTON')return;
   const nextBtn=$('story-next');
   if(nextBtn)nextBtn.click();
  };
  $('story-next').onclick=(e)=>{
   e.stopPropagation();
   if(index<lines.length-1){index++;render();return;}
   host.style.display='none';host.innerHTML='';host.onclick=null;host.className='';
   if(isCombat)C.dialogueActive=false;
   onComplete();
  };
 };
 render();
}
function playCombatScene(trigger){
 if(!C.active||C.dialogueActive)return;
 const scenes=MISSION_SCENES&&MISSION_SCENES[C.mission.id],lines=scenes&&scenes[trigger];
 if(!lines||C.sceneFlags[trigger])return;
 C.sceneFlags[trigger]=true;
 showStorySequence(lines,`${PLANETS[C.mission.planet].name} · ${C.mission.name}`,I18N.T('game.combat.continue'),()=>{
  if(trigger==='contact'){C.contactComplete=true;checkEnd();renderCombatUI();resizeCombatViewport();}
 },'field');
}
function showPilotOpening(){
 const lines=[
  {speaker:'General Hammond',role:I18N.T('game.dyn.story.pilot.role1'),portraitId:12,text:I18N.T('game.dyn.story.pilot.line1')},
  {speaker:'Jack O’Neill',role:I18N.T('game.dyn.story.pilot.role2'),portraitId:0,text:I18N.T('game.dyn.story.pilot.line2')}
 ];
 showStorySequence(lines,I18N.T('game.dyn.story.pilot.title'),I18N.T('game.dyn.story.pilot.btn'),()=>{
  S.pilotBriefingSeen=true;save();MAP.sel='chulak';setTab('map');
 },'briefing',I18N.T('game.dyn.story.pilot.objective'));
}

function getCombatTileFromMouse(cv,mx,my){
 const gm=typeof getGfxMode==='function'?getGfxMode():'pixel';
 if(gm!=='topdown'&&typeof isoScreenToTile==='function'){
  return isoScreenToTile(mx,my,cv.width,cv.height);
 }
 return {x:Math.floor(mx/TILE)+C.cameraX,y:Math.floor(my/TILE)+C.cameraY};
}

let _uiPointerDownInCombatBar = false;
let _modalBackdropDown = false;
function combatClick(e){
 if(C.justPanned && (performance.now() - (C._justPannedAt||0) < 280)){C.justPanned=false;return;}
 C.justPanned=false;
 if(!C.active)return;
 if(C.result){combatEnd();return;}
 const cv=$('combat-cv'),r=cv.getBoundingClientRect(),sx=cv.width/r.width,sy=cv.height/r.height;
 const mx=(e.clientX-r.left)*sx,my=(e.clientY-r.top)*sy;
 const hit=getCombatTileFromMouse(cv,mx,my);
 const tx=hit.x,ty=hit.y;
 if(!inB(tx,ty))return;
 if(C.dialogueActive){
  const unit=unitAt(tx,ty);
  if(unit&&unit.side==='player'&&!unit.downed&&unit.ap>0)playerSelect(unit);
  return;
 }
 // Offworld Base Building (Command & Conquer / SimCity Feld-Bau)
 if(C.buildType&&typeof placeOffworldBuilding==='function'){
  const res=placeOffworldBuilding(C.buildType,tx,ty);
  C.buildType=null;
  act(res);
  return;
 }
 const u=unitAt(tx,ty);
 if(u&&u.side==='neutral'){interactWithContact(u);return;}
 if(u&&u.side==='player'&&!u.downed){playerSelect(u);sfx('click');renderCombatUI(true);return;}
 if(C.selected){
  if(C.moveRange.some(p=>p.x===tx&&p.y===ty)){playerMove(C.selected,tx,ty);return;}
  if(u&&u.side==='enemy'&&C.atkRange.includes(u)){playerAttack(C.selected,u);return;}
  if(u&&u.side==='enemy'&&C.distance(C.selected.x,C.selected.y,tx,ty)<=1&&C.selected.melee&&C.selected.ap>0&&tutorialAllowsAttack(C.selected)){const sel=C.selected;if(C.tutorial&&C.tutorial.step===2&&sel.charId===0)C.tutorial.step=3;sel.facing=facingToward(sel,u);sel.ap--;C.firstHint=false;doMelee(sel,u);C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];checkEnd();if(!C.result&&sel.ap<=0)nextUnit();return;}
  if(C.coverRange.some(p=>p.x===tx&&p.y===ty)){playerAttackTerrain(C.selected,tx,ty);return;}
  if(!u){C.selected=null;C.moveRange=[];C.atkRange=[];C.coverRange=[];renderCombatUI(true);}
 }
}
function combatHover(e){
 if(!C.active)return;
 const cv=$('combat-cv'),r=cv.getBoundingClientRect(),sx=cv.width/r.width,sy=cv.height/r.height;
 const mx=(e.clientX-r.left)*sx,my=(e.clientY-r.top)*sy;
 C.hover=getCombatTileFromMouse(cv,mx,my);
}
function combatPan(dx,dy){
 if(!C.active)return;
 panCombatCamera(C.cameraX+dx,C.cameraY+dy);
}
function combatPointerDown(e){
 if(!C.active||C.result)return;
 const is3D=(typeof getGfxMode==='function'&&getGfxMode()==='webgl3d')&&typeof GL3D!=='undefined';
 const orbitMode=is3D&&(!e.shiftKey||e.button===2||e.button===1);
 combatPanDrag={
  id:e.pointerId,x:e.clientX,y:e.clientY,
  cameraX:C.cameraX,cameraY:C.cameraY,
  orbit:orbitMode,
  yaw0:is3D?(GL3D.yawOffset||0):0,
  pitch0:is3D?(GL3D.pitchOffset||0):0,
  moved:false,captured:false
 };
}
function combatPointerMove(e){
 combatHover(e);
 if(!combatPanDrag||combatPanDrag.id!==e.pointerId)return;
 const cv=$('combat-cv'),rect=cv.getBoundingClientRect();
 const dx=e.clientX-combatPanDrag.x,dy=e.clientY-combatPanDrag.y;
 if(!combatPanDrag.moved && Math.hypot(dx,dy)>14){
  combatPanDrag.moved=true;
  if(!combatPanDrag.captured&&e.target&&e.target.setPointerCapture){
   try{e.target.setPointerCapture(e.pointerId);combatPanDrag.captured=true;}catch(err){}
  }
 }
 if(combatPanDrag.moved){
  if(combatPanDrag.orbit&&typeof GL3D!=='undefined'){
   GL3D.yawOffset=combatPanDrag.yaw0-dx*0.0085;
   GL3D.pitchOffset=Math.max(-4.5,Math.min(7.5,combatPanDrag.pitch0+dy*0.035));
  }else{
   panCombatCamera(combatPanDrag.cameraX-Math.round(dx*cv.width/rect.width/TILE),
    combatPanDrag.cameraY-Math.round(dy*cv.height/rect.height/TILE));
  }
  e.preventDefault();
 }
}
function combatPointerUp(e){
 if(!combatPanDrag||combatPanDrag.id!==e.pointerId)return;
 if(combatPanDrag.moved){C.justPanned=true;C._justPannedAt=performance.now();}
 else{C.justPanned=false;}
 combatPanDrag=null;
}
function combatEnd(){
 if(!C.result)return;
 try{
  applyCombatResult();
 }catch(err){
  console.error('[combatEnd] Error in applyCombatResult:', err);
 }
 C.active=false;
 if(typeof releaseGfxLock==='function')releaseGfxLock(); // v0.62 (N16 Slice-C): Planeten-GfxLock mit dem Einsatz lösen
 $('combat-overlay').style.display='none';
 document.body.style.overflow='';
 $('combat-end').style.display='none';
 // v0.53: Rest-Overlays räumen — eine offene Feld-Dialog-Box beim Einsatzende sonst
 // blockiert Klicks bzw. verwischt den Bericht („nicht jeder Klick kommt an").
 const sdEnd=$('story-dialogue');
 if(sdEnd&&sdEnd.style.display==='flex'){sdEnd.style.display='none';sdEnd.innerHTML='';sdEnd.onclick=null;sdEnd.className='';}
 if(C.result==='victory'){
  if(typeof SFX!=='undefined'&&SFX.playTrack)SFX.playTrack('theme_outro');
 }else{
  if(typeof SFX!=='undefined')SFX.music(UI.tab==='map'?'map':'base');
 }
 showReport();
}

// ===================== XCOM / Into-the-Breach Tactical Combat Bar (v0.42) =====================
let _lastCombatUIKey = '';
let _combatBuildMenuOpen = false;
function renderCombatUI(force=false){
 const panel=$('combat-ui');if(!panel)return;
 if(!C.active||C.result){
  if(panel.style.display!=='none')panel.style.display='none';
  _lastCombatUIKey='';
  return;
 }
 const sel=C.selected;
 const curZoom=(typeof ISO!=='undefined'&&ISO.zoom)?ISO.zoom:1.0;
 const hexOn=typeof S!=='undefined'&&S&&S.hexMode!==false;
 const key=`${sel?sel.id:'none'}_${sel?sel.ap:0}_${sel?sel.hp:0}_${sel?sel.specialUsed:0}_${sel?sel.overwatch:false}_${sel?sel.scanCd:0}_${C.autoBattle}_${C.round}_${C.phase}_${C.log.length}_${C.buildType}_${_combatBuildMenuOpen}_${hexOn}_${typeof getGfxMode==='function'?getGfxMode():'webgl3d'}_${curZoom}`;
 if(!force && _uiPointerDownInCombatBar) return;
 if(!force && key===_lastCombatUIKey && panel.style.display==='flex') return;
 _lastCombatUIKey=key;
 panel.style.display='flex';
 let h='';

 // 1. LEFT: Active Unit Card (Portrait + HP + AP Diamonds + Cover Status + Weapon)
 if(sel){
  const m=sel.charId>=0?S.roster[sel.charId]:null;
  const w=sel.weapon&&WEAPONS[sel.weapon];
  const ar=ARMORS[sel.armor||'light'];
  const cov=typeof coverRating==='function'?coverRating(sel):0;
  const covTag=cov===2?'<span class="tag" style="background:#065f46;color:#6ee7b7">🛡🛡 Volle Deckung</span>':cov===1?'<span class="tag" style="background:#78350f;color:#fde68a">🛡 Halbe Deckung</span>':'<span class="tag" style="background:#450a0a;color:#fca5a5">⚠ Offen</span>';
  const maxAp=sel.isMalp?3:2;
  const apPips='◆'.repeat(Math.max(0,sel.ap))+'◇'.repeat(Math.max(0,maxAp-sel.ap));
  h+=`<div class="cui-left" style="min-width:255px">
   <div class="cui-portrait">${sel.isMalp?'<div style="width:52px;height:52px;display:flex;align-items:center;justify-content:center;background:#0c1f2e;border:2px solid #38bdf8;border-radius:6px;font-size:26px">🤖</div>':(m?pic(m,'pt big'):'')}</div>
   <div class="cui-info">
    <div class="cui-name">${sel.name} ${covTag} ${sel.shieldTurns>0?`<span class="tag" style="background:#0284c7;color:#fff">${I18N.T('game.dyn.cui.shield')}</span>`:''} ${sel.overwatch?`<span class="tag" style="background:#dc2626;color:#fff">${I18N.T('game.dyn.cui.overwatch_badge')}</span>`:''}</div>
    <div class="cui-class">${sel.isMalp?'Aufklärungs-Rover · Sicht 8 · Radar':'Lv.'+(m?m.lvl:'?')+' '+CLASS_DE[sel.cls]+' · 🛡 '+(ar?ar.name:'Leicht')}</div>
    <div class="cui-bars">
     <div>❤ ${bar(sel.hp/sel.maxHp*100,sel.hp>sel.maxHp*0.3?'#4ade80':'#ef4444')} <b>${sel.hp}</b>/${sel.maxHp}</div>
     <div>AP <span class="cui-ap" style="color:#38bdf8;letter-spacing:2px;font-size:13px">${apPips}</span></div>
    </div>
    <div class="cui-weapon">${sel.isMalp?'📡 Radar-Scanner (R.10) · PoI-Bergung':(w?`<img class="cui-wspr" src="${weaponSprite(sel.weapon)}" alt=""><b>${w.name}</b> ${w.min}–${w.max} · R.${w.range}`:'–')}</div>
   </div>
  </div>`;
 } else {
  h+=`<div class="cui-left"><div class="cui-info"><div class="cui-name" style="color:#6b7a90">${I18N.T('game.dyn.cui.none_sel')}</div><div class="cui-class">${I18N.T('game.dyn.cui.none_hint')}</div></div></div>`;
 }

 // 2. CENTER: Squad Quick-Select Strip + Numbered XCOM Tactical Action Hotbar (zero clutter!)
 const squad=Object.values(C.units).filter(u=>u.side==='player'&&!u.dead);
 const squadChips=squad.map(u=>{
  const isSel=sel===u;
  const apCol=u.ap>0?'#38bdf8':'#475569';
  return `<button class="cui-btn" style="padding:3px 7px;font-size:11px;border-color:${isSel?'#fde047':u.ap>0?'#38bdf8':'#334155'};background:${isSel?'rgba(56,189,248,0.22)':'#0a111c'};color:${isSel?'#fef08a':'#cbd5e1'}" onclick="playerSelect(C.units[${u.id}]);centerCombatCameraOn(C.units[${u.id}].x,C.units[${u.id}].y);renderCombatUI(true)">${u.isMalp?'🤖':'👤'} ${u.name.split(' ')[0]} <span style="color:${apCol}">${'●'.repeat(Math.max(0,u.ap))}</span></button>`;
 }).join('');

 h+=`<div class="cui-actions" style="flex-direction:column;align-items:stretch;gap:5px;flex:1">
  <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">${squadChips}</div>
  <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">`;
 if(sel&&sel.ap>0&&!C.result){
  if(sel.isMalp){
   const cd=sel.scanCd||0;
   h+=`<button class="cui-btn" style="border-color:#38bdf8;background:rgba(56,189,248,0.22);color:#e0f2fe;font-weight:bold" ${cd>0?'disabled':''} onclick="var r=malpScanPulse(C.selected);if(typeof toast==='function')toast(r.msg);" title="Deckt Gegner &amp; PoIs im Radius 10 durch den Nebel auf (+15% Trefferchance)">[S] 📡 MALP-Radar-Scan ${cd>0?'('+cd+'R)':'(1 AP)'}</button>`;
  }else{
   h+=`<button class="cui-btn" style="border-color:#f59e0b;color:#fde68a;font-weight:bold;background:rgba(245,158,11,0.16)" onclick="if(C.selected&&typeof playerOverwatch==='function')playerOverwatch(C.selected)" title="${I18N.T('game.dyn.cui.overwatch.title')}">[1] 🎯 Wache</button>`;
   if(sel.special&&!sel.specialUsed&&SPECIALS[sel.special]){
    const sp=SPECIALS[sel.special];
    h+=`<button class="cui-btn" style="border-color:#38bdf8;color:#7dd3fc;background:rgba(2,132,199,0.2)" onclick="if(C.selected){act(useSpecial(C.selected));renderCombatUI(true);}" title="${sp.desc}">[2] ${sp.icon} ${sp.name}</button>`;
   }
  }
  if(typeof OFFWORLD_BUILDINGS!=='undefined'&&!C.mission.peaceful&&!sel.isMalp){
   h+=`<button class="cui-btn ${_combatBuildMenuOpen?'on':''}" onclick="_combatBuildMenuOpen=!_combatBuildMenuOpen;if(!_combatBuildMenuOpen)C.buildType=null;renderCombatUI(true)" title="Feldbau: Geschützturm, Sandsäcke, Generator">[3] 🏗 Feldbau${C.buildType?' ✓':''}</button>`;
  }
  h+=`<button class="cui-btn" onclick="if(C.selected)playerWait(C.selected)" title="${I18N.T('game.dyn.cui.wait.title')}">[4] ⏭ Warten</button>`;
 } else if(sel&&sel.ap<=0&&!C.result){
  h+=`<span style="color:#94a3b8;font-size:11px;padding:0 6px">${I18N.T('game.dyn.cui.no_ap')}</span>`;
 }
 const autoOn=!!C.autoBattle;
 const autoSpd=C.autoSpeed||1;
 h+=`<button class="cui-btn" style="padding:4px 8px;font-size:11px" onclick="toggleHexMode()" title="Zwischen 3D-Hex-Prismen und 3D-Quadrat-Voxels umschalten (Taste H)">[H] ${hexOn?'⬡ 3D-Hex':'▦ 3D-Grid'}</button>`;
 h+=`<button class="cui-btn" style="padding:4px 8px;font-size:11px" onclick="if(typeof rotateIsoCamera==='function')rotateIsoCamera(-1)" title="Kamera links (Q)">↶Q</button>`;
 h+=`<button class="cui-btn" style="padding:4px 8px;font-size:11px" onclick="if(typeof rotateIsoCamera==='function')rotateIsoCamera(1)" title="Kamera rechts (E)">↷E</button>`;
 h+=`<button class="cui-btn" style="padding:4px 8px;font-size:11px;border-color:${autoOn?'#22c55e':'#475569'};color:${autoOn?'#86efac':'#94a3b8'}" onclick="toggleAutoBattle()" title="${I18N.T('game.dyn.cui.autobattle.title')}">${autoOn?'🎬 Auto AN':'🤖 Auto'}</button>`;
 if(autoOn)h+=`<button class="cui-btn" style="padding:4px 7px;font-size:11px;border-color:#38bdf8;color:#7dd3fc" onclick="toggleAutoSpeed()" title="Auto-Kampf Geschwindigkeit umschalten (1× Cineastisch / 2× Schnell)">⏩ ${autoSpd}×</button>`;
 h+=`</div>`;

 if(_combatBuildMenuOpen&&typeof OFFWORLD_BUILDINGS!=='undefined'&&!C.mission.peaceful){
  h+=`<div style="display:flex;gap:4px;flex-wrap:wrap;padding-top:3px;border-top:1px solid #1e293b">`;
  Object.entries(OFFWORLD_BUILDINGS).forEach(([bk,bdef])=>{
   const on=C.buildType===bk;
   const costStr=Object.entries(bdef.cost).map(([rk,rv])=>RES_ICON[rk]+rv).join(' ');
   h+=`<button class="cui-btn ${on?'on':''}" style="padding:3px 8px;font-size:11px" onclick="C.buildType=C.buildType==='${bk}'?null:'${bk}';renderCombatUI(true)" title="${bdef.desc}">${(typeof iconImg==='function'&&iconImg(bk))||bdef.icon} ${bdef.name} <small style="color:#fbbf24">${costStr}</small></button>`;
  });
  h+=`</div>`;
 }
 h+=`</div>`;

 // 3. RIGHT: Prominent End-Turn + Gate Extraction + Clean 2-Line Tactical Ticker
 const g=gateReady();
 const gReady=g.at===g.total&&g.total>0;
 h+=`<div class="cui-right" style="min-width:230px">
  <div style="display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap">
   ${C.phase==='player'&&!C.result?`<button class="cui-btn end-turn-btn" style="border-color:#f59e0b;color:#fef3c7;font-weight:bold;background:linear-gradient(180deg,#b45309,#92400e);padding:6px 12px" onclick="endPlayerPhase()" title="${I18N.T('game.dyn.cui.end_turn.title')}">⏭ ${I18N.T('game.dyn.combat.end_turn_btn')}</button>`:''}
   ${gReady&&!(C.mission&&(C.mission.tutorial||C.mission.peaceful))?`<button class="cui-btn cui-btn-go" onclick="extract()">${I18N.T('game.dyn.cui.extract_btn')}</button>`:''}
   ${!C.result&&!(C.mission&&C.mission.tutorial)?`<button class="cui-btn" style="background:#4a151b;border-color:#ef4444;color:#fca5a5;padding:4px 7px;font-size:10.5px" onclick="if(confirm(I18N.T('game.dyn.cui.retreat.confirm')))emergencyRetreat()" title="Notfall-Rückzug">⏏</button>`:''}
  </div>
  <div class="cui-gate" style="font-size:11px">${C.mission&&C.mission.peaceful?`${I18N.T('game.dyn.cui.first_contact')} ${C.contactComplete?I18N.T('game.dyn.cui.contact_done'):I18N.T('game.dyn.cui.contact_todo')}`:`${I18N.T('game.dyn.cui.gate')} <b style="color:${gReady?'#4ade80':'#8a9ab0'}">${g.at}/${g.total}</b>`}</div>
  ${C.secondaryObj?`<div style="font-size:10px;color:${C.secondaryObj.done?'#4ade80':'#fde68a'};background:rgba(15,23,42,0.85);border:1px solid ${C.secondaryObj.done?'#22c55e':'#854d0e'};border-radius:4px;padding:2px 6px">${C.secondaryObj.done?'✔':'⭐'} ${C.secondaryObj.label}</div>`:''}
  <div class="cui-log" style="max-height:36px">${C.log.slice(0,2).map(l=>`<div class="${/✔|💀|🌀|📡|📦|⭐/.test(l)?'ok':/⚠|⚡|💥|🔥|😱/.test(l)?'bad':''}">${l}</div>`).join('')}</div>
 </div>`;
 panel.innerHTML=h;
}

// ===================== Roster & Arsenal (INVENTAR-SPEC + SG-Teams) =====================
function renderRoster(){
 const rec=S.roster.filter(m=>m.recruited);
 let topHtml='';
 // Quest-Panel
 const qs=(S.quests||[]);
 if(qs.length){
  topHtml+=`<div style="grid-column:1/-1;background:#0f1622;border:1px solid #243248;border-radius:6px;padding:8px;margin-bottom:4px"><h3 style="margin:0 0 6px">${I18N.T('game.dyn.roster.quests')}</h3>`+
   qs.map(q=>{
    const col=q.status==='done'?'#4ade80':q.status==='failed'?'#f87171':'#4fc3f7';
    const ico=q.status==='done'?'✔':q.status==='failed'?'💀':'📌';
    // v0.50: zweisprachige Quest-Texte (qT-Helfer) + Ketten-Hinweis + Entscheidungen
    const statusTxt=q.status==='active'?qT(q,'intro'):q.status==='done'?qT(q,'epilogue'):qT(q,'fail');
    const nxt=q.nextQuestId?questById(q.nextQuestId):null;
    const chain=(q.nextQuestId&&q.status!=='failed')?`<div><small style="color:#94a3b8">${I18N.T('game.dyn.quest.chain_next',[nxt?qT(nxt,'title'):q.nextQuestId])}</small></div>`:'';
    const decision=(q.decision&&q.status==='active'&&!q.decisionDone)?`<div style="margin-top:5px;border-top:1px dashed #33465f;padding-top:5px"><b style="color:#e8b040">⚖ ${I18N.T('game.dyn.quest.decision')}</b> <small>${qT(q.decision,'prompt')}</small><div style="margin-top:3px">${q.decision.choices.map((c,ci)=>`<button class="small" style="margin:2px 6px 0 0;border-color:#e8b040;color:#fde68a" onclick="act(resolveQuestDecision('${q.id}',${ci}))">${qT(c,'label')}</button>`).join('')}</div></div>`
      :(q.decision&&q.decisionDone)?`<div><small style="color:#4ade80">✔ ${I18N.T('game.dyn.quest.decision')}: ${qT(q.decision.choices[q.decisionChoice]||{},'label')}</small></div>`:'';
    return `<div class="item" style="border-color:${col}"><b style="color:${col}">${ico} ${qT(q,'title')}</b> <small>${q.char} · ${I18N.T('game.dyn.roster.chapter')} ${q.chapter}</small><br><small>${statusTxt}</small>${chain}${decision}</div>`;
   }).join('')+`</div>`;
 }
  const npcsL=(typeof NPCS!=='undefined'?NPCS:[]);
  if(npcsL.length){
    topHtml+=`<div style="grid-column:1/-1;background:#0f1622;border:1px solid #243248;border-radius:6px;padding:8px;margin-bottom:4px"><h3 style="margin:0 0 6px">${I18N.T('game.dyn.npc.title')}</h3>`+
      npcsL.map(n=>`<div class="item" style="display:flex;gap:6px;align-items:center"><b>${n.name}</b><small style="color:#94a3b8;flex:1">${isEn()&&n.roleEn?n.roleEn:n.role}</small><button class="small" onclick="showNPCChat('${n.id}')">${I18N.T('game.dyn.npc.chat')}</button></div>`).join('')+`</div>`;
  }
 // Inventar-Übersicht & Schnell-Werkbank
 if(S.inventory){
  const invW=Object.entries(S.inventory.weapons||{}).filter(([,v])=>v>0).map(([k,v])=>`🔫 ${WEAPONS[k]?L_(WEAPONS[k],'name'):k}: <b>${v}</b>`).join(' · ')||I18N.T('game.dyn.roster.inv_unlim_w');
  const invA=Object.entries(S.inventory.armor||{}).filter(([,v])=>v>0).map(([k,v])=>`🛡 ${ARMORS[k]?L_(ARMORS[k],'name'):k}: <b>${v}</b>`).join(' · ')||I18N.T('game.dyn.roster.inv_unlim_a');
  const invS=Object.entries(S.inventory.specials||{}).filter(([,v])=>v>0).map(([k,v])=>`${SPECIALS[k]?SPECIALS[k].icon:''} ${SPECIALS[k]?L_(SPECIALS[k],'name'):k}: <b>${v}</b>`).join(' · ')||I18N.T('game.dyn.roster.inv_none_s');
  topHtml+=`<div style="grid-column:1/-1;background:#0f1622;border:1px solid #33465f;border-radius:6px;padding:10px;margin-bottom:4px">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
    <h3 style="margin:0">${I18N.T('game.dyn.roster.arsenal')}</h3>
    <div style="display:flex;gap:6px">
     <button class="small" style="border-color:#f59e0b;color:#fde68a" onclick="showArmoryModal('workshop')">🛠 ${isEn()?'Armory & Workshop':'Werkstatt & Lager'}</button>
     <button class="small" onclick="showClipboardModal()">${I18N.T('game.dyn.btn.clipboard_open')}</button>
    </div>
   </div>
   <div style="font-size:12px;margin-top:6px;color:#cbd8e4">
    <div><b>${I18N.T('game.dyn.roster.inv.weapons')}</b> ${invW}</div>
    <div><b>${I18N.T('game.dyn.roster.inv.armor')}</b> ${invA}</div>
    <div><b>${I18N.T('game.dyn.roster.inv.special')}</b> ${invS}</div>
   </div>
  </div>`;
 }
 const cardsHtml=rec.map(m=>{
  const dos=typeof DOSSIERS!=='undefined'&&DOSSIERS[m.name];
  const curTeam=m.team||(m.sg1?'sg1':'sg2');
  const tInfo=SG_TEAMS&&SG_TEAMS[curTeam];
  const rangedKeys=['pistol','mp5','p90','m16','sniper','mg','shotgun','zat','staff','staffLong','kullDisruptor','karaKesh','asgardPulse','rifle','hammer'];
  const curRoom=m.room>=0&&S.base.rooms[m.room]?S.base.rooms[m.room]:null;
  const inMedbay=curRoom&&curRoom.type==='medbay';
  const trainingRoom=Object.values(S.base.rooms).find(r=>r.type==='training'&&r.staff.length<(ROOMS.training.staff||2));
  const needsMed=m.hp<m.maxHp||(m.injuries||0)>0||(m.fatigue||0)>=40;
  return `<div class="rc" title="${L_(m,'talent')}"><div style="display:flex;flex-direction:column;align-items:center;gap:4px">${pic(m,'pt big')}<span class="tag" style="background:${inMedbay?'#0c4a6e':'#131e2e'};color:${inMedbay?'#7dd3fc':'#94a3b8'};font-size:9.5px">${curRoom?(ROOMS[curRoom.type].icon+' '+L_(ROOMS[curRoom.type],'name')):'🏢 '+I18N.T('game.dyn.roster.ready')}</span></div><div class="ri" style="flex:1">
   <div style="display:flex;justify-content:space-between;align-items:center">
    <b>${m.name}</b>
    <span class="tag" style="background:#14202e;border:1px solid ${tInfo?tInfo.color:'#4fc3f7'};color:${tInfo?tInfo.color:'#4fc3f7'}">${tInfo?tInfo.name:'SG'}</span>
   </div>
   <small>${clsName(m.cls)} · ${typeof rankOf==='function'?rankOf(m):'Lv '+(m.lvl||1)} · Lv ${m.lvl}${m.injuries?` · 🩹${m.injuries}`:''}</small>
   <div class="bars">❤${bar(m.hp/m.maxHp*100,'#4ade80')} 💤${bar(m.fatigue,'#facc15')} ☺${bar(m.morale,'#60a5fa')}</div>
   <small class="tal">${L_(m,'talent')}</small>
   <div class="loadout-grid">
    <select title="${I18N.T('game.dyn.roster.st.station')}" onchange="act(assignRoom(${m.id},parseInt(this.value)))"><option value="-1" ${m.room<0?'selected':''}>🏢 ${I18N.T('game.dyn.standby')}</option>
     ${Object.values(S.base.rooms).filter(r=>ROOMS[r.type]&&ROOMS[r.type].staff>0).map(r=>{
      const cap=ROOMS[r.type].staff;
      const full=r.staff.length>=cap&&m.room!==r.id;
      return `<option value="${r.id}" ${m.room===r.id?'selected':''} ${full?'disabled':''}>${ROOMS[r.type].icon} ${L_(ROOMS[r.type],'name')} (${r.staff.length}/${cap}${r.type==='medbay'?' Betten':''})</option>`;
     }).join('')}</select>
    <select title="${I18N.T('game.dyn.roster.st.team')}" onchange="act(assignTeam(${m.id},this.value))">
     ${Object.entries(SG_TEAMS).map(([tid,ti])=>`<option value="${tid}" ${curTeam===tid?'selected':''}>🎖 ${ti.name}</option>`).join('')}
    </select>
    <select title="${I18N.T('game.dyn.roster.st.weapon')}" onchange="act(equipItem(${m.id},'weapon',this.value))">
     ${rangedKeys.filter(k=>WEAPONS[k]&&isWeaponOpen(k)).map(k=>{
      const cnt=(S.inventory&&S.inventory.weapons&&S.inventory.weapons[k])||0;
      const unlim=['pistol','mp5','m16','sniper','shotgun'].includes(k);
      return `<option value="${k}" ${m.weapon===k?'selected':''}>🔫 ${L_(WEAPONS[k],'name')}${unlim?'':` (${cnt})`}</option>`;
     }).join('')}
    </select>
    <select title="${I18N.T('game.dyn.roster.st.armor')}" onchange="act(equipItem(${m.id},'armor',this.value))">
     ${Object.entries(ARMORS).filter(([ak])=>isArmorOpen(ak)).map(([ak,av])=>{
      const cnt=(S.inventory&&S.inventory.armor&&S.inventory.armor[ak])||0;
      return `<option value="${ak}" ${(m.armor||'light')===ak?'selected':''}>🛡 ${L_(av,'name')}${ak==='light'?'':` (${cnt})`}</option>`;
     }).join('')}
    </select>
    <select title="${I18N.T('game.dyn.roster.st.special')}" onchange="act(equipItem(${m.id},'special',this.value))">
     <option value="" ${!m.special?'selected':''}>${I18N.T('game.dyn.roster.st.no_item')}</option>
     ${Object.entries(SPECIALS).filter(([sk])=>isSpecialOpen(sk)).map(([sk,sv])=>{
      const cnt=(S.inventory&&S.inventory.specials&&S.inventory.specials[sk])||0;
      return `<option value="${sk}" ${m.special===sk?'selected':''}>${sv.icon} ${L_(sv,'name')} (${cnt})</option>`;
     }).join('')}
    </select>
    ${dos?`<button class="small" onclick="showDossier(${m.id})" title="${I18N.T('game.dyn.btn.dossier.title')}">${I18N.T('game.dyn.btn.dossier')}</button>`:`<span></span>`}
    ${needsMed&&!inMedbay?`<button class="small" style="background:#0c4a6e;border-color:#38bdf8;color:#e0f2fe" onclick="act(healPatient(${m.id},'rest'))">🛏 ${I18N.T('game.dyn.roster.to_bed')}</button>`:(inMedbay?`<button class="small" style="background:#134e4a;border-color:#2dd4bf;color:#ccfbf1" onclick="setTab('medbay')">🏥 ${I18N.T('game.dyn.roster.to_medbay')}</button>`:(trainingRoom&&m.room!==trainingRoom.id?`<button class="small" style="background:#1e293b;border-color:#eab308;color:#fde68a" onclick="act(assignRoom(${m.id},${trainingRoom.id}))">🎓 Training</button>`:''))}
    ${m.hp<m.maxHp||(m.injuries||0)>0?`<button class="small" style="background:#4a151b;border-color:#ef4444;color:#fca5a5" onclick="setTab('medbay')">${I18N.T('game.dyn.btn.medbay_treat',[m.hp,m.maxHp])}</button>`:''}
   </div>
  </div></div>`;
 }).join('');
 $('roster-body').innerHTML=topHtml+cardsHtml;
}

// ===================== Krankenstation (Ebene 21 / Visuelle 4-Betten-Station pro Raum) =====================
function renderMedbayView(){
  const body = $('medbay-body');
  if(!body) return;
  const en = isEn();

  const medbayRooms = Object.values(S.base.rooms).filter(r => r.type === 'medbay');
  const bedsPerRoom = (ROOMS.medbay && ROOMS.medbay.staff) || 4;
  const totalBeds = medbayRooms.length * bedsPerRoom;
  const occupiedCount = medbayRooms.reduce((sum, r) => sum + r.staff.filter(id => S.roster[id] && !S.roster[id].dead).length, 0);
  const medBoost = 1 + (medbayRooms.length - 1) * 0.25 + (has('A2') ? 0.5 : 0);

  const fraiserPortrait = portrait({name: 'Dr. Janet Fraiser', cls: 'medic'});
  const rec = S.roster.filter(m => m.recruited && !m.dead);
  const wounded = rec.filter(m => m.hp < m.maxHp || (m.injuries || 0) > 0 || (m.fatigue || 0) > 0);
  const critical = rec.filter(m => m.hp < 25 || (m.injuries || 0) >= 2);
  const notInBed = rec.filter(m => !medbayRooms.some(r => r.id === m.room))
    .sort((a, b) => (a.hp / a.maxHp - b.hp / b.maxHp) || ((b.fatigue || 0) - (a.fatigue || 0)));

  let fraiserQuote = '';
  if(critical.length > 0){
    fraiserQuote = en
      ? `"EMERGENCY ON LEVEL 21! ${critical.map(m=>m.name.split(' ')[0]).join(', ')} is in critical condition. Assign a bed or use the Healing Device immediately!"`
      : `„NOTFALL AUF EBENE 21! ${critical.map(m=>m.name.split(' ')[0]).join(', ')} ist kritisch verletzt. Sofort auf ein Krankenbett legen oder mit Medizin / Heilgerät behandeln!“`;
  } else if(wounded.length > 0){
    fraiserQuote = en
      ? `"We have ${wounded.length} wounded/fatigued soldiers and ${totalBeds - occupiedCount} free beds. Patients lying in a bed recover automatically every day — or treat them instantly with Medicine."`
      : `„Wir haben ${wounded.length} verwundete/erschöpfte Soldaten und ${totalBeds - occupiedCount} freie Betten. Wer im Bett liegt, heilt jeden Tag automatisch (+${Math.round(35*medBoost)} HP) – oder du behandelst direkt mit Medizin.“`;
  } else {
    fraiserQuote = en
      ? `"All SG teams are at 100% health! Each MedBay room provides ${bedsPerRoom} patient beds. You can assign personnel from the beds below or directly from the Roster."`
      : `„Alle SG-Teams sind voll einsatzfähig! Jede gebaute Krankenstation stellt ${bedsPerRoom} Betten bereit. Soldaten kannst du direkt hier ins Bett legen oder im Roster zuweisen.“`;
  }

  let h = `
  <div style="background:#0f1622;border:1px solid #243248;border-radius:8px;padding:12px;margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:1px solid #1f2c3f;padding-bottom:10px;margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:12px">
        <img src="${fraiserPortrait}" style="width:48px;height:48px;image-rendering:pixelated;border:2px solid #2dd4bf;border-radius:6px;background:#14202e">
        <div>
          <div style="font-size:16px;font-weight:bold;color:#f8fafc;letter-spacing:1px">${en?'🏥 SGC INFIRMARY / MEDBAY · LEVEL 21':'🏥 KRANKENSTATION · EBENE 21'}</div>
          <div style="font-size:12px;color:#94a3b8">${en?'CHIEF MEDICAL OFFICER DR. JANET FRAISER · 4 Beds per MedBay Room':'CHEFÄRZTIN DR. JANET FRAISER · 4 Betten pro gebauter Krankenstation'} · <b style="color:#2dd4bf">🛏 ${occupiedCount}/${totalBeds} ${en?'Beds Occupied':'Betten belegt'}</b></div>
        </div>
      </div>
      <div style="display:flex;gap:12px;font-family:monospace;font-size:13px;background:#090d14;padding:8px 14px;border-radius:6px;border:1px solid #1e293b">
        <span>✚ ${(en?RES_EN:RES_DE).medicine}: <b style="color:#4ade80">${S.res.medicine||0}</b></span>
        <span>⚙ ${(en?RES_EN:RES_DE).tech}: <b style="color:#38bdf8">${S.res.tech||0}</b></span>
        <span>⛏ ${(en?RES_EN:RES_DE).ore}: <b style="color:#fbbf24">${S.res.ore||0}</b></span>
      </div>
    </div>

    <div style="background:#111c2b;border-left:4px solid #2dd4bf;padding:9px 14px;border-radius:0 6px 6px 0;margin-bottom:10px;color:#cbd5e1;font-size:13px;line-height:1.5">
      ${fraiserQuote}
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <button class="btn" style="background:#166534;border-color:#4ade80;color:#fff" ${wounded.length===0||(S.res.medicine||0)<15?'disabled':''} onclick="act(healAllEmergency())">
        💊 ${en?'First Aid All Wounded (-15 ✚ each)':'Alle Verwundeten erstversorgen (-15 ✚)'}
      </button>
      <button class="btn" style="background:#1e293b;border-color:#38bdf8;color:#e0f2fe" onclick="showMedbayIncidentModal()">
        ☣ ${en?'Medical Crisis Event':'Stargate-Medizinvorfall'}
      </button>
      <button class="btn" style="background:#0f172a;border-color:#64748b;color:#cbd5e1" onclick="setTab('roster')">
        👥 ${en?'Open Roster':'Zum Roster'}
      </button>
      <button class="btn" style="background:#0f172a;border-color:#64748b;color:#cbd5e1" onclick="setTab('base')">
        🏗 ${en?'Build More Beds (Base)':'Weitere Krankenstation bauen'}
      </button>
    </div>
  </div>`;

  // === VISUELLE 4-BETTEN-STATION PRO KRANKENSTATIONS-RAUM ===
  if(medbayRooms.length === 0){
    h += `<div style="background:#1a0f14;border:2px dashed #ef4444;border-radius:8px;padding:20px;text-align:center;color:#fca5a5;margin-bottom:14px">
      ⚠ ${en?'No MedBay room built! Build a MedBay on the Base tab to unlock 4 hospital beds.':'Keine Krankenstation gebaut! Baue im Basis-Tab eine Krankenstation für 4 Patientenbetten.'}
    </div>`;
  } else {
    medbayRooms.forEach((room, rIdx) => {
      const patients = room.staff.map(id => S.roster[id]).filter(m => m && !m.dead);
      h += `<div style="background:#0a1320;border:1px solid #1e3a5f;border-radius:8px;padding:12px;margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #1e293b;padding-bottom:6px">
          <b style="color:#2dd4bf;font-size:14px">🏥 ${en?'Infirmary Ward':'Krankenstation'} #${rIdx + 1} (Ebene ${BASE_LEVELS - room.y})</b>
          <span class="tag" style="background:#134e4a;color:#99f6e4">🛏 ${patients.length} / ${bedsPerRoom} ${en?'Beds':'Betten'} · +${Math.round(35*medBoost)} HP/${en?'day':'Tag'}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px">`;

      for(let bi = 0; bi < bedsPerRoom; bi++){
        const p = patients[bi] || null;
        if(p){
          const isCrit = p.hp < 25 || (p.injuries || 0) >= 2;
          const bCol = isCrit ? '#ef4444' : p.hp < p.maxHp ? '#38bdf8' : '#22c55e';
          h += `<div class="med-bed occupied" style="background:linear-gradient(180deg,#0e1e30,#09121e);border:2px solid ${bCol};border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-family:monospace">
              <span style="color:${bCol};font-weight:bold">🛏 BETT ${bi + 1} · BELEGT</span>
              <span style="color:${isCrit?'#fca5a5':'#4ade80'}">${isCrit?'♥ 118 BPM ⚠':'♥ 72 BPM ✔'}</span>
            </div>
            <!-- Visuelles Bett-Grafikfeld mit liegendem Patienten & EKG -->
            <div style="position:relative;background:#07131e;border:1px solid #1e3a5f;border-radius:6px;padding:8px;display:flex;align-items:center;gap:10px;overflow:hidden">
              <div style="position:relative;flex:none">
                ${pic(p, 'pt big')}
                <div style="position:absolute;bottom:-2px;left:-2px;right:-2px;height:14px;background:rgba(56,189,248,0.35);border-top:2px solid #7dd3fc;border-radius:0 0 4px 4px;font-size:9px;text-align:center;color:#e0f2fe;font-weight:bold">${I18N.T('game.dyn.medbay.blanket')}</div>
              </div>
              <div style="flex:1;min-width:0">
                <b style="color:#f8fafc;font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</b>
                <div style="font-size:10.5px;color:#94a3b8;margin-bottom:4px">${clsName(p.cls)} · Lv ${p.lvl}</div>
                <div style="font-size:11px;font-family:monospace">❤ ${bar(p.hp/p.maxHp*100, bCol)} <b>${p.hp}/${p.maxHp}</b></div>
                <div style="font-size:10.5px;font-family:monospace;color:#cbd5e1;margin-top:2px">🩹 ${p.injuries||0} · 💤 ${p.fatigue||0}%</div>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
              <button class="small" style="background:#14382a;border-color:#22c55e;color:#bbf7d0;font-size:11px" ${(S.res.medicine||0)<15?'disabled':''} onclick="act(healPatient(${p.id},'medicine'))" title="15 ✚ Medizin: +35 HP &amp; 1 Wunde heilen">💊 +35 HP (15✚)</button>
              <button class="small" style="background:#0c2d48;border-color:#38bdf8;color:#bae6fd;font-size:11px" ${(S.res.tech||0)<20||(S.res.ore||0)<15?'disabled':''} onclick="act(healPatient(${p.id},'tech_goauld'))" title="20 ⚙ Tech, 15 ⛏ Erz: 100% HP sofort">✨ 100% (20⚙)</button>
              <button class="small" style="background:#2e1065;border-color:#a855f7;color:#e9d5ff;font-size:11px" ${(S.res.medicine||0)<10||(S.res.tech||0)<10?'disabled':''} onclick="act(healPatient(${p.id},'tretonin'))">🧪 Tretonin</button>
              <button class="small" style="background:#334155;border-color:#64748b;color:#f1f5f9;font-size:11px" onclick="act(assignRoom(${p.id},-1))">🚶 Entlassen</button>
            </div>
          </div>`;
        } else {
          h += `<div class="med-bed empty" style="background:#08101a;border:1px dashed #25405c;border-radius:8px;padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;min-height:175px">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-family:monospace;color:#64748b">
              <span>🛏 BETT ${bi + 1} · FREI</span>
              <span style="color:#22c55e">● BEREIT</span>
            </div>
            <div style="text-align:center;padding:12px 6px;background:#0b1624;border-radius:6px;border:1px solid #16283f">
              <div style="font-size:28px;opacity:.65">🛏</div>
              <div style="font-size:11px;color:#64748b;margin-top:4px">${en?'Empty Hospital Bed':'Freies Krankenbett'}</div>
            </div>
            <select style="width:100%;font-size:11.5px;padding:6px;background:#0f172a;border-color:#2dd4bf;color:#e2e8f0" onchange="if(this.value!=='')act(assignRoom(parseInt(this.value),${room.id}))">
              <option value="">+ ${en?'Assign soldier to bed...':'SG-Mitglied ins Bett legen...'}</option>
              ${notInBed.map(m => {
                const tag = (m.hp < m.maxHp || m.injuries > 0) ? `⚠ ${m.hp}/${m.maxHp} HP` : (m.fatigue > 0 ? `💤 ${m.fatigue}%` : `✔ ${m.hp} HP`);
                return `<option value="${m.id}">${m.name} (${tag})</option>`;
              }).join('')}
            </select>
          </div>`;
        }
      }
      h += `</div></div>`;
    });
  }

  // Ambulante Verwundete (noch nicht im Bett)
  const outpatient = wounded.filter(m => !medbayRooms.some(r => r.id === m.room));
  if(outpatient.length > 0){
    h += `<h3 style="margin-bottom:8px">🩺 ${en?`Wounded / Fatigued Waiting for Bed (${outpatient.length})`:`Ambulant / Warten auf Bett (${outpatient.length})`}</h3>`;
    h += `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:10px;margin-bottom:14px">`;
    outpatient.forEach(m => {
      h += `<div style="background:#0f1622;border:1px solid #f59e0b;border-radius:6px;padding:10px;display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div style="display:flex;align-items:center;gap:8px">${pic(m,'pt')}<div><b>${m.name}</b><br><small style="color:#fca5a5">❤ ${m.hp}/${m.maxHp} · 🩹 ${m.injuries||0} · 💤 ${m.fatigue||0}%</small></div></div>
        <div style="display:flex;gap:4px">
          <button class="small" style="background:#0369a1;border-color:#38bdf8;color:#fff" onclick="act(healPatient(${m.id},'rest'))">🛏 Bett</button>
          <button class="small" style="background:#166534;border-color:#4ade80;color:#fff" ${(S.res.medicine||0)<15?'disabled':''} onclick="act(healPatient(${m.id},'medicine'))">💊 15✚</button>
        </div>
      </div>`;
    });
    h += `</div>`;
  }

  // Gesunder Kader
  const healthy = rec.filter(m => m.hp >= m.maxHp && (m.injuries||0) === 0 && (m.fatigue||0) === 0);
  h += `<h3 style="margin-top:12px;margin-bottom:8px">🎖 ${en?`Active Duty Personnel (${healthy.length} Ready)`:`Diensttaugliches Personal (${healthy.length} Soldaten einsatzbereit)`}</h3>`;
  h += `<div style="display:flex;flex-wrap:wrap;gap:8px">`;
  healthy.forEach(m => {
    h += `<div style="background:#090d14;border:1px solid #1e293b;border-radius:4px;padding:6px 10px;display:flex;align-items:center;gap:8px">
      ${pic(m, 'pt')}
      <div>
        <div style="font-size:12px;font-weight:bold;color:#f1f5f9">${m.name}</div>
        <div style="font-size:11px;color:#22c55e">✔ ${m.hp}/${m.maxHp} HP</div>
      </div>
    </div>`;
  });
  h += `</div>`;

  body.innerHTML = h;
}

function showMedbayIncidentModal(forcedIdx=null){
  const inc = (forcedIdx!==null&&MEDBAY_INCIDENTS[forcedIdx]) ? MEDBAY_INCIDENTS[forcedIdx] : MEDBAY_INCIDENTS[Math.floor(Math.random()*MEDBAY_INCIDENTS.length)];
  const m = $('modal');
  if(!m) return;
  _activeIncident = inc;
  m.style.display = 'flex';
  m.innerHTML = `
  <div class="modal-box" style="max-width:620px;border:2px solid ${inc.color};background:rgba(10,14,24,0.98);box-shadow:0 0 35px ${inc.color}66;padding:24px;border-radius:8px;font-family:monospace">
    <div style="color:${inc.color};font-weight:bold;font-size:11px;letter-spacing:2px;margin-bottom:4px">${inc.kicker}</div>
    <h2 style="color:#fff;margin:0 0 14px 0;font-size:18px;border-bottom:1px solid #243248;padding-bottom:10px">${inc.title}</h2>
    
    <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:16px;background:#070d17;padding:12px;border-radius:6px;border-left:4px solid ${inc.color}">
      <img src="${portrait({name:inc.speaker,cls:'medic'})}" style="width:48px;height:48px;image-rendering:pixelated;border:1px solid ${inc.color};border-radius:4px">
      <div style="flex:1">
        <div style="font-weight:bold;color:#f8fafc;margin-bottom:4px">${inc.speaker} <small style="color:#94a3b8;font-weight:normal">(${inc.role})</small></div>
        <div style="color:#e2e8f0;font-size:13px;line-height:1.5;font-style:italic">${inc.text}</div>
      </div>
    </div>

    <div style="color:#94a3b8;font-size:12px;margin-bottom:16px;line-height:1.4">${inc.subtext}</div>

    <div style="display:flex;flex-direction:column;gap:8px">
      ${inc.choices.map((c, i) => `
        <button class="winamp-btn" style="text-align:left;padding:12px 16px;background:#131c2a;border-color:${inc.color};color:#f8fafc;font-size:13px;border-radius:4px;cursor:pointer" onclick="resolveMedbayIncident(${i})">
          <div style="font-weight:bold;color:#f8fafc;margin-bottom:4px">▶ ${c.label}</div>
          <div style="font-size:11px;color:#94a3b8">${c.desc}</div>
        </button>
      `).join('')}
    </div>
  </div>`;
}

function resolveMedbayIncident(choiceIdx){
  if(!_activeIncident || !_activeIncident.choices[choiceIdx]) return;
  const choice = _activeIncident.choices[choiceIdx];
  const logBefore = (S.log && S.log[0]) || null;
  try {
    if (typeof choice.effect === 'function') choice.effect();
    else if (typeof choice.action === 'function') choice.action();
  } catch(e) {
    console.error('[Medbay Incident Error]', e);
  }
  _activeIncident = null;
  save();
  const modalEl = $('modal');
  if (modalEl) modalEl.style.display = 'none';
  // v0.47: Sofort-Feedback — der Effekt-Text erscheint als Toast (bisher landete er
  // nur unsichtbar im Log: "keine große Rückmeldung").
  const newNote = (S.log && S.log[0] && S.log[0] !== logBefore) ? String(S.log[0]).replace(/^\[T\d+\]\s*/, '') : null;
  toast(newNote ? ('🏥 ' + newNote) : (isEn() ? 'Incident resolved.' : 'Vorfall abgeschlossen.'));
  renderAll();
}

// ===================== Dossier-Modal (Akte) =====================
function showDossier(id){
 const m=S.roster[id];if(!m)return;
 const dos=DOSSIERS[m.name];
 if(!dos)return;
 const mEl=$('modal');
 const dossierText=(record,key)=>I18N.lang==='de'?record[key]:(record[key+'En']||record[key]);
 let h=`<h3>${I18N.T('game.dyn.dos.title',[m.name])}</h3><div class="mbody">`;
 h+=`<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${pic(m,'pt big')}<div><b>${dos.file}</b><br><small>${clsName(m.cls)} · ${m.sg1?'SG-1':I18N.T('game.dyn.dos.recruit')}</small></div></div>`;
 h+=`<div><b>${I18N.T('game.dyn.dos.bio')}</b> ${dossierText(dos,'bio')}</div>`;
 h+=`<div><b>${I18N.T('game.dyn.dos.trait')}</b> ${dossierText(dos,'trait')}</div>`;
 if(dos.relatives&&dos.relatives.length){
  h+=`<h4>${I18N.T('game.dyn.dos.relatives')}</h4>`+dos.relatives.map(r=>`<div>👤 <b>${r.name}</b> (${dossierText(r,'rel')}) – ${dossierText(r,'trait')}<br><small class="warn">${I18N.T('game.dyn.dos.quest_hook')} ${dossierText(r,'quest')}</small></div>`).join('');
 }
 h+=`</div><button onclick="$('modal').style.display='none'">${I18N.T('game.dyn.btn.close')||(en?'Close':'Schließen')}</button>`;
 mEl.style.display='flex';
 mEl.innerHTML=`<div class="mbox help">${h}</div>`;
}

// ===================== Log =====================
function renderLog(){$('log-body').innerHTML=S.log.slice(0,120).map(l=>`<div>${l}</div>`).join('');}

// ===================== Offworld Kolonie-Verwaltung (Civ / SimCity Layer) =====================
const COLONY_UI={
  planet:'alpha',
  selX:2,
  selY:2,
};

function renderColoniesView(){
  const cv=$('colony-cv'),side=$('colony-side');
  if(!cv||!side)return;
  const en=isEn();

  if(typeof renderColonyCanvas==='function'){
    renderColonyCanvas(cv,COLONY_UI.planet);
  }

  const col=(typeof S!=='undefined'&&S.colonies&&S.colonies[COLONY_UI.planet]);
  const p=(typeof PLANETS!=='undefined'&&PLANETS[COLONY_UI.planet])||{name:COLONY_UI.planet,type:'neutral'};
  // v0.53: nur erforschte UND besuchte Welten für Kolonien (Visit-Logik, s. foundColony)
  const discPlanets=Object.keys(PLANETS).filter(k=>!PLANETS[k].sgc&&S&&S.planets[k]&&S.planets[k].disc&&S.visited&&S.visited[k]);

  let h=`<div style="padding:10px;background:#0d1520;border:1px solid #1e2e42;border-radius:6px;margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <h3 style="margin:0;color:#e8b040;font-size:14px">🪐 ${en?'PLANETARY COLONY':'PLANETARE KOLONIE'}</h3>
      <select onchange="COLONY_UI.planet=this.value;renderColoniesView()" style="background:#141f2e;color:#fff;border:1px solid #38bdf8;padding:3px 6px;border-radius:4px;font-size:12px">
        ${discPlanets.map(pk=>`<option value="${pk}" ${COLONY_UI.planet===pk?'selected':''}>${PLANETS[pk].name} (${(en?TYPE_EN:TYPE_DE)[PLANETS[pk].type]||PLANETS[pk].type})</option>`).join('')}
      </select>
    </div>`;

  if(!col){
    h+=`<div style="padding:14px;background:#090e16;border:1px dashed #334155;border-radius:4px;text-align:center">
      <div style="font-size:13px;color:#94a3b8;margin-bottom:8px">${en?`No outpost has been established on <b>${p.name}</b> yet.`:`Auf <b>${p.name}</b> ist noch kein Außenposten errichtet.`}</div>
      <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px">${en?'Founding Cost: <b>⛏ 40 Ore · ⚙ 20 Tech</b>':'Gründungskosten: <b>⛏ 40 Erz · ⚙ 20 Tech</b>'}</div>
      <button style="background:#1f6f3a;border-color:#34c76a;padding:8px 14px;font-weight:bold" onclick="act(foundColony('${COLONY_UI.planet}'));renderColoniesView()">🪐 ${en?'Establish Outpost':'Außenposten gründen'}</button>
    </div></div>`;
    side.innerHTML=h;
    return;
  }

  const stats=getColonyStats(col);
  const pwNet=stats.power-stats.powerUsed;

  h+=`<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;font-size:12px">
    <div style="background:#141f2e;padding:6px;border-radius:4px">${en?'Power':'Energie'}: <b style="color:${pwNet>=0?'#4ade80':'#ef4444'}">${pwNet>=0?'+':''}${pwNet} PWR</b> <small>(${stats.power}/${stats.powerUsed})</small></div>
    <div style="background:#141f2e;padding:6px;border-radius:4px">${en?'Defense':'Abwehr'}: <b style="color:#ffd166">🛡 ${stats.defense} DEF</b></div>
    <div style="background:#141f2e;padding:6px;border-radius:4px;grid-column:span 2">${en?'Daily Yield':'Tagesertrag'}: <b style="color:#4ade80">⛏+${stats.yield.ore} · ⚙+${stats.yield.tech} · ✚+${stats.yield.medicine}</b></div>
  </div></div>`;

  const selSec=col.sectors?col.sectors.find(s=>s.x===COLONY_UI.selX&&s.y===COLONY_UI.selY):null;
  const bType=selSec?selSec.building:null;
  const bDef=bType?COLONY_BUILDINGS[bType]:null;

  h+=`<div style="padding:10px;background:#0d1520;border:1px solid #1e2e42;border-radius:6px">
    <div style="font-weight:bold;color:#ffd166;margin-bottom:6px">${en?`Sector (${COLONY_UI.selX}, ${COLONY_UI.selY}) Inspection`:`Sektor (${COLONY_UI.selX}, ${COLONY_UI.selY}) Inspektion`}</div>`;

  if(bDef){
    h+=`<div style="margin-bottom:8px">
      <div style="font-size:14px;color:#fff">${bDef.icon} <b>${L_(bDef,'name')}</b> ${selSec.lvl>1?'<span style="color:#ffd166">'+('★'.repeat(selSec.lvl))+'</span>':''}</div>
      <div style="font-size:11px;color:#94a3b8;margin-top:2px">${L_(bDef,'desc')}</div>
      <div style="font-size:11px;color:#cbd5e1;margin-top:4px">${en?'Level':'Stufe'}: <b>${selSec.lvl}/3</b> · ${en?'Integrity':'Integrität'}: <b>${selSec.hp} HP</b></div>
    </div>
    <div style="display:flex;gap:6px">
      ${selSec.lvl<3?`<button class="small" style="background:#1f6f3a;border-color:#34c76a" onclick="act(upgradeColonySector('${COLONY_UI.planet}',${COLONY_UI.selX},${COLONY_UI.selY}));renderColoniesView()">⬆ ${en?'Upgrade':'Aufwerten'} (⛏${25*selSec.lvl} ⚙${15*selSec.lvl})</button>`:''}
      ${bType!=='gate'?`<button class="small" style="border-color:#ef4444;color:#f87171" onclick="act(demolishColonySector('${COLONY_UI.planet}',${COLONY_UI.selX},${COLONY_UI.selY}));renderColoniesView()">🔨 ${en?'Demolish':'Abreißen'}</button>`:''}
    </div>`;
  }else{
    h+=`<div style="font-size:12px;color:#94a3b8;margin-bottom:6px">${en?'Sector is free. Construct building:':'Sektor ist frei. Gebäude errichten:'}</div>
    <div style="display:grid;grid-template-columns:1fr;gap:4px;max-height:220px;overflow-y:auto">
      ${Object.entries(COLONY_BUILDINGS).filter(([k])=>k!=='gate').map(([bk,b])=>{
        const costStr=Object.entries(b.cost).map(([rk,rv])=>RES_ICON[rk]+rv).join(' ');
        const canAfford=Object.entries(b.cost).every(([rk,rv])=>(S.res[rk]||0)>=rv);
        return `<button class="small" style="text-align:left;display:flex;justify-content:space-between;padding:5px 8px;${canAfford?'':'opacity:0.6'}" onclick="act(buildColonySector('${COLONY_UI.planet}',${COLONY_UI.selX},${COLONY_UI.selY},'${bk}'));renderColoniesView()" title="${L_(b,'desc')}">
          <span>${(typeof iconImg==='function'&&iconImg(bk))||b.icon} ${L_(b,'name')}</span>
          <span style="color:#e8b040">${costStr}</span>
        </button>`;
      }).join('')}
    </div>`;
  }
  h+=`</div>`;
  side.innerHTML=h;
}

function colonyCanvasClick(e){
  const cv=$('colony-cv');if(!cv)return;
  const rect=cv.getBoundingClientRect();
  const sx=cv.width/rect.width,sy=cv.height/rect.height;
  const mx=(e.clientX-rect.left)*sx,my=(e.clientY-rect.top)*sy;
  if(typeof colonyPickSector==='function'){
    const hit=colonyPickSector(cv,COLONY_UI.planet,mx,my);
    if(hit){
      COLONY_UI.selX=hit.x;
      COLONY_UI.selY=hit.y;
      sfx('click');
      renderColoniesView();
    }
  }
}

// ===================== Report =====================
let _reportModalOpen=false;
function showReport(isDayEnd=false){
 const m=$('modal');
 if(!m)return;
 _reportModalOpen=true;
 if(isDayEnd&&typeof SFX!=='undefined'&&SFX.playTrack){
  SFX.playTrack('theme_outro');
 }
 const en=isEn();
 const ch=CHAPTERS[S.chapter]||CHAPTERS[0];
 const cmd=(typeof COMMANDERS!=='undefined'&&COMMANDERS[S.commander])||COMMANDERS.hammond;
 const discCount=Object.values(S.planets||{}).filter(p=>p.disc).length;
 const totalPlanets=Object.keys(PLANETS).length;
 const activeRecruits=S.roster.filter(x=>x.recruited&&!x.dead).length;
 const coloniesCount=Object.keys(S.colonies||{}).length;
 
 const SGC_STORIES=en?[
  `General Hammond orders fresh sandwiches flown in from Texas. Jack O'Neill and Teal'c debate the artistic merits of Earth westerns in the break room.`,
  `Major Carter recalibrates the dialing computer buffers after a Naquadah resonance. Daniel Jackson discovers an Ancient scroll on Ascension in the archive.`,
  `Teal'c samples different flavors of Jell-O in the mess hall for the first time. His verdict: "This is indeed... of surprising consistency, O'Neill."`,
  `Sgt. Siler survives a high-voltage discharge on Level 19 while repairing the primary conduits ("Don't worry, Sir, I'm fine!").`,
  `Dr. Janet Fraiser completes routine medical evaluations for SG-1. Jack complains loudly about oversized needles.`,
  `Walter Harriman reports a buttery-smooth Chevron 7 lock without a single voltage spike in the Colorado Springs power grid.`,
  `A strange smell on Level 22 turns out to be a 3,000-year-old Egyptian funerary offering that Daniel Jackson accidentally tried to microwave.`,
  `The Tok'ra transmit an encrypted subspace message: Jacob Carter sends regards and warns of unusual fleet movements in the core sector.`,
  `Bra'tac sends a traditional Jaffa greeting through the Stargate: "May your back be strong and your staff weapon never jam, O'Neill."`,
  `Jonas Quinn and Daniel compare notes on the Naquadria vein on Langara and speculate about forgotten Ancient Stargates.`,
  `Dr. Elizabeth Weir leads diplomatic negotiations with Free Jaffa representatives over Naquadah concentrate trade rights.`
 ]:[
  `General Hammond lässt im SGC frische Sandwiches aus Texas anliefern. Jack O'Neill und Teal'c debattieren im Aufenthaltsraum über die Kunstfertigkeit irdischer Westernfilme.`,
  `Major Carter kalibriert die Puffer des Dial-Computers nach einer Naquadah-Resonanz neu. Daniel Jackson hat in der Bibliothek eine Schriftrolle über Aufgestiegene der Antiker entdeckt.`,
  `Teal'c probiert in der Offiziersmesse erstmals verschiedene Wackelpudding-Sorten aus. Sein Urteil: „Dies ist in der Tat... von überraschender Konsistenz, O'Neill.“`,
  `Sgt. Siler übersteht auf Ebene 19 eine Starkstrom-Entladung bei Reparaturarbeiten an den Primärleitungen („Keine Sorge, Sir, mir geht's gut!“).`,
  `Dr. Janet Fraiser schließt die medizinische Routine-Tauglichkeitsprüfung von SG-1 ab. Jack beschwert sich lautstark über überdimensionierte Nadeln.`,
  `Walter Harriman meldet ein butterweiches Einrasten von Chevron 7 ohne jegliche Spannungsspitzen im Stromnetz von Colorado Springs.`,
  `Ein seltsamer Geruch auf Ebene 22 entpuppt sich als 3.000 Jahre alte ägyptische Grabbeigabe, die Daniel Jackson versehentlich in der Mikrowelle aufwärmen wollte.`,
  `Die Tok'ra übermitteln eine verschlüsselte Subraum-Botschaft: Jacob Carter sendet Grüße und warnt vor ungewöhnlichen Schiffsbewegungen im Kernsektor.`,
  `Bra'tac sendet über das Sternentor einen traditionellen Jaffa-Gruß: „Möge euer Rücken stark sein und eure Stabwaffe niemals klemmen, O'Neill.“`,
  `Jonas Quinn und Daniel vergleichen Notizen über die Naquadria-Ader auf Langara und spekulieren über vergessene Sternentore der Antiker.`,
  `Dr. Elizabeth Weir führt diplomatische Verhandlungen mit Vertretern der Freien Jaffa über Handelsrechte für Naquadah-Konzentrat.`
 ];
 const storySeed=(S.day*17+S.chapter*31)%SGC_STORIES.length;
 const dailyStory=SGC_STORIES[storySeed];
 const logHtml=S.rlog.map(l=>`<div class="${/✔|🏆|★|＋|🔬|🎁|🤝/.test(l)?'ok':/⚡|💥|💀|⚠|🛑/.test(l)?'bad':/⏱|🪐|📎/.test(l)?'warn':''}">${l}</div>`).join('')||`<div class="dim">${en?'A quiet day in the Cheyenne Mountain Complex.':'Ein ruhiger Tag im Cheyenne Mountain Komplex.'}</div>`;

 m.style.display='flex';
 m.innerHTML=`<div class="mbox" style="max-width:760px;width:95vw;max-height:88vh;overflow-y:auto">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #38bdf8;padding-bottom:10px;margin-bottom:14px">
   <div>
    <h3 style="margin:0;font-size:20px;color:#f8fafc">${en?`SGC Daily Report / SGC Tagesbericht · Day ${S.day}`:`SGC Tagesbericht · Tag ${S.day}`}</h3>
    <small style="color:#38bdf8;font-weight:bold">${L_(ch,'title')} · ${en?'Command':'Leitung'}: ${cmd.name}</small>
   </div>
   <div style="text-align:right">
    <span class="tag" style="background:#1e293b;border:1px solid #38bdf8;color:#e0f2fe;font-size:12px">${en?'GATE: STANDBY':'TOR: BEREITSCHAFT'}</span>
   </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:14px;background:#0c1322;padding:12px;border-radius:6px;border:1px solid #1e293b">
   <div style="text-align:center"><small style="color:#94a3b8">${en?'VICTORIES':'ERFOLGE'}</small><div style="font-size:17px;font-weight:bold;color:#4ade80">${S.done.length} ${en?'Missions':'Einsätze'}</div></div>
   <div style="text-align:center"><small style="color:#94a3b8">${en?'HOSTILES DEFEATED':'FEINDE BESIEGT'}</small><div style="font-size:17px;font-weight:bold;color:#f87171">${S.jaffaKills||0} Jaffa</div></div>
   <div style="text-align:center"><small style="color:#94a3b8">${en?'EXPLORED':'ERFORSCHT'}</small><div style="font-size:17px;font-weight:bold;color:#38bdf8">${discCount} / ${totalPlanets} ${en?'Worlds':'Welten'}</div></div>
   <div style="text-align:center"><small style="color:#94a3b8">${en?'PERSONNEL':'PERSONAL'}</small><div style="font-size:17px;font-weight:bold;color:#fbbf24">${activeRecruits} ${en?'Soldiers':'Soldaten'}</div></div>
   <div style="text-align:center"><small style="color:#94a3b8">${en?'OUTPOSTS':'AUSSENPOSTEN'}</small><div style="font-size:17px;font-weight:bold;color:#a78bfa">${coloniesCount} ${en?'Colonies':'Kolonien'}</div></div>
  </div>

  <div style="margin-bottom:12px">
   <h4 style="color:#e2e8f0;font-size:13px;letter-spacing:1px;margin-bottom:6px">📋 ${en?'DAILY LOG & YIELDS':'TAGES-PROTOKOLL & ERTRÄGE'}</h4>
   <div class="mbody" style="max-height:160px;overflow-y:auto;background:#060a12;padding:10px;border-radius:4px;border:1px solid #1e293b">${logHtml}</div>
  </div>

  <div style="margin-bottom:16px;background:linear-gradient(135deg,rgba(15,23,42,0.9),rgba(30,41,59,0.7));padding:12px 14px;border-left:4px solid #f59e0b;border-radius:4px">
   <div style="color:#f59e0b;font-weight:bold;font-size:12px;margin-bottom:4px;letter-spacing:1px">☕ ${en?'SGC LOGBOOK NOTE / SGC LOGBUCH-NOTIZ':'SGC LOGBUCH-NOTIZ & BEGEBENHEIT'}</div>
   <div style="color:#cbd5e1;font-size:13px;font-style:italic;line-height:1.5">„${dailyStory}“</div>
  </div>

  <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap">
   <button onclick="showServiceRecordModal()" style="background:#3b2f63;border-color:#a78bfa;color:#ede9fe;padding:10px 16px;font-weight:bold;cursor:pointer">${I18N.T('game.dyn.report.stats_btn')}</button>
   <button onclick="doDay()" style="background:#1e3a5f;border-color:#38bdf8;color:#e0f2fe;padding:10px 16px;font-weight:bold;cursor:pointer">${I18N.T('game.dyn.report.end_day')}</button>
   <button onclick="closeReportToBase()" style="background:#1e3a5f;border-color:#38bdf8;color:#e0f2fe;padding:10px 20px;font-weight:bold;cursor:pointer">${I18N.T('game.dyn.report.to_base')}</button>
  </div>
 </div>`;
 const _m=$('modal');if(_m)_m.onclick=e=>{if(e.target===_m)closeReportToBase();};
 renderAll();
}

// Startet den nächsten Tag (Tag-Loop für unendlichen Spielbetrieb)
// v0.53: Der Missionsbericht endet den Tag NICHT mehr automatisch. „Zurück zur Basis"
// schließt nur (weiter am selben Tag bauen/forschen/zuweisen); „Tag beenden" läuft über
// doDay() (Vorfälle + endDay + Forschung). Vorher rief der Weiter-Button startNextDay()
// ohne endDay() — der Tag sprang nicht hoch und die Forschung blieb hängen (Savegame-Bug).
function closeReportToBase(){
 _reportModalOpen=false;
 const m=$('modal');
 if(m){m.style.display='none';m.onclick=null;}
 renderAll();
}
function startNextDay(){
 _reportModalOpen=false;
 $('modal').style.display='none';
 if(typeof SFX!=='undefined')SFX.music(UI.tab==='map'?'map':'base');
 
 // Zufälliges Stargate-Event für den neuen Tag (15% Chance)
 const eventRoll = Math.random();
 if(eventRoll < 0.15){
  const events = [
   I18N.T('game.event.wormhole'),
   isEn()?'📡 Tok\'ra Alert: Encrypted subspace message received through the Stargate!':'📡 Tok\'ra Alert: Geheime Nachricht durch das Sternentor übermittelt!',
   I18N.T('game.event.alarm'),
   I18N.T('game.event.pulse'),
   I18N.T('game.event.contact')
  ];
  toast(events[Math.floor(Math.random() * events.length)]);
 }
 // v0.61 (S6): Kommandeur-Entscheidung zwischendurch (Wing-Commander-Intermezzo)
 if(typeof maybeBriefingDecision==='function')maybeBriefingDecision();
 
 renderAll();
}

// ===================== v0.61 (S1): 📊 Dienstbericht — Statistik-Modal =====================
// Zeigt pro Soldat: Rang, Level, XP-Fortschritt, Fertigkeiten, Abschüsse, Einsätze & Medaillen.
// Dazu die letzten XP-Ereignisse aus S.xpLog (wer hat wieviel XP für was bekommen).
function showServiceRecordModal(){
 const m=$('modal');if(!m)return;
 const en=isEn();
 const members=S.roster.filter(x=>x.recruited);
 const log=(S.xpLog||[]).slice(-14).reverse();
 const nameOf=id=>{const mm=S.roster[id];return mm?mm.name:('#'+id);};
 const XPS=(typeof globalThis!=='undefined'&&globalThis.XP_SOURCES)||(typeof window!=='undefined'&&window.XP_SOURCES)||null;
 const icoOf=s=>{const x=XPS?XPS[s]:null;return x?x.icon:'•';};
 const srcOf=s=>{const x=XPS?XPS[s]:null;return x?(en?x.en:x.de):String(s);};
 const skName=k=>I18N.T('game.dyn.stats.skill.'+k);
 let cards='';
 members.forEach(mm=>{
  const need=30*(mm.lvl||1);
  const pct=Math.max(0,Math.min(100,((mm.xp||0)/need)*100));
  const sk=mm.skills||{cmd:0,def:0,sci:0,med:0};
  const md=(typeof medalsOf==='function'?medalsOf(mm):[]);
  const rk=(typeof rankOf==='function')?rankOf(mm):('Lv '+(mm.lvl||1));
  const medalHtml=md.length?md.map(x=>`<span title="${en?x.en:x.de}" style="font-size:15px;cursor:help">${x.icon}</span>`).join(' '):`<span style="color:#475569;font-size:11px">${en?'— none yet —':'— noch keine —'}</span>`;
  cards+=`<div style="background:#0f1622;border:1px solid #243248;border-radius:8px;padding:10px;display:flex;gap:10px;align-items:flex-start">
   <div style="flex-shrink:0">${pic(mm,'pt big')}</div>
   <div style="flex:1;min-width:0">
    <div style="display:flex;justify-content:space-between;gap:6px;align-items:baseline">
     <b style="color:#f1f5f9">${mm.name}</b>
     <span class="tag" style="background:#1e1b4b;border:1px solid #a78bfa;color:#ddd6fe;font-size:10px">${rk}</span>
    </div>
    <small style="color:#94a3b8">${clsName(mm.cls)} · ${I18N.T('game.dyn.stats.level')} ${mm.lvl||1}</small>
    <div style="margin:4px 0">${bar(pct,'#a78bfa')}<small style="color:#64748b"> ${mm.xp||0}/${need} ${I18N.T('game.dyn.stats.xp')}</small></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;font-size:11px;color:#cbd5e1">
     <span>🎖 ${skName('cmd')}: <b>${sk.cmd||0}</b></span>
     <span>🛡 ${skName('def')}: <b>${sk.def||0}</b></span>
     <span>🔬 ${skName('sci')}: <b>${sk.sci||0}</b></span>
     <span>✚ ${skName('med')}: <b>${sk.med||0}</b></span>
    </div>
    <div style="margin-top:5px;font-size:12px;color:#e2e8f0">
     💀 ${I18N.T('game.dyn.stats.kills')}: <b style="color:#f87171">${mm.kills||0}</b> ·
     🎯 ${I18N.T('game.dyn.stats.missions')}: <b style="color:#4ade80">${mm.missions||0}</b>
    </div>
    <div style="margin-top:4px">${I18N.T('game.dyn.stats.medals')}: ${medalHtml}</div>
   </div>
  </div>`;
 });
 const logHtml=log.length?log.map(e=>`<div style="padding:2px 0;border-bottom:1px dashed #1e293b">
   <span style="color:#64748b">T${e.d}</span> · <b style="color:#e2e8f0">${nameOf(e.id)}</b>
   <span style="color:#a78bfa">+${e.a} ${I18N.T('game.dyn.stats.xp')}</span>
   <span style="color:#94a3b8">${icoOf(e.s)} ${srcOf(e.s)}</span></div>`).join('')
  :`<div style="color:#475569">${I18N.T('game.dyn.stats.empty')}</div>`;
 m.style.display='flex';
 m.innerHTML=`<div class="mbox" style="max-width:860px;width:95vw;max-height:90vh;overflow-y:auto">
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #a78bfa;padding-bottom:8px;margin-bottom:12px">
   <h3 style="margin:0;font-size:18px;color:#f8fafc">${I18N.T('game.dyn.stats.title')}</h3>
   <button class="small" onclick="closeServiceRecordModal()">✕ ${I18N.T('game.dyn.event.close')}</button>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:8px;margin-bottom:14px">${cards||`<div style="color:#475569">${I18N.T('game.dyn.stats.empty')}</div>`}</div>
  <h4 style="margin:0 0 6px;color:#c4b5fd;font-size:13px">📈 ${I18N.T('game.dyn.stats.recent')}</h4>
  <div style="background:#060a12;border:1px solid #1e293b;border-radius:6px;padding:8px;font-size:12px;max-height:200px;overflow-y:auto">${logHtml}</div>
 </div>`;
 m.onclick=e=>{if(e.target===m)closeServiceRecordModal();};
 renderAll();
}
function closeServiceRecordModal(){const m=$('modal');if(m){m.style.display='none';m.onclick=null;}renderAll();}
if(typeof window!=='undefined'){window.showServiceRecordModal=showServiceRecordModal;window.closeServiceRecordModal=closeServiceRecordModal;}

// ===================== Render-Orchestrator =====================
function renderAll(){
 if(typeof checkChapterAdvance==='function')checkChapterAdvance();
 renderHeader();
 if(UI.tab==='base'){renderBaseSide();}
 else if(UI.tab==='map'){renderMapSide();}
 else if(UI.tab==='colonies'){renderColoniesView();}
 else if(UI.tab==='medbay'){renderMedbayView();}
 else if(UI.tab==='roster'){renderRoster();}
 else if(UI.tab==='log'){renderLog();}
 renderCombatUI();
 resizeCombatViewport();
 const ov=$('over');
 if(S.over){ov.style.display='flex';ov.innerHTML=`<div><h2>${S.over==='win'?I18N.T('game.dyn.over.win'):I18N.T('game.dyn.over.lose')}</h2><p>${S.over==='win'?I18N.T('game.dyn.over.win_text'):I18N.T('game.dyn.over.lose_text')}</p>${S.over==='win'?'<button onclick="if(typeof showCredits===\'function\')showCredits()">🎬 '+I18N.T('game.dyn.over.credits')+'</button>':''}<button onclick="resetGame(true)">${I18N.T('game.dyn.over.new_game')}</button></div>`;}
 else ov.style.display='none';
}

// ===================== SGC Vorfall- & Krisen-System (Stargate Tropes & Eastereggs) =====================
const SGC_INCIDENTS = [
  {
    id: 'gate_alarm',
    title: '🚨 UNAUTORISIERTE TORAKTIVIERUNG (INCOMING WORMHOLE)',
    kicker: 'NOTFALL-ALARMSTUFE ROT · TORRAUM EBENE 28',
    color: '#ef4444',
    speaker: "Walter Harriman",
    role: "Chevrons & Tor-Steuerung",
    text: "„Chevron 6 eingelegt... Chevron 7 verriegelt! Sir, wir haben eine unautorisierte Aktivierung von außen! Kein IDC-Signal im Standard-Speicher!“",
    subtext: "Das Tor öffnet sich mit einem gewaltigen Kawoosh. General Hammond eilt auf den Leitstand und greift zum Mikrofon.",
    choices: [
      {
        label: "🛡 Iris sofort verriegeln & Schockwelle abfangen",
        effectText: "THUD! Ein Goa'uld-Spähflugkörper zerschellt an der Titan-Iris. Die Basis bleibt unbeschadet!",
        action: () => {
          S.integrity = Math.min(100, (S.integrity || 100) + 10);
          S.rlog.push("🛡 Vorfall: Titan-Iris fing feindliche Goa'uld-Sonde ab (+10 Integrität).");
          note("🛡 Titan-Iris hält stand! O'Neill: „Wer immer das war... der hat jetzt Kopfschmerzen.“");
        }
      },
      {
        label: "📻 GDO-Signal dekodieren: Es ist SG-3 unter Feuer! Iris öffnen & Feuerschutz",
        effectText: "Major Castleman und SG-3 hechten durch den Horizont, verfolgt von Stabwaffenfeuer. Das Lazarett flickt sie zusammen!",
        action: () => {
          S.res.ore = (S.res.ore || 0) + 90;
          S.res.tech = (S.res.tech || 0) + 35;
          S.res.medicine = Math.max(0, (S.res.medicine || 0) - 15);
          S.rlog.push("⚡ Vorfall: SG-3 gerettet! Beute geborgen (+90 Erz, +35 Tech, -15 Med).");
          note("🤝 SG-3 in Sicherheit! Sie bringen geborgene Artefakte aus dem Sektor mit.");
        }
      }
    ]
  },
  {
    id: 'woolsey_audit',
    title: '📋 NID-HAUSHALTSREVISION (RICHARD WOOLSEY)',
    kicker: 'VERWALTUNGSKONTROLLE · LEVEL 27 BÜRO',
    color: '#f59e0b',
    speaker: "Richard Woolsey",
    role: "NID / Pentagon-Rechnungsprüfer",
    text: "„General Hammond, das Pentagon verlangt eine detaillierte Ausgabenrechtfertigung. 450 Kilo waffenfähiges Naquadah für 'Kaffee-Röstung' auf Ebene 22? Und warum trägt dieser Jaffa hier eigentlich keine Dienstmütze?“",
    subtext: "Woolsey rückt seine Brille zurecht und zückt einen roten Kugelschreiber über dem SGC-Budgetbericht.",
    choices: [
      {
        label: "🍮 O'Neills Taktik: Mit blauem Wackelpudding bestechen & verwirren",
        effectText: "Woolsey starrt fasziniert auf den blauen Wackelpudding, verliert völlig den Faden und zieht verwirrt ab. Das Team feiert!",
        action: () => {
          S.res.food = Math.max(0, (S.res.food || 0) - 15);
          S.roster.forEach(m => { if (m.recruited && !m.dead) m.morale = Math.min(100, m.morale + 15); });
          S.rlog.push("🍮 Vorfall: Woolsey mit blauem Wackelpudding abgewimmelt (+15 Team-Moral, -15 Nahrung).");
          note("🍮 Woolsey verwirrt: „Dieser... Pudding verstößt gegen Paragraph 4, Colonel O'Neill!“");
        }
      },
      {
        label: "📜 Dr. Jacksons 4-stündigen Vortrag über sumerische Steuersysteme ertragen",
        effectText: "Woolsey schläft erschöpft ein. Daniel entziffert während des Vortrags alte Steuer-Tafeln der Antiker!",
        action: () => {
          S.res.tech = (S.res.tech || 0) + 50;
          S.rlog.push("📜 Vorfall: Daniel Jacksons Steuervortrag schlägt Woolsey in die Flucht (+50 Tech).");
          note("📜 Daniel: „Wussten Sie, dass die Babylonier bereits Naquadah-Zölle erhoben, Herr Woolsey?“");
        }
      },
      {
        label: "⚛️ Carter rechnet ihm thermonukleare Gleichungen vor",
        effectText: "Woolsey kapituliert vor Carters Formeln: „Ich vermerke das im Bericht als... experimentelle Astrophysik.“",
        action: () => {
          S.res.tech = (S.res.tech || 0) + 65;
          S.rlog.push("⚛️ Vorfall: Carters Quanten-Kalkulation bewilligt Forschungsbudget (+65 Tech).");
          note("⚛️ Carter: „Wenn Sie das Subraum-Potential nicht umschichten, bricht die Raumzeit zusammen.“");
        }
      }
    ]
  },
  {
    id: 'replicator_bug',
    title: '🕷️ REPLIKATOR-ALARM IM SUBSPACE-ROUTER',
    kicker: 'SICHERHEITSALARM EBENE 19 · NANITEN-INVASION',
    color: '#a855f7',
    speaker: "Major Samantha Carter",
    role: "Astrophysikerin",
    text: "„Sir! Ein metallischer Replikator-Käfer frisst an den Superdough-WebAudio-Leitungen und versucht den Code der Strudel-Soundengine zu verzehren!“ – O'Neill: „Carter, warum krabbelt Ihr Toaster?“ – Teal'c: „Projektilwaffen sind in der Tat effektiver als Energiewaffen.“",
    subtext: "Kleine metallische Klick-Geräusche hallen durch die Lüftungsschächte von Cheyenne Mountain.",
    choices: [
      {
        label: "💥 O'Neills SPAS-12 Schrotflinte einsetzen (BAM!)",
        effectText: "BAM! Die Schrotgarbe pulverisiert den Käfer in nützliche Naniten-Bausteine!",
        action: () => {
          S.res.tech = (S.res.tech || 0) + 60;
          if (S.inventory && S.inventory.special) S.inventory.special.emp = (S.inventory.special.emp || 0) + 1;
          S.rlog.push("💥 Vorfall: Replikator per Schrotflinte zerlegt (+60 Tech, +1 EMP).");
          note("💥 O'Neill: „Problem gelöst. Und holt Siler mit dem Besen!“");
        }
      },
      {
        label: "🔬 Carters Anti-Replikatoren-Disruptorwelle erforschen",
        effectText: "Carter isoliert das Subraum-Feld der Naniten und speichert das Frequenzmuster für die SGC-Forschung!",
        action: () => {
          S.res.tech = (S.res.tech || 0) + 85;
          S.res.ore = Math.max(0, (S.res.ore || 0) - 30);
          S.rlog.push("🔬 Vorfall: Anti-Replikatoren-Frequenz isoliert (+85 Tech, -30 Erz).");
          note("🔬 Carter: „Die Asgard werden von dieser Subraum-Analyse begeistert sein.“");
        }
      }
    ]
  },
  {
    id: 'content_rot_meta',
    title: '🤖 DAS „CONTENT-ROT“ & CONTEXT-PHANTOM',
    kicker: 'METAPHYSIK-LOGBUCH · UNIVERSITÄT OSNABRÜCK ANOMALIE',
    color: '#06b6d4',
    speaker: "Walter Harriman",
    role: "Tor-Leitstand",
    text: "„Sir, der Zentralrechner halluziniert! Er behauptet, wir seien Spielfiguren in einer Browser-Simulation der Universität Osnabrück und die Entwickler hätten die Token-Grenze fast erreicht.“ – Daniel: „Vielleicht eine Metapher für den Aufstieg?“ – O'Neill: „Walter, Stecker ziehen!“",
    subtext: "Auf den Terminals von Ebene 28 flackern plötzlich Zeilen von JavaScript, Strudel-Noten und ein 1,44 MB Disketten-Icon auf.",
    choices: [
      {
        label: "🔌 Stecker ziehen, Cache leeren & Hammond-Kaffee kochen",
        effectText: "Der Speicher leert sich, die Systeme laufen butterweich und das ganze Team amüsiert sich köstlich!",
        action: () => {
          S.res.ore = (S.res.ore || 0) + 60;
          S.res.tech = (S.res.tech || 0) + 30;
          S.roster.forEach(m => { if (m.recruited && !m.dead) m.morale = Math.min(100, m.morale + 20); });
          S.rlog.push("🔌 Vorfall: Contentrot durch Neustart behoben (+60 Erz, +30 Tech, +20 Moral).");
          note("🔌 O'Neill: „Funktioniert jedes Mal. Warum studiert Daniel dafür eigentlich Linguistik?“");
        }
      },
      {
        label: "🕹️ Ein Easteregg im Winamp-Marquee verewigen",
        effectText: "Das Team programmiert heimlich ein Easteregg in den SGC-AMP v2.80 Player!",
        action: () => {
          S.res.tech = (S.res.tech || 0) + 75;
          if (typeof unlockTrack === 'function') unlockTrack('theme_outro_ambient');
          S.rlog.push("🕹️ Vorfall: Easteregg im Winamp hinterlegt (+75 Tech, Outro Ambient freigeschaltet).");
          note("🕹️ SGC-AMP: Geheimer Soundtrack und Easteregg im Audio-Deck aktiv!");
        }
      }
    ]
  },
  {
    id: 'harlan_altair',
    title: '🥪 ALTAIR-KONTAKT: HARLAN IST DA!',
    kicker: 'EXTRATERRESTRISCHER BESUCH · TORRAUM',
    color: '#10b981',
    speaker: "Harlan",
    role: "Synthetischer Bewohner von Altair",
    text: "„Comtrya! Besser! Viel, viel besser! Ich habe synthetische Androiden-Duplikate von Ihnen allen angefertigt! Sie müssen nie wieder schlafen oder essen!“",
    subtext: "Harlan strahlt übers ganze Gesicht und verteilt kleine, blinkende Energiezellen.",
    choices: [
      {
        label: "🚪 „Harlan, bitte gehen Sie sofort nach Hause!“ (Iris schließen)",
        effectText: "Hammond drückt den Schließknopf. Harlan verabschiedet sich winkend durch das Tor.",
        action: () => {
          S.integrity = Math.min(100, (S.integrity || 100) + 15);
          S.rlog.push("🚪 Vorfall: Harlan freundlich nach Altair zurückbegleitet (+15 SGC-Integrität).");
          note("🚪 Hammond: „Ich liebe diesen Job... manchmal.“");
        }
      },
      {
        label: "⛏️ Die synthetischen Duplikate in den Naquadah-Minen arbeiten lassen",
        effectText: "Die unermüdlichen Androiden schuften 24 Stunden durch und fördern riesige Erzmengen!",
        action: () => {
          S.res.ore = (S.res.ore || 0) + 140;
          S.rlog.push("⛏️ Vorfall: Harlans Androiden steigern die Minenproduktion (+140 Erz).");
          note("⛏️ Harlan: „Comtrya! Sie arbeiten viel besser als die echten Menschen!“");
        }
      }
    ]
  }
];

let _activeIncident = null;

function showIncidentModal(inc){
  _activeIncident = inc;
  const m = $('modal');
  if(!m) return;
  sfx('special');
  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:680px;width:95vw;border:2px solid ${inc.color};box-shadow:0 0 35px ${inc.color}44">
    <div style="background:${inc.color}22;border-bottom:2px solid ${inc.color};padding:12px 16px;display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="color:${inc.color};font-size:11px;font-weight:bold;letter-spacing:1.5px">${inc.kicker}</div>
        <h3 style="margin:2px 0 0;font-size:18px;color:#fff">${inc.title}</h3>
      </div>
      <span class="tag" style="background:#090e17;border:1px solid ${inc.color};color:${inc.color};font-weight:bold">STATUS: ALARM</span>
    </div>
    <div class="mbody" style="padding:16px">
      <div style="display:flex;gap:14px;align-items:flex-start;background:#090e17;padding:12px;border-radius:6px;border:1px solid #1e293b;margin-bottom:12px">
        <div style="font-size:32px">🚨</div>
        <div>
          <div style="font-weight:bold;color:#38bdf8;font-size:13px">${inc.speaker} <small style="color:#94a3b8">(${inc.role})</small></div>
          <div style="color:#e2e8f0;font-size:14px;font-style:italic;margin-top:4px;line-height:1.5">${inc.text}</div>
        </div>
      </div>
      <p style="color:#cbd5e1;font-size:13px;margin-bottom:16px;line-height:1.5">${inc.subtext}</p>
      <div style="font-size:12px;font-weight:bold;color:#ffd166;margin-bottom:8px;letter-spacing:1px">BEFEHL DES KOMMANDANTEN:</div>
      <div style="display:flex;flex-direction:column;gap:8px" id="incident-choices">
        ${inc.choices.map((c, i) => `
          <button class="winamp-btn" style="text-align:left;padding:10px 14px;background:#131c2a;border-color:${inc.color};color:#f8fafc;font-size:13px;border-radius:4px;cursor:pointer" onclick="resolveIncident(${i})">
            <b>${c.label}</b>
          </button>
        `).join('')}
      </div>
    </div>
  </div>`;
}

function resolveIncident(choiceIdx){
  if(!_activeIncident || !_activeIncident.choices[choiceIdx]) return;
  const choice = _activeIncident.choices[choiceIdx];
  // v0.47: SGC-Vorfälle kennen .action(), Medizinszenarien .effect() — jetzt beide,
  // damit ein offener Vorfall beim Tag-Ende-Klick nie mehr stumm übersprungen wird.
  const fn = typeof choice.action === 'function' ? choice.action
           : (typeof choice.effect === 'function' ? choice.effect : null);
  try {
    if (fn) fn();
  } catch(e) {
    console.error('[Incident Action]', e);
  }
  toast(choice.effectText || choice.desc || (isEn() ? 'Order executed.' : 'Befehl ausgeführt.'));
  _activeIncident = null;
  save();
  showReport(true);
}

function checkDailyIncident(forcedIdx = null){
  let incident = null;
  if(typeof forcedIdx === 'number' && SGC_INCIDENTS[forcedIdx]){
    incident = SGC_INCIDENTS[forcedIdx];
  } else {
    // 18% Chance auf einen episodischen SGC-Vorfall im laufenden Spielbetrieb
    const roll = Math.random();
    if(roll < 0.18 && S.day > 1){
      const idx = Math.floor(Math.random() * SGC_INCIDENTS.length);
      incident = SGC_INCIDENTS[idx];
    }
  }

  if(incident){
    showIncidentModal(incident);
  } else {
    showReport(true);
  }
}

function triggerWinampEasterEgg(){
  const easterEggs = [
    "🕷️ Reese' Spielzeug: Ein Replikator knabbert an der TB-303 Acid Bassline!",
    "🚨 Walter Harriman: „Chevron 7 will simply not lock, Sir... wir hören Strudel-Musik!“",
    "☕ Jack O'Neill: „In my culture, I would be considered quite a catch.“",
    "🌌 Teal'c: „Things will in fact calm up.“",
    "🎓 Uni Osnabrück: „42 Agenten simulierten diesen Beat ohne einen einzigen Compiler.“",
    "🤖 SGC-AI: „Keine Sorge, wir halluzinieren den Bass nur mit 99.8% Konfidenz!“"
  ];
  const msg = easterEggs[Math.floor(Math.random() * easterEggs.length)];
  toast(msg);
  sfx('special');
}

function doDay(forcedIdx=null){
 if(forcedIdx&&typeof forcedIdx==='object')forcedIdx=null;
 if(S.over)return;
 // Schließe evtl. offenes Intro oder Pilot-Briefing, damit der Klick niemals hängen bleibt
 if(typeof introActive!=='undefined'&&introActive&&typeof finishOpeningCinematic==='function'){
  finishOpeningCinematic();
 }
 const sd=$('story-dialogue');
 if(sd&&sd.style.display==='flex'&&!C.active){
  sd.style.display='none';sd.innerHTML='';sd.onclick=null;sd.className='';
  S.pilotBriefingSeen=true;
 }
 if(C.active){
  const ov=$('combat-overlay');
  if(!ov||ov.style.display==='none'||ov.style.display===''){
   C.active=false;
  } else {
   toast(isEn()?'⚠ A combat mission is still active!':'⚠ Ein Kampfeinsatz läuft noch!');
   return;
  }
 }
 if(GR.phase!=='idle'){
  const gov=$('gate-overlay');
  if(!gov||gov.style.display==='none'||gov.style.display===''){
   GR.phase='idle';
  } else if(typeof skipGate==='function'){
   skipGate();
  }
 }
 // Falls ein Vorfall oder Tagesbericht vom Vortag noch offen ist, beim erneuten Klick auf "Tag beenden" direkt auflösen
 if(_activeIncident&&forcedIdx===null){
  resolveIncident(0);
 }
 if(_reportModalOpen&&$('modal')&&$('modal').style.display==='flex'){
  startNextDay();
 }
 endDay();
 if(typeof checkChapterAdvance==='function')checkChapterAdvance();
 checkDailyIncident(forcedIdx);
 // v0.60/N2: End-Turn-Zwischensequenz (Sonne unter/an, Lichter, Korridore) — skippbar
 if(typeof rollRandomEvent==='function')rollRandomEvent();
 if(typeof SGC_DAYSEQ==='function'){
  const sum=(S.rlog&&S.rlog.length)?S.rlog[S.rlog.length-2]||S.rlog[S.rlog.length-1]:'';
  SGC_DAYSEQ(function(){ if(sum&&typeof toast==='function')toast('🌅 Tag '+S.day+' · '+sum); });
 }
}
function resetGame(force){
 if(!force&&!confirm('Neues Spiel starten? Der Spielstand geht verloren.'))return;
 newGame();save();$('modal').style.display='none';$('combat-overlay').style.display='none';document.body.style.overflow='';hideMenu();MAP.sel=null;setTab('base');
 startOpeningCinematic(()=>{S.introSeen=true;save();showPilotOpening();});
}
function toggleSound(){
 if(typeof SFX!=='undefined'){
  const muted=SFX.toggle();
  if(typeof B!=='undefined'&&B.ambienceCtrl&&typeof B.ambienceCtrl.mute==='function')B.ambienceCtrl.mute(!!muted);
  const b=$('sound');if(b)b.textContent=muted?'🔇':'🔊';
  const mb=$('menu-sound');if(mb)mb.textContent=muted?'🔇 Sound (Stumm)':'🔊 Sound an/aus';
 }
}

// ===================== Frame-Loop =====================
function frame(now){
 if(UI.menuOpen){requestAnimationFrame(frame);return;}
 try{
  if(C.active){
   renderCombat($('combat-cv'));
   renderCombatUI();
   $('combat-end').style.display=C.result?'inline-block':'none';
  }
  else if(GR.phase!=='idle'&&GATE_STATE){drawGateroom($('gate-cv'),now,GATE_STATE);}
  else if(UI.tab==='base'){
   renderBase($('base-cv'));
   if(B.selRoom&&S.base.rooms[B.selRoom]&&$('room-interior-cv')&&typeof drawRoomInteriorCanvas==='function'){
    drawRoomInteriorCanvas($('room-interior-cv'),S.base.rooms[B.selRoom]);
   }
  }
  else if(UI.tab==='map'){drawMap($('map-cv'),now);}
  else if(UI.tab==='colonies'&&$('colony-cv')&&typeof renderColonyCanvas==='function'){
   renderColonyCanvas($('colony-cv'),COLONY_UI.planet);
  }
 }catch(err){
  console.error('[FRAME] Render loop error:', err);
 }
 requestAnimationFrame(frame);
}

// ===================== Init =====================
function init(){
 if(!load())newGame();
 resizeCombatViewport();
 window.addEventListener('resize',resizeCombatViewport);
 document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
 $('go').onclick=()=>(typeof handleEndDayButton==='function'?handleEndDayButton():doDay());$('reset').onclick=()=>resetGame(false);
 if($('modal')){
  $('modal').onpointerdown=e=>{_modalBackdropDown=(e.target===$('modal'));};
  $('modal').onclick=e=>{if(e.target===$('modal')&&_modalBackdropDown&&!_activeIncident){if(_reportModalOpen)closeReportToBase();else closeArmoryModal();}_modalBackdropDown=false;};
 }
 if($('combat-ui')){
  $('combat-ui').onpointerdown=()=>{_uiPointerDownInCombatBar=true;};
 }
 window.addEventListener('pointerup',()=>{if(_uiPointerDownInCombatBar){_uiPointerDownInCombatBar=false;setTimeout(()=>{if(C.active&&!C.result)renderCombatUI(false);},40);}});
 window.addEventListener('pointercancel',()=>{_uiPointerDownInCombatBar=false;});
 $('gate-cv').onclick=()=>skipGate();
 if($('gate-overlay'))$('gate-overlay').onclick=()=>skipGate();
 if($('gate-skip'))$('gate-skip').onclick=e=>{e.stopPropagation();skipGate();};
 $('base-cv').onclick=e=>baseClick(e.clientX,e.clientY);
 $('map-cv').onclick=e=>{const cv=e.target,r=cv.getBoundingClientRect(),sx=cv.width/r.width,x=(e.clientX-r.left)*sx,y=(e.clientY-r.top)*sx;
  const hit=MAP.nodes.find(n=>Math.hypot(n.x-x,n.y-y)<n.r);MAP.sel=hit?hit.id:null;renderAll();};
 if($('colony-cv'))$('colony-cv').onclick=colonyCanvasClick;
 $('combat-cv').onclick=combatClick;
 $('combat-cv').onmousemove=combatHover;
 $('combat-cv').onpointerdown=combatPointerDown;
 $('combat-cv').onpointermove=combatPointerMove;
 $('combat-cv').onpointerup=combatPointerUp;
 $('combat-cv').onpointercancel=combatPointerUp;
 $('combat-cv').onwheel=e=>{e.preventDefault();if(typeof zoomIsoCamera==='function')zoomIsoCamera(e.deltaY<0?0.08:-0.08);};
 $('combat-minimap').onclick=panCombatToMinimap;
 $('combat-minimap').onpointerdown=panCombatToMinimap;
 $('combat-minimap').onpointermove=e=>{if(e.buttons)panCombatToMinimap(e);};
 $('combat-end').onclick=combatEnd;
 if($('help'))$('help').onclick=showHelp;
 if($('sound'))$('sound').onclick=toggleSound;
 if($('gfx-btn'))$('gfx-btn').onclick=cycleGfxMode;
 if($('clipboard-btn'))$('clipboard-btn').onclick=showClipboardModal;
 if($('research-btn'))$('research-btn').onclick=showResearchModal;
 if($('save-btn'))$('save-btn').onclick=showSaveModal;
 if($('strudel-btn'))$('strudel-btn').onclick=showStrudelModal;

 // Tastatursteuerung (inkl. Q/E für Iso-Rotation, V für Pixel/ASCII Toggle, TAB für nächstes Mitglied, freie Belegung)
 document.addEventListener('keydown',e=>{
  if(remappingAction){
   e.preventDefault();
   if(e.key!=='Escape'){
    if(typeof S!=='undefined'&&S){
     if(!S.keybinds)S.keybinds=defaultKeybinds();
     S.keybinds[remappingAction]=e.code||e.key;
     try{localStorage.setItem('sgc_keybinds',JSON.stringify(S.keybinds));}catch(err){}
     toast(`Taste '${e.code||e.key}' für '${remappingAction}' festgelegt.`);
    }
   }
   remappingAction=null;
   showKeybindModal();
   return;
  }

  function matchesKey(actKey,ev){
   const binds=(typeof S!=='undefined'&&S&&S.keybinds)||defaultKeybinds();
   const b=binds[actKey];
   if(!b)return false;
   return ev.code===b||ev.key===b||ev.key.toUpperCase()===b.toUpperCase();
  }

  const t=document.activeElement;
  const inInput=t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA');
  if(typeof SPACE_COMBAT!=='undefined'&&SPACE_COMBAT.active&&!inInput){
   if(e.key===' '){e.preventDefault();if(typeof toggleSpacePause==='function')toggleSpacePause();return;}
   if(e.key==='r'||e.key==='R'){e.preventDefault();if(typeof triggerSpaceEvasiveRoll==='function')triggerSpaceEvasiveRoll();return;}
   if(e.key==='m'||e.key==='M'){e.preventDefault();if(typeof fireSpaceMissile==='function')fireSpaceMissile();return;}
   if(e.key==='Escape'){e.preventDefault();if(typeof closeSpaceCombat==='function')closeSpaceCombat();return;}
  }
  if(typeof GR!=='undefined'&&GR.phase!=='idle'&&(e.key==='Escape'||e.key===' '||e.key==='Enter')){
   e.preventDefault();skipGate();return;
  }
  if(!inInput&&(matchesKey('cycleGfx',e)||e.key==='v'||e.key==='V')&&!UI.menuOpen){
   e.preventDefault();cycleGfxMode();return;
  }
  if(C.active&&!C.result&&!C.dialogueActive&&!UI.menuOpen&&!inInput){
   if(matchesKey('rotateLeft',e)||e.key==='q'||e.key==='Q'){e.preventDefault();if(typeof rotateIsoCamera==='function')rotateIsoCamera(-1);return;}
   if(matchesKey('rotateRight',e)||e.key==='e'||e.key==='E'){e.preventDefault();if(typeof rotateIsoCamera==='function')rotateIsoCamera(1);return;}
   if(matchesKey('nextUnit',e)||e.key==='Tab'||e.key==='n'||e.key==='N'){e.preventDefault();if(typeof cycleSGMember==='function')cycleSGMember(1);return;}
   if(matchesKey('zoomIn',e)||e.key==='+'){e.preventDefault();if(typeof zoomIsoCamera==='function')zoomIsoCamera(0.1);return;}
   if(matchesKey('zoomOut',e)||e.key==='-'){e.preventDefault();if(typeof zoomIsoCamera==='function')zoomIsoCamera(-0.1);return;}
   if(matchesKey('overwatch',e)||e.key==='o'||e.key==='O'||e.key==='1'){
    if(C.selected&&!C.selected.isMalp&&C.selected.ap>0&&!C.result&&typeof playerOverwatch==='function'){
     e.preventDefault();playerOverwatch(C.selected);return;
    }
   }
   if(e.key==='2'&&C.selected&&!C.selected.isMalp&&C.selected.special&&!C.selected.specialUsed&&C.selected.ap>0){
    e.preventDefault();act(useSpecial(C.selected));renderCombatUI(true);return;
   }
   if((e.key==='s'||e.key==='S')&&C.selected&&C.selected.isMalp&&C.selected.ap>0&&typeof malpScanPulse==='function'){
    e.preventDefault();const r=malpScanPulse(C.selected);if(typeof toast==='function')toast(r.msg);return;
   }
   if(e.key==='3'&&C.selected&&!C.selected.isMalp){
    e.preventDefault();_combatBuildMenuOpen=!_combatBuildMenuOpen;renderCombatUI(true);return;
   }
   if(e.key==='4'&&C.selected&&C.selected.ap>0){
    e.preventDefault();playerWait(C.selected);renderCombatUI(true);return;
   }

   const pans={ArrowLeft:[-2,0],a:[-2,0],A:[-2,0],ArrowRight:[2,0],d:[2,0],D:[2,0],
    ArrowUp:[0,-2],w:[0,-2],W:[0,-2],ArrowDown:[0,2],s:[0,2],S:[0,2]};
   const pan=pans[e.key];
   if(pan){e.preventDefault();combatPan(pan[0],pan[1]);return;}
  }
  if((matchesKey('endTurn',e)||e.key==='Enter'||e.key===' ')&&$('story-dialogue').style.display==='flex'){
   e.preventDefault();$('story-next')?.click();return;
  }
  if(C.active&&C.result&&(e.key==='Enter'||e.key===' '||matchesKey('endTurn',e))){
   e.preventDefault();combatEnd();return;
  }
  if(C.active&&!C.result&&C.phase==='player'&&(matchesKey('endTurn',e)||e.key==='Enter')){
   e.preventDefault();endPlayerPhase();return;
  }
  if($('modal').style.display==='flex'&&e.key==='Escape'){
   e.preventDefault();$('modal').style.display='none';renderAll();return;
  }
  if(matchesKey('pause',e)||e.key==='Escape'){
   if($('intro-overlay').style.display==='flex'||$('story-dialogue').style.display==='flex')return;
   if(inInput)return;
   toggleMenu();
  }
 });
 setTab('base');
 startOpeningCinematic(()=>{
  S.introSeen=true;save();
  if(!S.pilotBriefingSeen&&!S.done.includes('1-1')&&S.day===1){
   showPilotOpening();
  }
 });
 requestAnimationFrame(frame);
}

// i18n (v0.30): Sprache wechseln → aktuelle Ansicht neu rendern (R2: Core-UI)
if (typeof I18N !== 'undefined') {
  I18N.onChange(function () {
    try { if (typeof renderAll === 'function') renderAll(); } catch (e) { /* Spiel noch nicht initialisiert */ }
  });
}

window.addEventListener('load',init);

// ===================== v0.60/N3: Rekrutierungs-Modal (SG-2…SG-5) =====================
function showRecruitModal(){
  const m=$('modal');
  const tbl=SG_TEAMS;
  const teams=Array.isArray(tbl)?tbl:Object.keys(tbl).map(k=>tbl[k]);
  const active=S.roster.filter(x=>x.recruited&&!x.dead).length;
  let h='<div class="sgc-card" style="max-width:520px;margin:8vh auto;background:#0d1522;border:1px solid #4ade80;border-radius:10px;padding:18px;font-family:monospace;color:#e2e8f0">';
  h+='<h3 style="margin:0 0 6px;color:#4ade80">'+I18N.T('game.dyn.recruit.title')+'</h3>';
  h+='<p style="font-size:12px;color:#94a3b8;margin:0 0 10px">'+I18N.T('game.dyn.recruit.cost')+' · '+I18N.T('game.dyn.recruit.active',[active,14])+'</p>';
  teams.forEach(t=>{
    const locked=(S.chapter||0)<(t.unlockChap||0);
    const n=S.roster.filter(x=>x.team===t.id&&x.recruited&&!x.dead).length;
    h+='<div style="display:flex;align-items:center;gap:8px;margin:6px 0">'+
       '<b style="color:'+t.color+';min-width:52px">'+t.name+'</b>'+
       '<small style="color:#94a3b8;flex:1">'+(locked?I18N.T('game.dyn.recruit.locked',[ (t.unlockChap||0)+1 ]):I18N.T('game.dyn.recruit.team',[n]))+'</small>'+
       (locked?'':`<button class="small" style="background:#14532d;border-color:#4ade80;color:#bbf7d0" onclick="recruitForTeam('${t.id}');showRecruitModal()">${I18N.T('game.dyn.recruit.btn')}</button>`)+
       '</div>';
  });
  h+='<div style="text-align:right;margin-top:10px"><button class="small" onclick="closeRecruitModal()">'+I18N.T('game.dyn.recruit.close')+'</button></div></div>';
  m.innerHTML=h;m.style.display='flex';
  m.onclick=e=>{if(e.target===m)closeRecruitModal();};
}
function closeRecruitModal(){const m=$('modal');m.style.display='none';m.onclick=null;}
if(typeof window!=='undefined'){window.showRecruitModal=showRecruitModal;window.closeRecruitModal=closeRecruitModal;}
if(typeof globalThis!=='undefined'){globalThis.showRecruitModal=showRecruitModal;globalThis.closeRecruitModal=closeRecruitModal;}

// ===================== v0.60/N5: einklappbares Sprach-Panel mit Abdeckungs-Badge =====================
const LANG_META=[['de','Deutsch','Deutschland'],['en','English','United Kingdom'],['es','Español','España'],['fr','Français','France'],['zh','中文','中国'],['ja','日本語','日本'],['ru','Русский','Россия'],['pt','Português','Portugal'],['ar','العربية','السعودية']];
function renderLangPanel(){
  const p=$('lang-panel'); if(!p)return;
  const base=Object.keys((typeof I18N!=='undefined'&&I18N.tables.de)||{}).length||1;
  let h='<div style="font-size:11px;color:#7dd3fc;margin-bottom:6px">'+I18N.T('game.dyn.lang.pick')+'</div>';
  LANG_META.forEach(function(e){
    const c=e[0],nat=e[1],geo=e[2];
    const own=Object.keys((typeof I18N!=='undefined'&&I18N.tables[c])||{}).length;
    const pct=Math.min(100,Math.round(100*own/base));
    const on=(typeof I18N!=='undefined'&&I18N.lang===c);
    h+='<button onclick="pickLang(\''+c+'\')" style="display:flex;width:100%;gap:6px;align-items:center;background:'+(on?'#164e63':'transparent')+';border:1px solid '+(on?'#38bdf8':'#1e3a5f')+';border-radius:6px;color:#e2e8f0;padding:4px 6px;margin:2px 0;cursor:pointer;font-size:12px">'+
      '<span style="min-width:70px;text-align:left">'+nat+'</span>'+
      '<span style="color:#94a3b8;flex:1;text-align:left">'+geo+'</span>'+
      '<span style="color:'+(pct>=99?'#4ade80':pct>=80?'#facc15':'#f87171')+';font-size:10px" title="'+I18N.T('game.dyn.lang.coverage',[pct])+'">'+pct+'%</span></button>';
  });
  p.innerHTML=h;
}
function toggleLangPanel(){
  const p=$('lang-panel'); if(!p)return;
  if(p.style.display==='block'){p.style.display='none';return;}
  renderLangPanel(); p.style.display='block';
}
function pickLang(c){
  if(typeof I18N!=='undefined')I18N.setLang(c);
  const p=$('lang-panel'); if(p)p.style.display='none';
  if(typeof renderAll==='function')renderAll();
}
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){const p=$('lang-panel');if(p)p.style.display='none';}});
}
if(typeof window!=='undefined'){window.toggleLangPanel=toggleLangPanel;window.pickLang=pickLang;window.renderLangPanel=renderLangPanel;}
if(typeof globalThis!=='undefined'){globalThis.toggleLangPanel=toggleLangPanel;globalThis.pickLang=pickLang;globalThis.renderLangPanel=renderLangPanel;}

// ===================== v0.60/N6: Raumszenen (VN-Stil) & Zufalls-Events =====================
let _roomSceneState = null;
function scenePool(type){
  const pool=[];
  if(typeof ROOM_SCENES!=='undefined'&&ROOM_SCENES[type])pool.push(ROOM_SCENES[type]);
  if(typeof SCIENTISTS!=='undefined')SCIENTISTS.forEach(s=>{if(s.room===type)pool.push({speaker:s.name,lines:s.lines});});
  return pool;
}
function sciNames(type){
  if(typeof SCIENTISTS==='undefined')return '—';
  const n=SCIENTISTS.filter(s=>s.room===type).map(s=>"<button class=\"small\" style=\"background:#1e1b4b;border-color:#a78bfa;color:#e9d5ff;padding:1px 6px\" onclick=\"showVN('"+s.id+"')\">"+s.name+"</button>");
  return n.length?n.join(' '):'—';
}
// ===================== v0.61 (S5): VN-Bühne — Portraits & Raum-Kulissen =====================
// Adventure-/Visual-Novel-Style: Klick auf einen Raum zeigt eine gezeichnete Kulisse
// plus Portrait des Sprechers (prozedurales Pixel-Gesicht aus art.js) im Dialog-Fenster.
const VN_SPEAKER_ALIAS = {
  'Dr. Carter': 'Samantha Carter', 'Carter': 'Samantha Carter',
  'Dr. Fraiser': 'Dr. Fraiser', 'Fraiser': 'Dr. Fraiser',
  'General Hammond': 'General Hammond', 'Hammond': 'General Hammond',
  'Dr. McKay': 'Dr. McKay', 'McKay': 'Dr. McKay',
  'Dr. Zelenka': 'Dr. Zelenka', 'Zelenka': 'Dr. Zelenka',
  'Dr. Beckett': 'Dr. Beckett', 'Beckett': 'Dr. Beckett',
  'Eli Wallace': 'Eli Wallace', 'Wallace': 'Eli Wallace',
  "Teal'c": "Teal'c", "O'Neill": "Jack O'Neill", 'Daniel': 'Daniel Jackson',
  'Vala': 'Vala Mal Doran', 'Cameron': 'Cameron Mitchell', 'Sheppard': 'John Sheppard',
  'Teyla': 'Teyla Emmagan', 'Ronon': 'Ronon Dex',
};
function vnMemberFor(name) {
  const n = String(name || '');
  const alias = VN_SPEAKER_ALIAS[n] || n;
  let m = (typeof S !== 'undefined' && S.roster) ? S.roster.find(r => r.name === alias) : null;
  if (!m && typeof LOOKS !== 'undefined' && LOOKS[alias]) m = { name: alias, cls: 'scientist' };
  return m || { name: alias, cls: 'scientist' };
}
function vnPortraitData(name, px) {
  const sc = px || 3;
  const m = vnMemberFor(name);
  const size = 32 * sc;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  const c = cv.getContext('2d');
  if (c) {
    c.imageSmoothingEnabled = false;
    c.save(); c.scale(sc, sc);
    if (typeof drawFace === 'function' && typeof lookOf === 'function') { try { drawFace(c, m, lookOf(m)); } catch (e) {} }
    c.restore();
  }
  try { return cv.toDataURL(); } catch (e) { return ''; }
}
function drawVnBackdrop(cv, type) {
  const c = cv && cv.getContext ? cv.getContext('2d') : null;
  if (!c) return;
  const W = cv.width, H = cv.height;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#101a2c'); g.addColorStop(0.62, '#0b1322'); g.addColorStop(0.63, '#141d2e'); g.addColorStop(1, '#0a111d');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  px(0, Math.floor(H * 0.62), W, 2, '#1e293b');
  if (type === 'lab') {
    for (let i = 0; i < 4; i++) { px(30 + i * 150, 26, 96, 54, '#071019'); px(36 + i * 150, 32, 84, 42, i % 2 ? '#0e7490' : '#155e75'); px(36 + i * 150, 32, 84, 6, '#67e8f9'); }
    px(20, H - 46, W - 40, 10, '#334155'); px(40, H - 36, 12, 36, '#1e293b'); px(W - 52, H - 36, 12, 36, '#1e293b');
  } else if (type === 'medbay') {
    for (let i = 0; i < 3; i++) { px(40 + i * 190, H - 60, 130, 16, '#cbd5e1'); px(40 + i * 190, H - 44, 130, 8, '#64748b'); px(40 + i * 190, H - 78, 26, 18, '#e2e8f0'); }
    px(W - 90, 30, 46, 46, '#0f172a'); px(W - 78, 40, 22, 6, '#ef4444'); px(W - 70, 34, 6, 22, '#ef4444');
  } else if (type === 'gate') {
    c.strokeStyle = '#64748b'; c.lineWidth = 14; c.beginPath(); c.arc(W / 2, H * 0.44, 74, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#334155'; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, H * 0.44, 84, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 - Math.PI / 2; px(W / 2 + Math.cos(a) * 74 - 5, H * 0.44 + Math.sin(a) * 74 - 5, 10, 10, '#eab308'); }
    px(W / 2 - 60, H - 34, 120, 10, '#475569');
  } else if (type === 'barracks') {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { px(40 + i * 260, 40 + j * 60, 150, 14, '#3f4a5a'); px(40 + i * 260, 40 + j * 60, 30, 14, '#94a3b8'); }
  } else if (type === 'workshop') {
    px(30, H - 52, W - 60, 12, '#57534e'); for (let i = 0; i < 6; i++) px(50 + i * 90, H - 78, 10, 26, '#78716c');
  } else if (type === 'canteen') {
    for (let i = 0; i < 3; i++) { px(60 + i * 180, H - 48, 110, 10, '#8a6a44'); px(60 + i * 180, H - 38, 12, 38, '#5c4028'); px(60 + i * 180 + 98, H - 38, 12, 38, '#5c4028'); }
  } else {
    for (let i = 0; i < 6; i++) px(30 + i * 100, 30, 40, 8, '#1e293b');
    px(W / 2 - 40, H - 40, 80, 8, '#243044');
  }
  px(0, 0, W, 6, '#0a0f1a'); px(W * 0.2, 6, W * 0.12, 4, '#38bdf8'); px(W * 0.68, 6, W * 0.12, 4, '#38bdf8');
}
function renderVNStage(cfg) {
  const m = $('modal'); if (!m) return;
  m.innerHTML = `<div class="mbox" style="max-width:660px;width:95vw;border:1px solid #a78bfa;background:#0d1522;padding:0;overflow:hidden">
    <div style="position:relative">
      <canvas id="vn-bg-cv" width="658" height="210" style="width:100%;height:auto;display:block"></canvas>
      <div style="position:absolute;left:12px;bottom:8px;display:flex;align-items:flex-end;gap:8px">
        <img src="${cfg.portrait}" alt="" style="width:92px;height:92px;image-rendering:pixelated;border:2px solid #a78bfa;border-radius:6px;background:#0d1522;box-shadow:0 4px 14px rgba(0,0,0,.5)">
        <span style="background:#0d1522ee;border:1px solid #a78bfa;color:#ddd6fe;font-size:12px;font-weight:bold;padding:3px 10px;border-radius:4px 4px 0 0">💬 ${cfg.speaker}</span>
      </div>
      ${cfg.roomLabel ? `<span style="position:absolute;right:10px;top:8px;background:#0d1522cc;border:1px solid #334155;color:#94a3b8;font-size:10px;padding:2px 8px;border-radius:4px">${cfg.roomLabel}</span>` : ''}
    </div>
    <div style="padding:12px 16px 14px;font-family:monospace;color:#e2e8f0">
      <div style="font-size:13px;line-height:1.65;margin-bottom:10px">„${cfg.lineText}"</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <span style="color:#64748b;font-size:11px">${cfg.progress}</span>
        <button class="small" onclick="${cfg.nextFn}">${cfg.nextLabel}</button>
      </div>
    </div>
  </div>`;
  m.style.display = 'flex';
  m.onclick = e => { if (e.target === m) cfg.closeFn(); };
  const bc = document.getElementById('vn-bg-cv');
  if (bc) drawVnBackdrop(bc, cfg.backdrop);
}
function showRoomScene(type){
  const pool=scenePool(type);
  if(!pool.length)return;
  _roomSceneState={type:type,idx:0,pi:((S.day||1)+type.length)%pool.length};
  renderRoomScene();
}
function renderRoomScene(){
  const st=_roomSceneState; if(!st)return;
  const sc=scenePool(st.type)[st.pi];
  const en=isEn();
  const line=sc.lines[st.idx];
  const roomName=(typeof ROOMS!=='undefined'&&ROOMS[st.type])?L_(ROOMS[st.type],'name'):st.type;
  renderVNStage({
    speaker: sc.speaker,
    lineText: (line.id&&typeof ctext==='function'?ctext(line.id,line.t,line.tEn):(en&&line.tEn?line.tEn:line.t)),
    progress: (st.idx+1)+'/'+sc.lines.length,
    nextFn: 'roomSceneNext()',
    nextLabel: (st.idx<sc.lines.length-1?I18N.T('game.dyn.room.next'):I18N.T('game.dyn.event.close')),
    portrait: vnPortraitData(sc.speaker,3),
    backdrop: st.type,
    roomLabel: roomName,
    closeFn: 'closeSceneModal()'
  });
}
function roomSceneNext(){
  const st=_roomSceneState; if(!st)return;
  const sc=scenePool(st.type)[st.pi];
  if(st.idx<sc.lines.length-1){st.idx++;renderRoomScene();}
  else closeSceneModal();
}
function closeSceneModal(){_roomSceneState=null;const m=$('modal');m.style.display='none';m.onclick=null;}
function showEventModal(ev){
  const en=isEn();
  const m=$('modal');
  let h='<div style="max-width:560px;margin:10vh auto;background:#0d1522;border:1px solid #facc15;border-radius:10px;padding:18px;font-family:monospace;color:#e2e8f0">'+
    '<div style="color:#facc15;font-size:12px;margin-bottom:8px">📡 '+I18N.T('game.dyn.event.title')+' · '+ev.id+'</div>'+
    '<div style="font-size:14px;font-weight:bold;margin-bottom:6px">'+(en&&ev.titEn?ev.titEn:ev.tit)+'</div>'+
    '<div style="font-size:13px;line-height:1.6;margin-bottom:12px;color:#cbd5e1">'+(en&&ev.introEn?ev.introEn:ev.intro)+'</div>';
  ev.choices.forEach((c,i)=>{
    h+='<button class="small" style="display:block;width:100%;margin:4px 0;background:#1e293b;border-color:#475569;color:#e2e8f0;padding:8px" onclick="applyEventChoice(\''+ev.id+'\','+i+');closeSceneModal();">'+(en&&c.lEn?c.lEn:c.l)+'</button>';
  });
  h+='<div style="text-align:right;margin-top:8px"><button class="small" onclick="closeSceneModal()">'+I18N.T('game.dyn.event.close')+'</button></div></div>';
  m.innerHTML=h;m.style.display='flex';
  m.onclick=e=>{if(e.target===m)closeSceneModal();};
}
if(typeof window!=='undefined'){window.showRoomScene=showRoomScene;window.roomSceneNext=roomSceneNext;window.closeSceneModal=closeSceneModal;window.showEventModal=showEventModal;}
if(typeof globalThis!=='undefined'){globalThis.showRoomScene=showRoomScene;globalThis.roomSceneNext=roomSceneNext;globalThis.closeSceneModal=closeSceneModal;globalThis.showEventModal=showEventModal;}
// ===================== v0.60/N8-P1: Outpost-Modus (Vertikal-Slice) =====================
let _opSel = 'mine';
function showOutpostModal(){
  if(typeof SGC_OUTPOST==='undefined')return;
  if(!SGC_OUTPOST.st){ SGC_OUTPOST.load() || SGC_OUTPOST.newOutpost('demo-planet'); }
  renderOutpost();
  const m=$('modal'); m.style.display='flex';
  m.onclick=e=>{if(e.target===m)closeOutpost();};
}
function renderOutpost(){
  const st=SGC_OUTPOST.st; const m=$('modal'); if(!st||!m)return;
  let h='<div style="max-width:640px;margin:6vh auto;background:#0d1522;border:1px solid #4ade80;border-radius:10px;padding:16px;font-family:monospace;color:#e2e8f0">';
  h+='<div style="display:flex;justify-content:space-between"><b style="color:#4ade80">🏕 Outpost · '+st.planet+' · '+I18N.T('game.dyn.op.day',[st.day])+' · 👥'+(st.pops||0)+' ⚠'+(st.threat||0)+'</b><span>⛏'+st.res.ore+' 🍞'+st.res.food+' 🔬'+st.res.rp+'</span></div>';
  h+='<canvas id="op-cv" width="480" height="320" style="display:block;margin:10px auto;border:1px solid #1e3a5f;background:#060c18;cursor:pointer"></canvas>';
  h+='<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">';
  Object.keys(SGC_OUTPOST.TYPES).forEach(t=>{ h+='<button class="small" style="border-color:'+(_opSel===t?'#4ade80':'#475569')+';color:'+(_opSel===t?'#4ade80':'#cbd5e1')+'" onclick="opSel(\''+t+'\')">'+SGC_OUTPOST.TYPES[t].icon+' '+t+' ⛏'+(SGC_OUTPOST.TYPES[t].cost.ore||0)+'</button>'; });
  h+='<button class="small" style="background:#14532d;border-color:#4ade80;color:#bbf7d0" onclick="opTick()">'+I18N.T('game.dyn.op.tick')+'</button>';
  h+='<button class="small" onclick="closeOutpost()">'+I18N.T('game.dyn.event.close')+'</button></div>';
  h+='<div style="margin-top:8px;font-size:11px;color:#94a3b8;min-height:48px">'+(st.log.slice(-4).join('<br>')||'—')+'</div></div>';
  m.innerHTML=h;
  const cv=document.getElementById('op-cv');
  if(cv&&cv.getContext){
    const c=cv.getContext('2d');
    c.clearRect(0,0,480,320);
    for(let y=0;y<SGC_OUTPOST.H;y++)for(let x=0;x<SGC_OUTPOST.W;x++){
      const t=st.grid[y*SGC_OUTPOST.W+x];
      c.fillStyle=t==='pad'?'#334155':t==='mine'?'#b45309':t==='farm'?'#166534':t==='lab'?'#0e7490':t==='reactor'?'#a16207':t==='barracks'?'#3f6212':t==='turret'?'#7f1d1d':'#0b1220';
      c.fillRect(x*40+1,y*40+1,38,38);
      c.strokeStyle='#1e293b';c.strokeRect(x*40+1,y*40+1,38,38);
      if(t&&c.fillText)c.fillText(SGC_OUTPOST.TYPES[t].icon,x*40+12,y*40+26);
    }
    cv.onclick=ev=>{
      const r=cv.getBoundingClientRect();
      const x=Math.floor((ev.clientX-r.left)/r.width*SGC_OUTPOST.W);
      const y=Math.floor((ev.clientY-r.top)/r.height*SGC_OUTPOST.H);
      const res=SGC_OUTPOST.build(_opSel,x,y);
      if(typeof toast==='function')toast(res.msg);
      renderOutpost();
    };
  }
}
function opSel(t){_opSel=t;renderOutpost();}
function opTick(){if(typeof SGC_OUTPOST!=='undefined'&&SGC_OUTPOST.st){SGC_OUTPOST.tick();if(typeof SGC_OUTPOST.applyCampaignBonus==='function')SGC_OUTPOST.applyCampaignBonus();renderOutpost();}}
function closeOutpost(){const m=$('modal');m.style.display='none';m.onclick=null;}
if(typeof window!=='undefined'){window.showOutpostModal=showOutpostModal;window.renderOutpost=renderOutpost;window.opSel=opSel;window.opTick=opTick;window.closeOutpost=closeOutpost;}
if(typeof globalThis!=='undefined'){globalThis.showOutpostModal=showOutpostModal;globalThis.opSel=opSel;globalThis.opTick=opTick;globalThis.closeOutpost=closeOutpost;}
// ===================== v0.60/N9: VN-Storylines der Wissenschaftler =====================
let _vnState=null;
function showVN(charId){
  const arc=(typeof VN_ARCS!=='undefined'?VN_ARCS:[]).find(a=>a.charId===charId);
  if(!arc)return;
  S.vnSeen=S.vnSeen||{};
  const seen=S.vnSeen[arc.id]||0;
  const m=$('modal');
  let h='<div style="max-width:560px;margin:8vh auto;background:#0d1522;border:1px solid #a78bfa;border-radius:10px;padding:16px;font-family:monospace;color:#e2e8f0">';
  h+='<div style="color:#a78bfa;font-size:12px;margin-bottom:8px">💬 '+arc.name+' · VN-Story</div>';
  arc.scenes.forEach((sc,i)=>{
    const locked=i>seen;
    h+='<button class="small" style="display:block;width:100%;margin:4px 0;background:#1e293b;border-color:'+(locked?'#334155':'#a78bfa')+';color:'+(locked?'#64748b':'#e2e8f0')+'" '+(locked?'disabled':'')+' onclick="showVNScene(\''+arc.id+'\','+i+')">'+(locked?'🔒 ':'')+(isEn()&&sc.tEn?sc.tEn:sc.t)+'</button>';
  });
  h+='<div style="text-align:right;margin-top:8px"><button class="small" onclick="closeVN()">'+I18N.T('game.dyn.event.close')+'</button></div></div>';
  m.innerHTML=h;m.style.display='flex';
  m.onclick=e=>{if(e.target===m)closeVN();};
}
function showVNScene(arcId,idx){
  const arc=(typeof VN_ARCS!=='undefined'?VN_ARCS:[]).find(a=>a.id===arcId);
  if(!arc||!arc.scenes[idx])return;
  _vnState={arcId:arcId,idx:idx,line:0};
  renderVNScene();
}
function renderVNScene(){
  const st=_vnState;if(!st)return;
  const arc=VN_ARCS.find(a=>a.id===st.arcId);
  const sc=arc.scenes[st.idx];
  const en=isEn();
  const line=sc.lines[st.line];
  const speaker=(line.s&&line.sEn&&!en?line.s:(line.sEn&&en?line.sEn:line.s))||arc.name;
  renderVNStage({
    speaker: speaker,
    lineText: (line.id&&typeof ctext==='function'?ctext(line.id,line.t,line.tEn):(en&&line.tEn?line.tEn:line.t)),
    progress: (st.line+1)+'/'+sc.lines.length+' · '+(en&&sc.tEn?sc.tEn:sc.t),
    nextFn: 'vnNext()',
    nextLabel: (st.line<sc.lines.length-1?I18N.T('game.dyn.room.next'):I18N.T('game.dyn.vn.done')),
    portrait: vnPortraitData(speaker,3),
    backdrop: arc.backdrop||(arc.charId==='beckett'?'medbay':(arc.charId==='mckay'||arc.charId==='wallace'?'lab':'gate')),
    roomLabel: arc.name,
    closeFn: 'closeVN()'
  });
}
function vnNext(){
  const st=_vnState;if(!st)return;
  const arc=VN_ARCS.find(a=>a.id===st.arcId);
  const sc=arc.scenes[st.idx];
  if(st.line<sc.lines.length-1){st.line++;renderVNScene();return;}
  S.vnSeen=S.vnSeen||{};
  S.vnSeen[st.arcId]=Math.max(S.vnSeen[st.arcId]||0,st.idx+1);
  S.qCount=S.qCount||{};S.qCount.scene_talk=(S.qCount.scene_talk||0)+1;
  if(typeof advanceRoomQuests==='function')advanceRoomQuests();
  _vnState=null;
  showVN(arc.charId);
}
function closeVN(){_vnState=null;const m=$('modal');m.style.display='none';m.onclick=null;}
if(typeof window!=='undefined'){window.showVN=showVN;window.showVNScene=showVNScene;window.vnNext=vnNext;window.closeVN=closeVN;}
if(typeof globalThis!=='undefined'){globalThis.showVN=showVN;globalThis.showVNScene=showVNScene;globalThis.vnNext=vnNext;globalThis.closeVN=closeVN;}
// ===================== v0.61 (S6): 🔭 Beobachtungs-Szene — Hügel über dem Tal =====================
// Wing-Commander-artige Intro-Vignette: liegender Soldat beobachtet vom Hang
// unten die feindlichen Signaturen; Wahl: beobachten (+Aufklärung) oder sofort angreifen.
let _reconState = null;
function showReconScene(mission, teamIds, startWithAuto) {
  const m = $('modal'); if (!m) return;
  const en = isEn();
  _reconState = { mission, teamIds, startWithAuto };
  m.innerHTML = `<div class="mbox" style="max-width:700px;width:95vw;border:1px solid #4ade80;background:#0d1522;padding:0;overflow:hidden">
    <div style="position:relative">
      <canvas id="recon-cv" width="698" height="300" style="width:100%;height:auto;display:block"></canvas>
      <span style="position:absolute;left:10px;top:8px;background:#0d1522cc;border:1px solid #4ade80;color:#86efac;font-size:11px;padding:2px 8px;border-radius:4px">🔭 ${en ? 'OBSERVATION POST — ' + (mission.name || mission.id) : 'BEOBACHTUNGSSTANDSTELLE — ' + (mission.name || mission.id)}</span>
    </div>
    <div style="padding:12px 16px 14px;font-family:monospace;color:#e2e8f0">
      <div style="font-size:13px;line-height:1.6;margin-bottom:10px">${en ? 'Prone on the ridge, telescope in hand: below, the landing zone fills with silhouettes. Count them first — then decide.' : 'Flach im Hang liegen, Fernrohr im Griff: Unten füllt sich die Landezone mit Silhouetten. Erst zählen — dann entscheiden.'}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
        <button class="small" style="border-color:#4ade80;color:#bbf7d0" onclick="applyReconChoice('observe')">🔭 ${en ? 'Observe (+intel)' : 'Beobachten (+Aufklärung)'}</button>
        <button class="small" style="border-color:#f87171;color:#fecaca" onclick="applyReconChoice('go')">⚔ ${en ? 'Attack now' : 'Jetzt angreifen'}</button>
      </div>
    </div>
  </div>`;
  m.style.display = 'flex';
  m.onclick = e => { if (e.target === m) closeRecon(); };
  const cv = document.getElementById('recon-cv');
  if (cv) drawReconVignette(cv, mission);
}
function drawReconVignette(cv, mission) {
  const c = cv.getContext ? cv.getContext('2d') : null; if (!c) return;
  const W = cv.width, H = cv.height;
  const en = (typeof I18N !== 'undefined' && I18N.lang !== 'de');
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#050a14'); g.addColorStop(0.55, '#0a1526'); g.addColorStop(1, '#132036');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(148,197,253,' + (0.2 + ((i * 37) % 10) / 14).toFixed(2) + ')'; c.fillRect((i * 97) % W, (i * 53) % Math.floor(H * 0.5), i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1); }
  // Talesohle + feindliche Silhouetten (Delta-Rumpfe mit Signallicht)
  c.fillStyle = '#0e1930'; c.fillRect(0, Math.floor(H * 0.55), W, Math.floor(H * 0.2));
  for (let i = 0; i < 4; i++) {
    const sx = W * 0.18 + i * W * 0.19, sy = H * 0.62 + (i % 2) * 10;
    c.fillStyle = '#1e293b';
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 34, sy); c.lineTo(sx + 17, sy - 12); c.closePath(); c.fill();
    c.fillStyle = '#38bdf8'; c.fillRect(sx + 14, sy - 2, 6, 2);
    c.fillStyle = 'rgba(250,204,21,' + (0.4 + 0.3 * ((i * 13) % 2)).toFixed(2) + ')'; c.fillRect(sx + 6, sy + 3, 3, 3);
  }
  // Hang im Vordergrund + liegender Soldat mit Fernrohr
  c.fillStyle = '#1a2436';
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.62); c.quadraticCurveTo(W * 0.35, H * 0.52, W * 0.62, H * 0.78); c.lineTo(W, H); c.closePath(); c.fill();
  const px = W * 0.30, py = H * 0.60;
  c.fillStyle = '#2b3644'; c.fillRect(px - 16, py - 4, 30, 6);
  c.fillStyle = '#3d4a2b'; c.fillRect(px - 4, py - 8, 16, 6);
  c.fillStyle = '#e3b48e'; c.fillRect(px + 12, py - 10, 6, 5);
  c.fillStyle = '#1e293b'; c.fillRect(px + 18, py - 9, 10, 2);
  // Fernrohr-Fadenkreuz
  c.strokeStyle = 'rgba(74,222,128,0.75)'; c.lineWidth = 1.5;
  c.beginPath(); c.arc(W * 0.5, H * 0.62, 46, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(W * 0.5 - 60, H * 0.62); c.lineTo(W * 0.5 + 60, H * 0.62); c.moveTo(W * 0.5, H * 0.62 - 60); c.lineTo(W * 0.5, H * 0.62 + 60); c.stroke();
  c.fillStyle = 'rgba(134,239,172,0.9)'; c.font = '11px monospace'; c.textAlign = 'left';
  c.fillText(en ? 'SIGNATURES: 4 — HOLDING FIRE' : 'SIGNATUREN: 4 — FEUER EINGESTELLT', 12, H - 12);
}
function applyReconChoice(choice) {
  const st = _reconState; if (!st) return;
  _reconState = null;
  S.reconSeen = S.reconSeen || {};
  S.reconSeen[st.mission.id] = 1;
  if (choice === 'observe') {
    S.reconIntel = true;
    if (typeof toast === 'function') toast((isEn() ? '🔭 Intel logged: +10% hit chance this mission.' : '🔭 Aufklärung gesichert: +10% Trefferchance in diesem Einsatz.'));
  }
  const m = $('modal'); if (m) { m.style.display = 'none'; m.onclick = null; }
  _skipGateN27 = false; // v0.67 (N27): Recon-Pfad startet direkt ins Gefecht — Flag verletzen nicht lassen
  if (typeof startCombat === 'function') startCombat(st.mission, st.teamIds);
}
function closeRecon() { _skipGateN27 = false; _reconState = null; const m = $('modal'); if (m) { m.style.display = 'none'; m.onclick = null; } }
// ===== V061-DECISIONS-ANCHOR =====
// ===================== v0.61 (S6): 🗂 Entscheidung des Kommandeurs (Zwischendurch-Dialoge) =====================
// Wing-Commander-artige Intermezzi: zwischen den Einsätzen entscheidet der Spieler
// über Ressourcen/Moral — jeder Zug hat eine Konsequenz (Content: briefing-decisions.js).
let _decisionState = null;
function maybeBriefingDecision() {
  const D = (typeof BRIEFING_DECISIONS !== 'undefined' && BRIEFING_DECISIONS) ? BRIEFING_DECISIONS : null;
  if (!D || !D.length) return;
  S.decSeen = S.decSeen || {};
  const unseen = D.filter(d => !S.decSeen[d.id]);
  if (!unseen.length) return;
  if ((S.day || 1) < 3) return;
  if (Math.random() > 0.30) return;
  showDecisionModal(unseen[Math.floor(Math.random() * unseen.length)]);
}
function showDecisionModal(d) {
  const m = $('modal'); if (!m || !d) return;
  const en = isEn();
  _decisionState = d;
  let h = `<div style="max-width:600px;margin:9vh auto;background:#0d1522;border:1px solid #facc15;border-radius:10px;padding:18px;font-family:monospace;color:#e2e8f0">
    <div style="color:#facc15;font-size:12px;margin-bottom:6px">🗂 ${en ? 'COMMAND DECISION' : 'ENTSCHEIDUNG DES KOMMANDEURS'} · ${en && d.titEn ? d.titEn : d.tit}</div>
    <div style="font-size:13px;line-height:1.6;margin-bottom:12px;color:#cbd5e1">${en && d.introEn ? d.introEn : d.intro}</div>`;
  d.choices.forEach((c, i) => {
    h += `<button class="small" style="display:block;width:100%;margin:4px 0;background:#1e293b;border-color:#475569;color:#e2e8f0;padding:8px" onclick="applyDecisionChoice(${i})">${en && c.lEn ? c.lEn : c.l}</button>`;
  });
  h += `</div>`;
  m.innerHTML = h; m.style.display = 'flex';
  m.onclick = e => { if (e.target === m) closeDecision(); };
}
function applyDecisionChoice(i) {
  const d = _decisionState; if (!d) return;
  const c = d.choices[i]; if (!c) return;
  _decisionState = null;
  S.decSeen = S.decSeen || {}; S.decSeen[d.id] = 1;
  const fx = c.fx || {};
  if (fx.ore) S.res.ore = Math.max(0, (S.res.ore || 0) + fx.ore);
  if (fx.tech) S.res.tech = Math.max(0, (S.res.tech || 0) + fx.tech);
  if (fx.medicine) S.res.medicine = Math.max(0, (S.res.medicine || 0) + fx.medicine);
  if (fx.food) S.res.food = Math.max(0, (S.res.food || 0) + fx.food);
  if (fx.rp && S.research) S.research.rp = (S.research.rp || 0) + fx.rp;
  if (fx.morale) S.roster.forEach(x => { if (x.recruited && !x.dead) x.morale = Math.max(0, Math.min(100, (x.morale || 0) + fx.morale)); });
  S.log.unshift(`[T${S.day}] 🗂 ${isEn() && d.titEn ? d.titEn : d.tit}: ${isEn() && c.resEn ? c.resEn : c.res}`);
  if (typeof toast === 'function') toast('🗂 ' + (isEn() && c.resEn ? c.resEn : c.res));
  const m = $('modal'); if (m) { m.style.display = 'none'; m.onclick = null; }
  save(); renderAll();
}
function closeDecision() { _decisionState = null; const m = $('modal'); if (m) { m.style.display = 'none'; m.onclick = null; } }
// v0.62 (N18): Doku-Modal — Portal-Inhalte (Wiki/Lab/Entwickler-Logs) als Untermenü im Spiel
function showDokuModal(){
  const m=$('modal');if(!m)return;
  m.innerHTML='<div style="max-width:1100px;width:96vw;margin:2vh auto;background:#0d1522;border:1px solid #38bdf8;border-radius:10px;padding:10px;font-family:monospace">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:8px">'
    +'<span style="color:#7dd3fc;font-size:13px">📚 DOKU &amp; PORTAL · Wiki, Sound-Lab, Entwickler-Logs &amp; Abspann</span>'
    +'<button class="small" onclick="closeDoku()">✖ Schließen</button></div>'
    +'<iframe src="../portal.html" style="width:100%;height:76vh;border:1px solid #1e293b;border-radius:6px;background:#05080d"></iframe>'
    +'</div>';
  m.style.display='flex';
  m.onclick=e=>{if(e.target===m)closeDoku();};
}
function closeDoku(){const m=$('modal');if(m){m.style.display='none';m.innerHTML='';m.onclick=null;}}
if (typeof window !== 'undefined') { window.showReconScene = showReconScene; window.applyReconChoice = applyReconChoice; window.closeRecon = closeRecon; window.showDecisionModal = showDecisionModal; window.applyDecisionChoice = applyDecisionChoice; window.closeDecision = closeDecision; window.maybeBriefingDecision = maybeBriefingDecision; window.showDokuModal = showDokuModal; window.closeDoku = closeDoku; }
if (typeof globalThis !== 'undefined') { globalThis.showReconScene = showReconScene; globalThis.applyReconChoice = applyReconChoice; globalThis.showDecisionModal = showDecisionModal; globalThis.applyDecisionChoice = applyDecisionChoice; globalThis.maybeBriefingDecision = maybeBriefingDecision; }
// ===================== v0.61 (S5): 📄 Tech-Dossier — Dokumentensicht je Forschung =====================
// Dokumenten-Look inspiriert von Terminal-/Enzyklopädie-Dokumenten: Stempel,
// Abschnitte, Wissenschaftler-Portrait & Feldnotiz.
function dossierNoteFor(t, en) {
  const pool = [
    { d: 'Labor-Notizbuch, Ecke umgeknickt: Das Prototyp brummt in B. Niemand hat das bestellt.', e: 'Lab notebook, corner folded: the prototype hums in B-flat. Nobody scheduled that.' },
    { d: 'Feldtest nur mit Sandsäcken — das Ergebnis überzeugt, die blaue Flecke auch.', e: 'Field test with sandbags only — the results convince, the bruises too.' },
    { d: 'Aktenvermerk 27B/6: freigegeben von drei Kommandeuren, jedem davon die Augenbraue zugegangen.', e: 'Log entry 27B/6: approved by three commanders, each rubbing an eyebrow.' },
    { d: 'Eine Kopie wurde für das Geschichtsarchiv angefordert. Das Original bleibt im Berg.', e: 'A copy was requested for the history archive. The original stays in the mountain.' },
    { d: 'Warnung: Nicht in Nähe der Kaffeemaschine betreiben. Die Störung ist real.', e: 'Warning: do not operate near the coffee machine. The interference is real.' },
    { d: 'Nachtrag von Hand: Es funktioniert. Meistens. Fragen Sie Carter, was „meistens“ heißt.', e: 'Handwritten postscript: it works. Mostly. Ask Carter what "mostly" means.' },
  ];
  let h = 0; for (const ch of String(t.id)) h = (h * 31 + ch.charCodeAt(0)) % 997;
  const p = pool[h % pool.length];
  return en ? p.e : p.d;
}
function showTechDossier(id) {
  const t = (typeof getTech === 'function') ? getTech(id) : null;
  if (!t) return;
  const lore = (typeof TECH_LORE !== 'undefined' && TECH_LORE[id]) || null;
  const done = S.research && S.research.done && S.research.done.includes(id);
  const en = isEn();
  const m = $('modal'); if (!m) return;
  m.innerHTML = `<div class="mbox" style="max-width:680px;width:95vw;background:#0e1420;border:1px solid #334155;padding:0;font-family:monospace;color:#cbd5e1">
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:2px solid #38bdf8;background:#0b111c">
      <b style="color:#38bdf8">📄 SGC TECH-DOSSIER · ${t.id}</b>
      <span style="border:1px solid ${done ? '#4ade80' : '#facc15'};color:${done ? '#4ade80' : '#facc15'};font-size:10px;padding:2px 8px;border-radius:3px">${done ? (en ? 'APPROVED' : 'FREIGEGEBEN') : (en ? 'DRAFT' : 'ENTWURF')}</span>
    </div>
    <div style="padding:14px 16px;font-size:12.5px;line-height:1.6">
      <div style="font-size:16px;color:#f1f5f9;margin-bottom:2px">${en && t.nameEn ? t.nameEn : t.name}</div>
      <div style="color:#64748b;font-size:11px;margin-bottom:10px">${en ? 'CLASSIFICATION: RESTRICTED // EYES ONLY' : 'KLASSIFIKATION: RESTRICTED // NUR FÜR DIENSTZWECKE'} · LEVEL-19-LABOR · TAG ${S.day}</div>
      <div style="margin-bottom:10px"><b style="color:#7dd3fc">${en ? 'PRINCIPLE' : 'PRINZIP'}</b><br>${t.desc}</div>
      ${lore ? `<div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;background:#0b111c;border:1px solid #1e293b;border-radius:6px;padding:8px">
        <img src="${vnPortraitData(lore.sci, 2)}" style="width:64px;height:64px;image-rendering:pixelated;border:1px solid #334155;border-radius:4px" alt="">
        <div><b style="color:#facc15">${en ? 'EXPECTATION' : 'ERWARTUNG'} — ${lore.sci}</b><br>„${en ? lore.qEn : lore.q}"</div>
      </div>` : ''}
      <div style="margin-bottom:10px"><b style="color:#4ade80">${en ? 'FIELD UTILITY' : 'FELD-NUTZEN'}</b><br>${en && t.descEn ? t.descEn : t.desc}</div>
      <div><b style="color:#a78bfa">${en ? 'FIELD NOTE' : 'FELDNOTIZ'}</b><br>${dossierNoteFor(t, en)}</div>
    </div>
    <div style="padding:8px 14px;border-top:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center">
      <span style="color:#475569;font-size:10px">SGC-CHEYENNE · FORM 27B/6-D</span>
      <button class="small" onclick="closeTechDossier()">✕ ${I18N.T('game.dyn.event.close')}</button>
    </div>
  </div>`;
  m.style.display = 'flex';
  m.onclick = e => { if (e.target === m) closeTechDossier(); };
}
function closeTechDossier() { const m = $('modal'); if (m) { m.style.display = 'none'; m.onclick = null; } }
if (typeof window !== 'undefined') { window.showTechDossier = showTechDossier; window.closeTechDossier = closeTechDossier; }
if (typeof globalThis !== 'undefined') { globalThis.showTechDossier = showTechDossier; globalThis.closeTechDossier = closeTechDossier; }
// ===================== v0.60/N10: NPC-Plauder-Modal =====================
function showNPCChat(id){
  const n=(typeof NPCS!=='undefined'?NPCS:[]).find(x=>x.id===id);
  if(!n)return;
  const en=isEn();
  const m=$('modal');
  m.innerHTML='<div style="max-width:520px;margin:10vh auto;background:#0d1522;border:1px solid #facc15;border-radius:10px;padding:18px;font-family:monospace;color:#e2e8f0">'+
    '<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px"><img src="'+vnPortraitData(n.name,2)+'" style="width:56px;height:56px;image-rendering:pixelated;border:1px solid #facc15;border-radius:6px;background:#0d1522" alt=""><div style="color:#facc15;font-size:12px">💬 '+n.name+' · '+(en&&n.roleEn?n.roleEn:n.role)+'</div></div>'+
    n.lines.map(l=>'<div style="font-size:13px;line-height:1.6;margin-bottom:8px">„'+(l.id&&typeof ctext==='function'?ctext(l.id,l.t,l.tEn):(en&&l.tEn?l.tEn:l.t))+'“</div>').join('')+
    '<div style="text-align:right"><button class="small" onclick="closeNPCChat()">'+I18N.T('game.dyn.event.close')+'</button></div></div>';
  m.style.display='flex';
  m.onclick=e=>{if(e.target===m)closeNPCChat();};
}
function closeNPCChat(){const m=$('modal');m.style.display='none';m.onclick=null;}
if(typeof window!=='undefined'){window.showNPCChat=showNPCChat;window.closeNPCChat=closeNPCChat;}
if(typeof globalThis!=='undefined'){globalThis.showNPCChat=showNPCChat;globalThis.closeNPCChat=closeNPCChat;}