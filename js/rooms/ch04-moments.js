/* Room 4: Moment of a Force (notes Chapter 4). Clockwise moments are positive, as in the notes. */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right
  // A rotation of +θ about local +z (pointing away from the viewer) looks CLOCKWISE to the viewer.

  PW.registerRoom({
    index: 3,
    title: "Moment of a Force",
    short: "Moments",
    color: "#ff9f1c",
    summary: ["Moment = force × perpendicular distance", "Balanced: clockwise = anticlockwise", "Low centre of gravity = more stable"],
    // Quests: each is one of this room's challenges plus a question from Tutorial 4 (answers from its
    // key, checked against the colleague's worked solutions) or, for stability, the notes' own Try It!
    // on p. 4-34 (Tutorial 4 has no stability question; answer from the lecturer copy). Not used,
    // because a station shows them: A3 (the seesaw's own challenge) and A4 (the beam's "Tutorial A4"
    // option prints the force); Examples 2, 3 and 10 are station presets too. Order follows the notes'
    // pages, except the hinged beam (Example 10, p. 4-25) comes after stability (pp. 4-28 to 4-34)
    // as the room trial. Leonard also looks after Room 9.
    quest: {
      giver: { who: "leonard", name: "Leonard", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Leonard. This room is Chapter 4: the turning effect of a force, balance, centre of gravity and stability.",
        "There are five quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the hinged beam, is the room trial.",
      ],
      again: "Welcome back to the moments room.",
      outro: "That's every quest in the moments room. Moments, balance, centre of gravity and stability: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch4-spanner", "ch4-seesaw", "ch4-cg", "ch4-stability", "ch4-beam"],
      // Explorer (unlocks when every quest here is done): the principle of moments with new numbers
      explorer: {
        station: "ch4-seesaw",
        title: "A heavier child, nearer in",
        task: "Put child <b>A (30 kg)</b> at the very end, <b>2.90 m</b> left of the pivot. Make child <b>B 58 kg</b>, then seat B so the seesaw balances.",
        hint: "Clockwise moments = anticlockwise moments: 30 × 10 × 2.90 = 58 × 10 × d.",
        done: "870 N m anticlockwise = 580 N × d clockwise, so d = 1.50 m. The heavier child must sit nearer the pivot.",
        check(st) {
          const { s, kids, netMoment } = st.debug;
          const [A, B] = kids;
          return A.m === 30 && Math.abs(A.u + 2.9) < 0.005 && B.m === 58 && B.u > 0 && Math.abs(netMoment()) <= 3 && Math.abs(s.th) < 0.01;
        },
      },
      questions: {
        "ch4-spanner": {
          when: "before",
          type: "num",
          source: "Tutorial 4, B1",
          prompt: "A force of <b>10 N</b> acts at an angle of <b>60°</b> to a beam, <b>2.0 m</b> from the pivot. Find the <b>moment</b> of the force about the pivot. (You can check your answer on the bar: set F, the distance and the angle.)",
          answer: 17.3,
          tol: 0.31, // the key gives 17 N m (2 s.f.), the worked solution 17.3 N m: both are marked right
          units: "N m",
          hint: "The moment uses the <b>perpendicular</b> distance from the pivot to the force's line of action, not the 2.0 m along the beam.",
          hint2: "d = 2.0 × sin 60° = 1.73 m. Now multiply by the force.",
          mistakes: [
            { answer: 20, feedback: "That is 10 N × 2.0 m. The force is at 60° to the beam, so the perpendicular distance is less than 2.0 m." },
            { answer: 10, feedback: "You used cos 60°. The perpendicular distance from the pivot to the line of action is 2.0 × sin 60°." },
            { answer: 1.73, feedback: "1.73 m is the perpendicular distance. The moment is the force times it." },
            { answer: 8.66, feedback: "You left out the distance. Moment = force × perpendicular distance = 10 × (2.0 × sin 60°)." },
          ],
          explain: "The perpendicular distance from the pivot to the line of action is d = 2.0 × sin 60° = 1.73 m. Moment = F × d = 10 × 1.73 = 17.3 N m (17 N m to 2 significant figures).",
        },
        "ch4-seesaw": {
          when: "after",
          type: "num",
          source: "Tutorial 4, A5",
          prompt: "A <b>uniform metre rule</b> balances on a pivot at its <b>20 cm</b> mark when a <b>150 g</b> mass hangs from its <b>10 cm</b> mark. Find the <b>weight</b> of the metre rule.",
          answer: 0.5,
          answerText: "0.50",
          units: "N",
          hint: "The rule is uniform, so its weight acts at its middle, the 50 cm mark. Take moments about the pivot.",
          hint2: "The 150 g mass weighs 0.150 × 10 = 1.5 N, 0.10 m from the pivot. The rule's weight W acts 0.30 m from the pivot, on the other side.",
          mistakes: [
            { answer: 1.5, feedback: "1.5 N is the weight of the 150 g mass. The rule's weight acts at 50 cm, three times as far from the pivot." },
            { answer: 0.3, feedback: "Measure each distance from the pivot at 20 cm, not from the end of the rule: 0.10 m and 0.30 m." },
            { answer: 0.05, feedback: "Change the mass into a weight first: 0.150 kg × 10 = 1.5 N." },
            { answer: 50, feedback: "150 g is a mass, not a force. Its weight is 0.150 kg × 10 = 1.5 N." },
            { answer: 4.5, feedback: "The distances are the wrong way round. Anticlockwise moment = clockwise moment: 1.5 × 0.10 = W × 0.30." },
          ],
          explain: "The rule is uniform, so its weight W acts at the 50 cm mark, 0.30 m from the pivot. The 150 g mass weighs 0.150 × 10 = 1.5 N and hangs 0.10 m from the pivot on the other side. Principle of moments: 1.5 × 0.10 = W × 0.30, so W = 0.15 ÷ 0.30 = 0.50 N.",
        },
        "ch4-cg": {
          when: "after",
          type: "num",
          source: "Tutorial 4, B4",
          prompt: "A bridge weighs <b>10 000 N</b>. The span between pillars A and B is <b>80.0 m</b>, and the bridge's <b>centre of gravity</b> is <b>43.0 m</b> to the right of A. The bridge is in equilibrium. Find the <b>force exerted by pillar B</b> on the bridge.",
          answer: 5375,
          units: "N",
          hint: "The whole weight of the bridge acts at its centre of gravity. Take moments about A, so the force from pillar A has no moment.",
          hint2: "Clockwise moment of the weight about A = 10 000 × 43.0. The anticlockwise moment of B's force = F × 80.0.",
          mistakes: [
            { answer: 4625, feedback: "That is the force from pillar A (10 000 × 37.0 ÷ 80.0). The question asks for pillar B." },
            { answer: 5000, feedback: "Half the weight would be right only if the centre of gravity were in the middle. It is 43.0 m from A, past the middle." },
            { answer: 18605, feedback: "The distances are the wrong way round: F × 80.0 = 10 000 × 43.0." },
            { answer: 10000, feedback: "Both pillars hold the bridge up, so B carries only part of the weight. Take moments about A." },
          ],
          explain: "The bridge's weight acts at its centre of gravity, 43.0 m from A. Take moments about A: F × 80.0 = 10 000 × 43.0, so F = 430 000 ÷ 80.0 = 5375 N (5380 N to 3 significant figures).",
        },
        "ch4-stability": {
          when: "after",
          type: "mcq",
          source: "Chapter 4, p. 4-34 (Try It!, question 3)", // Tutorial 4 has no stability question
          prompt: "Floor-mounted electric fans have bases that are…",
          choices: ["narrow and heavy", "wide and heavy", "wide and light", "narrow and light"],
          answer: 1,
          hint: "Think of the two ways to make something more stable: what each one does to the base and to the centre of gravity.",
          mistakes: [
            { answer: 0, feedback: "A heavy base is right: it lowers the centre of gravity. But a narrow base tips more easily; a wider base is more stable." },
            { answer: 2, feedback: "A wide base is right. A light base would raise the centre of gravity; a heavy base keeps it low." },
            { answer: 3, feedback: "Both make the fan less stable. A wide base and a low centre of gravity make it more stable." },
          ],
          explain: "An object is more stable when its centre of gravity is lower and its base is broader. A heavy base puts much of the fan's weight low down, which lowers its centre of gravity, and a wide base means it must tilt further before the line of action of its weight passes outside the base. So fans have wide, heavy bases.",
        },
        "ch4-beam": {
          when: "after",
          type: "num",
          source: "Tutorial 4, B2(a)(ii)",
          prompt: "A uniform board AD is <b>5.00 m</b> long and has a weight of <b>48.0 N</b>. It is hinged at A and held up by a vertical rope at B, <b>3.00 m</b> from A. A boy of weight <b>500 N</b> stands at the end D. Find the <b>tension T</b> in the rope.",
          answer: 873,
          units: "N",
          hint: "Take moments about the hinge A, so the hinge's force has no moment. The board is uniform, so its weight acts at its middle.",
          hint2: "Anticlockwise: T × 3.00. Clockwise: the boy's 500 N at 5.00 m and the board's 48.0 N at 2.50 m.",
          mistakes: [
            { answer: 833, feedback: "That leaves out the board's own weight. Add its moment too: 48.0 N acting at the middle, 2.50 m from A." },
            { answer: 913, feedback: "The board is uniform, so its weight acts at its middle (2.50 m from A), not at the end D." },
            { answer: 865, feedback: "The board's weight acts at its middle, 2.50 m from A. 2.00 m is the distance from B to D." },
            { answer: 1310, feedback: "The rope is 3.00 m from A, not 2.00 m." },
            { answer: 548, feedback: "Adding the forces doesn't work here: the rope is not at the end. Take moments about A." },
            { answer: 2620, feedback: "That is the total clockwise moment in N m. Divide by the rope's distance, 3.00 m." },
          ],
          explain: "Take moments about the hinge A. Anticlockwise moment = T × 3.00. Clockwise moments = 500 × 5.00 + 48.0 × 2.50 = 2500 + 120 = 2620 N m. Principle of moments: 3.00 T = 2620, so T = 873 N.",
        },
      },
    },
    build(ctx) {
      spanner(ctx);
      seesaw(ctx);
      lamina(ctx);
      stability(ctx);
      hingedBeam(ctx);
      ctx.chalkboard(0, 21.2, Math.PI, ["Moments", "M = F × d⊥", "clockwise = anticlockwise", "ΣF = 0 and ΣM = 0", "low CG, wide base = stable"]);
    },
  });

  const place = (mesh, a, b) => {
    const d = b.clone().sub(a);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.scale.set(1, d.length(), 1);
    mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  };
  const signed = (M) => `${M >= 0 ? "+" : "−"}${Math.abs(M).toFixed(1)} N m (${Math.abs(M) < 0.05 ? "none" : M > 0 ? "clockwise" : "anticlockwise"})`;

  // ---------------------------------------------------------------------------------------
  // Station A: breaker bar on a rusty nut: moment = F × perpendicular distance (4.1)
  // ---------------------------------------------------------------------------------------
  function spanner(ctx) {
    const NX = 5.4,
      NY = 1.35,
      NZ = 8.6;
    // a steel test rig on the wall: a rusted wheel nut on a bolt through a plate, and a chrome
    // breaker bar on a socket over the nut
    const board = kit.mat("#59616a", { rough: 0.55, metal: 0.6 });
    ctx.batch.box(3.4, 2.3, 0.1, board, NX + RT * 1.1, 1.25, NZ + 0.12);
    ctx.batch.box(0.1, 2.3, 0.1, kit.mat("#2e343b", { metal: 0.5 }), NX + RT * 2.75, 1.15, NZ + 0.2);
    for (const [dx, dy] of [[-0.12, 0.12], [0.12, 0.12], [-0.12, -0.12], [0.12, -0.12]]) ctx.batch.cyl(0.018, 0.018, 0.03, kit.mat("#8a8f96", { metal: 1, rough: 0.3 }), NX + dx, NY + dy, NZ + 0.06, 10, Math.PI / 2); // plate bolts
    ctx.collideBox(NX + RT * 1.1, NZ + 0.12, 3.5, 0.3);
    const rig = new THREE.Group();
    rig.position.set(NX, NY, NZ);
    ctx.group.add(rig);
    const hex = new THREE.Shape();
    for (let k = 0; k <= 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      if (k === 0) hex.moveTo(0.1 * Math.cos(a), 0.1 * Math.sin(a));
      else hex.lineTo(0.1 * Math.cos(a), 0.1 * Math.sin(a));
    }
    const nutGeo = new THREE.ExtrudeGeometry(hex, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 });
    nutGeo.translate(0, 0, -0.035);
    const nut = new THREE.Mesh(nutGeo, kit.mat("#7a4a2a", { metal: 0.45, rough: 0.85 })); // rusted
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 20), kit.mat("#6b6f75", { metal: 0.8, rough: 0.55 }));
    bolt.rotation.x = Math.PI / 2;
    const chrome = kit.mat("#dfe3e7", { metal: 1, rough: 0.12 });
    const bar = new THREE.Group();
    const barMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.0, 16), chrome);
    barMesh.rotation.z = Math.PI / 2;
    barMesh.position.x = (RT * 2.0) / 2 + RT * 0.06;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 24), chrome); // socket over the nut
    head.rotation.x = Math.PI / 2;
    head.position.z = -0.05;
    const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 16), chrome);
    knuckle.position.set(RT * 0.06, 0, -0.05);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 16), kit.mat("#1c1f23", { rough: 0.8 }));
    grip.rotation.z = Math.PI / 2;
    grip.position.x = RT * 1.9;
    bar.add(barMesh, head, knuckle, grip);
    for (let m = 0.5; m <= 2.0 + 1e-9; m += 0.5) {
      const tick = kit.label(`${m.toFixed(1)} m`, { height: 0.09 });
      tick.position.set(RT * m, 0.12, -0.05);
      bar.add(tick);
    }
    rig.add(bolt, nut, bar);
    const aF = kit.arrow("#ff5a5f", { label: "F", radius: 0.03, labelHeight: 0.13 });
    const loa = kit.dashed("#ffd166", { dash: 0.1, gap: 0.06 });
    const perp = kit.dashed("#35c46a", { dash: 0.06, gap: 0.04, radius: 0.009 });
    const perpTag = kit.label("d", { height: 0.12, bg: "rgba(20,60,30,0.85)" });
    const arcT = kit.arc("#ffffff", 0.3);
    const arcTag = kit.label("θ", { height: 0.1 });
    rig.add(aF, loa, perp, perpTag, arcT, arcTag);
    const REQ = 300; // N m to free the rusted nut
    const s = { F: 100, d: 2.0, th: 90, turn: 0, turning: false, last: null };
    const P2 = (u, y) => new V3(RT * u, y, -0.08);
    function draw() {
      bar.rotation.z = s.turn; // the turn is clockwise
      nut.rotation.z = s.turn; // the hex nut's axis is along z, like the bar's pivot
      if (s.turning) {
        aF.visible = loa.visible = perp.visible = perpTag.visible = arcT.visible = arcTag.visible = false;
        return;
      }
      aF.visible = loa.visible = perp.visible = perpTag.visible = arcT.visible = arcTag.visible = true;
      const th = PW.rad(s.th);
      const dir = new V3(RT * Math.cos(th), -Math.sin(th), 0); // angle θ from the bar, turning downward
      const L = Math.max(0.12, s.F / 160);
      const P = P2(s.d, 0);
      aF.userData.set(P.clone().addScaledVector(dir, -L), dir.clone().multiplyScalar(L), `F = ${s.F} N`);
      loa.userData.set(P.clone().addScaledVector(dir, -2.4), P.clone().addScaledVector(dir, 1.2));
      // foot of the perpendicular from the pivot (origin) to the line of action
      const t = -P.clone().setZ(0).dot(dir);
      const foot = P.clone().addScaledVector(dir, t);
      perp.userData.set(new V3(0, 0, -0.08), foot);
      perpTag.position.copy(foot).multiplyScalar(0.5).add(new V3(0, 0.12, -0.05));
      perpTag.userData.set(`d⊥ = ${(s.d * Math.sin(th)).toFixed(2)} m`);
      arcT.userData.set(P, new V3(RT, 0, 0), dir.clone().negate().multiplyScalar(-1));
      arcTag.position.copy(P).add(new V3(RT * 0.38 * Math.cos(th / 2), -0.38 * Math.sin(th / 2), -0.05));
      arcTag.userData.set(`θ = ${s.th}°`);
    }
    draw();
    const moment = () => s.F * s.d * Math.sin(PW.rad(s.th));
    const st = ctx.station({
      id: "ch4-spanner",
      title: "Breaker bar: moment of a force",
      topic: "4.1",
      at: [NX + RT * 1.0, 6.7],
      view: { pos: [NX + RT * 0.95, 1.65, 7.05], look: [NX + RT * 0.95, 1.15, NZ] }, // between the console and the board
      notes: "Ch 4 Examples 1–3, Tutorial A1–A2, B1",
      intro:
        "A force can make things <b>turn</b>. Its turning effect, the <b>moment</b>, is <b>M = F × d</b>, where d is the <b>perpendicular</b> distance from the pivot to the force's <b>line of action</b> (the yellow dashed line). Push further from the pivot, or at 90° to the bar, and the moment grows.",
      challenge: `This nut is rusted solid: it needs a moment of at least <b>${REQ} N m</b> to turn. You can push with <b>at most 160 N</b>. Where and how must you push?`,
      update(dt) {
        if (!s.turning) return;
        s.turn += dt * 1.2;
        if (s.turn >= Math.PI / 2) {
          s.turn = 0;
          s.turning = false;
        }
        draw();
      },
      build(panel) {
        const presets = { ex2: [20, 0.2, 90], ex3a: [200, 2.0, 60], ex3b: [200, 2.0, 150] };
        panel.choice({
          id: "preset",
          label: "Worked examples",
          value: null,
          options: [
            { value: "ex2", label: "Ex 2: 20 N at 0.2 m" },
            { value: "ex3a", label: "Ex 3a: 60°" },
            { value: "ex3b", label: "Ex 3b: 150°" },
          ],
          onChange: (v) => {
            const [F, d, th] = presets[v];
            panel.reg.controls.F.set(F);
            panel.reg.controls.d.set(d);
            panel.reg.controls.th.set(th);
          },
        });
        panel.slider({ id: "F", label: "Force F", min: 0, max: 200, step: 5, value: s.F, fmt: (v) => `${v} N`, onInput: (v) => ((s.F = v), draw()) });
        panel.slider({ id: "d", label: "Distance along the bar", min: 0.2, max: 2.0, step: 0.1, value: s.d, fmt: (v) => `${v.toFixed(1)} m`, onInput: (v) => ((s.d = v), draw()) });
        panel.slider({ id: "th", label: "Angle θ between bar and force", min: 10, max: 170, step: 5, value: s.th, fmt: (v) => `${v}°`, onInput: (v) => ((s.th = v), draw()) });
        panel.button({
          id: "push",
          label: "Push! ↻",
          kind: "go",
          onClick: () => {
            const M = moment();
            // one object per push; a push at a worked example's settings is exploring, not a try
            const example = Object.values(presets).some(([F, d, th]) => F === s.F && Math.abs(d - s.d) < 1e-9 && th === s.th);
            s.last = { M, F: s.F, example };
            if (M >= REQ) s.turning = true;
            else kit.beep("fail");
          },
        });
        panel.readouts([
          { id: "dp", label: "Perpendicular distance" },
          { id: "M", label: "Moment" },
          { id: "last", label: "Last push" },
        ]);
      },
      refresh(panel) {
        const th = PW.rad(s.th);
        panel.set("dp", `d = ${s.d.toFixed(1)} × sin ${s.th}° = <b>${(s.d * Math.sin(th)).toFixed(2)} m</b>`);
        panel.set("M", `M = F × d = ${s.F} × ${(s.d * Math.sin(th)).toFixed(2)} = <b>${moment().toFixed(1)} N m</b> clockwise`);
        panel.set("last", s.last ? (s.last.M >= REQ ? `${s.last.M.toFixed(0)} N m: it turns! ✔` : `${s.last.M.toFixed(0)} N m: not enough, it won't budge`) : "—");
        if (s.last && s.last.M >= REQ && s.last.F <= 160) panel.win();
        else if (s.last && s.last.F > 160) panel.status("That's more than 160 N. Find a smarter way.", "warn");
        else if (s.last && !s.last.example) panel.miss(s.last); // a push within 160 N that doesn't free the nut = one try (over 160 N is a wrong set-up, not a try)
      },
    });
    st.debug = { s, moment };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: 6 m seesaw: principle of moments (4.2)
  // ---------------------------------------------------------------------------------------
  function seesaw(ctx) {
    const CX = 0,
      CZ = 12.6,
      PH = 0.55,
      HALF = 3.0,
      MB = 40; // beam mass, uniform: its weight acts at the pivot
    // playground fulcrum: a painted steel A-frame each side with an axle through the plank
    const pivot = new THREE.Group();
    const frameMat = kit.mat("#ff9f1c", { rough: 0.45, metal: 0.4 });
    for (const sz of [-0.3, 0.3])
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(kit.boxGeo(0.06, PH + 0.1, 0.06, 0.01), frameMat);
        leg.position.set(sx * 0.16, PH / 2 - 0.02, sz);
        leg.rotation.z = sx * 0.3;
        pivot.add(leg);
      }
    const axleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 16), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    axleBar.rotation.x = Math.PI / 2;
    axleBar.position.y = PH;
    const foot = new THREE.Mesh(kit.boxGeo(0.6, 0.04, 0.8, 0.01), kit.mat("#3b3f45", { metal: 0.5, rough: 0.5 }));
    foot.position.y = 0.02;
    pivot.add(axleBar, foot);
    pivot.position.set(CX, 0, CZ);
    ctx.group.add(pivot, (() => {
      const b = kit.blob(1.2, 1.0, 0.7);
      b.position.set(CX, 0.012, CZ);
      return b;
    })());
    ctx.collideBox(CX, CZ, HALF * 2 + 0.2, 0.8);
    const beam = new THREE.Group();
    beam.position.set(CX, PH + 0.03, CZ);
    ctx.group.add(beam);
    const plank = new THREE.Mesh(kit.boxGeo(HALF * 2, 0.07, 0.42, 0.02), kit.mat("#a0703f", { map: kit.tex.wood(), rough: 0.6, tint: 0.25 }));
    beam.add(plank);
    // steel grab handles near each end, as on a playground seesaw
    for (const u of [-2.75, 2.75]) {
      const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 8, 20, Math.PI), kit.mat("#d8dde2", { metal: 1, rough: 0.2 }));
      hdl.position.set(RT * u, 0.035, 0);
      hdl.rotation.y = Math.PI / 2;
      beam.add(hdl);
    }
    for (let u = -3; u <= 3; u += 0.5) {
      const mk = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.075, 0.43), kit.mat(u === 0 ? "#ff9f1c" : "#3b2a1a"));
      mk.position.x = RT * u;
      beam.add(mk);
      if (Number.isInteger(u) && u !== 0) {
        const l = kit.label(`${Math.abs(u)} m`, { height: 0.09 });
        l.position.set(RT * u, 0.12, -0.28);
        beam.add(l);
      }
    }
    const kids = [
      { name: "A", m: 30, u: -2.0, color: "#3a86ff" },
      { name: "B", m: 40, u: 1.0, color: "#ef476f" },
    ].map((k) => {
      // a real child sitting on the plank (Mixamo character, "Sitting Idle"), facing the viewer
      const fig = kit.human(k.name === "A" ? "kate" : "megan", { height: 1.4, clip: "Sitting Idle" }) || kit.person(k.color, { scale: 0.62 });
      fig.rotation.y = Math.PI; // face the viewer
      if (fig.userData.hipsAt) fig.userData.hips = fig.userData.hipsAt("Sitting Idle");
      const tag = kit.label("", { height: 0.12 });
      beam.add(fig, tag);
      return Object.assign(k, { fig, tag });
    });
    const aW = kids.map((k) => {
      const a = kit.arrow("#4ea8ff", { label: "", radius: 0.02, labelHeight: 0.1 });
      beam.add(a);
      return a;
    });
    const s = { th: 0, w: 0, locked: false };
    const TMAX = Math.asin((PH + 0.03) / HALF) * 0.98;
    const netMoment = () => kids.reduce((acc, k) => acc + k.m * g * k.u, 0); // clockwise +
    function draw() {
      beam.rotation.z = s.th;
      kids.forEach((k, i) => {
        if (k.fig.userData.hips) {
          // children of 30-40 kg are about 1.37-1.46 m tall; seat the hips 6 cm above the plank top
          const sc = (1.1 + k.m * 0.009) / 1.4;
          const hp = k.fig.userData.hips;
          k.fig.scale.setScalar(sc);
          // turned to face the viewer (rotation.y = pi): the hips' local (x, z) flips sign
          k.fig.position.set(RT * k.u + hp.x * sc, 0.035 + 0.06 - hp.y * sc, 0.05 + hp.z * sc);
        } else {
          k.fig.position.set(RT * k.u, -0.2, 0);
          k.fig.scale.setScalar(0.5 + k.m * 0.004);
        }
        k.tag.position.set(RT * k.u, 1.35, 0);
        k.tag.userData.set(`${k.name}: ${k.m} kg`);
        aW[i].userData.set(new V3(RT * k.u, 0, 0.3), new V3(-Math.sin(s.th), -Math.cos(s.th), 0).multiplyScalar((k.m * g) / 500), `${(k.m * g).toFixed(0)} N`);
      });
    }
    draw();
    const stepper = PW.makeStepper(1 / 240);
    const st = ctx.station({
      id: "ch4-seesaw",
      title: "Seesaw: principle of moments",
      topic: "4.2",
      at: [0.4, 10.2],
      view: { pos: [0.2, 2.2, 8.4], look: [0.2, 0.9, CZ] },
      notes: "Ch 4 Principle of moments, Examples 4–5, Tutorial A3",
      applet: "moments-seesaw.html",
      intro:
        "Each child's weight makes a moment about the pivot: <b>weight × distance</b>. The seesaw balances when the <b>clockwise moments equal the anticlockwise moments</b>: the <b>principle of moments</b>. A heavy child near the pivot can balance a light child far away.",
      challenge: "Tutorial A3: child <b>A (30 kg)</b> sits at the end of a 4.0 m seesaw, <b>2.0 m</b> left of the pivot. Where must child <b>B (40 kg)</b> sit to balance it? (This board is 6 m long; the answer is the same.)",
      update(dt) {
        stepper(dt, (h) => {
          const M = netMoment();
          const I = (MB * (2 * HALF) ** 2) / 12 + kids.reduce((a, k) => a + k.m * k.u * k.u, 0);
          // pivot friction holds a nearly balanced board still
          if (Math.abs(M) < 15 && Math.abs(s.w) < 0.05 && Math.abs(s.th) < 0.01) {
            s.w = 0;
            s.th *= 0.98;
            return;
          }
          s.w += ((M * Math.cos(s.th)) / I - 1.5 * s.w) * h;
          s.th += s.w * h;
          if (Math.abs(s.th) > TMAX) {
            s.th = Math.sign(s.th) * TMAX;
            s.w = 0;
          }
        });
        draw();
      },
      build(panel) {
        const reset = () => {
          s.th = 0;
          s.w = 0;
          draw();
        };
        kids.forEach((k) => {
          panel.slider({ id: `m${k.name}`, label: `Child ${k.name} mass`, min: 20, max: 60, step: 1, value: k.m, fmt: (v) => `${v} kg`, onInput: (v) => ((k.m = v), reset()) });
          panel.slider({
            id: `u${k.name}`,
            label: `Child ${k.name} seat (− left, + right of pivot)`,
            min: -2.9,
            max: 2.9,
            step: 0.01,
            value: k.u,
            fmt: (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)} m`,
            onInput: (v) => ((k.u = v), reset()),
          });
        });
        panel.readouts([
          { id: "cw", label: "Clockwise moments" },
          { id: "acw", label: "Anticlockwise moments" },
          { id: "net", label: "Net moment" },
          { id: "state", label: "Seesaw" },
        ]);
      },
      refresh(panel) {
        const cw = kids.filter((k) => k.u > 0);
        const acw = kids.filter((k) => k.u < 0);
        const txt = (list) => (list.length ? list.map((k) => `${k.m} × 10 × ${Math.abs(k.u).toFixed(2)}`).join(" + ") + ` = <b>${list.reduce((a, k) => a + k.m * g * Math.abs(k.u), 0).toFixed(0)} N m</b>` : "0");
        panel.set("cw", txt(cw));
        panel.set("acw", txt(acw));
        const M = netMoment();
        panel.set("net", signed(M));
        const level = Math.abs(s.th) < 0.01 && Math.abs(M) < 15;
        panel.set("state", level ? "<b style='color:#35c46a'>balanced ✔</b>" : s.th > 0 ? "tips clockwise (right side down)" : "tips anticlockwise (left side down)");
        const A = kids[0],
          B = kids[1];
        const setup = A.m === 30 && Math.abs(A.u + 2.0) < 0.005 && B.m === 40;
        if (setup && level && B.u > 0) panel.win();
        else if (!setup) panel.status("For the challenge keep A at 30 kg, −2.00 m, and B at 40 kg.", "warn");
      },
    });
    st.debug = { s, kids, netMoment };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: hanging lamina: centre of gravity (4.3)
  // ---------------------------------------------------------------------------------------
  function lamina(ctx) {
    const SX = -4.6,
      SZ = 8.8,
      PY = 2.3;
    // a tall retort stand: heavy base plate, steel rod, boss head and an arm holding the pin
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    const rodMat = kit.mat("#cfd4d9", { metal: 1, rough: 0.22 });
    ctx.batch.cyl(0.03, 0.03, PY + 0.25, rodMat, SX - RT * 0.9, (PY + 0.25) / 2, SZ + 0.15, 16);
    ctx.batch.cyl(0.02, 0.02, 0.95, rodMat, SX - RT * 0.45, PY + 0.15, SZ + 0.15, 12, 0, Math.PI / 2);
    ctx.batch.box(0.11, 0.09, 0.09, dark, SX - RT * 0.9, PY + 0.15, SZ + 0.15); // boss head
    ctx.batch.box(0.6, 0.05, 0.5, kit.mat("#20364f", { metal: 0.5, rough: 0.45 }), SX - RT * 0.9, 0.025, SZ + 0.15);
    ctx.collideBox(SX, SZ + 0.1, 2.0, 0.7);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), kit.mat("#c9d1d9", { metal: 0.9 }));
    pin.rotation.x = Math.PI / 2;
    pin.position.set(SX, PY, SZ);
    ctx.group.add(pin);
    // Shapes in card coordinates (a to the viewer's right, b up), metres.
    const shapes = {
      card: { pts: [[-0.55, 0.35], [0.1, 0.62], [0.62, 0.2], [0.35, -0.55], [-0.35, -0.42]], holes: [[-0.42, 0.27], [0.08, 0.5], [0.46, 0.14]] },
      ring: { ring: [0.45, 0.28], holes: [[0, 0.365], [0.316, -0.183], [-0.316, -0.183]] },
    };
    const L = (a, b, z = 0) => new V3(RT * a, b, z); // card coords -> local coords
    function polyProps(p) {
      // area centroid and polar moment about the centroid (per unit mass) of a uniform polygon
      let A = 0,
        cx = 0,
        cy = 0;
      for (let i = 0; i < p.length; i++) {
        const [x0, y0] = p[i],
          [x1, y1] = p[(i + 1) % p.length];
        const c = x0 * y1 - x1 * y0;
        A += c;
        cx += (x0 + x1) * c;
        cy += (y0 + y1) * c;
      }
      A /= 2;
      cx /= 6 * A;
      cy /= 6 * A;
      let J = 0;
      for (let i = 0; i < p.length; i++) {
        const x0 = p[i][0] - cx,
          y0 = p[i][1] - cy,
          x1 = p[(i + 1) % p.length][0] - cx,
          y1 = p[(i + 1) % p.length][1] - cy;
        J += (x0 * y1 - x1 * y0) * (x0 * x0 + x0 * x1 + x1 * x1 + y0 * y0 + y0 * y1 + y1 * y1);
      }
      return { cg: [cx, cy], Jc: Math.abs(J / 12 / A) };
    }
    // stiff brown card: fibres and faint flutes (extrude UVs are in metres, one tile per metre)
    const cardTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      const x = c.getContext("2d");
      x.fillStyle = "#c79d62";
      x.fillRect(0, 0, 512, 512);
      const rnd = PW.makeRng(404);
      for (let i = 0; i < 5000; i++) {
        const v = rnd();
        x.fillStyle = v < 0.5 ? `rgba(120,84,40,${0.1 + rnd() * 0.15})` : `rgba(235,205,160,${0.1 + rnd() * 0.15})`;
        x.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 5, 1);
      }
      for (let yy = 0; yy < 512; yy += 9) {
        x.fillStyle = "rgba(100,70,35,0.06)";
        x.fillRect(0, yy, 512, 3);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    })();
    const cardMat = kit.mat("#ffffff", { rough: 0.9, side: THREE.DoubleSide, map: cardTex });
    const body = new THREE.Group(); // at the pin; rotation.z = swing angle (clockwise +)
    body.position.set(SX, PY, SZ - 0.02);
    ctx.group.add(body);
    const card = new THREE.Group(); // everything in card coordinates, offset so the chosen hole sits on the pin
    body.add(card);
    const plumb = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), kit.mat("#f4f1ea"));
    const bob = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.08, 12), kit.mat("#c9a227", { metal: 0.8, rough: 0.3 }));
    bob.rotation.x = Math.PI;
    place(plumb, new V3(SX, PY, SZ - 0.05), new V3(SX, PY - 1.05, SZ - 0.05));
    bob.position.set(SX, PY - 1.09, SZ - 0.05);
    ctx.group.add(plumb, bob);
    const s = { shape: "card", hole: 0, phi: 0, w: 0, lines: new Set(), settled: false };
    let props = null,
      holeDots = [];
    const cgMark = kit.label("CG", { height: 0.1, bg: "rgba(215,38,61,0.9)" });
    // CG relative to the pin, in local (x, y) before the swing rotation
    const rel = () => {
      const [ha, hb] = shapes[s.shape].holes[s.hole];
      return [RT * (props.cg[0] - ha), props.cg[1] - hb];
    };
    function hang(i) {
      s.hole = i;
      const [ha, hb] = shapes[s.shape].holes[i];
      card.position.copy(L(-ha, -hb));
      holeDots.forEach((d, k) => d.material.color.set(k === i ? "#111111" : "#5a4a3a"));
      const [rx, ry] = rel();
      const eq = Math.atan2(-rx, -ry); // swing angle that puts the CG straight below the pin
      s.phi = eq + 0.6; // let go 0.6 rad away from balance, so it swings
      s.w = 0;
      s.settled = false;
      body.rotation.z = s.phi;
    }
    function buildShape() {
      card.clear();
      holeDots = [];
      s.lines.clear();
      const sh = shapes[s.shape];
      let shape;
      if (sh.ring) {
        const [R, r] = sh.ring;
        shape = new THREE.Shape();
        shape.absarc(0, 0, R, 0, Math.PI * 2, false);
        const hole = new THREE.Path();
        hole.absarc(0, 0, r, 0, Math.PI * 2, true);
        shape.holes.push(hole);
        props = { cg: [0, 0], Jc: (R * R + r * r) / 2 };
      } else {
        shape = new THREE.Shape(sh.pts.map(([a, b]) => new THREE.Vector2(RT * a, b)));
        props = polyProps(sh.pts);
      }
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false });
      geo.translate(0, 0, -0.006);
      card.add(new THREE.Mesh(geo, cardMat));
      sh.holes.forEach(([a, b], i) => {
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.025, 16), kit.matU("#5a4a3a"));
        dot.position.copy(L(a, b, -0.008));
        dot.rotation.y = Math.PI;
        card.add(dot);
        holeDots.push(dot);
        const tag = kit.label(`${i + 1}`, { height: 0.07 });
        tag.position.copy(L(a, b + 0.07, -0.03));
        card.add(tag);
      });
      cgMark.visible = false;
      cgMark.position.copy(L(props.cg[0], props.cg[1], -0.03));
      card.add(cgMark);
      hang(0);
    }
    function markLine() {
      // world-down expressed in the swung card's axes, drawn from the hole across the card
      const d = new V3(-Math.sin(s.phi), -Math.cos(s.phi), 0);
      const [ha, hb] = shapes[s.shape].holes[s.hole];
      const h0 = L(ha, hb, -0.009);
      const key = `${s.shape}:${s.hole}`;
      if (s.lines.has(key)) return;
      s.lines.add(key);
      const ln = new THREE.Mesh(new THREE.BoxGeometry(0.008, 1, 0.004), kit.basic("#1b1b1b"));
      place(ln, h0.clone().addScaledVector(d, -0.08), h0.clone().addScaledVector(d, 1.3));
      card.add(ln);
      if (s.lines.size >= 2) cgMark.visible = true;
    }
    buildShape();
    const stepper = PW.makeStepper(1 / 480);
    const st = ctx.station({
      id: "ch4-cg",
      title: "Hanging lamina: find the CG",
      topic: "4.3",
      at: [SX, 7.0],
      view: { pos: [SX, 1.95, 6.5], look: [SX, 1.75, SZ] },
      notes: "Ch 4 Centre of gravity, Example 6",
      applet: "centre-of-gravity.html",
      intro:
        "Earth pulls on every bit of the card, but the total <b>weight acts at one point</b>: the <b>centre of gravity (CG)</b>. A freely hanging object swings until its CG is <b>directly below</b> the pin, so a plumb line through the pin always passes through the CG. Hang it from two holes and the lines cross at the CG.",
      challenge: "Hang the card from <b>two different holes</b>. Each time it settles, the plumb line leaves a pencil mark. Where the marks cross is the CG.",
      pickables: [body],
      onPick() {
        const n = shapes[s.shape].holes.length;
        const next = (s.hole + 1) % n;
        const c = PW.ui.panel && PW.ui.panel.reg.controls.hole;
        if (c) c.set(next);
        else hang(next);
      },
      update(dt) {
        stepper(dt, (h) => {
          const [rx, ry] = rel();
          const I = props.Jc + rx * rx + ry * ry; // per unit mass, about the pin
          const wx = rx * Math.cos(s.phi) - ry * Math.sin(s.phi); // CG x-offset from the pin, world axes
          s.w += ((-g * wx) / I - 0.8 * s.w) * h; // gravity's torque about +z (per unit mass) = -g x
          s.phi += s.w * h;
        });
        body.rotation.z = s.phi;
        if (!s.settled && Math.abs(s.w) < 0.003) {
          const [rx, ry] = rel();
          if (Math.abs(rx * Math.cos(s.phi) - ry * Math.sin(s.phi)) < 0.003) {
            s.settled = true;
            markLine();
          }
        }
      },
      build(panel) {
        panel.choice({
          id: "shape",
          label: "Object",
          value: s.shape,
          options: [
            { value: "card", label: "Odd-shaped card" },
            { value: "ring", label: "Ring" },
          ],
          onChange: (v) => {
            s.shape = v;
            buildShape();
          },
        });
        panel.choice({
          id: "hole",
          label: "Hang it from hole…",
          value: 0,
          options: [0, 1, 2].map((i) => ({ value: i, label: `${i + 1}` })),
          onChange: (v) => hang(v),
        });
        panel.readouts([
          { id: "state", label: "Swinging?" },
          { id: "lines", label: "Pencil lines drawn" },
          { id: "cg", label: "Centre of gravity" },
        ]);
      },
      refresh(panel) {
        panel.set("state", s.settled ? "settled: CG straight below the pin" : "swinging…");
        panel.set("lines", `${s.lines.size}`);
        panel.set("cg", s.lines.size >= 2 ? (s.shape === "ring" ? "<b>in the empty middle</b>, not on the ring at all!" : "<b>where the lines cross</b> (red marker)") : "hang it from another hole");
        if (s.shape === "card" && s.lines.size >= 2) panel.win();
      },
    });
    st.debug = { s, hang, rel, props: () => props };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: stability: tilt-table bus + three cones (4.4)
  // ---------------------------------------------------------------------------------------
  function stability(ctx) {
    const TX = -4.4,
      TZ = 17.8,
      TH = 0.7;
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    ctx.batch.box(1.8, TH - 0.1, 1.4, dark, TX, (TH - 0.1) / 2, TZ);
    ctx.collideBox(TX, TZ, 1.9, 1.5);
    const hinge = new THREE.Group(); // tilts about its z-axis at the viewer's-right table edge
    hinge.position.set(TX + RT * 0.8, TH, TZ);
    ctx.group.add(hinge);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 1.3), kit.mat("#c9d1d9", { metal: 0.4, rough: 0.5 }));
    plat.position.set(-RT * 0.8, 0.02, 0);
    const stop = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 1.3), dark);
    stop.position.set(RT * 0.02 + -RT * 0.02, 0.05, 0);
    hinge.add(plat, stop);
    const bus = new THREE.Group(); // pivot group sits at the bus's downhill wheel line
    const busBody = new THREE.Group();
    bus.add(busBody);
    hinge.add(bus);
    const TRACK = { narrow: 0.4, wide: 0.6 };
    const s = { tilt: 0, luggage: ["floor", "floor", "roof", "roof"], track: "narrow", fall: 0, fw: 0, fallen: false, best: null };
    const HB = 0.3,
      MBUS = 10,
      MBAG = 2;
    const cgH = () => (MBUS * HB + s.luggage.reduce((a, l) => a + MBAG * (l === "roof" ? 0.62 : 0.12), 0)) / (MBUS + MBAG * 4);
    const tipAngle = () => PW.deg(Math.atan(TRACK[s.track] / 2 / cgH()));
    const bags = [];
    const cgBall = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), kit.basic("#d7263d"));
    const cgLine = kit.dashed("#d7263d", { radius: 0.005 });
    ctx.group.add(cgLine);
    function buildBus() {
      busBody.clear();
      bags.length = 0;
      const w = TRACK[s.track] + 0.06;
      const shell = new THREE.Mesh(kit.boxGeo(w, 0.42, 1.0, 0.05), new THREE.MeshPhysicalMaterial({ color: "#ff9f1c", roughness: 0.35, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }));
      shell.position.y = 0.33;
      const glass = new THREE.Mesh(kit.boxGeo(w + 0.012, 0.12, 0.9, 0.02), new THREE.MeshPhysicalMaterial({ color: "#101820", roughness: 0.05, clearcoat: 1 }));
      glass.position.y = 0.42;
      const rack = new THREE.Mesh(kit.boxGeo(w - 0.04, 0.02, 0.9), kit.mat("#c9d1d9", { metal: 1, rough: 0.3 })); // chrome roof rack
      rack.position.y = 0.55;
      busBody.add(shell, glass, rack);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20), [kit.mat("#15181c", { rough: 0.85 }), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 })]); // tyre with hub caps
          wh.rotation.z = Math.PI / 2;
          wh.position.set((sx * TRACK[s.track]) / 2, 0.07, sz * 0.35);
          busBody.add(wh);
        }
      s.luggage.forEach((l, i) => {
        const b = new THREE.Mesh(kit.boxGeo(0.16, 0.1, 0.18, 0.02), kit.mat(["#2b4c7e", "#8c2f39", "#2f6b4a", "#5a3e7a"][i], { rough: 0.45, metal: 0.1 })); // hard-shell suitcases
        b.position.set(0, l === "roof" ? 0.62 : 0.12, -0.33 + i * 0.22);
        busBody.add(b);
        bags.push(b);
      });
      busBody.add(cgBall);
      // the bus pivots about its downhill wheels (at the hinge side, the viewer's right)
      busBody.position.set(-RT * (TRACK[s.track] / 2), 0, 0);
      bus.position.set(-RT * 0.8 + RT * (TRACK[s.track] / 2), 0.04, 0);
    }
    buildBus();
    // cones: stable (base down), unstable (on its tip), neutral (on its side)
    const CX = TX + RT * 2.2;
    ctx.batch.box(1.0, TH - 0.1, 1.4, dark, CX, (TH - 0.1) / 2, TZ);
    ctx.collideBox(CX, TZ, 1.1, 1.5);
    const coneMat = kit.mat("#ff6a13", { rough: 0.55 }); // traffic-cone orange
    const cones = ["stable", "unstable", "neutral"].map((kind, i) => {
      const gp = new THREE.Group();
      gp.position.set(CX, TH, TZ - 0.45 + i * 0.45);
      const cone = kit.lathe([[0, -0.13], [0.1, -0.13], [0.015, 0.125], [0, 0.13]], coneMat, 28); // straight taper, as ConeGeometry(0.1, 0.26) was
      const band = kit.lathe([[0.0547, 0.012], [0.0357, 0.07], [0.0357, 0.071], [0.0547, 0.013]], kit.mat("#f4f4f0", { rough: 0.3, emissive: "#222222" }), 28); // reflective band
      cone.add(band);
      const holder = new THREE.Group();
      holder.add(cone);
      if (kind === "stable") cone.position.y = 0.13;
      if (kind === "unstable") {
        cone.rotation.z = Math.PI;
        cone.position.y = 0.13;
      }
      if (kind === "neutral") {
        cone.rotation.z = Math.PI / 2 - Math.atan(0.1 / 0.26);
        cone.position.y = 0.09;
      }
      gp.add(holder);
      const tag = kit.label(kind, { height: 0.08 });
      tag.position.set(0, 0.42, 0);
      gp.add(tag);
      ctx.group.add(gp);
      return { kind, holder, t: -1 };
    });
    function draw() {
      hinge.rotation.z = PW.rad(s.tilt); // +z rotation looks clockwise: the left side rises about the right-hand hinge
      bus.rotation.z = s.fall; // tips clockwise, over the downhill (right) wheels
      const h = cgH();
      cgBall.position.set(0, h, -0.53); // on the face towards the viewer
      // the line of action of the weight: straight DOWN in the world from the CG
      ctx.group.updateMatrixWorld(true);
      const p = ctx.group.worldToLocal(cgBall.getWorldPosition(new V3()));
      cgLine.userData.set(p, p.clone().setY(TH - 0.12));
    }
    draw();
    const stepper = PW.makeStepper(1 / 480);
    const st = ctx.station({
      id: "ch4-stability",
      title: "Tilt test: don’t tip the bus",
      topic: "4.4",
      at: [TX + RT * 1.0, 15.9],
      view: { pos: [TX + RT * 1.0, 1.9, 15.2], look: [TX + RT * 1.0, 0.9, TZ] },
      notes: "Ch 4 Stability, types of equilibrium, Example 12",
      intro:
        "The bus stays up while the vertical line down from its <b>CG</b> (red dashed line) lands <b>between its wheels</b>. Tilt too far and the line passes outside the wheels: the weight then makes a moment that tips it over. A <b>lower CG</b> or a <b>wider base</b> means more stability. That's why coaches carry luggage underneath.",
      challenge: "Load all four suitcases so the bus survives a <b>35° tilt</b> (narrow wheels). Then tilt it to 35° to prove it.",
      update(dt) {
        const tipAt = tipAngle();
        if (!s.fallen && s.tilt > tipAt + 1e-9) s.fallen = true;
        if (s.fallen && s.fall < Math.PI / 2 - PW.rad(s.tilt)) {
          stepper(dt, (h) => {
            s.fw += (g / Math.max(0.2, cgH())) * Math.sin(PW.rad(s.tilt) + s.fall - PW.rad(tipAt)) * h;
            s.fall = Math.min(Math.PI / 2 - PW.rad(s.tilt), s.fall + s.fw * h);
          });
        }
        cones.forEach((c) => {
          if (c.t < 0) return;
          c.t += dt;
          const t = c.t;
          if (c.kind === "stable") c.holder.rotation.x = 0.35 * Math.exp(-2.5 * t) * Math.cos(9 * t);
          if (c.kind === "unstable") c.holder.rotation.x = Math.min(Math.PI / 2 + 0.2, 0.1 * Math.exp(3.2 * t));
          if (c.kind === "neutral") c.holder.rotation.y = Math.min(1.4, t * 1.6) * (1 - Math.exp(-2 * t));
          if (t > 4 && c.kind !== "unstable") c.t = -1;
        });
        draw();
      },
      build(panel) {
        const rebuild = () => {
          s.tilt = 0;
          s.fall = 0;
          s.fw = 0;
          s.fallen = false;
          s.fallTok = null;
          panel.reg.controls.tilt && (panel.reg.controls.tilt.el.value = 0);
          buildBus();
          draw();
        };
        s.luggage.forEach((l, i) =>
          panel.choice({
            id: `bag${i + 1}`,
            label: `Suitcase ${i + 1}`,
            value: l,
            options: [
              { value: "roof", label: "Roof rack" },
              { value: "floor", label: "Under the floor" },
            ],
            onChange: (v) => ((s.luggage[i] = v), rebuild()),
          }),
        );
        panel.choice({
          id: "track",
          label: "Wheels",
          value: s.track,
          options: [
            { value: "narrow", label: "Narrow (0.40 m)" },
            { value: "wide", label: "Wide (0.60 m)" },
          ],
          onChange: (v) => ((s.track = v), rebuild()),
        });
        panel.slider({
          id: "tilt",
          label: "Tilt the table",
          min: 0,
          max: 60,
          step: 1,
          value: 0,
          fmt: (v) => `${v}°`,
          onInput: (v) => {
            if (s.fallen) return;
            s.tilt = v;
            if (v > tipAngle()) s.fallen = true; // decided now, not on the next physics tick
            if (!s.best || v > s.best) s.best = v;
            draw();
          },
        });
        const row = panel.row();
        panel.button({ id: "reset", label: "Stand it back up", row, onClick: rebuild });
        panel.button({ id: "nudge", label: "Nudge the cones", row, onClick: () => cones.forEach((c) => (c.t = 0)) });
        panel.readouts([
          { id: "cg", label: "Height of CG" },
          { id: "tip", label: "It tips over beyond" },
          { id: "state", label: "Bus" },
          { id: "cones", label: "Cones" },
        ]);
      },
      refresh(panel) {
        panel.set("cg", `${(cgH() * 100).toFixed(1)} cm above the road`);
        panel.set("tip", `tan⁻¹(${(TRACK[s.track] / 2).toFixed(2)} ÷ ${cgH().toFixed(3)}) = <b>${tipAngle().toFixed(1)}°</b>`);
        panel.set("state", s.fallen ? "<b style='color:#ff6b6b'>tipped over!</b>" : `upright at ${s.tilt}°`);
        panel.set("cones", "stable returns · unstable falls away · neutral stays where it rolls");
        const allLoaded = s.luggage.length === 4;
        if (allLoaded && s.track === "narrow" && !s.fallen && s.tilt >= 35 && tipAngle() >= s.tilt) panel.win();
        else if (s.fallen) {
          panel.status("Tipped! Move heavy suitcases lower to bring the CG down.", "warn");
          if (s.track === "narrow") panel.miss(s.fallTok || (s.fallTok = {})); // one tip-over on the challenge's narrow wheels = one try (wide wheels are exploring)
        }
      },
    });
    st.debug = { s, cgH, tipAngle };
  }

  // ---------------------------------------------------------------------------------------
  // Station E: hinged beam: both conditions for equilibrium (4.4, Example 10)
  // ---------------------------------------------------------------------------------------
  function hingedBeam(ctx) {
    const HX = 6.4,
      HZ = 17.6,
      HY = 1.45;
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    ctx.batch.box(0.25, HY + 0.4, 0.3, dark, HX, (HY + 0.4) / 2, HZ + 0.1);
    ctx.collideBox(HX, HZ + 0.1, 0.4, 0.4);
    const beam = new THREE.Group();
    beam.position.set(HX, HY, HZ);
    ctx.group.add(beam);
    const presets = {
      ex10: { L: 2.5, W: 80, cg: 1.0, label: "Example 10: non-uniform beam, 80 N, CG 1.0 m from A" },
      a4: { L: 2.0, W: 10, cg: 1.0, label: "Tutorial A4: uniform rod, 10 N, 2.0 m" },
    };
    const s = { k: "ex10", P: 20, th: 0, w: 0 };
    let plank = null;
    const aW = kit.arrow("#4ea8ff", { label: "W", radius: 0.022, labelHeight: 0.11 });
    const aP = kit.arrow("#35c46a", { label: "P", radius: 0.022, labelHeight: 0.11 });
    const aR = kit.arrow("#ffd166", { label: "R", radius: 0.022, labelHeight: 0.11 });
    const tagA = kit.label("A (hinge)", { height: 0.1 }),
      tagB = kit.label("B", { height: 0.1 });
    beam.add(aW, aP, aR, tagA, tagB);
    const hingeKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 16), kit.mat("#c9d1d9", { metal: 0.9 }));
    hingeKnob.rotation.x = Math.PI / 2;
    beam.add(hingeKnob);
    // P is applied by a spring balance (newton meter) hanging from a stand arm above end B
    const TOPB = HY + 1.05; // top hook of the balance
    const stand = new THREE.Group();
    ctx.group.add(stand);
    const balance = new THREE.Group();
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 20, 1, true), kit.glass({ opacity: 0.35, color: "#e8f2f8" }));
    bBody.position.y = -0.2;
    const bCapT = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.03, 20), kit.mat("#d8dde2", { metal: 1, rough: 0.25 }));
    bCapT.position.y = -0.02;
    const bCapB = bCapT.clone();
    bCapB.position.y = -0.38;
    const bScale = kit.textPlane([{ text: "0   20   40   60   80 N", size: 30, bold: true, color: "#1b1b1b", align: "center" }], 0.3, 0.03, { bg: "#f4f1ea", valign: "middle" });
    bScale.rotation.set(0, Math.PI, Math.PI / 2);
    bScale.position.set(0, -0.2, -0.031);
    const bSpring = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 121 }, (_, i) => new V3(Math.cos(i * 0.9) * 0.018, -i / 120, Math.sin(i * 0.9) * 0.018))), 240, 0.0022, 6),
      kit.mat("#c9d1d9", { metal: 1, rough: 0.3 }),
    );
    const bPointer = new THREE.Mesh(kit.boxGeo(0.05, 0.006, 0.01), kit.mat("#d7263d", { rough: 0.4 }));
    const bRod = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 8), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    const bHook = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0035, 6, 16, Math.PI * 1.5), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    balance.add(bBody, bCapT, bCapB, bScale, bSpring, bPointer, bRod, bHook);
    ctx.group.add(balance);
    function build() {
      if (plank) beam.remove(plank);
      const p = presets[s.k];
      plank = new THREE.Mesh(kit.boxGeo(p.L, 0.1, 0.16, 0.012), kit.mat("#a0703f", { map: kit.tex.wood(), rough: 0.6, tint: 0.25 }));
      plank.position.x = (RT * p.L) / 2;
      beam.add(plank);
      // stand: a floor rod just beyond B, with an arm reaching over B's end
      stand.clear();
      const rodMat = kit.mat("#cfd4d9", { metal: 1, rough: 0.22 });
      const sx = HX + RT * (p.L + 0.35),
        sz = HZ + 0.22;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, TOPB + 0.1, 14), rodMat);
      post.position.set(sx, (TOPB + 0.1) / 2, sz);
      const base = new THREE.Mesh(kit.boxGeo(0.4, 0.05, 0.3, 0.01), kit.mat("#20364f", { metal: 0.5, rough: 0.45 }));
      base.position.set(sx, 0.025, sz);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 10), rodMat);
      const a0 = new V3(sx, TOPB + 0.05, sz),
        a1 = new V3(HX + RT * p.L, TOPB + 0.05, HZ);
      place(arm, a0, a1);
      stand.add(post, base, arm);
      balance.position.set(HX + RT * p.L, TOPB, HZ);
    }
    build();
    const net = () => {
      const p = presets[s.k];
      return p.W * p.cg - s.P * p.L; // clockwise +
    };
    function draw() {
      const p = presets[s.k];
      beam.rotation.z = s.th;
      const S = 1 / 90;
      aW.userData.set(new V3(RT * p.cg, 0, 0.12), new V3(0, -p.W * S * 2, 0).applyAxisAngle(new V3(0, 0, 1), -s.th), `W = ${p.W} N`);
      aP.userData.set(new V3(RT * p.L, 0, 0.12), new V3(0, s.P * S * 2, 0).applyAxisAngle(new V3(0, 0, 1), -s.th), `P = ${s.P} N`);
      const R = p.W - s.P;
      aR.visible = Math.abs(R) > 0.01;
      aR.userData.set(new V3(0, 0, 0.12), new V3(0, R * S * 2, 0).applyAxisAngle(new V3(0, 0, 1), -s.th), `R = ${R.toFixed(0)} N`);
      tagA.position.set(0, 0.35, 0.1);
      tagB.position.set(RT * p.L, 0.25, 0.1);
      // spring balance: spring stretches in proportion to P; the hook rod reaches B's end
      const bx = RT * p.L * Math.cos(s.th),
        by = RT * p.L * Math.sin(s.th); // B's end relative to the hinge (clockwise th drops it)
      const ext = 0.26 * PW.clamp(s.P / 80, 0, 1);
      bSpring.scale.set(1, 0.05 + ext, 1);
      bSpring.position.y = -0.035;
      bPointer.position.y = -0.035 - (0.05 + ext);
      const rodTop = -0.035 - (0.05 + ext);
      const tip = new V3(HX + bx, HY + by + 0.05, HZ).sub(balance.position); // hook just above the plank
      const top = new V3(0, rodTop, 0);
      place(bRod, top, tip);
      bHook.position.copy(tip).add(new V3(0, -0.012, 0));
      balance.visible = s.P > 0;
    }
    draw();
    const stepper = PW.makeStepper(1 / 240);
    const LIM = 0.35;
    const st = ctx.station({
      id: "ch4-beam",
      title: "Hinged beam: equilibrium",
      topic: "4.4",
      at: [HX + RT * 1.2, 15.6],
      view: { pos: [HX + RT * 1.25, 1.9, 14.3], look: [HX + RT * 1.2, 1.3, HZ] },
      notes: "Ch 4 Example 10, Tutorial A4",
      intro:
        "For an object to be in <b>equilibrium</b>, two things must be true: the <b>net moment is zero</b> (it doesn't turn) <i>and</i> the <b>net force is zero</b> (it doesn't move). Take moments about the hinge A to find P, then use up-forces = down-forces to find the hinge reaction R.",
      challenge: "Example 10: find the upward force <b>P</b> at end B that holds the beam <b>horizontal</b>.",
      update(dt) {
        stepper(dt, (h) => {
          const p = presets[s.k];
          const M = net() * Math.cos(s.th);
          const I = ((p.W / g) * p.L * p.L) / 3;
          if (Math.abs(net()) < 1e-9 && Math.abs(s.w) < 0.02) {
            s.w = 0;
            s.th *= 0.97;
            return;
          }
          s.w += (M / I - 2.0 * s.w) * h;
          s.th = PW.clamp(s.th + s.w * h, -LIM, LIM);
          if (Math.abs(s.th) >= LIM) s.w = 0;
        });
        draw();
      },
      build(panel) {
        panel.choice({
          id: "k",
          label: "Beam",
          value: s.k,
          options: [
            { value: "ex10", label: "Example 10" },
            { value: "a4", label: "Tutorial A4" },
          ],
          onChange: (v) => {
            s.k = v;
            s.th = 0;
            s.w = 0;
            build();
            draw();
          },
        });
        panel.slider({ id: "P", label: "Upward force P at B", min: 0, max: 80, step: 1, value: s.P, fmt: (v) => `${v} N`, onInput: (v) => (s.P = v) });
        panel.readouts([
          { id: "desc", label: "Beam" },
          { id: "mom", label: "Moments about A" },
          { id: "R", label: "Hinge reaction R" },
          { id: "state", label: "Beam" },
        ]);
      },
      refresh(panel) {
        const p = presets[s.k];
        panel.set("desc", p.label);
        panel.set("mom", `${p.W} × ${p.cg.toFixed(1)} − ${s.P} × ${p.L.toFixed(1)} = <b>${signed(net())}</b>`);
        panel.set("R", `R = W − P = ${p.W} − ${s.P} = <b>${(p.W - s.P).toFixed(0)} N</b> upward`);
        const level = Math.abs(net()) < 1e-9;
        panel.set("state", level ? "<b style='color:#35c46a'>horizontal ✔</b>" : net() > 0 ? "B end drops (clockwise)" : "B end rises (anticlockwise)");
        if (level && s.k === "ex10") panel.win();
      },
    });
    st.debug = { s, net };
  }
})();
