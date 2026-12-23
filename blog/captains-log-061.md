# Captain's Log 061 — N1: Klick-Zuverlässigkeit & End-Turn außerhalb des Fensters (v0.60)

**Status:** Nacht-Pass N1 aus dem Freigabe-Plan
**Nächster Punkt:** N2 — End-Turn-Zwischensequenz + Ressourcen-Balance

## Das Hämmern-Phänomen

Spieler-Feedback: „Der Klick geht nicht immer durch… ich klicke, bis es klappt." Zwei Überlagerungen:

1. **`#go` wurde per `disabled` hart weggerendert**, sobald `C.active` veraltet `true` war (z. B. nach Auto-Resolve/Rückzug ohne sofortigen Render). Ein disabled Button wirft *kein* Feedback — der Klick „geht nicht durch", bis irgendein anderer Klick per `renderAll()` den Zustand heilt. Genau das Hammer-Muster.
2. **Der End-Turn lebte im Report-Fenster**, während das Modal (`#modal`, z-150, inset 0) den Header blockierte: Klicks auf den Header-Button landeten im Backdrop; wirksam war nur der Modal-Button.

## Fixes

- `$('go').disabled = !!S.over` — C.active blockiert nie mehr; der Guard läuft in `doDay()` mit klarem Toast („Kampfeinsatz läuft noch").
- **End-Turn raus aus dem Report-Fenster** (wie gewünscht): der grüne Modal-Button wurde durch einen Header-Hinweis ersetzt („▶ ‚Tag beenden' sitzt oben rechts im Header — ein Klick, immer."). Das Fenster bietet nur noch „Zurück zur Basis" + Backdrop-/X-Close.
- Backdrop-Klick schließt den Report sauber (`onclick` wird auch wieder geleert), damit kein Handler-Leak bleibt.
- `header_hint`-Key in 9 Sprachen.

## Verifikation

- `node test-browser.js`: **983 Prüfungen, 0 Fehler** (v0.53-Vertrag uminterpretiert: Report ohne End-Turn-Button; neuer N1-Block prüft disabled-Logik, Backdrop-Handler und Ein-Klick-Tag-Ende).