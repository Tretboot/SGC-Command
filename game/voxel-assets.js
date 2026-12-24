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
      // v0.49 (Blender-MCP-Pass): geschnitzte Eichentür mit goldenem Türklopfer
      gl.pushBox(cx + 0.16, y0 + 0.16, cz + 0.35, cx + 0.34, y0 + 0.52, cz + 0.40, '#451a03', '#291002', 0.98);
      gl.pushBox(cx + 0.30, y0 + 0.32, cz + 0.40, cx + 0.33, y0 + 0.36, cz + 0.42, '#facc15', '#ca8a04', 0.98);
      // v0.49: Rundschild-Reihe unter der Traufe (Krimson/Gold, Stahl-Boss)
      const shieldCols = ['#b91c1c', '#facc15', '#b91c1c', '#facc15'];
      [-0.27, -0.09, 0.09, 0.27].forEach((sx, si) => {
        gl.pushBox(cx + sx - 0.06, y0 + 0.82, cz + 0.37, cx + sx + 0.06, y0 + 0.98, cz + 0.43, shieldCols[si], si % 2 ? '#a16207' : '#7f1d1d', 0.98);
        gl.pushBox(cx + sx - 0.02, y0 + 0.88, cz + 0.43, cx + sx + 0.02, y0 + 0.92, cz + 0.45, '#e2e8f0', '#94a3b8', 0.98);
      });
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
  // v0.49: Silhouette via Blender-MCP verfeinert — echte Todesgleiter-Form
  // (gestufte goldene Nase, Cockpit-Canopy, Dorsalkamm, Sweep-Deltaflügel mit
  // Beegle-Nacelles) statt grober Kasten-Wracks; der Naquadah-Kern liegt als
  // geretteter Kern auf dem Kraterboden.
  pushCrashedWreck3D(gl, cx, y0, cz, now) {
    const fl = 0.5 + 0.5 * Math.sin((now || 0) * 0.014);
    // Scorched impact crater rim
    gl.pushBox(cx - 0.75, y0, cz - 0.75, cx + 0.75, y0 + 0.12, cz + 0.75, '#292524', '#1c1917', 0.98);
    // Landing skids (nose-down crash pose)
    gl.pushBox(cx - 0.20, y0 + 0.10, cz - 0.20, cx + 0.30, y0 + 0.16, cz - 0.14, '#1c1917', '#0c0a09', 0.98);
    gl.pushBox(cx - 0.20, y0 + 0.10, cz + 0.14, cx + 0.30, y0 + 0.16, cz + 0.20, '#1c1917', '#0c0a09', 0.98);
    // Dark-bronze fuselage + stepped golden nose cone
    gl.pushBox(cx - 0.10, y0 + 0.16, cz - 0.16, cx + 0.62, y0 + 0.52, cz + 0.16, '#78350f', '#451a03', 0.98);
    gl.pushBox(cx + 0.62, y0 + 0.22, cz - 0.10, cx + 0.78, y0 + 0.46, cz + 0.10, '#eab308', '#a16207', 0.98);
    gl.pushBox(cx + 0.78, y0 + 0.28, cz - 0.05, cx + 0.86, y0 + 0.40, cz + 0.05, '#facc15', '#ca8a04', 0.98);
    // Glowing cockpit canopy + dorsal spine ridge
    gl.pushBox(cx + 0.18, y0 + 0.52, cz - 0.10, cx + 0.44, y0 + 0.64, cz + 0.10, '#fde047', '#f59e0b', 0.95);
    gl.pushBox(cx - 0.42, y0 + 0.52, cz - 0.05, cx + 0.18, y0 + 0.60, cz + 0.05, '#451a03', '#291002', 0.98);
    // Tail boom + fin
    gl.pushBox(cx - 0.66, y0 + 0.20, cz - 0.09, cx - 0.42, y0 + 0.40, cz + 0.09, '#57280a', '#3b1c06', 0.98);
    gl.pushBox(cx - 0.62, y0 + 0.40, cz - 0.03, cx - 0.46, y0 + 0.58, cz + 0.03, '#92400e', '#57280a', 0.98);
    // Swept delta wings (stepped segments) + wingtip Beegle-Nacelles mit Glow
    gl.pushBox(cx - 0.30, y0 + 0.20, cz - 0.52, cx + 0.06, y0 + 0.34, cz - 0.16, '#92400e', '#57280a', 0.98);
    gl.pushBox(cx - 0.46, y0 + 0.20, cz - 0.74, cx - 0.16, y0 + 0.32, cz - 0.52, '#78350f', '#451a03', 0.98);
    gl.pushBox(cx - 0.30, y0 + 0.20, cz + 0.16, cx + 0.06, y0 + 0.34, cz + 0.52, '#92400e', '#57280a', 0.98);
    gl.pushBox(cx - 0.46, y0 + 0.20, cz + 0.52, cx - 0.16, y0 + 0.32, cz + 0.74, '#78350f', '#451a03', 0.98);
    gl.pushBox(cx - 0.42, y0 + 0.18, cz - 0.70, cx - 0.20, y0 + 0.36, cz - 0.56, '#334155', '#1e293b', 0.98);
    gl.pushBox(cx - 0.47, y0 + 0.22, cz - 0.68, cx - 0.41, y0 + 0.32, cz - 0.58, '#38bdf8', '#0284c7', 0.96);
    gl.pushBox(cx - 0.42, y0 + 0.18, cz + 0.56, cx - 0.20, y0 + 0.36, cz + 0.70, '#334155', '#1e293b', 0.98);
    gl.pushBox(cx - 0.47, y0 + 0.22, cz + 0.58, cx - 0.41, y0 + 0.32, cz + 0.68, '#38bdf8', '#0284c7', 0.96);
    // Flickering fire at the broken hull + salvaged cyan Naquadah Core on the crater floor
    gl.pushBox(cx - 0.34, y0 + 0.40, cz - 0.12, cx - 0.14, y0 + 0.74 + fl * 0.22, cz + 0.08, '#fb923c', '#ef4444', 0.95);
    gl.pushCylinder(cx - 0.55, y0 + 0.12, cz + 0.32, 0.12, 0.12, 0.26 + fl * 0.04, 6, '#bae6fd', '#38bdf8', 0.96);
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
  },

  // 9. True 3D Voxel SG-1 Soldier / Hero Figure (Articulated Legs, Arms, Recoil, Flinch, Overwatch & 3D Held Weapon)
  pushSoldier3D(gl, cx, y0, cz, unit, member, now) {
    const isMoving = !!(unit._animFrom && unit._animT0 && (now - unit._animT0) < 280);
    const fireAge = unit._fireT0 ? (now - unit._fireT0) / 260 : 2;
    const isFiring = fireAge >= 0 && fireAge < 1;
    const recoil = isFiring ? Math.sin(fireAge * Math.PI) * 0.11 : 0;
    const hitAge = unit._hitT0 ? (now - unit._hitT0) / 280 : 2;
    const flinch = (hitAge >= 0 && hitAge < 1) ? -Math.sin(hitAge * Math.PI) * 0.12 : 0;
    const phase = (now * 0.008) + (unit.id || 0) * 1.7;
    const stride = isMoving ? Math.sin(now * 0.042) * 0.14 : 0;
    const armSwing = isMoving ? -stride * 0.75 : (unit.overwatch ? 0.08 : 0);
    const bob = unit.downed ? -0.35 : (Math.abs(stride) * 0.28 + Math.sin(phase * 0.45) * 0.02);
    const by = y0 + Math.max(0, bob);
    const alpha = unit.downed ? 0.55 : 0.99;

    const charId = unit.charId;
    let uniformTop = '#3b593c', uniformSide = '#283d29';
    let vestTop = '#1f2937', vestSide = '#111827';
    let skinTop = '#f1c29b', skinSide = '#d69e74';
    let hairCol = '#4a3728', isTealc = false, hasCap = false, hasGlasses = false;

    if (charId === 0) {
      uniformTop = '#446342'; uniformSide = '#2c422b'; hairCol = '#9ca3af'; hasCap = true;
    } else if (charId === 1) {
      uniformTop = '#2d4a6e'; uniformSide = '#1c314d'; hairCol = '#eab308';
    } else if (charId === 2) {
      uniformTop = '#7c6a4d'; uniformSide = '#574933'; hairCol = '#5c4033'; hasGlasses = true;
    } else if (charId === 3) {
      uniformTop = '#262b33'; uniformSide = '#14171c'; vestTop = '#374151'; skinTop = '#7c4d32'; skinSide = '#5c3621'; isTealc = true;
    } else if (member && member.cls === 'medic') {
      uniformTop = '#1d5c5c'; uniformSide = '#123d3d'; vestTop = '#e2e8f0';
    } else if (member && member.cls === 'heavy') {
      uniformTop = '#475569'; uniformSide = '#273140'; vestTop = '#334155';
    } else if (member && member.cls === 'science') {
      uniformTop = '#1e40af'; uniformSide = '#172554';
    } else if (member && member.cls === 'scout') {
      uniformTop = '#4d5c3b'; uniformSide = '#333d27';
    }

    const isSel = (typeof C !== 'undefined' && C.selected === unit);
    const rimCol = isSel ? '#fde047' : unit.overwatch ? '#f97316' : '#38bdf8';
    gl.pushCylinder(cx, y0 + 0.01, cz, 0.34, 0.36, 0.045, 10, rimCol, '#0c4a6e', isSel ? 0.92 : 0.72);
    // Subtle directional chevron pointer on base ring so facing is 100% readable!
    gl.pushPyramid(cx, y0 + 0.04, cz + 0.33, 0.07, 0.06, rimCol, '#0284c7', 0.88);

    // Boots & Articulated Legs
    gl.pushBox(cx - 0.14, by + 0.04, cz - 0.07 + stride, cx - 0.03, by + 0.17, cz + 0.08 + stride, '#1c1917', '#0c0a09', alpha);
    gl.pushBox(cx + 0.03, by + 0.04, cz - 0.07 - stride, cx + 0.14, by + 0.17, cz + 0.08 - stride, '#1c1917', '#0c0a09', alpha);
    gl.pushBox(cx - 0.13, by + 0.17, cz - 0.06 + stride * 0.7, cx - 0.03, by + 0.44, cz + 0.07 + stride * 0.7, uniformTop, uniformSide, alpha);
    gl.pushBox(cx + 0.03, by + 0.17, cz - 0.06 - stride * 0.7, cx + 0.13, by + 0.44, cz + 0.07 - stride * 0.7, uniformTop, uniformSide, alpha);

    // Armored Tactical Torso + Shoulders + Animated Arms + Pack (shifts with recoil/flinch!)
    const zBody = cz + flinch - recoil * 0.35;
    gl.pushBox(cx - 0.17, by + 0.43, zBody - 0.11, cx + 0.17, by + 0.84, zBody + 0.11, vestTop, vestSide, alpha);
    gl.pushBox(cx - 0.24, by + 0.67, zBody - 0.08, cx - 0.16, by + 0.84, zBody + 0.09, uniformTop, uniformSide, alpha);
    gl.pushBox(cx + 0.16, by + 0.67, zBody - 0.08, cx + 0.24, by + 0.84, zBody + 0.09, uniformTop, uniformSide, alpha);
    gl.pushBox(cx - 0.23, by + 0.48, zBody - 0.06 + armSwing, cx - 0.16, by + 0.68, zBody + 0.12 + armSwing, uniformTop, uniformSide, alpha);
    gl.pushBox(cx + 0.16, by + 0.48 + (unit.overwatch ? 0.06 : 0), zBody - 0.06 - recoil, cx + 0.23, by + 0.68 + (unit.overwatch ? 0.06 : 0), zBody + 0.18 - recoil, uniformTop, uniformSide, alpha);
    gl.pushBox(cx - 0.12, by + 0.48, zBody - 0.19, cx + 0.12, by + 0.79, zBody - 0.10, '#3f4f3c', '#263024', alpha);
    gl.pushBox(cx - 0.04, by + 0.66, zBody + 0.105, cx + 0.04, by + 0.74, zBody + 0.125, (member && member.cls === 'medic') ? '#ef4444' : '#eab308', '#a16207', alpha);

    // Head + Canon Hero Details
    gl.pushBox(cx - 0.11, by + 0.85, zBody - 0.10, cx + 0.11, by + 1.07, zBody + 0.11, skinTop, skinSide, alpha);
    if (isTealc) {
      gl.pushBox(cx - 0.045, by + 0.96, zBody + 0.105, cx + 0.045, by + 1.03, zBody + 0.135, '#facc15', '#b45309', alpha);
    } else if (hasCap) {
      gl.pushBox(cx - 0.12, by + 1.03, zBody - 0.11, cx + 0.12, by + 1.12, zBody + 0.13, '#365314', '#1a2e05', alpha);
      gl.pushBox(cx - 0.11, by + 1.02, zBody + 0.11, cx + 0.11, by + 1.06, zBody + 0.19, '#1a2e05', '#142404', alpha);
    } else {
      gl.pushBox(cx - 0.12, by + 1.02, zBody - 0.12, cx + 0.12, by + 1.11, zBody + 0.11, hairCol, '#1c1917', alpha);
    }
    if (hasGlasses) {
      gl.pushBox(cx - 0.09, by + 0.93, zBody + 0.108, cx + 0.09, by + 0.98, zBody + 0.125, '#38bdf8', '#0284c7', 0.95);
    }

    // 3D Held Weapon (animated aim lift + firing recoil + 3D muzzle flash!)
    const wId = (member && member.weapon) || 'p90';
    const aimY = unit.overwatch || isFiring ? 0.07 : 0;
    const zWep = zBody - recoil;
    if (wId === 'staff' || wId === 'staffLong') {
      gl.pushCylinder(cx + 0.22, by + 0.15 + aimY, zWep + 0.15, 0.035, 0.035, 1.18, 6, '#b45309', '#78350f', alpha);
      gl.pushBox(cx + 0.17, by + 1.24 + aimY, zWep + 0.10, cx + 0.27, by + 1.38 + aimY, zWep + 0.21, '#fb923c', '#ea580c', 0.98);
    } else if (wId === 'zat') {
      gl.pushBox(cx + 0.17, by + 0.54 + aimY, zWep + 0.12, cx + 0.24, by + 0.65 + aimY, zWep + 0.36, '#38bdf8', '#0369a1', alpha);
    } else if (wId === 'kullDisruptor' || wId === 'asgardPulse') {
      gl.pushBox(cx + 0.13, by + 0.54 + aimY, zWep + 0.06, cx + 0.26, by + 0.68 + aimY, zWep + 0.44, '#94a3b8', '#475569', alpha);
      gl.pushBox(cx + 0.16, by + 0.57 + aimY, zWep + 0.40, cx + 0.23, by + 0.64 + aimY, zWep + 0.49, '#38bdf8', '#0284c7', 0.98);
    } else {
      gl.pushBox(cx + 0.14, by + 0.54 + aimY, zWep + 0.06, cx + 0.23, by + 0.65 + aimY, zWep + 0.40, '#1e293b', '#0f172a', alpha);
      gl.pushBox(cx + 0.15, by + 0.64 + aimY, zWep + 0.10, cx + 0.22, by + 0.68 + aimY, zWep + 0.33, '#64748b', '#334155', alpha);
    }
    if (isFiring) {
      const mCol = (wId === 'zat' || wId === 'kullDisruptor' || wId === 'asgardPulse') ? '#7dd3fc' : '#fef08a';
      gl.pushBox(cx + 0.12, by + 0.54 + aimY, zWep + 0.42, cx + 0.27, by + 0.70 + aimY, zWep + 0.58, mCol, '#f97316', 0.95);
    }

    if ((unit.shieldTurns || 0) > 0) {
      gl.pushCylinder(cx, by + 0.05, cz, 0.36, 0.36, 1.12, 8, '#38bdf8', '#0284c7', 0.18);
    }
  },

  // 10. True 3D Voxel Enemy Figure (Animated Stride, Firing Recoil, Hit Flinch & Directional Facing)
  pushEnemy3D(gl, cx, y0, cz, unit, now) {
    const isMoving = !!(unit._animFrom && unit._animT0 && (now - unit._animT0) < 280);
    const fireAge = unit._fireT0 ? (now - unit._fireT0) / 260 : 2;
    const isFiring = fireAge >= 0 && fireAge < 1;
    const recoil = isFiring ? Math.sin(fireAge * Math.PI) * 0.11 : 0;
    const hitAge = unit._hitT0 ? (now - unit._hitT0) / 280 : 2;
    const flinch = (hitAge >= 0 && hitAge < 1) ? -Math.sin(hitAge * Math.PI) * 0.13 : 0;
    const stride = isMoving ? Math.sin(now * 0.040) * 0.14 : 0;
    const phase = (now * 0.006) + (unit.id || 0) * 2.1;
    const bob = unit.downed ? -0.30 : (Math.abs(stride) * 0.22 + Math.sin(phase) * 0.02);
    const by = y0 + Math.max(0, bob);
    const alpha = unit.downed ? 0.55 : 0.99;
    const t = unit.type || 'jaffa';

    if (unit.side === 'neutral') {
      gl.pushCylinder(cx, y0 + 0.01, cz, 0.32, 0.34, 0.04, 10, '#facc15', '#854d0e', 0.78);
      gl.pushBox(cx - 0.13, by + 0.05, cz - 0.09, cx + 0.13, by + 0.78, cz + 0.09, '#d97706', '#92400e', alpha);
      gl.pushBox(cx - 0.10, by + 0.79, cz - 0.09, cx + 0.10, by + 0.99, cz + 0.09, '#f1c29b', '#d69e74', alpha);
      return;
    }

    const ringCol = unit.panickedTurns > 0 ? '#facc15' : unit.scannedTurns > 0 ? '#38bdf8' : '#ef4444';
    gl.pushCylinder(cx, y0 + 0.01, cz, 0.35, 0.37, 0.045, 10, ringCol, '#7f1d1d', 0.80);
    gl.pushPyramid(cx, y0 + 0.04, cz + 0.34, 0.07, 0.06, ringCol, '#991b1b', 0.85);

    if (t === 'repl' || t === 'drone' || t === 'queen') {
      const sc = t === 'queen' ? 1.35 : (t === 'drone' ? 0.88 : 1.0);
      const lift = by + 0.22 * sc + Math.sin(now * 0.014 + cx) * 0.04;
      const zR = cz + flinch;
      gl.pushBox(cx - 0.20 * sc, lift, zR - 0.18 * sc, cx + 0.20 * sc, lift + 0.22 * sc, zR + 0.18 * sc, '#cbd5e1', '#475569', alpha);
      gl.pushBox(cx - 0.12 * sc, lift + 0.22 * sc, zR - 0.11 * sc, cx + 0.12 * sc, lift + 0.34 * sc, zR + 0.11 * sc, '#e2e8f0', '#64748b', alpha);
      gl.pushBox(cx - 0.07 * sc, lift + 0.12 * sc, zR + 0.16 * sc, cx + 0.07 * sc, lift + 0.21 * sc, zR + 0.22 * sc, t === 'queen' ? '#f43f5e' : '#38bdf8', '#0284c7', 0.99);
      const legWave = Math.sin(now * (isMoving ? 0.04 : 0.02) + cx) * 0.08;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], li) => {
        const lw = (li % 2 === 0 ? legWave : -legWave);
        gl.pushBox(cx + sx * 0.18 * sc, lift + 0.04, zR + sz * 0.10 * sc, cx + sx * 0.36 * sc, lift + 0.14 * sc, zR + sz * 0.20 * sc, '#94a3b8', '#334155', alpha);
        gl.pushBox(cx + sx * 0.31 * sc, by + 0.04 + Math.max(0, lw), zR + sz * 0.18 * sc, cx + sx * 0.39 * sc, lift + 0.08, zR + sz * 0.27 * sc, '#64748b', '#1e293b', alpha);
      });
      return;
    }

    const isBoss = (t === 'goauld');
    const isElite = (t === 'elite' || t === 'veteran');
    const armorTop = isBoss ? '#facc15' : isElite ? '#d97706' : '#94a3b8';
    const armorSide = isBoss ? '#a16207' : isElite ? '#78350f' : '#475569';
    const trimCol = isBoss ? '#dc2626' : isElite ? '#fde047' : '#ca8a04';
    const scaleH = isBoss ? 1.18 : isElite ? 1.06 : 1.0;
    const zB = cz + flinch - recoil * 0.35;

    gl.pushBox(cx - 0.14, by + 0.04, cz - 0.07 + stride, cx - 0.03, by + 0.44 * scaleH, cz + 0.08 + stride, '#1e293b', '#0f172a', alpha);
    gl.pushBox(cx + 0.03, by + 0.04, cz - 0.07 - stride, cx + 0.14, by + 0.44 * scaleH, cz + 0.08 - stride, '#1e293b', '#0f172a', alpha);
    gl.pushBox(cx - 0.19, by + 0.43 * scaleH, zB - 0.12, cx + 0.19, by + 0.87 * scaleH, zB + 0.12, armorTop, armorSide, alpha);
    gl.pushBox(cx - 0.28, by + 0.70 * scaleH, zB - 0.11, cx - 0.17, by + 0.89 * scaleH, zB + 0.11, trimCol, armorSide, alpha);
    gl.pushBox(cx + 0.17, by + 0.70 * scaleH, zB - 0.11, cx + 0.28, by + 0.89 * scaleH, zB + 0.11, trimCol, armorSide, alpha);

    if (isBoss) {
      gl.pushBox(cx - 0.22, by + 0.14, zB - 0.19, cx + 0.22, by + 0.86 * scaleH, zB - 0.12, '#b91c1c', '#7f1d1d', alpha);
    }

    gl.pushBox(cx - 0.12, by + 0.87 * scaleH, zB - 0.12, cx + 0.12, by + 1.12 * scaleH, zB + 0.12, armorTop, armorSide, alpha);
    gl.pushPyramid(cx, by + 1.12 * scaleH, zB, 0.14, isBoss ? 0.36 : 0.26, trimCol, armorSide, alpha);
    const eyeGlow = 0.75 + 0.25 * Math.sin(now / 180 + cx);
    gl.pushBox(cx - 0.08, by + 0.96 * scaleH, zB + 0.11, cx + 0.08, by + 1.02 * scaleH, zB + 0.14, isBoss ? '#fef08a' : '#fb923c', '#ea580c', eyeGlow);

    if (isBoss) {
      gl.pushBox(cx + 0.20, by + 0.58 * scaleH, zB + 0.12 - recoil, cx + 0.30, by + 0.70 * scaleH, zB + 0.26 - recoil, '#fde047', '#b45309', 0.98);
      gl.pushBox(cx + 0.22, by + 0.60 * scaleH, zB + 0.24 - recoil, cx + 0.28, by + 0.67 * scaleH, zB + 0.34 - recoil, '#ef4444', '#b91c1c', 0.95);
    } else {
      gl.pushCylinder(cx + 0.24, by + 0.12, zB + 0.14 - recoil, 0.036, 0.036, 1.24 * scaleH, 6, '#b45309', '#78350f', alpha);
      gl.pushBox(cx + 0.19, by + 1.26 * scaleH, zB + 0.09 - recoil, cx + 0.29, by + 1.42 * scaleH, zB + 0.20 - recoil, isFiring ? '#fef08a' : '#fb923c', '#ea580c', 0.99);
    }
    if (isFiring) {
      gl.pushBox(cx + 0.16, by + 0.64 * scaleH, zB + 0.32, cx + 0.32, by + 0.80 * scaleH, zB + 0.48, '#fb923c', '#ef4444', 0.95);
    }
  },

  // 11. OpenXcom 3D Fire & Smoke Tile Effects
  pushFireSmoke3D(gl, cx, y0, cz, fireTurns, smokeTurns, now) {
    if (fireTurns > 0) {
      const f1 = 0.26 + 0.12 * Math.sin(now * 0.015 + cx * 3.1);
      const f2 = 0.18 + 0.10 * Math.cos(now * 0.019 + cz * 2.7);
      gl.pushPyramid(cx, y0 + 0.02, cz, 0.22, f1, '#ef4444', '#b91c1c', 0.88);
      gl.pushPyramid(cx + 0.07, y0 + 0.04, cz - 0.05, 0.14, f2 + 0.14, '#fb923c', '#ea580c', 0.92);
      gl.pushPyramid(cx - 0.05, y0 + 0.06, cz + 0.04, 0.09, f1 * 0.85, '#fde047', '#eab308', 0.95);
    }
    if (smokeTurns > 0) {
      const drift = Math.sin(now * 0.003 + cx + cz) * 0.08;
      const rise = ((now * 0.0005 + cx) % 1) * 0.28;
      gl.pushBox(cx - 0.34 + drift, y0 + 0.12 + rise * 0.4, cz - 0.34, cx + 0.34 + drift, y0 + 0.68 + rise * 0.4, cz + 0.34, '#94a3b8', '#475569', 0.34);
      gl.pushBox(cx - 0.24 - drift, y0 + 0.56 + rise, cz - 0.24, cx + 0.24 - drift, y0 + 1.04 + rise, cz + 0.24, '#cbd5e1', '#64748b', 0.26);
    }
  },
  // v0.60/N7 (Voxel-Detail-Pass): environment props for more life on tactical maps
  pushCargoCrates(gl, cx, y0, cz, now) {
    gl.pushBox(cx - 0.30, y0, cz - 0.22, cx - 0.02, y0 + 0.26, cz + 0.06, '#7c5a34', '#4a3320', 0.98);
    gl.pushBox(cx - 0.32, y0 + 0.10, cz - 0.24, cx - 0.00, y0 + 0.14, cz + 0.08, '#3f2d18', '#2a1c0e', 0.98);
    gl.pushBox(cx + 0.02, y0, cz - 0.18, cx + 0.30, y0 + 0.22, cz + 0.10, '#8a6a3e', '#54402a', 0.98);
    gl.pushBox(cx - 0.26, y0 + 0.26, cz - 0.18, cx - 0.06, y0 + 0.44, cz + 0.02, '#6b4a28', '#3f2d18', 0.98);
    gl.pushBox(cx + 0.06, y0 + 0.22, cz - 0.14, cx + 0.26, y0 + 0.34, cz + 0.06, '#0e7490', '#155e75', 0.96);
    gl.pushBox(cx + 0.10, y0 + 0.34, cz - 0.10, cx + 0.22, y0 + 0.40, cz + 0.02, '#67e8f9', '#22d3ee', 0.9);
  },
  pushAntennaMast(gl, cx, y0, cz, now) {
    gl.pushBox(cx - 0.03, y0, cz - 0.03, cx + 0.03, y0 + 1.30, cz + 0.03, '#94a3b8', '#475569', 0.98);
    gl.pushBox(cx - 0.22, y0 + 0.86, cz - 0.02, cx + 0.22, y0 + 0.92, cz + 0.02, '#cbd5e1', '#64748b', 0.98);
    gl.pushBox(cx - 0.16, y0 + 1.06, cz - 0.02, cx + 0.16, y0 + 1.12, cz + 0.02, '#cbd5e1', '#64748b', 0.98);
    gl.pushBox(cx - 0.02, y0 + 1.30, cz - 0.02, cx + 0.02, y0 + 1.42, cz + 0.02, '#f87171', '#b91c1c', 0.95);
    gl.pushBox(cx - 0.10, y0, cz - 0.10, cx + 0.10, y0 + 0.08, cz + 0.10, '#334155', '#1e293b', 0.98);
  },
  pushOutpostPad(gl, cx, y0, cz, now) {
    gl.pushBox(cx - 0.44, y0, cz - 0.44, cx + 0.44, y0 + 0.06, cz + 0.44, '#1f2937', '#111827', 0.98);
    gl.pushBox(cx - 0.30, y0 + 0.06, cz - 0.06, cx + 0.30, y0 + 0.08, cz + 0.06, '#facc15', '#ca8a04', 0.95);
    gl.pushBox(cx - 0.06, y0 + 0.06, cz - 0.30, cx + 0.06, y0 + 0.08, cz + 0.30, '#facc15', '#ca8a04', 0.95);
    [[-0.40, -0.40], [0.40, -0.40], [-0.40, 0.40], [0.40, 0.40]].forEach(function (o) {
      gl.pushBox(cx + o[0] - 0.04, y0 + 0.06, cz + o[1] - 0.04, cx + o[0] + 0.04, y0 + 0.16, cz + o[1] + 0.04, '#38bdf8', '#0369a1', 0.95);
    });
  },
  // v0.60/N11: planetenspezifische Landmarks — Serifennähe auf der taktischen Map
  pushPlanetLandmark(gl, planetId, cx, y0, cz, theme, damaged, now) {
    if (planetId === 'abydos') {
      gl.pushBox(cx - 0.06, y0, cz - 0.06, cx + 0.06, y0 + 1.5, cz + 0.06, '#c9b280', '#8a7a52', 0.98);
      gl.pushBox(cx - 0.10, y0 + 1.5, cz - 0.10, cx + 0.10, y0 + 1.66, cz + 0.10, '#e8d5a0', '#b0a070', 0.98);
      gl.pushBox(cx - 0.34, y0, cz + 0.10, cx + 0.34, y0 + 0.22, cz + 0.42, '#b8a070', '#7a6a44', 0.98);
      if (!damaged) gl.pushBox(cx + 0.16, y0 + 0.22, cz + 0.16, cx + 0.40, y0 + 0.34, cz + 0.40, '#8a7a52', '#5a4a2a', 0.98);
      return;
    }
    if (planetId === 'chulak') {
      gl.pushBox(cx - 0.30, y0, cz - 0.20, cx - 0.10, y0 + 0.9, cz + 0.10, '#7a3a2a', '#4a2018', 0.98);
      gl.pushBox(cx + 0.05, y0, cz - 0.30, cx + 0.28, y0 + 1.2, cz - 0.05, '#8a4a30', '#5a2a18', 0.98);
      gl.pushBox(cx - 0.05, y0, cz + 0.15, cx + 0.30, y0 + 0.5, cz + 0.40, '#6a3a2a', '#3a1a10', 0.98);
      if (!damaged) gl.pushBox(cx + 0.10, y0 + 0.5, cz + 0.20, cx + 0.24, y0 + 0.62, cz + 0.34, '#b91c1c', '#7a1010', 0.95);
      return;
    }
    if (planetId === 'kheb') {
      [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3], [0, 0]].forEach(function (o) {
        gl.pushBox(cx + o[0] - 0.06, y0, cz + o[1] - 0.06, cx + o[0] + 0.06, y0 + 0.7 + Math.abs(o[0]) * 0.4, cz + o[1] + 0.06, '#9aa8b8', '#5a6a7a', 0.98);
      });
      return;
    }
    if (planetId === 'orilla') {
      gl.pushBox(cx - 0.40, y0 + 0.9, cz - 0.05, cx - 0.20, y0 + 1.10, cz + 0.05, '#c8d4e0', '#8a9aa8', 0.9);
      gl.pushBox(cx + 0.20, y0 + 0.7, cz - 0.05, cx + 0.42, y0 + 0.95, cz + 0.05, '#c8d4e0', '#8a9aa8', 0.9);
      gl.pushBox(cx - 0.05, y0, cz - 0.05, cx + 0.05, y0 + 0.5, cz + 0.05, '#7a8a9a', '#4a5a6a', 0.98);
      return;
    }
    if (planetId === 'langara') {
      gl.pushBox(cx - 0.25, y0, cz - 0.10, cx - 0.12, y0 + 1.0, cz + 0.10, '#a8d8e8', '#68a8c0', 0.75);
      gl.pushBox(cx + 0.10, y0, cz - 0.25, cx + 0.24, y0 + 1.3, cz - 0.10, '#a8d8e8', '#68a8c0', 0.75);
      gl.pushBox(cx - 0.05, y0, cz + 0.15, cx + 0.08, y0 + 0.7, cz + 0.30, '#c8e8f0', '#88c0d0', 0.7);
      return;
    }
    this.pushBiomeLandmark(gl, cx, y0, cz, theme, damaged, now);
  },};

