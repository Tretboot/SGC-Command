'use strict';
// ===================== SGC COMMAND v0.50 – Branching-Dialogue Trees (Phase 6.5) =====================
// Quelle: Benchmark-Kandidat D1 (Qwen4-35B-A3B MTP3 @ temp 0.6, Run 20261223-193529, 21/28 korrigiert),
// gekürzt & gereinigt gemäß references/BENCHMARK-LOG.md §4:
//   - Bridge-Nodes (1 Choice) auf 2+ Choices gehoben (jeder Knoten ist jetzt eine echte Entscheidung)
//   - Conditions ergänzt: chevron-9 & cimmeria-hammer führen jetzt konditionierte Zusatz-Choices
//   - CJK-Leck („Das ist首要") + Sprach-/Kanon-Fixes („knowledge", „Wiriren", „Federation", „Sara"→„Sarah")
//   - Choices tragen `set` (Flag-Konsequenz) — der UI-Konsument (ui.js showDialogueModal) schreibt
//     gewählte Flags nach S.dlgFlags; Quest-Entscheidungen (quests.js `decision`) können sie setzen.
// Schema: SCENES[id] = {id,title,titleEn,planet,characters[],nodes[],startNode}
//         node = {id,speaker,role,text,textEn,choices[],end}
//         choice = {id,text,textEn,next,condition?,set?}   next='END' schließt den Dialog
const SCENES = {

  // 1. Das Verhör — Goa'uld-Gefangener im SGC (Mission 3-3 „Die Schlange")
  'goauld-interrogation': {
    id: 'goauld-interrogation',
    title: 'Das Verhör',
    titleEn: 'The Interrogation',
    planet: 'sgc',
    characters: [
      { name: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1' },
      { name: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin' },
      { name: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie' },
      { name: 'Teal\'c', role: 'First Prime · Jaffa-Rat' }
    ],
    nodes: [
      {
        id: 'n1', speaker: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1',
        text: 'Also, mein symbiotisch geschwisterloser Freund — ich habe da eine ganz simple Frage: Was hast du mir eigentlich angetan?',
        textEn: 'So, my symbiote-less friend — I have a pretty simple question: What exactly did you do to me?',
        choices: [
          { id: 'n1-a', text: 'Mit Carter auf physiologische Daten drängen', textEn: 'Push Carter for physiological data', next: 'n2', set: 'push_carter' },
          { id: 'n1-b', text: 'Daniel kulturelle Brücken bauen lassen', textEn: 'Let Daniel try cultural bridges', next: 'n3', set: 'daniel_bridges' }
        ],
        end: false
      },
      {
        id: 'n2', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Der Naquadah-Anteil in seinen Blutparametern ist auffällig hoch. Er könnte als Energiequelle für Goa\'uld-Technik dienen. Ich brauche Messwerte, um das zu bestätigen.',
        textEn: 'The naquadah content in his blood parameters is remarkably high. It could serve as an energy source for Goa\'uld technology. I need readings to confirm that.',
        choices: [
          { id: 'n2-a', text: 'O\'Neill lässt den Druck weiter steigen', textEn: 'O\'Neill keeps turning up the pressure', next: 'n4', set: 'pressure_up' },
          { id: 'n2-b', text: 'Teal\'c übernimmt das Gespräch', textEn: 'Teal\'c takes over the conversation', next: 'n5', set: 'tealc_talks' }
        ],
        end: false
      },
      {
        id: 'n3', speaker: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie',
        text: 'Die Jaffa-Ehre ist nicht gleich Goa\'uld-Angst. Es gibt einen Unterschied zwischen Treue aus Furcht und Treue aus Überzeugung. Ich möchte den letzteren verstehen.',
        textEn: 'Jaffa honor is not the same as Goa\'uld fear. There is a difference between loyalty born of dread and loyalty born of conviction. I want to understand the latter.',
        choices: [
          { id: 'n3-a', text: 'Teal\'c greift das Thema auf', textEn: 'Teal\'c picks up on the theme', next: 'n5', set: 'tealc_talks' },
          { id: 'n3-b', text: 'O\'Neill bleibt skeptisch', textEn: 'O\'Neill stays skeptical', next: 'n4', set: 'oneill_skeptical' }
        ],
        end: false
      },
      {
        id: 'n4', speaker: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1',
        text: 'Schön. Dann machen wir das auf die alte Art. Carter, stell die Beleuchtung höher. Wir haben Zeit, er hat keine.',
        textEn: 'Fine. Then we do this the old-fashioned way. Carter, crank up the lights. We have time. He does not.',
        choices: [
          { id: 'n4-a', text: 'Der Gefangene bricht ein', textEn: 'The prisoner breaks', next: 'n6', set: 'prisoner_broke' },
          { id: 'n4-b', text: 'Teal\'c interveniert', textEn: 'Teal\'c intervenes', next: 'n5', set: 'prisoner_trusts_tealc' }
        ],
        end: false
      },
      {
        id: 'n5', speaker: 'Teal\'c', role: 'First Prime · Jaffa-Rat',
        text: 'Du hast jahrelang einem Gott gedient, der nichtig ist. Ehre ist keine Gabe, sie ist eine Wahl. Jetzt hast du die Wahl. Der Goa\'uld wird fallen — die Frage ist, wofür du deine Ehre noch einsetzt.',
        textEn: 'You served a false god for years. Honor is not a gift — it is a choice. Now you have that choice. The Goa\'uld will fall — the question is what your honor serves next.',
        choices: [
          { id: 'n5-a', text: 'Der Gefangene vertraut Teal\'c und spricht', textEn: 'The prisoner trusts Teal\'c and speaks', next: 'n7', condition: 'flag:prisoner_trusts_tealc' },
          { id: 'n5-b', text: 'Der Gefangene weist Teal\'c zurück', textEn: 'The prisoner rejects Teal\'c', next: 'n6', condition: 'flag:!prisoner_trusts_tealc' }
        ],
        end: false
      },
      {
        id: 'n6', speaker: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1',
        text: 'Er redet nicht. Aber er hat genug gesehen, um uns zu interessieren. Carter, hol die Sensordaten. Wir bauen ihm ein Modell, das ihm zeigt, wohin sein Gott wirklich gehört: in die Tonne.',
        textEn: 'He is not talking. But he has told us enough to be interesting. Carter, pull the sensor data. We build him a model showing where his god really belongs: in the trash.',
        choices: [
          { id: 'n6-a', text: 'Den Gefangenen in die Zelle zurückbringen', textEn: 'Return the prisoner to his cell', next: 'END', set: 'prisoner_returned' },
          { id: 'n6-b', text: 'Carter fertigt sofort ein Bauplan-Modell an', textEn: 'Carter drafts a build plan immediately', next: 'END', set: 'model_priority' }
        ],
        end: false
      },
      {
        id: 'n7', speaker: 'Teal\'c', role: 'First Prime · Jaffa-Rat',
        text: 'Gut. Sprich. Dein Wissen wird nicht verschwendet. Der Stargate-Command hat Respekt für den Mut, sich der Wahrheit zuzuwenden.',
        textEn: 'Good. Speak. Your knowledge will not be wasted. The Stargate Command respects the courage to face the truth.',
        choices: [
          { id: 'n7-a', text: 'Carter dokumentiert die Daten', textEn: 'Carter documents the data', next: 'END', set: 'data_documented' },
          { id: 'n7-b', text: 'Teal\'c bleibt beim Gefangenen, bis die Zelle sicher ist', textEn: 'Teal\'c stays with the prisoner until the cell is secure', next: 'END', set: 'tealc_vigil' }
        ],
        end: false
      }
    ],
    startNode: 'n1'
  },
  // 2. Chevron Neun — instabile Dial-Adresse (Mission 2-1 „Netz")
  'chevron-9': {
    id: 'chevron-9',
    title: 'Chevron Neun',
    titleEn: 'Chevron Nine',
    planet: 'sgc',
    characters: [
      { name: 'General Hammond', role: 'Einsatzleitung · SGC' },
      { name: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin' },
      { name: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie' },
      { name: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1' }
    ],
    nodes: [
      {
        id: 'n1', speaker: 'General Hammond', role: 'Einsatzleitung · SGC',
        text: 'Wir haben eine Adresse für einen unbekannten Planeten. Die Oszillation ist instabil, aber wir haben nur ein Zeitfenster. Carter, gebt uns den Go-Ahead.',
        textEn: 'We have an address for an unknown planet. The oscillation is unstable, but we have one time window. Carter, give me the go-ahead.',
        choices: [
          { id: 'n1-a', text: 'Carter bestätigt die Frequenz', textEn: 'Carter confirms the frequency', next: 'n2', set: 'freq_confirmed' },
          { id: 'n1-b', text: 'Daniel meldet symbolische Anomalie', textEn: 'Daniel reports a symbolic anomaly', next: 'n3', set: 'symbol_anomaly' }
        ],
        end: false
      },
      {
        id: 'n2', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Die Subraum-Oszillation driftet. Chevron Neun hält die Adresse nur für etwa sechzig Sekunden stabil. Danach verschließt sich der Korridor. Wir müssen jetzt entscheiden.',
        textEn: 'The sub-space oscillation is drifting. Chevron Nine holds the address stable for about sixty seconds. After that the corridor locks. We have to decide now.',
        choices: [
          { id: 'n2-a', text: 'Mit Power-Surge erneut dialen', textEn: 'Re-dial with a power surge', next: 'n4', set: 'surge_dial' },
          { id: 'n2-b', text: 'Erst einen Drohnen-Sonde schicken', textEn: 'Send a drone probe first', next: 'n5', set: 'probe_first' },
          { id: 'n2-c', text: 'Carter fährt den Naquadah-Sensor auf (Resonanz vor dem Dial)', textEn: 'Carter powers up the naquadah sensor (resonance before dialing)', next: 'n5', condition: 'flag:naquadah_sensor_online', set: 'sensor_first' }
        ],
        end: false
      },
      {
        id: 'n3', speaker: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie',
        text: 'Diese Symbole — ich habe sie in ägyptischen Texten gesehen, aber in einer Variante, die es nicht geben sollte. Das ist kein gewöhnlicher Adress-Code. Das ist eine Einladung.',
        textEn: 'These symbols — I have seen them in Egyptian texts, but in a variant that should not exist. This is not an ordinary address code. This is an invitation.',
        choices: [
          { id: 'n3-a', text: 'Hammond genehmigt den Versuch', textEn: 'Hammond authorizes the attempt', next: 'n2', set: 'attempt_ok' },
          { id: 'n3-b', text: 'O\'Neill warnt vor dem Risiko', textEn: 'O\'Neill warns about the risk', next: 'n4', set: 'risk_warned' }
        ],
        end: false
      },
      {
        id: 'n4', speaker: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1',
        text: 'Power-Surge, her damit. Wenn das Ding bei der Übertragung explodiert, hatten wir das Pech. Carter, schalt den Naquadah-Reaktor auf Überlast.',
        textEn: 'Power surge, bring it up. If the thing blows on transmission, we had bad luck. Carter, push the naquadah reactor to overload.',
        choices: [
          { id: 'n4-a', text: 'Der Stabwaffe-Übertrag schlägt fehl', textEn: 'The staff-weapon transmission fails', next: 'n6', set: 'surge_failed' },
          { id: 'n4-b', text: 'Der Stabwaffe-Übertrag gelingt', textEn: 'The staff-weapon transmission succeeds', next: 'n7', set: 'surge_ok' }
        ],
        end: false
      },
      {
        id: 'n5', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Ich schicke eine Sonde durch den Korridor. Wenn sie das Ziel erreicht und zurückkehrt, kennen wir die Route. Aber das kostet uns das halbe Fenster.',
        textEn: 'I will send a probe through the corridor. If it reaches the target and returns, we know the route. But that costs us half the window.',
        choices: [
          { id: 'n5-a', text: 'Die Sonde kommt zurück — Route bestätigt', textEn: 'The probe returns — route confirmed', next: 'n7', set: 'route_confirmed' },
          { id: 'n5-b', text: 'Die Sonde wird zertrümmert', textEn: 'The probe is destroyed', next: 'n6', set: 'probe_lost' }
        ],
        end: false
      },
      {
        id: 'n6', speaker: 'General Hammond', role: 'Einsatzleitung · SGC',
        text: 'Abbruch. Wir klappen den Korridor zu und sichern die Gateroom-Daten. Das war ein Test — und wir haben gelernt, was wir noch nicht wissen. Nächstes Mal machen wir es richtig.',
        textEn: 'Abort. Collapse the corridor and secure the Gateroom data. That was a test — and we learned what we do not yet know. Next time we do it right.',
        choices: [
          { id: 'n6-a', text: 'Den Vorfall in der Akte vermerken', textEn: 'Log the incident in the file', next: 'END', set: 'incident_logged' },
          { id: 'n6-b', text: 'Carter archiviert die Telemetrie für die nächste Dial-Sitzung', textEn: 'Carter archives the telemetry for the next dialing session', next: 'END', set: 'telemetry_archived' }
        ],
        end: false
      },
      {
        id: 'n7', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Korridor stabil. Adresse bestätigt. Die Subraum-Resonanz hält — wir können SG-1 durchschicken. Hammond, das ist Ihr Befehl.',
        textEn: 'Corridor stable. Address confirmed. The sub-space resonance is holding — we can send SG-1 through. Hammond, that is your order.',
        choices: [
          { id: 'n7-a', text: 'Hammond gibt die Freigabe', textEn: 'Hammond gives authorization', next: 'END', set: 'hammond_order' },
          { id: 'n7-b', text: 'Hammond überträgt die Freigabe an Carter', textEn: 'Hammond delegates the authorization to Carter', next: 'END', set: 'carter_authority' }
        ],
        end: false
      }
    ],
    startNode: 'n1'
  },
  // 3. Rettung der Majorin — Sarahs Rückkehr & Meldung (Mission 3-2; v0.50: CJK-Leck „Das ist首要" → „Das hat Vorrang.")
  'sara-rescue': {
    id: 'sara-rescue',
    title: 'Rettung der Majorin',
    titleEn: 'Rescue of the Major',
    planet: 'sgc',
    characters: [
      { name: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1' },
      { name: 'General Hammond', role: 'Einsatzleitung · SGC' },
      { name: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie' },
      { name: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin' }
    ],
    nodes: [
      {
        id: 'n1', speaker: 'General Hammond', role: 'Einsatzleitung · SGC',
        text: 'Sarah ist zurück. Das hat Vorrang. Aber wir müssen der Präsidentin sagen, was in diesem Stützpunkt passiert ist. Wie haben wir sie gefunden?',
        textEn: 'Sarah is back. That comes first. But we have to tell the President what happened at that staging site. How did we find her?',
        choices: [
          { id: 'n1-a', text: 'Jack schildert den Subraum-Spur-Fund', textEn: 'Jack describes the sub-space trace finding', next: 'n2', condition: 'flag:jac_disclosed_subraum_trace' },
          { id: 'n1-b', text: 'Jack verschweigt den Subraum-Spur-Fund', textEn: 'Jack withholds the sub-space trace finding', next: 'n3', condition: 'flag:!jac_disclosed_subraum_trace' }
        ],
        end: false
      },
      {
        id: 'n2', speaker: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1',
        text: 'Sie war in einem Goa\'uld-Stützpunkt. Wir haben eine Subraum-Spur bis zu ihrem Standort verfolgen können. Der Naquadah-Sensor von Carter hat den Pfad ergeben. Ich habe nichts verheimlicht.',
        textEn: 'She was in a Goa\'uld staging site. We tracked a sub-space trace to her location. Carter\'s naquadah sensor gave us the path. I have not hidden anything.',
        choices: [
          { id: 'n2-a', text: 'Daniel betont die menschliche Seite', textEn: 'Daniel emphasizes the human side', next: 'n4', set: 'team_transparent' },
          { id: 'n2-b', text: 'Hammond entscheidet über die Meldung', textEn: 'Hammond decides on the report', next: 'n5', set: 'hammond_reports' }
        ],
        end: false
      },
      {
        id: 'n3', speaker: 'Colonel Jack O\'Neill', role: 'Kommandeur · SG-1',
        text: 'Ich habe den Subraum-Spur-Fund nicht erwähnt. Es ist... persönlich. Ich will nicht, dass die Präsidentin denkt, wir haben meine Frau als Asset benutzt.',
        textEn: 'I did not mention the sub-space trace finding. It is... personal. I do not want the President thinking we used my wife as an asset.',
        choices: [
          { id: 'n3-a', text: 'Daniel dringt auf Transparenz', textEn: 'Daniel pushes for transparency', next: 'n4', set: 'daniel_pushes' },
          { id: 'n3-b', text: 'Hammond akzeptiert Jacks Verschweigung', textEn: 'Hammond accepts Jack\'s withholding', next: 'n5', set: 'jack_shielded' }
        ],
        end: false
      },
      {
        id: 'n4', speaker: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie',
        text: 'Jack, wir können ihr nicht etwas verschweigen, das die Sicherheit von Millionen betrifft. Sara würde es verstehen. Und wir schulden ihr die Wahrheit über den Einsatz.',
        textEn: 'Jack, we cannot withhold something that affects the safety of millions. Sara would understand. And we owe her the truth about the mission.',
        choices: [
          { id: 'n4-a', text: 'Jack gibt den Subraum-Spur-Fund zu', textEn: 'Jack admits the sub-space trace finding', next: 'n2', set: 'jac_disclosed_subraum_trace' },
          { id: 'n4-b', text: 'Jack bleibt bei seiner Version', textEn: 'Jack sticks to his version', next: 'n5', set: 'jac_stays_silent' }
        ],
        end: false
      },
      {
        id: 'n5', speaker: 'General Hammond', role: 'Einsatzleitung · SGC',
        text: 'Ich sage der Präsidentin, was ich für wahr halte. Jack, deine Bedenken notiere ich als vertraulich. Aber wir werden kein Team-Geheimnis vor der Regierung verstecken.',
        textEn: 'I will tell the President what I consider true. Jack, I will note your concerns as classified. But we will not hide a team secret from the government.',
        choices: [
          { id: 'n5-a', text: 'Das Team akzeptiert Hammonds Entscheidung', textEn: 'The team accepts Hammond\'s decision', next: 'END', set: 'team_unified' },
          { id: 'n5-b', text: 'Jack spricht der Präsidentin persönlich aus der Seele', textEn: 'Jack speaks to the President in person', next: 'END', set: 'jack_briefed' }
        ],
        end: false
      }
    ],
    startNode: 'n1'
  },
  // 4. Der Hammer von Cimmeria — Asgard-Waffen-Dilemma (Mission 1-7 „Thors Hammer")
  'cimmeria-hammer': {
    id: 'cimmeria-hammer',
    title: 'Der Hammer von Cimmeria',
    titleEn: 'The Hammer of Cimmeria',
    planet: 'cimmeria',
    characters: [
      { name: 'Teal\'c', role: 'First Prime · Jaffa-Rat' },
      { name: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie' },
      { name: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin' },
      { name: 'General Hammond', role: 'Einsatzleitung · SGC' }
    ],
    nodes: [
      {
        id: 'n1', speaker: 'Teal\'c', role: 'First Prime · Jaffa-Rat',
        text: 'Die Asgard-Waffe ist ein Hammer, der einen Planeten zerschlagen kann. Wir müssen sie zerstören. Zögern ist hier keine Tugend — es ist eine Gefahr.',
        textEn: 'The Asgard weapon is a hammer that can shatter a planet. We must destroy it. Hesitation here is not a virtue — it is a danger.',
        choices: [
          { id: 'n1-a', text: 'Daniel argumentiert für Bewahrung', textEn: 'Daniel argues for preservation', next: 'n2', set: 'daniel_preserve' },
          { id: 'n1-b', text: 'Carter erklärt die physikalische Bedrohung', textEn: 'Carter explains the physical threat', next: 'n3', set: 'carter_threat' }
        ],
        end: false
      },
      {
        id: 'n2', speaker: 'Dr. Daniel Jackson', role: 'Linguistik · Archäologie',
        text: 'Wartet. Das ist nicht nur eine Waffe — das ist Wissen. Asgard-Technologie, die Jahrtausende alt ist. Wir zerstören damit das kollektive Gedächtnis einer ganzen Zivilisation.',
        textEn: 'Wait. This is not just a weapon — it is knowledge. Asgard technology, thousands of years old. We would destroy the collective memory of an entire civilization.',
        choices: [
          { id: 'n2-a', text: 'Carter kontert mit der Gefahr', textEn: 'Carter counters with the danger', next: 'n3', set: 'carter_counters' },
          { id: 'n2-b', text: 'Hammond abwägen lassen', textEn: 'Let Hammond weigh it', next: 'n4', set: 'hammond_weighs' }
        ],
        end: false
      },
      {
        id: 'n3', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Die Waffe nutzt Naquadah-Plasmagewalt, die auf planetarer Skala wirkt. Ihre Strahlung würde die Subraum-Resonanz destabilisieren — und damit jeden Stargate-Korridor in diesem Sektor.',
        textEn: 'The weapon uses naquadah plasma force at planetary scale. Its radiation would destabilize sub-space resonance — and with it every Stargate corridor in this sector.',
        choices: [
          { id: 'n3-a', text: 'Daniel hält an der Bewahrung fest', textEn: 'Daniel holds to preservation', next: 'n2', set: 'daniel_holds' },
          { id: 'n3-b', text: 'Hammond fällt die Entscheidung', textEn: 'Hammond makes the call', next: 'n4', set: 'hammond_decides' }
        ],
        end: false
      },
      {
        id: 'n4', speaker: 'General Hammond', role: 'Einsatzleitung · SGC',
        text: 'Wir haben hier eine Waffe, die ganze Welten bedrohen kann, und jemand, der sie als Bibliothek sehen will. Beide Perspektiven sind gültig. Aber die Sicherheit der Erde steht über beidem.',
        textEn: 'We have a weapon that can threaten entire worlds, and someone who sees it as a library. Both perspectives are valid. But the security of Earth comes before both.',
        choices: [
          { id: 'n4-a', text: 'Die Waffe wird zerstört', textEn: 'The weapon is destroyed', next: 'n5', set: 'weapon_destroyed' },
          { id: 'n4-b', text: 'Die Waffe wird gesichert und analysiert', textEn: 'The weapon is secured and analyzed', next: 'n6', set: 'weapon_secured' },
          { id: 'n4-c', text: 'Teal\'c sichert den Perimeter mit den Freien Jaffa', textEn: 'Teal\'c secures the perimeter with the Free Jaffa', next: 'n6', condition: 'flag:jaffa_perimeter_secure', set: 'perimeter_secured' }
        ],
        end: false
      },
      {
        id: 'n5', speaker: 'Teal\'c', role: 'First Prime · Jaffa-Rat',
        text: 'Die Zerstörung ist kein Akt der Zerstörung. Es ist ein Akt der Verantwortung. Was wir aufgeben, rettet was wir bewahren. Ehre erfordert diese Wahl.',
        textEn: 'Destruction is not an act of ruin. It is an act of responsibility. What we give up saves what we preserve. Honor requires this choice.',
        choices: [
          { id: 'n5-a', text: 'Das Team führt die Zerstörung durch', textEn: 'The team carries out the destruction', next: 'END', set: 'destruction_done' },
          { id: 'n5-b', text: 'Teal\'c deckt die Zerstörung mit den Freien Jaffa ab', textEn: 'Teal\'c covers the destruction with the Free Jaffa', next: 'END', set: 'jaffa_cover' }
        ],
        end: false
      },
      {
        id: 'n6', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Wir sichern die Waffe in einem isolierten Naquadah-Faraday-Container. Aber wenn das SGC sie als Bedrohung einstuft, wird sie zerstört. Ich habe das Protokoll vorbereitet.',
        textEn: 'We secure the weapon in an isolated naquadah Faraday container. But if the SGC classifies it as a threat, it will be destroyed. I have the protocol ready.',
        choices: [
          { id: 'n6-a', text: 'Die Entscheidung wird dokumentiert', textEn: 'The decision is documented', next: 'END', set: 'protocol_documented' },
          { id: 'n6-b', text: 'Carter löscht die Kontaindaten nach 72 Stunden', textEn: 'Carter wipes the containment data after 72 hours', next: 'END', set: 'data_wiped' }
        ],
        end: false
      }
    ],
    startNode: 'n1'
  },
  'kheb-guardian': {
    id: 'kheb-guardian',
    title: 'Die Hüterin von Kheb',
    titleEn: 'The Guardian of Kheb',
    planet: 'kheb',
    characters: ['Oma Desala', 'Colonel Jack O\'Neill', 'Dr. Daniel Jackson', 'Dr. Samantha Carter'],
    nodes: [
      {
        id: 'n1', speaker: 'Oma Desala', role: 'Hüterin von Kheb',
        text: 'Der Gate-Adress-Code liegt in dir wie ein Lied, das du vergessen hast. Willst du ihn singen — oder zuhören?',
        textEn: 'The gate address code lives in you like a half-remembered song. Will you sing it — or listen?',
        choices: [
          { id: 'n1-a', text: 'Singen — die Adresse wird eingegeben', textEn: 'Sing — the address is entered', next: 'n2', set: 'kheb_sung' },
          { id: 'n1-b', text: 'Zuhören — die Hüterin spricht', textEn: 'Listen — the guardian speaks', next: 'n3', set: 'kheb_listened' }
        ],
        end: false
      },
      {
        id: 'n2', speaker: 'Colonel Jack O\'Neill', role: 'Kommandant · SGC',
        text: 'Sie singt durch uns hindurch. Carter, notier das als „metaphysische Chevron-Symphonie“ — und niemand fragt danach.',
        textEn: 'She sings through us. Carter, log it as “metaphysical chevron symphony” — and nobody asks afterwards.',
        choices: [
          { id: 'n2-a', text: 'Protokoll lückenlos führen', textEn: 'Keep a complete log', next: 'END', set: 'kheb_log_full' },
          { id: 'n2-b', text: 'Carter schweigt diskret', textEn: 'Carter stays discreetly silent', next: 'END', set: 'kheb_log_quiet' },
          { id: 'n2-c', text: 'Carter spielt die Symphonie rückwärts ab', textEn: 'Carter plays the symphony backwards', next: 'n4', set: 'kheb_reverse', condition: 'flag:kheb_sung' }
        ],
        end: false
      },
      {
        id: 'n3', speaker: 'Dr. Daniel Jackson', role: 'Linguist · SGC',
        text: 'Hören ist auch eine Antwort. Die Hüterin lächelt — so, wie man jemanden lächelt, der gerade nicht sterben muss.',
        textEn: 'Listening is also an answer. The guardian smiles — the way you smile at someone who does not have to die just yet.',
        choices: [
          { id: 'n3-a', text: 'Danke sagen', textEn: 'Say thank you', next: 'n4', set: 'kheb_thanks' },
          { id: 'n3-b', text: 'Nach dem nächsten Rat fragen', textEn: 'Ask about the next council', next: 'n5', set: 'kheb_ask_next' }
        ],
        end: false
      },
      {
        id: 'n4', speaker: 'Oma Desala', role: 'Hüterin von Kheb',
        text: 'Der nächste Rat wird leise sein — oder gar keiner. Ihr habt die Wahl getroffen, und beides ist richtig. Geht nun; die Basis hat euch nötig.',
        textEn: 'The next council will be quiet — or none at all. You have made your choice, and both are right. Go now; the base needs you.',
        choices: [
          { id: 'n4-a', text: 'Den Rat annehmen und berichten', textEn: 'Accept the council and report', next: 'END', set: 'kheb_council' },
          { id: 'n4-b', text: 'Ablehnen — die Basis braucht sie jetzt', textEn: 'Decline — the base needs her now', next: 'END', set: 'kheb_decline' }
        ],
        end: false
      },
      {
        id: 'n5', speaker: 'Dr. Samantha Carter', role: 'Wissenschaftliche Offizierin',
        text: 'Ich habe den Rat als Frequenz notiert, nicht als Wort. Wenn wir ihn einmal verstehen, brauchen wir keine Hüterin mehr — nur ein gutes Ohr.',
        textEn: 'I logged the council as a frequency, not a word. Once we understand it, we will need no guardian — only a good ear.',
        choices: [
          { id: 'n5-a', text: 'Frequenz ins Archiv aufnehmen', textEn: 'Add the frequency to the archive', next: 'END', set: 'kheb_archive' },
          { id: 'n5-b', text: 'Erst prüfen, dann archivieren', textEn: 'Verify first, then archive', next: 'END', set: 'kheb_verify' }
        ],
        end: false
      }
    ],
    startNode: 'n1'
  }
};
// ---------- v0.50 Helfer: Bedingungen, Mission-Mapping, Validator ----------

// Mapping Mission → Branching-Dialog (Kurations-Entscheidung, v0.50-Pass):
//   1-7 (Thors Hammer/Cimmeria) · 2-1 (Netz/instabile Adresse) · 3-2 (Sara-Rettung) · 3-3 (Die Schlange/Verhör)
const DIALOGUE_MAP = {
  '1-7': 'cimmeria-hammer',
  '2-1': 'chevron-9',
  '3-2': 'sara-rescue',
  '3-3': 'goauld-interrogation',
  'patrol_kheb': 'kheb-guardian'
};

function getScene(id) {
  if (id === null || id === undefined || typeof id !== 'string') return null;
  return SCENES[id] || null;
}

function sceneForMission(missionId) {
  const sid = DIALOGUE_MAP[missionId];
  return sid ? (SCENES[sid] || null) : null;
}

// Condition-Syntax: undefined/null → immer wahr; 'flag:x' → Flag gesetzt; 'flag:!x' → Flag NICHT gesetzt.
function evalCondition(cond, flags) {
  if (cond === undefined || cond === null) return true;
  const f = flags || {};
  const m = /^flag:(!)?([A-Za-z0-9_]+)$/.exec(String(cond));
  if (!m) return true;
  return m[1] ? !f[m[2]] : !!f[m[2]];
}

function validate() {
  const errors = [];
  const sceneIds = Object.keys(SCENES);
  for (const sid of sceneIds) {
    const scene = SCENES[sid];
    if (!scene.id || scene.id !== sid) errors.push(sid + ': id mismatch');
    if (!scene.title) errors.push(sid + ': missing title');
    if (!scene.titleEn) errors.push(sid + ': missing titleEn');
    if (!scene.planet) errors.push(sid + ': missing planet');
    if (!scene.startNode) errors.push(sid + ': missing startNode');
    if (!Array.isArray(scene.characters) || scene.characters.length < 2) errors.push(sid + ': need >= 2 characters');
    if (!Array.isArray(scene.nodes) || scene.nodes.length < 5) errors.push(sid + ': need >= 5 nodes');

    // Pass 1: alle Node-IDs sammeln, damit Vorwärts-Referenzen in den Choices nicht
    // fälschlich als „dangling" gelten (ordnungsabhängiger False-Positive des Kandidaten).
    const nodeIds = {};
    for (const n0 of (scene.nodes || [])) {
      if (!n0 || !n0.id) continue;
      if (nodeIds[n0.id]) errors.push(sid + ': duplicate node id ' + n0.id);
      nodeIds[n0.id] = true;
    }
    const choiceIds = {};
    const speakerSet = {};
    let hasCondition = false;

    // Pass 2: Knoten & Choices prüfen
    for (const node of (scene.nodes || [])) {
      if (!node.id) { errors.push(sid + ': node without id'); continue; }
      if (!node.speaker) errors.push(sid + ' node ' + node.id + ': missing speaker');
      else speakerSet[node.speaker] = true;
      if (!node.role) errors.push(sid + ' node ' + node.id + ': missing role');
      if (!node.text) errors.push(sid + ' node ' + node.id + ': missing text');
      if (!node.textEn) errors.push(sid + ' node ' + node.id + ': missing textEn');
      if (node.text === node.textEn) errors.push(sid + ' node ' + node.id + ': text === textEn');
      // v0.50: Sprach-Lecks (CJK) in allen Textfeldern
      const cjk = /[\u3040-\u30ff\u4e00-\u9fff]/;
      for (const fld of ['text', 'textEn']) {
        if (node[fld] && cjk.test(node[fld])) errors.push(sid + ' node ' + node.id + ': CJK leak in ' + fld);
      }
      if (typeof node.end !== 'boolean') errors.push(sid + ' node ' + node.id + ': end must be boolean');
      // v0.50 Bridge-Regel: jeder Knoten ist eine echte Entscheidung (2+ Choices)
      if (!Array.isArray(node.choices) || node.choices.length < 2) {
        errors.push(sid + ' node ' + node.id + ': needs >= 2 choices (bridge rule)');
      }
      for (const choice of (node.choices || [])) {
        if (!choice.id) errors.push(sid + ' node ' + node.id + ': choice without id');
        else {
          if (choiceIds[choice.id]) errors.push(sid + ': duplicate choice id ' + choice.id);
          choiceIds[choice.id] = true;
        }
        if (!choice.text) errors.push(sid + ' node ' + node.id + ': choice missing text');
        if (!choice.textEn) errors.push(sid + ' node ' + node.id + ': choice missing textEn');
        if (!choice.next) errors.push(sid + ' node ' + node.id + ': choice missing next');
        else if (choice.next !== 'END' && !nodeIds[choice.next]) errors.push(sid + ' node ' + node.id + ': dangling next ' + choice.next + ' (forward refs ok if defined later)');
        if (choice.condition !== undefined && choice.condition !== null) hasCondition = true;
        for (const fld of ['text', 'textEn']) {
          if (choice[fld] && cjk.test(choice[fld])) errors.push(sid + ' node ' + node.id + ': CJK leak in choice ' + fld);
        }
      }
    }
    if (Object.keys(speakerSet).length < 2) errors.push(sid + ': need >= 2 distinct speakers');
    if (!hasCondition) errors.push(sid + ': need >= 1 choice with condition');

    // v0.50: BFS-Erreichbarkeit (Vereinigung über alle Choices, inkl. konditionierter Kanten)
    const seen = new Set();
    const queue = [scene.startNode];
    let sawEnd = false;
    while (queue.length) {
      const nid = queue.shift();
      if (nid === 'END') { sawEnd = true; continue; }
      if (seen.has(nid)) continue;
      seen.add(nid);
      const node = (scene.nodes || []).find(n => n.id === nid);
      if (!node) { errors.push(sid + ': BFS hit unknown node ' + nid); continue; }
      for (const c of (node.choices || [])) if (c.next) queue.push(c.next);
    }
    for (const nid of Object.keys(nodeIds)) if (!seen.has(nid)) errors.push(sid + ': node ' + nid + ' unreachable from startNode');
    if (!sawEnd) errors.push(sid + ': no END reachable');
  }
  return { ok: errors.length === 0, errors: errors };
}

const SGC_DIALOGUE_TREES = {
  SCENES: SCENES,
  DIALOGUE_MAP: DIALOGUE_MAP,
  getScene: getScene,
  sceneForMission: sceneForMission,
  evalCondition: evalCondition,
  validate: validate
};

if (typeof globalThis !== 'undefined') globalThis.SGC_DIALOGUE_TREES = SGC_DIALOGUE_TREES;
if (typeof globalThis !== 'undefined') {
  globalThis.SCENES = SCENES;
  globalThis.DIALOGUE_MAP = DIALOGUE_MAP;
  globalThis.getScene = getScene;
  globalThis.sceneForMission = sceneForMission;
  globalThis.evalDialogueCondition = evalCondition;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SGC_DIALOGUE_TREES;
}