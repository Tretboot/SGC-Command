/* =====================================================================
   SGC Command · onboarding.js (v0.59)
   Geführte Anfängertour: Spotlight-Overlay über alle Systeme
   (Basis, Räume/Personal, Forschung, Sternenkarte, Quests/Trupp,
   Tag-Ende). First-Run-Auto-Start + 🎓-Button im Header.
   Keys: onb.* (9 Sprachen, i18n-game / i18n-languages).
   ===================================================================== */
(function () {
  'use strict';
  var FLAG = 'sgc_onboarded_v1';
  var STEPS = [
    { target: 'nav button[data-tab="base"]',   tab: null },
    { target: '#pane-base',                    tab: 'base' },
    { target: '#research-btn',                 tab: null },
    { target: 'nav button[data-tab="map"]',    tab: 'map' },
    { target: 'nav button[data-tab="roster"]', tab: 'roster' },
    { target: '#go',                           tab: null }
  ];

  function T(k, a) { return (typeof I18N !== 'undefined' && I18N.T) ? I18N.T(k, a) : k; }
  function el() { return document.getElementById('sgc-onboard'); }
  function sfxClick() { try { if (typeof sfx === 'function') sfx('click'); } catch (e) {} }

  var OB = {
    active: false,
    idx: 0,
    _tk: 0,
    steps: STEPS,
    start: function () {
      if (typeof document === 'undefined' || !document.body) return;
      this.active = true; this.idx = 0; this.render();
    },
    stop: function (done) {
      this.active = false;
      var n = el(); if (n && n.parentNode && typeof n.parentNode.removeChild === 'function') n.parentNode.removeChild(n);
      if (done) { try { localStorage.setItem(FLAG, '1'); } catch (e) {} }
    },
    next: function () {
      if (this.idx < this.steps.length - 1) { this.idx++; this.render(); }
      else this.stop(true);
    },
    back: function () { if (this.idx > 0) { this.idx--; this.render(); } },
    skip: function () { this.stop(true); },
    rectFor: function (sel) {
      var e = null;
      try { e = document.querySelector ? document.querySelector(sel) : null; } catch (err) { e = null; }
      var w = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1280;
      var h = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 720;
      if (!e || !e.getBoundingClientRect) return { left: w / 2 - 160, top: h / 2 - 90, width: 320, height: 180 };
      var r = e.getBoundingClientRect();
      if (!r || (!r.width && !r.height)) return { left: w / 2 - 160, top: h / 2 - 90, width: 320, height: 180 };
      return r;
    },    renders: 0,
    reposition: function () {
      var n = el(); if (!n || !this.active) return;
      var st = this.steps[this.idx];
      var r = this.rectFor(st.target);
      var pad = 6;
      var kids = n.childNodes || [];
      var sp = kids[0], card = kids[1];
      if (sp && sp.style) {
        sp.style.left = (r.left - pad) + 'px'; sp.style.top = (r.top - pad) + 'px';
        sp.style.width = (r.width + pad * 2) + 'px'; sp.style.height = (r.height + pad * 2) + 'px';
      }
      if (card && card.style) {
        var vw = (typeof window !== 'undefined' && window.innerHeight) || 720;
        var vx = (typeof window !== 'undefined' && window.innerWidth) || 1280;
        card.style.left = Math.max(8, Math.min(r.left - pad, vx - 356)) + 'px';
        var top = r.top + r.height + pad + 10;
        if (r.top + r.height + pad + 200 > vw) top = Math.max(8, r.top - pad - 200);
        card.style.top = top + 'px';
      }
    },
    render: function () {
      this.renders++;
      var self = this, st = this.steps[this.idx], last = (this.idx === this.steps.length - 1);
      var n = el();
      if (!n) {
        n = document.createElement('div');
        n.id = 'sgc-onboard';
        n.style.cssText = 'position:fixed;inset:0;z-index:9600;pointer-events:auto;';
      }
      if (!n.parentNode && typeof document.body.appendChild === 'function') document.body.appendChild(n);
      var addC = function (x) { if (n && typeof n.appendChild === 'function') n.appendChild(x); };
      n.innerHTML = '';
      var sp = document.createElement('div');
      var r = this.rectFor(st.target);
      var pad = 6;
      sp.style.cssText = 'position:absolute;pointer-events:none;border:2px solid #e8b040;border-radius:10px;' +
        'box-shadow:0 0 0 9999px rgba(2,6,16,.72);transition:all .25s ease;left:' + (r.left - pad) + 'px;top:' + (r.top - pad) +
        'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px;';
      addC(sp);
      var card = document.createElement('div');
      var vw = (typeof window !== 'undefined' && window.innerHeight) || 720;
      var vx = (typeof window !== 'undefined' && window.innerWidth) || 1280;
      card.style.cssText = 'position:absolute;pointer-events:auto;max-width:340px;background:#0d1522;border:1px solid #e8b040;' +
        'border-radius:10px;padding:14px 16px;font-family:monospace;color:#e2e8f0;box-shadow:0 8px 30px rgba(0,0,0,.6);' +
        'left:' + Math.max(8, Math.min(r.left - pad, vx - 356)) + 'px;top:' + (r.top + r.height + pad + 10) + 'px;';
      if (r.top + r.height + pad + 200 > vw) card.style.top = Math.max(8, r.top - pad - 200) + 'px';
      card.innerHTML =
        '<div style="font-size:10px;color:#e8b040;letter-spacing:1px;margin-bottom:6px">' + T('onb.step', [this.idx + 1, this.steps.length]) + ' · SGC COMMAND</div>' +
        '<div style="font-size:14px;font-weight:bold;color:#fff;margin-bottom:6px">' + T('onb.s' + (this.idx + 1) + '.t') + '</div>' +
        '<div style="font-size:12px;line-height:1.5;color:#cbd5e1;margin-bottom:10px">' + T('onb.s' + (this.idx + 1) + '.b') + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        (this.idx > 0 ? '<button id="onb-back" style="pointer-events:auto;background:#1e293b;border:1px solid #475569;color:#cbd5e1;border-radius:6px;padding:5px 10px;font-size:11px;cursor:pointer">' + T('onb.back') + '</button>' : '') +
        '<button id="onb-skip" style="pointer-events:auto;background:transparent;border:1px solid #334155;color:#64748b;border-radius:6px;padding:5px 10px;font-size:11px;cursor:pointer">' + T('onb.skip') + '</button>' +
        '<button id="onb-next" style="pointer-events:auto;background:#b45309;border:1px solid #f59e0b;color:#fef3c7;border-radius:6px;padding:5px 12px;font-size:11px;font-weight:bold;cursor:pointer">' + (last ? T('onb.done') : T('onb.next')) + '</button>' +
        '</div>';
      addC(card);
      var bn = document.getElementById('onb-next');
      if (bn) bn.onclick = function () { sfxClick(); self.next(); };
      var bb = document.getElementById('onb-back');
      if (bb) bb.onclick = function () { self.back(); };
      var bs = document.getElementById('onb-skip');
      if (bs) bs.onclick = function () { self.skip(); };
      if (st.tab && typeof setTab === 'function') { try { setTab(st.tab); } catch (e) {} }
      var tk = ++this._tk;
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { if (OB.active && OB._tk === tk) OB.reposition(); });
    }
  };

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('keydown', function (e) {
      if (OB.active && (e.key === 'Escape' || e.key === 'Esc')) OB.skip();
    });
  }

  if (typeof window !== 'undefined') {
    var W = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
    if (W) W.SGC_ONBOARD = OB;
    if (typeof globalThis !== 'undefined') globalThis.SGC_ONBOARD = OB;
    // First-Run: Tour automatisch starten, sobald das Basis-UI sichtbar ist
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      var done = false;
      try { done = !!localStorage.getItem(FLAG); } catch (e) { done = true; }
      if (done || OB.active || tries > 90) { clearInterval(iv); return; }
      var base = typeof document !== 'undefined' && document.getElementById && document.getElementById('pane-base');
      var combat = document.getElementById('combat-overlay');
      var gate = document.getElementById('gate-overlay');
      var vis = base && (!base.style.display || base.style.display !== 'none');
      var cOff = !combat || combat.style.display === 'none';
      var gOff = !gate || gate.style.display === 'none';
      if (vis && cOff && gOff && typeof S !== 'undefined' && S && !S.over) { clearInterval(iv); OB.start(); }
    }, 2000);
    if (iv && typeof iv.unref === 'function') iv.unref();
  }
})();
