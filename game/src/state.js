// state.js — the world of Fourfold Acres and every action the player can take.
// A bed belongs to one season quarter (zone 0..3). A crop grows toward 100;
// its stage is growth / 25 (0 seedling, 1 sprout, 2 mature, 3 ripe).
// Moisture carries between days: watered soil stays wet, dry soil stalls growth.

import { CROPS, GAME, PESTS, QUESTS, WEATHERS, cropById } from "./config.js";
import { hashSeed, makeRng } from "./random.js";

export function newWorld(seed = 20261203) {
  const rng = makeRng(seed);
  const beds = [];
  for (let zone = 0; zone < GAME.zones; zone++) {
    for (let i = 0; i < GAME.bedsPerZone; i++) {
      beds.push({
        id: zone * GAME.bedsPerZone + i,
        zone,
        crop: null,
        growth: 0,
        moisture: 40 + rng.int(0, 30),
        pest: null,
        composted: false,
        wetFlash: 0,
      });
    }
  }
  const seeds = {};
  for (const c of CROPS) seeds[c.id] = c.season === 0 ? 4 : 3;
  return {
    seed,
    day: 1,
    coins: GAME.startCoins,
    xp: 0,
    level: 1,
    stamina: GAME.staminaMax,
    beds,
    seeds,
    basket: {},
    quests: QUESTS.map((q) => ({ ...q, done: 0, claimed: false })),
    ledger: { planted: 0, watered: 0, harvested: 0, earned: 0 },
    weather: weatherForDay(1, seed),
    tool: "can",
    selectedSeed: "tulip",
    message: "Plant in the matching season quarter to grow twice as fast!",
    lastWateredBed: null,
    fairDone: false,
    over: false,
  };
}

export function weatherForDay(day, seed) {
  const rng = makeRng(hashSeed("fourfold-day-" + day + "-" + seed));
  return rng.pick(WEATHERS);
}

export function stageOf(bed) {
  if (!bed.crop) return -1;
  return Math.min(3, Math.floor(bed.growth / 25));
}

export function isRipe(bed) {
  return !!bed.crop && bed.growth >= 100;
}

// A crop in its own season quarter grows twice as fast and pays 1.5x.
// Out of season it crawls at half speed.
export function seasonMatch(bed) {
  if (!bed.crop) return 1;
  const crop = cropById(bed.crop);
  return crop.season === bed.zone ? GAME.inSeasonGrowth : GAME.outSeasonGrowth;
}

export function valueMult(bed, world) {
  if (!bed.crop) return 1;
  const crop = cropById(bed.crop);
  let m = crop.season === bed.zone ? GAME.inSeasonValue : 1;
  if (harmonyActive(world)) m *= GAME.harmonyMult;
  if (world.day === GAME.fairDay) m *= GAME.fairMult;
  return m;
}

// Harmony: every quarter holds at least one ripe crop.
export function harmonyActive(world) {
  for (let z = 0; z < GAME.zones; z++) {
    const ripe = world.beds.some((b) => b.zone === z && isRipe(b));
    if (!ripe) return false;
  }
  return true;
}

export function ripeZones(world) {
  let n = 0;
  for (let z = 0; z < GAME.zones; z++) {
    if (world.beds.some((b) => b.zone === z && isRipe(b))) n++;
  }
  return n;
}

function spendStamina(world, n) {
  if (world.stamina < n) return false;
  world.stamina -= n;
  return true;
}

function questBump(world, kind, n = 1) {
  for (const q of world.quests) {
    if (q.kind === kind && !q.claimed) q.done = Math.min(q.target, q.done + n);
  }
  for (const q of world.quests) {
    if (q.kind === "harmony") q.done = ripeZones(world);
  }
}

export function plantSeed(world, bedId) {
  const bed = world.beds[bedId];
  if (!bed || bed.crop) return "That bed is already planted.";
  const crop = cropById(world.selectedSeed);
  if (!crop) return "Pick a seed first.";
  if ((world.seeds[crop.id] || 0) <= 0) return "Out of " + crop.name + " seeds — buy more at the market.";
  if (!spendStamina(world, GAME.staminaPerAction)) return "Out of stamina — sleep to end the day.";
  world.seeds[crop.id]--;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.moisture = Math.max(bed.moisture, 50);
  bed.pest = null;
  bed.composted = false;
  world.ledger.planted++;
  questBump(world, "plant");
  const match = crop.season === bed.zone;
  world.message = match
    ? crop.name + " loves this " + ["Spring", "Summer", "Autumn", "Winter"][bed.zone] + " quarter — grows 2x!"
    : crop.name + " is out of season here — it will crawl at half speed.";
  return null;
}

export function waterBed(world, bedId) {
  const bed = world.beds[bedId];
  if (!bed) return "No bed there.";
  if (!spendStamina(world, GAME.staminaPerAction)) return "Out of stamina — sleep to end the day.";
  bed.moisture = 100;
  bed.wetFlash = 1;
  world.lastWateredBed = bedId;
  world.ledger.watered++;
  questBump(world, "water");
  world.message = "Watered! Moisture 100 — this bed will drink all day.";
  return null;
}

