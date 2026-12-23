# Captain's Log 059 — Onboarding-Tour: Die geführte Hand durch alle Systeme (v0.58)

**Status:** Onboarding-Durchgang — geführte Anfängertour als Spotlight-Overlay
**Nächster priorisierter Arbeitspunkt:** Tagesende-Teaser (Folge-Vorspann + zufällige Serien-Events)

## Das Feature

Neues Modul `game/onboarding.js` (`SGC_ONBOARD`): eine 6-stufige Spotlight-Tour durch alle Kernsysteme —
1. **Basis & Ressourcen** (Header-Leiste), 2. **Räume & Personal** (Basis-Grid, Zuweisung), 3. **Forschung** (`#research-btn`), 4. **Sternenkarte & Missionen**, 5. **Quests & Trupp** (Roster-Pane), 6. **Tag beenden** (`#go`).

Pro Schritt: goldener Spotlight-Rahmen um das Ziel-Element (Rest-Overlay abdunkeln), Info-Karte mit Titel/Text/Schrittzähler, Buttons Zurück / Überspringen / Weiter (bzw. „✓ Tour abschließen"). Stufen mit Tab-Wechsel schalten selbstständig auf das richtige Pane (`setTab`), danach Neuvermessung per `requestAnimationFrame`.

## Einstieg & Persistenz

- **First-Run:** ein geduldeter Interval (2 s-Takt, max. 90 Versuche, `unref()` damit Node-Tests nicht hängen) startet die Tour automatisch, sobald das Basis-UI sichtbar ist und kein Kampf/Gate-Overlay läuft — und nur wenn `localStorage['sgc_onboarded_v1']` nicht gesetzt ist.
- **🎓-Button** im Header (`#onboard-btn`, `data-i18n-title="onb.btn"`) startet die Tour jederzeit neu.
- Abschluss oder Überspringen setzt den Flag persistent → Tour erscheint nicht erneut.

## i18n

18 Keys (`onb.s1.t/b` … `onb.s6.t/b`, `onb.next/back/skip/done/step/btn`) **explizit in allen 9 Sprachen** (DE/EN in i18n-game.js, ES/FR/ZH/JA/RU/PT/AR in i18n-languages.js) — konsistent mit dem Sprach-Pass v0.57. Französisch-Apostrophe korrekt escaped.

## Robustheit (Mock-DOM & Co.)

- Alle DOM-Zugriffe guarded (`appendChild`/`removeChild`/`querySelector` fehlen teils im Mock-DOM der Test-Suite) — die Tour läuft im Test nur als Logik-Check, das Overlay-Rendering ist gegen fehlende APIs abgesichert.
- Global-Spiegelung `window` + `globalThis`, damit die Tour in Node-Tests und Browser gleich adressierbar ist.
- Test-Suite lädt `onboarding.js` jetzt in der Modul-Reihenfolge direkt nach `departments.js`.

## Verifikation

- `node test-browser.js`: **961 Prüfungen, 0 Fehler** (+171: 18 Keys × 9 Sprachen + 9 Logik-/Verdrahtungs-Checks).
- Cache-Busts: `onboarding.js?v=0.58`, i18n-Dateien `?v=0.58`, Portal-/Hub-Iframes `?v=0.58`.