# 📋 QUEST-ENGINE-SPEC – SGC COMMAND v2

**Status:** ✅ **Implementiert** – Quest-Kern seit v0.43 vollständig in `game/engine.js`; Questketten (`requires`/`nextQuestId`), Konsistenz-Guards & der Ronon-Dossier-Hook seit v0.46.
**Zweck:** Die Dossier-Quest-Hooks auslösbar machen – heute **24 Quests** (benannte Figuren + Serien-Arcs) in `content/quests.js`.
**Priorität:** 🟢 Erledigt (Ausbau: Phase 6.5 – Entscheidungen/Konsequenzen & zweisprachige Quest-Texte)

---

## 0. IST-Stand (v0.46) – So ist die Engine wirklich implementiert

> Die Abschnitte 1–7 unten sind die ursprüngliche **Design-Spezifikation** (historisch, u. a. mit
> `mission.questId`-Schema und separatem Quest-Container). Die produktive Umsetzung weicht an
> folgenden Stellen ab – dieser Abschnitt ist die maßgebliche Quelle.

### 0.1 Datenmodell

- **Content:** `content/quests.js` → `const QUESTS=[…]` (24 Einträge), Backtick-Strings, geladen **vor** `engine.js` (Script-Reihenfolge in `game/index.html`, Cache-Bust `?v=`).
- **Schema:** `{id, charId, char, chapter, title, intro, goal, steps[], reward, fail, epilogue, missionId}` + optional **`requires`** (Vorgänger-Quest-ID), **`nextQuestId`** (Folge-Quest-ID), **`unlockTrack`** (Soundtrack-Freischaltung).
- **Laufzeit-State:** globale Spielstand-Properties `S.quests` (Array an Kopien der Templates + `stepIndex`/`status`) – **kein** separater Quest-State-Container.
- **Persistenz:** `save()` serialisiert das gesamte `S` (inkl. `S.quests`) in localStorage – ein eigenes `serializeQuests`/`restoreQuests` (wie im Benchmark-Kandidaten) ist daher **bewusst nicht übernommen**.

### 0.2 Engine-Funktionen (`game/engine.js`, Abschnitt „Quest-Engine")

| Funktion | Verhalten |
|---|---|
| `activeQuests()` | aktive Quests aus `S.quests` |
| `questById(id)` | Template-Lookup in `QUESTS` (neu, v0.46) |
| `activateQuestTemplate(q)` | Kopie nach `S.quests` + Notiz/Rlog (neu, v0.46 – DRY) |
| `checkQuests()` | Aktiviert Quests bei `S.chapter >= q.chapter`, Char rekrutiert & lebt, **und** (neu, v0.46) `requires`-Vorgänger `done`; Aufruf: `endDay()` + Kapitel-Wechsel |
| `advanceQuests(missionId)` | Sieg über `q.missionId === missionId` → `done` + Epilog/Reward-Notiz + `unlockTrack`-Sonderfälle (q-asgard/q-atlantis bzw. generisches `q.unlockTrack`); **neu, v0.46:** `nextQuestId` startet die Folge-Quest sofort, sofern ihre Gates erfüllt sind |
| `failQuests()` | Char tot → `failed` + Fail-Text (nach jedem Kampfschluss, `combat.js`) |

### 0.3 Trigger-Punkte (real)

1. `combat.js` `applyCombatResult()`: `failQuests()` + `advanceQuests(m.id)` nach jeder Mission.
2. `engine.js` `endDay()` sowie Kapitel-Fortschritt: `checkQuests()`.

### 0.4 Questketten (v0.46 – Muster aus dem Suite-v2-M1-Kandidaten „Qwen4-35B-A3B MTP3", 19/20)

