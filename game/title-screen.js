/* =====================================================================
   SGC Command · title-screen.js (v0.43) – Full-Bleed Stargate Launch Backdrop
   Lebendiger, rahmenloser Cheyenne-Mountain-Startbildschirm mit animiertem
   Stargate-Ring, Sternenfeld und subtilen taktischen UI-Sounds.
   ===================================================================== */
(function () {
  'use strict';
  let _raf = 0;
  function chirp(f, d, v) { try { if (typeof SFX !== 'undefined' && SFX.ctx && !SFX.muted) SFX.tone(f, d, 'triangle', v); } catch (e) { } }

  function drawBootBackdrop(now) {
    const bs = document.getElementById('boot-screen');
    const cv = document.getElementById('boot-bg-cv');
    if (!bs || !cv || bs.style.display === 'none') { _raf = 0; return; }
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.5;
    const t = now * 0.001;

    // Deep NORAD tactical space gradient
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, W * 0.65);
    bg.addColorStop(0, '#0b1e36');
    bg.addColorStop(0.45, '#07101f');
    bg.addColorStop(1, '#03060c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle tactical radar grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Starfield
    for (let i = 0; i < 85; i++) {
      const sx = ((i * 197.3 + t * (4 + (i % 5))) % W);
      const sy = ((i * 113.7) % H);
      const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.1 + i));
      ctx.fillStyle = `rgba(186, 230, 253, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, (i % 3 === 0) ? 2 : 1.3, (i % 3 === 0) ? 2 : 1.3);
    }

    // Event Horizon shimmer glow
    const R = Math.min(W, H) * 0.34;
    const eh = ctx.createRadialGradient(cx, cy, 10, cx, cy, R);
    eh.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    eh.addColorStop(0.55, 'rgba(14, 116, 144, 0.16)');
    eh.addColorStop(0.88, 'rgba(2, 132, 199, 0.06)');
    eh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eh;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

    // Ripple rings
    for (let k = 0; k < 4; k++) {
      const rr = ((t * 42 + k * (R / 4)) % R);
      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.22 * (1 - rr / R)).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
    }

    // Outer Stargate naquadah ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
    ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();

    // Rotating glyph track
    ctx.rotate(t * 0.14);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 10]);
    ctx.beginPath(); ctx.arc(0, 0, R - 12, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 9 Chevrons (7 glowing warm gold/amber)
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2 / 9);
      const px = cx + Math.cos(a) * R;
      const py = cy + Math.sin(a) * R;
      const active = i < 7;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = active ? '#f59e0b' : '#334155';
      ctx.shadowColor = active ? '#f59e0b' : 'transparent';
      ctx.shadowBlur = active ? 14 : 0;
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(11, 8); ctx.lineTo(-11, 8); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _raf = requestAnimationFrame(drawBootBackdrop);
  }

  function install() {
    const bs = document.getElementById('boot-screen');
    if (!bs) return;
    const obs = (typeof MutationObserver !== 'undefined') ? new MutationObserver(function () {
      if (bs.style.display !== 'none' && !_raf && typeof requestAnimationFrame === 'function') {
        _raf = requestAnimationFrame(drawBootBackdrop);
      }
    }) : null;
    if (obs) obs.observe(bs, { attributes: true, attributeFilter: ['style'] });
    if (bs.style.display !== 'none' && typeof requestAnimationFrame === 'function') {
      _raf = requestAnimationFrame(drawBootBackdrop);
    }
    bs.addEventListener('pointerdown', function (e) {
      if (e.target.closest('select')) return;
      // v0.62 (N18): Ein-Klick-Vollbild — Instant-Start statt Portal-Sandwich
      try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen){const pN18=document.documentElement.requestFullscreen();if(pN18&&pN18.catch)pN18.catch(function(){});}}catch(errN18){/* noop */}
      setTimeout(function () { chirp(660, .07, .09); }, 25);
      setTimeout(function () { chirp(990, .10, .08); }, 110);
    });
  }
  let last = 0;
  document.addEventListener('pointerover', function (e) {
    const b = e.target.closest && e.target.closest('button,.menu-btn');
    if (!b || performance.now() - last < 70) return;
    last = performance.now();
    chirp(2100, .012, .022);
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('button,.menu-btn')) chirp(1100, .025, .045);
  }, true);
  if (document.readyState !== 'loading') install(); else document.addEventListener('DOMContentLoaded', install);
})();
