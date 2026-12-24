'use strict';
// ===================== SGC COMMAND v0.41 – 5 Abteilungen, Schreibtisch, Briefing & Tutorial =====================
// Übersetzt die Struktur des Stargate Command (Cheyenne Mountain Complex) direkt in den Gameplay-Loop:
// 1. 5 Abteilungen: Torraum/Ops · Wissenschaft/Labor · Technik/Waffenkammer · Krankenstation · Weltraum-Kommando
// 2. Hammonds Tagesmappe (Schreibtisch-Stapel): Zeigt vor Tagesabschluss alle offenen Posten mit 1-Klick-Sprung
// 3. Ebene-27 Briefing Room: Serien-Kanon-Briefing + 3 taktische Einsatzbefehle (Vorstoß / MALP / Stealth)
// 4. Interaktives 5-Schritte-Tutorial für Basenbau, Abteilungen, 3D-Voxel-Kampf & Raumkämpfe

const TACTICAL_ORDERS = {
  assault: {
    id: 'assault', name: "Direkter Vorstoß (O'Neill)", nameEn: "Direct Assault (O'Neill)", icon: '⚔',
    desc: '+12% Waffenschaden für das gesamte SG-Team.', descEn: '+12% weapon damage for entire SG team.',
    dmgMult: 1.12, evadeBonus: 0, startApBonus: 0, lootMult: 1.0
  },
  malp: {
    id: 'malp', name: 'MALP-Aufklärung (Carter)', nameEn: 'MALP Recon (Carter)', icon: '📡',
    desc: '+15% Ausweichen & +20% Tech-Beute bei Missionserfolg.', descEn: '+15% evasion & +20% tech loot on victory.',
    dmgMult: 1.0, evadeBonus: 15, startApBonus: 0, lootMult: 1.2
  },
  stealth: {
    id: 'stealth', name: "Stealth-Infiltration (Teal'c)", nameEn: "Stealth Infiltration (Teal'c)", icon: '🥷',
    desc: '+1 Start-AP in Runde 1 für alle Teammitglieder.', descEn: '+1 starting AP on Turn 1 for all squad members.',
    dmgMult: 1.0, evadeBonus: 5, startApBonus: 1, lootMult: 1.0
  }
};

