// shots.js — staged states for the four screenshots.
// Each shot is a deterministic world: the same seed, the same plantings, the
// same coins and quests, so a re-taken screenshot is byte-identical.
// Shot 1 (cover) is the hero: day 9, Harmony live, the can raised with a
// long water arc over the Spring beds, every quarter in bloom.

import { newWorld } from "./state.js";

function setBed(world, bedId, crop, growth, moisture, pest = null, composted = false) {
  const bed = world.beds[bedId];
  bed.crop = crop;
  bed.growth = growth;
  bed.moisture = moisture;
  bed.pest = pest;
  bed.composted = composted;
}

function zoneBeds(world, zone, plan) {
  // plan: [[crop, growth, moisture], ...] for the zone's 6 beds.
  plan.forEach(([crop, growth, moisture], i) => {
    setBed(world, zone * 6 + i, crop, growth, moisture);
  });
}

export function applyShot(world, n) {
  if (n === 1) {
    // COVER — day 9, Harmony live, can raised, arc over Spring bed 1.
    world.day = 9;
    world.coins = 612;
    world.xp = 245;
    world.level = 5;
    world.stamina = 100;
    world.tool = "can";
    world.selectedSeed = "tulip";
    world.lastWateredBed = 1;
    world.weather = { id: "sunny", name: "Sunny", icon: "☀️", rain: false };
    zoneBeds(world, 0, [
      ["tulip", 100, 82],
      ["strawberry", 85, 88],
      ["pea", 60, 74],
      ["tulip", 45, 91],
      ["strawberry", 100, 79],
      ["pea", 28, 86],
    ]);
    zoneBeds(world, 1, [
      ["tomato", 100, 70],
      ["sunflower", 70, 84],
      ["corn", 55, 66],
      ["tomato", 90, 72],
      ["sunflower", 30, 90],
      ["corn", 100, 64],
    ]);
    zoneBeds(world, 2, [
      ["pumpkin", 65, 60],
      ["carrot", 100, 88],
      ["apple", 80, 76],
      ["pumpkin", 40, 68],
      ["carrot", 95, 92],
      ["apple", 100, 74],
    ]);
    zoneBeds(world, 3, [
      ["snowberry", 100, 80],
      ["frostcabbage", 75, 86],
      ["iciclemelon", 50, 78],
      ["snowberry", 88, 82],
      ["frostcabbage", 100, 94],
      ["iciclemelon", 35, 90],
    ]);
    world.beds[2 * 6 + 0].pest = { id: "aphid", name: "Aphid", icon: "🐜", stunt: 0.5 };
    world.beds[0 * 6 + 3].composted = true;
    world.beds[1].wetFlash = 1;
    world.beds[1].moisture = 100;
    world.basket = { tomato: 3, carrot: 2, pumpkin: 2, sunflower: 4, corn: 3, snowberry: 4, strawberry: 3, tulip: 2 };
    world.basketValue = 733;
    world.quests[0].done = 3;
    world.quests[1].done = 9;
    world.quests[2].done = 4;
    world.ledger = { planted: 58, watered: 74, harvested: 23, earned: 118 };
    world.message = "Season Harmony is live — every harvest pays ×1.5!";
    return world;
  }
  if (n === 2) {
    // PLANT — day 3, early garden, seeds in hand.
    world.day = 3;
    world.coins = 48;
    world.xp = 12;
    world.level = 1;
    world.stamina = 100;
    world.tool = "seeds";
    world.selectedSeed = "tulip";
    world.lastWateredBed = null;
    world.weather = { id: "sunny", name: "Sunny", icon: "☀️", rain: false };
    zoneBeds(world, 0, [
      ["tulip", 25, 70],
      ["pea", 15, 64],
      [null, 0, 45],
      ["strawberry", 10, 72],
      [null, 0, 50],
      ["tulip", 35, 68],
    ]);
    zoneBeds(world, 1, [
      ["tomato", 20, 66],
      [null, 0, 42],
      [null, 0, 48],
      ["sunflower", 12, 70],
      [null, 0, 44],
      [null, 0, 52],
    ]);
    zoneBeds(world, 2, [
      [null, 0, 46],
      ["carrot", 18, 74],
      [null, 0, 40],
      [null, 0, 50],
      [null, 0, 44],
      [null, 0, 48],
    ]);
    for (let i = 0; i < 6; i++) {
      setBed(world, 3 * 6 + i, null, 0, 45 + i * 3);
    }
    world.basket = {};
    world.basketValue = 0;
    world.quests[0].done = 0;
    world.quests[1].done = 2;
    world.quests[2].done = 0;
    world.ledger = { planted: 6, watered: 4, harvested: 0, earned: 0 };
    world.message = "Plant in the matching season quarter to grow twice as fast!";
    return world;
  }
  if (n === 3) {
    // MARKET — day 12, coins to spend, shopping for Winter seeds.
    world.day = 12;
    world.coins = 486;
    world.xp = 180;
    world.level = 4;
    world.stamina = 88;
    world.tool = "seeds";
    world.selectedSeed = "snowberry";
    world.lastWateredBed = null;
    world.weather = { id: "cloudy", name: "Cloudy", icon: "⛅", rain: false };
    zoneBeds(world, 0, [
      ["tulip", 100, 62],
      ["strawberry", 55, 80],
      ["pea", 90, 70],
      [null, 0, 48],
      ["strawberry", 40, 76],
      ["pea", 100, 66],
    ]);
    zoneBeds(world, 1, [
      ["tomato", 75, 72],
      ["sunflower", 100, 64],
      ["corn", 45, 82],
      ["tomato", 30, 78],
      [null, 0, 50],
      ["corn", 85, 68],
    ]);
    zoneBeds(world, 2, [
      ["pumpkin", 50, 70],
      ["carrot", 100, 84],
      ["apple", 65, 74],
      ["pumpkin", 100, 60],
      ["carrot", 35, 88],
      [null, 0, 46],
    ]);
    zoneBeds(world, 3, [
      ["snowberry", 60, 86],
      ["frostcabbage", 100, 78],
      ["iciclemelon", 40, 82],
      [null, 0, 52],
      ["snowberry", 25, 90],
      ["frostcabbage", 70, 76],
    ]);
    world.basket = { tulip: 2, pea: 3, sunflower: 2, carrot: 1 };
    world.basketValue = 210;
    world.quests[0].done = 4;
    world.quests[1].done = 10;
    world.quests[2].done = 3;
    world.ledger = { planted: 40, watered: 52, harvested: 14, earned: 86 };
    world.message = "The market has fresh seeds — Snowberry pays 24g in Winter!";
    return world;
  }
  // Shot 4 — HARVEST FAIR, day 20: full basket, everything ripe, sell ×1.5.
  world.day = 20;
  world.coins = 926;
  world.xp = 380;
  world.level = 6;
  world.stamina = 100;
  world.tool = "harvest";
  world.selectedSeed = "pumpkin";
  world.lastWateredBed = null;
  world.weather = { id: "sunny", name: "Sunny", icon: "☀️", rain: false };
  zoneBeds(world, 0, [
    ["tulip", 100, 72],
    ["strawberry", 100, 80],
    ["pea", 100, 68],
    ["tulip", 95, 84],
    ["strawberry", 100, 76],
    ["pea", 100, 70],
  ]);
  zoneBeds(world, 1, [
    ["tomato", 100, 66],
    ["sunflower", 100, 78],
    ["corn", 100, 72],
    ["tomato", 100, 80],
    ["sunflower", 95, 74],
    ["corn", 100, 68],
  ]);
  zoneBeds(world, 2, [
    ["pumpkin", 100, 62],
    ["carrot", 100, 82],
    ["apple", 100, 74],
    ["pumpkin", 100, 70],
    ["carrot", 100, 86],
    ["apple", 100, 72],
  ]);
  zoneBeds(world, 3, [
    ["snowberry", 100, 78],
    ["frostcabbage", 100, 84],
    ["iciclemelon", 100, 76],
    ["snowberry", 100, 80],
    ["frostcabbage", 100, 88],
    ["iciclemelon", 95, 74],
  ]);
  world.basket = { tulip: 4, strawberry: 3, tomato: 4, sunflower: 3, pumpkin: 2, carrot: 3, apple: 2, snowberry: 3, frostcabbage: 2, iciclemelon: 1 };
  world.basketValue = 894;
  world.quests[0].done = 6;
  world.quests[1].done = 12;
  world.quests[2].done = 4;
  world.quests[0].claimed = true;
  world.quests[1].claimed = true;
  world.ledger = { planted: 72, watered: 96, harvested: 41, earned: 342 };
  world.message = "Harvest Fair Day 20 — everything sells ×1.5! Sell it all!";
  return world;
}

export function shotWorld(n, seed = 20261203) {
  const world = newWorld(seed);
  return applyShot(world, n);
}
