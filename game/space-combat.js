'use strict';
// ===================== SGC COMMAND v0.41 – Tactical Space Combat (RTwP-Taktik im Indie-Stil) =====================
// Echtzeit-mit-Pause (RTwP) Raumkampf- & Abfangjäger-Engine:
// - Erdflotte: F-302 Abfangjäger, BC-303 Prometheus, BC-304 Daedalus (Hangar & Reparatur)
// - Goa'uld-Kontakte: Todesgleiter-Staffel, Al'kesh Bomber, Ha'tak Mutterschiff
// - RTwP-Mechaniken: Leertaste = Pause, Wegpunkte per Klick, Ausweichrolle [R] mit Cooldown,
//   Treibstoff/Reaktor-Budget, Energie-Verteilung (Antrieb/Waffen/Schilde), 90°-Raketen-Aufschaltung,
//   Auto-Gefecht Option & Absturzstellen-Bodenmission bei Abschuss!

const FLEET_TYPES = {
  f302: {
    id: 'f302', name: 'F-302 Abfangjäger', nameEn: 'F-302 Interceptor', icon: '✈️',
    hp: 75, shield: 15, speed: 175, turnRate: 3.1,
    cannonDmg: 8, cannonCd: 0.42, cannonRange: 215,
    missiles: 4, missileDmg: 28, missileRange: 310, lockTime: 1.4,
    fuel: 100, cost: { ore: 80, tech: 25 },
    desc: 'Wendiger Raumjäger mit Zwillings-Railguns, 4 Naquadah-Raketen & Ausweichrolle.',
    descEn: 'Agile space interceptor with twin railguns, 4 Naquadah missiles & barrel roll.'
  },
  bc303: {
    id: 'bc303', name: 'BC-303 Prometheus', nameEn: 'BC-303 Prometheus', icon: '🛸',
    hp: 185, shield: 95, speed: 98, turnRate: 1.5,
    cannonDmg: 16, cannonCd: 0.50, cannonRange: 270,
    missiles: 6, missileDmg: 42, missileRange: 360, lockTime: 1.6,
    fuel: 140, cost: { ore: 220, tech: 90 }, req: 'S1',
    desc: 'Erster Erdkreuzer mit Asgard-Schilden, Railgun-Batterien & Mark-VIII-Raketen.',
    descEn: 'First Earth battlecruiser with Asgard shields, railgun batteries & Mark VIII missiles.'
  },
  bc304: {
    id: 'bc304', name: 'BC-304 Daedalus', nameEn: 'BC-304 Daedalus', icon: '🚀',
    hp: 250, shield: 160, speed: 112, turnRate: 1.8,
    cannonDmg: 24, cannonCd: 0.46, cannonRange: 310,
    missiles: 8, missileDmg: 56, missileRange: 410, lockTime: 1.2,
    fuel: 160, cost: { ore: 320, tech: 150 }, req: 'W3',
    desc: 'Flaggschiff der Erde mit Asgard-Plasmastrahlen, Hyperantrieb & Schweren Schilden.',
    descEn: 'Earth flagship with Asgard plasma beams, hyperdrive & heavy shielding.'
  }
};

const SPACE_ENEMIES = {
  glider: {
    id: 'glider', name: "Goa'uld Todesgleiter-Staffel", nameEn: "Goa'uld Death Glider Wing", icon: '🦇',
    hp: 68, shield: 0, speed: 148, turnRate: 2.8,
    dmg: 7, fireCd: 0.65, range: 205, power: 55,
    reward: { ore: 75, tech: 30 }, color: '#f97316',
    crashMap: 'desert', crashEnemies: { jaffa: 3, veteran: 1 }
  },
  alkesh: {
    id: 'alkesh', name: "Al'kesh Mittelstreckenbomber", nameEn: "Al'kesh Mid-Range Bomber", icon: '🔺',
    hp: 138, shield: 50, speed: 104, turnRate: 1.7,
    dmg: 14, fireCd: 0.80, range: 245, power: 115,
    reward: { ore: 130, tech: 60 }, color: '#eab308',
    crashMap: 'jungle', crashEnemies: { jaffa: 4, veteran: 2 }
  },
  hatak: {
    id: 'hatak', name: "Ha'tak Mutterschiff", nameEn: "Ha'tak Mothership", icon: '▲',
    hp: 295, shield: 135, speed: 72, turnRate: 1.1,
    dmg: 22, fireCd: 0.90, range: 295, power: 230,
    reward: { ore: 260, tech: 120 }, color: '#ef4444',
    crashMap: 'hatak', crashEnemies: { jaffa: 5, veteran: 3, elite: 2 }
  }
};

function ensureFleetState() {
  if (typeof S === 'undefined' || !S) return;
  if (!Array.isArray(S.fleet)) {
    S.fleet = [
      { id: 'f1', type: 'f302', name: 'F-302 Alpha-1', hp: 75, maxHp: 75, kills: 0 },
      { id: 'f2', type: 'f302', name: 'F-302 Alpha-2', hp: 75, maxHp: 75, kills: 0 }
    ];
  }
  if (!Array.isArray(S.orbitThreats)) {
    S.orbitThreats = [
      {
        id: 'orb_init_1',
        enemyType: 'glider',
        planet: 'chulak',
        sector: 'Erd-Orbit / Sektor Alpha',
        etaDays: 3,
        detectedDay: S.day || 1
      }
    ];
  }
  if (!Array.isArray(S.crashSites)) S.crashSites = [];
}

function buildFleetShip(type) {
  ensureFleetState();
  const spec = FLEET_TYPES[type];
  if (!spec) return { ok: false, msg: 'Unbekannter Schiffstyp.' };
  if (spec.req && !(S.research && S.research.done && S.research.done.includes(spec.req))) {
    return { ok: false, msg: `Forschung ${spec.req} erforderlich!` };
  }
  for (const k in spec.cost) {
    if ((S.res[k] || 0) < spec.cost[k]) return { ok: false, msg: `Nicht genug ${k}.` };
  }
  for (const k in spec.cost) S.res[k] -= spec.cost[k];
  const idx = S.fleet.filter(s => s.type === type).length + 1;
  const callsign = type === 'f302' ? `F-302 Alpha-${idx}` : type === 'bc303' ? `BC-303 Prometheus-${idx}` : `BC-304 Daedalus-${idx}`;
  S.fleet.push({ id: 'ship_' + Date.now() + '_' + idx, type, name: callsign, hp: spec.hp, maxHp: spec.hp, kills: 0 });
  if (typeof note === 'function') note(`🚀 Hangar: ${callsign} in Dienst gestellt!`);
  if (typeof save === 'function') save();
  return { ok: true, msg: `${callsign} einsatzbereit!` };
}

function repairFleetShip(shipId) {
  ensureFleetState();
  const sh = S.fleet.find(s => s.id === shipId);
  if (!sh) return { ok: false, msg: 'Schiff nicht gefunden.' };
  const missing = Math.max(0, sh.maxHp - sh.hp);
  if (missing <= 0) return { ok: false, msg: `${sh.name} ist bereits bei 100%.` };
  const oreCost = Math.max(10, Math.round(missing * 0.45));
  if ((S.res.ore || 0) < oreCost) return { ok: false, msg: `Nicht genug Erz (${oreCost} benötigt).` };
  S.res.ore -= oreCost;
  sh.hp = sh.maxHp;
  if (typeof note === 'function') note(`🔧 Hangar: ${sh.name} vollständig repariert (-${oreCost} Erz).`);
  if (typeof save === 'function') save();
  return { ok: true, msg: `${sh.name} repariert!` };
}

