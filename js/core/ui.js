/* Physics House: HUD, experiment panel, map, pause menu, progress, input wiring. */
(function () {
  "use strict";
  const PW = window.PW;
  const ui = (PW.ui = { current: null, started: false, mapOpen: false, touch: false });
  const $ = (s) => document.querySelector(s);
  const h = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  // ---- Progress (per-viewer convenience: localStorage, never required) --------------------------
  const KEY = "pw.v1.progress";
  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch (e) {
      return [];
    }
  };
  const save = (arr) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(arr));
    } catch (e) {
      /* private mode: progress lasts for this visit only */
    }
  };
  PW.progress = {
    done: new Set(load()),
    isDone: (id) => PW.progress.done.has(id),
    total: () => PW.stations.filter((s) => s.challenge).length,
    count: () => PW.stations.filter((s) => s.challenge && PW.progress.done.has(s.id)).length,
    complete(st) {
      if (!st || PW.progress.done.has(st.id)) return false;
      PW.progress.done.add(st.id);
      save([...PW.progress.done]);
      PW.kit.beep("win");
      const room = st.room.ctx.stations.filter((s) => s.challenge);
      const allDone = room.every((s) => PW.progress.done.has(s.id));
      ui.toast(allDone ? `★ Room ${st.room.index + 1} complete! Its trophy in the atrium is now lit.` : `✔ Challenge complete: ${st.title}`, 3500);
      PW.house.refreshPedestals();
      ui.updateScore();
      if (ui.current === st && ui.panel) ui.panel._markDone();
      return true;
    },
    reset() {
      PW.progress.done.clear();
      save([]);
      if (PW.quests) PW.quests.reset();
      PW.house.refreshPedestals();
      ui.updateScore();
    },
  };

  // ---- Toast / HUD -----------------------------------------------------------------------------
  let toastTimer = 0;
  ui.toast = (msg, ms = 2500) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  };
  /** Persistent banner for walking missions (e.g. the stair race). null hides it. */
  ui.mission = (html) => {
    const m = $("#mission");
    if (!html) {
      m.hidden = true;
      return;
    }
    m.hidden = false;
    if (m._last !== html) {
      m.innerHTML = html;
      m._last = html;
    }
  };
  ui.updateScore = () => {
    // the word is dropped on phones (CSS) so the score box leaves room for long room names
    const Q = PW.quests;
    const lv = Q
      ? `<span class="lvN">Lv ${Q.level()}</span><span class="lvBar" aria-hidden="true"><i style="width:${((100 * Q.intoLevel()) / Q.LEVEL_XP).toFixed(1)}%"></i></span><span class="lvXp">${Q.intoLevel()} / ${Q.LEVEL_XP} XP</span>`
      : "";
    $("#score").innerHTML = `${lv}<span class="scStars">★ ${PW.progress.count()} / ${PW.progress.total()}<span class="scWord"> challenges</span></span>`;
  };
  let lastZone = null,
    lastTrack = null;
  /** Room name, plus one line saying what the current quest is. */
  ui.refreshWhere = () => {
    lastZone = PW.zone;
    const r = PW.rooms[PW.zone];
    const track = PW.quests ? PW.quests.trackerText() : "";
    lastTrack = track;
    $("#where").innerHTML = (PW.zone < 0 ? "<b>Atrium</b> · pick a door" : `<b>Room ${r.index + 1}</b> · ${esc(r.title)}`) + (track ? `<span class="track">${esc(track)}</span>` : "");
    $("#where").style.borderColor = PW.zone < 0 ? "#8fd3ff" : r.color;
  };
  function updateHud() {
    if (PW.zone !== lastZone || (PW.quests && PW.quests.trackerText() !== lastTrack)) ui.refreshWhere();
    const prompt = $("#prompt");
    const t = PW.player.target;
    if (!ui.current && t && ui.started && !ui.mapOpen) {
      prompt.innerHTML = `${ui.touch ? `Tap ${t.kind === "giver" ? "them" : "it"} or <b>USE</b>` : "Press <kbd>E</kbd>"} · ${esc(t.title)}${PW.progress.isDone(t.id) ? " ✔" : ""}`;
      prompt.classList.add("show");
      $("#btnUse").classList.add("ready");
    } else {
      prompt.classList.remove("show");
      $("#btnUse").classList.remove("ready");
    }
  }

  // ---- Experiment panel builder ----------------------------------------------------------
  function makePanel(st) {
    const body = $("#pBody");
    body.innerHTML = "";
    const reg = { controls: {}, readouts: {} };
    let challengeBox = null;
    const api = {
      reg,
      /** Plain-language explanation paragraph (HTML allowed, author-controlled). */
      text(html, cls = "") {
        body.appendChild(h("p", "ptext " + cls, html));
      },
      heading(t) {
        body.appendChild(h("h3", "phead", esc(t)));
      },
      slider(o) {
        const wrap = h("div", "ctl");
        const top = h("div", "ctlTop");
        const lab = h("label", "", esc(o.label));
        const val = h("span", "val");
        top.append(lab, val);
        const input = document.createElement("input");
        input.type = "range";
        input.min = o.min;
        input.max = o.max;
        input.step = o.step ?? "any";
        input.value = o.value;
        const fmt = o.fmt || ((v) => `${PW.sf(v, 3)}${o.unit ? " " + o.unit : ""}`);
        const show = () => (val.textContent = fmt(parseFloat(input.value)));
        input.addEventListener("input", () => {
          show();
          o.onInput && o.onInput(parseFloat(input.value));
        });
        show();
        wrap.append(top, input);
        body.appendChild(wrap);
        reg.controls[o.id] = {
          el: input,
          set(v) {
            input.value = v;
            input.dispatchEvent(new Event("input"));
            return parseFloat(input.value);
          },
          get: () => parseFloat(input.value),
        };
        return input;
      },
      /** Segmented buttons (one choice). options: [{value, label}] */
      choice(o) {
        const wrap = h("div", "ctl");
        if (o.label) wrap.appendChild(h("div", "ctlTop", `<label>${esc(o.label)}</label>`));
        const row = h("div", "seg");
        let cur = o.value;
        const btns = o.options.map((opt) => {
          const b = h("button", "segBtn", esc(opt.label));
          b.type = "button";
          b.addEventListener("click", () => select(opt.value, true));
          row.appendChild(b);
          return { b, opt };
        });
        const select = (v, fire) => {
          cur = v;
          btns.forEach(({ b, opt }) => b.classList.toggle("on", opt.value === v));
          if (fire && o.onChange) o.onChange(v);
        };
        select(cur, false);
        wrap.appendChild(row);
        body.appendChild(wrap);
        reg.controls[o.id] = {
          el: row,
          set(v) {
            select(v, true);
            return cur;
          },
          get: () => cur,
        };
      },
      button(o) {
        const b = h("button", "pbtn " + (o.kind || ""), esc(o.label));
        b.type = "button";
        b.addEventListener("click", () => o.onClick && o.onClick());
        (o.row || body).appendChild(b);
        reg.controls[o.id] = { el: b, set: () => (b.click(), true), get: () => null };
        return b;
      },
      row() {
        const r = h("div", "brow");
        body.appendChild(r);
        return r;
      },
      toggle(o) {
        const wrap = h("label", "tog");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = !!o.value;
        input.addEventListener("change", () => o.onChange && o.onChange(input.checked));
        wrap.append(input, h("span", "", esc(o.label)));
        body.appendChild(wrap);
        reg.controls[o.id] = {
          el: input,
          set(v) {
            input.checked = !!v;
            input.dispatchEvent(new Event("change"));
            return input.checked;
          },
          get: () => input.checked,
        };
      },
      /** Numeric answer box for "predict / calculate" games. */
      answer(o) {
        const wrap = h("div", "ctl ans");
        wrap.appendChild(h("div", "ctlTop", `<label>${esc(o.label)}</label>`));
        const row = h("div", "ansRow");
        const input = document.createElement("input");
        input.type = "number";
        input.step = "any";
        input.inputMode = "decimal";
        input.placeholder = o.placeholder || "your answer";
        const unit = h("span", "unit", esc(o.unit || ""));
        const b = h("button", "pbtn", "Check");
        b.type = "button";
        const fb = h("div", "fb");
        const check = () => {
          const v = parseFloat(input.value);
          const r = o.onCheck(v);
          fb.textContent = r.msg;
          fb.className = "fb " + (r.ok ? "ok" : "no");
        };
        b.addEventListener("click", check);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") check();
          e.stopPropagation();
        });
        row.append(input, unit, b);
        wrap.append(row, fb);
        body.appendChild(wrap);
        reg.controls[o.id] = {
          el: input,
          set(v) {
            input.value = v;
            check();
            return fb.textContent;
          },
          get: () => fb.textContent,
        };
      },
      /** Live numbers. rows: [{id, label}] */
      readouts(rows, title = "Live numbers") {
        const box = h("div", "ro");
        box.appendChild(h("div", "roTitle", esc(title)));
        for (const r of rows) {
          const line = h("div", "roLine");
          const lab = h("span", "roLab", esc(r.label));
          const v = h("span", "roVal", "—");
          line.append(lab, v);
          box.appendChild(line);
          reg.readouts[r.id] = { el: v, last: null };
        }
        body.appendChild(box);
      },
      /** Update a readout (HTML allowed; only written when it changes, so inputs keep focus). */
      set(id, html) {
        const r = reg.readouts[id];
        if (!r || r.last === html) return;
        r.last = html;
        r.el.innerHTML = html;
      },
      challenge(text) {
        challengeBox = h("div", "chal");
        challengeBox.innerHTML = `<div class="chalTop">★ Challenge</div><div class="chalText">${text}</div><div class="chalStatus"></div>`;
        body.appendChild(challengeBox);
        api._markDone(false);
      },
      status(msg, kind = "") {
        if (!challengeBox) return;
        const s = challengeBox.querySelector(".chalStatus");
        if (PW.progress.isDone(st.id) && !kind) return;
        s.textContent = msg;
        s.className = "chalStatus " + kind;
      },
      _markDone(force) {
        if (!challengeBox) return;
        const done = PW.progress.isDone(st.id);
        challengeBox.classList.toggle("done", done);
        if (done || force === false) {
          const s = challengeBox.querySelector(".chalStatus");
          s.textContent = done ? "✔ Completed. Keep experimenting!" : "Not done yet";
          s.className = "chalStatus" + (done ? " ok" : "");
        }
      },
      win() {
        const first = PW.progress.complete(st);
        if (PW.quests) PW.quests.onWin(st);
        return first;
      },
      /**
       * Report one failed try at this station's challenge (for the quest's Mastery medal).
       * `token` is the object describing that try, e.g. the run's result: stations re-check their
       * state every 0.1 s, and the same token is counted once.
       */
      miss(token) {
        return PW.quests ? PW.quests.miss(st, token) : false;
      },
      /** An empty box at the end of the panel, for markup the caller owns. */
      box(cls = "") {
        const e = h("div", cls);
        body.appendChild(e);
        return e;
      },
    };
    return api;
  }

  ui.openStation = (st) => {
    if (!st) return;
    if (ui.current) ui.closeStation(true);
    ui.current = st;
    if (st.tag) st.tag.visible = false; // the camera flies in right past it
    if (st.console) st.console.visible = false; // views sit just behind the console, which would hide the experiment (worst on portrait phones)
    if (document.pointerLockElement) document.exitPointerLock();
    PW.player.focus(st);
    // Never the station's syllabus topic number ("3.11"): the notes number
    // chapters, not sections, so it names nothing a student can look up. Room
    // N is Chapter N.
    $("#pChip").textContent = st.room ? `Room ${st.room.index + 1} · Chapter ${st.room.index + 1}: ${st.room.short}` : st.chip || "Atrium";
    $("#pChip").style.background = st.room ? st.room.color : "#4fb6ff";
    $("#pTitle").textContent = st.title;
    const panel = makePanel(st);
    ui.panel = panel;
    if (st.intro) panel.text(st.intro, "intro");
    if (st.build) st.build(panel);
    if (st.challenge) panel.challenge(st.challenge);
    if (PW.quests && st.challenge) PW.quests.decorate(panel, st);
    const foot = h("div", "pfoot");
    let footHtml = "";
    if (st.notes) footHtml += `<div>📘 From your notes: ${esc(st.notes)}</div>`;
    // Opened as a file, the applets are the sibling folder; served from a website (GitHub Pages), they are the
    // published Physics in Motion site.
    const appletBase = location.protocol === "file:" ? "../Physics%20in%20Motion/" : "https://desmondloy-sp.github.io/physics-in-motion/";
    if (st.applet) footHtml += `<div><a href="${appletBase}${encodeURIComponent(st.applet)}" target="_blank" rel="noopener">Open the 2D version of this experiment ↗</a></div>`;
    footHtml += `<div class="hint">${ui.touch ? "Drag to look around · pinch to zoom" : "Drag to look around · scroll to zoom"} · ${ui.touch ? "✕" : "Esc"} to go back</div>`;
    foot.innerHTML = footHtml;
    $("#pBody").appendChild(foot);
    if (st.onOpen) st.onOpen(panel);
    if (st.refresh) st.refresh(panel);
    if (PW.quests) PW.quests.tick(st); // the room's Explorer task, if it lives here
    $("#panel").hidden = false;
    // start at the top (after showing: a hidden panel ignores scrollTop); the panel kept the last
    // station's scroll, which hid a "predict first" question at the top
    $("#pBody").scrollTop = 0;
    document.body.classList.add("focus");
    ui.frameAroundPanel();
    PW.kit.beep("click");
  };
  /** Shift the projection centre into the part of the screen the panel does not cover. */
  ui.frameAroundPanel = () => {
    const cam = PW.camera;
    if (!ui.current) {
      if (cam) cam.clearViewOffset(); // no camera yet: the screen changed size while loading
      return;
    }
    const W = window.innerWidth,
      H = window.innerHeight;
    const r = $("#panel").getBoundingClientRect();
    const sheet = r.top > H * 0.3; // phones: bottom sheet
    if (sheet) cam.setViewOffset(W, H, 0, (H - r.top) / 2, W, H);
    else cam.setViewOffset(W, H, (W - r.left) / 2, 0, W, H);
  };
  window.addEventListener("resize", () => ui.frameAroundPanel());
  ui.closeStation = (switching) => {
    const st = ui.current;
    if (!st) return;
    if (st.onClose) st.onClose();
    if (st.tag) st.tag.visible = true;
    if (st.console) st.console.visible = true;
    ui.current = null;
    ui.panel = null;
    $("#panel").hidden = true;
    document.body.classList.remove("focus");
    PW.camera.clearViewOffset();
    if (!switching) {
      PW.player.unfocus();
      requestLock();
    }
  };
  ui.setControl = (id, v) => {
    const c = ui.panel && ui.panel.reg.controls[id];
    if (!c) throw new Error(`no control '${id}' in open station`);
    const r = c.set(v);
    if (ui.current && ui.current.refresh) ui.current.refresh(ui.panel); // readouts reflect the change at once
    if (ui.current && PW.quests) PW.quests.tick(ui.current);
    return r;
  };
  ui.clickControl = (id) => ui.setControl(id);
  ui.readReadout = (id) => {
    const r = ui.panel && ui.panel.reg.readouts[id];
    if (!r) throw new Error(`no readout '${id}' in open station`);
    return r.el.textContent;
  };

  // ---- Map ---------------------------------------------------------------------------------
  function drawMap() {
    const c = $("#mapCanvas");
    const size = Math.min(window.innerWidth, window.innerHeight) * 0.86;
    const dpr = window.devicePixelRatio || 1;
    c.width = size * dpr;
    c.height = size * dpr;
    c.style.width = c.style.height = size + "px";
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = size / 2 / (PW.R_OUT + 1.5);
    const cx = size / 2,
      cy = size / 2;
    g.clearRect(0, 0, size, size);
    for (const room of PW.rooms) {
      const a = PW.roomAngle(room.index);
      const a0 = a - PW.ROOM_SPAN / 2,
        a1 = a + PW.ROOM_SPAN / 2;
      g.beginPath();
      g.arc(cx, cy, PW.R_OUT * k, a0, a1);
      g.arc(cx, cy, PW.R_IN * k, a1, a0, true);
      g.closePath();
      g.fillStyle = room.color + (PW.zone === room.index ? "ee" : "99");
      g.fill();
      g.strokeStyle = "#0e141a";
      g.lineWidth = 3;
      g.stroke();
      const st = room.ctx.stations.filter((s) => s.challenge);
      const done = st.filter((s) => PW.progress.isDone(s.id)).length;
      const p = PW.polar(((PW.R_IN + PW.R_OUT) / 2) * k, a);
      g.fillStyle = "#0e141a";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `800 ${Math.max(13, size * 0.034)}px Segoe UI, system-ui, sans-serif`;
      g.fillText(String(room.index + 1), cx + p.x, cy + p.z - size * 0.028);
      g.font = `700 ${Math.max(10, size * 0.021)}px Segoe UI, system-ui, sans-serif`;
      g.fillText(room.short, cx + p.x, cy + p.z + size * 0.004);
      g.font = `600 ${Math.max(10, size * 0.019)}px Segoe UI, system-ui, sans-serif`;
      g.fillText(`★ ${done}/${st.length}`, cx + p.x, cy + p.z + size * 0.034);
      if (PW.quests && room.quest && !PW.quests.talked(room)) {
        // a guide you have not met yet: the same yellow "!" that floats over them in the house
        const q = PW.polar(((PW.R_IN + PW.R_OUT) / 2) * k + size * 0.07, a);
        const r = Math.max(9, size * 0.022);
        g.fillStyle = "#ffd166";
        g.beginPath();
        g.arc(cx + q.x, cy + q.z, r, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#1b1300";
        g.font = `900 ${r * 1.4}px Segoe UI, system-ui, sans-serif`;
        g.fillText("!", cx + q.x, cy + q.z + 1);
      }
    }
    g.beginPath();
    g.arc(cx, cy, PW.R_IN * k - 1.5, 0, Math.PI * 2);
    g.fillStyle = PW.zone < 0 ? "#e9f5ff" : "#cfe3f2";
    g.fill();
    g.fillStyle = "#0e141a";
    g.font = `800 ${Math.max(12, size * 0.03)}px Segoe UI, system-ui, sans-serif`;
    g.fillText("ATRIUM", cx, cy);
    // player
    const P = PW.player;
    const px = cx + P.x * k,
      pz = cy + P.z * k;
    g.fillStyle = "#ff3355";
    g.beginPath();
    g.arc(px, pz, 7, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#ff3355";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(px, pz);
    g.lineTo(px - Math.sin(P.yaw) * 18, pz - Math.cos(P.yaw) * 18);
    g.stroke();
    c._k = k;
    c._size = size;
  }
  ui.openMap = () => {
    if (ui.current) ui.closeStation();
    ui.mapOpen = true;
    if (document.pointerLockElement) document.exitPointerLock();
    $("#pause").hidden = true;
    $("#map").hidden = false;
    drawMap();
  };
  ui.closeMap = (lock = true) => {
    ui.mapOpen = false;
    $("#map").hidden = true;
    if (lock) requestLock();
  };
  function mapClick(e) {
    const c = $("#mapCanvas");
    const r = c.getBoundingClientRect();
    const k = c._k;
    const wx = (e.clientX - r.left - c._size / 2) / k;
    const wz = (e.clientY - r.top - c._size / 2) / k;
    if (Math.hypot(wx, wz) > PW.R_OUT) return;
    const zone = PW.zoneAt(wx, wz);
    PW.player.teleport(zone, 2.2, 0);
    ui.closeMap(true);
  }

  // ---- Pointer lock / pause ------------------------------------------------------------------
  function requestLock() {
    if (ui.touch || !ui.started || ui.current || ui.mapOpen) return;
    const c = $("#world");
    try {
      const p = c.requestPointerLock();
      if (p && p.catch) p.catch(() => showPause());
    } catch (e) {
      showPause();
    }
  }
  ui.requestLock = requestLock;
  function showPause() {
    if (!ui.started || ui.current || ui.mapOpen) return;
    $("#pause").hidden = false;
  }
  function hidePause() {
    $("#pause").hidden = true;
  }

  // ---- Init / events -------------------------------------------------------------------------
  ui.init = () => {
    ui.touch = document.body.classList.contains("touch"); // set at the top of index.html, before loading
    const canvas = $("#world");

    $("#btnStart").addEventListener("click", () => {
      $("#start").hidden = true;
      ui.started = true;
      PW.kit.audio();
      document.body.classList.add("playing");
      requestLock();
      ui.toast(ui.touch ? "Left thumb: walk · right side: look · tap a person or an experiment to use it" : "WASD to walk · mouse to look · E at a glowing console · M for the map", 5000);
    });
    $("#lowToggle").checked = PW.settings.low;
    $("#lowToggle").addEventListener("change", (e) => {
      try {
        localStorage.setItem("pw.v1.low", e.target.checked ? "1" : "0");
      } catch (err) {
        /* ignore */
      }
      location.reload();
    });
    $("#btnResume").addEventListener("click", () => {
      hidePause();
      requestLock();
    });
    $("#btnPauseMap").addEventListener("click", () => ui.openMap());
    $("#btnReset").addEventListener("click", () => {
      if (confirm("Reset all challenge progress?")) PW.progress.reset();
    });
    $("#btnMenu").addEventListener("click", () => {
      if (ui.current) ui.closeStation();
      if (document.pointerLockElement) document.exitPointerLock();
      $("#pause").hidden = false;
    });
    $("#pClose").addEventListener("click", () => ui.closeStation());
    $("#mapClose").addEventListener("click", () => ui.closeMap(true));
    $("#mapCanvas").addEventListener("click", mapClick);
    $("#btnMap").addEventListener("click", () => (ui.mapOpen ? ui.closeMap(false) : ui.openMap()));
    $("#btnUse").addEventListener("click", () => {
      if (ui.current) ui.closeStation();
      else if (PW.player.target) ui.openStation(PW.player.target);
    });

    document.addEventListener("pointerlockchange", () => {
      if (document.pointerLockElement === canvas) hidePause();
      else if (ui.started && !ui.current && !ui.mapOpen) showPause();
    });

    window.addEventListener("keydown", (e) => {
      if (!ui.started) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") && e.code !== "Escape") return;
      if (e.code === "KeyE") {
        if (ui.current) ui.closeStation();
        else if (PW.player.target) ui.openStation(PW.player.target);
      } else if (e.code === "Escape") {
        if (ui.mapOpen) ui.closeMap(false);
        else if (ui.current) ui.closeStation();
        else if (document.pointerLockElement) document.exitPointerLock();
      } else if (e.code === "KeyM") {
        ui.mapOpen ? ui.closeMap(true) : ui.openMap();
      }
    });

    // Mouse: look when locked; orbit/pick/drag when focused on a station
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let drag = null;
    const toNdc = (e) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, PW.camera);
    };
    const pickTarget = (e) => {
      const st = ui.current;
      if (!st || !st.pickables || !st.pickables.length) return null;
      toNdc(e);
      const hit = ray.intersectObjects(st.pickables, true)[0];
      if (!hit) return null;
      let o = hit.object;
      while (o && !st.pickables.includes(o)) o = o.parent;
      return { obj: o, point: hit.point };
    };
    /**
     * Touch, while walking: the station or guide under a finger, or null. Only the room you are in
     * counts, and the first thing the ray meets decides, so nothing opens through something else.
     */
    const tapRay = new THREE.Raycaster();
    tapRay.params.Line.threshold = 0.04;
    tapRay.params.Points.threshold = 0.04;
    const local = new THREE.Vector3();
    const shown = (o) => {
      for (; o; o = o.parent) if (!o.visible) return false;
      return true;
    };
    const stationAt = (ctx, x, y) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      tapRay.setFromCamera(ndc, PW.camera);
      const hit = tapRay.intersectObject(ctx.group, true).find((i) => shown(i.object)); // a raycaster also hits hidden things
      if (!hit) return null;
      let o = hit.object;
      while (o.parent && o.parent !== ctx.group) o = o.parent;
      if (ctx.owner.has(o)) return ctx.owner.get(o);
      // tables and tracks are merged into one mesh per material: find the piece by its box
      ctx.group.worldToLocal(local.copy(hit.point));
      let best = null,
        bestD = 0.02;
      for (const [box, st] of ctx.ownedBoxes) {
        const d = box.distanceToPoint(local);
        if (d < bestD) {
          best = st;
          bestD = d;
        }
      }
      return best;
    };
    /** A fingertip is wider than a rod or a wire: if the exact point is empty, look just around it, then a little wider. */
    const FINGER = [18, 36];
    ui.tapTarget = (x, y) => {
      const ctx = PW.zone < 0 ? PW.atrium : PW.rooms[PW.zone].ctx;
      if (!ctx) return null;
      let st = stationAt(ctx, x, y);
      for (const r of FINGER) for (let k = 0; k < 8 && !st; k++) st = stationAt(ctx, x + r * Math.cos((k * Math.PI) / 4), y + r * Math.sin((k * Math.PI) / 4));
      return st;
    };
    let justOpened = false;
    /** A finger was lifted from the picture. True if it was a tap that opened something. */
    const openTapped = (t, e) => {
      if (!ui.touch || !t || t.dragged || !t.alone || performance.now() - t.at > 500) return false;
      if (!ui.started || ui.current || ui.mapOpen || !$("#mission").hidden) return false; // a timed run is not the time to open a panel
      const st = ui.tapTarget(e.clientX, e.clientY);
      if (st) ui.openStation(st);
      return !!st;
    };
    // Opened on finger-up, because browsers drop the click when a thumb rolls a few pixels. The same tap's
    // click would then land on the panel that has just appeared under it, so cancel it.
    canvas.addEventListener(
      "touchend",
      (e) => {
        if (justOpened && e.cancelable) e.preventDefault();
        justOpened = false;
      },
      { passive: false },
    );
    canvas.addEventListener("click", () => {
      if (ui.started && !ui.current && !ui.mapOpen && !ui.touch && !document.pointerLockElement) requestLock();
    });
    window.addEventListener("mousemove", (e) => {
      if (document.pointerLockElement === canvas && PW.player.mode === "walk") PW.player.look(e.movementX * 0.0022, e.movementY * 0.0022);
    });

    // Pointer events for focus-mode orbit/drag and touch look
    const touches = new Map();
    let pinch = 0;
    canvas.addEventListener("pointerdown", (e) => {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false, at: performance.now(), alone: true });
      if (touches.size > 1) for (const t of touches.values()) t.alone = false;
      if (ui.current) {
        const st = ui.current;
        const hit = pickTarget(e);
        if (hit && st.onDragStart && st.onDragStart(hit.obj, hit.point) !== false) {
          drag = { st, obj: hit.obj, plane: st.dragPlane ? st.dragPlane(hit.obj) : null };
          canvas.setPointerCapture(e.pointerId);
        }
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      const t = touches.get(e.pointerId);
      if (!t) return;
      const dx = e.clientX - t.x,
        dy = e.clientY - t.y;
      t.x = e.clientX;
      t.y = e.clientY;
      const away = Math.hypot(e.clientX - t.x0, e.clientY - t.y0);
      if (away > 6) t.moved = true;
      if (away > 12) t.dragged = true; // a fingertip rolls a few pixels even on a clean tap
      if (drag) {
        toNdc(e);
        const p = new THREE.Vector3();
        if (drag.plane && ray.ray.intersectPlane(drag.plane, p)) drag.st.onDrag(drag.obj, p);
        return;
      }
      if (touches.size === 2) {
        const [a, b] = [...touches.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) PW.player.zoom(pinch / d);
        pinch = d;
        return;
      }
      if (PW.player.mode === "focus") PW.player.orbit(dx * 0.006, dy * 0.006);
      else if (e.pointerType === "touch") PW.player.look(dx * 0.005, dy * 0.005);
    });
    const up = (e) => {
      const t = touches.get(e.pointerId);
      touches.delete(e.pointerId);
      if (touches.size < 2) pinch = 0;
      if (drag) {
        if (drag.st.onDragEnd) drag.st.onDragEnd(drag.obj);
        drag = null;
        return;
      }
      if (e.type === "pointerup" && openTapped(t, e)) {
        justOpened = true;
        return;
      }
      if (t && !t.moved && ui.current && ui.current.onPick) {
        const hit = pickTarget(e);
        if (hit) ui.current.onPick(hit.obj, hit.point);
      }
    };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (PW.player.mode === "focus") {
          e.preventDefault();
          PW.player.zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1);
        }
      },
      { passive: false },
    );

    // Touch joystick
    const joy = $("#joy"),
      knob = $("#joyKnob");
    let joyId = null,
      jx0 = 0,
      jy0 = 0;
    joy.addEventListener("pointerdown", (e) => {
      joyId = e.pointerId;
      const r = joy.getBoundingClientRect();
      jx0 = r.left + r.width / 2;
      jy0 = r.top + r.height / 2;
      joy.setPointerCapture(e.pointerId);
      moveJoy(e);
    });
    const moveJoy = (e) => {
      if (e.pointerId !== joyId) return;
      let dx = e.clientX - jx0,
        dy = e.clientY - jy0;
      const R = 48;
      const d = Math.hypot(dx, dy);
      if (d > R) {
        dx *= R / d;
        dy *= R / d;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      PW.player.joy.x = dx / R;
      PW.player.joy.y = dy / R;
    };
    joy.addEventListener("pointermove", moveJoy);
    const endJoy = (e) => {
      if (e.pointerId !== joyId) return;
      joyId = null;
      knob.style.transform = "";
      PW.player.joy.x = PW.player.joy.y = 0;
    };
    joy.addEventListener("pointerup", endJoy);
    joy.addEventListener("pointercancel", endJoy);

    ui.updateScore();
    let acc = 0;
    PW.onFrame((dt) => {
      PW.player.update(dt);
      updateHud();
      acc += dt;
      if (ui.current && ui.current.refresh && acc >= 0.1) {
        acc = 0;
        ui.current.refresh(ui.panel);
        if (PW.quests) PW.quests.tick(ui.current);
      }
      if (ui.mapOpen) drawMap();
    });
  };
})();
