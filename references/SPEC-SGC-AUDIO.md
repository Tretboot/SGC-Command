# SGC COMMAND · SGC-AUDIO — MODULARE STANDALONE AUDIO-ENGINE (SPEC)

**Dokumenten-Version:** 1.0.0 (Release 0.39, ROADMAP Phase 6.4)
**Autor:** Deep-Architect (Qwen3.8-27B, Uni-API)
**Status:** Entwurf — reines Design-Artefakt (Task `t_26a43b77`), **keine Code-Änderung**
**System-Referenzen:** `game/sound.js` (1769 Zln.), `game/midi.js`, `game/switch-angel.js`, `game/drum808.js`, `game/sound-styles.js`, `game/music-events.js`, `game/hit-tracks.js`, `game/index.html`, `test-browser.js`, `game/vendor/strudel-web.js`
**Außenreferenz:** STRUDELFORCE `archive/kiwi_return_2026-10-28/src/mod_player.c` (383 Zln., C89/16.16-Fixpunkt)
**Zugehörig:** `ROADMAP.md` §6.4, `HANDOFF.md` §0.4/§0.5, `LEVELEDITOR-SPEC.md` (Format-Konvention)

---

## 0. TL;DR & Kernentscheidungen

**SGC-Audio** kapselt die komplette Audio-Engine von SGC Command (`game/sound.js` + `game/drum808.js` + ReBirth-338-Teile) in **eine einzige, kopierbare Datei** `sgc-audio/sgc-audio.js` (Global `SGCAudio`), die host-neutral (browser/file://, Node-Headless, künftige Spiele & Demos) läuft — bei strikter Einhaltung von Zero-Dependency, Offline-Betrieb und 1,44-MB-Floppy-Budget.

| # | Entscheidung | Alternative verworfen | Begründung |
|---|---|---|---|
| D1 | **Ene-Datei-Modul** `sgc-audio/sgc-audio.js` im Repo-Root, Global `SGCAudio`, IIFE + Guard (`window`/`global`/`module.exports`) wie `drum808.js`/`sound-styles.js` | Ordner-Baum `sgc-audio/*.js` (mehrere Files) | Wiederverwendung = 1 Datei kopieren; `<script src>`-Load ohne Build-Step; Node-`vm`-Harness bleibt kompatibel |
| D2 | **AudioContext wird injiziert, nicht besitzen:** `SGCAudio.init({ audioContext })` + `dest`-Parameter wie `DRUM808.play(ctx, dest, …)` | Eigener Context, host-seitiger `AudioNode.prototype.connect`-Hook (`sound.js:1258-1268`) | Der Prototype-Hook ist ein fragiler Global-Side-Effect; injizierbares Context + explizite Bus-Verkabelung ist testbar und host-neutral (v0.31-Strudel-Context-Kollision bleibt als Backend-Option, nicht als Kernmechanik) |
| D3 | **Backends als Slots:** `pattern` (Fallback-Compiler, Kern), `mod`, `sid` (Meta), `stream` (ogg/mp3) — `strudel-web`-REPL ist **host-optional** via `SGCAudio.backend.register('strudel-web', …)` | strudel-web.js (655,936 B) in den Kern | 640 KiB Vendor-Bundle dürfen nicht jedes Host-Spiel kosten; Demos ohne REPL laufen mit dem deterministischen Fallback-Compiler (dieselben `STRUDEL_TRACKS`-Codes) |
| D4 | **.mod = voller Player** (Parser + Sample-Player + v1-Effektset) | Nur Parser | Referenz `mod_player.c` liefert das Datenformat; WebAudio-Scheduling macht den Player günstig (~18 KB) und testbar |
| D5 | **.sid = PSID-Header-Reader + Metadaten in v1; Wiedergabe nur via host-seitiger Konversion oder opt-in-Emulator** | Volle 6510/6581-Emulation im Kern | Bit-exakte C64-Playback = 6510-CPU + 5×3-Oszillator-6581 ≈ 200–300 KB + hohes Testrisiko — sprengt Budget & Zeitrahmen; ehrliche Scope-Reduktion statt halbfamer Emulator |
| D6 | **.ogg/.mp3 = nativer `decodeAudioData` + Feature-Probe + Fallback-Kette** | Eigenes Vorbis-/MP3-Decoder in Vanilla-JS, AudioWorklet-Streaming | Vorbis (MDCT+Floor+Residual+Codebooks) und MP3-Frame-Sync sind in Vanilla-JS im Projektzeitraum nicht umsetzbar (mehrere hundert KB, hohe Fehlersuche); `decodeAudioData` ist Zero-Dependency, offline und deterministisch probebar. AudioWorklet in v1 **nicht** nötig (alle Effekte als Standard-NodeGraph) |
| D7 | **SGC Command = erstes Host-Spiel via Wrapper-Prinzip:** `game/sound.js` wird dünner Shim, der `SFX`/`STRUDEL`-Global-API unverändert weiterstellt | Vollständige Migration aller Call-Sites auf `SGCAudio.*` | 30+ Call-Sites in `ui.js`/`engine.js`/`combat.js`/`cinematic.js` bleiben unverändert; Regression risikoarm, Migrations-Schritte einzeln verifizierbar |
| D8 | **Event-Bus ohne Idle-Allokationen:** feste Listener-Slot-Arrays, Emission über Index-Iteration, Analyser-Reads in host-seitig bereitgestellte `Float32Array` | `addEventListener`-style pro Event / Array-Kopien | 60-FPS-Hotpath-Regel (ROADMAP §5.4, HANDOFF §0.2): keine Idle-Allokationen; `WINAMP.drawVis` liest bereits in wiederverwendbare TypedArrays |

**Budget-Impact (Kern):** +≈ 55 KB (modul, minified ~35 KB) → Release-ZIP 800,049 B → **≈ 855 KB**, weiterhin ≈ 57 % unter dem 1,44-MB-Budget. Neue Audio-**Inhalte** (keine binären `.mod`/`.ogg`-Assets) im Release bleiben prozedural; Nutzer-Dateien laden host-lokal und gehören nicht zum ZIP.

---

## 1. Modul-Grenzen (Task-Punkt 1)

### 1.1 Zielstruktur

```
SGC-Command/
├── sgc-audio/                    ← NEU, eigenständiges Wiederverwendungs-Paket
│   ├── sgc-audio.js              ← das Modul (Global SGCAudio), 1 Datei, ~2300 Zln. geplant
│   └── README.md                 ← Host-Anleitung (Load, Init, Backend-Registrierung)
├── game/
│   ├── sound.js                  ← wird dünner Shim (Wrapper-Prinzip, §1.7)
│   ├── vendor/strudel-web.js     ← bleibt; wird Host-Backend für SGCAudio
│   └── …                         ← unverändert
└── scratch/build-*.ps1           ← +1 Zeile: `sgc-audio` in ZIP-`-Path`-Liste (build-zip.ps1:13)
```

### 1.2 Was in SGC-Audio wandert (Kern → Modul, mit Quellen-Zeilen)

| Baustein | Heute (Quelle) | In SGC-Audio als |
|---|---|---|
| AudioContext-Lebenszyklus: Erzeugung/Resume, Mute, Master-Gain, Analyser | `sound.js:1237-1317` (`SFX.init`), `:1319-1330` (`resume`) | `SGCAudio.init/unlock/state`, Gain-Graph §1.6 |
| Unlock-Globalen (pointerdown/keydown) | `sound.js:1751-1761` | `SGCAudio.unlock()` + Event `unlock` (Host entscheidet über Boot-Screen, §3.3) |
| Gain-Struktur: master → analyser → destination, musicGain, Bass-Filter-Kette (Biquad→WaveShaper), Delay-Feedback-Loop | `sound.js:1279-1305` | Gain-Graph §1.6 (Buses `music`/`sfx`/`stream`) |
| ReBirth-338 Rack: Parameterblock, Soundbanks (Kick/Hat/Bass), Distortion-Kurve | `sound.js:1162-1176` (Params), `:1205-1235` (`setSoundBank`/`setRebirthParam`), `:560-573` (`_makeDistortionCurve`) | `SGCAudio.rack` (§1.4) |
| TR-808-Simulation (Kick/Snare/Hats/Clap, Schaltungsprinzip) | `game/drum808.js` (IIFE, `DRUM808.play(ctx, dest, kind, t, vol)`) | `SGCAudio.sfx`-Registry (808-Bank bleibt als Bank) |
| Drum-Engines TR-909/808/707/Linn/8-Bit/Acoustic/Acid + Hi-Hat-Banks + Noise-Generatoren | `sound.js:1464-1624` (`_playStrudelNoise`) | `SGCAudio.sfx.trigger(kind, …)` |
| SFX-One-Shots (shoot, zat, gate, wormhole, victory, …) | `sound.js:1626-1745` | `SGCAudio.sfx` (Host erweitert Registry per `sfx.register(name, fn)`) |
| Live-Synth (ReBirth-Bass-Stimme, Note-On/Off) | `sound.js:1696-1741` (`playLiveNote`/`stopLiveNote`) | `SGCAudio.noteOn/noteOff` (für MIDI-Controller/Pads) |
| Pattern-Compiler: Mini-Notation, Note-/Skalen-/Akkoord-Parser, `StrudelVoice`-Proxy, Fallback-Synth (`_triggerCycle`/`_scheduleNote`), AST-Normalisierung (`preprocessSwitchAngelCode`, Mondo-Transpiler) | `sound.js:19-64`, `:287-340`, `:342-414`, `:71-181`, `:745-886`, `:1038-1154` | `SGCAudio.pattern` (Backend `pattern`, Kern) |
| Prozedurale Sample-Bänke (WAV-Data-URI-Builder: bd/sd/hh/oh/cp/rim/cb/lt/cr/brk/piano/ctvox/tr909/mc303) | `sound.js:184-284` (`_encodeWavDataUri`, `_buildProceduralSampleMap`) | `SGCAudio.samples` (Lazily bei init, deterministisch, seedbar) |
| Player-State-Maschine: play/stop/pause/prev/next, Track-Registry | `sound.js:1332-1408` | `SGCAudio.playTrack/stop/pause/resume`, `registerTrack` |
| **NEU:** .mod-Parser & -Player | (Referenz `mod_player.c`) | `SGCAudio.format.mod` (§2.1) |
| **NEU:** .sid PSID-Header-Reader (Meta) | — | `SGCAudio.format.sid` (§2.2) |
| **NEU:** .ogg/.mp3 Stream-Backend (decode + Probe + Fallback) | — | `SGCAudio.format.stream` (§2.3/2.4) |
| **NEU:** Event-Bus | (heute Point-to-Point: `STRUDEL.onVoiceTrigger` → `ISO.beatPulse`/`WINAMP.handleVoiceTrigger`, `sound.js:598-605`) | `SGCAudio.on/off/emit` (§1.5) |

### 1.3 Was im Host (SGC Command) bleibt

* **Inhalt/Tracks:** `STRUDEL_TRACKS` (9 SGC-Core, `sound.js:417-544`), `SWITCH_ANGEL_TRACKS` + Prebake (`switch-angel.js:5-206`), `hit-tracks.js` (7 `hit_*`), `music-events.js`, `THEME_MIDI` + `registerThemeTracks` (`midi.js:434-906`), `SONGGEN` (`midi.js:360-431`), `midi-data.js` (eingebettete Base64-MIDI).
* **Standard-MIDI-Bridge:** `parseMidi`/`analyzeMidi`/Quantisierung (`midi.js:27-118`) — erzeugt Strudel-Code, also Inhalt; bleibt im Host (Wiederverwendung über `SGCAudio.pattern` nötig).
* **Game-Logik:** Jukebox-Progression (`music-progress.js`), Tension-System/`updateMissionDynamics` (`sound.js:977-1010`), `mutateCode` (`sound.js:889-974`), `syncContext`-Rollemapping (`sound.js:1419-1452`), `S.unlockedTracks`/`S.customTracks`.
* **UI:** Winamp-Deck, Oszilloskop/Spektrum (`ui.js`, `WINAMP.drawVis`), ReBirth-Rack-Modal, Strudel-Live-Code-Editor (CodeMirror), MIDI-Controller-UI (`midi-controller.js`), i18n-Strings.
* **strudel-web-REPL:** `ensureWebRepl`-Setup (`sound.js:636-742`) bleibt im Host und registriert das Backend bei `SGCAudio` (D3).

**Grenzregel:** Das Modul kennt **keine** Spielzustände (`S`, `C`), **keine** DOM-Ids, **keine** i18n-Keys. Alles, was heute `typeof S!=='undefined'`/`typeof WINAMP!=='undefined'` prüft, wird zum Event (§1.5) oder Callback.

### 1.4 Public API (host-neutral, sprach-neutral — keine DE/EN-Strings im Kern)

```js
// ── Lebenszyklus ────────────────────────────────────────────────
SGCAudio.init({ audioContext?, sampleRate?, onReady? })  // → Promise; idempotent
SGCAudio.unlock()                                         // → Promise (state 'running')
SGCAudio.state                                            // 'idle'|'locked'|'suspended'|'running'|'closed'
SGCAudio.close()

// ── Routing & Lautstärke ────────────────────────────────────────
SGCAudio.setVolume(v) / SGCAudio.getVolume() / SGCAudio.setMuted(b)
SGCAudio.setBusGain('music'|'sfx'|'stream', v)

// ── Event-Bus (§1.5) ────────────────────────────────────────────
SGCAudio.on(evt, cb) / SGCAudio.off(evt, cb)

// ── Tracks ──────────────────────────────────────────────────────
SGCAudio.registerTrack(desc)   // {id,name,artist,role,kind:'pattern'|'mod'|'sid'|'stream',bpm,code?,data?}
SGCAudio.loadTrack(id)         // → Promise; parsiert gemäß kind (cache-geführt)
SGCAudio.playTrack(id, {when?}) / SGCAudio.stop() / SGCAudio.pause() / SGCAudio.resume()

// ── Streaming (ogg/mp3) ─────────────────────────────────────────
SGCAudio.playStream('ogg'|'mp3', name, bytes)             // → Promise<{duration}>
SGCAudio.capabilities                                     // {mod:true, sid:'meta', ogg:bool, mp3:bool}

// ── ReBirth-338 Rack ────────────────────────────────────────────
SGCAudio.rack.getParams() / setParam(name, v)             // cutoff/resonance/envMod/decay/distortion/tune/bdTune/…
SGCAudio.rack.setSoundBank('kick'|'hat'|'bass', id)       // tr909|tr808|tr707|linn|chiptune|acoustic|acid
                                                           // / tb303_saw|tb303_sq|sh101|sub|slap|8bit|reese
SGCAudio.rack.getSoundbanks()

// ── One-Shots & Live-Synth ──────────────────────────────────────
SGCAudio.sfx.trigger(name, {when?, gain?})
SGCAudio.sfx.register(name, fn(ctx, t, gainNode))         // Host erweitert (z. B. SGC-Waffen)
SGCAudio.noteOn(midi, vel) / SGCAudio.noteOff(midi)       // Live-Bass-Stimme (ReBirth-Chain)

// ── Live-Coding DSL (Kern-Backend 'pattern') ────────────────────
SGCAudio.pattern.compile(code)          // → voices[]; headless-deterministisch (Node-Tests)
SGCAudio.pattern.evaluate(code, {autoplay}) // → Promise

// ── Backends (Slot-Registrierung, host-optional) ────────────────
SGCAudio.backend.register('strudel-web', { evaluate, stop, name })
SGCAudio.backend.use('strudel-web'|'pattern')

// ── Visualisierung (host-seitige Puffer!) ───────────────────────
SGCAudio.analyser = { fftSize, getWaveform(out:Float32Array), getSpectrum(out:Float32Array) }

// ── Formate (Parser öffentlich für Tests/Tools) ─────────────────
SGCAudio.format.mod.parse(bytes)  → {name,speed,bpm,timestretch,orders,patterns,samples}
SGCAudio.format.mod.play(mod)     // → Player-Handle {stop, seek(order,row)}
SGCAudio.format.sid.parse(bytes)  // → PSID-Metadaten (§2.2)
```

### 1.5 Event-Bus (ohne Idle-Allokationen)

```js
// Implementations-Regel: feste Slot-Arrays, keine pro-Event-Kopien
_evtSlots = { 'track:start': [], 'track:end': [], 'track:change': [], 'voice': [],
              'unlock': [], 'suspend': [], 'error': [], 'format:capability': [] }
on(evt, cb)    → slots.push(cb)         // (max. 8 Slots/Event, O(1))
off(evt, cb)   → swap-and-pop           // sicher in Emission (Iteration über i<len)
emit(evt, arg) → for i in 0..len: slots[i](arg)   // arg = Wiederverwendungs-Objekt (nur während Emission gültig, Host kopiert bei Bedarf)
```

| Event | Payload | Ersetzt heute |
|---|---|---|
| `voice` | `{voice:'kick'\|'hat'\|'snare'\|'bass'\|'melody', midi}` | `STRUDEL.onVoiceTrigger` → `ISO.beatPulse`, `WINAMP.handleVoiceTrigger` (`sound.js:598-605`) |
| `track:start` / `track:end` / `track:change` | `{id, prev?}` | implizit via `updateWinampDisplay()`-Aufrufe |
| `unlock` / `suspend` | `{state}` | `SFX.unlocked`-Flag, `#boot-screen`-Logik (`game/index.html:35-49`) |
| `error` | `{code, message}` (Codes: `mod_bad_signature`, `mod_8ch_unsupported`, `sid_bad_magic`, `stream_decode_failed`, `mp3_unavailable`, `ctx_init_failed`) | `console.warn`-Streufehler |
| `format:capability` | `{kind, ok, reason}` | — (neu, für Winamp-Tab-Grayouts) |

### 1.6 Gain-Struktur (Kern-Graph)

```
                     SGC-AUDIO GAIN GRAPH (alle Knoten bei init() aufgebaut,
                     danach nur Param-Setters — kein Rebuild)

 ┌──────────────┐  ┌──────────────┐  ┌─────────────────────────┐
 │  musicBus    │  │   sfxBus     │  │      streamBus          │
 │  gain 0.48   │  │  gain 0.90   │  │      gain 0.90          │
 └──────┬───────┘  └──────┬───────┘  └───────────┬─────────────┘
        │ Pattern-Backends │ One-Shots            │ BufferSource
        │ (.mod-Player,    │ (sfx.trigger,        │ (.ogg/.mp3 via
        │  pattern-Compiler│  drum808-Banks)      │  decodeAudioData)
        │  via WebAudio-   │                      │
        │  Scheduling)     │                      │
        │   ┌────────────────────────────┐        │
        │   │ ReBirth-Chain (Bass-Stimmen│        │
        │   │ BiquadLP → WaveShaper)     │        │
        │   └────────────────────────────┘        │
        └───────────────┬─────────────────────────┘
                        ▼
             ┌────────────────────┐
             │  styleChain        │  host-optional (sound-styles.js):
             │  hp → lp → crush   │  bleibt im Host, dockt an sfxBus-
             └────────┬───────────┘  Ausgängen (wie heute, sound-styles.js)
                      ▼
             ┌────────────────────┐
             │  masterGain        │  ← SGCAudio.setVolume()/setMuted()
             │  (0.00 … 1.0)      │     Persistenz-Key bleibt 'sgc_volume'
             └────────┬───────────┘     (Host-Vertrag, Tests test-browser.js:400-405)
                      ▼
             ┌────────────────────┐
             │  analyser          │  fftSize 512, smoothing 0.8
             └────────┬───────────┘     (Werte wie heute, sound.js:1251-1255)
                      ▼
                 ctx.destination
```

* **Ein einziger AudioContext** pro Host (injizierbar, D2). `strudel-web`-Backend empfängt denselben Context via `setDefaultAudioContext` (wie heute, `sound.js:1270-1277`) — der v0.31-Connect-Hook wird damit **überflüssig** und fällt weg.
* Buses statt Einzel-`musicGain`: `music` (Musik-Backends), `sfx` (One-Shots), `stream` (ogg/mp3) — erlaubt host-seitige Muting pro Kategorie (z. B. Combat-Audio-Mute `toggleCombatAudio` bleibt auf `sfx`-Ebene möglich).

### 1.7 Wrapper-Prinzip & Migration von SGC Command (erstes Host-Spiel)

Analog zu `gl3d.js` (Global `GL3D`, Host ruft `GL3D.render*`) und `drum808.js` (Global `DRUM808`, Host injiziert `ctx`+`dest`):

1. `game/sgc-audio`-Load: `<script src="../sgc-audio/sgc-audio.js">` **vor** `sound.js` in `game/index.html` (Load-Order, heute Zeile 95: i18n → strudel-web → switch-angel → …).
2. `game/sound.js` wird **Shim**: definiert weiter `STRUDEL`, `SFX`, `STRUDEL_TRACKS` mit identischen Signaturen, leitet an `SGCAudio` weiter:
   * `SFX.playTrack(k)` → `SGCAudio.playTrack(k)` · `SFX.stop/pause/toggle/toggleMusic` → Bus-/State-Aufrufe
   * `SFX.setSoundBank/setRebirthParam` → `SGCAudio.rack.*` · `SFX.triggerDrum/playLiveNote/stopLiveNote` → `SGCAudio.sfx`/`noteOn/noteOff`
   * `STRUDEL.compile/evaluate/currentCode` → `SGCAudio.pattern.*` · `STRUDEL.onVoiceTrigger`-Aufrufe im Kern werden zu `SGCAudio.emit('voice', …)`
   * Host-Glue in `ui.js`/`engine.js`: `ISO.beatPulse`-Setter wird `SGCAudio.on('voice', …)`; `WINAMP.handleVoiceTrigger` → derselbe Listener
   * `ensureWebRepl` bleibt in `sound.js` und ruft `SGCAudio.backend.register('strudel-web', …)` + `backend.use('strudel-web')`
3. **Kein Verhalten ändert sich für das laufende Spiel** — alle 377 existierenden Tests (test-browser.js) müssen ohne Änderung grün bleiben (Regression-Gate §4.2).
4. Künftige Hosts (Demos, andere Spiele) kopieren nur `sgc-audio/sgc-audio.js` + eigene Track-Inhalte; Winamp/Rack-UI sind **nicht** Teil des Moduls.

---

## 2. Formate (Task-Punkt 2)

### 2.1 `.mod` — Amiga ProTracker II (4-Kanal)

**Parser** (JS-Port von `mod_player.c:112-203`, `Uint8Array` rein → immutable Model aus):

| Feld | Offset | Typ | Anmerkung |
|---|---|---|---|
| Track-Name | 0..19 | 20×ASCII | |
| Sample-Header ×31 | 20 + i·20 | je 20 B | name(22B)@+0, len(2B BE, ×2→samples)@+22, fineTune(1B)@+24, volume(1B)@+25, loopStart(2B BE)@+26, loopLen(2B BE)@+28 |
| Speed | 950 | u8 | Ticks pro Zeile (v1: 1..31; >31 → §2.1.3) |
| BPM | 951 | u8 | 30..250 clamp (wie `mod_player.c:76-80`) |
| Pattern Order | 952..1079 | 128×u8 | v1: volle 128 Orders, Loop (wie `mod_player.c:191-195, 258`) |
| Signatur | 1080..1083 | `"M.K."` / `"M!K!"` | **erwartet** (v1); `"FLT4"` = FT2-4-Kanal wird akzeptiert (gleiche Zeilen-Struktur), `"FLT8"` (8-Kanal) → Error `mod_8ch_unsupported` (v1-Entscheidung, Open Q — siehe §5) |
| Pattern-Daten | 1084 + … | 64 Zeilen × 4 Kanäle × 4 B (noteHi, noteLo/period, sample, effect, param) | Layout 1:1 wie `mod_player.c:185-195` |
| Sample-Daten | danach | 8-bit unsigned PCM | Konvertierung bei Load: `(x−128)/128` → `Float32Array` (einmalig, kein Load-Hotpath bei Playback) |

**Validierung:** `size < 1084 + patterns·1024 + sampleBytes` → Error; signaturfremde Bytes 1080..1083 → Error `mod_bad_signature`.

**Hinweis zur Referenz:** Der C-Player ist **Struktur-Referenz, kein Qualitätsmaßstab** — `mod_player.c:266-269` liest `row_data[0]` statt `row_data[ch·4]` (Mixer „simplified“) und `:285` greift `note_data[4]` außerhalb des 4-Byte-Slots. Der JS-Player ist die maßgebliche Implementierung; Konformität wird per Test T-MOD-03/T-MOD-07 gegen Referenz-Mods abgesichert (§4.2).

#### 2.1.2 Period → Frequency (Amiga-Tabelle)

* Statische 48-Einträge-Tabelle (C-2…B++), kanonische Werte:
  `1712 1616 1524 1440 1356 1280 1208 1140 1076 1016 952 906 | 856 808 762 720 678 640 604 570 538 508 478 453 | 428 404 381 360 339 320 302 285 269 254 238 226 | 214 202 190 180 170 160 151 143 135 127 120 113 | 107 101 95 89 85 80 76 71 67 63 60 56 | 54 51 48 44 42 40 38 35 34 31 30 28`
* **Kalibrierungsanker:** Zeile `C=214` = MIDI C4 (261.63 Hz), `A=127` = MIDI A4 (440 Hz). Näherungskonstante für Interpolation: `f ≈ 55988 / period` (440·127=55880, 261.63·214=55989).
* **Regel:** Period ∈ Tabelle → exakter Tabellen-Eintrag; dazwischen (Slides/Arpeggios) → **log-interpoliert** zwischen Nachbar-Perioden; außerhalb → `55988/period` (Clamp 30…20000 Hz).
* **Fine-Tune:** 4-Bit-Nibble (ProTracker: −8…+7; FT2: 8-bit), ≈ ⅛ Halbton/Schritt → `playbackRate = 2^((ft/8)/12)`; Kalibrierung per Konformitätstest T-MOD-04 (≤ 2 Cent Abweichung über 0x00…0xFF gegen Referenzplayer).

#### 2.1.3 Timing & Timestretch (übernommen aus STRUDELFORCE)

* Zeilentrigger: `rows/s = (bpm/60) · speed` (Basis 125 BPM / speed 6 → 12.5 Zeilen/s).
* **Speed > 31 Fix** (1:1 Port von `mod_player.c:155-168`): bei `speed > 31` → `timestretch = 32/speed` (16.16-Fixpunkt, wie `FIX16`), `speed ← 6`, `auto_timestretch = 1`. In JS als `Float64`-Faktor (Fixpunkt nur, falls der Host es für Determinismus-Tests explizitfordert — v1: Float, Test T-MOD-02 prüft den Faktor exakt).
* **Scheduler:** klassischer Lookahead (25 ms `setInterval` → schedule bis `ctx.currentTime + 100 ms`), **nicht** an rAF gekoppelt (§3.4). Row-Advance pro Tick; `Dxx` setzt `pattern_break` (wie `mod_player.c:247-251`); Order-Ende → nächster Order, nach 128 → Loop.
* **Effektset v1 (entscheidend):** `0xx` Arpeggio, `1xx` Slide Up, `2xx` Slide Down, `9xx` Note-Repeat, `Axx` Vibrato, `Bxx` Tape-Position, `Cxx` Fine-Vol, `Dxx` Pattern-Break (Pflicht), `Exx` Volume, `Fxx` Fine-Tune+Position, `Gxx` Position-Set, `Hxx` Key-Off, `Kxx` Key-On, `Xxx` Inverse-Vol.
  **v1.1 (dokumentiert, nicht in Scope):** `3xx`/`4xx` Vibrato/Portamento-Speed, `5xx/6xx` Panning (v1: Kanal-Pan fix 0, Stereo-Verbreiterung optional), `7xx/8xx` Extended (8xx = v1.1-Priorität 1, da FT2-Tracks ohne 8xx unvollständig klingen), `Lxx` Key-Shift, `Pxx` Tracker-Pre-Amp, `Sxx` Sustain.
* **Sample-Playback:** `AudioBuffer` (mono, 8-bit→Float32, einmalig bei Load), Loop via `loopStart/loopLength` (ProTracker-Loop-Regel: Loop aktiv wenn `loopLen > 2`), `playbackRate = periodRate · fineTuneRate`, Volume aus Sample-Header + `Exx`.

**Budget:** Parser+Player+Tabelle ≈ 18 KB raw (≈ 12 KB minified). **Demo-Content:** kein `.mod` im Release (Budget-Regel §3.2); Test-Fixture wird im Test deterministisch byte-genau konstruiert (§4.2, T-MOD-01).

### 2.2 `.sid` — Commodore 64 (PSID)

**Header-Reader (v1, vollständig):**

| Feld | Offset | Typ |
|---|---|---|
| PSID-Magic | 0x00–0x01 | `0x63 0x02` (0x6302 LE) — Pflicht |
| Chip-Revision | 0x10 | u8 (0 = 6581, 1 = 8580) |
| Copyright-Flag | 0x11 | u8 (0x80 = geschützt) |
| Autor | 0x21–0x40 | 32×ASCII |
| Song-Titel | 0x41–0x60 | 32×ASCII |
| Start-Play-Position | 0x61 | u8 (Index in Play-Positions) |
| Speed | 0x62 | u8 (50 = PAL, 60 = NTSC Frames/s) |
| Play-Positions | 0x63… | N×u16 LE (Anzahl aus Filestruktur) |
| Sample-Base | 0x80 | u32 LE |
| Sample-Bereich | 0x81–0xBF | 64 B |
| danach | — | 6510-Maschinecode + 6581-Register-Daten |

`SGCAudio.format.sid.parse(bytes)` → `{magic, chip, protected, author, title, start, speed, playPositions:Uint16Array, sampleBase}`; `kind:'sid'`-Tracks erscheinen in der Jukebox als **Metadaten-Einträge** (Titel/Autor/Chip/Speed, Badge „C64 · Meta“).

**Synth-Entscheidung im Browser (ehrliche Abwägung):**

| Option | Aufwand | Budget-Impact | Fidelity | Risiko |
|---|---|---|---|---|
| A. **Header + Meta nur (v1-Wahl)** | ~4 KB | +4 KB | — (keine Wiedergabe) | minimal, sofort testbar |
| B. **Host-Tool `tools/sid2mod.js`**: simple SID-Tracks (statische Pattern, bekannte Songs) **build-time** nach `.mod`/Pattern-Notation konvertieren (wie `scratch/build-hit-tracks.js` für Hits) | Tool ~2 KB + manuelle Kuratierung | 0 (Inhalt prozedural) | stilnah, keine C64-Exaktheit | niedrig; nur kuratierte Tracks |
| C. **Volle 6510-CPU + 6581-Emulation** (5×3 Osz., PWM, Ring-Mod, ADSR, Noise-LFSR, Register-Sync @ 98 Zyklen/Frame) | 2000+ Zln. | **+150–300 KB** (Budget-Headroom ~658 KiB würde formal reichen, aber Release-ZIP +~40 % bei Kompression) | bit-exakt | **hoch** (CPU-Emu-Bugs, Timing-Drift, Test-Fläche) — in 1–2 h Design + Umsetzungsfenster nicht verantwortbar |

**Entscheidung: A jetzt, B als Inhaltspipeline, C nur als separiertes opt-in-Vendor-File (`sgc-audio-extras/sid-emulator.js`, NICHT im Release-Kern, NICHT im Default-ZIP) — falls der Kapitän es bekräftigt (Open Question Q1, §5).** Begründung: Ein halbfamer 6581-Emulator, der 80 % der Songs klanglich falsch abspielt, ist schlechter als ehrliche Metadaten + kuratierte Konversion.

### 2.3 `.ogg` — Vorbis (Streaming & Samples)

**Ehrliche Abwägung:** Ein reiner Vanilla-JS-Vorbis-Decoder (Ogg-Page-Parser + MDCT + Floor 0/1 + Residual-Codebooks + Bit-Reserve) ist ein Mehrhundert-KB-Projekt mit erheblichem Testaufwand — **unter Zero-Dependency + Floppy-Budget nicht umsetzbar**. AudioWorklet-Streaming löst das Problem **nicht** (es fehlt der Decoder selbst, nicht der Transport). Die Browser-basierte, Zero-Dependency-Route ist `AudioContext.decodeAudioData(arrayBuffer)` — nativ, offline-fähig, von allen Modern Browsers implementiert.

* **Load-Pfade (Offline/file://-kompatibel, kein `fetch` lokaler Dateien!):**
  1. **Embed:** Base64 in JS-File (Pattern wie `midi-data.js`) — für kuratierte Soundtrack-Assets (wenn je gewünscht; aktuell: keine neuen binären Assets im Release, §3.2).
  2. **User-Import:** `<input type="file" accept=".ogg,.mp3">` im Host-UI (Winamp-Tab „Import“; `FileReader → ArrayBuffer → SGCAudio.playStream`).
  3. **Data-URI:** `data:audio/ogg;base64,…` (kleine Samples).
* **Wiedergabe:** Ganzer-File-Decode → `AudioBuffer` → `BufferSource` in `streamBus` (Loop-Option für Ambience). RAM-Regel: Decode ≤ 10 s Dauer empfohlen (44.1 kHz stereo ≈ 3.5 MB/s); längere Dateien → Error `stream_too_long` (v1-Entscheidung).
* **Seek:** via `BufferSource`-Restart mit `offset` (kein gapless-Stream-Seek, dokumentiert).
* **Fallback-Kette:** `decodeAudioData` absent/rejects → Event `error {code:'stream_decode_failed'}` + `capabilities.ogg = false` → Host entscheidet (Track grayouten, Ersatz-Track).

### 2.4 `.mp3` — MPEG-1/2 Audio Layer III

**Ehrliche Abwägung:** MP3-Frame-Parser + Huffman- + IMDCT-Decoder in Vanilla-JS ist das größte Decoder-Volumen der vier Formate (→ abgelehnt, wie §2.3). `decodeAudioData` unterstützt MP3 in Chrome/Edge/Firefox/Safari (aktuelle Versionen) — aber **nicht in allen Legacy-Browsern**, daher:

* **Runtime-Fähigkeitsprobe:** bei init() wird ein kleiner MP3-Fixtue (1 Frame, ~44 B, im Modul hartkodiert) decodiert; Ergebnis cache-geführt: `capabilities.mp3 = true|false`, Event `format:capability {kind:'mp3', ok, reason}`.
* **Fallback-Kette (entscheidend):**
  1. Probe ok → `playStream('mp3', …)` wie §2.3.
  2. Probe fail → `capabilities.mp3=false`, jeder `playStream('mp3')` → Event `error {code:'mp3_unavailable'}` (keine Exception, kein Silent-Fail).
  3. Host-Vertrag: Jukebox-UI zeigt mp3-Tracks bei `ok=false` ausgegraut mit Hinweis „Browser kann MP3 nicht dekodieren“; optionale Regel in der Inhaltspipeline: **mp3-Tracks immer mit .ogg-Zwilling liefern** (Build-Tool-Check, v1.1).
* **Qualitäts-Hinweis:** MP3-Decode hat Jitter/Start-Latenz ohne gapless-Garantie → **nur für Jukebox/Streaming, nie für rhythm-kritische Spiel-SFX** (die bleiben prozedural).

### 2.5 Kapazitäts-Matrix (v1)

| Format | Load | Decode | Wiedergabe v1 | Headless-Testbar | Budget-Impact |
|---|---|---|---|---|---|
| `.mod` | Embed / User-File / Bytes | Parser (Kern) | **voll** (Player) | ✔ (Parser + Scheduler gegen FakeAudioContext) | +18 KB |
| `.sid` | Embed / User-File / Bytes | PSID-Header | **Meta nur** (Q1) | ✔ (Header-Fixtures) | +4 KB |
| `.ogg` | Embed / User-File / Data-URI | `decodeAudioData` (nativ) | **voll** (BufferSource) | ◐ (Probe + Fallback deterministisch; Decode = Stub im Harness) | +3 KB |
| `.mp3` | Embed / User-File / Data-URI | `decodeAudioData` (nativ) + Probe | **voll bei ok, sonst Fallback-Event** | ◐ (wie .ogg) | +3 KB |

### 2.6 Live-Coding-DSL & ReBirth-338 (Bestand, in Modul verankert)

* **ReBirth-338-Rack** = `SGCAudio.rack` (§1.4): Parameterblock + Soundbanks wie heute (`sound.js:1162-1235`), Bass-Chain (BiquadLP→WaveShaper) im Gain-Graph (§1.6), Drum-Bänke via `SGCAudio.sfx`. Das **Rack-UI** (Drehregler, Hot-Patch-Button `applySoundbanksToCode`) bleibt in `ui.js` und spricht nur noch `SGCAudio.rack.*` an.
* **Live-Coding-DSL:** `SGCAudio.pattern.evaluate(code)` ist die Kern-DSL-Oberfläche (Fallback-Compiler, deterministisch, Node-testbar). Hosts mit `strudel-web` registrieren das High-Fidelity-Backend; `SGCAudio.backend.use(...)` wählt bei init. Astria-/Mondo-Normalisierung (`sound.js:71-181`) wandert mit ins `pattern`-Backend. `mutateCode`/Tension-System bleiben im Host (Game-Logik) und konsumieren `pattern.compile`-Ergebnisse.

---

## 3. Constraints (Task-Punkt 3)

### 3.1 Zero-Dependency & Offline

1. **Kein npm, kein CDN, kein Build-Step:** ein `<script src>`-File, klassisches IIFE, ES2019 (kein `top-level await`, keine ES-Module — Node-`vm.runInThisContext`-Harness-Kompatibilität, `test-browser.js:119-129`).
2. **Keine lokalen `fetch`-Aufrufe** (file://-Betreib): Daten kommen via Bytes (Embed-Base64 / `FileReader` / Parameter).
3. **Kein AudioWorklet in v1** (File:// + Worklet-Loader-Risiko): alle Effekte als Standard-WebAudio-Nodes; Worklet-Optimierung (z. B. ReBirth-Chain in Worker) ist v1.1-Kandidat, nicht Kern.
4. **Kein DOM-Zugriff im Kern:** Capability-Detection nur über `typeof`-Guards (`window.AudioContext`, `global`); alles DOM-basierte (Boot-Screen, Winamp) ist Host-Glue.
5. **Lizenz:** Modul AGPL-3.0-or-later (wie Gesamtprojekt, `sound.js:3`); keine fremden Code-Teile — STRUDELFORCE-`mod_player.c` ist nur **Struktur-Referenz** (C89, keine Code-Kopie; Format-Offsets sind Tatsachenwissen).

### 3.2 Floppy-Budget (1,44 MB)

| Größe | Wert |
|---|---|
| Release-ZIP 0.39 (`release/SGC-Command-039.zip`) | **800,049 B** |
| Floppy-Budget (3,5" HD, klassisch) | **1,474,560 B** (1,44 MB) |
| Headroom heute | 674,511 B |
| SGC-Audio-Kern (Parser/Player/Rack/Stream-Meta, raw) | +≈ 55 KB |
| Projektierter Release-ZIP nach M6/M7 | ≈ 855 KB → Headroom ≈ 588 KB |
| `game/vendor/strudel-web.js` (verbleibt im Release) | 655,936 B (unverändert) |

**Harte Regeln:**
* R1: Modul-Kern (ohne Vendor) ≤ 60 KB raw; Überschreitung → Cut-Liste (v1.1-Effekte, 8-Kanal).
* R2: **Keine neuen binären Audio-Assets** im Release (keine `.mod`/`.ogg`/`.mp3` im ZIP); Jukebox-Content bleibt prozedural/Strudel-Code. Demo-Mods für Tests sind Test-Fixtures (byte-genau konstruiert), keine Assets.
* R3: Build-Test-Gate T-BUD-01: Summe aller ZIP-Scope-Dateien (Scope: `game, content, blog, tools, index.html, hub.html, LICENSE, README.md, ROADMAP.md, HANDOFF.md, sgc-audio` — `sgc-audio` wird via +1 Zeile in `scratch/build-*.ps1` aufgenommen, vgl. `build-zip.ps1:13`) < **1,300,000 B raw** (Safety-Margin ≈ 88 % des Budgets vor Kompression).

### 3.3 WebAudio-Aktivierung (Boot-Screen-Muster)

Bestehendes Muster (verankert, nicht neu erfunden):
* `game/index.html:35-49` — `#boot-screen` (`data-boot="true"`), Klick → `SFX.unlocked=true`, Intro startet; Fallback-Button `#intro-audio` (`:52`) für autoplay-gesperrte Browser; Test-Abdeckung `test-browser.js:588-611` (Test 25).

**Modul-Vertrag:**
```
state: idle ──init()──▶ locked ──unlock() (User-Geste)──▶ running
                │                                   │  ▲
                └─(AudioContext absent)──▶ closed   ▼  │
                                                suspended ◀─(Tab-Verlust)
```
1. `SGCAudio.init()` erzeugt den Context im Geste-Kontext des Hosts (Host ruft `init()` auf Boot-Screen-Klick — wie heute `SFX.init()` in `sound.js:1237`).
2. `SGCAudio.unlock()` → `ctx.resume()`-Promise + Event `unlock`; bei sofortigem `state==='running'` ohne Geste (z. B. Desktop mit Audio-Policy-Exemption) löst der Promise direkt.
3. `suspended` (Tab-Wechsel) → Event `suspend`; Host entscheidet über Auto-Resume (Empfehlung: beim nächsten User-Input, `visibilitychange`-Glue im Host).
4. **Host-Glue:** Boot-Screen zeigt, wenn `SGCAudio.state === 'locked'` **und** das Intro Audio braucht (Verhalten Test 25 bleibt 1:1).

### 3.4 60-FPS-Hotpath ohne Idle-Allokationen

Bestehende Standards (ROADMAP §5.4: Layout-Thrashing verbannt, Dirty-State-Caching, wiederverwendbare TypedArrays; HANDOFF §0.2: „FX-Hotpath ohne Idle-Allokationen“):

| Regel | Umsetzung in SGC-Audio |
|---|---|
| A1: Render-Loop (rAF, 60 FPS) ruft **keinen** Audio-Tick auf | Scheduler läuft auf eigenem `setInterval(25 ms)` mit 100-ms-Lookahead; rAF liest nur Analyser (`WINAMP.drawVis` bleibt host-seitig) |
| A2: Keine Allokation pro Frame/Tick/Event | Scheduler: fixe Integer-Zähler, keine Arrays/Strings; Event-Bus: Slot-Arrays + Wiederverwendungs-Payload-Objekt (§1.5); keine `new Array`/Objekt-Literal/Template-String in Tick-/Emissions-/Scheduler-Funktionen |
| A3: Node-Allokation nur pro **Note** (WebAudio-nötig), nie pro Frame | `OscillatorNode`/`BufferSource` bei Note-Trigger, `stop()`-Scheduling wie heute (`sound.js:1140-1153`); prozedurale Noise-Buffers werden gecacht (Pattern `drum808.js` `noise(ctx)` 1-s-Buffer) |
| A4: Analyser-Reads in host-Puffer | `SGCAudio.analyser.getWaveform(out)/getSpectrum(out)` — `out` wird vom Host (WINAMP) bereitgestellt (heute bereits wiederverwendbare TypedArrays, ROADMAP §5.4) |
| A5: Code-Gate | In den Scheduler-/Emissions-Funktionen: keine `new` (außer init), keine String-Konkattenation, keine Regex — als Review-Checkliste + T-AUD-15 (statischer Scan auf `new`/Template-Strings in Scheduler-Source, v1.1-automatisiert) |
| A6: Manueller Perf-Check pro M-Step | Chrome Performance-Panel: GC-Aktivität während 30 s Gameplay = 0 (Idle), CPU-Audio-Thread < 2 % |

---

## 4. Integrations-, Migrations- & Testplan (Task-Punkt 4)

### 4.1 Migrationsplan (schrittweise, jeder Schritt host-seitig verifizierbar)

| Schritt | Inhalt | Verifikation (host-seitig, deterministisch) |
|---|---|---|
| **M0** Skelett | `sgc-audio/sgc-audio.js` (Leerbahn: init/state/event-bus/Gain-Graph gegen injiziertes Context), `sgc-audio/README.md`; `sgc-audio` in ZIP-Scope-Liste der Build-Skripte | `node --check sgc-audio/sgc-audio.js`; `node test-browser.js` (377 grün, Verhalten unverändert); Build-Zip läuft, Größe unverändert |
| **M1** Kern-Extraktion | Gain-Graph, Unlock-Maschine, Event-Bus, `rack` (ReBirth), `sfx` (One-Shots + drum808-Banks), `analyser` ins Modul; `sound.js` delegiert (`SFX.*` → `SGCAudio.*`) | `node test-browser.js` grün (u. a. Test 5/14/23/25); Browser file://: Sound, Rack-Parameter, Oszilloskop unverändert; A6-Perf-Check |
| **M2** Pattern-Backend | `pattern.compile/evaluate`, `StrudelVoice`, Mini-Notation, AST-Normalisierung, prozedurale Sample-Bänke, Fallback-Synth → `SGCAudio.pattern`; Host registriert `strudel-web`-Backend (ersetzt Connect-Hook) | alle Compile-Tests (Test 1/5/10/20/21/37/38) grün; Chiptune-Modus-Toggle (Test 5) grün; Browser: Winamp + Live-Coding + strudel-web-REPL funktionieren |
| **M3** `.mod` | `format.mod.parse/play`, v1-Effektset, Timestretch, Period-Tabelle; Winamp-Tab-Eintrag für `kind:'mod'` (Host-UI) | T-MOD-01…07 (§4.2); Browser-Smoke: Demo-Mod (Nutzer-File) spielt; 30 s A6-Perf-Check |
| **M4** Streaming | `format.stream` (ogg/mp3), Capability-Probe, Fallback-Events, Host-Import-UI (Winamp „Import“) | T-STR-01…05; Browser: .ogg-Import (User-File) spielt, MP3-Probe-Verhalten je Browser; A6-Perf-Check |
| **M5** `.sid`-Meta | `format.sid.parse`, Jukebox-Metadaten-Einträge, Badge | T-SID-01…03; Browser: Jukebox zeigt C64-Meta-Einträge |
| **M6** Wrapper-Endbild & Aufräumen | `sound.js` = reiner Shim (Ziel ≤ 300 Zln. vs. 1769), Dead Code entfernen, `README.md`/`HANDOFF.md`/`ROADMAP.md §6.4 → ✅`/`game/README.md` aktualisieren, i18n-Keys für Import-UI in 9 Sprachen | `node test-browser.js` grün (377 + neue Tests); `node --check` alle `game/*.js`; file://-Browser-Durchlauf (Intro → Boot → Basis → Combat → Winamp → Import); git status clean |
| **M7** Release | ZIP + SHA-256 in `release/`, Portal-Download-Link, Captain's Log, Tag | ZIP < 1,474,560 B (Gate T-BUD-01); SHA-256 verifiziert; offline-Doppelklick-Test |

**Rückrollbar:** jeder M-Step ist ein separater Conventional-Commit (wie rebuild.ps1-C1…C12); `sound.js`-Shim hält die alte API, daher bleibt jedes Zwischenstadium lauffähig.

### 4.2 Testplan (Erweiterung `test-browser.js`)

**Harness-Erweiterung (einmalig, deterministisch):** `FakeAudioContext`-Stub neben den existierenden Mocks (`test-browser.js:42-88`):
```js
// Methoden (alle no-op-Graph, aber Parameter & Scheduling-Zeiten werden protokolliert):
// createGain/createBiquadFilter/createWaveShaper/createDelay/createAnalyser
// createOscillator/createBufferSource/createBuffer, currentTime (steuerbares Clock-Objekt),
// resume(), sampleRate 44100, destination; ctx.decodeAudioData(bytes) →
//   resolve, wenn Magic-Bytes = Test-Fixture (z. B. 'OggS' / ID3/0xFFB), sonst reject
```
Damit sind Graph-Aufbau, Scheduling-Zeiten, Gain-Werte und Fallback-Ketten **vollständig deterministisch** prüfbar, ohne echtes WebAudio.

**Neue Prüfungen (Ziel: 377 → ≈ 410+):**

| ID | Prüfung |
|---|---|
| T-AUD-01 | `sgc-audio.js` lädt im Node-Harness (window/global/module-Guards, kein DOM-Zugriff) |
| T-AUD-02 | `init()` erzeugt genau ein Context-Objekt (injizierbar), idempotent |
| T-AUD-03 | State-Maschine: `idle→locked→running` via `unlock()`; `suspend`-Event bei simuliertem Tab-Verlust |
| T-AUD-04 | `setVolume`/`setMuted`/`setBusGain`: Gain-Werte exakt; Persistenz-Key `sgc_volume` (Vertrag Test 14/23) |
| T-AUD-05 | Gain-Graph: alle Knoten verbunden (music/sfx/stream → master → analyser → destination), Bass-Chain (Biquad→WaveShaper) in musicBus |
| T-AUD-06 | Event-Bus: `on/off/emit` Reihenfolge; `off` während Emission sicher (swap-and-pop); max. 8 Slots/Event |
| T-AUD-07 | `rack.setParam`-Clamps: cutoff 40…10000, resonance 0.1…25 (Vertrag Test 5), Distortion-Kurve ändert sich |
| T-AUD-08 | `rack.setSoundBank` Kick/Hat/Bass (Vertrag Test 5: tr808/tb303_sq) |
| T-AUD-09 | `sfx.trigger('shoot')` u. a.: Scheduled-Events am FakeAudioContext mit erwarteten Frequenz-Parametern (spot-check 2–3 One-Shots) |
| T-AUD-10 | `noteOn/noteOff`: Live-Bass-Stimme nutzt ReBirth-Parameter (cutoff/tune), Note-Off rampet Gain |
| T-AUD-11 | `pattern.compile` deterministisch: gleicher Code → gleiche voices (Regression der Compile-Tests) |
| T-AUD-12 | Backend-Slot: `backend.register('strudel-web', …)` + `use()` schaltet `evaluate` um; `use('pattern')` zurück |
| T-AUD-13 | Analyser: `getWaveform/getSpectrum` lesen in host-Puffer (keine interne Allokation, Pufferlänge = fftSize) |
| T-AUD-14 | Wrapper-Parität: `SFX.playTrack/pause/stop/toggle/toggleMusic/triggerDrum/playLiveNote/stopLiveNote/setVolume/setSoundBank/setRebirthParam/music` delegieren 1:1 (Signatur-Spot-Checks) |
| T-AUD-15 | (v1.1) Statisch-Scan: keine `new`/Template-Strings in Scheduler-/Emissions-Funktionen des Moduls |
| T-MOD-01 | `.mod`-Parse Fixture: byte-genau konstruiertes Minimal-MOD (31 Sample-Header, 1 Pattern mit 2 Noten, 1 Sample „KICK“, Speed 6, BPM 125) → alle Felder exakt |
| T-MOD-02 | Speed 40 → Timestretch-Faktor = 32/40 (exakt), Speed-Reset auf 6 (Port-Check `mod_player.c:155-168`) |
| T-MOD-03 | Signatur-Validierung: „M.K.“ ok, „FLUX“ → `error{mod_bad_signature}`; „FLT8“ → `error{mod_8ch_unsupported}` |
| T-MOD-04 | Period-Tabelle: 214→C4 (≈261.6 Hz), 127→A4 (≈440 Hz), Log-Interpolation 127…214 monoton; Fine-Tune-Bereich 0x00…0xFF → playbackRate-Monotonie |
| T-MOD-05 | Scheduler-Determinismus: FakeAudioContext-Clock → Zeilen-Trigger bei 125 BPM/Speed 6 im Raster 6 Ticks; `Dxx`-Break springt auf Ziel-Row |
| T-MOD-06 | Sample-Load: 8-bit→Float32-Konversion exakt (Spot-Bytes), Loop-Parameter (loopLen>2) |
| T-MOD-07 | (Browser-Smoke, manuell in M3) Referenz-Mod (z. B. aus Test-Korpus) klanglich: Tempo/Tonhöhe/Loop plausibel, kein Crash über 60 s |
| T-SID-01 | PSID-Fixture: Magic/Chip/Autor/Titel/Start/Speed/Play-Positions/Sample-Base exakt |
| T-SID-02 | Nicht-PSID (z. B. 0x00) → `error{sid_bad_magic}` |
| T-SID-03 | `kind:'sid'`-Track-Registry-Eintrag mit Metadaten (Jukebox-Abfrage) |
| T-STR-01 | Capability-Probe: ogg-Fixture-Decode resolve → `capabilities.ogg=true`; mp3-Probe reject → `capabilities.mp3=false` + `format:capability`-Event |
| T-STR-02 | `playStream('ogg', …)` erfolgreich → BufferSource in streamBus, `duration` korrekt |
| T-STR-03 | `playStream('mp3', …)` bei `ok=false` → `error{mp3_unavailable}`, keine Exception |
| T-STR-04 | Falsche Magic-Bytes → `error{stream_decode_failed}`; > 10 s Fixture → `stream_too_long` |
| T-STR-05 | Data-URI-Load-Pfad (Base64→Bytes→playStream) |
| T-BUD-01 | Budget-Gate: Summe ZIP-Scope-Dateien < 1,300,000 B raw |

**Regression-Gates (jeder M-Step, pflichtgemäß nach HANDOFF §0.5):**
1. `node test-browser.js` → 0 Fehler (alle 377 Bestands-Prüfungen + neue).
2. `node --check` für alle `game/*.js`, `sgc-audio/sgc-audio.js`, `test-browser.js`.
3. Browser file://-Smoke (Doppelklick `game/index.html`): Boot-Screen → Intro → Basis → Combat → Winamp-Tab → Rack → (ab M3) Mod-Import → (ab M4) ogg/mp3-Import.
4. Release-ZIP-Größe < 1,474,560 B; `git status` sauber.

---

## 5. Open Questions für den Kapitän (max. 3)

1. **Q1 — .sid-Wiedergabe-Tiefe:** Genügt für v1 PSID-Header + Jukebox-Metadaten + kuratierte `sid2mod`-Konversion (Empfehlung), oder soll der volllwertige 6581/6510-Emulator als **separates, opt-in Vendor-File** (nicht im Release-Kern) beauftragt werden — mit veranschlagtem +150–300 KB und eigenem Test-Budget?
2. **Q2 — .mp3-Garantie:** Ist die Fallback-Kette „Capability-Probe → `mp3_unavailable`-Event → Track grayouten“ akzeptabel (Empfehlung), oder verlangt die Inhaltspipeline für mp3-Tracks einen **obligatorischen .ogg-Zwilling** (Build-Tool-Check, v1.1) als harte Abhörsicherheit?
3. **Q3 — strudel-web-Bündelung:** Bleibt `strudel-web.js` (655,936 B) **host-optional** (nur SGC Command lädt es; Demo-Hosts laufen mit dem Kern-Fallback-Compiler — Empfehlung), oder soll SGC-Audio es als Standard-Abhängigkeit des Pakets behandeln (Jede-Host-zahlt-640-KiB)?

---

## 6. Quellen & Referenzen

* `game/sound.js` — SFX-Objekt (1157-1746), `init` (1237-1317), Gain-Kette (1279-1305), Unlock-Globalen (1751-1761), ReBirth-Params (1162-1235), `STRUDEL` (575-1155), `ensureWebRepl` (636-742), Fallback-Synth (1038-1154), Sample-Builder (184-284), AST-Normalisierung (71-181), `STRUDEL_TRACKS` (417-558)
* `game/midi.js` — `parseMidi` (27-77), `analyzeMidi`/Krumhansl (80-118), `SONGGEN` (360-431), `THEME_MIDI` (434-906)
* `game/switch-angel.js` — Prebake (1-3), 20 Tracks (5-206), Exports (208-218)
* `game/drum808.js` — IIFE-DSP-Muster (injectable `ctx`/`dest`), 808-Metallfrequenzen (205.3…800 Hz)
* `game/sound-styles.js` — Style-Chain master→hp→lp→crush→analyser, `GFX_DEFAULT`
* `game/music-events.js`, `game/hit-tracks.js` — Inhaltsschicht (bleibt im Host)
* `game/index.html` — Boot-Screen (35-49), `#intro-audio` (52), Load-Order (95)
* `test-browser.js` — Harness-Mocks (42-88), File-List (94-118), Audio-Tests (1/5/10/14/20/21/22/23/25/28/37/38), Frame-Loop (1434-1441)
* STRUDELFORCE `archive/kiwi_return_2026-10-28/src/mod_player.c` — `mod_load` (112-203), Timestretch-Fix (155-168), `mod_mix_tick` (225-311), TFMX-Stubs (326-383)
* `ROADMAP.md` §6.4 (Zielvorgabe), §5.4 (60-FPS-Regeln); `HANDOFF.md` §0.2/§0.5 (Standards & Pflichten); `references/README.md` (Doku-Konvention); `scratch/build-zip.ps1:13` (ZIP-Scope)
* Format-Referenzen: ProTracker-`.mod`-Format (Period-Tabelle 48 Werte, C-2=1712…B++=28, Kalibrierung A=127≈A4/440 Hz), PSID/`.sid`-Header-Layout, MDN `AudioContext.decodeAudioData`

---

*Ende der Spezifikation. Nächster Schritt nach Kapitän-Freigabe (Q1–Q3): M0/M1 gemäß §4.1 — dann wird diese SPEC-Doc im Captain's Log referenziert und Phase 6.4 im ROADMAP auf 🟢/✅ fortgeschrieben.*