function getDepartmentStatus() {
  if (typeof S === 'undefined' || !S) return [];
  if (typeof ensureFleetState === 'function') ensureFleetState();
  const ch = (typeof CHAPTERS !== 'undefined' && CHAPTERS[S.chapter]) || (typeof CHAPTERS !== 'undefined' && CHAPTERS[0]);
  const openMissions = ch ? ch.missions.filter(m => !S.done.includes(m.id)) : [];
  const crashCount = (S.crashSites || []).length;

  // 1. Torraum & Einsatzleitung
  const opsOpen = openMissions.length > 0 || crashCount > 0;
  const opsSummary = crashCount > 0
    ? `${openMissions.length} Story-Einsätze · ${crashCount} Absturzstelle(n) bereit zur Bergung`
    : openMissions.length > 0
      ? `Nächster Einsatz: ${openMissions[0].name} (${openMissions.length} offen im Kapitel)`
      : 'Alle Kapiteleinsätze abgeschlossen — Sektor ruhig';

  // 2. Wissenschaft & Labor
  const researchIdle = !S.research || !S.research.queue;
  const availTechs = (typeof TECH !== 'undefined' && typeof techAvailable === 'function')
    ? TECH.filter(t => techAvailable(t)) : [];
  const sciOpen = researchIdle && availTechs.length > 0;
  const curTechObj = (S.research && S.research.queue && typeof getTech === 'function') ? getTech(S.research.queue) : null;
  const sciSummary = curTechObj
    ? `Aktiv: ${curTechObj.name} (${Math.floor(S.research.rp || 0)}/${curTechObj.cost} RP)`
    : availTechs.length > 0
      ? `Labor im Leerlauf! ${availTechs.length} Technologien erforschbar (${Math.floor(S.research ? S.research.rp : 0)} RP)`
      : 'Alle verfügbaren Projekte erforscht';

  // 3. Technik, Energie & Waffenkammer
  const pwOk = (typeof powerOk === 'function') ? powerOk() : true;
  const pwGen = (typeof powerGen === 'function') ? powerGen() : 20;
  const pwUse = (typeof powerUse === 'function') ? powerUse() : 10;
  const canCraft = (S.res && S.res.ore >= 30 && S.res.tech >= 10);
  const engOpen = !pwOk || (S.day <= 2 && canCraft);
  const engSummary = !pwOk
    ? `⚠ ENERGIE-ENGPASS (${pwGen}/${pwUse})! Generator auf Basis-Tab bauen!`
    : `Energie stabil (${pwGen - pwUse}/${pwGen} frei) · Lager: ⛏${Math.floor(S.res.ore)} ⚙${Math.floor(S.res.tech)}`;

  // 4. Krankenstation (Ebene 21)
  const wounded = (S.roster || []).filter(m => m.recruited && !m.dead && (m.hp < m.maxHp || (m.injuries || 0) > 0 || (m.fatigue || 0) >= 45));
  const medOpen = wounded.length > 0;
  const medSummary = medOpen
    ? `${wounded.length} SG-Mitglied(er) verletzt/erschöpft: ${wounded.slice(0, 3).map(m => m.name.split(' ')[0]).join(', ')}`
    : 'Alle einsatzbereiten SG-Teams bei voller Gesundheit';

  // 5. Weltraum- & Kolonie-Kommando
  const threats = S.orbitThreats || [];
  const damagedShips = (S.fleet || []).filter(sh => sh.hp < sh.maxHp);
  const spaceOpen = threats.length > 0 || damagedShips.length > 0 || crashCount > 0;
  const spaceSummary = threats.length > 0
    ? `🚨 ${threats.length} Orbital-Kontakt(e) im Anflug! F-302/BC-304 Abfang bereit`
    : damagedShips.length > 0
      ? `${damagedShips.length} Schiff(e) im Hangar beschädigt`
      : `${(S.fleet || []).length} Erd-Schiffe einsatzbereit · Orbit ruhig`;

  return [
    {
      id: 'ops', icon: '📡', title: 'Abteilung 1 · Torraum & Ops', lead: 'Walter Harriman · Ebene 28',
      open: opsOpen, urgent: crashCount > 0, summary: opsSummary,
      actionLabel: '🗺 Sternenkarte öffnen', actionJs: "closeDeskModal();setTab('map')"
    },
    {
      id: 'science', icon: '🔬', title: 'Abteilung 2 · Wissenschaft & Labor', lead: 'Maj. Samantha Carter · Ebene 19',
      open: sciOpen, urgent: sciOpen, summary: sciSummary,
      actionLabel: '🔬 Forschung festlegen', actionJs: 'closeDeskModal();showResearchModal()'
    },
    {
      id: 'engineering', icon: '🛠', title: 'Abteilung 3 · Technik & Arsenal', lead: 'Sgt. Siler · Ebene 16',
      open: engOpen, urgent: !pwOk, summary: engSummary,
      actionLabel: pwOk ? '🛠 Waffenkammer / Basis' : '⚡ Generator bauen',
      actionJs: pwOk ? 'closeDeskModal();showArmoryModal()' : "closeDeskModal();setTab('base')"
    },
    {
      id: 'medbay', icon: '⚕', title: 'Abteilung 4 · Krankenstation', lead: 'Dr. Janet Fraiser · Ebene 21',
      open: medOpen, urgent: wounded.some(m => (m.injuries || 0) > 0 || m.hp < m.maxHp * 0.5), summary: medSummary,
      actionLabel: '🏥 Patienten versorgen', actionJs: "closeDeskModal();setTab('medbay')"
    },
    {
      id: 'space', icon: '🚀', title: 'Abteilung 5 · Weltraum-Kommando', lead: 'Col. Pendergast · Area 51 Hangar',
      open: spaceOpen, urgent: threats.length > 0, summary: spaceSummary,
      actionLabel: '🚀 Orbit & Hangar', actionJs: 'closeDeskModal();showSpaceCommandModal()'
    }
  ];
}

function closeDeskModal() {
  const m = document.getElementById('modal');
  if (m) m.style.display = 'none';
}