function tickOrbitThreats() {
  ensureFleetState();
  // Decrement ETA on active threats; expired threats raid SGC integrity slightly
  const kept = [];
  for (const th of S.orbitThreats) {
    th.etaDays = (th.etaDays || 1) - 1;
    if (th.etaDays <= 0) {
      const sp = SPACE_ENEMIES[th.enemyType] || SPACE_ENEMIES.glider;
      const dmgRaw = th.enemyType === 'hatak' ? 12 : th.enemyType === 'alkesh' ? 7 : 4;
      // v0.61/N15: Schwierigkeit skaliert Orbit-Schaden; Untergrenze 0 — Niederlage ist wieder möglich, Erholung über Siege
      const dmg = Math.max(1, Math.round(dmgRaw * (typeof diff === 'function' ? (diff().enemyDmg || 1) : 1)));
      S.integrity = Math.max(0, (S.integrity || 100) - dmg);
      if (typeof note === 'function') note(`🚨 Orbital-Bombardement: ${sp.name} griff aus dem Orbit an (-${dmg}% Integrität)!`);
      if (S.rlog) S.rlog.push(`🚨 Orbit-Angriff: ${sp.name} (-${dmg}% Integrität)`);
    } else {
      kept.push(th);
    }
  }
  S.orbitThreats = kept;
  // Spawn a new Goa'uld orbital contact periodically (max 2 active)
  if (S.orbitThreats.length < 2 && (S.day % 2 === 0 || Math.random() < 0.45)) {
    const ch = S.chapter || 0;
    const pool = ch >= 2 ? ['glider', 'alkesh', 'hatak'] : ch >= 1 ? ['glider', 'alkesh'] : ['glider'];
    const etype = pool[Math.floor(Math.random() * pool.length)];
    const discPlanets = Object.keys(S.planets || {}).filter(id => S.planets[id] && S.planets[id].disc && id !== 'sgc');
    const planet = discPlanets.length ? discPlanets[Math.floor(Math.random() * discPlanets.length)] : 'abydos';
    const th = {
      id: 'orb_' + S.day + '_' + Math.floor(Math.random() * 999),
      enemyType: etype,
      planet,
      sector: `Orbit ${(typeof PLANETS !== 'undefined' && PLANETS[planet]) ? PLANETS[planet].name : planet}`,
      etaDays: 3,
      detectedDay: S.day
    };
    S.orbitThreats.push(th);
    const sp = SPACE_ENEMIES[etype];
    if (typeof note === 'function') note(`🛰 Tiefraum-Radar: ${sp.name} im Anflug (${th.sector}, ETA ${th.etaDays} Tage)!`);
    if (S.rlog) S.rlog.push(`🛰 Orbit-Alarm: ${sp.name} (${th.sector})`);
  }
}

function spawnCrashSiteMission(threat) {
  ensureFleetState();
  const sp = SPACE_ENEMIES[threat.enemyType] || SPACE_ENEMIES.glider;
  const pId = threat.planet || 'abydos';
  const pName = (typeof PLANETS !== 'undefined' && PLANETS[pId]) ? PLANETS[pId].name : pId;
  const crash = {
    id: 'crash_' + Date.now(),
    name: `Absturzstelle: ${sp.name} (${pName})`,
    nameEn: `Crash Site: ${sp.nameEn} (${pName})`,
    planet: pId,
    map: sp.crashMap || 'desert',
    theme: (typeof PLANET_PROFILES !== 'undefined' && PLANET_PROFILES[pId]) ? PLANET_PROFILES[pId].theme : (sp.crashMap || 'desert'),
    type: 'assault',
    enemies: Object.assign({}, sp.crashEnemies),
    reward: { ore: Math.round(sp.reward.ore * 0.9), tech: Math.round(sp.reward.tech * 1.1) },
    crashSite: true
  };
  S.crashSites.push(crash);
  if (typeof note === 'function') note(`💥 Absturzstelle geortet: ${crash.name} — SG-1 kann das Wrack per Gate bergen!`);
  return crash;
}

// ===================== Tactical Real-Time-With-Pause Arena State =====================
const SPACE_COMBAT = {
  active: false,
  paused: false,
  threat: null,
  playerShips: [],
  enemies: [],
  projectiles: [],
  explosions: [],
  stars: Array.from({ length: 90 }, (_, i) => ({
    x: (i * 197) % 900,
    y: (i * 113) % 500,
    sz: (i % 3) === 0 ? 2 : 1,
    br: 0.35 + ((i * 29) % 65) / 100
  })),
  selectedId: null,
  stance: 'balanced', // 'balanced' | 'engines' | 'weapons' | 'shields'
  autoFireMissiles: true,
  result: null, // null | 'victory' | 'defeat' | 'retreat'
  raf: null,
  lastTs: 0,
  elapsed: 0,
  W: 900,
  H: 480
};

function startSpaceCombat(threatId, shipIds) {
  ensureFleetState();
  let threat = S.orbitThreats.find(t => t.id === threatId);
  if (!threat) {
    // Allow launching an orbital patrol skirmish anytime
    threat = {
      id: 'patrol_' + Date.now(),
      enemyType: (S.chapter || 0) >= 2 ? 'alkesh' : 'glider',
      planet: 'abydos',
      sector: 'Erd-Orbit · Abfangpatrouille',
      etaDays: 2,
      isPatrol: true
    };
  }
  const chosenIds = (Array.isArray(shipIds) && shipIds.length)
    ? shipIds
    : S.fleet.filter(s => s.hp > 0).slice(0, 3).map(s => s.id);
  const fleetUnits = chosenIds.map(id => S.fleet.find(s => s.id === id)).filter(s => s && s.hp > 0);
  if (!fleetUnits.length) return { ok: false, msg: 'Keine einsatzbereiten Schiffe im Hangar! Bitte zuerst reparieren.' };

  SPACE_COMBAT.active = true;
  SPACE_COMBAT.paused = false;
  SPACE_COMBAT.threat = threat;
  SPACE_COMBAT.result = null;
  SPACE_COMBAT.projectiles = [];
  SPACE_COMBAT.explosions = [];
  SPACE_COMBAT.stance = 'balanced';
  SPACE_COMBAT.elapsed = 0;
  SPACE_COMBAT.lastTs = (typeof performance !== 'undefined' ? performance.now() : Date.now());

  SPACE_COMBAT.playerShips = fleetUnits.map((fs, i) => {
    const sp = FLEET_TYPES[fs.type] || FLEET_TYPES.f302;
    return {
      id: fs.id, type: fs.type, name: fs.name, icon: sp.icon,
      x: 110, y: 150 + i * 95, vx: sp.speed * 0.6, vy: 0, angle: 0,
      wx: 420, wy: 150 + i * 95,
      hp: fs.hp, maxHp: fs.maxHp,
      shield: sp.shield, maxShield: sp.shield,
      fuel: sp.fuel, maxFuel: sp.fuel,
      speed: sp.speed, turnRate: sp.turnRate,
      cannonDmg: sp.cannonDmg, cannonCd: sp.cannonCd, cannonTimer: 0, cannonRange: sp.cannonRange,
      missiles: sp.missiles, missileDmg: sp.missileDmg, missileRange: sp.missileRange,
      lockTime: sp.lockTime, lockProgress: 0,
      rollTimer: 0, rollCd: 0, dead: false
    };
  });
  SPACE_COMBAT.selectedId = SPACE_COMBAT.playerShips[0].id;

  const esp = SPACE_ENEMIES[threat.enemyType] || SPACE_ENEMIES.glider;
  const count = threat.enemyType === 'glider' ? 2 : 1;
  SPACE_COMBAT.enemies = Array.from({ length: count }, (_, i) => ({
    id: 'e_' + i, type: esp.id, name: count > 1 ? `${esp.name} #${i + 1}` : esp.name, icon: esp.icon,
    x: 760, y: count > 1 ? (180 + i * 130) : 240, angle: Math.PI,
    hp: esp.hp, maxHp: esp.hp,
    shield: esp.shield, maxShield: esp.shield,
    speed: esp.speed, turnRate: esp.turnRate,
    dmg: esp.dmg, fireCd: esp.fireCd, fireTimer: 0.4 + i * 0.25, range: esp.range,
    color: esp.color, dead: false
  }));

  if (typeof MUSIC_PROGRESS !== 'undefined' && MUSIC_PROGRESS.startBiomeTheme) {
    MUSIC_PROGRESS.startBiomeTheme('space', threat.enemyType === 'hatak' ? 2 : 1);
  }
  renderSpaceCombatModal();
  startSpaceCombatLoop();
  return { ok: true };
}

