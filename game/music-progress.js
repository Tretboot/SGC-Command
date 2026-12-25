/* =====================================================================
   SGC Command · music-progress.js (v0.41 — Dynamic 4-Stage Planet Engine)
   1) Freischaltung der kuratierten Codevault-Songs (sa_ + hit_) über
      entdeckte Planeten.
   2) Dynamische 4-Stufen-Planetenmusik (PLANET_THEMES):
      Stage 0 (Recon/Landung) -> Stage 1 (Kontakt/Schuss) ->
      Stage 2 (Feuergefecht/Verwundung) -> Stage 3 (Boss/Climax).
      Schaltet sanft zwischen echten mehrstufigen Arrangements um und
      passt Filter/Tension in STRUDEL an!
   ===================================================================== */
(function () {
  'use strict';
  var STARTER = [];
  var BIOME_TO_THEME = {
    desert: 'planet_abydos',
    jungle: 'planet_chulak',
    chulak: 'planet_chulak',
    nordic: 'planet_cimmeria',
    asgard: 'planet_cimmeria',
    mystic: 'planet_kheb',
    tollan: 'planet_tollana',
    city: 'planet_tollana',
    sgc: 'planet_tollana',
    volcanic: 'planet_proclarush',
    hatak: 'planet_proclarush',
    ancient: 'planet_dakara',
    langara: 'planet_langara',
    hebridan: 'planet_hebridan',
    // v0.62 (N20): Neue Biome → neue Tracks
    ash: 'planet_vesta',
    ocean: 'planet_pelagos',
    // v0.66 (N26): Neue Biome → neue Tracks
    aurora: 'planet_solenne',
    crystal: 'planet_vyra',
    // v0.62 (N21): Section-Themen (Schiff & Höhle)
    ship: 'planet_ship',
    cave: 'planet_cave',
    space: 'planet_space_combat',
    orbit: 'planet_space_combat'
  };
  var STAGE_NAMES = ['Recon / Ambient', 'Kontakt / Spannung', 'Gefecht / Feuer', 'Climax / Overdrive'];

  var MP = {
    starter: STARTER,
    biomeMap: BIOME_TO_THEME,
    stageNames: STAGE_NAMES,
    /* Liefert {trackKey: planetId} für alle Codevault-Songs (sa_ + hit_) */
    planetMap: function () {
      var map = {}, tracks = Object.keys(typeof STRUDEL_TRACKS !== 'undefined' ? STRUDEL_TRACKS : {})
        .filter(function (k) { return k.indexOf('sa_') === 0 || k.indexOf('hit_') === 0; });
      var planets = Object.keys(typeof PLANETS !== 'undefined' ? PLANETS : {}).filter(function (id) { return !PLANETS[id].sgc; });
      tracks.forEach(function (t, i) { if (planets.length) map[t] = planets[i % planets.length]; });
      // v0.48: Qwen4-Album „Local Dreams" — explizites Mapping: jeder Album-Song
      // landet auf seinem Themen-Planeten (q4_theme bleibt der sofort-freie Opener).
      var Q4_PLANET_MAP = { q4_abydos: 'abydos', q4_chulak: 'chulak', q4_cimmeria: 'cimmeria', q4_kheb: 'kheb' };
      Object.keys(Q4_PLANET_MAP).forEach(function (t) {
        if (typeof STRUDEL_TRACKS !== 'undefined' && STRUDEL_TRACKS[t]) map[t] = Q4_PLANET_MAP[t];
      });
      return map;
    },
    isUnlocked: function (key) {
      if (typeof S !== 'undefined' && S && Array.isArray(S.unlockedTracks) && S.unlockedTracks.indexOf(key) >= 0) return true;
      return false;
    },
    unlockForPlanet: function (planetId, silent) {
      var map = MP.planetMap();
      var unlockedAny = false;
      Object.keys(map).forEach(function (tKey) {
        if (map[tKey] === planetId && !MP.isUnlocked(tKey) && typeof unlockTrack === 'function') {
          if (unlockTrack(tKey, !!silent)) unlockedAny = true;
        }
      });
      if (!unlockedAny) {
        var nextKey = Object.keys(map).find(function (tKey) { return !MP.isUnlocked(tKey); });
        if (nextKey && typeof unlockTrack === 'function') unlockTrack(nextKey, !!silent);
      }
    },
    filter: function (list) { return list.filter(MP.isUnlocked); },

    /* ---- Dynamische 4-Stufen-Planeten-Engine (v0.41) ---- */
    _last: 0,
    _stage: 0,
    _activeBiomeTheme: null,

    getThemeForBiome: function (theme) {
      return BIOME_TO_THEME[theme] || 'planet_abydos';
    },

    resetCombat: function () {
      MP._stage = 0;
      MP._last = 0;
      MP._activeBiomeTheme = null;
      if (typeof STRUDEL !== 'undefined') {
        STRUDEL.dynamicStage = 0;
        STRUDEL.tension = 0.2;
      }
    },

    startBiomeTheme: function (biome, initialStage) {
      var key = MP.getThemeForBiome(biome);
      var st = Math.max(0, Math.min(3, initialStage || 0));
      MP._activeBiomeTheme = key;
      MP._stage = st;
      MP._last = Date.now();
      if (typeof unlockTrack === 'function') unlockTrack(key, true);
      if (typeof STRUDEL === 'undefined') return key;
      var tr = (typeof STRUDEL_TRACKS !== 'undefined' && STRUDEL_TRACKS[key]) || null;
      if (!tr) return key;
      STRUDEL.currentTrack = key;
      STRUDEL.dynamicStage = st;
      STRUDEL.tension = 0.2 + st * 0.26;
      var code = (tr.stages && tr.stages[st]) ? tr.stages[st] : tr.code;
      if (typeof SFX !== 'undefined') {
        try { STRUDEL.evaluate(code, !SFX.muted && SFX.musicEnabled); } catch (e) { }
        if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
      }
      return key;
    },

    // v0.62 (N21): Section-Musik — direkter Track-Key (Innenräume/Höhlen/Schiff)
    playTrackKey: function (key, initialStage) {
      if (typeof unlockTrack === 'function') unlockTrack(key, true);
      MP._activeBiomeTheme = key;
      var st = Math.max(0, Math.min(3, initialStage || 0));
      MP._stage = st;
      MP._last = Date.now();
      if (typeof STRUDEL === 'undefined') return key;
      var tr = (typeof STRUDEL_TRACKS !== 'undefined' && STRUDEL_TRACKS[key]) || null;
      if (!tr) return key;
      STRUDEL.currentTrack = key;
      STRUDEL.dynamicStage = st;
      STRUDEL.tension = 0.2 + st * 0.26;
      var code = (tr.stages && tr.stages[st]) ? tr.stages[st] : tr.code;
      if (typeof SFX !== 'undefined') {
        try { STRUDEL.evaluate(code, !SFX.muted && SFX.musicEnabled); } catch (e) { }
        if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
      }
      return key;
    },

    setStage: function (stage) {
      var st = Math.max(0, Math.min(3, stage || 0));
      MP._stage = st;
      MP._last = Date.now();
      if (typeof STRUDEL === 'undefined') return false;
      STRUDEL.dynamicStage = st;
      STRUDEL.tension = Math.min(1.0, 0.2 + st * 0.26);
      var tr = (typeof STRUDEL_TRACKS !== 'undefined') ? STRUDEL_TRACKS[STRUDEL.currentTrack] : null;
      if (!tr) return false;
      var code = (tr.stages && tr.stages[st]) ? tr.stages[st] : STRUDEL.mutateCode(tr.code, 0.25 + st * 0.22);
      try {
        STRUDEL.evaluate(code, typeof SFX !== 'undefined' && !SFX.muted && SFX.musicEnabled);
      } catch (e) { }
      if (typeof updateWinampDisplay === 'function') updateWinampDisplay();
      return true;
    },

    onCombatEvent: function (type) {
      if (typeof STRUDEL === 'undefined' || !STRUDEL.dynamicEnabled || STRUDEL.mode !== 'auto') return;
      var stage = 1;
      if (type === 'recon' || type === 'calm') stage = 0;
      else if (type === 'shot' || type === 'contact') stage = 1;
      else if (type === 'wound' || type === 'kill') stage = 2;
      else if (type === 'boss' || type === 'climax' || type === 'critical') stage = 3;
      var now = Date.now();
      if (stage <= MP._stage && now - MP._last < 7000) return;
      var nextStage = Math.max(MP._stage, stage);
      MP.setStage(nextStage);
    }
  };
  if (typeof globalThis !== 'undefined') globalThis.MUSIC_PROGRESS = MP;
})();
