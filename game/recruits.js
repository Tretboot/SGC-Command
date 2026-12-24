/* =====================================================================
   SGC Command · recruits.js (v0.60 / N3)
   Rekruten für SG-2…SG-5: kanon-behaftete Kameos (Basispersonal der
   Serie) + generierter Namenspool im Cannon-Fodder-Stil.
   Rekruten sind schwächer als SG-1 (~70 %), aber auflevelbar.
   ===================================================================== */
(function () {
  'use strict';
  // Kanon-Kameos: wiederkehrendes SGC-Personal der Serie (Wikipedia-Charakterliste)
  var CANON = [
    { id: 'fraiser', name: 'Janet Fraiser', cls: 'medic', talent: 'Cheyenne-Mountain-Chefärztin — behandelt auch im Feld.' },
    { id: 'lam', name: 'Carolyn Lam', cls: 'sci', talent: 'Wissenschaftlerin — analysiert Artefakte mit.' },
    { id: 'davis', name: 'Walter Davis', cls: 'tech', talent: 'USAF-Techniker — hält Generator & DHD am Leben.' },
    { id: 'kawalsky', name: 'Charles Kawalsky', cls: 'soldier', talent: 'Erfahrener USAF-Soldat, kalter Kopf.' },
    { id: 'siler', name: 'Sly Siler', cls: 'soldier', talent: 'Luftwaffen-Wartung, sicherer Schwertarm.' },
    { id: 'chekov', name: 'Chekov', cls: 'tech', talent: 'Routinierter SGC-Techniker.' }
  ];
  var FIRST = ['Marcus', 'Elena', 'Dwayne', 'Priya', 'Sofia', 'Trevor', 'Aisha', 'Grant', 'Yuki', 'Diego',
    'Hannah', 'Omar', 'Ingrid', 'Rafael', 'Mei', 'Jonas', 'Tanya', 'Felix', 'Nadia', 'Curtis',
    'Leila', 'Brock', 'Anya', 'Damon'];
  var LAST = ['Reyes', 'Okafor', 'Lindqvist', 'Marchetti', 'Vance', 'Nakamura', 'Abott', 'Cruz',
    'Whitfield', 'Ivanova', 'Klein', 'Moreau', 'Sandoval', 'Berg', 'Osei', 'Halloran', 'Petrov',
    'Dunbar', 'Rasmussen', 'Calloway', 'Ito', 'Barros', 'McKee', 'Fontaine'];
  var CLS = ['soldier', 'soldier', 'tech', 'sci', 'medic'];

  function lcg(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function generate(seed) {
    var rnd = lcg(seed + 7);
    var f = FIRST[Math.floor(rnd() * FIRST.length)];
    var l = LAST[Math.floor(rnd() * LAST.length)];
    var cls = CLS[Math.floor(rnd() * CLS.length)];
    return { canon: false, name: f + ' ' + l, cls: cls, talent: clsName(cls) + ' · frisch ausgebildet' };
  }
  function clsName(c) {
    return c === 'medic' ? 'Sanitäter' : c === 'tech' ? 'Techniker' : c === 'sci' ? 'Wissenschaftler' : 'Soldat';
  }
  function canonList() { return CANON.slice(); }

  // Member-Objet wie POOL-Einträge in newGame(), schwächer als SG-1
  function createMember(teamId, seed, usedCanon) {
    var useCanon = (seed % 10) < 3;
    var avail = CANON.filter(function (c) { return usedCanon.indexOf(c.id) < 0; });
    var isCanon = !!(useCanon && avail.length);
    var src = isCanon ? avail[seed % avail.length] : generate(seed);
    var SK = { soldier: { def: 3, cmd: 1, sci: 0, med: 0 }, tech: { def: 2, sci: 2, cmd: 0, med: 0 }, sci: { sci: 3, cmd: 1, med: 0, def: 0 }, medic: { med: 3, sci: 1, cmd: 0, def: 0 } };
    var skills = SK[src.cls] || SK.soldier;
    var hp = src.cls === 'soldier' ? 30 : (src.cls === 'medic' ? 26 : 24);
    var move = src.cls === 'soldier' ? 5 : 4;
    return {
      name: src.name, cls: src.cls, hp: hp, maxHp: hp, move: move,
      weapon: 'pistol', melee: null, armor: null, special: src.cls === 'medic' ? 'medkit' : null,
      sg1: false, team: teamId, talent: src.talent, canonId: isCanon ? src.id : null,
      skills: skills,
      lvl: 1, xp: 0, kills: 0, missions: 0, morale: 80, fatigue: 0, injuries: 0, dead: false, room: -1, recruited: true
    };
  }

  var W = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : null);
  if (W) {
    W.SGC_RECRUITS = { canonList: canonList, generate: generate, createMember: createMember };
    if (typeof globalThis !== 'undefined') globalThis.SGC_RECRUITS = W.SGC_RECRUITS;
  }
})();