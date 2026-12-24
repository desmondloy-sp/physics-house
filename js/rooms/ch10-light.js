/* Room 10: Reflection & Refraction of Light (notes Chapter 10). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const D = PW.deg,
    R = PW.rad;

  // Refractive indices used in the notes (Ch10 Examples, Tutorial A2).
  const N = { air: 1.0, water: 1.33, glass: 1.5 };
  /** Snell's law, ni sin i = nR sin R. Returns R (radians) or null when there is no refracted ray. */
  const snell = (ni, i, nR) => {
    const s = (ni * Math.sin(i)) / nR;
    return s > 1 + 1e-12 ? null : Math.asin(Math.min(1, s));
  };
  const critical = (ni, nR) => Math.asin(nR / ni);
  PW.optics = { snell, critical, N };

  PW.registerRoom({
    index: 9,
    title: "Reflection & Refraction of Light",
    short: "Light",
    color: "#fb5607",
    summary: ["Mirror: angle of incidence = angle of reflection", "Light bends when its speed changes", "Past the critical angle: total internal reflection"],
    quest: {
      giver: { who: "jody", name: "Jody", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Jody again. I look after Room 5 as well. This room is Chapter 10: reflection and refraction of light.",
        "There are three quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the total internal reflection pool, is the room trial.",
      ],
      again: "Welcome back to the light room.",
      outro: "That's every quest in the light room. Reflection, refraction and total internal reflection: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch10-mirrors", "ch10-refraction", "ch10-tir"],
      // Explorer (unlocks when every quest here is done): Snell's law worked backwards from the refracted ray
      explorer: {
        station: "ch10-refraction",
        title: "Bend it to 30°",
        task: "<b>Air → water</b>: work out the angle of incidence that makes the ray in the water exactly <b>30.0°</b> from the normal, then set the laser to the <b>nearest whole degree</b>.",
        hint: "Snell's law with R = 30°: 1.00 × sin i = 1.33 × sin 30°.",
        done: "sin i = 1.33 × 0.5 = 0.665, so i = 41.7°. To the nearest degree that is 42°, which bends the ray to R = 30.2°.",
        check(st) {
          const s = st.debug.s;
          return s.mode === "air-water" && s.i === 42;
        },
      },
      questions: {
        "ch10-mirrors": {
          when: "before",
          type: "num",
          source: "Chapter 10, p. 10-4",
          prompt: "A ray of light hits a flat mirror at <b>30°</b> to the mirror's surface. What is the <b>angle of reflection</b>?",
          answer: 60,
          answerText: "60",
          units: "°",
          hint: "The angles of incidence and reflection are measured from the normal, the line at 90° to the mirror, not from the mirror itself.",
          hint2: "The ray is 30° from the mirror, so it is 90° − 30° = 60° from the normal: i = 60°. Then use i = r.",
          mistakes: [
            { answer: 30, feedback: "30° is the angle to the mirror's surface. The angles of incidence and reflection are measured from the normal, at 90° to the mirror." },
            { answer: 120, feedback: "That's the angle between the incoming and the reflected rays (60° + 60°). The angle of reflection is measured from the normal to the reflected ray only." },
          ],
          explain: "Angles are measured from the normal. A ray 30° from the mirror's surface is 90° − 30° = 60° from the normal, so i = 60°. Since i = r, the angle of reflection is 60°. Turn a mirror here and watch: the yellow (i) and blue (r) arcs always match.",
        },
        "ch10-refraction": {
          when: "after",
          type: "num",
          source: "Tutorial 10, A2",
          prompt: "A ray of light in <b>water</b> is incident onto a submerged <b>glass</b> block at <b>30°</b>. The refractive index of water is <b>1.33</b> and that of glass is <b>1.50</b>. What is the angle of refraction?",
          answer: 26.32,
          answerText: "26.3",
          units: "°",
          hint: "Use Snell's law, n<sub>i</sub> sin i = n<sub>R</sub> sin R. The light starts in water, so n<sub>i</sub> = 1.33, not 1.00.",
          hint2: "sin R = 1.33 × sin 30° ÷ 1.50 = 0.443. Then R = sin⁻¹ 0.443.",
          mistakes: [
            { answer: 19.47, feedback: "That uses n = 1.00 for the first medium. The light starts in water (n = 1.33), not air." },
            { answer: 34.33, feedback: "The indices are the wrong way round: the light goes from water (n<sub>i</sub> = 1.33) into glass (n<sub>R</sub> = 1.50). Going into a denser medium it bends towards the normal, so R must be less than 30°." },
            { answer: 22.08, feedback: "That's light going from air into water (Tutorial 10, A1). Here it goes from water into glass." },
            { answer: 0.4433, feedback: "That's sin R. Take sin⁻¹ to get the angle." },
            { answer: 30, feedback: "Glass is denser than water (1.50 > 1.33), so the ray bends towards the normal: R is less than 30°." },
          ],
          explain: "n<sub>i</sub> sin i = n<sub>R</sub> sin R: 1.33 × sin 30° = 1.50 × sin R, so sin R = 0.665 ÷ 1.50 = 0.443 and R = 26.3°. Glass is denser than water, so the ray bends towards the normal (26.3° is less than 30°).",
        },
        "ch10-tir": {
          when: "after",
          type: "num",
          source: "Tutorial 10, C1(b) and (c)",
          prompt: "A ray of light in air hits a glass surface. For a particular ray, the angle of incidence is <b>45°</b> and the angle of refraction is <b>27°</b>. Calculate the <b>critical angle</b> for the glass.",
          answer: 39.94,
          answerText: "39.9",
          units: "°",
          hint: "First find this glass's refractive index from Snell's law (air has n = 1.00). At the critical angle, the ray leaving the glass into the air has R = 90°.",
          hint2: "n = sin 45° ÷ sin 27° = 1.56. Then sin i<sub>c</sub> = 1.00 ÷ 1.56.",
          mistakes: [
            { answer: 41.81, feedback: "That uses n = 1.50, the glass in this pool. Work out the refractive index of THIS glass from the 45° and 27° first." },
            { answer: 1.5575, feedback: "That's the refractive index of the glass. Now use it: sin i<sub>c</sub> = 1.00 ÷ n." },
            { answer: 50.06, feedback: "That angle is measured from the surface. The critical angle is measured from the normal: sin i<sub>c</sub> = 1.00 ÷ n gives it directly." },
            { answer: 48.75, feedback: "That's the critical angle for water (n = 1.33). Find this glass's refractive index from the 45° and 27° first." },
            { answer: 0.642, feedback: "That's sin i<sub>c</sub>. Take sin⁻¹ to get the angle." },
            { answer: 27, feedback: "27° is the angle of refraction for this one ray, not the critical angle. At the critical angle the ray leaving the glass skims the surface (R = 90°)." },
          ],
          explain: "Refractive index: n = sin 45° ÷ sin 27° = 0.7071 ÷ 0.4540 = 1.56. At the critical angle the ray leaving the glass has R = 90°, so 1.56 × sin i<sub>c</sub> = 1.00 × sin 90°, sin i<sub>c</sub> = 1.00 ÷ 1.56 = 0.642 and i<sub>c</sub> = 39.9°. This glass has a smaller critical angle than water (48.8°), because its refractive index is bigger.",
        },
      },
    },
    build(ctx) {
      mirrorMaze(ctx);
      refractionTank(ctx);
      tirPool(ctx);
      ctx.chalkboard(6.9, 20.4, Math.PI + 0.6, ["Light", "i = r", "n₁ sin i = n₂ sin R", "n = c ÷ v", "sin c = 1 ÷ n"]);
      ctx.sign(
        [
          { text: "Why can you see the beams?", size: 34, bold: true, color: "#fb5607" },
          { text: "A real laser beam is invisible from the side. In this room the air is lightly misted so you can see where the light goes.", size: 26 },
        ],
        -6.6,
        2.4,
        13.4,
        Math.PI / 2 - 0.32,
        2.6,
        1.3,
        { bg: "#222b34", border: "#fb5607" },
      );
    },
  });

  // ---------------------------------------------------------------------------------------
  // Station A: laser mirror maze (law of reflection, 10.1)
  // ---------------------------------------------------------------------------------------
  function mirrorMaze(ctx) {
    const TX = -3.2,
      TZ = 9.2,
      TOP = ctx.table(TX, TZ, 4.6, 3.2, 0.9, { top: kit.mat("#ffffff", { rough: 0.8, map: kit.tex.grid() }) });
    const maze = new THREE.Group();
    maze.position.set(TX, TOP, TZ);
    ctx.group.add(maze);
    const BH = 0.12; // beam height above the table
    const bounds = { x0: -2.3, x1: 2.3, z0: -1.6, z1: 1.6 };

    const laserPos = { x: -2.05, z: -1.2 };
    const lz = kit.laser();
    lz.position.set(laserPos.x, BH, laserPos.z);
    maze.add(lz);
    const lzBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, BH - 0.045, 0.1), kit.mat("#3a434d", { rough: 0.5 }));
    lzBase.position.set(laserPos.x - 0.17, (BH - 0.045) / 2, laserPos.z);
    maze.add(lzBase);

    // Barrier the beam cannot pass
    const barriers = [{ ax: -0.25, az: 0.35, bx: -0.25, bz: 1.6 }];
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.25), kit.mat("#4a5561", { rough: 0.6 }));
    wall.position.set(-0.25, 0.17, 0.975);
    maze.add(wall);

    // Target sensor
    const target = { x: -1.0, z: 1.25, r: 0.13 };
    const sensorMat = kit.matU("#2f3a44", { emissive: "#000000", rough: 0.3 });
    const sensor = new THREE.Mesh(new THREE.CylinderGeometry(target.r, target.r, 0.24, 28), sensorMat);
    sensor.position.set(target.x, 0.12, target.z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(target.r + 0.02, 0.018, 8, 32), kit.mat("#35c46a", { emissive: "#35c46a", emissiveIntensity: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(target.x, 0.245, target.z);
    const sensorTag = kit.label("SENSOR", { height: 0.13 });
    sensorTag.position.set(target.x, 0.5, target.z);
    maze.add(sensor, ring, sensorTag);

    // Mirrors (angle = direction of the mirror line, degrees, multiples of 15 to start)
    const HALF = 0.26;
    const mirrors = [
      { name: "1", x: 1.4, z: -1.2, ang: 20 },
      { name: "2", x: 1.4, z: 0.2, ang: 100 },
      { name: "3", x: -1.0, z: 0.2, ang: 160 },
    ];
    const glassMat = kit.mat("#dfe8ee", { rough: 0.04, metal: 1.0 });
    const backMat = kit.mat("#4b3a2c", { rough: 0.6 });
    for (const m of mirrors) {
      const g = new THREE.Group();
      g.position.set(m.x, 0, m.z);
      const face = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 0.22, 0.022), glassMat);
      face.position.y = 0.14;
      const back = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 0.03, 0.24, 0.012), backMat);
      back.position.set(0, 0.14, -0.018);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.03, 20), kit.mat("#2b3138", { metal: 0.6, rough: 0.3 }));
      base.position.y = 0.015;
      const tag = kit.label("M" + m.name, { height: 0.12 });
      tag.position.y = 0.42;
      g.add(face, back, base, tag);
      g.userData.mirror = m;
      m.obj = g;
      maze.add(g);
    }
    const setMirror = (m) => {
      m.obj.rotation.y = -R(m.ang); // local +x of the box = the mirror line
    };
    mirrors.forEach(setMirror);

    const beam = kit.beam("#ff2b2b");
    maze.add(beam);
    const helpers = mirrors.map(() => {
      const n = kit.dashed("#ffffff");
      const ai = kit.arc("#ffd166", 0.2);
      const ar = kit.arc("#8fd3ff", 0.2);
      const li = kit.label("i", { height: 0.1, bg: "rgba(60,45,0,0.85)" });
      const lr = kit.label("r", { height: 0.1, bg: "rgba(0,40,70,0.85)" });
      maze.add(n, ai, ar, li, lr);
      return { n, ai, ar, li, lr };
    });

    // 2D ray tracing on the table plane (x, z)
    const raySeg = (p, d, s) => {
      const ex = s.bx - s.ax,
        ez = s.bz - s.az;
      const den = d.x * ez - d.z * ex;
      if (Math.abs(den) < 1e-12) return Infinity;
      const t = ((s.ax - p.x) * ez - (s.az - p.z) * ex) / den;
      const u = ((s.ax - p.x) * d.z - (s.az - p.z) * d.x) / den;
      return t > 1e-6 && u >= 0 && u <= 1 ? t : Infinity;
    };
    const rayCircle = (p, d, c, r) => {
      const fx = p.x - c.x,
        fz = p.z - c.z;
      const b = fx * d.x + fz * d.z;
      const cc = fx * fx + fz * fz - r * r;
      const disc = b * b - cc;
      if (disc < 0) return Infinity;
      const t = -b - Math.sqrt(disc);
      return t > 1e-6 ? t : Infinity;
    };
    const rayBounds = (p, d) => {
      let t = Infinity;
      if (d.x > 0) t = Math.min(t, (bounds.x1 - p.x) / d.x);
      if (d.x < 0) t = Math.min(t, (bounds.x0 - p.x) / d.x);
      if (d.z > 0) t = Math.min(t, (bounds.z1 - p.z) / d.z);
      if (d.z < 0) t = Math.min(t, (bounds.z0 - p.z) / d.z);
      return t;
    };

    const state = { hits: [], onTarget: false };
    function trace() {
      let p = { x: laserPos.x + 0.012, z: laserPos.z };
      let d = { x: 1, z: 0 };
      const pts = [new V3(p.x, BH, p.z)];
      const hits = [];
      let onTarget = false;
      for (let k = 0; k < 14; k++) {
        let best = { t: rayBounds(p, d), type: "edge" };
        for (const m of mirrors) {
          const a = R(m.ang);
          const seg = { ax: m.x - HALF * Math.cos(a), az: m.z - HALF * Math.sin(a), bx: m.x + HALF * Math.cos(a), bz: m.z + HALF * Math.sin(a) };
          const t = raySeg(p, d, seg);
          if (t < best.t) best = { t, type: "mirror", m };
        }
        for (const b of barriers) {
          const t = raySeg(p, d, b);
          if (t < best.t) best = { t, type: "block" };
        }
        const tt = rayCircle(p, d, target, target.r);
        if (tt < best.t) best = { t: tt, type: "target" };
        const q = { x: p.x + d.x * best.t, z: p.z + d.z * best.t };
        pts.push(new V3(q.x, BH, q.z));
        if (best.type !== "mirror") {
          onTarget = best.type === "target";
          break;
        }
        const a = R(best.m.ang);
        let n = { x: -Math.sin(a), z: Math.cos(a) };
        const dn = d.x * n.x + d.z * n.z;
        if (dn > 0) n = { x: -n.x, z: -n.z }; // normal on the side the light arrives from
        const cosI = -(d.x * n.x + d.z * n.z);
        const out = { x: d.x + 2 * cosI * n.x, z: d.z + 2 * cosI * n.z };
        const cosR = out.x * n.x + out.z * n.z;
        hits.push({ m: best.m, p: q, n, din: d, dout: out, i: Math.acos(PW.clamp(cosI, -1, 1)), r: Math.acos(PW.clamp(cosR, -1, 1)) });
        p = q;
        d = out;
      }
      beam.userData.setPath(pts);
      state.hits = hits;
      state.onTarget = onTarget;
      sensorMat.emissive.set(onTarget ? "#35c46a" : "#000000");
      sensorMat.emissiveIntensity = onTarget ? 1.4 : 0;
      helpers.forEach((h, idx) => {
        const hit = hits[idx];
        const vis = !!hit;
        [h.n, h.ai, h.ar, h.li, h.lr].forEach((o) => (o.visible = vis));
        if (!hit) return;
        const c = new V3(hit.p.x, BH, hit.p.z);
        const nv = new V3(hit.n.x, 0, hit.n.z);
        h.n.userData.set(c, c.clone().addScaledVector(nv, 0.45));
        const back = new V3(-hit.din.x, 0, -hit.din.z);
        const outv = new V3(hit.dout.x, 0, hit.dout.z);
        h.ai.userData.set(c, back, nv);
        h.ar.userData.set(c, nv, outv);
        const bi = back.clone().add(nv).normalize(),
          br = outv.clone().add(nv).normalize();
        h.li.position.copy(c).addScaledVector(bi, 0.32).setY(BH + 0.08);
        h.lr.position.copy(c).addScaledVector(br, 0.32).setY(BH + 0.08);
        h.li.userData.set(`i ${D(hit.i).toFixed(0)}°`);
        h.lr.userData.set(`r ${D(hit.r).toFixed(0)}°`);
      });
    }
    trace();

    const st = ctx.station({
      id: "ch10-mirrors",
      title: "Laser mirror maze",
      topic: "10.1",
      at: [TX, 6.5],
      view: { pos: [TX + 0.2, 3.0, 6.3], look: [TX, 0.95, 9.3] },
      notes: "Ch 10 · Reflection, i = r",
      applet: "reflection-of-light.html",
      intro:
        "A mirror sends light back so that the <b>angle of incidence equals the angle of reflection</b> (i = r). Both angles are measured from the <b>normal</b>, the dashed line at 90° to the mirror.",
      challenge: "Turn the three mirrors so the laser reaches the <b>green sensor</b> hidden behind the wall. Click a mirror to turn it by 15°, or use the sliders.",
      pickables: mirrors.map((m) => m.obj),
      onPick(obj) {
        const m = obj.userData.mirror;
        const next = (m.ang + 15) % 180;
        const c = PW.ui.panel && PW.ui.panel.reg.controls["m" + m.name];
        if (c) c.set(next);
        else {
          m.ang = next;
          setMirror(m);
          trace();
        }
      },
      build(panel) {
        for (const m of mirrors)
          panel.slider({
            id: "m" + m.name,
            label: `Mirror M${m.name} angle`,
            min: 0,
            max: 165,
            step: 15,
            value: m.ang,
            fmt: (v) => `${v}°`,
            onInput: (v) => {
              m.ang = v;
              setMirror(m);
              trace();
            },
          });
        panel.readouts([
          { id: "h1", label: "1st mirror hit" },
          { id: "h2", label: "2nd mirror hit" },
          { id: "h3", label: "3rd mirror hit" },
          { id: "tgt", label: "Sensor" },
        ]);
        panel.text("Look at the yellow (i) and blue (r) arcs at each mirror. Whatever you do, they always match.", "small");
      },
      refresh(panel) {
        for (let k = 0; k < 3; k++) {
          const hit = state.hits[k];
          panel.set("h" + (k + 1), hit ? `M${hit.m.name}: i = ${D(hit.i).toFixed(1)}°, r = ${D(hit.r).toFixed(1)}°` : "—");
        }
        panel.set("tgt", state.onTarget ? "<span style='color:#35c46a'>HIT ✔</span>" : "not reached");
        if (state.onTarget) panel.win();
        else panel.status(state.hits.length ? `The beam bounces off ${state.hits.length} mirror${state.hits.length > 1 ? "s" : ""} but misses.` : "The beam isn't hitting any mirror yet.");
      },
    });
    st.debug = { state, mirrors, trace };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: refraction tank (Snell's law, refractive index, 10.2 & 10.3)
  // ---------------------------------------------------------------------------------------
  function refractionTank(ctx) {
    const TX = 3.3,
      TZ = 9.4;
    const standH = 0.8;
    ctx.table(TX, TZ, 2.8, 1.0, standH, { top: kit.mat("#2b3138", { rough: 0.5, metal: 0.3 }) });
    const tank = new THREE.Group();
    tank.position.set(TX, 0, TZ);
    ctx.group.add(tank);
    const W = 2.4,
      Dz = 0.5,
      Y0 = standH + 0.01,
      Y1 = standH + 1.0,
      YS = standH + 0.66;
    const glass = kit.glass({ opacity: 0.14 });
    const frame = kit.mat("#c4c9ce", { rough: 0.28, metal: 0.95 }); // anodised aluminium corner posts
    const box = new THREE.Mesh(new THREE.BoxGeometry(W, Y1 - Y0, Dz), glass);
    box.position.y = (Y0 + Y1) / 2;
    box.renderOrder = 2;
    tank.add(box);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, Y1 - Y0, 0.03), frame);
        post.position.set((sx * W) / 2, (Y0 + Y1) / 2, (sz * Dz) / 2);
        tank.add(post);
      }
    const waterMat = kit.matU("#2f8fe6", { rough: 0.1, opacity: 0.3 });
    waterMat.depthWrite = false;
    const water = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, YS - Y0, Dz - 0.02), waterMat);
    water.position.y = (Y0 + YS) / 2;
    water.renderOrder = 1;
    tank.add(water);
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.02, Dz - 0.02), kit.matU("#8fd3ff", { rough: 0.05, opacity: 0.35, side: THREE.DoubleSide }));
    surf.material.depthWrite = false;
    surf.rotation.x = -Math.PI / 2;
    surf.position.y = YS;
    tank.add(surf);

    const P = new V3(0, YS, 0); // point of incidence
    const laser = kit.laser();
    tank.add(laser);
    const inBeam = kit.beam("#ff2b2b"),
      outBeam = kit.beam("#ff2b2b"),
      refl = kit.beam("#ff2b2b", { opacity: 0.3 });
    tank.add(inBeam, outBeam, refl);
    const normal = kit.dashed("#ffffff");
    normal.userData.set(new V3(0, YS - 0.55, 0), new V3(0, YS + 0.55, 0));
    tank.add(normal);
    const arcI = kit.arc("#ffd166", 0.26),
      arcR = kit.arc("#8fd3ff", 0.26);
    const labI = kit.label("i", { height: 0.1, bg: "rgba(60,45,0,0.85)" }),
      labR = kit.label("R", { height: 0.1, bg: "rgba(0,40,70,0.85)" });
    tank.add(arcI, arcR, labI, labR);
    const mediumTag = kit.label("", { height: 0.12 });
    mediumTag.position.set(0.85, Y0 + 0.15, Dz / 2 + 0.05);
    const airTag = kit.label("AIR  n = 1.00", { height: 0.12 });
    airTag.position.set(0.85, Y1 + 0.18, 0);
    tank.add(mediumTag, airTag);

    // "Bent pencil" demo
    const pencil = new THREE.Group();
    const pMat = kit.mat("#f2c230", { rough: 0.5 });
    const ghostMat = kit.matU("#f2c230", { opacity: 0.4 });
    const shaftA = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), pMat);
    const shaftB = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), pMat);
    const ghost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), ghostMat);
    const ghostTag = kit.label("where the tip looks (seen from above)", { height: 0.08 });
    const realTag = kit.label("real tip", { height: 0.08 });
    pencil.add(shaftA, shaftB, ghost, ghostTag, realTag);
    pencil.visible = false;
    tank.add(pencil);
    const placeCyl = (mesh, a, b) => {
      const d = b.clone().sub(a);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.scale.set(1, d.length(), 1);
      mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    };

    const s = { i: 40, mode: "air-water", pencil: false };
    const out = { R: null, tir: false };
    const media = () => (s.mode === "air-water" ? ["air", "water"] : s.mode === "air-glass" ? ["air", "glass"] : ["water", "air"]);
    function update() {
      const [mi, mr] = media();
      const ni = N[mi],
        nr = N[mr];
      const i = R(s.i);
      const Rr = snell(ni, i, nr);
      out.R = Rr;
      out.tir = Rr === null;
      const below = s.mode === "water-air";
      waterMat.color.set(s.mode === "air-glass" ? "#a9e3d6" : "#2f8fe6");
      waterMat.opacity = s.mode === "air-glass" ? 0.42 : 0.3;
      mediumTag.userData.set(s.mode === "air-glass" ? "GLASS  n = 1.50" : "WATER  n = 1.33");
      // incident ray
      const inDir = below ? new V3(Math.sin(i), Math.cos(i), 0) : new V3(Math.sin(i), -Math.cos(i), 0);
      const L = below ? 0.55 : 0.85;
      const start = P.clone().addScaledVector(inDir, -L);
      laser.position.copy(start);
      laser.rotation.set(0, 0, Math.atan2(inDir.y, inDir.x));
      inBeam.userData.setPath([start, P]);
      // refracted ray
      if (Rr !== null) {
        const rd = below ? new V3(Math.sin(Rr), Math.cos(Rr), 0) : new V3(Math.sin(Rr), -Math.cos(Rr), 0);
        let len = 0.9;
        if (!below) len = Math.min((YS - Y0 - 0.01) / Math.max(1e-6, Math.cos(Rr)), (W / 2 - 0.02) / Math.max(1e-6, Math.sin(Rr)));
        outBeam.visible = true;
        outBeam.userData.setPath([P, P.clone().addScaledVector(rd, len)]);
      } else outBeam.visible = false;
      // reflected ray (weak, or all of it at total internal reflection)
      const rf = below ? new V3(Math.sin(i), -Math.cos(i), 0) : new V3(Math.sin(i), Math.cos(i), 0);
      let rl = below ? Math.min((YS - Y0 - 0.01) / Math.max(1e-6, Math.cos(i)), (W / 2 - 0.02) / Math.max(1e-6, Math.sin(i))) : 0.6;
      refl.userData.setPath([P, P.clone().addScaledVector(rf, rl)]);
      refl.userData.setOpacity(Rr === null ? 1 : 0.28);
      // angle arcs. Each label sits just OUTSIDE its angle, beside its ray: inside a narrow angle it
      // is wider than the gap between the normal and the ray, so the beam was drawn across it
      // (R = 28.9° at Example 2's 40°). It is pushed off the ray, away from the normal, by its own
      // half-extent across the ray plus a margin, so neither line can cross it at any angle.
      const besideRay = (lab, dir) => {
        const hw = lab.scale.x / 2,
          hh = lab.scale.y / 2;
        let px = -dir.y,
          py = dir.x; // a perpendicular to the ray, in the drawing's x-y plane
        if (px * dir.x < 0 || (Math.abs(dir.x) < 1e-6 && px < 0)) (px = -px), (py = -py); // away from the normal
        const clear = hw * Math.abs(px) + hh * Math.abs(py) + 0.03;
        lab.position.copy(P).addScaledVector(dir, 0.3).add(new V3(px * clear, py * clear, 0));
      };
      const nIn = below ? new V3(0, -1, 0) : new V3(0, 1, 0);
      arcI.userData.set(P, nIn, inDir.clone().negate());
      labI.userData.set(`i = ${s.i.toFixed(0)}°`);
      besideRay(labI, inDir.clone().negate());
      if (Rr !== null && Rr > 1e-4) {
        const rd = below ? new V3(Math.sin(Rr), Math.cos(Rr), 0) : new V3(Math.sin(Rr), -Math.cos(Rr), 0);
        arcR.visible = labR.visible = true;
        arcR.userData.set(P, nIn.clone().negate(), rd);
        labR.userData.set(`R = ${D(Rr).toFixed(1)}°`);
        besideRay(labR, rd);
      } else {
        arcR.visible = false;
        labR.visible = Rr !== null;
        if (Rr !== null) {
          labR.userData.set("R = 0°");
          // the ray runs down the normal: put the label wholly to one side of it
          labR.position.copy(P).add(new V3(labR.scale.x / 2 + 0.05, below ? 0.3 : -0.3, 0));
        }
      }
      // pencil: apparent depth when viewed from directly above = real depth / n
      pencil.visible = s.pencil && !below;
      if (pencil.visible) {
        // on the left, clear of the refracted ray and its label
        const top = new V3(-1.05, YS + 0.35, 0.12);
        const tip = new V3(-0.55, YS - 0.45, 0.12);
        const tCross = (top.y - YS) / (top.y - tip.y);
        const C = top.clone().lerp(tip, tCross);
        placeCyl(shaftA, top, C);
        placeCyl(shaftB, C, tip);
        const app = new V3(tip.x, YS - (YS - tip.y) / nr, tip.z);
        placeCyl(ghost, C, app);
        ghostTag.position.copy(app).add(new V3(0.05, 0.1, 0.05));
        realTag.position.copy(tip).add(new V3(0, -0.09, 0.05));
      }
    }
    update();

    const st = ctx.station({
      id: "ch10-refraction",
      title: "Refraction tank",
      topic: "10.2–10.3",
      at: [TX, 7.3],
      view: { pos: [TX + 0.1, 1.8, 7.75], look: [TX, 1.35, TZ] },
      notes: "Ch 10 Examples 1–3, Tutorial A1–A3",
      applet: "refraction-and-tir.html",
      intro:
        "Light travels more slowly in water and glass than in air, so it <b>bends</b> as it crosses the surface. Going <b>into</b> a denser medium it bends <b>towards</b> the normal (R &lt; i). Coming <b>out</b> it bends <b>away</b> from the normal.",
      challenge: "Ch 10 Example 2: light goes from <b>air (n = 1.00) into water (n = 1.33)</b> at i = 50°. Work out the angle of refraction R, type it in, then set the laser to 50° to check.",
      build(panel) {
        panel.choice({
          id: "mode",
          label: "Light travels from…",
          value: s.mode,
          options: [
            { value: "air-water", label: "Air → water" },
            { value: "air-glass", label: "Air → glass" },
            { value: "water-air", label: "Water → air" },
          ],
          onChange: (v) => {
            s.mode = v;
            update();
          },
        });
        panel.slider({ id: "i", label: "Angle of incidence i", min: 0, max: 80, step: 1, value: s.i, fmt: (v) => `${v}°`, onInput: (v) => ((s.i = v), update()) });
        panel.toggle({ id: "pencil", label: "Show why a pencil in water looks bent", value: s.pencil, onChange: (v) => ((s.pencil = v), update()) });
        panel.readouts([
          { id: "law", label: "Snell's law" },
          { id: "sub", label: "Numbers in" },
          { id: "R", label: "Angle of refraction" },
          { id: "v", label: "Speed of light inside" },
          { id: "bend", label: "What happens" },
        ]);
        panel.answer({
          id: "ans",
          label: "Your R for i = 50°, air → water",
          unit: "°",
          onCheck: (v) => {
            const want = D(snell(1.0, R(50), 1.33));
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            if (Math.abs(v - want) <= 0.5) {
              panel.win();
              return { ok: true, msg: `Correct! sin R = sin 50° ÷ 1.33 = 0.576, so R = ${want.toFixed(1)}°.` };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            return { ok: false, msg: "Not quite. Rearrange: sin R = (1.00 × sin 50°) ÷ 1.33, then take sin⁻¹." };
          },
        });
      },
      refresh(panel) {
        const [mi, mr] = media();
        const ni = N[mi],
          nr = N[mr];
        panel.set("law", "n<sub>i</sub> sin i = n<sub>R</sub> sin R");
        panel.set("sub", `${ni.toFixed(2)} × sin ${s.i}° = ${nr.toFixed(2)} × sin R`);
        if (out.R === null) {
          panel.set("R", "none: sin R would be > 1");
          panel.set("bend", `<b>Total internal reflection</b>: i is bigger than the critical angle (${D(critical(ni, nr)).toFixed(1)}°)`);
        } else {
          panel.set("R", `sin R = ${((ni * Math.sin(R(s.i))) / nr).toFixed(3)} → R = <b>${D(out.R).toFixed(1)}°</b>`);
          panel.set("bend", s.i === 0 ? "Along the normal: no bending" : nr > ni ? "Slows down → bends <b>towards</b> the normal" : "Speeds up → bends <b>away</b> from the normal");
        }
        const n2 = s.mode === "water-air" ? N.water : nr;
        panel.set("v", `v = c ÷ n = 3.00×10⁸ ÷ ${n2.toFixed(2)} = <b>${PW.sci(PW.C_LIGHT / n2, 3)} m/s</b>`);
      },
    });
    st.debug = { s, out, update, labI, labR, P };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: total internal reflection pool + optical fibre (10.4)
  // ---------------------------------------------------------------------------------------
  function tirPool(ctx) {
    const PX = 0,
      PZ = 18;
    const H0 = 0.6; // plinth height = pool floor
    ctx.batch.box(3.4, H0, 1.4, kit.mat("#3a4550", { rough: 0.6 }), PX, H0 / 2, PZ);
    ctx.collideBox(PX, PZ, 3.5, 1.5);
    const pool = new THREE.Group();
    pool.position.set(PX, 0, PZ);
    ctx.group.add(pool);
    const X0 = -1.5,
      X1 = 1.5,
      YS = 1.6,
      YT = 1.9;
    const glass = kit.glass({ opacity: 0.12 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.0, YT - H0, 0.9), glass);
    box.position.y = (H0 + YT) / 2;
    box.renderOrder = 2;
    pool.add(box);
    const waterMat = kit.matU("#2f8fe6", { rough: 0.1, opacity: 0.32 });
    waterMat.depthWrite = false;
    const water = new THREE.Mesh(new THREE.BoxGeometry(2.98, YS - H0, 0.88), waterMat);
    water.position.y = (H0 + YS) / 2;
    water.renderOrder = 1;
    pool.add(water);
    const floorTile = new THREE.Mesh(new THREE.PlaneGeometry(2.98, 0.88), kit.mat("#ffffff", { rough: 0.6, map: kit.tex.tile() }));
    floorTile.rotation.x = -Math.PI / 2;
    floorTile.position.y = H0 + 0.005;
    pool.add(floorTile);

    const LP = new V3(-1.3, 0.75, 0);
    const laser = kit.laser();
    laser.position.copy(LP);
    pool.add(laser);
    const target = { x0: 1.08, x1: 1.32 };
    const sensorMat = kit.matU("#2f3a44", { rough: 0.3 });
    const sensor = new THREE.Mesh(new THREE.BoxGeometry(target.x1 - target.x0, 0.04, 0.3), sensorMat);
    sensor.position.set((target.x0 + target.x1) / 2, H0 + 0.02, 0);
    const sTag = kit.label("SENSOR", { height: 0.1 });
    sTag.position.set((target.x0 + target.x1) / 2, H0 + 0.2, 0.3);
    pool.add(sensor, sTag);

    const b1 = kit.beam("#ff2b2b"),
      b2 = kit.beam("#ff2b2b"),
      b3 = kit.beam("#ff2b2b");
    pool.add(b1, b2, b3);
    const normal = kit.dashed("#ffffff");
    pool.add(normal);
    const arcI = kit.arc("#ffd166", 0.24),
      arcRf = kit.arc("#8fd3ff", 0.24),
      arcOut = kit.arc("#b6f09c", 0.24);
    const lI = kit.label("i", { height: 0.09, bg: "rgba(60,45,0,0.85)" }),
      lRf = kit.label("r", { height: 0.09, bg: "rgba(0,40,70,0.85)" }),
      lOut = kit.label("R", { height: 0.09, bg: "rgba(20,60,10,0.85)" });
    pool.add(arcI, arcRf, arcOut, lI, lRf, lOut);
    const medTag = kit.label("", { height: 0.11 });
    medTag.position.set(-0.6, H0 + 0.12, 0.47);
    pool.add(medTag);

    const s = { i: 35, med: "water" };
    const out = { state: "", hit: false, ic: 0, R: null };
    function update() {
      const n = N[s.med];
      const ic = critical(n, N.air);
      out.ic = ic;
      waterMat.color.set(s.med === "glass" ? "#a9e3d6" : "#2f8fe6");
      waterMat.opacity = s.med === "glass" ? 0.42 : 0.32;
      medTag.userData.set(s.med === "glass" ? "GLASS  n = 1.50" : "WATER  n = 1.33");
      const i = R(s.i);
      const d = new V3(Math.sin(i), Math.cos(i), 0);
      laser.rotation.set(0, 0, Math.atan2(d.y, d.x));
      // to the surface, or into the right-hand wall first
      const tS = (YS - LP.y) / d.y;
      const tW = (X1 - LP.x) / Math.max(1e-9, d.x);
      out.hit = false;
      arcI.visible = arcRf.visible = arcOut.visible = lI.visible = lRf.visible = lOut.visible = normal.visible = false;
      b2.visible = b3.visible = false;
      if (tW < tS) {
        b1.userData.setPath([LP, LP.clone().addScaledVector(d, tW)]);
        out.state = "The beam hits the side of the pool before it reaches the surface.";
        out.R = null;
        return;
      }
      const H = LP.clone().addScaledVector(d, tS);
      b1.userData.setPath([LP, H]);
      normal.visible = true;
      normal.userData.set(new V3(H.x, YS - 0.45, 0), new V3(H.x, YS + 0.45, 0));
      const Rr = snell(n, i, N.air);
      out.R = Rr;
      // reflected ray: down to the floor or the wall
      const rd = new V3(Math.sin(i), -Math.cos(i), 0);
      const tF = (YS - H0) / rd.y / -1;
      const tW2 = (X1 - H.x) / Math.max(1e-9, rd.x);
      const tR = Math.min(tF, tW2);
      const endR = H.clone().addScaledVector(rd, tR);
      b2.visible = true;
      b2.userData.setPath([H, endR]);
      b2.userData.setOpacity(Rr === null ? 1 : 0.28);
      if (Rr === null && tF <= tW2 && endR.x >= target.x0 && endR.x <= target.x1) out.hit = true;
      if (Rr !== null) {
        b3.visible = true;
        const od = new V3(Math.sin(Rr), Math.cos(Rr), 0);
        b3.userData.setPath([H, H.clone().addScaledVector(od, 0.9)]);
        arcOut.visible = lOut.visible = Rr > 1e-3;
        arcOut.userData.set(H, new V3(0, 1, 0), od);
        lOut.position.copy(H).addScaledVector(new V3(0, 1, 0).add(od).normalize(), 0.38);
        lOut.userData.set(`R ${D(Rr).toFixed(1)}°`);
      }
      arcI.visible = lI.visible = arcRf.visible = lRf.visible = s.i > 0.5;
      arcI.userData.set(H, new V3(0, -1, 0), d.clone().negate());
      lI.position.copy(H).addScaledVector(new V3(0, -1, 0).add(d.clone().negate()).normalize(), 0.36);
      lI.userData.set(`i ${s.i.toFixed(1)}°`);
      arcRf.userData.set(H, new V3(0, -1, 0), rd);
      lRf.position.copy(H).addScaledVector(new V3(0, -1, 0).add(rd).normalize(), 0.36);
      lRf.userData.set(`r ${s.i.toFixed(1)}°`);
      sensorMat.emissive.set(out.hit ? "#35c46a" : "#000000");
      sensorMat.emissiveIntensity = out.hit ? 1.4 : 0;
      const icd = D(ic);
      out.state =
        Rr === null
          ? `<b>Total internal reflection</b>: i (${s.i.toFixed(1)}°) &gt; critical angle (${icd.toFixed(1)}°). No light escapes.`
          : Math.abs(s.i - icd) < 0.3
            ? "At the critical angle: the ray just skims along the surface (R = 90°)."
            : `i &lt; critical angle, so most light escapes into the air, bending away from the normal.`;
    }
    update();

    // Optical fibre with light pulses bouncing inside it
    const FX = 3.1;
    ctx.batch.box(0.9, 1.0, 0.6, kit.mat("#3a4550", { rough: 0.6 }), FX, 0.5, PZ);
    ctx.collideBox(FX, PZ, 1.0, 0.7);
    const curve = new THREE.CatmullRomCurve3([
      new V3(FX - 0.35, 1.05, PZ),
      new V3(FX - 0.3, 1.5, PZ),
      new V3(FX + 0.1, 1.85, PZ - 0.1),
      new V3(FX + 0.45, 1.55, PZ + 0.05),
      new V3(FX + 0.15, 1.25, PZ + 0.15),
      new V3(FX - 0.15, 1.6, PZ + 0.2),
      new V3(FX + 0.2, 2.1, PZ + 0.1),
      new V3(FX + 0.55, 2.2, PZ),
    ]);
    const fibre = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.03, 12, false), kit.glass({ opacity: 0.3, color: "#d8f0ff" }));
    ctx.group.add(fibre);
    const endGlow = kit.label("●", { height: 0.2, bg: "rgba(0,0,0,0)", color: "#ff5040" });
    endGlow.position.copy(curve.getPoint(1)).add(new V3(0.05, 0, 0));
    ctx.group.add(endGlow);
    const fibreTag = kit.label("Optical fibre: light stays trapped by total internal reflection", { height: 0.1 });
    fibreTag.position.set(FX + 0.1, 2.55, PZ);
    ctx.group.add(fibreTag);
    const pulses = [];
    const pulseMat = new THREE.MeshBasicMaterial({ color: "#ff4030", toneMapped: false });
    for (let k = 0; k < 16; k++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), pulseMat);
      ctx.group.add(m);
      pulses.push(m);
    }
    const frameN = new V3(),
      tmp = new V3();

    const st = ctx.station({
      id: "ch10-tir",
      title: "Total internal reflection pool",
      topic: "10.4",
      at: [0, 15.4],
      view: { pos: [0.8, 2.05, 15.9], look: [0.7, 1.2, PZ] },
      notes: "Ch 10 Example 4, Tutorial B1 & C1",
      applet: "refraction-and-tir.html",
      intro:
        "Light leaving water bends <b>away</b> from the normal. Tilt the underwater laser further and the escaping ray gets flatter until it skims the surface: that is the <b>critical angle</b>. Go past it and <b>no light escapes</b>. The surface acts like a perfect mirror.",
      challenge: "Aim the underwater laser so the beam is <b>totally internally reflected</b> off the surface and lands on the <b>sensor</b> on the pool floor.",
      update(dt) {
        const T = PW.time;
        for (let k = 0; k < pulses.length; k++) {
          const u = (T * 0.22 + k / pulses.length) % 1;
          curve.getPoint(u, tmp);
          curve.getTangent(u, frameN);
          const side = new V3(0, 1, 0).cross(frameN).normalize();
          const zig = ((u * 70) % 2) - 1; // -1..1 triangle wave = bouncing between the walls
          pulses[k].position.copy(tmp).addScaledVector(side, 0.02 * (1 - 2 * Math.abs(zig)));
        }
      },
      build(panel) {
        panel.choice({
          id: "med",
          label: "The pool is filled with…",
          value: s.med,
          options: [
            { value: "water", label: "Water (n = 1.33)" },
            { value: "glass", label: "Glass (n = 1.50)" },
          ],
          onChange: (v) => ((s.med = v), update()),
        });
        panel.slider({ id: "i", label: "Angle of incidence at the surface", min: 0, max: 80, step: 0.5, value: s.i, fmt: (v) => `${v.toFixed(1)}°`, onInput: (v) => ((s.i = v), update()) });
        panel.readouts([
          { id: "ic", label: "Critical angle" },
          { id: "R", label: "Refracted ray" },
          { id: "st", label: "What happens" },
        ]);
        panel.answer({
          id: "ans",
          label: "Bonus: critical angle for water → air",
          unit: "°",
          onCheck: (v) => {
            const want = D(critical(1.33, 1.0));
            if (!isFinite(v)) return { ok: false, msg: "Type a number first." };
            return Math.abs(v - want) <= 0.3
              ? { ok: true, msg: `Yes: sin(critical angle) = 1.00 ÷ 1.33 = 0.752, so the critical angle is ${want.toFixed(1)}°.` }
              : { ok: false, msg: "At the critical angle R = 90° (sin 90° = 1), so sin(critical angle) = n(air) ÷ n(water)." };
          },
        });
      },
      refresh(panel) {
        const n = N[s.med];
        panel.set("ic", `sin i<sub>c</sub> = 1.00 ÷ ${n.toFixed(2)} → i<sub>c</sub> = <b>${D(out.ic).toFixed(1)}°</b>`);
        panel.set("R", out.R === null ? "none" : `R = ${D(out.R).toFixed(1)}°`);
        panel.set("st", out.state);
        if (out.hit) panel.win();
        else if (out.R === null) panel.status("Total internal reflection! Now fine-tune the angle to land on the sensor.", "warn");
        else panel.status("Light is still escaping. Increase the angle.");
      },
    });
    st.debug = { s, out, update };
  }
})();
