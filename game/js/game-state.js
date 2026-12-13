"use strict";
/* Lantern Tide state: one plain object holds the whole day — catches, coins,
   upgrades, quests and the current cast — so painters only ever read it. */
window.LanternTide = window.LanternTide || {};

LanternTide.createFreshState = function createFreshState() {
  return {
    mode: "idle",            // idle | charging | casting | waiting | bite | reeling | caught | message
    spotId: "dawn",
    time: 0,
    dayClock: 6.2,           // hours; advances a little with every catch
    paused: false,
    panel: "log",            // log | logbook | shop | help | none  (side log is the default)
    coins: 25,
    coinsEarned: 0,
    catchCount: 0,
    totalKg: 0,
    bestKg: 0,
    bestName: "",
    rareCount: 0,
    spotsCaught: {},
    logbook: {},             // speciesId -> {count, bestKg}
    recentCatches: [],       // newest first, for the side log
    upgrades: { rod: 0, line: 0, bait: 0, lantern: 0 },
    questsDone: {},
    questToasts: [],
    power: 0,
    powerDirection: 1,
    aimX: 690,
    bobber: { x: 330, y: 470, vx: 0, vy: 0, landed: false, splashAge: 99 },
    castFrom: { x: 338, y: 372 },
    castTarget: { x: 690, y: 600 },
    waitTimer: 0,
    biteTimer: 0,
    nibbleTimer: 0,
    hooked: null,            // {species, kg, stamina, maxStamina, distance, surge, surgeTimer}
    tension: 0.42,
    slackTimer: 0,
    reelHeld: false,
    lastCatch: null,
    message: "",
    messageTimer: 0,
    messageKind: "info",
    ambientFish: [],
    ripples: [],
    bubbles: [],
    particles: [],
    birds: [],
    clouds: [],
    shake: 0,
    combo: 0,
    castsMade: 0,
    escapes: 0
  };
};

LanternTide.seedAmbientLife = function seedAmbientLife(state) {
  state.ambientFish = [];
  const pool = LanternTide.FISH_SPECIES;
  for (let i = 0; i < 9; i++) {
    state.ambientFish.push({
      species: pool[(i * 3 + 1) % pool.length],
      x: 380 + Math.random() * 520,
      y: 500 + Math.random() * 240,
      speed: 14 + Math.random() * 26,
      dir: Math.random() < 0.5 ? -1 : 1,
      size: 34 + Math.random() * 46,
      wobble: Math.random() * Math.PI * 2
    });
  }
  state.clouds = [];
  for (let i = 0; i < 6; i++) {
    state.clouds.push({ x: Math.random() * 1280, y: 46 + Math.random() * 150,
      scale: 0.7 + Math.random() * 1.1, speed: 4 + Math.random() * 7 });
  }
  state.birds = [];
  for (let i = 0; i < 5; i++) {
    state.birds.push({ x: Math.random() * 1280, y: 80 + Math.random() * 130,
      speed: 26 + Math.random() * 22, flap: Math.random() * Math.PI * 2 });
  }
};

LanternTide.upgradeLevel = function upgradeLevel(state, id) {
  return state.upgrades[id] || 0;
};
/* Derived stats: each upgrade track changes one honest number the loop uses. */
LanternTide.derivedStats = function derivedStats(state) {
  const rod = LanternTide.upgradeLevel(state, "rod");
  const line = LanternTide.upgradeLevel(state, "line");
  const bait = LanternTide.upgradeLevel(state, "bait");
  const lantern = LanternTide.upgradeLevel(state, "lantern");
  return {
    maxCastX: 760 + rod * 62,
    tensionLow: 0.34 - line * 0.045,
    tensionHigh: 0.72 + line * 0.045,
    biteWaitMin: Math.max(1.1, 3.4 - bait * 0.65),
    biteWaitMax: Math.max(2.4, 7.5 - bait * 1.15),
    biteWindow: 1.05 + bait * 0.14,
    lanternLevel: lantern,
    reelPower: 1 + rod * 0.16
  };
};

