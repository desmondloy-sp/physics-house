/* Room 5: Work, Energy & Power (notes Chapter 5). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;

  // Staircase + landing (stair race). Local coordinates of the room frame.
  const ST = { x0: -5.0, x1: -3.4, z0: 8, z1: 13, rise: 3.0, n: 15 };
  const PL = { x0: -5.4, x1: -3.0, z0: 13, z1: 16.2 };
  const PAD = { x0: ST.x0, x1: ST.x1, z0: 6.9, z1: 7.9 };
  const stepRun = (ST.z1 - ST.z0) / ST.n;
  const onStairs = (x, z) => x >= ST.x0 && x <= ST.x1 && z >= ST.z0 && z < ST.z1;
  const onLanding = (x, z) => x >= PL.x0 && x <= PL.x1 && z >= PL.z0 && z <= PL.z1;
  const floorY = (x, z) => {
    if (onStairs(x, z)) return Math.min(ST.rise, (Math.floor((z - ST.z0) / stepRun) + 1) * (ST.rise / ST.n));
    if (onLanding(x, z)) return ST.rise;
    return 0;
  };

  PW.registerRoom({
    index: 4,
    title: "Work, Energy & Power",
    short: "Energy",
    color: "#f9c80e",
    summary: ["Work = force × distance moved", "KE and GPE swap; total energy is conserved", "Power = how fast, efficiency = how well"],
    // Real stair climbing is much slower than walking on the flat.
    speedScale: (x, z) => (onStairs(x, z) ? 0.35 : 1),
    floorHeight: floorY,
    // Quests: each is one of this room's challenges plus a question from Tutorial 5 (answers from its
    // key, checked against the colleague's worked solutions). Not used, because a station shows them:
    // Example 5 (the crane's own challenge; its sliders start on it) and C3 (crane sliders 50 kg,
    // 3.0 m, 2 s, 60% print 1250 W). A1(b) can be checked at the crate by setting it up (30° to the
    // floor); B1 (10 m) and C2 (12 m) are past the coaster's and the crane's slider ranges. Order
    // follows the notes' topics (5.1 work, 5.2 energy, 5.3 power, 5.4 efficiency); the crane is the
    // room trial. Jody also looks after Room 10.
    quest: {
      giver: { who: "jody", name: "Jody", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Jody. This room is Chapter 5: work, energy and power.",
        "There are four quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the motor crane, is the room trial.",
      ],
      again: "Welcome back to the energy room.",
      outro: "That's every quest in the energy room. Work, energy, power and efficiency: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch5-work", "ch5-coaster", "ch5-stairs", "ch5-crane"],
      // Explorer (unlocks when every quest here is done): a force at right angles to the motion does no work
      explorer: {
        station: "ch5-work",
        title: "Hard pulling, zero work",
        task: "Pull the crate with a force of at least <b>50 N</b>, over any distance, yet do <b>zero work</b>. Press <b>Pull</b> to prove it.",
        hint: "W = F cos θ × d. Which rope angle makes cos θ = 0?",
        done: "At θ = 90° the force is at right angles to the motion. cos 90° = 0, so W = 0 J however hard you pull, just like Tutorial A1(d).",
        check(st) {
          const w = st.debug.s.lastW;
          return !!w && w.th === 90 && w.F >= 50 && w.d > 0 && Math.abs(w.W) < 1e-6;
        },
      },
      questions: {
        "ch5-work": {
          when: "before",
          type: "num",
          source: "Tutorial 5, A1(b)",
          prompt: "A <b>20 N</b> force pulls a box <b>5 m</b> along the floor. The force acts at <b>60° to the vertical</b>. Find the <b>work done</b> by the force. (You can check your answer at the crate: set F, d and the rope angle above the floor.)",
          answer: 86.6,
          units: "J",
          hint: "Only the part of the force along the motion does work. The 60° is measured from the vertical, not from the floor.",
          hint2: "The angle between the force and the floor is 90° − 60° = 30°. W = F d cos 30°.",
          mistakes: [
            { answer: 50, feedback: "That uses cos 60°. The 60° is measured from the vertical, so the angle between the force and the motion is 30°." },
            { answer: 100, feedback: "That is the whole 20 N times 5 m. Only the part of the force along the floor does work." },
            { answer: 17.3, feedback: "17.3 N is the part of the force along the floor. Multiply it by the 5 m moved." },
            { answer: 10, feedback: "That is 20 × cos 60°, a force, with the angle from the vertical. Use the angle to the floor, 30°, and multiply by the 5 m." },
            { answer: 0, feedback: "A force does no work only when it is at right angles to the motion. This one is at 30° to the floor." },
          ],
          explain: "Only the part of the force along the motion does work. The force is at 60° to the vertical, so it is at 90° − 60° = 30° to the floor. W = F d cos θ = 20 × 5 × cos 30° = 86.6 J. (The worked solution writes the same part as 20 sin 60°.)",
        },
        "ch5-coaster": {
          when: "after",
          type: "num",
          source: "Tutorial 5, B1(b)",
          prompt: "A mass of <b>0.50 kg</b> falls from a height of <b>10 m</b> above the ground. Ignoring air resistance, find its <b>speed</b> as it falls past a height of <b>4 m</b> above the ground.",
          answer: 10.95,
          answerText: "11.0",
          units: "m s⁻¹",
          hint: "Energy is conserved: the GPE it loses falling from 10 m to 4 m becomes KE.",
          hint2: "GPE lost = 0.50 × 10 × (10 − 4) = 30 J. Then ½ × 0.50 × v² = 30.",
          mistakes: [
            { answer: 14.1, feedback: "14.1 m s⁻¹ is its speed just before it hits the ground. At 4 m it has fallen only 6 m." },
            { answer: 8.94, feedback: "That uses the 4 m height. The mass has fallen 10 − 4 = 6 m, and that drop gives it its KE." },
            { answer: 120, feedback: "120 is v². Take the square root." },
            { answer: 30, feedback: "30 J is its kinetic energy at 4 m. Now find the speed from KE = ½mv²." },
            { answer: 20, feedback: "20 J is its GPE at 4 m. The KE is the GPE it has lost: 50 − 20 = 30 J." },
            { answer: 7.75, feedback: "You left out the ½ in KE = ½mv²: v² = 2 × 30 ÷ 0.50 = 120." },
          ],
          explain: "Energy is conserved. At 10 m the GPE is 0.50 × 10 × 10 = 50 J and the KE is 0. At 4 m the GPE is 0.50 × 10 × 4 = 20 J, so the KE is 50 − 20 = 30 J. ½ × 0.50 × v² = 30, so v² = 120 and v = 11.0 m s⁻¹ (11 m s⁻¹ in the key).",
        },
        "ch5-stairs": {
          when: "after",
          type: "num",
          source: "Tutorial 5, A3(b)",
          prompt: "A boy of mass <b>60 kg</b> runs up a flight of stairs from A to B: <b>3 steps</b>, each <b>15 cm</b> high and <b>30 cm</b> deep. Find the <b>work done</b> by the boy.",
          answer: 270,
          units: "J",
          hint: "He works only against his weight, which acts straight down. Only the vertical height he climbs counts.",
          hint2: "Height climbed = 3 × 15 cm = 0.45 m. Work = weight × height, and his weight is 60 × 10 = 600 N.",
          mistakes: [
            { answer: 540, feedback: "That uses the 30 cm depth of each step (0.90 m). Only the vertical height counts: 3 × 15 cm." },
            { answer: 810, feedback: "Only the vertical height counts, not the 30 cm depths: 0.45 m, not 1.35 m." },
            { answer: 604, feedback: "That uses the slanting distance along the stairs. Only the vertical height counts: 0.45 m." },
            { answer: 90, feedback: "That is one step. He climbs 3 steps: 3 × 15 cm = 0.45 m." },
            { answer: 27, feedback: "Use his weight, 60 × 10 = 600 N, not his mass." },
            { answer: 600, feedback: "600 N is his weight. Work = weight × height climbed." },
            { answer: 1800, feedback: "1800 J is the work for the 3.0 m stairs in this room. These stairs are 3 steps of 15 cm." },
          ],
          explain: "His weight is 60 × 10 = 600 N and acts straight down, so he does work only to raise himself, not to move across: the 30 cm depths add nothing. Height climbed = 3 × 15 cm = 0.45 m. Work done = 600 × 0.45 = 270 J, which is also his gain in GPE.",
        },
        "ch5-crane": {
          when: "after",
          type: "num",
          source: "Tutorial 5, C2(c)",
          prompt: "A motor has to lift <b>32 kg</b> of load <b>per minute</b> to a vertical height of <b>12 m</b>. Its <b>input power</b> is <b>120 W</b>. Find the <b>efficiency</b> of the motor.",
          answer: 53.3,
          units: "%",
          hint: "Efficiency = useful power output ÷ power input × 100%. First find the useful power: the work done lifting the load, divided by the time.",
          hint2: "Work = 32 × 10 × 12 = 3840 J every 60 s, so the useful power output is 3840 ÷ 60 = 64 W.",
          mistakes: [
            { answer: 64, feedback: "64 W is the motor's useful power output. Divide it by the 120 W input." },
            { answer: 187.5, feedback: "Upside down: efficiency is output ÷ input, so it can never be over 100%." },
            { answer: 32, feedback: "That is 3840 J ÷ 120 W. Turn the work into a power first (divide by the 60 s), then compare it with 120 W." },
            { answer: 46.7, feedback: "That is the share wasted as heat and sound. The efficiency is the useful share." },
            { answer: 0.533, feedback: "That is the efficiency as a fraction. Multiply by 100% to give a percentage." },
            { answer: 5.33, feedback: "You left out g: the load's weight is 32 × 10 = 320 N." },
          ],
          explain: "Work done lifting the load = mgh = 32 × 10 × 12 = 3840 J each minute. Useful power output = 3840 J ÷ 60 s = 64 W. Efficiency = 64 ÷ 120 × 100% = 53.3%. The other 56 W is wasted as heat and sound.",
        },
      },
    },
    build(ctx) {
      cratePull(ctx);
      coaster(ctx);
      stairRace(ctx);
      crane(ctx);
      ctx.chalkboard(-7.0, 19.6, Math.PI - 0.6, ["Energy", "W = F d cos θ", "GPE = mgh", "KE = ½mv²", "P = W ÷ t", "efficiency = out ÷ in"]);
    },
  });

  const bar = (pct, color) => `<span class="ebar"><i style="width:${PW.clamp(pct, 0, 100).toFixed(1)}%;background:${color}"></i></span>`;

  /** A round steel member from a to b, batched. */
  const member = (ctx, mat, a, b, r) => {
    const d = b.clone().sub(a);
    const L = d.length();
    const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1));
    ctx.batch.add(new THREE.CylinderGeometry(r, r, L, 8), mat, m);
  };
  /**
   * A square lattice truss (four chords + zig-zag bracing on every face) from p0 to p1, `w` wide.
   * `side` is any vector not parallel to the truss.
   */
  const truss = (ctx, mat, p0, p1, w, side, bays) => {
    const ax = p1.clone().sub(p0).normalize();
    const u = side.clone().cross(ax).normalize().multiplyScalar(w / 2);
    const v = ax.clone().cross(u).normalize().multiplyScalar(w / 2);
    const corners = [u.clone().add(v), u.clone().sub(v), u.clone().negate().sub(v), u.clone().negate().add(v)];
    const L = p1.distanceTo(p0);
    for (const c of corners) member(ctx, mat, p0.clone().add(c), p1.clone().add(c), 0.022);
    for (let k = 0; k < bays; k++) {
      const s0 = p0.clone().addScaledVector(ax, (L * k) / bays),
        s1 = p0.clone().addScaledVector(ax, (L * (k + 1)) / bays);
      for (let f = 0; f < 4; f++) {
        const c0 = corners[f],
          c1 = corners[(f + 1) % 4];
        member(ctx, mat, s0.clone().add(k % 2 ? c0 : c1), s1.clone().add(k % 2 ? c1 : c0), 0.011);
        member(ctx, mat, s0.clone().add(c0), s0.clone().add(c1), 0.011);
      }
    }
  };

  // ---------------------------------------------------------------------------------------
  // Station A: work done by a constant force (5.1)
  // ---------------------------------------------------------------------------------------
  function cratePull(ctx) {
    // Viewed from the console (looking into the room, +z), local -x is the viewer's RIGHT.
    // The crate moves to the right, the notes' positive direction.
    const RT = -1;
    const LZ = 6.6,
      X0 = 2.6;
    // floor track with metre marks
    ctx.batch.box(6.2, 0.02, 1.0, kit.mat("#3b434c", { rough: 0.8 }), X0 + RT * 2.5, 0.01, LZ);
    for (let m = 0; m <= 5; m++) {
      const t = kit.textPlane([{ text: `${m} m`, size: 70, bold: true, align: "center", color: "#ffe28a" }], 0.5, 0.25, { transparent: true, valign: "middle" });
      t.rotation.set(-Math.PI / 2, 0, Math.PI); // lies flat, reads upright from the console
      t.position.set(X0 + RT * m, 0.025, LZ - 0.72);
      ctx.group.add(t);
      ctx.batch.box(0.02, 0.022, 1.0, kit.mat("#ffe28a"), X0 + RT * m, 0.012, LZ);
    }
    const crate = new THREE.Group();
    const cmat = kit.mat("#c28a4a", { rough: 0.7, map: kit.tex.wood() });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), cmat);
    body.position.y = 0.3;
    const edge = kit.mat("#6b4a26", { rough: 0.7 });
    for (const y of [0.02, 0.58]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.62), edge);
      b.position.y = y;
      crate.add(b);
    }
    crate.add(body, kit.blob(0.9, 0.9, 0.8));
    ctx.group.add(crate);
    // the tow rope, tied to the crate and pulled along F at the angle theta
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 10), kit.mat("#c4a473", { rough: 0.95 }));
    ctx.group.add(rope);
    const aF = kit.arrow("#ff5a5f", { label: "F", radius: 0.03 });
    const aX = kit.arrow("#35c46a", { label: "F cos θ", radius: 0.026 });
    const aY = kit.arrow("#9aa6b2", { label: "F sin θ", radius: 0.02, labelOffset: new V3(RT * 0.62, -0.38, 0) });
    const aW = kit.arrow("#8fd3ff", { label: "W = mg", radius: 0.026 });
    const dLine = kit.dashed("#ffe28a");
    const dTag = kit.label("d", { height: 0.13 });
    ctx.group.add(aF, aX, aY, aW, dLine, dTag);
    const arcT = kit.arc("#ffffff", 0.35);
    const arcTag = kit.label("θ", { height: 0.12 });
    ctx.group.add(arcT, arcTag);

    const s = { F: 50, th: 30, d: 4, pos: 0, anim: null, weight: false, lastW: null };
    const S = 1 / 55; // metres of arrow per newton
    function draw() {
      crate.position.set(X0 + RT * s.pos, 0, LZ);
      const o = new V3(X0 + RT * (s.pos + 0.3), 0.45, LZ);
      const th = PW.rad(s.th);
      const rd = new V3(RT * Math.cos(th), Math.sin(th), 0);
      rope.position.copy(o).addScaledVector(rd, 0.7);
      rope.scale.y = 1.4;
      rope.quaternion.setFromUnitVectors(new V3(0, 1, 0), rd);
      rope.position.z = LZ + 0.06; // just beside the arrows so both stay visible
      aF.userData.set(o, new V3(RT * Math.cos(th), Math.sin(th), 0).multiplyScalar(s.F * S), `F = ${s.F} N`);
      aX.userData.set(o, new V3(RT * Math.cos(th), 0, 0).multiplyScalar(s.F * S), `F cos θ = ${(s.F * Math.cos(th)).toFixed(1)} N`);
      aY.userData.set(o.clone().add(new V3(RT * s.F * S * Math.cos(th), 0, 0)), new V3(0, Math.sin(th), 0).multiplyScalar(s.F * S), `F sin θ`);
      aY.visible = s.th > 2 && s.th < 88 && s.F > 0;
      arcT.userData.set(o, new V3(RT, 0, 0), new V3(RT * Math.cos(th), Math.sin(th), 0));
      arcTag.position.copy(o).add(new V3(RT * 0.5 * Math.cos(th / 2), 0.5 * Math.sin(th / 2), 0));
      arcTag.userData.set(`θ = ${s.th}°`);
      arcT.visible = arcTag.visible = s.th > 1;
      aW.visible = s.weight;
      aW.userData.set(new V3(X0 + RT * s.pos, 0.3, LZ - 0.35), new V3(0, -1, 0), "W = mg = 100 N");
      const dd = s.anim ? s.pos : s.d;
      dLine.userData.set(new V3(X0, 0.05, LZ + 0.62), new V3(X0 + RT * Math.max(0.01, dd), 0.05, LZ + 0.62));
      dTag.position.set(X0 + (RT * dd) / 2, 0.25, LZ + 0.62);
      dTag.userData.set(`d = ${(s.anim ? s.pos : s.d).toFixed(2)} m`);
    }
    draw();
    const st = ctx.station({
      id: "ch5-work",
      title: "Pull the crate: work done",
      topic: "5.1",
      at: [0.1, 4.6],
      view: { pos: [0.2, 3.3, 3.2], look: [0.1, 0.5, LZ] },
      notes: "Ch 5 Example 1–2, Tutorial A1",
      applet: "work-energy-incline.html",
      intro:
        "Only the part of the force <b>along the motion</b> does work: <b>W = F d cos θ</b>. Pull at an angle and some of your effort just lifts upward (F sin θ) and does no work on the crate's motion. Work is measured in <b>joules</b> (1 J = 1 N × 1 m).",
      challenge: "Keep the rope at <b>θ = 60°</b>, then choose F and d so the pull does <b>exactly 200 J</b> of work. Press <b>Pull</b> to prove it.",
      update(dt) {
        if (!s.anim) return;
        s.anim.t += dt;
        const k = Math.min(1, s.anim.t / 1.6);
        s.pos = s.d * (k * k * (3 - 2 * k));
        if (k >= 1) {
          s.anim = null;
          s.lastW = { F: s.F, th: s.th, d: s.d, W: s.F * s.d * Math.cos(PW.rad(s.th)) };
        }
        draw();
      },
      build(panel) {
        const reset = () => {
          s.anim = null;
          s.pos = 0;
          draw();
        };
        panel.slider({ id: "F", label: "Force F", min: 0, max: 100, step: 5, value: s.F, unit: "N", fmt: (v) => `${v} N`, onInput: (v) => ((s.F = v), reset()) });
        panel.slider({ id: "th", label: "Rope angle θ above the floor", min: 0, max: 90, step: 5, value: s.th, fmt: (v) => `${v}°`, onInput: (v) => ((s.th = v), reset()) });
        panel.slider({ id: "d", label: "Distance moved d", min: 0.5, max: 5, step: 0.5, value: s.d, fmt: (v) => `${v.toFixed(1)} m`, onInput: (v) => ((s.d = v), reset()) });
        const row = panel.row();
        panel.button({ id: "pull", label: "Pull ▶", kind: "go", row, onClick: () => ((s.pos = 0), (s.anim = { t: 0 })) });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.toggle({ id: "weight", label: "Show the crate's weight (10 kg): does gravity do any work?", value: false, onChange: (v) => ((s.weight = v), draw()) });
        panel.readouts([
          { id: "W", label: "Work done by F" },
          { id: "Wg", label: "Work done by gravity" },
          { id: "last", label: "Last pull" },
        ]);
      },
      refresh(panel) {
        const th = PW.rad(s.th);
        panel.set("W", `W = F d cos θ = ${s.F} × ${s.d.toFixed(1)} × cos ${s.th}° = <b>${(s.F * s.d * Math.cos(th)).toFixed(1)} J</b>`);
        panel.set("Wg", `mg d cos 90° = 100 × ${s.d.toFixed(1)} × 0 = <b>0 J</b>`);
        panel.set("last", s.lastW ? `${s.lastW.W.toFixed(1)} J (F ${s.lastW.F} N, θ ${s.lastW.th}°, d ${s.lastW.d} m)` : "press Pull");
        if (s.lastW && s.lastW.th === 60 && Math.abs(s.lastW.W - 200) < 0.05) panel.win();
        else if (s.lastW && s.lastW.th !== 60) panel.status("The challenge needs the rope at 60°.", "warn");
        else if (s.lastW) {
          panel.miss(s.lastW); // a pull at 60° that misses 200 J = one try (a pull at another angle is a wrong set-up, not a try)
          panel.status(`${s.lastW.W.toFixed(1)} J: ${s.lastW.W > 200 ? "too much" : "not enough"}. At 60°, cos θ = 0.5.`, "warn");
        }
      },
    });
    st.debug = { s };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: energy roller coaster (5.2, 5.5)
  // ---------------------------------------------------------------------------------------
  function coaster(ctx) {
    const TX = 3.6,
      Z0 = 9,
      LEN = 12,
      BASE = 0.5;
    // Track height profile y(x) (x = distance along the room) and its slope.
    function prof(x) {
      if (x <= 3) {
        const a = Math.PI / 3;
        return [BASE + 4.1 * (1 + Math.cos(a * x)) * 0.5, -4.1 * 0.5 * a * Math.sin(a * x)];
      }
      if (x <= 6.5) {
        const w = (2 * Math.PI) / 3.5;
        return [BASE + 2.7 * (1 - Math.cos(w * (x - 3))) * 0.5, 2.7 * 0.5 * w * Math.sin(w * (x - 3))];
      }
      if (x <= 9.5) {
        const w = (2 * Math.PI) / 3;
        return [BASE + 1.3 * (1 - Math.cos(w * (x - 6.5))) * 0.5, 1.3 * 0.5 * w * Math.sin(w * (x - 6.5))];
      }
      return [BASE, 0];
    }
    const HILL_B = 2.7,
      HILL_C = 1.3,
      END = 11.7,
      CR = 0.04; // rolling-resistance coefficient when friction is on
    const xAtHeight = (h) => (3 / Math.PI) * Math.acos(PW.clamp((2 * h) / 4.1 - 1, -1, 1));

    // Rails, sleepers, supports
    const pts = [[], []];
    for (let i = 0; i <= 240; i++) {
      const x = (LEN * i) / 240;
      const [y] = prof(x);
      pts[0].push(new V3(TX - 0.28, y + 0.05, Z0 + x));
      pts[1].push(new V3(TX + 0.28, y + 0.05, Z0 + x));
    }
    const railMat = kit.mat("#c9d1d9", { rough: 0.25, metal: 0.9 });
    for (const p of pts) ctx.batch.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 400, 0.035, 8), railMat);
    const sleeperMat = kit.mat("#5b4636", { rough: 0.8 });
    const postMat = kit.mat("#f9c80e", { rough: 0.5, metal: 0.2 });
    for (let x = 0.1; x < LEN; x += 0.35) {
      const [y, dy] = prof(x);
      ctx.batch.box(0.72, 0.04, 0.09, sleeperMat, TX, y, Z0 + x, 0, -Math.atan(dy));
    }
    for (let x = 0.2; x < LEN; x += 1.0) {
      const [y] = prof(x);
      ctx.batch.cyl(0.05, 0.06, y - 0.02, postMat, TX, (y - 0.02) / 2, Z0 + x, 10);
    }
    ctx.batch.box(0.9, 0.7, 0.3, kit.mat("#d7263d", { rough: 0.6 }), TX, BASE + 0.35, Z0 + LEN + 0.05); // buffer
    ctx.collideBox(TX, Z0 + LEN / 2, 1.1, LEN + 0.6);
    const hl = (text, x, dy = 0.55) => {
      const l = kit.label(text, { height: 0.2 });
      l.position.set(TX, prof(x)[0] + dy, Z0 + x);
      ctx.group.add(l);
    };
    hl(`Hill B: ${HILL_B.toFixed(1)} m`, 4.75);
    hl(`Hill C: ${HILL_C.toFixed(1)} m`, 8);
    hl("Spring buffer", 11.9, 0.8);

    // Cart
    const cart = new THREE.Group();
    // a coaster car: glossy fibreglass shell, padded seat and back, steel lap bar
    const shellMat = new THREE.MeshPhysicalMaterial({ color: "#c8102e", roughness: 0.3, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
    const cbody = new THREE.Mesh(kit.boxGeo(0.7, 0.34, 0.9, 0.08), shellMat);
    cbody.position.y = 0.3;
    const pad = kit.mat("#1f2328", { rough: 0.7 });
    const seat = new THREE.Mesh(kit.boxGeo(0.56, 0.1, 0.5, 0.04), pad);
    seat.position.set(0, 0.5, -0.1);
    const back = new THREE.Mesh(kit.boxGeo(0.56, 0.36, 0.1, 0.04), pad);
    back.position.set(0, 0.66, -0.34);
    const lap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 20, Math.PI), kit.mat("#d8dde2", { metal: 1, rough: 0.2 }));
    lap.position.set(0, 0.62, 0.12);
    const nose = new THREE.Mesh(kit.boxGeo(0.6, 0.2, 0.12, 0.05), shellMat);
    nose.position.set(0, 0.42, 0.43);
    cart.add(cbody, seat, back, lap, nose);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 14), kit.mat("#2b2f35", { metal: 0.6, rough: 0.3 }));
        w.rotation.z = Math.PI / 2;
        w.position.set(sx * 0.3, 0.12, sz * 0.3);
        cart.add(w);
      }
    ctx.group.add(cart);
    const flag = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 8), kit.mat("#ddd"));
    pole.position.y = 0.4;
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), kit.mat("#f9c80e", { side: THREE.DoubleSide }));
    cloth.position.set(0.17, 0.68, 0);
    flag.add(pole, cloth);
    const flagTag = kit.label("release", { height: 0.13 });
    flagTag.position.y = 1.0;
    flag.add(flagTag);
    ctx.group.add(flag);

    // Energy-time graph on a stand behind the track
    const graph = kit.graph({ width: 3.4, height: 1.9, title: "Energy of the cart", xLabel: "time / s", yLabel: "energy / J", xRange: [0, 12], yRange: [0, 5000] });
    graph.group.position.set(7.4, 3.2, 16.2);
    graph.group.rotation.y = -Math.PI / 2 + 0.25;
    ctx.group.add(graph.group);
    ctx.batch.box(0.12, 2.3, 0.12, kit.mat("#2e343b", { metal: 0.5 }), 7.45, 1.15, 16.25);
    const sKE = graph.series("KE", "#35c46a"),
      sPE = graph.series("GPE", "#4ea8ff"),
      sT = graph.series("Total", "#ffffff", 4);
    sT.dashed = true;

    const s = { h0: 3.5, m: 100, friction: false, running: false, x: 0, v: 0, t: 0, E0: 0, maxDev: 0, passedB: false, turned: null, lastPlot: 0 };
    const energy = () => {
      const h = prof(s.x)[0] - BASE;
      const KE = 0.5 * s.m * s.v * s.v;
      const PE = s.m * g * h;
      return { h, KE, PE, E: KE + PE };
    };
    const accel = (x, v) => {
      const dy = prof(x)[1];
      const q = Math.sqrt(1 + dy * dy);
      let a = (-g * dy) / q;
      if (s.friction && Math.abs(v) > 1e-4) a -= Math.sign(v) * (CR * g) / q;
      return [v / q, a];
    };
    function placeCart() {
      const [y, dy] = prof(s.x);
      const n = new V3(0, 1, -dy).normalize();
      cart.position.set(TX, y, Z0 + s.x).addScaledVector(n, 0.02);
      cart.rotation.set(-Math.atan(dy), 0, 0);
      const fx = xAtHeight(s.h0);
      flag.position.set(TX + 0.55, prof(fx)[0], Z0 + fx);
    }
    function reset() {
      s.running = false;
      s.x = xAtHeight(s.h0);
      s.v = 0;
      s.t = 0;
      s.passedB = false;
      s.turned = null;
      s.maxDev = 0;
      graph.clear();
      graph.state.yRange = [0, Math.max(500, s.m * g * 4.1 * 1.1)];
      graph.state.xRange = [0, 12];
      graph.draw();
      placeCart();
    }
    reset();
    const stepper = PW.makeStepper(1 / 480);
    function simStep(h) {
      const x = s.x,
        v = s.v;
      // RK4 on (x, v)
      const [k1x, k1v] = accel(x, v);
      const [k2x, k2v] = accel(x + (h / 2) * k1x, v + (h / 2) * k1v);
      const [k3x, k3v] = accel(x + (h / 2) * k2x, v + (h / 2) * k2v);
      const [k4x, k4v] = accel(x + h * k3x, v + h * k3v);
      let nx = x + (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      let nv = v + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      if (s.friction && Math.sign(nv) !== Math.sign(v) && v !== 0) {
        // friction cannot push the cart backwards: stop, then let gravity decide
        const dy = prof(nx)[1];
        if (Math.abs(dy) < CR) nv = 0;
      }
      if (nx > END && nv > 0) {
        nx = END - (nx - END);
        nv = -nv; // spring buffer: elastic
      }
      if (v > 0 && nv <= 0 && !s.passedB && nx < 6.5) s.turned = prof(nx)[0] - BASE;
      s.x = nx;
      s.v = nv;
      if (s.x > 6.5 && s.v > 0) s.passedB = true;
      s.t += h;
      if (!s.friction && s.E0 > 0) s.maxDev = Math.max(s.maxDev, Math.abs(energy().E - s.E0) / s.E0);
    }

    const st = ctx.station({
      id: "ch5-coaster",
      title: "Energy roller coaster",
      topic: "5.2 & 5.5",
      at: [1.2, 14.0],
      face: Math.PI / 2,
      view: { pos: [-2.2, 4.4, 15.2], look: [4.2, 1.8, 15.2] },
      notes: "Ch 5 Examples 6–8, Tutorial B1",
      applet: "energy-conservation-pendulum.html",
      intro:
        "At the top the cart has <b>gravitational potential energy</b> GPE = mgh. As it drops, GPE turns into <b>kinetic energy</b> KE = ½mv². With no friction the <b>total never changes</b>, so the cart can never climb higher than where it started.",
      challenge: `Friction OFF. Hill B is <b>${HILL_B} m</b> tall. Find the <b>lowest</b> release height (no more than 0.2 m above the hill) that still gets the cart over hill B.`,
      update(dt) {
        if (!s.running) return;
        stepper(dt, simStep);
        placeCart();
        if (s.t - s.lastPlot > 0.05) {
          s.lastPlot = s.t;
          const e = energy();
          sKE.data.push([s.t, e.KE]);
          sPE.data.push([s.t, e.PE]);
          sT.data.push([s.t, e.E]);
          if (s.t > 12) graph.state.xRange = [s.t - 12, s.t];
          for (const ser of [sKE, sPE, sT]) while (ser.data.length && ser.data[0][0] < graph.state.xRange[0]) ser.data.shift();
          graph.draw();
        }
      },
      build(panel) {
        panel.slider({ id: "h0", label: "Release height h", min: 1.0, max: 4.0, step: 0.1, value: s.h0, fmt: (v) => `${v.toFixed(1)} m`, onInput: (v) => ((s.h0 = v), reset()) });
        panel.slider({ id: "m", label: "Mass of cart + rider", min: 50, max: 400, step: 10, value: s.m, fmt: (v) => `${v} kg`, onInput: (v) => ((s.m = v), reset()) });
        panel.toggle({ id: "friction", label: "Friction on (rolling resistance)", value: s.friction, onChange: (v) => ((s.friction = v), reset()) });
        const row = panel.row();
        panel.button({
          id: "go",
          label: "Release ▶",
          kind: "go",
          row,
          onClick: () => {
            reset();
            s.running = true;
            s.run = {}; // this release's own token for the quest's tries
            s.E0 = energy().E;
          },
        });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "h", label: "Height h" },
          { id: "v", label: "Speed v" },
          { id: "pe", label: "GPE = mgh" },
          { id: "ke", label: "KE = ½mv²" },
          { id: "tot", label: "Total" },
          { id: "heat", label: "Lost to heat" },
        ]);
        panel.text("Try: change the mass. The cart moves exactly the same way! Mass cancels out of mgh = ½mv².", "small");
      },
      refresh(panel) {
        const e = energy();
        const Emax = Math.max(1, s.m * g * s.h0);
        panel.set("h", `${e.h.toFixed(2)} m`);
        panel.set("v", `${Math.abs(s.v).toFixed(2)} m/s`);
        panel.set("pe", `${s.m} × 10 × ${e.h.toFixed(2)} = <b>${e.PE.toFixed(0)} J</b> ${bar((100 * e.PE) / Emax, "#4ea8ff")}`);
        panel.set("ke", `½ × ${s.m} × ${Math.abs(s.v).toFixed(2)}² = <b>${e.KE.toFixed(0)} J</b> ${bar((100 * e.KE) / Emax, "#35c46a")}`);
        const E0 = s.running ? s.E0 : e.E;
        panel.set("tot", `<b>${e.E.toFixed(0)} J</b> ${bar((100 * e.E) / Emax, "#ffffff")}`);
        panel.set("heat", s.friction && s.running ? `${Math.max(0, E0 - e.E).toFixed(0)} J ${bar((100 * Math.max(0, E0 - e.E)) / Emax, "#ff8c42")}` : "0 J (no friction)");
        if (s.running && !s.friction && s.passedB && s.h0 <= HILL_B + 0.2 + 1e-9) panel.win();
        else if (s.running && s.turned !== null && !s.passedB) {
          if (!s.friction) panel.miss(s.run); // one release with friction off that rolls back = one try (friction on is exploring)
          panel.status(`It rolled back from h = ${s.turned.toFixed(2)} m, the same height it started from. Not enough energy for hill B.`, "warn");
        } else if (s.running && s.passedB && !s.friction) panel.status(s.h0 > HILL_B + 0.2 ? "It cleared hill B, but try a lower release height." : "", "warn");
        else if (s.friction && s.running) panel.status("With friction on, energy leaks away as heat. Turn friction off for the challenge.", "warn");
      },
    });
    st.debug = { s, energy, reset, release: () => (reset(), (s.running = true), (s.run = {}), (s.E0 = energy().E)) };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: stair race: measure YOUR power (5.3)
  // ---------------------------------------------------------------------------------------
  function stairRace(ctx) {
    const stepMat = kit.mat("#e9e1d3", { rough: 0.6, map: kit.tex.tile() });
    const noseMat = kit.mat("#f9c80e", { rough: 0.5 });
    for (let k = 1; k <= ST.n; k++) {
      const h = (k * ST.rise) / ST.n;
      const zc = ST.z0 + (k - 0.5) * stepRun;
      ctx.batch.box(ST.x1 - ST.x0, h, stepRun, stepMat, (ST.x0 + ST.x1) / 2, h / 2, zc);
      ctx.batch.box(ST.x1 - ST.x0, 0.025, 0.05, noseMat, (ST.x0 + ST.x1) / 2, h + 0.012, ST.z0 + (k - 1) * stepRun + 0.03);
    }
    // landing
    const landMat = kit.mat("#d8cfc0", { rough: 0.6, map: kit.tex.wood() });
    ctx.batch.box(PL.x1 - PL.x0, 0.2, PL.z1 - PL.z0, landMat, (PL.x0 + PL.x1) / 2, ST.rise - 0.1, (PL.z0 + PL.z1) / 2);
    const legMat = kit.mat("#2e343b", { rough: 0.4, metal: 0.5 });
    for (const x of [PL.x0 + 0.1, PL.x1 - 0.1]) ctx.batch.box(0.12, ST.rise - 0.2, 0.12, legMat, x, (ST.rise - 0.2) / 2, PL.z1 - 0.1);
    // railings (visual) + collision walls
    const railMat = kit.mat("#2e343b", { rough: 0.3, metal: 0.7 });
    const rail = (x0, z0, y0, x1, z1, y1) => {
      const a = new V3(x0, y0, z0),
        b = new V3(x1, y1, z1);
      const len = a.distanceTo(b);
      const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize()), new V3(1, 1, 1));
      ctx.batch.add(new THREE.CylinderGeometry(0.025, 0.025, len, 8), railMat, m);
    };
    for (const x of [ST.x0 - 0.05, ST.x1 + 0.05]) {
      rail(x, ST.z0, 1.0, x, ST.z1, ST.rise + 1.0);
      for (let z = ST.z0 + 0.2; z < ST.z1; z += 1) rail(x, z, floorY((ST.x0 + ST.x1) / 2, z), x, z, floorY((ST.x0 + ST.x1) / 2, z) + 1.0);
      ctx.collideLine(x, ST.z0, x, ST.z1);
    }
    const Y = ST.rise + 1.0;
    rail(PL.x0, PL.z0, Y, PL.x0, PL.z1, Y);
    rail(PL.x1, PL.z0, Y, PL.x1, PL.z1, Y);
    rail(PL.x0, PL.z1, Y, PL.x1, PL.z1, Y);
    rail(PL.x0, PL.z0, Y, ST.x0, PL.z0, Y);
    rail(ST.x1, PL.z0, Y, PL.x1, PL.z0, Y);
    ctx.collideLine(PL.x0, PL.z0, PL.x0, PL.z1);
    ctx.collideLine(PL.x1, PL.z0, PL.x1, PL.z1);
    ctx.collideLine(PL.x0, PL.z1, PL.x1, PL.z1);
    ctx.collideLine(PL.x0, PL.z0, ST.x0, PL.z0);
    ctx.collideLine(ST.x1, PL.z0, PL.x1, PL.z0);
    // start pad + height gauge
    const padMat = kit.matU("#f9c80e", { emissive: "#f9c80e", emissiveIntensity: 0.5, rough: 0.5 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(PAD.x1 - PAD.x0, 0.03, PAD.z1 - PAD.z0), padMat);
    pad.position.set((PAD.x0 + PAD.x1) / 2, 0.015, (PAD.z0 + PAD.z1) / 2);
    ctx.group.add(pad);
    const padTxt = kit.textPlane([{ text: "START", size: 90, bold: true, align: "center", color: "#1b1b1b" }], 1.4, 0.5, { transparent: true, valign: "middle" });
    padTxt.rotation.set(-Math.PI / 2, 0, Math.PI); // reads upright when walking into the room
    padTxt.position.set((PAD.x0 + PAD.x1) / 2, 0.035, (PAD.z0 + PAD.z1) / 2);
    ctx.group.add(padTxt);
    const gx = ST.x1 + 0.45;
    ctx.batch.box(0.08, ST.rise, 0.08, kit.mat("#ffffff"), gx, ST.rise / 2, ST.z1 - 0.1);
    for (let hh = 0; hh <= ST.rise + 1e-9; hh += 0.5) {
      ctx.batch.box(0.22, 0.02, 0.1, kit.mat("#d7263d"), gx, hh, ST.z1 - 0.1);
      const l = kit.label(`${hh.toFixed(1)} m`, { height: 0.12 });
      l.position.set(gx + 0.3, hh, ST.z1 - 0.1);
      ctx.group.add(l);
    }
    const topTag = kit.label("Vertical height h = 3.0 m", { height: 0.16 });
    topTag.position.set(gx + 0.2, ST.rise + 0.5, ST.z1 - 0.1);
    ctx.group.add(topTag);

    const race = { state: "idle", t: 0, m: 60, last: null, best: null, shownUntil: 0 };
    const MIN_W = 700;
    const station = ctx.station({
      id: "ch5-stairs",
      title: "Stair race: your power",
      topic: "5.3",
      at: [-2.6, 5.1],
      view: { pos: [-1.3, 3.6, 5.4], look: [-4.2, 1.6, 11] },
      notes: "Ch 5 Power, Tutorial A3",
      intro:
        "Climbing stairs is work against gravity: <b>W = mgh</b>. <b>Power</b> is how fast you do that work: <b>P = W ÷ t</b>, in watts. Same stairs, same work, but the faster you climb, the more powerful you are.",
      challenge: `Stand on the yellow <b>START</b> pad, then race to the top (hold <b>Shift</b> to run; on a phone push the joystick all the way). A 60 kg student (Tutorial A3) needs at least <b>${MIN_W} W</b>.`,
      update(dt) {
        const P = PW.player;
        const l = ctx.toLocal(P.x, P.z);
        const onPad = l.x >= PAD.x0 && l.x <= PAD.x1 && l.z >= PAD.z0 && l.z <= PAD.z1;
        if (race.state === "idle" && onPad && !PW.ui.current) race.state = "ready";
        if (race.state === "ready") {
          if (onPad) PW.ui.mission(`Ready! Run up the stairs (${PW.ui.touch ? "push the joystick all the way" : "hold <b>Shift</b>"}). The timer starts when you leave the pad.`);
          else if (l.z > PAD.z1 && Math.abs(l.x - (PAD.x0 + PAD.x1) / 2) < 1.5) {
            race.state = "run";
            race.t = 0;
          } else {
            race.state = "idle";
            PW.ui.mission(null);
          }
        }
        if (race.state === "run") {
          race.t += dt;
          PW.ui.mission(`⏱ <b>${race.t.toFixed(2)} s</b>. Keep climbing!`);
          if (floorY(l.x, l.z) >= ST.rise - 1e-6) {
            const W = race.m * g * ST.rise;
            const W60 = 60 * g * ST.rise;
            race.last = { t: race.t, W, P: W / race.t, P60: W60 / race.t };
            if (!race.best || race.last.P60 > race.best.P60) race.best = race.last;
            race.state = "done";
            race.shownUntil = PW.time + 7;
            const ok = race.last.P60 >= MIN_W;
            PW.ui.mission(
              `Time <b>${race.t.toFixed(2)} s</b> · W = mgh = ${race.m} × 10 × 3.0 = ${W.toFixed(0)} J · <b>P = ${(W / race.t).toFixed(0)} W</b>${ok ? " ✔" : ` (60 kg: ${race.last.P60.toFixed(0)} W, need ${MIN_W})`}`,
            );
            if (ok) {
              PW.progress.complete(station);
              if (PW.quests) PW.quests.onWin(station); // the race is won outside the panel, so tell the quest too
            } else {
              PW.kit.beep("fail");
              if (PW.quests) PW.quests.miss(station, race.last); // a finished climb under 700 W = one try
            }
          } else if (l.z < PAD.z0 - 1.5) {
            race.state = "idle";
            PW.ui.mission(null);
          }
        }
        if (race.state === "done" && PW.time > race.shownUntil && floorY(l.x, l.z) < 0.01) {
          race.state = "idle";
          PW.ui.mission(null);
        }
      },
      onOpen() {
        PW.ui.mission(null);
      },
      build(panel) {
        panel.slider({ id: "m", label: "Your mass (for your own result)", min: 30, max: 110, step: 1, value: race.m, fmt: (v) => `${v} kg`, onInput: (v) => (race.m = v) });
        panel.readouts([
          { id: "w", label: "Work to climb 3.0 m" },
          { id: "last", label: "Your last climb" },
          { id: "best", label: "Best (60 kg)" },
          { id: "cmp", label: "Compare" },
        ]);
        panel.text(`Close this panel (${PW.ui.touch ? "✕" : "Esc"}), step onto the START pad and go!`, "small");
      },
      refresh(panel) {
        panel.set("w", `W = mgh = ${race.m} × 10 × 3.0 = <b>${(race.m * g * ST.rise).toFixed(0)} J</b>`);
        panel.set("last", race.last ? `${race.last.t.toFixed(2)} s → P = W ÷ t = <b>${race.last.P.toFixed(0)} W</b>` : "not yet");
        panel.set("best", race.best ? `${race.best.P60.toFixed(0)} W` : "—");
        panel.set("cmp", race.last ? `≈ ${Math.round(race.last.P / 100)} × a 100 W bulb` : "a 100 W bulb uses 100 J every second");
      },
    });
    station.debug = { race };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: motor crane: power and efficiency (5.3, 5.4)
  // ---------------------------------------------------------------------------------------
  function crane(ctx) {
    const CX = -3.2,
      CZ = 20.6;
    const steel = kit.mat("#f9c80e", { rough: 0.45, metal: 0.3 });
    const dark = kit.mat("#2e343b", { rough: 0.4, metal: 0.5 });
    ctx.batch.box(1.3, 0.35, 1.3, dark, CX, 0.175, CZ);
    // lattice steel mast and jib, as on a real tower crane
    truss(ctx, steel, new V3(CX, 0.35, CZ), new V3(CX, 4.9, CZ), 0.3, new V3(1, 0, 0), 12);
    truss(ctx, steel, new V3(CX - 0.35, 5.0, CZ), new V3(CX + 2.35, 5.0, CZ), 0.22, new V3(0, 0, 1), 9);
    ctx.batch.box(0.5, 0.12, 0.4, kit.mat("#8d9399", { metal: 0.6, rough: 0.5 }), CX - 0.4, 4.97, CZ); // counterweight slabs
    ctx.batch.box(0.26, 0.5, 0.26, kit.mat("#c9d1d9", { metal: 1, rough: 0.3 }), CX + 2.05, 4.82, CZ); // trolley + sheave
    ctx.batch.box(0.6, 0.4, 0.4, kit.mat("#3a86ff", { rough: 0.5 }), CX - 0.1, 4.55, CZ);
    ctx.collideBox(CX, CZ, 1.4, 1.4);
    const motorTag = kit.label("MOTOR", { height: 0.13 });
    motorTag.position.set(CX - 0.1, 4.95, CZ + 0.3);
    ctx.group.add(motorTag);
    const HX = CX + 2.05;
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), kit.mat("#222"));
    // the load: a real wooden crate (its centre stays where the old 0.6 m box's was)
    const load = new THREE.Group();
    const crateModel = kit.modelSized("crate", 0.75);
    if (crateModel) {
      crateModel.rotation.y = Math.PI / 2;
      crateModel.position.y = -0.3;
      load.add(crateModel);
      // two steel slings from the hook (0.38 m above the load's centre) to the crate's top corners
      const top = new THREE.Box3().setFromObject(crateModel, true).max.y;
      for (const sx of [-1, 1]) {
        const sling = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), kit.mat("#2b2f35", { metal: 0.8, rough: 0.4 }));
        const a = new V3(0, 0.32, 0),
          b = new V3(sx * 0.3, top - 0.01, 0);
        const d = b.clone().sub(a);
        sling.position.copy(a).add(b).multiplyScalar(0.5);
        sling.scale.y = d.length();
        sling.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
        load.add(sling);
      }
    } else load.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), kit.mat("#c28a4a", { map: kit.tex.wood(), rough: 0.7 })));
    const hook = new THREE.Group(); // hook block: yellow sheave block + steel hook
    const hb = new THREE.Mesh(kit.boxGeo(0.14, 0.12, 0.1, 0.02), kit.mat("#f2c200", { rough: 0.45 }));
    hb.position.y = 0.1;
    const hk = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.013, 8, 18, Math.PI * 1.5), kit.mat("#c9d1d9", { metal: 1, rough: 0.3 }));
    hk.rotation.z = Math.PI / 4;
    hook.add(hb, hk);
    ctx.group.add(cable, load, hook);
    const loadTag = kit.label("", { height: 0.15 });
    ctx.group.add(loadTag);
    const hArrow = kit.arrow("#ffffff", { label: "h", radius: 0.02 });
    ctx.group.add(hArrow);
    ctx.collideBox(HX, CZ, 0.8, 0.8);

    // filament bulb for comparison
    const BX = CX + 3.6;
    ctx.batch.box(0.3, 1.2, 0.3, dark, BX, 0.6, CZ);
    // a real (oversized, 30 cm) incandescent bulb with a glowing filament and a warm halo
    const bulb = new THREE.Group();
    const bulbModel = kit.modelSized("lightbulb", 0.32, "y");
    if (bulbModel) {
      bulbModel.position.y = 0.02; // the model stands base-down (checked on the contact sheet): screw into the holder
      bulb.add(bulbModel);
    } else bulb.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), kit.matU("#fff3c4", { emissive: "#ffcf5a", emissiveIntensity: 1.4, rough: 0.2 })));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tex.blob(), color: "#ffc766", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.setScalar(0.75);
    glow.position.y = 0.24;
    const holder = kit.lathe([[0, 0], [0.06, 0], [0.06, 0.07], [0.045, 0.09], [0, 0.09]], kit.mat("#2b3036", { rough: 0.5, metal: 0.3 }), 24);
    holder.position.y = -0.04;
    bulb.add(holder, glow);
    bulb.position.set(BX, 1.24, CZ);
    ctx.group.add(bulb);
    const bulbTag = kit.label("Filament bulb: 20% light, 80% heat", { height: 0.12 });
    bulbTag.position.set(BX, 1.85, CZ);
    ctx.group.add(bulbTag);
    ctx.collideBox(BX, CZ, 0.5, 0.5);

    const s = { m: 50, h: 2.0, t: 60, eff: 50, y: 0, anim: null, lifted: false };
    function place() {
      const y = 0.3 + s.y; // load centre height
      load.position.set(HX, y, CZ);
      hook.position.set(HX, y + 0.38, CZ);
      const topY = 4.9;
      cable.position.set(HX, (topY + y + 0.4) / 2, CZ);
      cable.scale.set(1, topY - y - 0.4, 1);
      loadTag.position.set(HX, y + 0.75, CZ);
      loadTag.userData.set(`${s.m} kg`);
      hArrow.visible = s.y > 0.05;
      hArrow.userData.set(new V3(HX + 0.75, 0.3, CZ), new V3(0, s.y, 0), `h = ${s.y.toFixed(2)} m`);
    }
    place();
    const vis = () => Math.min(s.t, 6); // real seconds the animation takes
    const st = ctx.station({
      id: "ch5-crane",
      title: "Motor crane: power & efficiency",
      topic: "5.3 & 5.4",
      at: [CX + 1.0, 18.0],
      view: { pos: [CX + 1.3, 2.8, 16.9], look: [CX + 1.4, 2.2, CZ] },
      notes: "Ch 5 Examples 4–5, Tutorial C2–C3",
      applet: "power-efficiency-machine.html",
      intro:
        "The motor lifts the load at a steady speed, so its useful work equals the GPE gained: <b>W = mgh</b>. <b>Power</b> = work ÷ time. No motor is perfect: <b>efficiency</b> = useful output ÷ input × 100%, and the rest is wasted as heat and sound.",
      challenge: "Ch 5 Example 5: the motor lifts <b>50 kg</b> by <b>2.0 m</b> in <b>1 minute</b> at <b>50% efficiency</b>. What <b>input power</b> must it draw?",
      update(dt) {
        if (!s.anim) return;
        s.anim.t += dt;
        const k = Math.min(1, s.anim.t / vis());
        s.y = s.anim.from + (s.anim.to - s.anim.from) * k;
        if (k >= 1) {
          s.anim = null;
          s.lifted = s.y > 0.01;
        }
        place();
      },
      build(panel) {
        const reset = () => {
          s.anim = null;
          s.y = 0;
          s.lifted = false;
          place();
        };
        panel.slider({ id: "m", label: "Load mass m", min: 10, max: 100, step: 1, value: s.m, fmt: (v) => `${v} kg`, onInput: (v) => ((s.m = v), reset()) });
        panel.slider({ id: "h", label: "Lift height h", min: 0.5, max: 3.5, step: 0.1, value: s.h, fmt: (v) => `${v.toFixed(1)} m`, onInput: (v) => ((s.h = v), reset()) });
        panel.slider({ id: "t", label: "Time taken t", min: 1, max: 120, step: 1, value: s.t, fmt: (v) => `${v} s`, onInput: (v) => ((s.t = v), reset()) });
        panel.slider({ id: "eff", label: "Motor efficiency", min: 10, max: 100, step: 1, value: s.eff, fmt: (v) => `${v}%`, onInput: (v) => (s.eff = v) });
        const row = panel.row();
        panel.button({ id: "lift", label: "Lift ▲", kind: "go", row, onClick: () => (s.anim = { t: 0, from: 0, to: s.h }) });
        panel.button({ id: "lower", label: "Lower ▼", row, onClick: () => (s.anim = { t: 0, from: s.y, to: 0 }) });
        panel.readouts([
          { id: "w", label: "Useful work = GPE gained" },
          { id: "pout", label: "Useful power output" },
          { id: "pin", label: "Power input" },
          { id: "waste", label: "Wasted (heat, sound)" },
          { id: "flow", label: "Where the energy goes" },
        ]);
        panel.answer({
          id: "ans",
          label: "Input power for Example 5",
          unit: "W",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            const want = (50 * g * 2) / 60 / 0.5;
            if (Math.abs(v - want) <= 0.2) {
              panel.win();
              return { ok: true, msg: `Correct: useful power = 1000 J ÷ 60 s = 16.7 W, and input = 16.7 W ÷ 0.50 = ${want.toFixed(1)} W.` };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            if (Math.abs(v - want / 2) <= 0.2) return { ok: false, msg: "That's the useful OUTPUT power. The motor must draw more than that." };
            return { ok: false, msg: "Hint: useful power = mgh ÷ t. Efficiency = useful output ÷ input, so the input is the output ÷ 0.50." };
          },
        });
        panel.text(s.t > 6 ? "Long lifts are shown speeded up." : "", "small");
      },
      refresh(panel) {
        const W = s.m * g * s.h;
        const pout = W / s.t;
        const pin = pout / (s.eff / 100);
        panel.set("w", `mgh = ${s.m} × 10 × ${s.h.toFixed(1)} = <b>${W.toFixed(0)} J</b>`);
        panel.set("pout", `W ÷ t = ${W.toFixed(0)} ÷ ${s.t} = <b>${pout.toFixed(1)} W</b>`);
        // On Example 5's own settings the input power is the challenge's answer (33.3 W): hidden
        // until it is worked out. Any other settings show it.
        const ex5 = s.m === 50 && Math.abs(s.h - 2.0) < 1e-6 && s.t === 60 && s.eff === 50 && !PW.progress.isDone(st.id);
        panel.set("pin", ex5 ? "<b>?</b> (work it out and type it below)" : `${pout.toFixed(1)} ÷ ${(s.eff / 100).toFixed(2)} = <b>${pin.toFixed(1)} W</b>`);
        panel.set("waste", ex5 ? "?" : `${(pin - pout).toFixed(1)} W`);
        panel.set("flow", `${bar(s.eff, "#35c46a")} useful ${s.eff}% · heat ${100 - s.eff}%`);
      },
    });
    st.debug = { s };
  }
})();
