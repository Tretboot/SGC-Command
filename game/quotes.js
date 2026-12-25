/* =====================================================================
   SGC Command · quotes.js (v0.45) – Situations-Funksprüche (20 Zitate)
   Kurze, bekannte Serienzeilen (verifizierte SG-1 Fan-Favoriten & lokale
   Multi-Model-Triage v0.45) als Funk-Einblendung.
   Situationen: combat.start | combat.win | combat.wound | gate | base.day | any
   Neue Zeile = ein Objekt. Fehlt 'de', wird 'en' gezeigt.
   ===================================================================== */
(function () {
  'use strict';
  var Q = [
    { s: 'combat.wound', who: "Teal'c", en: 'I am leaving. You are about to explode.', de: 'Ich gehe. Ihr werdet gleich explodieren.' },
    { s: 'combat.start', who: "Teal'c / O'Neill", en: "“Are you considering the same tactic as I?” – “Teal'c, the cliché is ‘Are you thinking what I'm thinking?’ And the answer's yes.”", de: '„Erwägst du dieselbe Taktik wie ich?“ – „Teal’c, das Klischee heißt ‚Denkst du, was ich denke?‘ Und: ja.“' },
    { s: 'combat.win', who: "Bra'tac / Teal'c", en: "“We die well, Teal'c.” – “Better than that, old friend. We die free.”", de: '„Wir sterben gut, Teal’c.“ – „Besser noch, alter Freund. Wir sterben frei.“' },
    { s: 'any', who: "Teal'c", en: 'Indeed.', de: 'In der Tat.' },
    { s: 'combat.start', who: 'Jaffa', en: 'Jaffa, kree!', de: 'Jaffa, kree!' },
    { s: 'gate', who: 'Walter Harriman', en: 'Chevron seven locked.', de: 'Chevron sieben aktiviert.' },
    { s: 'gate', who: 'Walter Harriman', en: 'Unscheduled offworld activation!', de: 'Unplanmäßige Aktivierung von außen!' },
    { s: 'base.day', who: "Jack O'Neill", en: 'For crying out loud.', de: 'Herrgott noch mal.' },
    { s: 'combat.start', who: "Jack O'Neill", en: 'General Hammond, Apophis. Apophis, General Hammond.', de: 'General Hammond, Apophis. Apophis, General Hammond.' },
    { s: 'combat.start', who: "Teal'c", en: "Things will not calm down, Daniel Jackson. They will, in fact, calm up.", de: 'Die Lage wird sich nicht beruhigen, Daniel Jackson. Sie wird vielmehr eskalieren.' },
    { s: 'combat.start', who: "Samantha Carter", en: 'Weapons hot, MALP telemetry locked — ready on your mark, Colonel.', de: 'Waffen entsichert, MALP-Telemetrie steht — bereit auf Ihr Zeichen, Colonel.' },
    { s: 'combat.win', who: "Samantha Carter", en: 'You blow up one sun and suddenly everyone expects you to walk on water.', de: 'Man sprengt einmal eine Sonne, und plötzlich erwarten alle, dass man übers Wasser geht.' },
    { s: 'combat.win', who: 'General Hammond', en: 'Outstanding work, SG-1. Bring your people home.', de: 'Hervorragende Arbeit, SG-1. Bringen Sie Ihre Leute sicher nach Hause.' },
    { s: 'combat.wound', who: "Teal'c", en: "If I were still loyal to the Goa'uld, you would know it.", de: 'Wäre ich den Goa’uld noch treu, würdest du es merken.' },
    { s: 'combat.wound', who: "Jack O'Neill", en: "Just a flesh wound — I've survived worse briefings than this.", de: 'Nur ein Kratzer — ich habe schon schlimmere Einsatzbesprechungen überlebt.' },
    { s: 'gate', who: 'General Hammond', en: 'Close the iris! Godspeed, SG-1.', de: 'Iris schließen! Viel Glück, SG-1.' },
    { s: 'gate', who: "Teal'c", en: 'Undomesticated equines could not remove me.', de: 'Nicht einmal ungezähmte Pferde könnten mich von hier wegbringen.' },
    { s: 'base.day', who: "Jack O'Neill", en: "That's O'Neill — with two L's!", de: 'O’Neill — mit zwei L!' },
    { s: 'base.day', who: "Teal'c", en: 'Daniel Jackson! We have caught nothing. We are fishing.', de: 'Daniel Jackson! Wir haben nichts gefangen. Wir angeln.' },
    { s: 'any', who: "Teal'c", en: 'My depth is immaterial to this conversation.', de: 'Meine Tiefe ist für dieses Gespräch unerheblich.' },
    { s: 'base.day', who: "Dr. McKay", en: "I'm not saying the gate is about to explode. I'm just saying I'd like to run that scenario.", de: 'Ich sage nicht, das Tor steht kurz vor der Explosion. Ich sage nur, dass ich dieses Szenario gerne durchspielen würde.' },
    { s: 'gate', who: "Dr. McKay", en: 'If we have to go through that thing again, I volunteer. Loudly. From a distance.', de: 'Wenn wir da nochmal durch müssen, melde ich mich freiwillig. Lautstark. Aus der Entfernung.' },
    { s: 'combat.start', who: "Samantha Carter", en: "According to my calculations, survival probability is 86.4 percent. I'll take it — wake me if it drops.", de: 'Meinen Berechnungen zufolge liegt die Überlebenswahrscheinlichkeit bei 86,4 Prozent. Ich nehme es — weckt mich, falls sie sinkt.' },
    { s: 'combat.win', who: "Daniel Jackson", en: 'I believe I am feeling a victory. Fascinating. Also: I need a nap and a translation.', de: 'Ich glaube, ich fühle gerade einen Sieg. Faszinierend. Außerdem brauche ich einen Schlaf und eine Übersetzung.' },
    { s: 'any', who: 'General Hammond', en: 'Dismissed. And someone find Dr. McKay a hazard-pay form for that experiment.', de: 'Die Gruppe ist entlassen. Und jemand soll Dr. McKay einen Gefahrenzulage-Bogen für sein Experiment geben.' },
    { s: 'combat.wound', who: "Teal'c", en: 'Your human tolerance for punishment is... surprising. Do not stop. It is educationally valuable.', de: 'Eure menschliche Schmerzgrenze ist... überraschend. Hört nicht auf. Es ist pädagogisch wertvoll.' }
  ];
  var QU = {
    list: Q,
    pick: function (sit) { var p = Q.filter(function (q) { return q.s === sit || q.s === 'any'; }); return p.length ? p[Math.floor(Math.random() * p.length)] : null; },
    say: function (sit, chance) {
      if (Math.random() > (chance === undefined ? 1 : chance)) return;
      var q = QU.pick(sit); if (!q) return;
      var lang = (typeof I18N !== 'undefined' && I18N.lang) || 'de';
      if (typeof toast === 'function') toast('📻 ' + q.who + ': ' + (q[lang] || q.en));
    }
  };
  globalThis.SGC_QUOTES = QU;
  if (typeof startCombat === 'function') { var sc = startCombat; globalThis.startCombat = function () { var r = sc.apply(this, arguments); setTimeout(function () { QU.say('combat.start', 0.6); }, 1500); return r; }; }
  if (typeof MUSIC_PROGRESS !== 'undefined') { var ce = MUSIC_PROGRESS.onCombatEvent; MUSIC_PROGRESS.onCombatEvent = function (t) { if (t === 'wound') QU.say('combat.wound', 0.15); return ce.apply(this, arguments); }; }
  if (typeof SFX !== 'undefined' && SFX.gate) { var g = SFX.gate; SFX.gate = function () { QU.say('gate', 0.35); return g.apply(this, arguments); }; }
})();