// ===== V061-SHIPS-START =====

// ===================== v0.61 (S2): Flotten-Boxel-Kits (Blender-MCP-verifiziert) =====================
// Generiert aus scratch/*_vox.json via tools/gen_ships_js.js — nicht von Hand editieren.
const SHIP_VOX = {};
SHIP_VOX.hatak = [[-1.6,-8,0,1.6,-4,1.4,"T1","#6b5a44",0],[-3.6,-5,0,3.6,-1,1.4,"T1","#6b5a44",0],[-5.6,-2,0,5.6,2,1.4,"T1","#6b5a44",0],[-7.4,1,0,7.4,6,1.4,"T1","#6b5a44",0],[-2.6,-4,1.4,2.6,1,2.6,"T2","#7d6a50",0],[-4.6,0,1.4,4.6,4,2.6,"T2","#7d6a50",0],[-6,3,1.4,6,6,2.6,"T2","#7d6a50",0],[-2.2,-1,2.6,2.2,3,3.4,"T3","#57493a",0],[-3.6,2,2.6,3.6,6,3.4,"T3","#57493a",0],[-0.4,3.7,4.8,0.4,5.3,5.15,"dome","#e8c040",0.5],[-6.65,6.35,0.4,-5.15,7.9,1.85,"glow","#38bdf8",1.1],[-3.45,6.35,0.4,-1.95,7.9,1.85,"glow","#38bdf8",1.1],[1.95,6.35,0.4,3.45,7.9,1.85,"glow","#38bdf8",1.1],[5.15,6.35,0.4,6.65,7.9,1.85,"glow","#38bdf8",1.1],[-7.05,5.9,0.1,-4.75,7.35,2.15,"gold","#c9a227",0],[-3.85,5.9,0.1,-1.55,7.35,2.15,"gold","#c9a227",0],[1.55,5.9,0.1,3.85,7.35,2.15,"gold","#c9a227",0],[4.75,5.9,0.1,7.05,7.35,2.15,"gold","#c9a227",0],[-0.7,-8.5,0.4,0.7,-5.6,1.3,"gold","#d4af37",0],[-2.9,-0.2,2.55,2.9,1.2,2.68,"gold","#8f7115",0],[-3.9,2.8,2.55,3.9,4.2,2.68,"gold","#8f7115",0],[-2.22,-2.5,3.4,-1.78,5.6,3.52,"gold","#c9a227",0],[1.78,-2.5,3.4,2.22,5.6,3.52,"gold","#c9a227",0],[-6.9,4.2,0.25,-4.9,7.2,2,"hull","#5f4f3c",0],[-3.7,4.2,0.25,-1.7,7.2,2,"hull","#5f4f3c",0],[1.7,4.2,0.25,3.7,7.2,2,"hull","#5f4f3c",0],[4.9,4.2,0.25,6.9,7.2,2,"hull","#5f4f3c",0],[-6.7,4.4,2,-5.1,7,2.35,"hull","#6b5a44",0],[-3.5,4.4,2,-1.9,7,2.35,"hull","#6b5a44",0],[1.9,4.4,2,3.5,7,2.35,"hull","#6b5a44",0],[5.1,4.4,2,6.7,7,2.35,"hull","#6b5a44",0],[-1.5,2.9,3.4,1.5,6.1,4.15,"hull","#8a7358",0],[-0.95,3.35,4.15,0.95,5.65,4.8,"hull","#6e5c46",0],[-4.62,-4,1.4,-4.38,5.4,1.48,"panel","#4e4234",0],[-0.12,-4,1.4,0.12,5.4,1.48,"panel","#4e4234",0],[4.38,-4,1.4,4.62,5.4,1.48,"panel","#4e4234",0]];
SHIP_VOX.glider = [[-3.7,4.2,0.65,-2.9,5.6,1.15,"glow","#38bdf8",1.1],[2.9,4.2,0.65,3.7,5.6,1.15,"glow","#38bdf8",1.1],[-0.5,-2.6,1.1,0.5,0.3,1.55,"glow","#38bdf8",0.9],[-0.45,-6.5,0.45,0.45,-3.6,0.95,"gold","#d4af37",0],[-4.6,-1,0.72,-0.7,0.2,0.8,"gold","#8f7115",0],[0.7,-1,0.72,4.6,0.2,0.8,"gold","#8f7115",0],[-0.7,-4.5,0.3,0.7,4.4,1.1,"hull","#6b5a44",0],[-4.6,-1,0.35,-0.7,3.5,0.75,"hull","#5f4f3c",0],[0.7,-1,0.35,4.6,3.5,0.75,"hull","#5f4f3c",0],[-3.9,1.6,0.5,-2.7,5.1,1.3,"hull","#5f4f3c",0],[2.7,1.6,0.5,3.9,5.1,1.3,"hull","#5f4f3c",0],[-3.4,0.6,0.75,-0.7,3.3,1.05,"hull","#6b5a44",0],[0.7,0.6,0.75,3.4,3.3,1.05,"hull","#6b5a44",0],[-0.18,1.8,1.1,0.18,4.3,2,"hull","#5f4f3c",0]];
SHIP_VOX.alkesh = [[-2.3,5,0.75,-1.3,5.45,1.55,"glow","#38bdf8",1.1],[1.3,5,0.75,2.3,5.45,1.55,"glow","#38bdf8",1.1],[-0.5,-0.8,2.3,0.5,0.55,2.55,"glow","#38bdf8",0.8],[-4.2,2.4,0.95,4.2,2.75,1.07,"gold","#8f7115",0],[-1.1,-3.6,1.6,1.1,-3.25,1.72,"gold","#c9a227",0],[-1.1,-4,0.4,1.1,3.75,1.6,"hull","#6b5a44",0],[-4.2,-0.5,0.5,-1.1,2.75,0.95,"hull","#5f4f3c",0],[1.1,-0.5,0.5,4.2,2.75,0.95,"hull","#5f4f3c",0],[-0.7,-5.4,0.6,0.7,-4.05,1.3,"hull","#5f4f3c",0],[-2.6,3.8,0.6,-1,4.95,1.7,"hull","#5f4f3c",0],[1,3.8,0.6,2.6,4.95,1.7,"hull","#5f4f3c",0],[-0.8,-1,1.6,0.8,0.95,2.3,"hull","#7d6a50",0]];
SHIP_VOX.f302 = [[-0.45,3,0.5,0.45,4.2,0.95,"glow","#38bdf8",1.2],[-0.4,-1.8,1,0.4,0.8,1.4,"glow","#7dd3fc",0.9],[-0.6,-3.6,0.35,0.6,3.6,1,"hull","#94a3b8",0],[-3.2,-0.6,0.4,-0.6,2.8,0.7,"hull","#64748b",0],[0.6,-0.6,0.4,3.2,2.8,0.7,"hull","#64748b",0],[-0.35,-4.8,0.45,0.35,-3,0.85,"hull","#cbd5e1",0],[-2.6,-2.2,0.55,-2.2,1.4,0.8,"hull","#334155",0],[2.2,-2.2,0.55,2.6,1.4,0.8,"hull","#334155",0],[-1.4,2.2,0.7,-0.6,4,1.5,"hull","#64748b",0],[0.6,2.2,0.7,1.4,4,1.5,"hull","#64748b",0],[-0.6,-3,1,0.6,-2,1.1,"stripe","#1e40af",0]];
SHIP_VOX.bc304 = [[-1.3,1,0.5,1.3,3.4,0.9,"bay","#1e293b",0],[-4.1,7,0.85,-3.1,7.7,1.85,"glow","#38bdf8",1.2],[-1.9,7,0.85,-0.9,7.7,1.85,"glow","#38bdf8",1.2],[0.9,7,0.85,1.9,7.7,1.85,"glow","#38bdf8",1.2],[3.1,7,0.85,4.1,7.7,1.85,"glow","#38bdf8",1.2],[-0.4,-1.2,3.4,0.4,-0.2,3.6,"glow","#7dd3fc",0.8],[-0.5,-7.9,0.9,0.5,-7.4,1.3,"gold","#c9a227",0],[-1.3,-6,0.5,1.3,5.7,1.9,"hull","#94a3b8",0],[-4.4,-1.5,0.6,-1.3,3.2,1.1,"hull","#64748b",0],[1.3,-1.5,0.6,4.4,3.2,1.1,"hull","#64748b",0],[-0.8,-7.6,0.7,0.8,-5.8,1.5,"hull","#cbd5e1",0],[-4.3,5.5,0.7,-2.9,7.2,2,"hull","#475569",0],[-2.1,5.5,0.7,-0.7,7.2,2,"hull","#475569",0],[0.7,5.5,0.7,2.1,7.2,2,"hull","#475569",0],[2.9,5.5,0.7,4.3,7.2,2,"hull","#475569",0],[-1,-2,1.9,1,0.7,2.9,"hull","#64748b",0],[-0.25,-5,1.9,0.25,4.7,2.25,"hull","#cbd5e1",0],[-0.6,-1.4,2.9,0.6,0,3.4,"hull","#94a3b8",0],[-4.4,-1.5,1.1,-1.3,-0.9,1.2,"stripe","#1e40af",0],[1.3,-1.5,1.1,4.4,-0.9,1.2,"stripe","#1e40af",0]];

