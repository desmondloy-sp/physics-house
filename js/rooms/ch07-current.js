/* Room 7: Current Electricity (notes Chapter 7). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right

  // Resistivity at 20 °C from the notes' table (× 10⁻⁸ Ω m).
  const RHO = {
    silver: { v: 1.6, color: "#d9dde2", name: "Silver" },
    copper: { v: 1.7, color: "#c8793c", name: "Copper" },
    gold: { v: 2.4, color: "#e2b93b", name: "Gold" },
    aluminium: { v: 2.8, color: "#b8c4d0", name: "Aluminium" },
    tungsten: { v: 5.5, color: "#7a7f86", name: "Tungsten" },
    nichrome: { v: 100, color: "#5d5f63", name: "Nichrome" },
  };
  const RATE = 0.27; // $ per kWh, the rate used in the notes (Singapore)

  PW.registerRoom({
    index: 6,
    title: "Current Electricity",
    short: "Circuits",
    color: "#00bbf9",
    summary: ["Current is flowing charge: I = Q / t", "Ohm’s law V = IR, and R = ρL / A", "Series vs parallel, and your power bill"],
    // Quests: each is one of this room's challenges plus a question from Tutorial 7 (answers from its
    // key, checked against the colleague's corrected worked solutions). Not used, because a station
    // loads or shows them: Examples 8 and 9 and Tutorial B3, B4 and C3 (predict-board circuits),
    // Example 5 (the wire rig's bonus box), Examples 12 and 13 and Tutorial A7 and A8 (the kitchen's
    // appliances and readouts). A4's nichrome (110 × 10⁻⁸ Ω m) is not the rig's (100 × 10⁻⁸), and its
    // 0.08 mm wire is not one of the rig's areas, so the rig can't answer it. Order follows the notes:
    // 7.1-7.2 current, 7.3-7.4 resistance, 7.5-7.6 series and parallel, 7.7 power (B6, the hardest,
    // is the room trial). Megan also looks after Room 2. Tries: a wrong prediction at the board and a
    // wrong kitchen answer; the circuit bench and the wire rig have no run that can fail (both win from
    // a state), so only their questions cost tries, as with Room 3's force table.
    quest: {
      giver: { who: "megan", name: "Megan", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Megan again. I look after Room 2 as well. This room is Chapter 7: current electricity.",
        "There are four quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the kitchen, is the room trial.",
      ],
      again: "Welcome back to the current electricity room.",
      outro: "That's every quest in the current electricity room. Current, resistance, circuits and power: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch7-circuit", "ch7-wire", "ch7-predict", "ch7-bill"],
      // Explorer (unlocks when every quest here is done): R = ρL ÷ A rearranged for the length
      explorer: {
        station: "ch7-wire",
        title: "A thicker wire",
        task: "Make a <b>1.5 Ω</b> resistor from <b>nichrome</b> wire of area <b>1.0 mm²</b>, then record <b>2 readings</b> to prove it with the V–I graph.",
        hint: "R = ρL ÷ A, so L = RA ÷ ρ, with ρ = 100 × 10⁻⁸ Ω m and A = 1.0 × 10⁻⁶ m².",
        done: "L = 1.5 × 1.0 × 10⁻⁶ ÷ (100 × 10⁻⁸) = 1.50 m. A thicker wire has less resistance per metre, so it must be longer for the same resistance.",
        check(st) {
          const { s, R } = st.debug;
          return s.mat === "nichrome" && Math.abs(s.A - 1.0) < 1e-9 && Math.abs(R() - 1.5) <= 0.008 && s.pts.length >= 2;
        },
      },
      questions: {
        "ch7-circuit": {
          when: "after",
          type: "num",
          source: "Tutorial 7, A2(b)",
          prompt: "The current in a wire is <b>1.6 mA</b>. How many <b>electrons</b> pass any point along the wire every <b>30 s</b>? (Type it like 4.5e17.)",
          answer: 3.0e17,
          answerText: "3.0 × 10¹⁷",
          units: "electrons",
          hint: "Find the charge first: Q = I × t, with the current in amperes (1 mA = 10⁻³ A). Then divide by the charge on one electron, 1.60 × 10⁻¹⁹ C.",
          hint2: "Q = 1.6 × 10⁻³ × 30 = 0.048 C. Number of electrons = 0.048 ÷ (1.60 × 10⁻¹⁹).",
          mistakes: [
            { answer: 0.048, feedback: "That is the charge, 0.048 C. Divide it by the charge on one electron to count the electrons." },
            { answer: 6.0e17, feedback: "That is for 1 minute (60 s). The question asks about every 30 s." },
            { answer: 3.0e20, feedback: "Convert the current first: 1.6 mA = 1.6 × 10⁻³ A." },
          ],
          explain: "Q = I × t = 1.6 × 10⁻³ × 30 = 0.048 C. Each electron carries 1.60 × 10⁻¹⁹ C, so the number of electrons = 0.048 ÷ (1.60 × 10⁻¹⁹) = 3.0 × 10¹⁷.",
        },
        "ch7-wire": {
          when: "after",
          type: "num",
          source: "Tutorial 7, A4",
          prompt: "This nichrome wire has a resistivity of <b>110 × 10⁻⁸ Ω m</b>. What length of it, with a <b>diameter of 0.08 mm</b>, gives a resistance of <b>1000 Ω</b>?",
          answer: 4.57,
          answerText: "4.57",
          units: "m",
          hint: "Rearrange R = ρL ÷ A to L = RA ÷ ρ. Work out the area from the diameter first: A = πr², where r is half the diameter, in metres.",
          hint2: "r = 0.04 mm = 0.04 × 10⁻³ m, so A = π × (0.04 × 10⁻³)² = 5.03 × 10⁻⁹ m². Then L = 1000 × 5.03 × 10⁻⁹ ÷ (110 × 10⁻⁸).",
          mistakes: [
            { answer: 18.3, feedback: "You used the diameter as the radius. The radius is half of 0.08 mm." },
            { answer: 5.03, feedback: "That uses 100 × 10⁻⁸ Ω m, the nichrome on this bench. This question's wire has ρ = 110 × 10⁻⁸ Ω m." },
            { answer: 1.14e5, feedback: "Square the radius: A = πr²." },
          ],
          explain: "r = 0.08 ÷ 2 = 0.04 mm = 0.04 × 10⁻³ m, so A = πr² = π × (0.04 × 10⁻³)² = 5.03 × 10⁻⁹ m². From R = ρL ÷ A, L = RA ÷ ρ = 1000 × 5.03 × 10⁻⁹ ÷ (110 × 10⁻⁸) = 4.57 m.",
        },
        "ch7-predict": {
          when: "before",
          type: "num",
          source: "Tutorial 7, B2",
          prompt: "A wire of resistance <b>100 Ω</b> is cut into <b>2 pieces of equal length</b>. The two pieces are then connected <b>in parallel</b>. What is the total resistance?",
          answer: 25,
          answerText: "25",
          units: "Ω",
          hint: "Cutting the wire in half halves its length, so each piece has half the resistance (R = ρL ÷ A). Then combine the two pieces with 1/R = 1/R₁ + 1/R₂.",
          hint2: "Each piece is 50 Ω. 1/R = 1/50 + 1/50 = 2/50.",
          mistakes: [
            { answer: 50, feedback: "That is the resistance of each piece. Now combine the two pieces in parallel." },
            { answer: 100, feedback: "In series the two pieces add back up to 100 Ω. In parallel the total is smaller than either piece." },
            { answer: 200, feedback: "Each piece has half the length of the wire, so half its resistance, not double." },
          ],
          explain: "Each piece has half the length, and R = ρL ÷ A, so each piece is 100 ÷ 2 = 50 Ω. In parallel, 1/R = 1/50 + 1/50 = 2/50, so R = 25 Ω, smaller than either piece.",
        },
        "ch7-bill": {
          when: "after",
          type: "num",
          source: "Tutorial 7, B6(a)",
          prompt: "A <b>‘500 W 100 V’</b> projector lamp, a resistor R and a <b>240 V</b> supply are connected <b>in series</b>. The lamp works at its rated voltage. Find the <b>resistance of R</b>.",
          answer: 28,
          answerText: "28",
          units: "Ω",
          hint: "The lamp works at its rating, so it has 100 V across it and takes I = P ÷ V. In series the same current flows through R, and R gets the rest of the 240 V.",
          hint2: "I = 500 ÷ 100 = 5 A. The p.d. across R is 240 − 100 = 140 V, so R = 140 ÷ 5.",
          mistakes: [
            { answer: 20, feedback: "That is the lamp's own resistance, 100² ÷ 500. The question asks for the resistor R." },
            { answer: 48, feedback: "That is the total resistance, 240 ÷ 5. Take away the lamp's 20 Ω, or use only R's share of the voltage." },
            { answer: 115.2, feedback: "The lamp is rated at 100 V, not 240 V. Use its rating to find the current." },
            { answer: 67.2, feedback: "The current is set by the lamp: I = 500 ÷ 100 = 5 A, not 500 ÷ 240." },
          ],
          explain: "At its rating the lamp takes I = P ÷ V = 500 ÷ 100 = 5 A, and in series the same 5 A flows through R. R gets the rest of the supply: 240 − 100 = 140 V. So R = V ÷ I = 140 ÷ 5 = 28 Ω. (Check: the lamp is 100² ÷ 500 = 20 Ω, and 20 + 28 = 48 Ω = 240 ÷ 5.)",
        },
      },
    },
    build(ctx) {
      circuitBench(ctx);
      wireRig(ctx);
      predictBoard(ctx);
      kitchen(ctx);
      ctx.chalkboard(0, 21.2, Math.PI, ["Circuits", "I = Q ÷ t", "V = IR", "R = ρL ÷ A", "series: R = R₁ + R₂", "1/R = 1/R₁ + 1/R₂", "cost = kWh × $0.27"]);
    },
  });

  const placeCyl = (mesh, a, b) => {
    const d = b.clone().sub(a);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.scale.set(1, d.length(), 1);
    mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  };
  /**
   * A handheld digital multimeter lying on a tilt stand: yellow rubber holster, grey face, a real
   * grey-green LCD with dark digits, rotary switch and red/black probe sockets.
   */
  function meter(label, w = 0.22) {
    const g = new THREE.Group();
    const body = new THREE.Group();
    const holster = new THREE.Mesh(kit.boxGeo(w * 0.72, 0.045, 0.2, 0.02), kit.mat("#f2b705", { rough: 0.7 }));
    const face = new THREE.Mesh(kit.boxGeo(w * 0.62, 0.012, 0.18, 0.006), kit.mat("#3a4048", { rough: 0.5 }));
    face.position.y = 0.024;
    const lcd = kit.lcd("0.00", w * 0.5, 0.055, { size: 64 });
    lcd.rotation.x = -Math.PI / 2;
    lcd.rotation.z = Math.PI;
    lcd.position.set(0, 0.031, -0.04);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.014, 24), kit.mat("#1b1d20", { rough: 0.6 }));
    knob.position.set(0, 0.035, 0.025);
    const pointer = new THREE.Mesh(kit.boxGeo(0.005, 0.004, 0.022), kit.mat("#f4f1ea"));
    pointer.position.set(0, 0.043, 0.018);
    body.add(holster, face, lcd, knob, pointer);
    for (const [sx, col] of [[-0.03, "#1b1b1b"], [0.03, "#c81d2e"]]) {
      const jack = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 12), kit.mat(col, { rough: 0.4 }));
      jack.position.set(sx, 0.033, 0.075);
      body.add(jack);
    }
    body.rotation.x = -0.55; // propped up on its stand, display towards the viewer
    body.position.set(0, 0.055, 0);
    const tag = kit.label(label, { height: 0.06 });
    tag.position.set(0, 0.2, 0);
    g.add(body, tag);
    g.userData.show = (txt) => lcd.userData.show(txt);
    return g;
  }

  // ---------------------------------------------------------------------------------------
  // Station A: circuit bench: current, emf, p.d., series/parallel, open & short circuits
  // ---------------------------------------------------------------------------------------
  function circuitBench(ctx) {
    const TX = -4.2,
      TZ = 9.2,
      H = 0.9;
    ctx.table(TX, TZ, 2.6, 1.3, H, { top: kit.mat("#e8e2d6", { rough: 0.7 }) });
    const P = (u, w, y = H + 0.02) => new V3(TX + RT * u, y, TZ + w); // bench coords: u right, w away
    const RB = 10; // each bulb ≈ 10 Ω (the notes' short-circuit example)
    const wireMat = kit.matU("#2b2f35", { rough: 0.5 });
    const wires = new THREE.Group();
    ctx.group.add(wires);
    // battery (left edge, + terminal at the far end)
    // a battery holder with two cells in series, + terminal (copper cap) at the far end
    const bat = new THREE.Group();
    const holderBox = new THREE.Mesh(kit.boxGeo(0.1, 0.035, 0.36, 0.01), kit.mat("#1d1f22", { rough: 0.6 }));
    holderBox.position.y = -0.03;
    bat.add(holderBox);
    for (const [dx, flip] of [[-0.024, 1], [0.024, 1]]) {
      const cell = kit.lathe([[0, -0.16], [0.02, -0.16], [0.02, 0.15], [0.009, 0.155], [0.009, 0.162], [0, 0.162]], kit.mat("#15171a", { rough: 0.3 }), 20);
      cell.rotation.x = Math.PI / 2 * flip;
      const capC = new THREE.Mesh(new THREE.CylinderGeometry(0.0202, 0.0202, 0.07, 20), kit.mat("#b87333", { metal: 1, rough: 0.3 }));
      capC.rotation.x = Math.PI / 2;
      capC.position.z = 0.11;
      cell.position.x = dx;
      capC.position.x = dx;
      bat.add(cell, capC);
    }
    bat.position.copy(P(-1.0, 0, H + 0.05));
    ctx.group.add(bat);
    const batTag = kit.label("", { height: 0.07 });
    batTag.position.copy(P(-1.0, 0, H + 0.2));
    const plus = kit.label("+", { height: 0.06, bg: "rgba(215,38,61,0.9)" }),
      minus = kit.label("−", { height: 0.06, bg: "rgba(40,110,230,0.9)" });
    plus.position.copy(P(-1.0, 0.24, H + 0.12));
    minus.position.copy(P(-1.0, -0.24, H + 0.12));
    ctx.group.add(batTag, plus, minus);
    // bulbs
    const mkBulb = (name) => {
      const g = new THREE.Group();
      // a bakelite lamp holder on a small base board, holding a real filament bulb
      const board = new THREE.Mesh(kit.boxGeo(0.12, 0.012, 0.1, 0.004), kit.mat("#b07a45", { map: kit.tex.wood(), rough: 0.6, tint: 0.3 }));
      board.position.y = 0.006;
      const base = kit.lathe([[0, 0.012], [0.03, 0.012], [0.03, 0.03], [0.022, 0.05], [0, 0.05]], kit.mat("#1f1a17", { rough: 0.35 }), 24);
      const glassMat = kit.matU("#fff6d6", { emissive: "#ffb347", emissiveIntensity: 0, rough: 0.1, opacity: 0.85 });
      let glass;
      const filaments = [];
      const model = kit.modelSized("lightbulb", 0.13, "y");
      if (model) {
        // own copies of the materials: clones share them, and each bulb glows by its own power
        model.traverse((o) => {
          if (!o.isMesh) return;
          o.material = o.material.clone();
          if (o.material.emissiveMap) {
            filaments.push(o.material);
            o.material.emissiveIntensity = 0;
          } else if (o.material.transparent) {
            o.material.emissive = new THREE.Color("#ffb347");
            o.material.emissiveIntensity = 0;
            filaments.push({ glass: o.material });
          }
        });
        model.position.y = 0.03;
        glass = model;
      } else {
        glass = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), glassMat);
        glass.position.y = 0.1;
      }
      g.add(board);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tex.blob(), color: "#ffcf6a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.position.y = 0.1;
      halo.scale.setScalar(0.6);
      const tag = kit.label(name, { height: 0.06 });
      tag.position.y = 0.26;
      g.add(base, glass, halo, tag);
      g.userData.set = (b) => {
        glassMat.emissiveIntensity = 3.2 * b;
        for (const f of filaments) {
          if (f.glass) f.glass.emissiveIntensity = 0.9 * b;
          else f.emissiveIntensity = 12 * b; // the model's filament (emissive strength 10 when fully on)
        }
        halo.material.opacity = Math.min(0.9, b * 0.9);
        halo.scale.setScalar(0.25 + 0.5 * b);
      };
      ctx.group.add(g);
      return g;
    };
    const bulbA = mkBulb("bulb A"),
      bulbB = mkBulb("bulb B");
    const sw = new THREE.Group();
    // a knife switch: slate base, brass hinge and contact clips, copper blade with a black handle
    const swBase = new THREE.Mesh(kit.boxGeo(0.14, 0.02, 0.07, 0.006), kit.mat("#3a3f45", { rough: 0.6 }));
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.008, 0.016), kit.mat("#c77b3d", { metal: 1, rough: 0.28 }));
    const knobS = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.04, 12), kit.mat("#15171a", { rough: 0.4 }));
    knobS.position.set(0.12, 0.022, 0);
    lever.add(knobS);
    for (const cx of [-0.06, 0.06]) {
      const clipS = new THREE.Mesh(kit.boxGeo(0.012, 0.026, 0.024, 0.003), kit.mat("#c9a14a", { metal: 1, rough: 0.3 }));
      clipS.position.set(cx, 0.02, 0);
      swBase.add(clipS);
    }
    lever.geometry.translate(0.06, 0, 0);
    lever.position.set(-0.06, 0.02, 0);
    sw.add(swBase, lever);
    sw.position.copy(P(-0.45, 0.4));
    ctx.group.add(sw);
    const swTag = kit.label("switch", { height: 0.06 });
    swTag.position.copy(P(-0.45, 0.4, H + 0.17));
    ctx.group.add(swTag);
    const amm = meter("ammeter A");
    amm.position.copy(P(0.05, 0.4, H));
    const vm = meter("voltmeter V");
    ctx.group.add(amm, vm);
    const shortWire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 8), kit.matU("#b0302a", { emissive: "#ff3b1f", emissiveIntensity: 0 }));
    ctx.group.add(shortWire);
    const dots = [];
    for (let i = 0; i < 40; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), kit.basic("#3b82f6"));
      d.visible = false;
      ctx.group.add(d);
      dots.push(d);
    }
    const arrows = [];
    for (let i = 0; i < 16; i++) {
      const a = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 10), kit.basic("#ff8c1a"));
      a.visible = false;
      ctx.group.add(a);
      arrows.push(a);
    }
    const s = { E: 3.0, mode: "series", closed: true, short: false, show: "electrons", t: 0 };
    let loops = [];
    function solve() {
      if (!s.closed) return { I: 0, IA: 0, IB: 0, VA: 0, VB: 0, Vsw: s.E, shortI: 0, flat: false };
      if (s.mode === "series") {
        if (s.short) {
          const I = s.E / RB;
          return { I, IA: I, IB: 0, VA: s.E, VB: 0, Vsw: 0, shortI: I, flat: false };
        }
        const I = s.E / (2 * RB);
        return { I, IA: I, IB: I, VA: I * RB, VB: I * RB, Vsw: 0, shortI: 0 };
      }
      if (s.short) return { I: Infinity, IA: 0, IB: 0, VA: 0, VB: 0, Vsw: 0, shortI: Infinity, flat: true };
      const IA = s.E / RB,
        IB = s.E / RB;
      return { I: IA + IB, IA, IB, VA: s.E, VB: s.E, Vsw: 0, shortI: 0 };
    }
    function build() {
      wires.clear();
      const seg = (a, b) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), wireMat);
        placeCyl(m, a, b);
        wires.add(m);
      };
      const path = (pts) => {
        for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1]);
      };
      // conventional current: + terminal (far end of battery) → switch → ammeter → bulbs → back to −
      const top = [P(-1.0, 0.18), P(-1.0, 0.4), P(0.95, 0.4)];
      const bottom = [P(0.95, -0.4), P(-1.0, -0.4), P(-1.0, -0.18)];
      if (s.mode === "series") {
        bulbA.position.copy(P(0.55, 0.4));
        bulbB.position.copy(P(0.95, 0));
        loops = [{ pts: [...top, P(0.95, -0.4), ...bottom.slice(1)], branch: "all" }];
        path([...top, P(0.95, -0.4), ...bottom.slice(1)]);
        shortWire.visible = s.short;
        if (s.short) placeCyl(shortWire, P(1.12, 0.15), P(1.12, -0.15));
      } else {
        bulbA.position.copy(P(0.95, 0));
        bulbB.position.copy(P(0.45, 0));
        const outer = [...top, P(0.95, -0.4), ...bottom.slice(1)];
        const inner = [P(-1.0, 0.18), P(-1.0, 0.4), P(0.45, 0.4), P(0.45, -0.4), P(-1.0, -0.4), P(-1.0, -0.18)];
        loops = [
          { pts: outer, branch: "A" },
          { pts: inner, branch: "B" },
        ];
        path(outer);
        path([P(0.45, 0.4), P(0.45, -0.4)]);
        shortWire.visible = s.short;
        if (s.short) placeCyl(shortWire, P(0.6, 0.15), P(0.6, -0.15));
      }
      if (s.short && s.mode === "series") {
        seg(P(0.95, 0.15), P(1.12, 0.15));
        seg(P(0.95, -0.15), P(1.12, -0.15));
      }
      if (s.short && s.mode === "parallel") {
        seg(P(0.45, 0.15), P(0.6, 0.15));
        seg(P(0.45, -0.15), P(0.6, -0.15));
      }
      // voltmeter across bulb A (connected in parallel)
      const a = bulbA.position.clone();
      vm.position.copy(s.mode === "series" ? P(0.55, 0.62) : P(1.18, 0));
      const lead = (p, q, col) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), kit.mat(col));
        placeCyl(m, p, q);
        wires.add(m);
      };
      // the voltmeter is connected in parallel, across bulb A's two terminals
      if (s.mode === "series") {
        lead(P(0.5, 0.54), P(0.45, 0.4), "#d7263d");
        lead(P(0.6, 0.54), P(0.65, 0.4), "#1b1b1b");
      } else {
        lead(P(1.08, 0.05), P(0.95, 0.1), "#d7263d");
        lead(P(1.08, -0.05), P(0.95, -0.1), "#1b1b1b");
      }
      lever.rotation.z = s.closed ? 0 : 0.6;
      batTag.userData.set(`battery ${s.E.toFixed(1)} V`);
      void a;
    }
    build();
    const polyLen = (pts) => pts.reduce((acc, p, i) => acc + (i ? p.distanceTo(pts[i - 1]) : 0), 0);
    const pointAt = (pts, d) => {
      for (let i = 1; i < pts.length; i++) {
        const L = pts[i].distanceTo(pts[i - 1]);
        if (d <= L) return { p: pts[i - 1].clone().lerp(pts[i], d / L), dir: pts[i].clone().sub(pts[i - 1]).normalize() };
        d -= L;
      }
      return { p: pts[pts.length - 1].clone(), dir: new V3(1, 0, 0) };
    };
    const st = ctx.station({
      id: "ch7-circuit",
      title: "Circuit bench: current and voltage",
      topic: "7.1, 7.2, 7.5",
      at: [TX, 7.2],
      view: { pos: [TX + 0.2, 2.1, 7.7], look: [TX, 0.9, TZ] },
      notes: "Ch 7 Examples 1–3, 7; short and open circuits",
      applet: "series-parallel-circuits.html",
      intro:
        "The battery's <b>emf</b> gives each coulomb of charge energy (1 V = 1 J per C). In the wires, <b>electrons</b> drift from the − terminal round to the +, but we draw <b>conventional current</b> the other way, from + to −. Current is the charge passing a point each second: <b>I = Q ÷ t</b>. A bulb's brightness shows how much energy it gets.",
      challenge: "Wire it so <b>both bulbs are lit</b> and bulb A glows as <b>brightly as possible</b>, without a short circuit.",
      update(dt) {
        const r = solve();
        s.t += dt;
        const Pmax = (9 * 9) / RB;
        bulbA.userData.set(Math.min(1, (r.IA * r.IA * RB) / Pmax) ** 0.6);
        bulbB.userData.set(Math.min(1, (r.IB * r.IB * RB) / Pmax) ** 0.6);
        shortWire.material.emissiveIntensity = s.short && s.closed ? 1.5 + Math.sin(s.t * 20) * 0.3 : 0;
        amm.userData.show(r.I === Infinity ? "OVER!" : `${r.I.toFixed(2)} A`);
        vm.userData.show(`${r.VA.toFixed(2)} V`);
        // moving charges
        let di = 0,
          ai = 0;
        loops.forEach((lp) => {
          const shortPar = s.short && s.mode === "parallel" && s.closed;
          const I = shortPar ? (lp.branch === "B" ? Infinity : 0) : lp.branch === "B" ? r.IB : lp.branch === "A" ? r.IA : r.I;
          let pts = lp.pts;
          if (s.short && s.mode === "series") pts = [...pts.slice(0, 3), P(0.95, 0.15), P(1.12, 0.15), P(1.12, -0.15), P(0.95, -0.15), ...pts.slice(3)];
          if (s.short && s.mode === "parallel") pts = [P(-1.0, 0.18), P(-1.0, 0.4), P(0.45, 0.4), P(0.45, 0.15), P(0.6, 0.15), P(0.6, -0.15), P(0.45, -0.15), P(0.45, -0.4), P(-1.0, -0.4), P(-1.0, -0.18)];
          const L = polyLen(pts);
          const speed = !isFinite(I) ? 1.2 : Math.min(0.9, I * 0.35);
          const n = 14;
          for (let k = 0; k < n && di < dots.length; k++) {
            const u = (((k / n) * L + (s.show === "electrons" ? -1 : 1) * s.t * speed) % L + L) % L;
            const q = pointAt(pts, u);
            const d = dots[di++];
            d.visible = s.show === "electrons" && I > 0;
            d.position.copy(q.p).setY(H + 0.035);
            if (s.show === "conventional" && k % 2 === 0 && ai < arrows.length && I > 0) {
              const a = arrows[ai++];
              a.visible = true;
              a.position.copy(q.p).setY(H + 0.035);
              a.quaternion.setFromUnitVectors(new V3(0, 1, 0), q.dir);
            }
          }
        });
        for (; di < dots.length; di++) dots[di].visible = false;
        for (; ai < arrows.length; ai++) arrows[ai].visible = false;
      },
      build(panel) {
        panel.choice({
          id: "mode",
          label: "Bulbs connected in",
          value: s.mode,
          options: [
            { value: "series", label: "Series" },
            { value: "parallel", label: "Parallel" },
          ],
          onChange: (v) => ((s.mode = v), build()),
        });
        panel.slider({ id: "E", label: "Battery emf", min: 1.5, max: 9, step: 1.5, value: s.E, fmt: (v) => `${v.toFixed(1)} V`, onInput: (v) => ((s.E = v), build()) });
        panel.toggle({ id: "closed", label: "Switch closed", value: s.closed, onChange: (v) => ((s.closed = v), build()) });
        panel.toggle({ id: "short", label: "Add a wire straight across bulb B (short circuit!)", value: s.short, onChange: (v) => ((s.short = v), build()) });
        panel.choice({
          id: "show",
          label: "Show",
          value: s.show,
          options: [
            { value: "electrons", label: "Electron flow (− to +)" },
            { value: "conventional", label: "Conventional current (+ to −)" },
          ],
          onChange: (v) => (s.show = v),
        });
        panel.readouts([
          { id: "I", label: "Ammeter (total current)" },
          { id: "VA", label: "Voltmeter across bulb A" },
          { id: "br", label: "Bulbs" },
          { id: "note", label: "What's going on" },
        ]);
      },
      refresh(panel) {
        const r = solve();
        panel.set("I", r.I === Infinity ? "<b style='color:#ff6b6b'>huge!</b>" : `<b>${r.I.toFixed(2)} A</b> = ${r.I.toFixed(2)} C every second`);
        panel.set("VA", `${r.VA.toFixed(2)} V (${r.VA.toFixed(2)} J per coulomb)`);
        panel.set("br", `A ${(r.IA * r.IA * RB).toFixed(2)} W · B ${(r.IB * r.IB * RB).toFixed(2)} W`);
        panel.set(
          "note",
          !s.closed
            ? `Open circuit: no current, but ${s.E.toFixed(1)} V still sits across the open switch.`
            : s.short && s.mode === "parallel"
              ? "A short circuit across the battery! The wire has almost no resistance, so a huge current flows: the wire overheats and the battery goes flat."
              : s.short
                ? "Bulb B is short-circuited: current takes the easy path through the wire, so B goes out and A gets brighter."
                : s.mode === "series"
                  ? "Series: one path, the same current through both bulbs, and the battery's voltage is shared."
                  : "Parallel: each bulb gets the full battery voltage, and the currents add up.",
        );
        if (s.closed && !s.short && s.mode === "parallel") panel.win();
      },
    });
    st.debug = { s, solve };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: resistance-wire rig: R = ρL/A and Ohm's law (7.3, 7.4)
  // ---------------------------------------------------------------------------------------
  function wireRig(ctx) {
    const TX = 4.4,
      TZ = 9.2,
      H = 0.9,
      LMAX = 2.0;
    ctx.table(TX, TZ, 2.6, 1.0, H, { top: kit.mat("#8a6a4a", { rough: 0.5, map: kit.tex.wood() }) });
    const X0 = TX + 1.05; // wire starts at the viewer's left end
    const X = (u) => X0 + RT * u; // metres along the wire -> local x
    ctx.batch.box(LMAX + 0.3, 0.02, 0.2, kit.mat("#f4f1ea", { rough: 0.8 }), TX, H + 0.01, TZ);
    for (let m = 0; m <= 20; m++) {
      const u = m / 10;
      ctx.batch.box(0.005, 0.021, m % 5 === 0 ? 0.12 : 0.06, kit.mat("#1b1b1b"), X(u), H + 0.012, TZ + 0.04);
      if (m % 5 === 0) {
        const l = kit.label(`${u.toFixed(1)} m`, { height: 0.055 });
        l.position.set(X(u), H + 0.06, TZ + 0.13);
        ctx.group.add(l);
      }
    }
    const post = kit.mat("#c9a227", { metal: 0.8, rough: 0.3 });
    ctx.batch.cyl(0.02, 0.02, 0.08, post, X(0), H + 0.05, TZ - 0.03, 12);
    ctx.batch.cyl(0.02, 0.02, 0.08, post, X(LMAX), H + 0.05, TZ - 0.03, 12);
    const wireOn = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), kit.matU("#5d5f63", { metal: 0.8, rough: 0.35, emissive: "#ff3b1f", emissiveIntensity: 0 }));
    const wireOff = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), kit.matU("#5d5f63", { metal: 0.6, rough: 0.5 }));
    ctx.group.add(wireOn, wireOff);
    // a red crocodile clip: two sprung jaws and an insulating boot
    const clip = new THREE.Group();
    const boot = new THREE.Mesh(kit.boxGeo(0.024, 0.026, 0.07, 0.008), kit.mat("#c81d2e", { rough: 0.45 }));
    boot.position.set(0, 0.012, 0.03);
    for (const sy of [-1, 1]) {
      const jaw = new THREE.Mesh(kit.boxGeo(0.018, 0.006, 0.06, 0.002), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
      jaw.position.set(0, sy * 0.008, -0.02);
      jaw.rotation.x = sy * 0.12;
      clip.add(jaw);
    }
    clip.add(boot);
    ctx.group.add(clip);
    // a bench power supply: grey case, black front panel, two knobs and output terminals
    const psu = new THREE.Group();
    const psuCase = new THREE.Mesh(kit.boxGeo(0.36, 0.22, 0.26, 0.015), kit.mat("#b8bec4", { metal: 0.4, rough: 0.45 }));
    const psuPanel = new THREE.Mesh(kit.boxGeo(0.34, 0.2, 0.01, 0.004), kit.mat("#1d2024", { rough: 0.5 }));
    psuPanel.position.z = -0.13;
    psu.add(psuCase, psuPanel);
    for (const [kx, ky] of [[-0.08, 0.02], [0.02, 0.02]]) {
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 20), kit.mat("#2b2e33", { rough: 0.5 }));
      k.rotation.x = Math.PI / 2;
      k.position.set(kx, ky, -0.142);
      psu.add(k);
    }
    for (const [tx, col] of [[0.1, "#c81d2e"], [0.14, "#1b1b1b"]]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.025, 12), kit.mat(col, { rough: 0.4 }));
      t.rotation.x = Math.PI / 2;
      t.position.set(tx, -0.05, -0.145);
      psu.add(t);
    }
    psu.position.set(TX + RT * -0.3, H + 0.11, TZ + 0.38);
    ctx.group.add(psu);
    const vDisp = meter("voltmeter"),
      aDisp = meter("ammeter");
    vDisp.position.set(TX + RT * 0.2, H, TZ + 0.38);
    aDisp.position.set(TX + RT * 0.55, H, TZ + 0.38);
    ctx.group.add(vDisp, aDisp);
    const graph = kit.graph({ width: 2.0, height: 1.3, title: "V–I graph", xLabel: "I / A", yLabel: "V / V", xRange: [0, 5], yRange: [0, 12] });
    graph.group.position.set(TX + RT * -0.2, 2.05, TZ + 0.9);
    graph.group.rotation.y = Math.PI;
    ctx.group.add(graph.group);
    ctx.batch.box(0.07, 1.4, 0.07, kit.mat("#2e343b"), TX + RT * -0.2, 0.7, TZ + 0.92);
    const fit = graph.series("gradient = R", "#8fd3ff", 3);
    const ILIM = 5;
    const s = { mat: "nichrome", A: 0.2, L: 0.5, V: 3.0, pts: [] };
    const R = () => (RHO[s.mat].v * 1e-8 * s.L) / (s.A * 1e-6);
    const reading = () => {
      const r = R();
      const Iw = s.V / r;
      if (Iw > ILIM) return { I: ILIM, V: ILIM * r, limited: true };
      return { I: Iw, V: s.V, limited: false };
    };
    function draw() {
      const rad = Math.sqrt((s.A * 1e-6) / Math.PI) * 18 + 0.002; // exaggerated so thickness is visible
      const col = RHO[s.mat].color;
      wireOn.material.color.set(col);
      wireOff.material.color.set(col);
      placeCyl(wireOn, new V3(X(0), H + 0.05, TZ - 0.03), new V3(X(s.L), H + 0.05, TZ - 0.03));
      wireOn.scale.x = wireOn.scale.z = rad;
      placeCyl(wireOff, new V3(X(s.L), H + 0.05, TZ - 0.03), new V3(X(LMAX), H + 0.05, TZ - 0.03));
      wireOff.scale.x = wireOff.scale.z = rad;
      wireOff.visible = s.L < LMAX - 1e-6;
      clip.position.set(X(s.L), H + 0.07, TZ - 0.03);
      const r = reading();
      const pPerM = (r.I * r.I * R()) / s.L;
      wireOn.material.emissiveIntensity = Math.min(2.5, Math.max(0, (pPerM - 8) / 12));
      vDisp.userData.show(`${r.V.toFixed(2)} V`);
      aDisp.userData.show(`${r.I.toFixed(3)} A`);
    }
    function plot() {
      graph.state.marks = s.pts.map((p) => ({ x: p.I, y: p.V, color: "#ffd166" }));
      const maxI = Math.max(0.5, ...s.pts.map((p) => p.I));
      graph.state.xRange = [0, PW.clamp(Math.ceil(maxI * 1.2 * 10) / 10, 0.5, 5)];
      fit.data = [];
      if (s.pts.length >= 2) {
        const k = s.pts.reduce((a, p) => a + p.V * p.I, 0) / s.pts.reduce((a, p) => a + p.I * p.I, 0); // line through the origin
        fit.data = [
          [0, 0],
          [graph.state.xRange[1], k * graph.state.xRange[1]],
        ];
        s.fitR = k;
      }
      graph.draw();
    }
    draw();
    const st = ctx.station({
      id: "ch7-wire",
      title: "Resistance wire rig",
      topic: "7.3 & 7.4",
      at: [TX, 7.3],
      view: { pos: [TX + RT * 0.1, 2.0, 7.4], look: [TX + RT * 0.1, 1.2, TZ + 0.4] },
      notes: "Ch 7 Examples 4–6, resistivity table, Tutorial A3–A4",
      applet: "ohms-law-resistivity.html",
      intro:
        "A wire's <b>resistance</b> depends on its material (<b>resistivity ρ</b>), its length and its thickness: <b>R = ρL ÷ A</b>. Longer means more resistance, thicker means less. For an <b>ohmic</b> conductor, <b>V = IR</b>, so the V–I graph is a straight line through the origin with <b>gradient R</b>. Nichrome's high ρ is why heaters use it: watch it glow.",
      challenge: "Make a <b>5.0 Ω</b> resistor from <b>nichrome</b> wire of area <b>0.20 mm²</b>, then record <b>3 readings</b> at different voltages to prove V = IR.",
      build(panel) {
        panel.choice({
          id: "mat",
          label: "Material (ρ at 20 °C)",
          value: s.mat,
          options: Object.entries(RHO).map(([k, v]) => ({ value: k, label: `${v.name} ${v.v}` })),
          onChange: (v) => ((s.mat = v), (s.pts = []), plot(), draw()),
        });
        panel.choice({
          id: "A",
          label: "Cross-sectional area",
          value: s.A,
          options: [0.1, 0.2, 0.5, 1.0].map((a) => ({ value: a, label: `${a.toFixed(1)} mm²` })),
          onChange: (v) => ((s.A = v), (s.pts = []), plot(), draw()),
        });
        panel.slider({ id: "L", label: "Length in the circuit (move the clip)", min: 0.1, max: 2, step: 0.01, value: s.L, fmt: (v) => `${v.toFixed(2)} m`, onInput: (v) => ((s.L = v), (s.pts = []), plot(), draw()) });
        panel.slider({ id: "V", label: "Supply voltage", min: 0, max: 12, step: 0.5, value: s.V, fmt: (v) => `${v.toFixed(1)} V`, onInput: (v) => ((s.V = v), draw()) });
        const row = panel.row();
        panel.button({
          id: "rec",
          label: "Record reading ●",
          kind: "go",
          row,
          onClick: () => {
            const r = reading();
            if (r.I <= 0) return;
            if (!s.pts.some((p) => Math.abs(p.V - r.V) < 1e-9)) s.pts.push(r);
            plot();
          },
        });
        panel.button({ id: "clear", label: "Clear graph", row, onClick: () => ((s.pts = []), plot()) });
        panel.readouts([
          { id: "R", label: "Resistance" },
          { id: "I", label: "Current (Ohm's law)" },
          { id: "fit", label: "Gradient of V–I graph" },
          { id: "warn", label: "Supply" },
        ]);
        panel.answer({
          id: "ex5",
          label: "Bonus (Example 5): nichrome, 14 m, 2.5 × 10⁻⁷ m². R = ?",
          unit: "Ω",
          onCheck: (v) => (Math.abs(v - 56) < 0.5 ? { ok: true, msg: "Yes: R = 1.0×10⁻⁶ × 14 ÷ 2.5×10⁻⁷ = 56 Ω." } : { ok: false, msg: "R = ρL ÷ A, with ρ = 1.0 × 10⁻⁶ Ω m for nichrome." }),
        });
      },
      refresh(panel) {
        const r = R();
        const rd = reading();
        panel.set("R", `ρL ÷ A = ${RHO[s.mat].v}×10⁻⁸ × ${s.L.toFixed(2)} ÷ ${s.A.toFixed(1)}×10⁻⁶ = <b>${PW.sf(r, 3)} Ω</b>`);
        panel.set("I", `I = V ÷ R = ${rd.V.toFixed(2)} ÷ ${PW.sf(r, 3)} = <b>${PW.sf(rd.I, 3)} A</b>`);
        panel.set("fit", s.pts.length >= 2 ? `<b>${PW.sf(s.fitR, 3)} Ω</b> from ${s.pts.length} readings` : `${s.pts.length} reading(s): record at least 2`);
        panel.set("warn", rd.limited ? "<b style='color:#ffb347'>current limit (5 A)</b>: resistance too small for this voltage" : "OK");
        const ok = s.mat === "nichrome" && Math.abs(s.A - 0.2) < 1e-9 && Math.abs(r - 5) < 0.05 && s.pts.length >= 3;
        if (ok) panel.win();
        else if (s.mat === "nichrome" && Math.abs(s.A - 0.2) < 1e-9 && Math.abs(r - 5) < 0.05) panel.status("5.0 Ω! Now record 3 readings at different voltages.", "warn");
      },
    });
    st.debug = { s, R };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: predict the ammeter: series & parallel resistors (7.5, 7.6)
  // ---------------------------------------------------------------------------------------
  function predictBoard(ctx) {
    const BX = -4.8,
      BZ = 16.8,
      BY = 1.45;
    ctx.batch.box(2.6, 1.6, 0.08, kit.mat("#f4f1ea", { rough: 0.8 }), BX, BY, BZ + 0.05);
    ctx.batch.box(0.08, BY + 0.8, 0.08, kit.mat("#2e343b", { metal: 0.5 }), BX + 1.2, (BY + 0.8) / 2, BZ + 0.12);
    ctx.batch.box(0.08, BY + 0.8, 0.08, kit.mat("#2e343b", { metal: 0.5 }), BX - 1.2, (BY + 0.8) / 2, BZ + 0.12);
    ctx.collideBox(BX, BZ + 0.08, 2.7, 0.3);
    const circ = new THREE.Group();
    ctx.group.add(circ);
    const Q = (u, v) => new V3(BX + RT * u, BY + v, BZ - 0.01); // board coords: u right, v up
    const circuits = {
      ex8: { name: "Example 8", E: 1.5, kind: "series", R: [4, 6] },
      ex9: { name: "Example 9", E: 2.0, kind: "parallel", R: [3, 6] },
      b3: { name: "Tutorial B3", E: 12, kind: "series", R: [40, 60] },
      b4: { name: "Tutorial B4", E: 12, kind: "parallel", R: [20, 80] },
      c3: { name: "Tutorial C3", E: 9, kind: "combo", R: [10, 30, 60] },
    };
    const solve = (c) => {
      if (c.kind === "series") {
        const Rt = c.R[0] + c.R[1];
        const I = c.E / Rt;
        return { Rt, I, parts: c.R.map((r) => ({ R: r, I, V: I * r })) };
      }
      if (c.kind === "parallel") {
        const Rt = 1 / (1 / c.R[0] + 1 / c.R[1]);
        return { Rt, I: c.E / Rt, parts: c.R.map((r) => ({ R: r, I: c.E / r, V: c.E })) };
      }
      const Rp = 1 / (1 / c.R[1] + 1 / c.R[2]);
      const Rt = c.R[0] + Rp;
      const I = c.E / Rt;
      const Vp = I * Rp;
      return { Rt, I, parts: [{ R: c.R[0], I, V: I * c.R[0] }, { R: c.R[1], I: Vp / c.R[1], V: Vp }, { R: c.R[2], I: Vp / c.R[2], V: Vp }] };
    };
    const s = { key: "ex8", on: false, correct: new Set(), last: "" };
    const meters = [];
    function resistor(a, b, R, name) {
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 14), kit.mat("#d9b98a", { rough: 0.6 }));
      placeCyl(body, mid.clone().addScaledVector(b.clone().sub(a).normalize(), -0.1), mid.clone().addScaledVector(b.clone().sub(a).normalize(), 0.1));
      circ.add(body);
      const tag = kit.label(`${name} ${R} Ω`, { height: 0.07 });
      tag.position.copy(mid).add(new V3(0, 0.1, -0.05));
      circ.add(tag);
      wire(a, mid.clone().addScaledVector(b.clone().sub(a).normalize(), -0.1));
      wire(mid.clone().addScaledVector(b.clone().sub(a).normalize(), 0.1), b);
    }
    function wire(a, b) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 6), kit.mat("#2b2f35"));
      placeCyl(m, a, b);
      circ.add(m);
    }
    function addMeter(pos, label, reading) {
      const m = new THREE.Group();
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 24), kit.mat("#1f262d"));
      dial.rotation.x = Math.PI / 2;
      const face = kit.textPlane([{ text: "?", size: 70, bold: true, color: "#7CFF8C", align: "center" }], 0.22, 0.08, { bg: "#0b1210", valign: "middle" });
      face.rotation.y = Math.PI;
      face.position.set(0, -0.12, -0.02);
      const tag = kit.label(label, { height: 0.06 });
      tag.position.set(0, 0.11, -0.03);
      m.add(dial, face, tag);
      m.position.copy(pos);
      circ.add(m);
      meters.push({ face, reading });
    }
    function build() {
      circ.clear();
      meters.length = 0;
      const c = circuits[s.key];
      const r = solve(c);
      // battery on the left edge
      const cellTop = Q(-1.0, 0.1),
        cellBot = Q(-1.0, -0.1);
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.05), kit.mat("#1f6feb", { rough: 0.5 }));
      cell.position.copy(Q(-1.0, 0));
      circ.add(cell);
      const bt = kit.label(`${c.E} V`, { height: 0.07 });
      bt.position.copy(Q(-0.82, 0));
      circ.add(bt);
      wire(cellTop, Q(-1.0, 0.55));
      wire(cellBot, Q(-1.0, -0.55));
      wire(Q(-1.0, 0.55), Q(-0.55, 0.55));
      addMeter(Q(-0.45, 0.55), "A₁ (total)", `${r.I.toFixed(3)} A`);
      if (c.kind === "series") {
        wire(Q(-0.35, 0.55), Q(0.0, 0.55));
        resistor(Q(0.0, 0.55), Q(0.5, 0.55), c.R[0], "R₁");
        wire(Q(0.5, 0.55), Q(1.0, 0.55));
        wire(Q(1.0, 0.55), Q(1.0, 0.25));
        resistor(Q(1.0, 0.25), Q(1.0, -0.25), c.R[1], "R₂");
        wire(Q(1.0, -0.25), Q(1.0, -0.55));
        wire(Q(1.0, -0.55), Q(-1.0, -0.55));
        addMeter(Q(0.25, 0.3), "V₁", `${r.parts[0].V.toFixed(2)} V`);
        addMeter(Q(0.72, 0), "V₂", `${r.parts[1].V.toFixed(2)} V`);
      } else if (c.kind === "parallel") {
        wire(Q(-0.35, 0.55), Q(1.0, 0.55));
        wire(Q(0.3, 0.55), Q(0.3, 0.3));
        resistor(Q(0.3, 0.3), Q(0.3, -0.3), c.R[0], "R₁");
        wire(Q(0.3, -0.3), Q(0.3, -0.55));
        wire(Q(1.0, 0.55), Q(1.0, 0.3));
        resistor(Q(1.0, 0.3), Q(1.0, -0.3), c.R[1], "R₂");
        wire(Q(1.0, -0.3), Q(1.0, -0.55));
        wire(Q(1.0, -0.55), Q(-1.0, -0.55));
        addMeter(Q(0.3, -0.1), "A₂", `${r.parts[0].I.toFixed(3)} A`);
        addMeter(Q(1.0, -0.1), "A₃", `${r.parts[1].I.toFixed(3)} A`);
      } else {
        wire(Q(-0.35, 0.55), Q(-0.2, 0.55));
        resistor(Q(-0.2, 0.55), Q(0.3, 0.55), c.R[0], "R₁");
        wire(Q(0.3, 0.55), Q(1.0, 0.55));
        wire(Q(0.45, 0.55), Q(0.45, 0.3));
        resistor(Q(0.45, 0.3), Q(0.45, -0.3), c.R[1], "R₂");
        wire(Q(0.45, -0.3), Q(0.45, -0.55));
        wire(Q(1.0, 0.55), Q(1.0, 0.3));
        resistor(Q(1.0, 0.3), Q(1.0, -0.3), c.R[2], "R₃");
        wire(Q(1.0, -0.3), Q(1.0, -0.55));
        wire(Q(1.0, -0.55), Q(-1.0, -0.55));
        addMeter(Q(0.05, 0.32), "V₁", `${r.parts[0].V.toFixed(2)} V`);
        addMeter(Q(0.72, -0.1), "V₂", `${r.parts[1].V.toFixed(2)} V`);
      }
      const title = kit.label(c.name, { height: 0.09 });
      title.position.copy(Q(0, 0.72));
      circ.add(title);
      showMeters();
    }
    function showMeters() {
      meters.forEach((m) => m.face.userData.redraw([{ text: s.on ? m.reading : "?", size: s.on ? 44 : 70, bold: true, color: "#7CFF8C", align: "center" }]));
    }
    build();
    const st = ctx.station({
      id: "ch7-predict",
      title: "Predict the ammeter",
      topic: "7.5 & 7.6",
      at: [BX, 14.5],
      view: { pos: [BX, 1.6, 14.7], look: [BX, 1.45, BZ] },
      notes: "Ch 7 Examples 8–10, Tutorial B3, B4, C3",
      applet: "series-parallel-circuits.html",
      intro:
        "<b>Series</b>: one path, so the <b>same current</b> flows through everything and the voltages <b>add up</b> to the emf. Total resistance <b>R = R₁ + R₂</b>. <b>Parallel</b>: every branch gets the <b>same voltage</b> and the branch currents <b>add up</b>. Total resistance <b>1/R = 1/R₁ + 1/R₂</b>, always smaller than the smallest branch.",
      challenge: "Pick a circuit, <b>predict the total current</b> on ammeter A₁, then switch on to check. Get <b>3 different circuits</b> right.",
      build(panel) {
        panel.choice({
          id: "key",
          label: "Circuit",
          value: s.key,
          options: Object.entries(circuits).map(([k, c]) => ({ value: k, label: c.name })),
          onChange: (v) => {
            s.key = v;
            s.on = false;
            build();
          },
        });
        panel.answer({
          id: "ans",
          label: "Your prediction for A₁",
          unit: "A",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            const r = solve(circuits[s.key]);
            // A prediction only counts while the meters are hidden: once "Just switch on" or a guess has
            // shown the reading, typing it is not a prediction (and not a try). Pick another circuit.
            if (s.on) return { ok: false, msg: `The meters are already on (${PW.sf(r.I, 3)} A), so this isn't a prediction. Pick another circuit and predict before switching on.` };
            s.on = true;
            showMeters();
            if (Math.abs(v - r.I) <= Math.max(0.005, r.I * 0.02)) {
              s.correct.add(s.key);
              if (s.correct.size >= 3) panel.win();
              return { ok: true, msg: `Spot on! R(total) = ${PW.sf(r.Rt, 3)} Ω, so I = E ÷ R = ${PW.sf(r.I, 3)} A.` };
            }
            panel.miss({}); // one wrong prediction = one try (a blank box, or typing with the meters on, is not)
            return { ok: false, msg: `The meter reads ${PW.sf(r.I, 3)} A. Find the total resistance first, then I = E ÷ R.` };
          },
        });
        panel.button({ id: "on", label: "Just switch on", onClick: () => ((s.on = true), showMeters()) });
        panel.readouts([
          { id: "rt", label: "Total resistance" },
          { id: "score", label: "Correct predictions" },
        ]);
      },
      refresh(panel) {
        const c = circuits[s.key];
        const r = solve(c);
        panel.set("rt", s.on ? (c.kind === "series" ? `${c.R[0]} + ${c.R[1]} = <b>${PW.sf(r.Rt, 3)} Ω</b>` : c.kind === "parallel" ? `1 ÷ (1/${c.R[0]} + 1/${c.R[1]}) = <b>${PW.sf(r.Rt, 3)} Ω</b>` : `${c.R[0]} + (1/${c.R[1]} + 1/${c.R[2]})⁻¹ = <b>${PW.sf(r.Rt, 3)} Ω</b>`) : "hidden until you predict");
        panel.set("score", `${s.correct.size} / 3 (${[...s.correct].map((k) => circuits[k].name).join(", ") || "none yet"})`);
      },
    });
    st.debug = { s, solve, circuits };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: the kitchen: electrical power and paying for electricity (7.7)
  // ---------------------------------------------------------------------------------------
  function kitchen(ctx) {
    const KX = 4.6,
      KZ = 18.6;
    const counter = kit.mat("#e8e2d6", { rough: 0.5, map: kit.tex.tile() });
    ctx.batch.box(3.6, 0.9, 0.7, kit.mat("#3a4550", { rough: 0.6 }), KX, 0.45, KZ);
    ctx.batch.box(3.7, 0.05, 0.75, counter, KX, 0.925, KZ);
    ctx.batch.box(3.7, 2.2, 0.08, kit.mat("#dfe7e1", { rough: 0.8, map: kit.tex.tile() }), KX, 2.05, KZ + 0.4); // kitchen wall
    ctx.collideBox(KX, KZ, 3.7, 0.8);
    const apps = {
      // hours starts at 0: turning "3 × 5 min a day" into hours is part of Example 13, the challenge
      kettle: { name: "Kettle", P: 2000, hours: 0, on: true, note: "2.0 kW (Example 13: 3 × 5 min a day)" },
      fridge: { name: "Refrigerator", P: 300, hours: 24, on: true, note: "300 W (Tutorial A7)" },
      aircon: { name: "Air conditioner", P: 2000, hours: 10, on: false, note: "2000 W (Tutorial A8: 10 h a day)" },
      lamp: { name: "Lamp", P: 40, hours: 6, on: true, note: "40 W 240 V fluorescent lamp" },
    };
    // kettle
    const kettle = new THREE.Group();
    const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.26, 24), kit.mat("#c9d1d9", { metal: 0.85, rough: 0.2 }));
    kb.position.y = 0.13;
    const kLight = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), kit.matU("#ff3b1f", { emissive: "#ff3b1f", emissiveIntensity: 0 }));
    kLight.position.set(0, 0.05, -0.12);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 16, Math.PI), kit.mat("#1f262d"));
    handle.position.set(0, 0.2, 0.12);
    handle.rotation.y = Math.PI / 2;
    const kettleModel = kit.modelSized("kettle", 0.3, "y");
    if (kettleModel) {
      kettleModel.rotation.y = Math.PI / 2; // spout to the side, handle towards the wall
      kettle.add(kettleModel, kLight);
      kLight.position.set(0, 0.03, -0.13);
    } else kettle.add(kb, kLight, handle);
    kettle.position.set(KX + 1.1, 0.95, KZ);
    ctx.group.add(kettle);
    const steam = [];
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), kit.basic("#ffffff", { opacity: 0.35 }));
      p.visible = false;
      ctx.group.add(p);
      steam.push(p);
    }
    // fridge (floor, left end)
    // a two-door fridge-freezer: satin white cabinet, door gap, steel bar handles
    const fridgeMat = kit.mat("#f2f1ee", { rough: 0.3, metal: 0.15 });
    ctx.batch.box(0.7, 1.8, 0.66, fridgeMat, KX + 2.3, 0.9, KZ + 0.02);
    ctx.batch.box(0.68, 1.1, 0.04, fridgeMat, KX + 2.3, 0.57, KZ - 0.33); // fridge door
    ctx.batch.box(0.68, 0.62, 0.04, fridgeMat, KX + 2.3, 1.47, KZ - 0.33); // freezer door
    ctx.batch.box(0.7, 0.012, 0.01, kit.mat("#9aa3ab", { rough: 0.5 }), KX + 2.3, 1.13, KZ - 0.35); // door gap
    const hdl = kit.mat("#c9d1d9", { metal: 1, rough: 0.2 });
    ctx.batch.box(0.03, 0.55, 0.03, hdl, KX + 2.0, 0.75, KZ - 0.37);
    ctx.batch.box(0.03, 0.3, 0.03, hdl, KX + 2.0, 1.35, KZ - 0.37);
    ctx.collideBox(KX + 2.3, KZ, 0.75, 0.75);
    // air conditioner on the outer wall
    const acMat = kit.matU("#f4f1ea", { emissive: "#8fd3ff", emissiveIntensity: 0 });
    const ac = new THREE.Mesh(kit.boxGeo(1.0, 0.3, 0.22, 0.05), acMat);
    for (let k = 0; k < 6; k++) {
      const slat = new THREE.Mesh(kit.boxGeo(0.86, 0.008, 0.03), kit.mat("#d9dbdc", { rough: 0.5 }));
      slat.position.set(0, -0.1 + k * 0.012, -0.1);
      ac.add(slat);
    }
    ac.position.set(KX, 2.7, KZ + 0.2);
    ctx.group.add(ac);
    // lamp
    const lampMat = kit.matU("#fff6d6", { emissive: "#fff3c4", emissiveIntensity: 0 });
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), kit.mat("#2e343b"));
    lampPole.position.set(KX - 1.2, 1.17, KZ);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 20, 1, true), lampMat);
    lampShade.position.set(KX - 1.2, 1.4, KZ);
    ctx.group.add(lampPole, lampShade);
    // electricity meter on a board
    ctx.batch.box(0.6, 0.8, 0.06, kit.mat("#2e343b"), KX - 2.2, 1.6, KZ + 0.3);
    const display = kit.textPlane([{ text: "00000.0 kWh", size: 44, bold: true, color: "#7CFF8C", align: "center" }], 0.5, 0.14, { bg: "#0b1210", valign: "middle" });
    display.position.set(KX - 2.2, 1.78, KZ + 0.26);
    display.rotation.y = Math.PI;
    ctx.group.add(display);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.01, 32), kit.mat("#c9d1d9", { metal: 0.9, rough: 0.2 }));
    disc.rotation.x = Math.PI / 2;
    disc.position.set(KX - 2.2, 1.42, KZ + 0.26);
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.1), kit.basic("#d7263d"));
    mark.position.set(0, 0.006, 0.06);
    disc.add(mark);
    ctx.group.add(disc);
    const meterTag = kit.label("electricity meter", { height: 0.08 });
    meterTag.position.set(KX - 2.2, 2.12, KZ + 0.22);
    ctx.group.add(meterTag);
    const s = { reading: 0, days: 30, running: 0, target: 0 };
    const totalP = () => Object.values(apps).reduce((a, x) => a + (x.on ? x.P : 0), 0);
    const perDay = () => Object.values(apps).reduce((a, x) => a + (x.on ? (x.P / 1000) * x.hours : 0), 0);
    function vis() {
      kLight.material.emissiveIntensity = apps.kettle.on ? 2 : 0;
      acMat.emissiveIntensity = apps.aircon.on ? 0.5 : 0;
      lampMat.emissiveIntensity = apps.lamp.on ? 2.2 : 0;
      display.userData.redraw([{ text: `${s.reading.toFixed(1).padStart(7, "0")} kWh`, size: 44, bold: true, color: "#7CFF8C", align: "center" }]);
    }
    vis();
    const st = ctx.station({
      id: "ch7-bill",
      title: "Kitchen: power and your bill",
      topic: "7.7",
      at: [KX, 16.4],
      view: { pos: [KX - 0.3, 2.0, 15.9], look: [KX - 0.3, 1.3, KZ] },
      notes: "Ch 7 Examples 11–13, Tutorial A7–A8",
      applet: "electrical-power-cost.html",
      intro:
        "<b>Power</b> is how fast an appliance uses energy: <b>P = VI</b> (also I²R or V²/R), in watts. The power company charges for <b>energy</b>, measured in <b>kilowatt-hours</b>: 1 kWh is a 1 kW appliance running for 1 hour (= 3.6 × 10⁶ J). Energy (kWh) = power (kW) × time (h), and cost = kWh × price. This room uses the notes' price of <b>$0.27 per kWh</b>.",
      challenge: "Ch 7 Example 13: a <b>2.0 kW</b> kettle boils water in <b>5.0 minutes</b> and is used <b>3 times a day</b>. What does it cost to run for <b>30 days</b> at $0.27 per kWh?",
      update(dt) {
        const P = totalP();
        disc.rotation.y += dt * P * 0.0025;
        if (s.running > 0) {
          s.running -= dt;
          const k = 1 - Math.max(0, s.running) / 3;
          s.reading = s.start + (s.target - s.start) * k;
          vis();
        }
        steam.forEach((p, i) => {
          p.visible = apps.kettle.on;
          if (!p.visible) return;
          const t = (PW.time * 0.6 + i / steam.length) % 1;
          p.position.set(kettle.position.x + Math.sin(i * 2.1 + t * 3) * 0.04, kettle.position.y + 0.3 + t * 0.5, kettle.position.z - 0.02);
          p.scale.setScalar(0.6 + t * 1.2);
          p.material.opacity = 0.35 * (1 - t);
        });
      },
      build(panel) {
        Object.entries(apps).forEach(([k, a]) => {
          panel.toggle({ id: k, label: `${a.name}: ${a.note}`, value: a.on, onChange: (v) => ((a.on = v), vis()) });
          panel.slider({ id: `${k}h`, label: `${a.name}: hours per day`, min: 0, max: 24, step: 0.25, value: a.hours, fmt: (v) => `${v} h`, onInput: (v) => (a.hours = v) });
        });
        panel.slider({ id: "days", label: "Number of days", min: 1, max: 31, step: 1, value: s.days, fmt: (v) => `${v}`, onInput: (v) => (s.days = v) });
        panel.button({
          id: "run",
          label: "Run the month ⏩",
          kind: "go",
          onClick: () => {
            s.start = s.reading;
            s.target = s.reading + perDay() * s.days;
            s.running = 3;
          },
        });
        panel.readouts([
          { id: "P", label: "Total power right now" },
          { id: "day", label: "Energy per day" },
          { id: "cost", label: "Bill for the period" },
          { id: "kettle", label: "Kettle (Example 12, 1500 W 240 V)" },
        ]);
        panel.answer({
          id: "ans",
          label: "Example 13: cost for 30 days",
          unit: "$",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            const want = 2.0 * (5 / 60) * 3 * 30 * RATE;
            if (Math.abs(v - want) < 0.005) {
              panel.win();
              return { ok: true, msg: "Yes: 2.0 kW × (5/60 h × 3) × 30 days = 15 kWh, and 15 × $0.27 = $4.05." };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            return { ok: false, msg: "Energy (kWh) = power (kW) × time (h). 5 minutes = 5/60 h. Then multiply by $0.27." };
          },
        });
      },
      refresh(panel) {
        const kwh = perDay();
        panel.set("P", `<b>${totalP().toLocaleString()} W</b>`);
        panel.set("day", `<b>${kwh.toFixed(2)} kWh</b> = ${PW.sci(kwh * 3.6e6, 3)} J`);
        // Example 13's own set-up (only the kettle, 3 × 5 min a day, 30 days) prints the challenge's
        // answer ($4.05): hidden until it is worked out. Any other set-up shows its bill.
        const ex13 =
          apps.kettle.on && !apps.fridge.on && !apps.aircon.on && !apps.lamp.on && Math.abs(apps.kettle.hours - 0.25) < 1e-9 && s.days === 30 && !PW.progress.isDone(st.id);
        panel.set("cost", ex13 ? "<b>?</b> (work it out and type it below)" : `${(kwh * s.days).toFixed(1)} kWh × $0.27 = <b>$${(kwh * s.days * RATE).toFixed(2)}</b>`);
        panel.set("kettle", `R = V² ÷ P = 240² ÷ 1500 = 38.4 Ω, I = P ÷ V = 6.25 A; at 120 V, P = 120² ÷ 38.4 = 375 W`);
      },
    });
    st.debug = { s, apps, perDay };
  }
})();
