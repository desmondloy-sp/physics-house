/* Physics House: first-person player (keyboard/mouse + touch), collision, station camera. */
(function () {
  "use strict";
  const PW = window.PW;
  const V3 = THREE.Vector3;

  const P = (PW.player = {
    x: 0,
    z: 0,
    y: 0,
    yaw: -Math.PI / 2, // facing +x (towards Room 1)
    pitch: -0.05,
    vx: 0,
    vz: 0,
    bob: 0,
    keys: new Set(),
    simKeys: new Set(),
    joy: { x: 0, y: 0 },
    enabled: true,
    target: null,
    mode: "walk", // walk | focus
  });

  const SPEED = 4.2,
    SPRINT = 6.8,
    ACCEL = 14;

  // ---- Input ------------------------------------------------------------------------------
  const KEYMAP = { KeyW: "f", ArrowUp: "f", KeyS: "b", ArrowDown: "b", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r", ShiftLeft: "run", ShiftRight: "run" };
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
    const k = KEYMAP[e.code];
    if (k) {
      P.keys.add(k);
      if (e.code.startsWith("Arrow")) e.preventDefault();
    }
  });
  window.addEventListener("keyup", (e) => {
    const k = KEYMAP[e.code];
    if (k) P.keys.delete(k);
  });
  window.addEventListener("blur", () => P.keys.clear());
  P.simulateKeys = (list) => {
    P.simKeys = new Set(list);
  };

  P.look = (dx, dy) => {
    P.yaw -= dx;
    P.pitch = PW.clamp(P.pitch - dy, -1.35, 1.35);
  };

  // ---- Collision ---------------------------------------------------------------------------
  function pushOut(r) {
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (const s of PW.segments) {
        const ex = s.bx - s.ax,
          ez = s.bz - s.az;
        const L2 = ex * ex + ez * ez || 1e-9;
        let t = ((P.x - s.ax) * ex + (P.z - s.az) * ez) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const cx = s.ax + ex * t,
          cz = s.az + ez * t;
        let dx = P.x - cx,
          dz = P.z - cz;
        const d = Math.hypot(dx, dz);
        if (d < r) {
          if (d < 1e-6) {
            dx = -ez;
            dz = ex;
          }
          const n = Math.hypot(dx, dz) || 1;
          P.x = cx + (dx / n) * r;
          P.z = cz + (dz / n) * r;
          moved = true;
        }
      }
      if (!moved) break;
    }
  }

  function floorAt(x, z) {
    const zone = PW.zoneAt(x, z);
    if (zone < 0) return 0;
    const room = PW.rooms[zone];
    if (!room || !room.floorHeight) return 0;
    const l = room.ctx.toLocal(x, z);
    return room.floorHeight(l.x, l.z) || 0;
  }
  PW.floorAt = floorAt;

  // ---- Update ---------------------------------------------------------------------------------
  P.update = (dt) => {
    if (P.mode === "focus") {
      updateFocus(dt);
      return;
    }
    const k = (n) => P.keys.has(n) || P.simKeys.has(n);
    let fx = (k("f") ? 1 : 0) - (k("b") ? 1 : 0) + -P.joy.y;
    let sx = (k("r") ? 1 : 0) - (k("l") ? 1 : 0) + P.joy.x;
    const mag = Math.hypot(fx, sx);
    if (mag > 1) {
      fx /= mag;
      sx /= mag;
    }
    if (!P.enabled) fx = sx = 0;
    // touch: pushing the joystick to its rim means run
    P.running = k("run") || Math.hypot(P.joy.x, P.joy.y) > 0.92;
    let speed = P.running ? SPRINT : SPEED;
    const zoneNow = PW.zoneAt(P.x, P.z);
    if (zoneNow >= 0 && PW.rooms[zoneNow].speedScale) {
      const l = PW.rooms[zoneNow].ctx.toLocal(P.x, P.z);
      speed *= PW.rooms[zoneNow].speedScale(l.x, l.z);
    }
    const sin = Math.sin(P.yaw),
      cos = Math.cos(P.yaw);
    // forward = (-sin, -cos), right = (cos, -sin)
    const tvx = (-sin * fx + cos * sx) * speed;
    const tvz = (-cos * fx - sin * sx) * speed;
    const a = Math.min(1, ACCEL * dt);
    P.vx += (tvx - P.vx) * a;
    P.vz += (tvz - P.vz) * a;

    // move in small substeps so thin walls can't be tunnelled through
    const dist = Math.hypot(P.vx, P.vz) * dt;
    const n = Math.max(1, Math.ceil(dist / 0.1));
    for (let i = 0; i < n; i++) {
      P.x += (P.vx * dt) / n;
      P.z += (P.vz * dt) / n;
      pushOut(PW.PLAYER_R);
    }
    const fy = floorAt(P.x, P.z);
    P.y += (fy - P.y) * Math.min(1, dt * 14);
    const sp = Math.hypot(P.vx, P.vz);
    P.bob += sp * dt * 2.2;
    PW.zone = PW.zoneAt(P.x, P.z);
    applyCamera(sp);
    findTarget();
  };

  function applyCamera(sp) {
    const cam = PW.camera;
    const bobAmt = Math.min(1, sp / SPEED) * 0.035;
    cam.position.set(P.x, P.y + PW.EYE + Math.sin(P.bob * 2) * bobAmt, P.z);
    cam.rotation.set(P.pitch, P.yaw, 0);
  }

  function findTarget() {
    let best = null,
      bestD = 3.4;
    const fwd = new V3(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
    const zone = PW.zone;
    const list = zone < 0 ? (PW.atrium ? PW.atrium.stations : []) : PW.rooms[zone].ctx.stations;
    for (const st of list) {
      const dx = st.worldPos.x - P.x,
        dz = st.worldPos.z - P.z;
      const d = Math.hypot(dx, dz);
      if (d > bestD) continue;
      const cosA = (dx * fwd.x + dz * fwd.z) / (d || 1);
      if (cosA < 0.6 && d > 1.2) continue;
      best = st;
      bestD = d;
    }
    P.target = best;
  }

  P.teleport = (zone, lz = 3, lx = 0) => {
    if (zone < 0) {
      P.x = 0;
      P.z = -6;
      P.yaw = Math.PI; // look at the orb
    } else {
      const ctx = PW.rooms[zone].ctx;
      const w = ctx.toWorld(lx, lz);
      P.x = w.x;
      P.z = w.z;
      // face outward (into the room): local +z direction in world = (cos a, sin a)
      const a = PW.roomAngle(zone);
      P.yaw = Math.atan2(-Math.cos(a), -Math.sin(a));
    }
    P.pitch = -0.08;
    P.vx = P.vz = 0;
    P.y = floorAt(P.x, P.z);
    PW.zone = PW.zoneAt(P.x, P.z);
    applyCamera(0);
  };

  // ---- Station ("focus") camera: fly in, then orbit around the station's target ---------------
  const F = { t: 1, from: new V3(), fromQ: new THREE.Quaternion(), target: new V3(), radius: 4, theta: 0, phi: 1.2, minR: 1.5, maxR: 14 };
  P.focus = (st) => {
    const ctx = st.ctx;
    const v = st.view || { pos: [st.at[0], 2.6, st.at[1] - 3.5], look: [st.at[0], 1.2, st.at[1] + 2] };
    const pos = ctx.toWorld3(v.pos[0], v.pos[1], v.pos[2]);
    const look = ctx.toWorld3(v.look[0], v.look[1], v.look[2]);
    F.target.copy(look);
    const off = pos.clone().sub(look);
    F.radius = off.length();
    // Views are framed for a landscape screen. On a portrait phone, widen the field of view and
    // back off only slightly (backing off a lot lets other props get between camera and station).
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 1.2) {
      PW.camera.fov = 92;
      PW.camera.updateProjectionMatrix();
      const authored = F.radius;
      F.radius *= Math.min(1.35, 1.2 / aspect);
      // ...but never back off through the room's own walls (a view near the door ended up in the
      // atrium, looking at the back of the door sign). Shrink toward the authored distance until
      // the camera sits at least 0.4 m inside the room.
      const dir = off.clone().normalize();
      const inside = (r) => {
        const p = look.clone().addScaledVector(dir, r);
        for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) {
          const x = p.x + dx,
            z = p.z + dz,
            d = Math.hypot(x, z);
          if (d < PW.R_IN || d > PW.R_OUT || PW.zoneAt(x, z) !== ctx.index) return false;
        }
        return true;
      };
      if (!inside(F.radius)) {
        let lo = authored,
          hi = F.radius;
        for (let i = 0; i < 16; i++) {
          const mid = (lo + hi) / 2;
          if (inside(mid)) lo = mid;
          else hi = mid;
        }
        F.radius = lo;
      }
    }
    F.maxR = Math.max(F.radius * 1.8, 6);
    F.minR = Math.min(F.radius * 0.5, 2.5);
    F.theta = Math.atan2(off.x, off.z);
    F.phi = Math.acos(PW.clamp(off.y / F.radius, -1, 1));
    F.from.copy(PW.camera.position);
    F.fromQ.copy(PW.camera.quaternion);
    F.t = PW.settings.instant ? 1 : 0;
    P.mode = "focus";
    updateFocus(0);
  };
  P.unfocus = () => {
    P.mode = "walk";
    if (PW.camera.fov !== 70) {
      PW.camera.fov = 70;
      PW.camera.updateProjectionMatrix();
    }
    applyCamera(0);
  };
  P.orbit = (dx, dy) => {
    F.theta -= dx;
    F.phi = PW.clamp(F.phi - dy, 0.25, 1.62);
  };
  P.zoom = (k) => {
    F.radius = PW.clamp(F.radius * k, F.minR, F.maxR);
  };
  function updateFocus(dt) {
    const cam = PW.camera;
    const s = Math.sin(F.phi);
    const pos = new V3(F.target.x + F.radius * s * Math.sin(F.theta), F.target.y + F.radius * Math.cos(F.phi), F.target.z + F.radius * s * Math.cos(F.theta));
    const m = new THREE.Matrix4().lookAt(pos, F.target, new V3(0, 1, 0));
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    if (F.t < 1) {
      F.t = Math.min(1, F.t + dt / 0.75);
      const e = F.t * F.t * (3 - 2 * F.t);
      cam.position.lerpVectors(F.from, pos, e);
      cam.quaternion.slerpQuaternions(F.fromQ, q, e);
    } else {
      cam.position.copy(pos);
      cam.quaternion.copy(q);
    }
  }
  P.focusState = F;
})();