- **Beispiel:** `q-tealc` (Chulak) → `nextQuestId: q-ryac`; `q-ryac` → `requires: q-tealc`.
- **Semantik:** `requires` blockiert die normale Aktivierung (auch in `checkQuests`), bis der Vorgänger `done` ist. Beim Abschluss eines Vorgängers mit `nextQuestId` wird die Folge-Quest sofort aktiviert, wenn Kapitel/Char-Gates erfüllt sind; andernfalls springt sie beim nächsten `checkQuests()`-Aufruf – **kein Soft-Lock**, weil `requires` dann erfüllt ist.
- **Herkunft & Prüfung:** Das Muster stammt aus dem Benchmark-Kandidaten `quest-engine.js` (M1, 19/20 Checks, Run `20261223-152537`). Der Kandidat selbst wurde **nicht** übernommen: seine `charId`-Indizes weichen vom Projekt-POOL ab (Carter=3/Teal'c=4 statt 1/3) und zwei Quests kollidierten inhaltlich mit bestehenden (`q-apophis`, `q-cimmeria-hammer`). Die Konsistenz-Guards in `test-browser.js` (v0.46) verhindern solche Drift künftig automatisch. Details: `references/BENCHMARK-LOG.md`.

### 0.5 UI

- **Quest-Panel** im Roster-Tab (`game/ui.js`): Titel, Charakter, Kapitel, Status-Farbe, Intro/Epilog/Fail.
- **Dossier-Modal** (`showDossier`, `game/ui.js`): Personalakte mit Biografie/Feldmerkmal/Verwandten-Hooks (v0.46: i18n-Schlüssel + EN-Fallback für die übrigen 7 Sprachen).

### 0.6 Abnahme (aktuell, v0.46)

- [x] Quest startet beim richtigen Kapitel + nur bei rekrutiertem, lebendem Char (`checkQuests`)
- [x] Abschluss über `missionId` (Reward+Epilog-Notizen), Fehlschlag bei Char-Tod (`failQuests`)
- [x] Questketten `requires`/`nextQuestId` (v0.46) + Soundtrack-Freischaltung (`unlockTrack`)
- [x] Quest-Panel im Roster-Tab, Dossier-Modal mit Quest-Hooks
- [x] Spielstand-Persistenz über `save()`/`load()` (gesamtes `S`, inkl. `S.quests`)
- [x] `node test-browser.js` grün – inkl. v0.46-Guards: POOL-Konsistenz (charId↔name), missionId-Existenz (toter Content), Ketten-Laufzeitverhalten, `q-ronan`
- [x] Alle 24 Quest-`charId` zeigen auf den passenden POOL-Eintrag; jede `missionId` existiert in `CHAPTERS`

### 0.7 Offene Ausbaupunkte (Phase 6.5) — ✅ erledigt in v0.50

- [x] Zweisprachige Quest-Texte: alle 24 Quests tragen `titleEn/introEn/goalEn/epilogueEn/failEn`; UI-Helfer `qT(obj, field)` (`game/engine.js`) wählt je nach `I18N.lang` das passende Feld (Fallback DE); Quest-Panel rendert über `qT`.
- [x] Entscheidungen & Konsequenzen: `q.decision = {prompt, promptEn, choices:[{label, labelEn, outcome, outcomeEn, effect:{ore,tech,rp,morale,flag}}]}` + `resolveQuestDecision(qid, idx)` (`game/engine.js`); Buttons im Quest-Panel, ✔-Quittung, Log-Eintrag; Flags landen in `S.dlgFlags` und steuern auch die Branching-Dialog-Conditions (`content/dialogue-trees.js`).
- [x] UI-Hinweis auf offene Ketten: Quest-Panel zeigt „→ Nächste Quest: …" via `game.dyn.quest.chain_next` (9 Sprachen).
- [x] Branching-Dialoge im Briefing-Flow (D1-Kandidat, v0.50): `content/dialogue-trees.js` (4 Szenen, 25 Knoten, Bridge-Regel 2+ Choices, Conditions in allen 4 Szenen, CJK-frei) + `showDialogueModal/dlgChoose/dlgSkip` (`game/ui.js`) + `launchMission`-Hook über `DIALOGUE_MAP`.

---

## 1. Das Problem

Die 39 Charaktere haben Personalakten (DOSSIERS) mit Quest-Hooks:
- 15 handgeschriebene (z.B. "Sarah wird entführt (Kap. 3)")
- 24 generierte (z.B. "Braucht dringend Medizin (Kap. 1)")

Diese Hooks sind **tote Daten** – sie stehen in den Akten, aber das Spiel kann sie nicht auslösen. Die Quest-Engine macht sie zum Spielfluss.

---

## 2. Architektur

### 2.1 Save-State

```js
// In newGame() (engine.js):
S.quests = [];  // aktive Quests

// Schema pro Quest:
{
  id: 'q-onell',           // eindeutige ID
  charId: 0,               // POOL-Index des Chars
  char: "Jack O'Neill",    // Name (für UI)
  chapter: 3,              // ab welchem Kapitel aktiv
  title: 'Die Tochter',    // Anzeigetitel
  intro: '...',            // 2-3 Sätze, was passiert
  goal: '...',             // 1 Satz: was das Team tun muss
  steps: ['...', '...'],   // Schritte (werden frei geschaltet)
  stepIndex: 0,            // aktueller Schritt
  reward: '...',           // was man bekommt
  fail: '...',             // was bei Fehlschlag passiert
  epilogue: '...',         // 2-3 Sätze, wie es ausgeht
  status: 'active'         // 'active' | 'done' | 'failed'
}
```

### 2.2 Content-Datei

`content/quests.js` (von Lead Story Writer):
```js
'use strict';
const QUESTS = [
  {
    id: 'q-onell',
    charId: 0,
    char: "Jack O'Neill",
    chapter: 3,
    title: 'Die Tochter',
    intro: '...',
    goal: '...',
    steps: ['...', '...', '...'],
    reward: '...',
    fail: '...',
    epilogue: '...'
  },
  // ... 14 weitere
];
```

**Script-Reihenfolge:** `content/quests.js` nach `engine.js` (braucht POOL-Indizes).

### 2.3 Trigger-Punkte

```js
// 1. applyCombatResult() (combat.js) – nach jeder Mission:
function checkQuests() {
  QUESTS.forEach(q => {
    if (S.quests.some(s => s.id === q.id)) return; // schon aktiv
    if (S.chapter < q.chapter) return;             // noch zu früh
    const m = S.roster[q.charId];
    if (!m || !m.recruited) return;                // Char nicht rekrutiert
    if (m.dead) return;                            // Char tot
    // Quest wird aktiv:
    S.quests.push({...q, stepIndex: 0, status: 'active'});
    note(`📋 Neue Quest: ${q.title} (${q.char})`);
  });
}

// 2. endDay() (engine.js) – nach jedem Basis-Tag:
// Gleicher Check wie oben (für Quests, die nicht an Missionen hängen)

// 3. Kapitel-Wechsel (engine.js):
// S.chapter++ → checkQuests()
```

### 2.4 Steps schalten

```js
// In applyCombatResult() (combat.js):
function advanceQuests(mission) {
  S.quests.forEach(q => {
    if (q.status !== 'active') return;
    // Mission hat questId?
    if (mission.questId === q.id) {
      q.stepIndex++;
      if (q.stepIndex >= q.steps.length) {
        q.status = 'done';
        note(`✔ Quest abgeschlossen: ${q.title}`);
        note(`   ${q.epilogue}`);
        // Reward:
        if (q.reward) note(`   🎁 ${q.reward}`);
      } else {
        note(`📋 ${q.title}: Schritt ${q.stepIndex+1}/${q.steps.length}`);
      }
    }
  });
}
```

### 2.5 Fehlschlag

```js
// In applyCombatResult() (combat.js):
function failQuests() {
  S.quests.forEach(q => {
    if (q.status !== 'active') return;
    const m = S.roster[q.charId];
    if (m.dead) {
      q.status = 'failed';
      note(`💀 Quest gescheitert: ${q.title}`);
      note(`   ${q.fail}`);
    }
  });
}
```

---

## 3. UI

### 3.1 Quest-Panel (Roster-Tab)

```html
<h3>📋 Aktive Quests</h3>
<div class="item">
  <b>Die Tochter</b> <small>Jack O'Neill · Kap. 3</small>
  <div>📌 Schritt 2/3: Sarah finden</div>
  <div class="bars">📊 ${bar(q.stepIndex/q.steps.length*100, '#4fc3f7')}</div>
</div>
```

### 3.2 Dossier-Modal (erweitert)

Im bestehenden `showDossier()` (ui.js):
- Wenn Char eine aktive Quest hat: Quest-Status anzeigen
- Wenn Char eine abgeschlossene Quest hat: Epilog anzeigen

---

## 4. Missionen mit questId

In `CHAPTERS` (engine.js) werden Missionen mit `questId` verknüpft:
```js
{
  id: '3-2',
  name: 'Sohn des Pharao',
  planet: 'ennui',
  goal: 'Prinz Kaelo befreien',
  map: 'jungle',
  type: 'defense',
  enemies: {veteran:8, elite:6},
  timer: 30,
  reward: {ore:25, medicine:5},
  text: 'Kaelo als Reservist',
  questId: 'q-mitchell'  // ← Cameron Mitchell's Quest
}
```

---

## 5. Abnahme-Kriterien

- [ ] Quest startet beim richtigen Kapitel
- [ ] Quest startet nur wenn Char rekrutiert ist
- [ ] Steps schalten bei Missionen frei
- [ ] Reward wird ausgezahlt
- [ ] Fehlschlag bei Rekrut-Tod
- [ ] Quest-Panel im Roster-Tab
- [ ] Dossier-Modal zeigt Quest-Status
- [ ] Gate-Test grün
- [ ] Raster-Test grün

---

## 6. Offene Fragen

1. **Quest-Missionen:** Soll jede Quest eine eigene Mission haben, oder werden Quests über mehrere Missionen verteilt?
   - Empfehlung: 1 Quest = 1 Mission (einfacher, klarer)
2. **Quest-Rewards:** Was bekommen Spieler für abgeschlossene Quests?
   - Empfehlung: Tech-Punkte, Erz, oder ein exklusives Talent
3. **Quest-Fehlschlag:** Was passiert, wenn der Char stirbt?
   - Empfehlung: Quest wird `failed`, Char ist tot, kein Revive
4. **Quest-UI:** Wo werden aktive Quests angezeigt?
   - Empfehlung: Roster-Tab (neues Panel) + Dossier-Modal

---

## 7. Umsetzung (Lead Developer)

**Schritte:**
1. `content/quests.js` einbinden (Script-Reihenfolge)
2. `S.quests = []` in `newGame()`
3. `checkQuests()` in `applyCombatResult()` + `endDay()`
4. `advanceQuests()` in `applyCombatResult()`
5. `failQuests()` in `applyCombatResult()`
6. Quest-Panel in `renderRoster()` (ui.js)
7. Dossier-Modal erweitern (ui.js)
8. `questId` in CHAPTERS (engine.js)
9. Gate-Test + Raster-Test
10. Captain's Log + ZIP

**Geschätzter Aufwand:** 1 Durchgang (Lead Developer)
