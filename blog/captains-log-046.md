# Captain's Log 046 — Personalakten, Backstories & Kontinuität

**Status:** Content-/Quality-Pass nach Release 0.45  
**Nächster priorisierter Arbeitspunkt:** Phase 6.5 — episodische Story- und Quest-Arcs

## Änderungen

- Die bestehenden Personalakten wurden für 15 benannte Figuren mit längeren Biografien und Feldmerkmalen auf Deutsch und Englisch ergänzt.
- Die Akten verwenden nun vorhandene i18n-Schlüssel; für die sieben weiteren Spielsprachen greift der vorhandene englische Fallback.
- Kontinuität korrigiert: Samantha Carters Vater ist Major General Jacob Carter und Tok'ra-Wirt Selmaks; Daniels Großvater ist Nick Ballard; Apophis wird nicht mit Ra zusammengeführt.
- Der alte Akten-Schlüssel `Apophis (Ra)` bleibt als Alias erhalten, damit gespeicherte Spielstände ihre Akte weiterhin finden.
- Die nächsten Roadmap-Punkte priorisieren erzählerische Nebenquests und danach taktische Level mit Missions-Items; die Audio-Engine wurde zurückgestellt.

## Verifikation

- `node --check` für alle geänderten JavaScript-Dateien: bestanden.
- `node test-browser.js`: **0 Fehler**, einschließlich neuer Dossier-, Lore- und Sprach-Fallback-Checks.
- Kein neuer Modell-Benchmark wurde in diesem Pass ausgeführt; frühere Laufwerte bleiben unverändert.
