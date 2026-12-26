/* Physics House: shared 3D toolkit (materials, procedural textures, text, arrows, graphs, audio). */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = (PW.kit = {});
  const V3 = THREE.Vector3;

  // ---- Materials (cached) ----------------------------------------------------------------
  const matCache = new Map();
  kit.mat = (color, opts = {}) => {
    // Key textures by uuid, swapped in BEFORE stringify: JSON.stringify calls Texture.toJSON ahead
    // of any replacer, which re-encodes the whole image to a data URL (and real textures carry a
    // circular userData.pbr).
    const keyOpts = {};
    for (const k in opts) keyOpts[k] = opts[k] && opts[k].isTexture ? "tex:" + opts[k].uuid : opts[k];
    const key = color + JSON.stringify(keyOpts);
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.6,
      metalness: opts.metal ?? 0.0,
      emissive: opts.emissive || "#000000",
      emissiveIntensity: opts.emissiveIntensity ?? 1,
      transparent: !!opts.opacity && opts.opacity < 1,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
      map: opts.map || null,
      flatShading: !!opts.flat,
    });
    if (opts.depthWrite === false) m.depthWrite = false;
    const pbr = opts.map && opts.map.userData && opts.map.userData.pbr;
    if (pbr) {
      // A real photographed texture already has its own colour: the caller's colour becomes a
      // light tint (a full multiply of oak by "#c28a4a" would come out nearly black).
      m.color.lerp(new THREE.Color("#ffffff"), opts.tint ?? 0.55);
      m.normalMap = pbr.normal;
      m.roughnessMap = pbr.rough;
      m.roughness = opts.roughMul ?? 1;
      // Batch pieces get UVs in metres (box-projected), so one tile covers `metres` of surface.
      m.userData.metres = pbr.metres;
    }
    matCache.set(key, m);
    return m;
  };
  /** Unshared material (for objects whose colour/emissive changes at runtime). */
  kit.matU = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.5,
      metalness: opts.metal ?? 0,
      emissive: opts.emissive || "#000000",
      emissiveIntensity: opts.emissiveIntensity ?? 1,
      transparent: opts.opacity !== undefined && opts.opacity < 1,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
    });
  kit.basic = (color, opts = {}) =>
    new THREE.MeshBasicMaterial({
      color,
      transparent: opts.opacity !== undefined && opts.opacity < 1,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
      toneMapped: false,
      depthWrite: opts.depthWrite ?? true,
    });

  // ---- Embedded assets (assets/*.js, written by tools/build-assets.mjs) -----------------------
  // Real CC0 textures, models and an HDR environment, stored as base64 so the house still opens
  // from a double-clicked index.html (file:// can't hand fetched files to WebGL). Everything is
  // optional: a missing pack falls back to the procedural textures below, and says so.
  kit.assets = { tex: {}, models: {}, people: {}, sky: null, env: null, missing: [] };
  const b64buf = (b) => {
    const s = atob(b);
    const u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u.buffer;
  };
  kit.loadAssets = async (renderer) => {
    const src = window.PW_ASSETS || {};
    const jobs = [];
    const texLoader = new THREE.TextureLoader();
    for (const [id, set] of Object.entries(src.tex || {})) {
      const entry = { id, metres: set.metres || 1 };
      kit.assets.tex[id] = entry;
      for (const slot of ["map", "normal", "rough"]) {
        jobs.push(
          texLoader.loadAsync(set[slot]).then((t) => {
            t.wrapS = t.wrapT = THREE.RepeatWrapping;
            t.anisotropy = PW.settings.low ? 2 : 8;
            if (slot === "map") t.colorSpace = THREE.SRGBColorSpace;
            t.userData.pbr = entry;
            entry[slot] = t;
          }),
        );
      }
    }
    const gltf = new THREE.GLTFLoader();
    gltf.setMeshoptDecoder(THREE.MeshoptDecoder);
    for (const [id, b] of Object.entries(src.models || {})) {
      jobs.push(
        new Promise((res, rej) =>
          gltf.parse(
            b64buf(b),
            "",
            (g) => {
              kit.assets.models[id] = g.scene;
              res();
            },
            rej,
          ),
        ),
      );
    }
    for (const [id, b] of Object.entries(src.people || {})) {
      jobs.push(
        new Promise((res, rej) =>
          gltf.parse(
            b64buf(b),
            "",
            (g) => {
              kit.assets.people[id] = g;
              res();
            },
            rej,
          ),
        ),
      );
    }
    if (src.env) {
      try {
        const hdr = new THREE.HDRLoader().parse(b64buf(src.env.hdr));
        const t = new THREE.DataTexture(hdr.data, hdr.width, hdr.height, THREE.RGBAFormat, hdr.type);
        t.colorSpace = THREE.LinearSRGBColorSpace;
        t.mapping = THREE.EquirectangularReflectionMapping;
        t.minFilter = t.magFilter = THREE.LinearFilter;
        t.needsUpdate = true;
        const pmrem = new THREE.PMREMGenerator(renderer);
        kit.assets.env = pmrem.fromEquirectangular(t).texture;
        pmrem.dispose();
        t.dispose();
      } catch (e) {
        kit.assets.missing.push("env: " + e);
      }
      jobs.push(
        texLoader.loadAsync(src.env.sky).then((t) => {
          // Sampled along the view ray (refraction ratio 1): a window or skylight then shows the
          // park outside as if it were a hole in the wall, with correct parallax at infinity.
          t.mapping = THREE.EquirectangularRefractionMapping;
          t.colorSpace = THREE.SRGBColorSpace;
          kit.assets.sky = t;
        }),
      );
    }
    const res = await Promise.allSettled(jobs);
    for (const r of res) if (r.status === "rejected") kit.assets.missing.push(String(r.reason));
    if (!src.tex) kit.assets.missing.push("assets/textures.js not loaded");
    if (!src.models) kit.assets.missing.push("assets/models.js not loaded");
    if (!src.people) kit.assets.missing.push("assets/people.js not loaded");
    if (!src.env) kit.assets.missing.push("assets/env.js not loaded");
    // A degraded look is still a working house, but it must not be silent.
    if (kit.assets.missing.length) console.warn("Physics House: some assets fell back to procedural stand-ins:", kit.assets.missing);
    return kit.assets;
  };
  /** A real (Poly Haven) colour map, carrying its normal/roughness maps in userData.pbr. */
  const realTex = (id) => {
    const e = kit.assets.tex[id];
    return e && e.map && e.normal && e.rough ? e.map : null;
  };
  /** A clone of an embedded model, or null if the pack doesn't have it. */
  kit.model = (id) => {
    const m = kit.assets.models[id];
    if (!m) return null;
    const c = m.clone(true);
    c.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = !(o.material && o.material.transparent);
        o.receiveShadow = true;
      }
    });
    return c;
  };
  /**
   * A model scaled so its largest (or the given) dimension is `size` metres, standing on y = 0
   * and centred on x/z. axis: "x" | "y" | "z" | "max".
   */
  kit.modelSized = (id, size, axis = "max") => {
    const m = kit.model(id);
    if (!m) return null;
    const box = new THREE.Box3().setFromObject(m, true);
    const d = box.getSize(new V3());
    const ref = axis === "max" ? Math.max(d.x, d.y, d.z) : d[axis];
    const k = size / (ref || 1);
    m.scale.multiplyScalar(k);
    const wrap = new THREE.Group();
    m.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
    wrap.add(m);
    return wrap;
  };

  // ---- Procedural textures ---------------------------------------------------------------
  const texCache = new Map();
  function canvasTex(key, size, draw, repeat = 1) {
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    draw(g, size, PW.makeRng(key.length * 7919 + size));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 4;
    texCache.set(key, t);
    return t;
  }
  function noise(g, s, rnd, alpha, n = 6000) {
    for (let i = 0; i < n; i++) {
      const v = Math.floor(rnd() * 255);
      g.fillStyle = `rgba(${v},${v},${v},${alpha})`;
      g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1 + rnd() * 2);
    }
  }
  kit.tex = {
    wood: () =>
      realTex("wood") ||
      canvasTex("wood", 512, (g, s, rnd) => {
        g.fillStyle = "#b98d5f";
        g.fillRect(0, 0, s, s);
        const rows = 8;
        for (let r = 0; r < rows; r++) {
          const y = (r * s) / rows;
          const shade = 0.85 + rnd() * 0.3;
          g.fillStyle = `rgb(${Math.floor(185 * shade)},${Math.floor(141 * shade)},${Math.floor(95 * shade)})`;
          g.fillRect(0, y, s, s / rows);
          for (let k = 0; k < 18; k++) {
            g.strokeStyle = `rgba(90,55,25,${0.05 + rnd() * 0.08})`;
            g.beginPath();
            const yy = y + rnd() * (s / rows);
            g.moveTo(0, yy);
            g.bezierCurveTo(s * 0.3, yy + rnd() * 6 - 3, s * 0.6, yy + rnd() * 6 - 3, s, yy);
            g.stroke();
          }
          g.fillStyle = "rgba(60,35,15,0.55)";
          g.fillRect(0, y, s, 2);
          const cut = rnd() * s;
          g.fillRect(cut, y, 2, s / rows);
        }
        noise(g, s, rnd, 0.05);
      }),
    tile: () =>
      canvasTex("tile", 512, (g, s, rnd) => {
        g.fillStyle = "#e9e4da";
        g.fillRect(0, 0, s, s);
        const n = 4;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            const v = 225 + Math.floor(rnd() * 20);
            g.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
            g.fillRect((i * s) / n + 2, (j * s) / n + 2, s / n - 4, s / n - 4);
          }
        noise(g, s, rnd, 0.04);
      }),
    marble: () =>
      realTex("marble") ||
      canvasTex("marble", 1024, (g, s, rnd) => {
        g.fillStyle = "#efece6";
        g.fillRect(0, 0, s, s);
        for (let k = 0; k < 40; k++) {
          g.strokeStyle = `rgba(120,115,110,${0.04 + rnd() * 0.08})`;
          g.lineWidth = 1 + rnd() * 2;
          g.beginPath();
          let x = rnd() * s,
            y = rnd() * s;
          g.moveTo(x, y);
          for (let i = 0; i < 8; i++) {
            x += (rnd() - 0.5) * 160;
            y += (rnd() - 0.3) * 160;
            g.lineTo(x, y);
          }
          g.stroke();
        }
        g.strokeStyle = "rgba(90,80,70,0.25)";
        g.lineWidth = 3;
        for (let i = 0; i <= 2; i++) {
          g.beginPath();
          g.moveTo(0, (i * s) / 2);
          g.lineTo(s, (i * s) / 2);
          g.moveTo((i * s) / 2, 0);
          g.lineTo((i * s) / 2, s);
          g.stroke();
        }
      }),
    plaster: () =>
      realTex("plaster") ||
      canvasTex("plaster", 256, (g, s, rnd) => {
        g.fillStyle = "#f3efe8";
        g.fillRect(0, 0, s, s);
        noise(g, s, rnd, 0.035, 5000);
      }),
    // floor / concrete exist only as real textures (null without the pack)
    floor: () => realTex("floor"),
    /** Suspended acoustic ceiling: 2 x 2 fissured mineral tiles per texture, on a grey T-bar grid. */
    ceiling: () =>
      canvasTex("acoustic", 512, (g, s, rnd) => {
        g.fillStyle = "#f2f1ed";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 2600; i++) {
          const v = 150 + Math.floor(rnd() * 60);
          g.fillStyle = `rgba(${v},${v},${v - 6},${0.25 + rnd() * 0.3})`;
          g.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 3, 1);
        }
        g.fillStyle = "#b9bcc0";
        for (const p of [0, s / 2]) {
          g.fillRect(p, 0, 5, s);
          g.fillRect(0, p, s, 5);
        }
      }),
    concrete: () => realTex("concrete"),
    metal: () =>
      realTex("metal") ||
      canvasTex("metal", 256, (g, s, rnd) => {
        g.fillStyle = "#9aa3ab";
        g.fillRect(0, 0, s, s);
        for (let i = 0; i < 300; i++) {
          g.strokeStyle = `rgba(255,255,255,${rnd() * 0.08})`;
          const y = rnd() * s;
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(s, y + rnd() * 2);
          g.stroke();
        }
      }),
    grid: () =>
      canvasTex("grid", 512, (g, s) => {
        g.fillStyle = "#1f2a33";
        g.fillRect(0, 0, s, s);
        g.strokeStyle = "rgba(140,200,255,0.18)";
        g.lineWidth = 2;
        for (let i = 0; i <= 8; i++) {
          g.beginPath();
          g.moveTo((i * s) / 8, 0);
          g.lineTo((i * s) / 8, s);
          g.moveTo(0, (i * s) / 8);
          g.lineTo(s, (i * s) / 8);
          g.stroke();
        }
      }),
    blob: () =>
      canvasTex("blob", 128, (g, s) => {
        const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        gr.addColorStop(0, "rgba(0,0,0,0.55)");
        gr.addColorStop(0.6, "rgba(0,0,0,0.25)");
        gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, s, s);
      }),
    sky: () =>
      canvasTex("sky", 256, (g, s) => {
        const gr = g.createLinearGradient(0, 0, 0, s);
        gr.addColorStop(0, "#5a9bd8");
        gr.addColorStop(0.6, "#a9d0f0");
        gr.addColorStop(1, "#eaf4f7");
        g.fillStyle = gr;
        g.fillRect(0, 0, s, s);
      }),
  };

  /** Soft fake shadow under an object (no real-time shadows, see budget). */
  kit.blob = (w, d, opacity = 1) => {
    // With real shadows on, the blob stays as a faint contact shadow (ambient occlusion under the
    // object), which a directional shadow map alone doesn't give.
    const k = PW.settings.low ? 1 : 0.5;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: kit.tex.blob(), transparent: true, opacity: opacity * k, depthWrite: false, toneMapped: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.012;
    m.renderOrder = -1;
    m.raycast = () => {}; // a shadow on the floor is not something to tap
    return m;
  };

  /**
   * A box with rounded edges. Perfectly sharp edges are the biggest "computer graphics" tell: real
   * objects catch a thin highlight along every edge. The radius scales with the smallest side so
   * thin plates stay flat; below 1.5 cm it is a plain box.
   */
  kit.boxGeo = (w, h, d, radius) => {
    const min = Math.min(w, h, d);
    const r = radius ?? Math.min(0.02, min * 0.16);
    if (PW.settings.low || r < 0.0025 || min < 0.015) return new THREE.BoxGeometry(w, h, d);
    return new THREE.RoundedBoxGeometry(w, h, d, 2, r);
  };
  /** Box-projected UVs in metres (from each vertex's world position along its main normal axis). */
  kit.metreUVs = (g, metres) => {
    const p = g.attributes.position,
      n = g.attributes.normal,
      uv = g.attributes.uv;
    if (!n) return;
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)),
        ay = Math.abs(n.getY(i)),
        az = Math.abs(n.getZ(i));
      let u, v;
      if (ay >= ax && ay >= az) {
        u = p.getX(i);
        v = p.getZ(i);
      } else if (ax >= az) {
        u = p.getZ(i);
        v = p.getY(i);
      } else {
        u = p.getX(i);
        v = p.getY(i);
      }
      uv.setXY(i, u / metres, v / metres);
    }
    uv.needsUpdate = true;
  };
  /** Turn on real shadows for everything solid under root (lit, opaque meshes only). */
  kit.shadows = (root, opts = {}) => {
    if (PW.settings.low) return;
    root.traverse((o) => {
      if (!o.isMesh || o.isSprite) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const lit = mats.some((m) => m && !m.isMeshBasicMaterial && !m.isSpriteMaterial);
      const solid = mats.every((m) => m && !m.transparent);
      if (o.userData.noShadow) return;
      o.receiveShadow = lit;
      o.castShadow = lit && solid && opts.cast !== false && !o.userData.noCast;
    });
  };

  // ---- Static geometry batching (merges meshes per material to cut draw calls) --------------
  kit.Batch = class {
    constructor() {
      this.byMat = new Map();
      this.boxes = []; // one per piece added: merged meshes can't say which piece a tap hit
    }
    add(geom, mat, matrix) {
      let g = geom.index ? geom.toNonIndexed() : geom.clone();
      if (matrix) g.applyMatrix4(matrix);
      g.computeBoundingBox();
      this.boxes.push(g.boundingBox.clone());
      for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      if (!g.attributes.uv) {
        g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2));
      }
      if (mat.userData && mat.userData.metres && !geom.userData.keepUV) kit.metreUVs(g, mat.userData.metres);
      if (!this.byMat.has(mat)) this.byMat.set(mat, []);
      this.byMat.get(mat).push(g);
      return this;
    }
    /** Convenience: add a box at a position/rotation (edges softly rounded, as real things are). */
    box(w, h, d, mat, x, y, z, ry = 0, rx = 0, rz = 0) {
      const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(1, 1, 1));
      return this.add(kit.boxGeo(w, h, d), mat, m);
    }
    cyl(rt, rb, h, mat, x, y, z, seg = 16, rx = 0, rz = 0) {
      const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new V3(1, 1, 1));
      return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, m);
    }
    build(parent) {
      const meshes = [];
      for (const [mat, list] of this.byMat) {
        const merged = THREE.BufferGeometryUtils.mergeGeometries(list, false);
        if (!merged) throw new Error("Batch merge failed (attribute mismatch)");
        const mesh = new THREE.Mesh(merged, mat);
        mesh.matrixAutoUpdate = false;
        parent.add(mesh);
        meshes.push(mesh);
      }
      this.byMat.clear();
      return meshes;
    }
  };

  // ---- Text ------------------------------------------------------------------------------------
  /**
   * A flat sign with crisp canvas text. lines: [{text, size (px at 1x), color, bold, align}]
   * width/height in metres; px per metre sets resolution.
   */
  kit.textPlane = (lines, width, height, opts = {}) => {
    // Layout is in 180-px-per-metre units; ppm only sets sharpness. Small plates (meter faces)
    // get proportionally more pixels so their digits stay crisp.
    const ppm = opts.ppm || Math.max(PW.settings.low ? 220 : 360, (PW.settings.low ? 60 : 110) / Math.min(width, height));
    const cw = Math.min(2048, Math.round(width * ppm));
    const ch = Math.min(2048, Math.round(height * ppm));
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: !!opts.transparent, toneMapped: false, side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
    mesh.userData.redraw = (newLines) => {
      const g = c.getContext("2d");
      g.clearRect(0, 0, cw, ch);
      if (!opts.transparent) {
        g.fillStyle = opts.bg || "#1d2630";
        g.fillRect(0, 0, cw, ch);
      }
      if (opts.border) {
        g.strokeStyle = opts.border;
        g.lineWidth = Math.max(4, cw * 0.012);
        g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, cw - g.lineWidth, ch - g.lineWidth);
      }
      const scale = cw / (width * 180);
      const pad = Math.min((opts.pad ?? 0.06) * ppm, cw * 0.12, ch * 0.2);
      const maxW = cw - pad * 2,
        maxH = ch - pad * 2;
      const font = (l, size) => `${l.bold ? "700" : "500"} ${size}px "Segoe UI", system-ui, sans-serif`;
      // 1) each line shrinks if an unbreakable word would spill past the edge
      const lay = newLines.map((l) => {
        let size = (l.size || 40) * scale;
        g.font = font(l, size);
        const widest = Math.max(1, ...wrapText(g, l.text, maxW).map((r) => g.measureText(r).width));
        if (widest > maxW) size *= maxW / widest;
        return { l, size };
      });
      const rowsOf = (o, f) => {
        g.font = font(o.l, o.size * f);
        return wrapText(g, o.l.text, maxW);
      };
      const heightOf = (f) =>
        lay.reduce((sum, o, i) => {
          const sz = o.size * f;
          const n = rowsOf(o, f).length;
          return sum + (n - 1) * sz * 1.2 + (i === lay.length - 1 ? sz * 1.15 : sz * (o.l.gap ?? 1.3));
        }, 0);
      // 2) the whole block shrinks to fit the height
      let f = 1;
      const H0 = heightOf(1);
      if (H0 > maxH) f = maxH / H0;
      let y = opts.valign === "middle" ? (ch - heightOf(f)) / 2 : pad;
      g.textBaseline = "top";
      for (const o of lay) {
        const size = o.size * f;
        const rows = rowsOf(o, f);
        g.fillStyle = o.l.color || opts.fg || "#ffffff";
        const align = o.l.align || opts.align || "left";
        g.textAlign = align;
        const x = align === "center" ? cw / 2 : align === "right" ? cw - pad : pad;
        rows.forEach((row, i) => g.fillText(row, x, y + i * size * 1.2));
        y += size * (o.l.gap ?? 1.3) + (rows.length - 1) * size * 1.2;
      }
      tex.needsUpdate = true;
    };
    mesh.userData.redraw(lines);
    return mesh;
  };
  function wrapText(g, text, maxW) {
    const words = String(text).split(" ");
    const rows = [];
    let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (g.measureText(t).width > maxW && cur) {
        rows.push(cur);
        cur = w;
      } else cur = t;
    }
    rows.push(cur);
    return rows;
  }

  // Labels too far away to read are moved to render layer 1 (the camera only draws layer 0).
  // Using layers, not .visible, leaves each room's own show/hide logic untouched.
  kit.labels = [];
  const LABEL_RANGE = 11;
  const wp = new V3();
  let cullT = 0;
  kit.cullLabels = (dt, force) => {
    cullT += dt;
    if (!force && cullT < 0.2) return;
    cullT = 0;
    const cam = PW.camera.position;
    for (const s of kit.labels) {
      s.getWorldPosition(wp);
      const near = wp.distanceTo(cam) < LABEL_RANGE;
      if (near !== (s.layers.mask === 1)) s.layers.set(near ? 0 : 1);
    }
  };
  /** Billboard label (always faces camera). */
  kit.label = (text, opts = {}) => {
    const size = opts.size || 48;
    const c = document.createElement("canvas");
    const g = c.getContext("2d");
    const font = `${opts.bold === false ? 500 : 700} ${size}px "Segoe UI", system-ui, sans-serif`;
    const draw = (t) => {
      g.font = font;
      const w = Math.ceil(g.measureText(t).width) + size * 0.8;
      c.width = w;
      c.height = Math.ceil(size * 1.5);
      g.font = font;
      g.fillStyle = opts.bg || "rgba(20,26,34,0.82)";
      const r = size * 0.35;
      g.beginPath();
      g.roundRect(0, 0, c.width, c.height, r);
      g.fill();
      g.fillStyle = opts.color || "#ffffff";
      g.textBaseline = "middle";
      g.textAlign = "center";
      g.fillText(t, c.width / 2, c.height / 2 + size * 0.04);
    };
    draw(text);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, depthTest: opts.depthTest ?? true, transparent: true }));
    const h = opts.height || 0.28;
    sprite.scale.set((h * c.width) / c.height, h, 1);
    sprite.renderOrder = opts.renderOrder ?? 5;
    if (!opts.alwaysShow) kit.labels.push(sprite);
    let current = text;
    sprite.userData.set = (t) => {
      if (t === current) return;
      current = t;
      draw(t);
      tex.dispose();
      const nt = new THREE.CanvasTexture(c);
      nt.colorSpace = THREE.SRGBColorSpace;
      sprite.material.map = nt;
      sprite.material.needsUpdate = true;
      sprite.scale.set((h * c.width) / c.height, h, 1);
    };
    return sprite;
  };

  // ---- Arrows ------------------------------------------------------------------------------
  const UP = new V3(0, 1, 0);
  /** A 3D force/velocity arrow. arrow.set(originV3, vectorV3) — vector length = drawn length. */
  kit.arrow = (color, opts = {}) => {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.4 });
    const r = opts.radius || 0.035;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), mat);
    const head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, 1, 14), mat);
    group.add(shaft, head);
    let label = null;
    if (opts.label) {
      label = kit.label(opts.label, { color: "#fff", bg: opts.labelBg || "rgba(20,26,34,0.85)", height: opts.labelHeight || 0.22 });
      group.add(label);
    }
    const q = new THREE.Quaternion();
    const dir = new V3();
    group.userData.set = (origin, vec, text) => {
      const L = vec.length();
      if (L < 1e-4) {
        group.visible = false;
        return;
      }
      group.visible = true;
      dir.copy(vec).divideScalar(L);
      q.setFromUnitVectors(UP, dir);
      group.position.copy(origin);
      const headLen = Math.min(opts.headMax || 0.22, L * 0.4);
      shaft.scale.set(1, L - headLen, 1);
      shaft.position.copy(dir).multiplyScalar((L - headLen) / 2);
      shaft.quaternion.copy(q);
      head.scale.set(1, headLen, 1);
      head.position.copy(dir).multiplyScalar(L - headLen / 2);
      head.quaternion.copy(q);
      if (label) {
        label.position.copy(dir).multiplyScalar(L + 0.18);
        if (opts.labelOffset) label.position.add(opts.labelOffset);
        if (text !== undefined) label.userData.set(text);
      }
    };
    group.userData.material = mat;
    return group;
  };

  // ---- Live graph screen ---------------------------------------------------------------------
  /**
   * A wall/desk screen with a line graph drawn on a canvas texture.
   * opts: width, height (m), title, xLabel, yLabel, xRange [a,b], yRange [a,b]
   * series: added with graph.series(name, color) -> {data: [[x,y],...]}
   */
  kit.graph = (opts) => {
    const W = 900,
      H = Math.round((900 * opts.height) / opts.width);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(opts.width, opts.height), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    // a slim monitor: satin-black bezel, a thinner back housing, and a faint glass sheen
    const frame = new THREE.Mesh(kit.boxGeo(opts.width + 0.07, opts.height + 0.07, 0.035, 0.012), kit.mat("#16191d", { rough: 0.38, metal: 0.2 }));
    frame.position.z = -0.02;
    const back = new THREE.Mesh(kit.boxGeo(opts.width * 0.7, opts.height * 0.6, 0.05, 0.02), kit.mat("#20242a", { rough: 0.5, metal: 0.15 }));
    back.position.z = -0.06;
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(opts.width, opts.height), new THREE.MeshPhysicalMaterial({ color: "#000000", transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, depthWrite: false }));
    sheen.position.z = 0.002;
    const group = new THREE.Group();
    group.add(frame, back, mesh, sheen);
    const series = [];
    const state = { xRange: opts.xRange.slice(), yRange: opts.yRange.slice(), title: opts.title || "", marks: [], shade: null };
    const api = {
      group,
      state,
      series(name, color, width = 5) {
        const s = { name, color, width, data: [], dashed: false };
        series.push(s);
        return s;
      },
      clear() {
        series.forEach((s) => (s.data.length = 0));
        state.marks.length = 0;
      },
      draw() {
        const L = 110,
          R = 40,
          T = 70,
          B = 90;
        const pw = W - L - R,
          ph = H - T - B;
        const [x0, x1] = state.xRange;
        const [y0, y1] = state.yRange;
        const px = (x) => L + ((x - x0) / (x1 - x0)) * pw;
        const py = (y) => T + ph - ((y - y0) / (y1 - y0)) * ph;
        g.fillStyle = "#0f1720";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#e8eef3";
        g.font = "700 38px Segoe UI, system-ui, sans-serif";
        g.textAlign = "left";
        g.textBaseline = "top";
        g.fillText(state.title, 24, 16);
        // grid + ticks
        g.font = "500 26px Segoe UI, system-ui, sans-serif";
        g.strokeStyle = "rgba(255,255,255,0.10)";
        g.lineWidth = 2;
        const xt = niceTicks(x0, x1, 6),
          yt = niceTicks(y0, y1, 5);
        g.fillStyle = "#9fb3c4";
        g.textAlign = "center";
        g.textBaseline = "top";
        for (const t of xt) {
          g.beginPath();
          g.moveTo(px(t), T);
          g.lineTo(px(t), T + ph);
          g.stroke();
          g.fillText(fmtTick(t), px(t), T + ph + 10);
        }
        g.textAlign = "right";
        g.textBaseline = "middle";
        for (const t of yt) {
          g.beginPath();
          g.moveTo(L, py(t));
          g.lineTo(L + pw, py(t));
          g.stroke();
          g.fillText(fmtTick(t), L - 12, py(t));
        }
        // axes (zero lines)
        g.strokeStyle = "rgba(255,255,255,0.55)";
        g.lineWidth = 3;
        g.beginPath();
        const zy = y0 <= 0 && y1 >= 0 ? py(0) : T + ph;
        g.moveTo(L, zy);
        g.lineTo(L + pw, zy);
        const zx = x0 <= 0 && x1 >= 0 ? px(0) : L;
        g.moveTo(zx, T);
        g.lineTo(zx, T + ph);
        g.stroke();
        g.fillStyle = "#cfe0ee";
        g.textAlign = "center";
        g.textBaseline = "bottom";
        g.fillText(opts.xLabel || "", L + pw / 2, H - 8);
        g.save();
        g.translate(28, T + ph / 2);
        g.rotate(-Math.PI / 2);
        g.textBaseline = "middle";
        g.fillText(opts.yLabel || "", 0, 0);
        g.restore();
        // shaded area (e.g. area under v-t = displacement)
        g.save();
        g.beginPath();
        g.rect(L, T, pw, ph);
        g.clip();
        if (state.shade && state.shade.data.length > 1) {
          const d = state.shade.data;
          g.fillStyle = state.shade.color;
          g.beginPath();
          g.moveTo(px(d[0][0]), py(0));
          for (const p of d) g.lineTo(px(p[0]), py(p[1]));
          g.lineTo(px(d[d.length - 1][0]), py(0));
          g.closePath();
          g.fill();
        }
        for (const s of series) {
          if (s.data.length < 2) continue;
          g.strokeStyle = s.color;
          g.lineWidth = s.width;
          g.setLineDash(s.dashed ? [14, 10] : []);
          g.beginPath();
          g.moveTo(px(s.data[0][0]), py(s.data[0][1]));
          for (let i = 1; i < s.data.length; i++) g.lineTo(px(s.data[i][0]), py(s.data[i][1]));
          g.stroke();
        }
        g.setLineDash([]);
        for (const m of state.marks) {
          g.fillStyle = m.color || "#ffd166";
          g.beginPath();
          g.arc(px(m.x), py(m.y), 9, 0, Math.PI * 2);
          g.fill();
          if (m.text) {
            g.textAlign = "left";
            g.textBaseline = "bottom";
            g.fillText(m.text, px(m.x) + 12, py(m.y) - 6);
          }
        }
        g.restore();
        // legend
        let lx = W - R;
        g.textAlign = "right";
        g.textBaseline = "top";
        g.font = "600 26px Segoe UI, system-ui, sans-serif";
        for (let i = series.length - 1; i >= 0; i--) {
          const s = series[i];
          if (!s.name) continue;
          const w = g.measureText(s.name).width;
          g.fillStyle = s.color;
          g.fillText(s.name, lx, 22);
          lx -= w + 30;
        }
        tex.needsUpdate = true;
      },
    };
    api.draw();
    return api;
  };
  function niceTicks(a, b, n) {
    const span = b - a;
    if (span <= 0) return [a];
    const raw = span / n;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const norm = raw / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const out = [];
    for (let t = Math.ceil(a / step - 1e-9) * step; t <= b + 1e-9; t += step) out.push(Math.abs(t) < 1e-12 ? 0 : t);
    return out;
  }
  // Whole numbers below a million print in full (-1000, 2500): toExponential(0) rounded 1500 and 2500 to
  // "2e+3" and "3e+3", so neighbouring ticks repeated. Only very large or very small ticks use powers of ten.
  function fmtTick(t) {
    const a = Math.abs(t);
    if (a >= 1e6 || (a < 0.01 && a > 0)) {
      const e = Math.floor(Math.log10(a));
      const m = Math.round((t / Math.pow(10, e)) * 100) / 100;
      const sup = String(e).replace(/-/g, "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
      return (m === 1 ? "" : m === -1 ? "-" : m + " × ") + "10" + sup;
    }
    return String(Math.round(t * 1000) / 1000);
  }
  kit.niceTicks = niceTicks;

  // ---- Beams, arcs, dashed lines ----------------------------------------------------------------
  /** A glowing light beam along a polyline. beam.userData.setPath([V3, V3, ...]) */
  kit.beam = (color = "#ff2b2b", opts = {}) => {
    const group = new THREE.Group();
    const r = opts.radius || 0.011;
    const op = opts.opacity ?? 1;
    const coreMat = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
    const glowMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2 * op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const coreG = new THREE.CylinderGeometry(r, r, 1, 8, 1, true);
    const glowG = new THREE.CylinderGeometry(r * 3.4, r * 3.4, 1, 10, 1, true);
    const segs = [];
    const dir = new V3();
    const seg = (i) => {
      if (!segs[i]) {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(coreG, coreMat), new THREE.Mesh(glowG, glowMat));
        group.add(g);
        segs[i] = g;
      }
      return segs[i];
    };
    group.userData.setPath = (pts) => {
      let n = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        dir.subVectors(pts[i + 1], pts[i]);
        const L = dir.length();
        if (L < 1e-5) continue;
        const s = seg(n++);
        s.visible = true;
        s.position.addVectors(pts[i], pts[i + 1]).multiplyScalar(0.5);
        s.quaternion.setFromUnitVectors(UP, dir.divideScalar(L));
        s.scale.set(1, L, 1);
      }
      for (let i = n; i < segs.length; i++) segs[i].visible = false;
    };
    group.userData.setOpacity = (o) => {
      coreMat.opacity = o;
      coreMat.transparent = o < 1;
      glowMat.opacity = 0.2 * o;
    };
    return group;
  };

  /** A flat ribbon arc showing an angle. arc.userData.set(center, dirA, dirB, normal) */
  kit.arc = (color, radius = 0.3, width = 0.018) => {
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false, transparent: true, opacity: 0.95, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    mesh.renderOrder = 3;
    const a = new V3(),
      b = new V3(),
      axis = new V3(),
      p = new V3();
    mesh.userData.set = (center, dirA, dirB) => {
      a.copy(dirA).normalize();
      b.copy(dirB).normalize();
      const ang = a.angleTo(b);
      axis.crossVectors(a, b);
      if (axis.lengthSq() < 1e-10 || ang < 1e-3) {
        mesh.visible = false;
        return;
      }
      axis.normalize();
      mesh.visible = true;
      const n = Math.max(6, Math.ceil(ang * 24));
      const pos = [];
      for (let i = 0; i <= n; i++) {
        p.copy(a).applyAxisAngle(axis, (ang * i) / n);
        pos.push(center.x + p.x * (radius - width / 2), center.y + p.y * (radius - width / 2), center.z + p.z * (radius - width / 2));
        pos.push(center.x + p.x * (radius + width / 2), center.y + p.y * (radius + width / 2), center.z + p.z * (radius + width / 2));
      }
      const idx = [];
      for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      mesh.geometry.dispose();
      mesh.geometry = g;
    };
    return mesh;
  };

  /** Dashed line made of short cylinders (1px GL lines are too thin to read). */
  kit.dashed = (color, opts = {}) => {
    const group = new THREE.Group();
    const r = opts.radius || 0.006;
    const dash = opts.dash || 0.07,
      gap = opts.gap || 0.05;
    const mat = new THREE.MeshBasicMaterial({ color, toneMapped: false });
    const geo = new THREE.CylinderGeometry(r, r, 1, 6, 1, true);
    const pool = [];
    const d = new V3();
    group.userData.set = (from, to) => {
      d.subVectors(to, from);
      const L = d.length();
      d.divideScalar(L || 1);
      const q = new THREE.Quaternion().setFromUnitVectors(UP, d);
      const n = Math.max(1, Math.floor(L / (dash + gap)));
      for (let i = 0; i < n; i++) {
        if (!pool[i]) {
          pool[i] = new THREE.Mesh(geo, mat);
          group.add(pool[i]);
        }
        const m = pool[i];
        m.visible = true;
        const s = i * (dash + gap);
        const len = Math.min(dash, L - s);
        m.position.copy(from).addScaledVector(d, s + len / 2);
        m.quaternion.copy(q);
        m.scale.set(1, len, 1);
      }
      for (let i = n; i < pool.length; i++) pool[i].visible = false;
    };
    return group;
  };

  /** Hand-held style laser module (points along its local +x). */
  kit.laser = (color = "#ff2b2b") => {
    // a lab laser module: black anodised housing, yellow warning label, key switch, front aperture
    const g = new THREE.Group();
    const body = new THREE.Mesh(kit.boxGeo(0.32, 0.075, 0.075, 0.012), kit.mat("#1c1f23", { rough: 0.35, metal: 0.6 }));
    body.position.x = -0.18;
    const warn = canvasTex("laserwarn", 64, (x, s) => {
      x.fillStyle = "#f2c200";
      x.fillRect(0, 0, s, s);
      x.fillStyle = "#111";
      x.beginPath();
      x.moveTo(s / 2, 8);
      x.lineTo(s - 8, s - 10);
      x.lineTo(8, s - 10);
      x.closePath();
      x.fill();
      x.fillStyle = "#f2c200";
      x.beginPath();
      x.arc(s / 2, s * 0.6, 7, 0, Math.PI * 2);
      x.fill();
    });
    for (const sz of [-1, 1]) {
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), kit.mat("#ffffff", { map: warn, rough: 0.5 }));
      lab.position.set(-0.2, 0, sz * 0.0385);
      if (sz < 0) lab.rotation.y = Math.PI;
      g.add(lab);
    }
    const key = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 12), kit.mat("#c9d1d9", { metal: 1, rough: 0.25 }));
    key.position.set(-0.3, 0.042, 0);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.04, 20), kit.mat("#b8c0c8", { rough: 0.25, metal: 0.9 }));
    ring.rotation.z = Math.PI / 2;
    ring.position.x = -0.01;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), kit.basic(color));
    tip.position.x = 0.008;
    g.add(body, key, ring, tip);
    return g;
  };

  /**
   * A realistic animated person (assets/people.js: Mixamo characters with clips already moved onto
   * them in world space, baked by tools/bake-people.mjs), `height` metres tall, feet on y = 0,
   * facing local +z. Returns null without the asset pack (callers fall back to kit.person).
   * userData.play(name, fade, timeScale) crossfades between "Idle", "Walk" and "Sitting Idle";
   * userData.hipsAt(name) is where the hips sit in that clip's first frame (in the person's frame).
   */
  kit.humans = [];
  kit.human = (id, opts = {}) => {
    const src = kit.assets.people[id];
    if (!src) return null;
    const model = THREE.SkeletonUtils.clone(src.scene); // skinned: a plain clone would share one skeleton
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model, true);
    const k = (opts.height || 1.75) / (box.max.y - box.min.y || 1);
    model.scale.multiplyScalar(k);
    model.position.y = -box.min.y * k;
    const wrap = new THREE.Group();
    wrap.add(model);
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = !PW.settings.low;
      o.frustumCulled = false; // skinned bounds are the bind pose's: avoid popping out of view
    });
    const mixer = new THREE.AnimationMixer(model);
    const actions = {};
    for (const c of src.animations) actions[c.name] = mixer.clipAction(c);
    let cur = null;
    wrap.userData.play = (name, fade = 0.25, timeScale = 1) => {
      const a = actions[name];
      if (!a) return;
      a.timeScale = timeScale;
      if (cur === a) return;
      a.reset().play();
      if (cur && fade > 0 && !PW.settings.instant) a.crossFadeFrom(cur, fade, false);
      else if (cur) cur.stop();
      cur = a;
    };
    wrap.userData.hipsAt = (name) => {
      wrap.userData.play(name, 0);
      mixer.update(0);
      wrap.updateMatrixWorld(true);
      const hips = model.getObjectByName("mixamorigHips");
      const p = hips.getWorldPosition(new V3());
      return wrap.worldToLocal(p);
    };
    wrap.userData.mixer = mixer;
    kit.humans.push(wrap);
    wrap.userData.play(opts.clip || "Idle", 0);
    return wrap;
  };
  const shown = (o) => {
    for (; o; o = o.parent) if (!o.visible) return false;
    return true;
  };
  PW.onFrame((dt) => {
    for (const h of kit.humans) if (shown(h)) h.userData.mixer.update(dt);
  });

  /** Simple stylised person (about 1.7 m), facing local +z. userData.arms for posing. */
  kit.person = (shirt = "#3a86ff", opts = {}) => {
    const g = new THREE.Group();
    const skin = kit.mat(opts.skin || "#e0ac7e", { rough: 0.6 });
    const pants = kit.mat(opts.pants || "#2c3440", { rough: 0.7 });
    const top = kit.mat(shirt, { rough: 0.6 });
    const s = opts.scale || 1;
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.82, 10), pants);
      leg.position.set(sx * 0.1, 0.41, 0);
      g.add(leg);
    }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.62, 14), top);
    body.position.y = 1.13;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), skin);
    head.position.y = 1.58;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.125, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), kit.mat(opts.hair || "#2a1d15", { rough: 0.8 }));
    hair.position.y = 1.6;
    g.add(body, head, hair);
    const arms = [];
    for (const sx of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(sx * 0.22, 1.4, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.6, 8), top);
      arm.position.y = -0.3;
      pivot.add(arm);
      g.add(pivot);
      arms.push(pivot);
    }
    g.add(kit.blob(0.7, 0.5, 0.7));
    g.scale.setScalar(s);
    g.userData.arms = arms;
    return g;
  };

  // ---- Realistic lab props (2026-09-26 realism pass) -------------------------------------------
  /**
   * Lab glass: clear, glossy, faintly tinted, with a clearcoat so it picks up the room's
   * reflections. Deliberately NOT transmission (a transmission material makes three.js render
   * the whole scene again for it every frame; Virtual Land lost two-thirds of its frame rate).
   */
  kit.glass = (opts = {}) => {
    const m = new THREE.MeshPhysicalMaterial({
      color: opts.color || "#dff1f7",
      roughness: opts.rough ?? 0.04,
      metalness: 0,
      transparent: true,
      opacity: opts.opacity ?? 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      side: opts.side ?? THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.6,
    });
    return m;
  };
  /** A turned (lathe) part from [radius, height] pairs, bottom to top. */
  kit.lathe = (profile, mat, seg = 32) => new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), seg), mat);
  /** A spur gear lying in the x-y plane (axis +z), centred, depth along z. */
  kit.gearGeo = (r, teeth, depth, toothH = r * 0.16) => {
    const sh = new THREE.Shape();
    const n = teeth * 4;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const phase = i % 4;
      const rr = phase === 1 || phase === 2 ? r + toothH : r;
      if (i === 0) sh.moveTo(rr * Math.cos(a), rr * Math.sin(a));
      else sh.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    const hole = new THREE.Path();
    hole.absarc(0, 0, r * 0.18, 0, Math.PI * 2, true);
    sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: depth * 0.12, bevelSize: depth * 0.1, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  /** A real LCD: dark digits on a grey-green panel (readable in a lit room, unlike a glow). */
  kit.lcd = (text, w, h, opts = {}) => {
    const lines = (t) => [{ text: t, size: opts.size || 60, bold: true, color: "#1b221c", align: "center" }];
    const m = kit.textPlane(lines(text), w, h, { bg: opts.bg || "#a9b59b", valign: "middle", pad: 0.02 });
    m.userData.show = (t) => {
      if (m.userData.last === t) return;
      m.userData.last = t;
      m.userData.redraw(lines(t));
    };
    return m;
  };
  /**
   * Point a model's clock hand at a clock angle: frac 0 = 12 o'clock, 0.25 = 3 o'clock, turning
   * about the model's +z through `hub` (the dial centre in the hand's parent frame).
   * Two traps, both hit on the Poly Haven wall clock (2026-09-26):
   *  - meshopt quantisation moves each mesh's offset into its node transform, so the node's own
   *    origin is NOT the hub: turning the node swung the minute hand clear of the dial centre.
   *    The hand is re-parented under a pivot placed at the hub, and the pivot turns.
   *  - a bounding-box centre does not show which way a hand points: a second hand's counterweight
   *    tail puts its box centre almost on the hub. The rest direction is taken from the vertex
   *    farthest from the hub.
   */
  kit.setClockHand = (hand, frac, hub = new V3(0, 0, 0)) => {
    let pivot = hand.userData.pivot;
    if (!pivot) {
      const parent = hand.parent;
      pivot = new THREE.Object3D();
      pivot.position.copy(hub);
      parent.add(pivot);
      parent.updateMatrixWorld(true);
      pivot.attach(hand); // keeps the hand exactly where it was
      pivot.updateMatrixWorld(true);
      const mesh = hand.isMesh ? hand : hand.getObjectByProperty("isMesh", true);
      const pos = mesh.geometry.attributes.position,
        p = new V3();
      let best = -1,
        rest = 0;
      for (let i = 0; i < pos.count; i++) {
        pivot.worldToLocal(p.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)); // into the pivot's frame
        const d = p.x * p.x + p.y * p.y;
        if (d > best) {
          best = d;
          rest = Math.atan2(p.y, p.x);
        }
      }
      hand.userData.pivot = pivot;
      pivot.userData.rest = rest;
    }
    const target = Math.PI / 2 - frac * Math.PI * 2; // 12 o'clock = +y, clockwise seen from +z
    pivot.rotation.z = target - pivot.userData.rest;
  };

  /**
   * A saloon car, `L` metres long, nose towards local +z, wheels on y = 0 (a real 4.5 m car, scaled).
   * Extruded side silhouette + a tinted glasshouse band + rubber tyres on alloy rims.
   */
  kit.car = (color = "#b3202c", L = 4.5) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    const prof = [
      [-2.25, 0.3],
      [-2.27, 0.62],
      [-2.12, 0.8],
      [-1.35, 0.9],
      [-0.95, 1.33],
      [0.5, 1.39],
      [1.12, 0.94],
      [2.08, 0.8],
      [2.27, 0.6],
      [2.25, 0.3],
    ];
    const shape = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(z, y)));
    const W = 1.76;
    const paint = new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06 });
    const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: W, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 6 });
    bodyGeo.translate(0, 0, -W / 2);
    bodyGeo.rotateY(-Math.PI / 2); // (x,y,z) -> (-z,y,x): shape x -> car z (nose +z), extrusion -> car x
    body.add(new THREE.Mesh(bodyGeo, paint));
    const win = new THREE.Shape([
      [-0.9, 0.93],
      [-0.72, 1.27],
      [0.47, 1.31],
      [1.02, 0.96],
    ].map(([z, y]) => new THREE.Vector2(z, y)));
    const winGeo = new THREE.ExtrudeGeometry(win, { depth: W + 0.14, bevelEnabled: false });
    winGeo.translate(0, 0, -(W + 0.14) / 2);
    winGeo.rotateY(-Math.PI / 2);
    body.add(new THREE.Mesh(winGeo, new THREE.MeshPhysicalMaterial({ color: "#0d1418", roughness: 0.05, metalness: 0.2, clearcoat: 1 })));
    const lamp = (col, em, x, z) => {
      const m = new THREE.Mesh(kit.boxGeo(0.34, 0.12, 0.06, 0.02), kit.mat(col, { emissive: em, emissiveIntensity: 0.6, rough: 0.2 }));
      m.position.set(x, 0.7, z);
      body.add(m);
    };
    for (const sx of [-1, 1]) {
      lamp("#f6f3e6", "#fff4d0", sx * 0.62, 2.3);
      lamp("#8a1016", "#ff2020", sx * 0.62, -2.3);
    }
    const tyre = kit.mat("#141619", { rough: 0.85 });
    const rim = kit.mat("#c9ced4", { metal: 1, rough: 0.2 });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const w = new THREE.Group();
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.085, 10, 24), tyre);
        t.rotation.y = Math.PI / 2;
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.17, 20), rim);
        r.rotation.z = Math.PI / 2;
        w.add(t, r);
        w.position.set(sx * 0.78, 0.335, sz * 1.4);
        g.add(w);
      }
    g.add(body);
    g.scale.setScalar(L / 4.5);
    return g;
  };

  /**
   * A slotted-mass hanger: a hooked rod with brass slotted discs, one disc per `perDisc` kg.
   * Hangs DOWN from its origin (the hook eye at y = 0). userData.set(kg) restacks it and returns
   * the total drop in metres to the bottom of the stack.
   */
  kit.slottedMasses = (maxKg = 6, perDisc = 0.5) => {
    const g = new THREE.Group();
    const steel = kit.mat("#c9d1d9", { metal: 1, rough: 0.25 });
    const brassM = kit.mat("#c79a3f", { metal: 1, rough: 0.3 });
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0025, 6, 16, Math.PI * 1.5), steel);
    hook.rotation.z = Math.PI / 4;
    hook.position.y = -0.012;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 1, 8), steel);
    const base = kit.lathe([[0, 0], [0.032, 0], [0.032, 0.008], [0.004, 0.008], [0, 0.008]], steel, 24);
    g.add(hook, rod, base);
    const D = 0.011; // disc thickness
    // a slotted disc: a disc with a radial slot cut out (so it slides onto the rod from the side)
    const discGeo = new THREE.CylinderGeometry(0.03, 0.03, D, 28, 1, false, 0.25, Math.PI * 2 - 0.5);
    const discs = [];
    const n = Math.ceil(maxKg / perDisc);
    for (let i = 0; i < n; i++) {
      const d = new THREE.Mesh(discGeo, brassM);
      d.rotation.y = i * 0.9; // slots staggered, as a real stack is
      g.add(d);
      discs.push(d);
    }
    g.userData.set = (kg) => {
      const k = Math.max(0, Math.min(n, Math.round(kg / perDisc)));
      const stack = k * D;
      const rodLen = Math.max(0.06, stack + 0.04);
      rod.scale.y = rodLen;
      rod.position.y = -0.024 - rodLen / 2;
      const bottom = -0.024 - rodLen;
      base.position.y = bottom;
      discs.forEach((d, i) => {
        d.visible = i < k;
        d.position.y = bottom + 0.008 + D / 2 + i * D;
      });
      return -bottom + 0.008;
    };
    g.userData.set(1);
    return g;
  };
  /** A grooved lab pulley on a clamp bracket; the wheel turns about local z (userData.wheel). */
  kit.pulley = (r = 0.05) => {
    const g = new THREE.Group();
    const wheel = kit.lathe(
      [
        [0.004, -0.012],
        [r, -0.012],
        [r, -0.008],
        [r * 0.82, 0],
        [r, 0.008],
        [r, 0.012],
        [0.004, 0.012],
      ],
      kit.mat("#d2d6db", { metal: 1, rough: 0.22 }),
      28,
    );
    wheel.rotation.x = Math.PI / 2; // lathe axis y -> wheel axle along z
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 10), kit.mat("#8a8f96", { metal: 1, rough: 0.3 }));
    axle.rotation.x = Math.PI / 2;
    const fork = kit.mat("#2b3036", { metal: 0.6, rough: 0.4 });
    for (const sz of [-1, 1]) {
      const cheek = new THREE.Mesh(kit.boxGeo(0.02, r * 1.4, 0.006), fork);
      cheek.position.set(-r * 0.5, -r * 0.3, sz * 0.02);
      g.add(cheek);
    }
    g.add(wheel, axle);
    g.userData.wheel = wheel;
    return g;
  };

  /**
   * A rope of `n` points and `radius`, with fixed topology: userData.set(points) moves its
   * vertices every frame (no per-frame geometry allocation). The rope's cross-section is framed
   * about local +z, so it suits a rope waving in the x-y plane. A twisted-strand texture wraps it.
   */
  kit.rope = (n, radius, color = "#d9c7a3") => {
    const seg = 8;
    const pos = new Float32Array(n * seg * 3),
      nor = new Float32Array(n * seg * 3),
      uv = new Float32Array(n * seg * 2);
    const idx = [];
    for (let i = 0; i < n - 1; i++)
      for (let k = 0; k < seg; k++) {
        const a = i * seg + k,
          b = i * seg + ((k + 1) % seg),
          c = a + seg,
          d = b + seg;
        idx.push(a, c, b, b, c, d);
      }
    for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) uv.set([i / 6, k / seg], (i * seg + k) * 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    const tex = canvasTex("rope", 64, (x, s) => {
      x.fillStyle = color;
      x.fillRect(0, 0, s, s);
      x.strokeStyle = "rgba(90,70,40,0.45)";
      x.lineWidth = 5;
      for (let k = -s; k < s * 2; k += 16) {
        x.beginPath();
        x.moveTo(k, 0);
        x.lineTo(k + s, s);
        x.stroke();
      }
    });
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    mesh.frustumCulled = false;
    const t = new V3(),
      nrm = new V3(),
      z = new V3(0, 0, 1);
    mesh.userData.set = (pts) => {
      for (let i = 0; i < n; i++) {
        const p = pts[i],
          q = pts[Math.min(n - 1, i + 1)],
          o = pts[Math.max(0, i - 1)];
        t.subVectors(q, o).normalize();
        nrm.crossVectors(z, t).normalize();
        for (let k = 0; k < seg; k++) {
          const a = (k / seg) * Math.PI * 2,
            ca = Math.cos(a),
            sa = Math.sin(a);
          const nx = nrm.x * ca + z.x * sa,
            ny = nrm.y * ca + z.y * sa,
            nz = nrm.z * ca + z.z * sa;
          const j = (i * seg + k) * 3;
          pos[j] = p.x + nx * radius;
          pos[j + 1] = p.y + ny * radius;
          pos[j + 2] = p.z + nz * radius;
          nor[j] = nx;
          nor[j + 1] = ny;
          nor[j + 2] = nz;
        }
      }
      g.attributes.position.needsUpdate = true;
      g.attributes.normal.needsUpdate = true;
      g.computeBoundingSphere();
    };
    return mesh;
  };

  // ---- Common props ----------------------------------------------------------------------
  /** Standard "use me" console: a lectern with a glowing top in the room colour. */
  kit.console = (color) => {
    // An information kiosk: painted-steel pedestal on a brushed plinth, a slanted head with a
    // lit touchscreen behind black glass. Same footprint as before (collider 0.8 x 0.6).
    const group = new THREE.Group();
    const paint = kit.mat("#2a3038", { rough: 0.42, metal: 0.55 });
    const brushed = kit.mat("#b9c0c7", { rough: 0.3, metal: 0.95 });
    const plinth = new THREE.Mesh(kit.boxGeo(0.72, 0.05, 0.5), brushed);
    plinth.position.y = 0.025;
    const body = new THREE.Mesh(kit.boxGeo(0.56, 0.9, 0.34, 0.03), paint);
    body.position.y = 0.5;
    const trim = new THREE.Mesh(kit.boxGeo(0.57, 0.02, 0.35), brushed);
    trim.position.y = 0.93;
    const head = new THREE.Group();
    head.position.set(0, 1.0, 0.02);
    head.rotation.x = -0.38;
    const shell = new THREE.Mesh(kit.boxGeo(0.8, 0.07, 0.58, 0.03), paint);
    const glass = new THREE.Mesh(kit.boxGeo(0.7, 0.012, 0.48, 0.006), kit.mat("#05080b", { rough: 0.08, metal: 0.2 }));
    glass.position.y = 0.036;
    const glowMat = kit.matU(color, { emissive: color, emissiveIntensity: 0.85, rough: 0.2 });
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.004, 0.4), glowMat);
    glow.position.y = 0.041;
    head.add(shell, glass, glow);
    group.add(plinth, body, trim, head, kit.blob(1.1, 0.9, 0.8));
    group.userData.glow = glowMat;
    return group;
  };

  // ---- Audio -------------------------------------------------------------------------------
  let actx = null;
  kit.audio = () => {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  };
  kit.beep = (kind = "click") => {
    const a = kit.audio();
    if (!a) return;
    const notes = kind === "win" ? [523, 659, 784, 1047] : kind === "level" ? [523, 659, 784, 1047, 784, 1047, 1319] : kind === "fail" ? [300, 220] : [880];
    notes.forEach((f, i) => {
      const o = a.createOscillator();
      const gn = a.createGain();
      o.type = kind === "win" || kind === "level" ? "triangle" : "sine";
      o.frequency.value = f;
      const t0 = a.currentTime + i * 0.09;
      gn.gain.setValueAtTime(0.0001, t0);
      gn.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(gn).connect(a.destination);
      o.start(t0);
      o.stop(t0 + 0.2);
    });
  };
})();
