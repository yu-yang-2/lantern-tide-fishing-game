"use strict";
/* Lantern Tide interface painter: title HUD, catch counter, side day-log,
   full logbook, tackle shop, quest strip, meters and the catch result card.
   Clickable regions are recorded in LanternTide.clickRegions each frame. */
window.LanternTide = window.LanternTide || {};
const LT3 = LanternTide;
LT3.clickRegions = [];

LT3.registerClick = function registerClick(id, x, y, w, h, data) {
  LT3.clickRegions.push({ id: id, x: x, y: y, w: w, h: h, data: data || null });
};
LT3.panelCard = function panelCard(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.shadowColor = "rgba(10,18,32,.45)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  LT3.fillRounded(ctx, x, y, w, h, 18, "rgba(22,36,58," + (alpha || 0.92) + ")");
  ctx.restore();
  ctx.strokeStyle = "rgba(255,217,138,.55)";
  ctx.lineWidth = 2;
  LT3.roundedRectPath(ctx, x, y, w, h, 18);
  ctx.stroke();
};
LT3.coinIcon = function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c98a1b";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 2.5, 0, Math.PI * 2); ctx.stroke();
  LT3.drawText(ctx, "¢", x, y + 1, r * 1.25, "#8a5a12", "center", "900");
};
LT3.fishIcon = function fishIcon(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color || "#ffd98a";
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, 0);
  ctx.quadraticCurveTo(0, -size * 0.42, size * 0.5, 0);
  ctx.quadraticCurveTo(0, size * 0.42, -size * 0.5, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.lineTo(-size * 0.78, -size * 0.34);
  ctx.lineTo(-size * 0.78, size * 0.34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#22314d";
  ctx.beginPath(); ctx.arc(size * 0.28, -size * 0.06, size * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};

LT3.paintTopHud = function paintTopHud(ctx, state, spot) {
  LT3.clickRegions = [];
  /* Title plaque, top left. */
  LT3.panelCard(ctx, 18, 16, 330, 86, 0.88);
  LT3.drawText(ctx, "LANTERN TIDE", 38, 48, 37, "#ffd98a", "left", "900");
  LT3.drawText(ctx, spot.name + "  ·  " + spot.timeLabel + "  ·  " + LT3.formatClock(state.dayClock),
    40, 80, 19, "#cfe3f5", "left", "700");
  /* Catch counter and coin purse, top centre — big enough to read as a thumbnail. */
  LT3.panelCard(ctx, 372, 16, 470, 86, 0.88);
  LT3.fishIcon(ctx, 424, 50, 46, "#7fd8c9");
  LT3.drawText(ctx, state.catchCount + " caught", 462, 48, 36, "#ffffff", "left", "900");
  LT3.drawText(ctx, state.totalKg.toFixed(2) + " kg total" +
    (state.bestName ? "  ·  best " + state.bestKg.toFixed(2) + " kg" : ""),
    462, 80, 18, "#cfe3f5", "left", "700");
  LT3.coinIcon(ctx, 704, 50, 17);
  LT3.drawText(ctx, String(state.coins), 730, 50, 34, "#ffcf4d", "left", "900");
  LT3.drawText(ctx, "coins", 732, 80, 17, "#cfe3f5", "left", "700");
  /* Spot tabs, top right. */
  LT3.FISHING_SPOTS.forEach((s, i) => {
    const x = 866 + i * 132;
    const active = s.id === state.spotId;
    LT3.fillRounded(ctx, x, 16, 124, 52, 14, active ? "#ffcf4d" : "rgba(22,36,58,.88)");
    ctx.strokeStyle = "rgba(255,217,138,.6)";
    ctx.lineWidth = 2;
    LT3.roundedRectPath(ctx, x, 16, 124, 52, 14); ctx.stroke();
    LT3.drawText(ctx, s.name, x + 62, 35, 17.5, active ? "#5a3a10" : "#ffffff", "center", "800");
    LT3.drawText(ctx, s.timeLabel + "  [" + s.keyHint + "]", x + 62, 55, 14.5,
      active ? "#7a5218" : "#a9c4de", "center", "700");
    LT3.registerClick("spot", x, 16, 124, 52, s.id);
  });
  /* Small utility buttons under the spot tabs. */
  const buttons = [
    { id: "panel-logbook", label: "Logbook [L]" },
    { id: "panel-shop", label: "Shop [B]" },
    { id: "panel-help", label: "Help [H]" }
  ];
  buttons.forEach((b, i) => {
    const x = 866 + i * 132;
    const active = (b.id === "panel-logbook" && state.panel === "logbook") ||
      (b.id === "panel-shop" && state.panel === "shop") ||
      (b.id === "panel-help" && state.panel === "help");
    LT3.fillRounded(ctx, x, 76, 124, 34, 11, active ? "#e4572e" : "rgba(22,36,58,.82)");
    LT3.drawText(ctx, b.label, x + 62, 94, 16, "#ffffff", "center", "800");
    LT3.registerClick(b.id, x, 76, 124, 34);
  });
};

LT3.paintQuestStrip = function paintQuestStrip(ctx, state) {
  const open = LT3.DAY_QUESTS.filter((q) => !state.questsDone[q.id]).slice(0, 3);
  if (!open.length) return;
  LT3.panelCard(ctx, 18, 116, 330, 34 + open.length * 30, 0.78);
  LT3.drawText(ctx, "DAY QUESTS", 36, 136, 16, "#ffd98a", "left", "900");
  open.forEach((quest, i) => {
    const y = 164 + i * 30;
    const value = LT3.questMetricValue(state, quest.metric);
    const shown = quest.metric === "bestKg" ? value.toFixed(1) : String(Math.floor(value));
    LT3.drawText(ctx, "• " + quest.goal, 36, y, 17, "#ffffff", "left", "700");
    LT3.drawText(ctx, shown + "/" + quest.target + "  +" + quest.reward + "¢", 330, y, 16, "#ffcf4d", "right", "800");
  });
};

LT3.paintSideLog = function paintSideLog(ctx, state) {
  const x = 962, y = 124, w = 300, h = 452;
  LT3.panelCard(ctx, x, y, w, h, 0.9);
  LT3.drawText(ctx, "DAY LOG", x + 20, y + 34, 24, "#ffd98a", "left", "900");
  LT3.drawText(ctx, state.catchCount + " fish · " + state.coinsEarned + "¢",
    x + w - 18, y + 34, 16, "#cfe3f5", "right", "700");
  ctx.strokeStyle = "rgba(255,217,138,.4)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 20, y + 56); ctx.lineTo(x + w - 20, y + 56); ctx.stroke();
  if (!state.recentCatches.length) {
    LT3.drawText(ctx, "Nothing yet — cast a line!", x + w / 2, y + 110, 19, "#cfe3f5", "center", "700");
    LT3.drawText(ctx, "Hold Space, release to cast.", x + w / 2, y + 142, 17, "#8fb0cc", "center", "600");
  }
  state.recentCatches.slice(0, 6).forEach((entry, i) => {
    const rowY = y + 88 + i * 46;
    const species = LT3.speciesById(entry.speciesId);
    LT3.fillRounded(ctx, x + 14, rowY - 20, w - 28, 40, 10,
      i === 0 ? "rgba(255,207,77,.20)" : "rgba(255,255,255,.06)");
    LT3.drawFishShape(ctx, species, x + 52, rowY, 56, 1, state.time * 5 + i, false);
    LT3.drawText(ctx, entry.name, x + 92, rowY - 8, 17.5, "#ffffff", "left", "800");
    LT3.drawText(ctx, entry.kg.toFixed(2) + " kg · " + "★".repeat(entry.rarity),
      x + 92, rowY + 11, 14.5, "#ffd98a", "left", "700");
    LT3.drawText(ctx, "+" + entry.coins + "¢", x + w - 24, rowY, 18, "#ffcf4d", "right", "900");
  });
  const summaryY = y + h - 74;
  ctx.strokeStyle = "rgba(255,217,138,.4)";
  ctx.beginPath(); ctx.moveTo(x + 20, summaryY - 14); ctx.lineTo(x + w - 20, summaryY - 14); ctx.stroke();
  const speciesLogged = Object.keys(state.logbook).length;
  LT3.drawText(ctx, "Species logged  " + speciesLogged + " / " + LT3.FISH_SPECIES.length,
    x + 22, summaryY + 8, 17.5, "#ffffff", "left", "800");
  LT3.drawText(ctx, "Best  " + (state.bestName || "—") + (state.bestName ? " " + state.bestKg.toFixed(2) + " kg" : ""),
    x + 22, summaryY + 36, 16, "#cfe3f5", "left", "700");
  /* Shop teaser button at the foot of the log. */
  LT3.fillRounded(ctx, x + 16, y + h - 0, 0, 0, 0, "transparent");
};

LT3.paintPowerMeter = function paintPowerMeter(ctx, state) {
  if (state.mode !== "charging") return;
  const x = 430, y = 688, w = 420, h = 34;
  LT3.panelCard(ctx, x - 18, y - 44, w + 36, 96, 0.9);
  LT3.drawText(ctx, "CAST POWER — release to throw!", x + w / 2, y - 22, 20, "#ffd98a", "center", "900");
  LT3.fillRounded(ctx, x, y, w, h, 12, "rgba(255,255,255,.14)");
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#7fd8c9"); grad.addColorStop(0.6, "#ffcf4d"); grad.addColorStop(1, "#e4572e");
  LT3.fillRounded(ctx, x + 3, y + 3, (w - 6) * state.power, h - 6, 9, grad);
  LT3.drawText(ctx, Math.round(state.power * 100) + "%", x + w / 2, y + h / 2 + 1, 20, "#22314d", "center", "900");
  /* Landing marker preview on the water. */
  const stats = LT3.derivedStats(state);
  const landX = 430 + state.power * (stats.maxCastX - 430);
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.ellipse(landX, 606, 34, 11, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  LT3.drawText(ctx, "landing spot", landX, 578, 16, "#ffffff", "center", "800");
};

LT3.paintTensionMeter = function paintTensionMeter(ctx, state) {
  if (state.mode !== "reeling" || !state.hooked) return;
  const stats = LT3.derivedStats(state);
  const x = 400, y = 676, w = 500, h = 30;
  LT3.panelCard(ctx, x - 20, y - 86, w + 40, 156, 0.92);
  const hooked = state.hooked;
  LT3.drawText(ctx, hooked.species.name + " on the line!", x, y - 62, 25, "#ffffff", "left", "900");
  LT3.drawText(ctx, hooked.kg.toFixed(2) + " kg · " + "★".repeat(hooked.species.rarity),
    x + w, y - 62, 19, "#ffd98a", "right", "800");
  /* Fish stamina bar. */
  LT3.drawText(ctx, "Fish stamina", x, y - 32, 15.5, "#a9c4de", "left", "700");
  LT3.fillRounded(ctx, x + 118, y - 42, w - 118, 18, 8, "rgba(255,255,255,.14)");
  const staminaShare = Math.max(0, hooked.stamina / hooked.maxStamina);
  LT3.fillRounded(ctx, x + 120, y - 40, (w - 122) * staminaShare, 14, 6,
    staminaShare > 0.45 ? "#7fd8c9" : staminaShare > 0.2 ? "#ffcf4d" : "#e4572e");
  /* Tension bar with the green safe zone. */
  LT3.fillRounded(ctx, x, y, w, h, 12, "rgba(255,255,255,.14)");
  LT3.fillRounded(ctx, x + w * stats.tensionLow, y + 3, w * (stats.tensionHigh - stats.tensionLow), h - 6, 8, "#57b368");
  LT3.fillRounded(ctx, x + w * stats.tensionHigh, y + 3, w * (1 - stats.tensionHigh), h - 6, 8, "rgba(228,87,46,.75)");
  const needleX = x + w * Math.min(1, Math.max(0, state.tension));
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(needleX - 9, y - 8); ctx.lineTo(needleX + 9, y - 8); ctx.lineTo(needleX, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(needleX - 2.5, y, 5, h);
  LT3.drawText(ctx, "LINE TENSION — hold to reel, release to ease off, stay in the green",
    x + w / 2, y + h + 22, 17, "#cfe3f5", "center", "800");
};

LT3.paintPromptBar = function paintPromptBar(ctx, state) {
  const prompts = {
    idle: "Hold SPACE or mouse to charge a cast  ·  1/2/3 change spot  ·  L logbook  ·  B shop",
    charging: "Release to cast — further casts find bigger fish!",
    casting: "Away it goes…",
    waiting: "Watch the bobber… press SPACE the instant it plunges!",
    bite: "NOW! Press SPACE or click to set the hook!",
    reeling: state.reelHeld ? "Reeling… watch the tension!" : "Hold SPACE or mouse to reel in!",
    caught: "Press SPACE or click to cast again",
    message: "Hold SPACE or mouse to cast again"
  };
  const text = prompts[state.mode] || prompts.idle;
  const urgent = state.mode === "bite";
  const w = Math.min(900, 40 + text.length * 10.4);
  const x = (LT3.WIDTH - w) / 2 - 90;
  LT3.fillRounded(ctx, x, 744, w, 42, 21, urgent ? "#ffcf4d" : "rgba(22,36,58,.88)");
  ctx.strokeStyle = urgent ? "#e4572e" : "rgba(255,217,138,.5)";
  ctx.lineWidth = 2;
  LT3.roundedRectPath(ctx, x, 744, w, 42, 21); ctx.stroke();
  LT3.drawText(ctx, text, x + w / 2, 766, urgent ? 23 : 19.5,
    urgent ? "#7a2d10" : "#ffffff", "center", "900");
};

LT3.paintCatchCard = function paintCatchCard(ctx, state) {
  if (state.mode !== "caught" || !state.lastCatch) return;
  const caught = state.lastCatch;
  const species = caught.species;
  const w = 520, h = 392, x = (LT3.WIDTH - w) / 2 - 110, y = 196;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.5)";
  ctx.shadowBlur = 34;
  const cardGrad = ctx.createLinearGradient(x, y, x, y + h);
  cardGrad.addColorStop(0, "#fff7e0");
  cardGrad.addColorStop(1, "#ffe3ae");
  LT3.fillRounded(ctx, x, y, w, h, 24, cardGrad);
  ctx.restore();
  ctx.strokeStyle = species.rarity >= 4 ? "#ffcf4d" : "#c98a4b";
  ctx.lineWidth = species.rarity >= 4 ? 6 : 3.5;
  LT3.roundedRectPath(ctx, x, y, w, h, 24); ctx.stroke();
  LT3.drawText(ctx, caught.isNewSpecies ? "NEW SPECIES!" : "YOU CAUGHT A FISH!",
    x + w / 2, y + 40, 30, "#8a4b12", "center", "900");
  /* Sunburst behind the fish portrait. */
  ctx.save();
  ctx.translate(x + w / 2, y + 152);
  ctx.rotate(state.time * 0.25);
  ctx.fillStyle = "rgba(255,184,77,.35)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(150, -17); ctx.lineTo(150, 17);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const swim = Math.sin(state.time * 5) * 7;
  LT3.drawFishShape(ctx, species, x + w / 2, y + 152 + swim, 264, 1, state.time * 7, false);
  LT3.drawText(ctx, species.name, x + w / 2, y + 252, 40, "#33415c", "center", "900");
  LT3.drawText(ctx, LT3.rarityStars(species.rarity) + "  " + LT3.rarityWord(species.rarity),
    x + w / 2, y + 290, 24, "#c98a1b", "center", "900");
  LT3.drawText(ctx, caught.kg.toFixed(2) + " kg", x + w / 2 - 118, y + 332, 30, "#33415c", "center", "900");
  LT3.coinIcon(ctx, x + w / 2 + 58, y + 332, 17);
  LT3.drawText(ctx, "+" + caught.coins + " coins", x + w / 2 + 150, y + 332, 27, "#8a5a12", "center", "900");
  LT3.drawText(ctx, species.blurb, x + w / 2, y + 366, 17.5, "#6b5636", "center", "600", "Georgia, serif");
};

LT3.paintLogbookPanel = function paintLogbookPanel(ctx, state, withShop) {
  const w = withShop ? 1080 : 880;
  const x = (LT3.WIDTH - w) / 2, y = 128, h = 560;
  LT3.panelCard(ctx, x, y, w, h, 0.96);
  const logW = withShop ? 640 : w;
  LT3.drawText(ctx, "FIELD LOGBOOK", x + 30, y + 40, 32, "#ffd98a", "left", "900");
  const logged = Object.keys(state.logbook).length;
  LT3.drawText(ctx, logged + " of " + LT3.FISH_SPECIES.length + " species · " +
    state.catchCount + " caught · " + state.totalKg.toFixed(2) + " kg",
    x + logW - 28, y + 40, 18, "#cfe3f5", "right", "700");
  const cols = 3;
  const cellW = (logW - 56) / cols;
  const cellH = 96;
  LT3.FISH_SPECIES.forEach((species, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = x + 28 + col * cellW;
    const cy = y + 74 + row * cellH;
    const entry = state.logbook[species.id];
    LT3.fillRounded(ctx, cx + 4, cy, cellW - 8, cellH - 10, 14,
      entry ? "rgba(255,247,224,.96)" : "rgba(255,255,255,.07)");
    if (entry) {
      LT3.drawFishShape(ctx, species, cx + cellW / 2, cy + 32, 102, 1, state.time * 4 + i, false);
      LT3.drawText(ctx, species.name, cx + cellW / 2, cy + 66, 16.5, "#33415c", "center", "900");
      LT3.drawText(ctx, "×" + entry.count + " · best " + entry.bestKg.toFixed(2) + " kg · " + "★".repeat(species.rarity),
        cx + cellW / 2, cy + 82, 13.5, "#8a6a42", "center", "700");
    } else {
      ctx.save();
      ctx.globalAlpha = 0.85;
      LT3.drawFishShape(ctx, species, cx + cellW / 2, cy + 32, 102, 1, 0, true);
      ctx.restore();
      LT3.drawText(ctx, "? ? ?", cx + cellW / 2, cy + 66, 17, "#8fb0cc", "center", "900");
      LT3.drawText(ctx, LT3.rarityWord(species.rarity) + " · not yet caught",
        cx + cellW / 2, cy + 82, 13.5, "#6f8dab", "center", "700");
    }
  });
  if (withShop) LT3.paintShopColumn(ctx, state, x + logW + 6, y, w - logW - 34, h);
  LT3.paintCloseButton(ctx, x + w - 52, y + 18);
};
LT3.paintShopPanel = function paintShopPanel(ctx, state) {
  const w = 620, x = (LT3.WIDTH - w) / 2, y = 128, h = 560;
  LT3.panelCard(ctx, x, y, w, h, 0.96);
  LT3.paintShopColumn(ctx, state, x + 24, y, w - 48, h);
  LT3.paintCloseButton(ctx, x + w - 52, y + 18);
};
LT3.paintShopColumn = function paintShopColumn(ctx, state, x, y, w, h) {
  LT3.drawText(ctx, "TACKLE SHOP", x + 6, y + 40, 32, "#ffd98a", "left", "900");
  LT3.coinIcon(ctx, x + w - 118, y + 40, 16);
  LT3.drawText(ctx, String(state.coins), x + w - 92, y + 40, 28, "#ffcf4d", "left", "900");
  LT3.SHOP_UPGRADES.forEach((upgrade, i) => {
    const rowY = y + 78 + i * 112;
    const level = LT3.upgradeLevel(state, upgrade.id);
    const maxed = level >= upgrade.prices.length;
    LT3.fillRounded(ctx, x, rowY, w, 100, 16, "rgba(255,255,255,.07)");
    LT3.paintUpgradeIcon(ctx, upgrade.icon, x + 52, rowY + 50, level);
    LT3.drawText(ctx, upgrade.name, x + 104, rowY + 28, 23, "#ffffff", "left", "900");
    LT3.drawText(ctx, upgrade.levels[level], x + 104, rowY + 54, 17, "#ffd98a", "left", "800");
    LT3.drawText(ctx, upgrade.effect, x + 104, rowY + 78, 15.5, "#a9c4de", "left", "600");
    for (let pip = 0; pip < 3; pip++) {
      ctx.fillStyle = pip < level ? "#ffcf4d" : "rgba(255,255,255,.22)";
      ctx.beginPath(); ctx.arc(x + w - 104 + pip * 22, rowY + 24, 8, 0, Math.PI * 2); ctx.fill();
    }
    const btnX = x + w - 128, btnY = rowY + 46, btnW = 112, btnH = 42;
    if (maxed) {
      LT3.fillRounded(ctx, btnX, btnY, btnW, btnH, 12, "rgba(87,179,104,.85)");
      LT3.drawText(ctx, "MAXED", btnX + btnW / 2, btnY + btnH / 2, 18, "#ffffff", "center", "900");
    } else {
      const price = upgrade.prices[level];
      const afford = state.coins >= price;
      LT3.fillRounded(ctx, btnX, btnY, btnW, btnH, 12, afford ? "#e4572e" : "rgba(120,130,145,.7)");
      LT3.coinIcon(ctx, btnX + 26, btnY + btnH / 2, 12);
      LT3.drawText(ctx, String(price), btnX + 66, btnY + btnH / 2, 21, "#ffffff", "center", "900");
      LT3.registerClick("buy", btnX, btnY, btnW, btnH, upgrade.id);
    }
  });
  void h;
};
LT3.paintUpgradeIcon = function paintUpgradeIcon(ctx, icon, x, y, level) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#ffd98a";
  ctx.fillStyle = "#ffd98a";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  if (icon === "rod") {
    ctx.beginPath(); ctx.moveTo(-26, 28); ctx.quadraticCurveTo(6, -6, 30, -30); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(30, -30); ctx.quadraticCurveTo(34, -2, 28, 16); ctx.stroke();
    ctx.fillStyle = "#e4572e";
    ctx.beginPath(); ctx.arc(28, 20, 6, 0, Math.PI * 2); ctx.fill();
  } else if (icon === "line") {
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  } else if (icon === "bait") {
    ctx.beginPath(); ctx.ellipse(0, 8, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#e4572e";
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(0, -30, 14, -24); ctx.stroke();
    ctx.fillStyle = "#57b368";
    ctx.beginPath(); ctx.ellipse(16, -26, 10, 6, 0.6, 0, Math.PI * 2); ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 40 + level * 8);
    glow.addColorStop(0, "rgba(255,207,110,.85)");
    glow.addColorStop(1, "rgba(255,207,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-48, -48, 96, 96);
    ctx.fillStyle = "#ffcf6e";
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6e4a2f";
    ctx.fillRect(-9, -31, 18, 6);
    ctx.fillRect(-9, 25, 18, 6);
  }
  ctx.restore();
};
LT3.paintCloseButton = function paintCloseButton(ctx, x, y) {
  LT3.fillRounded(ctx, x, y, 38, 38, 12, "#e4572e");
  LT3.drawText(ctx, "×", x + 19, y + 20, 28, "#ffffff", "center", "900");
  LT3.registerClick("close-panel", x, y, 38, 38);
};
LT3.paintHelpPanel = function paintHelpPanel(ctx, state) {
  const w = 700, x = (LT3.WIDTH - w) / 2, y = 140, h = 520;
  LT3.panelCard(ctx, x, y, w, h, 0.96);
  LT3.drawText(ctx, "HOW TO FISH", x + 34, y + 46, 34, "#ffd98a", "left", "900");
  const lines = [
    ["1  CAST", "Hold SPACE or the mouse to charge, release to throw."],
    ["", "Longer casts land in deeper, richer water."],
    ["2  WAIT", "Fish gather under the bobber. Nibbles are just teasing."],
    ["3  HOOK", "When the bobber plunges and “!” pops, press fast!"],
    ["4  REEL", "Hold to reel, release to ease off. Keep the needle"],
    ["", "in the green: red snaps the line, slack lets it slip."],
    ["5  SPEND", "Coins buy rod, line, bait and lantern upgrades [B]."],
    ["", "Each spot [1/2/3] hides different species."],
    ["KEYS", "L logbook · B shop · H help · M mute · P pause · R reset day"]
  ];
  lines.forEach((line, i) => {
    const ly = y + 104 + i * 42;
    if (line[0]) LT3.drawText(ctx, line[0], x + 38, ly, 20, "#ffcf4d", "left", "900");
    LT3.drawText(ctx, line[1], x + 150, ly, 20, "#ffffff", "left", "600");
  });
  LT3.drawText(ctx, "Fill the field logbook: 15 species across dawn, marsh and moonlight.",
    x + w / 2, y + h - 36, 18, "#a9c4de", "center", "700");
  LT3.paintCloseButton(ctx, x + w - 52, y + 18);
  void state;
};
LT3.paintMessageToast = function paintMessageToast(ctx, state) {
  if (state.messageTimer > 0 && state.message) {
    const w = Math.min(760, 60 + state.message.length * 11);
    const x = (LT3.WIDTH - w) / 2 - 90;
    const alpha = Math.min(1, state.messageTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    LT3.fillRounded(ctx, x, 122, w, 48, 16,
      state.messageKind === "bad" ? "rgba(146,44,32,.94)" : "rgba(22,54,44,.94)");
    ctx.strokeStyle = "rgba(255,217,138,.6)";
    ctx.lineWidth = 2;
    LT3.roundedRectPath(ctx, x, 122, w, 48, 16); ctx.stroke();
    LT3.drawText(ctx, state.message, x + w / 2, 147, 21, "#ffffff", "center", "800");
    ctx.restore();
  }
  state.questToasts.forEach((toast, i) => {
    const w = Math.min(680, 60 + toast.text.length * 10);
    const x = (LT3.WIDTH - w) / 2 - 90;
    const y = 178 + i * 52;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, 4 - toast.age));
    LT3.fillRounded(ctx, x, y, w, 44, 14, "rgba(138,90,18,.95)");
    LT3.drawText(ctx, "★ " + toast.text, x + w / 2, y + 23, 20, "#fff7e0", "center", "900");
    ctx.restore();
  });
  if (state.paused) {
    ctx.fillStyle = "rgba(10,18,32,.55)";
    ctx.fillRect(0, 0, LT3.WIDTH, LT3.HEIGHT);
    LT3.drawText(ctx, "PAUSED", LT3.WIDTH / 2, 380, 64, "#ffffff", "center", "900");
    LT3.drawText(ctx, "Press P to keep fishing", LT3.WIDTH / 2, 432, 24, "#cfe3f5", "center", "700");
  }
};
