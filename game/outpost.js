/* =====================================================================
   SGC Command · outpost.js (v0.60 / N8-P1)
   Vertikal-Slice des Basenbau-Modus „Outpost" (Vision:
   references/BASE-BUILDING-VISION.md). Bei 0 anfangen: Grid-Bau von
   3 Raumtypen, Ressourcen-Loop, Tag-Tick, Save-Slot. Defense &
   Kampagne-Brücke folgen in P2/P3.
   ===================================================================== */
(function () {
  'use strict';
  var W = 12, H = 8;
  var TYPES = {
    pad: { icon: '◎', cost: {}, power: 0, prod: {} },
    mine: { icon: '⛏', cost: { ore: 30 }, power: 1, prod: { ore: 8 } },
    farm: { icon: '🌾', cost: { ore: 25, food: 5 }, power: 1, prod: { food: 6 } },
    lab: { icon: '🔬', cost: { ore: 40 }, power: 1, prod: { rp: 4 } }
  };
  var SGC_OUTPOST = {
    W: W, H: H, TYPES: TYPES,
    st: null,
    newOutpost: function (planetId) {
      var grid = new Array(W * H).fill(null);
      grid[(H >> 1) * W + (W >> 1)] = 'pad';
      this.st = { planet: planetId || 'unknown', grid: grid, res: { ore: 100, food: 50, rp: 0 }, day: 1, log: [] };
      this.save();
      return this.st;
    },
    load: function () {
      try {
        var raw = localStorage.getItem('sgc_outpost_v1');
        if (raw) { this.st = JSON.parse(raw); return this.st; }
      } catch (e) {}
      return null;
    },
    save: function () {
      try { localStorage.setItem('sgc_outpost_v1', JSON.stringify(this.st)); } catch (e) {}
    },
    at: function (x, y) { return this.st.grid[y * W + x]; },
    canBuild: function (type, x, y) {
      if (!this.st || !TYPES[type]) return false;
      if (x < 0 || y < 0 || x >= W || y >= H) return false;
      if (this.at(x, y) !== null) return false;
      var c = TYPES[type].cost;
      return (this.st.res.ore >= (c.ore || 0)) && (this.st.res.food >= (c.food || 0));
    },
    build: function (type, x, y) {
      if (!this.canBuild(type, x, y)) return { ok: false, msg: 'Bauplatz blockiert oder Ressourcen zu knapp.' };
      var c = TYPES[type].cost;
      this.st.res.ore -= (c.ore || 0);
      this.st.res.food -= (c.food || 0);
      this.st.grid[y * W + x] = type;
      this.st.log.push('🏗 ' + type + ' auf (' + x + ',' + y + ') gebaut.');
      this.save();
      return { ok: true, msg: type + ' gebaut.' };
    },
    tick: function () {
      if (!this.st) return null;
      var prod = { ore: 0, food: 0, rp: 0 };
      this.st.grid.forEach(function (t) {
        if (!t) return;
        var p = TYPES[t].prod;
        prod.ore += (p.ore || 0); prod.food += (p.food || 0); prod.rp += (p.rp || 0);
      });
      this.st.day += 1;
      this.st.res.ore += prod.ore; this.st.res.food += prod.food; this.st.res.rp += prod.rp;
      this.st.log.push('📦 Tag ' + this.st.day + ': ⛏+' + prod.ore + ' 🍞+' + prod.food + ' 🔬+' + prod.rp);
      if (this.st.log.length > 8) this.st.log = this.st.log.slice(-8);
      this.save();
      return prod;
    }
  };
  var Wg = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  if (Wg) {
    Wg.SGC_OUTPOST = SGC_OUTPOST;
    if (typeof globalThis !== 'undefined') globalThis.SGC_OUTPOST = SGC_OUTPOST;
  }
})();