function updateDeskBadge() {
  const btn = document.getElementById('desk-btn');
  if (!btn || typeof S === 'undefined' || !S) return;
  const depts = getDepartmentStatus();
  const openCnt = depts.filter(d => d.open).length;
  btn.textContent = openCnt > 0 ? `🗂 ${openCnt}` : '🗂 ✔';
  btn.style.borderColor = depts.some(d => d.urgent) ? '#f59e0b' : '';
  const ob = document.getElementById('orbit-btn');
  if (ob && S.orbitThreats) {
    ob.textContent = S.orbitThreats.length > 0 ? `🚀 ${S.orbitThreats.length}` : '🚀';
    ob.style.borderColor = S.orbitThreats.length > 0 ? '#ef4444' : '';
  }
}

function showDeskChecklistModal(forEndDay) {
  if (typeof hideMenu === 'function') hideMenu();
  const m = document.getElementById('modal');
  if (!m) return;
  const depts = getDepartmentStatus();
  const openCount = depts.filter(d => d.open).length;
  const cmd = (typeof COMMANDERS !== 'undefined' && COMMANDERS[S.commander]) || { name: 'General Hammond' };

  const cards = depts.map(d => {
    const border = d.urgent ? '#f59e0b' : d.open ? '#38bdf8' : '#16a34a';
    const badge = d.urgent
      ? `<span class="tag" style="background:#78350f;color:#fde68a">⚠ PRIORITÄT</span>`
      : d.open
        ? `<span class="tag" style="background:#0c4a6e;color:#7dd3fc">📋 OFFEN</span>`
        : `<span class="tag" style="background:#064e3b;color:#86efac">✔ ABGEHAKT</span>`;
    return `<div style="background:#0b1320;border:1px solid ${border};border-left:4px solid ${border};border-radius:6px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
      <div style="flex:1;min-width:220px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <b style="color:#f8fafc;font-size:13px">${d.icon} ${d.title}</b> ${badge}
        </div>
        <div style="font-size:11px;color:#64748b;margin-top:2px">${d.lead}</div>
        <div style="font-size:12px;color:#cbd5e1;margin-top:4px">${d.summary}</div>
      </div>
      <button class="winamp-btn" style="padding:6px 12px;font-size:11.5px;border-color:${border};color:#e0f2fe" onclick="${d.actionJs}">${d.actionLabel}</button>
    </div>`;
  }).join('');

  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:780px;width:95vw;border:2px solid #e8b040">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #e8b040;padding-bottom:8px">
      <div>
        <h3 style="margin:0;color:#e8b040">🗂 HAMMONDS TAGESMAPPE · SCHREIBTISCH-STAPEL (TAG ${S.day})</h3>
        <small style="color:#94a3b8">${cmd.name} · ${openCount > 0 ? `${openCount} von 5 Abteilungen haben offene Vorgänge` : 'Alle 5 Abteilungen meldeten Vollzug!'}</small>
      </div>
      <button class="winamp-btn" onclick="closeDeskModal()">✕</button>
    </div>
    <div class="mbody" style="display:flex;flex-direction:column;gap:8px;max-height:66vh;overflow:auto;padding-top:10px">
      ${cards}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #1e293b;padding-top:10px;margin-top:8px;flex-wrap:wrap">
      <button class="winamp-btn" onclick="closeDeskModal();showTutorialStep(0)">🎓 SGC-Tutorial</button>
      <div style="display:flex;gap:8px">
        <button class="winamp-btn" onclick="closeDeskModal()">◀ Zurück zur Basis</button>
        <button class="winamp-btn" style="background:#166534;border-color:#4ade80;color:#fff;font-weight:bold;padding:8px 16px" onclick="closeDeskModal();doDay()">✔ Stapel abhaken &amp; Tag ${S.day} beenden ▶</button>
      </div>
    </div>
  </div>`;
}

function handleEndDayButton() {
  if (typeof S === 'undefined' || !S || S.over) return;
  if (typeof C !== 'undefined' && C.active) { doDay(); return; }
  // v0.47: "Tag beenden" blockiert nie mehr. Früher öffnete bei JEDEM offenen
  // Abteilungsposten (praktisch ständig: nächste Mission, Labor im Leerlauf,
  // verletzte Patientinnen) der Checklist-Modal-Statt-des-Tag-Endes; der Tag ließ
  // sich nur über den grünen Modal-Knopf beenden und fühlte sich hakelig an.
  // Offene/prioritäre Abläufe werden jetzt als Toast gemeldet; das Tagesmappen-
  // Ritual bleibt über den 🗂-Knopf (showDeskChecklistModal) jederzeit erreichbar.
  const urgent = getDepartmentStatus().filter(d => d.urgent);
  doDay();
  if (urgent.length) {
    const names = urgent.map(d => (d.title.split('·')[1] || d.title).trim()).join(', ');
    toast(`⚠️ Priorität offen: ${names} — Details in der Tagesmappe (🗂).`);
  }
}

// ===================== Level-27 Mission Briefing Room (Kanon-Dialog + Taktik-Wahl) =====================
let _briefingPending = null;
let _selectedTacticalOrder = 'assault';

function buildMissionBriefingLines(mission) {
  if (typeof MISSION_BRIEFINGS !== 'undefined' && MISSION_BRIEFINGS[mission.id]) {
    return MISSION_BRIEFINGS[mission.id];
  }
  const p = (typeof PLANETS !== 'undefined' && PLANETS[mission.planet]) || { name: mission.planet || 'Unbekannte Welt', desc: 'Unbekannter Sektor.' };
  const prof = (typeof PLANET_PROFILES !== 'undefined' && PLANET_PROFILES[mission.planet]) || { theme: mission.theme || 'desert', lore: p.desc };
  const biomeLabel = {
    desert: 'Wüste / Tempelruinen', jungle: 'Dichter Dschungel', volcanic: 'Vulkanische Lava-Ödnis',
    nordic: 'Nordische Fjord-Hügel', mystic: 'Nebeltempel / Zen-Ruinen', tollan: 'Kristalline Stadt-Plätze',
    ancient: 'Antiker-Monolith-Terrassen', hatak: "Goa'uld Ha'tak Deck", asgard: 'Asgard-Komplex', city: 'Urbaner Sektor', sgc: 'Cheyenne Mountain'
  }[prof.theme || mission.theme] || 'Offworld-Sektor';

  return {
    objective: `${p.name} · ${mission.name} (${biomeLabel})`,
    lines: [
      { speaker: 'General Hammond', role: 'Kommandant · SGC Ebene 27', portraitId: 12, text: `SG-1, die MALP-Sonde hat Daten von ${p.name} übermittelt. ${p.desc || prof.lore}` },
      { speaker: 'Maj. Samantha Carter', role: 'Wissenschaft & Technik', portraitId: 1, text: `Die Umgebungssignatur zeigt ${biomeLabel}. Ich habe die 3D-Gelände-Topographie und mögliche Deckungszonen auf Ihr taktisches Display geladen.` },
      { speaker: "Col. Jack O'Neill", role: 'Einsatzleitung · SG-1', portraitId: 0, text: mission.peaceful ? 'Waffen auf Sicherung. Daniel redet zuerst – und wenn jemand mit Glühaugen auftaucht, ziehen wir uns geordnet zurück.' : 'Verstanden, Sir. Wählen wir unseren taktischen Ansatz und holen uns, was wir brauchen!' }
    ]
  };
}

function showMissionBriefingRoom(mission, teamIds, startWithAuto) {
  _briefingPending = { mission, teamIds, startWithAuto };
  _selectedTacticalOrder = 'assault';
  const m = document.getElementById('modal');
  if (!m) {
    if (typeof activateMission === 'function') activateMission(mission, teamIds, startWithAuto);
    return;
  }
  const br = buildMissionBriefingLines(mission);
  const _isEn = (typeof isEn === 'function' && isEn());
  const brObj = (_isEn && br.objectiveEn) ? br.objectiveEn : br.objective;
  const renderOrderCards = () => Object.values(TACTICAL_ORDERS).map(ord => {
    const sel = _selectedTacticalOrder === ord.id;
    return `<button class="winamp-btn" style="text-align:left;padding:8px 10px;border:1px solid ${sel ? '#38bdf8' : '#334155'};background:${sel ? '#0c4a6e' : '#0b1320'};color:#f8fafc;border-radius:6px;cursor:pointer;flex:1;min-width:180px" onclick="selectBriefingOrder('${ord.id}')">
      <div style="font-weight:bold;color:${sel ? '#7dd3fc' : '#e2e8f0'}">${ord.icon} ${ord.name}</div>
      <div style="font-size:11px;color:#94a3b8;margin-top:3px">${ord.desc}</div>
    </button>`;
  }).join('');

  const linesHtml = br.lines.map(ln => {
    const mem = (typeof S !== 'undefined' && S && S.roster) ? S.roster[ln.portraitId] : null;
    const img = (mem && typeof portrait === 'function') ? `<img src="${portrait(mem)}" alt="" style="width:44px;height:44px;border-radius:4px;border:1px solid #334155;image-rendering:pixelated">` : '';
    const lineText = (_isEn && ln.textEn) ? ln.textEn : ln.text;
    return `<div style="display:flex;gap:10px;align-items:flex-start;background:#0a111c;border:1px solid #1e293b;border-radius:6px;padding:8px 10px">
      ${img}
      <div>
        <div style="font-size:12px"><b style="color:#38bdf8">${ln.speaker}</b> <small style="color:#64748b">· ${ln.role}</small></div>
        <div style="font-size:12.5px;color:#e2e8f0;margin-top:3px;line-height:1.45">„${lineText}“</div>
      </div>
    </div>`;
  }).join('');

  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:780px;width:95vw;border:2px solid #38bdf8;box-shadow:0 0 32px rgba(56,189,248,0.28)">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284c7;padding-bottom:8px">
      <div>
        <div style="font-size:11px;letter-spacing:1.5px;color:#38bdf8;font-weight:bold">CHEYENNE MOUNTAIN · EBENE 27 · BRIEFING ROOM</div>
        <h3 style="margin:2px 0 0;color:#f8fafc">📋 Einsatzbesprechung: ${mission.name}</h3>
      </div>
      <span class="tag" style="background:#0c4a6e;color:#7dd3fc">${brObj}</span>
    </div>
    <div class="mbody" style="display:flex;flex-direction:column;gap:8px;max-height:66vh;overflow:auto;padding-top:10px">
      ${linesHtml}
      <div style="margin-top:4px">
        <div style="font-size:11px;font-weight:bold;color:#fbbf24;letter-spacing:1px;margin-bottom:6px">TAKTISCHER EINSATZBEFEHL WÄHLEN:</div>
        <div id="briefing-orders" style="display:flex;gap:8px;flex-wrap:wrap">${renderOrderCards()}</div>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #1e293b;padding-top:10px;margin-top:8px">
      <button class="winamp-btn" onclick="cancelMissionBriefing()">✕ Abbrechen</button>
      <button class="winamp-btn" style="background:#0284c7;border-color:#7dd3fc;color:#fff;font-weight:bold;padding:8px 18px" onclick="confirmMissionBriefing()">🌀 Tor anwählen &amp; Ausrücken ▶</button>
    </div>
  </div>`;
}

