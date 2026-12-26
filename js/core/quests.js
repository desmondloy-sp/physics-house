/* Physics House: quests, experience points and levels.
 *
 * The game layer (talk to a guide, take a quest, earn XP, level up, three medals per quest) follows
 * the structure of a colleague's campus quest game. All physics content is this house's own: every
 * quest is one of a room's hands-on challenges plus a question keyed from the MS9820 notes (the
 * chapter's tutorial answer key, checked against the corrected worked solutions).
 *
 * Medals per quest (one quest = one station):
 *   Complete  the hands-on challenge is done and the quest question is answered (or its worked
 *             answer has been shown)
 *   Mastery   both were solved within 3 tries in all (a try = a failed run or a wrong answer)
 *   Explorer  the room's optional extra challenge (one per room, at one of its stations). It
 *             unlocks when every quest in the room is complete; the guide then offers it, a ★
 *             floats over its station, and the station's panel shows the task. The station's own
 *             state is checked on every refresh, and it pays once.
 * XP is given once per medal; replays earn nothing.
 *
 * A room's explorer: room.quest.explorer = { station, title, task (HTML), hint (HTML),
 *   done (HTML: the worked reason, shown once earned), check(st) -> true when the task is met }.
 */
(function () {
  "use strict";
  const PW = window.PW;
  const kit = PW.kit;

  const XP = { complete: 50, mastery: 20, explorer: 40, room: 100 };
  const LEVEL_XP = 200;
  const MAX_TRIES = 3; // Mastery: solved within this many tries in all
  const KEY = "pw.v2.quest";
  const V1_KEY = "pw.v1.progress";

  const Q = (PW.quests = { XP, LEVEL_XP, MAX_TRIES, KEY });
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

  // ---- Save ------------------------------------------------------------------------------------
  const blank = () => ({ xp: 0, medals: {}, misses: {}, quiz: {}, talked: {}, rooms: {}, explorer: {} });
  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (e) {
      return null;
    }
  }
  function load() {
    const s = readJson(KEY);
    if (s && typeof s === "object" && typeof s.xp === "number") return Object.assign(blank(), s);
    // First run with quests: a challenge finished before quests existed counts as Complete
    // (no Mastery: its tries were never counted), and its XP is granted.
    const st = blank();
    const old = readJson(V1_KEY);
    if (Array.isArray(old))
      for (const id of old) {
        if (typeof id !== "string" || st.medals[id]) continue;
        st.medals[id] = { done: 1, mastery: 0 };
        st.quiz[id] = { done: 1, ok: 0, shown: 1, misses: 0 };
        st.xp += XP.complete;
      }
    st.migrated = Array.isArray(old) ? old.length : 0;
    return st;
  }
  let S = load();
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {
      /* private mode: progress lasts for this visit only */
    }
  }
  Q.state = () => S;
  Q.reload = () => {
    S = load();
    delete S.migrated;
    save();
    Q.refresh();
  };
  Q.reset = () => {
    S = blank();
    save(); // an empty save, not a missing one: see Q.init
    Q.refresh();
  };

  // ---- Levels ----------------------------------------------------------------------------------
  Q.level = (xp = S.xp) => Math.floor(xp / LEVEL_XP) + 1;
  Q.intoLevel = (xp = S.xp) => xp % LEVEL_XP;
  /** Most XP the house can give: worked out from the rooms, never typed in. */
  Q.maxXp = () => {
    let n = 0;
    for (const r of PW.rooms) {
      const q = r.quest;
      if (!q) continue;
      n += q.order.length * (XP.complete + XP.mastery) + XP.room;
      if (q.explorer) n += XP.explorer;
    }
    return n;
  };
  /** XP is added at once; `delay` only holds back the message (so two rewards don't share a toast). */
  function addXp(n, why, delay = 0) {
    if (!n) return;
    const before = Q.level();
    S.xp += n;
    save();
    const after = Q.level();
    Q.updateHud();
    const tell = () => {
      if (after > before) {
        kit.beep("level");
        PW.ui.toast(`Level up! You are now level ${after} · +${n} XP for ${why}`, 4200);
      } else PW.ui.toast(`+${n} XP · ${why}`, 2600);
    };
    if (delay) setTimeout(tell, delay);
    else tell();
  }

  // ---- Lookups ---------------------------------------------------------------------------------
  const roomOf = (st) => (st && st.room && st.room.quest ? st.room : null);
  Q.question = (id) => {
    const st = PW.stationById[id];
    const r = roomOf(st);
    return r && r.quest.questions ? r.quest.questions[id] || null : null;
  };
  Q.medal = (id) => S.medals[id] || { done: 0, mastery: 0 };
  Q.misses = (id) => S.misses[id] || 0;
  Q.quizState = (id) => S.quiz[id] || { done: 0, ok: 0, shown: 0, misses: 0 };
  Q.isQuest = (st) => !!(roomOf(st) && roomOf(st).quest.order.includes(st.id));
  /** The first quest in the room's order that has no Complete medal yet (null = all done). */
  Q.nextQuest = (room) => {
    if (!room || !room.quest) return null;
    for (const id of room.quest.order) if (!Q.medal(id).done) return PW.stationById[id] || null;
    return null;
  };
  Q.roomDone = (room) => !!room.quest && room.quest.order.every((id) => Q.medal(id).done);
  Q.talked = (room) => !!S.talked[room.index];

  // ---- Tries (Mastery) -------------------------------------------------------------------------
  const seen = new WeakSet();
  /**
   * A station reports one failed try. `token` is the object that describes that try (the result
   * of the run); the same token is only ever counted once, because stations re-check their state
   * every 0.1 s. Once the challenge is won, a failed replay is not a try (the question may still
   * be open, and playing on to explore must not cost the Mastery star).
   */
  Q.miss = (st, token) => {
    if (!st || !Q.isQuest(st) || Q.medal(st.id).done || PW.progress.isDone(st.id)) return false;
    if (token && typeof token === "object") {
      if (seen.has(token)) return false;
      seen.add(token);
    }
    S.misses[st.id] = Q.misses(st.id) + 1;
    save();
    if (PW.ui.current === st) Q.renderTries(st);
    return true;
  };
  Q.triesUsed = (id) => Q.misses(id) + Q.quizState(id).misses;
  Q.masteryPossible = (id) => !Q.quizState(id).shown && Q.triesUsed(id) <= MAX_TRIES - 1;

  // ---- Awarding --------------------------------------------------------------------------------
  /** Called after the hands-on challenge is won and after the question is resolved. */
  Q.check = (st) => {
    if (!Q.isQuest(st)) return;
    const id = st.id;
    const m = Q.medal(id);
    if (m.done) return;
    const q = Q.question(id);
    const quizDone = !q || Q.quizState(id).done;
    if (!PW.progress.isDone(id) || !quizDone) {
      if (PW.ui.current === st) Q.renderQuest(st);
      return;
    }
    const mastery = Q.masteryPossible(id) ? 1 : 0;
    S.medals[id] = { done: 1, mastery };
    save();
    addXp(XP.complete + (mastery ? XP.mastery : 0), mastery ? "quest complete with Mastery" : "quest complete");
    const room = st.room;
    if (Q.roomDone(room) && !S.rooms[room.index]) {
      S.rooms[room.index] = 1;
      addXp(XP.room, `every quest in Room ${room.index + 1}: its trophy is lit`, 2700);
    }
    if (PW.ui.current === st) Q.renderQuest(st);
    Q.refresh();
  };
  Q.onWin = (st) => Q.check(st);

  // ---- Explorer challenge (one per room) -------------------------------------------------------
  /** The explorer whose station this is (null for every other station). */
  Q.explorerOf = (st) => {
    const r = roomOf(st);
    const ex = r && r.quest.explorer;
    return ex && ex.station === st.id ? ex : null;
  };
  Q.explorerDone = (room) => !!(room && S.explorer[room.index]);
  /** Unlocked (every quest here complete) and not yet earned. */
  Q.explorerOpen = (room) => !!(room && room.quest && room.quest.explorer && Q.roomDone(room) && !Q.explorerDone(room));
  /** Called after every refresh of the open station: pays the explorer once when its task is met. */
  Q.tick = (st) => {
    const ex = Q.explorerOf(st);
    if (!ex || !Q.explorerOpen(st.room)) return false;
    let met = false;
    try {
      met = !!ex.check(st);
    } catch (e) {
      met = false;
    }
    if (!met) return false;
    const room = st.room;
    S.explorer[room.index] = 1;
    save();
    kit.beep("win");
    addXp(XP.explorer, `the Explorer challenge in Room ${room.index + 1}`);
    Q.renderExplorer(st);
    Q.refresh();
    return true;
  };
  Q.renderExplorer = (st) => {
    const b = boxes.get(st);
    if (!b || !b.xbox || !b.xbox.isConnected) return;
    const ex = Q.explorerOf(st);
    const room = st.room;
    if (!ex || !Q.roomDone(room)) {
      b.xbox.hidden = true;
      return;
    }
    b.xbox.hidden = false;
    const done = Q.explorerDone(room);
    b.xbox.classList.toggle("done", done);
    b.xbox.innerHTML =
      `<div class="xTop">${done ? "★ Explorer earned" : `Explorer challenge · +${XP.explorer} XP`}</div>` +
      `<div class="xTask">${ex.task}</div>` +
      (done ? `<div class="fbx ok"><b>Well explored!</b> ${ex.done}</div>` : ex.hint ? `<div class="xHint"><b>Hint.</b> ${ex.hint}</div>` : "");
  };

  // ---- Quest box inside a station's panel ----------------------------------------------------
  const boxes = new WeakMap(); // station -> { root, tries, quiz }
  /** Added by ui.openStation to every quest station: quest header, tries line, question. */
  Q.decorate = (panel, st) => {
    if (!Q.isQuest(st)) return;
    const room = st.room;
    const order = room.quest.order;
    const k = order.indexOf(st.id);
    const root = panel.box("qbox");
    // A "predict first" question goes at the top, under the station's intro, so it is seen before
    // the run; a "now explain it" question stays after the challenge.
    const q = Q.question(st.id);
    if (q && q.when !== "after") {
      const intro = root.parentElement.querySelector(".ptext.intro");
      if (intro) intro.after(root);
      else root.parentElement.prepend(root);
    }
    const trial = k === order.length - 1;
    root.innerHTML =
      `<div class="qTop">Quest ${k + 1} of ${order.length}${trial ? " · Room trial" : ""}</div>` +
      `<div class="qMedals"></div><div class="qTries"></div><div class="qQuiz"></div>`;
    // the room's Explorer task, if it lives at this station (hidden until the room is complete)
    const xbox = Q.explorerOf(st) ? panel.box("xbox") : null;
    boxes.set(st, { root, xbox });
    Q.renderQuest(st);
  };
  const MEDAL_NAMES = ["Complete", "Mastery"];
  Q.renderQuest = (st) => {
    const b = boxes.get(st);
    if (!b || !b.root.isConnected) return;
    const m = Q.medal(st.id);
    b.root.classList.toggle("done", !!m.done);
    const md = b.root.querySelector(".qMedals");
    md.innerHTML = m.done
      ? MEDAL_NAMES.map((n, i) => `<span class="medal${(i === 0 ? m.done : m.mastery) ? " on" : ""}">★ ${n}</span>`).join("")
      : "";
    Q.renderTries(st);
    Q.renderQuiz(st);
    Q.renderExplorer(st);
  };
  Q.renderTries = (st) => {
    const b = boxes.get(st);
    if (!b || !b.root.isConnected) return;
    const el = b.root.querySelector(".qTries");
    const m = Q.medal(st.id);
    const used = Q.triesUsed(st.id);
    if (m.done) el.textContent = m.mastery ? "Mastery earned: solved within 3 tries." : "Complete. Replay any time; the medals are already counted.";
    else if (Q.masteryPossible(st.id)) el.textContent = `Tries used: ${used} of ${MAX_TRIES}. Solve the challenge and the question within ${MAX_TRIES} tries in all for Mastery.`;
    else el.textContent = "Mastery is gone for this quest, but you can still complete it.";
  };

  // ---- The quest question --------------------------------------------------------------------
  /** Reads a typed number; a trailing unit is allowed only if it is this question's unit. */
  Q.parseNumber = (raw, units) => {
    let t = String(raw || "").trim().replace(/−/g, "-").replace(/\s+/g, " ");
    if (!t) return NaN;
    const u = (units || "").trim();
    if (u && t.toLowerCase().endsWith(u.toLowerCase())) t = t.slice(0, t.length - u.length).trim();
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
    return parseFloat(t);
  };
  // 0.6% of the answer. The 1e-12 floor is only for an answer of exactly 0: as a floor under every
  // answer it was wider than a tiny one (Room 6's 2.0 × 10⁻¹³ C), and passed any small number.
  const tolFor = (x) => (x.tol != null ? x.tol : x.answer === 0 ? 1e-12 : Math.abs(x.answer) * 0.006);
  const matches = (q, v) => Math.abs(v - q.answer) <= tolFor(q);
  const mistakeFor = (q, v) => (q.mistakes || []).find((x) => (q.type === "mcq" ? x.answer === v : Math.abs(v - x.answer) <= tolFor(x)));
  Q.maxTries = (q) => (q.type === "mcq" ? 2 : 3);

  Q.renderQuiz = (st) => {
    const b = boxes.get(st);
    const q = Q.question(st.id);
    if (!b || !q) return;
    const box = b.root.querySelector(".qQuiz");
    const qs = Q.quizState(st.id);
    const locked = q.when === "after" && !PW.progress.isDone(st.id) && !qs.done;
    const kicker = q.when === "after" ? "Now explain it" : "Predict first";
    let html = `<div class="qzTop">${kicker}</div><div class="qzQ">${q.prompt}</div><div class="qzSrc">From your notes: ${esc(q.source)}</div>`;
    if (locked) {
      box.innerHTML = html + `<div class="qzLock">Finish the hands-on challenge above to unlock this question.</div>`;
      return;
    }
    if (qs.done) {
      const shown = q.type === "mcq" ? q.choices[q.answer] : `${q.answerText || q.answer}${q.units === "°" ? "°" : ` ${q.units || ""}`}`; // a degree sign takes no space
      html += `<div class="fbx ${qs.ok ? "ok" : "bad"}"><b>${qs.ok ? "Correct!" : "Here is the worked answer."}</b> ${qs.ok ? "" : `The answer is <b>${esc(String(shown).trim())}</b>. `}${q.explain}</div>`;
      box.innerHTML = html;
      return;
    }
    const left = Q.maxTries(q) - qs.misses;
    html += `<div class="qzLeft">${left} ${left === 1 ? "try" : "tries"} left for this question</div>`;
    if (q.type === "mcq") html += `<div class="qzChoices">${q.choices.map((c, i) => `<button type="button" class="qzChoice" data-k="${i}">${c}</button>`).join("")}</div>`;
    else
      html += `<div class="ansRow"><input class="qzIn" type="text" inputmode="decimal" autocomplete="off" placeholder="your answer" aria-label="Your answer"><span class="unit">${esc(q.units || "")}</span><button type="button" class="pbtn qzGo">Check</button></div>`;
    html += `<div class="qzFb">${b.fb || ""}</div>`;
    box.innerHTML = html;
    if (q.type === "mcq") box.querySelectorAll(".qzChoice").forEach((el) => el.addEventListener("click", () => Q.answer(st.id, +el.dataset.k)));
    else {
      const inp = box.querySelector(".qzIn");
      const go = () => Q.answer(st.id, inp.value);
      box.querySelector(".qzGo").addEventListener("click", go);
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") go();
        e.stopPropagation(); // typing must not walk the player or close the panel
      });
    }
  };
  /** Answer the open station's question. mcq: choice index; number: the typed text or a number. */
  Q.answer = (id, value) => {
    const st = PW.stationById[id];
    const q = Q.question(id);
    if (!st || !q) return { error: "no question" };
    const qs = Object.assign({ done: 0, ok: 0, shown: 0, misses: 0 }, S.quiz[id]);
    if (qs.done) return { already: true };
    if (q.when === "after" && !PW.progress.isDone(id)) return { locked: true };
    let v = value;
    if (q.type !== "mcq") {
      v = typeof value === "number" ? value : Q.parseNumber(value, q.units);
      if (!isFinite(v)) {
        const b = boxes.get(st);
        if (b) {
          b.fb = `<div class="fbx hint">Type a number${q.units ? ` (in ${esc(q.units)})` : ""}, for example 12.5 or 3.2e-5.</div>`;
          Q.renderQuiz(st);
        }
        return { invalid: true };
      }
    }
    const ok = q.type === "mcq" ? v === q.answer : matches(q, v);
    const b = boxes.get(st);
    let fb = "";
    if (ok) {
      qs.done = 1;
      qs.ok = 1;
      kit.beep("win");
    } else {
      qs.misses += 1;
      kit.beep("fail");
      if (qs.misses >= Q.maxTries(q)) {
        qs.done = 1;
        qs.shown = 1;
      } else {
        const m = mistakeFor(q, v);
        const hint = qs.misses >= 2 && q.hint2 ? q.hint2 : q.hint;
        fb =
          `<div class="fbx bad"><b>Not quite.</b></div>` +
          (m ? `<div class="fbx spot"><b>Spotted it.</b> ${m.feedback}</div>` : "") +
          (hint ? `<div class="fbx hint"><b>${qs.misses >= 2 && q.hint2 ? "Smaller step." : "Try this."}</b> ${hint}</div>` : "");
      }
    }
    S.quiz[id] = qs;
    save();
    if (b) b.fb = fb;
    if (PW.ui.current === st) Q.renderQuest(st);
    Q.check(st);
    return { ok, done: !!qs.done, shown: !!qs.shown, misses: qs.misses, mistake: ok ? null : (mistakeFor(q, v) || {}).feedback || null };
  };

  // ---- Guides (quest givers) -------------------------------------------------------------------
  /** The guide beside the orb, in world (atrium) coordinates: the player starts at (4, 0) facing +x. */
  Q.atriumGuide = {
    who: "kate",
    name: "Kate",
    chip: "Atrium · your guide",
    at: [6.3, -1.7], // 2.9 m from the start spot: within E / USE reach (3.4 m), clear of the path to Room 1
    face: [4.4, -0.2],
    intro: [
      "Welcome to Physics House! I'm Kate. Each of the ten rooms is one chapter of your MS9820 notes.",
      "Every room has a guide by its door with quests for you. A quest is a hands-on experiment at a glowing console, plus a question from your notes.",
      "Quests earn XP, and every 200 XP takes you up a level. Finish all of a room's quests and its trophy here in the atrium lights up.",
      "You can start in any room, in any order. Look for the yellow <b>!</b>.",
    ],
    again: ["Here's how far you've got. Any room with quests left is waiting for you."],
  };
  let typing = 0;
  function typeLines(el, lines, done) {
    clearInterval(typing);
    const text = lines.map((l) => `<p>${l}</p>`).join("");
    if (PW.settings.instant) {
      el.innerHTML = text;
      done && done();
      return;
    }
    // reveal paragraph by paragraph, letters within each (plain text first, then the real HTML)
    let i = 0,
      n = 0;
    const plain = lines.map((l) => l.replace(/<[^>]+>/g, ""));
    el.innerHTML = "";
    typing = setInterval(() => {
      if (!el.isConnected) return clearInterval(typing);
      n += 2;
      if (n >= plain[i].length) {
        i += 1;
        n = 0;
        if (i >= lines.length) {
          clearInterval(typing);
          el.innerHTML = text;
          done && done();
          return;
        }
      }
      el.innerHTML = lines
        .slice(0, i)
        .map((l) => `<p>${l}</p>`)
        .join("") + `<p>${esc(plain[i].slice(0, n))}</p>`;
    }, 18);
  }
  /** Builds the guide's panel: their lines, then the room's quest list. */
  Q.giverPanel = (panel, st) => {
    const room = st.room;
    const box = panel.box("giver");
    if (!room) {
      // the atrium guide
      const g = Q.atriumGuide;
      const talked = !!S.talked.atrium;
      box.innerHTML = `<div class="gLines"></div><div class="gList"></div>`;
      const rows = PW.rooms
        .map((r) => {
          const n = r.quest ? r.quest.order.filter((id) => Q.medal(id).done).length : 0;
          const t = r.quest ? r.quest.order.length : 0;
          return `<li class="${Q.roomDone(r) ? "ok" : ""}"><b>Room ${r.index + 1}</b> · ${esc(r.short)} <span>${n} / ${t}</span></li>`;
        })
        .join("");
      const after = () => {
        S.talked.atrium = 1;
        save();
        Q.refresh();
        box.querySelector(".gList").innerHTML = `<div class="gHead">Your quests, room by room</div><ul class="gRooms">${rows}</ul>${levelLine()}${medalKey()}`;
      };
      typeLines(box.querySelector(".gLines"), talked ? g.again : g.intro, after);
      return;
    }
    const q = room.quest;
    const talked = Q.talked(room);
    box.innerHTML = `<div class="gLines"></div><div class="gList"></div>`;
    const exSt = q.explorer ? PW.stationById[q.explorer.station] : null;
    const offer = Q.explorerOpen(room) && exSt ? [`Up for one more? My Explorer challenge is waiting at the <b>${esc(exSt.title)}</b>: look for the <b>★</b> above it.`] : [];
    const lines = Q.roomDone(room) ? [q.outro, ...offer] : talked ? [q.again || "Welcome back. Here is where you are."] : q.intro;
    typeLines(box.querySelector(".gLines"), lines, () => {
      S.talked[room.index] = 1;
      save();
      Q.refresh();
      const next = Q.nextQuest(room);
      const items = q.order
        .map((id, i) => {
          const s = PW.stationById[id];
          const m = Q.medal(id);
          const cur = next && next.id === id;
          const stars = m.done ? `<span class="gStars">${m.mastery ? "★★" : "★"}</span>` : "";
          return `<li class="${m.done ? "ok" : cur ? "cur" : ""}"><span class="gNum">${i + 1}</span>${esc(s ? s.title : id)}${i === q.order.length - 1 ? " <em>(Room trial)</em>" : ""}${stars}</li>`;
        })
        .join("");
      const nextLine = next
        ? `<div class="gNext">Next quest: <b>${esc(next.title)}</b>. Look for the console with the yellow <b>!</b> above it.</div>`
        : `<div class="gNext ok">Every quest in this room is complete. Its trophy in the atrium is lit.</div>`;
      let exLine = "";
      if (q.explorer && exSt) {
        if (Q.explorerDone(room)) exLine = `<div class="gExp ok">★ Explorer earned: ${esc(q.explorer.title)}</div>`;
        else if (Q.roomDone(room)) exLine = `<div class="gExp"><b>Explorer challenge</b> (+${XP.explorer} XP): ${esc(q.explorer.title)}, at the <b>${esc(exSt.title)}</b>.</div>`;
        else exLine = `<div class="gExp locked">Finish every quest here to unlock this room's Explorer challenge (+${XP.explorer} XP).</div>`;
      }
      box.querySelector(".gList").innerHTML = `${nextLine}<ul class="gQuests">${items}</ul>${exLine}${levelLine()}${medalKey()}`;
    });
  };
  const levelLine = () => `<div class="gLevel">Level ${Q.level()} · ${Q.intoLevel()} / ${LEVEL_XP} XP to the next level</div>`;
  const medalKey = () =>
    `<div class="gKey"><b>★ Complete</b> (+${XP.complete} XP): finish the hands-on challenge and answer the question. ` +
    `<b>★ Mastery</b> (+${XP.mastery} XP): do both within ${MAX_TRIES} tries in all. ` +
    `Finishing every quest in a room gives +${XP.room} XP and lights its trophy in the atrium. ` +
    `<b>★ Explorer</b> (+${XP.explorer} XP): then the room's extra challenge unlocks.</div>`;

  // ---- Markers above guides and the next quest's console --------------------------------------
  const markers = []; // { obj, test() }
  /** A yellow "!" (or `text`) at `pos` ([x, y, z], or just y) in `parent`, shown while test() is true. */
  Q.marker = (parent, pos, test, text = "!") => {
    const tag = kit.label(text, { height: 0.42, bg: "#ffd166", color: "#1b1300", alwaysShow: true });
    if (Array.isArray(pos)) tag.position.set(pos[0], pos[1], pos[2]);
    else tag.position.y = pos;
    parent.add(tag);
    markers.push({ tag, test });
    return tag;
  };

  // ---- HUD ---------------------------------------------------------------------------------------
  Q.updateHud = () => {
    if (PW.ui && PW.ui.updateScore) PW.ui.updateScore();
  };
  /** One line for the room-name box: what to do next here. */
  Q.trackerText = () => {
    const z = PW.zone;
    if (z < 0) return S.talked.atrium ? "Quest: pick any room and talk to its guide" : "Quest: talk to the guide beside the orb";
    const room = PW.rooms[z];
    if (!room || !room.quest) return "";
    // local +x is the viewer's LEFT on the way in (every room file: RT = -1 is the right)
    if (!Q.talked(room)) return `Quest: talk to ${room.quest.giver.name}, on your ${room.quest.giver.at[0] > 0 ? "left" : "right"} inside the door`;
    const next = Q.nextQuest(room);
    if (next) return `Quest: ${next.title}`;
    if (Q.explorerOpen(room)) return `Explorer: ${room.quest.explorer.title}`;
    return room.quest.explorer ? "Every quest and the Explorer challenge here are complete ★" : "Every quest here is complete ★";
  };
  Q.refresh = () => {
    for (const m of markers) m.tag.visible = !!m.test();
    Q.updateHud();
    if (PW.ui && PW.ui.refreshWhere) PW.ui.refreshWhere();
  };

  /** Called once by house.build, after every room is built. */
  Q.init = () => {
    for (const room of PW.rooms) {
      const q = room.quest;
      if (!q) continue;
      for (const id of q.order) {
        const st = PW.stationById[id];
        if (!st) throw new Error(`Room ${room.index + 1} quest order names a station that does not exist: ${id}`);
        if (!st.challenge) throw new Error(`Room ${room.index + 1} quest ${id} has no challenge`);
        Q.marker(st.console, 2.55, () => Q.talked(room) && Q.nextQuest(room) === st);
      }
      for (const id of Object.keys(q.questions || {})) if (!q.order.includes(id)) throw new Error(`Room ${room.index + 1} has a question for ${id}, which is not one of its quests`);
      if (q.explorer) {
        const ex = q.explorer;
        const xs = PW.stationById[ex.station];
        if (!xs || !q.order.includes(ex.station)) throw new Error(`Room ${room.index + 1} explorer names a station that is not one of its quests: ${ex.station}`);
        if (typeof ex.check !== "function" || !ex.title || !ex.task || !ex.done) throw new Error(`Room ${room.index + 1} explorer needs title, task, done and check()`);
        xs.exMarker = Q.marker(xs.console, 2.55, () => Q.talked(room) && Q.explorerOpen(room), "★");
      }
    }
    const moved = S.migrated; // read now: the message shows after S.migrated is gone
    if (moved) {
      setTimeout(() => PW.ui.toast(`Your ${moved} finished challenge${moved === 1 ? "" : "s"} now count${moved === 1 ? "s" : ""} as quests: ${moved * XP.complete} XP`, 5000), 1500);
    }
    // Write the save now, even for a new player. A missing save means "played before quests existed":
    // without this, winning a first experiment and closing before answering its question made the next
    // start convert that win into a finished quest (50 XP for nothing).
    delete S.migrated;
    save();
    Q.refresh();
  };
})();
