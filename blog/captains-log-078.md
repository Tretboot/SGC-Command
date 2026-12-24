# Captain's Log 077 — VN-Stage & Tech-Dossiers (v0.61)

*December 2026 · Stargate Command, Cheyenne Mountain*

The mountain grew a theatre and an archive. Room scenes now render as
**visual-novel stages** — an SGC corridor or the gateroom painted in canvas
gradients, a speaker portrait in a framed box on the left, dialogue in a
letterboxed bar at the bottom. VN arcs and mission briefings ride the same
stage, and every NPC portrait comes from the procedural `drawFace` pipeline,
so the crew finally has faces that match their roster sprites.

Behind the research button sits a **tech dossier system**: thirteen branches
of field manuals — staff weapons, rail weapons, Beag experiment, time
dilation, Asgard beaming, ZPM, drone tech, Replicators, X-301/X-302, Al'kesh,
Ha'tak, SDC and the Daedalus class — written in-universe by Carter, Siler,
McKay or Fraiser, with principle, expectation, field use and a marginal note.
Open the dossier from the research panel and the game finally explains *why*
the laser goes bang.

Ship palettes were sampled from the reference images with a tiny PowerShell
pixel-histogram tool and fed back into `SHIP_COLOR_FIX`: the fleet now wears
desert bronze and grey-green instead of toy-store colours.

And yes — the Xenonauts are gone from every screen, save and document. Some
neighbours you simply do not acknowledge.

— *Major K. Davis, SGC Command*

---

# Captain's Log 078 — Cine-Direktor: Bullet-Time & Intermezzi (v0.61)

*December 2026 · Stargate Command, Cheyenne Mountain*

Wing Commander never had FMV budgets, so it told the story between the
manoeuvres. This slice does the same: **the gate arrival now opens like an
episode** — a banner with the planet name and a one-line field note
("Sand, tombs and a sun that forgets nothing"), a radio quip from the
squad, and a slow push-in as the team steps through.

**Key moments get the director.** First blood, a downed teammate, victory,
extraction: the camera punches in bullet-time style, letterbox bars slide in,
and a verified series quote captions the frame. In space combat a confirmed
kill drops the simulation into 0.35× slow motion with letterboxing — the
Wing Commander "check six" feeling, for free, no FMV required.

**Observation post.** Flagged missions (The Network, Gardens of the Pharaoh,
B-612) now open with a vignette: prone on the ridge, telescope across the
valley, four hostile signatures glinting in the dust. Observe first and the
team logs intel (+10 % hit chance this mission); rush in and nobody judges
you. It is one canvas drawing and one choice — but it changes how the
mission feels before a single die rolls.

**Command decisions.** Between operations the commander now faces eight
intermezzi — the Tok'ra relay, leave or extra shift, an NTEC audit, an alien
artifact, a downed pilot, a Lucian offer, tretonin rationing, a press day.
Every choice moves resources or morale and lands in the log, so the base
loop has conversations, not just menus.

The roadmap's v0.61 todo list was revised accordingly: emoji-to-art coverage,
the weekly dossier loop, ship-shape verification against the reference
images, and outpost P2–P4 are next.

— *Major K. Davis, SGC Command*