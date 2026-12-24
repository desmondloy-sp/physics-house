/* Room 3: Forces & Newton's Laws (notes Chapter 3). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right

  PW.registerRoom({
    index: 2,
    title: "Forces & Newton’s Laws",
    short: "Forces",
    color: "#ef476f",
    summary: ["Forces are vectors: add them tip-to-tail", "Net force = mass × acceleration", "Action and reaction come in pairs"],
    // Quests: each is one of this room's challenges plus a question from Tutorial 3 (answers from its
    // key, checked against the corrected worked solutions). Kate also looks after Room 8.
    quest: {
      giver: { who: "kate", name: "Kate", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Kate. This room is Chapter 3: forces and Newton's three laws.",
        "There are five quests here. Each one is an experiment at a console plus a question from Tutorial 3. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the skaters, is the room trial.",
      ],
      again: "Welcome back to the forces room.",
      outro: "That's every quest in the forces room. Newton would be proud. Your trophy in the atrium is lit.",
      order: ["ch3-forcetable", "ch3-ice", "ch3-fma", "ch3-pulley", "ch3-skaters"],
      // Explorer (unlocks when every quest here is done): an unbalanced force changes velocity at a steady rate
      explorer: {
        station: "ch3-ice",
        title: "Stop in 2.0 seconds",
        task: "On the <b>rough mat</b>, launch the puck so that it comes to rest exactly <b>2.0 s</b> after the push, without touching the boards.",
        hint: "Friction on the mat slows the puck by 1 m/s every second.",
        done: "Losing 1 m/s every second, a puck launched at 2.0 m/s stops after 2.0 s. It slides ½ × 2.0 × 2.0 = 2.0 m, the area under its v-t graph.",
        check(st) {
          const s = st.debug.s;
          return !!s.result && s.rough && !s.result.bounced && Math.abs(s.result.t - 2.0) <= 0.02;
        },
      },
      questions: {
        "ch3-forcetable": {
          when: "before",
          type: "num",
          // A2(b), not A2(a): this table has a button that loads A2(a) and shows its resultant
          source: "Tutorial 3, A2(b)",
          prompt: "Two forces act on an object: <b>15 N</b>, and <b>20 N</b> at <b>150°</b> to it. What is the <b>magnitude</b> of the resultant force? (Predict it, then set F1 = 15 N at 0° and F2 = 20 N at 150° on this table to check.)",
          answer: 10.3,
          units: "N",
          hint: "Put them tip to tail. The angle between them is wide, so they partly cancel: the resultant is smaller than 20 N.",
          hint2: "Resolve: along the 15 N force, 15 + 20 cos 150° = −2.32 N; at right angles to it, 20 sin 150° = 10.0 N. Then R² = Rx² + Ry².",
          mistakes: [
            { answer: 35, feedback: "You added them as if they pointed the same way. They are 150° apart, so they partly cancel." },
            { answer: 5, feedback: "20 − 15 is the resultant only when the forces point in exactly opposite directions (180° apart)." },
            { answer: 25, feedback: "25 N is the resultant when the forces are at right angles (part a). Here they are 150° apart." },
          ],
          explain: "Along the 15 N force: 15 + 20 cos 150° = −2.32 N. At right angles: 20 sin 150° = 10.0 N. R = √(2.32² + 10.0²) = 10.3 N, at 103.1° anticlockwise from the 15 N force.",
        },
        "ch3-ice": {
          when: "before",
          type: "mcq",
          source: "Tutorial 3, B3(c)",
          prompt: "An object of mass 2.0 kg moves at a <b>constant velocity of 2 m s⁻¹</b> from t = 10 s to t = 30 s. Which of Newton's laws applies in that time?",
          choices: [
            "Newton's second law: the net force makes it accelerate",
            "Newton's third law: action and reaction",
            "Newton's first law: zero net force, so its velocity stays constant",
            "None: no forces act on it at all",
          ],
          answer: 2,
          hint: "Constant velocity means no acceleration. What does that say about the net force?",
          mistakes: [
            { answer: 0, feedback: "The second law is about a net force causing an acceleration. Here the velocity does not change, so there is no acceleration." },
            { answer: 1, feedback: "The third law is about the pair of forces two objects exert on each other. It does not say how one object moves." },
            { answer: 3, feedback: "Forces can still act (its weight, the normal force), but they balance. The first law says what happens then." },
          ],
          explain: "Between 10 s and 30 s the velocity is constant, so the acceleration is zero and the net force is zero: Newton's first law.",
        },
        "ch3-fma": {
          when: "after",
          type: "num",
          source: "Tutorial 3, B4(b)",
          prompt: "A <b>2.0 kg</b> box is pushed horizontally along a rough surface by a <b>30 N</b> force. It moves with a constant acceleration of <b>1.0 m s⁻²</b>. What is the frictional force between the box and the surface?",
          answer: 28,
          units: "N",
          hint: "Find the net force first, with ΣF = ma.",
          hint2: "ΣF = 2.0 × 1.0 = 2 N, and ΣF = push − friction.",
          mistakes: [
            { answer: 30, feedback: "30 N would be the friction at constant velocity. This box accelerates, so the push and friction do not balance." },
            { answer: 2, feedback: "2 N is the net force, ΣF = ma = 2.0 × 1.0. Friction is the push minus the net force." },
            { answer: 32, feedback: "You added the net force to the push. Friction opposes the push: 30 − friction = 2." },
          ],
          explain: "ΣF = ma = 2.0 × 1.0 = 2 N. Push − friction = 2 N, so friction = 30 − 2 = 28 N.",
        },
        "ch3-pulley": {
          when: "before",
          type: "num",
          source: "Tutorial 3, B9(b)",
          prompt: "A <b>40 kg</b> block rests on a smooth bench. A string over a pulley joins it to a hanging <b>10 kg</b> block. What is the acceleration of the system? (You can set A = 40 kg and B = 10 kg on this bench and release to check.)",
          answer: 2,
          units: "m/s²",
          hint: "The only force that makes the blocks move is the weight of the hanging block, W = mg.",
          hint2: "ΣF = 10 × 10 = 100 N, and it moves a total mass of 40 + 10 = 50 kg.",
          mistakes: [
            { answer: 10, feedback: "10 m s⁻² is g. The hanging block's weight has to accelerate both blocks, not just itself." },
            { answer: 2.5, feedback: "You divided the 100 N weight by the 40 kg block only. Both blocks move together, so use their total mass." },
          ],
          explain: "ΣF = 10 × 10 = 100 N acts on a total mass of 50 kg, so a = 100 ÷ 50 = 2 m s⁻². The tension is 40 × 2 = 80 N.",
        },
        "ch3-skaters": {
          when: "after",
          type: "num",
          source: "Tutorial 3, B7(c)",
          prompt: "Blocks A (<b>1.5 kg</b>) and B (<b>3.0 kg</b>) touch on a frictionless surface. A <b>30 N</b> force pushes A, so both accelerate together at <b>6.67 m s⁻²</b>. What is the size of the force that <b>B exerts on A</b>?",
          answer: 20,
          units: "N",
          hint: "Only A pushes on B, so the force of A on B is B's mass × the acceleration.",
          hint2: "Force of A on B = 3.0 × 6.67. By Newton's third law, B pushes back on A with the same size of force.",
          mistakes: [
            { answer: 30, feedback: "30 N is the push on A. B pushes back on A with less: just enough to give B's 3.0 kg its acceleration." },
            { answer: 10, feedback: "10 N is the net force on A (1.5 × 6.67). The force from B on A is 30 − 10." },
            { answer: 6.67, feedback: "6.67 m s⁻² is the acceleration, not a force." },
          ],
          explain: "Force of A on B = 3.0 × 6.67 = 20 N. By Newton's third law, B pushes back on A with an equal and opposite force: 20 N.",
        },
      },
    },
    build(ctx) {
      forceTable(ctx);
      iceRink(ctx);
      pushBox(ctx);
      pulleyBench(ctx);
      skaters(ctx);
      ctx.chalkboard(7.2, 19.6, Math.PI + 0.6, ["Forces", "W = mg (g = 10 N/kg)", "ΣF = ma", "friction opposes motion", "action = −reaction", "R² = Fx² + Fy²"]);
      ctx.sign(
        [
          { text: "Newton’s three laws", size: 36, bold: true, color: "#ef476f" },
          { text: "1. No net force: an object stays at rest or keeps moving at constant velocity.", size: 25, gap: 1.5 },
          { text: "2. ΣF = ma: acceleration is in the direction of the net force.", size: 25, gap: 1.5 },
          { text: "3. Action and reaction are equal, opposite, and act on different objects.", size: 25, gap: 1.5 },
        ],
        -3.1,
        1.8,
        Math.sqrt(PW.R_IN * PW.R_IN - 3.1 * 3.1) - PW.R_IN + 0.08,
        Math.atan2(3.1, PW.R_IN - 0.3),
        2.4,
        1.7,
        { bg: "#222b34", border: "#ef476f", pad: 0.08 },
      );
    },
  });

  const fmt = (v, d = 1) => (Math.abs(v) < 0.05 && d <= 1 ? "0" : v.toFixed(d));

  // ---------------------------------------------------------------------------------------
  // Station A: force table: vector addition, components, equilibrium (3.1, 3.3–3.7)
  // ---------------------------------------------------------------------------------------
  function forceTable(ctx) {
    const TX = -3.4,
      TZ = 8.4,
      TOPY = 0.95,
      RAD = 1.15;
    const SCALE = 1 / 60; // metres of arrow per newton
    // pedestal + top with a printed degree ring
    ctx.batch.cyl(0.18, 0.28, TOPY - 0.04, kit.mat("#2e343b", { metal: 0.5, rough: 0.4 }), TX, (TOPY - 0.04) / 2, TZ, 20);
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const gx = c.getContext("2d");
    gx.fillStyle = "#f4f1ea";
    gx.fillRect(0, 0, 1024, 1024);
    gx.translate(512, 512);
    gx.strokeStyle = "#9aa3ab";
    gx.lineWidth = 2;
    for (const r of [150, 300, 450]) {
      gx.beginPath();
      gx.arc(0, 0, r, 0, Math.PI * 2);
      gx.stroke();
    }
    gx.fillStyle = "#1f2a33";
    gx.font = "700 34px Segoe UI, system-ui, sans-serif";
    gx.textAlign = "center";
    gx.textBaseline = "middle";
    for (let a = 0; a < 360; a += 10) {
      const t = PW.rad(a);
      const r0 = a % 30 === 0 ? 470 : 486;
      gx.beginPath();
      gx.moveTo(Math.cos(t) * r0, -Math.sin(t) * r0);
      gx.lineTo(Math.cos(t) * 505, -Math.sin(t) * 505);
      gx.stroke();
      if (a % 30 === 0) gx.fillText(`${a}°`, Math.cos(t) * 420, -Math.sin(t) * 420);
    }
    gx.strokeStyle = "rgba(31,42,51,0.35)";
    gx.beginPath();
    gx.moveTo(-480, 0);
    gx.lineTo(480, 0);
    gx.moveTo(0, -480);
    gx.lineTo(0, 480);
    gx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const top = new THREE.Mesh(new THREE.CircleGeometry(RAD, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
    top.rotation.set(-Math.PI / 2, 0, Math.PI); // canvas right = viewer's right, canvas up = away from viewer
    top.position.set(TX, TOPY, TZ);
    ctx.group.add(top);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, 0.06, 64, 1, true), kit.mat("#2e343b", { metal: 0.6, rough: 0.35, side: THREE.DoubleSide }));
    rim.position.set(TX, TOPY - 0.03, TZ);
    ctx.group.add(rim);
    ctx.collideCircle(TX, TZ, RAD + 0.15);
    const O = new V3(TX, TOPY + 0.05, TZ);
    // table direction angle θ (anticlockwise from the viewer's right) -> local vector
    const dirOf = (deg) => new V3(RT * Math.cos(PW.rad(deg)), 0, Math.sin(PW.rad(deg)));

    const colors = ["#ff5a5f", "#4ea8ff", "#35c46a"];
    const forces = [
      { F: 30, a: 0 },
      { F: 40, a: 90 },
      { F: 0, a: 225 },
    ];
    const arrows = forces.map((f, i) => {
      const a = kit.arrow(colors[i], { label: `F${i + 1}`, radius: 0.022, labelHeight: 0.14 });
      ctx.group.add(a);
      return a;
    });
    const resA = kit.arrow("#ffffff", { label: "R", radius: 0.02, labelHeight: 0.14 });
    const tipA = kit.arrow("#4ea8ff", { radius: 0.014 });
    tipA.userData.material.transparent = true;
    tipA.userData.material.opacity = 0.55;
    const rxA = kit.arrow("#ffd166", { label: "Rx", radius: 0.012, labelHeight: 0.11 });
    const ryA = kit.arrow("#ffd166", { label: "Ry", radius: 0.012, labelHeight: 0.11 });
    ctx.group.add(resA, tipA, rxA, ryA);
    // ring, strings, pulleys and hanging masses (each force is the weight of a hanger, F = mg)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), kit.mat("#c9d1d9", { metal: 0.9, rough: 0.25 }));
    ring.rotation.x = Math.PI / 2;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), kit.mat("#2b2f35"));
    pin.position.copy(O);
    ctx.group.add(ring, pin);
    // each force: a clamp pulley on the rim, a thread over it, and a slotted-mass hanger (F = mg)
    const PR = 0.045; // pulley radius
    const rigs = forces.map((f, i) => {
      const wheel = kit.pulley(PR);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 6), kit.mat("#f4f1ea", { rough: 0.9 }));
      const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 6), kit.mat("#f4f1ea", { rough: 0.9 }));
      const hanger = kit.slottedMasses(6, 0.5);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.004, 6, 24), kit.mat(colors[i], { rough: 0.5 })); // colour code = arrow colour
      band.rotation.x = Math.PI / 2;
      hanger.add(band);
      hanger.userData.band = band;
      const tag = kit.label("", { height: 0.1 });
      ctx.group.add(wheel, str, drop, hanger, tag);
      return { wheel, str, drop, hanger, tag };
    });
    const place = (mesh, a, b) => {
      const d = b.clone().sub(a);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.scale.set(1, d.length(), 1);
      mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    };
    const s = { tri: true, comp: false };
    const sum = (list) => list.reduce((acc, f) => ({ x: acc.x + f.F * Math.cos(PW.rad(f.a)), y: acc.y + f.F * Math.sin(PW.rad(f.a)) }), { x: 0, y: 0 });
    const out = { R: null, net: null };
    function update() {
      const R = sum(forces.slice(0, 2));
      const net = sum(forces);
      out.R = R;
      out.net = net;
      const netMag = Math.hypot(net.x, net.y);
      const off = Math.min(0.12, netMag * 0.004);
      const ringPos = O.clone().add(netMag > 1e-6 ? dirOf(PW.deg(Math.atan2(net.y, net.x))).multiplyScalar(off) : new V3());
      ring.position.copy(ringPos);
      forces.forEach((f, i) => {
        arrows[i].userData.set(O, dirOf(f.a).multiplyScalar(f.F * SCALE), `F${i + 1} = ${f.F} N`);
        const rg = rigs[i];
        const vis = f.F > 0;
        [rg.wheel, rg.str, rg.drop, rg.hanger, rg.tag].forEach((o) => (o.visible = vis));
        if (!vis) return;
        const d = dirOf(f.a);
        const SY = TOPY + 0.03; // thread height above the table
        const wp = O.clone().addScaledVector(d, RAD + 0.05).setY(SY - PR); // wheel top = thread height
        rg.wheel.position.copy(wp);
        rg.wheel.rotation.set(0, Math.atan2(-d.z, d.x), 0); // local +x along the thread
        place(rg.str, ringPos.clone().setY(SY), wp.clone().setY(SY));
        const m = f.F / g;
        const hp = wp.clone().addScaledVector(d, PR); // thread leaves the far side of the wheel
        const hookY = TOPY - 0.32;
        place(rg.drop, hp.clone().setY(wp.y), hp.clone().setY(hookY));
        const drop = rg.hanger.userData.set(m);
        rg.hanger.position.copy(hp).setY(hookY);
        rg.hanger.userData.band.position.y = -drop + 0.01;
        rg.tag.position.copy(hp).setY(hookY - drop - 0.08);
        rg.tag.userData.set(`${m.toFixed(1)} kg → ${f.F} N`);
      });
      const Rv = dirOf(PW.deg(Math.atan2(R.y, R.x))).multiplyScalar(Math.hypot(R.x, R.y) * SCALE);
      resA.userData.set(O.clone().setY(O.y + 0.012), Rv, `R = ${Math.hypot(R.x, R.y).toFixed(1)} N`);
      tipA.visible = s.tri && forces[0].F > 0 && forces[1].F > 0;
      if (tipA.visible) tipA.userData.set(O.clone().addScaledVector(dirOf(forces[0].a), forces[0].F * SCALE).setY(O.y + 0.006), dirOf(forces[1].a).multiplyScalar(forces[1].F * SCALE));
      rxA.visible = ryA.visible = s.comp;
      if (s.comp) {
        rxA.userData.set(O.clone().setY(O.y + 0.02), dirOf(0).multiplyScalar(R.x * SCALE), `Rx = ${R.x.toFixed(1)} N`);
        ryA.userData.set(O.clone().addScaledVector(dirOf(0), R.x * SCALE).setY(O.y + 0.02), dirOf(90).multiplyScalar(R.y * SCALE), `Ry = ${R.y.toFixed(1)} N`);
      }
    }
    update();
    const presets = {
      ex5: [
        [30, 0],
        [40, 90],
      ],
      ex6: [
        [30, 0],
        [40, 30],
      ],
      a2: [
        [15, 0],
        [20, 90],
      ],
    };
    const st = ctx.station({
      id: "ch3-forcetable",
      title: "Force table: adding forces",
      topic: "3.3–3.7",
      at: [TX, 6.0],
      view: { pos: [TX, 3.1, 6.2], look: [TX, 0.9, TZ + 0.2] },
      notes: "Ch 3 Examples 2, 5–6, 9–10, Tutorial A2, B1",
      applet: "force-vector-triangle.html",
      intro:
        "Each string pulls the ring with a force equal to the weight of its hanger (<b>F = mg</b>). Forces are <b>vectors</b>: to add them, put them <b>tip-to-tail</b> (the faint blue copy of F2 starts at the tip of F1) and draw the resultant <b>R</b> from start to finish. Angles are measured anticlockwise from 0° on the right.",
      challenge: "With <b>F1 = 30 N at 0°</b> and <b>F2 = 40 N at 90°</b> (Example 5), set <b>F3</b> so the ring is in <b>equilibrium</b>: it sits dead-centre around the pin when ΣF = 0.",
      build(panel) {
        panel.choice({
          id: "preset",
          label: "Load an example",
          value: "ex5",
          options: [
            { value: "ex5", label: "Ex 5: 30 N ⟂ 40 N" },
            { value: "ex6", label: "Ex 6: 30 N, 40 N at 30°" },
            { value: "a2", label: "Tut A2a: 15 N ⟂ 20 N" },
          ],
          onChange: (v) => {
            const p = presets[v];
            panel.reg.controls.F1.set(p[0][0]);
            panel.reg.controls.a1.set(p[0][1]);
            panel.reg.controls.F2.set(p[1][0]);
            panel.reg.controls.a2.set(p[1][1]);
            panel.reg.controls.F3.set(0);
          },
        });
        forces.forEach((f, i) => {
          panel.slider({ id: `F${i + 1}`, label: `F${i + 1} size`, min: 0, max: 60, step: 1, value: f.F, fmt: (v) => `${v} N`, onInput: (v) => ((f.F = v), update()) });
          panel.slider({ id: `a${i + 1}`, label: `F${i + 1} direction`, min: 0, max: 359, step: 1, value: f.a, fmt: (v) => `${v}°`, onInput: (v) => ((f.a = v), update()) });
        });
        panel.toggle({ id: "tri", label: "Show tip-to-tail triangle", value: s.tri, onChange: (v) => ((s.tri = v), update()) });
        panel.toggle({ id: "comp", label: "Show components Rx and Ry", value: s.comp, onChange: (v) => ((s.comp = v), update()) });
        panel.readouts([
          { id: "c1", label: "F1 components" },
          { id: "c2", label: "F2 components" },
          { id: "R", label: "R = F1 + F2" },
          { id: "net", label: "ΣF on the ring (all three)" },
        ]);
      },
      refresh(panel) {
        const comp = (f) => `${f.F} cos ${f.a}° = ${fmt(f.F * Math.cos(PW.rad(f.a)))}, ${f.F} sin ${f.a}° = ${fmt(f.F * Math.sin(PW.rad(f.a)))}`;
        panel.set("c1", comp(forces[0]));
        panel.set("c2", comp(forces[1]));
        const R = out.R;
        const mag = Math.hypot(R.x, R.y);
        let ang = PW.deg(Math.atan2(R.y, R.x));
        if (ang < 0) ang += 360;
        panel.set("R", `√(${fmt(R.x)}² + ${fmt(R.y)}²) = <b>${mag.toFixed(1)} N</b> at <b>${ang.toFixed(1)}°</b>`);
        const nm = Math.hypot(out.net.x, out.net.y);
        panel.set("net", nm < 0.5 ? "<b style='color:#35c46a'>≈ 0 N: equilibrium ✔</b>" : `${nm.toFixed(1)} N (ring pulled off-centre)`);
        const f = forces;
        if (f[0].F === 30 && f[0].a === 0 && f[1].F === 40 && f[1].a === 90 && f[2].F > 0 && nm < 0.5) panel.win();
        else if (f[0].F !== 30 || f[0].a !== 0 || f[1].F !== 40 || f[1].a !== 90) panel.status("For the challenge, put F1 back to 30 N at 0° and F2 to 40 N at 90° (Example 5 button).", "warn");
        else panel.status(`Still ${nm.toFixed(1)} N of net force. F3 must be as big as R, pointing the opposite way.`);
      },
    });
    st.debug = { forces, out, update };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: ice rink: Newton's first law, inertia, friction (3.2, 3.8)
  // ---------------------------------------------------------------------------------------
  function iceRink(ctx) {
    const CX = -6.0,
      Z0 = 13.9, // start line
      LEN = 6.6,
      W = 2.6;
    const zc = Z0 + LEN / 2 - 0.3;
    const iceMat = new THREE.MeshPhysicalMaterial({ color: "#eaf5fb", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 });
    ctx.batch.box(W, 0.06, LEN, iceMat, CX, 0.03, zc);
    // white dasher boards with a red top rail and a yellow kick-plate line, like a real rink
    const board = kit.mat("#f3f5f7", { rough: 0.35 });
    const cap = kit.mat("#c8102e", { rough: 0.4 });
    const kick = kit.mat("#f2c200", { rough: 0.5 });
    const boardRun = (w, d, x, z) => {
      ctx.batch.box(w, 0.25, d, board, x, 0.125, z);
      ctx.batch.box(w + 0.01, 0.03, d + 0.01, cap, x, 0.262, z);
      ctx.batch.box(w + 0.004, 0.025, d + 0.004, kick, x, 0.045, z);
    };
    boardRun(W + 0.2, 0.1, CX, zc - LEN / 2 - 0.05);
    boardRun(W + 0.2, 0.1, CX, zc + LEN / 2 + 0.05);
    for (const sx of [-1, 1]) boardRun(0.1, LEN, CX + sx * (W / 2 + 0.05), zc);
    ctx.collideBox(CX, zc, W + 0.3, LEN + 0.3);
    const matMesh = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, 0.005, LEN - 0.02), kit.mat("#4f565e", { rough: 0.97 })); // rubber matting
    matMesh.position.set(CX, 0.064, zc);
    ctx.group.add(matMesh);
    const targetZ = Z0 + 4.5;
    const tgt = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 40), kit.basic("#d7263d"));
    tgt.rotation.x = -Math.PI / 2;
    tgt.position.set(CX, 0.07, targetZ);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.05), kit.basic("#1f2a33"));
    line.rotation.x = -Math.PI / 2;
    line.position.set(CX, 0.068, Z0);
    ctx.group.add(tgt, line);
    const tl = kit.label("target: 4.5 m", { height: 0.12 });
    tl.position.set(CX, 0.4, targetZ);
    ctx.group.add(tl);
    // a vulcanised-rubber hockey puck (scaled up 1.3x so it reads from the console)
    const puck = kit.lathe([[0, -0.025], [0.096, -0.025], [0.1, -0.021], [0.1, 0.021], [0.096, 0.025], [0, 0.025]], kit.mat("#141619", { rough: 0.55 }), 36);
    ctx.group.add(puck);
    const aV = kit.arrow("#ffd166", { label: "v", radius: 0.018, labelHeight: 0.11 });
    const aN = kit.arrow("#4ea8ff", { label: "N", radius: 0.016, labelHeight: 0.11 });
    const aW = kit.arrow("#4ea8ff", { label: "W", radius: 0.016, labelHeight: 0.11 });
    const aF = kit.arrow("#ff8c42", { label: "friction", radius: 0.016, labelHeight: 0.11 });
    ctx.group.add(aV, aN, aW, aF);
    const graph = kit.graph({ width: 2.2, height: 1.3, title: "Puck: speed-time", xLabel: "t / s", yLabel: "v / m s⁻¹", xRange: [0, 6], yRange: [0, 6] });
    graph.group.position.set(CX + RT * -1.75, 1.35, Z0 + 1.4);
    graph.group.rotation.y = Math.PI + 0.55;
    ctx.group.add(graph.group);
    ctx.batch.box(0.08, 0.7, 0.08, kit.mat("#2e343b"), CX + RT * -1.75, 0.35, Z0 + 1.4);
    const sv = graph.series("", "#ffd166");

    const DECEL = 1.0; // m/s², the rough surface of Ch3 Example 12
    const s = { v0: 3.0, rough: true, z: 0, v: 0, t: 0, running: false, stopped: false, result: null, bounced: false };
    function place() {
      puck.position.set(CX, 0.09, Z0 + s.z);
      const p = puck.position.clone();
      aV.visible = Math.abs(s.v) > 0.01;
      aV.userData.set(p.clone().setY(0.2), new V3(0, 0, Math.sign(s.v) * Math.min(1.2, Math.abs(s.v) * 0.25)), `v = ${Math.abs(s.v).toFixed(2)} m/s`);
      aN.userData.set(p.clone().setY(0.12), new V3(0, 0.45, 0), "N");
      aW.userData.set(p.clone().setY(0.06), new V3(0, -0.45, 0), "W");
      aF.visible = s.rough && Math.abs(s.v) > 0.01;
      aF.userData.set(p.clone().setY(0.1).add(new V3(0, 0, -Math.sign(s.v) * 0.12)), new V3(0, 0, -Math.sign(s.v) * 0.4), "friction");
    }
    function reset() {
      s.z = 0;
      s.v = 0;
      s.t = 0;
      s.running = false;
      s.result = null;
      s.bounced = false;
      sv.data.length = 0;
      graph.draw();
      place();
    }
    reset();
    const stepper = PW.makeStepper(1 / 240);
    const st = ctx.station({
      id: "ch3-ice",
      title: "Ice rink: Newton’s first law",
      topic: "3.2 & 3.8",
      at: [CX + 0.2, 12.4],
      view: { pos: [CX + 0.3, 2.6, 11.9], look: [CX, 0.1, Z0 + 3.3] },
      notes: "Ch 3 Newton’s 1st law (hockey puck), Example 12",
      intro:
        "On ice there is (almost) <b>no friction</b>. After the push, the puck's weight <b>W</b> and the normal force <b>N</b> balance, so the <b>net force is zero</b>, and by <b>Newton's first law</b> it keeps sliding at constant velocity. On the rough mat, friction is an unbalanced force, so the puck slows down.",
      challenge: "On the <b>rough mat</b> (it slows the puck by 1 m/s every second), pick a launch speed so the puck <b>stops inside the red target</b>, 4.5 m away.",
      update(dt) {
        if (!s.running) return;
        stepper(dt, (h) => {
          if (s.stopped) return;
          // constant acceleration within the step: exact kinematics, including the exact stop time
          const a = s.rough ? -Math.sign(s.v) * DECEL : 0;
          const nv = s.v + a * h;
          if (s.rough && Math.sign(nv) !== Math.sign(s.v)) {
            const ts = -s.v / a;
            s.z += s.v * ts + 0.5 * a * ts * ts;
            s.t += ts;
            s.v = 0;
            s.stopped = true;
            s.result = { dist: s.z, t: s.t, bounced: s.bounced };
            return;
          }
          s.z += s.v * h + 0.5 * a * h * h;
          s.v = nv;
          s.t += h;
          if (s.z > LEN - 0.45 && s.v > 0) {
            s.z = LEN - 0.45;
            s.v = -s.v * 0.8; // boards
            s.bounced = true; // a puck that bounces back into the target was launched too fast: not a win
          }
          if (s.z < 0 && s.v < 0) {
            s.z = 0;
            s.v = -s.v * 0.8;
            s.bounced = true;
          }
        });
        if (sv.data.length === 0 || s.t - sv.data[sv.data.length - 1][0] > 0.05) {
          sv.data.push([s.t, Math.abs(s.v)]);
          if (s.t > 6) graph.state.xRange = [s.t - 6, s.t];
          graph.draw();
        }
        place();
      },
      build(panel) {
        panel.choice({
          id: "surf",
          label: "Surface",
          value: s.rough ? "rough" : "ice",
          options: [
            { value: "ice", label: "Smooth ice" },
            { value: "rough", label: "Rough mat" },
          ],
          onChange: (v) => {
            s.rough = v === "rough";
            matMesh.visible = s.rough;
            reset();
          },
        });
        panel.slider({ id: "v0", label: "Launch speed", min: 0.5, max: 6, step: 0.1, value: s.v0, fmt: (v) => `${v.toFixed(1)} m/s`, onInput: (v) => ((s.v0 = v), reset()) });
        const row = panel.row();
        panel.button({
          id: "go",
          label: "Push ▶",
          kind: "go",
          row,
          onClick: () => {
            reset();
            s.v = s.v0;
            s.running = true;
            s.stopped = false;
          },
        });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "v", label: "Speed" },
          { id: "d", label: "Distance travelled" },
          { id: "net", label: "Net force" },
          { id: "res", label: "Stopped after" },
        ]);
      },
      refresh(panel) {
        panel.set("v", `${Math.abs(s.v).toFixed(2)} m/s`);
        panel.set("d", `${s.z.toFixed(2)} m`);
        panel.set("net", s.rough && Math.abs(s.v) > 0.01 ? "friction only: slows at 1.0 m/s²" : "0 N (W and N balance) → constant velocity");
        panel.set(
          "res",
          s.result
            ? s.result.bounced
              ? `${s.result.t.toFixed(2)} s: it hit the boards, so the area under v-t is no longer the distance from the start line`
              : `${s.result.t.toFixed(2)} s, ${s.result.dist.toFixed(2)} m = area under v-t = ½ × ${s.v0.toFixed(1)} × ${s.result.t.toFixed(1)}`
            : s.rough
              ? "—"
              : "never on smooth ice",
        );
        if (s.result && s.rough && !s.result.bounced && Math.abs(s.result.dist - 4.5) <= 0.25) panel.win();
        else if (s.result && s.rough) {
          panel.status(s.result.bounced ? "It hit the end boards and bounced back: far too fast." : `Stopped at ${s.result.dist.toFixed(2)} m: ${s.result.dist < 4.5 ? "too short" : "too far"}.`, "warn");
          panel.miss(s.result); // one launch on the mat = one try
        }
      },
    });
    matMesh.visible = s.rough;
    st.debug = { s };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: push the box: free-body diagram and ΣF = ma (3.2, 3.9, 3.11)
  // ---------------------------------------------------------------------------------------
  function pushBox(ctx) {
    const LZ = 12.3,
      X0 = 3.4, // start (viewer's left); motion is to the viewer's right (-x)
      LEN = 6.8;
    const floor = kit.mat("#80878f", { rough: 0.8 }); // grey vinyl test lane
    ctx.batch.box(LEN + 0.8, 0.02, 1.1, floor, X0 + RT * (LEN / 2), 0.01, LZ);
    for (const dz of [-0.53, 0.53]) ctx.batch.box(LEN + 0.8, 0.021, 0.04, kit.mat("#f2c200", { rough: 0.6 }), X0 + RT * (LEN / 2), 0.011, LZ + dz);
    ctx.batch.box(0.3, 0.55, 1.1, kit.mat("#2b5d9e", { rough: 1 }), X0 + RT * (LEN + 0.5), 0.275, LZ); // foam crash pad
    ctx.collideBox(X0 + RT * (LEN + 0.5), LZ, 0.35, 1.2);
    // the box: a real cardboard carton (its centre stays at y = 0.29 for the force arrows)
    const box = new THREE.Group();
    const carton = kit.modelSized("box", 0.55);
    if (carton) {
      carton.position.y = -0.29 + 0.02;
      box.add(carton);
    } else box.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), kit.mat("#c28a4a", { map: kit.tex.wood(), rough: 0.7 })));
    ctx.group.add(box);
    const massTag = kit.label("", { height: 0.12 });
    ctx.group.add(massTag);
    const S = 1 / 60;
    const aW = kit.arrow("#4ea8ff", { label: "W", radius: 0.022, labelHeight: 0.12 });
    const aN = kit.arrow("#4ea8ff", { label: "N", radius: 0.022, labelHeight: 0.12 });
    const aF = kit.arrow("#ff5a5f", { label: "F", radius: 0.024, labelHeight: 0.12 });
    const aFr = kit.arrow("#ff8c42", { label: "f", radius: 0.022, labelHeight: 0.12 });
    const aNet = kit.arrow("#ffffff", { label: "ΣF", radius: 0.02, labelHeight: 0.12 });
    ctx.group.add(aW, aN, aF, aFr, aNet);
    const graph = kit.graph({ width: 2.4, height: 1.35, title: "Box: velocity-time", xLabel: "t / s", yLabel: "v / m s⁻¹", xRange: [0, 4], yRange: [0, 8] });
    // behind the middle of the track: in view from the box console, clear of the pulley bench's sight line
    graph.group.position.set(0.6, 2.3, LZ + 1.9);
    graph.group.rotation.y = Math.PI;
    ctx.group.add(graph.group);
    ctx.batch.box(0.08, 1.6, 0.08, kit.mat("#2e343b"), 0.6, 0.8, LZ + 1.92);
    ctx.collideBox(0.6, LZ + 1.92, 0.2, 0.2);
    const sv = graph.series("", "#ffd166");

    const s = { m: 5, F: 15, f: 10, moving: false, x: 0, v: 0, t: 0, running: false, meas: null };
    const accel = () => {
      if (s.v > 1e-9) return (s.F - s.f) / s.m;
      return s.F > s.f ? (s.F - s.f) / s.m : 0; // static friction holds it
    };
    function place() {
      const x = X0 + RT * s.x;
      box.position.set(x, 0.29, LZ);
      massTag.position.set(x, 0.8, LZ);
      massTag.userData.set(`${s.m} kg`);
      const c = new V3(x, 0.29, LZ - 0.3);
      const W = s.m * g;
      const staticF = s.v < 1e-9 && s.F <= s.f;
      const fr = s.v > 1e-9 || s.F > 0 ? (staticF ? s.F : s.f) : 0;
      aW.userData.set(c, new V3(0, -W * S, 0), `W = mg = ${W.toFixed(0)} N`);
      aN.userData.set(c, new V3(0, W * S, 0), `N = ${W.toFixed(0)} N`);
      aF.visible = s.F > 0;
      aF.userData.set(c.clone().add(new V3(-RT * 0.28, 0, 0)).add(new V3(RT * -s.F * S, 0, 0)), new V3(RT * s.F * S, 0, 0), `F = ${s.F} N`);
      aFr.visible = fr > 0;
      aFr.userData.set(new V3(x, 0.05, LZ - 0.3), new V3(-RT * fr * S, 0, 0), `f = ${fr.toFixed(0)} N`); // at the floor contact
      const net = s.F - fr;
      aNet.visible = Math.abs(net) > 0.01;
      aNet.userData.set(c.clone().add(new V3(0, 0.55, 0)), new V3(RT * net * S, 0, 0), `ΣF = ${net.toFixed(0)} N`);
    }
    function reset() {
      s.x = 0;
      s.v = s.moving ? 1.0 : 0;
      s.t = 0;
      s.running = false;
      s.meas = null;
      sv.data.length = 0;
      graph.state.yRange = [0, 8];
      graph.draw();
      place();
    }
    reset();
    const stepper = PW.makeStepper(1 / 240);
    const st = ctx.station({
      id: "ch3-fma",
      title: "Push the box: ΣF = ma",
      topic: "3.2, 3.9, 3.11",
      at: [1.2, 10.4],
      view: { pos: [0.8, 3.2, 8.4], look: [0.4, 0.6, LZ] },
      notes: "Ch 3 Example 11, 13–14, Tutorial A4–A6, B4",
      applet: "newtons-second-law-friction.html",
      intro:
        "The arrows are a live <b>free-body diagram</b>: weight <b>W</b>, normal force <b>N</b>, your push <b>F</b> and friction <b>f</b>. W and N cancel. The horizontal forces don't always: their <b>net force ΣF</b> makes the box accelerate, <b>a = ΣF ÷ m</b>.",
      challenge: "Mass <b>5 kg</b>, friction <b>10 N</b>. Choose the push F that makes the box accelerate at <b>exactly 2.0 m/s²</b>, then press Go.",
      update(dt) {
        if (!s.running) return;
        const v0 = s.v,
          t0 = s.t;
        stepper(dt, (h) => {
          if (s.x >= LEN) return;
          const a = accel();
          s.v = Math.max(0, s.v + a * h);
          if (s.v === 0 && s.F <= s.f) s.v = 0;
          s.x += s.v * h;
          s.t += h;
          if (s.x >= LEN) {
            s.x = LEN;
            s.v = 0;
          }
        });
        if (!s.meas && (s.t >= 1.5 || s.x >= LEN * 0.95)) s.meas = { a: accel(), dv: s.v - (s.moving ? 1 : 0), dt: s.t };
        if (s.t - (sv.data.length ? sv.data[sv.data.length - 1][0] : -1) > 0.04 && s.x < LEN) {
          sv.data.push([s.t, s.v]);
          if (s.v > graph.state.yRange[1]) graph.state.yRange = [0, Math.ceil(s.v / 4) * 4];
          graph.draw();
        }
        if (s.x >= LEN || s.t > 4) s.running = false;
        void v0;
        void t0;
        place();
      },
      build(panel) {
        panel.slider({ id: "m", label: "Mass m", min: 1, max: 10, step: 0.5, value: s.m, fmt: (v) => `${v} kg`, onInput: (v) => ((s.m = v), reset()) });
        panel.slider({ id: "F", label: "Your push F", min: 0, max: 60, step: 1, value: s.F, fmt: (v) => `${v} N`, onInput: (v) => ((s.F = v), reset()) });
        panel.slider({ id: "f", label: "Friction f", min: 0, max: 40, step: 1, value: s.f, fmt: (v) => `${v} N`, onInput: (v) => ((s.f = v), reset()) });
        panel.toggle({ id: "moving", label: "Box already sliding at 1.0 m/s", value: s.moving, onChange: (v) => ((s.moving = v), reset()) });
        const row = panel.row();
        panel.button({ id: "go", label: "Go ▶", kind: "go", row, onClick: () => (reset(), (s.running = true)) });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "net", label: "Net force" },
          { id: "a", label: "Acceleration" },
          { id: "meas", label: "Measured from the run" },
          { id: "law", label: "Which law?" },
        ]);
        panel.answer({
          id: "ans",
          label: "Bonus (Example 11): force to give a 1500 kg car 3 m/s²",
          unit: "N",
          onCheck: (v) => (Math.abs(v - 4500) < 1 ? { ok: true, msg: "Yes: F = ma = 1500 × 3 = 4500 N." } : { ok: false, msg: "Use F = ma with m in kg and a in m/s²." }),
        });
      },
      refresh(panel) {
        const moving = s.v > 1e-9 || s.moving;
        const fr = !moving && s.F <= s.f ? s.F : s.f;
        const net = s.F - fr;
        panel.set("net", `ΣF = F − f = ${s.F} − ${fr} = <b>${net.toFixed(0)} N</b>`);
        panel.set("a", `a = ΣF ÷ m = ${net.toFixed(0)} ÷ ${s.m} = <b>${(net / s.m).toFixed(2)} m/s²</b>`);
        panel.set("meas", s.meas ? `a = Δv ÷ Δt = ${s.meas.dv.toFixed(2)} ÷ ${s.meas.dt.toFixed(2)} = <b>${(s.meas.dv / s.meas.dt).toFixed(2)} m/s²</b>` : "press Go");
        panel.set("law", Math.abs(net) < 1e-9 ? (moving ? "1st law: balanced, constant velocity" : "1st law: balanced, stays at rest") : "2nd law: unbalanced, accelerates");
        if (s.meas && s.m === 5 && s.f === 10 && Math.abs(s.meas.dv / s.meas.dt - 2) < 0.02) panel.win();
        else if (s.meas && (s.m !== 5 || s.f !== 10)) panel.status("Set m = 5 kg and f = 10 N for the challenge.", "warn");
        else if (s.meas) {
          panel.status(`Measured ${(s.meas.dv / s.meas.dt).toFixed(2)} m/s². You need ΣF = ma = 5 × 2 = 10 N.`, "warn");
          panel.miss(s.meas); // a Go with the challenge's m and f set, but the wrong push (a wrong set-up is not a try)
        }
      },
    });
    st.debug = { s };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: pulley bench: connected bodies (3.11, Tutorial B9)
  // ---------------------------------------------------------------------------------------
  function pulleyBench(ctx) {
    const BZ = 16.8,
      BH = 1.5,
      XL = 6.6, // bench far end (viewer's left)
      XP = 2.1; // pulley end (viewer's right)
    ctx.table((XL + XP) / 2, BZ, XL - XP, 0.8, BH, { top: kit.mat("#d9d4ca", { rough: 0.25, metal: 0.1 }) });
    const PX = XP - 0.12,
      PY = BH + 0.12;
    // a G-clamp holding a bench pulley at the table edge
    const clampMat = kit.mat("#2b3036", { metal: 0.6, rough: 0.4 });
    const clamp = new THREE.Group();
    const cBody = new THREE.Mesh(kit.boxGeo(0.06, 0.26, 0.08, 0.012), clampMat);
    cBody.position.set(0.05, -0.05, 0);
    const cJaw = new THREE.Mesh(kit.boxGeo(0.14, 0.03, 0.08, 0.008), clampMat);
    cJaw.position.set(0, 0.07, 0);
    const cJaw2 = cJaw.clone();
    cJaw2.position.set(0, -0.17, 0);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 10), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    screw.position.set(-0.02, -0.12, 0);
    clamp.add(cBody, cJaw, cJaw2, screw);
    clamp.position.set(XP - 0.02, BH + 0.02, BZ);
    const wheel = kit.pulley(0.1);
    wheel.position.set(PX, PY, BZ);
    wheel.rotation.y = RT < 0 ? Math.PI : 0; // bracket towards the bench
    ctx.group.add(clamp, wheel);
    const cushion = new THREE.Mesh(kit.boxGeo(0.5, 0.12, 0.5, 0.04), kit.mat("#2b5d9e", { rough: 1 })); // foam landing pad
    cushion.position.set(PX - 0.1, 0.06, BZ);
    ctx.group.add(cushion);
    // block A: a varnished wooden block with an eye screw; B: a cast-iron hanging weight
    const blockA = new THREE.Group();
    blockA.add(new THREE.Mesh(kit.boxGeo(0.5, 0.3, 0.4, 0.02), kit.mat("#b07a45", { map: kit.tex.wood(), rough: 0.5, tint: 0.3 })));
    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 16), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    eye.position.set(RT * 0.27, 0, 0);
    eye.rotation.y = Math.PI / 2;
    blockA.add(eye);
    const blockB = new THREE.Group();
    const iron = kit.lathe([[0, -0.15], [0.12, -0.15], [0.135, -0.13], [0.135, 0.05], [0.1, 0.1], [0.03, 0.12], [0.02, 0.15], [0, 0.15]], kit.mat("#3a3d42", { metal: 0.7, rough: 0.55 }), 32);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16), kit.mat("#3a3d42", { metal: 0.7, rough: 0.5 }));
    ring.position.y = 0.17;
    blockB.add(iron, ring);
    const strA = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), kit.mat("#f4f1ea"));
    const strB = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), kit.mat("#f4f1ea"));
    const tagA = kit.label("", { height: 0.12 }),
      tagB = kit.label("", { height: 0.12 });
    ctx.group.add(blockA, blockB, strA, strB, tagA, tagB);
    const aTA = kit.arrow("#ffd166", { label: "T", radius: 0.018, labelHeight: 0.11 });
    const aTB = kit.arrow("#ffd166", { label: "T", radius: 0.018, labelHeight: 0.11 });
    const aWB = kit.arrow("#4ea8ff", { label: "W", radius: 0.018, labelHeight: 0.11 });
    ctx.group.add(aTA, aTB, aWB);
    const DROP = BH - 0.35 - (0.12 + 0.15); // until B lands on the cushion
    const s = { mA: 40, mB: 10, rough: false, d: 0, v: 0, t: 0, running: false, done: null };
    const FR = 20; // friction on A when the bench is rough (N)
    const accel = () => {
      const drive = s.mB * g - (s.rough ? FR : 0);
      return drive > 0 ? drive / (s.mA + s.mB) : 0;
    };
    const tension = () => s.mA * accel() + (s.rough && accel() > 0 ? FR : s.rough ? Math.min(FR, s.mB * g) : 0);
    const place = (mesh, a, b) => {
      const d = b.clone().sub(a);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.scale.set(1, d.length(), 1);
      mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    };
    function draw() {
      const ax = XL - 0.6 + RT * s.d;
      blockA.position.set(ax, BH + 0.15, BZ);
      const by = BH - 0.35 - s.d;
      blockB.position.set(PX - 0.1, by, BZ);
      place(strA, new V3(ax + RT * 0.25, PY + 0.1, BZ), new V3(PX, PY + 0.1, BZ));
      place(strB, new V3(PX - 0.1, PY, BZ), new V3(PX - 0.1, by + 0.15, BZ));
      tagA.position.set(ax, BH + 0.55, BZ);
      tagA.userData.set(`A: ${s.mA} kg`);
      tagB.position.set(PX - 0.45, by, BZ);
      tagB.userData.set(`B: ${s.mB} kg`);
      const T = tension();
      const S = 1 / 150;
      aTA.userData.set(new V3(ax + RT * 0.25, BH + 0.15, BZ - 0.25), new V3(RT * T * S, 0, 0), `T = ${T.toFixed(0)} N`);
      aTB.userData.set(new V3(PX - 0.1, by + 0.15, BZ - 0.2), new V3(0, T * S, 0), `T = ${T.toFixed(0)} N`);
      aWB.userData.set(new V3(PX - 0.1, by - 0.15, BZ - 0.2), new V3(0, -s.mB * g * S, 0), `W = ${(s.mB * g).toFixed(0)} N`);
    }
    function reset() {
      s.d = 0;
      s.v = 0;
      s.t = 0;
      s.running = false;
      s.done = null;
      draw();
    }
    reset();
    const stepper = PW.makeStepper(1 / 480);
    const st = ctx.station({
      id: "ch3-pulley",
      title: "Pulley bench: connected blocks",
      topic: "3.11",
      at: [4.3, 14.7],
      view: { pos: [4.0, 2.4, 13.9], look: [3.9, 1.0, BZ] },
      notes: "Ch 3 Examples 17–19, Tutorial B8–B9",
      intro:
        "Block B's weight pulls <b>both</b> blocks through the string. Because they move together, treat them as one system: <b>a = (net force) ÷ (total mass) = m<sub>B</sub>g ÷ (m<sub>A</sub> + m<sub>B</sub>)</b>. The string tension T is what drags block A along: <b>T = m<sub>A</sub>a</b>.",
      challenge: "Smooth bench. Choose the two masses so the blocks accelerate at <b>exactly 5.0 m/s²</b>, half of g, then Release to prove it.",
      update(dt) {
        if (!s.running) return;
        stepper(dt, (h) => {
          if (s.d >= DROP) return;
          const a = accel();
          s.v += a * h;
          s.d += s.v * h;
          s.t += h;
          if (s.d >= DROP) {
            s.d = DROP;
            s.done = { t: s.t, v: s.v, a: s.v / s.t }; // a = (v - u) / t, from rest
            s.v = 0;
            s.running = false;
          }
        });
        if (accel() === 0 && s.t > 1) s.running = false;
        draw();
      },
      build(panel) {
        panel.slider({ id: "mA", label: "Block A on the bench, m_A", min: 1, max: 60, step: 1, value: s.mA, fmt: (v) => `${v} kg`, onInput: (v) => ((s.mA = v), reset()) });
        panel.slider({ id: "mB", label: "Hanging block B, m_B", min: 1, max: 30, step: 1, value: s.mB, fmt: (v) => `${v} kg`, onInput: (v) => ((s.mB = v), reset()) });
        panel.toggle({ id: "rough", label: `Rough bench (${FR} N of friction on A)`, value: s.rough, onChange: (v) => ((s.rough = v), reset()) });
        const row = panel.row();
        panel.button({ id: "go", label: "Release ▶", kind: "go", row, onClick: () => (reset(), (s.running = true)) });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "a", label: "Acceleration" },
          { id: "T", label: "Tension" },
          { id: "v2", label: "Speed 2 s after release" },
          { id: "meas", label: "Measured when B lands" },
        ]);
      },
      refresh(panel) {
        const a = accel();
        panel.set("a", s.rough ? `(${s.mB}×10 − ${FR}) ÷ (${s.mA} + ${s.mB}) = <b>${a.toFixed(2)} m/s²</b>` : `${s.mB}×10 ÷ (${s.mA} + ${s.mB}) = <b>${a.toFixed(2)} m/s²</b>`);
        panel.set("T", `${s.rough ? `m_A a + f = ${s.mA} × ${a.toFixed(2)} + ${FR}` : `m_A a = ${s.mA} × ${a.toFixed(2)}`} = <b>${tension().toFixed(1)} N</b>`);
        panel.set("v2", `v = at = ${a.toFixed(2)} × 2 = <b>${(2 * a).toFixed(2)} m/s</b>`);
        panel.set("meas", s.done ? `v = ${s.done.v.toFixed(2)} m/s after ${s.done.t.toFixed(2)} s → a = v ÷ t = <b>${s.done.a.toFixed(2)} m/s²</b>` : a === 0 ? "it doesn't move: friction holds it" : "press Release");
        if (s.done && !s.rough && Math.abs(s.done.a - 5) < 0.03) panel.win();
        else if (s.done) {
          panel.status(`Measured ${s.done.a.toFixed(2)} m/s². For a = g ÷ 2, B's weight must be shared by twice B's mass.`, "warn");
          if (!s.rough) panel.miss(s.done); // the challenge is on the smooth bench
        }
      },
    });
    st.debug = { s, accel, tension };
  }

  // ---------------------------------------------------------------------------------------
  // Station E: skaters push off: Newton's third law (3.10)
  // ---------------------------------------------------------------------------------------
  function skaters(ctx) {
    const Z = 21.6,
      HALF = 4.2;
    ctx.batch.box(HALF * 2, 0.05, 2.4, new THREE.MeshPhysicalMaterial({ color: "#eaf5fb", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 }), 0, 0.025, Z);
    const board = kit.mat("#f3f5f7", { rough: 0.35 });
    const cap = kit.mat("#c8102e", { rough: 0.4 });
    for (const sx of [-1, 1]) {
      ctx.batch.box(0.1, 0.3, 2.4, board, sx * (HALF + 0.05), 0.15, Z);
      ctx.batch.box(0.11, 0.03, 2.41, cap, sx * (HALF + 0.05), 0.31, Z);
    }
    ctx.batch.box(HALF * 2, 0.3, 0.1, board, 0, 0.15, Z + 1.25);
    ctx.batch.box(HALF * 2 + 0.01, 0.03, 0.11, cap, 0, 0.31, Z + 1.25);
    ctx.collideBox(0, Z, HALF * 2 + 0.3, 2.6);
    // two real people on skates (Mixamo characters), facing each other
    const A = kit.human("jody") || kit.person("#ef476f", { hair: "#3a2416" });
    const B = kit.human("lewis") || kit.person("#3a86ff", { hair: "#1a1a1a", skin: "#c68b5e" });
    A.rotation.y = -Math.PI / 2; // A (viewer's left, +x) faces B (towards -x)
    B.rotation.y = Math.PI / 2;
    ctx.group.add(A, B);
    for (const p of [A, B]) if (p.userData.arms) p.userData.arms.forEach((arm) => (arm.rotation.x = -Math.PI / 2));
    const tA = kit.label("", { height: 0.13 }),
      tB = kit.label("", { height: 0.13 });
    ctx.group.add(tA, tB);
    const fAB = kit.arrow("#ffd166", { label: "", radius: 0.026, labelHeight: 0.12 });
    const fBA = kit.arrow("#ffd166", { label: "", radius: 0.026, labelHeight: 0.12 });
    const vA = kit.arrow("#35c46a", { label: "", radius: 0.02, labelHeight: 0.11 });
    const vB = kit.arrow("#35c46a", { label: "", radius: 0.02, labelHeight: 0.11 });
    ctx.group.add(fAB, fBA, vA, vB);
    const PUSH_T = 0.4;
    const s = { mA: 60, mB: 50, F: 200, xA: 0.42, xB: -0.42, vA: 0, vB: 0, t: 0, running: false, pushed: false };
    function draw() {
      A.position.set(s.xA + 0.25, 0.05, Z);
      B.position.set(s.xB - 0.25, 0.05, Z);
      const sc = (m) => 0.85 + (m - 40) * 0.004;
      A.scale.setScalar(sc(s.mA));
      B.scale.setScalar(sc(s.mB));
      tA.position.set(s.xA + 0.25, 2.05, Z);
      tA.userData.set(`A: ${s.mA} kg`);
      tB.position.set(s.xB - 0.25, 2.05, Z);
      tB.userData.set(`B: ${s.mB} kg`);
      const pushing = s.running && s.t < PUSH_T;
      fAB.visible = fBA.visible = pushing || !s.running;
      const L = s.F / 300;
      fAB.userData.set(new V3(s.xA, 1.25, Z - 0.35), new V3(L, 0, 0), `on A by B: ${s.F} N`);
      fBA.userData.set(new V3(s.xB, 1.25, Z - 0.35), new V3(-L, 0, 0), `on B by A: ${s.F} N`);
      vA.visible = vB.visible = !!s.pushed;
      vA.userData.set(new V3(s.xA + 0.25, 0.4, Z - 0.4), new V3(s.vA * 0.4, 0, 0), `${Math.abs(s.vA).toFixed(2)} m/s`);
      vB.userData.set(new V3(s.xB - 0.25, 0.4, Z - 0.4), new V3(s.vB * 0.4, 0, 0), `${Math.abs(s.vB).toFixed(2)} m/s`);
    }
    function reset() {
      s.xA = 0.42;
      s.xB = -0.42;
      s.vA = s.vB = 0;
      s.t = 0;
      s.running = false;
      s.pushed = false;
      draw();
    }
    reset();
    const stepper = PW.makeStepper(1 / 480);
    const st = ctx.station({
      id: "ch3-skaters",
      title: "Skaters: Newton’s third law",
      topic: "3.10",
      at: [0, 19.3],
      view: { pos: [0, 3.3, 15.9], look: [0, 0.9, Z] },
      notes: "Ch 3 Newton’s 3rd law (man pushes wall, rocket)",
      applet: "newtons-third-law-pairs.html",
      intro:
        "When A pushes B, B pushes A back with a force that is <b>equal in size and opposite in direction</b>. The two forces act on <b>different people</b>, so they don't cancel: both skaters move off. The lighter skater gets the bigger acceleration (<b>a = F ÷ m</b>).",
      challenge: "Make skater <b>B</b> glide away <b>exactly twice as fast</b> as skater A.",
      update(dt) {
        if (!s.running) return;
        stepper(dt, (h) => {
          if (s.t < PUSH_T) {
            // clip the last step so the push lasts exactly PUSH_T: accumulated float time let a
            // 193rd 1/480 s step through, and v came out 1.340 m/s instead of Ft/m = 1.333
            const hp = Math.min(h, PUSH_T - s.t);
            s.vA += (s.F / s.mA) * hp;
            s.vB -= (s.F / s.mB) * hp;
          } else if (!s.pushed) s.pushed = { t: s.t }; // truthy, one new object per push (a quest try)
          s.xA = Math.min(HALF - 0.6, s.xA + s.vA * h);
          s.xB = Math.max(-HALF + 0.6, s.xB + s.vB * h);
          s.t += h;
        });
        if (s.t > 6) s.running = false;
        draw();
      },
      build(panel) {
        panel.slider({ id: "mA", label: "Skater A mass", min: 30, max: 100, step: 5, value: s.mA, fmt: (v) => `${v} kg`, onInput: (v) => ((s.mA = v), reset()) });
        panel.slider({ id: "mB", label: "Skater B mass", min: 30, max: 100, step: 5, value: s.mB, fmt: (v) => `${v} kg`, onInput: (v) => ((s.mB = v), reset()) });
        panel.slider({ id: "F", label: "Push force (for 0.40 s)", min: 100, max: 600, step: 10, value: s.F, fmt: (v) => `${v} N`, onInput: (v) => ((s.F = v), reset()) });
        const row = panel.row();
        panel.button({ id: "go", label: "Push! ▶", kind: "go", row, onClick: () => (reset(), (s.running = true)) });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "pair", label: "Action-reaction pair" },
          { id: "aA", label: "A's acceleration" },
          { id: "aB", label: "B's acceleration" },
          { id: "ratio", label: "Speed of B ÷ speed of A" },
        ]);
      },
      refresh(panel) {
        panel.set("pair", `${s.F} N on A, ${s.F} N on B, opposite ways`);
        panel.set("aA", `${s.F} ÷ ${s.mA} = <b>${(s.F / s.mA).toFixed(2)} m/s²</b>`);
        panel.set("aB", `${s.F} ÷ ${s.mB} = <b>${(s.F / s.mB).toFixed(2)} m/s²</b>`);
        const r = s.pushed && Math.abs(s.vA) > 1e-6 ? Math.abs(s.vB / s.vA) : null;
        panel.set("ratio", r === null ? "press Push" : `<b>${r.toFixed(2)}</b>`);
        if (r !== null && Math.abs(r - 2) < 0.01) panel.win();
        else if (r !== null) {
          panel.status(`B is ${r.toFixed(2)}× as fast. Same force, so speed depends only on mass…`, "warn");
          panel.miss(s.pushed); // s.pushed is this push's own object
        }
      },
    });
    st.debug = { s };
  }
})();
