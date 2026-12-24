/* =====================================================================
   SGC Command · content/scientists.js (Nacht-Pass N7a)
   Kanon-behaftete Wissenschaftler-NPCs mit Quirks & Raumszenen
   (Recherche: wiederkehrendes SGC/Atlantis-Personal der Serie —
   McKay, Zelenka, Lam, Beckett, Beale, Wallace).
   Texte de/en; UI-Rahmen 9-sprachig.
   ===================================================================== */
const SCIENTISTS = [
  {
    id: 'mckay', name: 'Dr. Rodney McKay', role: 'Astrophysiker', roleEn: 'Astrophysicist', room: 'lab',
    quirk: 'Hat immer einen Plan — und führt ihn aus, ohne zu fragen. („Es ist ein bekanntes Faktum…")',
    quirkEn: 'Always has a plan — and executes it without asking. ("It is a known fact…")',
    lines: [
      { t: 'Es ist ein bekanntes Faktum: Wenn ich das Gate neu kalibriere, hält es exakt eine Stunde.', tEn: 'It is a known fact: when I recalibrate the gate, it holds for exactly one hour.' },
      { t: 'Zelenka, hör auf zu schrauben und sag mir, ob die Spule hält oder nicht!', tEn: 'Zelenka, stop twisting wires and tell me whether the coil holds or not!' },
      { t: 'Nein, ich bin nicht eitel. Ich habe nur noch nie einen schlechten Tag in einem raumtauglichen Anzug verbracht.', tEn: 'No, I am not vain. I have simply never had a bad day in a spaceworthy jacket.' }
    ]
  },
  {
    id: 'zelenka', name: 'Dr. Radek Zelenka', role: 'Technik-Genie', roleEn: 'Tech Genius', room: 'lab',
    quirk: 'Baut Apparate, die keiner versteht — und die trotzdem funktionieren.',
    quirkEn: 'Builds devices nobody understands — and they work anyway.',
    lines: [
      { t: 'Ich habe etwas gebaut. Es sieht falsch aus. Es funktioniert. Bitte keine Fragen.', tEn: 'I have built something. It looks wrong. It works. Please no questions.' },
      { t: 'In Prag gab es dafür ein Gesetz. Hier habe ich mir eines ausgedacht.', tEn: 'In Prague there was a law about this. Here I have invented one.' },
      { t: 'McKay hat wieder gerufen. Ich habe nicht gehört. Ich bin weg.', tEn: 'McKay called again. I did not hear. I am gone.' }
    ]
  },
  {
    id: 'lam', name: 'Dr. Carolyn Lam', role: 'Astrophysik & Biologie', roleEn: 'Astrophysics & Biology', room: 'lab',
    quirk: 'Sieht immer zuerst die biologische Seite — und die mathematische.',
    quirkEn: 'Sees the biological side first — and the mathematical one.',
    lines: [
      { t: 'Die Naquadah-Spuren im Boden sind nicht natürlich — oder? Genau das werde ich prüfen.', tEn: 'The naquadah traces in the soil are not natural — or? That is exactly what I will check.' },
      { t: 'Carter hat erlaubt, dass ich zwei Tage im Labor bleibe. Ich sage es niemandem, aber: zwei.', tEn: 'Carter allowed me two days in the lab. I tell no one, but: two.' },
      { t: 'Wenn das Leben hier existiert, dann will ich es verstehen — nicht einsammeln.', tEn: 'If life exists here, I want to understand it — not collect it.' }
    ]
  },
  {
    id: 'beckett', name: 'Dr. Carson Beckett', role: 'Medizin & Biologie', roleEn: 'Medicine & Biology', room: 'medbay',
    quirk: 'Ruhig, Prinzipientreu, und immer mit der richtigen Salbe.',
    quirkEn: 'Calm, principled, and always with the right salve.',
    lines: [
      { t: 'Bringen Sie ihn herein, bevor er wieder läuft — Verletzungen mit Stabwaffen verhandeln nicht.', tEn: 'Bring him in before he walks again — staff-weapon injuries do not negotiate.' },
      { t: 'Ich studiere die Tretonin-Wirkung. Für die Truppe. Noch nicht für den Druck.', tEn: 'I am studying the tretonin effect. For the troops. Not for print yet.' },
      { t: 'Ein guter Arzt hört zu. Ein besserer Arzt misst zweimal.', tEn: 'A good doctor listens. A better one measures twice.' }
    ]
  },
  {
    id: 'beale', name: 'Dr. Beale', role: 'Biologie', roleEn: 'Biology', room: 'medbay',
    quirk: 'Der alte Hase: kennt jede Seuche und jedes Gegenmittel auswendig.',
    quirkEn: 'The old hand: knows every plague and every antidote by heart.',
    lines: [
      { t: 'Ich habe Epidemien auf drei Welten gesehen. Diese hier wird keine Ausnahme sein — aber sie wird klein bleiben.', tEn: 'I have seen epidemics on three worlds. This one will be no exception — but it will stay small.' },
      { t: 'Fraiser hat die Culturen übernommen. Ich bewache das Mikroskop.', tEn: 'Fraiser took over the cultures. I guard the microscope.' },
      { t: 'Ein Ausbruch endscheidet sich in den ersten zwölf Stunden — oder in den ersten zwölf Kaffee.', tEn: 'An outbreak is decided in the first twelve hours — or the first twelve coffees.' }
    ]
  },
  {
    id: 'wallace', name: 'Eli Wallace', role: 'IT & Systeme', roleEn: 'IT & Systems', room: 'workshop',
    quirk: 'Kennt jedes Terminal der Basis — und die Abkürzungen dazu.',
    quirkEn: 'Knows every terminal in the base — and the shortcuts.',
    lines: [
      { t: 'Ich habe das Basis-Netzwerk umgebaut, damit Sonden schneller Daten senden. Oh — Tippfehler, sorry.', tEn: 'I rebuilt the base network so probes send data faster. Oh — typo, sorry.' },
      { t: 'Wenn ein Terminal spinnt: erst neu starten, dann fluchen, dann neu starten.', tEn: 'When a terminal glitches: restart first, swear second, restart again.' },
      { t: 'Ich bin erst hier gelandet und schon brennt etwas. Normal, oder?', tEn: 'I have just landed and something is already burning. Normal, right?' }
    ]
  }
];

if (typeof module !== 'undefined' && module.exports) { module.exports = { SCIENTISTS }; }