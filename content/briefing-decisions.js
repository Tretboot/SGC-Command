/* =====================================================================
   SGC Command · content/briefing-decisions.js (v0.61 / S6)
   Kommandeur-Entscheidungen zwischen den Einsätzen (Intermezzi im
   Wing-Commander-Stil): jede Wahl wirkt auf Ressourcen/Moral/Forschung.
   Zweisprachig (de/en); einmal pro Entscheidung sichtbar (S.decSeen).
   ===================================================================== */
const BRIEFING_DECISIONS = [
  { id: 'bd-tokra', tit: 'Tok\'ra-Relais', titEn: 'Tok\'ra Relay',
    intro: 'Die Tok\'ra bieten einen verschlüsselten Relais-Kanal an — gegen Zugang zu ihren Aliens-Netzen. Carter warnt: „Sie sind Verbündete, aber ihre Geheimniskrämerei ist anstrengend."', introEn: 'The Tok\'ra offer an encrypted relay channel — in exchange for access to their alien networks. Carter warns: "They are allies, but their secrecy is exhausting."',
    choices: [
      { l: 'Relais anmieten (−20 Tech, +15 RP)', lEn: 'Rent relay (−20 tech, +15 RP)', fx: { tech: -20, rp: 15 }, res: 'Der Kanal flüstert Adressen — die Forschung läuft warm.', resEn: 'The channel whispers addresses — research runs warm.' },
      { l: 'Höflich ablehnen', lEn: 'Politely decline', fx: {}, res: 'Zurück zum Standard-Deck — keine Abhängigkeiten.', resEn: 'Back to the standard deck — no dependencies.' } ] },
  { id: 'bd-urlaub', tit: 'Urlaub oder Extra-Schicht?', titEn: 'Leave or Extra Shift?',
    intro: 'Die Truppe ist müde. Ein Wochenende Heimatanflug oder eine Extra-Schicht für den Nachschub?', introEn: 'The troops are tired. A weekend flight home, or an extra shift for the supply pile?',
    choices: [
      { l: 'Urlaub genehmigen (−10 Nahrung, +10 Moral)', lEn: 'Approve leave (−10 food, +10 morale)', fx: { food: -10, morale: 10 }, res: 'Frische Gesichter zurück im Berg — die Moral steigt sichtbar.', resEn: 'Fresh faces back in the mountain — morale visibly climbs.' },
      { l: 'Extra-Schicht anordnen (+25 Erz, −6 Moral)', lEn: 'Order extra shift (+25 ore, −6 morale)', fx: { ore: 25, morale: -6 }, res: 'Der Nachschub wächst, die Blicke werden müde.', resEn: 'The supply pile grows, the eyes grow tired.' } ] },
  { id: 'bd-ntec', tit: 'NTEC-Audit', titEn: 'NTEC Audit',
    intro: 'Der NID-Senat will „Transparenz“: Auditoren sollen das Level-19-Labor betreten dürfen. Carter ist außer sich: „Die wissen nicht einmal, wie man einen Schraubenzieher hält — aber sie wollen unsere Forschung bewerten!"', introEn: 'The NID senate wants "transparency": auditors may enter the Level-19 lab. Carter is livid: "They don\'t even know how to hold a screwdriver — but they want to evaluate our research!"',
    choices: [
      { l: 'Kooperieren (−6 Moral, +10 Integrität)', lEn: 'Cooperate (−6 morale, +10 integrity)', fx: { morale: -6 }, res: 'Die Auditorien stapeln Formulare — dafür läuft die Bewilligung rund.', resEn: 'Auditors stack paperwork — but the budget keeps flowing.' },
      { l: 'Abwiegeln (−10 RP, +4 Moral)', lEn: 'Stall them (−10 RP, +4 morale)', fx: { rp: -10, morale: 4 }, res: 'Kein Fremder im Labor — die Truppe atmet auf.', resEn: 'No strangers in the lab — the troops breathe easy.' } ] },
  { id: 'bd-fund', tit: 'Fremdes Artefakt im Sand', titEn: 'Alien Artifact in the Sand',
    intro: 'Ein SG-Trupp birgt ein pulsierendes Reliquienteil — es antwortet auf Naquadah.', introEn: 'An SG team recovers a pulsing relic fragment — it answers to naquadah.',
    choices: [
      { l: 'McKay überlassen (+20 RP)', lEn: 'Hand to McKay (+20 RP)', fx: { rp: 20 }, res: 'McKay brummt drei Tage — dann steht eine neue Theorie im Regal.', resEn: 'McKay hums for three days — then a new theory hits the shelf.' },
      { l: 'Sicheres Lager (+10 Erz, +5 Tech)', lEn: 'Secure storage (+10 ore, +5 tech)', fx: { ore: 10, tech: 5 }, res: 'Verschlossen im Tresor — ein Problem weniger, ein Rätsel mehr.', resEn: 'Locked in the vault — one problem less, one riddle more.' } ] },
  // ===== V061-DEC2 =====
  { id: 'bd-pilot', tit: 'Abgestürzter Pilot', titEn: 'Downed Pilot',
    intro: 'Sensorik meldet einen Schleuder-Sitz in feindlichem Gebiet — lebende Signale.', introEn: 'Sensors report an ejection seat in hostile territory — living signals.',
    choices: [
      { l: 'Bergen (+10 Moral, −10 Nahrung)', lEn: 'Recover him (+10 morale, −10 food)', fx: { morale: 10, food: -10 }, res: 'Der Pilot kehrt zurück — die Truppe nennt ihn „unser Engel“.', resEn: 'The pilot comes home — the troops call him "our angel".' },
      { l: 'Nur melden (+10 RP, −5 Moral)', lEn: 'Report only (+10 RP, −5 morale)', fx: { rp: 10, morale: -5 }, res: 'Die Akte wächst, die Gewissen auch — leise.', resEn: 'The file grows, the conscience too — quietly.' } ] },
  { id: 'bd-lucian', tit: 'Lucian-Handelsangebot', titEn: 'Lucian Trade Offer',
    intro: 'Die Lucian-Allianz bietet Naquadah-Erz an — Bezahlung in „Gefallen“.', introEn: 'The Lucian Alliance offers naquadah ore — payment in "favors".',
    choices: [
      { l: 'Annehmen (+40 Erz, −6 Moral)', lEn: 'Accept (+40 ore, −6 morale)', fx: { ore: 40, morale: -6 }, res: 'Der Schacht füllt sich; niemand fragt nach dem Kleingedruckten.', resEn: 'The shaft fills; nobody reads the fine print.' },
      { l: 'Ablehnen (+4 Moral)', lEn: 'Refuse (+4 morale)', fx: { morale: 4 }, res: 'Sauberere Hände, leerere Kassen — aber ruhige Nächte.', resEn: 'Cleaner hands, emptier coffers — but quieter nights.' } ] },
  { id: 'bd-tretonin', tit: 'Tretonin-Knappheit', titEn: 'Tretonin Shortage',
    intro: 'Die Tok\'ra-Lieferung reicht nicht für alle Verletzten — die Fraiser setzt die Rationierung fest.', introEn: 'The Tok\'ra supply won\'t cover all wounded — Dr. Fraiser sets the rationing.',
    choices: [
      { l: 'Rationieren (+10 Medizin, −6 Moral)', lEn: 'Ration (+10 medicine, −6 morale)', fx: { medicine: 10, morale: -6 }, res: 'Gerechte Dosen, unfaire Gesichter.', resEn: 'Fair doses, unfair faces.' },
      { l: 'Alle versorgen (−10 Medizin, +8 Moral)', lEn: 'Treat everyone (−10 medicine, +8 morale)', fx: { medicine: -10, morale: 8 }, res: 'Kein Bett bleibt leer — und niemand wird gezählt.', resEn: 'No bed stays empty — and nobody is counted.' } ] },
  { id: 'bd-presse', tit: 'Pressetermin', titEn: 'Press Day',
    intro: 'Eine Doku-Crew will Cheyenne zeigen — „zur Motivation der Truppe“. Carter will die Kameras lieber in einem Naquadah-Schmelzer sehen. Oder?', introEn: 'A documentary crew wants to film Cheyenne — "to motivate the troops". Carter would rather see the cameras in a naquadah smelter. Or?',
    choices: [
      { l: 'Rednerunde erlauben (+6 Moral, −5 Integrität)', lEn: 'Allow the interview (+6 morale, −5 integrity)', fx: { morale: 6 }, res: 'Die Truppe posiert — und plappert ein bisschen.', resEn: 'The troops pose — and leak a little.' },
      { l: 'Kamera abweisen (−3 Moral, +5 Integrität)', lEn: 'Turn cameras away (−3 morale, +5 integrity)', fx: { morale: -3 }, res: 'Keine Bilder, keine Fragen — der Berg bleibt ein Berg.', resEn: 'No images, no questions — the mountain stays a mountain.' } ] },
  // ===== V061-DEC3 (N15) =====
  { id: 'bd-asyl', tit: 'Die flüchtende Tok\'ra', titEn: 'The Fugitive Tok\'ra',
    intro: 'Eine verletzte Tok\'ra klopft an: Der Berg sei „groß genug", und ein Goa\'uld-Jäger wäre schnell hinter ihr her. Hammond seufzt bereits.', introEn: 'A wounded Tok\'ra knocks: the mountain is "big enough", and a Goa\'uld hunter would be on her trail soon. Hammond is already sighing.',
    choices: [
      { l: 'Verstecken (+8 Moral, −10 Medizin)', lEn: 'Hide her (+8 morale, −10 medicine)', fx: { morale: 8, medicine: -10 }, res: 'Fraiser pflegt sie im Verborgenen; die Truppe nennt sie „unser geheimes Ratsmitglied".', resEn: 'Fraiser tends her in secret; the troops call her "our councilor in hiding".' },
      { l: 'An den Kontakt vermitteln (+10 RP, −4 Moral)', lEn: 'Pass to the liaison (+10 RP, −4 morale)', fx: { rp: 10, morale: -4 }, res: 'Professionell und sauber — die Truppe fragt nicht nach den Details.', resEn: 'Professional and clean — the troops don\'t ask for details.' } ] },
  { id: 'bd-prototyp', tit: 'Der Antik-Prototyp', titEn: 'The Ancient Prototype',
    intro: 'Carter will den antiken Prototypen am Reaktor testen — „nur kurz, unter Aufsicht". McKay erklärt bereits, warum das eine schlechte Idee ist.', introEn: 'Carter wants to test the Ancient prototype on the reactor — "briefly, under supervision". McKay is already explaining why that\'s a bad idea.',
    choices: [
      { l: 'Test freigeben (+25 RP, −6 Moral)', lEn: 'Approve the test (+25 RP, −6 morale)', fx: { rp: 25, morale: -6 }, res: 'Der Reaktor singt eine Tonart, die es nicht gibt. Die Daten sind golden — die Ohren der Crew weniger.', resEn: 'The reactor sings a note that doesn\'t exist. The data is golden — the crew\'s ears less so.' },
      { l: 'Zur Seite legen (+5 Tech, +4 Moral)', lEn: 'Shelve it (+5 tech, +4 morale)', fx: { tech: 5, morale: 4 }, res: 'Der Prototyp bleibt im Tresor — Carter nickt widerwillig, McKay feiert leise.', resEn: 'The prototype stays in the vault — Carter nods reluctantly, McKay celebrates quietly.' } ] },
  // ===== V062-N19 =====
  { id: 'bd-urgo', tit: 'Der drängende Verbündete', titEn: 'The Urgent Ally',
    intro: 'Ein Verbündeter besteht auf einem Präventivschlag gegen eine naquadah-tragende Welt: „Jedes Zögern kostet Welten.“ Carter hält ihn für ehrlich — Hammond für riskant.', introEn: 'An ally insists on a preemptive strike against a naquadah-bearing world: "Every moment of hesitation costs worlds." Carter thinks he is honest — Hammond thinks it is risky.',
    choices: [
      { l: 'Zurückhalten (+12 RP, −4 Moral)', lEn: 'Hold them back (+12 RP, −4 morale)', fx: { rp: 12, morale: -4 }, res: 'Die Welt bleibt unangetastet — die Moral diskutiert lange darüber, ob das klug war.', resEn: 'The world stays untouched — morale debates at length whether that was wise.' },
      { l: 'Schlag vorschlagen (+20 Erz, −8 Moral)', lEn: 'Propose the strike (+20 ore, −8 morale)', fx: { ore: 20, morale: -8 }, res: 'Die Erzeure sind gut; die Fragen bleiben laut.', resEn: 'The ore is good; the questions stay loud.' } ] },
  { id: 'bd-babel', tit: 'Leck im Labor', titEn: 'Leak in the Lab',
    intro: 'Eine Laborprobe ist ausgeartet: Sie hat sich eingewöhnt — und schottet sich ab. Zelenka mag sie nicht, Carter liebt sie schon.', introEn: 'A lab sample has gone haywire: it has settled in — and is shielding itself. Zelenka dislikes it, Carter already loves it.',
    choices: [
      { l: 'Quarantäne strikt (+8 Tech, −4 Moral)', lEn: 'Strict quarantine (+8 tech, −4 morale)', fx: { tech: 8, morale: -4 }, res: 'Die Probe kalibriert sich zurück. Carter seufzt — respektiert aber die Regel.', resEn: 'The sample calms down. Carter sighs — but respects the rule.' },
      { l: 'Beobachten lassen (+15 RP, −3 Moral)', lEn: 'Let it observe (+15 RP, −3 morale)', fx: { rp: 15, morale: -3 }, res: 'Sie lernt schneller, als wir dachten. Nicht ganz comfortable.', resEn: 'It learns faster than we thought. Not entirely comfortable.' } ] },
];
if (typeof globalThis !== 'undefined') globalThis.BRIEFING_DECISIONS = BRIEFING_DECISIONS;
if (typeof window !== 'undefined') window.BRIEFING_DECISIONS = BRIEFING_DECISIONS;