/* Physics House: core engine. Globals: THREE (vendor bundle), PW (this file). */
(function () {
  "use strict";
  const PW = (window.PW = window.PW || {});

  // ---- World constants (geometry) -------------------------------------------------------
  PW.ROOM_COUNT = 10;
  PW.R_IN = 14; // atrium wall radius = inner edge of every room
  PW.R_OUT = 38; // outer wall radius
  PW.WALL_H = 5.5;
  PW.ROOM_SPAN = (2 * Math.PI) / PW.ROOM_COUNT; // 36 degrees
  PW.DOOR_W = 2.6;
  PW.DOOR_H = 3.1;
  PW.EYE = 1.6;
  PW.PLAYER_R = 0.35;

  // ---- Physics constants: ONLY values the MS9820 notes use ---------------------------
  PW.G = 10; // notes: "To simplify calculations we use g = 10 m s-2" (real 9.81)
  PW.K_COULOMB = 8.99e9; // Ch6
  PW.E_CHARGE = 1.6e-19; // Ch6
  PW.C_LIGHT = 3e8; // Ch9/Ch10
  PW.V_SOUND_AIR = 340; // Ch9 Example 4
  PW.V_SOUND_SEA = 1500; // Ch9 Example 5/9

  // ---- Math helpers ----------------------------------------------------------------------
  PW.polar = (r, a) => ({ x: r * Math.cos(a), z: r * Math.sin(a) });
  PW.roomAngle = (i) => i * PW.ROOM_SPAN;
  PW.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  PW.lerp = (a, b, t) => a + (b - a) * t;
  PW.deg = (rad) => (rad * 180) / Math.PI;
  PW.rad = (deg) => (deg * Math.PI) / 180;
  PW.wrapAngle = (a) => {
    a = a % (2 * Math.PI);
    return a < 0 ? a + 2 * Math.PI : a;
  };

  /** Number to a fixed count of significant figures, no exponent below 1e6. */
  PW.sf = (v, s = 3) => {
    if (!isFinite(v)) return "—";
    if (v === 0) return "0";
    const a = Math.abs(v);
    if (a >= 1e6 || a < 1e-3) return PW.sci(v, s);
    const d = Math.max(0, s - 1 - Math.floor(Math.log10(a)));
    return v.toFixed(Math.min(d, 6));
  };
  /** Scientific notation with a real superscript, e.g. 8.09 × 10⁻¹⁰ */
  PW.sci = (v, s = 3) => {
    if (!isFinite(v)) return "—";
    if (v === 0) return "0";
    let e = Math.floor(Math.log10(Math.abs(v)));
    let m = v / Math.pow(10, e);
    let ms = m.toFixed(s - 1);
    if (Math.abs(parseFloat(ms)) >= 10) {
      e += 1;
      ms = (v / Math.pow(10, e)).toFixed(s - 1);
    }
    return `${ms} × 10${PW.sup(e)}`;
  };
  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  PW.sup = (n) => String(n).split("").map((c) => SUP[c] || c).join("");

  // Seeded RNG so builds (and screenshots) are deterministic.
  PW.makeRng = (seed) => {
    let t = seed >>> 0;
    return () => {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };
  PW.random = PW.makeRng(20260923);

  /** Run fn(h) in fixed substeps covering dt, carrying the remainder between frames. */
  PW.makeStepper = (h = 1 / 240) => {
    let acc = 0;
    return (dt, fn) => {
      acc += dt;
      let n = 0;
      while (acc >= h && n < 2000) {
        fn(h);
        acc -= h;
        n++;
      }
    };
  };

  // ---- Registries ----------------------------------------------------------------------------
  PW.rooms = [];
  PW.stations = [];
  PW.stationById = {};
  PW.registerRoom = (def) => {
    PW.rooms[def.index] = def;
  };

  // Collision segments in world XZ. The player is a circle pushed out of every segment.
  PW.segments = [];
  PW.addSegment = (ax, az, bx, bz) => PW.segments.push({ ax, az, bx, bz });

  // ---- Zones -------------------------------------------------------------------------------
  /** -1 = atrium, 0..9 = room index. */
  PW.zoneAt = (x, z) => {
    if (Math.hypot(x, z) < PW.R_IN) return -1;
    const a = PW.wrapAngle(Math.atan2(z, x) + PW.ROOM_SPAN / 2);
    return Math.floor(a / PW.ROOM_SPAN) % PW.ROOM_COUNT;
  };

  // ---- Renderer / scene -------------------------------------------------------------------
  PW.settings = { low: false, instant: false };
  try {
    const saved = localStorage.getItem("pw.v1.low");
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    PW.settings.low = saved === null ? coarse : saved === "1";
  } catch (e) {
    PW.settings.low = false;
  }

  /**
   * Point the shadow-casting key light at a zone (-1 atrium, 0..9 a room). It comes from almost
   * straight above (like the ceiling panels) with a slight tilt, so shadows fall short and soft
   * under each object. The ceiling itself never casts (house.js), or it would shade everything.
   */
  PW.aimKeyLight = (zone) => {
    const L = PW.lights;
    if (!L || L.focus === zone) return;
    L.focus = zone;
    const c = zone < 0 ? { x: 0, z: 0 } : PW.polar((PW.R_IN + PW.R_OUT) / 2, PW.roomAngle(zone));
    L.key.target.position.set(c.x, 0, c.z);
    L.key.position.set(c.x + 6, 30, c.z + 4);
    L.key.target.updateMatrixWorld();
    L.key.shadow.needsUpdate = true;
  };
  /** Swap in the decoded HDR (a photographed studio) for reflections on metal and glass. */
  PW.useEnvironment = (env) => {
    if (!env) return;
    PW.scene.environment = env;
    // Low, as Virtual Land learned: a strong environment washes out the key light's shadows.
    PW.scene.environmentIntensity = PW.settings.low ? 0.7 : 0.4;
  };

  /**
   * How many canvas pixels to draw per CSS pixel. Phones start in Low graphics, and drawing them at
   * 1 stretched every sign and edge about 2.6 times (blurry room labels), so a touch screen gets up
   * to 2, within a total pixel budget. `sharpness` starts at 1 and is only ever lowered, by
   * watchSpeed below. Laptops in Low graphics stay at 1.
   */
  const TOUCH_MAX_RATIO = 2;
  const TOUCH_MAX_PIXELS = 2.6e6;
  let sharpness = 1;
  const touchLow = () => PW.settings.low && !!window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  PW.pixelRatio = () => {
    const dpr = window.devicePixelRatio || 1;
    if (!PW.settings.low) return Math.min(dpr, 1.25);
    if (!touchLow()) return Math.min(dpr, 1);
    const budget = Math.sqrt(TOUCH_MAX_PIXELS / Math.max(1, window.innerWidth * window.innerHeight));
    return Math.max(1, Math.min(dpr, TOUCH_MAX_RATIO, budget) * sharpness);
  };
  /**
   * A phone that cannot keep up draws fewer pixels: after 60 frames averaging over 36 ms (under
   * about 28 fps), one step down, never below 1. Gaps over 0.25 s are pauses, not slow frames.
   */
  const SLOW_FRAME = 0.036;
  let slowSum = 0;
  let slowCount = 0;
  PW.watchSpeed = (real) => {
    if (!(real > 0) || real > 0.25 || !touchLow() || PW.pixelRatio() <= 1) return;
    slowSum += real;
    if (++slowCount < 60) return;
    const mean = slowSum / slowCount;
    slowSum = slowCount = 0;
    if (mean <= SLOW_FRAME) return;
    sharpness *= 0.8;
    PW.resize();
  };

  PW.initRenderer = (canvas) => {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !PW.settings.low, powerPreference: "high-performance" });
    renderer.setPixelRatio(PW.pixelRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = PW.settings.low ? 1.0 : 1.12;
    // Real shadows (desktop). Low graphics (phones by default) keeps the old blob shadows only.
    renderer.shadowMap.enabled = !PW.settings.low;
    renderer.shadowMap.type = THREE.PCFShadowMap; // r186: PCF with shadow.radius is the soft one
    PW.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#cfd8df");
    PW.scene = scene;

    // Reflections: RoomEnvironment until the photographed studio HDR is decoded (PW.useEnvironment).
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();

    // Lighting: soft fill from above + one strong overhead key that casts the shadows. The key
    // follows the room being looked at (one 2048 map covers one room (32 m square) at ~1.6 cm per texel).
    const hemi = new THREE.HemisphereLight("#f6f2ea", "#c9bda9", PW.settings.low ? 1.1 : 0.95); // ground colour = light bounced off the floor onto the ceiling
    scene.add(hemi);
    const key = new THREE.DirectionalLight("#fff3e2", PW.settings.low ? 1.4 : 2.6);
    key.castShadow = !PW.settings.low;
    const S = key.shadow;
    S.mapSize.set(2048, 2048);
    S.camera.left = S.camera.bottom = -16; // room corners reach 15.5 m from its centre
    S.camera.right = S.camera.top = 16;
    S.camera.near = 1;
    S.camera.far = 60;
    S.radius = 3;
    S.bias = -0.0004;
    S.normalBias = 0.025;
    scene.add(key, key.target);
    PW.lights = { hemi, key, focus: null };
    PW.aimKeyLight(-1);

    const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 200);
    camera.rotation.order = "YXZ";
    PW.camera = camera;

    const resize = (PW.resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(PW.pixelRatio()); // rotating or unfolding changes the pixel budget
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    window.addEventListener("resize", resize);
    resize();

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      PW.contextLost = true;
      PW.ui && PW.ui.toast("Graphics were reset by the browser. Reload the page to continue.", 8000);
    });
    return renderer;
  };

  // ---- Frame loop ----------------------------------------------------------------------
  PW.time = 0;
  PW.zone = -1;
  PW.frameHooks = [];
  PW.onFrame = (fn) => PW.frameHooks.push(fn);

  /** Advance the whole world by dt seconds (used by the rAF loop AND by debug.step). */
  PW.tick = (dt) => {
    PW.time += dt;
    for (const fn of PW.frameHooks) fn(dt);
    const zone = PW.zone;
    // light the room whose experiment is open (the map can open one from another room)
    PW.aimKeyLight(PW.ui && PW.ui.current && PW.ui.current.room ? PW.ui.current.room.index : zone);
    for (const room of PW.rooms) {
      if (!room || !room.update) continue;
      if (room.index === zone || room.alwaysUpdate) room.update(dt, room.ctx);
    }
    if (PW.house && PW.house.update) PW.house.update(dt);
  };

  PW.render = () => {
    if (!PW.contextLost) PW.renderer.render(PW.scene, PW.camera);
  };

  let last = 0;
  let running = false;
  const loop = (now) => {
    if (!running) return;
    // rAF's timestamp can precede the performance.now() taken in start(): never let dt go negative.
    const real = Math.max(0, (now - last) / 1000 || 0);
    last = now;
    // Below 20 fps a single 50 ms-capped tick ran the world in slow motion (walking at ~0.45x at
    // 9 fps). Catch up in <=50 ms ticks instead, so the world stays real-time down to 1 fps. A tick
    // costs ~0.1 ms (rendering is the expensive part), so catching up cannot snowball. A longer gap
    // (tab hidden, breakpoint) is a pause, not time to replay: skip it.
    if (real <= 1) {
      let left = real;
      while (left > 1e-6) {
        const dt = Math.min(0.05, left);
        PW.tick(dt);
        left -= dt;
      }
    } else PW.tick(0.05);
    PW.render();
    if (PW.ui && PW.ui.started) PW.watchSpeed(real);
    requestAnimationFrame(loop);
  };
  PW.start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  };
  PW.stop = () => {
    running = false;
  };

  // ---- Debug API (used by the Playwright verification scripts) ----------------------------
  PW.debug = {
    /** Enter the world without pointer lock (headless browsers refuse it). */
    begin() {
      document.getElementById("start").hidden = true;
      document.getElementById("pause").hidden = true;
      PW.ui.started = true;
      document.body.classList.add("playing");
    },
    pause() {
      PW.stop();
      PW.settings.instant = true;
    },
    resume() {
      PW.settings.instant = false;
      PW.start();
    },
    step(seconds, h = 1 / 60) {
      const n = Math.round(seconds / h);
      for (let i = 0; i < n; i++) PW.tick(h);
      PW.render();
    },
    renderOnce() {
      if (PW.kit && PW.kit.cullLabels) PW.kit.cullLabels(0, true);
      PW.render();
      return PW.renderer.info.render.calls;
    },
    info() {
      const r = PW.renderer.info.render;
      return { calls: r.calls, triangles: r.triangles, zone: PW.zone, gl: PW.glInfo };
    },
    teleport(zone, lz = 3, lx = 0) {
      PW.player.teleport(zone, lz, lx);
      PW.tick(0);
    },
    walk(keys, seconds) {
      PW.player.simulateKeys(keys);
      PW.debug.step(seconds);
      PW.player.simulateKeys([]);
    },
    openStation(id) {
      // An unknown id used to do nothing silently, so a test then read the previous (closed) panel.
      if (!PW.stationById[id]) throw new Error(`PW.debug.openStation: no station "${id}"`);
      PW.ui.openStation(PW.stationById[id]);
      PW.tick(0);
      PW.render();
    },
    closeStation() {
      PW.ui.closeStation();
    },
    setControl(id, value) {
      return PW.ui.setControl(id, value);
    },
    click(id) {
      return PW.ui.clickControl(id);
    },
    readout(id) {
      return PW.ui.readReadout(id);
    },
    stations() {
      return PW.stations.map((s) => s.id);
    },
    station(id) {
      return PW.stationById[id];
    },
  };
})();