function toggleSpacePause() {
  if (!SPACE_COMBAT.active) return;
  SPACE_COMBAT.paused = !SPACE_COMBAT.paused;
  updateSpaceCombatHud();
}

function setSpaceStance(stance) {
  if (!['balanced', 'engines', 'weapons', 'shields'].includes(stance)) return;
  SPACE_COMBAT.stance = stance;
  updateSpaceCombatHud();
}

function triggerSpaceEvasiveRoll(shipId) {
  const sh = SPACE_COMBAT.playerShips.find(s => s.id === (shipId || SPACE_COMBAT.selectedId) && !s.dead);
  if (!sh) return { ok: false, msg: 'Kein aktives Schiff gewählt.' };
  if (sh.rollCd > 0) return { ok: false, msg: `Ausweichrolle lädt (${sh.rollCd.toFixed(1)}s).` };
  if (sh.fuel < 10) return { ok: false, msg: 'Zu wenig Treibstoff für Ausweichrolle!' };
  sh.fuel -= 10;
  sh.rollTimer = 1.4;
  sh.rollCd = 5.0;
  // Lateral evasion burst
  const perp = sh.angle + Math.PI * 0.5;
  sh.x = Math.max(24, Math.min(SPACE_COMBAT.W - 24, sh.x + Math.cos(perp) * 32));
  sh.y = Math.max(24, Math.min(SPACE_COMBAT.H - 24, sh.y + Math.sin(perp) * 32));
  if (typeof sfx === 'function') sfx('special');
  updateSpaceCombatHud();
  return { ok: true, msg: `${sh.name}: Ausweichrolle!` };
}

function fireSpaceMissile(shipId) {
  const sh = SPACE_COMBAT.playerShips.find(s => s.id === (shipId || SPACE_COMBAT.selectedId) && !s.dead);
  if (!sh) return { ok: false, msg: 'Kein Schiff aktiv.' };
  if (sh.missiles <= 0) return { ok: false, msg: 'Keine Naquadah-Raketen mehr!' };
  const target = SPACE_COMBAT.enemies.find(e => !e.dead && Math.hypot(e.x - sh.x, e.y - sh.y) <= sh.missileRange);
  if (!target) return { ok: false, msg: 'Kein Ziel in Raketenreichweite!' };
  sh.missiles--;
  sh.lockProgress = 0;
  const ang = Math.atan2(target.y - sh.y, target.x - sh.x);
  SPACE_COMBAT.projectiles.push({
    side: 'player', kind: 'missile', x: sh.x, y: sh.y,
    vx: Math.cos(ang) * 310, vy: Math.sin(ang) * 310,
    dmg: sh.missileDmg, targetId: target.id, ttl: 2.2, color: '#38bdf8'
  });
  if (typeof sfx === 'function') sfx('shotgun');
  if (typeof MUSIC_PROGRESS !== 'undefined') MUSIC_PROGRESS.onCombatEvent('wound');
  updateSpaceCombatHud();
  return { ok: true, msg: `${sh.name} feuert Naquadah-Rakete!` };
}

