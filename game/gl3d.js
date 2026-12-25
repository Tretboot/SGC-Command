'use strict';
// ===================== SGC COMMAND – Zero-Dependency WebGL & 3D Perspective Engine (gl3d.js) =====================
// 100% Offline · 0 External Dependencies · Fits strictly within the 1.44 MB Floppy Disk Budget (~11 KB).
// Combines a native WebGL 1.0 hardware shader pipeline (offscreen WebGL context composited onto 2D canvases)
// with a unified mat4 perspective projection & depth-sorted software fallback for headless/non-GL environments.

const GL3D = {
  glCanvas: null,
  gl: null,
  prog: null,
  vbo: null,
  glReady: false,
  verts: [],
  mapHoloMode: false, // Can be toggled independently on the Star Map or globally via S.gfxMode === 'webgl3d'
  yawOffset: 0,
  pitchOffset: 0,

  orbit(dYaw, dPitch) {
    this.yawOffset = (this.yawOffset || 0) + (dYaw || 0);
    this.pitchOffset = Math.max(-4.5, Math.min(7.5, (this.pitchOffset || 0) + (dPitch || 0)));
  },

  resetOrbit() {
    this.yawOffset = 0;
    this.pitchOffset = 0;
  },

  // ---------- 1. Minimal 4x4 Matrix & 3D Projection Math ----------
  mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  },

  mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      const ai0 = a[i], ai1 = a[i + 4], ai2 = a[i + 8], ai3 = a[i + 12];
      out[i]      = ai0 * b[0]  + ai1 * b[1]  + ai2 * b[2]  + ai3 * b[3];
      out[i + 4]  = ai0 * b[4]  + ai1 * b[5]  + ai2 * b[6]  + ai3 * b[7];
      out[i + 8]  = ai0 * b[8]  + ai1 * b[9]  + ai2 * b[10] + ai3 * b[11];
      out[i + 12] = ai0 * b[12] + ai1 * b[13] + ai2 * b[14] + ai3 * b[15];
    }
    return out;
  },

  mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2), nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, (2 * far * near) * nf, 0
    ]);
  },

  mat4LookAt(eye, center, up) {
    let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz) || 1;
    zx /= len; zy /= len; zz /= len;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz) || 1;
    xx /= len; xy /= len; xz /= len;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  },

  project(x, y, z, mvp, W, H) {
    const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
    const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
    const cz = mvp[2] * x + mvp[6] * y + mvp[10] * z + mvp[14];
    const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
    if (cw <= 0.05) return null;
    const invW = 1.0 / cw;
    return {
      x: (cx * invW * 0.5 + 0.5) * W,
      y: (0.5 - cy * invW * 0.5) * H,
      z: cz * invW,
      w: cw
    };
  },

  hexToRgb(hex) {
    const h = String(hex || '#38bdf8').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16) || 0x38bdf8;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  },

  // ---------- 2. Native WebGL 1.0 Shader Pipeline Initialization ----------
  initWebGL(W, H) {
    if (typeof document === 'undefined') return false;
    try {
      if (!this.glCanvas) {
        this.glCanvas = document.createElement('canvas');
        const gl = this.glCanvas.getContext('webgl', { alpha: true, antialias: true, depth: true }) ||
                   this.glCanvas.getContext('experimental-webgl', { alpha: true, antialias: true, depth: true });
        if (!gl || typeof gl.createShader !== 'function') return false;
        this.gl = gl;

        const vsSrc = `
          attribute vec3 aPos;
          attribute vec3 aNorm;
          attribute vec4 aCol;
          uniform mat4 uMVP;
          varying vec3 vNorm;
          varying vec4 vCol;
          varying vec3 vPos;
          void main() {
            vNorm = aNorm;
            vCol = aCol;
            vPos = aPos;
            gl_Position = uMVP * vec4(aPos, 1.0);
          }
        `;
        const fsSrc = `
          precision mediump float;
          varying vec3 vNorm;
          varying vec4 vCol;
          varying vec3 vPos;
          uniform float uTime;
          uniform vec3 uFogColor;
          uniform float uFogDensity;
          uniform vec2 uRes;
          void main() {
            vec3 n = normalize(vNorm);
            vec3 sunDir = normalize(vec3(0.48, 0.84, 0.52));
            vec3 rimDir = normalize(vec3(-0.65, 0.35, -0.55));
            float diff = max(dot(n, sunDir), 0.0);
            float rimPulseN20 = 0.75 + 0.25 * sin(uTime * 2.2 + vPos.x * 1.7 + vPos.z * 1.3);
            float rim = max(dot(n, rimDir), 0.0) * 0.24 * rimPulseN20; // v0.62 (N20): Rim-Puls — Naquadah-Energie
            float hemi = 0.36 + 0.14 * max(n.y, 0.0);
            float scan = 0.96 + 0.04 * sin(vPos.y * 7.0 + uTime * 2.6);
            vec3 lit = vCol.rgb * (hemi + 0.66 * diff + rim) * scan;
            // v0.62 (N20): Naquadah-Emissions-Schimmer auf hellen Pixels (Gate-Ring, Energie)
            float emisN20 = smoothstep(0.72, 1.0, max(max(vCol.r, vCol.g), vCol.b));
            lit += emisN20 * vec3(0.10, 0.16, 0.26) * (0.55 + 0.45 * sin(uTime * 3.1 + vPos.y * 4.0));
            float dist = length(vPos.xz);
            float fogF = clamp(1.0 - exp(-dist * uFogDensity), 0.0, 0.58);
            vec3 finalCol = mix(lit, uFogColor, fogF);
            // v0.62 (N17): Screen-Space-Vignette + sanfte Farbkorrektur (Sättigung)
            vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
            float vig = 0.72 + 0.28 * pow(16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y), 0.22);
            finalCol *= vig;
            float lum = dot(finalCol, vec3(0.299, 0.587, 0.114));
            finalCol = mix(vec3(lum), finalCol, 1.08);
            gl_FragColor = vec4(finalCol, vCol.a);
          }
        `;
        const compile = (type, src) => {
          const s = gl.createShader(type);
          gl.shaderSource(s, src);
          gl.compileShader(s);
          return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
        };
        const vs = compile(gl.VERTEX_SHADER, vsSrc);
        const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
        if (!vs || !fs) return false;
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
        this.prog = p;
        this.vbo = gl.createBuffer();
        this.glReady = true;
      }
      if (this.glCanvas.width !== W || this.glCanvas.height !== H) {
        this.glCanvas.width = W;
        this.glCanvas.height = H;
      }
      return this.glReady;
    } catch (e) {
      return false;
    }
  },

  beginBatch() {
    this.verts.length = 0;
  },

  // v0.44: Rotate recently emitted 3D voxel vertices & lighting normals around (cx, cz) by yawRad
  rotateBatchAroundY(startIdx, cx, cz, yawRad) {
    if (!yawRad || startIdx >= this.verts.length) return;
    const s = Math.sin(yawRad), co = Math.cos(yawRad);
    const v = this.verts;
    for (let i = startIdx; i < v.length; i += 10) {
      const dx = v[i] - cx, dz = v[i + 2] - cz;
      v[i] = cx + dx * co + dz * s;
      v[i + 2] = cz - dx * s + dz * co;
      const nx = v[i + 3], nz = v[i + 5];
      v[i + 3] = nx * co + nz * s;
      v[i + 5] = -nx * s + nz * co;
    }
  },

  pushTri(p1, p2, p3, nx, ny, nz, r, g, b, a) {
    const v = this.verts;
    v.push(
      p1[0], p1[1], p1[2], nx, ny, nz, r, g, b, a,
      p2[0], p2[1], p2[2], nx, ny, nz, r, g, b, a,
      p3[0], p3[1], p3[2], nx, ny, nz, r, g, b, a
    );
  },

  pushQuad(p1, p2, p3, p4, nx, ny, nz, hexCol, alpha = 1.0) {
    const [r, g, b] = this.hexToRgb(hexCol);
    this.pushTri(p1, p2, p3, nx, ny, nz, r, g, b, alpha);
    this.pushTri(p1, p3, p4, nx, ny, nz, r, g, b, alpha);
  },

  pushBox(x0, y0, z0, x1, y1, z1, topHex, sideHex, alpha = 1.0) {
    // Top face (y1)
    this.pushQuad([x0,y1,z0], [x1,y1,z0], [x1,y1,z1], [x0,y1,z1], 0, 1, 0, topHex, alpha);
    // Front/South face (z1)
    this.pushQuad([x0,y0,z1], [x1,y0,z1], [x1,y1,z1], [x0,y1,z1], 0, 0, 1, sideHex, alpha);
    // Back/North face (z0)
    this.pushQuad([x1,y0,z0], [x0,y0,z0], [x0,y1,z0], [x1,y1,z0], 0, 0, -1, sideHex, alpha);
    // Right/East face (x1)
    this.pushQuad([x1,y0,z1], [x1,y0,z0], [x1,y1,z0], [x1,y1,z1], 1, 0, 0, sideHex, alpha);
    // Left/West face (x0)
    this.pushQuad([x0,y0,z0], [x0,y0,z1], [x0,y1,z1], [x0,y1,z0], -1, 0, 0, sideHex, alpha);
  },

  pushPyramid(cx, y0, cz, halfW, height, colA, colB, alpha = 1.0) {
    const apex = [cx, y0 + height, cz];
    const p0 = [cx - halfW, y0, cz - halfW];
    const p1 = [cx + halfW, y0, cz - halfW];
    const p2 = [cx + halfW, y0, cz + halfW];
    const p3 = [cx - halfW, y0, cz + halfW];
    const [rA, gA, bA] = this.hexToRgb(colA);
    const [rB, gB, bB] = this.hexToRgb(colB || colA);
    const slope = Math.hypot(halfW, height) || 1;
    const ny = halfW / slope, nh = height / slope;
    this.pushTri(p0, p1, apex, 0, ny, -nh, rA, gA, bA, alpha);
    this.pushTri(p1, p2, apex, nh, ny, 0, rB, gB, bB, alpha);
    this.pushTri(p2, p3, apex, 0, ny, nh, rA, gA, bA, alpha);
    this.pushTri(p3, p0, apex, -nh, ny, 0, rB, gB, bB, alpha);
  },

  pushCylinder(cx, y0, cz, rBot, rTop, height, segs, topHex, sideHex, alpha = 1.0) {
    const n = Math.max(5, segs || 8);
    const [rt, gt, bt] = this.hexToRgb(topHex);
    const [rs, gs, bs] = this.hexToRgb(sideHex || topHex);
    const y1 = y0 + height;
    const topCenter = [cx, y1, cz];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = [cx + c0 * rBot, y0, cz + s0 * rBot];
      const b1 = [cx + c1 * rBot, y0, cz + s1 * rBot];
      const t0 = [cx + c0 * rTop, y1, cz + s0 * rTop];
      const t1 = [cx + c1 * rTop, y1, cz + s1 * rTop];
      const am = (a0 + a1) * 0.5;
      const nx = Math.cos(am), nz = Math.sin(am);
      this.pushTri(b0, b1, t1, nx, 0.15, nz, rs, gs, bs, alpha);
      this.pushTri(b0, t1, t0, nx, 0.15, nz, rs, gs, bs, alpha);
      if (rTop > 0.01) this.pushTri(topCenter, t0, t1, 0, 1, 0, rt, gt, bt, alpha);
    }
  },

  // True 3D Extruded Stargate Torus + Rotating Glyph Ring + 9 Raised Chevrons + DHD
  pushStargateMesh(gx, gy, gz, radius, rotY, now, introEase = 1.0) {
    const segs = 24, rIn = radius * 0.76, rOut = radius, halfD = radius * 0.11;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const xf = (lx, ly, lz) => [gx + lx * cosY - lz * sinY, gy + ly, gz + lx * sinY + lz * cosY];

    // Stepped Naquadah Dais + Access Ramp underneath Gate
    this.pushBox(gx - radius * 0.95, gy - radius - 0.15, gz - radius * 0.55, gx + radius * 0.95, gy - radius + 0.08, gz + radius * 0.55, '#64748b', '#334155', 0.98);
    this.pushBox(gx - radius * 0.72, gy - radius + 0.08, gz - radius * 0.35, gx + radius * 0.72, gy - radius + 0.22, gz + radius * 0.35, '#94a3b8', '#475569', 0.98);

    // DHD Pedestal + Glowing Red Center Dome in front of Gate
    const dhdPos = xf(radius * 0.92, -radius + 0.08, radius * 0.62);
    this.pushCylinder(dhdPos[0], dhdPos[1], dhdPos[2], 0.14, 0.24, 0.42, 8, '#64748b', '#334155', 0.98);
    this.pushCylinder(dhdPos[0], dhdPos[1] + 0.42, dhdPos[2], 0.11, 0.04, 0.11, 8, '#fb923c', '#ef4444', 0.98);

    // 3D Extruded Outer Naquadah Ring (front, back, outer rim, inner bore)
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const colF = i % 2 === 0 ? '#64748b' : '#475569';
      const colRim = i % 2 === 0 ? '#334155' : '#1e293b';
      const fo0 = xf(c0 * rOut, s0 * rOut, halfD), fo1 = xf(c1 * rOut, s1 * rOut, halfD);
      const fi0 = xf(c0 * rIn, s0 * rIn, halfD), fi1 = xf(c1 * rIn, s1 * rIn, halfD);
      const bo0 = xf(c0 * rOut, s0 * rOut, -halfD), bo1 = xf(c1 * rOut, s1 * rOut, -halfD);
      const bi0 = xf(c0 * rIn, s0 * rIn, -halfD), bi1 = xf(c1 * rIn, s1 * rIn, -halfD);
      this.pushQuad(fo0, fo1, fi1, fi0, -sinY, 0, cosY, colF, 0.99);
      this.pushQuad(bo1, bo0, bi0, bi1, sinY, 0, -cosY, colRim, 0.99);
      this.pushQuad(fo0, bo0, bo1, fo1, c0, s0, 0, colRim, 0.99);
      this.pushQuad(fi1, bi1, bi0, fi0, -c0, -s0, 0, '#1e293b', 0.99);
    }

    // Rotating Inner Glyph Track (slow subtle spin)
    const glyphSpin = (now || 0) * 0.00055;
    for (let i = 0; i < 12; i++) {
      const a0 = glyphSpin + (i / 12) * Math.PI * 2;
      const a1 = a0 + 0.14;
      const rG0 = rIn * 1.02, rG1 = rIn * 1.12;
      const g0 = xf(Math.cos(a0) * rG1, Math.sin(a0) * rG1, halfD + 0.02);
      const g1 = xf(Math.cos(a1) * rG1, Math.sin(a1) * rG1, halfD + 0.02);
      const g2 = xf(Math.cos(a1) * rG0, Math.sin(a1) * rG0, halfD + 0.02);
      const g3 = xf(Math.cos(a0) * rG0, Math.sin(a0) * rG0, halfD + 0.02);
      this.pushQuad(g0, g1, g2, g3, 0, 0.2, 1, '#94a3b8', 0.92);
    }

    // 9 Raised 3D Chevron Housings (sequentially locking during intro!)
    const lockedCount = introEase < 1 ? Math.max(1, Math.ceil(introEase * 9)) : 9;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 - Math.PI / 2;
      const cA = Math.cos(a), sA = Math.sin(a);
      const chCenter = xf(cA * (rOut * 0.96), sA * (rOut * 0.96), 0);
      const lit = i < lockedCount;
      const chSize = radius * 0.095;
      const topC = lit ? '#fef08a' : '#475569';
      const sideC = lit ? '#ea580c' : '#1e293b';
      this.pushBox(
        chCenter[0] - chSize, chCenter[1] - chSize, chCenter[2] - halfD - 0.05,
        chCenter[0] + chSize, chCenter[1] + chSize, chCenter[2] + halfD + 0.05,
        topC, sideC, 1.0
      );
    }

    // Translucent 3D Event Horizon Ripples + Kawoosh Vortex Cone during Gate Emergence
    const ehCenter = xf(0, 0, introEase < 0.85 ? (1 - introEase) * radius * 0.95 : Math.sin((now || 0) / 300) * 0.06);
    const [er, eg, eb] = this.hexToRgb(introEase < 0.85 ? '#bae6fd' : '#38bdf8');
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const z0 = Math.sin((now || 0) / 240 + i * 0.7) * 0.07;
      const z1 = Math.sin((now || 0) / 240 + (i + 1) * 0.7) * 0.07;
      const p0 = xf(Math.cos(a0) * rIn, Math.sin(a0) * rIn, z0);
      const p1 = xf(Math.cos(a1) * rIn, Math.sin(a1) * rIn, z1);
      this.pushTri(ehCenter, p0, p1, 0, 0.2, 1, er, eg, eb, introEase < 0.85 ? 0.76 : 0.56);
    }
  },

  flushWebGL(targetCtx, mvp, now, W, H, fogHex = '#0d1522', fogDensity = 0.016) {
    if (!this.initWebGL(W, H) || !this.verts.length) return false;
    const gl = this.gl, p = this.prog;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.verts), gl.STREAM_DRAW);

    const stride = 10 * 4;
    const aPos = gl.getAttribLocation(p, 'aPos');
    const aNorm = gl.getAttribLocation(p, 'aNorm');
    const aCol = gl.getAttribLocation(p, 'aCol');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aNorm);
    gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(aCol);
    gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, stride, 24);

    gl.uniformMatrix4fv(gl.getUniformLocation(p, 'uMVP'), false, mvp);
    gl.uniform1f(gl.getUniformLocation(p, 'uTime'), (now || 0) * 0.001);
    const [fr, fg, fb] = this.hexToRgb(fogHex);
    const uFogCol = gl.getUniformLocation(p, 'uFogColor');
    const uFogDen = gl.getUniformLocation(p, 'uFogDensity');
    if (uFogCol) gl.uniform3f(uFogCol, fr, fg, fb);
    if (uFogDen) gl.uniform1f(uFogDen, fogDensity);
    // v0.62 (N17): Auflösung für Screen-Space-Vignette
    const uRes = gl.getUniformLocation(p, 'uRes');
    if (uRes) gl.uniform2f(uRes, this.glCanvas.width || W, this.glCanvas.height || H);

    gl.drawArrays(gl.TRIANGLES, 0, this.verts.length / 10);
    targetCtx.drawImage(this.glCanvas, 0, 0, W, H);
    return true;
  },

  // ---------- 3D Hex & Square Coordinate Mapping + 3D Hex Prism Primitive (v0.42) ----------
  isHexGrid() {
    return (typeof S === 'undefined' || !S) ? true : (S.hexMode !== false);
  },
  tileToWorld(x, y) {
    if (this.isHexGrid()) {
      const hexR = 0.56;
      const hw = Math.sqrt(3) * hexR;
      const rh = 1.5 * hexR;
      return {
        x: (x + ((y & 1) ? 0.5 : 0)) * hw - GW * hw * 0.5,
        z: y * rh - GH * rh * 0.5,
        hexR
      };
    }
    return { x: x - GW * 0.5 + 0.48, z: y - GH * 0.5 + 0.48, hexR: 0.48 };
  },
  pushHexPrism(cx, y0, cz, radius, y1, topHex, sideHex, alpha = 1.0) {
    const [tr, tg, tb] = this.hexToRgb(topHex);
    const [sr, sg, sb] = this.hexToRgb(sideHex);
    const topC = [cx, y1, cz];
    for (let i = 0; i < 6; i++) {
      const a0 = (i * 60 - 30) * Math.PI / 180;
      const a1 = ((i + 1) * 60 - 30) * Math.PI / 180;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const t0 = [cx + c0 * radius, y1, cz + s0 * radius];
      const t1 = [cx + c1 * radius, y1, cz + s1 * radius];
      const b0 = [cx + c0 * radius, y0, cz + s0 * radius];
      const b1 = [cx + c1 * radius, y0, cz + s1 * radius];
      // Top cap triangle
      this.pushTri(topC, t0, t1, 0, 1, 0, tr, tg, tb, alpha);
      // Outward side face quad
      const nm = (a0 + a1) * 0.5;
      const nx = Math.cos(nm), nz = Math.sin(nm);
      this.pushTri(b0, b1, t1, nx, 0.12, nz, sr, sg, sb, alpha);
      this.pushTri(b0, t1, t0, nx, 0.12, nz, sr, sg, sb, alpha);
    }
  },

  // ---------- 3. 3D Stargate Procedural Mesh & Renderer ----------
  drawStargate3D(c, mvp, gx, gy, gz, radius, rotY, now, W, H) {
    const segs = 24, rIn = radius * 0.78, rOut = radius;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const xform = (lx, ly, lz) => [
      gx + lx * cosY - lz * sinY,
      gy + ly,
      gz + lx * sinY + lz * cosY
    ];

    // Event horizon ripples in 3D
    const ePts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rip = Math.sin(now / 220 + i * 0.7) * (radius * 0.05);
      const wPt = xform(Math.cos(a) * rIn, Math.sin(a) * rIn, rip);
      const pr = this.project(wPt[0], wPt[1], wPt[2], mvp, W, H);
      if (pr) ePts.push(pr);
    }
    if (ePts.length >= 3) {
      c.save();
      c.fillStyle = 'rgba(14, 165, 233, 0.55)';
      c.strokeStyle = '#7dd3fc';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(ePts[0].x, ePts[0].y);
      for (let i = 1; i < ePts.length; i++) c.lineTo(ePts[i].x, ePts[i].y);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }

    // Outer 3D Naquadah Torus segments
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0 = this.project(...xform(Math.cos(a0) * rOut, Math.sin(a0) * rOut, 0), mvp, W, H);
      const p1 = this.project(...xform(Math.cos(a1) * rOut, Math.sin(a1) * rOut, 0), mvp, W, H);
      const p2 = this.project(...xform(Math.cos(a1) * rIn, Math.sin(a1) * rIn, 0), mvp, W, H);
      const p3 = this.project(...xform(Math.cos(a0) * rIn, Math.sin(a0) * rIn, 0), mvp, W, H);
      if (p0 && p1 && p2 && p3) {
        c.fillStyle = i % 2 === 0 ? '#475569' : '#334155';
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.lineTo(p3.x, p3.y);
        c.closePath(); c.fill(); c.stroke();
      }
    }

    // 9 Glowing 3D Chevrons around the perimeter
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 - Math.PI / 2;
      const cp = this.project(...xform(Math.cos(a) * (rOut * 0.94), Math.sin(a) * (rOut * 0.94), 0.04), mvp, W, H);
      if (cp) {
        const sz = Math.max(2.2, Math.min(7, 42 / cp.w));
        c.fillStyle = '#ea580c';
        c.fillRect(cp.x - sz, cp.y - sz, sz * 2, sz * 2);
        c.fillStyle = '#fef08a';
        c.fillRect(cp.x - sz * 0.5, cp.y - sz * 0.5, sz, sz);
      }
    }
  },

  // ---------- 4. 3D Tactical Battlefield Renderer (combat.js) ----------
  renderCombat(cv) {
    if (!cv || typeof C === 'undefined' || !C.active) return;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const now = performance.now();
    if (typeof updateFx === 'function') updateFx();

    // Atmospheric 3D Skybox & Biome Fog Profile (all 11 Stargate Canon Biomes)
    const skyMap = {
      hatak:    ['#050811', '#1a1528', '#060a12', '#13162a', 0.018],
      asgard:   ['#071724', '#1a3a52', '#0b1924', '#163044', 0.014],
      jungle:   ['#071710', '#163826', '#08140e', '#133021', 0.015],
      volcanic: ['#1a0604', '#4d1408', '#140705', '#4a170b', 0.022],
      nordic:   ['#0a1824', '#264152', '#0d1920', '#2b4454', 0.020],
      mystic:   ['#051c1a', '#134740', '#071715', '#174842', 0.024],
      tollan:   ['#0e243d', '#3b6d96', '#162838', '#426b8c', 0.012],
      ancient:  ['#121521', '#3b3324', '#14110c', '#382f21', 0.016],
      city:     ['#0b111c', '#232c3d', '#0f131b', '#1e2636', 0.015],
      sgc:      ['#060a12', '#131d2c', '#080c14', '#101826', 0.018],
      desert:   ['#0d1522', '#47331e', '#17110b', '#402e1a', 0.016],
      // v0.66 (N26): Solenne (Polarlicht-Nacht) & Vyra (Amethyst-Gründämmerung)
      aurora:   ['#081120', '#14435c', '#0a1524', '#155e63', 0.016],
      crystal:  ['#120c1f', '#3b2a63', '#160f26', '#4c3a78', 0.018],
      // v0.66 (N26.2 Feinschliff): ash/ocean (N20), langara/hebridan (N18) & temple — kein Desert-Sky mehr
      ash:      ['#171009', '#4a2a14', '#120c07', '#452010', 0.021],
      ocean:    ['#0a2233', '#2a6a8a', '#0d1a26', '#2a6a7a', 0.014],
      langara:  ['#141008', '#5a4520', '#17110b', '#503a18', 0.017],
      hebridan: ['#0a1016', '#24455a', '#0c1218', '#234454', 0.016],
      temple:   ['#12100a', '#4a3d24', '#14110c', '#453a20', 0.016],
    };
    const [sky0, sky1, sky2, fogHex, fogDens] = skyMap[C.theme] || skyMap.desert;
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, sky0); bg.addColorStop(0.48, sky1); bg.addColorStop(1, sky2);
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // Biome-specific Sky Particles (Stars / Rising Lava Embers / Sand Motes / Mystic Fireflies / Snow / Aurora Motes / Crystal Sparkle)
    const pCount = C.theme === 'volcanic' || C.theme === 'mystic' || C.theme === 'aurora' || C.theme === 'ash' ? 48 : 36;
    for (let i = 0; i < pCount; i++) {
      let sx, sy, col, sz;
      if (C.theme === 'volcanic') {
        sx = (i * 157 + Math.sin(now * 0.001 + i) * 18 + W) % W;
        sy = (H - ((i * 89 + Math.floor(now * 0.05)) % Math.floor(H * 0.72)));
        col = i % 2 === 0 ? 'rgba(251, 146, 60, 0.72)' : 'rgba(253, 224, 71, 0.55)';
        sz = i % 3 === 0 ? 2.5 : 1.5;
      } else if (C.theme === 'mystic') {
        sx = (i * 149 + Math.sin(now * 0.0008 + i * 1.3) * 24 + W) % W;
        sy = (i * 67 + Math.cos(now * 0.0009 + i) * 14 + H) % Math.floor(H * 0.65);
        col = 'rgba(94, 234, 212, 0.55)';
        sz = 2;
      } else if (C.theme === 'aurora') {
        // v0.66 (N26): Solenne — Polarlicht-Moten (teal/violett, langsam schwebend)
        sx = (i * 151 + Math.sin(now * 0.0007 + i * 1.7) * 26 + W) % W;
        sy = (i * 59 + Math.cos(now * 0.0006 + i) * 18 + H) % Math.floor(H * 0.6);
        col = i % 3 === 0 ? 'rgba(167, 139, 250, 0.5)' : 'rgba(94, 234, 212, 0.55)';
        sz = i % 4 === 0 ? 2.4 : 1.4;
      } else if (C.theme === 'crystal') {
        // v0.66 (N26): Vyra — Kristall-Funk (aufsteigende Amethyst-Partikel)
        sx = (i * 139 + Math.floor(now * 0.015)) % W;
        sy = (H - ((i * 83 + Math.floor(now * 0.025)) % Math.floor(H * 0.66)));
        col = i % 2 === 0 ? 'rgba(196, 181, 253, 0.5)' : 'rgba(233, 213, 255, 0.4)';
        sz = i % 3 === 0 ? 2.2 : 1.2;
      } else if (C.theme === 'ash') {
        // v0.66 (N26.2): Vesta — aufsteigende Glut & Ascheflocken
        sx = (i * 167 + Math.sin(now * 0.0009 + i * 1.1) * 20 + W) % W;
        sy = (H - ((i * 97 + Math.floor(now * 0.04)) % Math.floor(H * 0.7)));
        col = i % 4 === 0 ? 'rgba(251, 146, 60, 0.6)' : 'rgba(156, 163, 175, 0.4)';
        sz = i % 3 === 0 ? 2.2 : 1.4;
      } else if (C.theme === 'nordic') {
        sx = (i * 163 + Math.floor(now * 0.02)) % W;
        sy = (i * 73 + Math.floor(now * 0.03)) % Math.floor(H * 0.6);
        col = 'rgba(226, 232, 240, 0.45)';
        sz = i % 3 === 0 ? 2 : 1.2;
      } else if (C.theme === 'desert' || C.theme === 'langara') {
        // v0.66 (N26.2): Langara teilt sich die warmen Sand-Motes mit der Wüste (Glassplitter-Wehe)
        sx = (i * 191 + Math.floor(now * 0.04)) % W;
        sy = (i * 61) % Math.floor(H * 0.52);
        col = 'rgba(253, 224, 171, 0.35)';
        sz = 1.6;
      } else {
        sx = (i * 173 + Math.floor(now * 0.01)) % W;
        sy = (i * 71) % Math.floor(H * 0.38);
        col = 'rgba(125, 211, 252, 0.38)';
        sz = i % 3 === 0 ? 2 : 1;
      }
      c.fillStyle = col;
      c.fillRect(sx, sy, sz, sz);
    }

    const zoom = (typeof ISO !== 'undefined' && ISO.zoom) ? ISO.zoom : 1.0;
    const rot = (typeof ISO !== 'undefined' && ISO.rot) ? ISO.rot : 0;

    // 3D Gate Emergence Intro: Zoom & Spiral out from C.gatePos to centered battlefield
    const introAge = C.gateIntroStart ? (now - C.gateIntroStart) / 2200 : 1;
    const inIntro = introAge >= 0 && introAge < 1 && C.gatePos;
    const introEase = inIntro ? (1 - Math.pow(1 - introAge, 3)) : 1.0;
    const introSpin = inIntro ? (1 - introEase) * Math.PI * 1.45 : 0;

    const yaw = rot * (Math.PI / 2) + 0.62 + (this.yawOffset || 0) + introSpin + Math.sin(now / 9000) * 0.04;
    const baseDist = 16.5 / zoom;
    // v0.61 (S6): Bullet-Time-Punch bei Cine-Momenten (First Blood/Down/Sieg/Extraktion)
    const cineAge = C.cine ? (now - C.cine.t0) : 1e9;
    const cinePunch = cineAge < 1500 ? 1 - 0.16 * Math.sin(Math.PI * cineAge / 1500) : 1;
    const dist = (inIntro ? (6.2 * (1 - introEase) + baseDist * introEase) : baseDist) * cinePunch;

    const isHex = this.isHexGrid();
    const centerW = this.tileToWorld(C.cameraX + Math.min(VIEW_W, GW) * 0.5, C.cameraY + Math.min(VIEW_H, GH) * 0.5);
    const gateW = C.gatePos ? this.tileToWorld(C.gatePos.x, C.gatePos.y) : centerW;
    const shakeX = (C.shake || 0) > 0 ? (Math.random() - 0.5) * C.shake * 0.045 : 0;
    const shakeZ = (C.shake || 0) > 0 ? (Math.random() - 0.5) * C.shake * 0.045 : 0;

    // v0.44: Smooth Cinematic Focus Tracking & Subtle Dramatic Zoom during Auto-Battle / Attacks
    let targetGoalX = inIntro ? (gateW.x * (1 - introEase) + centerW.x * introEase) : centerW.x;
    let targetGoalZ = inIntro ? (gateW.z * (1 - introEase) + centerW.z * introEase) : centerW.z;
    let cinZoom = 1.0;
    if (!inIntro && C.cinematicFocus && (now - (C.cinematicFocus.t0 || 0)) < 1800) {
      const cfW = this.tileToWorld(C.cinematicFocus.x, C.cinematicFocus.y);
      const blend = C.autoBattle ? 0.58 : 0.25;
      targetGoalX = centerW.x * (1 - blend) + cfW.x * blend;
      targetGoalZ = centerW.z * (1 - blend) + cfW.z * blend;
      if (C.cinematicFocus.zoom) cinZoom = C.cinematicFocus.zoom;
    }
    if (this._camX === undefined) { this._camX = targetGoalX; this._camZ = targetGoalZ; this._camZoom = 1.0; }
    const lerp = inIntro ? 0.35 : 0.14;
    this._camX += (targetGoalX - this._camX) * lerp;
    this._camZ += (targetGoalZ - this._camZ) * lerp;
    this._camZoom += (cinZoom - this._camZoom) * 0.10;

    const camTargetX = this._camX + shakeX;
    const camTargetY = inIntro ? (1.15 * (1 - introEase) + 0.2 * introEase) : 0.2;
    const camTargetZ = this._camZ + shakeZ;

    const effDist = dist / Math.max(0.85, Math.min(1.32, this._camZoom));
    const baseEyeY = Math.max(2.2, 11.5 / Math.sqrt(zoom * this._camZoom) + (this.pitchOffset || 0));
    const eyeY = inIntro ? (3.8 * (1 - introEase) + baseEyeY * introEase) : baseEyeY;
    const eye = [
      camTargetX + Math.sin(yaw) * effDist,
      eyeY,
      camTargetZ + Math.cos(yaw) * effDist
    ];
    const proj = this.mat4Perspective(0.68, W / Math.max(1, H), 0.5, 120.0);
    const view = this.mat4LookAt(eye, [camTargetX, camTargetY, camTargetZ], [0, 1, 0]);
    const mvp = this.mat4Multiply(proj, view);

    const pal = (typeof _isoBiomePalette === 'function') ? _isoBiomePalette(C.theme) : {
      groundTop: ['#4a6b3b', '#436334'], groundLeft: '#2f4724', groundRight: '#22361a',
      wallTop: '#64748b', wallLeft: '#475569', wallRight: '#334155', coverTop: '#78716c', coverLeft: '#57534e'
    };

    this.beginBatch();
    const hitList = [];
    const tileDrawList = [];

    const moveSet = new Set((C.moveRange || []).map(p => p.x + ',' + p.y));
    const atkSet = new Set((C.atkRange || []).map(u => u.x + ',' + u.y));
    const covSet = new Set((C.coverRange || []).map(p => p.x + ',' + p.y));
    const hasVA = (typeof VOXEL_ASSETS !== 'undefined');
    const isCamelot = C.mission && C.mission.planet === 'camelot';

    for (let y = 0; y < GH; y++) {
      for (let x = 0; x < GW; x++) {
        const cell = C.map[idx(x, y)];
        if (!cell) continue;
        const t = cell.t;
        const fog = (typeof getFogState === 'function') ? getFogState(x, y) : 2;
        const tw = this.tileToWorld(x, y);
        const cx = tw.x, cz = tw.z;
        const wx0 = cx - 0.48, wz0 = cz - 0.48, wx1 = cx + 0.48, wz1 = cz + 0.48;

        // v0.41/0.42 Terraced Voxel-Pixel Terrain Elevation
        const vInfo = (typeof getVoxelInfo === 'function') ? getVoxelInfo(x, y) : { baseZ: 1.0 };
        const groundElev = (t === 4 || t === 7) ? 0.0 : Math.max(-0.22, (vInfo.baseZ - 1.0) * 0.85);
        let yTop = groundElev;
        let topCol = pal.groundTop[(x + y) % 2] || '#475569';
        let sideCol = pal.groundLeft || '#334155';

        // Rich multi-part buildings sit ON groundElev (we render their custom 3D voxel kit instead of a flat slab!)
        let useAssetKit = false;
        if (t === 3 || t === 8) {
          useAssetKit = hasVA;
          yTop = useAssetKit ? groundElev : (groundElev + 1.65);
          if (!useAssetKit) { topCol = pal.wallTop; sideCol = pal.wallRight || pal.wallLeft; }
        } else if (t === 2) {
          yTop = groundElev + 1.05; topCol = pal.wallTop; sideCol = pal.wallLeft;
        } else if (t === 1 || t === 6) {
          yTop = groundElev + 0.54; topCol = t === 6 ? '#78716c' : pal.coverTop; sideCol = t === 6 ? '#44403c' : pal.coverLeft;
        } else if (t === 4 || t === 7) {
          yTop = -0.15 + Math.sin(now / 350 + x + y) * 0.06;
          if (pal.isLava) {
            topCol = ((x + y + Math.floor(now / 450)) % 2 === 0) ? '#fb923c' : '#ef4444';
            sideCol = '#991b1b';
          } else {
            topCol = pal.waterTop || '#0284c7'; sideCol = pal.waterSide || '#0369a1';
          }
        } else if (t === 14) { yTop = groundElev + 0.62; topCol = '#8a6a38'; sideCol = '#5a4526'; } // v0.62 (N21): Tür/Innenraum-Eingang
        else if (t === 15) { yTop = groundElev - 0.22; topCol = '#1c1917'; sideCol = '#0c0a09'; } // v0.62 (N21): Höhlen-Eingang
        else if (t === 16) { yTop = groundElev + 0.18 + Math.sin(now / 300) * 0.05; topCol = '#22d3ee'; sideCol = '#0e7490'; } // v0.62 (N21): Ringtransporter
        else if (t === 5) { yTop = groundElev + 0.26; topCol = '#38bdf8'; sideCol = '#0284c7'; }
        else if (t === 9 || t === 10) { yTop = groundElev + 0.06; topCol = pal.roadTop || '#64748b'; sideCol = pal.groundLeft || '#475569'; }
        else if (t === 11) { yTop = groundElev + 1.05; topCol = '#38bdf8'; sideCol = '#1e3a8a'; }
        else if (t === 12) { yTop = groundElev + 0.85; topCol = '#eab308'; sideCol = '#78350f'; }
        else if (t === 13) { yTop = groundElev + 1.22; topCol = '#64748b'; sideCol = '#334155'; }

        if (cell.crater && t === 0) { topCol = '#292524'; sideCol = '#1c1917'; }

        // 3-Tier Atmospheric Fog of War Shading
        if (fog === 0) {
          topCol = '#0b1220'; sideCol = '#060a12';
        } else if (fog === 1) {
          topCol = (t === 4 || t === 7) ? '#1e3a5f' : '#263244';
          sideCol = '#18212f';
        }

        if (atkSet.has(x + ',' + y)) topCol = '#ef4444';
        else if (moveSet.has(x + ',' + y)) topCol = '#38bdf8';

        // Push True 3D Hex Prism OR 3D Square Voxel Foundation!
        if (isHex) {
          this.pushHexPrism(cx, -0.45, cz, tw.hexR * 0.96, yTop, topCol, sideCol, 0.98);
        } else {
          this.pushBox(wx0, -0.45, wz0, wx1, yTop, wz1, topCol, sideCol, 0.97);
          if (groundElev > 0.16 && t === 0 && fog > 0) {
            this.pushBox(wx0 + 0.06, yTop, wz0 + 0.06, wx1 - 0.06, yTop + 0.05, wz1 - 0.06, topCol, sideCol, 0.98);
          }
        }

        // Architectural 3D Voxel Asset Kit (Viking Longhouses, Castles, Pyramids, Ship Interiors, Landmarks)
        if (fog > 0) {
          if (useAssetKit) {
            const isDamaged = !!cell.damaged || (cell.hp > 0 && cell.hp < 24);
            if (C.theme === 'nordic') {
              if (isCamelot || ((x + y) % 3 === 0)) VOXEL_ASSETS.pushCastleTower(this, cx, yTop, cz, isDamaged, now);
              else VOXEL_ASSETS.pushVikingLonghouse(this, cx, yTop, cz, isDamaged);
            } else if (C.theme === 'desert') {
              VOXEL_ASSETS.pushSteppedPyramid(this, cx, yTop, cz, false, isDamaged, now);
            } else if (C.theme === 'hatak' || C.theme === 'asgard' || C.theme === 'sgc') {
              VOXEL_ASSETS.pushShipInterior(this, cx, yTop, cz, C.theme, isDamaged, now);
            } else if (C.theme === 'volcanic') {
              this.pushBox(cx - 0.42, yTop, cz - 0.42, cx + 0.42, yTop + 1.15, cz + 0.42, '#4a332d', '#2a1612', 0.98);
              this.pushPyramid(cx, yTop + 1.15, cz, 0.42, 0.95, '#7c4a34', '#2a1612', 0.98);
            } else {
              VOXEL_ASSETS.pushPlanetLandmark ? VOXEL_ASSETS.pushPlanetLandmark(this, (C.mission && C.mission.planet) || null, cx, yTop, cz, C.theme, isDamaged, now) : VOXEL_ASSETS.pushBiomeLandmark(this, cx, yTop, cz, C.theme, isDamaged, now);
            }
            // v0.60/N7: environment props — crates & antenna masts give maps more life
            const propSeed = (x * 7 + y * 13) % 11;
            if (propSeed === 0 && typeof VOXEL_ASSETS.pushCargoCrates === 'function') VOXEL_ASSETS.pushCargoCrates(this, cx, yTop, cz, now);
            else if (propSeed === 5 && typeof VOXEL_ASSETS.pushAntennaMast === 'function') VOXEL_ASSETS.pushAntennaMast(this, cx, yTop, cz, now);
            // v0.61 (S4): Pyramiden-Landeplattform als Wüsten-/Antik-Landmark + biom-spezifische Welt-Items
            else if (propSeed === 9 && (C.theme === 'desert' || C.theme === 'ancient') && typeof VOXEL_ASSETS.pushPyramidLandingPad3D === 'function') VOXEL_ASSETS.pushPyramidLandingPad3D(this, cx, yTop, cz, 0.34, now);
            else if ((propSeed === 2 || propSeed === 7) && typeof VOXEL_ASSETS.pushThemeProp3D === 'function') VOXEL_ASSETS.pushThemeProp3D(this, cx, yTop, cz, C.theme, now, (x + y) % 3);
            else if (propSeed === 4 && (C.theme === 'desert' || C.theme === 'jungle') && typeof VOXEL_ASSETS.pushPropJumper3D === 'function') VOXEL_ASSETS.pushPropJumper3D(this, cx, yTop, cz, now);
          } else if (t === 11) {
            this.pushCylinder(cx, yTop, cz, 0.24, 0.18, 0.62, 8, '#bae6fd', '#0284c7', 0.96);
          } else if (t === 12) {
            const tCol = C.theme === 'tollan' ? '#67e8f9' : '#fde047';
            const bCol = C.theme === 'tollan' ? '#0891b2' : '#a16207';
            this.pushCylinder(cx, yTop, cz, 0.26, 0.16, 0.45, 8, tCol, bCol, 0.98);
          } else if (t === 2) {
            if (C.theme === 'jungle' || C.theme === 'nordic' || C.theme === 'mystic') {
              const leafA = C.theme === 'nordic' ? '#1e4d3b' : C.theme === 'mystic' ? '#1f7a68' : '#2d6a36';
              const leafB = C.theme === 'nordic' ? '#143328' : C.theme === 'mystic' ? '#145347' : '#1d4724';
              this.pushCylinder(cx, yTop, cz, 0.12, 0.09, 0.36, 6, '#5c4033', '#4a3225', 0.98);
              this.pushPyramid(cx, yTop + 0.32, cz, 0.44, 0.95, leafA, leafB, 0.97);
            } else if (C.theme === 'desert' || C.theme === 'ancient') {
              this.pushCylinder(cx, yTop, cz, 0.24, 0.16, 0.52, 4, '#dfc48e', '#9a7640', 0.97);
              this.pushPyramid(cx, yTop + 0.52, cz, 0.16, 0.28, '#fde68a', '#b58b4c', 0.98);
            } else if (C.theme === 'volcanic') {
              this.pushPyramid(cx, yTop, cz, 0.36, 0.65, '#452822', '#241b1a', 0.98);
            }
          } else if (t === 1 && (C.theme === 'jungle' || C.theme === 'nordic' || C.theme === 'mystic')) {
            this.pushPyramid(cx, yTop, cz, 0.30, 0.42, pal.coverTop, pal.coverLeft, 0.95);
          }
        }

        // Project top polygon (6-gon Hex OR 4-gon Square) for exact picking & wireframe overlay
        let poly = [];
        if (isHex) {
          for (let hi = 0; hi < 6; hi++) {
            const ang = (hi * 60 - 30) * Math.PI / 180;
            const hp = this.project(cx + Math.cos(ang) * tw.hexR * 0.96, yTop, cz + Math.sin(ang) * tw.hexR * 0.96, mvp, W, H);
            if (hp) poly.push(hp);
          }
        } else {
          const p0 = this.project(wx0, yTop, wz0, mvp, W, H);
          const p1 = this.project(wx1, yTop, wz0, mvp, W, H);
          const p2 = this.project(wx1, yTop, wz1, mvp, W, H);
          const p3 = this.project(wx0, yTop, wz1, mvp, W, H);
          if (p0 && p1 && p2 && p3) poly = [p0, p1, p2, p3];
        }
        if (poly.length >= 4) {
          const avgW = poly.reduce((s, p) => s + p.w, 0) / poly.length;
          hitList.push({ x, y, topPoly: poly, prismPoly: poly, w: avgW });
          tileDrawList.push({ x, y, t, yTop, topCol, sideCol, poly, w: avgW, wx: cx, wz: cz, fog });
        }
      }
    }

    // 3D Extruded Stargate + DHD + Kawoosh in GPU batch
    if (C.gatePos) {
      const gw = this.tileToWorld(C.gatePos.x, C.gatePos.y);
      this.pushStargateMesh(gw.x, 1.48, gw.z, 1.25, 0.3, now, inIntro ? introEase : 1.0);
    }

    // 3D Discovery PoIs & Smoking Crashed Goa'uld Wrecks (C.loot) in GPU batch!
    if (hasVA && Array.isArray(C.loot)) {
      for (const l of C.loot) {
        if (l.collected) continue;
        const lf = (typeof getFogState === 'function') ? getFogState(l.x, l.y) : 2;
        if (lf === 0 && !l.discovered) continue;
        const lw = this.tileToWorld(l.x, l.y);
        const lv = (typeof getVoxelInfo === 'function') ? getVoxelInfo(l.x, l.y) : { baseZ: 1.0 };
        const ly = Math.max(0, (lv.baseZ - 1.0) * 0.85);
        VOXEL_ASSETS.pushDiscoveryPoi3D(this, lw.x, ly, lw.z, l.poiKind || 'crate', now);
      }
    }

    // OpenXcom 3D Fire & Smoke Tiles in GPU batch!
    if (hasVA && typeof VOXEL_ASSETS.pushFireSmoke3D === 'function') {
      for (let y = 0; y < GH; y++) {
        for (let x = 0; x < GW; x++) {
          const cell = C.map[idx(x, y)];
          if (!cell || (!(cell.fireTurns > 0) && !(cell.smokeTurns > 0))) continue;
          const ff = (typeof getFogState === 'function') ? getFogState(x, y) : 2;
          if (ff === 0) continue;
          const fw = this.tileToWorld(x, y);
          const fv = (typeof getVoxelInfo === 'function') ? getVoxelInfo(x, y) : { baseZ: 1.0 };
          VOXEL_ASSETS.pushFireSmoke3D(this, fw.x, Math.max(0, (fv.baseZ - 1.0) * 0.85), fw.z, cell.fireTurns || 0, cell.smokeTurns || 0, now);
        }
      }
    }

    // 3D Voxel Units (SG-1 Soldiers, MALP-1 Rover, Jaffa, Goa'uld, Replicators) directly in GPU Depth Buffer!
    if (hasVA) {
      for (const u of Object.values(C.units || {})) {
        if (u.dead) continue;
        if (u.side === 'enemy') {
          const uf = (typeof getFogState === 'function') ? getFogState(u.x, u.y) : 2;
          if (uf < 2 && !(u.scannedTurns > 0)) continue;
        }
        const animT = u._animFrom && u._animT0 ? Math.min(1, (now - u._animT0) / 240) : 1;
        const ease = 1 - Math.pow(1 - animT, 3);
        const ux = animT < 1 ? (u._animFrom.x + (u.x - u._animFrom.x) * ease) : u.x;
        const uy = animT < 1 ? (u._animFrom.y + (u.y - u._animFrom.y) * ease) : u.y;
        const uw = this.tileToWorld(ux, uy);
        const uv = (typeof getVoxelInfo === 'function') ? getVoxelInfo(u.x, u.y) : { baseZ: 1.0 };
        const uy0 = Math.max(0, (uv.baseZ - 1.0) * 0.85);
        // Smooth 3D directional facing rotation around Y-axis!
        const fx = (u.facing && typeof u.facing.x === 'number') ? u.facing.x : 0;
        const fy = (u.facing && typeof u.facing.y === 'number') ? u.facing.y : 1;
        const targetYaw = (fx === 0 && fy === 0) ? 0 : Math.atan2(fx, fy);
        if (typeof u._renderYaw !== 'number' || isNaN(u._renderYaw)) {
          u._renderYaw = targetYaw;
        } else {
          let diff = targetYaw - u._renderYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          u._renderYaw += diff * 0.28;
        }
        const vStart = this.verts.length;
        if (u.isMalp) {
          VOXEL_ASSETS.pushMalpRover3D(this, uw.x, uy0, uw.z, now);
        } else if (u.side === 'player' && typeof VOXEL_ASSETS.pushSoldier3D === 'function') {
          const mem = (typeof S !== 'undefined' && S && S.roster) ? S.roster[u.charId] : null;
          VOXEL_ASSETS.pushSoldier3D(this, uw.x, uy0, uw.z, u, mem, now);
        } else if (typeof VOXEL_ASSETS.pushEnemy3D === 'function') {
          VOXEL_ASSETS.pushEnemy3D(this, uw.x, uy0, uw.z, u, now);
        }
        this.rotateBatchAroundY(vStart, uw.x, uw.z, u._renderYaw);
      }
    }

    // 3D Flying Destructible Voxel Debris Particles!
    if (Array.isArray(C.debris)) {
      for (const d of C.debris) {
        const dw = this.tileToWorld(d.x - 0.5, d.z - 0.5);
        const hs = d.size || 0.09;
        this.pushBox(dw.x - hs, d.y - hs, dw.z - hs, dw.x + hs, d.y + hs, dw.z + hs, d.color, '#1e293b', Math.min(1, d.life));
      }
    }

    tileDrawList.sort((a, b) => b.w - a.w);
    hitList.sort((a, b) => b.w - a.w);
    if (typeof ISO !== 'undefined') ISO.lastHitMap = hitList;

    const usedGL = this.flushWebGL(c, mvp, now, W, H, fogHex, fogDens);

    // Software fallback + crisp 3D tactical grid edges (Hex 6-gon OR Square 4-gon)
    for (const td of tileDrawList) {
      const poly = td.poly;
      if (!usedGL) {
        c.fillStyle = td.topCol;
        c.beginPath();
        c.moveTo(poly[0].x, poly[0].y);
        for (let pi = 1; pi < poly.length; pi++) c.lineTo(poly[pi].x, poly[pi].y);
        c.closePath(); c.fill();
      }
      const isHover = C.hover && C.hover.x === td.x && C.hover.y === td.y;
      const isDestrHover = isHover && covSet.has(td.x + ',' + td.y);
      c.strokeStyle = isDestrHover ? '#fb923c' : isHover ? '#fde047' : moveSet.has(td.x + ',' + td.y) ? 'rgba(125,211,252,0.85)' : td.fog === 0 ? 'rgba(30,41,59,0.28)' : 'rgba(148,163,184,0.22)';
      c.lineWidth = isHover ? 2.4 : 0.85;
      c.beginPath();
      c.moveTo(poly[0].x, poly[0].y);
      for (let pi = 1; pi < poly.length; pi++) c.lineTo(poly[pi].x, poly[pi].y);
      c.closePath(); c.stroke();
    }

    if (C.gatePos && !usedGL) {
      const gw = this.tileToWorld(C.gatePos.x, C.gatePos.y);
      this.drawStargate3D(c, mvp, gw.x, 1.35, gw.z, 1.25, 0.3, now, W, H);
    }

    // Glowing PoI World-Space Labels for Discovered Loot / Crashed Wrecks
    if (Array.isArray(C.loot)) {
      for (const l of C.loot) {
        if (l.collected) continue;
        const lf = (typeof getFogState === 'function') ? getFogState(l.x, l.y) : 2;
        if (lf === 0 && !l.discovered) continue;
        const lw = this.tileToWorld(l.x, l.y);
        const lp = this.project(lw.x, 1.25, lw.z, mvp, W, H);
        if (lp) {
          c.save();
          const lbl = l.poiKind === 'wreck_core' ? '💥 WRACK-KERN (BERGEN)' : l.poiKind === 'ancient_terminal' ? '💎 ANTIKER-DATEN' : l.poiKind === 'naquadah_vein' ? '⛏ NAQUADAH' : '📦 BEUTE';
          c.font = 'bold 10px monospace'; c.textAlign = 'center';
          const tw2 = Math.max(70, c.measureText(lbl).width + 12);
          c.fillStyle = 'rgba(8, 14, 24, 0.88)';
          c.fillRect(lp.x - tw2 * 0.5, lp.y - 12, tw2, 16);
          c.strokeStyle = l.poiKind === 'wreck_core' ? '#fb923c' : '#fbbf24'; c.lineWidth = 1;
          c.strokeRect(lp.x - tw2 * 0.5, lp.y - 12, tw2, 16);
          c.fillStyle = l.poiKind === 'wreck_core' ? '#fed7aa' : '#fde68a';
          c.fillText(lbl, lp.x, lp.y);
          c.restore();
        }
      }
    }

    // 3D Units & Smooth Movement Interpolation (respects 3-Tier Fog of War & MALP Scan!)
    const unitList = Object.values(C.units || {}).filter(u => {
      if (u.dead) return false;
      if (u.side === 'enemy') {
        const uf = (typeof getFogState === 'function') ? getFogState(u.x, u.y) : 2;
        if (uf < 2 && !(u.scannedTurns > 0)) return false;
      }
      return true;
    }).map(u => {
      const animT = u._animFrom && u._animT0 ? Math.min(1, (now - u._animT0) / 240) : 1;
      const ease = 1 - Math.pow(1 - animT, 3);
      const ux = animT < 1 ? (u._animFrom.x + (u.x - u._animFrom.x) * ease) : u.x;
      const uy = animT < 1 ? (u._animFrom.y + (u.y - u._animFrom.y) * ease) : u.y;
      const uw = this.tileToWorld(ux, uy);
      const vInf = (typeof getVoxelInfo === 'function') ? getVoxelInfo(u.x, u.y) : { baseZ: 1.0 };
      const uElev = Math.max(0, (vInf.baseZ - 1.0) * 0.85);
      const pr = this.project(uw.x, uElev + 0.12, uw.z, mvp, W, H);
      return { u, wx: uw.x, wz: uw.z, uElev, pr };
    }).filter(item => item.pr !== null).sort((a, b) => b.pr.w - a.pr.w);

    for (const { u, wx, wz, uElev, pr } of unitList) {
      const sc = Math.max(0.48, Math.min(1.65, 11.5 / pr.w));
      const headPr = this.project(wx, uElev + 1.48, wz, mvp, W, H) || { x: pr.x, y: pr.y - 34 * sc };

      // Software-only fallback when WebGL is unavailable (WebGL renders true 3D Voxel character figures above!)
      if (!usedGL || !hasVA) {
        c.fillStyle = 'rgba(2, 6, 14, 0.52)';
        c.beginPath(); c.ellipse(pr.x, pr.y + 2 * sc, 13 * sc, 6.2 * sc, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = u.side === 'player' ? 'rgba(56,189,248,0.32)' : u.side === 'neutral' ? 'rgba(250,204,21,0.32)' : 'rgba(239,68,68,0.32)';
        c.strokeStyle = C.selected === u ? '#fde047' : u.scannedTurns > 0 ? '#38bdf8' : (u.side === 'player' ? '#38bdf8' : '#ef4444');
        c.lineWidth = C.selected === u ? 2.6 : 1.4;
        c.beginPath(); c.ellipse(pr.x, pr.y, 12 * sc, 5.6 * sc, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        if (u.isMalp) {
          c.fillStyle = '#4d7c0f'; c.fillRect(pr.x - 10 * sc, pr.y - 12 * sc, 20 * sc, 11 * sc);
          c.fillStyle = '#38bdf8'; c.fillRect(pr.x - 4 * sc, pr.y - 20 * sc, 8 * sc, 6 * sc);
        } else if (u.side === 'player') {
          const m = S.roster[u.charId];
          if (m && typeof drawSoldier === 'function') drawSoldier(c, pr.x, pr.y, 0.85 * sc, m, now / 140 + u.id, u.downed ? 0.45 : 1);
        } else if (u.side === 'neutral' && typeof drawCivilian === 'function') {
          drawCivilian(c, pr.x, pr.y);
        } else if (typeof drawEnemyBody === 'function') {
          drawEnemyBody(c, pr.x, pr.y, 0.85 * sc, u.type, u.downed ? 0.45 : 1);
        }
      } else if (C.selected === u) {
        // Subtle pulsing 2D target bracket around selected 3D figure
        const pulse = 1 + 0.08 * Math.sin(now / 180);
        c.strokeStyle = '#fde047'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(pr.x, pr.y + 1 * sc, 16 * sc * pulse, 7.2 * sc * pulse, 0, 0, Math.PI * 2); c.stroke();
      }

      // Crisp Elevated World-Space Tactical Unit Plate (HP Bar + AP Pips + Cover + Status Badges)
      const bw = Math.max(30, 36 * sc), bh = Math.max(4, 4.5 * sc);
      const bx = headPr.x - bw * 0.5, by = headPr.y - 10 * sc;
      const cr = (typeof coverRating === 'function') ? coverRating(u) : 0;

      c.fillStyle = 'rgba(6, 10, 18, 0.90)';
      c.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      c.strokeStyle = C.selected === u ? '#fde047' : u.side === 'player' ? 'rgba(56,189,248,0.75)' : 'rgba(239,68,68,0.75)';
      c.lineWidth = 1;
      c.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
      c.fillStyle = u.side === 'player' ? (u.hp > u.maxHp * 0.35 ? '#4ade80' : '#f97316') : '#ef4444';
      c.fillRect(bx, by, bw * Math.max(0, u.hp / (u.maxHp || 1)), bh);

      // Player AP Pips & Cover Shield Icon next to HP bar
      if (u.side === 'player' && !u.downed) {
        const maxAp = u.maxAp || 2;
        for (let ai = 0; ai < maxAp; ai++) {
          c.fillStyle = ai < u.ap ? '#38bdf8' : '#1e293b';
          c.fillRect(bx + ai * 7, by + bh + 3, 5, 3.5);
        }
      }
      if (cr > 0) {
        c.font = 'bold 9.5px monospace'; c.textAlign = 'left';
        c.fillStyle = cr === 2 ? '#4ade80' : '#fbbf24';
        c.fillText(cr === 2 ? '🛡🛡' : '🛡', bx + bw + 4, by + bh + 1);
      }
      // Status Badges (Panic / Overwatch / Scanned / Alerted)
      const badges = [];
      if (u.panickedTurns > 0) badges.push('😱 PANIK');
      if (u.overwatch) badges.push('👁 OW');
      if (u.scannedTurns > 0) badges.push('📡 +15%');
      if (badges.length) {
        c.fillStyle = u.panickedTurns > 0 ? '#fde047' : '#38bdf8';
        c.font = 'bold 9.5px monospace'; c.textAlign = 'center';
        c.fillText(badges.join(' '), headPr.x, by - 5);
      }
      if (typeof drawUnitLabel === 'function') {
        drawUnitLabel(c, u.name, pr.x, pr.y + 10 * sc, u.isMalp ? '#86efac' : u.side === 'player' ? '#e0f2fe' : '#fecaca', u.overwatch);
      }
    }

    // XCOM 2 / Into-the-Breach Predictive Hover Overlays (Path, Cover Shield, Shot Forecast, Destructible Wall!)
    if (C.hover && C.selected && C.phase === 'player' && !C.result && inB(C.hover.x, C.hover.y)) {
      const hx = C.hover.x, hy = C.hover.y;
      const hu = unitAt(hx, hy);
      const sw = this.tileToWorld(C.selected.x, C.selected.y);
      const hw = this.tileToWorld(hx, hy);

      if (hu && hu.side === 'enemy' && atkSet.has(hx + ',' + hy) && typeof computeAttackPreview === 'function') {
        const pv = computeAttackPreview(C.selected, hu);
        const sp = this.project(sw.x, 0.9, sw.z, mvp, W, H);
        const ep = this.project(hw.x, 1.0, hw.z, mvp, W, H);
        if (sp && ep && pv) {
          c.save();
          c.strokeStyle = pv.hit >= 70 ? '#4ade80' : pv.hit >= 45 ? '#fbbf24' : '#ef4444';
          c.lineWidth = 2.4; c.setLineDash([6, 4]);
          c.beginPath(); c.moveTo(sp.x, sp.y); c.lineTo(ep.x, ep.y); c.stroke();
          c.setLineDash([]);
          // Floating Tactical Shot Forecast Card
          const fx = Math.max(12, Math.min(W - 210, ep.x - 95));
          const fy = Math.max(42, ep.y - 62);
          c.fillStyle = 'rgba(6, 12, 22, 0.94)'; c.fillRect(fx, fy, 196, 44);
          c.strokeStyle = pv.hit >= 70 ? '#4ade80' : pv.hit >= 45 ? '#fbbf24' : '#ef4444';
          c.lineWidth = 1.6; c.strokeRect(fx, fy, 196, 44);
          c.fillStyle = pv.hit >= 70 ? '#4ade80' : pv.hit >= 45 ? '#fde047' : '#fca5a5';
          c.font = 'bold 12px monospace'; c.textAlign = 'left';
          c.fillText(`🎯 ${pv.hit}% · ${pv.minDmg}–${pv.maxDmg} DMG`, fx + 8, fy + 17);
          const mods = [];
          if (pv.flanked) mods.push('FLANKIERT +15%');
          if (pv.scanned) mods.push('📡 +15%');
          if (pv.zatKill) mods.push('⚡ 2. ZAT TÖDLICH!');
          if (pv.coverPen) mods.push(`DECKUNG −${pv.coverPen}%`);
          c.fillStyle = '#93c5fd'; c.font = 'bold 9.5px monospace';
          c.fillText(mods.length ? mods.join(' · ') : 'KLARE SCHUSSLINIE · KLICK=FEUER', fx + 8, fy + 34);
          c.restore();
        }
      } else if (moveSet.has(hx + ',' + hy) && typeof computeMovePath === 'function') {
        const path = computeMovePath(C.selected, hx, hy);
        if (path.length >= 2) {
          c.save();
          c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.setLineDash([7, 4]);
          c.beginPath();
          path.forEach((pt, idx2) => {
            const pw2 = this.tileToWorld(pt.x, pt.y);
            const pr2 = this.project(pw2.x, 0.3, pw2.z, mvp, W, H);
            if (pr2) { if (idx2 === 0) c.moveTo(pr2.x, pr2.y); else c.lineTo(pr2.x, pr2.y); }
          });
          c.stroke(); c.setLineDash([]);
          const destP = this.project(hw.x, 0.9, hw.z, mvp, W, H);
          if (destP && typeof coverRating === 'function') {
            const cr = coverRating({ x: hx, y: hy });
            const txt = cr === 2 ? '🛡🛡 VOLLE DECKUNG (+40%)' : cr === 1 ? '🛡 HALBE DECKUNG (+20%)' : '⚠ OFFENES FELD';
            const col = cr === 2 ? '#4ade80' : cr === 1 ? '#fbbf24' : '#f87171';
            c.fillStyle = 'rgba(6,12,22,0.92)'; c.fillRect(destP.x - 84, destP.y - 26, 168, 20);
            c.strokeStyle = col; c.lineWidth = 1.2; c.strokeRect(destP.x - 84, destP.y - 26, 168, 20);
            c.fillStyle = col; c.font = 'bold 10px monospace'; c.textAlign = 'center';
            c.fillText(txt, destP.x, destP.y - 12);
          }
          c.restore();
        }
      } else if (covSet.has(hx + ',' + hy)) {
        const tile = C.map[idx(hx, hy)];
        const dp = this.project(hw.x, 1.5, hw.z, mvp, W, H);
        if (dp && tile) {
          const hpVal = tile.hp || (tile.t === 3 ? 48 : tile.t === 2 ? 30 : 16);
          c.save();
          c.fillStyle = 'rgba(6,12,22,0.92)'; c.fillRect(dp.x - 94, dp.y - 24, 188, 22);
          c.strokeStyle = '#fb923c'; c.lineWidth = 1.3; c.strokeRect(dp.x - 94, dp.y - 24, 188, 22);
          c.fillStyle = '#fed7aa'; c.font = 'bold 10px monospace'; c.textAlign = 'center';
          c.fillText(`💥 ZERSTÖRBAR (${hpVal} HP) · KLICK`, dp.x, dp.y - 9);
          c.restore();
        }
      }
    }

    // 3D Canon Weapon Beams, Zat Arcs, Disruptor Waves, C4 Shockwaves, MALP Radar Rings & Floating Popups
    for (const f of (C.fx || [])) {
      const dur = f.type === 'scan' ? 1100 : 850;
      const age = (now - f.t0) / dur;
      if (age < 0 || age > 1) continue;
      if (f.type === 'trace') {
        const w0 = this.tileToWorld(f.x0, f.y0), w1 = this.tileToWorld(f.x1, f.y1);
        const p0 = this.project(w0.x, 0.7, w0.z, mvp, W, H);
        const p1 = this.project(w1.x, 0.7, w1.z, mvp, W, H);
        if (p0 && p1) {
          c.save();
          if (f.weapon === 'zat') {
            c.strokeStyle = `rgba(56, 189, 248, ${1 - age})`; c.lineWidth = 3.0;
            c.beginPath(); c.moveTo(p0.x, p0.y);
            for (let s = 1; s <= 5; s++) {
              const t2 = s / 6;
              c.lineTo(p0.x + (p1.x - p0.x) * t2 + Math.sin(now * 0.08 + s * 3.1) * 9, p0.y + (p1.y - p0.y) * t2 + Math.cos(now * 0.09 + s * 2.3) * 7);
            }
            c.lineTo(p1.x, p1.y); c.stroke();
          } else if (f.weapon === 'staff' || f.weapon === 'staffLong') {
            c.strokeStyle = `rgba(249, 115, 22, ${1 - age})`; c.lineWidth = 4.5;
            c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
            c.strokeStyle = `rgba(254, 240, 138, ${1 - age})`; c.lineWidth = 1.6;
            c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
          } else if (f.weapon === 'kullDisruptor' || f.weapon === 'asgardPulse' || f.weapon === 'karaKesh') {
            const col = f.weapon === 'karaKesh' ? `rgba(250, 204, 21, ${1 - age})` : `rgba(192, 132, 252, ${1 - age})`;
            c.strokeStyle = col; c.lineWidth = 3.2;
            c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
            c.beginPath(); c.arc(p1.x, p1.y, 8 + age * 26, 0, Math.PI * 2); c.stroke();
          } else {
            c.strokeStyle = `rgba(250, 204, 21, ${1 - age})`; c.lineWidth = 2.5;
            c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
          }
          c.restore();
        }
      } else if (f.type === 'blast') {
        const wb = this.tileToWorld(f.x, f.y);
        const p = this.project(wb.x, 0.5, wb.z, mvp, W, H);
        if (p) {
          c.save();
          c.strokeStyle = `rgba(249, 115, 22, ${1 - age})`; c.lineWidth = 4 * (1 - age) + 1;
          c.beginPath(); c.arc(p.x, p.y, 12 + age * 68, 0, Math.PI * 2); c.stroke();
          c.fillStyle = `rgba(254, 240, 138, ${(1 - age) * 0.45})`;
          c.beginPath(); c.arc(p.x, p.y, 8 + age * 36, 0, Math.PI * 2); c.fill();
          c.restore();
        }
      } else if (f.type === 'scan') {
        const ws = this.tileToWorld(f.x, f.y);
        const p = this.project(ws.x, 0.5, ws.z, mvp, W, H);
        if (p) {
          c.save();
          c.strokeStyle = `rgba(56, 189, 248, ${(1 - age) * 0.9})`; c.lineWidth = 3.5 * (1 - age) + 1;
          c.beginPath(); c.ellipse(p.x, p.y, 20 + age * 240, 12 + age * 135, 0, 0, Math.PI * 2); c.stroke();
          c.restore();
        }
      } else if (f.type === 'dmg') {
        const wd = this.tileToWorld(f.x, f.y);
        const p = this.project(wd.x, 1.35 + age * 1.4, wd.z, mvp, W, H);
        if (p) {
          c.save();
          c.globalAlpha = Math.max(0, 1 - age * 0.85);
          c.font = 'bold 14px monospace'; c.textAlign = 'center';
          const txt = typeof f.val === 'number' ? ('-' + f.val) : String(f.val);
          c.fillStyle = '#020617'; c.fillText(txt, p.x + 1.5, p.y + 1.5);
          c.fillStyle = f.color || '#ef4444'; c.fillText(txt, p.x, p.y);
          c.restore();
        }
      }
    }

    // Gate Emergence Vortex Ripple during introAge < 1
    if (inIntro) {
      const alpha = Math.max(0, (1 - introEase) * 0.72);
      const rVortex = (0.18 + introEase * 0.95) * Math.min(W, H);
      c.save();
      c.strokeStyle = `rgba(56, 189, 248, ${alpha})`; c.lineWidth = 4 * (1 - introEase) + 1;
      c.beginPath(); c.arc(W * 0.5, H * 0.5, rVortex, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = `rgba(224, 242, 254, ${alpha * 0.75})`; c.lineWidth = 2;
      c.beginPath(); c.arc(W * 0.5, H * 0.5, rVortex * 0.72, 0, Math.PI * 2); c.stroke();
      c.restore();
    }

    // v0.44: Cinematic Action Banner (Auto-Battle & Key Tactical Moments!)
    if (C.cinematicBanner && (now - (C.cinematicBanner.t0 || 0)) < 2400) {
      const bAge = (now - C.cinematicBanner.t0) / 2400;
      const bAlpha = bAge < 0.12 ? (bAge / 0.12) : bAge > 0.82 ? Math.max(0, (1 - bAge) / 0.18) : 1;
      const bw = Math.min(540, W - 40), bx = (W - bw) * 0.5, by = 52; // v0.53: unter der HUD-Leiste (Safe-Inset Vollbild)
      c.save();
      c.globalAlpha = bAlpha;
      c.fillStyle = 'rgba(5, 11, 20, 0.90)';
      c.fillRect(bx, by, bw, 46);
      c.strokeStyle = C.cinematicBanner.color || '#38bdf8';
      c.lineWidth = 2;
      c.strokeRect(bx, by, bw, 46);
      c.fillStyle = C.cinematicBanner.color || '#38bdf8';
      c.fillRect(bx, by, 5, 46);
      c.font = 'bold 13px monospace'; c.textAlign = 'center';
      c.fillStyle = '#f8fafc';
      c.fillText(C.cinematicBanner.title || '', W * 0.5, by + 20);
      c.font = '11px monospace';
      c.fillStyle = '#93c5fd';
      c.fillText(C.cinematicBanner.sub || '', W * 0.5, by + 37);
      c.restore();
    }

    // 3D Mode Status Badge (shows active Planet, 3D-Hex vs 3D-Grid & Canon Biome!)
    const pObj = (C.mission && C.mission.planet && typeof PLANETS !== 'undefined') ? PLANETS[C.mission.planet] : null;
    const pLabel = pObj ? pObj.name.toUpperCase() : 'OFFWORLD';
    const bLabel = String(C.theme || 'desert').toUpperCase();
    const gLabel = isHex ? '⬡ 3D-HEX' : '▦ 3D-VOXEL';
    c.fillStyle = 'rgba(6, 12, 22, 0.86)';
    c.fillRect(10, H - 30, 620, 22);
    c.strokeStyle = '#38bdf8'; c.lineWidth = 1;
    c.strokeRect(10, H - 30, 620, 22);
    c.fillStyle = '#7dd3fc'; c.font = 'bold 10px monospace'; c.textAlign = 'left';
    c.fillText(`🌐 ${gLabel} · ${pLabel} [${bLabel}] · ZOOM ${Math.round(zoom * 100)}% · [H] HEX/GRID · [S] MALP-SCAN · Q/E 360°`, 18, H - 15);
  },

  // ---------- 4b. v0.49 Schattierte Planeten-Kugeln (Astria-Porta-Hologramm) ----------
  // Ersetzt den flachen Gradient-Klumpen: Atmosphen-Glow, versater Licht-Highlight,
  // Terminator-Schattierung, Biombänder & Polkappe für entdeckte Welten.
  drawPlanetSphere(c, x, y, r, col, disc, now) {
    // Atmosphen-Halo (äußerer Glow)
    const halo = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r * 1.9);
    halo.addColorStop(0, '#ffffff');
    halo.addColorStop(0.35, col);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(x, y, r * 1.4, 0, Math.PI * 2); c.fill();
    if (!disc) {
      // Unentdeckt: matter Graukörper mit Limbdunkelung
      const grey = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
      grey.addColorStop(0, '#94a3b8');
      grey.addColorStop(0.7, '#475569');
      grey.addColorStop(1, '#1e293b');
      c.fillStyle = grey;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      return;
    }
    // Entdeckt: beleuchtete Kugel — Highlight oben-links, Terminator unten-rechts
    const lit = c.createRadialGradient(x - r * 0.4, y - r * 0.42, r * 0.12, x - r * 0.1, y - r * 0.1, r * 1.15);
    lit.addColorStop(0, '#ffffff');
    lit.addColorStop(0.28, col);
    lit.addColorStop(0.75, col);
    lit.addColorStop(1, 'rgba(2,6,12,0.9)');
    c.fillStyle = lit;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    // Biombänder + Polkappe, auf die Kugel geclippt (langsam driftend)
    c.save();
    c.beginPath(); c.arc(x, y, r * 0.98, 0, Math.PI * 2); c.clip();
    const bandOff = Math.sin((now || 0) * 0.0004 + x * 0.05) * r * 0.06;
    c.fillStyle = 'rgba(255,255,255,0.10)';
    c.fillRect(x - r, y - r * 0.55 + bandOff, r * 2, r * 0.22);
    c.fillStyle = 'rgba(2,6,12,0.16)';
    c.fillRect(x - r, y - r * 0.10 + bandOff, r * 2, r * 0.26);
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.fillRect(x - r, y + r * 0.42 + bandOff, r * 2, r * 0.18);
    c.fillStyle = 'rgba(224,242,254,0.55)';
    c.beginPath(); c.ellipse(x, y - r * 0.92, r * 0.5, r * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.restore();
    // Limb-Rimlicht
    c.strokeStyle = 'rgba(224,242,254,0.35)';
    c.lineWidth = 1;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  },

  // ---------- 5. 3D Holographic Star Map (Astria Porta Cartouche Projector) ----------
  renderStarMap(cv, now) {
    if (!cv || typeof PLANETS === 'undefined') return;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    now = now || performance.now();

    // Deep Ancient Hologram Chamber Backdrop
    const bg = c.createRadialGradient(W * 0.5, H * 0.52, 30, W * 0.5, H * 0.52, W * 0.68);
    bg.addColorStop(0, '#092238');
    bg.addColorStop(0.55, '#05111f');
    bg.addColorStop(1, '#02060c');
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    const yaw = now * 0.00022 + this.yawOffset;
    const pitch = 0.52 + this.pitchOffset;
    const dist = 24.0;
    const eye = [Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist];
    const proj = this.mat4Perspective(0.62, W / Math.max(1, H), 0.5, 100.0);
    const view = this.mat4LookAt(eye, [0, 0, 0], [0, 1, 0]);
    const mvp = this.mat4Multiply(proj, view);

    // 3D Galactic Coordinate Rings & Meridians
    c.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    c.lineWidth = 1;
    [5, 10, 15].forEach(rad => {
      c.beginPath();
      let started = false;
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const p = this.project(Math.cos(a) * rad, 0, Math.sin(a) * rad, mvp, W, H);
        if (p) { if (!started) { c.moveTo(p.x, p.y); started = true; } else c.lineTo(p.x, p.y); }
      }
      c.stroke();
    });

    // Map 2D planet coordinates (x: 0..960, y: 0..540) into 3D Galactic Coordinates
    const p3d = {};
    const vis = id => PLANETS[id].ch <= S.chapter;
    for (const id in PLANETS) {
      if (!vis(id)) continue;
      const P = PLANETS[id];
      const wx = ((P.x - 480) / 420) * 14.5;
      const wz = ((P.y - 270) / 240) * 10.5;
      const wy = P.sgc ? 0 : Math.sin(P.x * 0.03 + P.y * 0.05) * 2.6;
      const pr = this.project(wx, wy, wz, mvp, W, H);
      const basePr = this.project(wx, 0, wz, mvp, W, H);
      if (pr) p3d[id] = { id, P, wx, wy, wz, pr, basePr };
    }

    // 3D Curved Wormhole Filaments from SGC to Discovered Worlds
    const sgcNode = p3d.sgc;
    if (sgcNode) {
      for (const id in p3d) {
        if (id === 'sgc') continue;
        const n = p3d[id], disc = S.planets[id] && S.planets[id].disc;
        const mid = this.project((sgcNode.wx + n.wx) * 0.5, Math.max(sgcNode.wy, n.wy) + 1.8, (sgcNode.wz + n.wz) * 0.5, mvp, W, H);
        if (mid) {
          c.save();
          c.setLineDash(disc ? [] : [3, 6]);
          c.strokeStyle = disc ? 'rgba(56, 189, 248, 0.45)' : 'rgba(100, 116, 139, 0.22)';
          c.lineWidth = MAP.sel === id ? 2.2 : 1.1;
          c.beginPath();
          c.moveTo(sgcNode.pr.x, sgcNode.pr.y);
          c.quadraticCurveTo(mid.x, mid.y, n.pr.x, n.pr.y);
          c.stroke();
          c.restore();
        }
      }
      // 3D Rotating Stargate Holo-Ring at Earth (SGC)
      this.drawStargate3D(c, mvp, sgcNode.wx, sgcNode.wy + 0.6, sgcNode.wz, 1.35, now * 0.0012, now, W, H);
    }

    // Sort planets back-to-front by 3D depth (w) and populate MAP.nodes for interactive clicking
    MAP.nodes = [];
    const sorted = Object.values(p3d).sort((a, b) => b.pr.w - a.pr.w);
    const openSet = new Set((typeof openMissions === 'function' ? openMissions() : []).map(m => m.planet));

    for (const n of sorted) {
      const { id, P, pr, basePr } = n;
      const disc = S.planets[id] && S.planets[id].disc;
      const sc = Math.max(0.55, Math.min(1.55, 22.0 / pr.w));
      const r = (P.sgc ? 18 : disc ? 13 : 9) * sc;
      MAP.nodes.push({ id, x: pr.x, y: pr.y, r: r + 8 });

      // Elevation stalk to galactic plane
      if (basePr && !P.sgc) {
        c.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(basePr.x, basePr.y); c.lineTo(pr.x, pr.y); c.stroke();
        c.fillStyle = 'rgba(56, 189, 248, 0.35)';
        c.fillRect(basePr.x - 1.5, basePr.y - 1.5, 3, 3);
      }

      const col = P.sgc ? '#38bdf8' : disc ? (P.type === 'hostile' ? '#ef4444' : P.type === 'empty' ? '#4ade80' : P.type === 'space' ? '#a78bfa' : '#facc15') : '#64748b';
      // v0.49: schattierte Planeten-Kugel (Highlight/Terminator/Bänder/Polkappe)
      this.drawPlanetSphere(c, pr.x, pr.y, r, col, disc, now);

      // 3D Orbital Ring around discovered planets
      if (disc) {
        c.strokeStyle = col;
        c.lineWidth = 1.2;
        c.beginPath();
        c.ellipse(pr.x, pr.y, r * 1.45, r * 0.48, 0.35, 0, Math.PI * 2);
        c.stroke();
      }

      if (MAP.sel === id) {
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.beginPath(); c.arc(pr.x, pr.y, r + 8, 0, Math.PI * 2); c.stroke();
      }

      if (disc && openSet.has(id)) {
        c.fillStyle = '#fde047';
        c.font = `bold ${Math.round(15 * sc)}px monospace`;
        c.textAlign = 'center';
        c.fillText('!', pr.x + r + 5, pr.y - r + 4);
      }

      c.fillStyle = disc ? '#e0f2fe' : '#64748b';
      c.font = `${disc ? 'bold ' : ''}${Math.max(9, Math.round(11 * sc))}px monospace`;
      c.textAlign = 'center';
      c.fillText(disc ? P.name : '?', pr.x, pr.y + r + 13 * sc);
    }

    // Holo-HUD Banner
    c.fillStyle = 'rgba(4, 12, 24, 0.85)';
    c.fillRect(10, 10, 370, 24);
    c.strokeStyle = '#38bdf8';
    c.strokeRect(10, 10, 370, 24);
    c.fillStyle = '#7dd3fc';
    c.font = 'bold 11px monospace';
    c.textAlign = 'left';
    c.fillText('🌐 ASTRIA PORTA 3D-HOLOGRAMM · KLICK = PLANET WÄHLEN', 18, 26);
  },

  // ---------- 6. 3D Cheyenne Mountain Cutaway Renderer (base.js) ----------
  renderBase(cv) {
    if (!cv || typeof S === 'undefined') return;
    if (cv.width !== BW) cv.width = BW;
    if (cv.height !== BH) cv.height = BH;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const now = performance.now();

    if (typeof drawFacilityBackdrop === 'function') drawFacilityBackdrop(c);
    if (typeof drawSurface === 'function') drawSurface(c);

    // 3D Holographic Topographic Wireframe Overlay on Cheyenne Mountain Peak
    c.save();
    c.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    c.lineWidth = 1;
    for (let z = 0; z < 4; z++) {
      const yOff = 10 + z * 11;
      c.beginPath();
      c.moveTo(20, yOff + 52);
      c.lineTo(160, yOff + 10);
      c.lineTo(310, yOff + 2);
      c.lineTo(470, yOff + 16);
      c.lineTo(690, yOff + 52);
      c.stroke();
    }
    c.fillStyle = 'rgba(4, 12, 24, 0.82)';
    c.fillRect(W / 2 - 210, 6, 420, 18);
    c.strokeStyle = '#38bdf8';
    c.strokeRect(W / 2 - 210, 6, 420, 18);
    c.fillStyle = '#7dd3fc';
    c.font = 'bold 9.5px monospace';
    c.textAlign = 'center';
    c.fillText('🌐 3D-PERSPEKTIVE: CHEYENNE MOUNTAIN COMPLEX (L01–L28)', W / 2, 18);
    c.restore();

    // Pass 1: Render all 28 subterranean levels (corridors + level titles + 3D depth extrusion)
    for (let y = 0; y < ROWS; y++) {
      const level = y + 1, sy = GRID_Y + y * CH;
      if (typeof drawLevelArchitecture === 'function') {
        drawLevelArchitecture(c, sy, level);
      }
      // 3D perspective depth extrusion roof & side bevel per level
      c.strokeStyle = 'rgba(56, 189, 248, 0.32)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(GRID_X, sy + 2);
      c.lineTo(GRID_X + 7, sy - 3);
      c.lineTo(GRID_X + GRID_W + 7, sy - 3);
      c.lineTo(GRID_X + GRID_W, sy + 2);
      c.stroke();
    }

    // Pass 2: Render all built rooms on top so the 2x2 Gateroom on L27/L28 is never occluded
    if (S && S.base && S.base.rooms) {
      Object.values(S.base.rooms).forEach(room => {
        if (room) {
          drawBuiltRoom(c, room);
          // 3D extrusion frame around built room
          const rx = GRID_X + room.x * CW, rw = room.w * CW;
          const ry = GRID_Y + (ROWS - room.y - room.h) * CH, rh = room.h * CH;
          c.strokeStyle = 'rgba(125, 211, 252, 0.45)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(rx + 2, ry + 3);
          c.lineTo(rx + 7, ry - 2);
          c.lineTo(rx + rw + 3, ry - 2);
          c.lineTo(rx + rw - 2, ry + 3);
          c.stroke();
        }
      });
    }

    // Pass 3: Render canonical SGC Command Rooms on Level 27 & 28 (Walter, Briefing, Hammond, MALP)
    if (typeof drawSgcCommandRooms === 'function') drawSgcCommandRooms(c, now);

    // Pass 4: Elevator & Crew
    if (typeof drawBaseElevator === 'function') drawBaseElevator(c, now);
    if (typeof drawBasePeople === 'function') drawBasePeople(c, now);
  },

  // ---------- 7. 3D Planetary Colony Renderer (True 3D Perspective + 3D Gate on Sector 2,2) ----------
  drawBox3D(c, mvp, x, z, y, dx, dz, dy, topCol, sideL, sideR, strokeCol, W, H) {
    const x0 = x, x1 = x + dx, y0 = y, y1 = y + dy, z0 = z, z1 = z + dz;
    const t0 = this.project(x0, y1, z0, mvp, W, H);
    const t1 = this.project(x1, y1, z0, mvp, W, H);
    const t2 = this.project(x1, y1, z1, mvp, W, H);
    const t3 = this.project(x0, y1, z1, mvp, W, H);
    const b1 = this.project(x1, y0, z0, mvp, W, H);
    const b2 = this.project(x1, y0, z1, mvp, W, H);
    const b3 = this.project(x0, y0, z1, mvp, W, H);
    if (!t0 || !t1 || !t2 || !t3) return;

    // Front-Left (+Z) face
    if (b2 && b3 && sideL) {
      c.fillStyle = sideL;
      c.beginPath();
      c.moveTo(t3.x, t3.y); c.lineTo(t2.x, t2.y); c.lineTo(b2.x, b2.y); c.lineTo(b3.x, b3.y);
      c.closePath(); c.fill();
    }
    // Front-Right (+X) face
    if (b1 && b2 && sideR) {
      c.fillStyle = sideR;
      c.beginPath();
      c.moveTo(t2.x, t2.y); c.lineTo(t1.x, t1.y); c.lineTo(b1.x, b1.y); c.lineTo(b2.x, b2.y);
      c.closePath(); c.fill();
    }
    // Top (+Y) face
    if (topCol) {
      c.fillStyle = topCol;
      c.beginPath();
      c.moveTo(t0.x, t0.y); c.lineTo(t1.x, t1.y); c.lineTo(t2.x, t2.y); c.lineTo(t3.x, t3.y);
      c.closePath(); c.fill();
    }
    if (strokeCol) {
      c.strokeStyle = strokeCol;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(t0.x, t0.y); c.lineTo(t1.x, t1.y); c.lineTo(t2.x, t2.y); c.lineTo(t3.x, t3.y);
      c.closePath(); c.stroke();
    }
  },

  // ---------- v0.61 (S2): 3D-Hangar-Ansicht der Flotte (Boxel-Schiffe aus SHIP_VOX) ----------
  // Orbit-Kamera + Landeplatz-Gitter + Schiff aus Blender-MCP-verifizierten Boxlisten.
  renderHangar(cv, shipId, now, userYaw) {
    if (!cv) return;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const t = now || (typeof performance !== 'undefined' ? performance.now() : 0);
    const shd = (hex, d) => {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) + d, g = ((n >> 8) & 255) + d, b = (n & 255) + d;
      r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
      return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
    };
    const bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0b1220'); bg.addColorStop(0.55, '#070d18'); bg.addColorStop(1, '#04070d');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 42; i++) {
      const sx = (i * 97 + 13) % W, sy = (i * 53 + 7) % Math.floor(H * 0.5);
      c.fillStyle = 'rgba(148,197,253,' + (0.12 + 0.28 * ((i * 37) % 10) / 10).toFixed(2) + ')';
      c.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
    const VOX = (typeof SHIP_VOX !== 'undefined' && SHIP_VOX) ? SHIP_VOX : ((typeof globalThis !== 'undefined' && globalThis.SHIP_VOX) || null);
    const rows = (VOX && VOX[shipId]) ? VOX[shipId] : null;
    const S = 0.16;
    const yaw = (userYaw || 0) + t * 0.00022;
    const dist = 6.8, eyeH = 3.1;
    const eye = [Math.sin(yaw) * dist, eyeH, Math.cos(yaw) * dist];
    const proj = this.mat4Perspective(0.62, W / Math.max(1, H), 0.5, 60);
    const view = this.mat4LookAt(eye, [0, 0.7, 0], [0, 1, 0]);
    const mvp = this.mat4Multiply(proj, view);
    // Landeplatz: 8×8-Pads + cyan-leuchtende Kantenstreifen
    for (let gx = -4; gx < 4; gx++) {
      for (let gz = -4; gz < 4; gz++) {
        const alt = ((gx + gz) & 1) === 0;
        this.drawBox3D(c, mvp, gx, gz, -0.12, 1, 1, 0.12, alt ? '#16202e' : '#121a26', '#0b1119', '#080d14', null, W, H);
      }
    }
    const edges = [[-4.15, -4.15, 8.3, 0.15], [-4.15, 4.0, 8.3, 0.15], [-4.15, -4.0, 0.15, 8.0], [4.0, -4.0, 0.15, 8.0]];
    for (const e of edges) {
      this.drawBox3D(c, mvp, e[0], e[1], 0.0, e[2], e[3], 0.06, '#1d4ed8', '#1e40af', '#1e3a8a', 'rgba(56,189,248,0.5)', W, H);
    }
    if (!rows || !rows.length) {
      this.drawBox3D(c, mvp, -0.8, -0.8, 0, 1.6, 1.6, 1.2, '#334155', '#1e293b', '#0f172a', '#475569', W, H);
      return;
    }
    // Schiff-Boxen rückwärts zum Auge sortieren (Maler-Algorithmus)
    const list = rows.map(r => ({ r, d: Math.pow((r[0] + r[3]) / 2 - eye[0], 2) + Math.pow((r[1] + r[4]) / 2 - eye[2], 2) }));
    list.sort((a, b) => b.d - a.d);
    for (const it of list) {
      const r = it.r;
      const x0 = r[0] * S, x1 = r[3] * S, z0 = r[1] * S, z1 = r[4] * S;
      const y0 = r[2] * S + 0.35, y1 = r[5] * S + 0.35;
      let top = r[7];
      let sideL = shd(top, -30), sideR = shd(top, -46);
      if (r[6] === 'glow') {
        const pulse = Math.sin(t * 0.004 + r[0] * 3.1);
        if (pulse > 0.2) top = '#7dd3fc';
        sideL = shd(top, -20); sideR = shd(top, -40);
      }
      this.drawBox3D(c, mvp, x0, z0, y0, x1 - x0, z1 - z0, y1 - y0, top, sideL, sideR, null, W, H);
    }
    // Werft-Kennzeichnung
    const NAMES = { hatak: "HA'TAK MOTHERSHIP", glider: "DEATH GLIDER", alkesh: "AL'KESH BOMBER", f302: 'F-302 INTERCEPTOR', bc304: 'BC-304 DAEDALUS' };
    c.fillStyle = 'rgba(125,211,252,0.85)';
    c.font = 'bold 11px monospace';
    c.textAlign = 'left';
    c.fillText(NAMES[shipId] || String(shipId).toUpperCase(), 10, H - 12);
  },

  renderColony(cv, planetId, col, p, now, pulse) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const bg = c.createLinearGradient(0, 0, 0, H);
    if (p.type === 'hostile') { bg.addColorStop(0, '#140b06'); bg.addColorStop(1, '#2d1c10'); }
    else if (p.type === 'space') { bg.addColorStop(0, '#04060c'); bg.addColorStop(1, '#101728'); }
    else { bg.addColorStop(0, '#071019'); bg.addColorStop(1, '#152636'); }
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // Subtle 3D orbital horizon grid in sky
    c.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    c.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.ellipse(W * 0.5, H * 0.58, 140 + i * 65, 42 + i * 22, 0, 0, Math.PI * 2);
      c.stroke();
    }

    const gridW = col ? col.gridW : 6, gridH = col ? col.gridH : 5;
    const cx = gridW * 0.5, cz = gridH * 0.5;
    const zScale = (typeof ISO !== 'undefined' && ISO.zoom) ? ISO.zoom : 1.0;
    const dist = 7.4 / Math.max(0.6, Math.min(1.8, zScale));
    const colYaw = 0.74 + (this.yawOffset || 0) + Math.sin(now * 0.0004) * 0.08;
    const eye = [
      cx + Math.sin(colYaw) * dist * 0.84,
      Math.max(2.0, dist * 0.78 + (this.pitchOffset || 0) * 0.4),
      cz + Math.cos(colYaw) * dist * 0.84
    ];
    const center = [cx - 0.1, 0.25, cz - 0.1];
    const proj = this.mat4Perspective(0.60, W / Math.max(1, H), 0.5, 60);
    const view = this.mat4LookAt(eye, center, [0, 1, 0]);
    const mvp = this.mat4Multiply(proj, view);

    if (typeof COLONY_ISO !== 'undefined') COLONY_ISO.lastHitMap = [];

    // Collect sectors and sort back-to-front by distance to 3D camera
    const sectors = [];
    for (let y = 0; y < gridH; y++) {
      for (let x = 0; x < gridW; x++) {
        const dx = (x + 0.5) - eye[0], dz = (y + 0.5) - eye[2];
        sectors.push({ x, y, dist2: dx * dx + dz * dz });
      }
    }
    sectors.sort((a, b) => b.dist2 - a.dist2);

    for (let i = 0; i < sectors.length; i++) {
      const { x, y } = sectors[i];
      const s = col && col.sectors ? col.sectors.find(sec => sec.x === x && sec.y === y) : null;
      const bType = s ? s.building : (x === 2 && y === 2 ? 'gate' : null);
      const isSel = typeof COLONY_UI !== 'undefined' && COLONY_UI && COLONY_UI.selX === x && COLONY_UI.selY === y;
      const isAlt = ((x + y) & 1) === 0;

      let topCol = isAlt ? '#28394b' : '#1f2e3d';
      let sideL = '#182430', sideR = '#101922';
      if (p.type === 'hostile') {
        topCol = isAlt ? '#543a28' : '#442d1d';
        sideL = '#382416'; sideR = '#26180e';
      }
      const strokeCol = isSel ? '#ffd166' : 'rgba(125, 211, 252, 0.22)';
      this.drawBox3D(c, mvp, x + 0.04, y + 0.04, 0, 0.92, 0.92, 0.26, isSel ? '#3b4f66' : topCol, sideL, sideR, strokeCol, W, H);

      const pTop = this.project(x + 0.5, 0.26, y + 0.5, mvp, W, H);
      if (pTop && typeof COLONY_ISO !== 'undefined') {
        COLONY_ISO.lastHitMap.push({ x, y, sx: pTop.x, sy: pTop.y });
      }

      if (bType === 'gate') {
        // 3D Stepped Dais + Access Ramp + DHD Pedestal + 3D Stargate right on sector (x,y)!
        this.drawBox3D(c, mvp, x + 0.10, y + 0.10, 0.26, 0.80, 0.80, 0.12, '#3e4c5e', '#2b3644', '#1c242e', 'rgba(125,211,252,0.45)', W, H);
        this.drawBox3D(c, mvp, x + 0.22, y + 0.22, 0.38, 0.56, 0.56, 0.10, '#526274', '#384452', '#252e38', null, W, H);
        this.drawBox3D(c, mvp, x + 0.52, y + 0.52, 0.26, 0.32, 0.32, 0.16, '#64748b', '#475569', '#334155', '#38bdf8', W, H);
        // DHD Pedestal in front of Gate
        this.drawBox3D(c, mvp, x + 0.72, y + 0.70, 0.26, 0.16, 0.16, 0.24, '#f97316', '#475569', '#334155', '#fed7aa', W, H);
        // 3D Stargate Ring with 9 Chevrons & Event Horizon standing upright on the dais
        this.drawStargate3D(c, mvp, x + 0.5, 0.86, y + 0.5, 0.42, 0.68 + Math.sin(now * 0.0008) * 0.15, now, W, H);
      } else if (bType === 'mine') {
        this.drawBox3D(c, mvp, x + 0.22, y + 0.22, 0.26, 0.56, 0.56, 0.68, '#8b6e4e', '#6b5035', '#533e28', '#eab308', W, H);
        this.drawBox3D(c, mvp, x + 0.38, y + 0.38, 0.94, 0.24, 0.24, 0.32, '#38bdf8', '#0284c7', '#0369a1', null, W, H);
      } else if (bType === 'lab') {
        this.drawBox3D(c, mvp, x + 0.18, y + 0.18, 0.26, 0.64, 0.64, 0.48, '#38bdf8', '#0284c7', '#0369a1', '#bae6fd', W, H);
        this.drawBox3D(c, mvp, x + 0.30, y + 0.30, 0.74, 0.40, 0.40, 0.24, '#e0f2fe', '#7dd3fc', '#38bdf8', null, W, H);
      } else if (bType === 'reactor') {
        this.drawBox3D(c, mvp, x + 0.18, y + 0.18, 0.26, 0.64, 0.64, 0.45, '#475569', '#334155', '#1e293b', '#38bdf8', W, H);
        this.drawBox3D(c, mvp, x + 0.32, y + 0.32, 0.71, 0.36, 0.36, 0.42, '#7dd3fc', '#0ea5e9', '#0284c7', '#ffffff', W, H);
      } else if (bType === 'dome') {
        this.drawBox3D(c, mvp, x + 0.14, y + 0.14, 0.26, 0.72, 0.72, 0.55, 'rgba(56,189,248,0.45)', 'rgba(14,165,233,0.35)', 'rgba(2,132,199,0.28)', '#7dd3fc', W, H);
      } else if (bType === 'hangar') {
        this.drawBox3D(c, mvp, x + 0.14, y + 0.18, 0.26, 0.72, 0.64, 0.38, '#475569', '#334155', '#1e293b', '#facc15', W, H);
      } else if (bType === 'gate_defense') {
        this.drawBox3D(c, mvp, x + 0.24, y + 0.24, 0.26, 0.52, 0.52, 0.38, '#64748b', '#475569', '#334155', '#eab308', W, H);
        this.drawBox3D(c, mvp, x + 0.36, y + 0.36, 0.64, 0.28, 0.28, 0.28, '#eab308', '#ca8a04', '#a16207', null, W, H);
      } else if (bType === 'hospital') {
        this.drawBox3D(c, mvp, x + 0.20, y + 0.20, 0.26, 0.60, 0.60, 0.46, '#f1f5f9', '#cbd5e1', '#94a3b8', '#ef4444', W, H);
      } else if (bType === 'barracks') {
        this.drawBox3D(c, mvp, x + 0.18, y + 0.18, 0.26, 0.64, 0.64, 0.42, '#3f5a36', '#2e4228', '#1e2b1b', '#86efac', W, H);
      } else if (pTop) {
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.font = '9px monospace';
        c.textAlign = 'center';
        c.fillText(`${x},${y}`, pTop.x, pTop.y + 3);
      }

      if (s && s.lvl > 1 && pTop) {
        c.fillStyle = '#ffd166';
        c.font = 'bold 10px monospace';
        c.textAlign = 'center';
        c.fillText('★'.repeat(s.lvl), pTop.x, pTop.y - 26);
      }
    }

    // Telemetry Header Box
    c.fillStyle = 'rgba(4, 8, 14, 0.88)';
    c.fillRect(16, 16, 360, 58);
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 1.5;
    c.strokeRect(16, 16, 360, 58);
    c.fillStyle = '#7dd3fc';
    c.font = 'bold 14px "Segoe UI", sans-serif';
    c.textAlign = 'left';
    c.fillText(`🌐 ${p.name.toUpperCase()} · 3D-WEBGL KOLONIE`, 26, 38);
    c.font = '11px "Segoe UI", sans-serif';
    c.fillStyle = '#94a3b8';
    const cStats = col && typeof getColonyStats === 'function' ? getColonyStats(col) : null;
    c.fillText(col && cStats ? `Energie: ${cStats.power - cStats.powerUsed >= 0 ? '⚡ +' : '⚡ '}${cStats.power - cStats.powerUsed} · Abwehr: 🛡 ${cStats.defense} · Ertrag: ⛏+${cStats.yield.ore} ⚙+${cStats.yield.tech}` : 'Außenposten noch nicht gegründet · 3D-Stargate aktiv auf (2,2)', 26, 58);
  },

  // ---------- 8. 3D Rotating Stargate Interior Card ----------
  renderStargateCard(cv, now) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const proj = this.mat4Perspective(0.65, W / Math.max(1, H), 0.5, 40);
    const view = this.mat4LookAt([0, 0.3, 4.2], [0, 0, 0], [0, 1, 0]);
    const mvp = this.mat4Multiply(proj, view);
    this.drawStargate3D(c, mvp, 0, -0.1, 0, 1.25, Math.sin(now * 0.0012) * 0.55, now, W, H);
  },

  // ---------- 9. 3D-WebGL Opening Intro: Dialing, Kawoosh & Wormhole Flight (v0.41) ----------
  renderIntroFrame(cv, p, now) {
    if (!cv) return false;
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const cx = W * 0.5, cy = H * 0.5;
    const prog = Math.max(0, Math.min(1, p || 0));

    // Deep-space radial gradient + nebula pulse
    const bg = c.createRadialGradient(cx, cy, 12, cx, cy, Math.max(W, H) * 0.72);
    if (prog > 0.70) {
      bg.addColorStop(0, '#0c4a6e');
      bg.addColorStop(0.42, '#082f49');
      bg.addColorStop(1, '#020617');
    } else {
      bg.addColorStop(0, '#0f172a');
      bg.addColorStop(0.55, '#060c1a');
      bg.addColorStop(1, '#02040a');
    }
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    // 3D Starfield Warp streaks
    const warp = prog > 0.68 ? 1 + (prog - 0.68) * 10 : 1 + prog * 1.4;
    for (let i = 0; i < 110; i++) {
      const ang = (i * 2.39996) + prog * 0.15;
      const dist0 = ((i * 37 + now * 0.12 * warp) % 620) + 12;
      const sx = cx + Math.cos(ang) * dist0 * (W / 640);
      const sy = cy + Math.sin(ang) * dist0 * (H / 640);
      const len = Math.min(28, (dist0 / 48) * warp);
      const sx2 = cx + Math.cos(ang) * (dist0 + len) * (W / 640);
      const sy2 = cy + Math.sin(ang) * (dist0 + len) * (H / 640);
      c.strokeStyle = i % 4 === 0 ? 'rgba(125,211,252,0.78)' : 'rgba(226,232,240,0.52)';
      c.lineWidth = i % 5 === 0 ? 1.8 : 1.0;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx2, sy2); c.stroke();
    }

    // 3D WebGL Camera approaching Stargate, then diving through the Wormhole
    const inTunnel = prog > 0.72;
    const camZ = inTunnel ? (2.2 - (prog - 0.72) * 24.0) : (10.5 - Math.pow(prog / 0.72, 1.35) * 7.8);
    const camX = Math.sin(prog * 4.2) * (inTunnel ? 0.18 : 0.75 * (1 - prog));
    const camY = 0.45 * (1 - prog) + Math.cos(prog * 3.1) * 0.12;
    const proj = this.mat4Perspective(0.72, W / Math.max(1, H), 0.25, 100.0);
    const view = this.mat4LookAt([camX, camY, camZ], [0, 0, camZ - 6.0], [0, 1, 0]);
    const mvp = this.mat4Multiply(proj, view);

    this.beginBatch();

    if (!inTunnel) {
      // Embossed 3D SGC Gate Ramp & Voxel Framing Pillars
      this.pushBox(-1.6, -2.55, 0.2, 1.6, -2.28, 7.2, '#334155', '#1e293b', 0.96);
      this.pushBox(-1.75, -2.45, 0.2, -1.55, -2.18, 7.2, '#eab308', '#a16207', 0.96);
      this.pushBox(1.55, -2.45, 0.2, 1.75, -2.18, 7.2, '#eab308', '#a16207', 0.96);
      // 3D Extruded Stargate with sequential chevron locking (0..7)
      const dialEase = Math.min(1.0, prog / 0.62);
      const kawooshPhase = prog >= 0.56 ? Math.min(1.0, (prog - 0.56) / 0.16) : 0.0;
      this.pushStargateMesh(0, -0.15, 0, 2.15, Math.sin(prog * 1.8) * 0.18, now, kawooshPhase > 0 ? (0.35 + kawooshPhase * 0.65) : dialEase * 0.99);
    } else {
      // 3D Voxel Wormhole Hyperspace Rings streaming past the camera
      const tNorm = (prog - 0.72) / 0.28;
      for (let r = 0; r < 14; r++) {
        const rz = camZ - 1.5 - ((r * 1.8 - tNorm * 18) % 24 + 24) % 24;
        const rad = 2.1 + Math.sin(r * 0.9 + now * 0.008) * 0.25;
        const segs = 12;
        const colA = r % 2 === 0 ? '#38bdf8' : '#818cf8';
        const colB = r % 2 === 0 ? '#0284c7' : '#4f46e5';
        for (let s = 0; s < segs; s++) {
          const a = (s / segs) * Math.PI * 2 + now * 0.0018 * (r % 2 === 0 ? 1 : -1);
          const bx = Math.cos(a) * rad, by = Math.sin(a) * rad;
          this.pushBox(bx - 0.18, by - 0.18, rz - 0.22, bx + 0.18, by + 0.18, rz + 0.22, colA, colB, 0.86);
        }
      }
    }

    const usedGL = this.flushWebGL(c, mvp, now, W, H, '#020617', 0.022);
    if (!usedGL && !inTunnel) {
      this.drawStargate3D(c, mvp, 0, -0.15, 0, 2.15, Math.sin(prog * 1.8) * 0.18, now, W, H);
    }

    // Dramatic Kawoosh Plasma Flash at Chevron 7 Lock (p = 0.56 .. 0.74)
    if (prog >= 0.56 && prog <= 0.76) {
      const kPeak = Math.sin(((prog - 0.56) / 0.20) * Math.PI);
      const rad = 45 + kPeak * Math.min(W, H) * 0.52;
      const kg = c.createRadialGradient(cx, cy, 4, cx, cy, rad);
      kg.addColorStop(0, `rgba(255,255,255,${(kPeak * 0.92).toFixed(2)})`);
      kg.addColorStop(0.35, `rgba(125,211,252,${(kPeak * 0.75).toFixed(2)})`);
      kg.addColorStop(0.75, `rgba(2,132,199,${(kPeak * 0.35).toFixed(2)})`);
      kg.addColorStop(1, 'rgba(2,132,199,0)');
      c.fillStyle = kg;
      c.fillRect(0, 0, W, H);
    }

    // Crisp Cheyenne Mountain Telemetry & Title Overlay
    const chevronsLocked = Math.min(7, Math.floor(prog / 0.08) + 1);
    c.save();
    c.font = 'bold 12px monospace';
    c.fillStyle = 'rgba(56, 189, 248, 0.88)';
    c.textAlign = 'left';
    c.fillText('CHEYENNE MOUNTAIN COMPLEX · SUB-LEVEL 28 · 3D-VOXEL TELEMETRY', 24, 30);
    c.fillStyle = chevronsLocked >= 7 ? '#fbbf24' : '#93c5fd';
    c.fillText(chevronsLocked >= 7 ? '▶ CHEVRON 7 LOCKED — WORMHOLE ENGAGED!' : `▶ ENCODING CHEVRON ${chevronsLocked} / 7 ...`, 24, 50);

    // Chevron status bar at bottom
    const barW = 280, barX = cx - barW * 0.5, barY = H - 56;
    for (let i = 0; i < 7; i++) {
      const lit = i < chevronsLocked;
      c.fillStyle = lit ? '#f97316' : 'rgba(51,65,85,0.65)';
      c.fillRect(barX + i * 40, barY, 32, 8);
      if (lit) {
        c.fillStyle = '#fef08a';
        c.fillRect(barX + i * 40 + 8, barY + 2, 16, 4);
      }
    }

    // Epic Title Reveal
    const titleAlpha = prog < 0.12 ? prog / 0.12 : prog > 0.88 ? Math.max(0, (1 - prog) / 0.12) : 1;
    c.globalAlpha = titleAlpha;
    c.textAlign = 'center';
    c.fillStyle = '#e0f2fe';
    c.font = 'bold 42px "Segoe UI", system-ui, sans-serif';
    c.fillText('◎ SGC COMMAND', cx, H * 0.18);
    c.fillStyle = '#38bdf8';
    c.font = 'bold 14px monospace';
    c.fillText('STARGATE TACTICAL OPERATIONS · 3D-VOXEL EDITION', cx, H * 0.18 + 26);
    c.restore();

    // Final white-blue wormhole exit flash
    if (prog > 0.90) {
      const f = (prog - 0.90) / 0.10;
      c.fillStyle = `rgba(224, 242, 254, ${(f * 0.85).toFixed(2)})`;
      c.fillRect(0, 0, W, H);
    }
    return true;
  }
};

if (typeof globalThis !== 'undefined') globalThis.GL3D = GL3D;

