#!/usr/bin/env node
// ===================== SGC Command · tools/bump-brand.js (v0.67 / N27) =====================
// Release-Branding-Bump: ersetzt Portal-/Hub-Branding (Version + Chevron-Name) in
//   portal.html, game/i18n-portal.js, game/i18n-languages.js.
// Für künftige Releases: PAARE unten anpassen (Version + alle Sprach-Namen), dann ausführen:
//   node tools/bump-brand.js
// Danach: test-browser.js (Portal-Branding-Test) + CHANGELOG/ROADMAP/HANDOFF mitziehen.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
// Reihenfolge beachtet: spezifischere Muster zuerst.
const PAARE = [
  // --- Version 0.62 → 0.67 (nur Branding-Kontexte) ---
  ['?v=0.62', '?v=0.67'],
  ['Command 0.62', 'Command 0.67'],
  ['COMMAND 0.62', 'COMMAND 0.67'],
  ['· 0.62 ·', '· 0.67 ·'],
  [' 0.62 ("', ' 0.67 ("'], // lokalisierte portal.title-Zeilen (Comando Stargate 0.62 (… etc.)
  ['0.62 · „', '0.67 · „'],
  ['SGC COMMAND 0.40', 'SGC COMMAND 0.67'], // stale PT/AR-Footer (v0.62 übersprungen) mitgezogen
  // --- Chevron-Namen (pro Sprache) ---
  ['Chevron 15: Ehrennadel &amp; Stahlrack', 'Chevron 16: Wachwechsel &amp; Kriegsmärsche'],
  ['Chevron 15: Ehrennadel & Stahlrack', 'Chevron 16: Wachwechsel & Kriegsmärsche'],
  ['Chevron 15: Valor & Steel', 'Chevron 16: Changing of the Guard & War Marches'],
  ['Chevron 15: valor y acero', 'Chevron 16: cambio de guardia y marchas de guerra'],
  ['Chevron 15 : valeur et acier', 'Chevron 16 : changement de garde et marches de guerre'],
  ['第15箭：荣誉与钢铁', '第16箭：换岗与战争行军'],
  ['シェブロン15：栄誉と鋼', 'シェブロン16：交替と戦いの行進'],
  ['Chevron 15: доблесть и сталь', 'Chevron 16: смена караула и марши войны'],
  ['Chevron 15: valor e aço', 'Chevron 16: troca de guarda e marchas de guerra'],
  ['Chevron 9: A Jukebox de Hits 80s/90s', 'Chevron 16: troca de guarda e marchas de guerra'],
  ['الشيفرون 15: الشرف والصلب', 'الشيفرون 16: تبديل الحراسة ومسارات الحرب'],
  ['Chevron 9: جوكبوكس هيتس الثمانينات والتسعينات', 'الشيفرون 16: تبديل الحراسة ومسارات الحرب'],
];
const FILES = ['portal.html', 'game/i18n-portal.js', 'game/i18n-languages.js'];
let totalRepl = 0;
for (const rel of FILES) {
  const p = path.join(ROOT, rel);
  let src = fs.readFileSync(p, 'utf8');
  let n = 0;
  for (const pair of PAARE) {
    const parts = src.split(pair[0]);
    if (parts.length > 1) { n += parts.length - 1; src = parts.join(pair[1]); }
  }
  fs.writeFileSync(p, src);
  console.log(rel + ': ' + n + ' Ersetzungen');
  totalRepl += n;
}
console.log('Branding-Bump fertig: ' + totalRepl + ' Ersetzungen in ' + FILES.length + ' Dateien.');