function stepSpaceCombat(dt) {
  if (!SPACE_COMBAT.active || SPACE_COMBAT.paused || SPACE_COMBAT.result) return;
  // v0.61 (S6): Bullet-Time — nach Kills für ~1.1s Zeitlupe
  let dtc = dt || 0.033;
  if (SPACE_COMBAT.cine && typeof performance !== 'undefined' && (performance.now() - SPACE_COMBAT.cine.t0) < 1100) dtc *= 0.35;
  const d = Math.min(0.08, Math.max(0.005, dtc));
  SPACE_COMBAT.elapsed += d;

  const speedMult = SPACE_COMBAT.stance === 'engines' ? 1.35 : 1.0;
  const fireMult = SPACE_COMBAT.stance === 'weapons' ? 1.30 : 1.0;
  const shieldRegenMult = SPACE_COMBAT.stance === 'shields' ? 2.4 : 1.0;

  // 1. Update player ships
  for (const sh of SPACE_COMBAT.playerShips) {
    if (sh.dead) continue;
    if (sh.rollTimer > 0) sh.rollTimer = Math.max(0, sh.rollTimer - d);
    if (sh.rollCd > 0) sh.rollCd = Math.max(0, sh.rollCd - d);
    if (sh.maxShield > 0 && sh.shield < sh.maxShield) {
      sh.shield = Math.min(sh.maxShield, sh.shield + 4.5 * shieldRegenMult * d);
    }
    const fuelDrain = (SPACE_COMBAT.stance === 'engines' ? 3.2 : 1.5) * d;
    sh.fuel = Math.max(0, sh.fuel - fuelDrain);
    const effSpeed = (sh.fuel > 0 ? sh.speed : sh.speed * 0.45) * speedMult;

    // Steer toward waypoint or nearest enemy if waypoint reached
    const nearEnemy = SPACE_COMBAT.enemies.filter(e => !e.dead)
      .sort((a, b) => Math.hypot(a.x - sh.x, a.y - sh.y) - Math.hypot(b.x - sh.x, b.y - sh.y))[0];
    let tx = sh.wx, ty = sh.wy;
    if (Math.hypot(tx - sh.x, ty - sh.y) < 18 && nearEnemy) {
      // Orbit smoothly around enemy at optimal firing range
      const orbAng = Math.atan2(sh.y - nearEnemy.y, sh.x - nearEnemy.x) + 0.7;
      tx = Math.max(40, Math.min(SPACE_COMBAT.W - 40, nearEnemy.x + Math.cos(orbAng) * 145));
      ty = Math.max(40, Math.min(SPACE_COMBAT.H - 40, nearEnemy.y + Math.sin(orbAng) * 145));
    }
    const desired = Math.atan2(ty - sh.y, tx - sh.x);
    let diff = desired - sh.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    sh.angle += Math.max(-sh.turnRate * d, Math.min(sh.turnRate * d, diff));
    sh.x = Math.max(18, Math.min(SPACE_COMBAT.W - 18, sh.x + Math.cos(sh.angle) * effSpeed * d));
    sh.y = Math.max(18, Math.min(SPACE_COMBAT.H - 18, sh.y + Math.sin(sh.angle) * effSpeed * d));

    // Weapons: Cannon & Forward-Cone Missile Lock
    if (nearEnemy) {
      const dist = Math.hypot(nearEnemy.x - sh.x, nearEnemy.y - sh.y);
      const angToE = Math.atan2(nearEnemy.y - sh.y, nearEnemy.x - sh.x);
      let cone = Math.abs(angToE - sh.angle);
      if (cone > Math.PI) cone = Math.PI * 2 - cone;

      sh.cannonTimer = Math.max(0, sh.cannonTimer - d * fireMult);
      if (dist <= sh.cannonRange && cone < 0.75 && sh.cannonTimer <= 0) {
        sh.cannonTimer = sh.cannonCd;
        SPACE_COMBAT.projectiles.push({
          side: 'player', kind: 'cannon', x: sh.x, y: sh.y,
          vx: Math.cos(angToE) * 440, vy: Math.sin(angToE) * 440,
          dmg: sh.cannonDmg, ttl: 0.9, color: sh.type === 'bc304' ? '#67e8f9' : '#fde047'
        });
      }
      if (sh.missiles > 0 && dist <= sh.missileRange && cone < 0.85) {
        sh.lockProgress = Math.min(sh.lockTime, sh.lockProgress + d * fireMult);
        if (sh.lockProgress >= sh.lockTime && SPACE_COMBAT.autoFireMissiles) {
          fireSpaceMissile(sh.id);
        }
      } else {
        sh.lockProgress = Math.max(0, sh.lockProgress - d * 0.5);
      }
    }
  }

  // 2. Update enemy ships
  for (const en of SPACE_COMBAT.enemies) {
    if (en.dead) continue;
    if (en.maxShield > 0 && en.shield < en.maxShield) en.shield = Math.min(en.maxShield, en.shield + 2.5 * d);
    const target = SPACE_COMBAT.playerShips.filter(p => !p.dead)
      .sort((a, b) => Math.hypot(a.x - en.x, a.y - en.y) - Math.hypot(b.x - en.x, b.y - en.y))[0];
    if (!target) continue;
    const dist = Math.hypot(target.x - en.x, target.y - en.y);
    const desired = Math.atan2(target.y - en.y, target.x - en.x);
    let diff = desired - en.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    en.angle += Math.max(-en.turnRate * d, Math.min(en.turnRate * d, diff));
    const moveSpd = dist < 110 ? en.speed * 0.5 : en.speed;
    en.x = Math.max(20, Math.min(SPACE_COMBAT.W - 20, en.x + Math.cos(en.angle) * moveSpd * d));
    en.y = Math.max(20, Math.min(SPACE_COMBAT.H - 20, en.y + Math.sin(en.angle) * moveSpd * d));

    en.fireTimer -= d;
    if (dist <= en.range && en.fireTimer <= 0) {
      en.fireTimer = en.fireCd;
      SPACE_COMBAT.projectiles.push({
        side: 'enemy', kind: 'plasma', x: en.x, y: en.y,
        vx: Math.cos(desired) * 320, vy: Math.sin(desired) * 320,
        dmg: en.dmg, ttl: 1.2, color: '#fb923c'
      });
    }
  }

  // 3. Projectiles & Hits
  const aliveProj = [];
  for (const pr of SPACE_COMBAT.projectiles) {
    pr.ttl -= d;
    if (pr.ttl <= 0) continue;
    if (pr.kind === 'missile' && pr.targetId) {
      const tgt = SPACE_COMBAT.enemies.find(e => e.id === pr.targetId && !e.dead);
      if (tgt) {
        const ang = Math.atan2(tgt.y - pr.y, tgt.x - pr.x);
        pr.vx = Math.cos(ang) * 330; pr.vy = Math.sin(ang) * 330;
      }
    }
    pr.x += pr.vx * d; pr.y += pr.vy * d;

    let hit = false;
    const targets = pr.side === 'player' ? SPACE_COMBAT.enemies : SPACE_COMBAT.playerShips;
    for (const u of targets) {
      if (u.dead) continue;
      if (Math.hypot(u.x - pr.x, u.y - pr.y) < 18) {
        if (u.rollTimer && u.rollTimer > 0) {
          // Barrel-Roll-Ausweichrolle erfolgreich!
          SPACE_COMBAT.explosions.push({ x: pr.x, y: pr.y, t: 0, maxT: 0.35, color: '#38bdf8', text: 'DODGE!' });
          hit = true;
          break;
        }
        let rem = pr.dmg;
        if (u.shield > 0) {
          const abs = Math.min(u.shield, rem);
          u.shield -= abs; rem -= abs;
        }
        if (rem > 0) u.hp = Math.max(0, u.hp - rem);
        SPACE_COMBAT.explosions.push({ x: pr.x, y: pr.y, t: 0, maxT: 0.4, color: pr.color });
        if (u.hp <= 0) {
          u.dead = true;
          SPACE_COMBAT.explosions.push({ x: u.x, y: u.y, t: 0, maxT: 0.9, color: '#facc15', big: true });
          if (typeof sfx === 'function') sfx('death');
          // v0.61 (S6): Kill-Moment — Bullet-Time Slow-Mo + Letterbox (Wing-Commander-Drama)
          SPACE_COMBAT.cine = { t0: (typeof performance !== 'undefined' ? performance.now() : 0), kind: u.side === 'player' ? 'lost' : 'kill' };
        }
        hit = true;
        break;
      }
    }
    if (!hit) aliveProj.push(pr);
  }
  SPACE_COMBAT.projectiles = aliveProj;

  // 4. Explosions decay
  SPACE_COMBAT.explosions = SPACE_COMBAT.explosions.filter(ex => { ex.t += d; return ex.t < ex.maxT; });

  // 5. End condition
  const anyEnemy = SPACE_COMBAT.enemies.some(e => !e.dead);
  const anyPlayer = SPACE_COMBAT.playerShips.some(p => !p.dead);
  if (!anyEnemy) finishSpaceCombat('victory');
  else if (!anyPlayer) finishSpaceCombat('defeat');
}

function finishSpaceCombat(outcome) {
  SPACE_COMBAT.result = outcome;
  if (SPACE_COMBAT.raf) { cancelAnimationFrame(SPACE_COMBAT.raf); SPACE_COMBAT.raf = null; }
  ensureFleetState();

  // Sync surviving hull HP back to persistent hangar fleet
  for (const ps of SPACE_COMBAT.playerShips) {
    const fs = S.fleet.find(s => s.id === ps.id);
    if (fs) {
      fs.hp = Math.max(5, Math.round(ps.hp)); // Emergency eject/tow recovers hull at 5 HP minimum
      if (outcome === 'victory') fs.kills = (fs.kills || 0) + 1;
    }
  }

  let crash = null;
  if (outcome === 'victory' && SPACE_COMBAT.threat) {
    const sp = SPACE_ENEMIES[SPACE_COMBAT.threat.enemyType] || SPACE_ENEMIES.glider;
    S.res.ore = (S.res.ore || 0) + sp.reward.ore;
    S.res.tech = (S.res.tech || 0) + sp.reward.tech;
    S.orbitThreats = S.orbitThreats.filter(t => t.id !== SPACE_COMBAT.threat.id);
    crash = spawnCrashSiteMission(SPACE_COMBAT.threat);
    if (typeof note === 'function') note(`🚀 Raumkampf-Sieg! ${sp.name} abgeschossen (+${sp.reward.ore} Erz, +${sp.reward.tech} Tech).`);
    if (typeof sfx === 'function') sfx('victory');
  } else if (outcome === 'defeat') {
    if (typeof note === 'function') note(`⚠️ Raumkampf verloren! Schiffe kehren schwer beschädigt in den Hangar zurück.`);
    if (typeof sfx === 'function') sfx('defeat');
  }
  if (typeof save === 'function') save();
  SPACE_COMBAT._lastCrash = crash;
  updateSpaceCombatHud();
}

