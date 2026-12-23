/* =====================================================================
   SGC Command · day-sequence.js (v0.60 / N2)
   End-Turn-Zwischensequenz: Sonne unter → Lichter an & Leute laufen →
   Sonne wieder auf. Skippbar per Klick. Keine Abhängigkeiten.
   In Test-/Mock-Umgebungen (kein HTMLCanvasElement) läuft cb() sofort.
   ===================================================================== */
(function () {
  'use strict';
  var DUR = 2600;
  function play(cb) {
    if (typeof HTMLCanvasElement === 'undefined' || typeof document === 'undefined' || !document.body) {
      if (typeof cb === 'function') cb();
      return;
    }
    var ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9400;cursor:pointer;';
    var cv = document.createElement('canvas');
    cv.width = 960; cv.height = 540;
    cv.style.cssText = 'width:100%;height:100%;display:block;';
    ov.appendChild(cv);
    document.body.appendChild(ov);
    var c = cv.getContext('2d');
    var t0 = null, done = false;
    function finish() {
      if (done) return; done = true;
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (typeof cb === 'function') cb();
    }
    ov.onclick = finish;
    function lerp(a, b, t) { return a + (b - a) * t; }
    function sky(t) {
      // 0..0.35 Sunset, 0.35..0.65 night, 0.65..1 sunrise
      var top, bot;
      if (t < 0.35) { var k = t / 0.35; top = [lerp(20, 8, k), lerp(26, 10, k), lerp(46, 24, k)]; bot = [lerp(232, 120, k), lerp(140, 60, k), lerp(60, 40, k)]; }
      else if (t < 0.65) { top = [6, 8, 18]; bot = [16, 22, 40]; }
      else { var k2 = (t - 0.65) / 0.35; top = [lerp(6, 24, k2), lerp(8, 30, k2), lerp(18, 52, k2)]; bot = [lerp(16, 240, k2), lerp(22, 160, k2), lerp(40, 90, k2)]; }
      return 'rgb(' + top.map(Math.round).join(',') + ')|rgb(' + bot.map(Math.round).join(',') + ')';
    }
    function frame(ts) {
      if (done) return;
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / DUR);
      var cols = sky(t).split('|');
      var g = c.createLinearGradient(0, 0, 0, 540);
      g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
      c.fillStyle = g; c.fillRect(0, 0, 960, 540);
      // stars at night
      if (t > 0.3 && t < 0.72) {
        c.fillStyle = 'rgba(255,255,255,' + (0.7 * Math.sin((t - 0.3) / 0.42 * Math.PI)) + ')';
        for (var i = 0; i < 40; i++) { var sx = (i * 97) % 960, sy = (i * 53) % 260; c.fillRect(sx, sy, 2, 2); }
      }
      // sun / moon arc
      var ang = Math.PI * (0.15 + 0.7 * t);
      var cx = 480 - Math.cos(ang) * 380, cy = 400 - Math.sin(ang) * 300;
      if (t < 0.4 || t > 0.62) {
        c.fillStyle = t < 0.4 ? '#fbbf24' : '#fde68a';
        c.beginPath(); c.arc(cx, cy, 26, 0, 7); c.fill();
      } else {
        c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(960 - cx, 140, 14, 0, 7); c.fill();
      }
      // horizon + base silhouette
      c.fillStyle = '#0b1220'; c.fillRect(0, 400, 960, 140);
      c.fillStyle = '#111c30';
      for (var b = 0; b < 7; b++) { c.fillRect(60 + b * 130, 360 - (b % 3) * 18, 90, 40 + (b % 3) * 18); }
      // lights on at night, off at day
      var lit = (t > 0.34 && t < 0.68) ? 1 : 0;
      for (var w = 0; w < 21; w++) {
        var wx = 70 + w * 44, wy = 372 + (w % 2) * 12;
        c.fillStyle = lit ? (w % 3 === 0 ? '#fde68a' : '#7dd3fc') : '#1e293b';
        c.fillRect(wx, wy, 8, 6);
      }
      // walking people at dusk/dawn
      var walkers = 4;
      for (var p = 0; p < walkers; p++) {
        var px = ((t * 900 + p * 240) % 1000) - 20;
        var py = 428 + (p % 2) * 14;
        c.fillStyle = '#e2e8f0';
        c.fillRect(px, py - 10, 4, 8);
        c.beginPath(); c.arc(px + 2, py - 12, 3, 0, 7); c.fill();
        c.fillStyle = '#0b1220';
        c.fillRect(px + 1, py - 2, 1, 4); c.fillRect(px + 3, py - 2, 1, 4);
      }
      // caption
      c.fillStyle = 'rgba(226,232,240,.85)';
      c.font = '13px monospace'; c.textAlign = 'center';
      var cap = t < 0.35 ? '☀ Der Tag neigt sich dem Ende zu…' : (t < 0.65 ? '🌙 Nachtwache: Lichter an, Korridore leben…' : '🌅 Ein neuer Tag über Cheyenne Mountain…');
      c.fillText(cap, 480, 60);
      c.fillStyle = 'rgba(148,163,184,.6)'; c.font = '10px monospace';
      c.fillText('(Klick zum Überspringen)', 480, 528);
      if (t >= 1) { finish(); return; }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame);
      else finish();
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame);
    else finish();
  }
  var W = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  if (W) {
    W.SGC_DAYSEQ = { play: play };
    if (typeof globalThis !== 'undefined') globalThis.SGC_DAYSEQ = { play: play };
  }
})();