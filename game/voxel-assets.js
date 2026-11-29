'use strict';
// ============================================================================
// SGC COMMAND v0.42 — 3D VOXEL ARCHITECTURAL ASSET KIT (game/voxel-assets.js)
// Zero-Dependency, Floppy-Budget (<12 KB) Multi-Part Procedural 3D Voxel Models:
//   - Wikinger-Langhäuser (Cimmeria / Nordic)
//   - Mittelalter-Burgen & Zinnen-Türme (Camelot)
//   - Stufen-Pyramiden & Goa'uld-Obelisken (Abydos)
//   - Ha'tak-, Asgard- & SGC-Raumschiff-Inneres (Bulkheads, Konsolen, Leitungen)
//   - Kheb Zen-Pagoden, Tollaner Kristall-Türme & Antiker-Monolithe
//   - Abgestürzte Goa'uld-Wracks (Death Glider / Al'kesh / Ha'tak Crash Sites)
//   - 3D Voxel MALP Aufklärungs-Rover & Leuchtende Entdecker-PoIs
// ============================================================================

const VOXEL_ASSETS = {
  // 1. Wikinger-Langhaus (Cimmeria / Nordic) — Steinsockel, Holzwände, Spitzdach, Giebelbalken, warmes Fenster, Kamin
  pushVikingLonghouse(gl, cx, y0, cz, damaged) {
    // Stone foundation plinth
    gl.pushBox(cx - 0.44, y0, cz - 0.42, cx + 0.44, y0 + 0.16, cz + 0.42, '#64748b', '#475569', 0.98);
    // Warm dark-oak timber walls
    const wallH = damaged ? 0.52 : 0.88;
    gl.pushBox(cx - 0.40, y0 + 0.16, cz - 0.36, cx + 0.40, y0 + 0.16 + wallH, cz + 0.36, '#7c4a2d', '#5c341e', 0.98);
    // Glowing amber hearth window on front/side
    gl.pushBox(cx - 0.12, y0 + 0.34, cz + 0.34, cx + 0.12, y0 + 0.56, cz + 0.39, '#fde047', '#f59e0b', 0.98);
    gl.pushBox(cx + 0.38, y0 + 0.36, cz - 0.10, cx + 0.42, y0 + 0.54, cz + 0.10, '#fde047', '#f59e0b', 0.98);
    if (!damaged) {
      // Steep pitched thatched/shingle Viking roof (3 stepped voxel eaves + ridge beam)
      gl.pushBox(cx - 0.48, y0 + 1.00, cz - 0.44, cx + 0.48, y0 + 1.18, cz + 0.44, '#92400e', '#78350f', 0.98);
      gl.pushBox(cx - 0.34, y0 + 1.18, cz - 0.42, cx + 0.34, y0 + 1.38, cz + 0.42, '#b45309', '#92400e', 0.98);
      gl.pushBox(cx - 0.18, y0 + 1.38, cz - 0.40, cx + 0.18, y0 + 1.56, cz + 0.40, '#d97706', '#b45309', 0.98);
      // Crossed Dragon-Head Ridge Timber Beam & Stone Chimney
      gl.pushBox(cx - 0.06, y0 + 1.56, cz - 0.46, cx + 0.06, y0 + 1.66, cz + 0.46, '#451a03', '#291002', 0.98);
      gl.pushBox(cx + 0.14, y0 + 1.28, cz - 0.24, cx + 0.28, y0 + 1.72, cz - 0.10, '#64748b', '#475569', 0.98);
    }
  },

  // 2. Mittelalter-Burg & Zinnen-Turm (Camelot / Nordic Keep)
  pushCastleTower(gl, cx, y0, cz, damaged, now) {
    const h = damaged ? 0.95 : 1.75;
    // Cut grey stone keep
    gl.pushBox(cx - 0.42, y0, cz - 0.42, cx + 0.42, y0 + h, cz + 0.42, '#94a3b8', '#64748b', 0.98);
    // Darker arched doorway / arrow slits
    gl.pushBox(cx - 0.12, y0, cz + 0.39, cx + 0.12, y0 + 0.46, cz + 0.45, '#1e293b', '#0f172a', 0.98);
    gl.pushBox(cx - 0.04, y0 + 0.72, cz + 0.40, cx + 0.04, y0 + 0.98, cz + 0.44, '#0f172a', '#020617', 0.98);
    if (!damaged) {
      // Parapet rim + 4 corner crenellations (Zinnen)
      const top = y0 + h;
      gl.pushBox(cx - 0.46, top - 0.08, cz - 0.46, cx + 0.46, top + 0.06, cz + 0.46, '#cbd5e1', '#64748b', 0.98);
      const cr = 0.14;
      for (const sx of [-0.32, 0.32]) {
        for (const sz of [-0.32, 0.32]) {
          gl.pushBox(cx + sx - cr, top + 0.06, cz + sz - cr, cx + sx + cr, top + 0.28, cz + sz + cr, '#e2e8f0', '#94a3b8', 0.98);
        }
      }
      // Flagpole + fluttering Camelot crimson/gold banner
      const flutter = Math.sin((now || 0) * 0.005 + cx) * 0.05;
      gl.pushBox(cx - 0.03, top + 0.06, cz - 0.03, cx + 0.03, top + 0.82, cz + 0.03, '#e2e8f0', '#94a3b8', 0.98);
      gl.pushBox(cx + 0.03, top + 0.54, cz - 0.02 + flutter, cx + 0.34, top + 0.78, cz + 0.04 + flutter, '#dc2626', '#b91c1c', 0.98);
      gl.pushBox(cx + 0.14, top + 0.62, cz - 0.03 + flutter, cx + 0.24, top + 0.70, cz + 0.05 + flutter, '#facc15', '#eab308', 0.98);
    }
  },

  // 3. Stufen-Pyramide & Goa'uld-Tempel (Abydos / Desert / Goa'uld)
  pushSteppedPyramid(gl, cx, y0, cz, golden, damaged, now) {
    const c1 = golden ? '#d97706' : '#d6b478';
    const s1 = golden ? '#92400e' : '#9a7640';
    const c2 = golden ? '#facc15' : '#e8cc96';
    const s2 = golden ? '#ca8a04' : '#b58b4c';
    gl.pushBox(cx - 0.45, y0, cz - 0.45, cx + 0.45, y0 + 0.48, cz + 0.45, c1, s1, 0.98);
    if (!damaged) {
      gl.pushBox(cx - 0.34, y0 + 0.48, cz - 0.34, cx + 0.34, y0 + 0.92, cz + 0.34, c2, s1, 0.98);
      gl.pushBox(cx - 0.22, y0 + 0.92, cz - 0.22, cx + 0.22, y0 + 1.30, cz + 0.22, c2, s2, 0.98);
      gl.pushPyramid(cx, y0 + 1.30, cz, 0.22, 0.55, '#fef08a', '#ca8a04', 0.98);
      // Glowing Goa'uld corner fire brazier
      const glow = 0.06 + Math.sin((now || 0) * 0.008 + cx) * 0.02;
      gl.pushBox(cx - 0.40, y0 + 0.48, cz + 0.30, cx - 0.28, y0 + 0.58 + glow, cz + 0.42, '#fb923c', '#ea580c', 0.98);
    }
  },

  // 4. Raumschiff-Inneres (Ha'tak / Asgard / SGC Bulkheads, Konsolen & Energieleitungen)
  pushShipInterior(gl, cx, y0, cz, theme, damaged, now) {
    const pulse = 0.5 + 0.5 * Math.sin((now || 0) * 0.005 + cx + cz);
    if (theme === 'hatak') {
      // Dark Goa'uld metallic hull bulkhead with golden Egyptian ribs + amber console
      const h = damaged ? 0.85 : 1.65;
      gl.pushBox(cx - 0.44, y0, cz - 0.44, cx + 0.44, y0 + h, cz + 0.44, '#334155', '#1e293b', 0.98);
      // Golden vertical frame ribs
      gl.pushBox(cx - 0.46, y0, cz - 0.46, cx - 0.34, y0 + h + 0.08, cz + 0.46, '#eab308', '#a16207', 0.98);
      gl.pushBox(cx + 0.34, y0, cz - 0.46, cx + 0.46, y0 + h + 0.08, cz + 0.46, '#eab308', '#a16207', 0.98);
      // Glowing amber crystal energy strip
      gl.pushBox(cx - 0.22, y0 + 0.45, cz + 0.42, cx + 0.22, y0 + 0.72, cz + 0.48, pulse > 0.5 ? '#fef08a' : '#f59e0b', '#d97706', 0.98);
      if (!damaged) {
        gl.pushPyramid(cx, y0 + h, cz, 0.32, 0.45, '#facc15', '#92400e', 0.98);
      }
    } else if (theme === 'asgard') {
      // Sleek silver-white Asgard hull pylon + pulsing cyan holographic strip
      const h = damaged ? 0.9 : 1.75;
      gl.pushBox(cx - 0.40, y0, cz - 0.40, cx + 0.40, y0 + h, cz + 0.40, '#cbd5e1', '#64748b', 0.98);
      gl.pushBox(cx - 0.24, y0 + 0.35, cz + 0.38, cx + 0.24, y0 + h - 0.25, cz + 0.45, pulse > 0.4 ? '#7dd3fc' : '#38bdf8', '#0284c7', 0.95);
      if (!damaged) {
        gl.pushCylinder(cx, y0 + h, cz, 0.24, 0.14, 0.42, 6, '#e0f2fe', '#94a3b8', 0.98);
      }
    } else {
      // SGC Cheyenne Mountain NORAD Blast Bulkhead + yellow/black hazard trim + monitor bank
      const h = damaged ? 0.85 : 1.55;
      gl.pushBox(cx - 0.44, y0, cz - 0.44, cx + 0.44, y0 + h, cz + 0.44, '#475569', '#334155', 0.98);
      gl.pushBox(cx - 0.45, y0, cz - 0.45, cx + 0.45, y0 + 0.14, cz + 0.45, '#eab308', '#ca8a04', 0.98);
      gl.pushBox(cx - 0.26, y0 + 0.65, cz + 0.42, cx + 0.26, y0 + 0.98, cz + 0.47, '#38bdf8', '#0369a1', 0.98);
    }
  },

  // 5. Kheb Zen-Pagode / Tollaner Kristall-Turm / Antiker-Monolith
  pushBiomeLandmark(gl, cx, y0, cz, theme, damaged, now) {
    if (theme === 'mystic') {
      const h = damaged ? 0.75 : 1.35;
      gl.pushBox(cx - 0.38, y0, cz - 0.38, cx + 0.38, y0 + h, cz + 0.38, '#a8a29e', '#57534e', 0.98);
      if (!damaged) {
        gl.pushBox(cx - 0.50, y0 + h, cz - 0.50, cx + 0.50, y0 + h + 0.14, cz + 0.50, '#2dd4bf', '#0f766e', 0.98);
        gl.pushPyramid(cx, y0 + h + 0.14, cz, 0.42, 0.58, '#5eead4', '#115e59', 0.98);
      }
    } else if (theme === 'tollan') {
      const h = damaged ? 0.9 : 1.7;
      gl.pushCylinder(cx, y0, cz, 0.38, 0.22, h, 6, '#f8fafc', '#cbd5e1', 0.98);
      if (!damaged) {
        gl.pushCylinder(cx, y0 + h, cz, 0.24, 0.08, 0.65, 6, '#67e8f9', '#0891b2', 0.96);
      }
    } else if (theme === 'ancient') {
      const h = damaged ? 0.85 : 1.55;
      gl.pushBox(cx - 0.42, y0, cz - 0.42, cx + 0.42, y0 + h, cz + 0.42, '#c8b68e', '#78674a', 0.98);
      gl.pushBox(cx - 0.12, y0 + 0.35, cz + 0.40, cx + 0.12, y0 + h - 0.18, cz + 0.46, '#38bdf8', '#0284c7', 0.96);
      if (!damaged) {
        gl.pushBox(cx - 0.28, y0 + h, cz - 0.28, cx + 0.28, y0 + h + 0.38, cz + 0.28, '#e5d4a8', '#9e8e6e', 0.98);
        gl.pushBox(cx - 0.14, y0 + h + 0.38, cz - 0.14, cx + 0.14, y0 + h + 0.66, cz + 0.14, '#fde68a', '#b49e6c', 0.98);
      }
    } else {
      // City / modern concrete tower with lit windows
      const h = damaged ? 0.85 : 1.75;
      gl.pushBox(cx - 0.42, y0, cz - 0.42, cx + 0.42, y0 + h, cz + 0.42, '#64748b', '#334155', 0.98);
      gl.pushBox(cx - 0.28, y0 + 0.55, cz + 0.40, cx - 0.06, y0 + 0.78, cz + 0.45, '#fde047', '#ca8a04', 0.98);
      gl.pushBox(cx + 0.06, y0 + 0.95, cz + 0.40, cx + 0.28, y0 + 1.18, cz + 0.45, '#7dd3fc', '#0284c7', 0.98);
    }
  },

  // 6. Abgestürztes Goa'uld-Wrack (Crash Site 3D Centerpiece!)
  pushCrashedWreck3D(gl, cx, y0, cz, now) {
    const fl = 0.5 + 0.5 * Math.sin((now || 0) * 0.014);
    // Scorched impact crater rim
    gl.pushBox(cx - 0.75, y0, cz - 0.75, cx + 0.75, y0 + 0.12, cz + 0.75, '#292524', '#1c1917', 0.98);
    // Broken Golden/Dark-Bronze Goa'uld Glider/Al'kesh fuselage
    gl.pushBox(cx - 0.55, y0 + 0.12, cz - 0.26, cx + 0.55, y0 + 0.62, cz + 0.28, '#78350f', '#451a03', 0.98);
    gl.pushPyramid(cx + 0.35, y0 + 0.42, cz, 0.36, 0.52, '#eab308', '#a16207', 0.98);
    // Broken swept wing stubs
    gl.pushBox(cx - 0.88, y0 + 0.18, cz - 0.48, cx - 0.32, y0 + 0.36, cz - 0.08, '#92400e', '#57280a', 0.98);
    gl.pushBox(cx + 0.18, y0 + 0.16, cz + 0.22, cx + 0.72, y0 + 0.34, cz + 0.56, '#92400e', '#57280a', 0.98);
    // Flickering fire voxels + glowing cyan salvageable Naquadah Core!
    gl.pushBox(cx - 0.36, y0 + 0.62, cz - 0.12, cx - 0.16, y0 + 0.86 + fl * 0.26, cz + 0.10, '#fb923c', '#ef4444', 0.95);
    gl.pushCylinder(cx + 0.02, y0 + 0.62, cz, 0.16, 0.16, 0.34 + fl * 0.06, 6, '#bae6fd', '#38bdf8', 0.96);
  },

  // 7. 3D Voxel MALP Aufklärungs-Rover (Mobile Analytic Laboratory Probe)
  pushMalpRover3D(gl, cx, y0, cz, now) {
    // 6 dark rubber wheels
    for (const wz of [-0.24, 0, 0.24]) {
      gl.pushBox(cx - 0.32, y0, cz + wz - 0.07, cx - 0.22, y0 + 0.18, cz + wz + 0.07, '#1e293b', '#0f172a', 0.99);
      gl.pushBox(cx + 0.22, y0, cz + wz - 0.07, cx + 0.32, y0 + 0.18, cz + wz + 0.07, '#1e293b', '#0f172a', 0.99);
    }
    // Olive-drab USAF chassis + sensor battery pack
    gl.pushBox(cx - 0.24, y0 + 0.12, cz - 0.30, cx + 0.24, y0 + 0.38, cz + 0.30, '#4d7c0f', '#365314', 0.99);
    gl.pushBox(cx - 0.18, y0 + 0.38, cz - 0.18, cx + 0.18, y0 + 0.50, cz + 0.14, '#64748b', '#334155', 0.99);
    // Articulated camera mast + glowing cyan laser telemetry eye + spinning radar dish
    const spin = Math.sin((now || 0) * 0.004) * 0.08;
    gl.pushBox(cx - 0.04, y0 + 0.50, cz - 0.04, cx + 0.04, y0 + 0.92, cz + 0.04, '#94a3b8', '#475569', 0.99);
    gl.pushBox(cx - 0.12 + spin, y0 + 0.86, cz - 0.09, cx + 0.12 + spin, y0 + 1.02, cz + 0.11, '#38bdf8', '#0284c7', 0.99);
  },

  // 8. Glowing 3D Discovery PoI (Antiker-Terminal / Naquadah-Ader / Wrack-Kern)
  pushDiscoveryPoi3D(gl, cx, y0, cz, kind, now) {
    const bob = Math.sin((now || 0) * 0.005 + cx) * 0.09;
    if (kind === 'wreck_core') {
      this.pushCrashedWreck3D(gl, cx, y0, cz, now);
      return;
    }
    if (kind === 'ancient_terminal') {
      gl.pushBox(cx - 0.24, y0, cz - 0.24, cx + 0.24, y0 + 0.72, cz + 0.24, '#cbd5e1', '#64748b', 0.98);
      gl.pushBox(cx - 0.18, y0 + 0.72 + bob, cz - 0.18, cx + 0.18, y0 + 1.02 + bob, cz + 0.18, '#7dd3fc', '#0284c7', 0.92);
    } else if (kind === 'naquadah_vein') {
      gl.pushPyramid(cx - 0.12, y0, cz - 0.08, 0.16, 0.58 + bob * 0.5, '#4ade80', '#15803d', 0.96);
      gl.pushPyramid(cx + 0.14, y0, cz + 0.10, 0.14, 0.44, '#86efac', '#166534', 0.96);
    } else {
      // Supply / Goa'uld Crate
      gl.pushBox(cx - 0.24, y0 + bob * 0.4, cz - 0.20, cx + 0.24, y0 + 0.36 + bob * 0.4, cz + 0.20, '#f59e0b', '#b45309', 0.98);
      gl.pushBox(cx - 0.26, y0 + 0.22 + bob * 0.4, cz - 0.06, cx + 0.26, y0 + 0.30 + bob * 0.4, cz + 0.06, '#fef08a', '#ca8a04', 0.98);
    }
  }
};

if (typeof window !== 'undefined') window.VOXEL_ASSETS = VOXEL_ASSETS;
if (typeof globalThis !== 'undefined') globalThis.VOXEL_ASSETS = VOXEL_ASSETS;
if (typeof module !== 'undefined' && module.exports) module.exports = { VOXEL_ASSETS };
