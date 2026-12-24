/* =====================================================================
   SGC Command · tools/blender-mcp.js — Minimal-Client für Blender MCP
   Sendet JSON-Befehle an den Blender-MCP-Server (Addon: N-Panel →
   "Connect to MCP Server", Port 9876) und gibt die Antwort zurück.

   Nutzung:
     node tools/blender-mcp.js ping
     node tools/blender-mcp.js code "<python-code-mit-\\n>"
     node tools/blender-mcp.js file <datei.py>        # Code aus Datei senden
     node tools/blender-mcp.js shot <out.png>         # Viewport-Screenshot

   Protokoll (BlenderMCP-Addon):
     Request:  {"type":"execute_code","params":{"code":"..."}}\n
     Response: JSON mit {"status":"SUCCESS"|"ERROR", ...}
   ===================================================================== */
'use strict';
const net = require('net');
const fs = require('fs');

const PORT = parseInt(process.env.BLENDER_MCP_PORT || '9876', 10);
const HOST = process.env.BLENDER_MCP_HOST || '127.0.0.1';
const TIMEOUT_MS = parseInt(process.env.BLENDER_MCP_TIMEOUT || '30000', 10);

function send(payload, timeoutMs) {
  return new Promise((resolve, reject) => {
    const sock = net.connect(PORT, HOST, () => {
      sock.write(JSON.stringify(payload) + '\n');
    });
    let buf = '';
    let done = false;
    const timer = setTimeout(() => {
      if (done) return; done = true;
      sock.destroy();
      reject(new Error('MCP timeout after ' + (timeoutMs || TIMEOUT_MS) + 'ms (Blender läuft / Addon verbunden?)'));
    }, timeoutMs || TIMEOUT_MS);
    sock.on('data', d => {
      buf += d.toString('utf8');
      // BlenderMCP antwortet mit einem JSON-Objekt; wir versuchen es zu parsen,
      // sobald die Klammer balanced ist (mehrere Zeilen möglich).
      try {
        const obj = JSON.parse(buf);
        if (obj && typeof obj === 'object') {
          done = true; clearTimeout(timer); sock.destroy(); resolve(obj);
        }
      } catch (e) { /* noch unvollständig */ }
    });
    sock.on('error', err => { if (!done) { done = true; clearTimeout(timer); reject(err); } });
    sock.on('close', () => { if (!done) { done = true; clearTimeout(timer); resolve(buf ? safeParse(buf) : null); } });
  });
}
function safeParse(s) { try { return JSON.parse(s); } catch (e) { return { raw: s }; } }

async function main() {
  const cmd = (process.argv[2] || 'ping').toLowerCase();
  try {
    if (cmd === 'ping') {
      const r = await send({ type: 'ping', params: {} }, 5000);
      console.log('PING:', JSON.stringify(r));
    } else if (cmd === 'code') {
      const code = process.argv[3] || '';
      const r = await send({ type: 'execute_code', params: { code } });
      console.log(JSON.stringify(r, null, 2).slice(0, 4000));
    } else if (cmd === 'file') {
      const f = process.argv[3];
      if (!f || !fs.existsSync(f)) { console.error('Datei fehlt:', f); process.exit(2); }
      const code = fs.readFileSync(f, 'utf8');
      const r = await send({ type: 'execute_code', params: { code } });
      console.log(JSON.stringify(r, null, 2).slice(0, 8000));
    } else if (cmd === 'shot') {
      const out = process.argv[3] || 'scratch/blender-shot.png';
      // Versuche erst den nativen Screenshot-Befehl, dann Fallback über bpy.ops
      let r = await send({ type: 'get_viewport_screenshot', params: {} }, 15000).catch(() => null);
      if (r && (r.image || r.data || (r.result && (r.result.image || r.result.data)))) {
        const b64 = r.image || r.data || r.result.image || r.result.data;
        fs.mkdirSync(require('path').dirname(out), { recursive: true });
        fs.writeFileSync(out, Buffer.from(b64, 'base64'));
        console.log('SHOT gesichert:', out);
      } else {
        // Fallback: Screenshot via Blender-Python in eine Datei rendern/sofern
        const py = [
          'import bpy, os, struct, zlib',
          'out = r"' + out.replace(/\\/g, '/') + '"',
          'os.makedirs(os.path.dirname(out), exist_ok=True)',
          '# Versuche Viewport-Render (echtes Bild) — sonst minimal PNG',
          'try:',
          '    sc = bpy.context.scene',
          '    sc.render.filepath = out',
          '    sc.render.image_settings.file_format = "PNG"',
          '    bpy.ops.render.render(write_still=True)',
          '    print("RENDER_OK")',
          'except Exception as e:',
          '    print("RENDER_FAIL", e)',
        ].join('\n');
        const r2 = await send({ type: 'execute_code', params: { code: py } }, 60000);
        console.log(JSON.stringify(r2).slice(0, 2000));
        if (fs.existsSync(out)) console.log('SHOT gesichert:', out);
        else console.log('SHOT fehlgeschlagen — Ausgabe:', out);
      }
    } else {
      console.error('Unbekannter Befehl:', cmd, '(ping|code|file|shot)');
      process.exit(2);
    }
  } catch (e) {
    console.error('MCP-Fehler:', e.message);
    process.exit(1);
  }
}
main();