function autoResolveSpaceCombat(threatId, shipIds) {
  ensureFleetState();
  const threat = S.orbitThreats.find(t => t.id === threatId);
  if (!threat) return { ok: false, msg: 'Kein aktiver Orbital-Kontakt gefunden.' };
  const fleet = (Array.isArray(shipIds) && shipIds.length ? shipIds : S.fleet.filter(s => s.hp > 0).slice(0, 3).map(s => s.id))
    .map(id => S.fleet.find(s => s.id === id)).filter(s => s && s.hp > 0);
  if (!fleet.length) return { ok: false, msg: 'Keine einsatzbereiten Schiffe im Hangar!' };

  const esp = SPACE_ENEMIES[threat.enemyType] || SPACE_ENEMIES.glider;
  const ourPower = fleet.reduce((sum, s) => {
    const sp = FLEET_TYPES[s.type] || FLEET_TYPES.f302;
    return sum + (s.hp / s.maxHp) * (sp.hp * 0.5 + sp.shield * 0.6 + sp.cannonDmg * 3 + sp.missiles * 6);
  }, 0);
  const ratio = ourPower / Math.max(1, esp.power);
  const won = ratio >= 0.85;
  fleet.forEach(s => {
    const dmg = Math.round(s.maxHp * (won ? Math.max(0.08, 0.38 / Math.max(0.6, ratio)) : 0.65));
    s.hp = Math.max(5, s.hp - dmg);
    if (won) s.kills = (s.kills || 0) + 1;
  });
  let crash = null;
  if (won) {
    S.res.ore = (S.res.ore || 0) + esp.reward.ore;
    S.res.tech = (S.res.tech || 0) + esp.reward.tech;
    S.orbitThreats = S.orbitThreats.filter(t => t.id !== threat.id);
    crash = spawnCrashSiteMission(threat);
    if (typeof note === 'function') note(`🚀 Auto-Abfang siegreich! ${esp.name} abgeschossen (+${esp.reward.ore} Erz, +${esp.reward.tech} Tech).`);
  } else {
    if (typeof note === 'function') note(`⚠️ Auto-Abfang gescheitert: ${esp.name} war zu stark. Baue stärkere Schiffe (BC-303/304)!`);
  }
  if (typeof save === 'function') save();
  if (typeof renderAll === 'function') renderAll();
  return { ok: won, won, crash, msg: won ? `Sieg! ${esp.name} abgeschossen & Absturzstelle geortet.` : `Rückzug! ${esp.name} war überlegen.` };
}