function selectBriefingOrder(orderId) {
  if (!TACTICAL_ORDERS[orderId]) return;
  _selectedTacticalOrder = orderId;
  const host = document.getElementById('briefing-orders');
  if (!host) return;
  host.innerHTML = Object.values(TACTICAL_ORDERS).map(ord => {
    const sel = _selectedTacticalOrder === ord.id;
    return `<button class="winamp-btn" style="text-align:left;padding:8px 10px;border:1px solid ${sel ? '#38bdf8' : '#334155'};background:${sel ? '#0c4a6e' : '#0b1320'};color:#f8fafc;border-radius:6px;cursor:pointer;flex:1;min-width:180px" onclick="selectBriefingOrder('${ord.id}')">
      <div style="font-weight:bold;color:${sel ? '#7dd3fc' : '#e2e8f0'}">${ord.icon} ${ord.name}</div>
      <div style="font-size:11px;color:#94a3b8;margin-top:3px">${ord.desc}</div>
    </button>`;
  }).join('');
}

function cancelMissionBriefing() {
  _briefingPending = null;
  closeDeskModal();
}

function confirmMissionBriefing() {
  if (!_briefingPending) return;
  const { mission, teamIds, startWithAuto } = _briefingPending;
  mission.tacticalOrder = _selectedTacticalOrder || 'assault';
  _briefingPending = null;
  closeDeskModal();
  if (typeof activateMission === 'function') activateMission(mission, teamIds, startWithAuto);
}

