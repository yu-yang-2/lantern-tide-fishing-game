"use strict";
/* Lantern Tide play loop: charge and cast, wait for the bite, set the hook,
   then fight the fish home by feathering the reel against line tension. */
window.LanternTide = window.LanternTide || {};
const LT4 = LanternTide;

LT4.beginCharge = function beginCharge(state) {
  if (state.mode !== "idle" && state.mode !== "message") return false;
  state.mode = "charging";
  state.power = 0.06;
  state.powerDirection = 1;
  state.messageTimer = 0;
  return true;
};
LT4.releaseCast = function releaseCast(state) {
  if (state.mode !== "charging") return false;
  const stats = LT4.derivedStats(state);
  const tip = LT4.rodTipPosition(state);
  const targetX = 430 + state.power * (stats.maxCastX - 430);
  const targetY = 540 + state.power * 128 + (Math.random() - 0.5) * 26;
  state.castFrom = { x: tip.x, y: tip.y };
  state.castTarget = { x: targetX, y: targetY };
  state.bobber = { x: tip.x, y: tip.y, vx: 0, vy: 0, landed: false, splashAge: 99, flight: 0 };
  state.mode = "casting";
  state.castsMade += 1;
  LT4.SoundEffects.playCastWhoosh();
  return true;
};
LT4.updateCastingFlight = function updateCastingFlight(state, dt) {
  const b = state.bobber;
  b.flight += dt / 0.85;
  const t = Math.min(1, b.flight);
  b.x = state.castFrom.x + (state.castTarget.x - state.castFrom.x) * t;
  const arcHeight = 210 + state.power * 90;
  b.y = state.castFrom.y + (state.castTarget.y - state.castFrom.y) * t -
    Math.sin(t * Math.PI) * arcHeight;
  if (t >= 1) {
    b.x = state.castTarget.x;
    b.y = state.castTarget.y;
    b.landed = true;
    b.splashAge = 0;
    state.mode = "waiting";
    const stats = LT4.derivedStats(state);
    state.waitTimer = stats.biteWaitMin + Math.random() * (stats.biteWaitMax - stats.biteWaitMin);
    state.nibbleTimer = 0.8 + Math.random() * 1.4;
    LT4.spawnSplash(state, b.x, b.y, 0.55);
    LT4.SoundEffects.playSplash(false);
    LT4.attractAmbientFish(state, b.x, b.y);
  }
};
LT4.attractAmbientFish = function attractAmbientFish(state, x, y) {
  state.ambientFish.forEach((fish, i) => {
    if (i % 2 === 0) {
      fish.targetX = x + (Math.random() - 0.5) * 150;
      fish.targetY = y + 34 + Math.random() * 60;
    }
  });
};
LT4.updateWaitingForBite = function updateWaitingForBite(state, dt) {
  state.waitTimer -= dt;
  state.nibbleTimer -= dt;
  if (state.nibbleTimer <= 0 && state.waitTimer > 0.5) {
    state.nibbleTimer = 0.9 + Math.random() * 1.6;
    state.ripples.push({ x: state.bobber.x, y: state.bobber.y, born: state.time });
    if (Math.random() < 0.5) LT4.SoundEffects.playBitePlip();
  }
  if (state.waitTimer <= 0) {
    state.mode = "bite";
    state.biteTimer = LT4.derivedStats(state).biteWindow;
    LT4.spawnSplash(state, state.bobber.x, state.bobber.y, 0.8);
    LT4.SoundEffects.playBitePlip();
  }
};
LT4.trySetHook = function trySetHook(state) {
  if (state.mode === "waiting") {
    LT4.showMessage(state, "Too soon — that was only a nibble. Cast again!", "bad");
    state.mode = "message";
    state.combo = 0;
    LT4.SoundEffects.playEscape();
    return true;
  }
  if (state.mode !== "bite") return false;
  const stats = LT4.derivedStats(state);
  const distanceShare = Math.min(1, Math.max(0, (state.bobber.x - 430) / 460));
  const species = LT4.pickSpeciesForSpot(state.spotId, stats.lanternLevel, distanceShare);
  const kg = LT4.rollWeightKg(species, distanceShare * 0.16);
  const stamina = 34 + species.rarity * 15 + kg * 7;
  state.hooked = {
    species: species, kg: kg,
    stamina: stamina, maxStamina: stamina,
    x: state.bobber.x, y: state.bobber.y + 26,
    homeX: state.bobber.x, homeY: state.bobber.y + 26,
    surge: 0, surgeTimer: 0.7 + Math.random(),
    leapTimer: 1.2, leapAge: 99, dir: -1
  };
  state.tension = 0.46;
  state.slackTimer = 0;
  state.reelHeld = false;
  state.mode = "reeling";
  state.shake = 5;
  LT4.spawnSplash(state, state.bobber.x, state.bobber.y, 1.15);
  LT4.SoundEffects.playHookSet();
  LT4.SoundEffects.playSplash(true);
  return true;
};
LT4.updateReelingFight = function updateReelingFight(state, dt) {
  const hooked = state.hooked;
  if (!hooked) { state.mode = "idle"; return; }
  const stats = LT4.derivedStats(state);
  hooked.surgeTimer -= dt;
  if (hooked.surgeTimer <= 0) {
    hooked.surgeTimer = 0.75 + Math.random() * 1.15;
    hooked.surge = (Math.random() < 0.62 ? 1 : -0.55) * (0.5 + Math.random() * 0.8) *
      (0.72 + hooked.species.rarity * 0.14);
    if (hooked.surge > 0.75) LT4.spawnSplash(state, hooked.x, Math.min(hooked.y, 640), 0.7);
  }
  hooked.surge *= Math.pow(0.32, dt);
  const staminaShare = Math.max(0, hooked.stamina / hooked.maxStamina);
  const fishPull = hooked.surge * (0.35 + staminaShare * 0.75);
  if (state.reelHeld) {
    state.tension += dt * (0.62 + fishPull * 0.55);
    const inGreen = state.tension >= stats.tensionLow && state.tension <= stats.tensionHigh;
    hooked.stamina -= dt * (inGreen ? 19 : 10) * stats.reelPower;
    hooked.x -= dt * (inGreen ? 34 : 19) * stats.reelPower;
    if (Math.random() < dt * 9) LT4.SoundEffects.playReelClick();
  } else {
    state.tension -= dt * (0.58 - fishPull * 0.34);
    hooked.stamina += dt * 1.7;
    hooked.x += dt * (7 + Math.max(0, fishPull) * 26);
  }
  state.tension = Math.max(0, Math.min(1.08, state.tension));
  hooked.stamina = Math.min(hooked.maxStamina, hooked.stamina);
  hooked.x = Math.min(hooked.homeX + 40, hooked.x);
  /* The fish works its way up as it tires, leaping when it still has fight. */
  const targetY = 612 - (1 - staminaShare) * 96;
  hooked.y += (targetY - hooked.y) * Math.min(1, dt * 2.4);
  hooked.leapTimer -= dt;
  hooked.leapAge += dt;
  if (hooked.leapTimer <= 0 && staminaShare > 0.22) {
    hooked.leapTimer = 1.5 + Math.random() * 1.8;
    hooked.leapAge = 0;
    LT4.spawnSplash(state, hooked.x, 606, 0.95);
    LT4.SoundEffects.playSplash(true);
  }
  if (state.tension > 0.9 && Math.random() < dt * 6) LT4.SoundEffects.playLineStrain();
  if (state.tension < 0.14) state.slackTimer += dt; else state.slackTimer = 0;
  if (state.tension >= 1.0) return LT4.loseHookedFish(state, "The line snapped! Ease off when it sings red.");
  if (state.slackTimer > 1.5) return LT4.loseHookedFish(state, "Too much slack — it shook the hook free.");
  if (hooked.stamina <= 0 || hooked.x <= 392) return LT4.landHookedFish(state);
};
LT4.loseHookedFish = function loseHookedFish(state, reason) {
  const name = state.hooked ? state.hooked.species.name : "fish";
  LT4.spawnSplash(state, state.hooked ? state.hooked.x : 600, 606, 1.1);
  state.hooked = null;
  state.escapes += 1;
  state.combo = 0;
  state.mode = "message";
  LT4.showMessage(state, "The " + name + " escaped. " + reason, "bad");
  LT4.SoundEffects.playEscape();
};
LT4.landHookedFish = function landHookedFish(state) {
  const hooked = state.hooked;
  const coins = LT4.coinsForCatch(hooked.species, hooked.kg);
  const isNewSpecies = !state.logbook[hooked.species.id];
  state.lastCatch = { species: hooked.species, kg: hooked.kg, coins: coins, isNewSpecies: isNewSpecies };
  LT4.recordCatch(state, hooked.species, hooked.kg, coins);
  state.hooked = null;
  state.mode = "caught";
  state.shake = 3;
  for (let i = 0; i < 26; i++) {
    state.particles.push({
      x: 470 + (Math.random() - 0.5) * 240, y: 300 + (Math.random() - 0.5) * 90,
      vx: (Math.random() - 0.5) * 130, vy: -40 - Math.random() * 110,
      r: 2.4 + Math.random() * 3.6, born: state.time, life: 0.9 + Math.random() * 0.7,
      color: ["#ffcf4d", "#7fd8c9", "#ff9d5c", "#ffffff"][i % 4], gravity: 190
    });
  }
  LT4.SoundEffects.playCatchChime(hooked.species.rarity);
  LT4.SoundEffects.playCoin();
  LT4.saveProgress(state);
};
LT4.dismissCatchCard = function dismissCatchCard(state) {
  if (state.mode !== "caught") return false;
  state.mode = "idle";
  state.lastCatch = null;
  return true;
};
LT4.switchSpot = function switchSpot(state, spotId) {
  if (state.spotId === spotId) return;
  if (["charging", "casting", "waiting", "bite", "reeling"].indexOf(state.mode) >= 0) {
    LT4.showMessage(state, "Finish this cast before moving spots.", "bad");
    return;
  }
  state.spotId = spotId;
  state.mode = "idle";
  const spot = LT4.spotById(spotId);
  LT4.showMessage(state, spot.name + " — " + spot.description, "info");
  LT4.seedAmbientLife(state);
  LT4.SoundEffects.playUiTap();
  LT4.saveProgress(state);
};

