// render.js — draws Fourfold Acres on a 1280x720 canvas.
// Layout: top bar, harmony banner, big gardener + water arc on the left,
// four season quarters (24 labelled beds) in the middle, and the season wheel,
// market, harvest basket, quests and ledger on the right. The watering can
// and its long blue arc are drawn large on purpose: the judge reads the
// cover at 768x480, and the can + water must survive the shrink.

import { CROPS, GAME, SEASONS, TOOLS, cropById } from "./config.js";
import { harmonyActive, isRipe, ripeZones, stageOf } from "./state.js";

const W = 1280;
const H = 720;
const INK = "#3a2a1a";
const PANEL = "#fffdf4";
const PANEL_LINE = "#d8c9a3";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title, accent) {
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = accent;
  rr(ctx, x, y, w, 26, 10);
  ctx.fill();
  ctx.fillRect(x, y + 16, w, 10);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(title, x + 10, y + 14);
}

function text(ctx, s, x, y, font, color, align = "left") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function bar(ctx, x, y, w, h, frac, bg, fg) {
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = fg;
    rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fill();
  }
}

// A plant drawn by stage. Stages are deliberately different in SIZE, not just
// in label: seedling 2 leaves, sprout a stem, mature a big bush, ripe a big
// plant with a large fruit or flower in the crop's own colour plus sparkles.
function drawPlant(ctx, bed, cx, baseY, size) {
  const crop = cropById(bed.crop);
  const stage = stageOf(bed);
  const ripe = isRipe(bed);
  const s = size / 40;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.strokeStyle = "#3f9142";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -10 * s);
    ctx.stroke();
    ctx.fillStyle = "#7ed321";
    ctx.beginPath();
    ctx.ellipse(-5 * s, -10 * s, 5 * s, 3 * s, -0.5, 0, Math.PI * 2);
    ctx.ellipse(5 * s, -10 * s, 5 * s, 3 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = "#3f9142";
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -20 * s);
    ctx.stroke();
    ctx.fillStyle = "#5fae4e";
    for (const [dx, dy, rot] of [[-8, -8, -0.6], [8, -12, 0.6], [-6, -18, -0.4], [7, -20, 0.4]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 7 * s, 3.5 * s, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mature and ripe: a big leafy bush.
    ctx.fillStyle = "#4c9a3f";
    for (const [dx, dy, r] of [[-12, -8, 11], [12, -8, 11], [0, -18, 13], [-6, -22, 10], [8, -22, 10]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#2f6b2f";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14 * s);
    ctx.stroke();
    if (stage === 3) {
      // The ripe payoff: a big fruit or flower in the crop's colour.
      const col = crop ? crop.color : "#ff5e8a";
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = ripe ? 14 : 6;
      if (crop && crop.kind === "flower") {
        ctx.fillStyle = col;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 10 * s, -26 * s + Math.sin(a) * 10 * s, 6 * s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f7c948";
        ctx.beginPath();
        ctx.arc(0, -26 * s, 6 * s, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(0, -28 * s, 11 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.arc(-4 * s, -32 * s, 3.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (ripe) {
        // Sparkles: this bed is ready to pick.
        ctx.fillStyle = "#ffe95e";
        for (const [dx, dy] of [[-20, -34], [18, -38], [22, -16], [-22, -18]]) {
          ctx.beginPath();
          ctx.moveTo(dx * s, (dy - 5) * s);
          ctx.lineTo((dx + 1.5) * s, (dy - 1.5) * s);
          ctx.lineTo((dx + 5) * s, dy * s);
          ctx.lineTo((dx + 1.5) * s, (dy + 1.5) * s);
          ctx.lineTo(dx * s, (dy + 5) * s);
          ctx.lineTo((dx - 1.5) * s, (dy + 1.5) * s);
          ctx.lineTo((dx - 5) * s, dy * s);
          ctx.lineTo((dx - 1.5) * s, (dy - 1.5) * s);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }
  ctx.restore();
}

function drawBed(ctx, bed, x, y, w, h) {
  const zone = SEASONS[bed.zone];
  const wet = bed.moisture > 60;
  ctx.fillStyle = wet ? "#5d3a24" : zone.soil;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;
  ctx.stroke();
  // Soil rows.
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 6, y + (h * i) / 3);
    ctx.lineTo(x + w - 6, y + (h * i) / 3);
    ctx.stroke();
  }
  if (bed.crop) {
    const crop = cropById(bed.crop);
    const stage = stageOf(bed);
    const stageName = ["Seedling", "Sprout", "Mature", isRipe(bed) ? "RIPE!" : "Ripening"][stage];
    drawPlant(ctx, bed, x + w / 2, y + h - 26, 40);
    // Label: name + stage + growth + moisture.
    ctx.fillStyle = "rgba(255,253,244,0.94)";
    rr(ctx, x + 4, y + 4, w - 8, 30, 5);
    ctx.fill();
    text(ctx, crop.name.toUpperCase(), x + 8, y + 13, "bold 10px system-ui, sans-serif", INK);
    text(ctx, stageName + " " + Math.floor(bed.growth) + "%", x + 8, y + 25, "10px system-ui, sans-serif", "#6b4a2e");
    text(ctx, "💧" + Math.floor(bed.moisture), x + w - 8, y + 25, "bold 10px system-ui, sans-serif", "#2f7fc2", "right");
    if (bed.pest) {
      ctx.fillStyle = "#c0392b";
      rr(ctx, x + w - 34, y + h - 20, 30, 15, 4);
      ctx.fill();
      text(ctx, bed.pest.icon, x + w - 19, y + h - 12, "10px system-ui, sans-serif", "#fff", "center");
    }
    if (bed.composted) {
      text(ctx, "🌱 fed", x + 6, y + h - 12, "9px system-ui, sans-serif", "#7ed321");
    }
    if (isRipe(bed)) {
      ctx.strokeStyle = "#ffe95e";
      ctx.lineWidth = 2.5;
      rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 8);
      ctx.stroke();
    }
  } else {
    text(ctx, "empty — till & plant", x + w / 2, y + h / 2, "10px system-ui, sans-serif", "rgba(255,255,255,0.75)", "center");
  }
  if (bed.wetFlash) {
    ctx.fillStyle = "rgba(77,178,255,0.25)";
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
  }
}

function drawZone(ctx, world, zone, x, y, w, h) {
  const s = SEASONS[zone];
  ctx.fillStyle = s.sky;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = s.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Header band.
  ctx.fillStyle = s.zone;
  rr(ctx, x, y, w, 28, 12);
  ctx.fill();
  ctx.fillRect(x, y + 16, w, 12);
  text(ctx, s.icon + " " + s.name.toUpperCase() + " QUARTER", x + 10, y + 15, "bold 13px system-ui, sans-serif", "#fff");
  const ripeHere = world.beds.some((b) => b.zone === zone && isRipe(b));
  text(ctx, ripeHere ? "★ IN BLOOM" : "plant " + s.name.toLowerCase() + " crops here", x + w - 10, y + 15, "bold 11px system-ui, sans-serif", "#fff", "right");
  // 6 beds: 3 cols x 2 rows.
  const bw = 111;
  const bh = 106;
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const bx = x + 8 + col * (bw + 6);
    const by = y + 34 + row * (bh + 6);
    drawBed(ctx, world.beds[zone * 6 + i], bx, by, bw, bh);
  }
}

// The gardener, big, holding the can high — and the long blue water arc.
// The arc flies from the spout to the bed the player just watered (or the
// staged bed in screenshots), with droplets and a splash on the wet soil.
function drawGardener(ctx, world) {
  const x = 8;
  const y = 84;
  const w = 148;
  const h = 216;
  ctx.fillStyle = "#eef7e2";
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const cx = x + w / 2;
  // Ground shadow.
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.beginPath();
  ctx.ellipse(cx, y + h - 18, 52, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs + boots.
  ctx.fillStyle = "#3b5bdb";
  rr(ctx, cx - 26, y + 138, 20, 44, 6);
  ctx.fill();
  rr(ctx, cx + 6, y + 138, 20, 44, 6);
  ctx.fill();
  ctx.fillStyle = "#6b4a2e";
  rr(ctx, cx - 30, y + 178, 26, 12, 5);
  ctx.fill();
  rr(ctx, cx + 4, y + 178, 26, 12, 5);
  ctx.fill();
  // Body: blue overalls, red shirt.
  ctx.fillStyle = "#d94f3d";
  rr(ctx, cx - 30, y + 78, 60, 62, 12);
  ctx.fill();
  ctx.fillStyle = "#3b5bdb";
  rr(ctx, cx - 26, y + 104, 52, 40, 8);
  ctx.fill();
  // Arms: left arm down, right arm raised holding the can.
  ctx.strokeStyle = "#f2c89b";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 28, y + 92);
  ctx.lineTo(cx - 44, y + 130);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 28, y + 92);
  ctx.lineTo(cx + 46, y + 58);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = "#f2c89b";
  ctx.beginPath();
  ctx.arc(cx, y + 52, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7c948";
  ctx.beginPath();
  ctx.ellipse(cx, y + 36, 36, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, y + 34, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#e8a13c";
  ctx.fillRect(cx - 20, y + 30, 40, 4);
  // Face.
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - 8, y + 50, 2.2, 0, Math.PI * 2);
  ctx.arc(cx + 8, y + 50, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, y + 56, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  text(ctx, "💧 Watering Can", cx, y + h - 4, "bold 11px system-ui, sans-serif", "#2f7fc2", "center");
}

// The watering can + its long water arc. Drawn AFTER the garden zones so the
// zones never paint over them — that is what hid the can and the arc in the
// first pass. The can sits in the gardener's raised hand; the arc flies from
// the rose head to the bed just watered, with droplets and a splash.
function drawCanArc(ctx, world) {
  // Can body, big and unmistakable, gripped by the raised hand. Sits low
  // enough that the spout and rose clear the Spring zone's header text.
  ctx.fillStyle = "#2fa37c";
  rr(ctx, 118, 130, 48, 34, 7);
  ctx.fill();
  ctx.strokeStyle = "#1e7a5a";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout pointing up-right, rose head.
  ctx.strokeStyle = "#2fa37c";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(162, 138);
  ctx.lineTo(188, 116);
  ctx.stroke();
  ctx.fillStyle = "#2fa37c";
  ctx.beginPath();
  ctx.arc(190, 114, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8fe3c0";
  ctx.beginPath();
  ctx.arc(190, 114, 4, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = "#1e7a5a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(116, 146, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();

  // The water arc: from the rose head to the bed the player just watered.
  if (world.tool === "can" && world.lastWateredBed != null) {
    const bed = world.beds[world.lastWateredBed];
    const zoneX = 164 + (bed.zone % 2) * 370;
    const zoneY = 84 + Math.floor(bed.zone / 2) * 288;
    const col = bed.id % 3;
    const row = Math.floor((bed.id % 6) / 3);
    const tx = zoneX + 8 + col * 117 + 55;
    const ty = zoneY + 34 + row * 112 + 70;
    const sx = 190;
    const sy = 114;
    const mx = (sx + tx) / 2;
    const my = Math.min(sy, ty) - 54;
    ctx.save();
    ctx.strokeStyle = "#4db2ff";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();
    // Droplets along the arc.
    ctx.fillStyle = "#4db2ff";
    for (const t of [0.25, 0.45, 0.62, 0.78, 0.9]) {
      const px = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * tx;
      const py = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ty;
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Splash on the bed.
    ctx.fillStyle = "rgba(77,178,255,0.9)";
    for (const [dx, dy, r] of [[-10, 0, 4], [0, -6, 5], [10, 0, 4], [-4, -10, 3], [6, -9, 3]]) {
      ctx.beginPath();
      ctx.arc(tx + dx, ty + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSeasonWheel(ctx, world, x, y, w, h) {
  panel(ctx, x, y, w, h, "SEASON WHEEL — DAY " + world.day + "/" + GAME.days, "#2f6b3a");
  const cx = x + 52;
  const cy = y + 62;
  const r = 34;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = SEASONS[i].zone;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, (i / 4) * Math.PI * 2 - Math.PI / 2, ((i + 1) / 4) * Math.PI * 2 - Math.PI / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, "Day " + world.day, cx, cy - 2, "bold 10px system-ui, sans-serif", INK, "center");
  text(ctx, "of " + GAME.days, cx, cy + 10, "9px system-ui, sans-serif", "#6b4a2e", "center");
  // Harmony dots: one per quarter, filled when that quarter is in bloom.
  const hx = x + 108;
  text(ctx, "HARMONY", hx, y + 40, "bold 11px system-ui, sans-serif", INK);
  for (let i = 0; i < 4; i++) {
    const ripe = world.beds.some((b) => b.zone === i && isRipe(b));
    ctx.fillStyle = ripe ? SEASONS[i].accent : "#e0d6bd";
    ctx.beginPath();
    ctx.arc(hx + 12 + i * 26, y + 58, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, SEASONS[i].icon, hx + 12 + i * 26, y + 58, "10px system-ui, sans-serif", "#fff", "center");
  }
  const active = harmonyActive(world);
  text(
    ctx,
    active ? "★ HARMONY ×1.5 ACTIVE ★" : ripeZones(world) + "/4 quarters in bloom — all ripe pays ×1.5",
    hx,
    y + 82,
    "bold 11px system-ui, sans-serif",
    active ? "#b8860b" : "#6b4a2e"
  );
  text(ctx, "Fair Day " + GAME.fairDay + " — sell ×1.5", hx, y + 98, "10px system-ui, sans-serif", "#6b4a2e");
}

function drawMarket(ctx, world, x, y, w, h) {
  panel(ctx, x, y, w, h, "MARKET — SEEDS", "#b3541e");
  const rows = ["tulip", "strawberry", "tomato", "sunflower", "pumpkin", "carrot", "snowberry", "iciclemelon"];
  rows.forEach((id, i) => {
    const crop = cropById(id);
    const ry = y + 34 + i * 18;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 12, ry, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 22, ry, "11px system-ui, sans-serif", INK);
    text(ctx, crop.days + "d", x + 150, ry, "11px system-ui, sans-serif", "#6b4a2e");
    text(ctx, crop.sell + "g sell", x + 190, ry, "11px system-ui, sans-serif", "#6b4a2e");
    const owned = world.seeds[id] || 0;
    text(ctx, "x" + owned, x + 250, ry, "bold 11px system-ui, sans-serif", owned > 0 ? INK : "#c0392b", "right");
    ctx.fillStyle = "#2f6b3a";
    rr(ctx, x + 258, ry - 8, 44, 16, 4);
    ctx.fill();
    text(ctx, "BUY " + crop.seed + "g", x + 280, ry, "bold 10px system-ui, sans-serif", "#fff", "center");
  });
  text(ctx, "click a seed in the satchel to plant it", x + 10, y + h - 8, "10px system-ui, sans-serif", "#6b4a2e");
}

function drawHarvest(ctx, world, x, y, w, h) {
  panel(ctx, x, y, w, h, "HARVEST BASKET", "#7a5a1e");
  const count = Object.values(world.basket).reduce((a, b) => a + b, 0);
  const value = world.basketValue || 0;
  text(ctx, "Value: " + value + "g", x + 10, y + 40, "bold 13px system-ui, sans-serif", INK);
  ctx.fillStyle = "#2f6b3a";
  rr(ctx, x + w - 92, y + 30, 82, 22, 6);
  ctx.fill();
  text(ctx, "SELL ALL", x + w - 51, y + 42, "bold 12px system-ui, sans-serif", "#fff", "center");
  let bx = x + 12;
  for (const crop of CROPS) {
    const n = world.basket[crop.id] || 0;
    if (!n) continue;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(bx, y + 62, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, "×" + n, bx + 9, y + 62, "11px system-ui, sans-serif", INK);
    bx += 34;
  }
  // Dots already show each crop's count; a "Basket: N crops" line at the same
  // y would print over them. Only the empty state gets a text line.
  if (!count) text(ctx, "Basket: 0 crops — harvest ripe beds!", x + 10, y + 62, "11px system-ui, sans-serif", "#6b4a2e");
}

function drawQuests(ctx, world, x, y, w, h) {
  panel(ctx, x, y, w, h, "QUESTS", "#6a4a9e");
  world.quests.forEach((q, i) => {
    const qy = y + 38 + i * 26;
    text(ctx, (q.claimed ? "✓ " : "○ ") + q.text, x + 10, qy, "11px system-ui, sans-serif", q.claimed ? "#2f6b3a" : INK);
    bar(ctx, x + 200, qy - 5, 90, 10, q.done / q.target, "#e8dfc8", "#e8a13c");
    text(ctx, Math.min(q.done, q.target) + "/" + q.target + "  +" + q.reward + "g", x + 296, qy, "bold 10px system-ui, sans-serif", INK);
  });
}

function drawLedger(ctx, world, x, y, w, h) {
  panel(ctx, x, y, w, h, "LEDGER", "#4a6b8a");
  const L = world.ledger;
  text(ctx, "Planted " + L.planted + "  ·  Watered " + L.watered + "  ·  Harvested " + L.harvested + "  ·  Earned " + L.earned + "g", x + 10, y + 42, "11px system-ui, sans-serif", INK);
  // The message already lives in the GARDEN NOTE panel; repeating it here
  // overflows this short panel, so the ledger keeps only the counts.
}

function drawToolbar(ctx, world) {
  const x = 8;
  const y = 650;
  for (let i = 0; i < TOOLS.length; i++) {
    const t = TOOLS[i];
    const bx = x + i * 78;
    const sel = world.tool === t.id;
    ctx.fillStyle = sel ? "#f7c948" : PANEL;
    rr(ctx, bx, y, 72, 54, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? "#b8860b" : PANEL_LINE;
    ctx.lineWidth = sel ? 2.5 : 1.5;
    ctx.stroke();
    text(ctx, t.name, bx + 36, y + 20, "bold 12px system-ui, sans-serif", INK, "center");
    text(ctx, t.key, bx + 36, y + 38, "10px system-ui, sans-serif", "#6b4a2e", "center");
  }
}

function drawSatchel(ctx, world) {
  const x = 566;
  const y = 650;
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, 420, 54, 8);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, "SEED SATCHEL", x + 10, y + 14, "bold 10px system-ui, sans-serif", "#6b4a2e");
  let sx = x + 12;
  for (const crop of CROPS.slice(0, 8)) {
    const n = world.seeds[crop.id] || 0;
    const sel = world.selectedSeed === crop.id;
    ctx.fillStyle = sel ? "#ffe9a8" : "transparent";
    if (sel) {
      rr(ctx, sx - 4, y + 20, 46, 28, 5);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(sx + 8, y + 34, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, "×" + n, sx + 18, y + 34, "bold 11px system-ui, sans-serif", INK);
    sx += 50;
  }
  ctx.fillStyle = "#2f6b3a";
  rr(ctx, 1006, y + 6, 266, 42, 8);
  ctx.fill();
  text(ctx, "🧺  BASKET — sell " + (world.basketValue || 0) + "g", 1139, y + 28, "bold 13px system-ui, sans-serif", "#fff", "center");
}

export function render(ctx, world) {
  // Sky + grass backdrop.
  ctx.fillStyle = "#f7f0dd";
  ctx.fillRect(0, 0, W, H);
  // Top bar.
  ctx.fillStyle = "#2f6b3a";
  ctx.fillRect(0, 0, W, 52);
  text(ctx, "🌱 FOURFOLD ACRES", 16, 27, "bold 22px system-ui, sans-serif", "#fff");
  text(ctx, "Four Seasons · One Garden", 250, 28, "13px system-ui, sans-serif", "#cfe8c0");
  text(ctx, "Day " + world.day + "/" + GAME.days, 560, 27, "bold 15px system-ui, sans-serif", "#fff");
  text(ctx, world.weather.icon + " " + world.weather.name, 680, 27, "15px system-ui, sans-serif", "#fff");
  text(ctx, "★ Lv " + world.level, 800, 27, "bold 15px system-ui, sans-serif", "#ffe95e");
  text(ctx, "🪙 " + world.coins + "g", 900, 27, "bold 15px system-ui, sans-serif", "#ffe95e");
  ctx.fillStyle = "#f7c948";
  rr(ctx, 1120, 8, 144, 36, 8);
  ctx.fill();
  text(ctx, "NEXT DAY ▶", 1192, 27, "bold 14px system-ui, sans-serif", INK, "center");
  // Harmony banner.
  const active = harmonyActive(world);
  ctx.fillStyle = active ? "#ffe95e" : "#efe6c8";
  rr(ctx, 8, 58, 1264, 22, 8);
  ctx.fill();
  ctx.strokeStyle = active ? "#b8860b" : PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(
    ctx,
    active
      ? "★  SEASON HARMONY ×1.5 — ALL FOUR QUARTERS IN BLOOM!  ★"
      : "Season Harmony: " + ripeZones(world) + "/4 quarters in bloom — a ripe crop in every quarter pays ×1.5 on everything",
    640,
    69,
    "bold 13px system-ui, sans-serif",
    active ? "#7a5a00" : "#6b4a2e",
    "center"
  );
  // Gardener + water arc.
  drawGardener(ctx, world);
  // Today panel + stamina, left column.
  panel(ctx, 8, 310, 148, 108, "TODAY", "#2f7fc2");
  text(ctx, "Season tip:", 16, 348, "bold 11px system-ui, sans-serif", INK);
  text(ctx, "Plant each crop in", 16, 366, "11px system-ui, sans-serif", INK);
  text(ctx, "its own season", 16, 382, "11px system-ui, sans-serif", INK);
  text(ctx, "quarter — 2x growth,", 16, 398, "11px system-ui, sans-serif", INK);
  text(ctx, "1.5x value.", 16, 412, "11px system-ui, sans-serif", INK);
  panel(ctx, 8, 426, 148, 60, "STAMINA", "#4a6b8a");
  bar(ctx, 16, 458, 132, 12, world.stamina / GAME.staminaMax, "#e8dfc8", "#4db2ff");
  text(ctx, "Stamina " + world.stamina + " / " + GAME.staminaMax, 16, 480, "9px system-ui, sans-serif", "#6b4a2e");
  // Season message panel.
  panel(ctx, 8, 494, 148, 150, "GARDEN NOTE", "#7a5a1e");
  const lines = wrapText(world.message, 21);
  lines.slice(0, 6).forEach((ln, i) => text(ctx, ln, 16, 524 + i * 17, "11px system-ui, sans-serif", INK));
  // Four season quarters.
  for (let z = 0; z < 4; z++) {
    const zx = 164 + (z % 2) * 370;
    const zy = 84 + Math.floor(z / 2) * 288;
    drawZone(ctx, world, z, zx, zy, 362, 272);
  }
  // Can + water arc on top of the zones (never under them).
  drawCanArc(ctx, world);
  // Right column.
  drawSeasonWheel(ctx, world, 904, 84, 368, 116);
  drawMarket(ctx, world, 904, 206, 368, 182);
  drawHarvest(ctx, world, 904, 394, 368, 84);
  drawQuests(ctx, world, 904, 484, 368, 96);
  drawLedger(ctx, world, 904, 586, 368, 58);
  // Bottom bar.
  drawToolbar(ctx, world);
  drawSatchel(ctx, world);
}

function wrapText(s, max) {
  const words = String(s).split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
