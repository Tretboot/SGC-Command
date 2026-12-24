/* =====================================================================
   SGC Command · content/npcs.js (v0.60 / N10)
   Basis-NPCs mit eigenem Namen & Rolle: wenn sie "bei dir" sind,
   können sie täglich zufällig ihre Questreihe auslösen (npcDaily).
   Ketten laufen über Zähler-Conditions (crafts/lab_research/mission_wins).
   ===================================================================== */
const NPCS = [
  {
    id: 'tannen', name: 'Major Ellis Tannen', role: 'Logistikoffizier', roleEn: 'Logistics Officer', room: 'storage',
    lines: [
      { id: 'npc.tannen.1', t: 'Ich zähle Kisten, Soldat — und zurzeit zählt die Basis zu wenige davon. Bau, was fehlt, dann reden wir.', tEn: 'I count boxes, soldier — and right now the base has too few of them. Build what is missing, then we talk.' },
      { id: 'npc.tannen.2', t: 'Ein Ausrüstungskoffer pro Mission wäre schön. Zwei wären Luxus. Zero wäre eine Court-Martial.', tEn: 'One equipment case per mission would be nice. Two would be luxury. Zero would be court-martial.' }
    ],
    chain: ['q-npc-tan-1', 'q-npc-tan-2']
  },
  {
    id: 'ramam', name: 'Chief Warrant Officer Priya Raman', role: 'Technikchefin', roleEn: 'Chief Engineer', room: 'workshop',
    lines: [
      { id: 'npc.ramam.1', t: 'McKay sagt „bekanntes Faktum“. Ich sage: Datenblatt lesen. Beides ergibt am Ende denselben Generator.', tEn: 'McKay says “known fact”. I say: read the datasheet. Both end up at the same generator.' },
      { id: 'npc.ramam.2', t: 'Wenn das Labor wieder fünf Schichten schafft, zeige ich dir meinen Lieblings-Schaltplan. Er ist illegal. Schön.', tEn: 'When the lab finishes five shifts, I will show you my favorite schematic. It is illegal. Beautiful.' }
    ],
    chain: ['q-npc-ram-1', 'q-npc-ram-2']
  },
  {
    id: 'voss', name: 'Captain Lena Voss', role: 'Pilotin (X-302)', roleEn: 'Pilot (X-302)', room: 'gate',
    lines: [
      { id: 'npc.voss.1', t: 'Ich fliege jede Mission zweimal in meinem Kopf, bevor sie startet. Danach ist sie langweilig. Gut so.', tEn: 'I fly every mission twice in my head before it starts. After that it is boring. Good so.' },
      { id: 'npc.voss.2', t: 'Fünf Siege und ich nehme dich mit in die Cockpit-Kamera-Show. Du winkst dann. Pflichten.', tEn: 'Five victories and I take you into the cockpit camera show. You wave. Duties.' }
    ],
    chain: ['q-npc-vos-1', 'q-npc-vos-2']
  }
];