/* Hooked fish: thrashes at the surface, leaps clear, line to its mouth. */
LT4.paintHookedFish = function paintHookedFish(ctx, state) {
  if (state.mode !== "reeling" || !state.hooked) return;
  const hooked = state.hooked;
  const leap = hooked.leapAge < 0.72 ? Math.sin((hooked.leapAge / 0.72) * Math.PI) : 0;
  const surfaceY = 606;
  const fishY = hooked.y - leap * 118;
  const fishSize = 92 + Math.min(90, hooked.kg * 15) + hooked.species.rarity * 7;
  hooked.drawX = hooked.x;
  hooked.drawY = fishY;
  hooked.drawSize = fishSize;
  /* Shadow and churned water under the fight. */
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = "#0b2a40";
  ctx.beginPath();
  ctx.ellipse(hooked.x, surfaceY + 34, fishSize * 0.62, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (leap < 0.25) {
    ctx.save();
    ctx.globalAlpha = 0.9;
    LT4.drawFishShape(ctx, hooked.species, hooked.x, Math.min(fishY, surfaceY + 30),
      fishSize, -1, state.time * 11, false);
    ctx.restore();
    ctx.fillStyle = "rgba(234,247,255,.75)";
    for (let i = 0; i < 7; i++) {
      const foamX = hooked.x - fishSize * 0.4 + i * fishSize * 0.14;
      const foamY = surfaceY + Math.sin(state.time * 9 + i * 1.7) * 5;
      ctx.beginPath(); ctx.arc(foamX, foamY, 5 + (i % 3) * 2.4, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.save();
    ctx.translate(hooked.x, fishY);
    ctx.rotate(-0.5 + leap * 0.35);
    ctx.translate(-hooked.x, -fishY);
    LT4.drawFishShape(ctx, hooked.species, hooked.x, fishY, fishSize, -1, state.time * 13, false);
    ctx.restore();
  }
  /* Hook glint at the fish's mouth. */
  const mouthX = hooked.x - fishSize * 0.5;
  ctx.strokeStyle = "#e8ecf7";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(mouthX, fishY + 4, 7, -0.4, 2.4); ctx.stroke();
};
LT4.paintCastPreview = function paintCastPreview(ctx, state) {
  if (state.mode !== "charging") return;
  const tip = LT4.rodTipPosition(state);
  const stats = LT4.derivedStats(state);
  const landX = 430 + state.power * (stats.maxCastX - 430);
  const landY = 540 + state.power * 128;
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,.75)";
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 13]);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = tip.x + (landX - tip.x) * t;
    const y = tip.y + (landY - tip.y) * t - Math.sin(t * Math.PI) * (210 + state.power * 90);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
};
LT4.updateAmbientLife = function updateAmbientLife(state, dt) {
  for (const fish of state.ambientFish) {
    if (fish.targetX !== undefined && state.mode === "waiting") {
      const dx = fish.targetX - fish.x;
      const dy = fish.targetY - fish.y;
      fish.x += Math.max(-1, Math.min(1, dx / 60)) * fish.speed * dt * 1.7;
      fish.y += Math.max(-1, Math.min(1, dy / 60)) * fish.speed * dt;
      fish.dir = dx >= 0 ? 1 : -1;
    } else {
      fish.x += fish.dir * fish.speed * dt;
      if (fish.x > 940) fish.dir = -1;
      if (fish.x < 372) fish.dir = 1;
    }
  }
  for (const cloud of state.clouds) {
    cloud.x += cloud.speed * dt;
    if (cloud.x > 1420) cloud.x = -140;
  }
  for (const bird of state.birds) {
    bird.x += bird.speed * dt;
    bird.y += Math.sin(state.time * 2 + bird.flap) * dt * 7;
    if (bird.x > 1360) { bird.x = -60; bird.y = 70 + Math.random() * 140; }
  }
  state.bubbles = state.bubbles.filter((b) => {
    b.y -= b.speed * dt;
    b.x += Math.sin(state.time * 4 + b.r) * dt * 9;
    return b.y > LT4.HORIZON_Y + 18;
  });
  state.particles = state.particles.filter((p) => state.time - p.born <= p.life);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.gravity || 400) * dt;
  }
  state.ripples = state.ripples.filter((r) => state.time - r.born <= 1.8);
  if (Math.random() < dt * 0.55 && state.mode !== "reeling") {
    const jumpX = 450 + Math.random() * 440;
    state.ripples.push({ x: jumpX, y: 520 + Math.random() * 190, born: state.time });
  }
};