export function harvestBed(world, bedId) {
  const bed = world.beds[bedId];
  if (!bed || !bed.crop) return "Nothing to harvest here.";
  if (!isRipe(bed)) return "Not ripe yet — " + Math.floor(bed.growth) + "% grown.";
  if (!spendStamina(world, GAME.staminaPerAction)) return "Out of stamina — sleep to end the day.";
  const crop = cropById(bed.crop);
  const value = Math.round(crop.sell * valueMult(bed, world));
  world.basket[crop.id] = (world.basket[crop.id] || 0) + 1;
  world.basketValue = (world.basketValue || 0) + value;
  bed.crop = null;
  bed.growth = 0;
  bed.pest = null;
  bed.composted = false;
  world.ledger.harvested++;
  questBump(world, "harvest");
  world.message = "Harvested " + crop.name + " — worth " + value + "g in the basket.";
  return null;
}

export function compostBed(world, bedId) {
  const bed = world.beds[bedId];
  if (!bed || !bed.crop) return "Compost feeds a growing crop.";
  if (bed.composted) return "Already fed with compost.";
  if (!spendStamina(world, GAME.staminaPerAction)) return "Out of stamina — sleep to end the day.";
  bed.composted = true;
  bed.growth = Math.min(100, bed.growth + 25);
  world.message = "Compost! +25% growth on this bed.";
  return null;
}

export function sprayBed(world, bedId) {
  const bed = world.beds[bedId];
  if (!bed || !bed.pest) return "No pests on this bed.";
  if (!spendStamina(world, GAME.staminaPerAction)) return "Out of stamina — sleep to end the day.";
  bed.pest = null;
  world.message = "Pests cleared — growth back to full speed.";
  return null;
}

export function buySeed(world, cropId) {
  const crop = cropById(cropId);
  if (!crop) return "Unknown seed.";
  if (world.coins < crop.seed) return "Not enough coins for " + crop.name + " seeds.";
  world.coins -= crop.seed;
  world.seeds[cropId] = (world.seeds[cropId] || 0) + 1;
  world.selectedSeed = cropId;
  world.message = "Bought 1 " + crop.name + " seed for " + crop.seed + "g.";
  return null;
}

export function sellAll(world) {
  const total = world.basketValue || 0;
  if (total <= 0) return "Basket is empty — harvest something first.";
  world.coins += total;
  world.ledger.earned += total;
  world.xp += Math.floor(total / 5);
  world.basket = {};
  world.basketValue = 0;
  const level = 1 + Math.floor(world.xp / 60);
  if (level > world.level) {
    world.level = level;
    world.message = "Sold everything for " + total + "g — LEVEL UP! Now Lv " + level + ".";
  } else {
    world.message = "Sold everything for " + total + "g.";
  }
  return null;
}

export function claimQuest(world, questId) {
  const q = world.quests.find((x) => x.id === questId);
  if (!q || q.claimed) return "Already claimed.";
  if (q.done < q.target) return "Quest not finished yet.";
  q.claimed = true;
  world.coins += q.reward;
  world.message = "Quest complete! +" + q.reward + "g.";
  return null;
}

export function nextDay(world) {
  const rng = makeRng(hashSeed("fourfold-growth-" + world.day + "-" + world.seed));
  for (const bed of world.beds) {
    if (!bed.crop) {
      bed.moisture = Math.max(0, bed.moisture - 10);
      continue;
    }
    const moist = bed.moisture > 30 ? 1 : 0.3;
    const pest = bed.pest ? bed.pest.stunt : 1;
    const compost = bed.composted ? 1.25 : 1;
    const crop = cropById(bed.crop);
    const daily = (100 / crop.days) * seasonMatch(bed) * moist * pest * compost;
    bed.growth = Math.min(100, bed.growth + daily);
    bed.moisture = Math.max(0, bed.moisture - 25);
    bed.wetFlash = 0;
    if (!bed.pest && rng.chance(0.08)) {
      bed.pest = PESTS[rng.int(0, PESTS.length - 1)];
    }
  }
  world.day++;
  world.stamina = GAME.staminaMax;
  world.weather = weatherForDay(world.day, world.seed);
  if (world.weather.rain) {
    for (const bed of world.beds) bed.moisture = 100;
    world.message = "Day " + world.day + " — rain waters every bed for free!";
  } else {
    world.message = "Day " + world.day + " — " + world.weather.name + ". Time to tend the garden.";
  }
  if (world.day > GAME.days) {
    world.over = true;
    world.message = "Season complete! Final harvest: sell everything at the fair.";
  }
  return null;
}

export function basketCount(world) {
  return Object.values(world.basket).reduce((a, b) => a + b, 0);
}
