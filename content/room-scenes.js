/* =====================================================================
   SGC Command · content/room-scenes.js (v0.60 / N6)
   Visual-Novel-artige Raum-Szenen + Zufalls-Events mit Entscheidungen.
   Texte zweisprachig (de/en); weite Sprachen folgen im i18n-Nachzug
   (Coverage-Badge im Sprach-Panel macht den Stand sichtbar).
   ===================================================================== */
const ROOM_SCENES = {
  lab: {
    speaker: 'Dr. Carter', speakerEn: 'Dr. Carter',
    lines: [
      { id: 'rs.lab.1', t: 'Die Antikertools-Chip-Simulation läuft wieder — dritter Anlauf heute.', tEn: 'The Ancient tool-chip simulation is running again — third attempt today.' },
      { id: 'rs.lab.2', t: 'Weißt du, Daniel immer sagt: Die Antwort ist immer eine Frage.', tEn: 'You know, Daniel always says: the answer is always a question.' },
      { id: 'rs.lab.3', t: 'Wenn wir das Gate stabilisieren, brauche ich zwei Ruhe-Schichten…', tEn: 'If we stabilize the gate, I need two quiet shifts…' },
      { id: 'rs.lab.4', t: 'Die Wellenform war gestern Abend plötzlich symmetrisch. Verdächtig — und trotzdem schön.', tEn: 'The waveform suddenly went symmetric last night. Suspicious — and beautiful anyway.' }
    ]
  },
  medbay: {
    speaker: 'Dr. Fraiser', speakerEn: 'Dr. Fraiser',
    lines: [
      { id: 'rs.medbay.1', t: 'Noch eine Verletzung mit Stabwaffen-Spuren? Leg dich hin, bevor du umfällst.', tEn: 'Another injury with staff-weapon traces? Lie down before you fall over.' },
      { id: 'rs.medbay.2', t: 'Und du, Major: Mentally bin ich immer erreichbar — physisch bin ich es nicht.', tEn: 'And you, Major: mentally I am always available — physically I am not.' },
      { id: 'rs.medbay.3', t: 'Tretonin-Studie: vielversprechend, aber noch nicht für die Truppe.', tEn: 'Tretonin study: promising, but not for the troops yet.' },
      { id: 'rs.medbay.4', t: 'Teal\'c meldet "keine Beschwerden" — bei ihm heißt das: Trag mich nicht durch die Tür.', tEn: 'Teal\'c reports "no complaints" — from him that means: don\'t carry me through the door.' }
    ]
  },
  gate: {
    speaker: 'General Hammond', speakerEn: 'General Hammond',
    lines: [
      { id: 'rs.gate.1', t: 'Erst die Sonde, dann der Trupp — und danach Kaffee. Immer in dieser Reihenfolge.', tEn: 'First the probe, then the team — and after that coffee. Always in that order.' },
      { id: 'rs.gate.2', t: 'Cheyenne Mountain hält, solange wir zusammenhalten.', tEn: 'Cheyenne Mountain holds as long as we stick together.' },
      { id: 'rs.gate.3', t: 'Schicken Sie mir die Berichte vor 0800 — ich liebe Überraschungen nicht.', tEn: 'Send me the reports before 0800 — I do not love surprises.' },
      { id: 'rs.gate.4', t: 'Landry sagt, die Basis "summt vor Gesundheit". Ich sage: haltet sie bitte leise.', tEn: 'Landry says the base is "buzzing with health". I say: please keep it quiet.' }
    ]
  }
};