function drawSpaceCombatCanvas(cv) {
  if (!cv) return;
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  // Deep Space Radar Backdrop
  const bg = c.createRadialGradient(W * 0.5, H * 0.5, 20, W * 0.5, H * 0.5, W * 0.65);
  bg.addColorStop(0, '#0a1628'); bg.addColorStop(1, '#020612');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);

  // Subtle Tactical Polar Radar Rings
  c.strokeStyle = 'rgba(56, 189, 248, 0.14)'; c.lineWidth = 1;
  for (let r = 80; r < W * 0.55; r += 80) {
    c.beginPath(); c.arc(W * 0.5, H * 0.5, r, 0, Math.PI * 2); c.stroke();
  }
  for (const st of SPACE_COMBAT.stars) {
    c.fillStyle = `rgba(226,232,240,${st.br})`;
    c.fillRect(st.x, st.y, st.sz, st.sz);
  }

  // Earth / Planet Horizon Arc on left
  const pg = c.createRadialGradient(-90, H * 0.5, 110, -90, H * 0.5, 210);
  pg.addColorStop(0, '#0284c7'); pg.addColorStop(0.65, '#075985'); pg.addColorStop(1, 'rgba(2,132,199,0)');
  c.fillStyle = pg; c.beginPath(); c.arc(-90, H * 0.5, 210, 0, Math.PI * 2); c.fill();

  // Draw Player Ships + Forward Missile Lock Cone + Waypoint Line
  for (const sh of SPACE_COMBAT.playerShips) {
    if (sh.dead) continue;
    const isSel = sh.id === SPACE_COMBAT.selectedId;
    // Waypoint vector
    c.strokeStyle = isSel ? 'rgba(56,189,248,0.55)' : 'rgba(56,189,248,0.22)';
    c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(sh.x, sh.y); c.lineTo(sh.wx, sh.wy); c.stroke();
    c.setLineDash([]);
    // Forward Missile Lock-On Cone
    if (sh.missiles > 0) {
      c.fillStyle = sh.lockProgress > 0.2 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(56, 189, 248, 0.06)';
      c.beginPath(); c.moveTo(sh.x, sh.y);
      c.arc(sh.x, sh.y, sh.missileRange * 0.65, sh.angle - 0.65, sh.angle + 0.65);
      c.closePath(); c.fill();
    }
    // Ship hull (crisp voxel-vector delta silhouette)
    c.save(); c.translate(sh.x, sh.y); c.rotate(sh.angle);
    if (sh.rollTimer > 0) {
      c.strokeStyle = '#7dd3fc'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = sh.type === 'bc304' ? '#93c5fd' : sh.type === 'bc303' ? '#cbd5e1' : '#38bdf8';
    c.strokeStyle = isSel ? '#fde047' : '#e0f2fe'; c.lineWidth = isSel ? 2 : 1;
    c.beginPath();
    if (sh.type === 'f302') {
      c.moveTo(14, 0); c.lineTo(-10, -10); c.lineTo(-5, 0); c.lineTo(-10, 10);
    } else {
      c.moveTo(18, 0); c.lineTo(4, -10); c.lineTo(-16, -8); c.lineTo(-16, 8); c.lineTo(4, 10);
    }
    c.closePath(); c.fill(); c.stroke();
    c.restore();

    // HP & Shield bars
    c.fillStyle = '#0f172a'; c.fillRect(sh.x - 18, sh.y - 22, 36, 5);
    c.fillStyle = '#4ade80'; c.fillRect(sh.x - 18, sh.y - 22, 36 * (sh.hp / sh.maxHp), 5);
    if (sh.maxShield > 0) {
      c.fillStyle = '#38bdf8'; c.fillRect(sh.x - 18, sh.y - 26, 36 * (sh.shield / sh.maxShield), 3);
    }
    c.fillStyle = '#bae6fd'; c.font = 'bold 9px monospace'; c.textAlign = 'center';
    c.fillText(`${sh.name} [${sh.missiles}🚀]`, sh.x, sh.y + 22);
  }

  // Draw Goa'uld Enemies
  for (const en of SPACE_COMBAT.enemies) {
    if (en.dead) continue;
    c.save(); c.translate(en.x, en.y); c.rotate(en.angle);
    c.fillStyle = en.color; c.strokeStyle = '#fef08a'; c.lineWidth = 1.5;
    c.beginPath();
    if (en.type === 'hatak') {
      c.moveTo(22, 0); c.lineTo(-14, -20); c.lineTo(-14, 20);
    } else if (en.type === 'alkesh') {
      c.moveTo(16, 0); c.lineTo(-12, -13); c.lineTo(-6, 0); c.lineTo(-12, 13);
    } else {
      c.moveTo(12, 0); c.lineTo(-10, -14); c.lineTo(-4, 0); c.lineTo(-10, 14);
    }
    c.closePath(); c.fill(); c.stroke();
    c.restore();
    c.fillStyle = '#0f172a'; c.fillRect(en.x - 22, en.y - 26, 44, 5);
    c.fillStyle = '#ef4444'; c.fillRect(en.x - 22, en.y - 26, 44 * (en.hp / en.maxHp), 5);
    if (en.maxShield > 0) {
      c.fillStyle = '#facc15'; c.fillRect(en.x - 22, en.y - 30, 44 * (en.shield / en.maxShield), 3);
    }
    c.fillStyle = '#fca5a5'; c.font = 'bold 9px monospace'; c.textAlign = 'center';
    c.fillText(en.name, en.x, en.y + 26);
  }

  // Projectiles
  for (const pr of SPACE_COMBAT.projectiles) {
    c.strokeStyle = pr.color; c.lineWidth = pr.kind === 'missile' ? 3 : 2;
    c.beginPath(); c.moveTo(pr.x, pr.y); c.lineTo(pr.x - pr.vx * 0.04, pr.y - pr.vy * 0.04); c.stroke();
  }
  // Explosions & Dodge Popups
  for (const ex of SPACE_COMBAT.explosions) {
    const p = ex.t / ex.maxT;
    c.save(); c.globalAlpha = Math.max(0, 1 - p);
    if (ex.text) {
      c.fillStyle = ex.color; c.font = 'bold 11px monospace'; c.textAlign = 'center';
      c.fillText(ex.text, ex.x, ex.y - p * 18);
    } else {
      c.strokeStyle = ex.color; c.lineWidth = ex.big ? 3 : 1.8;
      c.beginPath(); c.arc(ex.x, ex.y, (ex.big ? 36 : 14) * p + 4, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
  }

  // Pause / Result Banner
  if (SPACE_COMBAT.paused && !SPACE_COMBAT.result) {
    c.fillStyle = 'rgba(2, 6, 23, 0.55)'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#38bdf8'; c.font = 'bold 26px monospace'; c.textAlign = 'center';
    c.fillText('⏸ TAKTISCHE PAUSE — KLICKE FÜR WEGPUNKTE [LEERTASTE]', W * 0.5, H * 0.5);
  } else if (SPACE_COMBAT.result) {
    c.fillStyle = 'rgba(2, 6, 23, 0.68)'; c.fillRect(0, 0, W, H);
    c.fillStyle = SPACE_COMBAT.result === 'victory' ? '#4ade80' : '#ef4444';
    c.font = 'bold 30px monospace'; c.textAlign = 'center';
    c.fillText(SPACE_COMBAT.result === 'victory' ? '✔ ORBIT GESICHERT — ABSTURZSTELLE GEORTET!' : '✘ RÜCKZUG IN DEN HANGAR', W * 0.5, H * 0.46);
  }

  // v0.61 (S6): Letterbox-Balken während Bullet-Time (Wing-Commander-Drama)
  if (SPACE_COMBAT.cine && typeof performance !== 'undefined' && (performance.now() - SPACE_COMBAT.cine.t0) < 1100) {
    const bar = Math.floor(H * 0.07);
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, bar);
    c.fillRect(0, H - bar, W, bar);
    c.fillStyle = SPACE_COMBAT.cine.kind === 'lost' ? '#fca5a5' : '#fde68a';
    c.font = 'bold 13px monospace'; c.textAlign = 'center';
    c.fillText(SPACE_COMBAT.cine.kind === 'lost' ? '⚠ VERLOREN — SCHIFF GETROFFEN' : '✦ KILL BESTÄTIGT', W * 0.5, H - bar - 8);
  }
}

function startSpaceCombatLoop() {
  if (SPACE_COMBAT.raf) cancelAnimationFrame(SPACE_COMBAT.raf);
  const tick = (now) => {
    if (!SPACE_COMBAT.active) return;
    const dt = (now - (SPACE_COMBAT.lastTs || now)) * 0.001;
    SPACE_COMBAT.lastTs = now;
    stepSpaceCombat(dt);
    const cv = document.getElementById('space-cv');
    if (cv) drawSpaceCombatCanvas(cv);
    updateSpaceCombatHud();
    if (SPACE_COMBAT.active && !SPACE_COMBAT.result) {
      SPACE_COMBAT.raf = requestAnimationFrame(tick);
    }
  };
  SPACE_COMBAT.raf = requestAnimationFrame(tick);
}

function handleSpaceCanvasClick(e) {
  const cv = document.getElementById('space-cv');
  if (!cv || !SPACE_COMBAT.active) return;
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * (cv.width / Math.max(1, r.width));
  const y = (e.clientY - r.top) * (cv.height / Math.max(1, r.height));
  // Click near one of our ships selects it; otherwise sets waypoint!
  const hitShip = SPACE_COMBAT.playerShips.find(s => !s.dead && Math.hypot(s.x - x, s.y - y) < 22);
  if (hitShip) {
    SPACE_COMBAT.selectedId = hitShip.id;
  } else {
    const sel = SPACE_COMBAT.playerShips.find(s => s.id === SPACE_COMBAT.selectedId && !s.dead) || SPACE_COMBAT.playerShips.find(s => !s.dead);
    if (sel) { sel.wx = x; sel.wy = y; }
  }
  drawSpaceCombatCanvas(cv);
  updateSpaceCombatHud();
}

function closeSpaceCombat() {
  SPACE_COMBAT.active = false;
  if (SPACE_COMBAT.raf) { cancelAnimationFrame(SPACE_COMBAT.raf); SPACE_COMBAT.raf = null; }
  const m = document.getElementById('modal');
  if (m) m.style.display = 'none';
  if (typeof SFX !== 'undefined') SFX.music('base');
  if (typeof renderAll === 'function') renderAll();
}

let _lastSpaceHudKey = '';
function updateSpaceCombatHud(force) {
  const hud = document.getElementById('space-hud');
  if (!hud) return;
  const sel = SPACE_COMBAT.playerShips.find(s => s.id === SPACE_COMBAT.selectedId) || SPACE_COMBAT.playerShips[0];
  const rollReady = !!(sel && !sel.dead && sel.rollCd <= 0);
  const missiles = sel ? sel.missiles : 0;
  const key = `${SPACE_COMBAT.paused}|${SPACE_COMBAT.stance}|${SPACE_COMBAT.result || ''}|${sel ? sel.id : -1}|${rollReady}|${missiles}`;

  // Only rebuild buttons when control state actually changes — NEVER destroy buttons at 60fps mid-click!
  if (force || key !== _lastSpaceHudKey || !document.getElementById('space-telemetry')) {
    _lastSpaceHudKey = key;
    hud.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="winamp-btn" onclick="toggleSpacePause()">${SPACE_COMBAT.paused ? '▶ Weiter [Space]' : '⏸ Pause [Space]'}</button>
          <button id="space-roll-btn" class="winamp-btn" onclick="triggerSpaceEvasiveRoll()" ${!rollReady ? 'disabled' : ''}>🌀 Ausweichrolle [R]</button>
          <button class="winamp-btn" onclick="fireSpaceMissile()" ${!sel || sel.dead || missiles <= 0 ? 'disabled' : ''}>🚀 Rakete feuern [M] (${missiles})</button>
          ${['balanced', 'engines', 'weapons', 'shields'].map(st => `<button class="winamp-btn" style="${SPACE_COMBAT.stance === st ? 'background:#0284c7;border-color:#7dd3fc;color:#fff' : ''}" onclick="setSpaceStance('${st}')">${st === 'balanced' ? '⚖ Balance' : st === 'engines' ? '⚡ Antrieb' : st === 'weapons' ? '🔫 Waffen' : '🛡 Schilde'}</button>`).join('')}
        </div>
        <div id="space-telemetry" style="font-size:11px;color:#93c5fd;font-family:monospace"></div>
        <button class="winamp-btn" style="background:${SPACE_COMBAT.result ? '#166534' : '#7f1d1d'};color:#fff" onclick="closeSpaceCombat()">${SPACE_COMBAT.result ? '✔ Zurück zum SGC' : '⏏ Rückzug'}</button>
      </div>`;
  }
  const tel = document.getElementById('space-telemetry');
  if (tel) {
    tel.textContent = sel ? `${sel.name} · ❤ ${Math.ceil(sel.hp)}/${sel.maxHp} · 🛡 ${Math.ceil(sel.shield)} · ⛽ ${Math.ceil(sel.fuel)}%` : '';
  }
  const rBtn = document.getElementById('space-roll-btn');
  if (rBtn && sel) {
    rBtn.textContent = sel.rollCd > 0 ? `🌀 Rolle [R] (${sel.rollCd.toFixed(1)}s)` : '🌀 Ausweichrolle [R]';
  }
}

function renderSpaceCombatModal() {
  const m = document.getElementById('modal');
  if (!m) return;
  const th = SPACE_COMBAT.threat || {};
  const sp = SPACE_ENEMIES[th.enemyType] || SPACE_ENEMIES.glider;
  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:940px;width:96vw;border:2px solid #38bdf8">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:8px">
      <div>
        <h3 style="margin:0;color:#38bdf8">🚀 ORBITAL-ABFANGGEFECHT · ${th.sector || 'Erd-Orbit'}</h3>
        <small style="color:#94a3b8">Ziel: <b style="color:#fb923c">${sp.name}</b> · Klick = Wegpunkt · [Leertaste] = Taktische Pause · [R] = Ausweichrolle</small>
      </div>
      <span class="tag" style="background:#0c4a6e;color:#7dd3fc">XENONAUTS-MODE · RTwP</span>
    </div>
    <canvas id="space-cv" width="900" height="480" style="width:100%;height:auto;border:1px solid #1e293b;border-radius:4px;cursor:crosshair;margin:8px 0" onclick="handleSpaceCanvasClick(event)"></canvas>
    <div id="space-hud"></div>
  </div>`;
  const cv = document.getElementById('space-cv');
  if (cv) drawSpaceCombatCanvas(cv);
  updateSpaceCombatHud();
}

// ===================== Weltraum-Kommando & Hangar Modal (Abteilung 5) =====================
function showSpaceCommandModal() {
  if (typeof hideMenu === 'function') hideMenu();
  ensureFleetState();
  const m = document.getElementById('modal');
  if (!m) return;
  const threatsHtml = S.orbitThreats.length ? S.orbitThreats.map(th => {
    const sp = SPACE_ENEMIES[th.enemyType] || SPACE_ENEMIES.glider;
    return `<div style="background:#1c0f13;border:1px solid #ef4444;border-radius:6px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div>
        <b style="color:#fca5a5">${sp.icon} ${sp.name}</b> · <small style="color:#cbd5e1">${th.sector}</small><br>
        <small style="color:#fbbf24">⏱ Ankunft in ${th.etaDays} Tag(en) · Beute: ⛏+${sp.reward.ore} ⚙+${sp.reward.tech} + Absturzstellen-Mission</small>
      </div>
      <div style="display:flex;gap:6px">
        <button class="winamp-btn" style="background:#0369a1;border-color:#38bdf8;color:#fff" onclick="startSpaceCombat('${th.id}')">🎮 Abfangen (Live RTwP)</button>
        <button class="winamp-btn" style="background:#1e293b;border-color:#38bdf8;color:#bae6fd" onclick="showShipHangar('${th.enemyType}')">🛠 Hangar 3D</button>
        <button class="winamp-btn" style="background:#1e293b;border-color:#eab308;color:#fde047" onclick="var r=autoResolveSpaceCombat('${th.id}');if(typeof toast==='function')toast(r.msg);showSpaceCommandModal()">⚡ Auto-Gefecht</button>
      </div>
    </div>`;
  }).join('') : `<div style="background:#081c15;border:1px solid #16a34a;border-radius:6px;padding:10px;display:flex;justify-content:space-between;align-items:center">
    <span style="color:#86efac">✔ Erd-Orbit ist derzeit ruhig. Keine feindlichen Signaturen auf Tiefraum-Sensoren.</span>
    <button class="winamp-btn" onclick="startSpaceCombat(null)">🛰 Gefechtspatrouille starten</button>
  </div>`;

  const crashHtml = (S.crashSites && S.crashSites.length) ? `
    <h4 style="margin:12px 0 6px;color:#fbbf24">💥 Geortete Absturzstellen (Bodenbergung durch SG-1)</h4>
    <div style="display:flex;flex-direction:column;gap:6px">
      ${S.crashSites.map((cs, idx) => `<div style="background:#131b2b;border:1px solid #f59e0b;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center">
        <div><b style="color:#fde68a">${cs.name}</b><br><small style="color:#94a3b8">Beute: ⛏+${cs.reward.ore} ⚙+${cs.reward.tech}</small></div>
        <button class="winamp-btn" style="background:#b45309;color:#fff" onclick="launchCrashSiteMission(${idx})">🌀 SG-1 zum Wrack schicken</button>
      </div>`).join('')}
    </div>` : '';

  const fleetHtml = S.fleet.map(sh => {
    const sp = FLEET_TYPES[sh.type] || FLEET_TYPES.f302;
    const dmg = sh.maxHp - sh.hp;
    return `<div style="background:#0b1320;border:1px solid #1e293b;border-radius:6px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center">
      <div><b>${sp.icon} ${sh.name}</b> <small style="color:#64748b">(${sp.name})</small><br><small style="color:#94a3b8">❤ ${sh.hp}/${sh.maxHp} · 🛡 ${sp.shield} · 🏅 Abschüsse: ${sh.kills || 0}</small></div>
      <div style="display:flex;gap:6px;align-items:center">
        <button class="winamp-btn" style="background:#1e293b;border-color:#38bdf8;color:#bae6fd" onclick="showShipHangar('${sh.type}')">🛠 Hangar 3D</button>
        ${dmg > 0 ? `<button class="winamp-btn" onclick="var r=repairFleetShip('${sh.id}');if(typeof toast==='function')toast(r.msg);showSpaceCommandModal()">🔧 Reparieren</button>` : `<span class="tag" style="background:#064e3b;color:#4ade80">BEREIT</span>`}
      </div>
    </div>`;
  }).join('');

  const buildHtml = Object.values(FLEET_TYPES).map(sp => {
    const locked = sp.req && !(S.research && S.research.done && S.research.done.includes(sp.req));
    const costStr = Object.entries(sp.cost).map(([k, v]) => `${k === 'ore' ? '⛏' : '⚙'}${v}`).join(' ');
    return `<div style="background:#0b1320;border:1px solid #1e293b;border-radius:6px;padding:8px 10px;display:flex;flex-direction:column;justify-content:space-between;gap:6px">
      <div><b>${sp.icon} ${sp.name}</b><br><small style="color:#94a3b8">${sp.desc}</small></div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <small style="color:#fbbf24">${costStr}${locked ? ` · 🔒 ${sp.req}` : ''}</small>
        <span style="display:flex;gap:6px">
          <button class="winamp-btn" style="background:#1e293b;border-color:#38bdf8;color:#bae6fd" onclick="showShipHangar('${sp.id}')">🛠 3D</button>
          <button class="winamp-btn" ${locked ? 'disabled' : ''} onclick="var r=buildFleetShip('${sp.id}');if(typeof toast==='function')toast(r.msg);showSpaceCommandModal()">🔨 Bauen</button>
        </span>
      </div>
    </div>`;
  }).join('');

  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:860px;width:95vw;border:2px solid #0284c7">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284c7;padding-bottom:8px">
      <div>
        <h3 style="margin:0;color:#38bdf8">🚀 ABTEILUNG 5 · WELTRAUM-KOMMANDO &amp; AREA-51 HANGAR</h3>
        <small style="color:#94a3b8">Col. Pendergast · Erdflotte (F-302 / BC-303 / BC-304) &amp; Orbital-Abfangabwehr</small>
      </div>
      <button class="winamp-btn" onclick="document.getElementById('modal').style.display='none'">✕ Schließen</button>
    </div>
    <div class="mbody" style="max-height:74vh;overflow:auto">
      <h4 style="margin:8px 0 6px;color:#f87171">🛰 Aktive Orbital-Bedrohungen</h4>
      <div style="display:flex;flex-direction:column;gap:8px">${threatsHtml}</div>
      ${crashHtml}
      <h4 style="margin:12px 0 6px;color:#7dd3fc">✈️ Einsatzbereite Erdflotte (${S.fleet.length} Schiffe)</h4>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px">${fleetHtml}</div>
      <h4 style="margin:12px 0 6px;color:#a78bfa">🏭 Raumwerft · Neue Schiffe bauen</h4>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px">${buildHtml}</div>
    </div>
  </div>`;
}

// ===================== v0.61 (S2): 3D-Hangar-Betrachter (Boxel-Schiffe aus SHIP_VOX) =====================
// Orbit-Canvas über GL3D.renderHangar: Ziehen dreht, Buttons drehen, Auto-Kreislauf an/aus.
let _hangarState = null;
function showShipHangar(shipId) {
  const VOX_ID = ({ bc303: 'bc304' })[shipId] || shipId; // BC-303 Prometheus teilt den Daedalus-Rumpf
  const sp = FLEET_TYPES[shipId] || SPACE_ENEMIES[shipId] || { name: shipId, nameEn: shipId, desc: '', icon: '🚀' };
  const m = document.getElementById('modal');
  if (!m) return;
  if (_hangarState && _hangarState.raf) cancelAnimationFrame(_hangarState.raf);
  _hangarState = { id: VOX_ID, yaw: 0.6, drag: null, raf: 0, auto: true };
  const en = (typeof isEn === 'function' && isEn());
  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:780px;width:95vw;border:2px solid #7dd3fc">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #7dd3fc;padding-bottom:8px;gap:8px;flex-wrap:wrap">
      <div>
        <h3 style="margin:0;color:#7dd3fc">🛠 ${en ? 'HANGAR 3D' : 'HANGAR 3D'} · ${sp.icon || '🚀'} ${en && sp.nameEn ? sp.nameEn : sp.name}</h3>
        <small style="color:#94a3b8">${en && sp.descEn ? sp.descEn : (sp.desc || '')} · ${en ? 'Drag to rotate' : 'Ziehen zum Drehen'}</small>
      </div>
      <button class="winamp-btn" onclick="closeShipHangar()">✕ ${en ? 'Close' : 'Schließen'}</button>
    </div>
    <div class="mbody">
      <canvas id="ship-hangar-cv" width="720" height="420" style="width:100%;height:auto;display:block;background:#04070d;border:1px solid #1e293b;border-radius:6px;cursor:grab;touch-action:none"></canvas>
      <div style="display:flex;gap:6px;margin-top:8px;justify-content:center;flex-wrap:wrap">
        <button class="winamp-btn" onclick="hangarSpin(-1)">⬅ ${en ? 'Rotate' : 'Drehen'}</button>
        <button class="winamp-btn" onclick="hangarSpin(1)">${en ? 'Rotate' : 'Drehen'} ➡</button>
        <button class="winamp-btn" onclick="hangarSpin(0)">⟲ ${en ? 'Auto-orbit' : 'Auto-Kreis'}</button>
      </div>
    </div>
  </div>`;
  const cv = document.getElementById('ship-hangar-cv');
  if (cv) {
    cv.addEventListener('pointerdown', e => { if (_hangarState) { _hangarState.drag = e.clientX; _hangarState.auto = false; } if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (e2) {} cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => { if (_hangarState && _hangarState.drag != null) { _hangarState.yaw += (e.clientX - _hangarState.drag) * 0.012; _hangarState.drag = e.clientX; } });
    cv.addEventListener('pointerup', () => { if (_hangarState) _hangarState.drag = null; cv.style.cursor = 'grab'; });
    cv.addEventListener('pointerleave', () => { if (_hangarState) _hangarState.drag = null; });
  }
  const loop = () => {
    if (!_hangarState) return;
    if (_hangarState.auto) _hangarState.yaw += 0.004;
    const cv2 = document.getElementById('ship-hangar-cv');
    if (cv2 && typeof GL3D !== 'undefined' && typeof GL3D.renderHangar === 'function') {
      try { GL3D.renderHangar(cv2, _hangarState.id, (typeof performance !== 'undefined' ? performance.now() : 0), _hangarState.yaw); } catch (e) { /* Mock-DOM: render bleibt stumm */ }
    }
    _hangarState.raf = requestAnimationFrame(loop);
  };
  loop();
  m.onclick = e => { if (e.target === m) closeShipHangar(); };
}
function hangarSpin(dir) {
  if (!_hangarState) return;
  if (dir === 0) { _hangarState.auto = true; return; }
  _hangarState.auto = false;
  _hangarState.yaw += dir * 0.5;
}
function closeShipHangar() {
  if (_hangarState && _hangarState.raf) cancelAnimationFrame(_hangarState.raf);
  _hangarState = null;
  const m = document.getElementById('modal');
  if (m) { m.style.display = 'none'; m.onclick = null; }
  if (typeof showSpaceCommandModal === 'function') showSpaceCommandModal();
}

function launchCrashSiteMission(idx) {
  ensureFleetState();
  const cs = S.crashSites[idx];
  if (!cs) return;
  S.crashSites.splice(idx, 1);
  const m = document.getElementById('modal');
  if (m) m.style.display = 'none';
  const teamIds = (S.roster || []).filter(u => u.recruited && !u.dead).slice(0, 4).map(u => u.id);
  if (typeof launchMission === 'function') launchMission(cs, teamIds);
}

if (typeof window !== 'undefined') {
  window.FLEET_TYPES = FLEET_TYPES;
  window.SPACE_ENEMIES = SPACE_ENEMIES;
  window.SPACE_COMBAT = SPACE_COMBAT;
  window.ensureFleetState = ensureFleetState;
  window.buildFleetShip = buildFleetShip;
  window.repairFleetShip = repairFleetShip;
  window.tickOrbitThreats = tickOrbitThreats;
  window.spawnCrashSiteMission = spawnCrashSiteMission;
  window.startSpaceCombat = startSpaceCombat;
  window.stepSpaceCombat = stepSpaceCombat;
  window.finishSpaceCombat = finishSpaceCombat;
  window.autoResolveSpaceCombat = autoResolveSpaceCombat;
  window.showShipHangar = showShipHangar;
  window.hangarSpin = hangarSpin;
  window.closeShipHangar = closeShipHangar;
  window.toggleSpacePause = toggleSpacePause;
  window.setSpaceStance = setSpaceStance;
  window.triggerSpaceEvasiveRoll = triggerSpaceEvasiveRoll;
  window.fireSpaceMissile = fireSpaceMissile;
  window.handleSpaceCanvasClick = handleSpaceCanvasClick;
  window.closeSpaceCombat = closeSpaceCombat;
  window.showSpaceCommandModal = showSpaceCommandModal;
  window.launchCrashSiteMission = launchCrashSiteMission;
}
if (typeof globalThis !== 'undefined') {
  globalThis.FLEET_TYPES = FLEET_TYPES;
  globalThis.SPACE_ENEMIES = SPACE_ENEMIES;
  globalThis.SPACE_COMBAT = SPACE_COMBAT;
  globalThis.ensureFleetState = ensureFleetState;
  globalThis.buildFleetShip = buildFleetShip;
  globalThis.repairFleetShip = repairFleetShip;
  globalThis.tickOrbitThreats = tickOrbitThreats;
  globalThis.spawnCrashSiteMission = spawnCrashSiteMission;
  globalThis.startSpaceCombat = startSpaceCombat;
  globalThis.stepSpaceCombat = stepSpaceCombat;
  globalThis.finishSpaceCombat = finishSpaceCombat;
  globalThis.autoResolveSpaceCombat = autoResolveSpaceCombat;
  globalThis.toggleSpacePause = toggleSpacePause;
  globalThis.setSpaceStance = setSpaceStance;
  globalThis.triggerSpaceEvasiveRoll = triggerSpaceEvasiveRoll;
  globalThis.fireSpaceMissile = fireSpaceMissile;
  globalThis.closeSpaceCombat = closeSpaceCombat;
  globalThis.showSpaceCommandModal = showSpaceCommandModal;
  globalThis.launchCrashSiteMission = launchCrashSiteMission;
}