// ===================== Interaktives 5-Schritte SGC-Tutorial =====================
const SGC_TUTORIAL_STEPS = [
  {
    title: '1/5 · Willkommen im Stargate Command (5 Abteilungen)',
    speaker: 'General George Hammond',
    icon: '🗂',
    text: 'Willkommen auf Ebene 28, Kommandant! Das SGC arbeitet in 5 Abteilungen: Torraum/Ops, Labor, Technik/Waffenkammer, Krankenstation und Weltraum-Kommando. Über den Button 🗂 oben (und automatisch vor Tagesabschluss) prüfen Sie Ihren Schreibtisch-Stapel.',
    actionLabel: '🗂 Schreibtisch ansehen',
    actionJs: 'showDeskChecklistModal(false)'
  },
  {
    title: '2/5 · Basenbau & Energie-Versorgung (Ebene 1–28)',
    speaker: 'Sgt. Siler (Technik)',
    icon: '🏗',
    text: 'Im Tab „Basis“ verwalten Sie alle 28 Ebenen des Cheyenne Mountain. Achten Sie auf die Energiebilanz (⚡): Bauen Sie bei Bedarf Naquadah-Generatoren, weisen Sie Wissenschaftler dem Labor zu und erweitern Sie die Krankenstation.',
    actionLabel: '🏗 Basis-Ansicht öffnen',
    actionJs: "closeDeskModal();setTab('base')"
  },
  {
    title: '3/5 · Forschung & Waffenkammer (Serien-Kanon-Arsenal)',
    speaker: 'Maj. Samantha Carter',
    icon: '🔬',
    text: 'Starten Sie in Abteilung 2 (🔬) stets eine aktive Forschung (z.B. Zat\'nik\'tel, Asgard-Schilde, Kull-Disruptor). In der Waffenkammer (🛠) stellen Sie danach P90s, Zats, C4-Ladungen, GDO-Sender und Tretonin-Injektoren für SG-1 her.',
    actionLabel: '🔬 Forschung öffnen',
    actionJs: 'closeDeskModal();showResearchModal()'
  },
  {
    title: '4/5 · Level-27 Briefing & 3D-Voxel-Einsatz',
    speaker: "Col. Jack O'Neill",
    icon: '🌐',
    text: 'Wählen Sie auf der Sternenkarte (🗺) einen Planeten, bestimmen Sie im Briefing Room Ihre Taktik (Vorstoß, MALP oder Stealth) und kämpfen Sie auf 3D-Voxel-Terrain! Mit [Q]/[E] drehen Sie die 3D-Kamera, mit dem Mausrad zoomen Sie. Alternativen wie Pixel-Iso & ASCII-3D finden Sie im ESC-Menü unter „Erweitert“.',
    actionLabel: '🗺 Sternenkarte öffnen',
    actionJs: "closeDeskModal();setTab('map')"
  },
  {
    title: '5/5 · Raumkämpfe & Erdflotte (RTwP-Taktik-Modus)',
    speaker: 'Col. Pendergast (Weltraum-Kommando)',
    icon: '🚀',
    text: 'Goa\'uld-Todesgleiter, Al\'kesh und Ha\'tak bedrohen den Orbit! Im Weltraum-Kommando (🚀) starten Sie F-302 Abfangjäger, die BC-303 Prometheus oder BC-304 Daedalus. Im Live-Raumkampf pausieren Sie jederzeit mit [Leertaste], setzen Wegpunkte per Klick und zünden mit [R] die Ausweichrolle. Abgeschossene Schiffe erzeugen Boden-Bergungsmissionen!',
    actionLabel: '🚀 Weltraum-Kommando öffnen',
    actionJs: 'closeDeskModal();showSpaceCommandModal()'
  }
];

