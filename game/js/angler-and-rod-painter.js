"use strict";
/* Lantern Tide pier and angler painter: wooden dock, glowing paper lanterns,
   a scarf-wearing angler whose rod bends with line tension, and the line itself. */
window.LanternTide = window.LanternTide || {};
const LT2 = LanternTide;

LT2.rodTipPosition = function rodTipPosition(state) {
  const bend = state.mode === "reeling" ? state.tension * 46
    : state.mode === "charging" ? state.power * 26 : 8;
  const lift = state.mode === "charging" ? -state.power * 30 : 0;
  return { x: 352 - bend * 0.55, y: 356 + bend + lift, bend: bend };
};
LT2.anglerHandPosition = function anglerHandPosition() {
  return { x: 238, y: 462 };
};

LT2.paintPierAndAngler = function paintPierAndAngler(ctx, state, spot) {
  LT2.paintPierPosts(ctx, spot);
  LT2.paintPierDeck(ctx, state, spot);
  LT2.paintLanternString(ctx, state, spot);
  LT2.paintAngler(ctx, state, spot);
  LT2.paintBucketAndCrate(ctx, state);
  if (spot.id === "marsh") LanternTide.paintReedBeds(ctx, state, spot, false);
};
LT2.paintPierPosts = function paintPierPosts(ctx, spot) {
  ctx.fillStyle = "rgba(20,34,52,.55)";
  [36, 128, 222, 316].forEach((x) => ctx.fillRect(x, LT2.PIER_Y + 26, 22, 190));
  ctx.fillStyle = spot.pier;
  [30, 122, 216, 310].forEach((x) => {
    ctx.fillRect(x, LT2.PIER_Y - 64, 20, 210);
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.fillRect(x + 3, LT2.PIER_Y - 64, 4, 210);
    ctx.fillStyle = spot.pier;
  });
};
LT2.paintPierDeck = function paintPierDeck(ctx, state, spot) {
  ctx.fillStyle = spot.pier;
  ctx.fillRect(0, LT2.PIER_Y, 372, 26);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,220,170,.16)" : "rgba(0,0,0,.14)";
    ctx.fillRect(i * 38 + 2, LT2.PIER_Y + 2, 34, 22);
  }
  ctx.strokeStyle = "rgba(43,28,16,.65)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(i * 38, LT2.PIER_Y); ctx.lineTo(i * 38, LT2.PIER_Y + 26); ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,.28)";
  ctx.fillRect(0, LT2.PIER_Y + 26, 372, 8);
  /* Rope rail along the back of the pier. */
  ctx.strokeStyle = "#c9a876";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, LT2.PIER_Y - 58);
  ctx.quadraticCurveTo(90, LT2.PIER_Y - 34, 172, LT2.PIER_Y - 58);
  ctx.quadraticCurveTo(254, LT2.PIER_Y - 34, 336, LT2.PIER_Y - 58);
  ctx.stroke();
  void state;
};
LT2.paintLanternString = function paintLanternString(ctx, state, spot) {
  const lanterns = [
    { x: 52, y: 452, color: "#ffcf6e" }, { x: 132, y: 478, color: "#ff9d5c" },
    { x: 320, y: 452, color: "#ffcf6e" }
  ];
  ctx.strokeStyle = "rgba(30,24,18,.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, LT2.PIER_Y - 66);
  ctx.quadraticCurveTo(190, LT2.PIER_Y - 108, 330, LT2.PIER_Y - 66);
  ctx.stroke();
  for (const lantern of lanterns) {
    const sway = Math.sin(state.time * 1.7 + lantern.x) * 3;
    const x = lantern.x + sway;
    const y = lantern.y + Math.abs(Math.sin(state.time * 1.7 + lantern.x)) * 2;
    ctx.strokeStyle = "rgba(30,24,18,.7)";
    ctx.beginPath(); ctx.moveTo(lantern.x, lantern.y - 34); ctx.lineTo(x, y - 20); ctx.stroke();
    const level = LanternTide.upgradeLevel(state, "lantern");
    const glowR = 44 + level * 16;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, glowR);
    glow.addColorStop(0, spot.id === "marsh" ? "rgba(255,207,110,.35)" : "rgba(255,207,110,.8)");
    glow.addColorStop(1, "rgba(255,207,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - glowR, y - glowR, glowR * 2, glowR * 2);
    ctx.fillStyle = lantern.color;
    ctx.beginPath(); ctx.ellipse(x, y, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(146,84,32,.75)";
    ctx.lineWidth = 1.6;
    [-10, -4, 3, 10].forEach((off) => {
      ctx.beginPath();
      ctx.ellipse(x, y + off, 16 - Math.abs(off) * 0.55, 5, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    });
    ctx.fillStyle = "#6e4a2f";
    ctx.fillRect(x - 8, y - 25, 16, 5);
    ctx.fillRect(x - 8, y + 20, 16, 5);
    ctx.strokeStyle = "#e4572e";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y + 25); ctx.lineTo(x, y + 40); ctx.stroke();
  }
};
LT2.paintAngler = function paintAngler(ctx, state, spot) {
  const bob = Math.sin(state.time * 2.1) * 1.6;
  const hipX = 212, hipY = 508 + bob;
  const shoulderX = 222, shoulderY = 440 + bob;
  const headX = 228, headY = 408 + bob;
  /* Legs and boots on the pier deck. */
  ctx.strokeStyle = "#33415c";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hipX - 4, hipY); ctx.lineTo(196, 548); ctx.lineTo(192, LT2.PIER_Y - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 8, hipY); ctx.lineTo(238, 544); ctx.lineTo(246, LT2.PIER_Y - 2); ctx.stroke();
  ctx.fillStyle = "#4a3524";
  LT2.fillRounded(ctx, 172, LT2.PIER_Y - 10, 34, 12, 5, "#4a3524");
  LT2.fillRounded(ctx, 230, LT2.PIER_Y - 10, 36, 12, 5, "#4a3524");
  /* Coat with a warm gradient and a belt. */
  const coat = ctx.createLinearGradient(shoulderX - 30, shoulderY, shoulderX + 34, hipY + 30);
  coat.addColorStop(0, "#e4572e");
  coat.addColorStop(1, "#b83a1f");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 27, shoulderY + 4);
  ctx.quadraticCurveTo(shoulderX, shoulderY - 14, shoulderX + 29, shoulderY + 6);
  ctx.quadraticCurveTo(shoulderX + 36, hipY + 18, shoulderX + 24, hipY + 34);
  ctx.lineTo(shoulderX - 26, hipY + 34);
  ctx.quadraticCurveTo(shoulderX - 34, hipY, shoulderX - 27, shoulderY + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6e4a2f";
  ctx.fillRect(shoulderX - 27, hipY + 8, 56, 9);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(shoulderX - 5, hipY + 9, 12, 7);
  /* Scarf fluttering toward the water. */
  const flutter = Math.sin(state.time * 3.4) * 6;
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(shoulderX - 6, shoulderY + 2);
  ctx.quadraticCurveTo(shoulderX - 52, shoulderY + 12 + flutter, shoulderX - 78, shoulderY + 34 + flutter * 1.6);
  ctx.quadraticCurveTo(shoulderX - 44, shoulderY + 34, shoulderX - 2, shoulderY + 22);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(shoulderX - 14, shoulderY - 4, 34, 15);
  /* Head, hair bun and a wide straw hat. */
  ctx.fillStyle = "#f2c297";
  ctx.beginPath(); ctx.arc(headX, headY, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2a20";
  ctx.beginPath(); ctx.arc(headX - 18, headY - 14, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(headX - 4, headY - 12, 23, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = "#f4d58d";
  ctx.beginPath(); ctx.ellipse(headX + 3, headY - 17, 42, 10, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX, headY - 24, 24, 15, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.fillRect(headX - 24, headY - 26, 48, 7);
  /* Face: a calm eye and smile, cheek blush. */
  ctx.fillStyle = "#26334f";
  ctx.beginPath(); ctx.arc(headX + 13, headY + 1, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#26334f";
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(headX + 12, headY + 8, 7, 0.25, 1.5); ctx.stroke();
  ctx.fillStyle = "rgba(244,140,110,.55)";
  ctx.beginPath(); ctx.ellipse(headX + 4, headY + 9, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  /* Arms reaching to the rod handle; front arm pumps while reeling. */
  const hand = LT2.anglerHandPosition();
  const pump = state.mode === "reeling" && state.reelHeld ? Math.sin(state.time * 9) * 5 : 0;
  ctx.strokeStyle = "#c74324";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 16, shoulderY + 16);
  ctx.quadraticCurveTo(252, 452 + pump, hand.x + 16, hand.y + 4 + pump);
  ctx.stroke();
  ctx.strokeStyle = "#a83a20";
  ctx.beginPath();
  ctx.moveTo(shoulderX + 4, shoulderY + 24);
  ctx.quadraticCurveTo(232, 470, hand.x - 4, hand.y + 12);
  ctx.stroke();
  ctx.fillStyle = "#f2c297";
  ctx.beginPath(); ctx.arc(hand.x + 16, hand.y + 4 + pump, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hand.x - 4, hand.y + 12, 9, 0, Math.PI * 2); ctx.fill();
  LT2.paintRod(ctx, state, spot);
};
LT2.paintRod = function paintRod(ctx, state, spot) {
  const hand = LT2.anglerHandPosition();
  const tip = LT2.rodTipPosition(state);
  const rodColors = ["#8a6a42", "#7a9e43", "#3d5a8f", "#ffb84d"];
  const color = rodColors[LanternTide.upgradeLevel(state, "rod")];
  ctx.strokeStyle = "#5a4028";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hand.x - 26, hand.y + 20); ctx.lineTo(hand.x + 22, hand.y - 2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(hand.x + 10, hand.y - 4);
  ctx.quadraticCurveTo(306, 402 - tip.bend * 0.25, tip.x, tip.y);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(300, 408 - tip.bend * 0.2);
  ctx.quadraticCurveTo(332, 382 + tip.bend * 0.5, tip.x, tip.y);
  ctx.stroke();
  /* Reel with a spinning handle while line comes in. */
  ctx.fillStyle = "#c9a876";
  ctx.beginPath(); ctx.arc(hand.x + 26, hand.y + 14, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6e4a2f";
  ctx.beginPath(); ctx.arc(hand.x + 26, hand.y + 14, 6, 0, Math.PI * 2); ctx.fill();
  const spin = state.mode === "reeling" && state.reelHeld ? state.time * 14 : 0.8;
  ctx.strokeStyle = "#6e4a2f";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(hand.x + 26, hand.y + 14);
  ctx.lineTo(hand.x + 26 + Math.cos(spin) * 17, hand.y + 14 + Math.sin(spin) * 17);
  ctx.stroke();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.arc(hand.x + 26 + Math.cos(spin) * 19, hand.y + 14 + Math.sin(spin) * 19, 5, 0, Math.PI * 2);
  ctx.fill();
  void spot;
};
LT2.paintBucketAndCrate = function paintBucketAndCrate(ctx, state) {
  /* Bucket that fills visually with the day's catch count. */
  const bx = 104, by = LT2.PIER_Y;
  ctx.fillStyle = "#7d8ca3";
  ctx.beginPath();
  ctx.moveTo(bx - 30, by - 46); ctx.lineTo(bx + 30, by - 46);
  ctx.lineTo(bx + 23, by); ctx.lineTo(bx - 23, by);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#aebdd2";
  ctx.fillRect(bx - 30, by - 46, 60, 8);
  ctx.strokeStyle = "#5a6a82";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(bx, by - 46, 29, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  if (state.catchCount > 0) {
    const tailWiggle = Math.sin(state.time * 6) * 4;
    ctx.fillStyle = "#f2a65a";
    ctx.beginPath();
    ctx.moveTo(bx - 4, by - 44);
    ctx.lineTo(bx - 26, by - 66 + tailWiggle);
    ctx.lineTo(bx + 8, by - 58);
    ctx.closePath(); ctx.fill();
  }
  LT2.drawText(ctx, String(Math.min(99, state.catchCount)), bx, by - 20, 22, "#ffffff", "center", "800");
  /* Crate with bait jars beside the angler. */
  ctx.fillStyle = "#8a6238";
  ctx.fillRect(282, LT2.PIER_Y - 38, 62, 38);
  ctx.strokeStyle = "#5f4126";
  ctx.lineWidth = 3;
  ctx.strokeRect(282, LT2.PIER_Y - 38, 62, 38);
  ctx.beginPath(); ctx.moveTo(282, LT2.PIER_Y - 38); ctx.lineTo(344, LT2.PIER_Y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(344, LT2.PIER_Y - 38); ctx.lineTo(282, LT2.PIER_Y); ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(300, LT2.PIER_Y - 46, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.arc(326, LT2.PIER_Y - 46, 10, 0, Math.PI * 2); ctx.fill();
};

/* The line from rod tip to bobber or hooked fish; colour warns of tension. */
LT2.paintFishingLine = function paintFishingLine(ctx, state) {
  if (state.mode === "idle" || state.mode === "charging" || state.mode === "caught") return;
  const tip = LT2.rodTipPosition(state);
  let target = state.bobber;
  if (state.mode === "reeling" && state.hooked) {
    /* Aim at the hooked fish's mouth, wherever its leap has carried it. */
    const hooked = state.hooked;
    target = {
      x: (hooked.drawX !== undefined ? hooked.drawX : hooked.x) - (hooked.drawSize || 120) * 0.5,
      y: (hooked.drawY !== undefined ? hooked.drawY : hooked.y) + 4
    };
  }
  const tension = state.mode === "reeling" ? state.tension : 0.25;
  const sag = state.mode === "reeling" ? Math.max(2, 34 - tension * 36) : 46;
  ctx.strokeStyle = tension > 0.86 ? "#ff5a4d" : tension > 0.7 ? "#ffb84d" : "rgba(255,255,255,.92)";
  ctx.lineWidth = tension > 0.86 ? 3 : 2.2;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.min(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
};
LT2.paintBobber = function paintBobber(ctx, state) {
  if (["idle", "charging", "caught", "reeling"].indexOf(state.mode) >= 0) return;
  const b = state.bobber;
  const dip = state.mode === "bite" ? 7 + Math.sin(state.time * 26) * 3
    : Math.sin(state.time * 3.2) * 2.4;
  ctx.save();
  ctx.translate(b.x, b.y + (b.landed ? dip : 0));
  ctx.rotate(state.mode === "casting" ? state.time * 5 : Math.sin(state.time * 3) * 0.14);
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-2, -20, 4, 11);
  ctx.beginPath(); ctx.arc(0, -21, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (state.mode === "bite") {
    const pulse = 1 + Math.sin(state.time * 14) * 0.14;
    ctx.save();
    ctx.translate(b.x + 26, b.y - 58);
    ctx.scale(pulse, pulse);
    LT2.fillRounded(ctx, -17, -26, 34, 44, 12, "#ffcf4d");
    ctx.strokeStyle = "#8a5a12";
    ctx.lineWidth = 3;
    LT2.roundedRectPath(ctx, -17, -26, 34, 44, 12);
    ctx.stroke();
    LT2.drawText(ctx, "!", 0, 1, 40, "#8a3b12", "center", "900");
    ctx.restore();
  }
};
