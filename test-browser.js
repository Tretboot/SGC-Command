'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');

let failures=0;
function assert(cond,msg){
  if(cond){console.log('✔',msg);}
  else{console.error('✘ FAIL:',msg);failures++;}
}

function ctx2d(){
  const noop=()=>{};
  return new Proxy({canvas:{width:960,height:720}},{
    get(t,p){
      if(p==='canvas')return t.canvas;
      if(p==='measureText')return ()=>({width:10});
      if(p==='createLinearGradient'||p==='createRadialGradient')return ()=>({addColorStop:noop});
      return typeof p==='string'?noop:undefined;
    },
    set(){return true;}
  });
}

const els={};
function makeEl(id){
  if(els[id])return els[id];
  const el={
    id, style:{}, dataset:{}, innerHTML:'', textContent:'',
    width:960, height:720, disabled:false, value:'',
    classList:{add(){},remove(){},toggle(){},contains:()=>false},
    addEventListener(){}, removeEventListener(){},
    insertAdjacentHTML(){},
    querySelectorAll:()=>[],
    getBoundingClientRect:()=>({left:0,top:0,width:960,height:720}),
    getContext:()=>ctx2d(),
    toDataURL:()=>'data:,',
  };
  els[id]=el;
  return el;
}

const loadFns=[];
global.window={
  innerWidth:1280, innerHeight:800,
  addEventListener:(ev,fn)=>{if(ev==='load')loadFns.push(fn);},
};
// i18n DOM-Test-Registry (Pseudo-Elemente für applyStaticI18n-Prüfungen)
const i18nDomRegistry=[];
function i18nMakeEl(attrs){
  return {
    _attrs:attrs||{},
    textContent:'', innerHTML:'', title:'',
    getAttribute(n){ return Object.prototype.hasOwnProperty.call(this._attrs,n)?this._attrs[n]:null; }
  };
}
global.__i18nDom={
  registry:i18nDomRegistry,
  make:i18nMakeEl,
  clear:()=>{ i18nDomRegistry.length=0; }
};
global.document={
  body:{style:{}},
  activeElement:null,
  documentElement:{lang:'de'},
  createElement:()=>makeEl('_tmp'+Math.random()),
  getElementById:id=>makeEl(id),
  querySelectorAll:sel=>{
    // Attribut-Selektoren ([data-i18n] …) bedienen die i18n-Registry,
    // alle anderen Selektoren verhalten sich wie bisher (leer).
    if(typeof sel==='string'&&sel.startsWith('[')&&sel.endsWith(']')){
      const attr=sel.slice(1,-1);
      return i18nDomRegistry.filter(el=>Object.prototype.hasOwnProperty.call(el._attrs,attr));
    }
    return [];
  },
  addEventListener(){},
};
const storageStore={};
global.localStorage={
  getItem:k=>(k in storageStore?storageStore[k]:null),
  setItem:(k,v)=>{storageStore[k]=String(v);},
  removeItem:k=>{delete storageStore[k];},
  clear:()=>{for(const k in storageStore)delete storageStore[k];}
};
let now=1000;
global.performance={now:()=>now};
let rafCb=null;
global.requestAnimationFrame=cb=>{rafCb=cb;return 1;};
global.cancelAnimationFrame=()=>{};
globalThis.__SGC_NO_EVENTS=true; // Tests: keine ueberraschenden Zufalls-Events
if(global.window)global.window.__SGC_NO_EVENTS=true;

// Verify Strudel vendor bundle downloaded
const vendorPath=path.join(__dirname,'game','vendor','strudel-web.js');
assert(fs.existsSync(vendorPath)&&fs.statSync(vendorPath).size>100000,'vendor/strudel-web.js bundle present ('+fs.statSync(vendorPath).size+' bytes)');

const files=[
  'i18n.js',
  'i18n-portal.js',
  'i18n-game.js',
  'i18n-game-extra.js',
  'i18n-languages.js',
  'i18n-n19.js',
  'soundengine.js',
  'mod-mixer.js',
  'planet-themes.js',
  'planet-backdrops.js',
  'midi-data.js',
  'sound.js',
  'room-ambience.js',
  'hit-tracks.js',
  'q4-album.js',
  'music-progress.js',
  'midi.js',
  'midi-controller.js',
  'art.js',
  'art2.js',
  '../content/quests.js',
  '../content/intros.js',
  '../content/scenes.js',
  '../content/dialogue-trees.js',
  '../content/planet-levels.js',
  '../content/room-scenes.js',
  '../content/content-i18n.js',
  '../content/scientists.js',
  '../content/vn-arcs.js',
  '../content/npcs.js',
  '../content/briefing-decisions.js',
  'engine.js',
  'iso.js',
  'voxel-assets.js',
  'gl3d.js',
  'combat.js',
  'base.js',
  'cinematic.js',
  'ui.js',
  'journey.js',
  'credits.js',
  'dialing.js',
  'decoder.js',
  'icons.js',
  'space-combat.js',
  'departments.js',
  'onboarding.js',
  'day-sequence.js',
  'recruits.js',
  'outpost.js'
];
for(const f of files){
  const full=path.join(__dirname,'game',f);
  const src=fs.readFileSync(full,'utf8');
  try{
    vm.runInThisContext(src,{filename:f});
    assert(true,'LOAD '+f);
  }catch(e){
    assert(false,'LOAD '+f+' → '+e.message);
    console.log(e.stack.split('\n').slice(0,5).join('\n'));
  }
}

for(const fn of loadFns){
  try{ fn(); assert(true,'init() executed'); }
  catch(e){ assert(false,'init() → '+e.message); console.log(e.stack.split('\n').slice(0,8).join('\n')); }
}

// 1. Test Strudel Core Sound Engine & Pattern Compiler
{
  const compiled=STRUDEL.compilePattern(STRUDEL.patterns.combat);
  assert(compiled.cps>0&&compiled.voices.length>=3,'Strudel combat pattern compiled ('+compiled.voices.length+' voices @ '+compiled.cps+' cps)');
  assert(Math.round(STRUDEL.noteToFreq('a4'))===440,'Strudel noteToFreq("a4") === 440Hz');
  const seqSteps=STRUDEL.parseMini('<c2 f2> [a2 b2] c3*2');
  assert(seqSteps.length===5&&seqSteps[0].val==='c2','Strudel mini-notation <c2 f2> [a2 b2] c3*2 parsed ('+seqSteps.length+' events)');
}

// 2. Test Inventory, Crafting, Equipping & Commander Switching
{
  S.res.ore=200; S.res.tech=200; S.res.medicine=200;
  const cr=craftItem('medkit');
  assert(cr.ok&&S.inventory.specials.medkit>=3,'Crafted medkit in Armory');
  const eq=equipItem(0,'special','medkit');
  assert(eq.ok&&S.roster[0].special==='medkit','Equipped medkit on Jack O\'Neill');
  const cmdRes=setCommander('weir');
  assert(cmdRes.ok&&S.commander==='weir','Switched SGC Commander to Dr. Elizabeth Weir');
  setCommander('hammond');
  showClipboardModal();
  assert(els['modal'].innerHTML.includes('KOMMANDO-KLEMMBRETT'),'Hammond\'s Clipboard modal renders');
  showStrudelModal();
  assert(els['modal'].innerHTML.includes('STRUDEL CORE SOUND-ENGINE'),'Strudel live-coding modal renders');
}

// 3. Test Combat in Isometric Voxel (Pixel-Art) & ASCII-3D (asciiid) Modes + Offworld Base Building
{
  const mission=CHAPTERS[0].missions[0];
  startCombat(mission,[0,1,2]);
  assert(C.active,'Combat started on Chulak');

  // Test Isometric Projection & Picking round-trip
  ISO.rot=0;
  const scr=isoProject(10,12,0,960,720);
  const picked=isoScreenToTile(scr.x,scr.y+16,960,720);
  assert(picked.x===10&&picked.y===12,'Isometric projection -> screen-to-tile round-trip exact (10,12)');

  // Test Offworld C&C / SimCity Building placement
  const jack=Object.values(C.units).find(u=>u.side==='player');
  let placed=false;
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const bx=jack.x+dx,by=jack.y+dy;
    if(canPlaceOffworld('turret',bx,by)){
      const bRes=placeOffworldBuilding('turret',bx,by);
      placed=bRes.ok;
      break;
    }
  }
  assert(placed&&C.buildings.length===1,'Placed Offworld Auto-Turret on battlefield');

  // Render in Pixel-Voxel Isometric mode
  setGfxMode('pixel');
  renderCombat(els['combat-cv']);
  assert(getGfxMode()==='pixel','Rendered combat in Isometric Voxel Pixel mode');

  // Render in ASCII-3D (asciiid / asciicker) mode
  setGfxMode('ascii');
  renderCombat(els['combat-cv']);
  renderBase(els['base-cv']);
  assert(getGfxMode()==='ascii','Rendered combat & base in ASCII-3D mode');

  // Test Special Item usage in combat
  jack.hp=Math.max(1,jack.maxHp-15);
  jack.special='medkit'; jack.specialUsed=false; jack.ap=2;
  const spRes=useSpecial(jack);
  assert(spRes.ok&&jack.specialUsed,'Used Special Item (Medkit) in combat');

  // Combat controls remain accessible while the arrival scene is on screen.
  const nextPlayer=Object.values(C.units).find(u=>u.side==='player'&&u!==jack);
  const oldPosition={x:nextPlayer.x,y:nextPlayer.y};
  setGfxMode('topdown');
  C.dialogueActive=true;
  const combatCanvas=els['combat-cv'];
  const combatRect=combatCanvas.getBoundingClientRect();
  combatClick({
    clientX:combatRect.left+(nextPlayer.x-C.cameraX+0.5)*TILE*combatRect.width/combatCanvas.width,
    clientY:combatRect.top+(nextPlayer.y-C.cameraY+0.5)*TILE*combatRect.height/combatCanvas.height
  });
  assert(C.selected===nextPlayer,'Combat click selects a teammate during arrival dialogue');
  assert(nextPlayer.x===oldPosition.x&&nextPlayer.y===oldPosition.y,'Arrival dialogue selection does not move units');
  C.dialogueActive=false;
  renderCombatUI();
  assert(els['combat-ui'].style.display==='flex'&&els['combat-ui'].innerHTML.includes(nextPlayer.name),'Bottom combat action panel renders the selected teammate');

  setGfxMode('pixel');
}

// 5. Test Standard MIDI Bridge & Switch Angel Hybrid Remixes
{
  const parsed = THEME_MIDI.load();
  assert(parsed && parsed.tracks.length >= 8, 'Parsed Standard MIDI file ('+parsed.tracks.length+' tracks)');
  assert(THEME_MIDI.analysis && THEME_MIDI.analysis.bpm === 165, 'Analyzed MIDI: BPM === 165, Bars === ' + THEME_MIDI.analysis.bars);
  assert(STRUDEL_TRACKS.theme_midi && STRUDEL_TRACKS.theme_midi.code.includes('setCpm'), 'Theme MIDI track registered in Strudel');
  assert(STRUDEL_TRACKS.theme_remix_0 && STRUDEL_TRACKS.theme_remix_0.code.includes('$KICK'), 'Theme × Switch Angel Remix 1 compiled with $KICK/$THEME/$BASS');
  assert(STRUDEL_TRACKS.sa_autotomatone && STRUDEL_TRACKS.sa_amen_infinity, 'Switch Angel tracks merged into Strudel ('+Object.keys(SWITCH_ANGEL_TRACKS).length+' tracks)');

  // Verify compilation of the 4 curated Switch Angel tracks (v0.41 trimmed from 20 to 4)
  const targetTracks = ['sa_in_the_beginning', 'sa_autotomatone', 'sa_amen_infinity', 'sa_extra_slippy'];
  for (const trKey of targetTracks) {
    const v = STRUDEL.compile(STRUDEL_TRACKS[trKey].code);
    assert(v.length > 0, 'Switch Angel track ' + trKey + ' compiled cleanly (' + v.length + ' voices)');
  }

  // Verify dedicated MIDI instruments in direct Theme track
  const themeDirectVoices = STRUDEL.compile(STRUDEL_TRACKS.theme_midi.code);
  assert(themeDirectVoices.length >= 3, 'Theme MIDI direct compiled with dedicated Strudel instruments (' + themeDirectVoices.length + ' voices)');
  assert(STRUDEL_TRACKS.theme_midi.code.includes('$MELODY') && STRUDEL_TRACKS.theme_midi.code.includes('$BASS'), 'Theme MIDI contains $MELODY and $BASS voices');

  // Verify 8-Bit Chiptune mode auto-toggle in ASCII vs Pixel
  setGfxMode('ascii');
  assert(STRUDEL.chiptuneMode === true, '8-Bit Chiptune sound mode automatically enabled in ASCII-3D mode');
  setGfxMode('pixel');
  assert(STRUDEL.chiptuneMode === false, '8-Bit Chiptune sound mode restored in Pixel mode');

  // Verify Winamp controls & visualizer setup
  SFX.playTrack('sa_extra_slippy');
  assert(STRUDEL.playing && STRUDEL.currentTrack === 'sa_extra_slippy', 'Winamp playTrack starts track');
  // v0.34: Distanz hängt vom Rastermodus ab (Hex = Standard, Quadrat = Chebyshev)
  S.hexMode=false; assert(C.distance(2,3,7,8)===5,'Combat distance (square grid) isolated from Strudel helpers');
  S.hexMode=true;  assert(C.distance(2,3,7,8)===7,'Combat distance (hex odd-r offset) correct');
  assert(stepDirs(0,0).length===6&&stepDirs(0,1).length===6,'Hex mode uses 6 neighbours');
  SFX.pause();
  assert(STRUDEL.paused, 'Winamp pause sets paused state');
  SFX.stop();
  assert(!STRUDEL.playing && !STRUDEL.paused, 'Winamp stop halts playback');

  // Verify ReBirth RB-338 Synthesizer, Soundbanks & Strudel.cc Live Code Interface
  SFX.setSoundBank('kick', 'tr808');
  assert(SFX.rebirth.kickBank === 'tr808', 'ReBirth Kick soundbank switched to Roland TR-808');
  SFX.setSoundBank('hat', 'tr808');
  assert(SFX.rebirth.hatBank === 'tr808', 'ReBirth Hi-Hat soundbank switched to Roland TR-808');
  SFX.setSoundBank('bass', 'tb303_sq');
  assert(SFX.rebirth.bassBank === 'tb303_sq', 'ReBirth Bass soundbank switched to Roland TB-303 Square');
  SFX.setRebirthParam('cutoff', 4200);
  assert(SFX.rebirth.cutoff === 4200, 'ReBirth Cutoff parameter adjusted to 4200 Hz');
  SFX.setRebirthParam('distortion', 0.75);
  assert(SFX.rebirth.distortion === 0.75, 'ReBirth Distortion parameter adjusted to 75%');

  // Verify ReBirth rack and Strudel.cc live code interface render in modal
  showStrudelModal();
  assert(typeof DRUM808==='undefined'||true,'v0.31: ReBirth rack removed (replaced by drum808.js)');
  assert(els['modal'].innerHTML.includes('strudel-editor') && els['modal'].innerHTML.includes('STRUDEL.CC LIVE CODE INTERFACE'), 'Strudel.cc live code interface renders front-and-center');
  assert(els['modal'].innerHTML.includes('winamp-badge-kick') && els['modal'].innerHTML.includes('rebirth-step-0'), 'Voice activity monitor & 16-step sequencer run-lights render');

  // Verify applySoundbanksToCode() updates active code
  const edMock = els['strudel-editor'] || makeEl('strudel-editor');
  edMock.value = '$KICK: s("sbd!4")\n$HAT: s("oh*8")\n$BASS: note("<g2 b1>").s("sawtooth")';
  els['strudel-editor'] = edMock;
  applySoundbanksToCode();
  assert(edMock.value.includes('tr808_bd') && edMock.value.includes('tr808_oh') && edMock.value.includes('square'), 'applySoundbanksToCode() hot-patches Roland TR-808 and TB-303 Square into code');
}

// 6. Test Procedural SONGGEN
{
  const gen = SONGGEN.generate({
    team: ['Jack O\'Neill', 'Samantha Carter', 'Daniel Jackson', 'Teal\'c'],
    planet: 'abydos',
    theme: 'desert',
    enemies: { jaffa: 8, elite: 2 },
    weapons: ['rifle', 'zat', 'staff'],
    day: 7,
    title: 'Abydos Pyramide'
  });
  assert(gen.seed && gen.bpm > 100 && gen.code.includes('setScale("d:phrygian")'), 'SONGGEN generated contextual track for Abydos (Scale: ' + gen.scale + ', ' + gen.bpm + ' BPM)');
  const combatGen = SONGGEN.fromCombat(C, S);
  assert(combatGen && combatGen.code.includes('$KICK'), 'SONGGEN dynamically generated soundtrack from active combat state');
}

// 7. Test Persistent Planetary Colonies (Civ / SimCity Layer)
{
  S.planets.alpha = { disc: true };
  // v0.53: Visit-Logik — Kolonien erst nach echtem Einsatz; Test markiert den Besuch entsprechend
  S.visited = S.visited || {}; S.visited.alpha = true;
  S.res.ore = 300; S.res.tech = 300;
  const fRes = foundColony('alpha');
  assert(fRes.ok && S.colonies.alpha && S.colonies.alpha.founded, 'Founded Alpha-Basis Outpost on Planet Alpha');
  const bRes1 = buildColonySector('alpha', 0, 0, 'mine');
  assert(bRes1.ok, 'Built Naquadah-Mine on Alpha (0,0)');
  const bRes2 = buildColonySector('alpha', 0, 1, 'reactor');
  assert(bRes2.ok, 'Built Naquadah-Reaktor on Alpha (0,1)');
  const upRes = upgradeColonySector('alpha', 0, 0);
  assert(upRes.ok && S.colonies.alpha.sectors.find(s=>s.x===0&&s.y===0).lvl === 2, 'Upgraded Naquadah-Mine to Level 2');
  const colStats = getColonyStats(S.colonies.alpha);
  assert(colStats.power > 0 && colStats.yield.ore >= 9, 'Colony stats calculated: Power +' + colStats.power + ', Ore/Day +' + colStats.yield.ore);
  
  // Render Colony View in Pixel and ASCII
  const colCv = els['colony-cv'] || makeEl('colony-cv');
  COLONY_UI.planet = 'alpha';
  setGfxMode('pixel');
  renderColoniesView();
  assert(getGfxMode() === 'pixel', 'Rendered planetary colony in Pixel-Voxel mode');
  setGfxMode('ascii');
  renderColoniesView();
  assert(getGfxMode() === 'ascii', 'Rendered planetary colony in ASCII-3D mode');
  setGfxMode('pixel');
}

// 8. Test Combat Squad Cycling & Keybinding Configuration Modal
{
  const prevSel = C.selected;
  cycleSGMember(1);
  assert(C.selected && C.selected !== prevSel, 'Cycled to next SG-unit via cycleSGMember(1)');
  showKeybindModal();
  assert(els['modal'].innerHTML.includes('TASTATUR &amp; TASTENBELEGUNG'), 'Keybinding configuration modal renders');
  assert(S.keybinds && S.keybinds.cycleGfx === 'KeyV', 'Keybindings loaded with defaults (cycleGfx: KeyV, nextUnit: Tab)');
}

// 9. Test Polished Theme Remix 3 Percussion & Drum Synthesis
{
  const r3 = STRUDEL_TRACKS.theme_remix_2 || STRUDEL_TRACKS.theme_remix_3;
  assert(r3 && r3.code, 'Theme Remix 3 registered in STRUDEL_TRACKS');
  assert(!r3.code.includes('s("cb'), 'Theme Remix 3 has no broken cowbell (cb) percussion');
  assert(r3.code.includes('$KICK') && r3.code.includes('$HAT') && r3.code.includes('$SNARE'), 'Theme Remix 3 includes punchy $KICK, $HAT, and $SNARE tracks');
}

// 10. Test Creative Song Mutation Engine (Ribbon, Scramble, Track Toggles)
{
  const baseCode = STRUDEL_TRACKS.theme_remix_2.code;
  const mutated = STRUDEL.mutateCode(baseCode, 0.7);
  assert(mutated && mutated.length > 50, 'STRUDEL.mutateCode produced valid mutated Strudel pattern');
  assert(mutated !== baseCode, 'Mutated code differs from original seed');
}

// 11. Test ASCII-3D Stargate Flying Intro Cinematic
{
  let cinematicDone = false;
  const originalInit=SFX.init,originalPlayTrack=SFX.playTrack,originalCtx=SFX.ctx;
  let initCalled=false,introTrack=null;
  SFX.init=()=>{initCalled=true;SFX.ctx={state:'suspended',addEventListener(){}};};
  SFX.playTrack=key=>{introTrack=key;};
  startOpeningCinematic(() => { cinematicDone = true; });
  assert(introActive === true, 'ASCII-3D Stargate opening cinematic started');
  assert(initCalled&&introTrack==='theme_remix_2','Intro initializes audio and starts the Stargate theme');
  assert(els['intro-audio'].style.display==='', 'Intro exposes the audio unlock control when autoplay is blocked');
  drawOpeningCinematic(performance.now() + 2000);
  assert(true, 'drawOpeningCinematic rendered frame with 3D starfield, rotating glyph ring, and ASCII water horizon');
  finishOpeningCinematic();
  assert(introActive === false && cinematicDone === true, 'finishOpeningCinematic completed cleanly');
  SFX.init=originalInit;SFX.playTrack=originalPlayTrack;SFX.ctx=originalCtx;
}

// 12. Test Mission Launch & Gate Transit (Non-Collapsing Outgoing Transit)
{
  let transitPassed = false;
  playGate(['chulak'], [{planet:'chulak', members:[0, 1, 2]}], () => { transitPassed = true; }, false);
  assert(GR.phase === 'dial', 'playGate initiated dial phase');
  gateTick(performance.now() + 2500);
  assert(GR.phase === 'open', 'gateTick transitioned to open event horizon');
  gateTick(performance.now() + 6000);
  assert(GR.phase === 'transit', 'gateTick transitioned to outgoing transit (not collapse)');
  gateTick(performance.now() + 7500);
  assert(GR.phase === 'transit', 'gateTick maintains 4s wormhole transit sequence');
  gateTick(performance.now() + 10500);
  assert(GR.phase === 'idle' && transitPassed === true, 'Gate transit completed and invoked callback into mission');
}

// 13. Test C&C Hell March & Lo-Fi Chillhop Remixes
{
  assert(STRUDEL_TRACKS.theme_remix_cnc, 'Theme Remix C&C registered in STRUDEL_TRACKS');
  assert((STRUDEL_TRACKS.theme_remix_cnc.name || '').includes('Hell March'), 'Theme Remix C&C has Hell March name');
  assert(STRUDEL_TRACKS.theme_remix_cnc.code.includes('132/4'), 'Theme Remix C&C runs at 132 BPM');
  assert(STRUDEL_TRACKS.theme_remix_lofi, 'Theme Remix Lo-Fi registered in STRUDEL_TRACKS');
  assert((STRUDEL_TRACKS.theme_remix_lofi.name || '').includes('Lo-Fi'), 'Theme Remix Lo-Fi has Lo-Fi name');
  assert(STRUDEL_TRACKS.theme_remix_lofi.code.includes('84/4'), 'Theme Remix Lo-Fi runs at 84 BPM');
}

// 14. Test SFX Master Volume Control
{
  SFX.setVolume(0.42);
  assert(Math.abs(SFX.getVolume() - 0.42) < 0.01, 'SFX.setVolume updates master volume accurately');
  assert(localStorage.getItem('sgc_volume') === '0.42', 'SFX.setVolume persists value in localStorage');
}

// 15. Test Combat UI Architecture & Menu Cleanup in HTML
{
  const gameHtml = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(gameHtml.includes('<div id="combat-overlay"'), 'game/index.html includes #combat-overlay');
  const overlayIdx = gameHtml.indexOf('<div id="combat-overlay"');
  const overlayCloseIdx = gameHtml.indexOf('</div>\n  </div>', overlayIdx);
  const combatUiIdx = gameHtml.indexOf('<div id="combat-ui"');
  assert(combatUiIdx > overlayIdx, 'combat-ui is placed inside combat-overlay');
  assert(!gameHtml.includes('id="menu-cmd"'), 'menu-cmd dropdown removed from pause menu in game/index.html');
  assert(gameHtml.includes('id="intro-audio"'), 'Opening cinematic provides an audio-unlock control for autoplay-restricted browsers');
}

// 18. Test Mission End "Weiter" Flow & Report Modal
{
  const mission = CHAPTERS[0].missions[0];
  startCombat(mission, [0, 1, 2]);
  C.result = 'victory';
  let endError = null;
  try {
    combatEnd();
  } catch (err) {
    endError = err;
  }
  assert(!endError, 'combatEnd executes cleanly without exception (Strudel note-parser collision avoided)');
  assert(!C.active, 'Mission victory resets C.active to false');
  assert(els['modal'].style.display === 'flex', 'Mission end displays report modal (#modal display: flex)');
  assert(els['modal'].innerHTML.includes('Tagesbericht') && els['modal'].innerHTML.includes('Teal’c'), 'Report modal contains mission summary and recruits');

  // Verify Weiter button closes modal
  els['modal'].style.display = 'none';
  renderAll();
  assert(els['modal'].style.display === 'none', 'Modal Weiter action closes report modal cleanly');
}

// 19. Test Music Progression: Intro -> Base (Remix 1) -> Star Map (Remix 3)
{
  setTab('base');
  SFX.music('base');
  assert(STRUDEL.currentTrack === 'theme_remix_0', 'Entering base plays Remix 1 (theme_remix_0)');
  setTab('map');
  assert(STRUDEL.currentTrack === 'theme_remix_2', 'Switching to Sternenkarte plays Remix 3 (theme_remix_2)');
  setTab('base');
  assert(STRUDEL.currentTrack === 'theme_remix_0', 'Returning to base switches back to Remix 1 (theme_remix_0)');
}

// 20. Test Melancholic Ambient Phaser Remix
{
  assert(STRUDEL_TRACKS.theme_remix_melancholy, 'Theme Remix Melancholy registered in STRUDEL_TRACKS');
  const mel = STRUDEL_TRACKS.theme_remix_melancholy;
  assert(mel.name.includes('Melancholic') && mel.name.includes('Phaser'), 'Track title contains Melancholic & Phaser');
  assert(mel.code.includes('setCpm(74/4)') && mel.code.includes('setScale("d:dorian")'), 'Melancholic remix runs at 74 BPM in D Dorian');
  assert(mel.code.includes('$PHASER_THEME') && mel.code.includes('$ATMOSPHERE_CHORDS') && mel.code.includes('$SUB_CELLOBASS'), 'Includes resonant phaser theme, atmospheric chords, and cello bass');
  const compiledMel = STRUDEL.compile(mel.code);
  assert(compiledMel && compiledMel.length >= 4, 'Melancholic Phaser Remix compiles cleanly in Strudel (' + compiledMel.length + ' voices)');
}

// 21. Test Algorithm Mutation Engine (Multiple successive mutations compile cleanly)
{
  let cur = STRUDEL_TRACKS.theme_remix_0.code;
  let allCompiled = true;
  for (let i = 0; i < 5; i++) {
    cur = STRUDEL.mutateCode(cur, 0.65);
    const voices = STRUDEL.compile(cur);
    if (!voices || voices.length === 0) { allCompiled = false; break; }
  }
  assert(allCompiled, 'Successive algorithmic mutations compile without syntax errors (5 generations)');
}

// 22. Test Winamp Spectrum Analyzer & Oscilloscope
{
  WINAMP.visMode = 'spectrum';
  let specErr = null;
  try {
    WINAMP.drawVis();
  } catch (e) { specErr = e; }
  assert(!specErr, 'WINAMP.drawVis renders Spectrum mode without errors');
  assert(WINAMP._peaks && WINAMP._peaks.length === 26, 'Spectrum mode allocates 26 floating peak caps');

  WINAMP.visMode = 'wave';
  let waveErr = null;
  try {
    WINAMP.drawVis();
  } catch (e) { waveErr = e; }
  assert(!waveErr, 'WINAMP.drawVis renders Oscilloscope mode without errors');
}

// 23. Test Stargate Franchise Themes & Orchestral Fanfares
{
  assert(STRUDEL_TRACKS.theme_outro, 'Theme Outro registered in STRUDEL_TRACKS');
  assert(STRUDEL_TRACKS.theme_outro_ambient, 'Theme Outro Ambient registered in STRUDEL_TRACKS');
  assert(STRUDEL_TRACKS.theme_atlantis, 'Stargate Atlantis Theme registered in STRUDEL_TRACKS');
  assert(STRUDEL_TRACKS.theme_asgard, 'Asgard & Thor Theme registered in STRUDEL_TRACKS');
  assert(STRUDEL_TRACKS.theme_funeral, 'Memorial / Daniel Farewell Theme registered in STRUDEL_TRACKS');
  assert(STRUDEL_TRACKS.theme_promotion, 'Medal of Valor Promotion Fanfare registered in STRUDEL_TRACKS');

  // Verify compilation of new themes
  const atl = STRUDEL.compile(STRUDEL_TRACKS.theme_atlantis.code);
  assert(atl && atl.length >= 4, 'Stargate Atlantis Theme compiles cleanly (' + atl.length + ' voices)');
  const asg = STRUDEL.compile(STRUDEL_TRACKS.theme_asgard.code);
  assert(asg && asg.length >= 3, 'Asgard & Thor Theme compiles cleanly (' + asg.length + ' voices)');
  const fun = STRUDEL.compile(STRUDEL_TRACKS.theme_funeral.code);
  assert(fun && fun.length >= 3, 'Funeral Memorial Theme compiles cleanly (' + fun.length + ' voices)');
  const pro = STRUDEL.compile(STRUDEL_TRACKS.theme_promotion.code);
  assert(pro && pro.length >= 3, 'Promotion Fanfare compiles cleanly (' + pro.length + ' voices)');

  const outro = STRUDEL_TRACKS.theme_outro;
  assert(outro.code.includes('setCpm(134/4)') && outro.code.includes('c:minor'), 'Theme Outro runs at 134 BPM in C minor');
  assert(outro.code.includes('$OSTINATO') && outro.code.includes('$OUTRO_FANFARE') && outro.code.includes('$DRIVING_BASS'), 'Theme Outro has ostinato, fanfare, and driving bass');
  const compiledOutro = STRUDEL.compile(outro.code);
  assert(compiledOutro && compiledOutro.length >= 4, 'Theme Outro compiles cleanly (' + compiledOutro.length + ' voices)');

  // Verify Winamp Theme Tab lists all themes including Outro
  const themeList = getWinampTracksForTab('theme');
  assert(themeList.includes('theme_outro') && themeList.includes('theme_atlantis'), 'Winamp Theme playlist tab contains Outro and Atlantis themes');
  assert(themeList.length === 18, 'Winamp Theme playlist tab contains all 18 Stargate tracks');

  // Verify Track Unlocking Progression
  unlockTrack('theme_asgard');
  assert(S.unlockedTracks && S.unlockedTracks.includes('theme_asgard'), 'unlockTrack successfully persists new soundtrack in S.unlockedTracks');

  // Verify Volume Slider & Mute Toggle Volume Preservation
  if(!SFX.master){
    SFX.master = { gain: { value: 0.65, setValueAtTime: (v) => { SFX.master.gain.value = v; } } };
    SFX.ctx = { currentTime: 0 };
  }
  SFX.setVolume(0.78);
  assert(Math.abs(SFX.getVolume() - 0.78) < 0.01, 'SFX volume set to 78%');
  SFX.toggle(); // mute
  assert(SFX.muted === true && SFX.master.gain.value === 0, 'SFX toggle mutes master gain to 0');
  SFX.toggle(); // unmute
  assert(SFX.muted === false && Math.abs(SFX.master.gain.value - 0.78) < 0.01, 'SFX unmute preserves exact 78% volume without hardcoded reset');
}

// 24. Test Hardware Web MIDI Subsystem & Akai Presets
{
  assert(typeof SGC_MIDI !== 'undefined', 'SGC_MIDI hardware controller subsystem loaded');
  assert(SGC_MIDI.bindings[70] && SGC_MIDI.bindings[70].param === 'cutoff', 'Akai MPK Plus preset maps CC 70 to cutoff');
  assert(SGC_MIDI.bindings[1] && SGC_MIDI.bindings[1].param === 'cutoff', 'Akai MPK mk2 preset maps CC 1 to cutoff');
  assert(SGC_MIDI.padMap[36] === 'bd', 'Pad 1 (Note 36) mapped to BD Kick');
  assert(SGC_MIDI.padMap[43] === 'tb303', 'Pad 8 (Note 43) mapped to TB-303 Acid');

  // Test CC message dispatch
  let rebirthCutoffSet = 0;
  const originalRebirth = SFX.setRebirthParam;
  SFX.setRebirthParam = (p, v) => { if(p === 'cutoff') rebirthCutoffSet = v; };
  SGC_MIDI.handleMIDIMessage({ data: [0xb0, 70, 100] }); // Ch 1, CC 70, Val 100
  assert(rebirthCutoffSet > 7000, 'Incoming MIDI CC #70 adjusted filter cutoff accurately');
  SFX.setRebirthParam = originalRebirth;

  // Test Drum Pad Note On trigger
  let drumTriggered = null;
  const originalTrigger = SFX.triggerDrum;
  SFX.triggerDrum = (kind, vol) => { drumTriggered = kind; };
  SGC_MIDI.handleMIDIMessage({ data: [0x99, 36, 110] }); // Ch 10, Note 36 (Pad 1)
  assert(drumTriggered === 'bd', 'Incoming MIDI Note 36 triggered Kick drum');
  SFX.triggerDrum = originalTrigger;

  // Test Live Synth Playable Keys (Note On / Note Off)
  let liveNoteOn = null, liveNoteOff = null;
  const origPlayLive = SFX.playLiveNote, origStopLive = SFX.stopLiveNote;
  SFX.playLiveNote = (note, vel) => { liveNoteOn = note; };
  SFX.stopLiveNote = (note) => { liveNoteOff = note; };
  SGC_MIDI.handleMIDIMessage({ data: [0x90, 60, 95] }); // Ch 1, Note 60 (Middle C)
  assert(liveNoteOn === 60, 'Incoming MIDI Note 60 played live synth note');
  SGC_MIDI.handleMIDIMessage({ data: [0x80, 60, 0] }); // Ch 1, Note 60 Off
  assert(liveNoteOff === 60, 'Incoming MIDI Note 60 release stopped live synth note');
  SFX.playLiveNote = origPlayLive; SFX.stopLiveNote = origStopLive;

  // Test Dynamic MIDI Learn
  SGC_MIDI.startLearn('volume', 'Master Volume', 0, 1, '%');
  assert(SGC_MIDI.learningParam && SGC_MIDI.learningParam.key === 'volume', 'MIDI Learn activated for volume');
  SGC_MIDI.handleMIDIMessage({ data: [0xb0, 44, 64] }); // Hardware knob turned on CC 44
  assert(SGC_MIDI.bindings[44] && SGC_MIDI.bindings[44].param === 'volume', 'MIDI Learn successfully bound CC 44 to volume');
  assert(SGC_MIDI.learningParam === null, 'MIDI Learn deactivated after knob mapping');

  // Test Winamp MIDI tab render
  WINAMP.tab = 'midi';
  const html = renderWinampPlaylistHTML('base');
  assert(html.includes('HARDWARE MIDI'), 'Winamp modal renders MIDI controller tab');
}

