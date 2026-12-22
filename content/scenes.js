'use strict';

/* =========================================================================
   SGC Command · content/scenes.js (v0.45 · 19 Canon Briefings & Scenes)
   Original 7 campaign missions preserved + 12 iconic SG-1 canon episodes
   synthesized & triaged by local 5-model eval + 2-Judge Jury (qwen4-fast
   [Candidate C] + Qwen4-35B-ISTA [Candidate A] + gemma4-e4b wit), verified
   against Stargate SG-1 TV canon. Bilingual DE + EN (text / textEn).
   ========================================================================= */

const MISSION_BRIEFINGS={
 '1-1':{
  objective:'Chulak · Kontakt herstellen und Teal’c aus der Gefangenschaft befreien.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Ein Aufklärungsteam hat auf Chulak eine Gruppe Gefangener entdeckt. Einer von ihnen kennt die Abläufe der Jaffa aus nächster Nähe.'},
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Das Gate-Signal ist stabil. Vor Ort sollten wir die Ruinen als Deckung nutzen und den Rückweg freihalten.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Verstanden. Wir holen die Gefangenen heraus und finden unterwegs heraus, wem wir trauen können.'}
  ]
 },
 '1-2':{
  objective:'Abydos · Friedlichen Erstkontakt herstellen und Vertrauen gewinnen.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Ein Dorf auf Abydos hat unser Aufklärungsteam entdeckt. Es gibt keinen Hinweis auf eine unmittelbare Bedrohung. Ihr Auftrag ist Kontakt, nicht Konfrontation.'},
   {speaker:'Daniel Jackson',role:'Archäologe · SG-1',portraitId:2,text:'Ihre Sprache und Bräuche ähneln denen anderer Siedlungen, aber wir sollten nichts voraussetzen. Ich bitte um die erste Audienz.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Waffen gesichert, Daniel spricht zuerst. Falls jemand fragt: Wir sind Reisende mit sehr ungewöhnlichem Gepäck.'}
  ]
 },
 '1-6':{
  objective:'Cheyenne Mountain (Ebene 28) · Mimic-Infiltratoren enttarnen und das SGC zurückerobern.',
  objectiveEn:'Cheyenne Mountain (Level 28) · Expose the Mimic infiltrators and retake the SGC.',
  lines:[
   {speaker:'General Hammond',role:'Kommandant · SGC',portraitId:12,text:'Infiltratoren mit Mimic-Tarnfeldern haben den Berg unterwandert. Sie sehen aus wie wir und klingen wie wir — Carter und Teal’c, holen Sie uns diese Basis zurück.',textEn:'Infiltrators using Mimic cloaking devices have breached the mountain. They look like us and sound like us — Carter and Teal’c, take back this base.'},
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Ihre Tarnfelder imitieren menschliche biometrische Signaturen, hinterlassen aber eine schwache Phasenverschiebung auf unseren Scannern.',textEn:'Their cloaking fields mimic human biometric signatures, but leave a faint phase distortion on our scanners.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Die Tarnung ist nur ein Werkzeug. Im Licht und im Gefecht verrät sich jede Täuschung.',textEn:'The disguise is merely a tool. In light and in combat, every deception betrays itself.'}
  ]
 },
 '1-7':{
  objective:'Cimmeria · Teal’c aus dem Labyrinth von Thors Hammer retten und den Unas stoppen.',
  objectiveEn:'Cimmeria · Rescue Teal’c from Thor’s Hammer labyrinth and stop the Unas.',
  lines:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Der Asgard-Obelisk schützt Cimmeria vor den Goa’uld — doch sein Transport-Labyrinth hat Teal’c erfasst. Gairwyn kennt den Weg zu den Hallen.',textEn:'The Asgard obelisk protects Cimmeria from the Goa’uld — yet its transport labyrinth has captured Teal’c. Gairwyn knows the way to the halls.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Ein uraltes Labyrinth voller Fallen, und natürlich steckt ausgerechnet Teal’c mitten drin. Los jetzt, holen wir ihn da raus.',textEn:'An ancient labyrinth full of traps, and of course Teal’c is right in the middle of it. Move out — let’s get him back.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Ich fürchte die Dunkelheit nicht, Colonel O’Neill. Selbst der Unas ist nur Fleisch.',textEn:'I do not fear the darkness, Colonel O’Neill. Even the Unas is merely flesh.'}
  ]
 },
 '1-8':{
  objective:'P3X-774 (Nox) · Die fliegende Fenri vor Apophis schützen und den Frieden der Nox achten.',
  objectiveEn:'P3X-774 (Nox) · Shield the flying Fenri from Apophis and honor the peace of the Nox.',
  lines:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Die Nox tarnen ganze Städte und lehnen jede Gewalt ab. Anteaus und Ohper mahnten uns: „Die Jungen gehorchen nicht immer.“',textEn:'The Nox cloak entire cities and reject all violence. Anteaus and Ohper warned us: "The young do not always obey."'},
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Apophis jagt die fliegende Fenri wegen ihrer Tarnfähigkeit. Unsere Sensoren zeigen Jaffa-Patrouillen am Waldrand.',textEn:'Apophis is hunting the flying Fenri for its cloaking ability. Our sensors show Jaffa patrols along the forest ridge.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Apophis schleicht also durch den Wald auf der Jagd nach unsichtbaren Fabelwesen. Schützen wir die Nox — und verderben ihm die Tour.',textEn:'So Apophis is creeping through the woods chasing invisible wildlife. Let’s protect the Nox and ruin his hunting trip.'}
  ]
 },
 '1-9':{
  objective:'Hanka (P8X-987) · Nirrtis Falle zerschlagen und Cassandra mit der Naquadah-Bombe retten.',
  objectiveEn:'Hanka (P8X-987) · Break Nirrti’s trap and save Cassandra from the naquadah bomb.',
  lines:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Dr. Janet Fraiser hat die Naquadah-Signatur in Cassandras Brust entdeckt. Nirrti hat das Mädchen als lebende Bombe für das SGC präpariert.',textEn:'Dr. Janet Fraiser detected the naquadah signature inside Cassandra’s chest. Nirrti rigged the girl as a living bomb aimed at the SGC.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Cassandra trägt einen fremden Tod in sich. Es ist kein Schicksal — es ist ein Werkzeug. Und Werkzeuge lassen sich zerlegen.',textEn:'Cassandra carries a foreign death within her. It is not fate — it is a tool. And tools can be dismantled.'},
   {speaker:'General Hammond',role:'Kommandant · SGC',portraitId:12,text:'Priorität eins ist das Leben dieses Kindes, SG-1. Sichern Sie die Forschungsdaten auf Hanka und bringen Sie Cassandra heil zurück.',textEn:'Priority one is that child’s life, SG-1. Secure the research data on Hanka and bring Cassandra home safe.'}
  ]
 },
 '1-10':{
  objective:'Edora · Im Feuerregen durchhalten, bis Carters Partikelstrahl das verschüttete Gate freilegt.',
  objectiveEn:'Edora · Hold out under the fire rain until Carter’s particle beam frees the buried gate.',
  lines:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Der Meteoritensturm hat das Stargate von Edora unter geschmolzenem Gestein begraben. Ich schicke einen Partikelstrahl durch das Wurmloch, um eine Höhle freizubrennen.',textEn:'The meteor shower buried Edora’s Stargate beneath molten rock. I am firing a particle beam through the wormhole to carve out a cavern.'},
   {speaker:'General Hammond',role:'Kommandant · SGC',portraitId:12,text:'Sie haben grünes Licht, Major. Holen Sie Colonel O’Neill nach Hause — egal wie dick diese Gesteinsschicht ist.',textEn:'You have a go, Major. Bring Colonel O’Neill home — no matter how thick that rock layer is.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Ein Feuerregen auf Edora? Ich hoffe bloß, die Versicherung der Air Force deckt Meteoritenschäden ab.',textEn:'A firestorm on Edora? I just hope Air Force insurance covers meteorite damage.'}
  ]
 },
 '2-2':{
  objective:'Serenno · Friedlichen Kontakt mit der Alpha-Gemeinschaft herstellen.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Die Bewohner der Alpha-Kolonie haben unser Team bemerkt. Es gibt keine feindlichen Signaturen. Hören Sie sich ihre Anliegen an und bieten Sie Zusammenarbeit an.'},
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Die Kolonie betreibt ein eigenes Labor. Ein Austausch könnte beiden Seiten helfen, aber die Entscheidung liegt bei ihnen.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Wir lassen die Waffen gesichert und die Erwartungen niedrig. Ein guter Anfang wäre, nicht gleich etwas kaputtzumachen.'}
  ]
 },
 '2-6':{
  objective:'P5C-353 · Khepras Kommandozentrum ausschalten.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Unsere Quellen melden, dass Khepra die umliegenden Siedlungen unter seine Kontrolle gebracht hat. Wir beenden die Überwachung und sichern die Anlage.'},
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Die Energiequelle ist ungewöhnlich stark. Sobald wir in Reichweite sind, kann ich den Kontrollknoten lokalisieren.'}
  ]
 },
 '2-8':{
  objective:'Tollana · Narims Warnung folgen und die Phasenbomben der Kuria vor dem Einsatz stoppen.',
  objectiveEn:'Tollana · Follow Narim’s warning and neutralize the Curia’s phase bombs before launch.',
  lines:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Narim hat uns heimlich kontaktiert: Nach Anubis’ Durchbruch gegen die Ionenkanonen baut die Kuria unter Zwang Phasenbomben gegen die Erde.',textEn:'Narim contacted us in secret: after Anubis breached the ion cannons, the Curia is being forced to build phase bombs targeting Earth.'},
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Diese Waffen durchdringen feste Materie einschließlich unserer Iris. Wir müssen die Produktionsanlage sabotieren, bevor Tanith sie abholt.',textEn:'Those weapons pass straight through solid matter — including our iris. We must sabotage the facility before Tanith collects them.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Anubis missbraucht die Furcht der Tollaner. Wir werden nicht zulassen, dass diese Welt ihr Gewissen verliert.',textEn:'Anubis exploits the fear of the Tollan. We will not allow this world to lose its conscience.'}
  ]
 },
 '2-9':{
  objective:'Vorash · Die Tok’ra-Kristalltunnel evakuieren und Apophis’ Flotte in einer Supernova vernichten.',
  objectiveEn:'Vorash · Evacuate the Tok’ra crystal tunnels and destroy Apophis’ fleet in a supernova.',
  lines:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Dad — also General Jacob Carter und Selmak — evakuieren die Tok’ra-Basis. Unser Plan gegen Apophis’ Flotte: ein Stargate mit Schwarzem Loch in Vorashs Sonne schießen.',textEn:'Dad — General Jacob Carter and Selmak — are evacuating the Tok’ra base. Our plan against Apophis’ fleet: launch a Stargate linked to a black hole into Vorash’s sun.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Wir jagen eine ganze Sonne in die Luft, um Apophis’ Flotte zu grillen. Ein bisschen übertrieben für einen Dienstag, aber ich mag die Kühnheit.',textEn:'We’re blowing up an entire sun to roast Apophis’ fleet. A bit much for a Tuesday, but I respect the audacity.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Die Supernova wird Apophis’ Hochmut ein Ende setzen. Haltet die Kristalltunnel bis zum letzten Schiff.',textEn:'The supernova will end Apophis’ arrogance. Hold the crystal tunnels until the final ship departs.'}
  ]
 },
 '3-5':{
  objective:'Apophis’ Flaggschiff · Das Kommandozentrum erreichen und den Angriff stoppen.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Das feindliche Schiff steuert auf besiedeltes Gebiet zu. Ihr Auftrag ist, seine Führung zu unterbrechen und den Weg für eine Evakuierung zu öffnen.'},
   {speaker:'Teal’c',role:'Krieger · SG-1',portraitId:3,text:'Die Wachen werden den Zugang verteidigen. Haltet zusammen; ein einzelner Vorstoß wird sie nicht aufhalten.'}
  ]
 },
 '3-9':{
  objective:'Kheb · Den Tempel im Nebeltal vor Apophis’ Jaffa schützen und Oma Desala begegnen.',
  objectiveEn:'Kheb · Shield the mist-valley temple from Apophis’ Jaffa and meet Oma Desala.',
  lines:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Im Nebeltal von Kheb wacht Oma Desala über das Harsesis-Kind. Sie lehrt: „Wenn du sofort erkennst, dass das Kerzenlicht Feuer ist, dann wurde die Mahlzeit schon vor langer Zeit gekocht.“',textEn:'In the mist valley of Kheb, Oma Desala watches over the Harcesis child. She teaches: "If you immediately know the candlelight is fire, then the meal was cooked a long time ago."'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Das Kind trägt das gesamte Wissen der Goa’uld. Es darf niemals in Apophis’ Hände fallen.',textEn:'The child carries the genetic memory of the Goa’uld. It must never fall into Apophis’ hands.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Nebel, Mönche, Rätsel und ein Systemlord im Anflug. Daniel, übersetz einfach, wann wir schießen dürfen.',textEn:'Mist, monks, riddles, and a System Lord inbound. Daniel, just translate when we’re allowed to shoot.'}
  ]
 },
 '4-5':{
  objective:'Nexus · Die Replikator-Königin aufspüren und ihren Schwarm stoppen.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Die Ausbreitung hat die Außenposten erreicht. Wir brauchen eine sichere Route zur Quelle, bevor weitere Einheiten verloren gehen.'},
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Der Schwarm reagiert auf Energie. Begrenzte Feuerstöße und Deckung geben uns die beste Chance, nahe genug heranzukommen.'}
  ]
 },
 '5-6':{
  objective:'Erde · Das SGC erreichen und den letzten Angriff abwehren.',
  lines:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'Das Gate ist wieder offen, aber die Verteidigung hält nicht lange. Bringt das Team nach Hause und schützt den Gateraum.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Letzter Einsatz. Keine Abkürzungen, keine Alleingänge. Wir gehen gemeinsam rein und gemeinsam wieder raus.'}
  ]
 },
 '5-7':{
  objective:'Kallana (P3Y-229) · Das Ori-Supergate mit Kvasirs Hilfe vor der Aktivierung sabotieren.',
  objectiveEn:'Kallana (P3Y-229) · Sabotage the Ori Supergate with Kvasir’s help before activation.',
  lines:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Die Ori lassen den gesamten Planeten Kallana zu einem Schwarzen Loch kollabieren, um ihr Supergate zu speisen. Kvasir und ich haben nur ein winziges Zeitfenster für den Anwahl-Kristall.',textEn:'The Ori are collapsing the entire planet Kallana into a black hole to power their Supergate. Kvasir and I have a razor-thin window to swap the dialing crystal.'},
   {speaker:'General Hammond',role:'Kommandant · SGC',portraitId:12,text:'Colonel Carter, Sie haben einmal eine Sonne gesprengt — heute reicht es mir, wenn dieses Supergate dunkel bleibt.',textEn:'Colonel Carter, you blew up a sun once — today I’ll settle for keeping this Supergate dark.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Die Ori halten sich für unantastbare Götter. Wir werden ihnen beweisen, dass falsche Götter fallen.',textEn:'The Ori believe themselves untouchable gods. We shall prove to them that false gods fall.'}
  ]
 },
 '5-8':{
  objective:'Dakara · Den heiligen Berg halten, bis Carter & Selmak die Superwaffe gegen die Replikatoren zünden.',
  objectiveEn:'Dakara · Hold the sacred mountain until Carter & Selmak fire the superweapon against the Replicators.',
  lines:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Die Antiker-Maschine im Berg von Dakara kann alle Replikatoren der Galaxis zugleich auflösen. Jacob und ich kalibrieren die Subraum-Frequenz — doch Ba’al spielt sein eigenes Spiel.',textEn:'The Ancient device inside Mount Dakara can disintegrate every Replicator in the galaxy at once. Jacob and I are calibrating the subspace wave — though Ba’al is playing his own game.'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Dakara ist die Geburtsstätte der Freien Jaffa. Weder die Replikatoren noch Ba’als Intrigen werden diesen Berg brechen.',textEn:'Dakara is the birthplace of the Free Jaffa. Neither the Replicators nor Ba’al’s schemes shall break this mountain.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Replikatoren vor der Tür, Ba’al an der Strippe und eine galaktische Superwaffe im Rücken. Endlich mal ein ganz normaler Arbeitstag.',textEn:'Replicators at the door, Ba’al on the line, and a galactic superweapon behind us. Finally, a normal workday.'}
  ]
 },
 '5-9':{
  objective:'Camelot · Den holografischen Schwarzen Ritter besiegen und den Sangraal in Merlins Bibliothek finden.',
  objectiveEn:'Camelot · Defeat the holographic Black Knight and locate the Sangraal in Merlin’s library.',
  lines:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Der Historiker Antonius hat uns zu Merlins versiegelter Bibliothek geführt. Hier ruhen die Hinweise auf den Sangraal — die einzige Waffe gegen die aufgestiegenen Ori.',textEn:'The historian Antonius guided us to Merlin’s sealed library. Inside lie the clues to the Sangraal — the only weapon capable of stopping the ascended Ori.'},
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Merlins Sicherheitssystem projiziert einen holografischen Schwarzen Ritter mit echter kinetischer Energie. Wir müssen das Feld brechen, um die Kammer zu betreten.',textEn:'Merlin’s security projects a holographic Black Knight with lethal kinetic force. We must break its emitter to enter the chamber.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Ein Ritter aus Licht in Camelot. Passt auf, Leute — schnappen wir uns den Heiligen Gral und machen uns vom Acker.',textEn:'A knight made of light in Camelot. Stay sharp, people — grab the Holy Grail and get back to the gate.'}
  ]
 },
 '5-10':{
  objective:'Proclarush Taonas · Das intakte ZPM unter der Lavakuppel für den Antiker-Stuhl in der Antarktis bergen.',
  objectiveEn:'Proclarush Taonas · Recover the intact ZPM beneath the lava dome for the Antarctic Ancient chair.',
  lines:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Unter der erstarrten Lavakuppel dieses ältesten Antiker-Außenpostens pulsiert ein intaktes Nullpunktmodul. Es ist unsere letzte Energiequelle für die Verteidigungsplattform in der Antarktis.',textEn:'Beneath the solidified lava dome of this oldest Ancient outpost pulses an intact Zero Point Module. It is our last power source for the Antarctic defense chair.'},
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Die Antiker verließen Taonas, als der Vulkan den Himmel verdunkelte — ihr Energieschild hält den Magmastrom bis heute zurück.',textEn:'The Ancients abandoned Taonas when the volcano darkened the sky — their shield still holds back the molten rock to this day.'},
   {speaker:'General Hammond',role:'Kommandant · SGC',portraitId:12,text:'Die Verteidigung der Erde hängt an diesem Kristall, SG-1. Bringen Sie das ZPM nach Hause — koste es, was es wolle.',textEn:'The defense of Earth rests on that crystal, SG-1. Bring that ZPM home — whatever it takes.'}
  ]
 }
};

