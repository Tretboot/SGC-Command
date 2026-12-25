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
  // v0.62 (N20 / P2–P4): power>0 = Versorgung (Reaktor), power<0 = Verbrauch; def = Verteidigung (P3)
  var TYPES = {
    pad: { icon: '◎', cost: {}, power: 0, def: 1, prod: {} },
    mine: { icon: '⛏', cost: { ore: 30 }, power: -2, def: 0, prod: { ore: 8 } },
    farm: { icon: '🌾', cost: { ore: 25, food: 5 }, power: -1, def: 0, prod: { food: 6 } },
    lab: { icon: '🔬', cost: { ore: 40 }, power: -3, def: 0, prod: { rp: 4 } },
    reactor: { icon: '⚡', cost: { ore: 45 }, power: 8, def: 0, prod: {} },
    barracks: { icon: '🏕', cost: { ore: 30, food: 10 }, power: -1, def: 3, prod: {} },
    turret: { icon: '🗼', cost: { ore: 35 }, power: -2, def: 4, prod: {} }
  };
  var SGC_OUTPOST = {
    W: W, H: H, TYPES: TYPES,
    st: null,
    newOutpost: function (planetId) {
      var grid = new Array(W * H).fill(null);
      grid[(H >> 1) * W + (W >> 1)] = 'pad';
      this.st = { planet: planetId || 'unknown', grid: grid, res: { ore: 100, food: 50, rp: 0 }, day: 1, pops: 2, threat: 1, wave: 0, log: [] };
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
    // v0.62 (N20 / P2): Ökonomie-Ketten — Power-Bilanz, Rationen, Populations-Wachstum,
    // Labor-Abhängigkeit (Erz→RP), Skill-Bonus (Team ≥ 3). P3: Bedrohung + Wellen-Events.
    tick: function () {
      if (!this.st) return null;
      var st = this.st;
      var supply = 0, use = 0;
      st.grid.forEach(function (t) {
        if (!t) return;
        var pw = (TYPES[t] && TYPES[t].power) || 0;
        if (pw > 0) supply += pw; else use += -pw;
      });
      var brownout = use > supply;
      var mult = brownout ? 0.5 : 1;
      var prod = { ore: 0, food: 0, rp: 0 };
      var labCount = 0, barracksCount = 0;
      st.grid.forEach(function (t) {
        if (!t) return;
        var p = (TYPES[t] && TYPES[t].prod) || {};
        prod.ore += (p.ore || 0);
        prod.food += (p.food || 0);
        if (p.rp) labCount++;
        if (t === 'barracks') barracksCount++;
      });
      prod.ore = Math.floor(prod.ore * mult);
      prod.food = Math.floor(prod.food * mult);
      var oreForLabs = labCount * 4;
      if (labCount) {
        if (st.res.ore >= oreForLabs) {
          st.res.ore -= oreForLabs;
          var skill = st.pops >= 3 ? labCount : 0;
          prod.rp = Math.floor((labCount * 4 + skill) * mult);
        } else {
          prod.rp = 0;
          st.log.push('🔬 Labore ohne Erz — Forschung ruht.');
        }
      }
      st.res.ore += prod.ore;
      st.res.food += prod.food;
      st.res.rp += prod.rp;
      st.log.push('📦 Tag ' + (st.day + 1) + ': ⛏+' + prod.ore + ' 🍞+' + prod.food + ' 🔬+' + prod.rp);
      // P2: Rationen & Bevölkerung
      st.res.food -= st.pops;
      if (st.res.food < 0) {
        st.res.food = 0;
        st.pops = Math.max(0, st.pops - 1);
        st.log.push('🍞 Rationen erschöpft — ein Siedler verlässt den Outpost.');
      } else if (barracksCount > 0 && st.res.food >= st.pops * 3 && st.pops < 12) {
        st.pops += 1;
        st.log.push('👥 Neue Siedler eingetroffen (' + st.pops + ').');
      }
      st.day += 1;
      // P3: Bedrohung steigt alle 3 Tage; Welle jeden 5. Tag
      if (st.day % 3 === 0) st.threat += 1;
      var waveRes = null;
      if (st.day % 5 === 0) {
        st.wave += 1;
        var defP = 0;
        st.grid.forEach(function (t) { if (t) defP += (TYPES[t] && TYPES[t].def) || 0; });
        var waveStr = 2 + st.threat + st.wave;
        if (defP >= waveStr) {
          st.res.ore += 15;
          waveRes = 'win';
          st.log.push('🛡 Welle ' + st.wave + ' abgewehrt (Def ' + defP + ' ≥ ' + waveStr + ') — Beute +15 Erz.');
        } else {
          var idxs = [];
          st.grid.forEach(function (t, i) { if (t && t !== 'pad') idxs.push(i); });
          if (idxs.length) st.grid[idxs[Math.floor(Math.random() * idxs.length)]] = null;
          st.pops = Math.max(0, st.pops - 1);
          waveRes = 'loss';
          st.log.push('💥 Welle ' + st.wave + ' durchgebrochen (Def ' + defP + ' < ' + waveStr + ') — Struktur zerstört!');
        }
      }
      if (brownout) st.log.push('⚡ Brownout (' + use + '/' + supply + ') — Produktion gedrosselt.');
      if (st.log.length > 8) st.log = st.log.slice(-8);
      this.save();
      return { ore: prod.ore, food: prod.food, rp: prod.rp, power: supply - use, pops: st.pops, threat: st.threat, wave: waveRes };
    },
    // P3: Taktik-Map aus dem gebauten Layout (Gebäude = Deckung 'H', Korridore = offen '.', Pad = 'G')
    defenseMap: function () {
      if (!this.st) return null;
      var rows = [];
      for (var y = 0; y < H; y++) {
        var row = '';
        for (var x = 0; x < W; x++) {
          var t = this.st.grid[y * W + x];
          row += t === 'pad' ? 'G' : (t ? 'H' : '.');
        }
        rows.push(row);
      }
      return { w: W, h: H, rows: rows, planet: this.st.planet };
    },
    // P4: Kampagne-Brücke — Passiv-Boni aus der Outpost-Produktion in die Hauptkampagne
    campaignBridge: function () {
      if (!this.st) return { ore: 0, rp: 0 };
      var prodOre = 0, prodRp = 0;
      this.st.grid.forEach(function (t) {
        if (!t) return;
        var p = (TYPES[t] && TYPES[t].prod) || {};
        prodOre += (p.ore || 0); prodRp += (p.rp || 0);
      });
      return { ore: Math.floor(prodOre / 4), rp: Math.floor(prodRp / 4) };
    },
    applyCampaignBonus: function () {
      var b = this.campaignBridge();
      try {
        if (typeof S !== 'undefined' && S) {
          if (S.res) S.res.ore = (S.res.ore || 0) + b.ore;
          if (S.research) S.research.rp = (S.research.rp || 0) + b.rp;
        }
      } catch (e) { /* noop */ }
      return b;
    }
  };
  var Wg = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  if (Wg) {
    Wg.SGC_OUTPOST = SGC_OUTPOST;
    if (typeof globalThis !== 'undefined') globalThis.SGC_OUTPOST = SGC_OUTPOST;
  }
})();