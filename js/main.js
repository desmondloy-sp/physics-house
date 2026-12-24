/* Physics House: boot. */
(function () {
  "use strict";
  const PW = window.PW;
  const canvas = document.getElementById("world");

  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2") || probe.getContext("webgl");
  if (!gl) {
    document.getElementById("start").querySelector(".card").innerHTML =
      "<h1>Physics House</h1><p>Your browser could not start 3D graphics (WebGL is off or unsupported). Try a recent Chrome, Edge, Firefox or Safari, or turn on hardware acceleration in the browser settings.</p>";
    return;
  }
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  PW.glInfo = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);

  const startBtn = document.getElementById("btnStart");
  const label = startBtn.textContent;
  startBtn.disabled = true;
  startBtn.textContent = "Loading the house…";

  /**
   * Draw every room once behind the start screen. Each new combination of material, lights and
   * shadows makes the driver compile a shader on first draw, on the main thread: opening some
   * stations froze the page for up to 1.2 s (measured 2026-09-26, Intel UHD). Virtual Land's fix:
   * pay that cost while the loading screen is up, not in the middle of play.
   */
  function warmUp() {
    const P = PW.player;
    const keep = { x: P.x, z: P.z, yaw: P.yaw };
    const groups = PW.rooms.map((r) => r.ctx.group);
    for (let z = -1; z < PW.ROOM_COUNT; z++) {
      PW.debug.teleport(z, 6, 0);
      groups.forEach((g, i) => (g.visible = i === z));
      PW.aimKeyLight(z);
      PW.render();
    }
    groups.forEach((g) => (g.visible = true));
    PW.render(); // everything at once, including labels near the atrium
    P.x = keep.x;
    P.z = keep.z;
    P.yaw = keep.yaw;
    P.update(0);
  }

  (async () => {
    PW.initRenderer(canvas);
    await PW.kit.loadAssets(PW.renderer);
    PW.useEnvironment(PW.kit.assets.env);
    PW.house.build();
    PW.ui.init();
    PW.player.x = 4;
    PW.player.z = 0;
    PW.player.yaw = -Math.PI / 2;
    PW.player.update(0);
    const t0 = performance.now();
    warmUp();
    PW.warmUpMs = Math.round(performance.now() - t0);
    PW.start();
    startBtn.disabled = false;
    startBtn.textContent = label;
    PW.ready = true;
  })().catch((e) => {
    console.error(e);
    startBtn.textContent = "Could not start: " + (e && e.message ? e.message : e);
  });
})();