const MISSION_SCENES={
 '1-1':{
  arrival:[
   {speaker:'Daniel Jackson',role:'Archäologe · SG-1',portraitId:2,text:'Diese Markierungen erzählen von Familien, nicht von Armeen. Wenn Teal’c uns helfen will, sollten wir zuerst die Gefangenen finden.'},
   {speaker:'Teal’c',role:'Gefangener Jaffa',portraitId:3,text:'Ihr seid weit von eurer Welt entfernt. Zeigt mir, dass ihr gekommen seid, um Menschen zu retten.'}
  ],
  firstKill:[
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Wache ausgeschaltet. Die Patrouille wird den Ausfall bemerken – wir sollten den Weg zu den Zellen sichern.'}
  ]
 },
 '1-2':{
  arrival:[
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Keine bewaffneten Signaturen in Reichweite. Das ist wohl zum ersten Mal heute eine gute Nachricht.'}
  ],
  contact:[
   {speaker:'Daniel Jackson',role:'Archäologe · SG-1',portraitId:2,text:'Wir kommen in Frieden und möchten verstehen, wer hier lebt. Das Sternentor verbindet unsere Welten, aber wir entscheiden selbst, was diese Verbindung bedeutet.'},
   {speaker:'Siedlungssprecher',role:'Stimme des Dorfes',portraitId:4,text:'Ihr seid durch den alten Ring gekommen und habt eure Waffen gesenkt. Setzt euch zu uns. Wir werden einander zuhören, bevor wir über Fremde urteilen.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Abgemacht. Wir teilen Informationen, keine Überraschungen. Daniel, ich glaube, das zählt als guter erster Tag.'}
  ]
 },
 '1-6':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Das interne Funknetz ist totenstill. Die Mimic-Signatur kommt direkt aus der Torraum-Ebene.',textEn:'Internal comms are dead silent. The Mimic signature is coming straight from the gateroom level.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Wunderbar — gefangen im eigenen Berg voller Doppelgänger. Vertraut niemandem, der zu freundlich grüßt.',textEn:'Wonderful — trapped in our own mountain full of doppelgängers. Trust nobody who smiles too nicely.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Das Mimic-Feld bricht zusammen. Der erste Eindringling ist enttarnt und gefallen.',textEn:'The Mimic field is collapsing. The first infiltrator is exposed and defeated.'}
  ]
 },
 '1-7':{
  arrival:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Diese Runen sind Asgard — älter als jede Inschrift, die wir bisher entschlüsselt haben.',textEn:'These runes are Asgard — older than any inscription we have deciphered so far.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Ich habe das Gefühl, wir sind in einem sehr teuren, schlecht beleuchteten Museum gelandet. Augen auf.',textEn:'I have a feeling we landed in a very expensive, poorly lit museum. Eyes open.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Der Unas ist niedergestreckt. Der Weg aus Thors Labyrinth liegt offen.',textEn:'The Unas has been struck down. The path out of Thor’s labyrinth stands open.'}
  ]
 },
 '1-8':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Unglaubliche Phasenverschiebung — eine ganze schwebende Stadt hat sich gerade vor unseren Augen in Nebel aufgelöst.',textEn:'Incredible phase shift — an entire floating city just vanished into mist right before our eyes.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Geisterstädte, unsichtbare Vögel und Apophis im Gebüsch. Bleibt in Deckung, Leute.',textEn:'Ghost cities, invisible birds, and Apophis in the bushes. Stay in cover, people.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Apophis’ Späher ist gefallen. Doch die Nox trauern um jedes vergossene Blut.',textEn:'Apophis’ scout has fallen. Yet the Nox mourn every drop of blood spilled.'}
  ]
 },
 '1-9':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Die Naquadah-Reaktion beschleunigt sich. Jeder Herzschlag bringt uns näher an die kritische Masse.',textEn:'The naquadah reaction is accelerating. Every heartbeat brings us closer to critical mass.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Dann lassen wir Nirrtis Uhr nicht ablaufen. Dr. Fraiser zählt auf uns — vorrücken!',textEn:'Then we don’t let Nirrti’s clock run out. Dr. Fraiser is counting on us — move up!'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Nirrtis Wachen sind zerschlagen. Der Weg zum Labor und zu Cassandras Rettung ist frei.',textEn:'Nirrti’s guards are broken. The path to the lab and Cassandra’s rescue is clear.'}
  ]
 },
 '1-10':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Der Partikelstrahl frisst sich durch den Basalt — haltet den Kessel frei, bis der Ereignishorizont steht!',textEn:'The particle beam is cutting through the basalt — keep the crater clear until the event horizon stabilizes!'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Unter einem Berg aus glühendem Gestein stehen und auf Astrophysik hoffen. Mein Lieblingssport.',textEn:'Standing under a mountain of glowing rock and hoping astrophysics works. My favorite sport.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Die Gegner weichen im Feuerregen zurück. Der Korridor zum Stargate öffnet sich.',textEn:'The hostiles retreat under the fire rain. The corridor to the Stargate is opening.'}
  ]
 },
 '2-2':{
  arrival:[
   {speaker:'Daniel Jackson',role:'Archäologe · SG-1',portraitId:2,text:'Die Kolonie hat sich ihren Alltag selbst aufgebaut. Wir sollten erklären, woher wir kommen, und fragen, was sie brauchen.'}
  ],
  contact:[
   {speaker:'Daniel Jackson',role:'Archäologe · SG-1',portraitId:2,text:'Wir reisen durch das Tor und suchen keine Herrschaft über andere Welten. Wenn ihr möchtet, können wir Wissen und Hilfe anbieten, ohne euch etwas vorzuschreiben.'},
   {speaker:'Koloniegesandte',role:'Vertretung der Alpha-Gemeinschaft',portraitId:13,text:'Wir werden selbst entscheiden, wie viel wir teilen. Dass ihr zuerst gefragt habt, ist ein guter Anfang. Lasst uns weiterreden.'},
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Einverstanden. Wir stellen unsere Forschung offen vor und halten uns an die Regeln der Kolonie.'}
  ]
 },
 '2-6':{
  arrival:[
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Ich messe mehrere Energiequellen. Eine davon passt zu einem zentralen Steuersystem – wir müssen näher heran.'}
  ],
  firstKill:[
   {speaker:'Jack O’Neill',role:'Teamführung · SG-1',portraitId:0,text:'Der Alarm ist jetzt sicher unterwegs. Wir bleiben in Bewegung und geben ihnen keine Zeit, sich neu zu formieren.'}
  ]
 },
 '2-8':{
  arrival:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Tollanas Ionenkanonen schweigen. Anubis’ Schatten liegt bereits über den Kristalltürmen.',textEn:'Tollana’s ion cannons stand silent. Anubis’ shadow already falls across the crystal towers.'},
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Narim hat alles riskiert, um uns zu warnen. Sichern wir die Phasenbomben, bevor sie scharfgeschaltet werden.',textEn:'Narim risked everything to warn us. Let’s secure the phase bombs before they are armed.'}
  ],
  firstKill:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Erste Sicherungseinheit ausgeschaltet — ich habe die Resonanzfrequenz der Phasenbomben im Visier.',textEn:'First guard unit down — I have a lock on the phase bombs’ resonance frequency.'}
  ]
 },
 '2-9':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Die Tok’ra-Kristalltunnel beben bereits unter dem Orbitalbeschuss. Jacob hält die Brücke zum Frachtschiff offen!',textEn:'The Tok’ra crystal tunnels are already shaking under orbital fire. Jacob is holding the bridge to the cargo ship!'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Also gut: Basis räumen, Tor in die Sonne schießen, vor der Supernova abhauen. Kinderleicht.',textEn:'Alright: clear the base, toss a Stargate into the sun, outrun a supernova. Piece of cake.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Apophis’ Vorhut ist zerschlagen. Haltet die Stellung, bis die letzte Tok’ra-Kapsel startet.',textEn:'Apophis’ vanguard is broken. Hold the line until the last Tok’ra pod launches.'}
  ]
 },
 '3-5':{
  arrival:[
   {speaker:'Teal’c',role:'Krieger · SG-1',portraitId:3,text:'Ich kenne diese Formation. Die Wachen werden den Korridor nicht verlassen. Wir müssen sie aus ihrer Position zwingen.'}
  ],
  firstKill:[
   {speaker:'Daniel Jackson',role:'Archäologe · SG-1',portraitId:2,text:'Die Anzeigen zeigen eine Kursänderung. Wenn wir das Kommando unterbrechen, können die Bewohner entkommen.'}
  ]
 },
 '3-9':{
  arrival:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Das Nebeltal von Kheb… die Luft knistert vor reiner Energie. Oma Desala beobachtet uns bereits.',textEn:'The mist valley of Kheb… the air crackles with pure energy. Oma Desala is already watching us.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Hoffentlich sind die aufgestiegenen Wesen heute auf unserer Seite. Ich hab nur begrenzt Munition für Geister.',textEn:'Hopefully the ascended beings are on our side today. I’ve got limited ammo for ghosts.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Der erste Jaffa-Stoßtrupp ist gebrochen. Der Tempel von Kheb bleibt unberührt.',textEn:'The first Jaffa strike squad is broken. The Temple of Kheb remains untouched.'}
  ]
 },
 '4-5':{
  arrival:[
   {speaker:'Samantha Carter',role:'Wissenschaftliche Offizierin',portraitId:1,text:'Der Schwarm verdichtet sich hinter den Mauern. Die Königin dürfte im Zentrum sein; offene Flächen sollten wir vermeiden.'}
  ],
  firstKill:[
   {speaker:'Jack O’Neill',role:'Teamführung · SG-1',portraitId:0,text:'Ziel bestätigt. Deckung halten und zusammenbleiben – wir arbeiten uns Stück für Stück vor.'}
  ]
 },
 '5-6':{
  arrival:[
   {speaker:'General Hammond',role:'Einsatzleitung · SGC',portraitId:12,text:'SG-1, wir haben euch. Der Gateraum ist noch nicht sicher. Bringt die Eindringlinge zum Rückzug und haltet die Verbindung offen.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Krieger · SG-1',portraitId:3,text:'Der Druck lässt nach. Sichert den Raum, damit das Personal des SGC zurückkehren kann.'}
  ]
 },
 '5-7':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Das Supergate zieht massive Gravitationsenergie aus dem kollabierenden Planeten. Kvasir ist bereit für die Kristall-Umleitung!',textEn:'The Supergate is drawing massive gravitational energy from the collapsing planet. Kvasir is standing by for the crystal bypass!'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Ein gigantischer Sternenring, ein Schwarzes Loch und fanatische Ori-Krieger. Ich wette, die haben nicht mal anständigen Kaffee.',textEn:'A giant space ring, a black hole, and fanatic Ori soldiers. I bet they don’t even have decent coffee.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Die Ori-Wächter fallen. Sabotiert die Anwahl, bevor sich der Horizont öffnet!',textEn:'The Ori guards are falling. Sabotage the dialing sequence before the horizon opens!'}
  ]
 },
 '5-8':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Die Antiker-Konsole in Dakara reagiert auf Jacobs Selmak-Kalibrierung. Haltet den Tempel-Eingang um jeden Preis!',textEn:'The Ancient console in Dakara is responding to Jacob’s Selmak calibration. Hold the temple entrance at all costs!'},
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Heute wird Dakara nicht nur gegen die Replikatoren verteidigt — heute wird die Freiheit der Jaffa besiegelt.',textEn:'Today Dakara is defended not only against the Replicators — today the freedom of the Jaffa is sealed.'}
  ],
  firstKill:[
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Erste Welle Metallkäfer zu Schrott verarbeitet! Carter, wie weit ist unsere Wunderwaffe?',textEn:'First wave of metal bugs turned to scrap! Carter, how close is our wonder weapon?'}
  ]
 },
 '5-9':{
  arrival:[
   {speaker:'Daniel Jackson',role:'Archäologie & Diplomatie · SG-1',portraitId:2,text:'Merlins Bibliothek… jeder Band hier spiegelt Jahrtausende galaktischer Geschichte — und das Geheimnis des Sangraal.',textEn:'Merlin’s library… every volume here mirrors millennia of galactic history — and the secret of the Sangraal.'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Ein Schwarzer Ritter, der aussieht, als hätte er all meine schlechten Witze gehört. Teal’c, darfst du dich vorstellen?',textEn:'A Black Knight who looks like he’s heard all my bad jokes. Teal’c, care to introduce yourself?'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Der holografische Wächter ist gefallen. Der Zugang zu Merlins Sangraal-Archiv ist offen.',textEn:'The holographic guardian has fallen. Access to Merlin’s Sangraal archive is open.'}
  ]
 },
 '5-10':{
  arrival:[
   {speaker:'Samantha Carter',role:'Astrophysik & Technik · SG-1',portraitId:1,text:'Die Lavakuppel hält — und direkt vor uns pulsiert das ZPM in der Antiker-Konsole!',textEn:'The lava dome is holding — and right ahead of us the ZPM is pulsing in the Ancient console!'},
   {speaker:"Jack O'Neill",role:'Teamführung · SG-1',portraitId:0,text:'Antiker-Hochtechnologie unter hundert Tonnen Magma. Hoffentlich funktioniert sie ohne Bedienungsanleitung.',textEn:'Ancient high tech under a hundred tons of magma. Hopefully it works without an owner’s manual.'}
  ],
  firstKill:[
   {speaker:'Teal’c',role:'Jaffa-Krieger · SG-1',portraitId:3,text:'Die Verteidiger der Kuppel sind bezwungen. Sichert das ZPM für die Verteidigung der Erde.',textEn:'The dome’s defenders are vanquished. Secure the ZPM for the defense of Earth.'}
  ]
 }
};