LanternTide.recordCatch = function recordCatch(state, species, kg, coins) {
  state.catchCount += 1;
  state.totalKg = Math.round((state.totalKg + kg) * 100) / 100;
  state.coins += coins;
  state.coinsEarned += coins;
  if (kg > state.bestKg) { state.bestKg = kg; state.bestName = species.name; }
  if (species.rarity >= 3) state.rareCount += 1;
  state.spotsCaught[state.spotId] = true;
  const entry = state.logbook[species.id] || { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, kg);
  state.logbook[species.id] = entry;
  state.recentCatches.unshift({
    speciesId: species.id, name: species.name, kg: kg, coins: coins,
    rarity: species.rarity, spotId: state.spotId
  });
  state.recentCatches = state.recentCatches.slice(0, 8);
  state.dayClock = Math.min(23.4, state.dayClock + 0.35 + kg * 0.05);
  state.combo += 1;
  LanternTide.checkQuests(state);
};

LanternTide.questMetricValue = function questMetricValue(state, metric) {
  if (metric === "catches") return state.catchCount;
  if (metric === "rare") return state.rareCount;
  if (metric === "coinsEarned") return state.coinsEarned;
  if (metric === "spotsCaught") return Object.keys(state.spotsCaught).length;
  if (metric === "bestKg") return state.bestKg;
  if (metric === "species") return Object.keys(state.logbook).length;
  return 0;
};
LanternTide.checkQuests = function checkQuests(state) {
  for (const quest of LanternTide.DAY_QUESTS) {
    if (state.questsDone[quest.id]) continue;
    if (LanternTide.questMetricValue(state, quest.metric) >= quest.target) {
      state.questsDone[quest.id] = true;
      state.coins += quest.reward;
      state.questToasts.push({ text: "Quest complete: " + quest.name + "  +" + quest.reward + " coins", age: 0 });
      LanternTide.SoundEffects.playQuestDone();
    }
  }
};

LanternTide.buyUpgrade = function buyUpgrade(state, upgradeId) {
  const upgrade = LanternTide.SHOP_UPGRADES.find((u) => u.id === upgradeId);
  if (!upgrade) return false;
  const level = LanternTide.upgradeLevel(state, upgradeId);
  if (level >= upgrade.prices.length) { LanternTide.SoundEffects.playDenied(); return false; }
  const price = upgrade.prices[level];
  if (state.coins < price) { LanternTide.SoundEffects.playDenied(); return false; }
  state.coins -= price;
  state.upgrades[upgradeId] = level + 1;
  LanternTide.SoundEffects.playBuy();
  LanternTide.showMessage(state, upgrade.name + " upgraded: " + upgrade.levels[level + 1], "good");
  return true;
};

LanternTide.showMessage = function showMessage(state, text, kind) {
  state.message = text;
  state.messageKind = kind || "info";
  state.messageTimer = 2.6;
};

LanternTide.saveProgress = function saveProgress(state) {
  try {
    const data = {
      coins: state.coins, coinsEarned: state.coinsEarned, catchCount: state.catchCount,
      totalKg: state.totalKg, bestKg: state.bestKg, bestName: state.bestName,
      rareCount: state.rareCount, spotsCaught: state.spotsCaught, logbook: state.logbook,
      recentCatches: state.recentCatches, upgrades: state.upgrades,
      questsDone: state.questsDone, spotId: state.spotId, dayClock: state.dayClock
    };
    window.localStorage.setItem("lantern-tide-progress", JSON.stringify(data));
  } catch (err) { /* storage may be unavailable from file:// — the day still plays */ }
};
LanternTide.loadProgress = function loadProgress(state) {
  try {
    const raw = window.localStorage.getItem("lantern-tide-progress");
    if (!raw) return false;
    const data = JSON.parse(raw);
    Object.assign(state, data);
    state.mode = "idle";
    state.hooked = null;
    state.panel = "log";
    return true;
  } catch (err) { return false; }
};
LanternTide.resetProgress = function resetProgress(state) {
  try { window.localStorage.removeItem("lantern-tide-progress"); } catch (err) { /* ignore */ }
  const fresh = LanternTide.createFreshState();
  Object.assign(state, fresh);
  LanternTide.seedAmbientLife(state);
};
LanternTide.formatClock = function formatClock(hours) {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
};
