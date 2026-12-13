"use strict";
/* Lantern Tide fish catalog: every species, spot, upgrade and quest in one place.
   Colours are hand-picked per species so the logbook reads like a field guide. */
window.LanternTide = window.LanternTide || {};

LanternTide.FISH_SPECIES = [
  { id: "ember-minnow", name: "Ember Minnow", rarity: 1, minKg: 0.08, maxKg: 0.42, coins: 6,
    body: "#f6a04d", belly: "#ffe3ae", fin: "#d95f43", pattern: "stripe", spots: ["dawn", "marsh"],
    blurb: "A thumb-sized spark that darts between the pier posts." },
  { id: "glassfin-dace", name: "Glassfin Dace", rarity: 1, minKg: 0.12, maxKg: 0.65, coins: 8,
    body: "#9fd8d2", belly: "#eefbf2", fin: "#5aa7a0", pattern: "plain", spots: ["dawn", "marsh", "moon"],
    blurb: "Its fins are clear as window ice on a cold morning." },
  { id: "copper-bream", name: "Copper Bream", rarity: 1, minKg: 0.35, maxKg: 1.60, coins: 12,
    body: "#c97b4a", belly: "#f4cf9a", fin: "#8f4f2e", pattern: "scales", spots: ["dawn", "marsh"],
    blurb: "Round as a kettle lid and twice as stubborn." },
  { id: "reed-pike", name: "Reed Pike", rarity: 2, minKg: 0.80, maxKg: 3.40, coins: 22,
    body: "#5f8f52", belly: "#dce8a8", fin: "#3d6338", pattern: "spots", spots: ["marsh"],
    blurb: "Lies perfectly still among the reeds, then it does not." },
  { id: "sunscale-perch", name: "Sunscale Perch", rarity: 2, minKg: 0.30, maxKg: 1.45, coins: 20,
    body: "#f2c14e", belly: "#fff0bd", fin: "#e07b39", pattern: "bars", spots: ["dawn", "marsh"],
    blurb: "Every scale catches the light like a struck match." },
  { id: "bubble-catfish", name: "Bubble Catfish", rarity: 2, minKg: 1.10, maxKg: 4.80, coins: 28,
    body: "#6b7fa3", belly: "#cfd9e8", fin: "#47597a", pattern: "plain", spots: ["marsh", "moon"],
    blurb: "Blows a neat ring of bubbles before it takes the bait." },
  { id: "lantern-koi", name: "Lantern Koi", rarity: 3, minKg: 0.70, maxKg: 2.90, coins: 46,
    body: "#f4f1e6", belly: "#ffffff", fin: "#e4572e", pattern: "patches", spots: ["dawn", "moon"],
    blurb: "White and ember-red, it glows against dark water." },
  { id: "mist-carp", name: "Mist Carp", rarity: 3, minKg: 1.60, maxKg: 6.20, coins: 52,
    body: "#a8b8b0", belly: "#e8efe4", fin: "#71857b", pattern: "scales", spots: ["dawn", "marsh"],
    blurb: "Old, slow and wise; it has seen a thousand hooks." },
  { id: "velvet-eel", name: "Velvet Eel", rarity: 3, minKg: 0.55, maxKg: 2.40, coins: 50,
    body: "#4a3f66", belly: "#9a8fc0", fin: "#2e2745", pattern: "stripe", spots: ["moon"],
    blurb: "A ribbon of dusk that ties knots in your line." },
  { id: "starbelly-trout", name: "Starbelly Trout", rarity: 3, minKg: 0.45, maxKg: 2.10, coins: 55,
    body: "#7fb2c9", belly: "#fdf6d8", fin: "#4d7f99", pattern: "stars", spots: ["dawn", "moon"],
    blurb: "Pale stars dust its belly, brighter after dark." },
  { id: "thornback-bass", name: "Thornback Bass", rarity: 4, minKg: 1.40, maxKg: 5.60, coins: 85,
    body: "#3f6d5a", belly: "#cfe3b8", fin: "#27493b", pattern: "bars", spots: ["marsh", "moon"],
    blurb: "Fights in short, furious rushes toward the reeds." },
  { id: "pearl-loach", name: "Pearl Loach", rarity: 4, minKg: 0.25, maxKg: 0.95, coins: 95,
    body: "#f2e3ee", belly: "#ffffff", fin: "#c99bc4", pattern: "spots", spots: ["moon", "dawn"],
    blurb: "Small, luminous and almost never where you cast." },
  { id: "aurora-salmon", name: "Aurora Salmon", rarity: 4, minKg: 2.20, maxKg: 7.80, coins: 120,
    body: "#e88ca0", belly: "#ffe9ec", fin: "#7fc8a9", pattern: "stripe", spots: ["dawn", "moon"],
    blurb: "Pink and green fire runs down its flanks." },
  { id: "midnight-sturgeon", name: "Midnight Sturgeon", rarity: 5, minKg: 4.50, maxKg: 14.0, coins: 210,
    body: "#33415c", belly: "#93a5c4", fin: "#1d2739", pattern: "scales", spots: ["moon"],
    blurb: "An armoured shadow from the deepest part of the cove." },
  { id: "golden-lanternfish", name: "Golden Lanternfish", rarity: 5, minKg: 0.90, maxKg: 3.10, coins: 260,
    body: "#ffcf4d", belly: "#fff3c4", fin: "#f08c1e", pattern: "glow", spots: ["dawn", "marsh", "moon"],
    blurb: "Legend says it carries the first lantern ever lit here." }
];

