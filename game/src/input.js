// input.js — mouse and keyboard for Fourfold Acres.
// Click a bed to use the selected tool on it; click a toolbar button, a seed
// in the satchel, the market BUY, SELL ALL or NEXT DAY to act. Keys: Q/W/C/H/X
// switch tools, 1-8 pick a seed, N ends the day, Space waters the hovered bed.

import { TOOLS } from "./config.js";
import { buySeed, claimQuest, compostBed, harvestBed, nextDay, plantSeed, sellAll, sprayBed, waterBed } from "./state.js";

function bedAt(world, mx, my) {
  for (let z = 0; z < 4; z++) {
    const zx = 164 + (z % 2) * 370;
    const zy = 84 + Math.floor(z / 2) * 288;
    for (let i = 0; i < 6; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bx = zx + 8 + col * 117;
      const by = zy + 34 + row * 112;
      if (mx >= bx && mx <= bx + 111 && my >= by && my <= by + 106) {
        return z * 6 + i;
      }
    }
  }
  return -1;
}

export function attachInput(canvas, world, onChange) {
  let hoverBed = -1;

  function useToolOn(bedId) {
    let err = null;
    if (world.tool === "seeds") err = plantSeed(world, bedId);
    else if (world.tool === "can") err = waterBed(world, bedId);
    else if (world.tool === "harvest") err = harvestBed(world, bedId);
    else if (world.tool === "compost") err = compostBed(world, bedId);
    else if (world.tool === "spray") err = sprayBed(world, bedId);
    else if (world.tool === "hoe") {
      const bed = world.beds[bedId];
      if (bed.crop) err = "That bed is planted — harvest it first.";
      else {
        bed.moisture = Math.min(100, bed.moisture + 15);
        world.message = "Tilled! The soil is loose and ready.";
      }
    }
    if (err) world.message = err;
    onChange();
  }

  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 1280;
    const my = ((e.clientY - r.top) / r.height) * 720;
    hoverBed = bedAt(world, mx, my);
    canvas.style.cursor = hoverBed >= 0 ? "pointer" : "default";
  });

  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 1280;
    const my = ((e.clientY - r.top) / r.height) * 720;
    // NEXT DAY button.
    if (mx >= 1120 && mx <= 1264 && my >= 8 && my <= 44) {
      nextDay(world);
      onChange();
      return;
    }
    // Toolbar.
    if (my >= 650 && my <= 704) {
      for (let i = 0; i < TOOLS.length; i++) {
        if (mx >= 8 + i * 78 && mx <= 8 + i * 78 + 72) {
          if (TOOLS[i].id === "sleep") nextDay(world);
          else world.tool = TOOLS[i].id;
          onChange();
          return;
        }
      }
    }
    // Market BUY buttons (right column, 8 rows).
    if (mx >= 904 + 258 && mx <= 904 + 302 && my >= 206 + 26 && my <= 206 + 26 + 8 * 18) {
      const idx = Math.floor((my - (206 + 26)) / 18);
      const ids = ["tulip", "strawberry", "tomato", "sunflower", "pumpkin", "carrot", "snowberry", "iciclemelon"];
      const err = buySeed(world, ids[idx]);
      if (err) world.message = err;
      onChange();
      return;
    }
    // SELL ALL button.
    if (mx >= 904 + 368 - 92 && mx <= 904 + 368 - 10 && my >= 394 + 30 && my <= 394 + 52) {
      const err = sellAll(world);
      if (err) world.message = err;
      onChange();
      return;
    }
    // Basket button (bottom right).
    if (mx >= 1006 && mx <= 1272 && my >= 656 && my <= 698) {
      const err = sellAll(world);
      if (err) world.message = err;
      onChange();
      return;
    }
    // Quest claim (click a finished quest row).
    if (mx >= 904 && mx <= 1272 && my >= 484 + 30 && my <= 484 + 30 + 3 * 26) {
      const qi = Math.floor((my - (484 + 30)) / 26);
      const q = world.quests[qi];
      if (q && q.done >= q.target && !q.claimed) {
        const err = claimQuest(world, q.id);
        if (err) world.message = err;
        onChange();
        return;
      }
    }
    // Seed satchel: pick a seed.
    if (my >= 670 && my <= 698 && mx >= 578 && mx <= 978) {
      const ids = ["tulip", "pea", "strawberry", "tomato", "sunflower", "corn", "pumpkin", "carrot"];
      const idx = Math.floor((mx - 578) / 50);
      if (ids[idx]) {
        world.selectedSeed = ids[idx];
        world.tool = "seeds";
        onChange();
        return;
      }
    }
    // A bed.
    const bedId = bedAt(world, mx, my);
    if (bedId >= 0) {
      useToolOn(bedId);
      return;
    }
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    const toolKeys = { q: "hoe", w: "can", c: "compost", h: "harvest", x: "spray", n: "sleep" };
    if (toolKeys[k]) {
      if (k === "n") nextDay(world);
      else world.tool = toolKeys[k];
      onChange();
      return;
    }
    const seedIds = ["tulip", "pea", "strawberry", "tomato", "sunflower", "corn", "pumpkin", "carrot"];
    if (k >= "1" && k <= "8") {
      world.selectedSeed = seedIds[Number(k) - 1];
      world.tool = "seeds";
      onChange();
    }
    if (k === " ") {
      if (hoverBed >= 0 && world.tool === "can") useToolOn(hoverBed);
      e.preventDefault();
    }
  });
}
