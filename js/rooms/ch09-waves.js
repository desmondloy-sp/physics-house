/* Room 9: Waves (notes Chapter 9). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right
  const V_AIR = PW.V_SOUND_AIR,
    V_SEA = PW.V_SOUND_SEA,
    C = PW.C_LIGHT;

  PW.registerRoom({
    index: 8,
    title: "Waves",
    short: "Waves",
    color: "#f15bb5",
    summary: ["Waves carry energy, not the medium", "v = fλ works for every wave", "Sound needs a medium; light does not"],
    // Quests: one per station, in the notes' order (wave properties 9.1-9.3, sound 9.4-9.5, EM waves 9.6),
    // except the echo sounder (echoes, 9.5) comes last as the room trial: Tutorial 9 C3 is the hardest
    // question. Questions avoid what the stations load or print: B1 (the rope's bonus box), Examples 8,
    // 9, 10 and 4 (the sonar and EM boxes, the storm) and A5/A6 (the EM wall names every band).
    // Leonard also looks after Room 4.
    quest: {
      giver: { who: "leonard", name: "Leonard", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Leonard again. I look after Room 4 as well. This room is Chapter 9: waves.",
        "There are four quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the echo sounder, is the room trial.",
      ],
      again: "Welcome back to the waves room.",
      outro: "That's every quest in the waves room. Wave speed, sound, echoes and the electromagnetic spectrum: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch9-rope", "ch9-sound", "ch9-em", "ch9-sonar"],
      // Explorer (unlocks when every quest here is done): echo-sounding used to map, not just to calculate
      explorer: {
        station: "ch9-sonar",
        title: "Map the sea bed",
        task: "Ping at least <b>6 different spots</b> along the route, and find the <b>deepest point</b> of the sea bed: ping right above it.",
        hint: "The deepest spot gives the longest echo. Watch the chart of your pings and close in on it. The first deep dip you find may not be the deepest.",
        done: "Each ping gives depth = 1500 × t ÷ 2, so the longest echo marks the deepest point. Survey ships map the sea bed this way, one ping at a time.",
        check(st) {
          const { s, depthAt } = st.debug;
          if (new Set(s.log.map((e) => e.x)).size < 6) return false;
          let deepest = 0;
          for (let x = 100; x <= 3100; x += 10) deepest = Math.max(deepest, depthAt(x)); // the ship's slider positions
          return s.log.some((e) => e.depth >= deepest - 5);
        },
      },
      questions: {
        "ch9-rope": {
          when: "before",
          type: "num",
          source: "Tutorial 9, A1",
          prompt: "A wave has a wavelength of <b>32 cm</b> and travels at <b>80 m s⁻¹</b>. Find its <b>period</b>, in milliseconds.",
          answer: 4,
          answerText: "4.00",
          units: "ms",
          hint: "Find the frequency first with v = fλ, with λ in metres (32 cm = 0.32 m). Then T = 1 ÷ f.",
          hint2: "f = 80 ÷ 0.32 = 250 Hz, so T = 1 ÷ 250 s. Then turn seconds into milliseconds (× 1000).",
          mistakes: [
            { answer: 250, feedback: "250 Hz is the frequency. The period is the time for one vibration: T = 1 ÷ f." },
            { answer: 0.004, feedback: "That's the period in seconds. The question asks for milliseconds: 1 s = 1000 ms." },
            { answer: 400, feedback: "Convert the wavelength to metres first: 32 cm = 0.32 m, not 32 m." },
            { answer: 25.6, feedback: "That multiplies v by λ. Use v = fλ the other way round: f = v ÷ λ, then T = 1 ÷ f." },
          ],
          explain: "f = v ÷ λ = 80 ÷ 0.32 = 250 Hz, so T = 1 ÷ f = 1 ÷ 250 = 0.004 s = 4.00 ms. On this rope you can check the same idea: λ = v ÷ f and T = 1 ÷ f.",
        },
        "ch9-sound": {
          when: "after",
          type: "num",
          source: "Tutorial 9, C1",
          prompt: "A hammer taps one end of a <b>4.00 m</b> metal bar. A microphone at the other end picks up two pulses of sound: one through the metal and one through the air. They arrive <b>9.00 ms</b> apart. The speed of sound in air is <b>343 m s⁻¹</b>. Find the speed of sound in the metal.",
          answer: 1500,
          answerText: "1.50 × 10³",
          units: "m s⁻¹",
          hint: "Sound is faster in a solid, so the pulse through the metal arrives first. Find how long the pulse takes through the air (t = distance ÷ speed); the metal pulse takes 9.00 ms less.",
          hint2: "Through the air: 4.00 ÷ 343 = 0.01166 s = 11.66 ms. Through the metal: 11.66 − 9.00 = 2.66 ms. Then v = 4.00 ÷ 0.00266.",
          mistakes: [
            { answer: 444, feedback: "9.00 ms is the gap between the two pulses, not the time through the metal. Find the air pulse's time first, then take 9.00 ms off it." },
            { answer: 193.6, feedback: "That is slower than sound in air. The metal pulse arrives first, so its time is 9.00 ms LESS than the air pulse's, not more." },
            { answer: 343, feedback: "That's the speed in air, which the question gives you. Sound travels faster in solids." },
          ],
          explain: "Through the air the pulse takes 4.00 ÷ 343 = 11.66 ms. Sound travels fastest in solids, so the metal pulse arrives first, 9.00 ms earlier: it takes 11.66 − 9.00 = 2.66 ms. Speed in the metal = 4.00 ÷ 0.00266 = 1.50 × 10³ m s⁻¹.",
        },
        "ch9-em": {
          when: "after",
          type: "num",
          source: "Tutorial 9, A4(a)",
          prompt: "A radio station sends out a radio wave with a frequency of <b>101.3 MHz</b>. What is its wavelength? Speed of light in vacuum = <b>3.00 × 10⁸ m s⁻¹</b>.",
          answer: 2.96,
          answerText: "2.96",
          units: "m",
          hint: "A radio wave is an electromagnetic wave, so it travels at c. Use c = fλ, with f in hertz: 1 MHz = 10⁶ Hz.",
          hint2: "λ = c ÷ f = 3.00 × 10⁸ ÷ (101.3 × 10⁶).",
          mistakes: [
            { answer: 2961500, feedback: "Convert the frequency to hertz first: 101.3 MHz = 101.3 × 10⁶ Hz." },
            { answer: 0.3377, feedback: "That divides f by c. Use c = fλ the other way round: λ = c ÷ f." },
            { answer: 0.000003356, feedback: "That uses the speed of sound. A radio wave is an electromagnetic wave: it travels at 3.00 × 10⁸ m s⁻¹." },
          ],
          explain: "Radio waves are electromagnetic waves, so they travel at c = 3.00 × 10⁸ m s⁻¹. λ = c ÷ f = 3.00 × 10⁸ ÷ (101.3 × 10⁶) = 2.96 m: a radio wavelength of a few metres, at the long-wavelength end of the spectrum.",
        },
        "ch9-sonar": {
          when: "after",
          type: "num",
          source: "Tutorial 9, C3",
          prompt: "A man stands some distance from a cliff. He fires a shot and hears the echo <b>3.0 s</b> later. He then walks <b>165 m</b> nearer to the cliff, and this time the echo comes back after <b>2.0 s</b>. Use these figures to find the speed of sound in air.",
          answer: 330,
          answerText: "330",
          units: "m s⁻¹",
          hint: "Each echo goes to the cliff AND back. Moving 165 m nearer shortens the sound's path at both ends of the trip.",
          hint2: "The second path is 2 × 165 = 330 m shorter, and the echo comes back 3.0 − 2.0 = 1.0 s sooner. Speed = distance ÷ time.",
          mistakes: [
            { answer: 165, feedback: "The sound goes to the cliff and back, so walking 165 m nearer cuts 2 × 165 = 330 m from its path, not 165 m." },
            { answer: 340, feedback: "Don't use a value from memory: the question asks you to work out the speed from his two echoes." },
            { answer: 495, feedback: "495 m is his first distance from the cliff. The question asks for the speed of sound." },
          ],
          explain: "Each echo travels to the cliff and back. Walking 165 m nearer makes the path 2 × 165 = 330 m shorter, and the echo returns 3.0 − 2.0 = 1.0 s sooner, so v = 330 ÷ 1.0 = 330 m s⁻¹. Check: his first distance d satisfies 2d = 330 × 3.0, so d = 495 m, and then 2 × (495 − 165) = 660 m = 330 × 2.0. ✔",
        },
      },
    },
    build(ctx) {
      rope(ctx);
      soundStudio(ctx);
      sonar(ctx);
      emWall(ctx);
      ctx.chalkboard(-6.8, 19.2, Math.PI - 0.6, ["Waves", "v = fλ", "T = 1 ÷ f", "sound in air: 340 m/s", "echo: d = vt ÷ 2", "c = 3 × 10⁸ m/s"]);
    },
  });

  // ---------------------------------------------------------------------------------------
  // Station A: wave machine: transverse rope / longitudinal slinky (9.1–9.4)
  // ---------------------------------------------------------------------------------------
  function rope(ctx) {
    const LZ = 8.6,
      Y = 1.1,
      LEN = 10,
      X0 = 5.0; // source at the viewer's left
    const V = 4.0; // wave speed on this rope, m/s
    const X = (d) => X0 + RT * d; // distance from the source -> local x
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    ctx.batch.box(0.4, Y + 0.2, 0.4, dark, X(-0.25), (Y + 0.2) / 2, LZ);
    ctx.batch.box(0.25, Y - 0.05, 0.25, dark, X(LEN + 0.15), (Y - 0.05) / 2, LZ);
    ctx.collideBox(X(-0.25), LZ, 0.5, 0.5);
    ctx.collideBox(X(LEN + 0.15), LZ, 0.35, 0.35);
    for (let m = 0; m <= LEN; m++) {
      ctx.batch.box(0.03, 0.02, 0.5, kit.mat(m % 2 === 0 ? "#f15bb5" : "#e8eef3"), X(m), 0.012, LZ);
      const t = kit.textPlane([{ text: `${m} m`, size: 60, bold: true, align: "center", color: "#e8eef3" }], 0.5, 0.2, { transparent: true, valign: "middle" });
      t.rotation.set(-Math.PI / 2, 0, Math.PI);
      t.position.set(X(m), 0.02, LZ - 0.42);
      ctx.group.add(t);
    }
    const NB = 121;
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 10, 8), new THREE.MeshStandardMaterial({ color: "#f15bb5", roughness: 0.5 }), NB);
    const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.1, 0.012, 6, 20), new THREE.MeshStandardMaterial({ color: "#c9d1d9", metalness: 0.8, roughness: 0.3 }), 70);
    ctx.group.add(beads, rings);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(NB * 3), 3));
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: "#f15bb5" }));
    ctx.group.add(line);
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), kit.basic("#ffd166"));
    ctx.group.add(marker);
    const markTag = kit.label("this bit only moves up and down", { height: 0.07 });
    ctx.group.add(markTag);
    // a real rope (moved vertex by vertex each frame), and a mechanical wave driver shaking its end
    const rope = kit.rope(NB, 0.02);
    ctx.group.add(rope);
    const ropePts = Array.from({ length: NB }, () => new V3());
    const hand = new THREE.Group(); // the driver's moving shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 12), kit.mat("#d8dde2", { metal: 1, rough: 0.2 }));
    shaft.position.y = -0.15;
    const clampH = new THREE.Mesh(kit.boxGeo(0.05, 0.05, 0.05, 0.01), kit.mat("#2b3036", { metal: 0.6, rough: 0.4 }));
    hand.add(shaft, clampH);
    const driver = new THREE.Mesh(kit.boxGeo(0.26, 0.22, 0.2, 0.02), kit.mat("#2f5a8c", { rough: 0.45, metal: 0.3 }));
    driver.position.set(X(0) - RT * 0.1, Y - 0.42, LZ);
    ctx.group.add(driver);
    const drvTag = kit.label("wave driver", { height: 0.07 });
    drvTag.position.set(X(0) - RT * 0.1, Y - 0.2, LZ - 0.15);
    ctx.group.add(drvTag);
    ctx.group.add(hand);
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.14), kit.mat("#e2b93b", { rough: 0.8 }));
    ctx.group.add(card);
    const cardTag = kit.label("card", { height: 0.06 });
    ctx.group.add(cardTag);
    const s = { f: 1.0, a: 0.15, mode: "transverse", t: 0, running: true, pulse: null, card: { y: 0, vy: 0, x: 0, vx: 0, off: false, spin: 0 } };
    const disp = (d) => {
      // displacement of the point a distance d from the source
      let y = 0;
      const tt = s.t - d / V;
      if (s.running && tt >= 0) y = s.a * Math.sin(2 * Math.PI * s.f * tt);
      if (s.pulse) {
        const tp = s.t - s.pulse - d / V;
        y += 0.25 * Math.exp(-(tp * tp) / (2 * 0.08 * 0.08));
      }
      return y;
    };
    const tmp = new THREE.Object3D();
    function draw() {
      const trans = s.mode === "transverse";
      beads.visible = line.visible = false; // the rope mesh replaces the bead chain
      rope.visible = trans;
      rings.visible = !trans;
      const pos = lineGeo.attributes.position.array;
      for (let i = 0; i < NB; i++) {
        const d = (i / (NB - 1)) * LEN;
        const y = disp(d);
        tmp.position.set(X(d), Y + y, LZ);
        tmp.rotation.set(0, 0, 0);
        tmp.scale.setScalar(1);
        tmp.updateMatrix();
        beads.setMatrixAt(i, tmp.matrix);
        ropePts[i].set(X(d), Y + y, LZ);
        pos[i * 3] = X(d);
        pos[i * 3 + 1] = Y + y;
        pos[i * 3 + 2] = LZ;
      }
      beads.instanceMatrix.needsUpdate = true;
      if (trans) rope.userData.set(ropePts);
      lineGeo.attributes.position.needsUpdate = true;
      const spacing = LEN / 69;
      const aL = Math.min(0.4 * spacing, s.a * 0.4); // keep the coils from passing through each other
      for (let i = 0; i < 70; i++) {
        const d = i * spacing;
        const xi = d + (aL / Math.max(1e-9, s.a)) * disp(d);
        tmp.position.set(X(xi), Y, LZ);
        tmp.rotation.set(0, Math.PI / 2, 0);
        tmp.updateMatrix();
        rings.setMatrixAt(i, tmp.matrix);
      }
      rings.instanceMatrix.needsUpdate = true;
      const dm = 2.0;
      const ym = trans ? disp(dm) : 0;
      const xm = trans ? dm : dm + (aL / Math.max(1e-9, s.a)) * disp(dm);
      marker.position.set(X(xm), Y + ym, LZ - 0.02);
      markTag.position.set(X(dm), Y + 0.5, LZ);
      markTag.userData.set(trans ? "this bit only moves up and down" : "this coil only moves back and forth");
      hand.position.set(X(0) - RT * 0.1, Y + (trans ? disp(0) : 0), LZ);
      const c = s.card;
      if (!c.off) {
        card.position.set(X(LEN - 0.05), Y + disp(LEN) + 0.035, LZ);
        card.rotation.set(0, 0, 0);
      } else card.position.set(X(LEN - 0.05) + RT * c.x, Y + c.y + 0.035, LZ);
      card.rotation.z = c.spin;
      cardTag.position.copy(card.position).add(new V3(0, 0.18, 0));
    }
    const reset = () => {
      s.t = 0;
      s.pulse = null;
      s.card = { y: 0, vy: 0, x: 0, vx: 0, off: false, spin: 0 };
    };
    draw();
    const st = ctx.station({
      id: "ch9-rope",
      title: "Wave machine: rope and slinky",
      topic: "9.1–9.4",
      at: [0.3, 6.9],
      view: { pos: [0.3, 2.6, 5.0], look: [0.3, 1.0, LZ] },
      notes: "Ch 9 Examples 1–3, Tutorial A1, B1",
      applet: "wave-properties-generator.html",
      intro:
        "A wave is a <b>disturbance that carries energy</b>. Watch the yellow bead: the rope itself only wiggles up and down, while the <b>wave</b> travels along. Energy arriving at the far end flips the card off. <b>Transverse</b>: the rope vibrates at 90° to the direction of travel (crests and troughs). <b>Longitudinal</b>: the coils vibrate along it (compressions and rarefactions). For every wave, <b>v = fλ</b>.",
      challenge: "On this rope waves always travel at <b>4.0 m/s</b>. Choose the frequency that gives a wavelength of <b>exactly 2.0 m</b>. The coloured floor tiles are 2 m apart, so the crests should line up with them.",
      update(dt) {
        s.t += dt;
        const c = s.card;
        if (!c.off) {
          // A card resting on the rope lifts off when the rope accelerates DOWN faster than g
          // (nothing can pull it down harder). Rope-end acceleration by central differences.
          const h = 1e-3,
            y0 = disp(LEN);
          s.t -= h;
          const ym = disp(LEN);
          s.t += 2 * h;
          const yp = disp(LEN);
          s.t -= h;
          const acc = (yp - 2 * y0 + ym) / (h * h),
            vel = (yp - ym) / (2 * h);
          if (acc < -g && y0 > 0.02) {
            c.off = true;
            c.vy = Math.max(vel, 0) + 1.2;
            c.vx = 0.7;
            c.y = y0;
          }
        } else if (c.off && c.y > -Y + 0.05) {
          c.vy -= g * dt;
          c.y += c.vy * dt;
          c.x += c.vx * dt;
          c.spin += dt * 4;
          if (c.y <= -Y + 0.05) c.y = -Y + 0.05;
        }
        draw();
      },
      build(panel) {
        panel.choice({
          id: "mode",
          label: "Wave type",
          value: s.mode,
          options: [
            { value: "transverse", label: "Transverse (rope)" },
            { value: "longitudinal", label: "Longitudinal (slinky)" },
          ],
          onChange: (v) => (s.mode = v),
        });
        panel.slider({ id: "f", label: "Frequency f", min: 0.5, max: 4, step: 0.1, value: s.f, fmt: (v) => `${v.toFixed(1)} Hz`, onInput: (v) => ((s.f = v), reset()) });
        panel.slider({ id: "a", label: "Amplitude a", min: 0.05, max: 0.3, step: 0.01, value: s.a, fmt: (v) => `${(v * 100).toFixed(0)} cm`, onInput: (v) => ((s.a = v), reset()) });
        const row = panel.row();
        panel.toggle({ id: "run", label: "Keep shaking", value: s.running, onChange: (v) => ((s.running = v), reset()) });
        panel.button({ id: "pulse", label: "Send one pulse", row, onClick: () => ((s.pulse = s.t), (s.card.off = false)) });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "T", label: "Period T = 1/f" },
          { id: "v", label: "Wave speed v" },
          { id: "lam", label: "Wavelength λ = v ÷ f" },
          { id: "card", label: "Card" },
        ]);
        panel.answer({
          id: "b1",
          label: "Bonus (Tutorial B1): 60 up-downs in 10 s, crests 20 cm apart. Speed in m/s?",
          unit: "m/s",
          onCheck: (v) => (Math.abs(v - 1.2) < 0.01 ? { ok: true, msg: "Yes: f = 60 ÷ 10 = 6.0 Hz, v = fλ = 6.0 × 0.20 = 1.2 m/s." } : { ok: false, msg: "Find f first (vibrations per second), then v = fλ with λ in metres." }),
        });
      },
      refresh(panel) {
        const done = PW.progress.isDone(st.id);
        panel.set("T", `1 ÷ ${s.f.toFixed(1)} = <b>${(1 / s.f).toFixed(2)} s</b>`);
        panel.set("v", "<b>4.0 m/s</b> on this rope");
        panel.set("lam", done ? `4.0 ÷ ${s.f.toFixed(1)} = <b>${(V / s.f).toFixed(2)} m</b>` : `4.0 ÷ ${s.f.toFixed(1)} = <b>?</b>`);
        panel.set("card", s.card.off ? "thrown off: the wave carried energy to it" : "resting on the end");
        if (Math.abs(s.f - 2.0) < 1e-9 && s.running && s.t > LEN / V) panel.win();
      },
    });
    st.debug = { s, disp };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: sound studio: loudspeaker, pitch & loudness, bell in a vacuum (9.2, 9.5)
  // ---------------------------------------------------------------------------------------
  function soundStudio(ctx) {
    const SX = -4.4,
      SZ = 14.2,
      H = 0.9;
    ctx.table(SX, SZ, 2.8, 1.2, H, { top: kit.mat("#3b434c", { rough: 0.7 }) });
    // loudspeaker at the viewer's left end, air tube running to the right
    const spk = new THREE.Group();
    // a real loudspeaker: wood cabinet, black baffle, paper cone with a rubber surround and dust cap
    const box = new THREE.Group();
    box.add(new THREE.Mesh(kit.boxGeo(0.3, 0.42, 0.34, 0.02), kit.mat("#6b4a2b", { map: kit.tex.wood(), rough: 0.55, tint: 0.2 })));
    const baffle = new THREE.Mesh(kit.boxGeo(0.012, 0.4, 0.32, 0.004), kit.mat("#15171a", { rough: 0.7 }));
    baffle.position.x = RT * 0.15;
    box.add(baffle);
    const cone = new THREE.Group();
    const paper = kit.lathe([[0.02, 0.04], [0.11, 0.0], [0.115, 0.0]], kit.mat("#2a2c30", { rough: 0.9, side: THREE.DoubleSide }), 32);
    const surround = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.01, 8, 32), kit.mat("#1b1c1f", { rough: 0.6 }));
    surround.rotation.x = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat("#1f2124", { rough: 0.5 }));
    cap.position.y = 0.04; // at the cone's neck, domed forward
    cap.rotation.x = Math.PI;
    cap.scale.y = 0.5;
    cone.add(paper, surround, cap);
    cone.rotation.z = RT * (Math.PI / 2); // the cone opens along -y: point its mouth down the tube
    cone.position.x = RT * 0.17;
    spk.add(box, cone);
    spk.position.set(SX - RT * 1.15, H + 0.25, SZ - 0.15);
    ctx.group.add(spk);
    const TUBE = 1.8;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, TUBE, 32, 1, true), kit.glass({ opacity: 0.16 }));
    tube.rotation.z = Math.PI / 2;
    tube.position.set(SX + RT * (-1.0 + TUBE / 2), H + 0.25, SZ - 0.15);
    ctx.group.add(tube);
    const NP = 420;
    const air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: "#8fd3ff", toneMapped: false }), NP);
    ctx.group.add(air);
    const rnd = PW.makeRng(909);
    const part = [];
    for (let i = 0; i < NP; i++) part.push({ x: rnd() * TUBE, r: Math.sqrt(rnd()) * 0.09, a: rnd() * Math.PI * 2 });
    // bell jar at the right end
    const JX = SX + RT * 1.0,
      JZ = SZ + 0.2;
    const jar = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), kit.glass({ opacity: 0.18 }));
    jar.scale.y = 1.4;
    jar.position.set(JX, H + 0.03, JZ);
    ctx.group.add(jar);
    ctx.batch.cyl(0.34, 0.34, 0.03, kit.mat("#2e343b", { metal: 0.6 }), JX, H + 0.015, JZ, 28);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat("#d4a017", { metal: 0.9, rough: 0.25, side: THREE.DoubleSide }));
    bell.position.set(JX, H + 0.25, JZ);
    const hammer = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), kit.mat("#2e343b"));
    ctx.group.add(bell, hammer);
    const soundRings = [];
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.006, 6, 40), kit.basic("#f15bb5", { opacity: 0.5 }));
      r.rotation.x = Math.PI / 2;
      ctx.group.add(r);
      soundRings.push(r);
    }
    const jarTag = kit.label("electric bell in a bell jar", { height: 0.07 });
    jarTag.position.set(JX, H + 0.72, JZ);
    ctx.group.add(jarTag);
    const scope = kit.graph({ width: 1.8, height: 1.05, title: "Oscilloscope", xLabel: "time / ms", yLabel: "displacement", xRange: [0, 10], yRange: [-1.1, 1.1] });
    scope.group.position.set(SX + RT * 0.1, 1.95, SZ + 0.55);
    scope.group.rotation.y = Math.PI;
    ctx.group.add(scope.group);
    // stand behind the monitor's back housing (it used to stand in front of the screen and hide "time / ms")
    ctx.batch.box(0.07, 0.8, 0.07, kit.mat("#2e343b"), SX + RT * 0.1, H + 0.4, SZ + 0.67);
    const sMy = scope.series("your sound", "#ffd166", 4),
      sMys = scope.series("mystery", "#9aa6b2", 3);
    sMys.dashed = true;
    const LOGF = (u) => 100 * Math.pow(20, u / 1000); // slider 0..1000 -> 100 Hz .. 2000 Hz
    const MYST = { f: 523, a: 0.5 };
    const s = { u: 500, a: 0.7, playMine: false, playMyst: false, pressure: 100, bellOn: false, t: 0 };
    const f = () => LOGF(s.u);
    let osc = null,
      gain = null,
      bellOsc = null,
      bellGain = null;
    function audio() {
      const A = kit.audio();
      if (!A) return;
      if (!osc) {
        osc = A.createOscillator();
        gain = A.createGain();
        gain.gain.value = 0;
        osc.connect(gain).connect(A.destination);
        osc.start();
        bellOsc = A.createOscillator();
        bellOsc.type = "triangle";
        bellOsc.frequency.value = 1300;
        bellGain = A.createGain();
        bellGain.gain.value = 0;
        bellOsc.connect(bellGain).connect(A.destination);
        bellOsc.start();
      }
      const t = A.currentTime;
      const which = s.playMyst ? MYST : s.playMine ? { f: f(), a: s.a } : null;
      if (which) osc.frequency.setTargetAtTime(which.f, t, 0.02);
      gain.gain.setTargetAtTime(which ? 0.05 * which.a : 0, t, 0.03); // kept quiet on purpose
      bellGain.gain.setTargetAtTime(s.bellOn ? 0.03 * (s.pressure / 100) * (0.5 + 0.5 * Math.abs(Math.sin(s.t * 60))) : 0, t, 0.01);
    }
    function silence() {
      s.playMine = s.playMyst = false;
      s.bellOn = false;
      if (gain) {
        const t = kit.audio().currentTime;
        gain.gain.setTargetAtTime(0, t, 0.02);
        bellGain.gain.setTargetAtTime(0, t, 0.02);
      }
    }
    const tmp = new THREE.Object3D();
    function drawScope() {
      sMy.data = [];
      sMys.data = [];
      for (let i = 0; i <= 200; i++) {
        const tm = (i / 200) * 10; // ms
        sMy.data.push([tm, s.a * Math.sin(2 * Math.PI * f() * tm * 1e-3)]);
        sMys.data.push([tm, MYST.a * Math.sin(2 * Math.PI * MYST.f * tm * 1e-3)]);
      }
      scope.draw();
    }
    drawScope();
    const st = ctx.station({
      id: "ch9-sound",
      title: "Sound studio",
      topic: "9.2 & 9.5",
      at: [SX, 12.3],
      view: { pos: [SX + RT * 0.1, 2.0, 12.3], look: [SX + RT * 0.1, 1.3, SZ + 0.2] },
      notes: "Ch 9 Sound, pitch and loudness, bell in a vacuum jar",
      intro:
        "The speaker cone pushes the air into <b>compressions</b> and pulls it into <b>rarefactions</b>: a <b>longitudinal</b> wave (shown here in slow motion, at the real wavelength). <b>Higher frequency → higher pitch.</b> <b>Bigger amplitude → louder.</b> Sound needs a medium: pump the air out of the jar and the bell goes silent, even though you can see the hammer still striking. Humans hear from about <b>20 Hz to 20 kHz</b>.",
      challenge: "Match the <b>mystery sound</b>: make your yellow wave line up with the grey one on the oscilloscope (same <b>pitch</b> and same <b>loudness</b>). You can also match it by ear.",
      update(dt) {
        s.t += dt;
        // slow motion ×100: real wavelength λ = 340 / f, shown at true scale in the tube
        const fv = f() / 100,
          vv = V_AIR / 100;
        // displacement kept below λ/2π, so neighbouring layers of air never pass through each other
        const A = Math.min(0.08 * s.a, (0.8 * (V_AIR / f())) / (2 * Math.PI));
        for (let i = 0; i < NP; i++) {
          const p = part[i];
          const xi = p.x + A * Math.sin(2 * Math.PI * fv * (s.t - p.x / vv));
          tmp.position.set(SX + RT * (-1.0 + PW.clamp(xi, 0, TUBE)), H + 0.25 + Math.sin(p.a) * p.r, SZ - 0.15 + Math.cos(p.a) * p.r);
          tmp.updateMatrix();
          air.setMatrixAt(i, tmp.matrix);
        }
        air.instanceMatrix.needsUpdate = true;
        cone.position.x = RT * (0.17 + A * Math.sin(2 * Math.PI * fv * s.t));
        // bell: hammer strikes whenever the bell is switched on, with or without air
        const ang = s.bellOn ? Math.abs(Math.sin(s.t * 18)) * 0.9 : 0.9;
        hammer.position.set(JX + RT * (0.1 * Math.cos(ang)), H + 0.25 + 0.02, JZ - 0.12 * Math.sin(ang) + 0.05);
        soundRings.forEach((r, i) => {
          const k = (s.t * 0.8 + i / 4) % 1;
          r.visible = s.bellOn && s.pressure > 2;
          r.scale.setScalar(0.4 + k * 1.4);
          r.position.set(JX, H + 0.3, JZ);
          r.material.opacity = 0.55 * (1 - k) * (s.pressure / 100);
        });
        if (PW.ui.current === st) audio();
      },
      onClose() {
        silence();
      },
      build(panel) {
        panel.slider({ id: "u", label: "Frequency (pitch)", min: 0, max: 1000, step: 1, value: s.u, fmt: (v) => `${LOGF(v).toFixed(0)} Hz`, onInput: (v) => ((s.u = v), drawScope()) });
        panel.slider({ id: "a", label: "Amplitude (loudness)", min: 0.1, max: 1, step: 0.05, value: s.a, fmt: (v) => v.toFixed(2), onInput: (v) => ((s.a = v), drawScope()) });
        const row = panel.row();
        panel.toggle({ id: "mine", label: "Play my sound (volume kept low)", value: false, onChange: (v) => ((s.playMine = v), v && (s.playMyst = false)) });
        panel.toggle({ id: "myst", label: "Play the mystery sound", value: false, onChange: (v) => ((s.playMyst = v), v && (s.playMine = false)) });
        void row;
        panel.heading("Bell in a vacuum jar");
        panel.toggle({ id: "bell", label: "Switch the bell on", value: s.bellOn, onChange: (v) => (s.bellOn = v) });
        panel.slider({ id: "p", label: "Air left in the jar", min: 0, max: 100, step: 5, value: s.pressure, fmt: (v) => `${v}%`, onInput: (v) => (s.pressure = v) });
        panel.readouts([
          { id: "lam", label: "Wavelength in air" },
          { id: "range", label: "Can humans hear it?" },
          { id: "bell", label: "Bell" },
          { id: "match", label: "Match" },
        ]);
      },
      refresh(panel) {
        const fr = f();
        panel.set("lam", `λ = v ÷ f = 340 ÷ ${fr.toFixed(0)} = <b>${(V_AIR / fr).toFixed(2)} m</b>`);
        panel.set("range", fr >= 20 && fr <= 20000 ? "yes (20 Hz – 20 kHz)" : "no");
        panel.set("bell", !s.bellOn ? "off" : s.pressure === 0 ? "hammer still striking, but <b>silent</b>: no air to carry the sound" : `ringing, ${s.pressure}% as loud`);
        const pitchOk = Math.abs(fr / MYST.f - 1) < 0.02,
          loudOk = Math.abs(s.a - MYST.a) < 0.06;
        panel.set("match", `pitch ${pitchOk ? "✔" : fr < MYST.f ? "too low" : "too high"} · loudness ${loudOk ? "✔" : s.a < MYST.a ? "too quiet" : "too loud"}`);
        if (pitchOk && loudOk) panel.win();
      },
    });
    st.debug = { s, f, LOGF };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: echo sounding / sonar (9.5): depth = v t / 2
  // ---------------------------------------------------------------------------------------
  function sonar(ctx) {
    const TX = 4.5,
      TZ = 14.6,
      BASE = 0.55,
      W = 3.2,
      TOP = BASE + 1.2,
      SURF = BASE + 1.1;
    const SC = 1 / 1000; // model metres per real metre
    ctx.batch.box(W + 0.2, BASE, 0.7, kit.mat("#2e343b", { rough: 0.6 }), TX, BASE / 2, TZ);
    ctx.collideBox(TX, TZ, W + 0.3, 0.8);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(W, TOP - BASE, 0.5), kit.glass({ opacity: 0.12 }));
    glass.position.set(TX, (BASE + TOP) / 2, TZ);
    glass.renderOrder = 2;
    ctx.group.add(glass);
    // sea-bed depth (real metres) along the tank, 0..3200 m
    const depthAt = (xr) => 780 - 220 * Math.exp(-Math.pow((xr - 900) / 380, 2)) - 380 * Math.exp(-Math.pow((xr - 2200) / 300, 2)) + 120 * Math.sin(xr / 260) * 0.3;
    const X = (xr) => TX - RT * (W / 2) + RT * xr * SC; // real distance from the left end -> local x
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    for (let i = 0; i <= 80; i++) {
      const xr = (i / 80) * 3200;
      shape.lineTo(xr * SC, (1100 - depthAt(xr)) * SC);
    }
    shape.lineTo(3.2, 0);
    const bedGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false });
    const bed = new THREE.Mesh(bedGeo, kit.mat("#b5895a", { rough: 1 }));
    bed.scale.x = RT;
    bed.position.set(TX - RT * (W / 2), BASE, TZ - 0.24);
    ctx.group.add(bed);
    const water = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, SURF - BASE, 0.48), kit.matU("#2f8fe6", { opacity: 0.28, rough: 0.1 }));
    water.material.depthWrite = false;
    water.position.set(TX, (BASE + SURF) / 2, TZ);
    water.renderOrder = 1;
    ctx.group.add(water);
    const ship = new THREE.Group();
    // a model survey ship: shaped hull (red below, white above), wheelhouse and mast
    const hullShape = new THREE.Shape([[-0.11, 0.0], [0.09, 0.0], [0.13, 0.05], [-0.12, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)));
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2 });
    hullGeo.translate(0, -0.03, -0.05);
    const hull = new THREE.Mesh(hullGeo, kit.mat("#b3202c", { rough: 0.45 }));
    const cabin = new THREE.Mesh(kit.boxGeo(0.07, 0.05, 0.07, 0.008), kit.mat("#f4f1ea", { rough: 0.4 }));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.08, 6), kit.mat("#d8dde2", { metal: 1 }));
    mast.position.set(-0.01, 0.1, 0);
    cabin.add(mast);
    cabin.position.y = 0.045; // sits on the deck
    ship.add(hull, cabin);
    ctx.group.add(ship);
    const ping = new THREE.Mesh(new THREE.RingGeometry(0.01, 0.025, 32, 1, Math.PI, Math.PI), kit.basic("#ffd166", { opacity: 0.9, side: THREE.DoubleSide }));
    ping.visible = false;
    ctx.group.add(ping);
    const scaleTag = kit.label("scale 1 : 1000 (1 cm here = 10 m)", { height: 0.08 });
    scaleTag.position.set(TX, TOP + 0.15, TZ);
    ctx.group.add(scaleTag);
    const chart = kit.graph({ width: 1.9, height: 1.0, title: "Depth from each echo", xLabel: "distance / m", yLabel: "depth / m", xRange: [0, 3200], yRange: [-1000, 0] });
    chart.group.position.set(TX + RT * 1.1, 2.35, TZ + 0.5);
    chart.group.rotation.y = Math.PI;
    ctx.group.add(chart.group);
    const s = { x: 1600, t: 0, active: false, echo: null, log: [] };
    const SLOW = 1 / 1.2; // animation: a 1 s echo takes 1.2 s to show
    function place() {
      ship.position.set(X(s.x), SURF + 0.03, TZ);
    }
    place();
    const st = ctx.station({
      id: "ch9-sonar",
      title: "Echo sounder: map the sea bed",
      topic: "9.5",
      at: [TX, 12.5],
      view: { pos: [TX + RT * 0.2, 2.45, 11.7], look: [TX + RT * 0.2, 1.3, TZ] },
      notes: "Ch 9 Reflection of sound, Examples 8–9, Tutorial C5",
      intro:
        "An <b>echo</b> is reflected sound. The ship sends a pulse of sound down and times how long the echo takes to come back. The sound goes <b>down and back up</b>, so <b>depth = v × t ÷ 2</b>, with v = 1500 m/s in sea water. Ping at different places and the chart draws the sea bed.",
      challenge: "Ch 9 Example 9: the echo returns <b>0.80 s</b> after the ping. How deep is the sea bed there? (Find such a spot, or just calculate.)",
      update(dt) {
        if (!s.active) return;
        s.t += dt * SLOW;
        const d = depthAt(s.x);
        const tTotal = (2 * d) / V_SEA;
        const tt = Math.min(s.t, tTotal);
        const down = tt < tTotal / 2;
        const dist = down ? tt * V_SEA : (tTotal - tt) * V_SEA;
        ping.visible = true;
        ping.position.set(X(s.x), SURF - dist * SC, TZ - 0.26);
        ping.scale.setScalar(1 + dist * SC * 3);
        ping.rotation.z = down ? 0 : Math.PI;
        if (s.t >= tTotal) {
          s.active = false;
          ping.visible = false;
          s.echo = { t: tTotal, depth: (V_SEA * tTotal) / 2, x: s.x };
          s.log.push(s.echo);
          chart.state.marks = s.log.map((e) => ({ x: e.x, y: -e.depth, color: "#ffd166" }));
          chart.draw();
        }
      },
      build(panel) {
        panel.slider({ id: "x", label: "Ship position", min: 100, max: 3100, step: 10, value: s.x, fmt: (v) => `${v} m`, onInput: (v) => ((s.x = v), place()) });
        panel.button({ id: "ping", label: "Ping! ))) ", kind: "go", onClick: () => ((s.t = 0), (s.active = true), (s.echo = null)) });
        panel.readouts([
          { id: "echo", label: "Echo time" },
          { id: "depth", label: "Depth = v t ÷ 2" },
          { id: "n", label: "Pings on the chart" },
        ]);
        panel.answer({
          id: "ans",
          label: "Example 9: depth for a 0.80 s echo",
          unit: "m",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            if (Math.abs(v - 600) < 1) {
              panel.win();
              return { ok: true, msg: "Correct: the sound travels 1500 × 0.80 = 1200 m in total, down and back, so the depth is 600 m." };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            if (Math.abs(v - 1200) < 1) return { ok: false, msg: "That's the total distance travelled. The sound went down AND back up." };
            return { ok: false, msg: "Use depth = v × t ÷ 2 with v = 1500 m/s." };
          },
        });
        panel.answer({
          id: "ex8",
          label: "Bonus (Example 8): echoes from two walls after 1.0 s and 3.0 s (340 m/s). Distance between the walls?",
          unit: "m",
          onCheck: (v) => (Math.abs(v - 680) < 1 ? { ok: true, msg: "Yes: 340 × 1.0 ÷ 2 = 170 m and 340 × 3.0 ÷ 2 = 510 m, so 680 m." } : { ok: false, msg: "Find each wall's distance with v t ÷ 2, then add them." }),
        });
      },
      refresh(panel) {
        panel.set("echo", s.echo ? `<b>${s.echo.t.toFixed(3)} s</b>` : s.active ? "listening…" : "press Ping");
        panel.set("depth", s.echo ? `1500 × ${s.echo.t.toFixed(3)} ÷ 2 = <b>${s.echo.depth.toFixed(0)} m</b>` : "—");
        panel.set("n", `${s.log.length}`);
      },
    });
    st.debug = { s, depthAt };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: the electromagnetic spectrum + lightning timer (9.6, Example 4)
  // ---------------------------------------------------------------------------------------
  function emWall(ctx) {
    const WZ = 21.8,
      PW_ = 1.05;
    const bands = [
      { name: "Radio", lo: 1e-1, hi: 1e3, col: "#7a1f2b", use: "TV and radio broadcasts", range: "cm to hundreds of m" },
      { name: "Microwaves", lo: 1e-3, hi: 1e-1, col: "#b23a1e", use: "radar, satellite links, cooking", range: "a few cm" },
      { name: "Infrared", lo: 7e-7, hi: 1e-3, col: "#c9521e", use: "fever cameras, night vision, remotes", range: "just longer than red light" },
      { name: "Visible light", lo: 4e-7, hi: 7e-7, col: "rainbow", use: "seeing; optical fibre signals; laser surveying", range: "400 – 700 nm" },
      { name: "Ultraviolet", lo: 1e-8, hi: 4e-7, col: "#6a3fd6", use: "checking bank notes; sterilising instruments", range: "just shorter than violet" },
      { name: "X-rays", lo: 1e-11, hi: 1e-8, col: "#3b3fb0", use: "medical images; checking welds for defects", range: "around 10⁻⁹ m" },
      { name: "Gamma rays", lo: 1e-14, hi: 1e-11, col: "#1f2a6e", use: "killing cancer cells; sterilising equipment", range: "shortest of all" },
    ];
    const n = bands.length;
    bands.forEach((b, i) => {
      const x = -RT * ((n - 1) / 2 - i) * PW_;
      let panelMesh;
      if (b.col === "rainbow") {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 16;
        const gx = c.getContext("2d");
        const gr = gx.createLinearGradient(0, 0, 256, 0);
        ["#ff2020", "#ff9a1f", "#ffe51f", "#35c46a", "#2d8cff", "#6a3fd6"].forEach((cc, k, arr) => gr.addColorStop(k / (arr.length - 1), cc));
        gx.fillStyle = gr;
        gx.fillRect(0, 0, 256, 16);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        panelMesh = new THREE.Mesh(new THREE.PlaneGeometry(PW_ - 0.04, 2.1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
      } else panelMesh = new THREE.Mesh(new THREE.PlaneGeometry(PW_ - 0.04, 2.1), kit.basic(b.col));
      panelMesh.position.set(x, 1.65, WZ);
      panelMesh.rotation.y = Math.PI;
      ctx.group.add(panelMesh);
      const card = kit.textPlane(
        [
          { text: b.name, size: 34, bold: true, align: "center" },
          { text: b.range, size: 22, align: "center", color: "#dfe7ee" },
          { text: b.use, size: 22, align: "center", color: "#ffe9a8" },
        ],
        PW_ - 0.1,
        0.9,
        { bg: "rgba(10,14,20,0.8)", valign: "middle", pad: 0.05 },
      );
      card.position.set(x, 1.25, WZ - 0.01);
      card.rotation.y = Math.PI;
      ctx.group.add(card);
    });
    ctx.batch.box(n * PW_ + 0.2, 2.3, 0.1, kit.mat("#1f262d", { rough: 0.6 }), 0, 1.65, WZ + 0.08);
    ctx.collideBox(0, WZ + 0.05, n * PW_ + 0.3, 0.3);
    const head = kit.textPlane([{ text: "long wavelength, low frequency  ←   THE ELECTROMAGNETIC SPECTRUM   →  short wavelength, high frequency", size: 26, bold: true, align: "center" }], n * PW_, 0.28, { bg: "#0b1016", valign: "middle" });
    head.position.set(0, 2.88, WZ - 0.02);
    head.rotation.y = Math.PI;
    ctx.group.add(head);
    // the marker runs above and below the band cards (y 0.80 to 1.70), never across their text
    const cursor = new THREE.Group();
    const curMat = kit.basic("#ffffff");
    const curTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.04, 0.05), curMat);
    curTop.position.y = 2.255 - 1.65;
    const curBot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), curMat);
    curBot.position.y = 0.66 - 1.65;
    cursor.add(curTop, curBot);
    ctx.group.add(cursor);
    const cursorTag = kit.label("", { height: 0.13 });
    ctx.group.add(cursorTag);
    // wavelength slider maps log10(λ) from 3 (1 km) down to −13, across the wall
    const s = { lg: -6.3, storm: null, thunderT: null, flashT: null };
    const lam = () => Math.pow(10, s.lg);
    const bandOf = (L) => bands.find((b) => L >= b.lo && L < b.hi) || (L >= 1e3 ? bands[0] : bands[n - 1]);
    const xOfLog = (lg) => {
      // piecewise-linear so each band gets its own panel
      for (let i = 0; i < n; i++) {
        const b = bands[i];
        const hi = Math.log10(b.hi),
          lo = Math.log10(b.lo);
        if (lg <= hi + 1e-9 && lg >= lo - 1e-9) {
          const k = (hi - lg) / (hi - lo);
          return -RT * ((n - 1) / 2 - i) * PW_ + RT * -1 * ((k - 0.5) * PW_) * -1;
        }
      }
      return lg > 0 ? -RT * ((n - 1) / 2) * PW_ : RT * ((n - 1) / 2) * PW_;
    };
    function place() {
      const x = xOfLog(s.lg);
      cursor.position.set(x, 1.65, WZ - 0.05);
      const L = lam();
      cursorTag.position.set(x, 3.2, WZ - 0.05);
      cursorTag.userData.set(`λ = ${PW.sci(L, 2)} m`);
    }
    place();
    // storm diorama for Example 4 (thunder and lightning)
    const SX = 5.8,
      SZ = 19.2;
    ctx.batch.box(1.2, 0.8, 0.8, kit.mat("#2e343b"), SX, 0.4, SZ);
    ctx.collideBox(SX, SZ, 1.3, 0.9);
    const cloud = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (k % 2) * 0.05, 14, 10), kit.mat("#5b6570", { rough: 1 }));
      p.position.set((k - 2) * 0.16, 0.05 * (k % 2), 0);
      cloud.add(p);
    }
    cloud.position.set(SX, 1.75, SZ + 0.2);
    ctx.group.add(cloud);
    const bolt = kit.beam("#fffbe0", { radius: 0.008 });
    bolt.visible = false;
    ctx.group.add(bolt);
    const stormTag = kit.label("distant storm", { height: 0.08 });
    stormTag.position.set(SX, 2.1, SZ + 0.2);
    ctx.group.add(stormTag);
    const rnd = PW.makeRng(4);
    const st = ctx.station({
      id: "ch9-em",
      title: "The electromagnetic spectrum",
      topic: "9.6",
      at: [0, 19.0],
      view: { pos: [0, 2.2, 16.2], look: [0, 1.75, WZ] },
      notes: "Ch 9 Electromagnetic waves, Examples 4 & 10, Tutorial A4–A5",
      intro:
        "Light is one member of a family: <b>electromagnetic (EM) waves</b>. They are transverse, they need <b>no medium</b>, and in a vacuum they all travel at <b>c = 3 × 10⁸ m/s</b>. The shorter the wavelength, the higher the frequency and energy. The spectrum is continuous: the bands overlap at their edges. Frequency and wavelength are linked by <b>c = fλ</b>.",
      challenge: "Ch 9 Example 10: an EM wave has frequency <b>6 × 10¹⁴ Hz</b>. Work out its wavelength (in metres), then slide the marker to it. Which band is it in?",
      update(dt) {
        if (s.storm !== null) {
          s.storm += dt;
          bolt.visible = s.storm < 0.18;
          if (s.thunderT !== null && s.storm >= s.thunderT && !s.heard) {
            s.heard = true;
            kit.beep("fail");
          }
        }
      },
      build(panel) {
        panel.slider({ id: "lg", label: "Wavelength (log scale)", min: -13, max: 3, step: 0.05, value: s.lg, fmt: (v) => `${PW.sci(Math.pow(10, v), 2)} m`, onInput: (v) => ((s.lg = v), place()) });
        panel.readouts([
          { id: "band", label: "Band" },
          { id: "f", label: "Frequency f = c ÷ λ" },
          { id: "use", label: "Used for" },
        ]);
        panel.answer({
          id: "ans",
          label: "Example 10: wavelength of a 6 × 10¹⁴ Hz wave",
          unit: "m",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number, e.g. 5.0e-7." };
            const want = C / 6e14;
            if (Math.abs(v - want) / want < 0.01) {
              panel.win();
              return { ok: true, msg: "Correct: λ = c ÷ f = 3 × 10⁸ ÷ 6 × 10¹⁴ = 5 × 10⁻⁷ m = 500 nm: visible light (green)." };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            return { ok: false, msg: "λ = c ÷ f, with c = 3 × 10⁸ m/s." };
          },
        });
        panel.heading("Thunder and lightning (Example 4)");
        panel.button({
          id: "storm",
          label: "Watch the storm ⚡",
          onClick: () => {
            s.dist = Math.round(500 + rnd() * 2500);
            s.storm = 0;
            s.thunderT = s.dist / V_AIR;
            s.heard = false;
            const a = cloud.position.clone().add(new V3(0, -0.1, 0)),
              b = new V3(SX, 0.82, SZ + 0.2);
            const pts = [a];
            for (let k = 1; k < 6; k++) pts.push(a.clone().lerp(b, k / 6).add(new V3((rnd() - 0.5) * 0.12, 0, 0)));
            pts.push(b);
            bolt.userData.setPath(pts);
          },
        });
        panel.readouts([{ id: "storm", label: "Storm" }], "Stopwatch");
      },
      refresh(panel) {
        const L = lam();
        const b = bandOf(L);
        panel.set("band", `<b>${b.name}</b>`);
        panel.set("f", `3 × 10⁸ ÷ ${PW.sci(L, 2)} = <b>${PW.sci(C / L, 2)} Hz</b>`);
        panel.set("use", b.use);
        panel.set(
          "storm",
          s.storm === null
            ? "press the button, then time the gap"
            : !s.heard
              ? `flash! … ${s.storm.toFixed(1)} s and counting`
              : `thunder after <b>${s.thunderT.toFixed(1)} s</b> → the storm is 340 × ${s.thunderT.toFixed(1)} ≈ <b>${Math.round(340 * s.thunderT)} m</b> away (light arrives almost instantly)`,
        );
      },
    });
    st.debug = { s, bandOf, lam };
  }
})();
