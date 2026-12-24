/* Room 8: Magnetism (notes Chapter 8). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const V3 = THREE.Vector3;
  const g = PW.G;
  const RT = -1; // looking into the room (+z), local -x is the viewer's right
  const RED = "#d7263d",
    BLUE = "#2d6fd8";

  PW.registerRoom({
    index: 7,
    title: "Magnetism",
    short: "Magnets",
    color: "#8ac926",
    summary: ["Field lines run from N to S", "An electric current makes a magnetic field", "F = BIL sin θ turns every motor"],
    // Quests: each is one of this room's challenges plus a question (answers from Tutorial 8's key,
    // checked against the colleague's corrected worked solutions). Not used, because a station's own
    // challenge is that part: A1 (mystery bars), A4 (iron vs steel), C1(a) (current balance); C1(b)
    // gives back the balance's own 3.0 T. A3 is a field-line drawing that can't be put into words, and
    // C3 is a describe-and-draw answer. So the magnet table asks the notes' p. 8-7 list of magnetic
    // materials (Tutorial 8 has nothing else on 8.1; Rooms 1 and 4 also used notes pages). A2 and B1
    // describe their diagrams in words (geometry from the worked solutions: the needle points left in
    // both). The balance's θ slider stops at 90° and its wire, current and field are fixed, so B3(d)
    // (120°) can't be read off it. Tries: a wrong mystery-bar answer (after the 2 tests it asks for)
    // and a wrong iron/steel pair; the Oersted bench, balance and motor win from a state, so only
    // their questions cost tries. Kate also looks after Room 3 (and the atrium).
    quest: {
      giver: { who: "kate", name: "Kate", at: [2.3, 2.3] },
      intro: [
        "Hi, I'm Kate again. I look after Room 3 as well. This room is Chapter 8: magnetism.",
        "There are five quests here. Each one is an experiment at a console plus a question from your notes. Do the experiment, answer the question, and you complete the quest.",
        "Solve a quest within 3 tries in all and you also earn the Mastery star. The last quest, the DC motor, is the room trial.",
      ],
      again: "Welcome back to the magnetism room.",
      outro: "That's every quest in the magnetism room. Magnets, induced magnetism, the field of a current and the motor effect: you've done them all. Your trophy in the atrium is lit.",
      order: ["ch8-magnets", "ch8-induced", "ch8-oersted", "ch8-balance", "ch8-motor"],
      // Explorer (unlocks when every quest here is done): F = BIL sin θ at an angle other than 90°
      explorer: {
        station: "ch8-balance",
        title: "Float it at an angle",
        task: "Turn the wire to <b>θ = 30°</b> to the field. Find the current that still holds the <b>500 g</b> mass up exactly.",
        hint: "F = BIL sin θ must equal the weight, mg = 5.0 N. sin 30° = 0.5.",
        done: "3.0 × I × 2.50 × sin 30° = 5.0 N, so I = 5.0 ÷ 3.75 = 1.33 A. At 30° the wire needs twice the current it needed at 90°, because sin 30° = 0.5.",
        check(st) {
          const { s, force } = st.debug;
          return s.th === 30 && Math.abs(force() - 5.0) < 0.02;
        },
      },
      questions: {
        "ch8-magnets": {
          when: "before",
          type: "mcq",
          source: "Chapter 8, p. 8-7", // Tutorial 8 has nothing else on 8.1 (A1 is the challenge, A3 is a drawing)
          prompt: "A magnet is held near four objects. Which one is <b>not</b> attracted to it?",
          choices: ["An iron nail", "A steel paper clip", "A strip of nickel", "A copper wire"],
          answer: 3,
          hint: "Magnetic materials are iron, nickel, cobalt and some alloys such as steel. Not every metal is a magnetic material.",
          mistakes: [
            { answer: 0, feedback: "Iron is a magnetic material: a magnet attracts it." },
            { answer: 1, feedback: "Steel is a magnetic material (an alloy), so a magnet attracts it. That's why a plain steel bar is attracted too in the mystery-bars test." },
            { answer: 2, feedback: "Nickel is a magnetic material, like iron and cobalt." },
          ],
          explain: "Iron, nickel, cobalt and alloys such as steel are magnetic materials: a magnet attracts them. Copper, wood and plastic are non-magnetic materials, so the copper wire is not attracted. Not all metals are magnetic materials.",
        },
        "ch8-induced": {
          when: "after",
          type: "mcq",
          source: "Tutorial 8, A2",
          prompt: "A bar magnet, a soft iron bar and a compass lie in a line, in that order from left to right. The magnet's <b>S pole</b> faces the iron bar, and the compass sits just beyond the iron bar's <b>right-hand end</b>. As the magnet is brought near the iron, which way does the compass needle (its N end) point?",
          choices: [
            "To the right, away from the iron bar",
            "To the left, towards the iron bar",
            "It doesn't move: soft iron can't affect a compass",
            "It keeps turning round and round",
          ],
          answer: 1,
          hint: "The iron bar becomes a magnet by induction. Which end faces the magnet's S pole, and what does that make the other end? A compass needle's N end points along the field, towards an S pole.",
          mistakes: [
            { answer: 0, feedback: "That would need an N pole at the iron's right-hand end. The end nearer the magnet's S pole becomes N, so the far (right-hand) end becomes S." },
            { answer: 2, feedback: "Soft iron is a magnetic material: near the magnet it becomes a magnet itself (induced magnetism)." },
            { answer: 3, feedback: "The iron's field is steady while the magnet is held there, so the needle settles in one direction." },
          ],
          explain: "Magnetism is induced in the soft iron bar. The end nearer the magnet's S pole (the left end) becomes an N pole, so the right-hand end becomes an S pole. The field outside points into an S pole, so the compass needle, which follows the field, points left, towards the iron bar.",
        },
        "ch8-oersted": {
          when: "after",
          type: "mcq",
          source: "Tutorial 8, B1",
          prompt: "A compass sits just to the right of a solenoid, on its axis. When the switch is closed, the current goes round the solenoid <b>clockwise</b> as you look at the solenoid's <b>right-hand end</b>. Which way does the compass needle (its N end) point?",
          choices: [
            "To the right, away from the solenoid",
            "Up the page, at right angles to the solenoid",
            "To the left, towards the solenoid",
            "It doesn't move: a solenoid only has a field inside it",
          ],
          answer: 2,
          hint: "Use the right-hand grip rule: curl your fingers the way the current goes round the solenoid, and your thumb points to the N end.",
          mistakes: [
            { answer: 0, feedback: "Check the grip rule: with your fingers curled clockwise as you look at the right-hand end, your thumb points away from you, to the left. So the left end is N and the right end is S." },
            { answer: 1, feedback: "On the solenoid's axis the field runs along the axis, like the field off the end of a bar magnet." },
            { answer: 3, feedback: "Outside, a solenoid's field is like a bar magnet's: it comes out of the N end and goes round into the S end." },
          ],
          explain: "With your right hand's fingers curled the way the current goes (clockwise as seen from the right), your thumb points to the left: the left end is the N pole and the right end is the S pole. The field outside goes into the S end, so the compass needle just to the right points left, towards the solenoid.",
        },
        "ch8-balance": {
          when: "after",
          type: "num",
          source: "Tutorial 8, B3(d)",
          prompt: "A <b>2.80 m</b> long wire carries a current of <b>5.00 A</b> in a <b>0.390 T</b> magnetic field. The angle between the field and the current is <b>120°</b>. Find the size of the magnetic force on the wire.",
          answer: 4.73,
          answerText: "4.73",
          units: "N",
          hint: "Use F = BIL sin θ with θ = 120°. Check your calculator is in degrees.",
          hint2: "F = 0.390 × 5.00 × 2.80 × sin 120°, and sin 120° = 0.866 (the same as sin 60°).",
          mistakes: [
            { answer: 5.46, feedback: "That is the force at 90° (sin 90° = 1). Here θ = 120°, so multiply by sin 120°." },
            { answer: 2.73, feedback: "sin 120° is not 0.5 (that's cos 120° without its minus sign, or sin 30°). sin 120° = 0.866." },
            { answer: 3.17, feedback: "Your calculator is in radians. Switch it to degrees: sin 120° = 0.866." },
          ],
          explain: "F = BIL sin θ = 0.390 × 5.00 × 2.80 × sin 120° = 5.46 × 0.866 = 4.73 N. It is the same as at 60°, because sin 120° = sin 60°.",
        },
        "ch8-motor": {
          when: "after",
          type: "num",
          source: "Tutorial 8, C2",
          prompt: "A rectangular loop ABCD carries <b>18.0 A</b> in a uniform <b>1.20 T</b> field. Sides AB and CD are <b>12.5 cm</b> long and at right angles to the field; sides BC and AD are <b>8.00 cm</b> long and parallel to it. Find the size of the force on side <b>AB</b>.",
          answer: 2.7,
          answerText: "2.70",
          units: "N",
          hint: "Use F = BIL for AB, with L in metres (12.5 cm = 0.125 m). AB is at right angles to the field, so sin θ = 1.",
          hint2: "F = 1.20 × 18.0 × 0.125.",
          mistakes: [
            { answer: 1.73, feedback: "That uses 8.00 cm, the length of BC or AD. AB is 12.5 cm." },
            { answer: 270, feedback: "Convert the length to metres: 12.5 cm = 0.125 m." },
            { answer: 5.4, feedback: "That adds AB and CD. The question asks for the force on AB alone (CD has an equal force in the opposite direction)." },
            { answer: 0, feedback: "That is the force on BC or AD, which are parallel to the field. AB is at right angles to it." },
          ],
          explain: "AB is at right angles to the field, so F = BIL = 1.20 × 18.0 × 0.125 = 2.70 N. CD feels 2.70 N the opposite way, and BC and AD, parallel to the field, feel no force. The two opposite forces on AB and CD are what turn a motor's coil.",
        },
      },
    },
    build(ctx) {
      magnetTable(ctx);
      ironSteel(ctx);
      oersted(ctx);
      currentBalance(ctx);
      dcMotor(ctx);
      ctx.chalkboard(-7.2, 20.4, Math.PI - 0.6, ["Magnetism", "field: N → S", "F = BIL sin θ", "left hand: F-B-I", "soft iron: temporary", "steel: permanent"]);
    },
  });

  const placeCyl = (mesh, a, b) => {
    const d = b.clone().sub(a);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.scale.set(1, d.length(), 1);
    mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  };
  /** Bar magnet (length L along local +x), N half red. */
  function barMagnet(L = 0.5, w = 0.1, h = 0.06) {
    const gp = new THREE.Group();
    // painted steel (a little metallic under the paint), softly rounded like a real bar magnet
    const n = new THREE.Mesh(kit.boxGeo(L / 2, h, w, 0.008), kit.mat(RED, { rough: 0.32, metal: 0.25 }));
    n.position.x = L / 4;
    const s = new THREE.Mesh(kit.boxGeo(L / 2, h, w, 0.008), kit.mat(BLUE, { rough: 0.32, metal: 0.25 }));
    s.position.x = -L / 4;
    const tn = kit.label("N", { height: 0.07, bg: "rgba(160,20,30,0.9)" }),
      ts = kit.label("S", { height: 0.07, bg: "rgba(20,60,160,0.9)" });
    tn.position.set(L / 2 - 0.06, h / 2 + 0.07, 0);
    ts.position.set(-L / 2 + 0.06, h / 2 + 0.07, 0);
    gp.add(n, s, tn, ts);
    gp.userData.tags = [tn, ts];
    return gp;
  }
  /** A paper clip (two nested loops of steel wire), long axis along y, about 3.2 cm long. */
  let clipG = null;
  function clipGeo() {
    if (clipG) return clipG;
    const P = [[0, -0.012], [0.004, -0.016], [0.004, 0.012], [0, 0.016], [-0.004, 0.012], [-0.004, -0.013], [-0.0012, -0.015], [0.0012, -0.012], [0.0012, 0.008]];
    clipG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(([x, y]) => new V3(x * 1.6, y * 1.6, 0))), 60, 0.0011, 6);
    return clipG;
  }
  /** A motor pole piece: an annular sector (inner radius 0.31 m) facing the axle, 0.6 m deep. */
  function poleGeo(side) {
    const sh = new THREE.Shape();
    const a0 = -0.7, a1 = 0.7, ri = 0.31, ro = 0.46;
    const c = side > 0 ? 0 : Math.PI;
    sh.absarc(0, 0, ro, c + a0, c + a1, false);
    sh.absarc(0, 0, ri, c + a1, c + a0, true);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 16 });
    g.translate(0, 0, -0.3);
    return g;
  }
  let cardTex = null;
  function compassCard() {
    if (cardTex) return cardTex;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#f7f5ef";
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#1b1b1b";
    g.translate(64, 64);
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      g.lineWidth = k % 9 === 0 ? 2 : 1;
      g.beginPath();
      g.moveTo(Math.cos(a) * (k % 9 === 0 ? 46 : 52), Math.sin(a) * (k % 9 === 0 ? 46 : 52));
      g.lineTo(Math.cos(a) * 60, Math.sin(a) * 60);
      g.stroke();
    }
    cardTex = new THREE.CanvasTexture(c);
    cardTex.colorSpace = THREE.SRGBColorSpace;
    return cardTex;
  }
  function compass(r = 0.05) {
    const gp = new THREE.Group();
    // a plotting compass: brass bezel, printed card, glass cover
    const body = new THREE.Group();
    const bezel = kit.lathe([[0, -0.006], [r + 0.004, -0.006], [r + 0.006, 0.0], [r + 0.004, 0.012], [r - 0.003, 0.012], [r - 0.003, 0.002], [0, 0.002]], kit.mat("#c79a3f", { metal: 1, rough: 0.28 }), 28);
    const card = new THREE.Mesh(new THREE.CircleGeometry(r - 0.003, 28), kit.mat("#ffffff", { rough: 0.6, map: compassCard() }));
    card.rotation.x = -Math.PI / 2;
    card.position.y = 0.003;
    const cover = new THREE.Mesh(new THREE.CircleGeometry(r - 0.003, 28), kit.glass({ opacity: 0.15 }));
    cover.rotation.x = -Math.PI / 2;
    cover.position.y = 0.011;
    body.add(bezel, card, cover);
    // both halves of the needle in ONE mesh (vertex colours), to save a draw call per compass
    const needleGeo = (() => {
      const half = (col, dir) => {
        const gg = new THREE.ConeGeometry(r * 0.28, r * 0.9, 8).toNonIndexed();
        gg.rotateZ((-dir * Math.PI) / 2);
        gg.translate(dir * r * 0.45, 0, 0);
        const c = new THREE.Color(col);
        const n = gg.attributes.position.count;
        const cols = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) cols.set([c.r, c.g, c.b], i * 3);
        gg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
        gg.deleteAttribute("uv");
        return gg;
      };
      return THREE.BufferGeometryUtils.mergeGeometries([half(RED, 1), half("#e8eef3", -1)]);
    })();
    const needle = new THREE.Mesh(needleGeo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
    needle.position.y = 0.007; // under the glass cover
    gp.add(body, needle);
    gp.userData.needle = needle;
    gp.userData.ang = 0;
    return gp;
  }

  // ---------------------------------------------------------------------------------------
  // Station A: magnet table: poles, field lines, iron filings; the mystery bars (8.1)
  // ---------------------------------------------------------------------------------------
  function magnetTable(ctx) {
    const TX = -4.2,
      TZ = 9.0,
      H = 0.9;
    ctx.table(TX, TZ, 2.8, 1.4, H, { top: kit.mat("#f4f1ea", { rough: 0.9 }) });
    const root = new THREE.Group();
    root.position.set(TX, H, TZ);
    ctx.group.add(root);
    // table coords: u to the viewer's right, w away from the viewer
    const T = (u, w, y = 0.03) => new V3(RT * u, y, w);
    const s = { mode: "explore", gap: 0.9, flipB: false, broken: false, m2x: 0.9, m2v: 0, tests: 0, log: "", answered: null, guessTok: {} };
    const mag1 = barMagnet(0.5),
      mag1b = barMagnet(0.25),
      mag2 = barMagnet(0.5);
    root.add(mag1, mag1b, mag2);
    // poles as magnetic "charges" (N +1, S −1) in table coords
    const poles = () => {
      const out = [];
      if (s.mode !== "explore") return out;
      if (!s.broken) out.push({ u: -0.45 - 0.2, w: 0, q: -1 }, { u: -0.45 + 0.2, w: 0, q: 1 });
      else out.push({ u: -0.7, w: 0, q: -1 }, { u: -0.52, w: 0, q: 1 }, { u: -0.38, w: 0, q: -1 }, { u: -0.2, w: 0, q: 1 });
      const c2 = -0.45 + s.m2x;
      const f = s.flipB ? -1 : 1; // flipB: S end faces magnet 1
      out.push({ u: c2 - 0.2, w: 0, q: -f }, { u: c2 + 0.2, w: 0, q: f });
      return out;
    };
    const B = (u, w, P) => {
      let bu = 0,
        bw = 0;
      for (const p of P) {
        const du = u - p.u,
          dw = w - p.w;
        const r2 = du * du + dw * dw + 1e-4;
        const r3 = r2 * Math.sqrt(r2);
        bu += (p.q * du) / r3;
        bw += (p.q * dw) / r3;
      }
      return [bu, bw];
    };
    // iron filings
    const NF = 1100;
    const rnd = PW.makeRng(808);
    const filings = new THREE.InstancedMesh(new THREE.BoxGeometry(0.026, 0.003, 0.004), new THREE.MeshBasicMaterial({ color: "#3a3f45" }), NF);
    const fp = [];
    for (let i = 0; i < NF; i++) fp.push([(rnd() - 0.5) * 2.5, (rnd() - 0.5) * 1.2]);
    root.add(filings);
    const compasses = [];
    for (const [u, w] of [
      [-0.45, 0.35],
      [-0.45, -0.35],
      [-1.0, 0],
      [0.0, 0.3],
      [0.45, 0.35],
      [0.45, -0.35],
      [1.05, 0.0],
      [0.0, -0.3],
    ]) {
      const c = compass(0.05);
      c.position.copy(T(u, w, 0.006));
      root.add(c);
      compasses.push({ c, u, w });
    }
    const tmp = new THREE.Object3D();
    function field() {
      const P = poles();
      filings.visible = P.length > 0;
      compasses.forEach((k) => (k.c.visible = P.length > 0));
      if (!P.length) return;
      for (let i = 0; i < NF; i++) {
        const [u, w] = fp[i];
        let inside = false;
        const mags = [
          [-0.45, 0.25],
          [-0.45 + s.m2x, 0.25],
        ];
        for (const [cu, hl] of mags) if (Math.abs(u - cu) < hl + 0.02 && Math.abs(w) < 0.07) inside = true;
        const [bu, bw] = B(u, w, P);
        tmp.position.copy(T(u, w, 0.002));
        tmp.rotation.set(0, Math.atan2(-bw, RT * bu), 0); // rotation.y = ψ points local +x along (cos ψ, −sin ψ)
        tmp.scale.setScalar(inside ? 0.0001 : Math.min(1.2, 0.5 + Math.log10(1 + Math.hypot(bu, bw)) * 0.35));
        tmp.updateMatrix();
        filings.setMatrixAt(i, tmp.matrix);
      }
      filings.instanceMatrix.needsUpdate = true;
      compasses.forEach((k) => {
        const [bu, bw] = B(k.u, k.w, P);
        k.target = Math.atan2(-bw, RT * bu); // the N end of the needle points along B
      });
    }
    function placeMagnets() {
      const ex = s.mode === "explore";
      mag1.visible = ex && !s.broken;
      mag1b.visible = false;
      mag2.visible = ex;
      // local +x of a magnet = its N end; RT flips so N of magnet 1 faces the viewer's right (towards magnet 2)
      mag1.position.copy(T(-0.45, 0, 0.03));
      mag1.rotation.y = RT < 0 ? Math.PI : 0;
      mag2.position.copy(T(-0.45 + s.m2x, 0, 0.03));
      mag2.rotation.y = (RT < 0 ? Math.PI : 0) + (s.flipB ? Math.PI : 0);
      halves.forEach((hv, i) => {
        hv.visible = ex && s.broken;
        hv.position.copy(T(i === 0 ? -0.61 : -0.29, 0, 0.03));
        hv.rotation.y = RT < 0 ? Math.PI : 0;
      });
      mysteryBars.forEach((b) => (b.visible = !ex));
    }
    const halves = [barMagnet(0.24), barMagnet(0.24)];
    halves.forEach((hv) => root.add(hv));
    // mystery bars: two magnets and one plain steel bar, all painted grey
    const mysteryBars = ["X", "Y", "Z"].map((name, i) => {
      const b = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.1), kit.mat("#8a9099", { metal: 0.7, rough: 0.35 }));
      const t1 = kit.label(`${name}1`, { height: 0.06 }),
        t2 = kit.label(`${name}2`, { height: 0.06 });
      t1.position.set(0.2, 0.08, 0);
      t2.position.set(-0.2, 0.08, 0);
      const t = kit.label(`bar ${name}`, { height: 0.07 });
      t.position.set(0, 0.16, 0);
      b.add(body, t1, t2, t);
      b.position.copy(T(-0.7 + i * 0.7, 0.35, 0.03));
      b.rotation.y = Math.PI;
      root.add(b);
      return b;
    });
    let secret = null;
    const newSecret = () => {
      const plain = Math.floor(rnd() * 3);
      secret = [0, 1, 2].map((i) => (i === plain ? null : rnd() < 0.5 ? 1 : -1)); // end 1 is N (+1) or S (−1)
    };
    newSecret();
    const test = { a: 0, ea: 1, b: 1, eb: 1, anim: null };
    function runTest() {
      if (test.a === test.b) {
        s.log = "Pick two different bars.";
        return;
      }
      const pa = secret[test.a],
        pb = secret[test.b];
      let res;
      if (pa === null && pb === null) res = "nothing";
      else if (pa === null || pb === null) res = "attract";
      else {
        const poleA = pa * (test.ea === 1 ? 1 : -1),
          poleB = pb * (test.eb === 1 ? 1 : -1);
        res = poleA === poleB ? "repel" : "attract";
      }
      s.tests++;
      // a guess only counts if it is made after the evidence: clear any earlier answer
      s.answered = null;
      const gc = PW.ui.panel && PW.ui.panel.reg.controls.guess;
      if (gc) gc.el.querySelectorAll(".segBtn").forEach((b) => b.classList.remove("on"));
      const nm = ["X", "Y", "Z"];
      s.log = `${nm[test.a]}${test.ea} + ${nm[test.b]}${test.eb}: <b>${res === "repel" ? "they REPEL" : res === "attract" ? "they attract" : "nothing happens"}</b>`;
      test.anim = { t: 0, res };
    }
    placeMagnets();
    field();
    const stepper = PW.makeStepper(1 / 240);
    const st = ctx.station({
      id: "ch8-magnets",
      title: "Magnet table: poles and fields",
      topic: "8.1",
      at: [TX, 7.0],
      view: { pos: [TX + 0.2, 2.25, 7.4], look: [TX, 0.9, TZ] },
      notes: "Ch 8 Properties of magnets, magnetic fields; Tutorial A1",
      applet: "magnetic-field-poles.html",
      intro:
        "Every magnet has a <b>north</b> and a <b>south pole</b>: <b>like poles repel, unlike poles attract</b>. The iron filings and compasses trace the <b>magnetic field</b>: it runs from N to S, and it is strongest where the lines crowd together, near the poles. Break a magnet and you get two smaller magnets, each with its own N and S.",
      challenge: "Tutorial A1: switch to <b>Mystery bars</b>. Two of the three identical bars are magnets and one is plain steel. Test pairs of ends, then say which bar is <b>not</b> a magnet.",
      update(dt) {
        if (s.mode === "explore") {
          // magnet 2 slides on the table: attraction pulls it in, repulsion pushes it away
          const P = poles();
          let F = 0;
          const c2 = -0.45 + s.m2x,
            f = s.flipB ? -1 : 1;
          for (const [du, q] of [
            [-0.2, -f],
            [0.2, f],
          ]) {
            const u = c2 + du;
            const others = P.slice(0, s.broken ? 4 : 2);
            F += q * B(u, 0, others)[0];
          }
          stepper(dt, (h) => {
            const fric = 0.8;
            const a = Math.abs(F) > fric ? (F - Math.sign(F) * fric) * 0.6 - 2.5 * s.m2v : -4 * s.m2v;
            s.m2v += a * h;
            s.m2x += s.m2v * h;
            if (s.m2x < 0.5) {
              s.m2x = 0.5;
              s.m2v = 0;
            }
            if (s.m2x > 1.75) {
              s.m2x = 1.75;
              s.m2v = 0;
            }
          });
          if (Math.abs(s.m2v) > 1e-4) {
            placeMagnets();
            field();
          }
          compasses.forEach((k) => {
            if (k.target === undefined) return;
            let d = k.target - k.c.userData.ang;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            k.c.userData.ang += d * Math.min(1, dt * 6);
            k.c.userData.needle.rotation.y = k.c.userData.ang;
          });
        }
        if (test.anim) {
          test.anim.t += dt;
          const t = test.anim.t;
          const A = mysteryBars[test.a],
            Bb = mysteryBars[test.b];
          const base = (i) => T(-0.7 + i * 0.7, 0.35, 0.03);
          A.position.copy(base(test.a));
          Bb.position.copy(base(test.b));
          const k = Math.min(1, t / 0.6);
          const approach = new V3(0, 0, -0.25 - 0.1 * k);
          A.position.add(approach);
          Bb.position.add(approach);
          if (test.anim.res === "attract") Bb.position.lerp(A.position.clone().add(new V3(RT * 0.52 * Math.sign(test.b - test.a), 0, 0)), Math.min(1, Math.max(0, (t - 0.6) / 0.3)));
          if (test.anim.res === "repel") Bb.position.x += RT * Math.sign(test.b - test.a) * Math.min(0.25, Math.max(0, t - 0.6) * 0.8);
          if (t > 2.6) {
            A.position.copy(base(test.a));
            Bb.position.copy(base(test.b));
            test.anim = null;
          }
        }
      },
      build(panel) {
        panel.choice({
          id: "mode",
          label: "Mode",
          value: s.mode,
          options: [
            { value: "explore", label: "Explore the field" },
            { value: "mystery", label: "Mystery bars (Tut A1)" },
          ],
          onChange: (v) => {
            s.mode = v;
            placeMagnets();
            field();
          },
        });
        panel.heading("Explore");
        panel.toggle({
          id: "flip",
          label: "Turn magnet 2 round (S end facing magnet 1)",
          value: s.flipB,
          onChange: (v) => {
            s.flipB = v;
            s.m2x = 0.9;
            s.m2v = 0;
            placeMagnets();
            field();
          },
        });
        panel.toggle({
          id: "broken",
          label: "Break magnet 1 in half",
          value: s.broken,
          onChange: (v) => {
            s.broken = v;
            placeMagnets();
            field();
          },
        });
        panel.button({
          id: "resetm",
          label: "Put magnet 2 back",
          onClick: () => {
            s.m2x = 0.9;
            s.m2v = 0;
            placeMagnets();
            field();
          },
        });
        panel.heading("Mystery bars");
        const bars = [0, 1, 2].map((i) => ({ value: i, label: ["X", "Y", "Z"][i] }));
        panel.choice({ id: "ta", label: "First bar", value: 0, options: bars, onChange: (v) => (test.a = v) });
        panel.choice({
          id: "tea",
          label: "…using end",
          value: 1,
          options: [
            { value: 1, label: "end 1" },
            { value: 2, label: "end 2" },
          ],
          onChange: (v) => (test.ea = v),
        });
        panel.choice({ id: "tb", label: "Second bar", value: 1, options: bars, onChange: (v) => (test.b = v) });
        panel.choice({
          id: "teb",
          label: "…using end",
          value: 1,
          options: [
            { value: 1, label: "end 1" },
            { value: 2, label: "end 2" },
          ],
          onChange: (v) => (test.eb = v),
        });
        panel.button({ id: "test", label: "Bring them together", kind: "go", onClick: () => (s.mode === "mystery" ? runTest() : (s.log = "Switch to Mystery bars mode first.")) });
        panel.choice({
          id: "guess",
          label: "Which bar is NOT a magnet?",
          value: null,
          options: bars,
          onChange: (v) => {
            if (v !== s.answered) s.guessTok = {}; // each different answer is one try if wrong (counted once, after the 2 tests)
            s.answered = v;
          },
        });
        panel.readouts([
          { id: "log", label: "Last test" },
          { id: "tests", label: "Tests done" },
          { id: "verdict", label: "Your answer" },
        ]);
      },
      refresh(panel) {
        panel.set("log", s.log || "—");
        panel.set("tests", `${s.tests}`);
        if (s.answered === null) {
          panel.set("verdict", "—");
          return;
        }
        const right = secret[s.answered] === null;
        if (right && s.tests >= 2) {
          panel.set("verdict", "<b style='color:#35c46a'>Correct!</b> Only a repulsion proves both bars are magnets.");
          panel.win();
        } else if (s.tests < 2) panel.set("verdict", "Do at least two tests before you decide.");
        else {
          panel.set("verdict", "<b style='color:#ffb347'>No.</b> A magnet also attracts plain steel. Only REPULSION proves a bar is a magnet.");
          panel.miss(s.guessTok); // one wrong answer = one try (an answer before the 2 tests is not judged yet)
        }
      },
    });
    st.debug = {
      s,
      plainBar: () => secret.findIndex((x) => x === null),
      field: () => {
        const P = poles();
        return (u, w) => B(u, w, P);
      },
      test,
      runTest,
    };
  }

  // ---------------------------------------------------------------------------------------
  // Station B: induced magnetism: iron vs steel (8.2)
  // ---------------------------------------------------------------------------------------
  function ironSteel(ctx) {
    const SX = 4.4,
      SZ = 9.0;
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    ctx.batch.box(0.8, 0.9, 0.6, dark, SX, 0.45, SZ + 0.25);
    ctx.batch.box(0.06, 1.3, 0.06, dark, SX + 0.3, 0.9 + 0.65, SZ + 0.25);
    ctx.batch.box(0.5, 0.05, 0.06, dark, SX + 0.08, 2.18, SZ + 0.25);
    ctx.collideBox(SX, SZ + 0.25, 0.9, 0.7);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.35), kit.mat("#c9d1d9", { metal: 0.5 }));
    tray.position.set(SX - 0.08, 0.92, SZ);
    ctx.group.add(tray);
    // magnet hanging vertically, S pole at the bottom (as in the notes' diagram)
    const mag = new THREE.Group();
    const mN = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), kit.mat(RED, { rough: 0.4 }));
    mN.position.y = 0.1;
    const mS = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), kit.mat(BLUE, { rough: 0.4 }));
    mS.position.y = -0.1;
    const lN = kit.label("N", { height: 0.06, bg: "rgba(160,20,30,0.9)" }),
      lS = kit.label("S", { height: 0.06, bg: "rgba(20,60,160,0.9)" });
    lN.position.set(0.1, 0.12, 0);
    lS.position.set(0.1, -0.12, 0);
    mag.add(mN, mS, lN, lS);
    ctx.group.add(mag);
    // the bar is held in a clamp; the magnet is lowered onto its top end
    ctx.batch.box(0.26, 0.04, 0.05, dark, SX + 0.17, 1.6, SZ + 0.02);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 12), kit.matU("#7d858e", { metal: 0.8, rough: 0.35 }));
    const barN = kit.label("N", { height: 0.05, bg: "rgba(160,20,30,0.9)" }),
      barS = kit.label("S", { height: 0.05, bg: "rgba(20,60,160,0.9)" });
    ctx.group.add(bar, barN, barS);
    const clips = [];
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(clipGeo(), kit.mat("#c9d1d9", { metal: 1, rough: 0.22 })); // a real paper clip
      c.rotation.y = i % 2 ? Math.PI / 2 : 0;
      ctx.group.add(c);
      clips.push({ mesh: c, y: 0, vy: 0, attached: false });
    }
    const s = { mat: "iron", magnet: true, q1: null, q2: null, pairTok: {} };
    const TOPY = 2.05;
    const held = () => (s.magnet ? (s.mat === "iron" ? 5 : 2) : s.mat === "iron" ? 0 : 2); // soft iron vs hard steel
    function layout(drop) {
      const x = SX - 0.08;
      mag.visible = s.magnet;
      mag.position.set(x, TOPY - 0.2, SZ);
      const barTop = s.magnet ? TOPY - 0.4 : TOPY - 0.4;
      bar.material.color.set(s.mat === "iron" ? "#6f757c" : "#a7b0ba");
      bar.position.set(x, barTop - 0.15, SZ);
      const magnetised = held() > 0;
      barN.visible = barS.visible = magnetised;
      barN.position.set(x + 0.08, barTop - 0.03, SZ);
      barS.position.set(x + 0.08, barTop - 0.27, SZ);
      const n = held();
      clips.forEach((c, i) => {
        const want = i < n;
        if (want) {
          c.attached = true;
          c.y = barTop - 0.33 - i * 0.052;
          c.vy = 0;
        } else if (c.attached && drop) {
          c.attached = false;
        } else if (!c.attached) {
          c.y = Math.max(c.y, 0.95);
        }
        c.mesh.position.set(x + (c.attached ? 0 : (i - 2.5) * 0.06), c.attached ? c.y : c.y || 0.95, SZ);
      });
    }
    layout(false);
    const st = ctx.station({
      id: "ch8-induced",
      title: "Iron vs steel: induced magnetism",
      topic: "8.2",
      at: [SX, 7.0],
      view: { pos: [SX + 0.1, 1.75, 7.35], look: [SX - 0.1, 1.55, SZ] },
      notes: "Ch 8 Induced magnetism, iron and steel; Tutorial A4",
      intro:
        "Hold a piece of iron or steel near a magnet and it becomes a magnet itself: <b>induced magnetism</b>. The end nearest the magnet's S pole becomes an <b>N pole</b>. <b>Iron</b> is <b>soft</b>: easy to magnetise, but it loses its magnetism as soon as the magnet goes. <b>Steel</b> is <b>hard</b>: harder to magnetise, but it keeps it.",
      challenge: "Tutorial A4: which material would you choose for a <b>permanent magnet</b>, and which for the <b>core of an electromagnet</b> (which must switch off)? Test both, then answer.",
      update(dt) {
        clips.forEach((c, i) => {
          if (c.attached) return;
          if (c.y > 0.95) {
            c.vy -= g * dt;
            c.y = Math.max(0.95, c.y + c.vy * dt);
            c.mesh.position.y = c.y;
            c.mesh.position.x = SX - 0.08 + (i - 2.5) * 0.06;
          }
        });
      },
      build(panel) {
        panel.choice({
          id: "mat",
          label: "Bar hanging from the magnet",
          value: s.mat,
          options: [
            { value: "iron", label: "Soft iron" },
            { value: "steel", label: "Steel" },
          ],
          onChange: (v) => {
            s.mat = v;
            s.magnet = true;
            panel.reg.controls.magnet.el.checked = true;
            layout(false);
          },
        });
        panel.toggle({ id: "magnet", label: "Magnet present", value: s.magnet, onChange: (v) => ((s.magnet = v), layout(true)) });
        panel.readouts([
          { id: "clips", label: "Paper clips held" },
          { id: "why", label: "Why" },
        ]);
        panel.choice({
          id: "q1",
          label: "Best for a permanent magnet:",
          value: null,
          options: [
            { value: "iron", label: "Iron" },
            { value: "steel", label: "Steel" },
          ],
          onChange: (v) => (v !== s.q1 && (s.pairTok = {}), (s.q1 = v)), // a changed answer makes a new pair
        });
        panel.choice({
          id: "q2",
          label: "Best for an electromagnet core:",
          value: null,
          options: [
            { value: "iron", label: "Iron" },
            { value: "steel", label: "Steel" },
          ],
          onChange: (v) => (v !== s.q2 && (s.pairTok = {}), (s.q2 = v)),
        });
      },
      refresh(panel) {
        panel.set("clips", `${held()}`);
        panel.set(
          "why",
          s.magnet
            ? s.mat === "iron"
              ? "Iron is easily magnetised: a long chain of clips."
              : "Steel is harder to magnetise: fewer clips."
            : s.mat === "iron"
              ? "Magnet gone: soft iron loses its magnetism, so every clip drops."
              : "Magnet gone: steel keeps its magnetism, so its clips stay.",
        );
        if (s.q1 === "steel" && s.q2 === "iron") panel.win();
        else if (s.q1 && s.q2) {
          panel.status("Not quite. Which one keeps its magnetism, and which one lets go when switched off?", "warn");
          panel.miss(s.pairTok); // one wrong pair of answers = one try (changing either answer makes a new pair)
        }
      },
    });
    st.debug = { s, held };
  }

  // ---------------------------------------------------------------------------------------
  // Station C: Oersted: the magnetic field of a current; coil and solenoid (8.3)
  // ---------------------------------------------------------------------------------------
  function oersted(ctx) {
    const TX = -4.6,
      TZ = 15.8,
      H = 0.9;
    ctx.table(TX, TZ, 2.2, 1.3, H, { top: kit.mat("#f4f1ea", { rough: 0.9 }) });
    const root = new THREE.Group();
    root.position.set(TX + RT * -0.35, H, TZ);
    ctx.group.add(root);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 12), kit.mat("#c8793c", { metal: 0.8, rough: 0.3 }));
    wire.position.y = 0.3;
    root.add(wire);
    const iArrow = kit.arrow("#ffd166", { label: "I", radius: 0.012, labelHeight: 0.08 });
    root.add(iArrow);
    const northTag = kit.label("Earth's north ↑ (away from you)", { height: 0.06 });
    northTag.position.set(0, 0.03, 0.62);
    root.add(northTag);
    const comps = [];
    for (const r of [0.2, 0.42])
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const c = compass(r < 0.3 ? 0.045 : 0.05);
        const u = Math.cos(a) * r,
          w = Math.sin(a) * r;
        c.position.set(RT * u, 0.006, w);
        root.add(c);
        comps.push({ c, u, w, r, near: Math.abs(a - (3 * Math.PI) / 2) < 1e-6 && r < 0.3 });
      }
    const nearC = comps.find((k) => k.near);
    // solenoid on the other half of the table
    const sol = new THREE.Group();
    sol.position.set(TX + RT * 0.55, H + 0.12, TZ);
    ctx.group.add(sol);
    const helixPts = [];
    for (let i = 0; i <= 400; i++) {
      const t = i / 400;
      helixPts.push(new V3(RT * (t - 0.5) * 0.5, Math.cos(t * Math.PI * 2 * 12) * 0.09, Math.sin(t * Math.PI * 2 * 12) * 0.09));
    }
    sol.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 600, 0.006, 6), kit.mat("#c8793c", { metal: 0.8, rough: 0.3 })));
    const endL = kit.label("", { height: 0.07 }),
      endR = kit.label("", { height: 0.07 });
    endL.position.set(RT * -0.36, 0.14, 0);
    endR.position.set(RT * 0.36, 0.14, 0);
    sol.add(endL, endR);
    const solC = [compass(0.045), compass(0.045)];
    solC[0].position.set(RT * -0.45, -0.11, 0);
    solC[1].position.set(RT * 0.45, -0.11, 0);
    solC.forEach((c) => sol.add(c));
    const solLines = new THREE.Group();
    sol.add(solLines);
    for (let k = 0; k < 4; k++) {
      const ry = 0.13 + k * 0.06;
      const pts = [];
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        pts.push(new V3(RT * Math.cos(a) * (0.3 + k * 0.08), Math.sin(a) * ry, 0.001));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#8ac926", transparent: true, opacity: 0.8 }));
      solLines.add(line);
    }
    const BE = 1; // Earth's field on the table (relative units), towards +w ("north")
    const s = { I: 5, dir: "up", on: true, solOn: true };
    function update(dt) {
      const I = s.on ? s.I : 0;
      const sgn = s.dir === "up" ? 1 : -1;
      iArrow.visible = I > 0;
      iArrow.userData.set(new V3(0, 0.55 - (sgn > 0 ? 0.25 : -0.25), 0), new V3(0, 0.5 * sgn, 0), `I = ${I} A ${s.dir}`);
      comps.forEach((k) => {
        // B from the wire circles it: current up (towards +y) gives an anticlockwise field seen from above
        const bw = 0.6 * sgn * I; // relative strength of the wire's field at r = 1 (∝ I / r)
        // tangential direction for current up = ŷ × r̂ = (w/r, -u/r) in (u_local, w) with u_local = RT*u
        const ux = RT * k.u,
          wz = k.w;
        const tx = wz / k.r,
          tz = -ux / k.r;
        const Bx = (bw * tx) / k.r,
          Bz = (bw * tz) / k.r + BE;
        const target = Math.atan2(-Bz, Bx);
        let d = target - k.c.userData.ang;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        k.c.userData.ang += d * Math.min(1, dt * 5);
        k.c.userData.needle.rotation.y = k.c.userData.ang;
        k.Bx = Bx;
        k.Bz = Bz;
      });
      // solenoid: right-hand grip: fingers follow the current round the turns, thumb points to N
      const nRight = s.dir === "up";
      endL.userData.set(s.solOn && s.on && s.I > 0 ? (nRight ? "S" : "N") : "—");
      endR.userData.set(s.solOn && s.on && s.I > 0 ? (nRight ? "N" : "S") : "—");
      solLines.visible = s.on && s.I > 0;
      solC.forEach((c, i) => {
        const on = s.on && s.I > 0;
        const target = on ? (nRight ? Math.PI : 0) : -Math.PI / 2;
        let d = target - c.userData.ang;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        c.userData.ang += d * Math.min(1, dt * 5);
        c.userData.needle.rotation.y = c.userData.ang;
        void i;
      });
    }
    // needles start pointing north
    comps.forEach((k) => (k.c.userData.ang = -Math.PI / 2));
    const st = ctx.station({
      id: "ch8-oersted",
      title: "Current makes a magnetic field",
      topic: "8.3",
      at: [TX, 13.8],
      view: { pos: [TX + 0.15, 2.3, 14.1], look: [TX, 0.9, TZ] },
      notes: "Ch 8 Magnetic effect of current, right-hand grip rule; Tutorial B1",
      intro:
        "In 1819 Oersted saw a compass twitch next to a current-carrying wire: <b>a current makes a magnetic field</b>. Round a straight wire the field lines are <b>circles</b>, strongest close to the wire. The <b>right-hand grip rule</b>: thumb along the current, and your curled fingers show the field's direction. A <b>solenoid</b> (long coil) makes a field like a bar magnet, with an N and an S end.",
      challenge: "Make the compass <b>nearest to you</b> (on the inner ring) point to your <b>left</b>. Use the right-hand grip rule to choose the current's direction.",
      update,
      build(panel) {
        panel.choice({
          id: "dir",
          label: "Current in the wire",
          value: s.dir,
          options: [
            { value: "up", label: "Upwards ↑" },
            { value: "down", label: "Downwards ↓" },
          ],
          onChange: (v) => (s.dir = v),
        });
        panel.slider({ id: "I", label: "Current size", min: 0, max: 10, step: 0.5, value: s.I, fmt: (v) => `${v} A`, onInput: (v) => (s.I = v) });
        panel.toggle({ id: "on", label: "Switch on", value: s.on, onChange: (v) => (s.on = v) });
        panel.readouts([
          { id: "near", label: "Nearest compass points" },
          { id: "sol", label: "Solenoid ends" },
        ]);
      },
      refresh(panel) {
        const k = nearC;
        const dirName = (bx, bz) => {
          const a = Math.atan2(bz, RT * bx); // angle in viewer terms: 0 = right, 90° = away
          const d = PW.deg(a);
          if (Math.abs(d) < 35) return "right";
          if (Math.abs(d) > 145) return "left";
          return d > 0 ? "away from you (north)" : "towards you";
        };
        const where = k.Bx === undefined ? "north" : dirName(k.Bx, k.Bz);
        panel.set("near", where);
        panel.set("sol", s.on && s.I > 0 ? `left end ${s.dir === "up" ? "S" : "N"}, right end ${s.dir === "up" ? "N" : "S"}` : "no current, no field");
        if (s.on && s.I >= 2 && where === "left") panel.win();
      },
    });
    st.debug = { s, nearC };
  }

  // ---------------------------------------------------------------------------------------
  // Station D: current balance: F = BIL sin θ (8.4, Tutorial C1)
  // ---------------------------------------------------------------------------------------
  function currentBalance(ctx) {
    const CX = 4.6,
      CZ = 16.4,
      Y = 1.3,
      L = 2.5,
      B0 = 3.0,
      M = 0.5;
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    const pivot = new THREE.Group(); // magnet assembly, rotates about the vertical to change θ
    pivot.position.set(CX, Y, CZ);
    ctx.group.add(pivot);
    const nBlock = new THREE.Mesh(new THREE.BoxGeometry(L, 0.34, 0.18), kit.mat(RED, { rough: 0.5, opacity: 0.35, depthWrite: false })); // see-through, so the wire behind it is visible
    nBlock.position.z = -0.24;
    const sBlock = new THREE.Mesh(new THREE.BoxGeometry(L, 0.34, 0.18), kit.mat(BLUE, { rough: 0.5 }));
    sBlock.position.z = 0.24;
    const nT = kit.label("N", { height: 0.1, bg: "rgba(160,20,30,0.9)" }),
      sT = kit.label("S", { height: 0.1, bg: "rgba(20,60,160,0.9)" });
    nT.position.set(0, 0.28, -0.24);
    sT.position.set(0, 0.28, 0.24);
    pivot.add(nBlock, sBlock, nT, sT);
    const fieldMarks = new THREE.Group();
    for (let k = -4; k <= 4; k++) {
      const a = kit.arrow("#8ac926", { radius: 0.006, headMax: 0.05 });
      a.userData.set(new V3(k * 0.28, 0.12, -0.14), new V3(0, 0, 0.28));
      fieldMarks.add(a);
    }
    pivot.add(fieldMarks);
    ctx.batch.box(0.1, Y - 0.17, 0.1, dark, CX + 1.4, (Y - 0.17) / 2, CZ);
    ctx.batch.box(0.1, Y - 0.17, 0.1, dark, CX - 1.4, (Y - 0.17) / 2, CZ);
    ctx.collideBox(CX, CZ, 3.0, 0.8);
    // the wire (fixed, horizontal, along x) with a 500 g mass hanging from its middle
    const wireG = new THREE.Group();
    ctx.group.add(wireG);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, L + 0.4, 10), kit.mat("#c8793c", { metal: 0.8, rough: 0.3 }));
    wire.rotation.z = Math.PI / 2;
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.25, 6), kit.mat("#2b2f35"));
    hook.position.y = -0.13;
    const mass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 18), kit.mat("#9aa3ab", { metal: 0.8, rough: 0.3 }));
    mass.position.y = -0.3;
    const mTag = kit.label("500 g", { height: 0.07 });
    mTag.position.set(0.12, -0.3, -0.05);
    wireG.add(wire, hook, mass, mTag);
    const aF = kit.arrow("#ffd166", { label: "F", radius: 0.02, labelHeight: 0.09 });
    const aW = kit.arrow("#4ea8ff", { label: "W", radius: 0.02, labelHeight: 0.09 });
    const aI = kit.arrow("#ff8c1a", { label: "I", radius: 0.014, labelHeight: 0.08 });
    wireG.add(aF, aW, aI);
    const zero = kit.label("level mark ─", { height: 0.06 });
    zero.position.set(CX + RT * 1.45, Y, CZ - 0.12);
    ctx.group.add(zero);
    const s = { I: 0.3, dir: "right", th: 90, y: 0, vy: 0 };
    const force = () => B0 * s.I * L * Math.sin(PW.rad(s.th)) * (s.dir === "right" ? 1 : -1); // + is up (B into the room)
    const W = M * g;
    const stepper = PW.makeStepper(1 / 480);
    function draw() {
      pivot.rotation.y = PW.rad(90 - s.th);
      wireG.position.set(CX, Y + s.y, CZ);
      const F = force();
      aF.visible = Math.abs(F) > 0.01;
      aF.userData.set(new V3(RT * 0.4, 0, -0.06), new V3(0, F * 0.08, 0), `F = ${Math.abs(F).toFixed(2)} N`);
      aW.userData.set(new V3(RT * -0.4, 0, -0.06), new V3(0, -W * 0.08, 0), `W = ${W.toFixed(1)} N`);
      aI.visible = s.I > 0;
      aI.userData.set(new V3(RT * (s.dir === "right" ? -1.3 : 1.3), 0.08, -0.06), new V3(RT * (s.dir === "right" ? 0.5 : -0.5), 0, 0), "I");
    }
    draw();
    const st = ctx.station({
      id: "ch8-balance",
      title: "Current balance: F = BIL",
      topic: "8.4",
      at: [CX, 14.0],
      view: { pos: [CX + RT * 0.3, 2.35, 14.6], look: [CX + RT * 0.3, 1.15, CZ] },
      notes: "Ch 8 Fleming’s left-hand rule, Examples 1–4, Tutorial B2–B3, C1",
      applet: "magnetic-force-motor-effect.html",
      intro:
        "A current-carrying wire in a magnetic field feels a force: <b>F = BIL sin θ</b>, where θ is the angle between the wire and the field. It is biggest at 90° and zero when the wire lies along the field. <b>Fleming's left-hand rule</b> gives the direction: <b>F</b>irst finger = <b>F</b>ield, se<b>C</b>ond finger = <b>C</b>urrent, thu<b>M</b>b = <b>M</b>otion.",
      challenge: "Tutorial C1: 2.50 m of wire sits in a 3.0 T field and carries a <b>500 g</b> mass. Find the current (and its direction) that makes the magnetic force <b>hold the mass up</b> exactly.",
      update(dt) {
        stepper(dt, (h) => {
          const net = force() - W;
          const settle = Math.abs(net) < 0.06 ? -60 * s.y : net * 1.5; // springy suspension; balanced = level
          s.vy += (settle - 6 * s.vy) * h;
          s.y = PW.clamp(s.y + s.vy * h, -0.35, 0.3);
          if (s.y <= -0.35 || s.y >= 0.3) s.vy = 0;
        });
        draw();
      },
      build(panel) {
        panel.slider({ id: "I", label: "Current I", min: 0, max: 1.5, step: 0.01, value: s.I, fmt: (v) => `${v.toFixed(2)} A`, onInput: (v) => (s.I = v) });
        panel.choice({
          id: "dir",
          label: "Current flows to your…",
          value: s.dir,
          options: [
            { value: "right", label: "right →" },
            { value: "left", label: "← left" },
          ],
          onChange: (v) => (s.dir = v),
        });
        panel.slider({ id: "th", label: "Angle θ between wire and field", min: 0, max: 90, step: 5, value: s.th, fmt: (v) => `${v}°`, onInput: (v) => (s.th = v) });
        panel.readouts([
          { id: "F", label: "Magnetic force" },
          { id: "W", label: "Weight of the mass" },
          { id: "state", label: "Wire" },
        ]);
        panel.answer({
          id: "ex3",
          label: "Bonus (Example 3): 8.0 cm wire, 0.15 T, 0.45 A. Force in N?",
          unit: "N",
          onCheck: (v) => (Math.abs(v - 0.0054) < 0.0001 ? { ok: true, msg: "Yes: F = BIL = 0.15 × 0.45 × 0.080 = 5.4 × 10⁻³ N." } : { ok: false, msg: "Convert 8.0 cm to metres first." }),
        });
      },
      refresh(panel) {
        const F = force();
        panel.set("F", `BIL sin θ = 3.0 × ${s.I.toFixed(2)} × 2.50 × sin ${s.th}° = <b>${Math.abs(F).toFixed(2)} N ${F >= 0 ? "up" : "down"}</b>`);
        panel.set("W", `mg = 0.500 × 10 = <b>${W.toFixed(2)} N</b> down`);
        const bal = Math.abs(F - W) < 0.06;
        panel.set("state", bal ? "<b style='color:#35c46a'>balanced: floating level ✔</b>" : F - W > 0 ? "pushed up" : "sagging down");
        if (bal) panel.win();
      },
    });
    st.debug = { s, force };
  }

  // ---------------------------------------------------------------------------------------
  // Station E: the DC motor and its split-ring commutator (8.5)
  // ---------------------------------------------------------------------------------------
  function dcMotor(ctx) {
    const MX = 0,
      MZ = 20.8,
      H = 0.9,
      AY = H + 0.42; // axle height
    ctx.table(MX, MZ, 2.0, 1.2, H, { top: kit.mat("#3b434c", { rough: 0.7 }) });
    const dark = kit.mat("#2e343b", { metal: 0.5, rough: 0.4 });
    // curved-ish pole pieces: N on the viewer's left, S on the right
    // curved pole pieces wrapped round the coil, as in a real motor
    const nP = new THREE.Mesh(poleGeo(1), kit.mat(RED, { rough: 0.35, metal: 0.3 }));
    nP.position.set(MX, AY, MZ); // the arc is built round the axle: N on local +x (the viewer's left)
    const sP = new THREE.Mesh(poleGeo(-1), kit.mat(BLUE, { rough: 0.35, metal: 0.3 }));
    sP.position.set(MX, AY, MZ);
    const nT = kit.label("N", { height: 0.1, bg: "rgba(160,20,30,0.9)" }),
      sT = kit.label("S", { height: 0.1, bg: "rgba(20,60,160,0.9)" });
    nT.position.set(MX - RT * 0.42, AY + 0.38, MZ);
    sT.position.set(MX + RT * 0.42, AY + 0.38, MZ);
    ctx.group.add(nP, sP, nT, sT);
    ctx.batch.box(0.05, 0.42, 0.05, dark, MX, H + 0.21, MZ + 0.4);
    const rotor = new THREE.Group();
    rotor.position.set(MX, AY, MZ);
    ctx.group.add(rotor);
    const HW = 0.24,
      HL = 0.26; // coil half-width (radius from the axle) and half-length along the axle
    const coilMat = kit.mat("#c8793c", { metal: 0.85, rough: 0.3 });
    const side = (x, y0, y1, zz0, zz1) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), coilMat);
      placeCyl(m, new V3(x, y0, zz0), new V3(x, y1, zz1));
      rotor.add(m);
    };
    side(HW, 0, 0, -HL, HL); // side AB (parallel to the axle)
    side(-HW, 0, 0, -HL, HL); // side CD
    const end = (zz) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2 * HW, 8), coilMat);
      m.rotation.z = Math.PI / 2;
      m.position.z = zz;
      rotor.add(m);
    };
    end(-HL);
    end(HL);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.9, 8), kit.mat("#c9d1d9", { metal: 0.9 }));
    axle.rotation.x = Math.PI / 2;
    rotor.add(axle);
    // split ring commutator (two half rings) at the front end, with two carbon brushes
    const ringMat1 = kit.mat("#d4a017", { metal: 0.9, rough: 0.25 }),
      ringMat2 = kit.mat("#b8860b", { metal: 0.9, rough: 0.25 });
    const half1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16, 1, false, 0.15, Math.PI - 0.3), ringMat1);
    const half2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16, 1, false, Math.PI + 0.15, Math.PI - 0.3), ringMat2);
    const slip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16), ringMat1);
    [half1, half2, slip].forEach((m) => {
      m.rotation.x = Math.PI / 2;
      m.position.z = -HL - 0.14;
      rotor.add(m);
    });
    const brushes = [1, -1].map((sx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.03), kit.mat("#1b1b1b", { rough: 0.9 }));
      b.position.set(MX + sx * 0.075, AY, MZ - HL - 0.14);
      ctx.group.add(b);
      return b;
    });
    const brushTag = kit.label("carbon brushes + split-ring commutator", { height: 0.06 });
    brushTag.position.set(MX, AY - 0.2, MZ - HL - 0.2);
    ctx.group.add(brushTag);
    void brushes;
    const aAB = kit.arrow("#ffd166", { label: "F", radius: 0.014, labelHeight: 0.07 });
    const aCD = kit.arrow("#ffd166", { label: "F", radius: 0.014, labelHeight: 0.07 });
    const iAB = kit.label("", { height: 0.07 }),
      iCD = kit.label("", { height: 0.07 });
    ctx.group.add(aAB, aCD, iAB, iCD);
    ctx.collideBox(MX, MZ, 2.1, 1.3);
    // Rotor model, constants picked for a watchable speed and then checked by hand:
    // coil area A = (2·0.24)(2·0.26) = 0.25 m²; torque = N B I A |cos α| (commutator keeps its sign).
    // Defaults N = 5, B = 0.2 T, I = 1.0 A: peak torque 0.25 N m, mean ≈ 0.16 N m (×2/π).
    // Friction b = 0.0105 N m s gives a steady ω ≈ 0.16/0.0105 ≈ 15 rad/s ≈ 2.4 rev/s; J = 0.016 kg m²
    // gives a spin-up time constant J/b ≈ 1.5 s.
    const AREA = 2 * HW * 2 * HL,
      J = 0.016,
      BF = 0.0105,
      STATIC = 0.01;
    const s = { N: 5, B: 0.2, I: 1.0, rev: false, comm: true, a: 0.35, w: 0, revs: 0 };
    const torque = () => {
      // α = angle of the coil plane from horizontal. Force on each long side is vertical (F = BIL).
      const base = s.N * s.B * s.I * AREA * Math.cos(s.a); // slip rings: the current direction is fixed in the coil
      if (!s.comm) return (s.rev ? -1 : 1) * base;
      // commutator: current reverses every half turn, except in the gap near vertical (no contact)
      const ca = Math.cos(s.a);
      if (Math.abs(ca) < Math.sin(0.15)) return 0;
      return (s.rev ? -1 : 1) * s.N * s.B * s.I * AREA * Math.abs(ca);
    };
    const stepper = PW.makeStepper(1 / 600);
    function draw() {
      rotor.rotation.z = s.a;
      half1.visible = half2.visible = s.comm;
      slip.visible = !s.comm;
      const tq = torque();
      const f = s.B * s.I * 2 * HL * s.N;
      const p1 = new V3(HW * Math.cos(s.a), HW * Math.sin(s.a), 0).add(rotor.position);
      const p2 = new V3(-HW * Math.cos(s.a), -HW * Math.sin(s.a), 0).add(rotor.position);
      const dirSign = Math.sign(tq) || 0;
      aAB.visible = aCD.visible = dirSign !== 0 && s.I > 0;
      // the side further to the right (local -x) is pushed down for a positive (clockwise) torque
      const up = new V3(0, 1, 0);
      const rightSide = p1.x < p2.x ? p1 : p2,
        leftSide = p1.x < p2.x ? p2 : p1;
      aAB.userData.set(rightSide.clone().add(new V3(0, 0, -0.3)), up.clone().multiplyScalar(-dirSign * Math.min(0.3, f * 0.6)), "F");
      aCD.userData.set(leftSide.clone().add(new V3(0, 0, -0.3)), up.clone().multiplyScalar(dirSign * Math.min(0.3, f * 0.6)), "F");
      iAB.position.copy(rightSide).add(new V3(0, 0.07, -0.32));
      iCD.position.copy(leftSide).add(new V3(0, 0.07, -0.32));
      const intoPage = dirSign > 0;
      iAB.userData.set(intoPage ? "⊗ I" : "⊙ I");
      iCD.userData.set(intoPage ? "⊙ I" : "⊗ I");
    }
    draw();
    const st = ctx.station({
      id: "ch8-motor",
      title: "DC motor",
      topic: "8.5",
      at: [MX, 18.6],
      view: { pos: [MX + RT * 1.0, 1.95, 19.2], look: [MX, 1.3, MZ] }, // oblique, so the coil reads as a loop
      notes: "Ch 8 Magnetic force on a coil, the DC motor; Tutorial C3",
      applet: "dc-motor-animation.html",
      intro:
        "Current flows one way along one side of the coil and back along the other, so the two sides are pushed in <b>opposite directions</b> (Fleming's left-hand rule): a turning effect. The <b>split-ring commutator</b> swaps the current every half turn, so the push always turns the coil the same way. The turning effect grows with <b>more current, more turns, a bigger coil, or a stronger field</b>.",
      challenge: "Get the motor spinning at <b>3.0 revolutions per second or more</b>. Then switch to plain slip rings and see why the commutator matters.",
      update(dt) {
        stepper(dt, (h) => {
          const tq = torque();
          let acc = (tq - BF * s.w) / J;
          if (Math.abs(s.w) < 0.05 && Math.abs(tq) < STATIC) {
            s.w = 0;
            acc = 0;
          }
          s.w += acc * h;
          s.a += s.w * h;
          s.revs += (s.w * h) / (2 * Math.PI);
        });
        s.rps = s.w / (2 * Math.PI);
        draw();
      },
      build(panel) {
        panel.slider({ id: "I", label: "Current I", min: 0, max: 2, step: 0.1, value: s.I, fmt: (v) => `${v.toFixed(1)} A`, onInput: (v) => (s.I = v) });
        panel.slider({ id: "N", label: "Turns of wire on the coil", min: 1, max: 10, step: 1, value: s.N, fmt: (v) => `${v}`, onInput: (v) => (s.N = v) });
        panel.slider({ id: "B", label: "Magnetic field B", min: 0.05, max: 0.4, step: 0.05, value: s.B, fmt: (v) => `${v.toFixed(2)} T`, onInput: (v) => (s.B = v) });
        panel.toggle({ id: "rev", label: "Reverse the battery", value: s.rev, onChange: (v) => (s.rev = v) });
        panel.toggle({ id: "comm", label: "Use the split-ring commutator (off = plain slip rings)", value: s.comm, onChange: (v) => (s.comm = v) });
        panel.button({ id: "stop", label: "Stop the coil", onClick: () => ((s.w = 0), (s.a = 0.35)) });
        panel.readouts([
          { id: "rps", label: "Speed" },
          { id: "tq", label: "Turning effect now" },
          { id: "note", label: "What you see" },
        ]);
      },
      refresh(panel) {
        const rps = s.w / (2 * Math.PI);
        panel.set("rps", `<b>${Math.abs(rps).toFixed(2)} rev/s</b> ${rps > 0.05 ? "(clockwise)" : rps < -0.05 ? "(anticlockwise)" : ""}`);
        panel.set("tq", `${Math.abs(torque()).toFixed(3)} N m`);
        panel.set("note", s.comm ? "The commutator flips the current each half turn, so it keeps turning the same way." : "Without the commutator the push reverses every half turn: the coil just rocks and stops upright.");
        if (s.comm && Math.abs(rps) >= 3.0) panel.win();
      },
    });
    st.debug = { s, torque };
  }
})();
