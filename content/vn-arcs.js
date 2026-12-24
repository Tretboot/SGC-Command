/* =====================================================================
   SGC Command · content/vn-arcs.js (v0.60 / N9)
   Visual-Novel-Storylines pro Charakter: je 3 Scenes à 3 Zeilen,
   freigeschaltet über S.vnSeen. Kanon-nah, mit Serien-Humor. de/en.
   ===================================================================== */
const VN_ARCS = [
  {
    id: 'arc-mckay', charId: 'mckay', name: 'Dr. Rodney McKay',
    scenes: [
      {
        t: 'Die kalibrierte Stunde', tEn: 'The Calibrated Hour', lines: [
          { s: 'McKay', sEn: 'McKay', t: 'Es ist ein bekanntes Faktum: Ich bin die Person, die das hier am schnellsten repariert.', tEn: 'It is a known fact: I am the person who fixes this fastest.' },
          { s: 'McKay', sEn: 'McKay', t: 'Und du bist die Person, die Kaffee bringt. Auch das ist ein bekanntes Faktum.', tEn: 'And you are the person who brings coffee. Also a known fact.' },
          { s: 'McKay', sEn: 'McKay', t: 'Gut. Dann reden wir später — wenn die Spule hält.', tEn: 'Good. Then we talk later — if the coil holds.' }
        ]
      },
      {
        t: 'Zelenka-Protocol', tEn: 'Zelenka-Protocol', lines: [
          { s: 'Zelenka', sEn: 'Zelenka', t: 'Ich habe McKays Plan übernommen und verbessert.', tEn: 'I have taken over McKay\'s plan and improved it.' },
          { s: 'McKay', sEn: 'McKay', t: 'VERBESSERT?! Meinen Plan?! Zeig mir sofort, was du angefasst hast!', tEn: 'IMPROVED?! MY plan?! Show me exactly what you touched!' },
          { s: 'Zelenka', sEn: 'Zelenka', t: 'Nichts. Deshalb funktioniert es ja.', tEn: 'Nothing. That is why it works.' }
        ]
      },
      {
        t: 'Ein bekanntes Faktum (Fortsetzung)', tEn: 'A Known Fact (Continued)', lines: [
          { s: 'McKay', sEn: 'McKay', t: 'Gut, zugegeben: deine Spule ist cleverer als meine berechnete Variante.', tEn: 'Fine, admitted: your coil is cleverer than my calculated variant.' },
          { s: 'McKay', sEn: 'McKay', t: 'Sag es Carter nicht. Sie wird triumphieren und ich nie wieder den Rest hören.', tEn: 'Don\'t tell Carter. She will triumph and I will never hear the end.' },
          { s: 'Zelenka', sEn: 'Zelenka', t: 'Dein Geheimnis ist nicht sicher. Aber ich schweige. Heute.', tEn: 'Your secret is not safe. But I keep silent. Today.' }
        ]
      }
    ]
  },  {
    id: 'arc-beckett', charId: 'beckett', name: 'Dr. Carson Beckett',
    scenes: [
      {
        t: 'Grundsätze', tEn: 'Principles', lines: [
          { s: 'Beckett', sEn: 'Beckett', t: 'Ich behandle Menschen, keine Fälle. Verstehen Sie den Unterschied?', tEn: 'I treat people, not cases. Do you understand the difference?' },
          { s: 'Beckett', sEn: 'Beckett', t: 'Und nein: ich unterschreibe keine Studien, deren Ergebnisse ich nicht selbst gesehen habe.', tEn: 'And no: I sign no studies whose results I have not seen myself.' },
          { s: 'Beckett', sEn: 'Beckett', t: 'Jetzt geh raus, bevor ich dich selbst untersuche.', tEn: 'Now get out, before I examine you myself.' }
        ]
      },
      {
        t: 'Tretonin', tEn: 'Tretonin', lines: [
          { s: 'Beckett', sEn: 'Beckett', t: 'Die Substanz verlangsamt das Altern. Die Frage ist, was sie mit der Seele macht.', tEn: 'The substance slows aging. The question is what it does to the soul.' },
          { s: 'Beckett', sEn: 'Beckett', t: 'Ich gebe sie nur an Freiwillige. Und ich nehme die Freiwilligen ernst.', tEn: 'I give it only to volunteers. And I take the volunteers seriously.' },
          { s: 'Beckett', sEn: 'Beckett', t: 'McKay will sie „optimieren“. Nein.', tEn: 'McKay wants to “optimize” it. No.' }
        ]
      },
      {
        t: 'Das Mikroskop', tEn: 'The Microscope', lines: [
          { s: 'Beale', sEn: 'Beale', t: 'Doc, die Culturen vom Abydos-Flug zeigen etwas.', tEn: 'Doc, the cultures from the Abydos flight show something.' },
          { s: 'Beckett', sEn: 'Beckett', t: 'Zeig mir. Und Beale: danke, dass du immer genau hinschaust.', tEn: 'Show me. And Beale: thank you for always looking closely.' },
          { s: 'Beckett', sEn: 'Beckett', t: 'Zwei Proben, ein Muster. Morgen fliegen wir selbst.', tEn: 'Two samples, one pattern. Tomorrow we fly ourselves.' }
        ]
      }
    ]
  },
  {
    id: 'arc-wallace', charId: 'wallace', name: 'Eli Wallace',
    scenes: [
      {
        t: 'Terminal-Prinzipien', tEn: 'Terminal Principles', lines: [
          { s: 'Wallace', sEn: 'Wallace', t: 'Regel eins: neu starten. Regel zwei: fluchen. Regel drei: noch mal neu starten.', tEn: 'Rule one: restart. Rule two: swear. Rule three: restart again.' },
          { s: 'Wallace', sEn: 'Wallace', t: 'Regel vier: nie sagen, dass man es kann, wenn man es noch nicht kann.', tEn: 'Rule four: never say you can do it when you cannot yet.' },
          { s: 'Wallace', sEn: 'Wallace', t: 'Ich lerne das System, nicht um es zu ersetzen, sondern um es zu verstehen.', tEn: 'I am learning the system, not to replace it, but to understand it.' }
        ]
      },
      {
        t: 'Das brennende Ding', tEn: 'The Burning Thing', lines: [
          { s: 'Wallace', sEn: 'Wallace', t: 'Es hat wieder gebrannt. Kleines Feuer, großer Geruch, keine Verletzten.', tEn: 'It burned again. Small fire, big smell, no injuries.' },
          { s: 'Wallace', sEn: 'Wallace', t: 'Ich habe den Herd umgebaut, damit Feuer gar nicht mehr entstehen kann. Hoffentlich.', tEn: 'I rebuilt the stove so fire cannot start anymore. Hopefully.' },
          { s: 'Wallace', sEn: 'Wallace', t: 'Wenn es jetzt raucht, war es vorher schon.', tEn: 'If it smokes now, it already smoked before.' }
        ]
      },
      {
        t: 'Abkürzungen', tEn: 'Shortcuts', lines: [
          { s: 'Wallace', sEn: 'Wallace', t: 'Ich kenne jetzt jeden Terminal-Tunnel der Basis. Und die Abkürzungen durch die Lüftungsschächte.', tEn: 'I now know every terminal tunnel of the base. And the shortcuts through the ventilation shafts.' },
          { s: 'Wallace', sEn: 'Wallace', t: 'Carter hat gesagt, das sei „betriebsnotwendig“. Ich nehme das als Kompliment.', tEn: 'Carter said that is “operationally necessary”. I take it as a compliment.' },
          { s: 'Wallace', sEn: 'Wallace', t: 'Wenn ich eines Tages General bin, kriegen alle hier einen Kaffee-Automaten. Versprochen.', tEn: 'If I am ever a General, everyone here gets a coffee machine. Promised.' }
        ]
      }
    ]
  }
];

if (typeof module !== 'undefined' && module.exports) { module.exports = { VN_ARCS }; }
