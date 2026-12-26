/* Physics House: the building. Atrium + a ring of 10 wedge rooms. Every wall mesh and its
   collision segments are generated from the SAME polar() point list so they cannot disagree. */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;
  const house = (PW.house = {});

  const HALF = PW.ROOM_SPAN / 2;
  const DOOR_HALF_ANGLE = Math.asin(PW.DOOR_W / 2 / PW.R_IN);

  // ---- Geometry built from polar points -------------------------------------------------
  function arcPoints(R, a0, a1, segs) {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const a = a0 + ((a1 - a0) * i) / segs;
      pts.push({ ...PW.polar(R, a), a });
    }
    return pts;
  }
  /** Vertical wall surface along an arc (double-sided material expected). UVs in metres / tile. */
  function arcWall(R, a0, a1, y0, y1, tile = 3) {
    const segs = Math.max(2, Math.ceil(((a1 - a0) * R) / 1.2));
    const pts = arcPoints(R, a0, a1, segs);
    const pos = [],
      nor = [],
      uv = [],
      idx = [];
    pts.forEach((p, i) => {
      const s = (a1 - a0) * R * (i / segs);
      for (const y of [y0, y1]) {
        pos.push(p.x, y, p.z);
        nor.push(-Math.cos(p.a), 0, -Math.sin(p.a)); // faces the house centre
        uv.push(s / tile, y / tile);
      }
    });
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.userData.keepUV = true; // curved: box-projected UVs would seam where the main axis flips
    return { geom: g, pts };
  }
  /** Flat annular sector (floor/ceiling). UVs are world XZ / tile so textures line up. */
  function sector(r0, r1, a0, a1, y, down, tile) {
    const sa = Math.max(2, Math.ceil(((a1 - a0) * r1) / 1.5));
    const sr = Math.max(1, Math.ceil((r1 - r0) / 3));
    const pos = [],
      nor = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= sr; j++) {
      const r = r0 + ((r1 - r0) * j) / sr;
      for (let i = 0; i <= sa; i++) {
        const p = PW.polar(r, a0 + ((a1 - a0) * i) / sa);
        pos.push(p.x, y, p.z);
        nor.push(0, down ? -1 : 1, 0);
        uv.push(p.x / tile, p.z / tile);
      }
    }
    const row = sa + 1;
    for (let j = 0; j < sr; j++)
      for (let i = 0; i < sa; i++) {
        const a = j * row + i,
          b = a + 1,
          c = a + row,
          d = c + 1;
        // (b-a) is tangential, (c-a) radial: (b-a)x(c-a) points +y, so a,b,c faces up.
        if (down) idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }
  function segmentsAlong(pts) {
    for (let i = 0; i < pts.length - 1; i++) PW.addSegment(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z);
  }
  /** Box whose local X runs along the direction (ax,az)->(bx,bz). */
  function boxBetween(batch, mat, ax, az, bx, bz, thick, y0, y1) {
    const len = Math.hypot(bx - ax, bz - az);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.atan2(bz - az, bx - ax), 0)),
      new THREE.Vector3(1, 1, 1),
    );
    batch.add(new THREE.BoxGeometry(len, y1 - y0, thick), mat, m);
  }

  // ---- Room local frame --------------------------------------------------------------------
  // Local origin = centre of the room's door on the atrium wall; local +z points outward
  // (deeper into the room), local +x runs along the wall. rotation.y = PI/2 - angle.
  function makeFrame(i) {
    const a = PW.roomAngle(i);
    const o = PW.polar(PW.R_IN, a);
    const phi = Math.PI / 2 - a;
    const c = Math.cos(phi),
      s = Math.sin(phi);
    return {
      angle: a,
      phi,
      origin: o,
      toWorld: (lx, lz) => ({ x: o.x + lx * c + lz * s, z: o.z - lx * s + lz * c }),
      toLocal: (wx, wz) => {
        const dx = wx - o.x,
          dz = wz - o.z;
        return { x: dx * c - dz * s, z: dx * s + dz * c };
      },
    };
  }

  function makeCtx(room, i) {
    const f = makeFrame(i);
    const group = new THREE.Group();
    group.position.set(f.origin.x, 0, f.origin.z);
    group.rotation.y = f.phi;
    PW.scene.add(group);
    const ctx = {
      room,
      index: i,
      color: room.color,
      group,
      batch: new kit.Batch(),
      frame: f,
      stations: [],
      // What belongs to which station, for taps: a room builds one experiment at a time and
      // registers its station last, so everything added since the previous one is its equipment.
      owner: new Map(), // direct child of the group -> station
      ownedBoxes: [], // [box in the room frame, station] for pieces merged into the batch
      claimed: 0,
      claimedBoxes: 0,
      toWorld: f.toWorld,
      toLocal: f.toLocal,
      toWorld3: (lx, ly, lz) => {
        const p = f.toWorld(lx, lz);
        return new THREE.Vector3(p.x, ly, p.z);
      },
      /** Usable half-width of the wedge at local depth lz (1 m wall margin). */
      halfWidth: (lz) => (lz + PW.R_IN) * Math.tan(HALF) - 1,
      collideLine(x0, z0, x1, z1) {
        const a = f.toWorld(x0, z0),
          b = f.toWorld(x1, z1);
        PW.addSegment(a.x, a.z, b.x, b.z);
      },
      collideBox(lx, lz, w, d, ry = 0) {
        const c = Math.cos(ry),
          s = Math.sin(ry);
        const corner = (u, v) => [lx + u * c + v * s, lz - u * s + v * c];
        const p = [corner(-w / 2, -d / 2), corner(w / 2, -d / 2), corner(w / 2, d / 2), corner(-w / 2, d / 2)];
        for (let k = 0; k < 4; k++) ctx.collideLine(p[k][0], p[k][1], p[(k + 1) % 4][0], p[(k + 1) % 4][1]);
      },
      collideCircle(lx, lz, r, n = 10) {
        for (let k = 0; k < n; k++) {
          const a0 = (k / n) * Math.PI * 2,
            a1 = ((k + 1) / n) * Math.PI * 2;
          ctx.collideLine(lx + r * Math.cos(a0), lz + r * Math.sin(a0), lx + r * Math.cos(a1), lz + r * Math.sin(a1));
        }
      },
      /** A sturdy table (batched, with collider + soft shadow). Returns the top surface height. */
      table(lx, lz, w, d, h = 0.9, opts = {}) {
        const topMat = opts.top || kit.mat("#8a6a4a", { rough: 0.5, map: kit.tex.wood() });
        const legMat = opts.legs || kit.mat("#2e343b", { rough: 0.4, metal: 0.5 });
        ctx.batch.box(w, 0.07, d, topMat, lx, h - 0.035, lz);
        const ix = w / 2 - 0.08,
          iz = d / 2 - 0.08;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) ctx.batch.box(0.07, h - 0.07, 0.07, legMat, lx + sx * ix, (h - 0.07) / 2, lz + sz * iz);
        ctx.batch.box(w - 0.16, 0.05, 0.05, legMat, lx, 0.18, lz - iz);
        ctx.batch.box(w - 0.16, 0.05, 0.05, legMat, lx, 0.18, lz + iz);
        const b = kit.blob(w * 1.15, d * 1.25, 0.65);
        b.position.set(lx, 0.012, lz);
        group.add(b);
        if (opts.collide !== false) ctx.collideBox(lx, lz, w + 0.1, d + 0.1);
        return h;
      },
      /**
       * Room dressing: a real model (assets/models.js) sized to `size` metres on `axis`, standing
       * at (lx, lz) turned by ry, with a box collider from its measured footprint. Returns the
       * group, or null (and places nothing) if the asset pack lacks the model.
       */
      decor(id, lx, lz, ry = 0, size = 1, axis = "max", opts = {}) {
        const m = kit.modelSized(id, size, axis);
        if (!m) return null;
        // footprint measured before turning (modelSized centres it on x/z), padded 5 cm a side
        const s = new THREE.Box3().setFromObject(m, true).getSize(new THREE.Vector3());
        m.position.set(lx, opts.y || 0, lz);
        m.rotation.y = ry;
        group.add(m);
        if (opts.collide !== false) ctx.collideBox(lx, lz, s.x + 0.1, s.z + 0.1, ry);
        m.userData.size = s;
        return m;
      },
      /** A standing A-frame chalkboard with chalk writing (the chapter's key ideas). */
      chalkboard(lx, lz, ry, lines) {
        const b = ctx.decor("chalkboard", lx, lz, ry, 1.5, "y");
        if (!b) return null;
        const chalk = kit.textPlane(
          lines.map((l, i) => ({ text: l, size: i === 0 ? 30 : 24, bold: i === 0, color: "rgba(246,244,236,0.92)", align: "center", gap: i === 0 ? 1.45 : 1.3 })),
          0.6,
          0.9,
          { transparent: true, valign: "middle", ppm: 800, pad: 0.03 },
        );
        // the board leans back ~14 deg on its A-frame; the writing sits just in front of it
        chalk.position.set(0, 0.8, 0.21);
        chalk.rotation.x = -0.245;
        b.add(chalk);
        return b;
      },
      /** A sign in the room frame; faces local +z unless ry given. */
      sign(lines, lx, ly, lz, ry = 0, w = 3, h = 1.2, opts = {}) {
        const m = kit.textPlane(lines, w, h, opts);
        m.position.set(lx, ly, lz);
        m.rotation.y = ry;
        group.add(m);
        return m;
      },
      /** Register an interactive station with its standard console. */
      station(def) {
        const st = Object.assign({ room, ctx, done: false }, def);
        const con = kit.console(room.color);
        con.position.set(def.at[0], 0, def.at[1]);
        con.rotation.y = def.face || 0;
        group.add(con);
        for (const o of group.children.slice(ctx.claimed)) ctx.owner.set(o, st);
        for (const b of ctx.batch.boxes.slice(ctx.claimedBoxes)) ctx.ownedBoxes.push([b, st]);
        ctx.claimed = group.children.length;
        ctx.claimedBoxes = ctx.batch.boxes.length;
        ctx.collideBox(def.at[0], def.at[1], 0.8, 0.6, def.face || 0);
        st.console = con;
        const wp = f.toWorld(def.at[0], def.at[1]);
        st.worldPos = new THREE.Vector3(wp.x, 1.0, wp.z);
        const tag = kit.label(def.title, { height: 0.18, bg: "rgba(20,26,34,0.78)", alwaysShow: true });
        tag.position.set(0, 2.05, 0);
        con.add(tag);
        st.tag = tag;
        ctx.stations.push(st);
        PW.stations.push(st);
        PW.stationById[st.id] = st;
        return st;
      },
      /** The room's quest guide (room.quest.giver). */
      giver(def) {
        return addGiver(ctx, def, `giver-r${i + 1}`);
      },
    };
    return ctx;
  }

  /**
   * A quest guide: one of the house's real people standing by the door, registered like a station
   * (E / USE opens their panel and the camera comes in close to them) but with no console and no
   * challenge. `def.at` is [lx, lz] in the frame; they face `def.face` ([lx, lz], default a point
   * just inside the door), turned with the person's own convention: rotation.y = ry faces
   * local (sin ry, cos ry).
   */
  function addGiver(ctx, def, id) {
    const [lx, lz] = def.at;
    const [tx, tz] = def.face || [0, 0.8];
    const ry = Math.atan2(tx - lx, tz - lz);
    const fx = Math.sin(ry),
      fz = Math.cos(ry);
    const person = kit.human(def.who, { height: 1.72, clip: "Idle" }) || kit.person(def.shirt || "#5b8def");
    person.position.set(lx, 0, lz);
    person.rotation.y = ry;
    ctx.group.add(person);
    ctx.collideCircle(lx, lz, 0.34, 10);
    const tag = kit.label(def.name, { height: 0.2, bg: "rgba(20,26,34,0.78)", alwaysShow: true });
    tag.position.set(lx, 2.05, lz);
    ctx.group.add(tag);
    const room = ctx.room || null;
    const st = {
      id,
      kind: "giver",
      room,
      ctx,
      title: `Talk to ${def.name}`,
      chip: def.chip,
      at: [lx, lz],
      person,
      tag,
      console: null,
      // close up and a little to the side, eye level, looking at their face
      view: { pos: [lx + fx * 1.35 + fz * 0.3, 1.6, lz + fz * 1.35 - fx * 0.3], look: [lx, 1.42, lz] },
      build: (panel) => PW.quests.giverPanel(panel, st),
    };
    const wp = ctx.toWorld(lx, lz);
    st.worldPos = new THREE.Vector3(wp.x, 1.2, wp.z);
    ctx.stations.push(st);
    PW.stations.push(st);
    PW.stationById[id] = st;
    // a yellow "!" over their head until you have talked to them
    st.bang = PW.quests.marker(ctx.group, [lx, 2.5, lz], () => (room ? !PW.quests.talked(room) : !PW.quests.state().talked.atrium));
    for (const o of [person, tag, st.bang]) ctx.owner.set(o, st);
    return st;
  }

  // ---- Build ---------------------------------------------------------------------------------
  house.build = () => {
    const scene = PW.scene;
    const batch = new kit.Batch();
    const metresOf = (id, dflt) => (kit.assets.tex[id] && kit.assets.tex[id].metres) || dflt;
    const PT = metresOf("plaster", 3);
    const wallMat = kit.mat("#f6f3ec", { rough: 0.9, map: kit.tex.plaster(), side: THREE.DoubleSide, tint: 0.6 }); // freshly painted plaster
    const trimMat = kit.mat("#6b5a48", { rough: 0.5 });
    const ceilMat = kit.mat("#ffffff", { rough: 0.95, side: THREE.DoubleSide, map: kit.tex.ceiling() });
    const lightMat = kit.basic("#fffaf0");
    // Windows and the skylight look out onto a real park (the panorama is sampled along the view
    // ray, so it behaves like a hole in the wall). Without the asset pack: the old flat sky blue.
    const skyMat = kit.assets.sky
      ? new THREE.MeshBasicMaterial({ envMap: kit.assets.sky, refractionRatio: 1, side: THREE.DoubleSide, toneMapped: false })
      : null;

    // Atrium floor (marble) + skylight dome
    const atriumFloor = new THREE.Mesh(sector(0.001, PW.R_IN, 0, Math.PI * 2, 0, false, metresOf("marble", 8)), kit.mat("#ffffff", { rough: 0.35, map: kit.tex.marble(), tint: 0.85 }));
    atriumFloor.receiveShadow = !PW.settings.low;
    scene.add(atriumFloor);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(PW.R_IN, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      skyMat ? new THREE.MeshBasicMaterial({ envMap: kit.assets.sky, refractionRatio: 1, side: THREE.BackSide, toneMapped: false }) : new THREE.MeshBasicMaterial({ map: kit.tex.sky(), side: THREE.BackSide, toneMapped: false }),
    );
    dome.position.y = PW.WALL_H;
    dome.scale.y = 0.55;
    scene.add(dome);
    // cornice ring at the top of the atrium wall
    const cornice = new THREE.Mesh(new THREE.TorusGeometry(PW.R_IN - 0.15, 0.18, 8, 96), trimMat);
    cornice.rotation.x = Math.PI / 2;
    cornice.position.y = PW.WALL_H;
    scene.add(cornice);

    house.pedestals = [];
    for (let i = 0; i < PW.ROOM_COUNT; i++) {
      const room = PW.rooms[i];
      const a = PW.roomAngle(i);
      const a0 = a - HALF,
        a1 = a + HALF;

      // Inner (atrium) wall with a door gap; lintel above the door.
      const left = arcWall(PW.R_IN, a0, a - DOOR_HALF_ANGLE, 0, PW.WALL_H, PT);
      const right = arcWall(PW.R_IN, a + DOOR_HALF_ANGLE, a1, 0, PW.WALL_H, PT);
      const lintel = arcWall(PW.R_IN, a - DOOR_HALF_ANGLE, a + DOOR_HALF_ANGLE, PW.DOOR_H, PW.WALL_H, PT);
      batch.add(left.geom, wallMat).add(right.geom, wallMat).add(lintel.geom, wallMat);
      segmentsAlong(left.pts);
      segmentsAlong(right.pts);

      // Door frame in the room colour (hides the thin wall edge)
      const doorMat = kit.mat(room.color, { rough: 0.45 });
      for (const side of [-1, 1]) {
        const p = PW.polar(PW.R_IN, a + side * DOOR_HALF_ANGLE);
        const t = { x: -Math.sin(a), z: Math.cos(a) }; // tangent, pointing to increasing angle
        const cx = p.x + t.x * 0.12 * side,
          cz = p.z + t.z * 0.12 * side; // jamb sits just outside the gap, inside the wall
        boxBetween(batch, doorMat, cx - t.x * 0.12, cz - t.z * 0.12, cx + t.x * 0.12, cz + t.z * 0.12, 0.5, 0, PW.DOOR_H + 0.15);
      }
      const pl = PW.polar(PW.R_IN, a - DOOR_HALF_ANGLE - 0.012),
        pr = PW.polar(PW.R_IN, a + DOOR_HALF_ANGLE + 0.012);
      boxBetween(batch, doorMat, pl.x, pl.z, pr.x, pr.z, 0.5, PW.DOOR_H, PW.DOOR_H + 0.22);

      // Radial wall between room i and i+1
      const ra = a1;
      const r0 = PW.polar(PW.R_IN, ra),
        r1 = PW.polar(PW.R_OUT, ra);
      boxBetween(batch, wallMat, r0.x, r0.z, r1.x, r1.z, 0.3, 0, PW.WALL_H);
      const nx = -Math.sin(ra) * 0.15,
        nz = Math.cos(ra) * 0.15;
      PW.addSegment(r0.x + nx, r0.z + nz, r1.x + nx, r1.z + nz);
      PW.addSegment(r0.x - nx, r0.z - nz, r1.x - nx, r1.z - nz);

      // Outer wall + two windows
      const outer = arcWall(PW.R_OUT, a0, a1, 0, PW.WALL_H, PT);
      batch.add(outer.geom, wallMat);
      segmentsAlong(outer.pts);
      const frameMat = kit.mat("#e9e6df", { rough: 0.35, metal: 0.1 });
      for (const off of [-0.22, 0.22]) {
        const wa = a + off * HALF * 2;
        const win = arcWall(PW.R_OUT - 0.03, wa - 0.07, wa + 0.07, 1.4, 3.9);
        batch.add(win.geom, skyMat || kit.basic("#9fc9ea", { side: THREE.DoubleSide }));
        const wl = PW.polar(PW.R_OUT - 0.06, wa - 0.07),
          wr = PW.polar(PW.R_OUT - 0.06, wa + 0.07);
        boxBetween(batch, trimMat, wl.x, wl.z, wr.x, wr.z, 0.2, 1.3, 1.42); // sill
        boxBetween(batch, frameMat, wl.x, wl.z, wr.x, wr.z, 0.1, 3.84, 3.96); // head
        boxBetween(batch, frameMat, wl.x, wl.z, wr.x, wr.z, 0.08, 2.62, 2.68); // transom
        // jambs and a centre mullion: short boxes across the opening's edges and middle
        for (const t of [-1, 0, 1]) {
          const p = PW.polar(PW.R_OUT - 0.07, wa + t * 0.07);
          const tx = -Math.sin(wa) * 0.04,
            tz = Math.cos(wa) * 0.04;
          boxBetween(batch, frameMat, p.x - tx, p.z - tz, p.x + tx, p.z + tz, 0.1, 1.42, 3.84);
        }
      }

      // Floor (wood tinted to the room colour) + ceiling + light strips
      const floorTex = kit.tex.floor();
      const floorMat = floorTex
        ? kit.mat(new THREE.Color("#ffffff").lerp(new THREE.Color(room.color), 0.35).getStyle(), { map: floorTex, tint: 0.62 })
        : kit.mat(new THREE.Color("#ffffff").lerp(new THREE.Color(room.color), 0.18).getStyle(), { rough: 0.55, map: kit.tex.wood() });
      batch.add(sector(PW.R_IN, PW.R_OUT, a0, a1, 0, false, 4), floorMat);
      batch.add(sector(PW.R_IN, PW.R_OUT, a0, a1, PW.WALL_H, true, 1.2), ceilMat); // 60 cm ceiling tiles
      for (const r of [19, 26, 33]) {
        const p = PW.polar(r, a);
        const m = new THREE.Matrix4().compose(new THREE.Vector3(p.x, PW.WALL_H - 0.02, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), new THREE.Vector3(1, 1, 1));
        const lg = new THREE.PlaneGeometry(1.4, 1.4);
        lg.rotateX(Math.PI);
        batch.add(lg, lightMat, m);
      }

      // Door sign (atrium side) and floor lettering pointing into the room
      const signOut = kit.textPlane(
        [
          { text: `ROOM ${i + 1}`, size: 34, bold: true, color: room.color, align: "center", gap: 1.15 },
          { text: room.title, size: 46, bold: true, align: "center" },
        ],
        5.2,
        1.05,
        { bg: "#1b222a", border: room.color },
      );
      // 0.3 m in front of the wall: the curved wall bulges 0.24 m forward at the sign's ends.
      const sp = PW.polar(PW.R_IN - 0.3, a);
      signOut.position.set(sp.x, PW.DOOR_H + 0.95, sp.z);
      signOut.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
      scene.add(signOut);

      const floorTxt = kit.textPlane([{ text: `${i + 1} · ${room.short}`, size: 60, bold: true, color: room.color, align: "center" }], 3.6, 0.7, { transparent: true, valign: "middle" });
      const fp = PW.polar(PW.R_IN - 2.2, a);
      floorTxt.rotation.order = "YXZ";
      floorTxt.rotation.set(-Math.PI / 2, -Math.PI / 2 - a, 0);
      floorTxt.position.set(fp.x, 0.015, fp.z);
      scene.add(floorTxt);

      // Wainscot (lower wall panelling) + a stripe in the room colour, both sides of the house wall
      const wainMat = kit.mat("#7d6a57", { rough: 0.7, map: kit.tex.wood(), side: THREE.DoubleSide });
      const stripeMat = kit.mat(room.color, { rough: 0.5, side: THREE.DoubleSide });
      const atriumWain = kit.mat("#bdb4a6", { rough: 0.45, side: THREE.DoubleSide });
      const WT = metresOf("wood", 3);
      for (const [aa, bb] of [
        [a0, a - DOOR_HALF_ANGLE - 0.02],
        [a + DOOR_HALF_ANGLE + 0.02, a1],
      ]) {
        batch.add(arcWall(PW.R_IN + 0.03, aa, bb, 0, 1.05, WT).geom, wainMat);
        batch.add(arcWall(PW.R_IN + 0.035, aa, bb, 1.05, 1.13).geom, stripeMat);
        batch.add(arcWall(PW.R_IN - 0.03, aa, bb, 0, 1.05).geom, atriumWain);
      }
      batch.add(arcWall(PW.R_OUT - 0.03, a0, a1, 0, 1.05, WT).geom, wainMat);
      batch.add(arcWall(PW.R_OUT - 0.035, a0, a1, 1.05, 1.13).geom, stripeMat);
      boxBetween(batch, wainMat, r0.x, r0.z, r1.x, r1.z, 0.36, 0, 1.05);

      // Trophy pedestal in the atrium, beside its door (not in the walking line)
      const pp = PW.polar(11.8, a + PW.rad(9));
      const ped = new THREE.Group();
      ped.position.set(pp.x, 0, pp.z);
      batch.cyl(0.28, 0.36, 1.1, kit.mat("#e8e2d6", { rough: 0.5 }), pp.x, 0.55, pp.z, 20); // column: static, batched
      const gemMat = kit.matU("#8c949c", { rough: 0.25, metal: 0.3 });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), gemMat);
      gem.position.y = 1.5;
      const tag = kit.label(`Ch ${i + 1}`, { height: 0.22 });
      tag.position.y = 2.05;
      ped.add(gem, tag, kit.blob(1.0, 1.0, 0.7));
      scene.add(ped);
      PW.segments.push(...circleSegs(pp.x, pp.z, 0.4));
      house.pedestals.push({ gem, gemMat, tag, room });

      // Room content
      const ctx = makeCtx(room, i);
      room.ctx = ctx;
      // Room title above the door (room side) + entrance board
      ctx.sign(
        [
          { text: `ROOM ${i + 1} · CHAPTER ${i + 1}`, size: 30, bold: true, color: room.color, align: "center", gap: 1.1 },
          { text: room.title, size: 46, bold: true, align: "center" },
        ],
        0,
        PW.DOOR_H + 0.95,
        0.05,
        0,
        5.2,
        1.05,
        { bg: "#1b222a", border: room.color },
      );
      const bx = 3.1;
      const bz = Math.sqrt(PW.R_IN * PW.R_IN - bx * bx) - PW.R_IN + 0.08;
      ctx.sign(
        [{ text: "In this room", size: 30, bold: true, color: room.color, gap: 1.2 }, ...room.summary.map((t) => ({ text: "• " + t, size: 25, gap: 1.35 }))],
        bx,
        1.75,
        bz,
        Math.atan2(bx, PW.R_IN + bz) * -1,
        2.3,
        1.6,
        { bg: "#222b34", border: room.color, pad: 0.08 },
      );
      ctx.claimed = ctx.group.children.length; // the room's own signs belong to no station
      ctx.claimedBoxes = ctx.batch.boxes.length;
      if (room.build) room.build(ctx);
      if (room.quest && room.quest.giver) ctx.giver(room.quest.giver);
      ctx.batch.build(ctx.group);
      kit.shadows(ctx.group);
    }
    for (const mesh of batch.build(scene)) {
      if (PW.settings.low) continue;
      // Walls, floors and trim take shadows; nothing structural casts except the walls (the
      // ceiling sits between the key light and every room and would shade all of it).
      mesh.receiveShadow = !mesh.material.isMeshBasicMaterial;
      mesh.castShadow = mesh.material === wallMat;
    }

    // Central orb
    const orbBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 0.9, 40), kit.mat("#d9d2c4", { rough: 0.45 }));
    orbBase.position.y = 0.45;
    const orbMat = kit.matU("#8fd3ff", { emissive: "#4fb6ff", emissiveIntensity: 1.2, rough: 0.2 });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.75, 40, 24), orbMat);
    orb.position.y = 2.1;
    const ring = new THREE.Group();
    ring.position.y = 2.1;
    const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 16, 10), new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: "#333333" }), PW.ROOM_COUNT);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < PW.ROOM_COUNT; i++) {
      const p = PW.polar(1.5, PW.roomAngle(i));
      beads.setMatrixAt(i, m4.makeTranslation(p.x, 0, p.z));
      beads.setColorAt(i, new THREE.Color(PW.rooms[i].color));
    }
    ring.add(beads);
    const title = kit.label("PHYSICS HOUSE · MS9820", { height: 0.5 });
    title.position.y = 3.6;
    scene.add(orbBase, orb, ring, title, kit.blob(3.4, 3.4, 0.8));
    PW.segments.push(...circleSegs(0, 0, 1.55));
    house.orb = { orb, ring, orbMat };

    // The atrium guide: a frame that is the world itself (atrium coordinates are world x, z)
    const atr = {
      room: null,
      index: -1,
      group: new THREE.Group(),
      stations: [],
      owner: new Map(),
      ownedBoxes: [],
      toWorld: (x, z) => ({ x, z }),
      toLocal: (x, z) => ({ x, z }),
      toWorld3: (x, y, z) => new THREE.Vector3(x, y, z),
      collideLine: (x0, z0, x1, z1) => PW.addSegment(x0, z0, x1, z1),
    };
    atr.collideCircle = (x, z, r, n = 10) => PW.segments.push(...circleSegs(x, z, r, n));
    scene.add(atr.group);
    PW.atrium = atr;
    if (PW.quests && PW.quests.atriumGuide) addGiver(atr, PW.quests.atriumGuide, "giver-atrium");
    if (PW.quests) PW.quests.init();
    house.refreshPedestals();
  };

  function circleSegs(cx, cz, r, n = 12) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2,
        a1 = ((k + 1) / n) * Math.PI * 2;
      out.push({ ax: cx + r * Math.cos(a0), az: cz + r * Math.sin(a0), bx: cx + r * Math.cos(a1), bz: cz + r * Math.sin(a1) });
    }
    return out;
  }

  house.refreshPedestals = () => {
    for (const p of house.pedestals) {
      const st = p.room.ctx.stations;
      const total = st.filter((s) => s.challenge).length;
      const done = st.filter((s) => s.challenge && PW.progress.isDone(s.id)).length;
      const complete = total > 0 && done === total;
      p.gemMat.color.set(complete ? p.room.color : done > 0 ? "#c9ced3" : "#8c949c");
      p.gemMat.emissive.set(complete ? p.room.color : "#000000");
      p.gemMat.emissiveIntensity = complete ? 1.1 : 0;
      p.tag.userData.set(`Ch ${p.room.index + 1} · ${done}/${total}${complete ? " ★" : ""}`);
      for (const s of st) {
        if (!s.challenge) continue;
        const d = PW.progress.isDone(s.id);
        s.console.userData.glow.color.set(d ? "#35c46a" : s.room.color);
        s.console.userData.glow.emissive.set(d ? "#35c46a" : s.room.color);
      }
    }
  };

  /** Which room contents should be drawn right now (walls block the rest anyway). */
  house.updateVisibility = () => {
    const px = PW.player.x,
      pz = PW.player.z;
    for (const room of PW.rooms) {
      const ctx = room.ctx;
      let vis = PW.zone === room.index;
      if (PW.zone === -1) {
        const d = PW.polar(PW.R_IN, PW.roomAngle(room.index));
        vis = Math.hypot(px - d.x, pz - d.z) < 11;
      }
      if (PW.ui && PW.ui.current && PW.ui.current.room && PW.ui.current.room === room) vis = true;
      ctx.group.visible = vis;
    }
  };

  house.update = (dt) => {
    if (house.orb) {
      house.orb.ring.rotation.y += dt * 0.25;
      house.orb.orbMat.emissiveIntensity = 1.0 + 0.3 * Math.sin(PW.time * 1.7);
      for (const p of house.pedestals) p.gem.rotation.y += dt * 0.8;
    }
    // per-station updates for the active room
    if (PW.zone >= 0) {
      for (const st of PW.rooms[PW.zone].ctx.stations) if (st.update) st.update(dt);
    }
    if (PW.ui && PW.ui.current && PW.ui.current.room && PW.ui.current.room.index !== PW.zone && PW.ui.current.update) PW.ui.current.update(dt);
    house.updateVisibility();
    kit.cullLabels(dt);
  };
})();
