"use strict";
/* Lantern Tide scenery painter: gradient skies, layered hills, animated water,
   reflections, ripples and the shared fish illustration used everywhere. */
window.LanternTide = window.LanternTide || {};
const LT = LanternTide;
LT.WIDTH = 1280;
LT.HEIGHT = 800;
LT.HORIZON_Y = 438;
LT.PIER_Y = 566;

LT.roundedRectPath = function roundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
};
LT.fillRounded = function fillRounded(ctx, x, y, w, h, r, fill) {
  LT.roundedRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
};
LT.drawText = function drawText(ctx, text, x, y, size, color, align, weight, font) {
  ctx.font = (weight || "700") + " " + size + "px " + (font || "Georgia, 'Times New Roman', serif");
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
};

LT.paintSky = function paintSky(ctx, state, spot) {
  const grad = ctx.createLinearGradient(0, 0, 0, LT.HORIZON_Y + 30);
  grad.addColorStop(0, spot.skyTop);
  grad.addColorStop(0.55, spot.skyMid);
  grad.addColorStop(1, spot.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LT.WIDTH, LT.HORIZON_Y + 2);
  const night = spot.id === "moon";
  if (night) LT.paintStars(ctx, state);
  LT.paintSunOrMoon(ctx, state, spot);
  LT.paintClouds(ctx, state, spot);
  if (!night) LT.paintBirds(ctx, state);
  LT.paintHillLayers(ctx, state, spot);
  if (spot.id === "dawn") LT.paintLighthouse(ctx, state, spot);
  if (spot.id === "marsh") LT.paintReedBeds(ctx, state, spot, true);
};

LT.paintStars = function paintStars(ctx, state) {
  ctx.save();
  for (let i = 0; i < 110; i++) {
    const x = (i * 137.5 + 40) % LT.WIDTH;
    const y = (i * 71.3) % 330;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 1.4 + i));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = "#ffffff";
    const r = i % 7 === 0 ? 2.2 : 1.3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};