const EVENT_POOL = [
  {
    id: 'ev-jaffa', tit: 'Der Hunger-Jaffa-Trupp', titEn: 'The Hungry Jaffa Party',
    intro: 'Ein Trupp Jaffa späht die Basis von oben ab — keine Waffen, nur Kameras und Hunger.',
    introEn: 'A Jaffa party scouts the base from above — no weapons, only cameras and hunger.',
    choices: [
      { l: 'Friedlich speisen', lEn: 'Feed them peacefully', fx: { food: -15, ore: 20 }, res: 'Sie ziehen zufrieden ab und lassen eine Naquadah-Probe zurück.', resEn: 'They leave satisfied and leave a naquadah sample behind.' },
      { l: 'Alarm & Vertreiben', lEn: 'Alarm and drive off', fx: { tech: 5 }, res: 'Die Jaffa fliehen; im Dreck finden wir Teile ihrer Camouflage.', resEn: 'The Jaffa flee; in the dirt we find parts of their camouflage.' }
    ]
  },
  {
    id: 'ev-whisper', tit: 'Das Wurmloch-Flüstern', titEn: 'The Wormhole Whisper',
    intro: 'Das Gate summt in einer Tonlage, die nur Carter und die Hunde hören.',
    introEn: 'The gate hums at a pitch only Carter and the dogs can hear.',
    choices: [
      { l: 'Analyse starten', lEn: 'Start analysis', fx: { tech: -10, rp: 15 }, res: 'Carter notiert eine neue Frequenz — Forschungsaufschluss gesichert.', resEn: 'Carter notes a new frequency — research breakthrough secured.' },
      { l: 'Ruhe einkehren', lEn: 'Keep the peace', fx: {}, res: 'Mal quiet gehorcht: das Summen legt sich von selbst.', resEn: 'Mal quiet obeys: the humming settles on its own.' }
    ]
  },
  {
    id: 'ev-merc', tit: 'Der Söldner-Anruf', titEn: 'The Mercenary Call',
    intro: 'Ein Anruf: Söldner bieten „Sicherheitsberatung“ an — Bezahlung vorab, Fragen später.',
    introEn: 'A call: mercenaries offer “security consulting” — payment upfront, questions later.',
    choices: [
      { l: 'Auftrag annehmen', lEn: 'Accept the contract', fx: { ore: 40, morale: -5 }, res: 'Das Geld sitzt, aber die Truppe murmelt über die Abmachung.', resEn: 'The money lands, but the troops mutter about the deal.' },
      { l: 'Höflich ablehnen', lEn: 'Politely decline', fx: { morale: 5 }, res: 'Landry nickt: Loyalität zahlt sich oft besser als bares Geld.', resEn: 'Landry nods: loyalty often pays better than cold cash.' }
    ]
  }
  ,
  {
    id: 'ev-mckay', tit: 'McKays Durchbruch', titEn: 'McKay\'s Breakthrough',
    intro: 'McKay hat einen „einfachen“ Experiment-Plan: das Gate einen Moment laenger offen — fuer Messwerte.',
    introEn: 'McKay has a “simple” experiment plan: keep the gate open a moment longer — for readings.',
    choices: [
      { l: 'Zulassen', lEn: 'Allow it', fx: { rp: 25, tech: -15 }, res: 'Die Messwerte sind gold wert — und Carter atmet wieder normal.', resEn: 'The readings are worth gold — and Carter breathes normally again.' },
      { l: 'Ablehnen', lEn: 'Refuse', fx: { morale: 3 }, res: 'McKay murmelt etwas von „verlorener Generation“ — aber die Basis bleibt heil.', resEn: 'McKay mutters something about a “lost generation” — but the base stays intact.' }
    ]
  },
  {
    id: 'ev-zel', tit: 'Zelenkas Apparat', titEn: 'Zelenka\'s Device',
    intro: 'Zelenka stellt ein Geraet auf, das laut Plan „nur“ die Lichter flackern lassen soll.',
    introEn: 'Zelenka sets up a device that is only supposed to make the lights flicker.',
    choices: [
      { l: 'Beobachten', lEn: 'Observe', fx: { rp: 10 }, res: 'Das Geraet flackert — und sendet dabei ein Muster. Carter ist fasziniert.', resEn: 'The device flickers — and sends a pattern. Carter is fascinated.' },
      { l: 'Ausschalten', lEn: 'Switch off', fx: {}, res: 'Zelenka nickt langsam: „Weisheit. Selten bei McKay-Plaenen.“', resEn: 'Zelenka nods slowly: “Wisdom. Rare with McKay plans.”' }
    ]
  }
  ];

  if (typeof module !== 'undefined' && module.exports) { module.exports = { ROOM_SCENES, EVENT_POOL }; }