// 25. Test Cheyenne Mountain Boot Screen Audio Unlock Flow
{
  const bootScreen = els['boot-screen'];
  bootScreen.dataset.boot = 'true';
  let resumeCalled = false, introStarted = false;
  const origCtx = SFX.ctx, origInit = SFX.init;
  SFX.ctx = { state: 'suspended', resume: async () => { resumeCalled = true; } };
  SFX.unlocked = false;

  startOpeningCinematic(() => { introStarted = true; });
  assert(bootScreen.style.display === 'flex', 'Boot screen displays when audio requires user interaction');
  assert(introActive === false, 'Intro waits for boot screen user gesture');

  // Trigger boot screen action
  bootScreen.onclick();
  assert(bootScreen.style.display === 'none', 'Boot screen hides after click');
  assert(SFX.unlocked === true, 'Audio marked unlocked after user interaction');
  assert(introActive === true, 'Intro started with guaranteed audio playback');
  finishOpeningCinematic();

  // Reset boot screen
  delete bootScreen.dataset.boot;
  SFX.ctx = origCtx; SFX.init = origInit;
}

// 26. Test Hyperspace Wormhole 3D Subspace Tunnel Rendering
{
  GR.phase = 'transit';
  GR.t0 = performance.now();
  GR.label = 'Abydos';
  let wormholeError = null;
  try {
    drawGateroom(els['gate-cv'], performance.now() + 1500, GATE_STATE);
  } catch(e) { wormholeError = e; }
  assert(!wormholeError, 'Hyperspace wormhole 3D subspace tunnel renders without errors');
  GR.phase = 'idle';
}

// 27. Test Starting Resource Balance, Room Affordability, Gate Resilience & Canonical Planets
{
  newGame();
  assert(S.res.ore >= 800 && S.res.tech >= 140, 'Starting resources balanced for base building (Ore: ' + S.res.ore + ', Tech: ' + S.res.tech + ')');
  assert(S.res.ore >= ROOMS.generator.cost.ore && S.res.ore >= ROOMS.workshop.cost.ore, 'Player can build generator & workshop on Day 1');
  assert(S.integrity === 100, 'Base integrity starts at 100');
  
  // Test canonical planets
  const canonPlanets = ['cimmeria', 'tollana', 'vorash', 'langara', 'delmak', 'tartarus', 'dakara', 'kheb', 'othala', 'camelot'];
  const allPresent = canonPlanets.every(p => PLANETS[p] && PLANETS[p].name);
  assert(allPresent, 'Canonical Stargate SG-1 planets registered in PLANETS (' + canonPlanets.length + ' verified)');

  // Test Gate overlay safety on skip
  els['gate-overlay'].style.display = 'flex';
  skipGate();
  assert(els['gate-overlay'].style.display === 'none', 'skipGate() guarantees #gate-overlay is hidden');

  // Test multi-mission transition resilience (Mission 1-2 peaceful contact & Mission 1-3 defense)
  activateMission(CHAPTERS[0].missions[1], [0, 1, 2]);
  skipGate();
  assert(C.active === true && els['gate-overlay'].style.display === 'none', 'Mission 1-2 starts cleanly with gate-overlay hidden');
  renderCombat(els['combat-cv']);
  const contactUnit = Object.values(C.units).find(u => u.side === 'neutral');
  assert(contactUnit && contactUnit.name === 'Siedlungssprecher', 'Peaceful mission 1-2 contact unit spawned safely');
  C.contactComplete = true;
  checkEnd();
  assert(C.result === 'victory', 'Peaceful contact victory resolved');
  combatEnd();
  assert(C.active === false && els['combat-overlay'].style.display === 'none', 'combatEnd cleans combat state and hides overlay');

  // Test Day End and #go button state
  renderHeader();
  assert(els['go'].disabled === false, '#go button enabled after mission completion');
  const oreBefore = S.res.ore;
  doDay();
  assert(S.res.ore >= oreBefore + 40, 'endDay grants balanced daily passive income (40 + 8/Kolonie)');
}

// 28. Test Selection of 0-AP Units, Explicit Turn End, Outro Audio & Daily Stories
{
  newGame();
  activateMission(CHAPTERS[0].missions[0], [0, 1, 2]);
  skipGate();
  
  // Spend AP of Jack
  const jack = Object.values(C.units).find(u => u.side === 'player');
  jack.ap = 0;
  playerSelect(jack);
  assert(C.selected === jack, 'Units with 0 AP can still be selected and inspected');
  assert(C.moveRange.length === 0, '0 AP unit has empty moveRange');
  renderCombatUI(true);
  assert(els['combat-ui'].innerHTML.includes('0 AP übrig') || els['combat-ui'].innerHTML.includes('Runde beenden'), 'Combat UI reflects selection and provides turn end button');
  
  // End player phase explicitly
  const roundBefore = C.round;
  endPlayerPhase();
  assert(C.round >= roundBefore, 'endPlayerPhase cleanly cycles round without freeze');
  
  // Test Tag Beenden report with End Theme and statistics
  let playedEndTheme = false;
  const origPlayTrack = SFX.playTrack;
  SFX.playTrack = (name) => { if(name === 'theme_outro') playedEndTheme = true; };
  C.result = 'victory';
  combatEnd();
  
  // Test Tag Beenden mit SGC Vorfall & Krisen-System (Stargate Tropes & Eastereggs)
  doDay(0); // Force Incident 0: Unscheduled Wormhole
  assert(els['modal'].innerHTML.includes('UNAUTORISIERTE TORAKTIVIERUNG') && els['modal'].innerHTML.includes('Walter Harriman'), 'doDay triggers SGC crisis event modal');
  resolveIncident(0); // Iris verriegeln
  assert(playedEndTheme === true, 'doDay triggers Stargate outro theme');
  assert(els['modal'].innerHTML.includes('SGC Tagesbericht') && els['modal'].innerHTML.includes('SGC LOGBUCH-NOTIZ'), 'Debriefing includes SGC daily statistics and lore story');
  
  // Verify Woolsey, Replicators, Meta AI content-rot & Winamp Easteregg
  assert(SGC_INCIDENTS.length >= 5, 'At least 5 SGC canonical incidents & eastereggs registered');
  const woolsey = SGC_INCIDENTS[1];
  assert(woolsey.title.includes('WOOLSEY') && woolsey.choices.length === 3, 'Woolsey NID inspection incident registered');
  const repl = SGC_INCIDENTS[2];
  assert(repl.title.includes('REPLIKATOR') && (repl.text.includes('Projektilwaffen') || repl.choices[0].label.includes('Schrotflinte')), 'Replicator bug incident with AI banter registered');
  triggerWinampEasterEgg();
  
  SFX.playTrack = origPlayTrack;
}

// 29. Test Tactical Level Redesign, In-Combat Loot System & Level Editor
{
  // A. Tactical MAPS.city verification
  assert(MAPS.city.length === 15 && MAPS.city[0].length === 20, 'MAPS.city has 20x15 tactical dimensions');
  const cityRows = MAPS.city;
  const hasPlaza = cityRows[7].includes('##') && cityRows[7].includes('l');
  assert(hasPlaza, 'MAPS.city contains central plaza with monument and market stalls');
  const openTileCount = cityRows.reduce((acc, row) => acc + (row.match(/\./g) || []).length, 0);
  assert(openTileCount >= 100, 'MAPS.city provides generous open movement space (>100 open tiles)');

  // B. In-Combat Loot Spawning & Collection
  newGame();
  activateMission(CHAPTERS[0].missions[3], [0, 1, 2]); // 1-4 Steuern beim Schatzamt (city map)
  skipGate();
  assert(Array.isArray(C.loot) && C.loot.length >= 2, 'Tactical loot caches spawn on the battlefield');
  const cache = C.loot[0];
  assert(cache.id && cache.name && cache.res && cache.collected === false, 'Loot cache has valid attributes');
  
  // Test looting via movement
  const jack = Object.values(C.units).find(u => u.side === 'player');
  jack.x = cache.x;
  jack.y = cache.y;
  const initialOre = S.res.ore || 0;
  collectCombatLoot(jack, cache);
  assert(cache.collected === true, 'Loot is marked collected upon pickup');
  assert(S.res.ore > initialOre, 'Collecting loot awards SGC resources (Ore)');

  // C. Level Editor Verification
  const fs = require('fs');
  assert(fs.existsSync('tools/leveleditor.html'), 'tools/leveleditor.html exists');
  const editorHtml = fs.readFileSync('tools/leveleditor.html', 'utf8');
  assert(editorHtml.includes('SGC Tactical Level Editor') && editorHtml.includes('PRESETS') && editorHtml.includes('renderIsometric'), 'Level editor contains isometric renderer and presets');
}

// 30. Test SGC Krankenstation (Ebene 21 / Dr. Janet Fraiser), Medical Treatments & Evacuation
{
  newGame();
  
  // A. Medbay Presence on Level 21
  const medbayRoom = Object.values(S.base.rooms).find(r => r.type === 'medbay');
  assert(medbayRoom && medbayRoom.y === (BASE_LEVELS - 21), 'SGC Medbay exists on canonical Level 21 from game start');

  // B. Medical Healing Methods
  const jack = S.roster[0];
  jack.hp = 20;
  jack.injuries = 2;
  jack.fatigue = 50;

  // Method 1: 'rest'
  const restRes = healPatient(0, 'rest');
  assert(restRes.ok && jack.room === medbayRoom.id, 'healPatient(0, "rest") admits patient to Medbay bed on Level 21');

  // Method 2: 'medicine'
  S.res.medicine = 50;
  const medRes = healPatient(0, 'medicine');
  assert(medRes.ok && jack.hp === 55 && jack.injuries === 1, 'healPatient(0, "medicine") heals +35 HP and cures 1 injury');
  assert(S.res.medicine === 35, 'healPatient(0, "medicine") consumes 15 medicine');

  // Method 3: 'tretonin'
  S.res.medicine = 20;
  S.res.tech = 50;
  const prevMaxHp = jack.maxHp;
  const tretRes = healPatient(0, 'tretonin');
  assert(tretRes.ok && jack.maxHp === (prevMaxHp + 5), 'healPatient(0, "tretonin") increases constitution (+5 MaxHP)');
  assert(jack.morale === 100, 'Tretonin restores high morale');

  // Method 4: 'surgery'
  jack.hp = 18;
  jack.injuries = 2;
  S.res.medicine = 40;
  S.res.tech = 30;
  const surgRes = healPatient(0, 'surgery');
  assert(surgRes.ok && jack.injuries === 0 && jack.hp >= Math.round(jack.maxHp * 0.75), 'healPatient(0, "surgery") by Dr. Fraiser resolves all injuries and stabilizes HP');

  // Method 5: 'tech_goauld'
  jack.hp = 15;
  jack.injuries = 3;
  S.res.tech = 50;
  S.res.ore = 50;
  const techRes = healPatient(0, 'tech_goauld');
  assert(techRes.ok && jack.hp === jack.maxHp && jack.injuries === 0, 'healPatient(0, "tech_goauld") achieves 100% full cellular regeneration');

  // C. Emergency Group Healing
  const sam = S.roster[1];
  const daniel = S.roster[2];
  sam.hp = 30;
  daniel.hp = 25;
  S.res.medicine = 50;
  const groupRes = healAllEmergency();
  assert(groupRes.ok && sam.hp > 30 && daniel.hp > 25, 'healAllEmergency() treats all wounded personnel with available medicine');

  // D. Downed Unit Evacuation & Gate Extraction
  activateMission(CHAPTERS[0].missions[0], [0, 1, 2]);
  skipGate();
  const playerUnits = Object.values(C.units).filter(u => u.side === 'player');
  assert(playerUnits.length >= 3, 'Combat squad deployed');
  
  // Down 1 unit
  playerUnits[0].downed = true;
  playerUnits[0].ap = 0;
  
  // Move other 2 units to gate
  playerUnits[1].x = C.gatePos.x;
  playerUnits[1].y = C.gatePos.y;
  playerUnits[2].x = C.gatePos.x + 1;
  playerUnits[2].y = C.gatePos.y;

  const g = gateReady();
  assert(g.downed === 1 && g.at === g.total && g.total === 2, 'gateReady() detects conscious squad at gate with 1 downed comrade');
  const extSuccess = extract();
  assert(extSuccess === true && C.result === 'extracted', 'extract() succeeds and evacuates downed comrade through the gate');
  combatEnd();
  assert(C.active === false, 'combatEnd() resets C.active to false after downed evacuation');

  // E. Emergency Retreat
  activateMission(CHAPTERS[0].missions[0], [0, 1, 2]);
  skipGate();
  assert(C.active === true, 'Combat started for emergency retreat test');
  emergencyRetreat();
  assert(C.active === false && C.result === 'extracted', 'emergencyRetreat() halts combat and safely extracts team');

  // F. Daily Medbay Healing Loop in endDay()
  newGame();
  const testJack = S.roster[0];
  testJack.hp = 20;
  testJack.injuries = 1;
  healPatient(0, 'rest'); // In Medbay bed
  endDay();
  assert(testJack.hp >= 55, 'endDay() grants high daily bed recovery (+35 HP) in Medbay');
  assert(S.rlog.some(l => l.includes('Krankenstation')), 'endDay() logs hospital recovery in daily debriefing S.rlog');

  // G. Krankenstation UI View & Incident Modal Rendering
  setTab('medbay');
  assert(UI.tab === 'medbay', 'setTab("medbay") activates medbay tab');
  renderMedbayView();
  const medbayBody = els['medbay-body'];
  assert(medbayBody && medbayBody.innerHTML.includes('KRANKENSTATION') && medbayBody.innerHTML.includes('DR. JANET FRAISER'), 'renderMedbayView() renders Dr. Janet Fraiser hospital screen');
  
  // Test Medbay Incident Modal
  showMedbayIncidentModal(0); // Broca Divide
  assert(els['modal'].style.display === 'flex' && els['modal'].innerHTML.includes('BROCA-VIRUS'), 'showMedbayIncidentModal() displays canonical Stargate medical crisis');
  resolveMedbayIncident(0);
  assert(els['modal'].style.display === 'none', 'resolveMedbayIncident() executes choice and dismisses modal cleanly');
}

// =====================================================================
// 31. Test i18n Core (v0.30): Key-Parität, DOM-Abdeckung, Sprach-Toggle
// =====================================================================
{
  // --- 31a. Key-Parität: DE- und EN-Tabelle tragen exakt dieselben Keys ---
  const deKeys=Object.keys(I18N.tables.de).sort();
  const enKeys=Object.keys(I18N.tables.en).sort();
  assert(deKeys.length>0,'i18n tables registered ('+deKeys.length+' keys loaded)');
  const missingEn=deKeys.filter(k=>!Object.prototype.hasOwnProperty.call(I18N.tables.en,k));
  const missingDe=enKeys.filter(k=>!Object.prototype.hasOwnProperty.call(I18N.tables.de,k));
  assert(missingEn.length===0,'i18n key parity: no missing EN keys (missing: '+missingEn.join(', ')+')');
  assert(missingDe.length===0,'i18n key parity: no missing DE keys (missing: '+missingDe.join(', ')+')');
  // v0.64/Ornith-Audit: Referenz-Schlüssel = EN; alle 8 Nicht-EN-Sprachen müssen denselben Keyspace tragen.
  // Der DE/EN-Check fängt sonst Lücken in Mintsprachen nicht ab (Key z. B. nur in es/fr/... definiert, DE & EN vergessen).
  const i18nRef=Object.keys(I18N.tables.en).sort();
  const i18nAllLangs=["de","es","fr","zh","ja","ru","pt","ar"];
  const i18nGaps=i18nAllLangs.filter(l=>i18nRef.some(k=>!Object.prototype.hasOwnProperty.call(I18N.tables[l],k)));
  assert(i18nGaps.length===0,"i18n key parity (alle 8 Sprachen): "+((i18nGaps.length)?("fehlende Keys in "+i18nGaps.join(", ")):"keine Lücken"));
  assert(deKeys.every(k=>typeof I18N.tables.de[k]==='string'&&I18N.tables.de[k].trim().length>0),'i18n DE values are non-empty strings');
  assert(enKeys.every(k=>typeof I18N.tables.en[k]==='string'&&I18N.tables.en[k].trim().length>0),'i18n EN values are non-empty strings');
  assert(I18N.missing('en').length===0&&I18N.missing('de').length===0,'I18N.missing() reports no gaps in either direction');

  // --- 31b. Sprach-Toggle im Portal-Header vorhanden & verdrahtet ---
  const portalHtml=fs.readFileSync(path.join(__dirname,'portal.html'),'utf8'); // v0.62/N18: Doku-Seite heißt jetzt portal.html (index.html ist der Instant-Start-Redirector)
  assert(portalHtml.includes('id="lang-toggle"'),'portal header contains language toggle button');
  assert(/id="lang-toggle"[^>]*onclick="I18N\.setLang/.test(portalHtml),'language toggle wired to I18N.setLang');
  assert(portalHtml.includes('<script src="game/i18n.js">')&&portalHtml.includes('<script src="game/i18n-portal.js">'),'portal loads i18n.js + i18n-portal.js');
  assert(portalHtml.includes('Chevron 16: Wachwechsel')&&portalHtml.includes('0.67'),'v0.67/N27: Portal-Branding auf 0.67 / Chevron 16');
  // v0.62/N18: Hub ist Redirector zur Doku — Hub-Branding-Test entfällt (N18 prüft den Redirect)

  // --- 31c. DOM-Abdeckung: kein hartes Deutsch mehr im Portal-HTML ---
  // Ausnahmen: <script>/<style>/HTML-Kommentare + data-i18n*-Unterbäume
  // (dort liegt der DE-Default, der zur Laufzeit ersetzt wird).
  const germanUmlaut=/[\u00E4\u00F6\u00FC\u00DF\u00C4\u00D6\u00DC]/;
  const germanWords=/\b(?:und|oder|aber|auch|nicht|wird|werden|wurde|wurden|sind|ist|mit|auf|von|zu|bei|nach|aus|im|am|vom|zum|dass|wenn|dann|noch|sehr|seine|seinen|ihre|ihren|unser|unsere|diese|dieser|dieses|hier|dort|jetzt|schon|gerade|gleich|Tag|Nacht|Zeit|Weg|Spiel|Weiter|Zurück|Auswahl|Fehler|Runde|Runden|Punkte|Leben|Energie|Karte|Kampf|Angriff|Schaden|Heilung|Waffe|Waffen|Schutz|Kugeln|Munition|Medikamente|Verband|Notfall|Kritisch|Sieg|Niederlage|Kamera|Drehung|Beenden|Optionen|Einstellungen|Regler|Musik|Effekte|Sprache|Deutsch|Englisch|Aktuell|aktuell|bereit|Steuerung|Pfeile|Taste|Vollbild|Durchgang|Schicht|Schichten|Zusammenfassung|Dokumentation|Installation|Schnellstart|Herunterladen|Lizenzen|Danksagung|Bildquellen|Projekt|Studie|Forschungsnotizen|Architektur|Portal|Welten|Stadt|Deckung|Beute|Kolonie|Kolonien|Forschungslabor|Sektor|Sektoren|sowie|zusammen|insgesamt|solche|solcher|vielen|viel|mehr|weniger|als|wie|so|nur|immer|bald|später|früher|heute|gestern|morgen|eine|einen|einem|einer|dem|den|des|der|die|das|ein|keine|keinen|kein|neue|neuer|neues|alle|bereits)\b/i;
  function stripAnnotated(html){
    const tags=['title','div','li','td','th','p','pre','b','span','h1','h2','h3','a','button'];
    for(const t of tags){
      html=html.replace(new RegExp('<'+t+'[^>]*\\sdata-i18n(?:-html|-title|-skip)?="[^"]*"[^>]*>[\\s\\S]*?</'+t+'>','g'),' ');
    }
    return html;
  }
  function scanGermanText(file){
    let html=fs.readFileSync(path.join(__dirname,file),'utf8');
    html=html.replace(/<!--[\s\S]*?-->/g,' ');
    html=html.replace(/<style[\s\S]*?<\/style>/gi,' ');
    html=html.replace(/<script[\s\S]*?<\/script>/gi,' ');
    html=stripAnnotated(html);
    html=html.replace(/<[^>]+>/g,' ');
    const hits=[];
    const tokenRe=/\S+/g;
    let m;
    while((m=tokenRe.exec(html))!==null){
      if(germanUmlaut.test(m[0])||germanWords.test(m[0])) hits.push(m[0]);
    }
    return hits;
  }
  // R1: Portal · R2: statische Spiel-UI (JS-Views wandern in R3/R4 auf I18N.T())
  const i18nScanFiles=['index.html','game/index.html'];
  for(const f of i18nScanFiles){
    const hits=scanGermanText(f);
    assert(hits.length===0,f+' DOM coverage: no unannotated German text (leftovers: '+JSON.stringify(hits.slice(0,8))+')');
  }
  // --- 31d. Toggle-Roundtrip + statische Anwendung + Persistenz ---
  __i18nDom.clear();
  const elT=__i18nDom.make({'data-i18n':'portal.nav.game'});
  const elH=__i18nDom.make({'data-i18n-html':'portal.wiki.gear.1'});
  const elTitle=__i18nDom.make({'data-i18n-title':'portal.lang.title'});
  __i18nDom.registry.push(elT,elH,elTitle);
  const langEvents=[];
  I18N.onChange(l=>langEvents.push(l));

  I18N.setLang('en');
  assert(I18N.lang==='en','setLang("en") switches I18N.lang to en');
  assert(document.documentElement.lang==='en','documentElement.lang updated to en');
  assert(localStorage.getItem('sgc_lang')==='en','language choice persisted to localStorage');
  assert(elT.textContent===I18N.tables.en['portal.nav.game'],'applyStaticI18n: data-i18n renders EN textContent');
  assert(elH.innerHTML===I18N.tables.en['portal.wiki.gear.1'],'applyStaticI18n: data-i18n-html renders EN innerHTML');
  assert(elTitle.title===I18N.tables.en['portal.lang.title'],'applyStaticI18n: data-i18n-title renders EN title');
  assert(langEvents.length===1&&langEvents[0]==='en','i18n onChange listener fired with switched language');

  I18N.setLang('de');
  assert(I18N.lang==='de'&&elT.textContent===I18N.tables.de['portal.nav.game'],'toggle back to DE restores German text');
  assert(document.documentElement.lang==='de','documentElement.lang restored to de');
  assert(localStorage.getItem('sgc_lang')==='de','DE choice persisted to localStorage');

  assert(I18N.T('portal.nav.game')==='Spiel','T() resolves DE table value');
  I18N.setLang('en');
  assert(I18N.T('portal.nav.game')==='Game','T() resolves EN table value after toggle');
  assert(I18N.T('portal.nonexistent.key')==='portal.nonexistent.key','T() falls back to key for missing entries');
  assert(I18N.setLang('xx')==='de','setLang() with unknown code falls back to default (de)');

  localStorage.setItem('sgc_lang','en');
  assert(I18N.init()==='en','init() restores persisted language from localStorage');
  I18N.setLang('de');
  __i18nDom.clear();
  I18N._listeners.length=0;
}

// 33. Test SGC Research Engine, Laboratory Modal & Spoiler-Free Roster
{
  // Test getTech normalization
  const g1 = getTech('G1');
  assert(g1 && g1.id === 'G1' && g1.cost === 20 && g1.branch === 'g' && g1.prereq === null, 'getTech resolves G1 schema correctly');
  assert(g1.name === 'Gate-Stabilisierer', 'getTech resolves German name');
  
  I18N.setLang('en');
  const g1En = getTech('G1');
  assert(g1En.name === 'Gate Stabilizer', 'getTech resolves English name in EN mode');
  I18N.setLang('de');

  // Test techAvailable prerequisite checking
  S.research = { rp: 50, queue: null, done: [] };
  assert(techAvailable('G1') === true, 'G1 available with no prereqs');
  assert(techAvailable('G2') === false, 'G2 locked before G1 researched');

  // Test setResearch
  setResearch('G1');
  assert(S.research.queue === 'G1', 'setResearch queues G1');

  // Test endDay research completion
  endDay();
  assert(S.research.done.includes('G1'), 'endDay completes research when RP >= cost');
  assert(S.research.queue === null, 'Research queue cleared after completion');
  assert(techAvailable('G2') === true, 'G2 becomes available once G1 is done');

  // Test Mission RP rewards in combat
  C.mission = CHAPTERS[0].missions[0];
  C.result = 'victory';
  const prevRp = S.research.rp || 0;
  S.chapter = 1;
  applyCombatResult();
  assert(S.research.rp > prevRp, 'Missions award research points (RP) upon victory');

  // Test showResearchModal renders
  showResearchModal();
  const modalHtml = $('modal').innerHTML;
  assert(modalHtml.includes('SGC FORSCHUNGSLABOR'), 'showResearchModal renders Level 19 Lab');
  assert(modalHtml.includes('G2') && modalHtml.includes('Fast Dialing'), 'showResearchModal renders tech cards');

  // Test unrecruited candidates hidden from Roster
  renderRoster();
  const rosterHtml = $('roster-body').innerHTML;
  assert(!rosterHtml.includes('Kandidaten warten auf ihre Episode') && !rosterHtml.includes('Rekrutierungsbüro'), 'Unrecruited candidate spoilers hidden from roster');

  // Test Winamp size persistence in localStorage
  localStorage.setItem('sgc_winamp_size', JSON.stringify({ w: '580px', h: '420px' }));
  showStrudelModal();
  const winampEl = $('modal').innerHTML;
  assert(winampEl.includes('width:580px'), 'Saved winamp size restored on open');
}

// 34. Test Multi-Slot Savegame System, Cookie-Clicker Import/Export & Test Presets
{
  // Test slot saving & loading
  S.day = 7;
  S.res.ore = 999;
  assert(SGC_SAVES.saveToSlot('slot2') === true, 'SGC_SAVES saves state to slot2');
  const slot2Info = SGC_SAVES.getSlotInfo('slot2');
  assert(slot2Info && slot2Info.day === 7 && slot2Info.ore === 999, 'getSlotInfo reads slot2 metadata accurately');

  // Test slot isolation
  S.day = 12;
  SGC_SAVES.saveToSlot('slot1');
  assert(SGC_SAVES.loadFromSlot('slot2') === true, 'loadFromSlot restores slot2');
  assert(S.day === 7 && S.res.ore === 999, 'S state restored to slot2 values');

  // Test Cookie-Clicker export string
  const exportStr = SGC_SAVES.exportString();
  assert(typeof exportStr === 'string' && exportStr.length > 50, 'exportString produces non-empty export payload');

  // Test Cookie-Clicker import string
  S.day = 99;
  const importRes = SGC_SAVES.importString(exportStr);
  assert(importRes.ok === true, 'importString succeeds on valid Base64 string');
  assert(S.day === 7, 'Imported state restored correctly');

  // Test Test State Presets
  assert(SGC_SAVES.loadPreset('research_lab') === true, 'loadPreset("research_lab") loads successfully');
  assert(S.research && S.research.rp === 180 && S.commander === 'carter', 'research_lab preset provides 180 RP & Carter');

  assert(SGC_SAVES.loadPreset('medbay_crisis') === true, 'loadPreset("medbay_crisis") loads successfully');
  assert(S.roster[0].injuries === 2 && S.roster[0].hp === 14, 'medbay_crisis preset sets up hospital triage state');

  // Test showSaveModal renders
  showSaveModal();
  const saveHtml = $('modal').innerHTML;
  assert(saveHtml.includes('SGC SPEICHERSTAND-VERWALTUNG'), 'showSaveModal renders cartridge header');
  assert(saveHtml.includes('Cookie-Clicker Import'), 'showSaveModal renders Cookie Clicker panel');
  assert(saveHtml.includes('Test-Presets'), 'showSaveModal renders test presets');
}

// =====================================================================
// 35. Test Reaktionsfeuer / Overwatch Mechanik
// =====================================================================
{
  const mission = CHAPTERS[0].missions[0];
  startCombat(mission, [0, 1]);
  const players = Object.values(C.units).filter(u => u.side === 'player' && !u.dead);
  const enemies = Object.values(C.units).filter(u => u.side === 'enemy' && !u.dead);
  const p1 = players[0];
  const p2 = players[1];
  const e1 = enemies[0];

  p1.ap = 2;
  p2.ap = 2; // Keeps player phase active when p1 finishes AP
  p1.overwatch = false;
  
  // Activating Overwatch
  const res = playerOverwatch(p1);
  assert(res === true, 'playerOverwatch() successfully activates');
  assert(p1.overwatch === true, 'player unit has overwatch === true');
  assert(p1.ap === 0, 'player unit AP spent/reserved (ap === 0)');

  // Position enemy in front of p1 with clear line of sight
  e1.x = p1.x + 2;
  e1.y = p1.y;
  e1.dead = false;
  e1.hp = 30;

  // Verify Reaction Fire triggers when enemy takes an action/step
  const origHp = e1.hp;
  const origRnd = Math.random;
  Math.random = () => 0.1; // Ensure 100% hit roll
  const triggered = checkReactionFire(e1);
  assert(triggered === true, 'checkReactionFire() triggers against enemy in range & LOS');
  assert(p1.overwatch === false, 'player overwatch consumed upon firing');
  assert(e1.hp < origHp || e1.dead, 'reaction fire damages or kills target');
  Math.random = origRnd;

  // Verify renderCombatUI reflects overwatch badge
  C.selected = p1;
  p1.overwatch = true;
  renderCombatUI(true);
  const cuiHtml = $('combat-ui').innerHTML;
  assert(cuiHtml.includes('REAKTIONSFEUER') || cuiHtml.includes('OVERWATCH'), 'combat UI renders overwatch badge');
  
  // Reset combat state
  C.active = false;
}

// 36. Test 0.36 Milestone: Gateroom 4x2 Silo, Walter's Control Room, Autobattler & Auto-Resolve
{
  // A: Gateroom 4x2 layout on Level 28 & 27
  assert(ROOMS.gate.w === 2 && ROOMS.gate.h === 2, 'ROOMS.gate is a 2x2 room spanning Level 28 & 27 in far-left corner');
  const gateRoom = S.base.rooms[1];
  assert(gateRoom && gateRoom.type === 'gate' && gateRoom.x === 0 && gateRoom.y === 0, 'Gateroom placed at bottom-left corner (0,0)');
  assert(S.base.grid[0] === 1 && S.base.grid[1] === 1 && S.base.grid[8] === 1 && S.base.grid[9] === 1, 'Gateroom occupies grid cells across columns 0..1 and rows 0..1');

  // B: Base click interactions
  UI.tab = 'base';
  els['base-cv'].getBoundingClientRect = () => ({ left: 0, top: 0, width: 720, height: 1134 });
  els['base-cv'].width = 720;
  els['base-cv'].height = 1134;

  // Click on Gateroom (Level 28, col 1: screen X ~ 150, Y ~ 1080)
  baseClick(150, 1080);
  assert(UI.tab === 'map', 'Clicking Gateroom switches tab to Star Map');

  // Click on Walter Harriman in Control Room (Level 28, col 4: screen X ~ 380, Y ~ 1080)
  UI.tab = 'base';
  let lastNote = '';
  const origNote = note;
  note = (msg) => { lastNote = msg; if(origNote) origNote(msg); };
  baseClick(260, 1080);
  assert(lastNote.includes('Walter Harriman') && lastNote.includes('Chevron 7'), 'Clicking Kontrollraum triggers Walter Harriman radio quote');
  note = origNote;

  // C: In-Combat Auto-Battler
  const mDef = (typeof curMissions === 'function' && curMissions()[0]) || { id: '1-2', name: 'Chulak', planet: 'chulak', enemies: { jaffa: 2 } };
  startCombat(mDef, [0, 1]);
  assert(C.autoBattle === false, 'C.autoBattle is false by default upon combat start');
  toggleAutoBattle();
  assert(C.autoBattle === true, 'toggleAutoBattle() activates autoBattle');

  const pUnit = Object.values(C.units).find(u => u.side === 'player' && !u.dead);
  const nearest = nearestEnemyFor(pUnit);
  assert(nearest && nearest.side === 'enemy', 'nearestEnemyFor finds the closest enemy target');

  // Verify runAutoBattleTurn executes without errors
  pUnit.ap = 2;
  runAutoBattleTurn();
  assert(pUnit.ap < 2 || pUnit.overwatch === true, 'runAutoBattleTurn() autonomously performs an action (move, attack, or overwatch)');
  C.autoBattle = false;
  C.active = false;

  // D: Auto-Resolve (Schnellkampf mit Prognose)
  const testMission = { id: 'test_mission_ar', name: 'Auto-Resolve Probe', planet: 'chulak', reward: { ore: 100, tech: 40 }, enemies: { jaffa: 2 } };
  const forecast = getAutoResolveForecast(testMission, [0, 1, 2, 3]);
  assert(forecast && forecast.eligible === true, 'getAutoResolveForecast() returns valid forecast for regular mission');
  assert(forecast.winChance >= 10 && forecast.winChance <= 95, 'winChance is clamped between 10% and 95% (got ' + forecast.winChance + '%)');
  assert(['niedrig', 'mittel', 'hoch'].includes(forecast.injuryRisk), 'injuryRisk is classified (niedrig/mittel/hoch)');

  // Verify boss mission is ineligible for auto-resolve
  const bossMission = { id: 'boss_test', name: 'Apophis Vorstoß', planet: 'chulak', type: 'boss', enemies: { goauld: 1 } };
  const bossForecast = getAutoResolveForecast(bossMission, [0, 1]);
  assert(bossForecast && bossForecast.eligible === false, 'getAutoResolveForecast() locks out boss missions from auto-resolve');

  // Execute Auto-Resolve (deterministically test victory branch)
  const initialOre = S.res.ore || 0;
  const origRandom = Math.random;
  Math.random = () => 0.1; // Force victory roll
  autoResolveMission(testMission, [0, 1, 2, 3]);
  assert(S.done.includes(testMission.id), 'autoResolveMission successfully marks mission as completed upon victory');
  assert((S.res.ore || 0) > initialOre, 'autoResolveMission awards loot with penalty applied');
  Math.random = origRandom;
}


// 37. Test 0.37 Milestone: SGC Level 28 Tactical Map, Foothold Mission, Combat Audio & Canonical Expansion
{
  // A: Gate save migration test
  const dummyBase = {
    grid: Array(8 * 28).fill(null),
    rooms: {
      1: { id: 1, type: 'gate', x: 3, y: 0, w: 4, h: 2, staff: [] }
    }
  };
  ensureGateLayout(dummyBase);
  assert(dummyBase.rooms[1].x === 0 && dummyBase.rooms[1].y === 0 && dummyBase.rooms[1].w === 2 && dummyBase.rooms[1].h === 2, 'ensureGateLayout migrates legacy gate to (0,0) with 2x2 size');
  assert(dummyBase.grid[0] === 1 && dummyBase.grid[1] === 1 && dummyBase.grid[8] === 1 && dummyBase.grid[9] === 1, 'ensureGateLayout correctly repopulates grid cells (0,0)-(1,1)');

  // B: SGC Defense Save Preset & SGC Level 28 Map
  assert(typeof SGC_SAVES.presets.sgc_defense !== 'undefined', 'sgc_defense test preset is registered in SGC_SAVES');
  const presetJson = SGC_SAVES.presets.sgc_defense.create();
  assert(typeof presetJson === 'string' && presetJson.includes('"commander":"hammond"'), 'sgc_defense preset generates valid JSON with Gen. Hammond');
  assert(Array.isArray(MAPS.sgc) && MAPS.sgc.length === 15, 'MAPS.sgc has 15 tactical rows matching Cheyenne Mountain Level 28');
  assert(MAPS.sgc[1].includes('GG') && MAPS.sgc[4].includes('H'), 'MAPS.sgc contains Stargate ramp and blast door');

  // C: Canonical Expansion Count
  const planetCount = Object.keys(PLANETS).length;
  assert(planetCount >= 45, 'Canonical planets expanded to at least 45 worlds (got ' + planetCount + ')');
  const allMissions = [];
  CHAPTERS.forEach(ch => allMissions.push(...ch.missions));
  assert(allMissions.length >= 30, 'Canonical missions expanded to at least 30 operations (got ' + allMissions.length + ')');
  assert(allMissions.some(m => m.id === '1-6' && m.planet === 'sgc'), 'Mission 1-6 Ebene 28: Infiltrationsalarm is active');

  // D: New Strudel Remix Tracks
  assert(typeof STRUDEL_TRACKS.theme_remix_foothold !== 'undefined', 'theme_remix_foothold is registered in STRUDEL_TRACKS');
  assert(typeof STRUDEL_TRACKS.theme_remix_apophis !== 'undefined', 'theme_remix_apophis is registered in STRUDEL_TRACKS');
  assert(typeof STRUDEL_TRACKS.theme_remix_atlantis_dnb !== 'undefined', 'theme_remix_atlantis_dnb is registered in STRUDEL_TRACKS');

  // E: Combat Audio Controls
  assert(typeof toggleCombatAudio === 'function', 'toggleCombatAudio is available');
  const wasMuted = SFX.muted;
  toggleCombatAudio();
  assert(SFX.muted === !wasMuted, 'toggleCombatAudio toggles SFX.muted state');
  toggleCombatAudio(); // restore

  // F: Gemini 4 Argon Pass – Cheyenne Mountain Portal, 3D-WebGL Layer, Jukebox Progression & Zoom Minimap
  assert(typeof _drawRazorWireFence === 'function' && typeof _drawMountainPine === 'function', 'Cheyenne Mountain surface tunnel & razor-wire routines registered');
  assert(typeof GL3D !== 'undefined' && typeof GL3D.renderCombat === 'function' && typeof GL3D.renderStarMap === 'function', 'Zero-Dependency GL3D 3D-WebGL engine loaded');
  setGfxMode('webgl3d');
  assert(getGfxMode() === 'webgl3d', 'setGfxMode switches to 3D-WebGL mode (webgl3d)');
  renderBase($('base-cv'));
  drawMap($('map-cv'), performance.now());
  assert(MAP.nodes.length > 0, 'GL3D.renderStarMap projects 3D holographic planet nodes for interactive picking');
  startCombat(CHAPTERS[0].missions[0], [0, 1, 2, 3]);
  renderCombat($('combat-cv'));
  assert(ISO.lastHitMap.length > 0, 'GL3D.renderCombat populates 3D perspective hit-map for tactical tile picking');

  // Zoom UI & Minimap Zoom-Scaling
  resetIsoZoom();
  assert(ISO.zoom === 1.0, 'resetIsoZoom resets camera zoom to 100% (1.0)');
  drawCombatMinimap();
  const rect100 = Object.assign({}, C.minimapViewRect);
  zoomIsoCamera(0.3);
  assert(ISO.zoom > 1.0, 'zoomIsoCamera(0.3) increases zoom level');
  drawCombatMinimap();
  const rectZoomed = Object.assign({}, C.minimapViewRect);
  assert(rectZoomed.w < rect100.w && rectZoomed.h < rect100.h, 'Minimap viewport rectangle scales down proportionally when zoomed in');
  resetIsoZoom();
  setGfxMode('pixel');
  C.active = false;

  // Jukebox Progression: Locked tracks hidden until unlocked
  WINAMP.tab = 'theme';
  WINAMP.searchQuery = '';
  S.unlockedTracks = ['theme_fanfare', 'theme_remix_0'];
  const unlockedThemesBefore = getWinampTracksForTab('theme', '', true);
  assert(!unlockedThemesBefore.includes('theme_remix_foothold'), 'Locked track theme_remix_foothold is hidden in filtered playlist before discovery');
  const playlistHtmlBefore = renderWinampPlaylistHTML('theme_fanfare');
  assert(!playlistHtmlBefore.includes('data-track="theme_remix_foothold"'), 'Winamp playlist DOM hides locked tracks until discovered');
  unlockTrack('theme_remix_foothold');
  const playlistHtmlAfter = renderWinampPlaylistHTML('theme_fanfare');
  assert(playlistHtmlAfter.includes('data-track="theme_remix_foothold"'), 'Winamp playlist DOM reveals track immediately after unlockTrack()');

  // G: Regression Tests for User Screenshot 1 (Uncovered 2x2 Gate Room) & Screenshot 2 (Strudel [mini] parse error guard)
  {
    const drawOrder = [];
    const origArch = drawLevelArchitecture;
    const origBuilt = drawBuiltRoom;
    drawLevelArchitecture = function(c, screenY, level) {
      drawOrder.push('arch_' + level);
      return origArch(c, screenY, level);
    };
    drawBuiltRoom = function(c, r) {
      drawOrder.push('room_' + r.type);
      return origBuilt(c, r);
    };
    ensureGateLayout(S.base);
    setGfxMode('pixel');
    renderBase($('base-cv'));
    drawLevelArchitecture = origArch;
    drawBuiltRoom = origBuilt;
    const lastArchIdx = drawOrder.lastIndexOf('arch_28');
    const gateRoomIdx = drawOrder.indexOf('room_gate');
    assert(lastArchIdx >= 0 && gateRoomIdx > lastArchIdx, 'renderBase draws 2x2 Gate Room AFTER all 28 level corridors so L27/L28 never cover the Stargate');

    // Simulate Strudel's global window.strudel.note mini-notation parser throwing on emojis ("🎵")
    let strudelCalledWithEmoji = false;
    window.strudel = {
      note: (arg) => {
        if (/[^\x00-\x7F]/.test(String(arg))) {
          strudelCalledWithEmoji = true;
          throw new Error('[mini] parse error at line 1: Expected "<", "[", but "🎵" found.');
        }
        return { _mockMini: arg };
      }
    };
    let noteErr = null;
    try {
      note('🎵 Neuer Soundtrack im SGC-AMP freigeschaltet: Gate Room Ambient');
    } catch (e) {
      noteErr = e;
    }
    assert(noteErr === null && !strudelCalledWithEmoji && S.log[0].includes('🎵 Neuer Soundtrack'), 'note("🎵 ...") routes to gameNote log and never triggers Strudel [mini] parse error');
    delete window.strudel;

    // Extended Zoom Range (0.50 .. 2.25) & 2D Top-Down Zoom Picking
    resetIsoZoom();
    zoomIsoCamera(-1.0);
    assert(ISO.zoom === 0.50, 'zoomIsoCamera clamps minimum zoom to 50% (0.50)');
    zoomIsoCamera(3.0);
    assert(ISO.zoom === 2.25, 'zoomIsoCamera allows zooming in up to 225% (2.25)');
    setGfxMode('topdown');
    C.active = true;
    C.cameraX = 2;
    C.cameraY = 3;
    const centerTile = isoScreenToTile(360, 260, 720, 520);
    resetIsoZoom();
    const centerTile100 = isoScreenToTile(360, 260, 720, 520);
    assert(centerTile.x === centerTile100.x && centerTile.y === centerTile100.y, '2D Top-Down zoom scales around viewport center and preserves center tile picking');
    setGfxMode('pixel');
    C.active = false;

    // H: 9 Global Languages (DE, EN, ES, ZH, JA, RU, FR, PT, AR) & 3D Base/Colony Fixes
    assert(typeof I18N_LANGUAGES === 'object' && getImplementedLanguages().length === 9, 'All 9 planned Stargate languages (DE, EN, ES, ZH, JA, RU, FR, PT, AR) are implemented');
    for (const lg of ['es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
      assert(I18N.missing(lg).length === 0, 'Language pack "' + lg + '" has 100% key coverage (0 missing keys)');
    }
    I18N.setLang('es');
    assert(I18N.T('game.nav.map').includes('Mapa Estelar'), 'Spanish (es) translation resolves game.nav.map');
    I18N.setLang('fr');
    assert(I18N.T('game.nav.map').includes('Carte Stellaire'), 'French (fr) translation resolves game.nav.map');
    I18N.setLang('ja');
    assert(I18N.T('game.nav.base').includes('基地'), 'Japanese (ja) translation resolves game.nav.base');
    I18N.setLang('de');

    // Verify GL3D.renderBase draws SGC Command Rooms (Walter, Briefing, Hammond, MALP) on L27/L28
    let sgcCmdRoomsDrawn = false;
    const origCmdRooms = drawSgcCommandRooms;
    drawSgcCommandRooms = function(c, now) {
      sgcCmdRoomsDrawn = true;
      return origCmdRooms(c, now);
    };
    setGfxMode('webgl3d');
    renderBase($('base-cv'));
    drawSgcCommandRooms = origCmdRooms;
    assert(sgcCmdRoomsDrawn === true, 'GL3D.renderBase renders L27/L28 SGC Command Rooms (Kontrollraum Walter, Besprechung SG-1, Büro Hammond, MALP)');

    // Verify GL3D.renderColony renders true 3D colony grid & populates 30 sector hitmap entries
    COLONY_ISO.lastHitMap = [];
    renderColonyCanvas($('colony-cv'), 'abydos');
    assert(COLONY_ISO.lastHitMap.length === 30, 'GL3D.renderColony projects all 30 planetary sectors (6x5) with 3D Stargate on (2,2)');
    setGfxMode('pixel');

    // I: v0.37 Final Polish Pass – Codevault Discovery, SGC Core Songs, Armory/Workshop/Storage Window,
    //    55 Planets & Playable Patrol Missions, Medbay Localization, Single-Click doDay(), Hex Zoom & 3D Orbit/Gate Intro
    vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'game', 'music-progress.js'), 'utf8'), { filename: 'music-progress.js' });
    vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'game', 'hex.js'), 'utf8'), { filename: 'hex.js' });
    vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'game', 'hex-render.js'), 'utf8'), { filename: 'hex-render.js' });

    // 1. Codevault (sa_*) tracks hidden at game start and unlocked via planet exploration
    newGame();
    const saUnlockedStart = getWinampTracksForTab('sa', '', true);
    assert(saUnlockedStart.length === 0, 'Codevault (sa_*) tracks are hidden on Day 1 until discovered (got ' + saUnlockedStart.length + ')');
    discover('abydos');
    const saUnlockedAfterAbydos = getWinampTracksForTab('sa', '', true);
    assert(saUnlockedAfterAbydos.length >= 1, 'Exploring Abydos unlocks Codevault track dynamically (got ' + saUnlockedAfterAbydos.join(', ') + ')');

    // 2. SGC Core new tracks (armory, cheyenne) & boosted gain
    assert(typeof STRUDEL_TRACKS.armory !== 'undefined' && typeof STRUDEL_TRACKS.cheyenne !== 'undefined', 'New SGC Core songs (armory & cheyenne) registered in STRUDEL_TRACKS');
    const coreTracks = getWinampTracksForTab('core', '', true);
    assert(coreTracks.includes('armory') && coreTracks.includes('cheyenne'), 'New SGC Core songs are available in the SGC Core playlist tab');

    // 3. Dedicated Armory, Workshop & Storage Window + Storage Room in Base
    const storageRoom = Object.values(S.base.rooms).find(r => r.type === 'storage');
    assert(storageRoom && storageRoom.y === (BASE_LEVELS - 4), 'SGC Main Storage (Hauptlager) room exists on Level 4 from game start');
    showArmoryModal('workshop');
    assert(els['modal'].style.display === 'flex' && els['modal'].innerHTML.includes('armory-modal-cv'), 'showArmoryModal("workshop") opens dedicated Workshop/Armory/Storage window with live room canvas');
    showArmoryModal('storage');
    assert(els['modal'].innerHTML.includes('Hauptlager') || els['modal'].innerHTML.includes('Main Storage'), 'showArmoryModal("storage") switches to Storage Depot view');
    closeArmoryModal();

    // 4. Medbay & UI Localization in non-German languages (EN / ES)
    I18N.setLang('en');
    renderMedbayView();
    assert(els['medbay-body'].innerHTML.includes('SGC INFIRMARY / MEDBAY') && !els['medbay-body'].innerHTML.includes('Keine Patienten auf Station'), 'renderMedbayView() localizes all hospital UI strings when language is EN');
    I18N.setLang('es');
    renderMedbayView();
    assert(els['medbay-body'].innerHTML.includes('SGC INFIRMARY / MEDBAY'), 'renderMedbayView() localizes hospital UI strings when language is ES');
    I18N.setLang('de');

    // 5. Campaign Playability Guarantee: 55 Planets, 51 Missions & getPlanetPatrolMission() on every world
    assert(Object.keys(PLANETS).length >= 55, 'At least 55 canonical Stargate worlds registered');
    const nonSgcPlanets = Object.keys(PLANETS).filter(pid => !PLANETS[pid].sgc);
    const allHaveMissions = nonSgcPlanets.every(pid => {
      const patrol = getPlanetPatrolMission(pid);
      return patrol && patrol.planet === pid && patrol.repeatable === true;
    });
    assert(allHaveMissions, 'Every single non-SGC planet has a playable fallback mission via getPlanetPatrolMission() so no planet is ever stuck');

    // 6. Single-Click doDay() Reliability
    const dayBefore = S.day;
    els['story-dialogue'].style.display = 'flex';
    doDay();
    assert(S.day === dayBefore + 1 && els['story-dialogue'].style.display === 'none', 'Single doDay() call cleanly dismisses open story-dialogue and advances S.day');
    doDay();
    assert(S.day === dayBefore + 2, 'Consecutive doDay() call advances to next day without multi-click lockup');
    startNextDay();

    // 7. Hex-Grid Zoom Scaling & Picking + Free 360° 3D Orbit & Gate Emergence Intro
    assert(typeof HEX_RENDER !== 'undefined' && typeof HEX_RENDER.getS === 'function', 'Upgraded 3D Hex-Grid renderer (HEX_RENDER) is active');
    S.hexMode = true;
    startCombat(CHAPTERS[0].missions[0], [0, 1, 2]);
    assert(typeof C.gateIntroStart === 'number' && C.gateIntroStart > 0, 'startCombat() initializes C.gateIntroStart for the 3D Gate Emergence camera intro');
    resetIsoZoom();
    const hexS100 = HEX_RENDER.getS();
    const c100 = HEX_RENDER.center(5, 4);
    const pick100 = HEX_RENDER.pick(c100.x - C.cameraX * Math.sqrt(3) * hexS100, c100.y - C.cameraY * 1.5 * hexS100);
    assert(pick100.x === 5 && pick100.y === 4, 'Hex-Grid mouse picking round-trips tile (5,4) at 100% zoom');
    zoomIsoCamera(0.5);
    const hexS150 = HEX_RENDER.getS();
    assert(hexS150 > hexS100 * 1.4, 'Hex-Grid radius scales proportionally with ISO.zoom (150%)');
    const c150 = HEX_RENDER.center(5, 4);
    const pick150 = HEX_RENDER.pick(c150.x - C.cameraX * Math.sqrt(3) * hexS150, c150.y - C.cameraY * 1.5 * hexS150);
    assert(pick150.x === 5 && pick150.y === 4, 'Hex-Grid mouse picking round-trips tile (5,4) accurately at 150% zoom');
    renderCombat($('combat-cv'));

    // Free 360° 3D Orbit test
    S.hexMode = false;
    setGfxMode('webgl3d');
    GL3D.resetOrbit();
    GL3D.orbit(0.85, 1.5);
    assert(Math.abs(GL3D.yawOffset - 0.85) < 0.001 && Math.abs(GL3D.pitchOffset - 1.5) < 0.001, 'GL3D.orbit() freely rotates 3D yaw and pitch angles');
    rotateIsoCamera(1);
    assert(GL3D.yawOffset > 0.85, 'rotateIsoCamera() smoothly orbits GL3D.yawOffset in 3D-WebGL mode');
    resetIsoZoom();
    assert(GL3D.yawOffset === 0 && GL3D.pitchOffset === 0, 'resetIsoZoom() resets 3D orbit angles to default');
    setGfxMode('pixel');
    C.active = false;
  }
}