function showTutorialStep(stepIdx) {
  if (typeof hideMenu === 'function') hideMenu();
  const idx = Math.max(0, Math.min(SGC_TUTORIAL_STEPS.length - 1, stepIdx || 0));
  if (typeof S !== 'undefined' && S) { S.tutorialStep = idx; }
  const st = SGC_TUTORIAL_STEPS[idx];
  const m = document.getElementById('modal');
  if (!m) return;
  const isLast = idx === SGC_TUTORIAL_STEPS.length - 1;
  m.style.display = 'flex';
  m.innerHTML = `<div class="mbox" style="max-width:660px;width:94vw;border:2px solid #38bdf8">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0284c7;padding-bottom:8px">
      <div>
        <div style="font-size:11px;color:#38bdf8;font-weight:bold;letter-spacing:1.2px">SGC COMMAND · INTERAKTIVES KOMMANDANTEN-TUTORIAL</div>
        <h3 style="margin:2px 0 0;color:#f8fafc">${st.icon} ${st.title}</h3>
      </div>
      <span class="tag" style="background:#0c4a6e;color:#7dd3fc">${idx + 1} / ${SGC_TUTORIAL_STEPS.length}</span>
    </div>
    <div class="mbody" style="padding:14px 4px">
      <div style="font-size:12px;color:#fbbf24;font-weight:bold;margin-bottom:6px">🎖 ${st.speaker}:</div>
      <p style="font-size:13.5px;color:#e2e8f0;line-height:1.6;margin:0 0 12px">${st.text}</p>
      <button class="winamp-btn" style="border-color:#38bdf8;color:#7dd3fc;padding:6px 12px" onclick="${st.actionJs}">${st.actionLabel}</button>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #1e293b;padding-top:10px">
      <button class="winamp-btn" onclick="finishTutorial()">Überspringen</button>
      <div style="display:flex;gap:8px">
        ${idx > 0 ? `<button class="winamp-btn" onclick="showTutorialStep(${idx - 1})">◀ Zurück</button>` : ''}
        ${isLast
          ? `<button class="winamp-btn" style="background:#166534;border-color:#4ade80;color:#fff;font-weight:bold" onclick="finishTutorial()">✔ Einsatzbereit!</button>`
          : `<button class="winamp-btn" style="background:#0284c7;border-color:#7dd3fc;color:#fff;font-weight:bold" onclick="showTutorialStep(${idx + 1})">Weiter ▶</button>`}
      </div>
    </div>
  </div>`;
}

