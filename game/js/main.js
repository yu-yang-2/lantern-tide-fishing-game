"use strict";
/* Lantern Tide entry point: canvas setup, input wiring, the frame loop,
   scene composition order, and staged screenshot scenes reached through
   URL hashes (each one a genuine state the normal loop can produce). */
window.LanternTide = window.LanternTide || {};
const LT5 = LanternTide;

LT5.bootGame = function bootGame() {
  const canvas = document.getElementById("game-canvas");
  if (!canvas || !canvas.getContext) {
    document.body.classList.add("no-canvas");
    return;
  }
  const ctx = canvas.getContext("2d");
  const state = LT5.createFreshState();
  LT5.seedAmbientLife(state);
  const shot = LT5.readShotHash();
  if (shot) LT5.stageScreenshotScene(state, shot);
  else LT5.loadProgress(state);
  LT5.wireInput(canvas, state);
  let lastTimestamp = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;
    LT5.updateGame(state, dt);
    LT5.renderScene(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
LT5.readShotHash = function readShotHash() {
  const match = /shot=([a-z-]+)/.exec(window.location.hash || "");
  return match ? match[1] : null;
};

LT5.updateGame = function updateGame(state, dt) {
  if (state.paused) return;
  state.time += dt;
  LT5.updateAmbientLife(state, dt);
  state.shake = Math.max(0, state.shake - dt * 14);
  if (state.frozenShot) return;
  if (state.messageTimer > 0) state.messageTimer -= dt;
  state.questToasts.forEach((toast) => { toast.age += dt; });
  state.questToasts = state.questToasts.filter((toast) => toast.age < 4.2);
  if (state.mode === "charging") {
    state.power += state.powerDirection * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDirection = -1; }
    if (state.power <= 0.04) { state.power = 0.04; state.powerDirection = 1; }
  } else if (state.mode === "casting") {
    LT5.updateCastingFlight(state, dt);
  } else if (state.mode === "waiting") {
    LT5.updateWaitingForBite(state, dt);
  } else if (state.mode === "bite") {
    state.biteTimer -= dt;
    if (state.biteTimer <= 0) {
      state.mode = "message";
      state.combo = 0;
      LT5.showMessage(state, "It spat the hook and vanished. Cast again!", "bad");
      LT5.SoundEffects.playEscape();
    }
  } else if (state.mode === "reeling") {
    LT5.updateReelingFight(state, dt);
  }
};

LT5.renderScene = function renderScene(ctx, state) {
  const spot = LT5.spotById(state.spotId);
  ctx.save();
  if (state.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  LT5.paintSky(ctx, state, spot);
  LT5.paintWater(ctx, state, spot);
  LT5.paintCastPreview(ctx, state);
  LT5.paintPierAndAngler(ctx, state, spot);
  LT5.paintHookedFish(ctx, state);
  LT5.paintFishingLine(ctx, state);
  LT5.paintBobber(ctx, state);
  LT5.paintParticles(ctx, state);
  ctx.restore();
  LT5.paintTopHud(ctx, state, spot);
  if (state.panel === "log") {
    LT5.paintSideLog(ctx, state);
    if (state.mode === "idle" || state.mode === "charging") LT5.paintQuestStrip(ctx, state);
  }
  LT5.paintPowerMeter(ctx, state);
  LT5.paintTensionMeter(ctx, state);
  LT5.paintCatchCard(ctx, state);
  if (state.panel === "logbook") LT5.paintLogbookPanel(ctx, state, false);
  if (state.panel === "logbook-shop") LT5.paintLogbookPanel(ctx, state, true);
  if (state.panel === "shop") LT5.paintShopPanel(ctx, state);
  if (state.panel === "help") LT5.paintHelpPanel(ctx, state);
  LT5.paintMessageToast(ctx, state);
  if (state.mode !== "caught" && state.mode !== "reeling" && state.mode !== "charging" &&
      state.panel === "log") LT5.paintPromptBar(ctx, state);
  if (LT5.SoundEffects.isMuted()) {
    LT5.fillRounded(ctx, 18, 752, 118, 34, 11, "rgba(22,36,58,.85)");
    LT5.drawText(ctx, "Muted [M]", 77, 770, 16, "#ffffff", "center", "800");
  }
};

LT5.pressAction = function pressAction(state) {
  LT5.SoundEffects.unlockAudio();
  if (state.paused) return;
  if (state.panel === "logbook" || state.panel === "shop" || state.panel === "help" ||
      state.panel === "logbook-shop") {
    state.panel = "log";
    return;
  }
  if (state.mode === "idle" || state.mode === "message") LT5.beginCharge(state);
  else if (state.mode === "waiting" || state.mode === "bite") LT5.trySetHook(state);
  else if (state.mode === "reeling") state.reelHeld = true;
  else if (state.mode === "caught") LT5.dismissCatchCard(state);
};
LT5.releaseAction = function releaseAction(state) {
  if (state.mode === "charging") LT5.releaseCast(state);
  if (state.mode === "reeling") state.reelHeld = false;
};
LT5.canvasPoint = function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * LT5.WIDTH / rect.width,
    y: (event.clientY - rect.top) * LT5.HEIGHT / rect.height
  };
};
LT5.handleRegionClick = function handleRegionClick(state, point) {
  for (let i = LT5.clickRegions.length - 1; i >= 0; i--) {
    const region = LT5.clickRegions[i];
    if (point.x < region.x || point.x > region.x + region.w ||
        point.y < region.y || point.y > region.y + region.h) continue;
    if (region.id === "spot") LT5.switchSpot(state, region.data);
    else if (region.id === "panel-logbook") {
      state.panel = state.panel === "logbook" ? "log" : "logbook";
      LT5.SoundEffects.playUiTap();
    } else if (region.id === "panel-shop") {
      state.panel = state.panel === "shop" ? "log" : "shop";
      LT5.SoundEffects.playUiTap();
    } else if (region.id === "panel-help") {
      state.panel = state.panel === "help" ? "log" : "help";
      LT5.SoundEffects.playUiTap();
    } else if (region.id === "buy") {
      if (LT5.buyUpgrade(state, region.data)) LT5.saveProgress(state);
    } else if (region.id === "close-panel") {
      state.panel = "log";
      LT5.SoundEffects.playUiTap();
    }
    return true;
  }
  return false;
};
LT5.wireInput = function wireInput(canvas, state) {
  let pointerDown = false;
  canvas.addEventListener("pointerdown", (event) => {
    canvas.focus();
    pointerDown = true;
    const point = LT5.canvasPoint(canvas, event);
    if (LT5.handleRegionClick(state, point)) return;
    LT5.pressAction(state);
  });
  window.addEventListener("pointerup", () => {
    if (!pointerDown) return;
    pointerDown = false;
    LT5.releaseAction(state);
  });
  canvas.addEventListener("pointermove", (event) => {
    const point = LT5.canvasPoint(canvas, event);
    state.aimX = point.x;
  });
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === " " || key === "arrowdown") {
      event.preventDefault();
      if (!event.repeat) LT5.pressAction(state);
    } else if (key === "1") LT5.switchSpot(state, "dawn");
    else if (key === "2") LT5.switchSpot(state, "marsh");
    else if (key === "3") LT5.switchSpot(state, "moon");
    else if (key === "l") state.panel = state.panel === "logbook" ? "log" : "logbook";
    else if (key === "b") state.panel = state.panel === "shop" ? "log" : "shop";
    else if (key === "h") state.panel = state.panel === "help" ? "log" : "help";
    else if (key === "escape") state.panel = "log";
    else if (key === "m") LT5.SoundEffects.toggleMuted();
    else if (key === "p") state.paused = !state.paused;
    else if (key === "r" && !event.repeat) {
      LT5.resetProgress(state);
      LT5.showMessage(state, "A fresh day on the water. Good luck!", "info");
    }
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === " " || event.key === "arrowdown") {
      event.preventDefault();
      LT5.releaseAction(state);
    }
  });
};