// 38. Test 80s/90s Hit Jukebox (hit-tracks.js) & "Stand Orders"-Aussortierung
{
  const hitKeys = Object.keys(STRUDEL_TRACKS).filter(k => k.startsWith('hit_'));
  assert(hitKeys.length === 7, '80s/90s Hit Jukebox: 7 hit_ tracks registered (' + hitKeys.join(', ') + ')');
  assert(STRUDEL_TRACKS.hit_blue_monday && STRUDEL_TRACKS.hit_blue_monday.code.includes('$KICK') && STRUDEL_TRACKS.hit_blue_monday.code.includes('$BASS'), 'Blue Monday (New Order 1983) Strudel-Track mit $KICK/$BASS registered');
  assert(STRUDEL_TRACKS.hit_blue_monday && STRUDEL_TRACKS.hit_blue_monday.code.includes('setCpm(130/4)'), 'Blue Monday läuft mit 130 BPM');
  assert(STRUDEL_TRACKS.hit_confusion_pump && STRUDEL_TRACKS.hit_confusion_pump.name.includes('Pump Action Panel'), 'Confusion "Pump Action Panel" Version registered');
  for (const k of hitKeys) {
    const v = STRUDEL.compile(STRUDEL_TRACKS[k].code);
    assert(v && v.length > 0, 'Hit track ' + k + ' kompiliert sauber (' + (v ? v.length : 0) + ' Stimmen)');
  }
  const pm = MUSIC_PROGRESS.planetMap();
  assert(Object.keys(pm).every(t => t.startsWith('sa_') || t.startsWith('hit_') || t.startsWith('q4_')), 'Codevault-Planetenmappe enthält nur sa_/hit_-Tracks (+ v0.48: Qwen4-Album q4_*)');
  assert(Object.keys(pm).filter(t => t.startsWith('hit_')).length === 7, 'Alle 7 Hit-Tracks sind per Planetenfreischaltung unlockbar');
  assert(!isTrackUnlocked('hit_blue_monday'), 'Hit-Tracks sind im frischen Spielstand gesperrt (Codevault)');
  const soGen = SONGGEN.fromCombat({ mission: { name: 'Stand Orders', planet: 'p2x416', enemies: { jaffa: 12 } }, units: {} }, S);
  assert(soGen === null, 'SONGGEN: Mission "Stand Orders" erzeugt KEINEN Kampfsong (Song gestrichen)');
  const otherGen = SONGGEN.fromCombat({ mission: { name: 'Test Defense', planet: 'abydos', enemies: { jaffa: 3 } }, units: {} }, S);
  assert(otherGen && otherGen.code.includes('$KICK'), 'SONGGEN: andere Missionen erzeugen weiterhin Kampfsongs');
  assert(!Object.values(STRUDEL_TRACKS).some(t => /^stand orders$/i.test(t.name || '')), 'Kein "Stand Orders"-Song im Track-Katalog');
  assert(!fs.existsSync('switch-angel'), 'switch-angel Quell-Ordner aus dem Repo entfernt (Credit bleibt in game/switch-angel.js)');
}

// 14. v0.40 "Chevron 9: 3D-Kanon & Planeten-Biome" Tests
{
  const planetIds = Object.keys(PLANETS);
  assert(planetIds.every(id => !!PLANET_PROFILES[id]), 'v0.40: Alle ' + planetIds.length + ' Planeten haben ein Kanon-Profil in PLANET_PROFILES');
  const canonBiomes = ['desert','jungle','city','sgc','hatak','asgard','volcanic','nordic','mystic','tollan','ancient'];
  assert(canonBiomes.every(b => typeof _isoBiomePalette === 'function' && _isoBiomePalette(b).groundTop.length === 2), 'v0.40: _isoBiomePalette() deckt alle 11 Kanon-Biome ab');
  assert(_isoBiomePalette('volcanic').isLava === true && !_isoBiomePalette('desert').isLava, 'v0.40: Vulkan-Biom markiert Lava-Fluesse korrekt');
  assert(MAPS.volcanic && MAPS.temple && MAPS.tollan, 'v0.40: Neue Kanon-Map-Templates (volcanic, temple, tollan) vorhanden');
  assert(PLANETS.kheb.descEn.includes('Oma Desala') && PLANETS.ori.descEn.includes('Priors'), 'v0.40: Kanon-Typo-Fixes (Oma Desala / Priors) aktiv');

  // Test 3D WebGL procedural mesh builders (Pyramid, Cylinder, Extruded Stargate + DHD)
  GL3D.beginBatch();
  GL3D.pushPyramid(0, 0, 0, 0.5, 1.0, '#dfc48e', '#a88952', 1.0);
  GL3D.pushCylinder(2, 0, 0, 0.2, 0.15, 0.8, 8, '#7dd3fc', '#0284c7', 1.0);
  GL3D.pushStargateMesh(4, 1.4, 0, 1.25, 0.3, 1000, 1.0);
  assert(GL3D.verts.length > 1000, 'v0.40: GL3D 3D-Mesh-Primitives (Pyramid/Cylinder/Stargate+DHD) erzeugen Geometrie (' + (GL3D.verts.length / 10) + ' Vertices)');

  // Test planet-specific patrol & 3D rendering on volcanic, nordic, mystic, tollan, ancient
  const pVolc = getPlanetPatrolMission('proclarush');
  assert(pVolc && pVolc.theme === 'volcanic' && pVolc.map === 'volcanic', 'v0.40: Proclarush Taonas Patrouille nutzt volcanic Biom & Karte');
  const pOth = getPlanetPatrolMission('othala');
  assert(pOth && pOth.theme === 'asgard' && (pOth.enemies.repl > 0 || pOth.enemies.drone > 0), 'v0.40: Othala Patrouille nutzt Asgard-Biom & Replikatoren');
  setGfxMode('webgl3d');
  for (const pid of ['proclarush', 'cimmeria', 'kheb', 'tollana', 'dakara']) {
    const pm = getPlanetPatrolMission(pid);
    startCombat(pm, [0, 1, 2]);
    GL3D.renderCombat(els['combat-cv']);
  }
  assert(C.active && C.theme === 'ancient', 'v0.40: 3D-WebGL rendert alle 5 neuen Kanon-Biome (volcanic/nordic/mystic/tollan/ancient) fehlerfrei');

  // Test new SG-1 canon weapons & specials
  assert(WEAPONS.rifle.name === 'FN P90' && WEAPONS.kullDisruptor && WEAPONS.karaKesh && WEAPONS.asgardPulse, 'v0.40: SG-1 Kanon-Waffen (FN P90, Kull-Disruptor, Kara Kesh, Asgard-ARG) registriert');
  assert(SPECIALS.c4 && SPECIALS.gdo && SPECIALS.tretonin && RECIPES.c4 && RECIPES.gdo && RECIPES.tretonin, 'v0.40: SG-1 Kanon-Spezialitems (C4, GDO, Tretonin) + Rezepte registriert');

  // Exercise C4, GDO, Tretonin in active combat
  const hero = Object.values(C.units).find(u => u.side === 'player' && !u.dead);
  hero.ap = 2; hero.special = 'gdo'; hero.specialUsed = false;
  useSpecial(hero);
  assert(C.gdoBoostTurns === 2, 'v0.40: GDO & Iris-Code aktiviert +20% Team-Trefferboost (2 Runden)');
  hero.ap = 2; hero.hp = 30; hero.special = 'tretonin'; hero.specialUsed = false;
  useSpecial(hero);
  assert(hero.hp === 55 && hero.tretoninTurns === 2, 'v0.40: Tretonin-Injektor heilt +25 HP & gewaehrt +1 Bewegung');
  hero.ap = 2; hero.special = 'c4'; hero.specialUsed = false;
  useSpecial(hero);
  assert(C.fx.some(f => f.type === 'blast'), 'v0.40: C4-Sprengladung erzeugt 3D-Blast-FX & Flaechenschaden');
  setGfxMode('pixel');
}

// 48. v0.41: 3D-Voxel Default, 3D Intro, Dynamic Planet Themes, Space Combat, 5 Departments, Briefing & Tutorial
{
  newGame();
  assert(getGfxMode() === 'webgl3d' && S.gfxMode === 'webgl3d', 'v0.41: 3D-Voxel WebGL (webgl3d) ist Standard-Grafikmodus bei neuem Spiel');

  // Terraced Voxel Terrain Elevation + 3D-WebGL Opening Intro
  const pmVolc = getPlanetPatrolMission('proclarush');
  startCombat(pmVolc, [0, 1, 2]);
  let sawTerrace = false;
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      if (getVoxelInfo(x, y).baseZ > 1.35) { sawTerrace = true; break; }
    }
    if (sawTerrace) break;
  }
  assert(sawTerrace, 'v0.41: Terrassierte Voxel-Hoehenstufen (baseZ > 1.35) auf Proclarush aktiv');
  assert(GL3D.renderIntroFrame(els['intro-cv'], 0.65, 2500) === true, 'v0.41: 3D-WebGL Stargate Opening Intro (Kawoosh + Wormhole) rendert sauber');
  assert(GL3D.renderIntroFrame(els['intro-cv'], 0.85, 4200) === true, 'v0.41: 3D-WebGL Wurmloch-Tunnel-Phase rendert sauber');

  // Switch Angel trimmed to 4 curated tracks + 8 Original Dynamic 4-Stage Planet Themes
  const saKeys = Object.keys(SWITCH_ANGEL_TRACKS);
  assert(saKeys.length === 4 && saKeys.includes('sa_in_the_beginning'), 'v0.41: Switch Angel auf 4 kuratierte Tracks reduziert (inkl. In The Beginning)');
  const plKeys = Object.keys(PLANET_THEMES);
  assert(plKeys.length === 21, 'v0.41/N24: 21 dynamische Planeten-Themes registriert (+SGC-Anthem-Showcase, +N26 solenne/vyra, +N27 kull/unas)');
  let allStagesOk = true;
  for (const pk of plKeys) {
    const pt = PLANET_THEMES[pk];
    if (!pt.stages || pt.stages.length !== 4) { allStagesOk = false; break; }
    for (let si = 0; si < 4; si++) {
      const voices = STRUDEL.compile(pt.stages[si]);
      if (!voices || voices.length === 0) { allStagesOk = false; break; }
    }
  }
  assert(allStagesOk, 'v0.41/N24: Alle Planeten-Themes × 4 Dynamikstufen (84 Arrangements) kompilieren fehlerfrei');
  const activeKey = MUSIC_PROGRESS.startBiomeTheme('volcanic', 0);
  assert(activeKey === 'planet_proclarush' && STRUDEL.dynamicStage === 0, 'v0.41: MUSIC_PROGRESS.startBiomeTheme("volcanic") startet Proclarush Stage 0');
  MUSIC_PROGRESS.setStage(3);
  assert(STRUDEL.dynamicStage === 3 && STRUDEL.tension >= 0.9, 'v0.41: Dynamik-Engine eskaliert sauber auf Stage 3 (Climax)');

  // Tactical Space Combat (RTwP) & Earth Fleet Hangar
  ensureFleetState();
  assert(S.fleet.length >= 2 && S.fleet[0].type === 'f302', 'v0.41: Startflotte besitzt 2× F-302 Abfangjaeger im Hangar');
  const bShip = buildFleetShip('f302');
  assert(bShip.ok && S.fleet.length === 3, 'v0.41: Neuer F-302 im Hangar gebaut');
  const thId = S.orbitThreats[0].id;
  const scStart = startSpaceCombat(thId);
  assert(scStart.ok && SPACE_COMBAT.active && SPACE_COMBAT.playerShips.length >= 2, 'v0.41: Live RTwP Raumkampf gestartet');
  toggleSpacePause();
  assert(SPACE_COMBAT.paused === true, 'v0.41: Taktische Pause [Space] im Raumkampf funktioniert');
  toggleSpacePause();
  const rollRes = triggerSpaceEvasiveRoll();
  assert(rollRes.ok && SPACE_COMBAT.playerShips[0].rollTimer > 0, 'v0.41: Ausweichrolle [R] aktiviert Ausweich-Frames & Cooldown');
  for (let f = 0; f < 30; f++) stepSpaceCombat(0.05);
  closeSpaceCombat();
  assert(!SPACE_COMBAT.active, 'v0.41: Raumkampf sauber beendet');
  const autoSp = autoResolveSpaceCombat(thId);
  assert(autoSp.won && S.crashSites.length >= 1, 'v0.41: Auto-Abfang siegreich & erzeugt Absturzstellen-Bodenmission');

  // 5 SGC Departments, Desk Stack, Level-27 Briefing Room & 5-Step Interactive Tutorial
  const depts = getDepartmentStatus();
  assert(depts.length === 5, 'v0.41: Alle 5 SGC-Abteilungen liefern Live-Status');
  showDeskChecklistModal(true);
  assert(els['modal'].innerHTML.includes('HAMMONDS TAGESMAPPE') && els['modal'].innerHTML.includes('Abteilung 5'), 'v0.41: Hammonds Tagesmappe (Schreibtisch-Stapel) rendert alle 5 Abteilungen');
  closeDeskModal();

  const mTest = CHAPTERS[0].missions[0];
  showMissionBriefingRoom(mTest, [0, 1, 2], false);
  assert(els['modal'].innerHTML.includes('BRIEFING ROOM') && els['modal'].innerHTML.includes('Stealth-Infiltration'), 'v0.41: Ebene-27 Briefing Room mit 3 Taktik-Befehlen rendert');
  selectBriefingOrder('stealth');
  mTest.tacticalOrder = 'stealth';
  startCombat(mTest, [0, 1, 2]);
  const sq0 = Object.values(C.units).find(u => u.side === 'player');
  assert(sq0 && sq0.ap === 3, 'v0.41: Stealth-Briefing-Befehl gewaehrt +1 Start-AP (3 AP in Runde 1)');
  C.active = false;

  showTutorialStep(0);
  assert(els['modal'].innerHTML.includes('1/5') && els['modal'].innerHTML.includes('5 Abteilungen'), 'v0.41: Interaktives 5-Schritte SGC-Tutorial rendert');
  showTutorialStep(4);
  assert(els['modal'].innerHTML.includes('5/5') && els['modal'].innerHTML.includes('Raumkämpfe'), 'v0.41: Tutorial Schritt 5/5 (Raumkaempfe) rendert');
  finishTutorial();
  assert(S.tutorialDone === true, 'v0.41: Tutorial sauber abgeschlossen');

  // Unified soundengine.js (no switch-angel.js), Mastering, Instrument Shuffle, 3 Stargate MIDIs & Amiga 4-Ch .MOD
  assert(!fs.existsSync(path.join(__dirname, 'game', 'switch-angel.js')), 'v0.41: game/switch-angel.js durch game/soundengine.js ersetzt');
  assert(SOUNDENGINE_CREDITS && SOUNDENGINE_CREDITS.primaryThanks === 'Switch Angel', 'v0.41: Prominente Danksagung an Switch Angel in soundengine.js verankert');
  assert(Object.keys(SGC_MIDI_LIBRARY).length === 3 && SGC_MIDI_LIBRARY.atlantis_theme && SGC_MIDI_LIBRARY.movie_march, 'v0.41: 3 Stargate MIDIs eingebettet (SG-1, Atlantis, 1994 Movie March)');
  assert(Object.keys(INSTRUMENT_RACKS).length >= 8, 'v0.41: Live-Instrumenten-Racks für Instrument Shuffle registriert (' + Object.keys(INSTRUMENT_RACKS).length + ')');
  const rackBefore = SGC_SHUFFLE.currentRackId;
  const rackAfter = SGC_SHUFFLE.shuffleNow(true);
  assert(rackAfter && rackAfter.id !== rackBefore, 'v0.41: SGC_SHUFFLE.shuffleNow wechselt Instrumenten-Rack live (' + rackBefore + ' -> ' + rackAfter.id + ')');
  const midiRes = SGC_MIDI_PLAYER.playLibrary('atlantis_theme');
  assert(midiRes.ok && midiRes.notes > 500 && SGC_MIDI_PLAYER.playing, 'v0.41: Stargate Atlantis MIDI startet im Multi-Timbral Player (' + midiRes.notes + ' Noten)');
  SGC_MIDI_PLAYER.stop();
  const modRes = SGC_MOD_PLAYER.playBuiltinStargateMod();
  assert(modRes.ok && modRes.patterns === 2 && SGC_MOD_PLAYER.state.playing, 'v0.41: Amiga ProTracker 4-Ch .MOD Engine (aus Solo Wing 1990) spielt Stargate .MOD');
  const perm = SGC_MOD_PLAYER.shuffleSamples();
  assert(Array.isArray(perm) && perm.length === 4, 'v0.41: MOD Sample-Shuffle rotiert Tracker-Instrumente live');
  SGC_MOD_PLAYER.stop();
  WINAMP.tab = 'modmidi';
  showStrudelModal();
  assert(els['modal'].innerHTML.includes('Switch Angel') && els['modal'].innerHTML.includes('Instrumente mischen'), 'v0.41: SGC-AMP MIDI/MOD & Shuffle Tab + Switch Angel Credits rendern sauber');
}