function finishTutorial() {
  if (typeof S !== 'undefined' && S) {
    S.tutorialDone = true;
    if (typeof save === 'function') save();
  }
  closeDeskModal();
}

if (typeof window !== 'undefined') {
  window.TACTICAL_ORDERS = TACTICAL_ORDERS;
  window.SGC_TUTORIAL_STEPS = SGC_TUTORIAL_STEPS;
  window.getDepartmentStatus = getDepartmentStatus;
  window.updateDeskBadge = updateDeskBadge;
  window.showDeskChecklistModal = showDeskChecklistModal;
  window.closeDeskModal = closeDeskModal;
  window.handleEndDayButton = handleEndDayButton;
  window.buildMissionBriefingLines = buildMissionBriefingLines;
  window.showMissionBriefingRoom = showMissionBriefingRoom;
  window.selectBriefingOrder = selectBriefingOrder;
  window.cancelMissionBriefing = cancelMissionBriefing;
  window.confirmMissionBriefing = confirmMissionBriefing;
  window.showTutorialStep = showTutorialStep;
  window.finishTutorial = finishTutorial;
}
if (typeof globalThis !== 'undefined') {
  globalThis.TACTICAL_ORDERS = TACTICAL_ORDERS;
  globalThis.SGC_TUTORIAL_STEPS = SGC_TUTORIAL_STEPS;
  globalThis.getDepartmentStatus = getDepartmentStatus;
  globalThis.updateDeskBadge = updateDeskBadge;
  globalThis.showDeskChecklistModal = showDeskChecklistModal;
  globalThis.closeDeskModal = closeDeskModal;
  globalThis.handleEndDayButton = handleEndDayButton;
  globalThis.buildMissionBriefingLines = buildMissionBriefingLines;
  globalThis.showMissionBriefingRoom = showMissionBriefingRoom;
  globalThis.selectBriefingOrder = selectBriefingOrder;
  globalThis.cancelMissionBriefing = cancelMissionBriefing;
  globalThis.confirmMissionBriefing = confirmMissionBriefing;
  globalThis.showTutorialStep = showTutorialStep;
  globalThis.finishTutorial = finishTutorial;
}
