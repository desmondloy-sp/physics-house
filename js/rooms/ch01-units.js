/* Room 1: Physical Quantities & SI Units (notes Chapter 1). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right

  PW.registerRoom({
    index: 0,
    title: "Physical Quantities & SI Units",
    short: "Units",
    color: "#3a86ff",
    summary: ["Every measurement = number + unit", "7 SI base units build all the others", "Prefixes and significant figures"],
    // Quests: each is one of this room's challenges plus a question from Tutorial 1 (answers from its
    // key, checked against the corrected worked solutions and the lecturer copy). Not used, because a
    // station shows them: B1(a) (the density readout prints kg m⁻³), B2(a), B3(a) and C1 (prefix machine
    // rounds). Tutorial 1 has no significant-figures question, so the range's comes from notes p. 1-9.
    // Lewis also looks after Room 6.
    quest: {
      giver: { who: "lewis", name: "Lewis", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Lewis. This room is Chapter 1: physical quantities, SI units, significant figures and prefixes.",
        "There are four quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the prefix machine, is the room trial.",
      ],
      again: "Welcome back to the units room.",
      outro: "That's every quest in the units room. You can measure anything now. Your trophy in the atrium is lit.",
      order: ["ch1-base", "ch1-density", "ch1-sigfig", "ch1-prefix"],
      // Explorer (unlocks when every quest here is done): density as a property of the material
      explorer: {
        station: "ch1-density",
        title: "Twice the slab",
        task: "Example 1's concrete has a density of 2400 kg m⁻³. Build a slab of the <b>same concrete</b> with <b>twice the volume</b> (0.10 m³), then set the scale to the mass it would really have.",
        hint: "Same material, same density. Mass = density × volume.",
        done: "m = ρV = 2400 × 0.10 = 240 kg. A material always has the same density, so doubling the volume doubles the mass.",
        check(st) {
          const s = st.debug.s;
          const V = s.L * s.W * s.H;
          return Math.abs(V - 0.1) <= 0.0005 && Math.abs(s.m - 2400 * V) <= 0.5;
        },
      },
      questions: {
        "ch1-base": {
          when: "before",
          type: "mcq",
          source: "Tutorial 1, A2",
          prompt: "One of these is <b>not</b> one of the 7 base quantities on the plinths. It is an SI <b>derived</b> quantity, shown with its correct SI unit. Which one? (Find all 7 base units to check.)",
          choices: ["Mass: kilogram (kg)", "Amount of substance: mole (mol)", "Speed: metre per second (m s⁻¹)", "Electric current: ampere (A)"],
          answer: 2,
          hint: "A derived quantity is made by multiplying or dividing base quantities. Which one is a length divided by a time?",
          mistakes: [
            { answer: 0, feedback: "Mass is one of the 7 base quantities, and the kilogram is its base unit." },
            { answer: 1, feedback: "Amount of substance is one of the 7 base quantities, measured in moles." },
            { answer: 3, feedback: "Electric current is one of the 7 base quantities, measured in amperes." },
          ],
          explain: "Speed = distance ÷ time, so its unit is m ÷ s = m s⁻¹. It is made from two base quantities, so it is a derived quantity. Mass, amount of substance and electric current are base quantities.",
        },
        "ch1-density": {
          when: "after",
          type: "mcq",
          source: "Tutorial 1, B1(d)",
          prompt: "Use the same trick as for density. Kinetic energy = ½ × mass × (velocity)². What are its SI <b>base units</b>?",
          choices: ["kg m s⁻²", "kg m² s⁻²", "½ kg m² s⁻²", "kg m s⁻¹"],
          answer: 1,
          hint: "Write the unit of each part: mass is kg and velocity is m s⁻¹. Then square the velocity's unit.",
          mistakes: [
            { answer: 0, feedback: "kg m s⁻² is the newton, the unit of force (Example 2). Here the velocity is squared: (m s⁻¹)² = m² s⁻²." },
            { answer: 2, feedback: "½ is a number. Numbers have no unit, so it drops out." },
            { answer: 3, feedback: "That is mass × velocity. The velocity is squared: (m s⁻¹)² = m² s⁻²." },
          ],
          explain: "½ has no unit. Mass is kg, and (velocity)² is (m s⁻¹)² = m² s⁻². So kinetic energy has the base units kg × m² s⁻² = kg m² s⁻².",
        },
        "ch1-sigfig": {
          when: "before",
          type: "mcq",
          source: "Chapter 1, p. 1-9", // Tutorial 1 has no significant-figures question
          prompt: "The number 500 could have 1, 2 or 3 significant figures. Which way of writing it shows that it has exactly <b>3</b> significant figures?",
          choices: ["5 × 10²", "5.0 × 10²", "500.0", "5.00 × 10²"],
          answer: 3,
          hint: "In scientific notation, A × 10ⁿ, every digit written in A is significant. How many digits does A need?",
          mistakes: [
            { answer: 0, feedback: "5 × 10² shows one digit, so it has only 1 significant figure." },
            { answer: 1, feedback: "5.0 × 10² shows two digits, so it has 2 significant figures." },
            { answer: 2, feedback: "500.0 has 4 significant figures: the zero after the decimal point counts, and so do the zeros between it and the 5." },
          ],
          explain: "In A × 10ⁿ every digit of A counts. 5 × 10² has 1 s.f., 5.0 × 10² has 2 s.f. and 5.00 × 10² has 3 s.f.",
        },
        "ch1-prefix": {
          when: "after",
          type: "num",
          source: "Tutorial 1, C2",
          prompt: "The specific heat capacity of water is <b>4200 J kg⁻¹ °C⁻¹</b>. What is it in <b>cal g⁻¹ °C⁻¹</b>? Use <b>1 kcal = 4.2 kJ</b>.",
          answer: 1,
          units: "cal g⁻¹ °C⁻¹",
          hint: "Change the joules first: 4200 J = 4.2 kJ = 1 kcal. How many calories is that?",
          hint2: "4200 J = 1000 cal, and this is per kilogram. 1 kg = 1000 g, so share the 1000 cal among 1000 g.",
          mistakes: [
            { answer: 1000, feedback: "1000 cal is right for 1 kg. The answer is per gram, and 1 kg = 1000 g." },
            { answer: 4.2, feedback: "4.2 is the energy in kJ. Turn the kJ into calories with 1 kcal = 4.2 kJ." },
            { answer: 17640, feedback: "You multiplied by 4.2. 4.2 kJ make up 1 kcal, so divide by 4.2." },
            { answer: 17.64, feedback: "You multiplied by 4.2. 4.2 kJ make up 1 kcal, so divide by 4.2." },
            { answer: 1000000, feedback: "Going from kilograms to grams makes the number smaller, not bigger: each gram needs 1000 times less energy." },
          ],
          explain: "1 kcal = 4.2 kJ, so 4200 J = 4.2 kJ = 1 kcal = 1000 cal. 1 kg = 1000 g. So 4200 J kg⁻¹ °C⁻¹ = 1000 cal ÷ 1000 g per °C = 1 cal g⁻¹ °C⁻¹.",
        },
      },
    },
    build(ctx) {
      baseUnits(ctx);
      density(ctx);
      converter(ctx);
      sigFigs(ctx);
      dressing(ctx);
    },
  });

  /** Room dressing: real furniture so the room reads as a lab, clear of every station and view. */
  function dressing(ctx) {
    ctx.chalkboard(-6.9, 17.6, Math.PI - 0.55, ["SI base units", "length: m", "mass: kg", "time: s", "current: A", "temperature: K", "amount: mol", "light: cd"]);
    const sh = ctx.decor("shelves", 7.6, 20.4, Math.PI - 0.32, 2.0, "y");
    if (sh) {
      ctx.decor("box", 7.6 + 0.1, 20.3, Math.PI - 0.1, 0.4, "max", { y: 0.03, collide: false });
      ctx.decor("crate", 6.6, 19.3, Math.PI / 2 - 0.2, 0.9, "max");
    }
    for (const x of [1.5, -1.5]) ctx.decor("stool", x, 16.25, 0.3 * x, 0.72, "y");
    ctx.decor("plant", 1.75, 16.9, 0.4, 0.3, "y", { y: 1.0, collide: false });
  }

  function canvasTex(w, h, draw) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(PW.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // ---------------------------------------------------------------------------------------
  // Station A: the seven SI base quantities (1.1, 1.2)
  // ---------------------------------------------------------------------------------------
  function baseUnits(ctx) {
    const LZ = 8.2;
    const items = [
      { q: "Length", unit: "metre", sym: "m" },
      { q: "Mass", unit: "kilogram", sym: "kg" },
      { q: "Time", unit: "second", sym: "s" },
      { q: "Temperature", unit: "kelvin", sym: "K" },
      { q: "Electric current", unit: "ampere", sym: "A" },
      { q: "Amount of substance", unit: "mole", sym: "mol" },
      { q: "Luminous intensity", unit: "candela", sym: "cd" },
    ];
    const plinthMat = kit.mat("#f1efea", { rough: 0.38 }); // satin-white museum plinths
    const dark = kit.mat("#2e343b", { rough: 0.4, metal: 0.5 });
    const steel = kit.mat("#d9dde1", { metal: 1, rough: 0.12 });
    const brass = kit.mat("#c9a14a", { metal: 1, rough: 0.28 });
    const woodMat = kit.mat("#a0703f", { map: kit.tex.wood(), rough: 0.6 });
    let clockHands = null,
      realClock = null,
      flame = null;
    items.forEach((it, i) => {
      const x = 4.2 + RT * i * 1.4;
      ctx.batch.box(0.7, 0.9, 0.7, plinthMat, x, 0.45, LZ);
      ctx.batch.box(0.76, 0.06, 0.76, dark, x, 0.03, LZ); // skirting at the foot of the plinth
      ctx.collideBox(x, LZ, 0.75, 0.75);
      const obj = new THREE.Group();
      obj.position.set(x, 0.9, LZ);
      if (i === 0) {
        const tex = canvasTex(1024, 64, (g, w, h) => {
          g.fillStyle = "#f2d16b";
          g.fillRect(0, 0, w, h);
          g.fillStyle = "#1b1b1b";
          for (let k = 0; k <= 100; k++) {
            const px = (k / 100) * (w - 8) + 4;
            g.fillRect(px, 0, 2, k % 10 === 0 ? 34 : k % 5 === 0 ? 24 : 14);
            if (k % 10 === 0) {
              g.font = "700 22px Segoe UI";
              g.fillText(String(k), px + 3, 56);
            }
          }
        });
        const rule = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.07), [dark, dark, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), dark, dark, dark]);
        rule.rotation.y = 0.7;
        rule.position.y = 0.02;
        obj.add(rule);
      } else if (i === 1) {
        // a 1 kg stainless-steel standard mass (the OIML knob shape), on a felt pad
        const kg = kit.lathe(
          [
            [0, 0],
            [0.05, 0],
            [0.054, 0.004],
            [0.054, 0.082],
            [0.05, 0.088],
            [0.026, 0.092],
            [0.022, 0.1],
            [0.022, 0.112],
            [0.034, 0.118],
            [0.036, 0.13],
            [0.03, 0.14],
            [0, 0.142],
          ],
          steel,
          48,
        );
        const felt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.006, 32), kit.mat("#2f5a3a", { rough: 1 }));
        felt.position.y = 0.003;
        kg.position.y = 0.006;
        obj.add(felt, kg);
      } else if (i === 2 && kit.model("clock")) {
        // a real wall clock on a small easel, showing the actual local time
        const clock = kit.modelSized("clock", 0.34);
        const easel = new THREE.Group();
        for (const sx of [-1, 1]) {
          const leg = new THREE.Mesh(kit.boxGeo(0.02, 0.36, 0.02), woodMat);
          leg.position.set(sx * 0.1, 0.17, 0.05);
          leg.rotation.x = -0.25;
          easel.add(leg);
        }
        const ledge = new THREE.Mesh(kit.boxGeo(0.3, 0.02, 0.05), woodMat);
        ledge.position.set(0, 0.01, -0.03);
        easel.add(ledge);
        clock.rotation.set(0.12, Math.PI, 0); // face the viewer, leaning back on the easel
        clock.position.set(0, 0.02, -0.02);
        obj.add(easel, clock);
        const hands = {};
        clock.traverse((o) => {
          if (/second_hand/.test(o.name)) hands.s = o;
          else if (/minute_hand/.test(o.name)) hands.m = o;
          else if (/hours?_hand/.test(o.name)) hands.h = o;
        });
        realClock = hands.s && hands.m && hands.h ? hands : null;
        if (!realClock) console.warn("Physics House: clock model has no separate hands; the clock stays still");
      } else if (i === 2) {
        const face = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.22, 0.05, 36),
          [dark, new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => {
            g.fillStyle = "#fbfaf6";
            g.fillRect(0, 0, 256, 256);
            g.fillStyle = "#1b1b1b";
            for (let k = 0; k < 12; k++) {
              const a = (k / 12) * Math.PI * 2;
              g.beginPath();
              g.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, k % 3 === 0 ? 8 : 4, 0, Math.PI * 2);
              g.fill();
            }
          }), roughness: 0.5 }), dark],
        );
        face.rotation.x = Math.PI / 2;
        face.rotation.y = Math.PI;
        face.position.y = 0.3;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.19, 0.01), kit.basic("#d7263d"));
        hand.geometry.translate(0, 0.08, 0);
        const handPivot = new THREE.Group();
        handPivot.position.set(0, 0.3, -0.035);
        handPivot.add(hand);
        clockHands = handPivot;
        obj.add(face, handPivot);
      } else if (i === 3) {
        // a laboratory thermometer: glass stem with a red spirit column, clipped to a printed scale
        const scale = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.56, 0.012),
          [dark, dark, dark, dark, dark, new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(64, 512, (g, w, h) => {
            g.fillStyle = "#f7f5ef";
            g.fillRect(0, 0, w, h);
            g.fillStyle = "#1b1b1b";
            g.font = "600 13px Segoe UI";
            for (let c = -10; c <= 110; c += 2) {
              const y = h - 40 - ((c + 10) / 120) * (h - 70);
              const big = c % 10 === 0;
              g.fillRect(4, y, big ? 16 : 9, big ? 2 : 1);
              if (big) g.fillText(String(c), 24, y + 5);
            }
            g.fillText("°C", 24, 18);
          }) })],
        );
        scale.position.set(0, 0.32, 0.03);
        const stem = kit.lathe([[0, 0], [0.012, 0.004], [0.014, 0.03], [0.009, 0.05], [0.008, 0.56], [0, 0.57]], kit.glass({ opacity: 0.3 }), 20);
        stem.position.y = 0.035;
        stem.renderOrder = 2;
        const red = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.2, 8), kit.mat("#c81d2e", { rough: 0.3 }));
        red.position.y = 0.035 + 0.05 + 0.1;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 16, 10), kit.mat("#c81d2e", { rough: 0.3 }));
        bulb.scale.y = 1.6;
        bulb.position.y = 0.035 + 0.018;
        const foot = new THREE.Mesh(kit.boxGeo(0.14, 0.035, 0.1), woodMat);
        foot.position.y = 0.0175;
        obj.add(foot, scale, stem, red, bulb);
      } else if (i === 4 && kit.model("multimeter")) {
        // an analogue multimeter set to measure current (amperes)
        const mm = kit.modelSized("multimeter", 0.3, "y");
        mm.rotation.y = Math.PI;
        mm.rotation.x = -0.08;
        obj.add(mm);
      } else if (i === 4) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.14), dark);
        box.position.y = 0.13;
        const dial = kit.textPlane([{ text: "A", size: 90, bold: true, align: "center", color: "#1b1b1b" }], 0.28, 0.18, { bg: "#f4f1ea", valign: "middle" });
        dial.position.set(0, 0.15, -0.075);
        dial.rotation.y = Math.PI;
        obj.add(box, dial);
      } else if (i === 5) {
        // a 250 ml Erlenmeyer flask of green solution: amount of substance, in moles
        const prof = [
          [0, 0.002],
          [0.07, 0.002],
          [0.078, 0.008],
          [0.078, 0.02],
          [0.03, 0.15],
          [0.022, 0.17],
          [0.022, 0.215],
          [0.026, 0.222],
          [0.026, 0.228],
        ];
        const flask = kit.lathe(prof, kit.glass({ opacity: 0.2 }), 40);
        flask.renderOrder = 2;
        const liquid = kit.lathe([[0, 0.004], [0.072, 0.004], [0.076, 0.012], [0.076, 0.02], [0.05, 0.075], [0, 0.075]], kit.mat("#2fb566", { opacity: 0.78, rough: 0.1 }), 40);
        liquid.renderOrder = 1;
        const meniscus = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), kit.mat("#7de0a4", { opacity: 0.7, rough: 0.05 }));
        meniscus.rotation.x = -Math.PI / 2;
        meniscus.position.y = 0.075;
        obj.add(liquid, meniscus, flask);
      } else {
        // a wax candle in a brass holder; the flame is a soft additive glow (luminous intensity)
        const dish = kit.lathe([[0, 0], [0.07, 0], [0.075, 0.012], [0.03, 0.018], [0.024, 0.05], [0.03, 0.058], [0, 0.058]], brass, 32);
        const wax = kit.lathe([[0, 0.058], [0.022, 0.058], [0.022, 0.25], [0.02, 0.256], [0.012, 0.252], [0, 0.254]], kit.mat("#f3ead6", { rough: 0.55 }), 24);
        const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.016, 6), kit.mat("#1b1b1b"));
        wick.position.y = 0.262;
        const fl = new THREE.Group();
        const outer = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
        outer.scale.set(1, 2.4, 1);
        const inner = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff4d6", toneMapped: false }));
        inner.scale.set(1, 2, 1);
        inner.position.y = -0.004;
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tex.blob(), color: "#ffcf6a", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
        halo.scale.setScalar(0.16);
        fl.add(outer, inner, halo);
        fl.position.y = 0.288;
        flame = fl;
        obj.add(dish, wax, wick, fl);
      }
      const plaque = kit.label("?", { height: 0.13 });
      plaque.position.set(0, 0.85, 0);
      obj.add(plaque);
      ctx.group.add(obj);
      it.obj = obj;
      it.plaque = plaque;
      obj.userData.item = it;
    });
    const s = { order: shuffle(items), k: 0, found: new Set(), wrong: 0, msg: "" };
    const refreshPlaques = () =>
      items.forEach((it) => {
        it.plaque.userData.set(s.found.has(it) ? `${it.q}: ${it.unit} (${it.sym})` : "?");
      });
    const st = ctx.station({
      id: "ch1-base",
      title: "The 7 SI base units",
      topic: "1.1 & 1.2",
      at: [0, 6.0],
      // far enough back that all 7 plinths AND their name plaques fit beside the panel on a laptop
      view: { pos: [0, 4.3, 0.8], look: [0, 0.9, LZ] },
      notes: "Ch 1 SI base quantities table, Tutorial A1",
      intro:
        "Every measurement is a <b>number and a unit</b>: \"100 m\" not just \"100\". Scientists everywhere use the same system, <b>SI units</b>, built from just <b>7 base quantities</b>. Every other unit (m s⁻¹, N, J, W…) is made by multiplying or dividing these.",
      challenge: "The panel names a unit. <b>Click the object</b> on the plinths that measures that quantity. Find all 7.",
      pickables: items.map((it) => it.obj),
      update(dt) {
        if (realClock) {
          const d = new Date();
          const sec = d.getSeconds() + d.getMilliseconds() / 1000;
          const min = d.getMinutes() + sec / 60;
          kit.setClockHand(realClock.s, sec / 60);
          kit.setClockHand(realClock.m, min / 60);
          kit.setClockHand(realClock.h, ((d.getHours() % 12) + min / 60) / 12);
        } else if (clockHands) clockHands.rotation.z -= dt * ((2 * Math.PI) / 60); // a real second hand: 1 turn per 60 s
        if (flame) {
          flame.scale.y = 1 + 0.12 * Math.sin(PW.time * 13) + 0.06 * Math.sin(PW.time * 29);
          flame.rotation.z = 0.05 * Math.sin(PW.time * 7);
        }
      },
      onPick(obj) {
        const it = obj.userData.item;
        const want = s.order[s.k];
        if (!want) return;
        if (it === want) {
          s.found.add(it);
          s.k++;
          s.msg = `✔ ${it.q} is measured in ${it.unit}s (${it.sym}).`;
          kit.beep("click");
        } else {
          s.wrong++;
          s.msg = `✘ That object measures ${it.q.toLowerCase()}, in ${it.unit}s (${it.sym}). Try again.`;
          kit.beep("fail");
          if (PW.quests) PW.quests.miss(st, {}); // one wrong click = one try
        }
        refreshPlaques();
      },
      build(panel) {
        const row = panel.row();
        panel.button({
          id: "restart",
          label: "Restart",
          row,
          onClick: () => {
            s.order = shuffle(items);
            s.k = 0;
            s.found.clear();
            s.wrong = 0;
            s.msg = "";
            refreshPlaques();
          },
        });
        panel.readouts([
          { id: "q", label: "Find the quantity measured in" },
          { id: "fb", label: "Last click" },
          { id: "score", label: "Found" },
        ]);
      },
      refresh(panel) {
        const want = s.order[s.k];
        panel.set("q", want ? `<b>${want.unit} (${want.sym})</b>` : "all found!");
        panel.set("fb", s.msg || "—");
        panel.set("score", `${s.found.size} / 7 (${s.wrong} wrong)`);
        if (s.found.size === 7) panel.win();
      },
    });
    st.debug = { s, pickAnswer: () => st.onPick(s.order[s.k].obj), pickWrong: () => st.onPick(items.find((i) => i !== s.order[s.k]).obj) };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: density and derived units (1.3)
  // ---------------------------------------------------------------------------------------
  function density(ctx) {
    const TX = -4.4,
      TZ = 13.4;
    // platform scale on the floor
    // an industrial platform scale: painted frame, checker-plate steel deck, display on a column
    const dark = kit.mat("#2e343b", { rough: 0.4, metal: 0.5 });
    const paint = kit.mat("#2f6fb3", { rough: 0.45, metal: 0.4 });
    ctx.batch.box(2.2, 0.1, 1.3, paint, TX, 0.05, TZ);
    ctx.batch.box(2.1, 0.03, 1.2, kit.mat("#c9ced3", { metal: 0.9, rough: 0.32 }), TX, 0.115, TZ); // brushed stainless deck
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ctx.batch.cyl(0.04, 0.05, 0.03, dark, TX + sx * 1.0, 0.015, TZ + sz * 0.55, 12); // levelling feet
    ctx.batch.cyl(0.035, 0.035, 0.95, kit.mat("#c9d1d9", { metal: 0.95, rough: 0.2 }), TX + RT * -1.2, 0.55, TZ - 0.6, 14);
    ctx.batch.box(0.86, 0.34, 0.12, kit.mat("#e9e7e2", { rough: 0.5 }), TX + RT * -1.2, 1.05, TZ - 0.6);
    ctx.collideBox(TX, TZ, 2.3, 1.4);
    const display = kit.lcd("0.0 kg", 0.62, 0.17, { size: 50 });
    display.position.set(TX + RT * -1.2, 1.07, TZ - 0.662);
    display.rotation.y = Math.PI;
    ctx.group.add(display);
    const slabMat = kit.mat("#b9b4ab", { rough: 0.95, map: kit.tex.concrete() || undefined, tint: 0.5 });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), slabMat);
    ctx.group.add(slab);
    const dL = kit.dashed("#ffd166"),
      dW = kit.dashed("#ffd166"),
      dH = kit.dashed("#ffd166");
    const tL = kit.label("", { height: 0.11 }),
      tW = kit.label("", { height: 0.11 }),
      tH = kit.label("", { height: 0.11 });
    ctx.group.add(dL, dW, dH, tL, tW, tH);
    const s = { L: 1.0, W: 0.5, H: 0.1, m: 120 };
    function draw() {
      slab.scale.set(s.L, s.H, s.W);
      slab.position.set(TX, 0.14 + s.H / 2, TZ);
      const y = 0.14 + s.H;
      const x0 = TX + s.L / 2,
        x1 = TX - s.L / 2,
        z0 = TZ - s.W / 2,
        z1 = TZ + s.W / 2;
      dL.userData.set(new V3(x0, y + 0.08, z0 - 0.08), new V3(x1, y + 0.08, z0 - 0.08));
      tL.position.set(TX, y + 0.22, z0 - 0.1);
      tL.userData.set(`L = ${s.L.toFixed(2)} m`);
      dW.userData.set(new V3(x1 - 0.08, y + 0.08, z0), new V3(x1 - 0.08, y + 0.08, z1));
      tW.position.set(x1 - 0.3, y + 0.2, TZ);
      tW.userData.set(`W = ${s.W.toFixed(2)} m`);
      dH.userData.set(new V3(x0 + 0.08, 0.14, z0), new V3(x0 + 0.08, y, z0));
      tH.position.set(x0 + 0.35, 0.14 + s.H / 2 + 0.1, z0);
      tH.userData.set(`H = ${s.H.toFixed(2)} m`);
      display.userData.show(`${s.m.toFixed(1)} kg`);
    }
    draw();
    const st = ctx.station({
      id: "ch1-density",
      title: "Density bench: derived units",
      topic: "1.3",
      at: [TX, 11.3],
      view: { pos: [TX - 0.2, 2.3, 10.9], look: [TX, 0.4, TZ] },
      notes: "Ch 1 Example 1–2, Tutorial B1",
      intro:
        "<b>Derived quantities</b> are made from base quantities. Density = mass ÷ volume, so its unit is kg ÷ m³ = <b>kg m⁻³</b>. The same trick builds every unit: force = mass × acceleration gives kg × m s⁻² = kg m s⁻², which has its own name, the <b>newton (N)</b>.",
      challenge: "Ch 1 Example 1: this concrete slab is <b>1.0 m × 0.5 m × 0.1 m</b> and the scale reads <b>120 kg</b>. Calculate its density.",
      build(panel) {
        const sl = (id, label, min, max, step, unit, dp) =>
          panel.slider({ id, label, min, max, step, value: s[id], fmt: (v) => `${v.toFixed(dp)} ${unit}`, onInput: (v) => ((s[id] = v), draw()) });
        sl("L", "Length L", 0.1, 2, 0.05, "m", 2);
        sl("W", "Width W", 0.1, 1.2, 0.05, "m", 2);
        sl("H", "Height H", 0.05, 0.6, 0.01, "m", 2);
        sl("m", "Mass (scale reading)", 1, 500, 1, "kg", 0);
        panel.button({
          id: "ex1",
          label: "Reset to the Example 1 slab",
          onClick: () => {
            panel.reg.controls.L.set(1.0);
            panel.reg.controls.W.set(0.5);
            panel.reg.controls.H.set(0.1);
            panel.reg.controls.m.set(120);
          },
        });
        panel.readouts([
          { id: "V", label: "Volume" },
          { id: "rho", label: "Density" },
          { id: "unit", label: "Unit from base units" },
          { id: "force", label: "Example 2: unit of force" },
        ]);
        panel.answer({
          id: "ans",
          label: "Density of the Example 1 slab",
          unit: "kg m⁻³",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            if (Math.abs(v - 2400) <= 5) {
              panel.win();
              return { ok: true, msg: "Correct: V = 1.0 × 0.5 × 0.1 = 0.05 m³, ρ = 120 ÷ 0.05 = 2400 kg m⁻³." };
            }
            panel.miss({}); // one wrong answer = one try (a blank box above is not)
            return { ok: false, msg: "Find the volume first (L × W × H in m³), then divide the mass by it." };
          },
        });
      },
      refresh(panel) {
        const V = s.L * s.W * s.H;
        // On the challenge's own slab the readouts would print its answer (2400 kg m⁻³), so until the
        // challenge is won they show the method only. Any other slab shows its full working.
        const near = (a, b) => Math.abs(a - b) < 1e-6;
        const hide = near(s.L, 1.0) && near(s.W, 0.5) && near(s.H, 0.1) && near(s.m, 120) && !PW.progress.isDone(st.id);
        if (hide) {
          panel.set("V", "L × W × H = <b>?</b> (work it out for the Example 1 slab)");
          panel.set("rho", "m ÷ V = <b>?</b> (type your answer below)");
        } else {
          panel.set("V", `${s.L.toFixed(2)} × ${s.W.toFixed(2)} × ${s.H.toFixed(2)} = <b>${PW.sf(V, 3)} m³</b>`);
          panel.set("rho", `m ÷ V = ${s.m} ÷ ${PW.sf(V, 3)} = <b>${PW.sf(s.m / V, 4)} kg m⁻³</b>`);
        }
        panel.set("unit", "kg ÷ m³ = kg m⁻³");
        panel.set("force", "N = kg × m s⁻² = kg m s⁻²");
      },
    });
    st.debug = { s };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: prefix converter machine (1.4)
  // ---------------------------------------------------------------------------------------
  function converter(ctx) {
    const MX = 4.4,
      MZ = 13.6;
    const body = kit.mat("#3a86ff", { rough: 0.45, metal: 0.2 });
    const dark = kit.mat("#1f262d", { rough: 0.4, metal: 0.5 });
    ctx.batch.box(2.0, 1.6, 1.1, body, MX, 0.8, MZ);
    ctx.batch.box(0.6, 0.35, 0.5, dark, MX + 0.55, 1.78, MZ); // hopper
    ctx.batch.box(0.7, 0.12, 0.4, dark, MX - 0.5, 0.45, MZ - 0.62); // output tray
    ctx.collideBox(MX, MZ, 2.1, 1.3);
    const screen = kit.textPlane([{ text: "PREFIX CONVERTER", size: 40, bold: true, align: "center", color: "#8fd3ff" }], 1.7, 0.62, { bg: "#0b1016", valign: "middle" });
    screen.position.set(MX, 1.2, MZ - 0.56);
    screen.rotation.y = Math.PI;
    ctx.group.add(screen);
    const gears = [];
    for (const [gx, gy, r] of [
      [MX + 0.6, 0.55, 0.22],
      [MX + 0.25, 0.42, 0.14],
    ]) {
      const gear = new THREE.Group();
      // brass spur gears; tooth counts in the ratio of their radii so they really mesh
      gear.add(new THREE.Mesh(kit.gearGeo(r, Math.round(r * 90), 0.045), kit.mat("#c9a14a", { metal: 1, rough: 0.3 })));
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, 0.07, 20), kit.mat("#8a8f96", { metal: 1, rough: 0.25 }));
      hub.rotation.x = Math.PI / 2;
      gear.add(hub);
      gear.position.set(gx, gy, MZ - 0.58);
      gear.userData.r = r;
      ctx.group.add(gear);
      gears.push(gear);
    }
    const token = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), kit.mat("#ffd166", { metal: 0.8, rough: 0.25 }));
    token.visible = false;
    ctx.group.add(token);
    const poster = kit.textPlane(
      [
        { text: "SI prefixes", size: 40, bold: true, color: "#3a86ff" },
        { text: "G  giga   10⁹", size: 30 },
        { text: "M  mega   10⁶", size: 30 },
        { text: "k  kilo   10³", size: 30 },
        { text: "m  milli   10⁻³", size: 30 },
        { text: "μ  micro   10⁻⁶", size: 30 },
        { text: "n  nano   10⁻⁹", size: 30 },
      ],
      1.5,
      1.6,
      { bg: "#f4f1ea", fg: "#1b1b1b", border: "#3a86ff", pad: 0.07 },
    );
    poster.position.set(MX - 1.55, 1.7, MZ + 0.1);
    poster.rotation.y = Math.PI + 0.35;
    ctx.group.add(poster);
    const rounds = [
      { q: "7000 Ω", to: "kΩ", a: 7, how: "kilo = 10³: 7000 ÷ 1000 = 7 kΩ" },
      { q: "600 mA", to: "A", a: 0.6, how: "milli = 10⁻³: 600 × 10⁻³ = 0.6 A" },
      { q: "4800 V", to: "kV", a: 4.8, how: "4800 ÷ 1000 = 4.8 kV" },
      { q: "0.00065 mW", to: "μW", a: 0.65, how: "0.00065 × 10⁻³ W = 6.5 × 10⁻⁷ W = 0.65 × 10⁻⁶ W = 0.65 μW" },
      { q: "8.3 minutes", to: "s", a: 498, how: "8.3 × 60 = 498 s" },
      { q: "0.0000075 m", to: "μm", a: 7.5, how: "0.0000075 m = 7.5 × 10⁻⁶ m = 7.5 μm" },
      { q: "800 km/h", to: "m/s", a: 800000 / 3600, how: "800 × 1000 m ÷ 3600 s = 222 m/s" },
    ];
    const s = { k: 0, spin: 0, tokenT: 0, last: "" };
    const showQ = () => {
      const r = rounds[s.k];
      screen.userData.redraw(
        r
          ? [
              { text: `Round ${s.k + 1} of ${rounds.length}`, size: 30, color: "#8fd3ff", align: "center", gap: 1.4 },
              { text: `${r.q}  →  ? ${r.to}`, size: 42, bold: true, align: "center" },
            ]
          : [{ text: "ALL CONVERTED ✔", size: 44, bold: true, align: "center", color: "#35c46a" }],
      );
    };
    showQ();
    const st = ctx.station({
      id: "ch1-prefix",
      title: "Prefix converter machine",
      topic: "1.4",
      at: [MX, 11.4],
      view: { pos: [MX + 0.3, 2.1, 11.0], look: [MX - 0.3, 1.2, MZ] },
      notes: "Ch 1 Example 3, Tutorial B2, B3, C1",
      intro:
        "Physics deals with things from red blood cells (<b>7.5 μm</b>) to the light-year (<b>9.46 × 10¹⁵ m</b>). <b>Prefixes</b> are powers of 10 stuck in front of a unit: 1 kΩ = 10³ Ω, 1 mA = 10⁻³ A. Feed the machine the right answer and it pays out a token.",
      challenge: "Convert all <b>7 quantities</b> from your notes. Type the number in the new unit.",
      update(dt) {
        if (s.spin > 0) {
          s.spin -= dt;
          gears[0].rotation.z += dt * 6;
          gears[1].rotation.z -= dt * 6 * (gears[0].userData.r / gears[1].userData.r);
        }
        if (token.visible) {
          s.tokenT += dt;
          const k = Math.min(1, s.tokenT / 0.6);
          token.position.set(MX - 0.5, 0.95 - 0.44 * k * k, MZ - 0.62);
          token.rotation.x += dt * 8;
          if (s.tokenT > 2) token.visible = false;
        }
      },
      build(panel) {
        panel.readouts([
          { id: "q", label: "Convert" },
          { id: "last", label: "Machine says" },
        ]);
        panel.answer({
          id: "ans",
          label: "Answer in the new unit",
          unit: "",
          onCheck: (v) => {
            const r = rounds[s.k];
            if (!r) return { ok: true, msg: "Machine finished." };
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            if (Math.abs(v - r.a) <= Math.abs(r.a) * 0.005 + 1e-12) {
              s.last = `✔ ${r.how}`;
              s.k++;
              s.spin = 1.2;
              token.visible = true;
              s.tokenT = 0;
              showQ();
              kit.beep("click");
              if (s.k >= rounds.length) panel.win();
              return { ok: true, msg: s.last };
            }
            s.last = "✘ Not quite. Is the new unit bigger or smaller? Should the number get bigger or smaller?";
            panel.miss({}); // one wrong conversion = one try
            return { ok: false, msg: s.last };
          },
        });
        panel.button({
          id: "restart",
          label: "Start again",
          onClick: () => {
            s.k = 0;
            s.last = "";
            showQ();
          },
        });
      },
      refresh(panel) {
        const r = rounds[s.k];
        panel.set("q", r ? `<b>${r.q}</b> into <b>${r.to}</b> (${s.k + 1}/${rounds.length})` : "all done ✔");
        panel.set("last", s.last || "—");
      },
    });
    st.debug = { s, rounds };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: significant-figure target range (1.5)
  // ---------------------------------------------------------------------------------------
  function sigFigs(ctx) {
    const WZ = 21.0;
    const dark = kit.mat("#2e343b", { rough: 0.5 });
    ctx.batch.box(7.4, 3.0, 0.2, kit.mat("#1f2a33", { rough: 0.8 }), 0, 1.5, WZ + 0.3);
    ctx.batch.box(4.0, 1.0, 0.7, dark, 0, 0.5, 16.9); // shooting counter
    ctx.collideBox(0, 16.9, 4.1, 0.8);
    ctx.collideBox(0, WZ + 0.3, 7.5, 0.4);
    const board = kit.textPlane([{ text: "", size: 60 }], 3.2, 0.8, { bg: "#0b1016", valign: "middle" });
    board.position.set(0, 2.55, WZ + 0.18);
    board.rotation.y = Math.PI;
    ctx.group.add(board);
    const targets = [];
    for (let n = 1; n <= 4; n++) {
      const x = 2.7 + RT * (n - 1) * 1.8;
      const t = new THREE.Group();
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.06, 40),
        [
          kit.mat("#2e343b"),
          new THREE.MeshStandardMaterial({
            map: canvasTex(256, 256, (g) => {
              const cols = ["#f4f1ea", "#d7263d", "#f4f1ea", "#d7263d", "#f4f1ea"];
              cols.forEach((c, k) => {
                g.fillStyle = c;
                g.beginPath();
                g.arc(128, 128, 126 - k * 25, 0, Math.PI * 2);
                g.fill();
              });
              g.fillStyle = "#1b1b1b";
              g.font = "800 58px Segoe UI";
              g.textAlign = "center";
              g.textBaseline = "middle";
              g.fillText(`${n} s.f.`, 128, 128);
            }),
            roughness: 0.6,
          }),
          kit.mat("#2e343b"),
        ],
      );
      // Cap faces the viewer (-z); then turn it about the view axis so the printed text is upright.
      face.rotation.order = "ZYX";
      face.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
      t.add(face);
      t.position.set(x, 1.35, WZ);
      t.userData.n = n;
      ctx.group.add(t);
      targets.push(t);
    }
    // a little launcher on the counter
    const launcher = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.4, 16), kit.mat("#3a86ff", { metal: 0.5, rough: 0.3 }));
    launcher.rotation.x = Math.PI / 2;
    launcher.position.set(0, 1.12, 17.1);
    ctx.group.add(launcher);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), kit.basic("#ffd166"));
    ball.visible = false;
    ctx.group.add(ball);

    const pool = [
      { t: "25.43", n: 4, why: "all non-zero digits count" },
      { t: "25.4", n: 3, why: "all non-zero digits count" },
      { t: "203.4", n: 4, why: "a zero between non-zero digits counts" },
      { t: "203", n: 3, why: "a zero between non-zero digits counts" },
      { t: "43.00", n: 4, why: "zeros after the decimal point at the end count" },
      { t: "0.043", n: 2, why: "leading zeros only mark the decimal place" },
      { t: "5.0 × 10²", n: 2, why: "scientific notation shows exactly the significant digits" },
      { t: "5 × 10²", n: 1, why: "scientific notation shows exactly the significant digits" },
    ];
    // round: one object per round of 8 shots, so a lost round is counted as one quest try
    const s = { order: shuffle(pool), k: 0, score: 0, msg: "", shot: null, flash: new Map(), round: {} };
    const showBoard = () => {
      const r = s.order[s.k];
      board.userData.redraw(
        r
          ? [
              { text: `Round ${s.k + 1}/8 · Score ${s.score}`, size: 26, color: "#8fd3ff", align: "center", gap: 1.3 },
              { text: r.t, size: 70, bold: true, align: "center" },
            ]
          : [{ text: `Final score ${s.score} / 8`, size: 60, bold: true, align: "center", color: s.score >= 7 ? "#35c46a" : "#ffd166" }],
      );
    };
    showBoard();
    const restart = () => {
      s.order = shuffle(pool);
      s.k = 0;
      s.score = 0;
      s.round = {};
      s.msg = "";
      showBoard();
    };
    const st = ctx.station({
      id: "ch1-sigfig",
      title: "Significant-figure target range",
      topic: "1.5",
      at: [2.4, 15.9],
      view: { pos: [0.3, 1.95, 16.4], look: [0.3, 1.6, WZ] },
      notes: "Ch 1 Significant figures and scientific notation",
      intro:
        "<b>Significant figures</b> are the digits you actually trust. Non-zero digits always count. Zeros between them count. Zeros at the end <b>after a decimal point</b> count. Zeros that only show where the decimal point is don't. Scientific notation (A × 10ⁿ) makes the count unambiguous.",
      challenge: "A number appears on the scoreboard. <b>Click the target</b> with the right number of significant figures. Score at least <b>7 out of 8</b>.",
      pickables: targets,
      update(dt) {
        if (s.shot) {
          s.shot.t += dt;
          const k = Math.min(1, s.shot.t / 0.35);
          ball.visible = k < 1;
          ball.position.lerpVectors(new V3(0, 1.12, 17.3), s.shot.to.position.clone().setZ(WZ - 0.05), k).setY(1.12 + (1.35 - 1.12) * k + Math.sin(k * Math.PI) * 0.25);
          if (k >= 1) s.shot = null;
        }
        for (const [t, f] of s.flash) {
          const left = f.t - dt;
          f.t = left;
          t.rotation.x = left > 0 ? Math.sin((0.6 - left) * 20) * 0.15 : 0;
          if (left <= 0) s.flash.delete(t);
        }
      },
      onPick(obj) {
        const r = s.order[s.k];
        if (!r) return;
        s.shot = { t: 0, to: obj };
        s.flash.set(obj, { t: 0.6 });
        if (obj.userData.n === r.n) {
          s.score++;
          s.msg = `✔ ${r.t} has ${r.n} s.f.: ${r.why}.`;
          kit.beep("click");
        } else {
          s.msg = `✘ ${r.t} has ${r.n} s.f., not ${obj.userData.n}: ${r.why}.`;
          kit.beep("fail");
        }
        s.k++;
        showBoard();
      },
      build(panel) {
        panel.readouts([
          { id: "num", label: "Number on the board" },
          { id: "fb", label: "Last shot" },
          { id: "score", label: "Score" },
        ]);
        panel.button({ id: "again", label: "Play again", onClick: restart });
      },
      refresh(panel) {
        const r = s.order[s.k];
        panel.set("num", r ? `<b>${r.t}</b>` : "round over");
        panel.set("fb", s.msg || "—");
        panel.set("score", `${s.score} / ${Math.max(s.k, 1)}${!r ? (s.score >= 7 ? " ✔" : ": press Play again") : ""}`);
        if (!r && s.score >= 7) panel.win();
        else if (!r) {
          panel.status("You need 7 or more. Read the rules in the intro and play again.", "warn");
          panel.miss(s.round); // a lost round = one try, however often this re-checks
        }
      },
    });
    st.debug = { s, pool, targets, answer: () => st.onPick(targets[s.order[s.k].n - 1]), miss: () => st.onPick(targets[(s.order[s.k].n % 4)]) };
  }
})();