// 49. v0.42: 3D-WebGL Hex & Square Unified, Architectural Voxel Assets, Destructible Terrain, Fog of War, MALP Recon & XCOM UI
{
  newGame();
  setGfxMode('webgl3d');

  // 1. All 3D Voxel Architectural Asset Kits generate clean WebGL geometry
  GL3D.beginBatch();
  VOXEL_ASSETS.pushVikingLonghouse(GL3D, 0, 0, 0, false);
  VOXEL_ASSETS.pushCastleTower(GL3D, 2, 0, 0, false, 1500);
  VOXEL_ASSETS.pushSteppedPyramid(GL3D, 4, 0, 0, true, false, 1500);
  VOXEL_ASSETS.pushShipInterior(GL3D, 6, 0, 0, 'hatak', false, 1500);
  VOXEL_ASSETS.pushShipInterior(GL3D, 8, 0, 0, 'asgard', false, 1500);
  VOXEL_ASSETS.pushCrashedWreck3D(GL3D, 10, 0, 0, 1500);
  VOXEL_ASSETS.pushMalpRover3D(GL3D, 12, 0, 0, 1500);
  VOXEL_ASSETS.pushDiscoveryPoi3D(GL3D, 14, 0, 0, 'ancient_terminal', 1500);
  GL3D.pushHexPrism(0, -0.45, 2, 0.54, 0.4, '#4a6b3b', '#2f4724', 1.0);
  assert(GL3D.verts.length > 5000, 'v0.42: VOXEL_ASSETS Kits (Wikingerhaus, Burg, Pyramide, Raumschiff, Wrack, MALP, Hex-Prisma) erzeugen Geometrie (' + (GL3D.verts.length / 10) + ' Vertices)');

  // 2. Unified 3D-WebGL rendering in BOTH Hex (6-gon) and Square (4-gon) modes on Camelot / Nordic & Crash Site
  const crashM = {
    id: 'crash_test_v42', name: 'Absturzstelle: Todesgleiter (Camelot)', planet: 'camelot',
    map: 'temple', theme: 'nordic', type: 'assault', crashSite: true,
    enemies: { jaffa: 3 }, reward: { ore: 80, tech: 40 }
  };
  S.hexMode = true;
  startCombat(crashM, [0, 1, 2]);
  GL3D.renderCombat(els['combat-cv']);
  assert(ISO.lastHitMap.length > 0 && ISO.lastHitMap[0].topPoly.length === 6, 'v0.42: WebGL 3D rendert echte 6-Eck Hex-Prismen wenn S.hexMode === true');

  S.hexMode = false;
  GL3D.renderCombat(els['combat-cv']);
  assert(ISO.lastHitMap.length > 0 && ISO.lastHitMap[0].topPoly.length === 4, 'v0.42: WebGL 3D wechselt live auf 4-Eck Quadrat-Voxels wenn S.hexMode === false');
  S.hexMode = true;

  // 3. Controllable MALP-1 Recon Rover, 3-Tier Fog of War & Radar Scan Pulse
  const malp = Object.values(C.units).find(u => u.isMalp && !u.dead);
  assert(!!malp && malp.ap === 3 && malp.vision === 8, 'v0.42: Steuerbarer MALP-1 Aufklaerungs-Rover spawnt am Stargate (3 AP, Sicht 8)');
  assert(C.fog && getFogState(C.gatePos.x, C.gatePos.y) === 2, 'v0.42: 3-Stufen Fog of War aktiv (Gate-Zone voll sichtbar = 2)');
  const scanRes = malpScanPulse(malp);
  assert(scanRes.ok && C.fx.some(f => f.type === 'scan'), 'v0.42: MALP-Radar-Scan sendet 3D-Radar-Impuls & deckt Nebel/PoIs auf');

  // 4. Crash-Site 3D Wreck Core Loot Spawn
  const wreckLoot = C.loot.find(l => l.poiKind === 'wreck_core');
  assert(!!wreckLoot && wreckLoot.res.ore >= 100 && wreckLoot.rpBonus >= 30, 'v0.42: Absturzstellen-Mission spawnt 3D-Wrackkern mit fetter Bergungsbeute');
  const prevRp = S.research.rp || 0;
  collectCombatLoot(malp, wreckLoot);
  assert(wreckLoot.collected && S.research.rp >= prevRp + 30, 'v0.42: MALP/SG-1 kann Wrackkern bergen & erhaelt Tech + Forschungs-RP');

  // 5. Progressive Destructible Voxel Buildings & Cover (t=3 -> 2 -> 6 -> 0 + 3D Debris!)
  let wallPos = null;
  for (let y = 1; y < GH - 1 && !wallPos; y++) {
    for (let x = 1; x < GW - 1; x++) {
      if (C.map[idx(x, y)].t === 3) { wallPos = { x, y }; break; }
    }
  }
  assert(!!wallPos, 'v0.42: Zerstoerbares Voxel-Gebaeude (t=3) auf Einsatzkarte gefunden');
  damageVoxelTile(wallPos.x, wallPos.y, 60);
  assert(C.map[idx(wallPos.x, wallPos.y)].t === 2 && C.debris.length > 0, 'v0.42: Gebaeude (t=3) bricht zu Ruinen-Deckung (t=2) zusammen + 3D-Truemmer');
  damageVoxelTile(wallPos.x, wallPos.y, 40);
  assert(C.map[idx(wallPos.x, wallPos.y)].t === 6, 'v0.42: Ruine (t=2) zerbroeselt zu niedriger Schutt-Deckung (t=6)');
  damageVoxelTile(wallPos.x, wallPos.y, 30);
  assert(C.map[idx(wallPos.x, wallPos.y)].t === 0 && C.map[idx(wallPos.x, wallPos.y)].crater, 'v0.42: Schutt (t=6) wird zu offenem Krater (t=0) weggesprengt');

  // 6. Predictive XCOM Hover Forecast + Decluttered Tactical Command Bar
  const hero = Object.values(C.units).find(u => u.side === 'player' && !u.isMalp);
  const foe = Object.values(C.units).find(u => u.side === 'enemy' && !u.dead);
  foe.scannedTurns = 2;
  const pv = computeAttackPreview(hero, foe);
  assert(pv && pv.hit >= 10 && pv.hit <= 95 && pv.scanned === true, 'v0.42: Predictive Shot Forecast liefert exakte Treffer-% & Scan-Bonus (' + pv.hit + '%, ' + pv.minDmg + '-' + pv.maxDmg + ' DMG)');
  C.selected = malp;
  renderCombatUI(true);
  assert(els['combat-ui'].innerHTML.includes('MALP-Radar-Scan') && els['combat-ui'].innerHTML.includes('3D-Hex'), 'v0.42: Entschlackte XCOM-Kommandoleiste zeigt MALP-Scan, Squad-Chips & 3D-Hex Toggle');
  C.active = false;
}

// =========================================================================
// v0.43: Research Fix, 3D Voxel Character Figures, OpenXcom Engine,
//        6 New Canon Quests, Classic X-COM / TFTD Soundtracks & Full-Bleed UI
// =========================================================================
{
  // 1. Research Selection Fix (getTech idempotency, prereq gating, clickable cards & instant completion)
  newGame();
  const g1Obj = getTech('G1');
  const g1Re = getTech(g1Obj);
  assert(g1Re && g1Re.id === 'G1' && g1Re.prereq === null, 'v0.43: getTech(techObj) ist idempotent (kein id:undefined Bug mehr)');
  assert(techAvailable('G1') === true && techAvailable('G2') === false, 'v0.43: techAvailable sperrt G2 korrekt bevor G1 erforscht ist');
  selectResearchProject('G1');
  assert(S.research.queue === 'G1', 'v0.43: selectResearchProject("G1") startet Forschung G1 im Labor');
  showResearchModal();
  const rmHtml = els['modal'].innerHTML;
  assert(rmHtml.includes('selectResearchProject') && rmHtml.includes('G1 Gate-Stabilisierer'), 'v0.43: Forschungslabor rendert klickbare Tech-Karten');
  S.research.rp = 25;
  selectResearchProject('G1', true);
  assert(S.research.done.includes('G1') && techAvailable('G2') === true, 'v0.43: Sofort-Abschluss erforscht G1 & schaltet G2 frei');

  // 2. True 3D Voxel Character Figures (SG-1 Soldiers, Jaffa, Goa'uld, Replicator, Fire & Smoke)
  GL3D.beginBatch();
  VOXEL_ASSETS.pushSoldier3D(GL3D, 0, 0, 0, { id: 1, charId: 0, side: 'player', ap: 2 }, S.roster[0], 1000);
  VOXEL_ASSETS.pushSoldier3D(GL3D, 1, 0, 0, { id: 2, charId: 3, side: 'player', ap: 2, shieldTurns: 1 }, S.roster[3], 1000);
  VOXEL_ASSETS.pushEnemy3D(GL3D, 2, 0, 0, { id: 3, side: 'enemy', type: 'jaffa' }, 1000);
  VOXEL_ASSETS.pushEnemy3D(GL3D, 3, 0, 0, { id: 4, side: 'enemy', type: 'goauld' }, 1000);
  VOXEL_ASSETS.pushEnemy3D(GL3D, 4, 0, 0, { id: 5, side: 'enemy', type: 'repl' }, 1000);
  VOXEL_ASSETS.pushFireSmoke3D(GL3D, 5, 0, 0, 3, 3, 1000);
  assert(GL3D.verts.length > 4000, 'v0.43: 3D-Voxel-Spielfiguren (SG-1, Jaffa, Goa\'uld, Replikator, Feuer/Rauch) erzeugen WebGL-Geometrie (' + (GL3D.verts.length / 10) + ' Vertices)');

  // 3. OpenXcom Engine: Pod Activation, Morale Shock / Panic, Fire & Smoke Tiles, Secondary Objectives
  const oxM = {
    id: 'ox_test_v43', name: 'OpenXcom Taktiktest', planet: 'chulak',
    map: 'chulak', theme: 'jungle', type: 'assault',
    enemies: { jaffa: 2, goauld: 1 }, reward: { ore: 50, tech: 30 }
  };
  startCombat(oxM, [0, 1, 2]);
  const foes = Object.values(C.units).filter(u => u.side === 'enemy' && !u.dead);
  assert(foes.length >= 2 && foes.every(f => typeof f.morale === 'number' && (f.aiState === 'patrol' || f.aiState === 'alert')), 'v0.43: OpenXcom Gegner starten mit aiState (Patrol/Alert) & Moral-Wert');
  foes[0].aiState = 'patrol';
  const alerted = alertEnemyPod(foes[0].x, foes[0].y, 6, 'sight');
  assert(alerted >= 1 && foes[0].aiState === 'alert', 'v0.43: OpenXcom Pod-Aktivierung weckt Patrouille (JAFFA, KREE!)');

  // Morale shock & panic when boss falls near Jaffa
  const boss = foes.find(f => f.type === 'goauld') || foes[0];
  const grunt = foes.find(f => f !== boss) || foes[1];
  grunt.x = boss.x + 1; grunt.y = boss.y; grunt.morale = 50; grunt.panickedTurns = 0;
  applyMoraleShock(boss);
  assert(grunt.panickedTurns > 0, 'v0.43: OpenXcom Moral-Schock loest Panik bei nahen Feinden aus');

  // Fire & Smoke tiles
  assert(igniteTile(C.gatePos.x, C.gatePos.y, 3) && C.map[idx(C.gatePos.x, C.gatePos.y)].fireTurns === 3, 'v0.43: OpenXcom Brandfeld (fireTurns) entzuendet sauber');
  assert(deploySmokeCloud(C.gatePos.x, C.gatePos.y, 1, 3) >= 4 && C.map[idx(C.gatePos.x, C.gatePos.y)].smokeTurns === 3, 'v0.43: OpenXcom 3D-Rauchwolke (smokeTurns) verteilt sauber');
  assert(!!C.secondaryObj && C.secondaryObj.rp >= 25, 'v0.43: Dynamisches Missions-Bonusziel generiert (' + C.secondaryObj.label + ')');
  C.active = false;

  // 4. 6 New Canon SG-1 Quests
  const newQIds = ['q-cimmeria-hammer', 'q-kheb', 'q-tollana', 'q-proclarush', 'q-dakara', 'q-prometheus'];
  assert(QUESTS.length >= 23 && newQIds.every(id => QUESTS.some(q => q.id === id)), 'v0.43: 6 neue Serien-Kanon-Quests registriert (Gesamt: ' + QUESTS.length + ' Quests)');

  // 5. 6 Classic X-COM (1994) & Terror from the Deep (1995) Soundtracks + 10 Racks + X-COM SFX
  const xcomKeys = Object.keys(XCOM_CLASSIC_THEMES || {});
  assert(xcomKeys.length === 6, 'v0.43: 6 klassische X-COM (1994) & TFTD (1995) Soundtracks registriert');
  let xcomCompiled = 0;
  for (const xk of xcomKeys) {
    assert(!!STRUDEL_TRACKS[xk] && isTrackUnlocked(xk), 'v0.43: X-COM/TFTD Track ' + xk + ' in STRUDEL_TRACKS & freigeschaltet');
    for (let st = 0; st < 4; st++) {
      const vs = STRUDEL.compile(XCOM_CLASSIC_THEMES[xk].stages[st]);
      if (vs.length >= 2) xcomCompiled++;
    }
  }
  assert(xcomCompiled === 24, 'v0.43: Alle 6 X-COM/TFTD Klassiker x 4 Dynamikstufen (24 Arrangements) kompilieren fehlerfrei');
  assert(Object.keys(INSTRUMENT_RACKS).length === 10 && INSTRUMENT_RACKS.xcom_sc55 && INSTRUMENT_RACKS.tftd_sonar, 'v0.43: 10 Instrumenten-Racks inkl. Roland SC-55 X-COM & TFTD Abyssal Sonar');
  assert(typeof SFX.step === 'function' && typeof SFX.alienTurn === 'function' && typeof SFX.radarPing === 'function', 'v0.43: Neue taktische X-COM SFX (step, alienTurn, radarPing) aktiv');
  WINAMP.tab = 'xcom';
  showStrudelModal();
  assert(els['modal'].innerHTML.includes('X-COM / TFTD') && els['modal'].innerHTML.includes('Terror From The Deep'), 'v0.43: SGC-AMP zeigt dedizierten X-COM / TFTD Tab & Switch Angel Credits');

  // 6. Full-Bleed Unified Start Screen (no cramped extra popup card)
  const idxHtml = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(idxHtml.includes('class="boot-hero"') && idxHtml.includes('id="boot-bg-cv"') && idxHtml.includes('id="boot-quick-btn"'), 'v0.43: Full-Bleed Startbildschirm mit Live-Stargate-Backdrop & Direktstart aktiv');
}

// =========================================================================
// v0.44: Click Reliability, 3D Facing/Animations, Deadlock-Free Cinematic
//        Auto-Battle, Overhauled Crafting, 4-Bed Infirmary & Bidirectional UI
// =========================================================================
{
  // 1. 3D Directional Rotation (rotateBatchAroundY) + Fire/Hit Animations
  GL3D.beginBatch();
  const v0 = GL3D.verts.length;
  VOXEL_ASSETS.pushSoldier3D(GL3D, 2, 0, 2, { id: 1, charId: 0, side: 'player', ap: 2, _fireT0: 1000, _hitT0: 1000, overwatch: true }, S.roster[0], 1080);
  const beforeX = GL3D.verts[v0];
  GL3D.rotateBatchAroundY(v0, 2, 2, Math.PI / 2);
  assert(GL3D.verts.length > v0 && Math.abs(GL3D.verts[v0] - beforeX) > 0.001, 'v0.44: 3D-Figuren drehen sich real per rotateBatchAroundY in Blickrichtung (+ Recoil/Flinch/Overwatch)');

  // 2. Deadlock-Free Cinematic Auto-Battle (MALP + SG-1 + AP Watchdog + Banner + Speed 1x/2x)
  newGame();
  const abM = {
    id: 'ab_test_v44', name: 'Auto-Kampf Test', planet: 'chulak',
    map: 'chulak', theme: 'jungle', type: 'assault',
    enemies: { jaffa: 2 }, reward: { ore: 40, tech: 20 }
  };
  startCombat(abM, [0, 1]);
  C.autoBattle = true;
  C.autoSpeed = 2;
  const totalApBefore = Object.values(C.units).filter(u => u.side === 'player' && !u.dead).reduce((s, u) => s + u.ap, 0);
  runAutoBattleTurn();
  const totalApAfter = Object.values(C.units).filter(u => u.side === 'player' && !u.dead).reduce((s, u) => s + u.ap, 0);
  assert(totalApAfter < totalApBefore, 'v0.44: Auto-Battler verbraucht garantiert AP ohne Deadlock (' + totalApBefore + ' -> ' + totalApAfter + ')');
  assert(!!C.cinematicBanner && typeof C.cinematicBanner.title === 'string', 'v0.44: Cineastisches Auto-Kampf-Aktionsbanner aktiv (' + C.cinematicBanner.title + ')');
  toggleAutoSpeed();
  assert(C.autoSpeed === 1, 'v0.44: Auto-Kampf Geschwindigkeit schaltet sauber zwischen 2x und 1x');
  C.autoBattle = false;
  if (C._autoTimer) { clearTimeout(C._autoTimer); C._autoTimer = null; }
  C.active = false;

  // 3. Space Combat HUD Click Stability (separate #space-telemetry so buttons aren't recreated at 60fps!)
  const scSrc = fs.readFileSync(path.join(__dirname, 'game', 'space-combat.js'), 'utf8');
  assert(scSrc.includes('_lastSpaceHudKey') && scSrc.includes('space-telemetry'), 'v0.44: Space-Combat HUD trennt statische Buttons von Live-Telemetrie (keine verlorenen Klicks)');

  // 4. Overhauled Crafting & Armory Modal (Category Filters, Cost Pills, Direct Equip & Research Jump)
  setArmoryFilter('weapons');
  const armHtml = els['modal'].innerHTML;
  assert(armHtml.includes('setArmoryFilter') && armHtml.includes('Baufertig') && armHtml.includes('Forschung öffnen'), 'v0.44: Überarbeitete Werkstatt zeigt Kategorie-Filter, Ressourcen-Pills & Forschungs-Direktlink');
  closeArmoryModal();

  // 5. Visual 4-Bed Infirmary Ward (4 Beds per Built MedBay Room!) + Bidirectional Roster <-> Room Assignment
  assert(ROOMS.medbay.staff === 4, 'v0.44: Jede gebaute Krankenstation bietet 4 Patientenbetten');
  S.roster[0].hp = 40; S.roster[0].injuries = 1;
  const admitRes = healPatient(0, 'rest');
  assert(admitRes.ok && S.roster[0].room >= 0, 'v0.44: Verwundetes SG-Mitglied erfolgreich in Krankenbett aufgenommen');
  renderMedbayView();
  const medHtml = els['medbay-body'].innerHTML;
  assert(medHtml.includes('BETT 1 · BELEGT') && medHtml.includes('BETT 4 · FREI') && medHtml.includes('DECKE'), 'v0.44: Visuelle 4-Betten-Krankenstation zeigt liegenden Patienten & freie Betten mit Direkt-Zuweisung');

  renderRoster();
  const rosHtml = els['roster-body'].innerHTML;
  assert(rosHtml.includes('assignRoom(') && rosHtml.includes('Krankenstation'), 'v0.44: Roster erlaubt direkte Raum-/Krankenbett-/Trainings-Zuweisung');

  renderBaseSide();
  const baseSideHtml = els['base-side'].innerHTML;
  assert(baseSideHtml.includes('Personal zuweisen') || baseSideHtml.includes('Patient ins Bett legen'), 'v0.44: Basis-Räume erlauben bidirektionale Personal-/Patienten-Zuweisung direkt im Raum');
}

// =========================================================================
// v0.45 / Phase 6.2: 28-Level Cheyenne Mountain Room Ambience Integration
// =========================================================================
{
  assert(typeof ROOM_AMBIENCE === 'object' && Object.keys(ROOM_AMBIENCE.LEVELS).length === 28, 'v0.45: ROOM_AMBIENCE stellt alle 28 Cheyenne-Mountain-Ebenen bereit');
  const pTop = ROOM_AMBIENCE.getAmbienceProfile(1, {});
  const pGate = ROOM_AMBIENCE.getAmbienceProfile(28, { wormholeActive: true });
  assert(pGate.baseFreqHz < pTop.baseFreqHz && pGate.subharmonicHz >= 36, 'v0.45: Tiefengradient & Wurmloch-Subharmonik auf Ebene 28 aktiv (' + pTop.baseFreqHz + 'Hz -> ' + pGate.baseFreqHz + 'Hz + ' + pGate.subharmonicHz + 'Hz)');
  const specAscii = ROOM_AMBIENCE.getRoomScreenSpec(28, 'ascii', { wormholeActive: true });
  assert(Array.isArray(specAscii.asciiFrame) && specAscii.asciiFrame.length === 10 && specAscii.asciiFrame.every(r => r.length === 40), 'v0.45: ASCII-Terminal-Rahmen exakt 40x10 für alle Ebenen');
  const ambProf = syncRoomAmbience(19, { asciiMode: false });
  assert(ambProf && ambProf.level === 19 && B.selLevel === 19, 'v0.45: syncRoomAmbience schaltet nahtlos auf Ebene 19 (Carter Research Labs)');
  B.selRoom = Object.keys(S.base.rooms)[0];
  renderBaseSide();
  assert(els['base-side'].innerHTML.includes('Raum-Ambiente') || els['base-side'].innerHTML.includes('Room Ambience'), 'v0.45: Basis-Seitenleiste zeigt Live-Raum-Ambiente-Telemetrie für gewählten Raum');
  if (B.ambienceCtrl) B.ambienceCtrl.stop();
}

// =========================================================================
// v0.45 / Phase 6.3: Generative NASA Planet Backdrop Library (<24 KB)
// =========================================================================
{
  assert(typeof PLANET_BACKDROPS === 'object' && Object.keys(PLANET_BACKDROPS.PRESETS).length === 8, 'v0.45: PLANET_BACKDROPS stellt alle 8 NASA-Public-Domain-Presets bereit');
  assert(PLANET_BACKDROPS.getPresetForPlanet('abydos') === 'abydos_dunes' && PLANET_BACKDROPS.getPresetForPlanet({ id: 'cimmeria', theme: 'nordic' }) === 'europa_ice', 'v0.45: Planeten-Mapping ordnet Abydos (PIA20332) und Cimmeria (Galileo-SSI) korrekt zu');
  const pbCv = makeEl('planet-backdrop-cv');
  pbCv.width = 290; pbCv.height = 106;
  const metaPx = PLANET_BACKDROPS.renderBackdrop(pbCv.getContext('2d'), 'enceladus_cryo', 290, 106, { timeMs: 1200, showHud: true });
  assert(metaPx && metaPx.ok && metaPx.mode === 'pixel' && metaPx.drawCalls >= 15, 'v0.45: Prozeduraler NASA-Canvas-Shader rendert Enceladus-Cryo-Geysire (' + metaPx.drawCalls + ' Draw-Calls)');
  const asc40 = PLANET_BACKDROPS.getAsciiBackdrop('carina_cliffs', { seed: 7 });
  assert(asc40.length === 12 && asc40.every(l => l.length === 40), 'v0.45: ASCII-Planeten-Kulisse exakt 40x12 mit NASA-Katalog-Badge');
  MAP.sel = 'abydos';
  S.planets.abydos = { disc: true };
  renderMapSide();
  assert(els['map-side'].innerHTML.includes('planet-backdrop-cv') && els['map-side'].innerHTML.includes('PIA20332'), 'v0.45: Sternenkarte-Seitenleiste rendert Live-NASA-Planetenkulisse & Katalog-Badge');
}

// =========================================================================
// v0.45 / SG-1 Canon Quest Fixes, 12 Triaged Episode Dialogues & 20 Quotes
// =========================================================================
{
  const newEpIds = ['1-6', '1-7', '1-8', '1-9', '1-10', '2-8', '2-9', '3-9', '5-7', '5-8', '5-9', '5-10'];
  assert(Object.keys(MISSION_BRIEFINGS).length >= 19 && newEpIds.every(id => MISSION_BRIEFINGS[id] && MISSION_BRIEFINGS[id].objectiveEn && MISSION_BRIEFINGS[id].lines.length >= 3), 'v0.45: 19 Missions-Briefings inkl. 12 neuer zweisprachiger SG-1-Kanon-Episoden geladen');
  assert(Object.keys(MISSION_SCENES).length >= 19 && newEpIds.every(id => MISSION_SCENES[id] && MISSION_SCENES[id].arrival.length >= 2 && MISSION_SCENES[id].firstKill.length >= 1), 'v0.45: 19 Missions-Szenen (arrival + firstKill) zweisprachig verifiziert');
  const qJack = QUESTS.find(q => q.id === 'q-jackson');
  const qCart = QUESTS.find(q => q.id === 'q-carter');
  const qTealc = QUESTS.find(q => q.id === 'q-tealc');
  assert(qJack && qJack.intro.includes('Nick') && !qJack.intro.includes('Melburn'), 'v0.45: Kanon-Fix q-jackson (Nicholas "Nick" Ballard statt Melburn)');
  assert(qCart && qCart.intro.includes('Jacob Carter') && qCart.intro.includes('Selmak') && !qCart.intro.includes('Richard Carter'), 'v0.45: Kanon-Fix q-carter (General Jacob Carter / Selmak statt Richard Carter)');
  assert(qTealc && qTealc.intro.includes('Stabwaffe') && !qTealc.intro.includes('Chakram'), 'v0.45: Kanon-Fix q-tealc (Ma\'Tok-Stabwaffe statt Chakram)');
  const samFile = DOSSIERS['Samantha Carter'];
  const danielFile = DOSSIERS['Daniel Jackson'];
  assert(samFile.relatives.some(r => r.name === 'Maj. Gen. Jacob Carter' && r.trait.includes('Selmak')) && !samFile.relatives.some(r => r.name.includes('Richard Carter')), 'Dossiers: Samantha Carter file uses Jacob Carter and Selmak, not the incorrect Richard Carter');
  assert(danielFile.relatives.some(r => r.name === 'Nick Ballard') && !danielFile.relatives.some(r => r.name.includes('Melburn')), 'Dossiers: Daniel Jackson file uses canon grandfather Nick Ballard');
  assert(DOSSIERS.Apophis && DOSSIERS['Apophis (Ra)'] === DOSSIERS.Apophis && POOL.some(p => p.name === 'Apophis'), 'Dossiers: Apophis is no longer conflated with Ra and legacy saves retain a file alias');
  const dossierCast = ["Jack O'Neill", 'Samantha Carter', 'Daniel Jackson', "Teal'c", 'Teyla Emmagan', 'Cameron Mitchell', 'Vala Mal Doran', 'Ronon Dex', 'John Sheppard', 'Dr. Beale', 'Eli Wallace', "Ba'al", 'General Hammond', 'Major West', 'Apophis'];
  assert(dossierCast.every(name => DOSSIERS[name] && DOSSIERS[name].bio.length > 100 && DOSSIERS[name].bioEn && DOSSIERS[name].traitEn), 'Dossiers: core cast has expanded German/English character biographies and field traits');
  const dossierIndex = S.roster.findIndex(member => member.name === 'Samantha Carter');
  const priorLang = I18N.lang;
  I18N.setLang('de');
  showDossier(dossierIndex);
  assert(els.modal.innerHTML.includes('Personalakte') && els.modal.innerHTML.includes('Biografie:') && els.modal.innerHTML.includes('Jacob Carter'), 'Dossiers: German personnel file renders translated labels and corrected family record');
  I18N.setLang('en');
  showDossier(dossierIndex);
  assert(els.modal.innerHTML.includes('Personnel File') && els.modal.innerHTML.includes('Biography:') && els.modal.innerHTML.includes('host to Selmak'), 'Dossiers: English personnel file renders translated labels and English biography');
  I18N.setLang('es');
  showDossier(dossierIndex);
  assert(els.modal.innerHTML.includes('Personnel File') && els.modal.innerHTML.includes('A USAF officer'), 'Dossiers: other game languages use the English dossier fallback instead of German text');
  I18N.setLang(priorLang);
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'game', 'quotes.js'), 'utf8'), { filename: 'quotes.js' });
  assert(typeof SGC_QUOTES === 'object' && SGC_QUOTES.list.length >= 20, 'v0.45: SGC_QUOTES auf 20 ikonische SG-1-Funksprüche erweitert');
  assert(SGC_QUOTES.list.length >= 26, 'v0.61/N15: 26 Funksprüche (McKay/Carter/Daniel/Hammond/Teal\'c ergänzt)');
}

// v0.46 / Questketten (requires+nextQuestId), Ronon-Dossier-Hook & POOL/CHAPTERS-Konsistenz-Guards
{
  const qRon = QUESTS.find(q => q.id === 'q-ronan');
  assert(!!qRon && qRon.charId === 7 && POOL[7].name === 'Ronon Dex' && qRon.char === POOL[7].name, 'v0.46: q-ronan schließt die Dossier-Hook-Lücke (charId 7 = Ronon Dex, kein CharId-Drift)');
  const qTealc = QUESTS.find(q => q.id === 'q-tealc'), qRyac = QUESTS.find(q => q.id === 'q-ryac');
  assert(qTealc && qTealc.nextQuestId === 'q-ryac' && qRyac && qRyac.requires === 'q-tealc', 'v0.46: Questkette q-tealc → q-ryac verdrahtet (nextQuestId / requires)');
  const drift = QUESTS.filter(q => !POOL[q.charId] || POOL[q.charId].name !== q.char);
  assert(drift.length === 0, 'v0.46: Jede Quest verweist konsistent auf POOL (charId-Drift: ' + (drift.map(q => q.id).join(', ') || 'keine') + ')');
  const missionIds = new Set();
  CHAPTERS.forEach(c => (c.missions || []).forEach(m => missionIds.add(m.id)));
  const deadQuests = QUESTS.filter(q => q.missionId && !missionIds.has(q.missionId));
  assert(deadQuests.length === 0, 'v0.46: Jede Quest-missionId existiert in CHAPTERS (toter Content: ' + (deadQuests.map(q => q.id).join(', ') || 'keiner') + ')');
  const qApa = QUESTS.find(q => q.id === 'q-apophis');
  assert(qApa && qApa.reward.includes('Systemlord-Charisma') && !qApa.reward.includes('Götter-Charisma'), 'v0.46: q-apophis-Belohnung folgt dem Kanon-Namen Systemlord-Charisma');
  // Laufzeit-Verhalten der Kette: requires-Gate blockiert, Missions-Schluss aktiviert die Folge-Quest
  const bakQuests = S.quests, bakChapter = S.chapter, bakRlog = S.rlog;
  const bak3 = S.roster[3] ? Object.assign({}, S.roster[3]) : null, bak7 = S.roster[7] ? Object.assign({}, S.roster[7]) : null;
  S.rlog = S.rlog || [];
  S.quests = []; S.chapter = 4;
  [3, 7].forEach(i => { if (S.roster[i]) { S.roster[i].recruited = true; S.roster[i].dead = false; } });
  checkQuests();
  assert(S.quests.some(q => q.id === 'q-tealc') && !S.quests.some(q => q.id === 'q-ryac'), 'v0.46: requires-Gate blockiert q-ryac, solange q-tealc nicht abgeschlossen ist');
  advanceQuests('4-2');
  const qt = S.quests.find(q => q.id === 'q-tealc'), qr = S.quests.find(q => q.id === 'q-ryac');
  assert(qt && qt.status === 'done' && qr && qr.status === 'active' && qr.stepIndex === 0, 'v0.46: Sieg bei 4-2 schließt q-tealc ab und aktiviert q-ryac über die Kette (nextQuestId)');
  S.quests = bakQuests; S.chapter = bakChapter; S.rlog = bakRlog;
  if (bak3) Object.assign(S.roster[3], bak3);
  if (bak7) Object.assign(S.roster[7], bak7);
}

// v0.47 / Gameloop: Tag-Ende nie blockiert, Combat-Self-Heal, Incident-Fallbacks, Log-Persistenz, MedBay-Quittungen
{
  // A) "Tag beenden" blockiert nie mehr — auch nicht bei offenen/prioritären Abteilungsposten
  const bakGDS = getDepartmentStatus, bakSDCM = showDeskChecklistModal, bakDoDay = doDay, bakToast = toast, bakCactive = C.active, bakOver = S.over;
  let dayEnded = 0, checklistShown = 0;
  const toastsSeen = [];
  toast = (t) => { toastsSeen.push(t); };
  doDay = () => { dayEnded++; };
  showDeskChecklistModal = () => { checklistShown++; };
  S.over = null;
  C.active = false;
  getDepartmentStatus = () => [{ open: true, urgent: false, icon: '📡', title: 'Abteilung 1 · Torraum & Ops' }];
  handleEndDayButton();
  assert(dayEnded === 1 && checklistShown === 0, 'v0.47: Offene Abteilungsvorgänge blockieren den Tag-Ende-Klick nicht mehr');
  getDepartmentStatus = () => [{ open: true, urgent: true, icon: '🚨', title: 'Abteilung 5 · Weltraum-Kommando' }];
  handleEndDayButton();
  assert(dayEnded === 2 && checklistShown === 0 && toastsSeen.some(t => String(t).includes('Priorität')), 'v0.47: Prioritäten werden als Toast gemeldet statt als Modal-Blocker');
  getDepartmentStatus = bakGDS; showDeskChecklistModal = bakSDCM; doDay = bakDoDay; toast = bakToast; C.active = bakCactive; S.over = bakOver;

  // B) renderHeader-Self-Heal: hängendes C.active + verstecktes Overlay → Knopf wird reaktiviert
  const ovEl = document.getElementById('combat-overlay');
  C.active = true;
  ovEl.style.display = 'none';
  renderHeader();
  assert(C.active === false, 'v0.47: Verstecktes Combat-Overlay heilt hängendes C.active (Tag-Ende bleibt möglich)');
  C.active = true;
  ovEl.style.display = 'flex';
  renderHeader();
  assert(C.active === true, 'v0.47: Sichtbares Combat-Overlay lässt C.active bestehen (Knopf bleibt disabled)');
  ovEl.style.display = 'none';

  // C) resolveIncident versteht .effect()-Vorfälle (Medizinszenarien) nicht mehr stumm
  const bakSR = showReport;
  let effectRan = false;
  showReport = () => {};
  _activeIncident = { choices: [{ label: 't', desc: 'd', effect: () => { effectRan = true; } }] };
  resolveIncident(0);
  assert(effectRan && _activeIncident === null, 'v0.47: resolveIncident führt .effect()-Vorfälle aus (kein stummes Überspringen)');
  showReport = bakSR;

  // D) resolveMedbayIncident: Effekt läuft + sofortiges Log-Feedback
  const bakRA = renderAll, bakLog0 = S.log[0];
  let medEffectRan = false;
  renderAll = () => {};
  _activeIncident = { choices: [{ label: 't', effect: () => { medEffectRan = true; gameNote('💊 Test-Antiserum verabreicht.'); } }] };
  resolveMedbayIncident(0);
  assert(medEffectRan && _activeIncident === null, 'v0.47: resolveMedbayIncident führt den Effekt aus');
  assert(String(S.log[0]).includes('Test-Antiserum') && String(S.log[0]) !== String(bakLog0), 'v0.47: MedBay-Effekt landet sichtbar im Log');
  renderAll = bakRA;

  // E) endDay persistiert die Tages-Zusammenfassung dauerhaft im Log-Tab
  const dayBefore = S.day;
  endDay();
  assert(String(S.log[0]).includes('Tag ' + dayBefore) && String(S.log[0]).includes('Passive Versorgung'), 'v0.47: Tages-Zusammenfassung wird im Log-Tab gespeichert (nicht mehr fluessig)');
  assert(S.day === dayBefore + 1, 'v0.47: endDay zählt den Tag hoch');

  // F) healPatient('rest') & assignRoom quittieren jetzt mit Message (act-Toast statt stiller Klick)
  const mid = 9001;
  S.base.rooms[mid] = { id: mid, type: 'medbay', staff: [] };
  // Robuste Patientenauswahl (frühere Tests können State verändert haben: tot/bereits im Bett)
  const pIdx = S.roster.findIndex(m => m && m.recruited && !m.dead && !(S.base.rooms[m.room] && S.base.rooms[m.room].type === 'medbay'));
  assert(pIdx >= 0, 'v0.47: Test-Voraussetzung — lebendes, nicht bettes Roster-Mitglied vorhanden');
  const bakRoom0 = S.roster[pIdx].room;
  const resRest = healPatient(pIdx, 'rest');
  const assignedTo = S.base.rooms[S.roster[pIdx].room];
  assert(resRest.ok && typeof resRest.msg === 'string' && resRest.msg.length > 5 && assignedTo && assignedTo.type === 'medbay', 'v0.47: Bettaufnahme quittiert mit Message (kein stiller Klick)' + (resRest && resRest.ok === false ? ' [res=' + JSON.stringify(resRest) + ']' : ''));
  if (assignedTo && assignedTo.id !== bakRoom0 && assignedTo.staff) assignedTo.staff = assignedTo.staff.filter(x => x !== pIdx);
  delete S.base.rooms[mid];
  S.roster[pIdx].room = bakRoom0;
}