/* Screenshot staging: seed a believable day, then freeze one honest moment.
   Every pose below is reachable by playing; nothing is composited. */
LT5.seedCatchHistory = function seedCatchHistory(state, entries) {
  state.logbook = {};
  state.recentCatches = [];
  state.catchCount = 0;
  state.totalKg = 0;
  state.coinsEarned = 0;
  state.bestKg = 0;
  state.bestName = "";
  state.rareCount = 0;
  entries.forEach((entry) => {
    const species = LT5.speciesById(entry[0]);
    const kg = entry[1];
    const coins = LT5.coinsForCatch(species, kg);
    const book = state.logbook[species.id] || { count: 0, bestKg: 0 };
    book.count += 1;
    book.bestKg = Math.max(book.bestKg, kg);
    state.logbook[species.id] = book;
    state.recentCatches.unshift({
      speciesId: species.id, name: species.name, kg: kg, coins: coins,
      rarity: species.rarity, spotId: state.spotId
    });
    state.catchCount += 1;
    state.totalKg = Math.round((state.totalKg + kg) * 100) / 100;
    state.coinsEarned += coins;
    if (kg > state.bestKg) { state.bestKg = kg; state.bestName = species.name; }
    if (species.rarity >= 3) state.rareCount += 1;
  });
  state.recentCatches = state.recentCatches.slice(0, 8);
};
LT5.stageScreenshotScene = function stageScreenshotScene(state, shot) {
  state.frozenShot = true;
  state.time = 4.25;
  state.panel = "log";
  if (shot === "cover") {
    state.spotId = "dawn";
    state.dayClock = 6.8;
    state.coins = 148;
    state.upgrades = { rod: 1, line: 1, bait: 1, lantern: 1 };
    LT5.seedCatchHistory(state, [
      ["ember-minnow", 0.31], ["copper-bream", 1.12], ["sunscale-perch", 0.94],
      ["glassfin-dace", 0.44], ["lantern-koi", 1.86], ["starbelly-trout", 1.32],
      ["mist-carp", 3.74]
    ]);
    const species = LT5.speciesById("golden-lanternfish");
    state.mode = "reeling";
    state.tension = 0.57;
    state.reelHeld = true;
    state.hooked = {
      species: species, kg: 2.42, stamina: 46, maxStamina: 104,
      x: 648, y: 566, homeX: 760, homeY: 592, surge: 0.4, surgeTimer: 1,
      leapTimer: 9, leapAge: 0.30, dir: -1
    };
    state.bobber = { x: 648, y: 566, landed: true, splashAge: 0 };
    LT5.spawnSplash(state, 648, 606, 1.2);
  } else if (shot === "casting") {
    state.spotId = "dawn";
    state.dayClock = 6.4;
    state.coins = 86;
    state.upgrades = { rod: 1, line: 0, bait: 1, lantern: 0 };
    LT5.seedCatchHistory(state, [
      ["ember-minnow", 0.28], ["sunscale-perch", 1.05], ["lantern-koi", 2.10]
    ]);
    state.mode = "charging";
    state.power = 0.72;
  } else if (shot === "logbook") {
    state.spotId = "marsh";
    state.dayClock = 12.6;
    state.coins = 214;
    state.upgrades = { rod: 2, line: 1, bait: 2, lantern: 1 };
    LT5.seedCatchHistory(state, [
      ["ember-minnow", 0.34], ["glassfin-dace", 0.52], ["copper-bream", 1.38],
      ["reed-pike", 2.64], ["sunscale-perch", 1.18], ["bubble-catfish", 3.42],
      ["lantern-koi", 2.05], ["mist-carp", 4.18], ["starbelly-trout", 1.47],
      ["thornback-bass", 3.88], ["reed-pike", 1.92], ["copper-bream", 0.96]
    ]);
    state.mode = "idle";
    state.panel = "logbook-shop";
  } else if (shot === "night") {
    state.spotId = "moon";
    state.dayClock = 21.7;
    state.coins = 326;
    state.upgrades = { rod: 2, line: 2, bait: 2, lantern: 2 };
    LT5.seedCatchHistory(state, [
      ["glassfin-dace", 0.41], ["bubble-catfish", 2.88], ["lantern-koi", 2.31],
      ["velvet-eel", 1.64], ["starbelly-trout", 1.78], ["pearl-loach", 0.72],
      ["thornback-bass", 4.02], ["aurora-salmon", 5.36], ["velvet-eel", 1.12],
      ["lantern-koi", 1.54], ["starbelly-trout", 0.98]
    ]);
    const species = LT5.speciesById("aurora-salmon");
    state.mode = "caught";
    state.lastCatch = { species: species, kg: 5.36, coins: LT5.coinsForCatch(species, 5.36), isNewSpecies: false };
  } else {
    state.frozenShot = false;
  }
  LT5.seedAmbientLife(state);
  state.time = 4.25;
  if (shot === "cover") LT5.spawnSplash(state, 648, 606, 1.2);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", LT5.bootGame);
} else {
  LT5.bootGame();
}
