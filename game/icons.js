/* =====================================================================
   SGC Command · game/icons.js (v0.62 / N20)
   Eigene 16×16-Pixel-Icons als Data-URLs für die Build-Menüs
   (Kolonie & Off-World) — handgezeichnet, Zero-Dependency, mit
   Emoji-Fallback. Nutzt iconImg(name, size) → <img>-HTML oder ''.
   ===================================================================== */
(function () {
  'use strict';
  function P(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  var DRAW = {
    gate: function (c) { P(c,4,2,8,2,'#4fc3f7'); P(c,4,12,8,2,'#4fc3f7'); P(c,2,4,2,8,'#4fc3f7'); P(c,12,4,2,8,'#4fc3f7'); P(c,5,5,6,6,'#1e5fbf'); P(c,6,6,4,4,'#8ad8ff'); P(c,7,1,2,1,'#ff8a1f'); P(c,7,14,2,1,'#ff8a1f'); P(c,1,7,1,2,'#ff8a1f'); P(c,14,7,1,2,'#ff8a1f'); },
    gate_defense: function (c) { P(c,2,6,12,3,'#8a6d3b'); P(c,2,10,12,3,'#6d5530'); P(c,3,7,2,1,'#a58a52'); P(c,7,7,2,1,'#a58a52'); P(c,11,7,2,1,'#a58a52'); P(c,5,11,2,1,'#8a6d3b'); P(c,9,11,2,1,'#8a6d3b'); },
    mine: function (c) { P(c,3,3,6,2,'#8a92a0'); P(c,8,3,2,2,'#b0b8c4'); P(c,5,5,2,8,'#8a6a38'); P(c,9,9,4,4,'#e8c040'); P(c,10,10,2,2,'#fff3c4'); P(c,4,13,8,1,'#3a4048'); },
    lab: function (c) { P(c,6,2,4,2,'#c8e4ee'); P(c,7,4,2,3,'#c8e4ee'); P(c,5,7,6,6,'#c8e4ee'); P(c,6,9,4,3,'#4ade80'); P(c,7,10,1,1,'#d8ffe8'); P(c,10,12,4,2,'#5a626c'); },
    hangar: function (c) { P(c,4,7,8,3,'#7a8290'); P(c,6,5,4,2,'#8a92a0'); P(c,5,10,6,1,'#3a4048'); P(c,7,6,2,1,'#4ade80'); P(c,3,12,10,1,'#243248'); P(c,4,13,2,1,'#e8c040'); P(c,10,13,2,1,'#e8c040'); },
    reactor: function (c) { P(c,3,3,10,10,'#3a4048'); P(c,3,3,10,1,'#5a626c'); P(c,8,4,3,4,'#e8c040'); P(c,6,7,4,3,'#e8c040'); P(c,7,10,3,3,'#e8c040'); P(c,5,13,6,1,'#243248'); },
    dome: function (c) { P(c,3,9,10,4,'#164e63'); P(c,4,7,8,2,'#0e7490'); P(c,6,5,4,2,'#22d3ee'); P(c,7,6,2,1,'#a5f3fc'); P(c,2,13,12,1,'#3a4048'); },
    hospital: function (c) { P(c,3,3,10,10,'#f8fafc'); P(c,7,5,2,6,'#dc2626'); P(c,5,7,6,2,'#dc2626'); P(c,3,3,10,1,'#e2e8f0'); },
    barracks: function (c) { P(c,3,12,10,1,'#3a4048'); P(c,8,3,1,2,'#6a7a4a'); P(c,5,5,7,7,'#4a5a3a'); P(c,6,6,5,5,'#5a6a4a'); P(c,7,8,3,4,'#2a3a22'); P(c,4,10,9,2,'#4a5a3a'); },
    obelisk: function (c) { P(c,7,2,2,10,'#8a7a5a'); P(c,6,1,4,2,'#b0a080'); P(c,5,12,6,2,'#5a5040'); P(c,7,4,2,1,'#e8c040'); P(c,7,7,2,1,'#e8c040'); P(c,7,10,2,1,'#e8c040'); },
    zat_battery: function (c) { P(c,9,2,3,5,'#7dd3fc'); P(c,7,6,3,4,'#38bdf8'); P(c,9,9,3,5,'#7dd3fc'); P(c,8,4,1,2,'#e0f2fe'); P(c,10,11,1,2,'#e0f2fe'); P(c,3,13,10,1,'#3a4048'); },
    barricade: function (c) { P(c,2,5,12,3,'#8a6d3b'); P(c,2,9,12,3,'#6d5530'); P(c,4,6,2,1,'#a58a52'); P(c,9,10,2,1,'#8a6d3b'); P(c,2,4,12,1,'#5a4526'); },
    turret: function (c) { P(c,6,8,4,6,'#5a626c'); P(c,5,13,6,1,'#3a4048'); P(c,7,4,2,4,'#8a92a0'); P(c,8,2,5,2,'#3a4048'); P(c,12,2,2,2,'#ef4444'); P(c,6,9,4,1,'#b0b8c4'); },
    bunker: function (c) { P(c,2,6,12,8,'#6b7280'); P(c,2,6,12,1,'#9ca3af'); P(c,4,9,8,2,'#1f2937'); P(c,5,12,2,2,'#374151'); P(c,9,12,2,2,'#374151'); },
    aegis: function (c) { P(c,7,3,2,10,'#8a7a5a'); P(c,6,2,4,1,'#b0a080'); P(c,5,13,6,1,'#5a5040'); P(c,4,5,1,6,'#22d3ee'); P(c,11,5,1,6,'#22d3ee'); P(c,7,6,2,2,'#a5f3fc'); },
    obs_tower: function (c) { P(c,6,4,4,10,'#1f2937'); P(c,5,14,6,1,'#111827'); P(c,6,4,4,1,'#374151'); P(c,7,2,2,2,'#ef4444'); P(c,7,8,2,1,'#4b5563'); P(c,6,11,4,1,'#374151'); }
  };
  function iconImg(name, size) {
    try {
      if (typeof document === 'undefined' || !document.createElement) return '';
      var cv = document.createElement('canvas');
      cv.width = 16; cv.height = 16;
      var c = cv.getContext('2d');
      if (!c) return '';
      P(c, 0, 0, 16, 16, '#0d1522');
      P(c, 0, 0, 16, 1, '#243248'); P(c, 0, 15, 16, 1, '#243248');
      P(c, 0, 0, 1, 16, '#243248'); P(c, 15, 0, 1, 16, '#243248');
      var fn = DRAW[name];
      if (fn) fn(c);
      else { P(c, 4, 4, 8, 8, '#5a626c'); P(c, 4, 4, 8, 1, '#8a92a0'); P(c, 7, 4, 2, 8, '#3a4048'); }
      var px = size || 16;
      return '<img src="' + cv.toDataURL() + '" width="' + px + '" height="' + px + '" style="image-rendering:pixelated;vertical-align:-3px" alt="">';
    } catch (e) { return ''; }
  }
  if (typeof globalThis !== 'undefined') { globalThis.iconImg = iconImg; globalThis.SGC_ICON_NAMES = Object.keys(DRAW); }
  if (typeof window !== 'undefined') { window.iconImg = iconImg; window.SGC_ICON_NAMES = Object.keys(DRAW); }
})();