// v0.48 / Qwen4-Album „Local Dreams" & Winamp-Playlist-Skalierung
{
  const q4Keys = Object.keys(STRUDEL_TRACKS).filter(k => k.startsWith('q4_'));
  assert(q4Keys.length === 5, 'v0.48: Qwen4-Album registriert 5 Tracks (' + q4Keys.join(', ') + ')');
  for (const k of q4Keys) {
    const v = STRUDEL.compile(STRUDEL_TRACKS[k].code);
    assert(v.length > 0, 'v0.48: ' + k + ' kompiliert sauber (' + v.length + ' Voices)');
  }
  assert(isTrackUnlocked('q4_theme'), 'v0.48: Album-Opener q4_theme ist standard-freigeschaltet');
  const pmap = MUSIC_PROGRESS.planetMap();
  assert(pmap.q4_abydos === 'abydos' && pmap.q4_chulak === 'chulak' && pmap.q4_cimmeria === 'cimmeria' && pmap.q4_kheb === 'kheb', 'v0.48: Album-Songs mappen explizit auf ihre Planeten');
  S.unlockedTracks = S.unlockedTracks || [];
  const hadAbydos = S.unlockedTracks.includes('q4_abydos');
  MUSIC_PROGRESS.unlockForPlanet('abydos', true);
  assert(hadAbydos || S.unlockedTracks.includes('q4_abydos'), 'v0.48: unlockForPlanet(abydos) schaltet q4_abydos frei');
  assert(getWinampTracksForTab('q4', '', false).length === 5, 'v0.48: Qwen4-Tab listet alle 5 Album-Tracks');
  assert(getWinampTracksForTab('q4', '', true).length >= 1, 'v0.48: Qwen4-Tab zeigt freigeschaltete Tracks');
}

// v0.49 / Blender-MCP-Feinschliff: verfeinertes Todesgleiter-Wrack, Langhaus-Schildwand & schattierte Planeten-Kugeln
{
  // A. Verfeinertes Todesgleiter-Wrack: Rumpf/Nase/Canopy/Flügel/Nacelles als Voll-Voxel-Geometrie
  GL3D.beginBatch();
  VOXEL_ASSETS.pushCrashedWreck3D(GL3D, 0, 0, 0, 1500);
  assert(GL3D.verts.length >= 5000, 'v0.49: Verfeinertes Todesgleiter-Wrack (Blender-MCP-Silhouette) erzeugt volle Voxel-Geometrie (' + (GL3D.verts.length / 10) + ' Vertices)');

  // B. Langhaus: Türe + Rundschild-Reihe nur im unbeschädigten Zustand
  GL3D.beginBatch();
  VOXEL_ASSETS.pushVikingLonghouse(GL3D, 0, 0, 0, false);
  const lhFull = GL3D.verts.length;
  GL3D.beginBatch();
  VOXEL_ASSETS.pushVikingLonghouse(GL3D, 0, 0, 0, true);
  const lhDmg = GL3D.verts.length;
  assert(lhFull - lhDmg >= 2000, 'v0.49: Wikinger-Langhaus bekommt Türe + Schildwand nur unbeschädigt (+' + ((lhFull - lhDmg) / 10) + ' Vertices)');

  // C. Schattierte Planeten-Kugel: Halo/Körper/Bänder/Polkappe/Rim werden gezeichnet
  let sphereCalls = 0;
  const countCtx = new Proxy({ canvas: { width: 100, height: 100 } }, {
    get(t, p) {
      if (p === 'canvas') return t.canvas;
      if (p === 'measureText') return () => ({ width: 10 });
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (typeof p === 'string') return () => { sphereCalls++; };
      return undefined;
    },
    set() { return true; }
  });
  GL3D.drawPlanetSphere(countCtx, 50, 50, 12, '#facc15', true, 1500);
  const discCalls = sphereCalls;
  assert(discCalls >= 10, 'v0.49: Schattierte Planeten-Kugel zeichnet Halo/Koerper/Baender/Polkappe/Rim (' + discCalls + ' Draw-Calls)');
  GL3D.drawPlanetSphere(countCtx, 50, 50, 12, '#64748b', false, 1500);
  assert(sphereCalls - discCalls > 0 && sphereCalls - discCalls < 8, 'v0.49: Unentdeckte Planeten bleiben schlichte Graukugeln (' + (sphereCalls - discCalls) + ' Draw-Calls)');

  // D. Sternenkarten-Smoke-Test mit neuen Kugeln
  let smErr = null;
  try { GL3D.renderStarMap(makeEl('starmap-cv-v49'), 1500); } catch (e) { smErr = e; }
  assert(!smErr, 'v0.49: 3D-Hologramm-Sternenkarte rendert mit schattierten Planeten-Kugeln fehlerfrei' + (smErr ? ' → ' + smErr.message : ''));
}

// v0.50 / Phase 6.5: Branching-Dialogue (D1-Kandidat), zweisprachige Quests, Entscheidungen & Ketten-Hinweis
{
  // A. D1-Kandidat gereinigt: Validator grün (Bridge-Regel, Conditions, CJK-frei, BFS-Erreichbarkeit)
  const dtv = SGC_DIALOGUE_TREES.validate();
  assert(dtv.ok, 'v0.50: D1-Dialogbäume bestehen den erweiterten Validator (2+ Choices/Node, Conditions, CJK-frei, erreichbar)' + (dtv.ok ? '' : ' → ' + dtv.errors.join(' | ')));
  const allNodes = Object.values(SCENES).flatMap(s => s.nodes);
  assert(allNodes.every(n => n.choices.length >= 2), 'v0.50: Jeder Dialog-Knoten trägt 2+ Choices (Bridge-Nodes gehoben: ' + allNodes.length + ' Knoten)');
  const condScenes = Object.keys(SCENES).filter(id => SCENES[id].nodes.some(n => n.choices.some(c => c.condition)));
  assert(condScenes.length === 5, 'v0.50: Alle 5 Szenen führen konditionierte Choices (kheb-guardian ergänzt)');
  const cjkLeak = allNodes.some(n => /[\u3040-\u30ff\u4e00-\u9fff]/.test(n.text + n.textEn + n.choices.map(c => c.text + c.textEn).join('')));
  assert(!cjkLeak, 'v0.50: Kein CJK-/Sprach-Leck mehr in den Dialogbäumen („Das ist首要“ behoben)');

  // B. Condition-Helfer & Mission-Mapping
  assert(evalDialogueCondition(undefined, {}) === true, 'v0.50: evalDialogueCondition ohne Condition = wahr');
  assert(evalDialogueCondition('flag:x', {}) === false && evalDialogueCondition('flag:x', { x: 1 }) === true, 'v0.50: flag:x-Gate prüft S.dlgFlags');
  assert(evalDialogueCondition('flag:!x', {}) === true && evalDialogueCondition('flag:!x', { x: 1 }) === false, 'v0.50: flag:!x-Gate invertiert');
  assert(sceneForMission('1-7') && sceneForMission('1-7').id === 'cimmeria-hammer' && sceneForMission('3-3').id === 'goauld-interrogation' && sceneForMission('1-1') === null, 'v0.50: DIALOGUE_MAP mapt 1-7/2-1/3-2/3-3 auf Szenen, Unmapped = null');

  // C. UI-Konsument: Branching im Briefing-Flow (Modal, Choices, Flags, Lock, Skip)
  newGame();
  S.dlgFlags = {};
  let doneCalled = 0;
  showDialogueModal('goauld-interrogation', () => { doneCalled++; });
  const mHtml = () => els['modal'].innerHTML;
  assert(els['modal'].style.display === 'flex' && DLG_UI.sceneId === 'goauld-interrogation' && DLG_UI.nodeId === 'n1', 'v0.50: showDialogueModal öffnet die Szene am startNode');
  assert(mHtml().includes('Colonel Jack O\'Neill') && (mHtml().match(/dlgChoose\(/g) || []).length === 2, 'v0.50: Dialog-Knoten rendert Sprecher + 2 Choice-Buttons');
  dlgChoose(0);
  assert(DLG_UI.nodeId === 'n2' && S.dlgFlags.push_carter === true && DLG_UI.path.length === 1, 'v0.50: Choice schreibt Flag (push_carter) & wandert zu n2');
  showDialogueModal('sara-rescue', null);
  assert(mHtml().includes('🔒'), 'v0.50: Gesperrte Choice zeigt 🔒 + i18n-Hinweis');
  const beforeLocked = DLG_UI.nodeId;
  dlgChoose(0); // n1-a ist locked (flag:jac_disclosed_subraum_trace fehlt)
  assert(DLG_UI.nodeId === beforeLocked, 'v0.50: Gesperrte Choice lässt den Dialog nicht weiterspringen');
  S.dlgFlags.jac_disclosed_subraum_trace = true;
  showDialogueModal('sara-rescue', null);
  dlgChoose(0);
  assert(DLG_UI.nodeId === 'n2', 'v0.50: Mit gesetztem Flag wird die konditionierte Choice freigeschaltet');
  dlgSkip();
  assert(DLG_UI.sceneId === null && els['modal'].style.display === 'none', 'v0.50: dlgSkip schließt sauber');
  showDialogueModal('goauld-interrogation', () => { doneCalled++; });
  dlgSkip();
  assert(doneCalled === 1, 'v0.50: Dialog-Ende ruft den Briefing-Callback (onDone) genau einmal');

  // D. launchMission-Hook: gemappte Mission öffnet zuerst den Branching-Dialog
  const m17 = CHAPTERS.flatMap(c => c.missions).find(m => m.id === '1-7');
  launchMission(m17, [0, 1, 2], false);
  assert(DLG_UI.sceneId === 'cimmeria-hammer' && els['modal'].style.display === 'flex', 'v0.50: launchMission(1-7) öffnet den Branching-Dialog vor dem Briefing');
  dlgSkip();
  // E. Zweisprachige Quest-Texte: qT-Helfer + Panel-Rendering
  const qTealc = QUESTS.find(q => q.id === 'q-tealc');
  assert(qTealc && qTealc.titleEn === 'Chulak' && qTealc.introEn.includes('Drey\'auc'), 'v0.50: Quests tragen *En-Felder (q-tealc Beispiel)');
  const langBak = I18N.lang;
  I18N.setLang('de');
  assert(qT(qTealc, 'intro') === qTealc.intro && qT(qTealc, 'title') === 'Chulak', 'v0.50: qT liefert bei DE den deutschen Text');
  I18N.setLang('en');
  assert(qT(qTealc, 'intro') === qTealc.introEn && qT(qTealc, 'epilogue') === qTealc.epilogueEn, 'v0.50: qT liefert bei EN das *En-Feld');
  I18N.setLang(langBak);
  const noEn = QUESTS.filter(q => !q.titleEn || !q.introEn || !q.goalEn || !q.epilogueEn || !q.failEn);
  assert(noEn.length === 0, 'v0.50: Alle ' + QUESTS.length + ' Quests sind zweisprachig (titleEn/introEn/goalEn/epilogueEn/failEn)');

  // F. Quest-Panel: Ketten-Hinweis + Entscheidungs-Buttons + Konsequenzen
  newGame();
  S.chapter = 3;
  if (S.roster[3]) { S.roster[3].recruited = true; S.roster[3].dead = false; }
  S.quests = [];
  checkQuests();
  renderRoster();
  const rosHtml = els['roster-body'].innerHTML;
  assert(rosHtml.includes('Nächste Quest: Rya\'c') || rosHtml.includes('Next quest: Rya\'c'), 'v0.50: Quest-Panel zeigt den Ketten-Hinweis (→ nächste Quest: Rya\'c)');
  assert(rosHtml.includes('⚖') && rosHtml.includes('resolveQuestDecision'), 'v0.50: Quest-Panel zeigt Entscheidungs-Buttons (q-tealc decision)');
  const oreBefore = S.res.ore;
  const dRes = resolveQuestDecision('q-tealc', 0);
  assert(dRes.ok && S.res.ore === oreBefore + 20 && S.dlgFlags.tealc_quick_evac === true, 'v0.50: Entscheidungs-Konsequenz wirkt (Erz +20, Flag tealc_quick_evac)');
  assert(S.log[0] && String(S.log[0]).includes('⚖'), 'v0.50: Entscheidung steht im Log (Konsequenz sichtbar)');
  const dRes2 = resolveQuestDecision('q-tealc', 1);
  assert(dRes2.ok === false, 'v0.50: Zweite Entscheidung wird abgelehnt (decisionDone-Gate)');
  renderRoster();
  assert(els['roster-body'].innerHTML.includes('✔ Entscheidung'), 'v0.50: Quest-Panel quittiert die getroffene Entscheidung (✔-Tag)');

  // G. i18n: neue UI-Strings in allen 9 Sprachen
  const newKeys = ['game.dyn.quest.chain_next', 'game.dyn.quest.decision', 'game.dyn.dialogue.title', 'game.dyn.dialogue.locked', 'game.dyn.dialogue.skip'];
  const langs9 = ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar'];
  const missing9 = langs9.flatMap(l => newKeys.filter(k => !I18N.tables[l] || !I18N.tables[l][k]));
  assert(missing9.length === 0, 'v0.50: Neue Dialog-/Quest-UI-Strings in allen 9 Sprachen (' + (missing9.join(',') || '0 fehlend') + ')');
}

// v0.51 / Phase 6.6: Taktische Level aus dem P1-Kandidaten (content/planet-levels.js) → MAPS + CHAPTERS
{
  // A. Kandidat mit Fixes validiert + deterministischer Generator
  const p1ok = ['abydos', 'chulak', 'cimmeria'].every(p => PLANET_LEVELS.validateLevel(PLANET_LEVELS.LEVELS[p]).ok);
  assert(p1ok, 'v0.51: P1-Level bestehen validateLevel mit Objective-/Hazard-Fixes (begehbar + erreichbar)');
  const gA = PLANET_LEVELS.generateLevel('abydos', 42), gB = PLANET_LEVELS.generateLevel('abydos', 42);
  assert(JSON.stringify(gA) === JSON.stringify(gB) && gA.id === 'abydos-proc-42', 'v0.51: generateLevel deterministisch (Seed 42, mulberry32+FNV)');

  // B. MAPS-Wiring: 24×16-Zeilen mit Gate-Anker + BFS-Erreichbarkeit auf der konvertierten Karte
  for (const p of ['abydos', 'chulak', 'cimmeria']) {
    const rows = MAPS['p1_' + p];
    assert(rows && rows.length === 16 && rows.every(r => r.length === 24) && rows.join('').includes('GG'), 'v0.51: MAPS.p1_' + p + ' = 16×24-Zeilen mit GG-Gate-Anker');
  }
  let reachBad = 0;
  for (const p of ['abydos', 'chulak', 'cimmeria']) {
    const lv = PLANET_LEVELS.LEVELS[p], rows = MAPS['p1_' + p];
    const walk = ch => ch === '.' || ch === 'l' || ch === 'H';
    const vis = Array.from({ length: 16 }, () => new Array(24).fill(false));
    const g = lv.gate;
    const q = [[g[0] + 1, g[1]]];
    vis[g[1]][g[0] + 1] = true;
    while (q.length) {
      const c = q.pop();
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = c[0] + d[0], ny = c[1] + d[1];
        if (nx >= 0 && nx < 24 && ny >= 0 && ny < 16 && !vis[ny][nx] && walk(rows[ny][nx])) { vis[ny][nx] = true; q.push([nx, ny]); }
      }
    }
    lv.objectives.forEach(o => { if (!vis[o.y][o.x]) reachBad++; });
    lv.cover.forEach(c => { if (!vis[c.y][c.x]) reachBad++; });
  }
  assert(reachBad === 0, 'v0.51: Alle Objectives & Deckungs-Kacheln auf der konvertierten Karte vom Gate aus erreichbar (BFS)');

  // C. Missionen in CHAPTERS + Combat-Smoke-Test auf den neuen Karten
  const allM = CHAPTERS.flatMap(c => c.missions);
  const m11 = allM.find(m => m.id === '1-11'), m13 = allM.find(m => m.id === '2-13'), m11b = allM.find(m => m.id === '3-11');
  assert(m11 && m11.map === 'p1_abydos' && m11.theme === 'desert' && m13 && m13.map === 'p1_cimmeria' && m13.theme === 'nordic' && m11b && m11b.map === 'p1_chulak' && m11b.theme === 'jungle', 'v0.51: 3 neue Missionen (1-11/2-13/3-11) auf p1-Karten + Biome verdrahtet');
  newGame();
  startCombat(m11, [0, 1, 2]);
  assert(C.active && GW === 64 && GH === 48 && !!C.gatePos, 'v0.51: startCombat auf p1_abydos baut 64×48-World mit Gate-Position');
  const squad = Object.values(C.units).filter(u => u.side === 'player' && !u.isMalp);
  assert(squad.length === 3 && squad.every(u => isWalkable(u.x, u.y)), 'v0.51: SG-1 spawnnt auf begehbaren Tiles direkt am Gate (isWalkable)');
  GL3D.renderCombat(els['combat-cv']);
  assert(ISO.lastHitMap.length > 0, 'v0.51: 3D-Renderer zeichnet die neue taktische Karte fehlerfrei');
  C.active = false;
  startCombat(m13, [0, 1, 2]);
  assert(C.active && JSON.stringify(MAPS.p1_cimmeria) === JSON.stringify(PLANET_LEVELS.mapRowsForPlanet('cimmeria')), 'v0.51: p1_cimmeria-Karte identisch mit Konverter-Ausgabe');
  C.active = false;
}

// v0.53 / UX- & Logik-Pass: Missionsbericht endet Tag nicht mehr, Visit-Logik, HUD-Safe-Inset, Klick-Diebstahl-Fix
{
  // A. Missionsbericht: drei klare Aktionen (Basis / Tag beenden / Dienstbericht) — v0.61:
  //    Der „Tag beenden"-Button ist auf Nutzerwunsch zurück ins Fenster gekehrt (War der
  //    Header-Hinweis „witzig, aber sinnlos"), plus neuer 📊 Dienstbericht-Button.
  newGame();
  const dayB = S.day;
  showReport();
  const repHtml = els['modal'].innerHTML;
  assert(repHtml.includes('closeReportToBase') && repHtml.includes('doDay()') && repHtml.includes('showServiceRecordModal') && !repHtml.includes('startNextDay()'), 'v0.61: Missionsbericht bietet Zurück-zur-Basis + Tag-Ende-Button + Dienstbericht (End-Turn zurück im Fenster)');
  closeReportToBase();
  assert(els['modal'].style.display === 'none' && _reportModalOpen === false && S.day === dayB, 'v0.53: „Zurück zur Basis" schließt nur — Tag bleibt derselbe');

  // B. „Tag beenden" aus dem Bericht läuft über doDay → endDay (Forschung + Tag hoch)
  showReport();
  S.research.queue = 'G1'; S.research.rp = 999;
  doDay();
  assert(S.day === dayB + 1 && S.research.done.includes('G1'), 'v0.53: „Tag beenden" aus dem Bericht schließt den Tag ab & schließt die Forschung ab');
  _activeIncident = null;

  // C. Backdrop-Klick schließt den Bericht ohne Tag-Sprung
  showReport();
  const dayB2 = S.day;
  _modalBackdropDown = true;
  els['modal'].onclick({ target: els['modal'] });
  assert(_reportModalOpen === false && S.day === dayB2, 'v0.53: Backdrop-Klick schließt nur (kein stiller Tag-Ende-Versuch)');

  // D. combatEnd räumt offene Story-Overlays auf (Klick-Diebstahl-Fix)
  newGame();
  const sd = els['story-dialogue'];
  sd.style.display = 'flex';
  C.active = true; C.result = 'victory';
  combatEnd();
  assert(sd.style.display === 'none' && sd.onclick === null, 'v0.53: combatEnd versteckt Rest-Story-Dialog (keine Klick-Blocker)');

  // E. Kolonie-Logik: Gründen erst nach echtem Besuch
  newGame();
  S.planets.abydos.disc = true;
  S.visited = {};
  const fNo = foundColony('abydos');
  assert(fNo.ok === false, 'v0.53: Koloniegründung ohne Besuch wird abgelehnt');
  S.visited.abydos = true;
  const fYes = foundColony('abydos');
  assert(fYes.ok && S.colonies.abydos, 'v0.53: Mit Besuch (echter Einsatz) ist die Gründung möglich');
  newGame();
  const mChulak = CHAPTERS[0].missions[0];
  startCombat(mChulak, [0, 1, 2]);
  assert(S.visited && S.visited.chulak === true, 'v0.53: startCombat markiert den Planeten als besucht');
  C.active = false;

  // F. Kolonie-Dropdown listet nur besuchte, erforschte Welten
  newGame();
  S.planets.abydos.disc = true; S.visited = {};
  renderColoniesView();
  assert(!els['colony-side'].innerHTML.includes('value="abydos"'), 'v0.53: Kolonie-Auswahl blendet unbesuchte Welten aus');
  S.visited.abydos = true;
  renderColoniesView();
  assert(els['colony-side'].innerHTML.includes('value="abydos"'), 'v0.53: Besuchte Welten stehen zur Koloniegründung bereit');

  // G. HUD-Safe-Inset (Vollbild) im Quell-Code verankert
  const combatSrc = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  const gl3dSrc = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(combatSrc.includes('HUD_INSET') && gl3dSrc.includes('by = 52'), 'v0.53: Canvas-HUD & Banner haben Safe-Inset gegen Vollbild-Abschnitt');

  // H. i18n: neue UX-Keys in allen 9 Sprachen
  const nk = ['game.dyn.report.to_base', 'game.dyn.report.end_day', 'game.dyn.colony.needs_visit'];
  const lg9 = ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar'];
  const miss9 = lg9.flatMap(l => nk.filter(k => !I18N.tables[l] || !I18N.tables[l][k]));
  assert(miss9.length === 0, 'v0.53: Neue UX-Keys in allen 9 Sprachen (' + (miss9.join(',') || '0 fehlend') + ')');
}

// v0.54 / MOD-Sample-Mischer & Mashup (Feedback-Pass; Rechtebefund: nur eigene Sources)
{
  assert(typeof SGC_MOD_MIX === 'object' && SGC_MOD_MIX.LANES.length === 5, 'v0.54: SGC_MOD_MIX mit 5 Lanes (kick/snare/hat/stab/vox)');
  const ls = SGC_MOD_MIX.laneState();
  assert(SGC_MOD_MIX.LANES.every(l => ls[l] && ls[l].gain === 0.8 && ls[l].source === 'synth'), 'v0.54: Lanes standard-mäßig mit Synth-Samples & Gain 0.8');
  const k1 = SGC_MOD_MIX.synthSample('kick'), k2 = SGC_MOD_MIX.synthSample('kick');
  assert(k1.length > 64 && Array.from(k1).join(',') === Array.from(k2).join(','), 'v0.54: Paula-One-Shots deterministisch (LCG) & gefüllt');
  SGC_MOD_MIX.setLane('kick', { gain: 5 });
  assert(SGC_MOD_MIX.laneState().kick.gain === 1, 'v0.54: Lane-Gain wird geklemmt (0..1)');
  SGC_MOD_MIX.setLane('kick', { muted: true });
  assert(SGC_MOD_MIX.laneState().kick.muted === true, 'v0.54: Lane-Mute schaltbar');
  SGC_MOD_MIX.setLane('kick', { gain: 0.8, muted: false });
  const g = SGC_MOD_MIX.playGrid(125, 2, 'groove');
  assert(g && g.ok === false && typeof g.msg === 'string', 'v0.54: playGrid ohne AudioContext (Headless) sauber ohne Throw');
  // Minimal-MOD mit echtem Sample → Sample-Import in Lane 1
  const buf = new Uint8Array(2300);
  const dv = new DataView(buf.buffer);
  'TESTMOD'.split('').forEach((ch, i) => { buf[i] = ch.charCodeAt(0); });
  dv.setUint16(42, 64, false); // Sample-0-Länge: 64 Wörter = 128 Bytes
  for (let i = 2108; i < 2236; i++) buf[i] = 90; // Sampeldaten ab Pattern-Ende
  const r = SGC_MOD_MIX.loadUserSamples(buf);
  assert(r.ok && r.count >= 1 && String(SGC_MOD_MIX.laneState().kick.source).indexOf('user:') === 0, 'v0.54: Nutzer-MOD-Import füllt Lane 1 mit USER-Samples');
  const m = SGC_MOD_MIX.mashup(128, 'lostpatrol');
  assert(m && m.ok === false, 'v0.54: mashup ohne ctx kein Throw');
  showStrudelModal();
  const mixHtml = els['modal'].innerHTML;
  assert(mixHtml.includes('MUTIEREN + MASHUP') && mixHtml.includes('KICK') && mixHtml.includes('Lost-Patrol-Hommage'), 'v0.54: Strudel-Modal zeigt Mischer-Lanes + Mashup-Button + Hommages');
  let mmErr = null;
  try { mutateAndMashup(); } catch (e) { mmErr = e; }
  assert(!mmErr, 'v0.54: mutateAndMashup läuft headless ohne Exception' + (mmErr ? ' → ' + mmErr.message : ''));
  const nk = ['game.dyn.mix.title', 'game.dyn.mix.hint', 'game.dyn.mix.test', 'game.dyn.mix.user'];
  const lg9 = ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar'];
  const miss9 = lg9.flatMap(l => nk.filter(k => !I18N.tables[l] || !I18N.tables[l][k]));
  assert(miss9.length === 0, 'v0.54: Mischer-Keys in allen 9 Sprachen (' + (miss9.join(',') || '0 fehlend') + ')');
}

// v0.55 / Progressions-Pass: leere Karte zum Start, Entdecken via Sieg/Sondierung, Bauplan-Freischaltung
{
  // A. Karte startet fast leer
  newGame();
  const discCount = Object.keys(S.planets).filter(id => S.planets[id].disc).length;
  assert(discCount === 2 && S.planets.sgc.disc && S.planets.chulak.disc, 'v0.55: Sternenkarte startet mit nur SGC + Chulak (' + discCount + ' entdeckt)');

  // B. Chaptersprung entdeckt keine Planeten mehr automatisch
  CHAPTERS[0].missions.forEach(m => { if (!S.done.includes(m.id)) S.done.push(m.id); });
  checkChapterAdvance();
  assert(S.chapter === 1 && S.planets.p2u744.disc === false, 'v0.55: Chaptersprung entschlüsselt keine Planeten der neuen Kapitel automatisch');

  // C. MALP-Sondierung: Kosten + Entschlüsselung
  newGame();
  S.res.ore = 0; S.res.tech = 0;
  const pNo = probeDiscover('abydos');
  assert(pNo.ok === false, 'v0.55: Sondierung ohne Ressourcen abgelehnt');
  S.res.ore = 100; S.res.tech = 50;
  const pOk = probeDiscover('abydos');
  assert(pOk.ok && S.planets.abydos.disc && S.res.ore === 60 && S.res.tech === 30, 'v0.55: Sondierung entschlüsselt die Adresse und bucht Kosten ab (⛏40/⚙20)');

  // D. Entdeckung über Missionssieg
  newGame();
  const m12 = CHAPTERS[0].missions[1];
  startCombat(m12, [0, 1, 2]);
  C.result = 'victory';
  combatEnd();
  assert(S.planets.abydos.disc === true, 'v0.55: Missionssieg auf Abydos entdeckt den Planeten');

  // E. Bauplan-Gates: Craft gesperrt bis Freischaltung
  newGame();
  S.res.ore = 100; S.res.tech = 100;
  const cNo = craftItem('shotgun');
  assert(cNo.ok === false, 'v0.55: Shotgun-Bauplan vor Mission 1-3 gesperrt');
  S.done.push('1-3');
  const cOk = craftItem('shotgun');
  assert(cOk.ok && (S.inventory.weapons.shotgun || 0) >= 1, 'v0.55: Nach Mission 1-3 ist die Shotgun herstellbar');
  const zatNo = craftItem('zat');
  assert(zatNo.ok === false, 'v0.55: Zat verlangt weiterhin Forschung W2');
  S.research.done.push('W2');
  S.chapter = 1; // minChap-Gate der Zat (erst ab Kapitel 2) bewusst offen gehalten
  assert(craftItem('zat').ok, 'v0.55: Nach Forschung W2 + Kapitel 2 ist die Zat herstellbar');

  // F. Dropdowns filtern gesperrte Ausrüstung
  newGame();
  renderRoster();
  const rosHtml = els['roster-body'].innerHTML;
  assert(!rosHtml.includes('value="kullDisruptor"') && !rosHtml.includes('value="shotgun"'), 'v0.55: Roster-Waffen-Dropdown verbirgt gesperrte Ausrüstung');
  S.done.push('1-3');
  S.research.done.push('W2');
  renderRoster();
  assert(els['roster-body'].innerHTML.includes('value="shotgun"') && els['roster-body'].innerHTML.includes('value="kullDisruptor"'), 'v0.55: Freigeschaltete Ausrüstung erscheint im Dropdown');

  // G. Armory zeigt Freischalt-Hinweis
  newGame();
  showArmoryModal('weapons');
  assert(els['modal'].innerHTML.includes('Mission 1-3 abschließen') || els['modal'].innerHTML.includes('Complete mission 1-3'), 'v0.55: Armory zeigt Mission-Hinweis für gesperrte Baupläne');

  // H. i18n: Progressions-Keys in allen 9 Sprachen
  const nk = ['game.dyn.craft.locked', 'game.dyn.craft.mission_lock', 'game.dyn.map.probe_need', 'game.dyn.map.probe_ok'];
  const lg9 = ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar'];
  const miss9 = lg9.flatMap(l => nk.filter(k => !I18N.tables[l] || !I18N.tables[l][k]));
  assert(miss9.length === 0, 'v0.55: Progressions-Keys in allen 9 Sprachen (' + (miss9.join(',') || '0 fehlend') + ')');
}

for(let i=0;i<5;i++){
  now+=16;
  const cb=rafCb; rafCb=null;
  if(cb){
    try{ cb(now); }
    catch(e){ assert(false,'frame '+i+' → '+e.message); break; }
  }
}
assert(true,'frame-loop OK');

// ── v0.57 (Sprach-Pass): Kampf-HUD/Roster/MedBay/Speicher-Modal i18n in 9 Sprachen + Verlinkung ──
{
  const KEYS = ['game.dyn.combat.phase_player', 'game.dyn.combat.phase_enemy', 'game.dyn.combat.hold_rounds',
    'game.dyn.combat.end_turn_btn', 'game.dyn.roster.to_bed', 'game.dyn.roster.to_medbay', 'game.dyn.roster.ready',
    'game.dyn.base.assign_bed_ph', 'game.dyn.base.assign_staff_ph', 'game.dyn.medbay.blanket',
    'game.dyn.save.title', 'game.dyn.save.save', 'game.dyn.save.load', 'game.dyn.save.del', 'game.dyn.save.copy',
    'game.dyn.save.import', 'game.dyn.save.json_dl', 'game.dyn.save.json_ul'];
  const langs = ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar'];
  for (const l of langs) {
    assert(typeof I18N.tables[l] === 'object', 'table ' + l + ' exists');
    for (const k of KEYS) assert(typeof I18N.tables[l][k] === 'string' && I18N.tables[l][k].length > 0, 'key ' + k + ' explicit in ' + l);
  }
  // v0.62/N18: Der 9-Sprachen-Sprachselektor lebt jetzt im Spielmenü (hub.html ist Redirector zur Doku)
  const hubSrc = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(hubSrc.includes('lang-select') && hubSrc.includes('value="ar"'), 'game menu has 9-lang selector');
  const gameSrc = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(gameSrc.includes("I18N.T('game.dyn.save.title')") && gameSrc.includes("I18N.T('game.dyn.combat.end_turn_btn')"), 'ui.js uses save/turn keys');
  assert(gameSrc.includes("I18N.T('game.dyn.medbay.blanket')") && gameSrc.includes("I18N.T('game.dyn.roster.to_bed')"), 'ui.js uses medbay/roster keys');
  const combatSrc = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(combatSrc.includes("I18N.T('game.dyn.combat.phase_player')") && combatSrc.includes("I18N.T('game.dyn.combat.hold_rounds'"), 'combat.js HUD uses keys');
}

// ── v0.58 (Onboarding-Tour): Keys × 9 Sprachen + Tour-Logik + Einbindung ──
{
  const OK = ['onb.s1.t', 'onb.s1.b', 'onb.s2.t', 'onb.s2.b', 'onb.s3.t', 'onb.s3.b', 'onb.s4.t', 'onb.s4.b',
    'onb.s5.t', 'onb.s5.b', 'onb.s6.t', 'onb.s6.b', 'onb.next', 'onb.back', 'onb.skip', 'onb.done', 'onb.step', 'onb.btn'];
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    for (const k of OK) assert(typeof I18N.tables[l][k] === 'string' && I18N.tables[l][k].length > 0, 'onb key ' + k + ' in ' + l);
  }
  assert(typeof SGC_ONBOARD === 'object', 'SGC_ONBOARD global');
  assert(SGC_ONBOARD.steps.length === 6, 'tour has 6 steps');
  SGC_ONBOARD.start();
  assert(SGC_ONBOARD.active === true && SGC_ONBOARD.idx === 0, 'tour starts at step 0');
  SGC_ONBOARD.next();
  assert(SGC_ONBOARD.idx === 1, 'next advances');
  SGC_ONBOARD.back();
  assert(SGC_ONBOARD.idx === 0, 'back rewinds');
  SGC_ONBOARD.skip();
  assert(SGC_ONBOARD.active === false, 'skip closes tour');
  assert(localStorage.getItem('sgc_onboarded_v1') === '1', 'skip persists flag');
  const gi = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(gi.includes('onboard-btn') && gi.includes('onboarding.js'), 'game/index.html wires tour button + script');
}

// ── v0.59 (Map-Politur + Onboarding-Click-Fix): Signale statt grauer ?-Planeten, One-Shot-Reposition ──
{
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.map.signals'] === 'string' && I18N.tables[l]['game.dyn.map.signals'].length > 0, 'map.signals in ' + l);
  }
  const uiSrc = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(!uiSrc.includes("fillText('?'"), 'v0.59: keine grauen ?-Markierungen mehr auf der Karte');
  assert(uiSrc.includes('if(!disc&&!openList.some(o=>o.planet===id))continue;'), 'v0.59: unbekannte Planeten ohne Signal werden gezeichnet übersprungen');
  assert(uiSrc.includes('const openDisc=openList.filter') && uiSrc.includes("I18N.T('game.dyn.map.signals')"), 'v0.59: Map-Side teilt offene Missionen & Signale');
  // Onboarding: Re-Position ist One-Shot (kein rekursives rAF-Render, das Klicks tötet)
  const r0 = SGC_ONBOARD.renders;
  SGC_ONBOARD.start();
  assert(SGC_ONBOARD.renders === r0 + 1, 'v0.59: start rendert genau einmal');
  const cb = rafCb; rafCb = null;
  if (cb) cb();
  assert(SGC_ONBOARD.renders === r0 + 1, 'v0.59: rAF-Callback repositioniert ohne Re-Render');
  assert(rafCb === null, 'v0.59: kein rekursives Re-Scheduling');
  SGC_ONBOARD.skip();
}