const NPC_QUESTS = [
  {
    id: 'q-npc-tan-1', charId: 0, char: 'Jack O\'Neill', chapter: 0, npc: 'tannen', cond: { key: 'crafts', need: 3 },
    title: 'Ersatzteile für den Schuppen', titleEn: 'Spare Parts for the Shed',
    intro: 'Tannen meldet: Der Nachschub für die Raum-Ausbauten liegt brach. Drei fertige Bauteile in der Werkstatt wären sein Tagesziel.',
    introEn: 'Tannen reports: the supply for room expansions is idle. Three finished parts in the workshop would be his daily goal.',
    goal: 'Stelle drei Bauteile in der Werkstatt her.',
    goalEn: 'Craft three parts in the workshop.',
    steps: ['Erstes Teil', 'Zweites Teil', 'Drittes Teil'],
    reward: '+20 Ore · Dossier: Tannens Liste', rewardEn: '+20 Ore · Dossier: Tannen\'s list',
    fail: 'Die Liste bleibt leer — Tannen zählt weiter Kisten.',
    failEn: 'The list stays empty — Tannen keeps counting boxes.',
    epilogue: 'Tannen nickt und stempelt drei Kisten ab: „So. Jetzt kann die Basis wieder wachsen.“',
    epilogueEn: 'Tannen nods and stamps three crates: “There. Now the base can grow again.”',
    nextQuestId: 'q-npc-tan-2'
  },
  {
    id: 'q-npc-tan-2', charId: 0, char: 'Jack O\'Neill', chapter: 0, npc: 'tannen', cond: { key: 'crafts', need: 8 },
    title: 'Kompletter Ausrüstungskoffer', titleEn: 'Full Equipment Case',
    intro: 'Tannens zweiter Plan: ein kompletter Ausrüstungskoffer pro Team — acht Bauteile, dann ist die Basis liefern-fähig.',
    introEn: 'Tannen\'s second plan: a full equipment case per team — eight parts, then the base is supply-ready.',
    goal: 'Stelle insgesamt acht Bauteile her.',
    goalEn: 'Craft eight parts in total.',
    steps: ['Vier Teile', 'Sechs Teile', 'Acht Teile'],
    reward: '+35 Ore · Dossier: Liefer-Kette', rewardEn: '+35 Ore · Dossier: supply chain',
    fail: 'Der Koffer bleibt halb leer — Tannen seufzt in Kistenordnung.',
    failEn: 'The case stays half empty — Tannen sighs in crate order.',
    epilogue: 'Tannen: „Acht Kisten. Ein Koffer. Die Logistik schläft wieder ruhig.“',
    epilogueEn: 'Tannen: “Eight crates. One case. Logistics sleeps calm again.”'
  },
  {
    id: 'q-npc-ram-1', charId: 1, char: 'Samantha Carter', chapter: 0, npc: 'ramam', cond: { key: 'lab_research', need: 4 },
    title: 'Vier Schichten für die Technikchefin', titleEn: 'Four Shifts for the Chief Engineer',
    intro: 'Raman will die Labor-Daten der letzten vier Schichten selbst gegenprüfen — „vertrauen ist gut, Datasheet ist besser“.',
    introEn: 'Raman wants to double-check the lab data of the last four shifts — “trust is good, the datasheet is better”.',
    goal: 'Schließe vier Forschungsprojekte ab.',
    goalEn: 'Complete four research projects.',
    steps: ['Zwei Schichten', 'Drei Schichten', 'Vier Schichten'],
    reward: '+15 Tech · Dossier: Ramans Datasheet', rewardEn: '+15 Tech · Dossier: Raman\'s datasheet',
    fail: 'Die Daten bleiben ungeprüft — Raman notiert „offen“ in ihr Buch.',
    failEn: 'The data stays unchecked — Raman notes “open” in her book.',
    epilogue: 'Raman: „Alles korrekt. Ausgenommen McKay — aber das stand schon in der ersten Zeile.“',
    epilogueEn: 'Raman: “All correct. Except McKay — but that was line one.”',
    nextQuestId: 'q-npc-ram-2'
  },
  {
    id: 'q-npc-ram-2', charId: 1, char: 'Samantha Carter', chapter: 0, npc: 'ramam', cond: { key: 'lab_research', need: 9 },
    title: 'Neun Schichten und ein illegaler Schaltplan', titleEn: 'Nine Shifts and an Illegal Schematic',
    intro: 'Ramans Versprechen: Nach neun Schichten zeigt sie den illegalen Schaltplan, der alles zusammenhält — wenn das Labor mithält.',
    introEn: 'Raman\'s promise: after nine shifts she shows the illegal schematic that holds it all together — if the lab keeps up.',
    goal: 'Schließe neun Forschungsprojekte ab.',
    goalEn: 'Complete nine research projects.',
    steps: ['Sechs Schichten', 'Acht Schichten', 'Neun Schichten'],
    reward: '+30 Tech · Dossier: Illegaler Schaltplan', rewardEn: '+30 Tech · Dossier: illegal schematic',
    fail: 'Der Schaltplan bleibt im Safe — Raman sagt: „Noch nicht bereit.“',
    failEn: 'The schematic stays in the safe — Raman says: “Not ready yet.”',
    epilogue: 'Raman zeigt auf eine Zeile mit 14 Wiederständen: „Schön, oder?“ — und geht Kaffee holen.',
    epilogueEn: 'Raman points at a line with 14 resistors: “Beautiful, right?” — then goes for coffee.'
  },
  {
    id: 'q-npc-vos-1', charId: 0, char: 'Jack O\'Neill', chapter: 0, npc: 'voss', cond: { key: 'mission_wins', need: 2 },
    title: 'Zwei Siege zum Einloggen', titleEn: 'Two Victories to Log In',
    intro: 'Voss fliegt mit: „Zwei Siege, dann darf ich die Telemetrie deines Teams in meine Routinen einbauen.“',
    introEn: 'Voss flies along: “Two victories, then I may wire your team telemetry into my routines.”',
    goal: 'Gewinne zwei Missionen.',
    goalEn: 'Win two missions.',
    steps: ['Erster Sieg', 'Zweiter Sieg'],
    reward: '+10 Food · Dossier: Voss-Telemetrie', rewardEn: '+10 Food · Dossier: Voss telemetry',
    fail: 'Die Telemetrie bleibt außerhalb — Voss wartet auf den nächsten Hangar-Abend.',
    failEn: 'The telemetry stays outside — Voss waits for the next hangar evening.',
    epilogue: 'Voss: „Sauber geflogen. Eure Extraction war fast elegant.“',
    epilogueEn: 'Voss: “Clean flying. Your extraction was almost elegant.”',
    nextQuestId: 'q-npc-vos-2'
  },
  {
    id: 'q-npc-vos-2', charId: 0, char: 'Jack O\'Neill', chapter: 0, npc: 'voss', cond: { key: 'mission_wins', need: 5 },
    title: 'Fünf Siege und die Cockpit-Kamera', titleEn: 'Five Victories and the Cockpit Camera',
    intro: 'Voss-Wette: Fünf Siege, dann nimmt sie dich in die Cockpit-Kamera-Show. Du winkst dann. Pflichten.',
    introEn: 'Voss\'s bet: five victories, then she takes you into the cockpit camera show. You wave. Duties.',
    goal: 'Gewinne fünf Missionen.',
    goalEn: 'Win five missions.',
    steps: ['Drei Siege', 'Vier Siege', 'Fünf Siege'],
    reward: '+15 Tech · Dossier: Cockpit-Kamera', rewardEn: '+15 Tech · Dossier: cockpit camera',
    fail: 'Die Show bleibt buffering — Voss: „Noch eine Runde?“',
    failEn: 'The show stays buffering — Voss: “One more round?”',
    epilogue: 'Voss winkt in die Kamera: „Und, Leute — da war die Base.“ — Schnitt.',
    epilogueEn: 'Voss waves at the camera: “And, folks — that was the base.” — Cut.'
  }
];

// NPC-Quests in den globalen QUESTS-Pool mergen (questById/roster sehen sie dadurch)
if (typeof QUESTS !== 'undefined' && Array.isArray(QUESTS)) {
  NPC_QUESTS.forEach(function (q) { if (!QUESTS.some(function (x) { return x.id === q.id; })) QUESTS.push(q); });
}

if (typeof module !== 'undefined' && module.exports) { module.exports = { NPCS, NPC_QUESTS }; }