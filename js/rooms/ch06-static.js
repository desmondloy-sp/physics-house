/* Room 6: Static Electricity (notes Chapter 6). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;
  const K = PW.K_COULOMB;
  const E = PW.E_CHARGE;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right

  PW.registerRoom({
    index: 5,
    title: "Static Electricity",
    short: "Static",
    color: "#9b5de5",
    summary: ["Like charges repel, unlike charges attract", "Coulomb’s law: F = kQ₁Q₂ / r²", "Charging by friction, contact, induction"],
    // Quests: each is one of this room's challenges plus a question from Tutorial 6 (answers from its
    // key, checked against the colleague's corrected worked solutions). Not used, because a station
    // uses or shows them: A1 (the atom builder's own challenge), A4 (the pith balls' own challenge) and
    // Example 2 (an atom-builder button). The pith balls' sliders stop at 60 nC and 40 cm, so C2
    // (1.00 × 10⁻⁵ C at 3.00 m) can't be read off them. The charging bench's readout says the touched
    // sphere takes the rod's sign, which a student can check by doing it: fine for a predict-first
    // question (C5). Order: 6.1 charge, 6.4-6.5 charging, 6.6 uses; the pith balls (6.2-6.3,
    // Coulomb's law) move to the end because C2 is the hardest question, as Room 4 moved its beam.
    // Lewis also looks after Room 1.
    quest: {
      giver: { who: "lewis", name: "Lewis", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Lewis again. I look after Room 1 as well. This room is Chapter 6: static electricity.",
        "There are four quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the charged pith balls, is the room trial.",
      ],
      again: "Welcome back to the static electricity room.",
      outro: "That's every quest in the static electricity room. Charge, charging and Coulomb's law: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch6-atom", "ch6-charging", "ch6-paint", "ch6-coulomb"],
      // Explorer (unlocks when every quest here is done): charge comes in whole electrons
      explorer: {
        station: "ch6-atom",
        title: "Build an ion",
        task: "Build an atom with <b>8 protons</b> and <b>8 neutrons</b>, then give it a charge of <b>−3.20 × 10⁻¹⁹ C</b>.",
        hint: "Each extra electron carries −1.60 × 10⁻¹⁹ C. How many extra electrons make −3.20 × 10⁻¹⁹ C?",
        done: "−3.20 × 10⁻¹⁹ ÷ (−1.60 × 10⁻¹⁹) = 2 extra electrons, so 8 + 2 = 10 electrons. Neutrons carry no charge.",
        check(st) {
          const s = st.debug.s;
          return s.p === 8 && s.n === 8 && s.e === 10;
        },
      },
      questions: {
        "ch6-atom": {
          when: "after",
          type: "num",
          source: "Tutorial 6, B2",
          prompt: "Object A has a charge of <b>−1.2 × 10⁻¹³ C</b> and object B is neutral. <b>Two million electrons</b> are removed from A and placed on B. What is the <b>final charge on A</b>? Give its sign. (Type it like 4.5e-13, with a − in front if it is negative.)",
          answer: 2.0e-13,
          answerText: "+2.0 × 10⁻¹³",
          units: "C",
          hint: "Find the charge the electrons carry first. Removing negative charge from A makes A's charge go up.",
          hint2: "The electrons carry 2 000 000 × (−1.60 × 10⁻¹⁹) = −3.2 × 10⁻¹³ C. A's final charge = −1.2 × 10⁻¹³ − (−3.2 × 10⁻¹³).",
          mistakes: [
            { answer: -4.4e-13, feedback: "That adds the electrons' charge to A. The electrons are removed from A, so subtract their −3.2 × 10⁻¹³ C." },
            { answer: 3.2e-13, feedback: "That would be A's charge if it had started neutral (Tutorial 6 B1). Here A starts at −1.2 × 10⁻¹³ C." },
            { answer: -2.0e-13, feedback: "Check the sign. A has lost more negative charge than it started with, so it ends up positive." },
            { answer: -3.2e-13, feedback: "That is B's final charge: B gains the electrons. The question asks for A." },
            { answer: 2e6, feedback: "That is the number of electrons. Multiply it by the charge on one electron, then work out A's new charge." },
          ],
          explain: "The electrons carry 2 000 000 × (−1.60 × 10⁻¹⁹) = −3.2 × 10⁻¹³ C. Removing them from A: final charge = −1.2 × 10⁻¹³ − (−3.2 × 10⁻¹³) = +2.0 × 10⁻¹³ C. A is now positive. (B ends with −3.2 × 10⁻¹³ C.)",
        },
        "ch6-charging": {
          when: "before",
          type: "mcq",
          source: "Tutorial 6, C5",
          prompt: "A light <b>metal</b> ball hangs by a thread. A charged rod is held near: the ball moves towards the rod and touches it. Straight after touching, it <b>flies away</b> from the rod. Why does it fly away? (Touch the sphere with a rod on the contact setting to check.)",
          choices: [
            "Touching makes the ball neutral again, so the rod no longer pulls on it and the thread swings it back",
            "Charge passes between the rod and the ball, so the ball now has the same type of charge as the rod, and like charges repel",
            "Touching gives the ball the opposite type of charge to the rod, and opposite charges repel",
            "The rod's charge only attracts the ball while it is neutral; a metal ball cannot hold any charge of its own",
          ],
          answer: 1,
          hint: "The ball is a conductor. Think about which way charge moves when it touches the charged rod, and what sign the ball is left with.",
          mistakes: [
            { answer: 0, feedback: "A neutral ball would still be attracted, the way it was at the start. Something must push it away." },
            { answer: 2, feedback: "Opposite charges attract, they don't repel. Touching gives the ball the same type of charge as the rod." },
            { answer: 3, feedback: "A metal ball can hold charge; on an insulating thread the charge can't leak away. Touching charges it." },
          ],
          explain: "At first the rod induces the opposite charge on the near side of the ball. That charge is closer than the like charge on the far side, so the ball is attracted and touches the rod. When they touch, charge passes between them (electrons flow from the ball to a positive rod, or from a negative rod to the ball). The ball now has the same type of charge as the rod, and like charges repel, so it flies away.",
        },
        "ch6-paint": {
          when: "after",
          type: "mcq",
          source: "Tutorial 6, C8",
          prompt: "An <b>electrostatic precipitator</b> cleans the dusty air from a chimney. The air passes a <b>negatively charged wire grid</b>, then <b>positively charged collecting plates</b>. Why does the dust end up on the plates?",
          choices: [
            "The grid makes the dust positive, and the positive plates attract it",
            "The plates are heavy, so their gravity pulls the dust out of the air",
            "Dust only sticks to metal, so it would land on the plates with or without the charges",
            "The grid gives the dust a negative charge, and opposite charges attract, so the positive plates pull the dust out of the air",
          ],
          answer: 3,
          hint: "The dust passes the negative grid first. What charge does it pick up there, and how does that charge behave near the positive plates?",
          mistakes: [
            { answer: 0, feedback: "A negative grid charges the dust negatively. And positive dust would be repelled by positive plates." },
            { answer: 1, feedback: "The force that traps the dust is electric, not gravity: it is the attraction between opposite charges." },
            { answer: 2, feedback: "Without the charges the dust would mostly be carried out with the air. The electric attraction is what traps it." },
          ],
          explain: "The negatively charged wire grid gives the dust particles a negative charge. The collecting plates are positive, and opposite charges attract, so the dust is pulled onto the plates and the air leaves clean. It is the same idea as this booth: charged paint droplets are attracted onto the earthed car door.",
        },
        "ch6-coulomb": {
          when: "after",
          type: "num",
          source: "Tutorial 6, C2",
          prompt: "Two point charges A and B are <b>3.00 m</b> apart. Each exerts an electric force of <b>1.00 N</b> on the other. A carries <b>10 times</b> as much charge as B. Find the size of the <b>charge on B</b>. (Type it like 1.23e-5.)",
          answer: 1.0e-5,
          answerText: "1.00 × 10⁻⁵",
          units: "C",
          hint: "Use F = kQ<sub>A</sub>Q<sub>B</sub> ÷ r² with Q<sub>A</sub> = 10Q<sub>B</sub>, so F = 10kQ<sub>B</sub>² ÷ r². Rearrange for Q<sub>B</sub>², then take the square root.",
          hint2: "Q<sub>B</sub>² = F r² ÷ (10k) = 1.00 × 3.00² ÷ (10 × 8.99 × 10⁹) = 1.00 × 10⁻¹⁰ C².",
          mistakes: [
            { answer: 1.0e-10, feedback: "That is Q<sub>B</sub>². Take the square root." },
            { answer: 1.0e-4, feedback: "That is the charge on A, which is 10 times the charge on B." },
            { answer: 3.16e-5, feedback: "You left out the 10: Q<sub>A</sub> = 10Q<sub>B</sub>, so F = 10kQ<sub>B</sub>² ÷ r²." },
            { answer: 5.78e-6, feedback: "Square the distance: r² = 3.00² = 9.00 m²." },
          ],
          explain: "Q<sub>A</sub> = 10Q<sub>B</sub>, so F = kQ<sub>A</sub>Q<sub>B</sub> ÷ r² = 10kQ<sub>B</sub>² ÷ r². Then Q<sub>B</sub>² = F r² ÷ (10k) = 1.00 × 9.00 ÷ (8.99 × 10¹⁰) = 1.00 × 10⁻¹⁰ C², so Q<sub>B</sub> = 1.00 × 10⁻⁵ C (and Q<sub>A</sub> = 1.00 × 10⁻⁴ C). Only the size is asked, so the signs don't matter.",
        },
      },
    },
    build(ctx) {
      atom(ctx);
      pithBalls(ctx);
      chargingBench(ctx);
      sprayBooth(ctx);
      vanDeGraaff(ctx);
      ctx.chalkboard(-7.0, 20.2, Math.PI - 0.6, ["Static", "e = 1.60 × 10⁻¹⁹ C", "F = kQ₁Q₂ ÷ r²", "k = 8.99 × 10⁹", "like repel, unlike attract"]);
    },
  });

  /** A fur pelt: dense short hairs in warm browns. */
  let furT = null;
  const furTex = () => {
    if (furT) return furT;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#8a6440";
    x.fillRect(0, 0, 256, 256);
    const rnd = PW.makeRng(707);
    for (let i = 0; i < 9000; i++) {
      const v = rnd();
      x.strokeStyle = v < 0.4 ? "rgba(60,40,22,0.5)" : v < 0.8 ? "rgba(170,128,84,0.55)" : "rgba(225,200,160,0.5)";
      x.lineWidth = 1;
      const px = rnd() * 256, py = rnd() * 256, a = 0.9 + rnd() * 0.5;
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + Math.cos(a) * 7, py + Math.sin(a) * 7);
      x.stroke();
    }
    furT = new THREE.CanvasTexture(c);
    furT.colorSpace = THREE.SRGBColorSpace;
    return furT;
  };

  // + and − markers share two materials (markers are rebuilt on every step)
  let chargeProto = null;
  const chargeSprite = (sign) => {
    if (!chargeProto) chargeProto = { 1: kit.label("+", { height: 0.075, bg: "rgba(215,38,61,0.92)", renderOrder: 8 }), [-1]: kit.label("−", { height: 0.075, bg: "rgba(40,110,230,0.92)", renderOrder: 8 }) };
    const p = chargeProto[sign > 0 ? 1 : -1];
    const sp = new THREE.Sprite(p.material);
    sp.scale.copy(p.scale);
    sp.renderOrder = 8;
    return sp;
  };

  // ---------------------------------------------------------------------------------------
  // Station A: atom builder: charge = number of electrons × e (6.1)
  // ---------------------------------------------------------------------------------------
  function atom(ctx) {
    const AX = 4.4,
      AZ = 8.8,
      AY = 1.55;
    ctx.batch.cyl(0.4, 0.5, 0.9, kit.mat("#2e343b", { metal: 0.5 }), AX, 0.45, AZ, 24);
    ctx.collideCircle(AX, AZ, 0.6);
    const root = new THREE.Group();
    root.position.set(AX, AY, AZ);
    ctx.group.add(root);
    const nucleus = new THREE.Group();
    root.add(nucleus);
    const shells = [0.34, 0.52, 0.7];
    const rings = shells.map((r, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.004, 6, 80), kit.basic("#8fd3ff", { opacity: 0.5 }));
      ring.rotation.set(Math.PI / 2 + 0.35 * (i - 1), 0.4 * i, 0);
      root.add(ring);
      return ring;
    });
    const eMat = kit.matU("#3b82f6", { emissive: "#3b82f6", emissiveIntensity: 0.7 });
    const electrons = [];
    const pMat = kit.mat("#e5484d", { rough: 0.4 }),
      nMat = kit.mat("#9aa3ab", { rough: 0.4 });
    const s = { p: 2, n: 2, e: 2 };
    const rnd = PW.makeRng(66);
    const nucleons = [];
    for (let i = 0; i < 32; i++) {
      const u = rnd(),
        v = rnd(),
        rr = 0.09 * Math.cbrt(rnd());
      const th = 2 * Math.PI * u,
        ph = Math.acos(2 * v - 1);
      nucleons.push(new V3(rr * Math.sin(ph) * Math.cos(th), rr * Math.sin(ph) * Math.sin(th), rr * Math.cos(ph)));
    }
    function build() {
      nucleus.clear();
      const total = s.p + s.n;
      for (let i = 0; i < total; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), i < s.p ? pMat : nMat); // exactly p protons
        m.position.copy(nucleons[i % nucleons.length]).multiplyScalar(0.6 + total * 0.03);
        nucleus.add(m);
      }
      electrons.forEach((e) => root.remove(e.mesh));
      electrons.length = 0;
      const caps = [2, 8, 8];
      let left = s.e;
      caps.forEach((cap, si) => {
        const k = Math.min(cap, left);
        left -= k;
        for (let j = 0; j < k; j++) {
          const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), eMat);
          root.add(mesh);
          electrons.push({ mesh, shell: si, phase: (j / k) * Math.PI * 2 });
        }
      });
    }
    build();
    const tag = kit.label("neutral atom", { height: 0.14 });
    tag.position.set(AX, AY + 1.02, AZ);
    ctx.group.add(tag);
    const legend = kit.label("● proton (+)   ● neutron   ● electron (−)", { height: 0.1 });
    legend.position.set(AX, AY + 0.82, AZ);
    ctx.group.add(legend);
    const st = ctx.station({
      id: "ch6-atom",
      title: "Atom builder: what is charge?",
      topic: "6.1",
      at: [AX, 6.9],
      view: { pos: [AX + 0.2, 1.8, 7.3], look: [AX, 1.5, AZ] },
      notes: "Ch 6 Examples 1–5, Tutorial A1–A3",
      intro:
        "Atoms have <b>protons (+)</b> and <b>neutrons</b> in the nucleus, with <b>electrons (−)</b> around it. Each electron carries <b>−1.60 × 10⁻¹⁹ C</b> and each proton +1.60 × 10⁻¹⁹ C. Objects get charged by <b>gaining or losing electrons</b>; protons never move. More electrons than protons means negative, fewer means positive.",
      challenge: "Tutorial A1: how many electrons make a charge of <b>−25.0 C</b>? (Type it like 1.23e20.)",
      update(dt) {
        const T = PW.time;
        for (const e of electrons) {
          const r = shells[e.shell];
          const a = e.phase + T * (1.6 - e.shell * 0.35);
          const v = new V3(Math.cos(a) * r, Math.sin(a) * r, 0).applyEuler(rings[e.shell].rotation);
          e.mesh.position.copy(v);
        }
        nucleus.rotation.y += dt * 0.4;
      },
      build(panel) {
        const upd = () => {
          build();
          const q = s.p - s.e;
          tag.userData.set(q === 0 ? "neutral atom" : q > 0 ? `positive ion (+${q})` : `negative ion (${q})`);
        };
        panel.slider({ id: "p", label: "Protons", min: 1, max: 14, step: 1, value: s.p, fmt: (v) => `${v}`, onInput: (v) => ((s.p = v), upd()) });
        panel.slider({ id: "n", label: "Neutrons", min: 0, max: 14, step: 1, value: s.n, fmt: (v) => `${v}`, onInput: (v) => ((s.n = v), upd()) });
        panel.slider({ id: "e", label: "Electrons", min: 0, max: 18, step: 1, value: s.e, fmt: (v) => `${v}`, onInput: (v) => ((s.e = v), upd()) });
        panel.button({
          id: "ex2",
          label: "Example 2: 14 protons, 16 electrons",
          onClick: () => {
            panel.reg.controls.p.set(14);
            panel.reg.controls.n.set(14);
            panel.reg.controls.e.set(16);
          },
        });
        panel.readouts([
          { id: "count", label: "Extra electrons" },
          { id: "q", label: "Net charge" },
          { id: "kind", label: "So the particle is" },
        ]);
        panel.answer({
          id: "ans",
          label: "Electrons in −25.0 C",
          unit: "electrons",
          onCheck: (v) => {
            if (!isFinite(v)) return { ok: false, msg: "Type a number first, e.g. 1.56e20." };
            const want = 25 / E;
            if (Math.abs(v - want) / want <= 0.01) {
              panel.win();
              return { ok: true, msg: `Yes: n = Q ÷ e = 25.0 ÷ (1.60 × 10⁻¹⁹) = 1.56 × 10²⁰ electrons.` };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            return { ok: false, msg: "Divide the total charge by the charge on one electron (1.60 × 10⁻¹⁹ C)." };
          },
        });
        upd();
      },
      refresh(panel) {
        const q = s.p - s.e;
        panel.set("count", `${s.e} − ${s.p} = ${s.e - s.p}`);
        panel.set("q", q === 0 ? "0 C" : `${q > 0 ? "+" : "−"}${Math.abs(q)} × 1.60 × 10⁻¹⁹ = <b>${q > 0 ? "+" : "−"}${PW.sci(Math.abs(q) * E, 3)} C</b>`);
        panel.set("kind", q === 0 ? "neutral (equal + and −)" : q > 0 ? "<b>positive</b>: fewer electrons than protons" : "<b>negative</b>: more electrons than protons");
      },
    });
    st.debug = { s };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: Coulomb's law with two charged pith balls on threads (6.2, 6.3)
  // ---------------------------------------------------------------------------------------
  function pithBalls(ctx) {
    const FX = -4.2,
      FZ = 9.0,
      TOP = 1.95,
      L = 0.5,
      R = 0.03,
      M = 0.0002; // 0.2 g metal-coated pith balls
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    // a steel gallows stand: two rods on a heavy base, a crossbar carrying the two silk threads
    const rodSteel = kit.mat("#cfd4d9", { metal: 1, rough: 0.22 });
    ctx.batch.cyl(0.018, 0.018, 1.4, rodSteel, FX, TOP + 0.03, FZ, 12, 0, Math.PI / 2);
    for (const sx of [-1, 1]) ctx.batch.cyl(0.022, 0.022, TOP + 0.05, rodSteel, FX + sx * 0.67, (TOP + 0.05) / 2, FZ, 14);
    ctx.batch.box(1.5, 0.05, 0.5, kit.mat("#20364f", { metal: 0.5, rough: 0.45 }), FX, 0.025, FZ);
    ctx.collideBox(FX, FZ, 1.6, 0.6);
    const U = (u) => FX + RT * u; // viewer-right coordinate -> local x
    const balls = [0, 1].map((i) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), kit.matU("#d9b45a", { metal: 0.9, rough: 0.3 })); // gold-coated pith ball
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 6), kit.mat("#f4f1ea"));
      const tag = kit.label("", { height: 0.08 });
      ctx.group.add(mesh, thread, tag);
      return { mesh, thread, tag, th: 0, w: 0 };
    });
    const arrows = [0, 1].map(() => {
      const a = kit.arrow("#ffd166", { label: "", radius: 0.01, labelHeight: 0.08, headMax: 0.05 });
      ctx.group.add(a);
      return a;
    });
    const fieldMat = new THREE.LineBasicMaterial({ color: "#ffd166", transparent: true, opacity: 0.75 });
    const field = new THREE.LineSegments(new THREE.BufferGeometry(), fieldMat);
    ctx.group.add(field);
    const s = { Q1: 50, Q2: 50, d0: 0.1, fieldOn: true, lastField: -1, touched: false };
    const pos = (i) => {
      const hu = (i === 0 ? -1 : 1) * (s.d0 / 2);
      const b = balls[i];
      return { u: hu + L * Math.sin(b.th), y: TOP - L * Math.cos(b.th), hu };
    };
    const coulomb = () => {
      const p0 = pos(0),
        p1 = pos(1);
      const du = p0.u - p1.u,
        dy = p0.y - p1.y;
      const r = Math.hypot(du, dy);
      const F = (K * s.Q1 * 1e-9 * s.Q2 * 1e-9) / (r * r); // + = repulsion
      return { r, F, du: du / r, dy: dy / r };
    };
    function traceField() {
      const pts = [];
      const q = [s.Q1, s.Q2];
      const P = [pos(0), pos(1)];
      const Ef = (u, y) => {
        let eu = 0,
          ey = 0;
        for (let i = 0; i < 2; i++) {
          const du = u - P[i].u,
            dy = y - P[i].y;
          const r2 = du * du + dy * dy;
          const r3 = Math.pow(r2, 1.5) + 1e-9;
          eu += (q[i] * du) / r3;
          ey += (q[i] * dy) / r3;
        }
        return [eu, ey];
      };
      for (let i = 0; i < 2; i++) {
        if (q[i] === 0) continue;
        const dir = Math.sign(q[i]);
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2;
          let u = P[i].u + Math.cos(a) * (R + 0.005),
            y = P[i].y + Math.sin(a) * (R + 0.005);
          for (let n = 0; n < 90; n++) {
            const [eu, ey] = Ef(u, y);
            const m = Math.hypot(eu, ey) || 1;
            const nu = u + (dir * eu * 0.012) / m,
              ny = y + (dir * ey * 0.012) / m;
            pts.push(U(u), y, FZ - 0.02, U(nu), ny, FZ - 0.02);
            u = nu;
            y = ny;
            const j = 1 - i;
            if (q[j] !== 0 && Math.hypot(u - P[j].u, y - P[j].y) < R) break;
            if (Math.abs(u) > 0.7 || y < TOP - 0.95 || y > TOP) break;
          }
        }
      }
      field.geometry.dispose();
      field.geometry = new THREE.BufferGeometry();
      field.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      field.visible = s.fieldOn;
    }
    function draw() {
      const c = coulomb();
      [0, 1].forEach((i) => {
        const p = pos(i);
        const b = balls[i];
        b.mesh.position.set(U(p.u), p.y, FZ);
        const a = new V3(U(p.hu), TOP, FZ),
          bb = new V3(U(p.u), p.y + R, FZ);
        const d = bb.clone().sub(a);
        b.thread.position.copy(a).add(bb).multiplyScalar(0.5);
        b.thread.scale.set(1, d.length(), 1);
        b.thread.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
        const q = i === 0 ? s.Q1 : s.Q2;
        b.mesh.material.color.set(q > 0 ? "#e8a89a" : q < 0 ? "#a9c2e8" : "#d9b45a"); // faint tint shows the sign
        b.tag.position.set(U(p.u), p.y - 0.09, FZ - 0.04);
        b.tag.userData.set(`${q > 0 ? "+" : q < 0 ? "−" : ""}${Math.abs(q)} nC`);
        const sgn = i === 0 ? 1 : -1;
        const len = Math.min(0.28, Math.abs(c.F) * 60);
        arrows[i].visible = Math.abs(c.F) > 1e-6;
        arrows[i].userData.set(new V3(U(p.u), p.y, FZ - 0.05), new V3(RT * c.du * sgn * Math.sign(c.F) * len, c.dy * sgn * Math.sign(c.F) * len, 0), "");
      });
    }
    const stepper = PW.makeStepper(1 / 2000);
    function reset() {
      balls.forEach((b) => ((b.th = 0), (b.w = 0)));
      s.touched = false;
      draw();
      traceField();
    }
    reset();
    const st = ctx.station({
      id: "ch6-coulomb",
      title: "Coulomb’s law: charged pith balls",
      topic: "6.2 & 6.3",
      at: [FX, 7.1],
      view: { pos: [FX, 1.65, 7.75], look: [FX, 1.55, FZ] },
      notes: "Ch 6 Coulomb’s law, Examples 6–7, Tutorial A4",
      applet: "coulombs-law-field.html",
      intro:
        "Two tiny metal-coated pith balls (0.2 g each) hang on threads. <b>Like charges repel, unlike charges attract</b>. The size of the force is <b>F = kQ₁Q₂ ÷ r²</b> with k = 8.99 × 10⁹ N m² C⁻²: halve the distance and the force becomes <b>four times</b> bigger. The yellow lines are <b>electric field lines</b>: they leave + charges and end on − charges.",
      challenge: "Tutorial A4: two small balls with charges <b>+6.00 × 10⁻¹¹ C</b> and <b>−6.00 × 10⁻¹¹ C</b> are <b>20.0 cm</b> apart. Calculate the force between them. (Type it like 1.23e-10.)",
      update(dt) {
        stepper(dt, (h) => {
          const c = coulomb();
          [0, 1].forEach((i) => {
            const b = balls[i];
            const sgn = i === 0 ? 1 : -1; // force on ball 0 points along (p0 - p1)
            const Fu = c.F * c.du * sgn,
              Fy = c.F * c.dy * sgn;
            const tangential = Fu * Math.cos(b.th) + Fy * Math.sin(b.th);
            b.w += ((-M * g * Math.sin(b.th) + tangential) / (M * L) - 2.5 * b.w) * h; // air drag on a 0.2 g ball damps the swing quickly
            b.th += b.w * h;
          });
          const c2 = coulomb();
          if (c2.r < 2 * R) {
            // metal balls touch: the charge shares out equally, then they spring apart
            const q = (s.Q1 + s.Q2) / 2;
            s.Q1 = s.Q2 = q;
            s.touched = true;
            balls.forEach((b) => (b.w = 0));
            balls[0].th -= 0.01;
            balls[1].th += 0.01;
            const p = PW.ui.panel;
            if (p && PW.ui.current === st) {
              p.reg.controls.Q1.el.value = q;
              p.reg.controls.Q2.el.value = q;
              p.reg.controls.Q1.el.dispatchEvent(new Event("input"));
              p.reg.controls.Q2.el.dispatchEvent(new Event("input"));
            }
          }
        });
        draw();
        if (s.fieldOn && PW.time - s.lastField > 0.12) {
          s.lastField = PW.time;
          traceField();
        }
      },
      build(panel) {
        panel.slider({ id: "Q1", label: "Charge on the left ball", min: -60, max: 60, step: 5, value: s.Q1, fmt: (v) => `${v > 0 ? "+" : ""}${v} nC`, onInput: (v) => (s.Q1 = v) });
        panel.slider({ id: "Q2", label: "Charge on the right ball", min: -60, max: 60, step: 5, value: s.Q2, fmt: (v) => `${v > 0 ? "+" : ""}${v} nC`, onInput: (v) => (s.Q2 = v) });
        panel.slider({ id: "d0", label: "Gap between the hanging points", min: 0.04, max: 0.4, step: 0.01, value: s.d0, fmt: (v) => `${(v * 100).toFixed(0)} cm`, onInput: (v) => (s.d0 = v) });
        panel.toggle({ id: "field", label: "Show electric field lines", value: s.fieldOn, onChange: (v) => ((s.fieldOn = v), traceField()) });
        panel.button({ id: "still", label: "Steady the balls", onClick: reset });
        panel.readouts([
          { id: "r", label: "Distance between centres r" },
          { id: "F", label: "Coulomb force" },
          { id: "kind", label: "Force is" },
          { id: "note", label: "Note" },
        ]);
        panel.answer({
          id: "ans",
          label: "Force for Tutorial A4",
          unit: "N",
          onCheck: (v) => {
            const want = (K * 6e-11 * 6e-11) / (0.2 * 0.2);
            if (!isFinite(v)) return { ok: false, msg: "Type a number first, e.g. 8.00e-10." };
            if (Math.abs(v - want) / want <= 0.01) {
              panel.win();
              return { ok: true, msg: "Correct: F = 8.99×10⁹ × (6.00×10⁻¹¹)² ÷ 0.200² = 8.09 × 10⁻¹⁰ N." };
            }
            panel.miss({}); // one wrong number = one try (a blank box above is not)
            return { ok: false, msg: "Use F = kQ₁Q₂ ÷ r² with the magnitudes of the charges, and r in metres (20.0 cm = 0.200 m)." };
          },
        });
      },
      refresh(panel) {
        const c = coulomb();
        panel.set("r", `${(c.r * 100).toFixed(1)} cm`);
        panel.set("F", `8.99×10⁹ × ${Math.abs(s.Q1)}×10⁻⁹ × ${Math.abs(s.Q2)}×10⁻⁹ ÷ ${c.r.toFixed(3)}² = <b>${PW.sci(Math.abs(c.F), 3)} N</b>`);
        panel.set("kind", c.F > 0 ? "<b>repulsion</b> (like charges)" : c.F < 0 ? "<b>attraction</b> (unlike charges)" : "zero (one ball is neutral)");
        panel.set("note", s.touched ? "They touched! Metal balls share their charge equally, so now they repel." : `Each ball weighs mg = ${(M * g).toFixed(3)} N; compare with F.`);
      },
    });
    st.debug = { s, coulomb, reset };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: charging bench: friction, contact, induction; conductors and insulators (6.4, 6.5)
  // ---------------------------------------------------------------------------------------
  function chargingBench(ctx) {
    const BX = -4.4,
      BZ = 15.6,
      H = 0.9;
    ctx.table(BX, BZ, 2.6, 1.0, H, { top: kit.mat("#3b434c", { rough: 0.7 }) });
    const SX = BX + RT * 0.55,
      SY = H + 0.62,
      SR = 0.2;
    // metal sphere on an insulating (acrylic) stand
    ctx.batch.cyl(0.025, 0.025, 0.42, kit.glass({ opacity: 0.4, color: "#e3f3fb" }), SX, H + 0.21, BZ, 16); // clear acrylic insulating stand
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(SR, 40, 24), kit.matU("#dfe3e7", { metal: 1, rough: 0.14 })); // polished aluminium sphere
    sphere.position.set(SX, SY, BZ);
    ctx.group.add(sphere);
    const standTag = kit.label("insulating stand", { height: 0.07 });
    standTag.position.set(SX + RT * 0.25, H + 0.15, BZ - 0.1);
    ctx.group.add(standTag);
    // charged rod on a little trolley that slides towards the sphere
    const rod = new THREE.Group();
    const rodMat = new THREE.MeshPhysicalMaterial({ color: "#dff1f7", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45, depthWrite: false });
    const rodMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 20), rodMat);
    // glass (+), ebonite (-) or amber (rubbed on fur): each looks like the real material
    const setRodLook = (kind) => {
      const look = { glass: ["#dff1f7", 0.45, 0.05], ebonite: ["#141517", 1, 0.25], amber: ["#c9761f", 0.75, 0.1] }[kind];
      rodMat.color.set(look[0]);
      rodMat.opacity = look[1];
      rodMat.transparent = look[1] < 1;
      rodMat.depthWrite = look[1] >= 1;
      rodMat.roughness = look[2];
      rodMat.needsUpdate = true;
    };
    rodMesh.rotation.z = Math.PI / 2;
    rod.add(rodMesh);
    ctx.group.add(rod);
    const rodTag = kit.label("", { height: 0.08 });
    ctx.group.add(rodTag);
    // earth wire + switch
    const EX = SX + RT * 0.05,
      EZ = BZ - 0.42;
    const earthWire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), kit.matU("#2fb36b"));
    ctx.group.add(earthWire);
    ctx.batch.box(0.16, 0.02, 0.16, kit.mat("#b87333", { metal: 1, rough: 0.35 }), EX, H + 0.01, EZ); // copper earth plate
    const earthTag = kit.label("⏚ earth", { height: 0.08 });
    earthTag.position.set(EX, H + 0.14, EZ - 0.05);
    ctx.group.add(earthTag);
    const markers = new THREE.Group();
    ctx.group.add(markers);
    const flow = [];
    for (let i = 0; i < 12; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), kit.basic("#3b82f6"));
      d.visible = false;
      ctx.group.add(d);
      flow.push({ mesh: d, t: -1, path: null });
    }
    // fur pad for friction charging
    const fur = new THREE.Mesh(kit.boxGeo(0.3, 0.035, 0.24, 0.015), kit.mat("#ffffff", { rough: 1, map: furTex() })); // a rabbit-fur pelt
    fur.position.set(BX + 0.85, H + 0.05, BZ);
    ctx.group.add(fur);
    const furMarks = new THREE.Group();
    ctx.group.add(furMarks);

    const s = { mode: "induction", rodSign: 1, rodPos: "away", earth: false, q: 0, rodQ: 6, furQ: 0, touchedEver: false, log: [], attempt: {} };
    // The challenge set-up is induction with the + rod. One failed attempt = one try: touching the
    // sphere (the rule says never), or taking the rod away while the sphere is still earthed (the
    // charge drains away). Repeated touches in one attempt count once; an attempt ends when the rod
    // is taken away, or on "Start again". Other modes and the − rod are exploring, not tries.
    const challengeSetup = () => s.mode === "induction" && s.rodSign > 0;
    const missTry = () => PW.quests && PW.quests.miss(st, s.attempt);
    const N_IND = 4; // charges pushed around by the rod
    const rodX = { away: BX - RT * -0.9 + 0.0, near: SX - RT * -(SR + 0.5), touch: SX - RT * -(SR + 0.43) };
    function rodPosX() {
      // rod lies on the viewer's left of the sphere and slides right towards it
      return s.rodPos === "away" ? SX - RT * 1.15 : s.rodPos === "near" ? SX - RT * (SR + 0.45) : SX - RT * (SR + 0.4);
    }
    void rodX;
    function layout() {
      markers.clear();
      furMarks.clear();
      // sphere charges on the visible circle (front face)
      const near = s.rodPos !== "away" && s.mode !== "friction";
      const put = (sign, angle, rr = SR * 0.8) => {
        const m = chargeSprite(sign);
        m.position.set(SX + RT * Math.cos(angle) * rr, SY + Math.sin(angle) * rr, BZ - SR - 0.02);
        markers.add(m);
      };
      const q = s.q;
      if (near && s.mode === "induction") {
        // polarised: charges opposite to the rod gather on the near side (the viewer's left: angle π)
        const nearSign = -s.rodSign;
        const nNear = N_IND + (s.earth ? Math.max(0, Math.abs(q)) : 0) * 0;
        for (let k = 0; k < N_IND; k++) put(nearSign, Math.PI + (k - (N_IND - 1) / 2) * 0.32);
        const far = s.earth ? 0 : N_IND;
        for (let k = 0; k < far; k++) put(-nearSign, (k - (far - 1) / 2) * 0.32);
        // any extra (net) charge from earthing is already represented by the missing far side
        void nNear;
      } else {
        const n = Math.abs(q);
        for (let k = 0; k < n; k++) put(Math.sign(q), (k / Math.max(1, n)) * Math.PI * 2 + 0.3, SR * 0.72);
      }
      // rod charges
      const rx = rodPosX();
      for (let k = 0; k < Math.abs(s.rodQ); k++) {
        const m = chargeSprite(Math.sign(s.rodQ));
        m.position.set(rx + RT * (-0.32 + k * 0.1), SY + 0.05, BZ - 0.05);
        markers.add(m);
      }
      for (let k = 0; k < Math.abs(s.furQ); k++) {
        const m = chargeSprite(Math.sign(s.furQ));
        m.position.set(BX + 0.85 + (k - 1) * 0.07, H + 0.16, BZ - 0.12);
        furMarks.add(m);
      }
      rod.position.set(rx, SY, BZ);
      setRodLook(s.mode === "friction" ? "amber" : s.rodSign > 0 ? "glass" : "ebonite");
      rodTag.position.set(rx, SY + 0.17, BZ);
      rodTag.userData.set(s.mode === "friction" ? "amber rod" : s.rodSign > 0 ? "positive glass rod" : "negative rod");
      // earth wire: from the sphere's base down to the earth plate, only when connected
      earthWire.visible = s.earth;
      const a = new V3(SX, SY - SR, BZ - 0.1),
        b = new V3(EX, H + 0.05, EZ);
      const d = b.clone().sub(a);
      earthWire.position.copy(a).add(b).multiplyScalar(0.5);
      earthWire.scale.set(1, d.length(), 1);
      earthWire.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
      sphere.material.color.set(s.q > 0 ? "#efc9c4" : s.q < 0 ? "#c7d6ef" : "#dfe3e7");
    }
    function electronFlow(from, to, n = 6) {
      for (let i = 0; i < n; i++) {
        const f = flow[i];
        f.path = [from.clone(), to.clone()];
        f.t = -i * 0.08;
        f.mesh.visible = false;
      }
    }
    layout();
    const act = (what) => {
      s.log.push(what);
      const sphereC = new V3(SX, SY, BZ - SR - 0.03);
      if (what === "rub") {
        // amber pulls electrons off the fur (notes: amber has a greater attraction for electrons)
        electronFlow(new V3(BX + 0.85, H + 0.1, BZ - 0.12), new V3(rodPosX(), SY, BZ - 0.05));
        s.rodQ -= 3;
        s.furQ += 3;
      }
      if (what === "near") {
        s.rodPos = "near";
        if (s.earth && s.mode === "induction") {
          // already earthed: the far-side charge drains to earth straight away
          const top = new V3(SX, SY - SR, BZ - 0.1),
            plate = new V3(EX, H + 0.05, EZ);
          if (s.rodSign > 0) electronFlow(plate, top);
          else electronFlow(top, plate);
          s.q = -s.rodSign * N_IND;
        }
      }
      if (what === "away") {
        const wasNear = s.rodPos !== "away";
        if (challengeSetup() && wasNear) {
          if (s.earth) missTry(); // the rod left while the sphere was still earthed: the held charge drains away
          s.attempt = {}; // taking the rod away ends this attempt; the next one is a new try
        }
        s.rodPos = "away";
        if (s.earth && wasNear && s.q !== 0) {
          // still earthed: the charge that was held by the rod flows back to earth
          const top = new V3(SX, SY - SR, BZ - 0.1),
            plate = new V3(EX, H + 0.05, EZ);
          if (s.q < 0) electronFlow(top, plate);
          else electronFlow(plate, top);
          s.q = 0;
        }
      }
      if (what === "touch") {
        if (challengeSetup()) missTry(); // the challenge says the rod must never touch
        s.rodPos = "touch";
        s.touchedEver = true;
        if (s.rodSign > 0) {
          electronFlow(sphereC, new V3(rodPosX() + RT * 0.3, SY, BZ - 0.05)); // electrons leave the sphere for the + rod
          s.q += 2;
          s.rodQ -= 2;
        } else {
          electronFlow(new V3(rodPosX() + RT * 0.3, SY, BZ - 0.05), sphereC);
          s.q -= 2;
          s.rodQ += 2;
        }
      }
      if (what === "earthOn") {
        s.earth = true;
        const top = new V3(SX, SY - SR, BZ - 0.1),
          plate = new V3(EX, H + 0.05, EZ);
        if (s.rodPos !== "away" && s.mode === "induction") {
          // earthing while the rod is near: the far-side charge is cancelled by the earth
          const target = -s.rodSign * N_IND;
          if (s.q !== target) {
            if (s.rodSign > 0) electronFlow(plate, top);
            else electronFlow(top, plate);
            s.q = target;
          }
        } else if (s.q !== 0) {
          if (s.q > 0) electronFlow(plate, top);
          else electronFlow(top, plate);
          s.q = 0;
        }
      }
      if (what === "earthOff") s.earth = false;
      layout();
    };
    const st = ctx.station({
      id: "ch6-charging",
      title: "Charging bench",
      topic: "6.4 & 6.5",
      at: [BX, 13.6],
      view: { pos: [BX + 0.1, 1.85, 14.25], look: [BX, 1.3, BZ] },
      notes: "Ch 6 Charging by friction, contact, induction; Examples 8–11, Tutorial C4–C6",
      applet: "charging-methods.html",
      intro:
        "Only <b>electrons</b> move when things get charged. <b>Metals</b> are <b>conductors</b>: their free electrons flow easily. The sphere sits on an <b>insulating stand</b> so its charge can't leak away. <b>Friction</b> rubs electrons from one insulator onto another. <b>Contact</b> shares charge by touching. <b>Induction</b> uses a nearby charged rod plus an <b>earth</b> connection, and gives the <b>opposite</b> charge to the rod's.",
      challenge: "Using only the <b>positive</b> glass rod, give the metal sphere a <b>negative</b> charge. The rod must <b>never touch</b> the sphere.",
      update(dt) {
        flow.forEach((f) => {
          if (!f.path || f.t > 1) {
            f.mesh.visible = false;
            return;
          }
          f.t += dt * 1.4;
          if (f.t < 0) return;
          f.mesh.visible = f.t <= 1;
          f.mesh.position.lerpVectors(f.path[0], f.path[1], Math.min(1, f.t));
        });
        if (s.mode === "friction" && s.rubbing > 0) {
          s.rubbing -= dt;
          rod.position.x = rodPosX() + Math.sin(PW.time * 30) * 0.03;
        }
      },
      build(panel) {
        const restart = () => {
          s.rodPos = s.mode === "friction" ? "away" : "away";
          s.earth = false;
          s.q = 0;
          s.furQ = 0;
          s.rodSign = s.mode === "friction" ? -1 : s.rodSignChoice || 1;
          s.rodQ = s.mode === "friction" ? 0 : 6 * s.rodSign;
          s.touchedEver = false;
          s.log = [];
          s.attempt = {};
          layout();
        };
        panel.choice({
          id: "mode",
          label: "Method",
          value: s.mode,
          options: [
            { value: "friction", label: "Friction" },
            { value: "contact", label: "Contact" },
            { value: "induction", label: "Induction" },
          ],
          onChange: (v) => ((s.mode = v), restart()),
        });
        panel.choice({
          id: "rod",
          label: "Rod",
          value: 1,
          options: [
            { value: 1, label: "Positive (glass)" },
            { value: -1, label: "Negative" },
          ],
          onChange: (v) => ((s.rodSignChoice = v), restart()),
        });
        const r1 = panel.row();
        panel.button({ id: "rub", label: "Rub rod with fur", row: r1, onClick: () => s.mode === "friction" && ((s.rubbing = 0.8), act("rub")) });
        panel.button({ id: "near", label: "Bring rod near", row: r1, onClick: () => act("near") });
        panel.button({ id: "touch", label: "Touch sphere", row: r1, onClick: () => act("touch") });
        panel.button({ id: "away", label: "Take rod away", row: r1, onClick: () => act("away") });
        const r2 = panel.row();
        panel.button({ id: "earthOn", label: "Connect earth", row: r2, onClick: () => act("earthOn") });
        panel.button({ id: "earthOff", label: "Disconnect earth", row: r2, onClick: () => act("earthOff") });
        panel.button({ id: "restart", label: "Start again", row: r2, onClick: restart });
        panel.readouts([
          { id: "sphere", label: "Sphere's net charge" },
          { id: "rod", label: "Rod" },
          { id: "what", label: "What just happened" },
        ]);
      },
      refresh(panel) {
        const q = s.q;
        panel.set("sphere", q === 0 ? (s.rodPos !== "away" && s.mode === "induction" && !s.earth ? "0 (but polarised: − near the rod, + far side)" : "neutral") : `<b>${q > 0 ? "positive" : "negative"}</b> (${q > 0 ? "lost" : "gained"} electrons)`);
        panel.set("rod", s.mode === "friction" ? `amber rod ${s.rodQ < 0 ? "negative" : "neutral"}, fur ${s.furQ > 0 ? "positive" : "neutral"}` : `${s.rodSign > 0 ? "positive" : "negative"}, ${s.rodPos}`);
        const last = s.log[s.log.length - 1];
        const expl = {
          rub: "Electrons moved from the fur onto the amber. Amber −, fur + (equal amounts).",
          near: s.mode === "induction" ? "The rod attracts/repels the free electrons: the sphere's two sides get opposite charges." : "The rod is near. Nothing flows until they touch.",
          touch: "Electrons flowed between rod and sphere: the sphere now has the SAME sign as the rod.",
          earthOn: "The earth is a huge conductor: electrons flow through the wire to cancel the charge they can reach.",
          earthOff: "With the wire removed, whatever charge the sphere has is trapped on it.",
          away: s.q !== 0 ? "The trapped charge spreads evenly over the metal sphere." : "The rod is gone. Any separated charges mix back together.",
        };
        panel.set("what", last ? expl[last] || "" : "Choose a method and press the buttons in order.");
        if (s.mode === "induction" && s.rodSign > 0 && s.q < 0 && !s.touchedEver && s.rodPos === "away" && !s.earth) panel.win();
      },
    });
    st.debug = { s, act };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: electrostatic spray painting (6.6)
  // ---------------------------------------------------------------------------------------
  function sprayBooth(ctx) {
    const PX = 4.6,
      PZ = 16.4;
    const dark = kit.mat("#2e343b", { metal: 0.4, rough: 0.5 });
    ctx.batch.box(3.0, 0.04, 2.6, kit.mat("#5b6570", { rough: 0.9 }), PX, 0.02, PZ - 0.6);
    ctx.batch.box(3.0, 2.6, 0.06, kit.mat("#c9d1d9", { rough: 0.7 }), PX, 1.3, PZ + 0.45);
    for (const sx of [-1, 1]) ctx.batch.box(0.06, 2.6, 2.4, kit.mat("#c9d1d9", { rough: 0.7 }), PX + sx * 1.5, 1.3, PZ - 0.7);
    ctx.collideBox(PX, PZ + 0.45, 3.1, 0.2);
    // car door panel (the target) on a rack
    const W = 1.6,
      Hh = 1.0,
      Y0 = 0.55;
    const cells = { nx: 32, ny: 20 };
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 200;
    const g2 = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const door = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.04), [dark, dark, dark, dark, dark, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.3 })]);
    door.position.set(PX, Y0 + Hh / 2, PZ);
    ctx.group.add(door);
    ctx.batch.box(0.06, Y0, 0.06, dark, PX + 0.6, Y0 / 2, PZ);
    ctx.batch.box(0.06, Y0, 0.06, dark, PX - 0.6, Y0 / 2, PZ);
    const earthWire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 6), kit.mat("#2fb36b"));
    ctx.group.add(earthWire);
    const gun = new THREE.Group();
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 14), kit.mat("#9b5de5", { rough: 0.4 }));
    barrel.rotation.x = Math.PI / 2;
    gun.add(barrel);
    gun.position.set(PX, 1.05, PZ - 1.55);
    ctx.group.add(gun);
    ctx.batch.box(0.06, 1.0, 0.06, dark, PX, 0.5, PZ - 1.6);
    const MAXD = 420;
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 4), new THREE.MeshBasicMaterial({ color: "#c77dff", toneMapped: false }), MAXD);
    drops.frustumCulled = false;
    ctx.group.add(drops);
    const tmp = new THREE.Object3D();
    // Starts unearthed: earthed, one press of Spray wins (88-93% coverage), so the challenge would answer itself.
    const s = { earthed: false, spraying: 0, fired: 0, hit: 0, wasted: 0, panelQ: 0, grid: new Uint8Array(cells.nx * cells.ny), result: null, list: [] };
    const rnd = PW.makeRng(606);
    function paintClear() {
      g2.fillStyle = "#9aa3ab";
      g2.fillRect(0, 0, c.width, c.height);
      tex.needsUpdate = true;
      s.grid.fill(0);
    }
    paintClear();
    function earthDraw() {
      earthWire.visible = s.earthed;
      const a = new V3(PX + 0.6, Y0 + 0.05, PZ - 0.03),
        b = new V3(PX + 1.1, 0.03, PZ - 0.5);
      const d = b.clone().sub(a);
      earthWire.position.copy(a).add(b).multiplyScalar(0.5);
      earthWire.scale.set(1, d.length(), 1);
      earthWire.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
    }
    earthDraw();
    const coverage = () => s.grid.reduce((a, v) => a + (v ? 1 : 0), 0) / s.grid.length;
    const stepper = PW.makeStepper(1 / 240);
    const st = ctx.station({
      id: "ch6-paint",
      title: "Electrostatic spray painting",
      topic: "6.6",
      at: [PX, 13.7],
      view: { pos: [PX + RT * 0.9, 1.9, 13.9], look: [PX, 1.1, PZ] },
      notes: "Ch 6 Applications: electrostatic painting, precipitators",
      intro:
        "The spray gun gives every paint droplet the <b>same (positive) charge</b>, so the droplets <b>repel each other</b> and spread out evenly. If the car body is <b>earthed</b>, electrons flow up from the earth and the droplets are <b>attracted</b> onto the metal, even curving round its edges. Leave it unearthed and the door quickly charges up and <b>repels</b> the paint.",
      challenge: "In <b>one spray</b> (clean the door first), get at least <b>85% coverage</b> while wasting no more than <b>25%</b> of the paint.",
      update(dt) {
        stepper(dt, (h) => {
          if (s.spraying > 0) {
            s.spraying -= h;
            // the painter sweeps the gun across the door: fast side to side, slowly top to bottom
            const T = 2.5 - s.spraying;
            const ax = 0.78 * Math.sin((2 * Math.PI * T) / 0.8),
              ay = Hh / 2 + 0.5 * Math.cos((Math.PI * T) / 2.5);
            s.aim = [ax, ay];
            const n = rnd() < 0.8 ? 1 : 0; // about 190 droplets per second
            for (let k = 0; k < n && s.list.length < MAXD; k++) {
              const oy = 1.05 - Y0,
                oz = -1.4;
              const base = new V3(ax, ay - oy, -oz).normalize();
              const sp = 0.2; // spray cone half-angle (rad)
              const a = rnd() * Math.PI * 2,
                r = Math.sqrt(rnd()) * sp;
              const side = new V3(1, 0, 0).cross(base).normalize(),
                up2 = base.clone().cross(side).normalize();
              const dir = base.clone().multiplyScalar(Math.cos(r)).addScaledVector(side, Math.sin(r) * Math.cos(a)).addScaledVector(up2, Math.sin(r) * Math.sin(a));
              const v = 3.4;
              s.list.push({ x: 0, y: oy, z: oz, vx: dir.x * v, vy: dir.y * v, vz: dir.z * v, jet: dir.clone().multiplyScalar(1.4) });
              s.fired++;
            }
          }
          for (let i = s.list.length - 1; i >= 0; i--) {
            const d = s.list[i];
            // nearest point on the door (x in [-W/2, W/2], y in [0, Hh], z = 0)
            const nx = PW.clamp(d.x, -W / 2, W / 2),
              ny = PW.clamp(d.y, 0, Hh);
            let dx = nx - d.x,
              dy = ny - d.y,
              dz = -d.z;
            const dist = Math.hypot(dx, dy, dz) + 1e-6;
            dx /= dist;
            dy /= dist;
            dz /= dist;
            const attract = s.earthed ? 26 : 9; // induced charge attracts even an unearthed door, weakly
            const repel = s.earthed ? 0 : s.panelQ * 0.3; // an unearthed door keeps the charge that lands on it
            const a = (attract - repel) / (1 + 3 * dist * dist);
            // the gun blows an air jet along the aim line: drag pulls each droplet towards the jet speed
            d.vx += (dx * a + 2.0 * (d.jet.x - d.vx)) * h;
            d.vy += (dy * a + 2.0 * (d.jet.y - d.vy) - g * 0.05) * h;
            d.vz += (dz * a + 2.0 * (d.jet.z - d.vz)) * h;
            d.x += d.vx * h;
            d.y += d.vy * h;
            d.z += d.vz * h;
            if (d.z >= 0 && Math.abs(d.x) <= W / 2 && d.y >= 0 && d.y <= Hh) {
              s.hit++;
              if (!s.earthed) s.panelQ++;
              const cx = Math.floor(((d.x + W / 2) / W) * cells.nx),
                cy = Math.floor((1 - d.y / Hh) * cells.ny);
              for (let ox = -1; ox <= 1; ox++)
                for (let oy = -1; oy <= 1; oy++) {
                  const X = cx + ox,
                    Y = cy + oy;
                  if (X >= 0 && X < cells.nx && Y >= 0 && Y < cells.ny && true) s.grid[Y * cells.nx + X] = 1;
                }
              g2.fillStyle = "rgba(155,93,229,0.85)";
              g2.beginPath();
              g2.arc(((d.x + W / 2) / W) * c.width, (1 - d.y / Hh) * c.height, 13, 0, Math.PI * 2);
              g2.fill();
              tex.needsUpdate = true;
              s.list.splice(i, 1);
            } else if ((d.age = (d.age || 0) + h) > 3 || d.z > 0.3 || d.y < -Y0 || Math.abs(d.x) > 1.4 || d.z < -1.7 || d.y > 2.2) {
              // drifted away as overspray (or hung in the air too long): wasted
              s.wasted++;
              s.list.splice(i, 1);
            }
          }
          if (s.spraying <= 0 && s.list.length === 0 && s.fired > 0 && !s.result) s.result = { cov: coverage(), waste: s.wasted / s.fired };
        });
        if (s.aim) {
          gun.rotation.order = "YXZ";
          gun.rotation.set(-Math.atan2(s.aim[1] - (1.05 - Y0), 1.4), Math.atan2(RT * s.aim[0], 1.4), 0);
        }
        const n = Math.min(MAXD, s.list.length);
        for (let i = 0; i < n; i++) {
          const d = s.list[i];
          tmp.position.set(PX + RT * d.x, Y0 + d.y, PZ + d.z);
          tmp.updateMatrix();
          drops.setMatrixAt(i, tmp.matrix);
        }
        drops.count = n;
        drops.instanceMatrix.needsUpdate = true;
      },
      build(panel) {
        panel.toggle({ id: "earth", label: "Earth the car body (green wire)", value: s.earthed, onChange: (v) => ((s.earthed = v), earthDraw()) });
        const row = panel.row();
        panel.button({
          id: "spray",
          label: "Spray (2.5 s) ▶",
          kind: "go",
          row,
          onClick: () => {
            if (s.spraying > 0 || s.list.length) return;
            s.spraying = 2.5;
            s.result = null;
          },
        });
        panel.button({
          id: "clean",
          label: "Clean the door",
          row,
          onClick: () => {
            paintClear();
            s.fired = s.hit = s.wasted = s.panelQ = 0;
            s.result = null;
          },
        });
        panel.readouts([
          { id: "cov", label: "Door covered" },
          { id: "waste", label: "Paint wasted" },
          { id: "door", label: "Door's own charge" },
        ]);
      },
      refresh(panel) {
        panel.set("cov", `${(coverage() * 100).toFixed(0)}%`);
        panel.set("waste", s.fired ? `${((s.wasted / s.fired) * 100).toFixed(0)}% of ${s.fired} droplets` : "—");
        panel.set("door", s.earthed ? "0: charge flows away to earth" : `+${s.panelQ} droplets' worth: repelling new paint`);
        if (s.result && s.result.cov >= 0.85 && s.result.waste <= 0.25) panel.win(); // earthed runs measure 88-93%, unearthed about 25%
        else if (s.result) {
          panel.miss(s.result); // one finished spray that misses the target = one try (the result object is its token)
          panel.status(`${(s.result.cov * 100).toFixed(0)}% covered, ${(s.result.waste * 100).toFixed(0)}% wasted. Clean the door and try again.`, "warn");
        }
      },
    });
    st.debug = { s, coverage, paintClear };
  }

  // ---------------------------------------------------------------------------------------
  // Prop: Van de Graaff generator with sparks (dangers of static, 6.6)
  // ---------------------------------------------------------------------------------------
  function vanDeGraaff(ctx) {
    const VX = 0,
      VZ = 21.4;
    const dark = kit.mat("#2e343b", { metal: 0.5 });
    ctx.batch.cyl(0.3, 0.35, 0.2, dark, VX, 0.1, VZ, 24);
    ctx.batch.cyl(0.09, 0.09, 1.4, kit.glass({ opacity: 0.35, color: "#e3f3fb" }), VX, 0.9, VZ, 24); // acrylic column (the belt runs inside)
    ctx.batch.box(0.03, 1.36, 0.005, kit.mat("#3a2f2a", { rough: 0.9 }), VX, 0.9, VZ); // rubber belt
    ctx.collideCircle(VX, VZ, 0.45);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 28), kit.mat("#e3e7ea", { metal: 1, rough: 0.1 })); // polished aluminium dome
    dome.position.set(VX, 1.85, VZ);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 20), kit.mat("#e3e7ea", { metal: 1, rough: 0.1 }));
    ball.position.set(VX + RT * 0.85, 1.6, VZ);
    ctx.batch.cyl(0.02, 0.02, 1.6, dark, VX + RT * 0.85, 0.8, VZ, 8);
    ctx.group.add(dome, ball);
    const bolt = kit.beam("#cfe8ff", { radius: 0.006 });
    bolt.visible = false;
    ctx.group.add(bolt);
    const sign = kit.textPlane(
      [
        { text: "Sparks!", size: 40, bold: true, color: "#9b5de5" },
        { text: "When enough charge builds up, electrons jump the air gap. A spark can wreck a computer chip or ignite petrol vapour, so workers wear earthed wrist straps and fuel trucks drag an earthing chain.", size: 24 },
      ],
      2.2,
      1.1,
      { bg: "#222b34", border: "#9b5de5", pad: 0.08 },
    );
    sign.position.set(VX - RT * 1.7, 1.6, VZ + 0.1);
    sign.rotation.y = Math.PI;
    ctx.group.add(sign);
    const rnd = PW.makeRng(99);
    let next = 2,
      show = 0;
    const room = PW.rooms[5];
    const prevUpdate = room.update;
    room.update = (dt, c) => {
      if (prevUpdate) prevUpdate(dt, c);
      next -= dt;
      if (next <= 0) {
        next = 2.5 + rnd() * 2.5;
        show = 0.14;
        const a = new V3(VX + RT * 0.3, 1.8, VZ),
          b = new V3(VX + RT * 0.76, 1.62, VZ);
        const pts = [a];
        for (let k = 1; k < 7; k++) pts.push(a.clone().lerp(b, k / 7).add(new V3(0, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.1)));
        pts.push(b);
        bolt.userData.setPath(pts);
        if (PW.ui.started && !PW.settings.instant) kit.beep("click");
      }
      show -= dt;
      bolt.visible = show > 0;
    };
  }
})();