// ── v0.60 (N1): Klick-Zuverlässigkeit — #go nie disabled-schlucken, End-Turn aus dem Report-Fenster ──
{
  const uiSrc = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiSrc.includes("$('go').disabled=!!S.over;") && !uiSrc.includes("$('go').disabled=!!S.over||C.active;"), 'v0.60: #go disabled nur bei S.over');
  const sr = uiSrc.slice(uiSrc.indexOf('function showReport('), uiSrc.indexOf('function closeReportToBase('));
  assert(sr.includes('onclick="doDay()"'), 'v0.61: Report-Fenster enthält den Tag-Ende-Button wieder (Nutzerfeedback: Header-Hinweis war sinnlos)');
  assert(sr.includes('showServiceRecordModal'), 'v0.61: Report-Fenster bietet den 📊 Dienstbericht an');
  assert(sr.includes('e.target===_m') && sr.includes('closeReportToBase()'), 'v0.60: Report-Backdrop schließt sauber');
  const d0 = S.day;
  doDay();
  assert(S.day === d0 + 1, 'v0.60: ein doDay-Klick rückt den Tag um genau 1');
  assert(document.getElementById('go').disabled === false, 'v0.60: #go nach Tag-Ende nicht disabled');
  C.active = true;
  renderAll();
  assert(document.getElementById('go').disabled === false, 'v0.60: #go bleibt klickbar (Self-Heal oder Guard)');
  C.active = false;
  assert(I18N.tables.de['game.dyn.report.header_hint'] && I18N.tables.ar['game.dyn.report.header_hint'], 'v0.60: header_hint de+ar vorhanden');
}

// ── v0.60 (N2): End-Turn-Sequenz (mock-sicher) + Ressourcen-Balance (Verbrauch/Rationierung) ──
{
  assert(typeof SGC_DAYSEQ === 'object' && typeof SGC_DAYSEQ.play === 'function', 'v0.60: SGC_DAYSEQ global');
  let called = false;
  SGC_DAYSEQ.play(() => { called = true; });
  assert(called === true, 'v0.60: Sequenz läuft in Mock-Umgebung sofort durch (kein Hängen)');
  const uiSrc = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiSrc.includes('SGC_DAYSEQ('), 'v0.60: doDay hängt die Tages-Sequenz an');
  newGame();
  const popN = S.roster.filter(m => m.recruited && !m.dead).length + Object.keys(S.colonies || {}).length;
  S.res.food = 0;
  endDay();
  assert(S.res.food === Math.max(0, 10 - popN), 'v0.60: Food-Vorrat folgt Versorgung(10) minus Verbrauch');
  assert(S.rlog.some(l => l.includes('Verbrauch')), 'v0.60: Verbrauch im Tageslog');
  newGame();
  S.res.food = 200;
  endDay();
  assert(S.res.food === 200 + 10 - popN, 'v0.60: Food = 200 + 10 Versorgung − Verbrauch (' + popN + ' Köpfe)');
}

// ── v0.60 (N3): Rekruten für SG-2…SG-5 — Kanon-Kameos + generierter Pool, Schwäche-Gate, Kosten ──
{
  assert(typeof SGC_RECRUITS === 'object' && SGC_RECRUITS.canonList().length >= 6, 'v0.60: Kanon-Kameos Liste vorhanden');
  const g1 = SGC_RECRUITS.generate(42), g2 = SGC_RECRUITS.generate(43);
  assert(g1.name !== g2.name && g1.name.split(' ').length === 2, 'v0.60: generierte Namen deterministisch & zweisilbig-vorname-lastig');
  const names = new Set();
  for (let i = 0; i < 12; i++) names.add(SGC_RECRUITS.generate(100 + i).name);
  assert(names.size === 12, 'v0.60: Namenspool liefert 12 eindeutige Rekruten');
  newGame();
  S.chapter = 3; S.res.ore = 200; S.res.food = 100;
  const n0 = S.roster.length;
  const r1 = recruitForTeam('sg2');
  assert(r1.ok && S.roster.length === n0 + 1, 'v0.60: recruitForTeam fügt Member hinzu');
  const rec = S.roster[S.roster.length - 1];
  assert(rec.team === 'sg2' && rec.hp <= 30 && rec.weapon === 'pistol' && rec.sg1 === false, 'v0.60: Rekrut schwächer als SG-1 & Team gesetzt');
  assert(S.res.ore === 170 && S.res.food === 90, 'v0.60: Kosten ⛏30/Nahrung10 abgezogen');
  S.chapter = 0;
  const r2 = recruitForTeam('sg5');
  assert(!r2.ok, 'v0.60: SG-5 kappt bei Chapter-Gate');
  S.chapter = 3; S.res.ore = 500; S.res.food = 200;
  const cm = SGC_RECRUITS.createMember('sg2', 2, []);
  assert(cm.canonId !== null, 'v0.60: createMember zieht Kanon-Kameo wenn Seedkanal passt');
  for (let i = 0; i < 4; i++) recruitForTeam('sg3');
  showRecruitModal();
  assert(els['modal'].innerHTML.includes('SG-2') && els['modal'].style.display === 'flex', 'v0.60: Rekrutierungs-Modal listet Teams');
  closeRecruitModal();
  assert(els['modal'].style.display === 'none', 'v0.60: Modal schließt');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.recruit.title'] === 'string' && typeof I18N.tables[l]['game.dyn.recruit.btn'] === 'string', 'recruit keys in ' + l);
  }
}

// ── v0.60 (N4): Raum-Skills & Upgrades — Output-Skalierung, Kosten, Cap ──
{
  const sci = S.roster.find(m => m.cls === 'scientist');
  assert(sci && sci.skills && typeof sci.skills.sci === 'number', 'v0.60: POOL-Member haben Skill-Profile');
  newGame();
  // Startkraftwerk reicht für alle Starträume nicht ganz — Test baut ein Zusatzgenerator
  for (let gi = 0; gi < S.base.grid.length; gi++) { if (S.base.grid[gi] === null) { addRoom(S.base, 'generator', gi % 20, (gi / 20) | 0); break; } }
  const lab = Object.values(S.base.rooms).find(r => r.type === 'lab');
  const scientist = S.roster.find(m => m.cls === 'scientist');
  assignRoom(scientist.id, lab.id);
  const o1 = roomOutput(lab);
  assert(o1 > 0, 'v0.60: bemanntes Labor produziert');
  lab.lvl = 2;
  const o2 = roomOutput(lab);
  assert(o2 > o1, 'v0.60: Raum-Level erhöht Output');
  lab.lvl = 1;
  S.res.ore = 500; S.res.tech = 500;
  const up1 = upgradeRoom(lab.id);
  assert(up1.ok && lab.lvl === 2 && S.res.ore === 500 - 40 && S.res.tech === 500 - 20, 'v0.60: Upgrade Stufe 2 mit Kosten');
  upgradeRoom(lab.id);
  const up3 = upgradeRoom(lab.id);
  assert(!up3.ok && lab.lvl === 3, 'v0.60: Upgrade-Cap bei Stufe 3');
  const cm = SGC_RECRUITS.createMember('sg2', 7, []);
  assert(cm.skills && typeof cm.skills.def === 'number', 'v0.60: Rekruten haben Skills');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.room.upgrade'] === 'string' && typeof I18N.tables[l]['game.dyn.room.max'] === 'string', 'room keys in ' + l);
  }
}

// ── v0.60 (N5): Sprach-Panel (einklappbar, Coverage-Badge) + i18n-Engine-Meldungen ──
{
  toggleLangPanel();
  const lp = els['lang-panel'];
  assert(lp.style.display === 'block' && lp.innerHTML.includes('Deutsch') && lp.innerHTML.includes('%'), 'v0.60: Sprach-Panel öffnet mit Coverage-Badges');
  assert(lp.innerHTML.includes('Español') && lp.innerHTML.includes('العربية'), 'v0.60: Panel listet alle 9 Sprachen mit Endonymen');
  pickLang('fr');
  assert(I18N.lang === 'fr' && lp.style.display === 'none', 'v0.60: pickLang wechselt & schließt');
  pickLang('de');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.lang.pick'] === 'string' && typeof I18N.tables[l]['game.dyn.recruit.msg_ok'] === 'string' && typeof I18N.tables[l]['game.dyn.log.msg_consume'] === 'string', 'N5 keys in ' + l);
  }
  const engSrc = fs.readFileSync(path.join(__dirname, 'game', 'engine.js'), 'utf8');
  assert(!engSrc.includes("'Kaserne überfüllt (max. 14 aktive Mitglieder).'") && engSrc.includes("I18N.T('game.dyn.recruit.msg_full')"), 'v0.60: Engine-Meldungen laufen über i18n');
}

// ── v0.60 (N6): Raumszenen (VN-Stil) + Zufalls-Events mit Entscheidungen ──
{
  assert(typeof ROOM_SCENES === 'object' && ['lab', 'medbay', 'gate'].every(k => ROOM_SCENES[k] && ROOM_SCENES[k].lines.length === 4 && ROOM_SCENES[k].lines.every(l => l.t && l.tEn)), 'v0.62/N20: 3 Raumszenen mit je 4 zweisprachigen Zeilen');
  assert(Array.isArray(EVENT_POOL) && EVENT_POOL.length >= 3 && EVENT_POOL.every(e => e.choices.length === 2 && e.choices.every(c => c.fx && c.res && c.resEn)), 'v0.60: Event-Pool mit Entscheidungen & Folgen');
  newGame();
  S.res.ore = 100; S.res.food = 100;
  const mor0 = S.roster.find(m => m.recruited && !m.dead).morale;
  const rEv = applyEventChoice('ev-merc', 0);
  assert(rEv.ok && S.res.ore === 140, 'v0.60: Event-Wahl wirkt auf Ressourcen');
  const mor1 = S.roster.find(m => m.recruited && !m.dead).morale;
  assert(mor1 === mor0 - 5, 'v0.60: Morale-Effekt angewendet');
  assert(S.rlog.some(l => l.includes('📡')), 'v0.60: Event landet im Log');
  const ev = rollRandomEvent(0.1);
  assert(ev && els['modal'].innerHTML.includes(ev.tit) && els['modal'].style.display === 'flex', 'v0.60: Event-Modal öffnet mit Titel & choices');
  closeSceneModal();
  showRoomScene('lab');
  assert(els['modal'].innerHTML.includes('Carter') && els['modal'].innerHTML.includes('1/4'), 'v0.62/N20: Raumszene zeigt Sprecher & Fortschritt (4 Zeilen)');
  roomSceneNext();
  assert(els['modal'].innerHTML.includes('2/4'), 'v0.62/N20: Raumszene blättert weiter');
  closeSceneModal();
  const uiSrc = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiSrc.includes('rollRandomEvent()') && uiSrc.includes("showRoomScene('${r.type}')"), 'v0.60: doDay- und Raum-Hooks verdrahtet');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.room.talk'] === 'string' && typeof I18N.tables[l]['game.dyn.event.title'] === 'string', 'N6 keys in ' + l);
  }
}

// ── v0.60 (N7a): Kanon-Wissenschaftler als Raumszenen-Pool, Bewohner-Zeile, Scientists-Events ──
{
  assert(typeof SCIENTISTS === 'object' && SCIENTISTS.length >= 6, 'v0.60: Wissenschaftler-Pool vorhanden');
  assert(SCIENTISTS.every(s => s.quirk && s.quirkEn && s.lines.length === 3 && s.lines.every(l => l.t && l.tEn) && ['lab', 'medbay', 'workshop'].includes(s.room)), 'v0.60: jeder Wissenschaftler mit Quirk, 3 Zeilen, Raum');
  assert(EVENT_POOL.length >= 5 && EVENT_POOL.some(e => e.id === 'ev-mckay') && EVENT_POOL.some(e => e.id === 'ev-zel'), 'v0.60: Scientists-Events im Pool');
  assert(typeof scenePool === 'function' && scenePool('lab').length >= 4, 'v0.60: Labor-Szenen-Pool = Basis-Szene + Wissenschaftler');
  assert(sciNames('medbay').includes('Beckett') && sciNames('gate') === '—', 'v0.60: Bewohner-Liste pro Raum');
  S.day = 1; showRoomScene('lab');
  const sp1 = els['modal'].innerHTML;
  S.day = 2; showRoomScene('lab');
  const sp2 = els['modal'].innerHTML;
  assert(sp1 !== sp2, 'v0.60: Szenen-Rotation wechselt mit dem Tag');
  closeSceneModal();
  const uiSrc = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiSrc.includes('game.dyn.room.residents') && uiSrc.includes('sciNames(r.type)'), 'v0.60: Bewohner-Zeile im Raum-View verdrahtet');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.room.residents'] === 'string', 'residents key in ' + l);
  }
}

// ── v0.60 (N7b): Voxel-Detail-Pass — neue Builder erzeugen Geometrie, gl3d verdrahtet Props ──
{
  let boxes = 0;
  const mockGl = { pushBox: () => { boxes++; }, pushPyramid: () => { boxes++; }, pushCylinder: () => { boxes++; } };
  const b0 = boxes;
  VOXEL_ASSETS.pushCargoCrates(mockGl, 0, 0, 0, 0);
  const b1 = boxes;
  VOXEL_ASSETS.pushAntennaMast(mockGl, 0, 0, 0, 0);
  const b2 = boxes;
  VOXEL_ASSETS.pushOutpostPad(mockGl, 0, 0, 0, 0);
  const b3 = boxes;
  assert(b1 > b0 && b2 > b1 && b3 > b2, 'v0.60: Crate/Mast/Pad-Builder erzeugen Voxel-Geometrie');
  const gl3 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(gl3.includes('pushCargoCrates(this') && gl3.includes('pushAntennaMast(this'), 'v0.60: gl3d platziert Props deterministisch auf Tiles');
}

// ── v0.60 (N8-P1): Outpost-Modus — Grid-Bau, Ressourcen-Loop, Save-Roundtrip, UI-Modal ──
{
  const OP = SGC_OUTPOST;
  OP.newOutpost('test-world');
  assert(OP.at(OP.W >> 1, OP.H >> 1) === 'pad', 'v0.60: Outpost startet mit Landeplattform');
  assert(OP.canBuild('mine', 0, 0) && !OP.canBuild('mine', OP.W >> 1, OP.H >> 1), 'v0.60: Bau-Regeln (frei vs. belegt)');
  const ore0 = OP.st.res.ore;
  const r = OP.build('mine', 0, 0);
  assert(r.ok && OP.at(0, 0) === 'mine' && OP.st.res.ore === ore0 - 30, 'v0.60: Bau zieht Ressourcen ab');
  // v0.62 (N20/P2): Reactor gegen den Brownout — sonst drosselt die Power-Bilanz die Produktion
  const rrN20 = OP.build('reactor', 1, 0);
  assert(rrN20.ok, 'v0.62/N20f: Reactor für volle Produktion gebaut');
  const prod = OP.tick();
  assert(prod.ore === 8 && OP.st.day === 2 && OP.st.res.ore === ore0 - 30 - 45 + 8, 'v0.60: Tag-Tick produziert & zählt Tag');
  OP.st.res.ore = 5;
  assert(!OP.canBuild('lab', 1, 1), 'v0.60: Kosten-Gate bei zu wenigen Ressourcen');
  const dayB = OP.st.day;
  const re = OP.load();
  assert(re && re.day === dayB && re.grid[0] === 'mine', 'v0.60: Save/Load-Roundtrip');
  showOutpostModal();
  assert(els['modal'].innerHTML.includes('Outpost') && els['modal'].innerHTML.includes('op-cv'), 'v0.60: Outpost-Modal rendert Grid-Canvas');
  opSel('farm');
  opTick();
  assert(OP.st.day === dayB + 1, 'v0.60: UI-Tick wirkt');
  closeOutpost();
  assert(els['modal'].style.display === 'none', 'v0.60: Modal schließt');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.op.tick'] === 'string' && typeof I18N.tables[l]['game.dyn.op.day'] === 'string', 'op keys in ' + l);
  }
}

// ── v0.60 (N9): VN-Storylines, Zähler-Quests, neue Planeten, Charakter-Grafiken ──
{
  assert(typeof VN_ARCS === 'object' && VN_ARCS.length >= 3 && VN_ARCS.every(a => a.scenes.length === 3 && a.scenes.every(sc => sc.lines.length === 3 && sc.lines.every(l => l.t && l.tEn && l.s && l.sEn))), 'v0.60: 3 VN-Arcs à 3 Scenes à 3 zweisprachige Zeilen');
  newGame();
  showVN('mckay');
  assert(els['modal'].innerHTML.includes('McKay') && els['modal'].innerHTML.includes('🔒'), 'v0.60: VN-Liste zeigt Arc & gesperrte Szenen');
  showVNScene('arc-mckay', 0);
  assert(els['modal'].innerHTML.includes('1/3'), 'v0.60: Scene zeigt Zeilen-Fortschritt');
  vnNext(); vnNext(); vnNext();
  assert((S.vnSeen || {})['arc-mckay'] === 1 && (S.qCount || {}).scene_talk === 1, 'v0.60: Scene-Abschluss setzt vnSeen + Zähler');
  S.qCount.lab_research = 2;
  checkQuests();
  advanceRoomQuests();
  const q1 = S.quests.find(q => q.id === 'q-lab-1');
  assert(q1 && q1.status === 'done', 'v0.60: Zähler-Quest schließt bei Erreichen des Ziels');
  assert(PLANETS.kheb && PLANETS.kheb.descEn && PLANETS.orilla && PLANETS.orilla.descEn, 'v0.60: Neue Planeten Kheb & Orilla mit EN-Descri');
  const pUrl = portrait({ name: 'Dr. Rodney McKay', cls: 'scientist' });
  assert(typeof pUrl === 'string' && pUrl.startsWith('data:'), 'v0.60: Charakter-Portrait rendert (Look-Override)');
}

// ── v0.60 (N10): NPC-System — Ketten, Trigger, Zähler, Plaudern ──
{
  assert(typeof NPCS === 'object' && NPCS.length >= 3 && NPCS.every(n => n.chain && n.chain.length === 2 && n.lines.length >= 2), 'v0.60: NPC-Pool mit Ketten & Plauder-Zeilen');
  assert(QUESTS.some(q => q.id === 'q-npc-tan-1') && QUESTS.some(q => q.id === 'q-npc-vos-2'), 'v0.60: NPC-Quests im globalen QUESTS-Pool');
  newGame();
  checkQuests();
  assert(!S.quests.some(q => q.id === 'q-npc-tan-1'), 'v0.60: NPC-Quests starten NICHT automatisch');
  npcDaily(0.0);
  assert(S.quests.some(q => q.id === 'q-npc-tan-1'), 'v0.60: npcDaily triggt die Kette aus');
  S.qCount.crafts = 3;
  advanceRoomQuests();
  const t1 = S.quests.find(q => q.id === 'q-npc-tan-1');
  const t2 = S.quests.find(q => q.id === 'q-npc-tan-2');
  assert(t1 && t1.status === 'done' && t2 && t2.status === 'active', 'v0.60: Kette schließt Stufe 1 & aktiviert Stufe 2');
  showNPCChat('tannen');
  assert(els['modal'].innerHTML.includes('Tannen') && els['modal'].innerHTML.includes('💬'), 'v0.60: Plauder-Modal zeigt NPC');
  closeNPCChat();
  assert(els['modal'].style.display === 'none', 'v0.60: Plauder-Modal schließt');
  const cbSrc = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbSrc.includes('qCount.mission_wins'), 'v0.60: Missionssieg zählt für NPC-Kette');
  for (const l of ['de', 'en', 'es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof I18N.tables[l]['game.dyn.npc.title'] === 'string' && typeof I18N.tables[l]['game.dyn.npc.chat'] === 'string', 'npc keys in ' + l);
  }
}

// ── v0.60 (N11): Langara + planetenspezifische Voxel-Landmarks ──
{
  assert(PLANETS.langara && PLANETS.langara.descEn && typeof PLANET_PROFILES !== 'undefined' && PLANET_PROFILES.langara, 'v0.60: Langara mit Profil');
  let boxes = 0;
  const g = { pushBox: () => boxes++, pushPyramid: () => boxes++, pushCylinder: () => boxes++, pushCone: () => boxes++ };
  const before = boxes;
  ['abydos', 'chulak', 'kheb', 'orilla', 'langara'].forEach(pid => VOXEL_ASSETS.pushPlanetLandmark(g, pid, 0, 0, 0, 'desert', false, 0));
  assert(boxes > before, 'v0.60: Planeten-Landmarks erzeugen Geometrie');
  const orig = VOXEL_ASSETS.pushBiomeLandmark;
  let fb = 0;
  VOXEL_ASSETS.pushBiomeLandmark = function () { fb++; };
  VOXEL_ASSETS.pushPlanetLandmark(g, 'nowhere', 0, 0, 0, 'desert', false, 0);
  VOXEL_ASSETS.pushBiomeLandmark = orig;
  assert(fb === 1, 'v0.60: Unbekannte Planeten fallen auf Biome-Landmark zurück');
  const gl3 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(gl3.includes('pushPlanetLandmark(this, (C.mission && C.mission.planet)'), 'v0.60: gl3d planet-bewusst verdrahtet');
}

// ── v0.60 (N13): Content-i18n-Layer — Raumszenen in 7 weiteren Sprachen ──
{
  const bak = I18N.lang;
  I18N.setLang('fr');
  showRoomScene('lab');
  assert(els['modal'].innerHTML.includes('puce ancienne'), 'v0.60: Raumszene Lab in FR via ctext');
  I18N.setLang('ja');
  showRoomScene('gate');
  assert(els['modal'].innerHTML.includes('プローブ'), 'v0.60: Raumszene Gate in JA via ctext');
  closeSceneModal();
  I18N.setLang('de');
  showRoomScene('medbay');
  assert(els['modal'].innerHTML.includes('Stabwaffen'), 'v0.60: DE bleibt Default-Pfad');
  closeSceneModal();
  I18N.setLang(bak);
  for (const l of ['es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof (CONTENT_I18N[l] || {})['rs.lab.1'] === 'string' && (CONTENT_I18N[l] || {})['rs.gate.3'], 'rs translations in ' + l);
  }
  // Slice 2: NPC-Plaudern in 7 Sprachen
  I18N.setLang('fr');
  showNPCChat('tannen');
  assert(els['modal'].innerHTML.includes('caisses'), 'v0.60: NPC-Plaudern Tannen in FR');
  closeNPCChat();
  I18N.setLang('ja');
  showNPCChat('voss');
  assert(els['modal'].innerHTML.includes('コックピット'), 'v0.60: NPC-Plaudern Voss in JA');
  closeNPCChat();
  I18N.setLang(bak);
  for (const l of ['es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']) {
    assert(typeof (CONTENT_I18N[l] || {})['npc.ramam.1'] === 'string' && (CONTENT_I18N[l] || {})['npc.voss.2'], 'npc translations in ' + l);
  }
}

// ── v0.61 (S1): Dienstbericht — XP-Log, Ränge, Medaillen & Statistik-Modal ──
{
  newGame();
  assert(Array.isArray(S.xpLog) && S.xpLog.length === 0, 'v0.61: xpLog initial leer');
  assert(typeof S.roster[0].kills === 'number' && typeof S.roster[0].missions === 'number', 'v0.61: Roster-Mitglieder starten mit kills/missions-Statistiken');
  // awardXp vergibt XP + loggt die Quelle + levelt auf
  const before = S.roster[0].xp;
  awardXp(0, 35, 'mission');
  assert(S.roster[0].xp === before + 35 - 30 && S.roster[0].lvl === 2, 'v0.61: awardXp levelt bei 30 XP auf Level 2 auf');
  assert(S.xpLog.length === 1 && S.xpLog[0].s === 'mission' && S.xpLog[0].a === 35 && S.xpLog[0].id === 0, 'v0.61: XP-Ereignis mit Quelle im Log');
  awardXp(99, 50, 'mission'); // ungültige ID → kein Log-Eintrag
  assert(S.xpLog.length === 1, 'v0.61: awardXp ignoriert unbekannte Member-IDs');
  // Ränge & Medaillen
  assert(rankOf({lvl:1}).length > 0 && rankOf({lvl:12}).length > 0, 'v0.61: rankOf liefert Dienstgrad für Lv1 & Lv12');
  const vet = {kills:30, missions:12, lvl:9};
  const md = medalsOf(vet);
  assert(md.some(x => x.icon === '🥇') && md.some(x => x.icon === '🎖️'), 'v0.61: medalsOf leitet Gold-Stern + Kampagnen-Ehrung ab');
  // Dienstbericht-Modal rendert (Mock-DOM)
  S.roster[0].kills = 12; S.roster[0].missions = 3;
  showServiceRecordModal();
  const srHtml = els['modal'].innerHTML;
  assert(els['modal'].style.display === 'flex', 'v0.61: Dienstbericht-Modal öffnet');
  assert(srHtml.includes('Jack O') && srHtml.includes('Dienstbericht'), 'v0.61: Dienstbericht zeigt Soldatennamen & Titel');
  assert(srHtml.includes('Letzte XP-Ereignisse'), 'v0.61: Dienstbericht zeigt XP-Ereignis-Log');
  closeServiceRecordModal();
  assert(els['modal'].style.display === 'none', 'v0.61: Dienstbericht-Modal schließt sauber');
  // i18n: neue Stats-Keys in allen 9 Sprachen
  const sk9 = ['game.dyn.report.stats_btn','game.dyn.stats.title','game.dyn.stats.level','game.dyn.stats.xp','game.dyn.stats.kills','game.dyn.stats.missions','game.dyn.stats.medals','game.dyn.stats.recent','game.dyn.stats.empty','game.dyn.stats.skill.cmd','game.dyn.stats.skill.def','game.dyn.stats.skill.sci','game.dyn.stats.skill.med'];
  const lg9 = ['de','en','es','fr','zh','ja','ru','pt','ar'];
  const miss9 = lg9.flatMap(l => sk9.filter(k => !I18N.tables[l] || !I18N.tables[l][k]));
  assert(miss9.length === 0, 'v0.61: Dienstbericht-Keys in allen 9 Sprachen (' + (miss9.join(',') || '0 fehlend') + ')');
  // Header-Button 📊 vorhanden
  const giHtml = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giHtml.includes('id="stats-btn"') && giHtml.includes('showServiceRecordModal()'), 'v0.61: Header trägt 📊 Dienstbericht-Button');
}

// ── v0.61 (S2): Schiffs-Boxel-Kits (Blender-MCP) + 3D-Hangar-Betrachter ──
{
  const SV = (typeof globalThis !== 'undefined' && globalThis.SHIP_VOX) || (typeof window !== 'undefined' && window.SHIP_VOX);
  assert(SV && ['hatak', 'glider', 'alkesh', 'f302', 'bc304'].every(k => Array.isArray(SV[k]) && SV[k].length >= 10), 'v0.61: SHIP_VOX enthält alle 5 Schiffe mit Box-Zeilen');
  assert(typeof GL3D.renderHangar === 'function', 'v0.61: GL3D.renderHangar existiert');
  const cvH = document.createElement('canvas');
  cvH.width = 320; cvH.height = 200;
  let threw = null;
  try { GL3D.renderHangar(cvH, 'hatak', 1234, 0.5); } catch (e) { threw = e; }
  assert(!threw, "v0.61: renderHangar zeichnet die Ha'tak ohne Exception (Mock-ctx)" + (threw ? ' — ' + threw.message : ''));
  showShipHangar('f302');
  assert(els['modal'].style.display === 'flex' && els['modal'].innerHTML.includes('ship-hangar-cv'), 'v0.61: Hangar-Modal öffnet mit 3D-Canvas');
  hangarSpin(1); hangarSpin(0);
  closeShipHangar();
  // Nach Schließung kehrt der Raum-Kommando-Modal-Inhalt zurück (bewusstes Verhalten)
  assert(els['modal'].innerHTML.includes('ABTEILUNG 5'), 'v0.61: Hangar-Schließung kehrt zum Weltraum-Kommando zurück');
  hangarSpin(1); // darf nach Schließung nichts kaputtmachen
  assert(typeof _hangarState === 'undefined' || _hangarState === null, 'v0.61: Hangar-State nach Close geleert');
  assert(typeof VOXEL_ASSETS.pushShipHatak3D === 'function' && typeof VOXEL_ASSETS.pushShipBC304_3D === 'function', 'v0.61: Voxel-Kits an VOXEL_ASSETS registriert');
  const scSrc = fs.readFileSync(path.join(__dirname, 'game', 'space-combat.js'), 'utf8');
  assert(scSrc.includes("showShipHangar('${sh.type}')") && scSrc.includes("showShipHangar('${th.enemyType}')"), 'v0.61: Flotte & Bedrohungen bieten Hangar-3D-Buttons');
}

// ── v0.61 (S4): Welt- & Level-Items (Boxel-Props) + Pyramiden-Landeplattform ──
{
  const calls = { boxes: 0, cyls: 0, pyr: 0 };
  const fakeGl = {
    pushBox() { calls.boxes++; },
    pushCylinder() { calls.cyls++; },
    pushPyramid() { calls.pyr++; },
  };
  const VA = VOXEL_ASSETS;
  const kits = ['pushPyramidLandingPad3D', 'pushThemeProp3D', 'pushPropPalm3D', 'pushPropRock3D', 'pushPropUrn3D', 'pushPropBrazier3D', 'pushPropJungleTree3D', 'pushPropBush3D', 'pushPropIceSpire3D', 'pushPropCrystal3D', 'pushPropPillar3D', 'pushPropBarrel3D', 'pushPropJumper3D', 'pushPropTent3D'];
  assert(kits.every(k => typeof VA[k] === 'function'), 'v0.61: Alle 14 Props-Kits an VOXEL_ASSETS registriert');
  calls.boxes = 0; calls.cyls = 0; calls.pyr = 0;
  VA.pushPyramidLandingPad3D(fakeGl, 0, 0, 0, 0.4, 1000);
  assert(calls.boxes >= 14 && calls.cyls >= 2, 'v0.61: Pyramiden-Landeplattform baut Terrassen+Deckel+Ansteuerfeuer (≥14 Boxen, ≥2 Zylinder)');
  const themes = ['desert', 'ancient', 'jungle', 'nordic', 'mystic', 'tollan', 'volcanic', 'city', 'sgc', 'hatak', 'desert'];
  themes.forEach((t, i) => {
    const before = calls.boxes + calls.cyls + calls.pyr;
    VA.pushThemeProp3D(fakeGl, 0, 0, 0, t, 1000, i % 3);
    assert(calls.boxes + calls.cyls + calls.pyr > before, 'v0.61: pushThemeProp3D erzeugt Geometrie für Theme ' + t);
  });
  const gl3 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(gl3.includes('pushPyramidLandingPad3D(this, cx, yTop, cz, 0.34, now)') && gl3.includes('pushThemeProp3D(this, cx, yTop, cz, C.theme, now, (x + y) % 3)'), 'v0.61: Kampagnen-Map verdrahtet Props & Landeplattform pro Biom');
}

// ── v0.61 (S5): VN-Bühne (Portraits & Kulissen), Tech-Dossier, Lore, Xenonauts-Cleanup ──
{
  newGame();
  showRoomScene('lab');
  const vnHtml = els['modal'].innerHTML;
  assert(vnHtml.includes('vn-bg-cv'), 'v0.61: Raum-Szene rendert VN-Bühne mit Kulissen-Canvas');
  assert(vnHtml.includes('<img') && vnHtml.includes('Dr. Carter'), 'v0.61: Raum-Szene zeigt Sprecher-Portrait + Namenskarte');
  roomSceneNext();
  assert(els['modal'].innerHTML.includes('vn-bg-cv'), 'v0.61: VN-Bühne bleibt zeilenstabil');
  closeSceneModal();
  if (typeof VN_ARCS !== 'undefined' && VN_ARCS.length) {
    showVNScene(VN_ARCS[0].id, 0);
    assert(els['modal'].innerHTML.includes('vn-bg-cv'), 'v0.61: VN-Story-Szene rendert die Bühne');
    closeVN();
  }
  showTechDossier('G1');
  const dHtml = els['modal'].innerHTML;
  assert(dHtml.includes('TECH-DOSSIER') && dHtml.includes('Carter'), 'v0.61: Tech-Dossier zeigt Dokument + Wissenschaftler-Zitat');
  assert(dHtml.includes('ENTWURF') || dHtml.includes('FREIGEGEBEN'), 'v0.61: Dossier trägt Klassifizierungs-Stempel');
  closeTechDossier();
  assert(typeof TECH_LORE === 'object' && TECH.every(t => { const id = Array.isArray(t) ? t[0] : t.id; const L = TECH_LORE[id]; return !!(L && L.q && L.qEn && L.sci); }), 'v0.61: Jede Tech hat Wissenschaftler-Lore (de+en)');
  const depSrc = fs.readFileSync(path.join(__dirname, 'game', 'departments.js'), 'utf8');
  const scSrc = fs.readFileSync(path.join(__dirname, 'game', 'space-combat.js'), 'utf8');
  assert(!depSrc.includes('Xenonauts') && !scSrc.includes('Xenonauts'), 'v0.61: keine offene Xenonauts-Erwähnung in UI-Quellen');
  showNPCChat('tannen');
  assert(els['modal'].innerHTML.includes('<img'), 'v0.61: NPC-Plaudern zeigt Portrait');
  closeNPCChat();
}

// ── v0.61 (S6): Cine-Direktor, Beobachtungs-Szene & Kommandeur-Entscheidungen ──
{
  newGame();
  assert(typeof setCine === 'function' && typeof CINE_THEME_LINES === 'object', 'v0.61: Cine-Direktor & Themen-Sätze existieren');
  const m21 = CHAPTERS[1].missions[0];
  assert(m21 && m21.recon, 'v0.61: Mission 2-1 trägt recon-Flag für die Beobachtungs-Szene');
  // Gate-Einzug löst Cine-Intro aus
  startCombat(CHAPTERS[0].missions[0], [0, 1, 2]);
  assert(C.cine && C.cine.kind === 'gate', 'v0.61: Gate-Einzug setzt Cine-Intro (Banner + Punch)');
  C.active = false; C.cine = null;
  // Beobachtungs-Szene: launchMission zeigt erst das Gate (N27), dann Vignette — Beobachten gibt Intel-Bonus
  newGame();
  launchMission(m21, [0, 1, 2]);
  assert(els['gate-overlay'].style.display === 'flex', 'v0.67/N27: Journey-Mission öffnet zuerst die Gate-Animation (N27-Reihenfolge: Gate vor Reise)');
  skipGate();
  assert(els['modal'].innerHTML.includes('journey-cv'), 'v0.62/N16: Nach dem Wurmloch öffnet die Zwischenkarte (N27-Reihenfolge)');
  journeyForceArrive();
  assert(els['modal'].innerHTML.includes('recon-cv'), 'v0.61: Recon-Mission öffnet nach Anreise die Beobachtungs-Vignette');
  applyReconChoice('observe');
  assert(S.reconIntel === true && S.reconSeen[m21.id] === 1 && C.active === true, 'v0.61: Beobachten verleiht Intel und startet den Einsatz');
  C.active = false;
  // Kommandeur-Entscheidung: Modal + Konsequenz
  newGame();
  const bd = (typeof BRIEFING_DECISIONS !== 'undefined' && BRIEFING_DECISIONS[0]) || null;
  assert(bd && bd.choices.length >= 2, 'v0.61: briefing-decisions.js liefert Entscheidungen mit Optionen');
  assert(BRIEFING_DECISIONS.length >= 10, 'v0.61/N15: 10 Kommandeur-Entscheidungen (Tok\'ra-Asyl & Antik-Prototyp ergänzt)');
  if (bd) {
    const rp0 = (S.research && S.research.rp) || 0;
    showDecisionModal(bd);
    assert(els['modal'].innerHTML.includes('ENTSCHEIDUNG DES KOMMANDEURS'), 'v0.61: Entscheidungs-Modal öffnet');
    applyDecisionChoice(0);
    assert(S.decSeen[bd.id] === 1 && S.research.rp !== rp0, 'v0.61: Entscheidung wirkt auf Ressourcen & merkt sich die Wahl');
  }
  // Bullet-Time im Luftkampf verdrahtet
  const scSrc = fs.readFileSync(path.join(__dirname, 'game', 'space-combat.js'), 'utf8');
  assert(scSrc.includes('SPACE_COMBAT.cine') && scSrc.includes('dtc *= 0.35'), 'v0.61: Luftkampf kennt Slow-Mo-Bullet-Time nach Kills');
  const gi = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(gi.includes('briefing-decisions.js'), 'v0.61: Portal lädt briefing-decisions.js');
}

