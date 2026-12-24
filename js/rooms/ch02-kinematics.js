/* Room 2: Kinematics in One Dimension (notes Chapter 2). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right = the positive direction

  PW.registerRoom({
    index: 1,
    title: "Kinematics in One Dimension",
    short: "Motion",
    color: "#2ec4b6",
    summary: ["Distance vs displacement, speed vs velocity", "Gradient and area on motion graphs", "Free fall: +10 m/s every second"],
    // Quests: each is one of this room's challenges plus a question from Tutorial 2 (answers from its
    // key, checked against the corrected worked solutions). Not used, because a station shows them:
    // C2 (the drag strip's own challenge; its readout prints the 2.4 s and the 30 m) and Practice 8
    // (the drop tower's answer box). Order follows the notes' pages: walk, graphs, acceleration, free fall.
    // Megan also looks after Room 7.
    quest: {
      giver: { who: "megan", name: "Megan", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Megan. This room is Chapter 2: motion in a straight line, from distance and displacement to free fall.",
        "There are four quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the drop tower, is the room trial.",
      ],
      again: "Welcome back to the motion room.",
      outro: "That's every quest in the motion room. Distance, velocity, acceleration and free fall: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch2-walk", "ch2-graph", "ch2-drag", "ch2-drop"],
      // Explorer (unlocks when every quest here is done): free fall worked backwards from a speed
      explorer: {
        station: "ch2-drop",
        title: "Hit the bottom at 6.0 m/s",
        task: "In the <b>vacuum</b>, drop the ball from the height that makes it hit the bottom at exactly <b>6.0 m/s</b>.",
        hint: "First find how long it must fall (v = gt), then the distance = area under the v-t graph (½ × t × v).",
        done: "t = v ÷ g = 6.0 ÷ 10 = 0.60 s, and the distance fallen is ½ × 0.60 × 6.0 = 1.8 m.",
        check(st) {
          const s = st.debug.s;
          return !!s.landed && !s.air && Math.abs(s.landed.v - 6.0) <= 0.05;
        },
      },
      questions: {
        "ch2-walk": {
          when: "before",
          type: "mcq",
          source: "Tutorial 2, A1",
          prompt: "A man walks <b>to and fro 4 times</b> along a straight track <b>20 m</b> long. What are his total <b>distance</b> travelled and his <b>displacement</b>? (Walk a journey here to see how the two can differ.)",
          choices: ["80 m and 0 m", "160 m and 160 m", "160 m and 0 m", "20 m and 0 m"],
          answer: 2,
          hint: "One trip “to and fro” is there and back again. How long is that, and where does he end up?",
          mistakes: [
            { answer: 0, feedback: "That counts 4 lengths of the track. Each to and fro is there and back: 20 m + 20 m = 40 m, and he does it 4 times." },
            { answer: 1, feedback: "160 m is the distance. Displacement is the straight line from start to finish, and he finishes where he started." },
            { answer: 3, feedback: "20 m is one length of the track. Distance adds up every metre he walks." },
          ],
          explain: "Each to and fro is 20 m there and 20 m back = 40 m, so 4 of them make 4 × 40 = 160 m of distance. He finishes where he started, so his displacement is 0 m.",
        },
        "ch2-graph": {
          when: "after",
          type: "num",
          source: "Tutorial 2, B1(c)",
          prompt: "A boy travels along a straight road at <b>2.5 m s⁻¹ for 2.0 minutes</b>, stops for <b>1 minute</b>, then goes on in the same direction at <b>5.0 m s⁻¹ for 3.0 minutes</b>. Find his <b>average velocity</b> for the whole journey. (Picture his velocity-time graph: the area under it is his displacement.)",
          answer: 3.33,
          units: "m s⁻¹",
          hint: "Displacement = area under the velocity-time graph. Work in seconds: 2.5 × 120 s, then nothing for the stop, then 5.0 × 180 s.",
          hint2: "300 m + 0 + 900 m = 1200 m, in 2 + 1 + 3 = 6 minutes = 360 s. Divide the displacement by the time.",
          mistakes: [
            { answer: 3.75, feedback: "That is the average of 2.5 and 5.0. The two parts last different times, so use total displacement ÷ total time." },
            { answer: 4, feedback: "You left out the minute he stopped. The stop still counts in the total time: 6.0 minutes = 360 s." },
            { answer: 200, feedback: "That is metres per minute (1200 m ÷ 6 min). Change the time to seconds." },
          ],
          explain: "Change the minutes to seconds. Displacement = area under the velocity-time graph = 2.5 × 120 + 0 × 60 + 5.0 × 180 = 300 + 0 + 900 = 1200 m. Total time = 120 + 60 + 180 = 360 s. Average velocity = 1200 ÷ 360 = 3.33 m s⁻¹, in his direction of travel.",
        },
        "ch2-drag": {
          when: "after",
          type: "num",
          source: "Tutorial 2, C1(c)",
          prompt: "A Shinkansen train needs <b>8000 m</b> to speed up uniformly from rest to its top speed of <b>300 km h⁻¹</b>. How long does it take to travel the 8000 m? Give your answer in <b>minutes</b>.",
          answer: 3.2,
          units: "min",
          hint: "Change 300 km h⁻¹ to m s⁻¹ first. The train starts from rest, so the distance is the triangle under its speed-time graph: ½ × t × v.",
          hint2: "300 km h⁻¹ = 300 000 m ÷ 3600 s = 83.3 m s⁻¹, so 8000 = ½ × t × 83.3. Find t in seconds, then divide by 60.",
          mistakes: [
            { answer: 192, feedback: "192 s is right, but the answer is in minutes: divide by 60." },
            { answer: 1.6, feedback: "You divided 8000 m by the top speed. The train starts from rest, so its average speed is only half of 83.3 m s⁻¹." },
            { answer: 53.3, feedback: "You used 300 as if it were in m s⁻¹. Change km h⁻¹ to m s⁻¹ first: 300 ÷ 3.6 = 83.3 m s⁻¹." },
            { answer: 0.889, feedback: "You used 300 as if it were in m s⁻¹. Change km h⁻¹ to m s⁻¹ first: 300 ÷ 3.6 = 83.3 m s⁻¹." },
          ],
          explain: "300 km h⁻¹ = 300 000 m ÷ 3600 s = 83.3 m s⁻¹. The train starts from rest and speeds up uniformly, so the distance is the triangle under its speed-time graph: 8000 = ½ × t × 83.3, which gives t = 192 s = 3.2 min.",
        },
        "ch2-drop": {
          when: "after",
          type: "num",
          source: "Tutorial 2, C7",
          prompt: "Object A is released from rest <b>80 m</b> above the ground, and object B from rest <b>40 m</b> above the ground, at the same time. Ignore air resistance. What is the <b>difference in their speeds</b> just before each one hits the ground?",
          answer: 11.7,
          units: "m s⁻¹",
          hint: "Each object falls from rest, so v = 10t, and its height is the area under its speed-time graph: ½ × t × 10t = 5t². Find each fall time first.",
          hint2: "A: 5t² = 80, so t = 4.0 s and v = 40 m s⁻¹. Do the same for B's 40 m, then subtract.",
          mistakes: [
            { answer: 20, feedback: "Half the height does not give half the speed. Work out each fall time first, then each speed." },
            { answer: 0, feedback: "Both speed up by 10 m s⁻¹ every second, but B has the shorter fall, so it lands first, with less time to speed up." },
            { answer: 40, feedback: "40 m s⁻¹ is A's speed. Now find B's and subtract." },
            { answer: 28.3, feedback: "28.3 m s⁻¹ is B's speed. Now find A's and subtract." },
          ],
          explain: "Height = area under the speed-time graph = ½ × t × 10t = 5t². A: 5t² = 80, so t = 4.0 s and v = 10 × 4.0 = 40 m s⁻¹. B: 5t² = 40, so t = 2.83 s and v = 10 × 2.83 = 28.3 m s⁻¹. The difference is 40 − 28.3 = 11.7 m s⁻¹.",
        },
      },
    },
    build(ctx) {
      walkLine(ctx);
      graphCart(ctx);
      dragStrip(ctx);
      dropTower(ctx);
      ctx.chalkboard(-7.0, 12.6, Math.PI - 0.6, ["Motion", "speed = distance ÷ time", "a = (v − u) ÷ t", "p–t gradient = v", "v–t area = displacement", "free fall: g = 10 m/s²"]);
    },
  });

  const flatText = (text, size, color, w, h) => {
    const t = kit.textPlane([{ text, size, bold: true, align: "center", color }], w, h, { transparent: true, valign: "middle" });
    t.rotation.set(-Math.PI / 2, 0, Math.PI); // lies flat, reads upright from the door side
    return t;
  };

  // ---------------------------------------------------------------------------------------
  // Station A: walk the line: distance vs displacement, speed vs velocity (2.1, 2.2)
  // ---------------------------------------------------------------------------------------
  function walkLine(ctx) {
    const LZ = 9.0;
    const X = (p) => RT * p; // number-line position (m, right +) -> local x
    ctx.batch.box(11, 0.02, 0.5, kit.mat("#1f2a33", { rough: 0.8 }), 0, 0.01, LZ);
    for (let p = -5; p <= 5; p++) {
      ctx.batch.box(0.03, 0.022, p === 0 ? 0.5 : 0.3, kit.mat(p === 0 ? "#ffd166" : "#e8eef3"), X(p), 0.012, LZ);
      const t = flatText(p === 0 ? "0" : `${p > 0 ? "+" : "−"}${Math.abs(p)}`, 70, p === 0 ? "#ffd166" : "#e8eef3", 0.45, 0.28);
      t.position.set(X(p), 0.025, LZ - 0.45);
      ctx.group.add(t);
    }
    const tagL = flatText("← negative", 50, "#ff8c8c", 1.2, 0.26);
    tagL.position.set(X(-4), 0.025, LZ + 0.5);
    const tagR = flatText("positive →", 50, "#8cffb0", 1.2, 0.26);
    tagR.position.set(X(4), 0.025, LZ + 0.5);
    ctx.group.add(tagL, tagR);
    const walker = kit.human("leonard") || kit.person("#2ec4b6"); // a real person (Mixamo), walking the line
    ctx.group.add(walker);
    const disp = kit.arrow("#35c46a", { label: "displacement", radius: 0.03, labelHeight: 0.14 });
    ctx.group.add(disp);
    const trail = new THREE.Group();
    ctx.group.add(trail);
    const trips = {
      ex1: [
        { dx: -3, t: 2 },
        { dx: 0, t: 4 },
        { dx: 5, t: 6 },
      ],
      ex2: [
        { dx: 2, t: 2 },
        { dx: -3, t: 3 },
        { dx: -1, t: 1 },
      ],
    };
    const s = { trip: "ex1", legs: trips.ex1, t: 0, running: false, okS: false, okV: false };
    const total = () => s.legs.reduce((a, l) => a + l.t, 0);
    const stateAt = (t) => {
      let p = 0,
        dist = 0,
        v = 0;
      for (const l of s.legs) {
        const k = Math.min(1, Math.max(0, t / l.t));
        p += l.dx * k;
        dist += Math.abs(l.dx) * k;
        if (t > 0 && t <= l.t) v = l.dx / l.t;
        t -= l.t;
      }
      return { p, dist, v };
    };
    function drawTrail() {
      trail.clear();
      let p = 0,
        y = 0.35;
      s.legs.forEach((l) => {
        if (l.dx === 0) return;
        const a = kit.arrow("#8fd3ff", { radius: 0.014, headMax: 0.12 });
        a.userData.set(new V3(X(p), y, LZ + 0.9), new V3(X(l.dx), 0, 0));
        trail.add(a);
        p += l.dx;
        y += 0.18;
      });
    }
    function place() {
      const st = stateAt(s.t);
      walker.position.set(X(st.p), 0, LZ - 0.05);
      // person faces local +z; moving right (+p) means local -x
      walker.rotation.y = st.v > 0 ? -Math.PI / 2 : st.v < 0 ? Math.PI / 2 : Math.PI;
      if (walker.userData.play) {
        // the walk cycle strides ~1.3 m/s: play it at the actual speed so the feet don't slide
        walker.position.y = 0;
        walker.userData.play(st.v !== 0 ? "Walk" : "Idle", 0.25, st.v !== 0 ? PW.clamp(Math.abs(st.v) / 1.3, 0.5, 1.6) : 1);
      } else walker.position.y = st.v !== 0 ? Math.abs(Math.sin(s.t * 9)) * 0.04 : 0;
      disp.userData.set(new V3(0, 1.95, LZ), new V3(X(st.p), 0, 0), `${st.p >= 0 ? "+" : "−"}${Math.abs(st.p).toFixed(1)} m`);
    }
    drawTrail();
    place();
    const st = ctx.station({
      id: "ch2-walk",
      title: "Walk the line: distance vs displacement",
      topic: "2.1 & 2.2",
      at: [0, 7.1],
      view: { pos: [0.2, 3.0, 5.3], look: [0.2, 0.8, LZ] },
      notes: "Ch 2 Examples 1–3",
      applet: "1d_horizontal_motion.html",
      intro:
        "<b>Distance</b> is the length of the path you actually walked (a scalar). <b>Displacement</b> is the straight arrow from start to finish, with a direction: here right is positive. So <b>average speed</b> = distance ÷ time, but <b>average velocity</b> = displacement ÷ time, and they can be very different.",
      challenge: "Ch 2 Examples 1 and 3: the man walks 3.0 m left in 2.0 s, stops for 4.0 s, then walks 5.0 m right in 6.0 s. Work out his <b>average speed</b> and his <b>average velocity</b>.",
      update(dt) {
        if (!s.running) return;
        s.t = Math.min(total(), s.t + dt);
        if (s.t >= total()) s.running = false;
        place();
      },
      build(panel) {
        panel.choice({
          id: "trip",
          label: "Journey",
          value: s.trip,
          options: [
            { value: "ex1", label: "Examples 1 & 3" },
            { value: "ex2", label: "Example 2" },
          ],
          onChange: (v) => {
            s.trip = v;
            s.legs = trips[v];
            s.t = 0;
            s.running = false;
            drawTrail();
            place();
          },
        });
        const row = panel.row();
        panel.button({ id: "go", label: "Walk ▶", kind: "go", row, onClick: () => ((s.t = 0), (s.running = true)) });
        panel.button({ id: "end", label: "Skip to end", row, onClick: () => ((s.t = total()), (s.running = false), place()) });
        panel.readouts([
          { id: "t", label: "Time" },
          { id: "dist", label: "Distance travelled" },
          { id: "disp", label: "Displacement" },
          { id: "spd", label: "Average speed" },
          { id: "vel", label: "Average velocity" },
        ]);
        panel.answer({
          id: "aS",
          label: "Average speed for Examples 1 & 3",
          unit: "m/s",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            s.okS = Math.abs(v - 8 / 12) <= 0.01;
            if (s.okS && s.okV) panel.win();
            if (!s.okS) panel.miss({}); // one wrong answer = one try (a blank box is not)
            return s.okS ? { ok: true, msg: "Yes: distance 3.0 + 5.0 = 8.0 m in 12 s → 0.667 m/s." } : { ok: false, msg: "Speed uses the whole path length, and the total time including the stop." };
          },
        });
        panel.answer({
          id: "aV",
          label: "Average velocity for Examples 1 & 3 (+ = right)",
          unit: "m/s",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            s.okV = Math.abs(v - 2 / 12) <= 0.01;
            if (s.okS && s.okV) panel.win();
            if (!s.okV) panel.miss({}); // one wrong answer = one try (a blank box is not)
            return s.okV ? { ok: true, msg: "Yes: displacement −3.0 + 5.0 = +2.0 m in 12 s → 0.167 m/s to the right." } : { ok: false, msg: "Velocity uses displacement (start to finish, with a sign), not the path length." };
          },
        });
      },
      refresh(panel) {
        const q = stateAt(s.t);
        const T = Math.max(s.t, 1e-9);
        panel.set("t", `${s.t.toFixed(1)} s of ${total()} s`);
        panel.set("dist", `${q.dist.toFixed(1)} m`);
        panel.set("disp", `${q.p >= 0 ? "+" : "−"}${Math.abs(q.p).toFixed(1)} m (${q.p > 0 ? "right" : q.p < 0 ? "left" : "back at the origin"})`);
        // On the challenge's own journey the two averages are its answers, so each stays hidden until
        // it has been worked out and typed in. The other journey shows them while it plays.
        const ask = s.trip === "ex1" && !PW.progress.isDone(st.id);
        const hidden = "<b>?</b> (work it out and type it below)";
        panel.set("spd", s.t <= 0 ? "—" : ask && !s.okS ? hidden : `${q.dist.toFixed(1)} ÷ ${s.t.toFixed(1)} = <b>${(q.dist / T).toFixed(3)} m/s</b>`);
        panel.set("vel", s.t <= 0 ? "—" : ask && !s.okV ? hidden : `${q.p.toFixed(1)} ÷ ${s.t.toFixed(1)} = <b>${(q.p / T).toFixed(3)} m/s</b>`);
      },
    });
    st.debug = { s, stateAt };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: graph-matching cart: position-time and velocity-time graphs (2.4, 2.5)
  // ---------------------------------------------------------------------------------------
  function graphCart(ctx) {
    const LZ = 13.4,
      RANGE = 3,
      DUR = 10;
    const X = (p) => RT * p;
    // an aluminium dynamics track on low feet, rubber end stops, and a motion sensor at the left end
    const alu = kit.mat("#c4c9ce", { metal: 0.95, rough: 0.28 });
    const blk = kit.mat("#1d2126", { rough: 0.6 });
    ctx.batch.box(RANGE * 2 + 1, 0.035, 0.5, alu, 0, 0.0475, LZ);
    for (const dz of [-0.15, 0.15]) ctx.batch.box(RANGE * 2 + 0.9, 0.025, 0.035, alu, 0, 0.078, LZ + dz);
    for (const x of [-(RANGE + 0.3), 0, RANGE + 0.3]) ctx.batch.box(0.12, 0.03, 0.55, blk, x, 0.015, LZ);
    for (const sx of [-1, 1]) {
      ctx.batch.box(0.06, 0.12, 0.46, blk, sx * (RANGE + 0.47), 0.12, LZ);
      ctx.batch.cyl(0.035, 0.035, 0.04, kit.mat("#b22222", { rough: 0.9 }), sx * (RANGE + 0.42), 0.13, LZ, 14, 0, Math.PI / 2);
    }
    const sensor = new THREE.Group();
    const sBody = new THREE.Mesh(kit.boxGeo(0.12, 0.11, 0.1, 0.012), kit.mat("#27313a", { rough: 0.5 }));
    const sDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 24), kit.mat("#c9a14a", { metal: 1, rough: 0.35 }));
    sDisc.rotation.z = Math.PI / 2;
    sDisc.position.x = RT * -0.06;
    sensor.add(sBody, sDisc);
    sensor.position.set(X(-RANGE - 0.62), 0.16, LZ);
    sensor.rotation.y = Math.PI; // transducer faces along the track, towards +p
    ctx.group.add(sensor);
    const sTag = kit.label("motion sensor", { height: 0.08 });
    sTag.position.set(X(-RANGE - 0.62), 0.36, LZ);
    ctx.group.add(sTag);
    for (let p = -RANGE; p <= RANGE; p++) {
      const t = flatText(`${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p)} m`, 60, "#e8eef3", 0.6, 0.25);
      t.position.set(X(p), 0.06, LZ - 0.5);
      ctx.group.add(t);
    }
    // a dynamics trolley: aluminium chassis, moulded plastic body, rubber wheels on steel hubs,
    // and a card "sail" for the motion sensor to bounce its ultrasound off
    const cart = new THREE.Group();
    const chassis = new THREE.Mesh(kit.boxGeo(0.46, 0.035, 0.3, 0.01), alu);
    chassis.position.y = 0.105;
    const body = new THREE.Mesh(kit.boxGeo(0.42, 0.07, 0.26, 0.025), new THREE.MeshPhysicalMaterial({ color: "#2ec4b6", roughness: 0.35, clearcoat: 0.6 }));
    body.position.y = 0.155;
    cart.add(chassis, body);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const w = new THREE.Group();
        const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.013, 8, 18), kit.mat("#15181c", { rough: 0.85 }));
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 14), kit.mat("#b9c0c7", { metal: 1, rough: 0.25 }));
        hub.rotation.x = Math.PI / 2;
        w.add(tyre, hub);
        w.position.set(sx * 0.16, 0.046, sz * 0.15);
        cart.add(w);
      }
    const sail = new THREE.Mesh(kit.boxGeo(0.006, 0.2, 0.22, 0.002), kit.mat("#f4f1ea", { rough: 0.8 }));
    sail.position.set(RT * 0.2, 0.29, 0);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 8), alu);
    mast.position.set(RT * 0.2, 0.19, 0);
    cart.add(mast, sail);
    for (const c of cart.children) c.position.y += 0.04; // wheels roll on the rail tops (0.09 m), cart origin stays at 0.05
    ctx.group.add(cart);
    const gp = kit.graph({ width: 3.0, height: 1.7, title: "position-time", xLabel: "t / s", yLabel: "p / m", xRange: [0, DUR], yRange: [-3, 3] });
    const gv = kit.graph({ width: 3.0, height: 1.7, title: "velocity-time", xLabel: "t / s", yLabel: "v / m s⁻¹", xRange: [0, DUR], yRange: [-1.2, 1.2] });
    gp.group.position.set(1.65, 2.5, LZ + 1.6);
    gv.group.position.set(-1.65, 2.5, LZ + 1.6);
    gp.group.rotation.y = gv.group.rotation.y = Math.PI;
    ctx.group.add(gp.group, gv.group);
    for (const x of [1.65, -1.65]) ctx.batch.box(0.08, 1.65, 0.08, kit.mat("#2e343b"), x, 0.83, LZ + 1.62);
    const target = (t) => (t < 3 ? 0.5 * t : t < 5 ? 1.5 : t < 9 ? 1.5 - 0.75 * (t - 5) : -1.5);
    const targetV = (t) => (t < 3 ? 0.5 : t < 5 ? 0 : t < 9 ? -0.75 : 0);
    const sT = gp.series("target", "#9aa6b2", 4);
    sT.dashed = true;
    for (let t = 0; t <= DUR + 1e-9; t += 0.05) sT.data.push([t, target(t)]);
    const sP = gp.series("you", "#ffd166", 5);
    const sV = gv.series("you", "#ffd166", 5);
    gv.state.shade = { data: [], color: "rgba(255,209,102,0.25)" };
    // run: one object per run, so a failed run is counted as one quest try however often it re-checks
    const s = { v: 0, p: 0, t: 0, running: false, err: 0, n: 0, result: null, auto: false, run: {} };
    function reset() {
      s.run = {};
      s.v = 0;
      s.p = 0;
      s.t = 0;
      s.running = false;
      s.err = 0;
      s.n = 0;
      s.result = null;
      sP.data.length = 0;
      sV.data.length = 0;
      gv.state.shade.data = [];
      gp.draw();
      gv.draw();
      cart.position.set(X(0), 0.05, LZ);
    }
    reset();
    const stepper = PW.makeStepper(1 / 120);
    let lastPlot = -1;
    const st = ctx.station({
      id: "ch2-graph",
      title: "Graph-matching cart",
      topic: "2.4 & 2.5",
      at: [0.8, 11.6],
      view: { pos: [0.6, 3.1, 10.1], look: [0.6, 1.5, LZ + 0.9] },
      notes: "Ch 2 position-time & velocity-time graphs, Practice 3–5",
      applet: "multi-stage-1d-motion-v2.html",
      intro:
        "On a <b>position-time graph</b> the <b>gradient is the velocity</b>: steep = fast, flat = stopped, sloping down = moving left. On a <b>velocity-time graph</b> the <b>area under the line is the displacement</b> (the shaded area).",
      challenge: "Press Start, then drive the cart by picking velocities so your yellow line <b>follows the grey dashed target</b> on the position-time graph. Average error must be under <b>0.20 m</b>.",
      update(dt) {
        if (!s.running) return;
        stepper(dt, (h) => {
          if (s.t >= DUR) return;
          if (s.auto) s.v = targetV(s.t);
          s.p = PW.clamp(s.p + s.v * h, -RANGE, RANGE);
          s.t += h;
          s.err += Math.abs(s.p - target(s.t));
          s.n++;
        });
        if (s.t >= DUR) {
          s.running = false;
          s.result = s.err / s.n;
        }
        cart.position.set(X(s.p), 0.05, LZ);
        if (s.t - lastPlot > 0.05 || !s.running) {
          lastPlot = s.t;
          sP.data.push([s.t, s.p]);
          sV.data.push([s.t, s.v]);
          gv.state.shade.data.push([s.t, s.v]);
          gp.draw();
          gv.draw();
        }
      },
      build(panel) {
        panel.choice({
          id: "v",
          label: "Cart velocity (+ = right)",
          value: 0,
          options: [-1, -0.75, -0.5, 0, 0.5, 0.75, 1].map((v) => ({ value: v, label: `${v > 0 ? "+" : ""}${v}` })),
          onChange: (v) => (s.v = v),
        });
        const row = panel.row();
        panel.button({
          id: "go",
          label: "Start ▶",
          kind: "go",
          row,
          onClick: () => {
            reset();
            lastPlot = -1;
            s.v = panel.reg.controls.v.get();
            s.running = true;
          },
        });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "t", label: "Time" },
          { id: "p", label: "Position" },
          { id: "grad", label: "Gradient of p-t = velocity" },
          { id: "area", label: "Area under v-t = displacement" },
          { id: "err", label: "Your average error" },
        ]);
      },
      refresh(panel) {
        panel.set("t", `${s.t.toFixed(1)} s / ${DUR} s`);
        panel.set("p", `${s.p >= 0 ? "+" : "−"}${Math.abs(s.p).toFixed(2)} m`);
        panel.set("grad", `${s.v >= 0 ? "+" : "−"}${Math.abs(s.v).toFixed(2)} m/s`);
        panel.set("area", `${s.p >= 0 ? "+" : "−"}${Math.abs(s.p).toFixed(2)} m`);
        panel.set("err", s.result !== null ? `<b>${s.result.toFixed(2)} m</b>` : s.n ? `${(s.err / s.n).toFixed(2)} m so far` : "—");
        if (s.result !== null && s.result < 0.2) panel.win();
        else if (s.result !== null) {
          panel.status("Too far off. Watch when the target line changes slope, and switch velocity then.", "warn");
          panel.miss(s.run); // a failed run = one try
        }
      },
    });
    st.debug = { s, reset, target };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: 1:20 scale drag strip: acceleration, deceleration, stopping distance (2.3)
  // ---------------------------------------------------------------------------------------
  function dragStrip(ctx) {
    const RX = 5.8,
      Z0 = 15.4,
      LEN = 6.2,
      H = 0.85,
      SC = 1 / 20; // model metres per real metre
    ctx.table(RX, Z0 + LEN / 2, 1.0, LEN + 0.2, H - 0.02, { top: kit.mat("#2e343b", { rough: 0.9 }) });
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, LEN),
      new THREE.MeshStandardMaterial({
        roughness: 0.9,
        map: (() => {
          const c = document.createElement("canvas");
          c.width = 64;
          c.height = 1024;
          const x = c.getContext("2d");
          x.fillStyle = "#3b3f45";
          x.fillRect(0, 0, 64, 1024);
          x.fillStyle = "#f4f1ea";
          for (let y = 0; y < 1024; y += 64) x.fillRect(30, y, 4, 34);
          x.fillRect(2, 0, 3, 1024);
          x.fillRect(59, 0, 3, 1024);
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          return t;
        })(),
      }),
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(RX, H - 0.01, Z0 + LEN / 2);
    ctx.group.add(road);
    for (let m = 0; m <= 120; m += 20) {
      const t = flatText(`${m} m`, 60, "#ffd166", 0.5, 0.22);
      t.position.set(RX + 0.5, H, Z0 + m * SC);
      ctx.group.add(t);
    }
    const scaleTag = kit.label("Scale model 1 : 20", { height: 0.13 });
    scaleTag.position.set(RX, H + 0.45, Z0 - 0.1);
    ctx.group.add(scaleTag);
    // a 1:20 scale model saloon (4.5 m real -> 22.5 cm); the wrapper takes the crash crumple
    const car = new THREE.Group();
    car.add(kit.car("#c8102e", 4.5 * SC));
    ctx.group.add(car);
    const brick = (() => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 128;
      const x = c.getContext("2d");
      x.fillStyle = "#d9d2c4";
      x.fillRect(0, 0, 256, 128);
      for (let r = 0; r < 8; r++)
        for (let k = -1; k < 5; k++) {
          const sh = 0.8 + ((r * 7 + k * 13) % 5) * 0.06;
          x.fillStyle = `rgb(${Math.round(168 * sh)},${Math.round(74 * sh)},${Math.round(52 * sh)})`;
          x.fillRect(k * 60 + (r % 2 ? 30 : 0) + 2, r * 16 + 2, 56, 12);
        }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const wall = new THREE.Mesh(kit.boxGeo(0.7, 0.18, 0.08, 0.005), kit.mat("#ffffff", { rough: 0.9, map: brick }));
    const walker = kit.human("leonard", { height: 1.75 * SC, clip: "Walk" }) || kit.person("#ffd166", { scale: SC * 1.0 }); // a 1:20 pedestrian
    ctx.group.add(wall, walker);
    const graph = kit.graph({ width: 2.6, height: 1.5, title: "Car: velocity-time", xLabel: "t / s", yLabel: "v / m s⁻¹", xRange: [0, 6], yRange: [0, 35] });
    // beside the far half of the road, facing back towards the console
    graph.group.position.set(RX - 1.7, 1.75, Z0 + 5.0);
    graph.group.rotation.y = Math.PI + 0.12;
    ctx.group.add(graph.group);
    ctx.batch.box(0.08, 1.0, 0.08, kit.mat("#2e343b"), RX - 1.7, 0.5, Z0 + 5.02);
    const sv = graph.series("", "#ffd166", 5);
    graph.state.shade = { data: [], color: "rgba(255,209,102,0.25)" };

    const DEC_J = (25 * 25) / (2 * 30); // Tutorial C2: 25 m/s to rest in 30 m -> 10.4 m/s²
    const s = { mode: "f1", t: 0, x: 0, v: 0, a: 0, running: false, phase: "", brakeT: null, walkerT: null, walkerX: 80, result: null, hit: false };
    function reset() {
      s.t = 0;
      s.x = 0;
      s.running = false;
      s.brakeT = null;
      s.walkerT = null;
      s.result = null;
      s.hit = false;
      s.v = s.mode === "f1" ? 0 : s.mode === "crash" ? 20 : 25;
      s.a = 0;
      s.phase = "ready";
      sv.data.length = 0;
      graph.state.shade.data = [];
      graph.state.yRange = [0, 35];
      graph.draw();
      wall.visible = s.mode === "crash";
      wall.position.set(RX, H + 0.09, Z0 + 60 * SC + 0.15);
      walker.visible = false;
      car.scale.set(1, 1, 1);
      place();
    }
    function place() {
      car.position.set(RX, H, Z0 + s.x * SC + 0.11);
      if (s.walkerT !== null) {
        walker.visible = true;
        const k = Math.min(1, (s.t - s.walkerT) / 1.0);
        walker.position.set(RX + 0.45 - 0.45 * k, H, Z0 + s.walkerX * SC);
        walker.rotation.y = -Math.PI / 2; // walking towards local -x, across the road
        if (walker.userData.play) walker.userData.play(k < 1 ? "Walk" : "Idle", 0.2);
      }
    }
    const brake = () => {
      // only once someone has stepped out: a brake pressed before that would stop the car short and
      // win the challenge without reacting to anything
      if (s.mode !== "jay" || !s.running || s.brakeT !== null || s.walkerT === null) return;
      s.brakeT = s.t;
    };
    const stepper = PW.makeStepper(1 / 480);
    let lastPlot = -1;
    const st = ctx.station({
      id: "ch2-drag",
      title: "Drag strip: acceleration",
      topic: "2.3",
      at: [RX - 0.1, 13.6],
      view: { pos: [RX - 1.3, 2.25, 13.9], look: [RX, 0.9, Z0 + 2.6] },
      notes: "Ch 2 Examples 6–7, Tutorial C2",
      intro:
        "<b>Acceleration</b> is how fast velocity changes: <b>a = (v − u) ÷ t</b>, in m/s². It is the <b>gradient</b> of the velocity-time graph. Slowing down (deceleration) is a negative gradient, and the area under the graph is still the distance.",
      challenge: "Jaywalker mode (Tutorial C2): the car does 25 m/s and needs <b>30 m</b> to stop. When someone steps out, hit <b>BRAKE</b> fast enough to stop before them.",
      update(dt) {
        if (!s.running) return;
        stepper(dt, (h) => {
          if (!s.running) return;
          if (s.mode === "f1") {
            s.a = s.t < 3 ? 10 : 0; // Example 6: 0 -> 30 m/s in 3 s
            if (s.a > 0 && s.t + h > 3) {
              // end the launch at exactly t = 3 s: accumulated float time let a 1441st step of
              // 1/480 s through, and the car topped out at 30.02 m/s instead of 30
              const h1 = 3 - s.t;
              s.x += s.v * h1 + 0.5 * s.a * h1 * h1;
              s.v += s.a * h1;
              s.t = 3;
              h -= h1;
              s.a = 0;
            }
          } else if (s.mode === "crash") {
            if (s.x >= 60 - 1e-9 && s.v > 0) s.a = -40; // Example 7: 20 m/s to rest in 0.50 s
            else s.a = 0;
          } else {
            if (s.walkerT === null && s.x >= 25) s.walkerT = s.t; // pedestrian steps out 55 m ahead
            s.a = s.brakeT !== null ? -DEC_J : 0;
          }
          const nv = s.v + s.a * h;
          if (nv <= 0 && s.a < 0) {
            const ts = s.v / -s.a;
            s.x += s.v * ts + 0.5 * s.a * ts * ts;
            s.t += ts;
            s.v = 0;
            s.running = false;
            s.result = { x: s.x, t: s.t };
            return;
          }
          s.x += s.v * h + 0.5 * s.a * h * h;
          s.v = nv;
          s.t += h;
          if (s.mode === "jay" && s.walkerT !== null && s.x + 2.2 >= s.walkerX) {
            s.hit = true;
            s.running = false;
            s.result = { x: s.x, t: s.t };
          }
          if (s.x > 118) {
            s.running = false;
            s.result = { x: s.x, t: s.t };
          }
        });
        if (s.mode === "crash" && s.x > 60) car.scale.set(1, 1, Math.max(0.6, 1 - (s.x - 60) * 0.08));
        if (s.t - lastPlot > 0.04 || !s.running) {
          lastPlot = s.t;
          sv.data.push([s.t, s.v]);
          graph.state.shade.data.push([s.t, s.v]);
          if (s.t > 6) graph.state.xRange = [0, Math.ceil(s.t)];
          graph.draw();
        }
        place();
      },
      build(panel) {
        panel.choice({
          id: "mode",
          label: "Scenario",
          value: s.mode,
          options: [
            { value: "f1", label: "F1 launch (Ex 6)" },
            { value: "crash", label: "Crash (Ex 7)" },
            { value: "jay", label: "Jaywalker (Tut C2)" },
          ],
          onChange: (v) => {
            s.mode = v;
            graph.state.xRange = [0, 6];
            reset();
          },
        });
        const row = panel.row();
        panel.button({
          id: "go",
          label: "Go ▶",
          kind: "go",
          row,
          onClick: () => {
            reset();
            lastPlot = -1;
            s.running = true;
          },
        });
        panel.button({ id: "brake", label: "BRAKE!", kind: "stop", row, onClick: brake });
        panel.readouts([
          { id: "v", label: "Speed" },
          { id: "a", label: "Acceleration (gradient)" },
          { id: "x", label: "Distance (area)" },
          { id: "note", label: "What the notes say" },
        ]);
      },
      refresh(panel) {
        panel.set("v", `${s.v.toFixed(1)} m/s`);
        panel.set("a", `${s.a >= 0 ? "" : "−"}${Math.abs(s.a).toFixed(1)} m/s²`);
        panel.set("x", `${s.x.toFixed(1)} m`);
        if (s.mode === "f1") panel.set("note", "a = (30 − 0) ÷ 3.0 = <b>10 m/s²</b>; area in the first 3 s = ½ × 3 × 30 = 45 m");
        else if (s.mode === "crash") panel.set("note", "a = (0 − 20) ÷ 0.50 = <b>−40 m/s²</b>: a deceleration of 40 m/s²");
        else
          panel.set(
            "note",
            s.brakeT !== null
              ? `reaction time ${(s.brakeT - s.walkerT).toFixed(2)} s · braking distance = ½ × 25 × ${(25 / DEC_J).toFixed(1)} = ${(0.5 * 25 * (25 / DEC_J)).toFixed(0)} m`
              : s.walkerT !== null
                ? "<b style='color:#ff6b6b'>BRAKE!</b>"
                : "Waiting… the pedestrian steps out 55 m ahead of the car",
          );
        if (s.mode === "jay" && s.result && !s.hit && s.brakeT !== null) panel.win();
        else if (s.mode === "jay" && s.hit) {
          panel.status("Too late! The pedestrian jumped clear, but in real life… Braking takes 30 m, so you must react within 1 s.", "bad");
          panel.miss(s.result); // one object per run: a hit is one try
        }
      },
    });
    reset();
    st.debug = { s, brake, DEC_J };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: drop tower: free fall, g = 10 m/s² (2.6)
  // ---------------------------------------------------------------------------------------
  function dropTower(ctx) {
    const TX = -5.6,
      TZ = 19.4,
      TOP = 4.9,
      R = 0.36;
    // a glass vacuum tube between turned brass end caps, pumped out by a rotary vacuum pump
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TOP, 48, 1, true), kit.glass({ opacity: 0.16 }));
    tube.position.set(TX, TOP / 2, TZ);
    tube.renderOrder = 2;
    ctx.group.add(tube);
    const brassMat = kit.mat("#c9a14a", { metal: 1, rough: 0.28 });
    const capLow = kit.lathe([[0, 0], [R + 0.16, 0], [R + 0.16, 0.05], [R + 0.1, 0.07], [R + 0.06, 0.13], [0, 0.13]], brassMat, 48);
    capLow.position.set(TX, 0, TZ);
    const capTop = kit.lathe([[0, 0], [R + 0.07, 0], [R + 0.1, 0.03], [R + 0.1, 0.14], [R + 0.06, 0.17], [0.06, 0.17], [0.05, 0.21], [0, 0.21]], brassMat, 48);
    capTop.position.set(TX, TOP - 0.02, TZ);
    ctx.group.add(capLow, capTop);
    ctx.collideCircle(TX, TZ, R + 0.2);
    const pump = new THREE.Group();
    const pBody = new THREE.Mesh(kit.boxGeo(0.42, 0.3, 0.26, 0.03), kit.mat("#2f5a8c", { rough: 0.45, metal: 0.3 }));
    pBody.position.y = 0.15;
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 24), kit.mat("#2b3036", { rough: 0.5, metal: 0.4 }));
    motor.rotation.z = Math.PI / 2;
    motor.position.set(0.3, 0.13, 0);
    const gauge = kit.lathe([[0, 0], [0.06, 0], [0.06, 0.03], [0, 0.03]], kit.mat("#d9dde1", { metal: 1, rough: 0.2 }), 24);
    gauge.rotation.x = -Math.PI / 2;
    gauge.position.set(0, 0.36, -0.12);
    pump.add(pBody, motor, gauge);
    pump.position.set(TX + RT * -0.85, 0, TZ + 0.45);
    pump.rotation.y = 0.5;
    ctx.group.add(pump);
    ctx.collideBox(TX + RT * -0.85, TZ + 0.45, 0.8, 0.4, 0.5);
    const hose = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(TX + RT * -0.62, 0.25, TZ + 0.38), new V3(TX + RT * -0.45, 0.06, TZ + 0.2), new V3(TX + RT * -0.35, 0.05, TZ), new V3(TX + RT * -(R + 0.14), 0.07, TZ)]), 24, 0.018, 8),
      kit.mat("#1b1d20", { rough: 0.7 }),
    );
    ctx.group.add(hose);
    // metre ruler on the tube
    const rulerX = TX + R + 0.05;
    ctx.batch.box(0.05, TOP, 0.02, kit.mat("#f2d16b"), rulerX, TOP / 2, TZ - 0.1);
    for (let hh = 0; hh <= 4.5 + 1e-9; hh += 0.5) {
      ctx.batch.box(0.1, 0.012, 0.025, kit.mat("#1b1b1b"), rulerX, hh + 0.12, TZ - 0.1);
      const l = kit.label(`${hh.toFixed(1)} m`, { height: 0.1 });
      l.position.set(rulerX + 0.22, hh + 0.12, TZ - 0.1);
      ctx.group.add(l);
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 20), kit.mat("#dfe3e7", { metal: 1, rough: 0.08 })); // polished steel ball bearing
    // a real-looking feather: quill + barbs painted on a cut-out card, falling flat
    const featherTex = (() => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 96;
      const x = c.getContext("2d");
      x.lineCap = "round";
      for (let i = 0; i < 90; i++) {
        const u = 28 + i * 2.3;
        const len = Math.sin((i / 90) * Math.PI) * 38 + 4;
        for (const side of [-1, 1]) {
          x.strokeStyle = `rgba(${240 - (i % 7) * 4},${236 - (i % 5) * 5},${226 - (i % 3) * 6},0.9)`;
          x.lineWidth = 1.4;
          x.beginPath();
          x.moveTo(u, 48);
          x.quadraticCurveTo(u + 10, 48 + side * len * 0.55, u + 20, 48 + side * len);
          x.stroke();
        }
      }
      x.strokeStyle = "#cbbfa6";
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(6, 48);
      x.lineTo(240, 48);
      x.stroke();
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.075), new THREE.MeshStandardMaterial({ map: featherTex, transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.9 }));
    feather.rotation.set(-Math.PI / 2 + 0.15, 0, 0.4);
    ctx.group.add(ball, feather);
    const ghosts = [];
    for (let k = 0; k < 12; k++) {
      const gh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), kit.matU("#8fd3ff", { opacity: 0.45, emissive: "#8fd3ff", emissiveIntensity: 0.4 }));
      gh.visible = false;
      ctx.group.add(gh);
      ghosts.push(gh);
    }
    // electromagnet release: a copper coil on an iron core, hanging from a rod through the top cap
    const magnet = new THREE.Group();
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 28), kit.mat("#b8692e", { metal: 0.9, rough: 0.35 }));
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.13, 16), kit.mat("#6f757c", { metal: 1, rough: 0.4 }));
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 8), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    magnet.add(coil, core, rod);
    magnet.userData.rod = rod;
    ctx.group.add(magnet);
    const graph = kit.graph({ width: 2.2, height: 1.3, title: "Ball: speed-time", xLabel: "t / s", yLabel: "v / m s⁻¹", xRange: [0, 1], yRange: [0, 10] });
    graph.group.position.set(TX + 1.6, 1.9, TZ + 0.3);
    graph.group.rotation.y = Math.PI - 0.5;
    ctx.group.add(graph.group);
    ctx.batch.box(0.08, 1.25, 0.08, kit.mat("#2e343b"), TX + 1.6, 0.63, TZ + 0.32);
    const sv = graph.series("", "#ffd166", 5);

    const Y0 = 0.12 + 0.06; // ball centre when resting on the floor pad
    // starts at 2.0 m, not 3.2 m: 3.2 m is the challenge's answer (½ × 10 × 0.80² = 3.2), so starting
    // there won the challenge with one press of Drop
    const s = { h: 2.0, air: false, t: 0, yb: 0, vb: 0, yf: 0, vf: 0, running: false, landed: null, strobe: 0, nG: 0 };
    function reset() {
      s.t = 0;
      s.yb = s.yf = s.h;
      s.vb = s.vf = 0;
      s.running = false;
      s.landed = null;
      s.strobe = 0;
      s.nG = 0;
      ghosts.forEach((gh) => (gh.visible = false));
      sv.data.length = 0;
      graph.state.xRange = [0, Math.max(0.5, Math.ceil(Math.sqrt((2 * s.h) / g) * 10) / 10 + 0.1)];
      graph.state.yRange = [0, Math.ceil(Math.sqrt(2 * g * s.h) + 1)];
      graph.draw();
      place();
    }
    function place() {
      ball.position.set(TX - 0.1, Y0 + s.yb, TZ);
      feather.position.set(TX + 0.12, Y0 + s.yf, TZ);
      magnet.position.set(TX, Y0 + s.h + 0.12, TZ);
      // the hanging rod reaches exactly up to the top cap, whatever the release height
      const rodLen = Math.max(0.05, TOP + 0.19 - (Y0 + s.h + 0.12 + 0.05));
      magnet.userData.rod.scale.y = rodLen;
      magnet.userData.rod.position.y = 0.05 + rodLen / 2;
    }
    reset();
    const stepper = PW.makeStepper(1 / 1000);
    const st = ctx.station({
      id: "ch2-drop",
      title: "Drop tower: free fall",
      topic: "2.6",
      at: [TX + 1.3, 17.3],
      face: 0.35,
      view: { pos: [TX + 1.9, 2.4, 16.2], look: [TX, 2.1, TZ] },
      notes: "Ch 2 Free fall, Try it!, Practice 8–9",
      applet: "free-fall-motion_g=10.html",
      intro:
        "In <b>free fall</b> only gravity acts, so every object speeds up by <b>g = 10 m/s every second</b> (the notes round 9.81 to 10). The blue ghosts are a <b>multi-flash photo</b>, one every 0.1 s: the gaps grow because the ball keeps getting faster. With <b>air</b>, a feather is held back by air resistance. In a <b>vacuum</b> it falls exactly like the ball.",
      challenge: "Using <b>v = gt</b> and distance = area under the v-t graph (½ × t × v), choose the release height that makes the fall take <b>exactly 0.80 s</b>. Drop it in the vacuum to check.",
      update(dt) {
        if (!s.running) return;
        stepper(dt, (h) => {
          if (!s.running) return;
          s.t += h;
          if (s.yb > 0) {
            s.vb += g * h; // falls; drag on a steel ball is negligible here
            s.yb -= s.vb * h;
            if (s.yb <= 0) {
              s.yb = 0;
              if (!s.landed) s.landed = { t: s.t, v: s.vb };
            }
          }
          if (s.yf > 0) {
            const k = s.air ? g / (0.55 * 0.55) : 0; // feather: terminal speed about 0.55 m/s in air (qualitative)
            s.vf += (g - k * s.vf * s.vf) * h;
            s.yf -= s.vf * h;
            if (s.yf <= 0) s.yf = 0;
          }
          if (s.t >= s.strobe + 0.1 - 1e-9 && s.yb > 0 && s.nG < ghosts.length) {
            s.strobe += 0.1;
            const gh = ghosts[s.nG++];
            gh.visible = true;
            gh.position.set(TX - 0.1, Y0 + s.yb, TZ);
          }
          if (s.yb <= 0 && s.yf <= 0) s.running = false;
          if (s.t > 12) s.running = false;
        });
        if (!s.landed || sv.data.length === 0 || sv.data[sv.data.length - 1][0] < s.landed.t) {
          sv.data.push([Math.min(s.t, s.landed ? s.landed.t : s.t), s.landed ? s.landed.v : s.vb]);
          graph.draw();
        }
        place();
      },
      build(panel) {
        panel.slider({ id: "h", label: "Release height", min: 0.5, max: 4.5, step: 0.1, value: s.h, fmt: (v) => `${v.toFixed(1)} m`, onInput: (v) => ((s.h = v), reset()) });
        panel.choice({
          id: "air",
          label: "Inside the tube",
          value: "vac",
          options: [
            { value: "vac", label: "Vacuum" },
            { value: "air", label: "Air" },
          ],
          onChange: (v) => ((s.air = v === "air"), reset()),
        });
        const row = panel.row();
        panel.button({ id: "go", label: "Drop ▼", kind: "go", row, onClick: () => (reset(), (s.running = true)) });
        panel.button({ id: "reset", label: "Reset", row, onClick: reset });
        panel.readouts([
          { id: "t", label: "Time" },
          { id: "v", label: "Ball speed v = gt" },
          { id: "d", label: "Distance fallen" },
          { id: "land", label: "Ball landed after" },
          { id: "feather", label: "Feather" },
        ]);
        panel.answer({
          id: "p8",
          label: "Practice 8: speed after 2.6 s of free fall?",
          unit: "m/s",
          onCheck: (v) => (Math.abs(v - 26) < 0.05 ? { ok: true, msg: "Yes: v = gt = 10 × 2.6 = 26 m/s (and it falls ½ × 2.6 × 26 = 33.8 m)." } : { ok: false, msg: "It gains 10 m/s every second: v = g × t." }),
        });
      },
      refresh(panel) {
        const tb = s.landed ? s.landed.t : s.t;
        const vb = s.landed ? s.landed.v : s.vb;
        panel.set("t", `${s.t.toFixed(2)} s`);
        panel.set("v", `10 × ${tb.toFixed(2)} = <b>${vb.toFixed(2)} m/s</b>`);
        panel.set("d", `½ × ${tb.toFixed(2)} × ${vb.toFixed(2)} = <b>${(0.5 * tb * vb).toFixed(2)} m</b>`);
        panel.set("land", s.landed ? `<b>${s.landed.t.toFixed(3)} s</b> at ${s.landed.v.toFixed(2)} m/s` : "—");
        panel.set("feather", s.air ? (s.yf > 0 ? `still falling, ${s.vf.toFixed(2)} m/s` : "landed") : "falls with the ball (no air)");
        if (s.landed && !s.air && Math.abs(s.landed.t - 0.8) <= 0.005) panel.win();
        else if (s.landed && !s.air) {
          panel.status(`${s.landed.t.toFixed(3)} s. Aim for 0.800 s.`, "warn");
          panel.miss(s.landed); // one object per drop: a vacuum drop that misses 0.80 s is one try (a drop in air is not)
        }
      },
    });
    st.debug = { s };
  }
})();
