// main.js — boots Fourfold Acres: a seeded world, a canvas render, input,
// and the ?shot= staging used for the entry screenshots. ?selftest=1 runs
// the scripted checks and prints SELFTEST PASS (n/n) to the page and console.

import { newWorld, plantSeed, waterBed, harvestBed, nextDay, buySeed, sellAll, compostBed, sprayBed, harmonyActive, valueMult, seasonMatch, isRipe, stageOf } from "./state.js";
import { render } from "./render.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";
import { sounds } from "./sound.js";

const params = new URLSearchParams(location.search);
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const world = newWorld(20261203);

const shot = Number(params.get("shot") || 0);
if (shot >= 1 && shot <= 4) applyShot(world, shot);

let lastAction = "";
function draw() {
  render(ctx, world);
  const note = document.getElementById("note");
  if (note) note.textContent = world.message + (lastAction ? " — " + lastAction : "");
}

attachInput(canvas, world, () => {
  draw();
});

draw();

// ---- selftest (?selftest=1) ----
function check(name, fn) {
  try {
    const ok = fn();
    return [name, !!ok];
  } catch (e) {
    return [name, false, String(e)];
  }
}

function runSelftest() {
  const results = [];
  results.push(check("plant in-season", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 0);
    return w.beds[0].crop === "tulip" && w.ledger.planted === 1;
  }));
  results.push(check("plant out-of-season is slow", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 6); // Summer quarter, tulip is Spring
    return seasonMatch(w.beds[6]) === 0.5;
  }));
  results.push(check("in-season is fast", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 0);
    return seasonMatch(w.beds[0]) === 2.0;
  }));
  results.push(check("water sets moisture 100", () => {
    const w = newWorld(7);
    waterBed(w, 0);
    return w.beds[0].moisture === 100 && w.ledger.watered === 1;
  }));
  results.push(check("growth over days", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 0);
    waterBed(w, 0);
    nextDay(w);
    return w.beds[0].growth > 50; // 2-day crop, in-season 2x, watered
  }));
  results.push(check("dry soil stalls growth", () => {
    const w1 = newWorld(7);
    w1.selectedSeed = "corn";
    plantSeed(w1, 7);
    w1.beds[7].moisture = 0;
    nextDay(w1);
    const dry = w1.beds[7].growth; // 20 x 2.0 in-season x 0.3 dry = 12
    const w2 = newWorld(7);
    w2.selectedSeed = "corn";
    plantSeed(w2, 7);
    waterBed(w2, 7);
    nextDay(w2);
    const wet = w2.beds[7].growth; // 20 x 2.0 x 1.0 wet = 40
    return dry < wet && dry < 20 && wet > 30;
  }));
  results.push(check("ripen + harvest", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 0);
    w.beds[0].growth = 100;
    const err = harvestBed(w, 0);
    return !err && w.basket.tulip === 1 && !w.beds[0].crop;
  }));
  results.push(check("harmony needs all 4 quarters ripe", () => {
    const w = newWorld(7);
    for (let z = 0; z < 4; z++) {
      w.beds[z * 6].crop = "tulip";
      w.beds[z * 6].growth = 100;
    }
    return harmonyActive(w) === true;
  }));
  results.push(check("harmony multiplies value", () => {
    const w = newWorld(7);
    for (let z = 0; z < 4; z++) {
      w.beds[z * 6].crop = "tulip";
      w.beds[z * 6].growth = 100;
    }
    return valueMult(w.beds[0], w) >= 2.25; // 1.5 in-season x 1.5 harmony
  }));
  results.push(check("fair day multiplies value", () => {
    const w = newWorld(7);
    w.day = 20;
    w.beds[0].crop = "tulip";
    w.beds[0].growth = 100;
    return valueMult(w.beds[0], w) >= 2.25; // 1.5 in-season x 1.5 fair
  }));
  results.push(check("sellAll pays basket", () => {
    const w = newWorld(7);
    w.basket = { tulip: 2 };
    w.basketValue = 18;
    const coins = w.coins;
    sellAll(w);
    return w.coins === coins + 18 && w.basketValue === 0;
  }));
  results.push(check("pest stunts + spray clears", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 0);
    w.beds[0].pest = { id: "aphid", name: "Aphid", icon: "🐜", stunt: 0.5 };
    sprayBed(w, 0);
    return w.beds[0].pest === null;
  }));
  results.push(check("buy seed / broke", () => {
    const w = newWorld(7);
    w.coins = 3;
    const err = buySeed(w, "iciclemelon");
    return !!err && w.coins === 3;
  }));
  results.push(check("compost boosts growth", () => {
    const w = newWorld(7);
    w.selectedSeed = "tulip";
    plantSeed(w, 0);
    const before = w.beds[0].growth;
    compostBed(w, 0);
    return w.beds[0].growth === before + 25;
  }));
  results.push(check("quest tracking", () => {
    const w = newWorld(7);
    waterBed(w, 0);
    waterBed(w, 1);
    return w.quests[1].done === 2;
  }));
  results.push(check("stageOf maps growth", () => {
    const w = newWorld(7);
    w.beds[0].crop = "tulip";
    w.beds[0].growth = 0;
    const a = stageOf(w.beds[0]);
    w.beds[0].growth = 60;
    const b = stageOf(w.beds[0]);
    w.beds[0].growth = 100;
    const c = stageOf(w.beds[0]);
    return a === 0 && b === 2 && c === 3 && isRipe(w.beds[0]);
  }));
  const passed = results.filter((r) => r[1]).length;
  const total = results.length;
  const line = "SELFTEST " + (passed === total ? "PASS" : "FAIL") + " (" + passed + "/" + total + ")";
  const fails = results.filter((r) => !r[1]).map((r) => r[0]).join(", ");
  const full = line + (fails ? " — failed: " + fails : "");
  console.log(full);
  document.title = full;
  const el = document.getElementById("selftest");
  if (el) el.textContent = full;
  return full;
}

if (params.get("selftest") === "1") {
  runSelftest();
}

// Gentle ambient sound on first interaction only.
window.addEventListener("pointerdown", () => sounds.day(), { once: true });