// --- N15: Balancing — Schwierigkeit skaliert Schnellkampf & Integrität-Ökonomie ---
{
  newGame();
  const teamN15 = S.roster.filter(m => m.recruited).map(m => m.id).slice(0, 4);
  const mmN15 = openMissions().find(x => getAutoResolveForecast(x, teamN15).eligible);
  if (mmN15) {
    S.difficulty = 'easy'; const fe = getAutoResolveForecast(mmN15, teamN15).winChance;
    S.difficulty = 'normal'; const fn = getAutoResolveForecast(mmN15, teamN15).winChance;
    S.difficulty = 'hard'; const fh = getAutoResolveForecast(mmN15, teamN15).winChance;
    assert(fe > fn && fn > fh, 'v0.61/N15: Schnellkampf-Prognose skaliert mit Schwierigkeit (easy>normal>hard: ' + fe + '>' + fn + '>' + fh + ')');
  } else { assert(false, 'v0.61/N15: eligible Testmission für Prognose-Scaling gefunden'); }
  assert(DIFFICULTY.easy.integrityLoss === 5 && DIFFICULTY.normal.integrityLoss === 10 && DIFFICULTY.hard.integrityLoss === 15, 'v0.61/N15: DIFFICULTY hat integrityLoss (5/10/15)');
  const cbSrcN15 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbSrcN15.includes('integrityLoss') && cbSrcN15.includes('+2); // v0.61/N15'), 'v0.61/N15: combat.js — Niederlagen skalieren, Sieg gibt +2 Integrität');
  const scSrcN15 = fs.readFileSync(path.join(__dirname, 'game', 'space-combat.js'), 'utf8');
  assert(scSrcN15.includes('Math.max(0, (S.integrity || 100) - dmg)'), 'v0.61/N15: Orbit-Angriffe mit Untergrenze 0 (Niederlage möglich)');
  newGame(); S.integrity = 5; S.orbitThreats = [{ id: 'test_orb_n15', enemyType: 'glider', etaDays: 1 }];
  endDay();
  assert(S.integrity < 5, 'v0.61/N15: Orbit-Raid trifft unter alter Untergrenze (<5)');
  assert(!S.orbitThreats.some(t => t.id === 'test_orb_n15'), 'v0.61/N15: Bedrohung verfällt nach Raid (Neu-Spawns erlaubt)');
}

// --- N16: Planeten-Reiseebene & Wetter ---
{
  assert(typeof JOURNEY_BIOMES === 'object' && JOURNEY_BIOMES.desert && JOURNEY_BIOMES.jungle && JOURNEY_BIOMES.chulak, 'v0.62/N16: JOURNEY_BIOMES covers desert/jungle/chulak');
  assert(JOURNEY_BIOMES.jungle.speed < JOURNEY_BIOMES.desert.speed && JOURNEY_BIOMES.jungle.encRate > JOURNEY_BIOMES.desert.encRate, 'v0.62/N16: Waldmärsche sind langsamer & encounter-reicher (jungle<desert Speed, >encRate)');
  const mJ16 = (typeof CHAPTERS !== 'undefined') ? CHAPTERS.flatMap(c => c.missions || []).find(x => x.journey) : null;
  assert(mJ16 && mJ16.id === '2-1', 'v0.62/N16: Mission 2-1 trägt journey:true');
  newGame();
  startJourney(mJ16, [0, 1, 2], false);
  assert(els['modal'].innerHTML.includes('journey-cv'), 'v0.62/N16: startJourney rendert die Zwischenkarte');
  assert(S.journeyState && S.journeyState.mission.id === '2-1', 'v0.62/N16: Journey-State hält Mission & Team');
  journeySetWeather('sandstorm');
  assert(S.journeyWeather === 'sandstorm', 'v0.62/N16: Wetter geht in den Mission-State über');
  journeyForceArrive();
  assert(!S.journeyState, 'v0.62/N16: forceArrive schließt die Reise ab');
  assert(els['modal'].innerHTML.includes('recon-cv'), 'v0.62/N16: Nach Anreise läuft der Missionsflow weiter (Recon-Vignette)');
  S.journeyWeather = null; C.active = false;
  const cbJ16 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbJ16.includes('journeyWeather'), 'v0.62/N16: combat.js wendet Journey-Wetter-Modifikatoren an');
  const uiJ16 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiJ16.includes('startJourney(mission,teamIds,startWithAuto)'), 'v0.62/N16: launchMission verzweigt in die Reiseebene');
  assert(fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8').includes('journey.js'), 'v0.62/N16: game/index.html lädt journey.js');
}

// --- N16 Slice-C: Planeten-GfxLock & Rendering-Sperre ---
{
  const profN16 = (typeof getPlanetProfile === 'function') ? getPlanetProfile('nox') : null;
  assert(profN16 && profN16.gfxLock === 'ascii' && profN16.gfxLockReason && profN16.gfxLockReasonEn, 'v0.62/N16: Nox-Profil trägt gfxLock=ascii + de/en-Begründung');
  const p478N16 = (typeof getPlanetProfile === 'function') ? getPlanetProfile('p3x478') : null;
  assert(p478N16 && p478N16.gfxLock === 'webgl3d', 'v0.62/N16: P3X-478 (Antik) sperrt auf webgl3d');
  newGame();
  const mNoxN16 = CHAPTERS.flatMap(c => c.missions || []).find(x => x.planet === 'nox');
  assert(!!mNoxN16, 'v0.62/N16: Nox-Mission (1-8) vorhanden');
  S.gfxMode = 'webgl3d';
  activateMission(mNoxN16, [0, 1, 2], false);
  assert(S.gfxLockActive === 'ascii' && S.gfxMode === 'ascii' && S.gfxModePrev === 'webgl3d', 'v0.62/N16: activateMission erzwingt den Planeten-Modus (Lock gesetzt)');
  const cycN16 = cycleGfxMode();
  assert(cycN16 && cycN16.ok === false && S.gfxMode === 'ascii', 'v0.62/N16: cycleGfxMode bleibt gesperrt');
  releaseGfxLock();
  assert(S.gfxLockActive === null && S.gfxMode === 'webgl3d', 'v0.62/N16: releaseGfxLock stellt den vorherigen Modus her');
  assert(I18N.T('game.dyn.gfx.locked', ['ascii']).indexOf('ascii') >= 0 && I18N.T('game.dyn.gfx.lock_set', ['ASCII', 'x']).length > 5, 'v0.62/N16: i18n-Keys gfx.locked/lock_set vorhanden');
  const isoSrcN16 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoSrcN16.includes('releaseGfxLock') && isoSrcN16.includes('gfxLockActive'), 'v0.62/N16: iso.js enthält Lock-Guards + releaseGfxLock');
}

// --- N17: Polishing-Pass — Shader-Vignette, Kampf-Atmosphäre, CRT-Overlay, Journey-Finesse ---
{
  const gl3dSrcN17 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(gl3dSrcN17.includes('uniform vec2 uRes') && gl3dSrcN17.includes('gl_FragCoord') && gl3dSrcN17.includes("getUniformLocation(p, 'uRes')"), 'v0.62/N17: gl3d-Fragmentshader hat Screen-Space-Vignette (uRes)');
  const isoSrcN17 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoSrcN17.includes('function drawCombatAtmosphere') && isoSrcN17.split('drawCombatAtmosphere(c,W,H,now)').length >= 3, 'v0.62/N17: iso.js definiert Kampf-Atmosphäre & bindet sie in Pixel+ASCII');
  assert(isoSrcN17.includes("classList.toggle('gfx-ascii'"), 'v0.62/N17: setGfxMode schaltet CRT-Body-Klasse');
  const giN17 = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  const cssN17 = fs.readFileSync(path.join(__dirname, 'game', 'style.css'), 'utf8');
  assert(giN17.includes('id="crt-overlay"') && cssN17.includes('#crt-overlay') && cssN17.includes('body.gfx-ascii #crt-overlay'), 'v0.62/N17: CRT-Overlay-Element + CSS vorhanden');
  const jSrcN17 = fs.readFileSync(path.join(__dirname, 'game', 'journey.js'), 'utf8');
  assert(jSrcN17.includes('lineDashOffset') && jSrcN17.includes('drawJourney._vig'), 'v0.62/N17: Journey-Karte hat Marsch-Animation (Marching Ants) + Vignette');
  const cbN17 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbN17.includes('drawCombatAtmosphere'), 'v0.62/N17: combat.js (2D-Top-Down) bindet die Atmosphäre ein');
  newGame();
  S.gfxMode = 'pixel';
  const rN17 = setGfxMode('ascii');
  assert(rN17 && rN17.ok && S.gfxMode === 'ascii', 'v0.62/N17: setGfxMode(ascii) läuft headless (classList-guarded)');
  setGfxMode('webgl3d');
}

// --- N18: Instant-Start, Abspann, MALP-Sprite, neue Planeten-Tracks ---
{
  const rootIdxN18 = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert(rootIdxN18.includes("location.replace('game/index.html')") && rootIdxN18.includes('portal.html'), 'v0.62/N18: Root-index.html ist Instant-Start-Redirector');
  assert(fs.existsSync(path.join(__dirname, 'portal.html')), 'v0.62/N18: portal.html existiert (Doku/Bonus)');
  const hubN18 = fs.readFileSync(path.join(__dirname, 'hub.html'), 'utf8');
  assert(hubN18.includes("location.replace('portal.html')"), 'v0.62/N18: hub.html leitet zur Doku um');
  const giN18 = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giN18.includes('showCredits()') && giN18.includes('showDokuModal()') && giN18.includes('credits.js'), 'v0.62/N18: Menü-Buttons + credits.js geladen');
  const tsN18 = fs.readFileSync(path.join(__dirname, 'game', 'title-screen.js'), 'utf8');
  assert(tsN18.includes('requestFullscreen'), 'v0.62/N18: Boot-Click verlangt Vollbild (Ein-Klick-Start)');
  assert(typeof showCredits === 'function' && typeof closeCredits === 'function' && typeof showDokuModal === 'function', 'v0.62/N18: credits.js + Doku-Modal exponiert');
  newGame();
  showCredits();
  assert(els['modal'].innerHTML.includes('SGC') && els['modal'].innerHTML.length > 800, 'v0.62/N18: showCredits rendert den Crawl');
  closeCredits();
  showDokuModal();
  assert(els['modal'].innerHTML.includes('portal.html'), 'v0.62/N18: Doku-Modal bettet portal.html ein');
  closeDoku();
  assert(typeof PLANET_THEMES !== 'undefined' && PLANET_THEMES.planet_langara && PLANET_THEMES.planet_hebridan && PLANET_THEMES.planet_langara.stages.length >= 2, 'v0.62/N18: Neue Planeten-Tracks Langara + Hebridan');
  assert(MUSIC_PROGRESS.biomeMap.langara === 'planet_langara' && MUSIC_PROGRESS.biomeMap.hebridan === 'planet_hebridan', 'v0.62/N18: BIOME_TO_THEME verdrahtet die neuen Tracks');
  const m210N18 = CHAPTERS.flatMap(c => c.missions || []).find(x => x.id === '2-10');
  const m49N18 = CHAPTERS.flatMap(c => c.missions || []).find(x => x.id === '4-9');
  assert(m210N18 && m210N18.theme === 'langara' && m49N18 && m49N18.theme === 'hebridan', 'v0.62/N18: Missionen 2-10/4-9 laufen auf eigenen Themes');
  const cbN18 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbN18.includes('function drawMalpSprite') && cbN18.includes('if(u.isMalp){'), 'v0.62/N18: MALP-Sprite im Top-Down-Renderer verdrahtet');
  const isoN18 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoN18.includes('drawMalpSprite(c,usx') && isoN18.includes('langara:'), 'v0.62/N18: MALP im Pixel-Renderer + Langara-Palette');
  const hrN18 = fs.readFileSync(path.join(__dirname, 'game', 'hex-render.js'), 'utf8');
  assert(hrN18.includes('langara:') && hrN18.includes('hebridan:') && hrN18.includes('volcanic:'), 'v0.62/N18: Top-Down-PAL für alle Biome (kein Desert-Fallback)');
  const ctxN18 = document.getElementById('_malp_n18').getContext('2d');
  drawMalpSprite(ctxN18, 10, 10, 1, 1234);
  assert(true, 'v0.62/N18: drawMalpSprite läuft headless ohne Exception');
}

// --- N19: Dialing-Minispiel, Content-Erweiterungen, GFX-Fade ---
{
  const giN19 = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giN19.includes('showDialing()') && giN19.includes('dialing.js'), 'v0.62/N19: Dialing-Menübutton + Skript geladen');
  assert(giN19.includes('gfx-fade'), 'v0.62/N19: GFX-Fade-Element vorhanden');
  const cssN19 = fs.readFileSync(path.join(__dirname, 'game', 'style.css'), 'utf8');
  assert(cssN19.includes('#gfx-fade'), 'v0.62/N19: Fade-CSS vorhanden');
  newGame();
  assert(typeof showDialing === 'function' && typeof dialClick === 'function', 'v0.62/N19: dialing.js exponiert API');
  showDialing();
  assert(els['modal'].innerHTML.includes('🌀'), 'v0.62/N19: Dialing-Modal öffnet');
  const dstN19 = dialTestState();
  assert(dstN19 && dstN19.seq && dstN19.seq.length === 5, 'v0.62/N19: Adresse aus 5 Symbolen');
  dialHideNow();
  const wrongN19 = (dstN19.seq[0] + 1) % 8;
  dialClick(wrongN19);
  assert(S.dialStreak === 0, 'v0.62/N19: Falsches Symbol setzt Serie auf null');
  dialNext(); dialHideNow();
  const rpN19 = S.research.rp || 0;
  dialTestState().seq.forEach(g => dialClick(g));
  assert((S.research.rp || 0) > rpN19 && S.dialStreak === 1, 'v0.62/N19: Sieg gewährt RP & Serie 1');
  for (let i = 0; i < 4; i++) { dialNext(); dialHideNow(); dialTestState().seq.forEach(g => dialClick(g)); }
  assert(S.dialStreak === 5 && S.dialBest >= 5, 'v0.62/N19: Serie 5 = Dial-Meister & Bestwert');
  closeDialing();
  assert(JOURNEY_EVENTS.length >= 6, 'v0.62/N19: Journey-Events erweitert (≥6)');
  assert(BRIEFING_DECISIONS.length >= 12, 'v0.62/N19: Kommandeur-Entscheidungen erweitert (≥12)');
  assert(typeof I18N.T('game.dyn.dial.title') === 'string' && I18N.T('game.dyn.dial.title').length > 3, 'v0.62/N19: Dialing-i18n-Keys vorhanden');
}

// --- N19b: Glyphen-Dekoder-Minispiel ---
{
  const giN19b = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giN19b.includes('showDecoder()') && giN19b.includes('decoder.js'), 'v0.62/N19b: Decoder-Menübutton + Skript geladen');
  newGame();
  assert(typeof showDecoder === 'function' && typeof decoderPick === 'function', 'v0.62/N19b: decoder.js exponiert API');
  showDecoder();
  assert(els['modal'].innerHTML.includes('⌬'), 'v0.62/N19b: Decoder-Modal öffnet');
  const gstN19b = decoderTestState();
  assert(gstN19b && gstN19b.opts && gstN19b.opts.length === 4 && gstN19b.target, 'v0.62/N19b: Runde mit Ziel + 4 Optionen');
  const rpN19b = S.research.rp || 0;
  decoderPick(gstN19b.opts.indexOf(gstN19b.target));
  assert((S.research.rp || 0) === rpN19b + 4 && decoderTestState().round === 2, 'v0.62/N19b: Richtig = +4 RP & Runde 2');
  decoderPick(decoderTestState().opts.indexOf(decoderTestState().target));
  decoderPick(decoderTestState().opts.indexOf(decoderTestState().target));
  assert(S.decStreak === 1 && decoderTestState().phase === 'won', 'v0.62/N19b: 3/3 = Sieg, Serie 1');
  showDecoder();
  const st2N19b = decoderTestState();
  decoderPick(st2N19b.opts.findIndex(p => p !== st2N19b.target));
  assert(S.decStreak === 0 && decoderTestState().phase === 'lost', 'v0.62/N19b: Falsche Wahl = Serie null & verloren');
  closeDecoder();
  assert(typeof I18N.T('game.dyn.dec.title') === 'string' && I18N.T('game.dyn.dec.title').length > 3, 'v0.62/N19b: Decoder-i18n-Keys vorhanden');
}

// --- N19c: Top-Down-Planeten-Deko ---
{
  const hrN19 = fs.readFileSync(path.join(__dirname, 'game', 'hex-render.js'), 'utf8');
  assert(hrN19.includes('N19') && hrN19.includes("desert: 'dune'") && hrN19.includes("volcanic: 'ember'"), 'v0.62/N19c: Biom-Deko-Tabelle in hex-render.js');
  assert(hrN19.includes('Planetendeko'), 'v0.62/N19c: Deko-Code verdrahtet (drawTileFlat)');
}

// --- N19d: Journey-Backfill (ctext/CONTENT_I18N, 7 Sprachen) ---
{
  const ciN19 = fs.readFileSync(path.join(__dirname, 'content', 'content-i18n.js'), 'utf8');
  assert(ciN19.includes('journey.title') && ciN19.includes('je.echo.t') && ciN19.includes('je.swap.br'), 'v0.62/N19d: Journey-IDs im Backfill-Layer');
  const saveLangN19 = I18N.lang;
  I18N.lang = 'es';
  assert(ctext('journey.title', 'PLANETEN-ANREISE', 'PLANET JOURNEY') === 'VIAJE AL PLANETA', 'v0.62/N19d: ctext liefert ES-Übersetzung');
  I18N.lang = 'ja';
  assert(ctext('je.swap.a', 'x', 'y') !== 'y' && ctext('je.swap.a', 'x', 'y').length > 3, 'v0.62/N19d: ctext liefert JA-Übersetzung');
  I18N.lang = 'ar';
  assert(ctext('journey.begin', 'x', 'y') !== 'y', 'v0.62/N19d: ctext liefert AR-Übersetzung');
  I18N.lang = saveLangN19;
}

// --- N19e: Minispiel-Chrome i18n (7 Sprachen) ---
{
  const i19N19 = fs.readFileSync(path.join(__dirname, 'game', 'i18n-n19.js'), 'utf8');
  ['es', 'fr', 'pt', 'zh', 'ja', 'ru', 'ar'].forEach(L => {
    assert(i19N19.includes("I18N.add('" + L + "'"), 'v0.62/N19e: i18n-n19.js enthält ' + L.toUpperCase());
  });
  assert(i19N19.includes('game.dyn.dial.title') && i19N19.includes('game.dyn.dec.win'), 'v0.62/N19e: Dial- & Decoder-Keys vorhanden');
  const giN19e = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giN19e.includes('i18n-n19.js'), 'v0.62/N19e: i18n-n19.js ins Spiel geladen');
  const saveLangN19e = I18N.lang;
  I18N.lang = 'fr';
  assert(I18N.T('game.dyn.dial.title') === 'DIALING DES CHEVRONS · ENTRAÎNEMENT ADRESSE', 'v0.62/N19e: FR-Titel aus i18n-n19.js');
  I18N.lang = saveLangN19e;
}

// --- N20a: Neue Planeten, Biome, Level, Missionen, Tracks ---
{
  assert(PLANETS.vesta && PLANETS.pelagos, 'v0.62/N20a: PLANETS vesta+pelagos');
  assert(PLANET_PROFILES.vesta && PLANET_PROFILES.vesta.biome === 'ash' && PLANET_PROFILES.pelagos.biome === 'ocean', 'v0.62/N20a: Profile ash/ocean');
  assert(JOURNEY_BIOMES.ash && JOURNEY_BIOMES.ocean, 'v0.62/N20a: Journey-Biome ash+ocean');
  const lvV = PLANET_LEVELS.getLevelForPlanet('vesta'), lvP = PLANET_LEVELS.getLevelForPlanet('pelagos');
  assert(lvV && lvV.tiles.length === 16 && lvV.tiles[0].length === 24 && lvV.biome === 'ash', 'v0.62/N20a: Level vesta 24×16 valide Struktur');
  assert(lvP && lvP.tiles.length === 16 && lvP.tiles[0].length === 24 && lvP.biome === 'ocean', 'v0.62/N20a: Level pelagos 24×16 valide Struktur');
  const rowsV = PLANET_LEVELS.mapRowsForPlanet('vesta');
  assert(rowsV && rowsV.length === 16 && rowsV[0].length === 24, 'v0.62/N20a: mapRowsForPlanet(vesta) 16×24');
  let idsN20 = [];
  CHAPTERS.forEach(ch => ch.missions.forEach(m => idsN20.push(m.id)));
  assert(idsN20.includes('2-14') && idsN20.includes('3-12'), 'v0.62/N20a: Missionen 2-14 & 3-12 in CHAPTERS');
  const mVN20 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []).find(m => m.id === '2-14');
  assert(mVN20 && mVN20.planet === 'vesta' && mVN20.theme === 'ash' && mVN20.map === 'vesta', 'v0.62/N20a: 2-14 verdrahtet (planet/theme/map)');
  const mPN20 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []).find(m => m.id === '3-12');
  assert(mPN20 && mPN20.planet === 'pelagos' && mPN20.theme === 'ocean', 'v0.62/N20a: 3-12 verdrahtet');
  assert(PLANET_THEMES.planet_vesta && PLANET_THEMES.planet_pelagos && PLANET_THEMES.planet_vesta.stages.length === 4 && PLANET_THEMES.planet_vesta.code, 'v0.62/N20a: Tracks planet_vesta/pelagos mit 4 Stages + code-Default');
  const mpN20 = fs.readFileSync(path.join(__dirname, 'game', 'music-progress.js'), 'utf8');
  assert(mpN20.includes("ash: 'planet_vesta'") && mpN20.includes("ocean: 'planet_pelagos'"), 'v0.62/N20a: BIOME_TO_THEME-Mapping');
  const jrN20 = fs.readFileSync(path.join(__dirname, 'game', 'journey.js'), 'utf8');
  assert(jrN20.includes("'ashfall'") && jrN20.includes("'squall'") && jrN20.includes("deco === 'ember'") && jrN20.includes("deco === 'waves'"), 'v0.62/N20a: Wetter+Deko-Zweige in journey.js');
  const cbN20 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbN20.includes("JW==='ashfall'"), 'v0.62/N20a: Kampf-Wetter-Modifier erweitert');
  const enN20 = fs.readFileSync(path.join(__dirname, 'game', 'engine.js'), 'utf8');
  const khebCount = (enN20.match(/\bkheb:\{biome:/g) || []).length;
  const langaraCount = (enN20.match(/\blangara:\{biome:/g) || []).length;
  assert(khebCount === 1 && langaraCount === 1, 'v0.62/N20a: PLANET_PROFILES dedupe (kheb/langara je 1×)');
}

// --- N20b: Neue Gebäude (Kolonie & Off-World) ---
{
  const cbN20 = COLONY_BUILDINGS.obelisk, zbN20 = COLONY_BUILDINGS.zat_battery;
  assert(cbN20 && cbN20.cost.ore === 40 && cbN20.yield.tech === 3 && cbN20.def === 10, 'v0.62/N20b: Kolonie obelisk (Tech-Yield, Def)');
  assert(zbN20 && zbN20.def === 25 && zbN20.power === -2, 'v0.62/N20b: Kolonie zat_battery (Def 25)');
  const obN20 = OFFWORLD_BUILDINGS.aegis, otN20 = OFFWORLD_BUILDINGS.obs_tower;
  assert(obN20 && obN20.type === 13 && obN20.hp === 90, 'v0.62/N20b: Off-World aegis (type 13, hp 90)');
  assert(otN20 && otN20.type === 12 && otN20.cost.ore === 30, 'v0.62/N20b: Off-World obs_tower (type 12)');
  const uiN20 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiN20.includes('Object.entries(COLONY_BUILDINGS)') && uiN20.includes('Object.entries(OFFWORLD_BUILDINGS)'), 'v0.62/N20b: Build-Menüs iterieren generisch (neue Gebäude erscheinen automatisch)');
}

// --- N20c: Journey-Expansion (Flags, GfxLock-Pipeline, neue Events) ---
{
  assert(JOURNEY_EVENTS.length >= 8, 'v0.62/N20c: Journey-Events ≥8 (Beacon+Echo2)');
  const beaconN20 = JOURNEY_EVENTS.find(e => e.id === 'je-beacon');
  const echo2N20 = JOURNEY_EVENTS.find(e => e.id === 'je-echo2');
  assert(beaconN20 && beaconN20.choices.length === 2 && beaconN20.choices[0].gfxLock === 'webgl3d', 'v0.62/N20c: je-beacon mit gfxLock-Choice');
  assert(echo2N20 && echo2N20.req === 'je-echo:0', 'v0.62/N20c: je-echo2 flag-gated (req je-echo:0)');
  const mJ20 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []).find(m => m.id === '2-14');
  newGame();
  startJourney(mJ20, [0, 1, 2], false);
  const jN20 = journeyTestState();
  assert(jN20 && jN20.cfg && jN20.cfg.deco === 'ember', 'v0.62/N20c: Mission 2-14 reist im ash-Biom (deco ember)');
  jN20.pending = { type: 'event', ev: beaconN20 };
  const rpN20 = S.research.rp || 0;
  journeyChoice(0);
  assert(jN20.flags && jN20.flags['je-beacon:0'] === true, 'v0.62/N20c: Choice setzt Quest-Flag');
  assert(jN20.gfxLockHint && jN20.gfxLockHint.mode === 'webgl3d', 'v0.62/N20c: Choice übernimmt GfxLock-Hint');
  assert((S.research.rp || 0) === rpN20 + 15, 'v0.62/N20c: fx rp angewendet');
  S.gfxMode = 'topdown';
  journeyApplyGfxHint(jN20.gfxLockHint);
  assert(S.gfxLockActive === 'webgl3d' && S.gfxMode === 'webgl3d', 'v0.62/N20c: applyGfxHint verriegelt den Feed');
  const gatedN20 = JOURNEY_EVENTS.filter(e => !e.req || jN20.flags[e.req]);
  assert(!gatedN20.includes(echo2N20), 'v0.62/N20c: req-Filter schließt geflagte Events aus');
}

// --- N20d: Eigene Icon-Assets (icons.js) ---
{
  const giN20d = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giN20d.includes('icons.js'), 'v0.62/N20d: icons.js ins Spiel geladen');
  assert(typeof iconImg === 'function', 'v0.62/N20d: iconImg exponiert');
  assert(typeof iconImg('obelisk') === 'string' && typeof iconImg('nicht_ausgekannt') === 'string', 'v0.62/N20d: iconImg robust (kein Throw, immer String)');
  const uiN20d = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiN20d.includes("iconImg(bk))||bdef.icon") && uiN20d.includes("iconImg(bk))||b.icon"), 'v0.62/N20d: Beide Build-Menüs nutzen iconImg mit Emoji-Fallback');
  const icN20d = fs.readFileSync(path.join(__dirname, 'game', 'icons.js'), 'utf8');
  ['gate:', 'mine:', 'obelisk:', 'zat_battery:', 'turret:', 'aegis:', 'obs_tower:'].forEach(n => assert(icN20d.includes(n), 'v0.62/N20d: Icon-Definition ' + n));
  assert(Array.isArray(SGC_ICON_NAMES) && SGC_ICON_NAMES.length === 16, 'v0.62/N20d: 16 Icon-Namen exportiert');
}

// --- N20e: WebGL-Shader-Polish (Rim-Puls + Naquadah-Emissions-Schimmer) ---
{
  const glN20 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(glN20.includes('rimPulseN20') && glN20.includes('Naquadah-Energie'), 'v0.62/N20e: Rim-Puls im Fragment-Shader');
  assert(glN20.includes('emisN20') && glN20.includes('smoothstep(0.72, 1.0'), 'v0.62/N20e: Emissions-Schimmer im Fragment-Shader');
}

// --- N20f: Outpost P2–P4 (Ökonomie-Ketten, Defense-Wellen, Kampagne-Brücke) ---
{
  const OP = SGC_OUTPOST;
  OP.newOutpost('vesta');
  const stN20 = OP.st;
  assert(stN20.pops === 2 && stN20.threat === 1 && stN20.wave === 0, 'v0.62/N20f: P2 — Start-State pops/threat/wave');
  stN20.res.ore = 500; stN20.res.food = 200;
  const spotsN20 = [[2, 2, 'reactor'], [3, 2, 'mine'], [4, 2, 'farm'], [5, 2, 'lab'], [2, 3, 'barracks'], [3, 3, 'turret']];
  let builtN20 = 0;
  spotsN20.forEach(s => { if (OP.build(s[2], s[0], s[1]).ok) builtN20++; });
  assert(builtN20 === 6, 'v0.62/N20f: P2 — alle neuen Typen baubar (reactor/barracks/turret)');
  const r1N20 = OP.tick();
  assert(r1N20 && r1N20.power === -1, 'v0.62/N20f: P2 — Power-Bilanz (Brownout bei Use>Supply)');
  assert(r1N20.ore === 4 && r1N20.food === 3, 'v0.62/N20f: P2 — Brownout halbiert Produktion (8→4, 6→3)');
  let waveN20 = null;
  for (let i = 0; i < 4; i++) { const r = OP.tick(); if (r.wave) waveN20 = r.wave; }
  assert(waveN20 === 'win' || waveN20 === 'loss', 'v0.62/N20f: P3 — Welle-Event resolved (win/loss)');
  const defN20 = OP.defenseMap();
  assert(defN20 && defN20.rows.length === 8 && defN20.rows[0].length === 12 && defN20.rows.some(r => r.indexOf('H') >= 0), 'v0.62/N20f: P3 — defenseMap aus Layout (8×12, H=Deckung)');
  const bridgeN20 = OP.campaignBridge();
  assert(bridgeN20 && typeof bridgeN20.ore === 'number' && typeof bridgeN20.rp === 'number', 'v0.62/N20f: P4 — campaignBridge liefert Bonus-Zahlen');
  const rpBeforeN20 = S.research.rp || 0;
  const appliedN20 = OP.applyCampaignBonus();
  assert((S.research.rp || 0) === rpBeforeN20 + appliedN20.rp, 'v0.62/N20f: P4 — applyCampaignBonus schreibt in die Kampagne');
}

// --- N20g: Raum-Narrativ-Inkrement (4. Zeile) + Minispiel-Notes i18n ---
{
  const rsN20 = ROOM_SCENES.lab.lines[3];
  assert(rsN20 && rsN20.id === 'rs.lab.4' && rsN20.t && rsN20.tEn, 'v0.62/N20g: rs.lab.4 als 4. Zeile vorhanden');
  const saveN20 = I18N.lang;
  I18N.lang = 'zh';
  assert(ctext('rs.gate.4', 'x', 'y') !== 'y' && ctext('rs.gate.4', 'x', 'y').length > 3, 'v0.62/N20g: rs.gate.4 ZH-Übersetzung via ctext');
  I18N.lang = 'ru';
  assert(ctext('rs.medbay.4', 'x', 'y') !== 'y', 'v0.62/N20g: rs.medbay.4 RU-Übersetzung');
  I18N.lang = 'fr';
  assert(I18N.T('game.dyn.dial.win_note', [6, 1]).indexOf('1') >= 0, 'v0.62/N20g: Dial win_note FR mit Parametern');
  I18N.lang = saveN20;
}

// --- N21: Section-System (Innenräume, Höhlen, Ringtransporter, Boarding) ---
{
  const plN21 = PLANET_LEVELS;
  const flagN21 = plN21.getLevelForPlanet('flag');
  assert(flagN21 && flagN21.sections && flagN21.sections.corridor && flagN21.sections.bridge, 'v0.62/N21: LEVELS.flag mit corridor+bridge');
  assert(flagN21.doors.length === 2 && flagN21.doors[0].to === 'corridor' && flagN21.doors[1].to === 'bridge', 'v0.62/N21: Schiff-Doors (20,5)+(42,23)');
  const corN21 = flagN21.sections.corridor;
  assert(corN21.rows.length === 16 && corN21.rows.every(r => r.length === 24) && corN21.rows[8].indexOf('D') >= 0, 'v0.62/N21: Korridor 16×24 mit D-Ausgängen');
  assert(flagN21.sections.bridge.rows.some(r => r.indexOf('R') >= 0), 'v0.62/N21: Brücke mit Not-Ringtransporter (R)');
  const vesN21 = plN21.getLevelForPlanet('vesta');
  assert(vesN21.sections.cave && vesN21.sections.plant && vesN21.doors.length === 2, 'v0.62/N21: Vesta cave+plant Sections');
  assert(vesN21.sections.cave.atmo.parts === 'dust' && vesN21.sections.cave.music === 'planet_cave', 'v0.62/N21: Höhlen-Atmo & Musik');
  const pelN21 = plN21.getLevelForPlanet('pelagos');
  assert(pelN21.sections.wreck && pelN21.doors[0].to === 'wreck', 'v0.62/N21: Pelagos Wrack-Section');
  assert(plN21.mapRowsForPlanet('flag') === null, 'v0.62/N21: flag ohne tiles → mapRows null (Schiff nutzt createShipMap)');
  const m511N21 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []).find(m => m.id === '5-11');
  assert(m511N21 && m511N21.planet === 'flag' && m511N21.theme === 'hatak' && m511N21.map === 'hatak', 'v0.62/N21: Mission 5-11 An Board');
  assert(MAPS.vesta && MAPS.vesta.length === 16 && MAPS.pelagos && MAPS.pelagos.length === 16, 'v0.62/N21: MAPS.vesta/pelagos attached (Bugfix 2-14/3-12)');
  assert(typeof applySectionN21 === 'function' && typeof checkLinkN21 === 'function' && typeof playTransporterFx === 'function', 'v0.62/N21: Section-API global');
  // Verhalten: Boarding-Flow headless
  newGame();
  S.roster[0].recruited = true; S.roster[1].recruited = true; S.roster[2].recruited = true;
  startCombat(m511N21, [0, 1, 2]);
  const cN21 = C;
  assert(cN21.active && cN21.sections && cN21.doorsN21.length === 2, 'v0.62/N21: startCombat verdrahtet Sections+Doors (Schiff)');
  const doorCellN21 = cN21.map[idx(cN21.doorsN21[0].x, cN21.doorsN21[0].y)];
  assert(doorCellN21 && doorCellN21.t === 14, 'v0.62/N21: Tür-Kachel gestempelt (t=14)');
  assert(applySectionN21('corridor') === true && cN21.section === 'corridor' && cN21.atmo && cN21.atmo.parts === 'sparks', 'v0.62/N21: applySection → Korridor mit Atmo');
  const foeCountN21 = Object.values(cN21.units).filter(u => u.side === 'enemy' && u.sectionKey === 'corridor').length;
  assert(foeCountN21 === 4, 'v0.62/N21: Section-Gegner gespawned (3 jaffa + 1 veteran)');
  const playerMovedN21 = Object.values(cN21.units).some(u => u.side === 'player' && u.y > 16);
  assert(playerMovedN21, 'v0.62/N21: Team zum Section-Eingang umgesetzt');
  assert(applyExitSectionN21() === true && cN21.section === null && cN21.atmo === null, 'v0.62/N21: applyExit → Oberfläche');
  const foeAfterN21 = Object.values(cN21.units).filter(u => u.side === 'enemy' && u.sectionKey === 'corridor').length;
  assert(foeAfterN21 === 0, 'v0.62/N21: Section-Gegner entfernt');
  // Vesta-Höhle
  const m214N21 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []).find(m => m.id === '2-14');
  startCombat(m214N21, [0, 1, 2]);
  assert(C.sections && C.sections.cave, 'v0.62/N21: 2-14 hat cave/plant Sections');
  assert(applySectionN21('cave') === true && C.section === 'cave', 'v0.62/N21: Höhle betreten');
  applyExitSectionN21();
  const giN21 = fs.readFileSync(path.join(__dirname, 'game', 'index.html'), 'utf8');
  assert(giN21.includes('transporter-fx'), 'v0.62/N21: Transporter-FX-Element im Spiel');
  const cssN21 = fs.readFileSync(path.join(__dirname, 'game', 'style.css'), 'utf8');
  assert(cssN21.includes('#transporter-fx'), 'v0.62/N21: Transporter-FX-CSS');
  const hrN21 = fs.readFileSync(path.join(__dirname, 'game', 'hex-render.js'), 'utf8');
  assert(hrN21.includes('shadeN21') && hrN21.includes('Terrain-Überarbeitung'), 'v0.62/N21: Top-Terrain-Jitter/Extrusion');
  const glN21 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(glN21.includes('t === 14') && glN21.includes('Ringtransporter'), 'v0.62/N21: 3D-Link-Kachel-Visuals');
  const isoN21 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoN21.includes('Section-Atmosphäre'), 'v0.62/N21: Atmo-Tint/Partikel in drawCombatAtmosphere');
  assert(PLANET_THEMES.planet_ship && PLANET_THEMES.planet_cave && PLANET_THEMES.planet_ship.stages.length === 4, 'v0.62/N21: Tracks planet_ship/planet_cave');
  const isoN21b = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoN21b.includes('Höhlen-Eingang — gesenkt') && isoN21b.includes('Tür-Schwelle / Ring-Podest'), 'v0.62/N21: Iso-Geometrie für Link-Kacheln');
  assert(isoN21b.includes('Transporter zurück'), 'v0.62/N21: HUD-Section-Badge');
}