function _shd(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + d, g = ((n >> 8) & 255) + d, b = (n & 255) + d;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function _pushShipBoxes(gl, rows, cx, y0, cz, s, damaged, now) {
  for (let i = 0; i < rows.length; i++) {
    const b = rows[i];
    if (damaged && (b[6] === 'glow' || b[6] === 'dome')) continue;
    const top = b[7];
    let side = _shd(top, -28);
    if (b[6] === 'glow') {
      const pulse = 0.7 + 0.3 * Math.sin((now || 0) * 0.004 + i * 1.7);
      side = top;
      if (pulse < 0.85) side = _shd(top, -40);
    }
    gl.pushBox(cx + b[0] * s, y0 + b[2] * s, cz + b[1] * s, cx + b[3] * s, y0 + b[5] * s, cz + b[4] * s, top, side, 0.98);
  }
}

// Ha'tak Mutterschiff — Delta-Pyramide, Brückenkuppel, 4 Naquadah-Motoren (36 Boxen)
function pushShipHatak3D(gl, cx, y0, cz, s_, damaged, now) { _pushShipBoxes(gl, SHIP_VOX.hatak, cx, y0, cz, s_ || 0.16, damaged, now); }
if (typeof VOXEL_ASSETS !== 'undefined') VOXEL_ASSETS.pushShipHatak3D = pushShipHatak3D;

// Goa'uld Todesgleiter — Sweep-Deltaflügel, goldene Nase, Cockpit-Canopy (14 Boxen)
function pushShipGlider3D(gl, cx, y0, cz, s_, damaged, now) { _pushShipBoxes(gl, SHIP_VOX.glider, cx, y0, cz, s_ || 0.16, damaged, now); }
if (typeof VOXEL_ASSETS !== 'undefined') VOXEL_ASSETS.pushShipGlider3D = pushShipGlider3D;

// Al'kesh Bomber — Klobiger Rumpf, Bridge-Höcker, Doppel-Heckglows (12 Boxen)
function pushShipAlkesh3D(gl, cx, y0, cz, s_, damaged, now) { _pushShipBoxes(gl, SHIP_VOX.alkesh, cx, y0, cz, s_ || 0.16, damaged, now); }
if (typeof VOXEL_ASSETS !== 'undefined') VOXEL_ASSETS.pushShipAlkesh3D = pushShipAlkesh3D;

// F-302 Interceptor — Erd-Jäger: Railgun-Pods, Canopy, blau-weiße Streifen (11 Boxen)
function pushShipF302_3D(gl, cx, y0, cz, s_, damaged, now) { _pushShipBoxes(gl, SHIP_VOX.f302, cx, y0, cz, s_ || 0.16, damaged, now); }
if (typeof VOXEL_ASSETS !== 'undefined') VOXEL_ASSETS.pushShipF302_3D = pushShipF302_3D;

// BC-304 Daedalus — Flaggschiff: Bridge-Turm, 4 Glows, Dorsal-Rippe (20 Boxen)
function pushShipBC304_3D(gl, cx, y0, cz, s_, damaged, now) { _pushShipBoxes(gl, SHIP_VOX.bc304, cx, y0, cz, s_ || 0.16, damaged, now); }
if (typeof VOXEL_ASSETS !== 'undefined') VOXEL_ASSETS.pushShipBC304_3D = pushShipBC304_3D;
if (typeof window !== 'undefined') window.SHIP_VOX = SHIP_VOX;
if (typeof globalThis !== 'undefined') globalThis.SHIP_VOX = SHIP_VOX;
// ===== V061-SHIPS-END =====

// ===== V061-PROPS-START =====
// v0.61 (S4): Welt- & Level-Items im Boxel-Stil — detailsatter, farbiger.
// Handgeschriebene Kits (gleiche Sprache wie die Flotten-Kits: nur pushBox/
// pushCylinder/pushPyramid), plus pushPyramidLandingPad3D (gestufte Pyramide
// mit Landeplatz oben & Ansteuerfeuern) und pushThemeProp3D als Biom-Dispatcher.
const PROP_FA = {
  sandTop: '#d9b98a', sandSide: '#a8815a',
  stoneTop: '#c8b68e', stoneSide: '#8a7657',
};
function _propShade(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + d, g = ((n >> 8) & 255) + d, b = (n & 255) + d;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

function pushPyramidLandingPad3D(gl, cx, y0, cz, s, now) {
  s = s || 0.42;
  const pulse = 0.6 + 0.4 * Math.sin((now || 0) * 0.005);
  // Vier gestufte Sandstein-Terrassen
  const tiers = [[1.10, 0.30, PROP_FA.sandSide], [0.86, 0.26, '#c2a071'], [0.64, 0.24, '#b08d5f'], [0.46, 0.22, '#9a7a4e']];
  let y = y0;
  for (const [hw, h, col] of tiers) {
    gl.pushBox(cx - hw * s, y, cz - hw * s, cx + hw * s, y + h * s, cz + hw * s, _propShade(col, 18), col, 0.98);
    y += h * s;
  }
  // Landeplatz-Deckel: dunkle Platte + goldener Zielkreis
  gl.pushBox(cx - 0.40 * s, y, cz - 0.40 * s, cx + 0.40 * s, y + 0.06 * s, cz + 0.40 * s, '#6b5a44', '#4e4234', 0.98);
  gl.pushCylinder(cx, y + 0.06 * s, cz, 0.26 * s, 0.26 * s, 0.03 * s, 10, '#facc15', '#a16207', 0.98);
  gl.pushCylinder(cx, y + 0.09 * s, cz, 0.10 * s, 0.10 * s, 0.03 * s, 8, pulse > 0.8 ? '#fde68a' : '#facc15', '#ca8a04', 0.98);
  // Ansteuerfeuer: 4 Eckpföhlchen mit cyan-glühenden Tops
  for (const [ex, ez] of [[-0.40, -0.40], [0.40, -0.40], [-0.40, 0.40], [0.40, 0.40]]) {
    gl.pushBox(cx + ex * s - 0.04 * s, y, cz + ez * s - 0.04 * s, cx + ex * s + 0.04 * s, y + 0.20 * s, cz + ez * s + 0.04 * s, '#4e4234', '#37302a', 0.98);
    gl.pushBox(cx + ex * s - 0.06 * s, y + 0.20 * s, cz + ez * s - 0.06 * s, cx + ex * s + 0.06 * s, y + 0.28 * s, cz + ez * s + 0.06 * s, pulse > 0.8 ? '#a5f3fc' : '#22d3ee', '#0891b2', 0.96);
  }
  // Glühende Führungslinien auf den Terrassen-Stufen
  for (const ty of [[0.86, 0.30], [0.64, 0.56], [0.46, 0.80]]) {
    gl.pushBox(cx - ty[0] * s, y0 + ty[1] * s, cz - ty[0] * s - 0.02 * s, cx + ty[0] * s, y0 + ty[1] * s + 0.03 * s, cz - ty[0] * s + 0.02 * s, '#22d3ee', '#0e7490', 0.9);
  }
}

function pushPropPalm3D(gl, cx, y0, cz, now) {
  gl.pushBox(cx - 0.06, y0, cz - 0.06, cx + 0.06, y0 + 0.85, cz + 0.06, '#7c5a3a', '#5c4028', 0.98);
  gl.pushBox(cx - 0.05, y0 + 0.85, cz - 0.05, cx + 0.05, y0 + 1.05, cz + 0.05, '#8a6a44', '#6a4e30', 0.98);
  for (const [dx, dz, h] of [[-0.34, 0, 0.95], [0.34, 0, 0.95], [0, -0.34, 0.95], [0, 0.34, 0.95], [-0.24, -0.24, 1.05], [0.24, 0.24, 1.05]]) {
    gl.pushBox(cx + dx - 0.10, y0 + h - 0.10, cz + dz - 0.10, cx + dx + 0.10, y0 + h + 0.06, cz + dz + 0.10, '#3f8f4f', '#2f6e3c', 0.97);
  }
  gl.pushBox(cx - 0.12, y0 + 1.05, cz - 0.12, cx + 0.12, y0 + 1.18, cz + 0.12, '#4aa05a', '#357a42', 0.97);
}
function pushPropRock3D(gl, cx, y0, cz, now, desert) {
  const top = desert ? '#c2a678' : '#9aa3ad', side = desert ? '#96794e' : '#6b7480';
  gl.pushBox(cx - 0.26, y0, cz - 0.20, cx + 0.10, y0 + 0.30, cz + 0.22, top, side, 0.98);
  gl.pushBox(cx + 0.02, y0, cz - 0.06, cx + 0.26, y0 + 0.20, cz + 0.18, _propShade(top, -14), _propShade(side, -14), 0.98);
  gl.pushBox(cx - 0.10, y0 + 0.24, cz - 0.12, cx + 0.08, y0 + 0.40, cz + 0.10, _propShade(top, 10), side, 0.98);
}
function pushPropUrn3D(gl, cx, y0, cz, now) {
  gl.pushBox(cx - 0.14, y0, cz - 0.14, cx + 0.14, y0 + 0.10, cz + 0.14, '#8a4a24', '#6b3418', 0.98);
  gl.pushBox(cx - 0.20, y0 + 0.10, cz - 0.20, cx + 0.20, y0 + 0.42, cz + 0.20, '#c2703d', '#8a4a24', 0.98);
  gl.pushBox(cx - 0.22, y0 + 0.42, cz - 0.22, cx + 0.22, y0 + 0.48, cz + 0.22, '#eab308', '#a16207', 0.98);
  gl.pushBox(cx - 0.10, y0 + 0.48, cz - 0.10, cx + 0.10, y0 + 0.62, cz + 0.10, '#c2703d', '#8a4a24', 0.98);
  gl.pushBox(cx - 0.05, y0 + 0.62, cz - 0.05, cx + 0.05, y0 + 0.70, cz + 0.05, '#eab308', '#a16207', 0.98);
}
function pushPropBrazier3D(gl, cx, y0, cz, now) {
  const fl = 0.5 + 0.5 * Math.sin((now || 0) * 0.013);
  gl.pushBox(cx - 0.16, y0, cz - 0.16, cx + 0.16, y0 + 0.34, cz + 0.16, '#57534e', '#3b3835', 0.98);
  gl.pushBox(cx - 0.24, y0 + 0.34, cz - 0.24, cx + 0.24, y0 + 0.46, cz + 0.24, '#78716c', '#57534e', 0.98);
  gl.pushBox(cx - 0.14, y0 + 0.46, cz - 0.14, cx + 0.14, y0 + 0.62 + fl * 0.20, cz + 0.14, '#fb923c', '#ef4444', 0.95);
  gl.pushBox(cx - 0.07, y0 + 0.60 + fl * 0.20, cz - 0.07, cx + 0.07, y0 + 0.74 + fl * 0.24, cz + 0.07, '#fde047', '#f59e0b', 0.95);
}
// ===== V061-PROPS-PART1-END =====

function pushPropJungleTree3D(gl, cx, y0, cz, now) {
  gl.pushBox(cx - 0.09, y0, cz - 0.09, cx + 0.09, y0 + 0.70, cz + 0.09, '#5c4033', '#4a3225', 0.98);
  gl.pushPyramid(cx, y0 + 0.66, cz, 0.42, 0.62, '#2d6a36', '#1d4724', 0.97);
  gl.pushPyramid(cx, y0 + 1.10, cz, 0.30, 0.50, '#3a7d44', '#28582f', 0.97);
  gl.pushBox(cx + 0.10, y0 + 0.80, cz + 0.10, cx + 0.18, y0 + 0.90, cz + 0.18, '#ef4444', '#b91c1c', 0.97);
}
function pushPropBush3D(gl, cx, y0, cz, now) {
  gl.pushBox(cx - 0.24, y0, cz - 0.20, cx + 0.24, y0 + 0.26, cz + 0.20, '#3a7d44', '#28582f', 0.97);
  gl.pushBox(cx - 0.14, y0 + 0.24, cz - 0.12, cx + 0.16, y0 + 0.40, cz + 0.14, '#4aa05a', '#357a42', 0.97);
}
function pushPropIceSpire3D(gl, cx, y0, cz, now) {
  gl.pushPyramid(cx, y0, cz, 0.26, 0.95, '#bae6fd', '#38bdf8', 0.90);
  gl.pushPyramid(cx + 0.16, y0, cz + 0.10, 0.14, 0.52, '#e0f2fe', '#7dd3fc', 0.90);
  gl.pushBox(cx - 0.28, y0, cz - 0.24, cx + 0.28, y0 + 0.10, cz + 0.24, '#e2e8f0', '#94a3b8', 0.98);
}
function pushPropCrystal3D(gl, cx, y0, cz, now) {
  const pulse = 0.6 + 0.4 * Math.sin((now || 0) * 0.006);
  gl.pushBox(cx - 0.22, y0, cz - 0.22, cx + 0.22, y0 + 0.14, cz + 0.22, '#3f3f46', '#27272a', 0.98);
  gl.pushPyramid(cx, y0 + 0.12, cz, 0.16, 0.62, pulse > 0.8 ? '#86efac' : '#4ade80', '#16a34a', 0.94);
  gl.pushPyramid(cx + 0.12, y0 + 0.12, cz - 0.08, 0.09, 0.34, '#4ade80', '#15803d', 0.94);
}
function pushPropPillar3D(gl, cx, y0, cz, now) {
  gl.pushBox(cx - 0.20, y0, cz - 0.20, cx + 0.20, y0 + 0.12, cz + 0.20, PROP_FA.stoneSide, '#6b5a44', 0.98);
  gl.pushBox(cx - 0.13, y0 + 0.12, cz - 0.13, cx + 0.13, y0 + 0.86, cz + 0.13, PROP_FA.stoneTop, PROP_FA.stoneSide, 0.98);
  gl.pushBox(cx - 0.18, y0 + 0.86, cz - 0.18, cx + 0.18, y0 + 0.96, cz + 0.18, '#e5d4a8', '#9e8e6e', 0.98);
}
function pushPropBarrel3D(gl, cx, y0, cz, now) {
  gl.pushCylinder(cx, y0, cz, 0.18, 0.18, 0.44, 8, '#4d7c0f', '#3f6212', 0.98);
  gl.pushCylinder(cx, y0 + 0.16, cz, 0.19, 0.19, 0.06, 8, '#facc15', '#a16207', 0.98);
  gl.pushCylinder(cx, y0 + 0.44, cz, 0.16, 0.16, 0.04, 8, '#65a30d', '#4d7c0f', 0.98);
}
function pushPropJumper3D(gl, cx, y0, cz, now) {
  // SG-Jumper: klobiger Rumpf, Cockpit-Glow, Skids, Heckflosse
  gl.pushBox(cx - 0.16, y0 + 0.16, cz - 0.42, cx + 0.16, y0 + 0.46, cz + 0.30, '#64748b', '#475569', 0.98);
  gl.pushBox(cx - 0.12, y0 + 0.46, cz - 0.34, cx + 0.12, y0 + 0.58, cz - 0.06, '#7dd3fc', '#0284c7', 0.95);
  gl.pushBox(cx - 0.20, y0 + 0.30, cz - 0.30, cx - 0.16, y0 + 0.40, cz + 0.10, '#334155', '#1e293b', 0.98);
  gl.pushBox(cx + 0.16, y0 + 0.30, cz - 0.30, cx + 0.20, y0 + 0.40, cz + 0.10, '#334155', '#1e293b', 0.98);
  gl.pushBox(cx - 0.22, y0, cz - 0.36, cx + 0.22, y0 + 0.10, cz - 0.28, '#1e293b', '#0f172a', 0.98);
  gl.pushBox(cx - 0.22, y0, cz + 0.16, cx + 0.22, y0 + 0.10, cz + 0.24, '#1e293b', '#0f172a', 0.98);
  gl.pushBox(cx - 0.04, y0 + 0.46, cz + 0.18, cx + 0.04, y0 + 0.72, cz + 0.34, '#475569', '#334155', 0.98);
}
function pushPropTent3D(gl, cx, y0, cz, now) {
  gl.pushBox(cx - 0.34, y0, cz - 0.26, cx + 0.34, y0 + 0.10, cz + 0.26, '#a89468', '#8a7648', 0.98);
  gl.pushPyramid(cx, y0 + 0.08, cz, 0.34, 0.42, '#d6c7a1', '#a89468', 0.97);
  gl.pushBox(cx - 0.08, y0 + 0.10, cz - 0.27, cx + 0.08, y0 + 0.34, cz - 0.20, '#37302a', '#1c1917', 0.98);
}
// Biom-Dispatcher: pro Theme passende Items (variant 0|1|2 für Abwechslung)
function pushThemeProp3D(gl, cx, y0, cz, theme, now, variant) {
  const v = variant || 0;
  if (theme === 'desert' || theme === 'ancient') {
    if (v === 0) pushPropPalm3D(gl, cx, y0, cz, now);
    else if (v === 1) pushPropRock3D(gl, cx, y0, cz, now, true);
    else pushPropTent3D(gl, cx, y0, cz, now);
  } else if (theme === 'jungle') {
    if (v === 0) pushPropJungleTree3D(gl, cx, y0, cz, now);
    else pushPropBush3D(gl, cx, y0, cz, now);
  } else if (theme === 'nordic') {
    if (v === 0) pushPropIceSpire3D(gl, cx, y0, cz, now);
    else pushPropRock3D(gl, cx, y0, cz, now, false);
  } else if (theme === 'mystic' || theme === 'tollan' || theme === 'volcanic') {
    if (v === 0) pushPropCrystal3D(gl, cx, y0, cz, now);
    else pushPropIceSpire3D(gl, cx, y0, cz, now);
  } else if (theme === 'city' || theme === 'sgc') {
    if (v === 0) pushPropBarrel3D(gl, cx, y0, cz, now);
    else pushPropPillar3D(gl, cx, y0, cz, now);
  } else if (theme === 'hatak') {
    if (v === 0) pushPropBarrel3D(gl, cx, y0, cz, now);
    else pushPropUrn3D(gl, cx, y0, cz, now);
  } else {
    if (v === 0) pushPropUrn3D(gl, cx, y0, cz, now);
    else pushPropBrazier3D(gl, cx, y0, cz, now);
  }
}
VOXEL_ASSETS.pushPyramidLandingPad3D = pushPyramidLandingPad3D;
VOXEL_ASSETS.pushThemeProp3D = pushThemeProp3D;
VOXEL_ASSETS.pushPropPalm3D = pushPropPalm3D;
VOXEL_ASSETS.pushPropRock3D = pushPropRock3D;
VOXEL_ASSETS.pushPropUrn3D = pushPropUrn3D;
VOXEL_ASSETS.pushPropBrazier3D = pushPropBrazier3D;
VOXEL_ASSETS.pushPropJungleTree3D = pushPropJungleTree3D;
VOXEL_ASSETS.pushPropBush3D = pushPropBush3D;
VOXEL_ASSETS.pushPropIceSpire3D = pushPropIceSpire3D;
VOXEL_ASSETS.pushPropCrystal3D = pushPropCrystal3D;
VOXEL_ASSETS.pushPropPillar3D = pushPropPillar3D;
VOXEL_ASSETS.pushPropBarrel3D = pushPropBarrel3D;
VOXEL_ASSETS.pushPropJumper3D = pushPropJumper3D;
VOXEL_ASSETS.pushPropTent3D = pushPropTent3D;
if (typeof window !== 'undefined') { window.pushPyramidLandingPad3D = pushPyramidLandingPad3D; window.pushThemeProp3D = pushThemeProp3D; }
if (typeof globalThis !== 'undefined') { globalThis.pushPyramidLandingPad3D = pushPyramidLandingPad3D; globalThis.pushThemeProp3D = pushThemeProp3D; }
// ===== V061-PROPS-END =====

if (typeof window !== 'undefined') window.VOXEL_ASSETS = VOXEL_ASSETS;
if (typeof globalThis !== 'undefined') globalThis.VOXEL_ASSETS = VOXEL_ASSETS;
if (typeof module !== 'undefined' && module.exports) module.exports = { VOXEL_ASSETS };