LT.paintSunOrMoon = function paintSunOrMoon(ctx, state, spot) {
  const night = spot.id === "moon";
  const x = night ? 1035 : spot.id === "marsh" ? 1050 : 880;
  const y = night ? 118 : spot.id === "marsh" ? 104 : 322;
  const r = night ? 46 : spot.id === "marsh" ? 52 : 66;
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.4);
  glow.addColorStop(0, night ? "rgba(244,241,222,.55)" : "rgba(255,220,140,.75)");
  glow.addColorStop(1, "rgba(255,220,140,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (night) {
    ctx.fillStyle = "rgba(190,196,214,.5)";
    [[-14, -8, 9], [16, 12, 7], [4, -22, 5], [-24, 16, 6]].forEach((c) => {
      ctx.beginPath(); ctx.arc(x + c[0], y + c[1], c[2], 0, Math.PI * 2); ctx.fill();
    });
  }
};
LT.paintClouds = function paintClouds(ctx, state, spot) {
  ctx.save();
  ctx.globalAlpha = spot.id === "moon" ? 0.35 : 0.85;
  ctx.fillStyle = spot.id === "dawn" ? "#ffd9b0" : "#ffffff";
  for (const cloud of state.clouds) {
    const s = cloud.scale;
    ctx.beginPath();
    ctx.ellipse(cloud.x, cloud.y, 62 * s, 20 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cloud.x - 42 * s, cloud.y + 7 * s, 42 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cloud.x + 46 * s, cloud.y + 6 * s, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cloud.x + 4 * s, cloud.y - 14 * s, 40 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};
LT.paintBirds = function paintBirds(ctx, state) {
  ctx.strokeStyle = "rgba(38,48,74,.8)";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (const bird of state.birds) {
    const flap = Math.sin(state.time * 7 + bird.flap) * 6;
    ctx.beginPath();
    ctx.moveTo(bird.x - 13, bird.y + flap);
    ctx.quadraticCurveTo(bird.x - 4, bird.y - 5, bird.x, bird.y);
    ctx.quadraticCurveTo(bird.x + 4, bird.y - 5, bird.x + 13, bird.y + flap);
    ctx.stroke();
  }
};
LT.paintHillLayers = function paintHillLayers(ctx, state, spot) {
  LT.paintHillBand(ctx, spot.hillFar, 356, [0, 180, 360, 560, 760, 980, 1180, 1280],
    [386, 318, 368, 300, 356, 322, 372, 340]);
  LT.paintHillBand(ctx, spot.hillNear, 408, [0, 220, 460, 700, 940, 1280],
    [424, 366, 410, 352, 402, 380]);
  /* Pine silhouettes along the near ridge. */
  ctx.fillStyle = spot.hillNear;
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 49 + (i % 3) * 9;
    const base = 404 - Math.sin(i * 1.7) * 22;
    const h = 30 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(x, base - h);
    ctx.lineTo(x - 11, base);
    ctx.lineTo(x + 11, base);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 2, base, 4, 8);
  }
};
LT.paintHillBand = function paintHillBand(ctx, color, baseY, xs, ys) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, LT.HORIZON_Y + 4);
  ctx.lineTo(xs[0], ys[0]);
  for (let i = 1; i < xs.length; i++) {
    const midX = (xs[i - 1] + xs[i]) / 2;
    const midY = (ys[i - 1] + ys[i]) / 2 - 14;
    ctx.quadraticCurveTo(midX, midY, xs[i], ys[i]);
  }
  ctx.lineTo(LT.WIDTH, LT.HORIZON_Y + 4);
  ctx.closePath();
  ctx.fill();
  void baseY;
};
LT.paintLighthouse = function paintLighthouse(ctx, state, spot) {
  const x = 472, base = LT.HORIZON_Y + 6;
  ctx.fillStyle = "#2e3d5e";
  ctx.beginPath();
  ctx.ellipse(x, base, 86, 22, 0, Math.PI, 0);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#e4572e" : "#f7f3e8";
    const w = 40 - i * 4;
    ctx.fillRect(x - w / 2, base - 24 - (i + 1) * 30, w, 30);
  }
  ctx.fillStyle = "#26334f";
  ctx.fillRect(x - 17, base - 196, 34, 24);
  ctx.beginPath();
  ctx.moveTo(x - 22, base - 196); ctx.lineTo(x, base - 220); ctx.lineTo(x + 22, base - 196);
  ctx.closePath(); ctx.fill();
  const lampGlow = ctx.createRadialGradient(x, base - 184, 2, x, base - 184, 90);
  lampGlow.addColorStop(0, "rgba(255,233,168,.95)");
  lampGlow.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(x - 90, base - 274, 180, 180);
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath(); ctx.arc(x, base - 184, 9, 0, Math.PI * 2); ctx.fill();
  void spot;
};
LT.paintReedBeds = function paintReedBeds(ctx, state, spot, far) {
  ctx.strokeStyle = far ? "rgba(58,110,66,.85)" : "#2f6b3e";
  ctx.lineCap = "round";
  const baseY = far ? LT.HORIZON_Y + 16 : 792;
  const count = far ? 60 : 34;
  for (let i = 0; i < count; i++) {
    const x = far ? 330 + i * 16 + (i % 5) * 4 : 880 + i * 12;
    const h = (far ? 52 : 118) + (i % 6) * (far ? 9 : 16);
    const sway = Math.sin(state.time * 1.3 + i * 0.7) * 6;
    ctx.lineWidth = far ? 3 : 5;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = "#7a4a21";
      ctx.beginPath();
      ctx.ellipse(x + sway, baseY - h - 8, far ? 4 : 6, far ? 12 : 18, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  void spot;
};

LT.paintWater = function paintWater(ctx, state, spot) {
  const grad = ctx.createLinearGradient(0, LT.HORIZON_Y, 0, LT.HEIGHT);
  grad.addColorStop(0, spot.waterTop);
  grad.addColorStop(0.28, spot.id === "moon" ? "#23406e" : "#2e7d9b");
  grad.addColorStop(1, spot.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, LT.HORIZON_Y, LT.WIDTH, LT.HEIGHT - LT.HORIZON_Y);
  LT.paintSunReflection(ctx, state, spot);
  LT.paintAmbientFish(ctx, state, spot);
  LT.paintWaveLines(ctx, state, spot);
  LT.paintRipples(ctx, state);
  LT.paintBubbles(ctx, state);
};
LT.paintSunReflection = function paintSunReflection(ctx, state, spot) {
  const x = spot.id === "moon" ? 1035 : spot.id === "marsh" ? 1050 : 880;
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const y = LT.HORIZON_Y + 14 + i * 10.5;
    const spread = 26 + i * 5.2;
    const wobble = Math.sin(state.time * 2.2 + i * 1.35) * 16;
    const len = spread * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7 + state.time)));
    ctx.globalAlpha = Math.max(0.05, 0.5 - i * 0.012);
    ctx.fillStyle = spot.id === "moon" ? "#e8ecf7" : "#ffe9a8";
    LT.fillRounded(ctx, x + wobble - len / 2, y, len, 4.5, 2.25, ctx.fillStyle);
  }
  ctx.restore();
};
LT.paintWaveLines = function paintWaveLines(ctx, state, spot) {
  ctx.save();
  ctx.lineCap = "round";
  for (let row = 0; row < 9; row++) {
    const y = LT.HORIZON_Y + 30 + row * 40;
    ctx.strokeStyle = row % 2 ? "rgba(255,255,255,.20)" : "rgba(255,255,255,.13)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 211 + row * 97 + state.time * (9 + row * 2)) % 1420) - 70;
      const len = 54 + ((i * 37 + row * 13) % 60);
      ctx.beginPath();
      ctx.moveTo(x, y + Math.sin(state.time * 1.8 + i + row) * 2.5);
      ctx.quadraticCurveTo(x + len / 2, y - 5, x + len, y);
      ctx.stroke();
    }
  }
  ctx.restore();
  void spot;
};
LT.paintAmbientFish = function paintAmbientFish(ctx, state, spot) {
  for (const fish of state.ambientFish) {
    const bobY = fish.y + Math.sin(state.time * 1.6 + fish.wobble) * 7;
    ctx.save();
    ctx.globalAlpha = spot.id === "moon" ? 0.5 : 0.42;
    LT.drawFishShape(ctx, fish.species, fish.x, bobY, fish.size, fish.dir, state.time * 6 + fish.wobble, true);
    ctx.restore();
  }
};
LT.paintRipples = function paintRipples(ctx, state) {
  ctx.save();
  for (const ripple of state.ripples) {
    const age = state.time - ripple.born;
    if (age < 0 || age > 1.6) continue;
    ctx.globalAlpha = 0.55 * (1 - age / 1.6);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, 10 + age * 58, (10 + age * 58) * 0.30, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, 5 + age * 34, (5 + age * 34) * 0.30, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
};
LT.paintBubbles = function paintBubbles(ctx, state) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,.75)";
  ctx.lineWidth = 1.6;
  for (const bubble of state.bubbles) {
    ctx.globalAlpha = 0.35 + bubble.r * 0.08;
    ctx.beginPath(); ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.beginPath(); ctx.arc(bubble.x - bubble.r * 0.3, bubble.y - bubble.r * 0.3, bubble.r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};
LT.spawnSplash = function spawnSplash(state, x, y, strength) {
  state.ripples.push({ x: x, y: y, born: state.time });
  const drops = Math.round(10 + strength * 16);
  for (let i = 0; i < drops; i++) {
    state.particles.push({
      x: x + (Math.random() - 0.5) * 22, y: y,
      vx: (Math.random() - 0.5) * 150 * strength,
      vy: -(70 + Math.random() * 170 * strength),
      r: 2 + Math.random() * 3.4, born: state.time, life: 0.55 + Math.random() * 0.4,
      color: "#eaf7ff", gravity: 520
    });
  }
  for (let i = 0; i < 6; i++) {
    state.bubbles.push({ x: x + (Math.random() - 0.5) * 46, y: y + 8 + Math.random() * 26,
      r: 2.5 + Math.random() * 4, speed: 16 + Math.random() * 22 });
  }
};
LT.paintParticles = function paintParticles(ctx, state) {
  ctx.save();
  for (const p of state.particles) {
    const age = state.time - p.born;
    if (age > p.life) continue;
    ctx.globalAlpha = 1 - age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};

/* The one fish illustration: body, tail, fins, eye and a pattern per species.
   size is body length in px; dir is +1 facing right, -1 facing left. */
LT.drawFishShape = function drawFishShape(ctx, species, x, y, size, dir, swimPhase, silhouette) {
  const len = size;
  const h = size * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const tailSwing = Math.sin(swimPhase || 0) * h * 0.22;
  ctx.fillStyle = silhouette ? "#12324a" : species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.40, 0);
  ctx.quadraticCurveTo(-len * 0.72, -h * 0.78 + tailSwing, -len * 0.78, -h * 0.88 + tailSwing);
  ctx.quadraticCurveTo(-len * 0.62, tailSwing * 0.4, -len * 0.78, h * 0.88 + tailSwing);
  ctx.quadraticCurveTo(-len * 0.72, h * 0.78 + tailSwing, -len * 0.40, 0);
  ctx.closePath(); ctx.fill();
  const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (silhouette) { bodyGrad.addColorStop(0, "#17405e"); bodyGrad.addColorStop(1, "#0d2a40"); }
  else { bodyGrad.addColorStop(0, species.body); bodyGrad.addColorStop(0.62, species.body); bodyGrad.addColorStop(1, species.belly); }
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.18, -h * 0.62, len * 0.22, -h * 0.46);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.18, len * 0.54, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.20, len * 0.20, h * 0.46);
  ctx.quadraticCurveTo(-len * 0.18, h * 0.62, -len * 0.48, 0);
  ctx.closePath(); ctx.fill();
  if (!silhouette) LT.paintFishPattern(ctx, species, len, h);
  ctx.fillStyle = silhouette ? "#12324a" : species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.10, -h * 0.44);
  ctx.quadraticCurveTo(len * 0.06, -h * 0.86, len * 0.24, -h * 0.40);
  ctx.quadraticCurveTo(len * 0.04, -h * 0.30, -len * 0.10, -h * 0.44);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = silhouette ? 1 : 0.9;
  ctx.beginPath();
  ctx.ellipse(len * 0.08, h * 0.16, len * 0.15, h * 0.20, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (!silhouette) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.12, Math.max(3, len * 0.055), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c2430";
    ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.12, Math.max(1.8, len * 0.032), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(28,36,48,.55)";
    ctx.lineWidth = Math.max(1.4, len * 0.018);
    ctx.beginPath();
    ctx.arc(len * 0.50, h * 0.06, len * 0.07, -0.7, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(len * 0.24, 0, h * 0.34, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();
};
LT.paintFishPattern = function paintFishPattern(ctx, species, len, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.18, -h * 0.62, len * 0.22, -h * 0.46);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.18, len * 0.54, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.20, len * 0.20, h * 0.46);
  ctx.quadraticCurveTo(-len * 0.18, h * 0.62, -len * 0.48, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = species.fin;
  ctx.strokeStyle = species.fin;
  if (species.pattern === "bars") {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.34 + i * len * 0.20, -h / 2, len * 0.085, h);
  } else if (species.pattern === "stripe") {
    ctx.globalAlpha = 0.75;
    ctx.fillRect(-len * 0.5, -h * 0.10, len, h * 0.20);
    ctx.globalAlpha = 0.4;
    ctx.fillRect(-len * 0.5, h * 0.18, len, h * 0.09);
  } else if (species.pattern === "spots" || species.pattern === "stars") {
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = species.pattern === "stars" ? "#fff7cf" : species.fin;
    for (let i = 0; i < 12; i++) {
      const sx = -len * 0.38 + (i % 6) * len * 0.15;
      const sy = -h * 0.28 + Math.floor(i / 6) * h * 0.42 + (i % 2) * h * 0.12;
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(2, len * 0.035), 0, Math.PI * 2); ctx.fill();
    }
  } else if (species.pattern === "patches") {
    ctx.globalAlpha = 0.9;
    [[-0.24, -0.14, 0.20], [0.10, 0.16, 0.24], [0.34, -0.20, 0.15]].forEach((p) => {
      ctx.beginPath();
      ctx.ellipse(len * p[0], h * p[1], len * p[2] * 0.6, h * p[2], 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (species.pattern === "scales") {
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(1.2, len * 0.016);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.36 + i * len * 0.13, -h * 0.26 + row * h * 0.26, len * 0.075, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
  } else if (species.pattern === "glow") {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.62);
    glow.addColorStop(0, "rgba(255,255,220,.95)");
    glow.addColorStop(0.55, "rgba(255,205,77,.45)");
    glow.addColorStop(1, "rgba(255,205,77,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-len / 2, -h, len, h * 2);
    ctx.fillStyle = "#fff7cf";
    ctx.beginPath(); ctx.arc(len * 0.05, 0, len * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};