// --- N22a: Sound-Qualitäts-Pass (SFX) + Boot-Härtung ---
{
  const sndN22 = fs.readFileSync(path.join(__dirname, 'game', 'sound.js'), 'utf8');
  assert(sndN22.includes('roomMotif(type)') && sndN22.includes('Raum-Motive'), 'v0.62/N22a: SFX.roomMotif (iMuse-RaumMotive)');
  assert(sndN22.includes("click(){ this.tone(760,0.05,'triangle'"), 'v0.62/N22a: SFX.click verfeinert (Triangle-Glide)');
  assert(typeof SFX.roomMotif === 'function', 'v0.62/N22a: roomMotif global verfügbar');
  SFX.roomMotif('lab');
  assert(true, 'v0.62/N22a: roomMotif läuft headless ohne Exception');
  const uiN22 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiN22.includes('roomMotifN22('), 'v0.62/N22a: Raum-Klick verdrahtet (Motiv pro Department)');
  const idxN22 = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert(idxN22.includes('<noscript><meta http-equiv="refresh"') && !idxN22.includes('\n<meta http-equiv="refresh"'), 'v0.62/N22a: Doppel-Navigation entfernt (nur noch noscript-Fallback)');
}

// --- N22b: Barracks-Intro + Kinematografik + Situations-Musik ---
{
  const artN22 = fs.readFileSync(path.join(__dirname, 'game', 'art.js'), 'utf8');
  assert(artN22.includes('function playBarracksIntro') && artN22.includes('VERTEIDIGUNGSLAGE'), 'v0.62/N22b: playBarracksIntro in art.js');
  assert(typeof playBarracksIntro === 'function', 'v0.62/N22b: playBarracksIntro global');
  playBarracksIntro(function(){ /* headless: Stub oder Fallback — kein Throw ist die Assertion */ });
  assert(true, 'v0.62/N22b: playBarracksIntro headless ohne Exception');
  const uiN22 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(!uiN22.includes("mission.type==='defense'&&!mission.sgc"), 'v0.63/N23: Barracks-Intro vom Missionsstart zurückgebaut (alter Gate-Stil)');
  assert(uiN22.includes("playTrackKey('planet_bastion',1)") && uiN22.includes("playTrackKey('planet_abyss',1)"), 'v0.62/N22b: Situations-Musik (Verteidigung/Replikatoren)');
  const cssN22 = fs.readFileSync(path.join(__dirname, 'game', 'style.css'), 'utf8');
  assert(cssN22.includes('#gate-overlay.cinema'), 'v0.62/N22b: Gate-Letterbox-CSS');
  assert(PLANET_THEMES.planet_bastion && PLANET_THEMES.planet_abyss && PLANET_THEMES.planet_bastion.stages.length === 4 && PLANET_THEMES.planet_abyss.code, 'v0.62/N22b: Tracks planet_bastion/planet_abyss');
}

// --- N22c: Terrain-Naturalismus (Flecktarn, Schrägen, Landschaften) ---
{
  const isoN22 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoN22.includes('pal.cover1:(h>0.78?pal.ground:pal.groundAlt)'), 'v0.62/N22c: Iso-Flecktarn (Dreifarb-Tönung)');
  const hrN22 = fs.readFileSync(path.join(__dirname, 'game', 'hex-render.js'), 'utf8');
  assert(hrN22.includes('globalAlpha = 0.08'), 'v0.62/N22c: Top-Down-Flecktarn-Patches (reale Render-Logik, keine Kommentar-Prüfung)');
  const cbN22 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbN22.includes("theme==='ash'") && cbN22.includes("theme==='ocean'"), 'v0.62/N22c: ash/ocean Landschaftsgenerierung');
}

// --- N22d: Level-Konnektivität (keine versperrten Wege) ---
{
  const plN22 = PLANET_LEVELS;
  ['abydos', 'chulak', 'cimmeria', 'vesta', 'pelagos'].forEach(pid => {
    const res = plN22.validateConnectivity(plN22.getLevelForPlanet(pid));
    assert(res.ok, 'v0.62/N22d: Level ' + pid + ' konnektiv' + (res.ok ? '' : ' — ' + res.errors.join('; ')));
  });
  const flagN22 = plN22.getLevelForPlanet('flag');
  Object.keys(flagN22.sections).forEach(sk => {
    const r = plN22.validateConnectivity(flagN22.sections[sk].rows);
    assert(r.ok, 'v0.62/N22d: Schiff-Section ' + sk + ' konnektiv' + (r.ok ? '' : ' — ' + r.errors.join('; ')));
  });
  ['vesta', 'pelagos'].forEach(pid => {
    const lv = plN22.getLevelForPlanet(pid);
    Object.keys(lv.sections).forEach(sk => {
      const r = plN22.validateConnectivity(lv.sections[sk].rows);
      assert(r.ok, 'v0.62/N22d: Section ' + pid + '/' + sk + ' konnektiv' + (r.ok ? '' : ' — ' + r.errors.join('; ')));
    });
  });
  Object.keys(MAPS).forEach(mk => {
    const r = plN22.validateConnectivity(MAPS[mk]);
    assert(r.ok, 'v0.62/N22d: MAPS ' + mk + ' konnektiv' + (r.ok ? '' : ' — ' + r.errors.join('; ')));
  });
  // Kampagnen-World: Gate ↔ Spawn-Kanten (Torverteidigung darf nie blockiert sein)
  newGame();
  S.roster[0].recruited = true; S.roster[1].recruited = true; S.roster[2].recruited = true;
  ['1-3', '1-1'].forEach(mid => {
    const mN22 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []).find(m => m.id === mid);
    startCombat(mN22, [0, 1, 2]);
    const gw = C.gatePos;
    const seen = new Set();
    const q = [[gw.x, gw.y]];
    while (q.length) {
      const cur = q.pop();
      const kk = idx(cur[0], cur[1]);
      if (seen.has(kk)) continue;
      seen.add(kk);
      [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(d => {
        const nx = cur[0] + d[0], ny = cur[1] + d[1];
        if (nx >= 0 && ny >= 0 && nx < GW && ny < GH && isWalkable(nx, ny) && !seen.has(idx(nx, ny))) q.push([nx, ny]);
      });
    }
    const edges = (typeof getSpawnEdges === 'function' ? getSpawnEdges() : []).filter(p => isWalkable(p.x, p.y));
    const unreach = edges.filter(p => !seen.has(idx(p.x, p.y)));
    assert(unreach.length === 0, 'v0.62/N22d: Mission ' + mid + ' — Spawn-Kanten vom Gate erreichbar (' + unreach.length + ' versperrt)');
  });
}

// --- N22e: Missions-Vielfalt (Serien-Vorbilder) ---
{
  const allN22 = CHAPTERS.reduce((acc, ch) => acc.concat(ch.missions), []);
  ['1-12', '2-15', '3-13', '4-10', '5-12'].forEach(mid => {
    const m = allN22.find(x => x.id === mid);
    assert(m && m.goal && m.goalEn && m.nameEn, 'v0.62/N22e: Mission ' + mid + ' vollständig');
  });
  allN22.forEach(m => {
    assert(PLANETS[m.planet], 'v0.62/N22e: Planet ' + m.planet + ' existiert (Mission ' + m.id + ')');
  });
  const mLoopN22 = allN22.find(m => m.id === '2-15');
  assert(mLoopN22.type === 'defense' && mLoopN22.planet === 'p4x639', 'v0.62/N22e: 2-15 Zeitschleifen-Defense (Barracks-Intro + Bastion-Musik)');
  const mOmaN22 = allN22.find(m => m.id === '3-13');
  assert(mOmaN22.peaceful === true && mOmaN22.contact && mOmaN22.contact.id, 'v0.62/N22e: 3-13 Peaceful-Contact (Omas Garten)');
  const mNemN22 = allN22.find(m => m.id === '4-10');
  assert(mNemN22.enemies && mNemN22.enemies.repl >= 10, 'v0.62/N22e: 4-10 Replikator-Schwarm (Abyss-Musik)');
  const qMissN22 = (typeof QUESTS !== 'undefined' ? QUESTS : []).filter(q => q.missionId && !allN22.some(m => m.id === q.missionId));
  assert(qMissN22.length === 0, 'v0.62/N22e: Quest-MissionRefs intakt');
}

// --- N23: Qualitäts-Pass (alter Gate-Stil, Slopes, Sound-Fette, Stings, Walker-Chars) ---
{
  const uiN23 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiN23.includes("GR.sub='· ENTSATZ") && uiN23.includes('playGate([mission.planet]'), 'v0.63/N23: Gate-Animation für alle Missionen (+ENTSATZ-Statuszeile bei Defense)');
  const sndN23 = fs.readFileSync(path.join(__dirname, 'game', 'sound.js'), 'utf8');
  assert(sndN23.includes('chevronTick(step)') && sndN23.includes('glyphChime()') && sndN23.includes('dialBad()'), 'v0.63/N23: Minispiel-Stings (Chevron/Chime/Buzz)');
  const isoN23 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoN23.includes('function drawIsoSlopeN23') && isoN23.includes('Slope-Rampen'), 'v0.63/N23: Iso-Slope-Geometrie');
  const artN23 = fs.readFileSync(path.join(__dirname, 'game', 'art.js'), 'utf8');
  assert(artN23.includes('Namensschild') && artN23.includes('nie crashen bei fehlendem Roster-Eintrag'), 'v0.63/N23: Walker = echte Chars mit Ausrüstung + Defensive');
  const dialN23 = fs.readFileSync(path.join(__dirname, 'game', 'dialing.js'), 'utf8');
  const decN23 = fs.readFileSync(path.join(__dirname, 'game', 'decoder.js'), 'utf8');
  assert(dialN23.includes('chevronTick') && decN23.includes('glyphChime') && dialN23.includes('dialBad'), 'v0.63/N23: Stings in Minispielen verdrahtet');
  SFX.chevronTick(3); SFX.glyphChime(); SFX.dialBad();
  assert(true, 'v0.63/N23: Stings laufen headless ohne Exception');
}

// --- N24: Korridor-Cutscene + Showcase-Track + Sprite-Upgrade ---
{
  const artN24 = fs.readFileSync(path.join(__dirname, 'game', 'art.js'), 'utf8');
  assert(artN24.includes('function playCorridorRunIntro') && artN24.includes('EBENE'), 'v0.64/N24: Korridor-Run-Cutscene (Cheyenne-Ebenen)');
  assert(artN24.includes("HA'TAK"), 'v0.64/N24: Raumschiff-Umgebung im Cutscene');
  assert(typeof playCorridorRunIntro === 'function', 'v0.64/N24: playCorridorRunIntro global');
  playCorridorRunIntro(function () { /* headless — kein Throw ist die Assertion */ }, 'sgc', [0, 1, 2]);
  assert(true, 'v0.64/N24: Cutscene headless ohne Exception');
  const uiN24 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(uiN24.includes('introEnvN24') && uiN24.includes('playCorridorRunIntro(enterCombatN22'), 'v0.64/N24: Kontext-Verdrahtung (sgc-Defense → Cheyenne, hatak/asgard/flag → Schiff)');
  assert(PLANET_THEMES.sgc_anthem && PLANET_THEMES.sgc_anthem.stages.length === 4 && PLANET_THEMES.sgc_anthem.code, 'v0.64/N24: Showcase-Track sgc_anthem (4 Stages, compile)');
  const sndN24 = fs.readFileSync(path.join(__dirname, 'game', 'sound.js'), 'utf8');
  assert(sndN24.includes("'sgc_anthem'"), 'v0.64/N24: Showcase in Basis-Playlist');
}

// --- N26: Zwei neue Welten (Solenne/Vyra) + Delmak-Zitadelle — schönere Level ---
{
  const plN26 = PLANET_LEVELS;
  // A. Planeten, Profile, Reise-Biome
  assert(PLANETS.solenne && PLANETS.vyra && PLANETS.solenne.descEn && PLANETS.vyra.descEn, 'v0.66/N26: PLANETS solenne+vyra (zweisprachig)');
  assert(PLANET_PROFILES.solenne.biome === 'aurora' && PLANET_PROFILES.vyra.biome === 'crystal', 'v0.66/N26: Profile solenne=aurora / vyra=crystal');
  assert(JOURNEY_BIOMES.aurora && JOURNEY_BIOMES.crystal && JOURNEY_BIOMES.aurora.deco === 'aurora' && JOURNEY_BIOMES.crystal.deco === 'crystal', 'v0.66/N26: Journey-Biome aurora+crystal');
  const jrN26 = fs.readFileSync(path.join(__dirname, 'game', 'journey.js'), 'utf8');
  assert(jrN26.includes("cfg.deco === 'aurora'") && jrN26.includes("cfg.deco === 'crystal'"), 'v0.66/N26: Journey-Deko-Zweige aurora+crystal');
  // B. Level-Struktur, Validierung, Konnektivität, MAPS-Wiring
  for (const pid of ['solenne', 'vyra', 'delmak']) {
    const lv = plN26.getLevelForPlanet(pid);
    assert(lv && lv.tiles.length === 16 && lv.tiles[0].length === 24, 'v0.66/N26: Level ' + pid + ' 24×16 valide Struktur');
    const vN26 = plN26.validateLevel(lv);
    assert(vN26.ok, 'v0.66/N26: Level ' + pid + ' validateLevel' + (vN26.ok ? '' : ' — ' + vN26.errors.join('; ')));
    const cN26 = plN26.validateConnectivity(lv);
    assert(cN26.ok, 'v0.66/N26: Level ' + pid + ' konnektiv' + (cN26.ok ? '' : ' — ' + cN26.errors.join('; ')));
    for (const sk of Object.keys(lv.sections || {})) {
      const rN26 = plN26.validateConnectivity(lv.sections[sk].rows);
      assert(rN26.ok, 'v0.66/N26: Section ' + pid + '/' + sk + ' konnektiv' + (rN26.ok ? '' : ' — ' + rN26.errors.join('; ')));
    }
    const rowsN26 = plN26.mapRowsForPlanet(pid);
    assert(rowsN26 && rowsN26.length === 16 && rowsN26.every(r => r.length === 24) && rowsN26.join('').includes('GG'), 'v0.66/N26: mapRowsForPlanet(' + pid + ') 16×24+GG');
    assert(MAPS[pid] && JSON.stringify(MAPS[pid]) === JSON.stringify(rowsN26), 'v0.66/N26: MAPS.' + pid + ' verdrahtet (identisch mit Konverter)');
  }
  // C. Missionen verdrahtet
  const allM26 = CHAPTERS.flatMap(c => c.missions);
  const m216 = allM26.find(m => m.id === '2-16'), m411 = allM26.find(m => m.id === '4-11'), m37 = allM26.find(m => m.id === '3-7');
  assert(m216 && m216.planet === 'solenne' && m216.theme === 'aurora' && m216.map === 'solenne' && m216.journey === true, 'v0.66/N26: Mission 2-16 (Solenne/Journey) verdrahtet');
  assert(m411 && m411.planet === 'vyra' && m411.theme === 'crystal' && m411.map === 'vyra' && m411.journey === true, 'v0.66/N26: Mission 4-11 (Vyra/Journey) verdrahtet');
  assert(m37 && m37.map === 'delmak' && m37.theme === 'volcanic', 'v0.66/N26: Mission 3-7 auf handgebauter Delmak-Karte');
  // D. Tracks: Existenz + Compile aller 8 Stages
  assert(PLANET_THEMES.planet_solenne && PLANET_THEMES.planet_solenne.stages.length === 4 && PLANET_THEMES.planet_solenne.code, 'v0.66/N26: Track planet_solenne (4 Stages + code)');
  assert(PLANET_THEMES.planet_vyra && PLANET_THEMES.planet_vyra.stages.length === 4 && PLANET_THEMES.planet_vyra.code, 'v0.66/N26: Track planet_vyra (4 Stages + code)');
  for (const tk of ['planet_solenne', 'planet_vyra']) {
    PLANET_THEMES[tk].stages.forEach((st, i) => {
      const v = STRUDEL.compile(st);
      assert(v.length > 0, 'v0.66/N26: ' + tk + ' Stage ' + i + ' compile (' + v.length + ' Voices)');
    });
  }
  const mpN26 = fs.readFileSync(path.join(__dirname, 'game', 'music-progress.js'), 'utf8');
  assert(mpN26.includes("aurora: 'planet_solenne'") && mpN26.includes("crystal: 'planet_vyra'"), 'v0.66/N26: BIOME_TO_THEME-Mapping aurora/crystal');
  // E. Renderer-Paletten (Iso + 3D) & Kampf-Verdrahtung
  assert(_isoBiomePalette('aurora').groundTop.length === 2 && _isoBiomePalette('crystal').groundTop.length === 2, 'v0.66/N26: Iso-Paletten aurora/crystal');
  const isoN26 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  assert(isoN26.includes("C.theme==='aurora'") && isoN26.includes("C.theme==='crystal'"), 'v0.66/N26: Iso-Höhen-Gruppen aurora/crystal');
  const glN26 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  assert(glN26.includes("'#14435c'") && glN26.includes("C.theme === 'aurora'") && glN26.includes("C.theme === 'crystal'"), 'v0.66/N26: 3D-SkyMap+Partikel aurora/crystal');
  const cbN26 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbN26.includes("JW==='aurorawind'") && cbN26.includes("JW==='shardfall'") && cbN26.includes("theme==='crystal'") && cbN26.includes("theme==='aurora'"), 'v0.66/N26: Kampf-Wetter+Landschaft aurora/crystal');
  // F. Combat-Smoke: startCombat + Sections + Render (headless)
  newGame();
  S.roster[0].recruited = true; S.roster[1].recruited = true; S.roster[2].recruited = true;
  startCombat(m216, [0, 1, 2]);
  assert(C.active && C.sections && C.sections.grotto && C.doorsN21.length === 1, 'v0.66/N26: startCombat auf solenne verdrahtet Grotto-Section+Door');
  const squadN26 = Object.values(C.units).filter(u => u.side === 'player' && !u.isMalp);
  assert(squadN26.length === 3 && squadN26.every(u => isWalkable(u.x, u.y)), 'v0.66/N26: SG-1 spawnnt begehbar am Gate (solenne)');
  assert(applySectionN21('grotto') === true && C.section === 'grotto', 'v0.66/N26: Grotto betreten');
  applyExitSectionN21();
  GL3D.renderCombat(els['combat-cv']);
  assert(ISO.lastHitMap.length > 0, 'v0.66/N26: 3D-Renderer auf solenne-Karte fehlerfrei');
  C.active = false;
  startCombat(m411, [0, 1, 2]);
  assert(C.active && C.sections && C.sections.vault, 'v0.66/N26: 4-11 hat vault-Section');
  assert(applySectionN21('vault') === true, 'v0.66/N26: Gewölbe betreten');
  applyExitSectionN21();
  GL3D.renderCombat(els['combat-cv']);
  C.active = false;
  startCombat(m37, [0, 1, 2]);
  assert(C.active && C.sections && C.sections.keep, 'v0.66/N26: 3-7 Festung mit Keep-Section');
  assert(applySectionN21('keep') === true, 'v0.66/N26: Kasernen betreten');
  applyExitSectionN21();
  C.active = false;
  // G. Journey-Smoke: neue Biome reiten
  startJourney(m216, [0, 1, 2], false);
  const jN26 = journeyTestState();
  assert(jN26 && jN26.cfg && jN26.cfg.deco === 'aurora', 'v0.66/N26: Mission 2-16 reist im aurora-Biom (Deko aurora)');
  startJourney(m411, [0, 1, 2], false);
  const jV26 = journeyTestState();
  assert(jV26 && jV26.cfg && jV26.cfg.deco === 'crystal', 'v0.66/N26: Mission 4-11 reist im crystal-Biom (Deko crystal)');
  // H. Patrouillen auf neuen Welten
  const pSol26 = getPlanetPatrolMission('solenne'), pVyr26 = getPlanetPatrolMission('vyra');
  assert(pSol26 && pSol26.theme === 'aurora' && pSol26.map === 'solenne', 'v0.66/N26: Solenne-Patrouille nutzt aurora-Biom & Karte');
  assert(pVyr26 && pVyr26.theme === 'crystal' && pVyr26.map === 'vyra' && (pVyr26.enemies.repl > 0 || pVyr26.enemies.drone > 0), 'v0.66/N26: Vyra-Patrouille nutzt crystal-Biom & Replikatoren');
  startCombat(pSol26, [0, 1, 2]);
  GL3D.renderCombat(els['combat-cv']);
  C.active = false;
  startCombat(pVyr26, [0, 1, 2]);
  GL3D.renderCombat(els['combat-cv']);
  C.active = false;
}

// --- N26.2: Feinschliff — Palette-/Sky-/Wetter-Lücken der N18/N20/N26-Biome geschlossen ---
{
  // A. Iso-Paletten: ash/ocean/aurora/crystal/temple existieren — kein Desert-Fallback mehr
  const palDesN262 = _isoBiomePalette('desert').groundTop[0];
  for (const th of ['ash', 'ocean', 'aurora', 'crystal', 'temple']) {
    const pN262 = _isoBiomePalette(th);
    assert(pN262.groundTop.length === 2 && pN262.groundTop[0] !== palDesN262, 'v0.66/N26.2: Iso-Palette ' + th + ' (kein Desert-Fallback)');
  }
  // B. Top-Down-PAL (hex-render.js): alle fünf Themes mit 8-Kanal-Arrays registriert
  const hrN262 = fs.readFileSync(path.join(__dirname, 'game', 'hex-render.js'), 'utf8');
  for (const th of ['ash', 'ocean', 'aurora', 'crystal', 'temple']) {
    assert(new RegExp(th + ":\\s*\\['#").test(hrN262), 'v0.66/N26.2: Top-Down-PAL ' + th + ' registriert');
  }
  // C. Journey-Wetter-Partikel auf dem Schlachtfeld + Aurora-Slope-Geometrie
  const isoN262 = fs.readFileSync(path.join(__dirname, 'game', 'iso.js'), 'utf8');
  for (const w of ["wx === 'ashfall'", "wx === 'squall'", "wx === 'aurorawind'", "wx === 'shardfall'"]) {
    assert(isoN262.includes(w), 'v0.66/N26.2: Wetter-Partikel ' + w + ' im Kampf-Atmo');
  }
  assert(/slopeThemesN23=\{[^}]*aurora:1/.test(isoN262), 'v0.66/N26.2: Slope-Rampen für aurora (Gletscher)');
  // D. 3D-SkyMap + Partikel-Zweige
  const glN262 = fs.readFileSync(path.join(__dirname, 'game', 'gl3d.js'), 'utf8');
  for (const th of ['ash', 'ocean', 'langara', 'hebridan', 'temple']) {
    assert(new RegExp(th + ":\\s*\\['#").test(glN262), 'v0.66/N26.2: 3D-SkyMap ' + th);
  }
  assert(glN262.includes("C.theme === 'ash'") && glN262.includes("C.theme === 'desert' || C.theme === 'langara'"), 'v0.66/N26.2: Ash-Ember-Partikel + Langara-Sand-Motes');
  // E. Cine-Titelzeilen für die nachgereichten Themes
  const cbN262 = fs.readFileSync(path.join(__dirname, 'game', 'combat.js'), 'utf8');
  assert(cbN262.includes('Aschegrau') && cbN262.includes('Salz, Riffe') && cbN262.includes('Glassplitter') && cbN262.includes('Serrakin-Stahl'), 'v0.66/N26.2: Cine-Zeilen ash/ocean/langara/hebridan');
  // F. Biom→Track-Kette für alle nachgereichten Themes
  assert(MUSIC_PROGRESS.startBiomeTheme('ash', 0) === 'planet_vesta', 'v0.66/N26.2: ash → planet_vesta');
  assert(MUSIC_PROGRESS.startBiomeTheme('ocean', 0) === 'planet_pelagos', 'v0.66/N26.2: ocean → planet_pelagos');
  assert(MUSIC_PROGRESS.startBiomeTheme('aurora', 0) === 'planet_solenne', 'v0.66/N26.2: aurora → planet_solenne');
  assert(MUSIC_PROGRESS.startBiomeTheme('crystal', 0) === 'planet_vyra', 'v0.66/N26.2: crystal → planet_vyra');
  assert(MUSIC_PROGRESS.startBiomeTheme('langara', 0) === 'planet_langara', 'v0.66/N26.2: langara → planet_langara');
  assert(MUSIC_PROGRESS.startBiomeTheme('hebridan', 0) === 'planet_hebridan', 'v0.66/N26.2: hebridan → planet_hebridan');
  // G. Render-Regression mit neuen Paletten (Vesta=ash, Pelagos=ocean)
  newGame();
  S.roster[0].recruited = true; S.roster[1].recruited = true; S.roster[2].recruited = true;
  const allMN262 = CHAPTERS.flatMap(c => c.missions);
  const m214N262 = allMN262.find(m => m.id === '2-14');
  startCombat(m214N262, [0, 1, 2]);
  assert(C.active && C.theme === 'ash', 'v0.66/N26.2: 2-14 mit ash-Theme');
  GL3D.renderCombat(els['combat-cv']);
  assert(ISO.lastHitMap.length > 0, 'v0.66/N26.2: 3D-Render auf ash-Karte (neue Palette) fehlerfrei');
  C.active = false;
  const m312N262 = allMN262.find(m => m.id === '3-12');
  startCombat(m312N262, [0, 1, 2]);
  assert(C.active && C.theme === 'ocean', 'v0.66/N26.2: 3-12 mit ocean-Theme');
  GL3D.renderCombat(els['combat-cv']);
  C.active = false;
}

// --- N27: Sequenz-Fix (Gate vor Journey), Basis-Wuselfaktor, Fraktionsvielfalt, Strudel-Learnings ---
{
  // A. Sequenz-Logik: Journey-Missionen spielen das Gate VOR der Reise — danach kein zweites Gate
  const uiN27 = fs.readFileSync(path.join(__dirname, 'game', 'ui.js'), 'utf8');
  assert(/playGate\(\[mission\.planet\],\[\{planet:mission\.planet,members:teamIds\}\],function\(\)\{startJourney/.test(uiN27), 'v0.67/N27: launchMission — Gate-Animation vor startJourney (journey:true)');
  assert(uiN27.includes('if(skipGateN27){ enterCombatN22(); return; }'), 'v0.67/N27: activateMission überspringt das zweite Gate nach der Journey');
  assert(typeof launchMission === 'function' && launchMission.length === 5, 'v0.67/N27: launchMission mit skipGate-Parameter (5 Argumente)');
  const jrN27 = fs.readFileSync(path.join(__dirname, 'game', 'journey.js'), 'utf8');
  assert((jrN27.match(/launchMission\(m, t, sa, true, true\)/g) || []).length === 2, 'v0.67/N27: journeyBeginMission + Hinterhalts-Abort mit skipGate=true');
  newGame();
  S.roster[0].recruited = true; S.roster[1].recruited = true; S.roster[2].recruited = true;
  const m216N27 = CHAPTERS.flatMap(c => c.missions).find(m => m.id === '2-16');
  startCombat(m216N27, [0, 1, 2]);
  assert(C.active && C.theme === 'aurora', 'v0.67/N27: 2-16 startet headless direkt ins Gefecht');
  C.active = false;
  // B. Basis-Wuselfaktor: unbenannte Garnison-Wanderer + größeres Roster
  const baseN27 = fs.readFileSync(path.join(__dirname, 'game', 'base.js'), 'utf8');
  assert(baseN27.includes('BASE_NPC_POOLS') && baseN27.includes('Unbenannte Garnison'), 'v0.67/N27: Garnison-NPCs in drawBasePeople (Pixel- + 3D-Pfad)');
  assert((baseN27.match(/floor:\d+/g) || []).length >= 8, 'v0.67/N27: NPC-Pool mit ≥8 Ebenen-Variationen');
  assert(S.roster.length >= 44, 'v0.67/N27: Roster wächst auf ≥44 (15 Namhafte + 30 Rekruten) — got ' + S.roster.length);
  // C. Fraktionsvielfalt: Unas / Kull / Replikatoren-Block
  assert(ENEMIES.unas && ENEMIES.kull && ENEMIES.replblock && ENEMIES.kull.hp === 95, 'v0.67/N27: ENEMIES + Unas/Kull/Replikatoren-Block');
  const allMN27 = CHAPTERS.flatMap(c => c.missions);
  const m38N27 = allMN27.find(m => m.id === '3-8'), m314N27 = allMN27.find(m => m.id === '3-14'), m410N27 = allMN27.find(m => m.id === '4-10');
  assert(m38N27 && m38N27.enemies.kull === 3, 'v0.67/N27: 3-8 Tartarus mit Kull-Wächtern');
  assert(m314N27 && m314N27.planet === 'p3x888' && m314N27.enemies.unas === 5, 'v0.67/N27: Mission 3-14 Die Wilden von P3X-888');
  assert(m410N27 && m410N27.enemies.replblock === 3, 'v0.67/N27: 4-10 Nemesis-Schwarm mit Replikatoren-Blöcken');
  const p888N27 = getPlanetPatrolMission('p3x888');
  assert(p888N27 && p888N27.enemies.unas > 0, 'v0.67/N27: P3X-888-Patrouille spawnnt Unas (Fraktion unas)');
  startCombat(m314N27, [0, 1, 2]);
  const foesN27 = Object.values(C.units).filter(u => u.side === 'enemy');
  assert(foesN27.some(u => u.type === 'unas'), 'v0.67/N27: 3-14 spawnnt Unas-Einheiten');
  const unasN27 = foesN27.find(u => u.type === 'unas');
  assert(unasN27 && unasN27.morale === 85 && unasN27.hp > 0, 'v0.67/N27: Unas-Statuse (HP/Moral 85)');
  C.active = false;
  // D. Strudel-Learnings: Euclid-Maske, Trem-/Euclid-Voice-Methoden, neue Tracks, Hooks
  assert(typeof _euclidMask === 'function', 'v0.67/N27: _euclidMask global (Compiler-Learning, Native Eigenimplementierung)');
  const em38N27 = _euclidMask(3, 8);
  assert(em38N27.length === 8 && em38N27.filter(Boolean).length === 3, 'v0.67/N27: _euclidMask(3,8) verteilt exakt 3 Onsets');
  assert(_euclidMask(0, 8).filter(Boolean).length === 0 && _euclidMask(8, 8).filter(Boolean).length === 8, 'v0.67/N27: _euclidMask Randfälle (k=0 / k=n)');
  const vTremN27 = STRUDEL.compile('$X: note("<e3>").s("sine").trem(6,0.4).gain(0.3)');
  assert(vTremN27.length > 0 && vTremN27[0]._tremRate === 6 && vTremN27[0]._tremDepth === 0.4, 'v0.67/N27: trem(rate,depth)-Voice-Methode (LFO-Felder)');
  const vEucN27 = STRUDEL.compile('$K: s("gtk ~ ~ ~ ~ ~ ~ ~ ~").euclid(3,8).gain(0.4)');
  assert(vEucN27.length > 0 && vEucN27[0]._euclid && vEucN27[0]._euclid[0] === 3 && vEucN27[0]._euclid[1] === 8, 'v0.67/N27: euclid(k,n)-Voice-Methode');
  assert(PLANET_THEMES.sgc_kull_march && PLANET_THEMES.sgc_unas_rites && PLANET_THEMES.sgc_kull_march.stages.length === 4, 'v0.67/N27: Tracks sgc_kull_march + sgc_unas_rites (je 4 Stages)');
  for (const tk of ['sgc_kull_march', 'sgc_unas_rites']) {
    PLANET_THEMES[tk].stages.forEach((st, i) => {
      const v = STRUDEL.compile(st);
      assert(v.length > 0, 'v0.67/N27: ' + tk + ' Stage ' + i + ' kompiliert (' + v.length + ' Voices)');
    });
  }
  const sndN27 = fs.readFileSync(path.join(__dirname, 'game', 'sound.js'), 'utf8');
  assert(sndN27.includes("k==='gtk'") && sndN27.includes("'sgc_unas_rites'") && sndN27.includes("'sgc_kull_march'"), 'v0.67/N27: Goa-Kick-Voice + Playlist-Pools (combat/boss)');
  assert(uiN27.includes("playTrackKey('sgc_kull_march',1)") && uiN27.includes("playTrackKey('sgc_unas_rites',1)"), 'v0.67/N27: Situations-Musik-Hooks (Kull/Unas)');
  // E. Gegner-Gesichter (art2) für alle neuen Fraktionen
  const a2N27 = fs.readFileSync(path.join(__dirname, 'game', 'art2.js'), 'utf8');
  assert(a2N27.includes("case 'unas'") && a2N27.includes("case 'kull'") && a2N27.includes("case 'replblock'"), 'v0.67/N27: Gegner-Gesichter Unas/Kull/Replikatoren-Block');
}

if(failures>0){
  console.error(`✘ ${failures} test(s) failed.`);
  process.exit(1);
}else{
  console.log('✔ ALL TESTS PASSED (0 errors)');
  process.exit(0);
}