LanternTide.FISHING_SPOTS = [
  { id: "dawn", name: "Lantern Dock", timeLabel: "Dawn", keyHint: "1",
    skyTop: "#3d5a8f", skyMid: "#e8875a", skyLow: "#ffd98a", sun: "#fff3c4",
    hillFar: "#5b6fa6", hillNear: "#33456e", waterTop: "#f2a65a", waterDeep: "#1d4e6e",
    pier: "#6e4a2f", accent: "#ffb84d", description: "Paper lanterns, first light, hungry koi." },
  { id: "marsh", name: "Reed Marsh", timeLabel: "Midday", keyHint: "2",
    skyTop: "#4fa8d8", skyMid: "#9fd8e8", skyLow: "#eaf7d8", sun: "#fffbe8",
    hillFar: "#7fb069", hillNear: "#4a7c59", waterTop: "#7fc8a9", waterDeep: "#1f5f5b",
    pier: "#7a5c38", accent: "#8fd14f", description: "Tall reeds, dragonflies and ambush pike." },
  { id: "moon", name: "Moonlit Cove", timeLabel: "Night", keyHint: "3",
    skyTop: "#0d1b3e", skyMid: "#27406e", skyLow: "#5a6fa8", sun: "#f4f1de",
    hillFar: "#2c3e66", hillNear: "#16233f", waterTop: "#3a5a8c", waterDeep: "#0b1e3a",
    pier: "#4a3524", accent: "#ffe9a8", description: "Moon silver on black water; rare things rise." }
];

LanternTide.SHOP_UPGRADES = [
  { id: "rod", name: "Willow Rod", icon: "rod", prices: [40, 90, 180],
    levels: ["Bamboo starter", "Bent willow", "Carbon weave", "Master's willow"],
    effect: "Cast further out" },
  { id: "line", name: "Silk Line", icon: "line", prices: [35, 80, 160],
    levels: ["Twine", "Braided silk", "Spider-silk", "Moonthread"],
    effect: "Wider green tension zone" },
  { id: "bait", name: "Honey Bait", icon: "bait", prices: [30, 70, 140],
    levels: ["Plain crumb", "Honey crumb", "Firefly paste", "Lantern lure"],
    effect: "Fish bite sooner" },
  { id: "lantern", name: "Brass Lantern", icon: "lantern", prices: [45, 100, 200],
    levels: ["Candle stub", "Paper lantern", "Brass lantern", "Aurora lamp"],
    effect: "Rare fish draw near" }
];

LanternTide.DAY_QUESTS = [
  { id: "first-five", name: "Warm hands", goal: "Catch 5 fish", target: 5, reward: 30, metric: "catches" },
  { id: "rare-one", name: "A flash of colour", goal: "Land a ★★★ fish", target: 1, reward: 45, metric: "rare" },
  { id: "coin-jar", name: "Coin jar", goal: "Earn 150 coins", target: 150, reward: 40, metric: "coinsEarned" },
  { id: "three-spots", name: "Round the lake", goal: "Catch at 3 spots", target: 3, reward: 60, metric: "spotsCaught" },
  { id: "heavy", name: "Heavy arms", goal: "Land a 3 kg fish", target: 3, reward: 55, metric: "bestKg" },
  { id: "full-log", name: "Field guide", goal: "Log 8 species", target: 8, reward: 90, metric: "species" }
];

LanternTide.speciesById = function speciesById(id) {
  for (const fish of LanternTide.FISH_SPECIES) if (fish.id === id) return fish;
  return LanternTide.FISH_SPECIES[0];
};
LanternTide.spotById = function spotById(id) {
  for (const spot of LanternTide.FISHING_SPOTS) if (spot.id === id) return spot;
  return LanternTide.FISHING_SPOTS[0];
};
LanternTide.rarityStars = function rarityStars(rarity) {
  return "★★★★★".slice(0, rarity) + "☆☆☆☆☆".slice(0, 5 - rarity);
};
LanternTide.rarityWord = function rarityWord(rarity) {
  return ["", "Common", "Uncommon", "Rare", "Epic", "Legendary"][rarity] || "Common";
};
/* Weighted pick: common fish dominate, lantern light tilts the table to rarities. */
LanternTide.pickSpeciesForSpot = function pickSpeciesForSpot(spotId, lanternLevel, luck) {
  const pool = LanternTide.FISH_SPECIES.filter((f) => f.spots.indexOf(spotId) >= 0);
  let total = 0;
  const weights = pool.map((fish) => {
    const base = [0, 30, 17, 8, 3.2, 1.1][fish.rarity];
    const glow = 1 + lanternLevel * 0.55 * (fish.rarity - 1);
    const w = base * glow * (0.75 + luck * 0.5);
    total += w;
    return w;
  });
  let roll = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[0];
};
LanternTide.rollWeightKg = function rollWeightKg(species, distanceBonus) {
  const skew = Math.pow(Math.random(), 1.6);
  const kg = species.minKg + (species.maxKg - species.minKg) * Math.min(1, skew + distanceBonus);
  return Math.round(kg * 100) / 100;
};
LanternTide.coinsForCatch = function coinsForCatch(species, kg) {
  const sizeShare = (kg - species.minKg) / Math.max(0.01, species.maxKg - species.minKg);
  return Math.max(2, Math.round(species.coins * (0.65 + sizeShare * 0.9)));
};
