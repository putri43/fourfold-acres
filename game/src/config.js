// config.js — seasons, quarters, crops, quests and weather for Fourfold Acres.
// The twist: the garden holds FOUR SEASONS AT ONCE. Each quarter of the garden
// is locked to one season, and every crop only thrives in its own season's
// quarter. Planting in-season grows twice as fast and pays 1.5x; planting
// out of season grows at half speed. When all four quarters hold a ripe crop,
// the Seasonal Harmony bonus pays 1.5x on everything.

export const SEASONS = [
  { id: "spring", name: "Spring", icon: "🌸", sky: "#ffe9f2", zone: "#f7a8c4", soil: "#7a4a32", leaf: "#5fae4e", accent: "#e86ba0" },
  { id: "summer", name: "Summer", icon: "☀️", sky: "#e8f7d8", zone: "#7ec850", soil: "#6b4a2e", leaf: "#3f9142", accent: "#e8a13c" },
  { id: "autumn", name: "Autumn", icon: "🍂", sky: "#ffedd0", zone: "#e8963c", soil: "#5f3d24", leaf: "#c96a1e", accent: "#b3541e" },
  { id: "winter", name: "Winter", icon: "❄️", sky: "#e2f0fb", zone: "#a8d0e8", soil: "#4a3f38", leaf: "#7fb3d5", accent: "#4a90c2" },
];

// 12 crops, 3 per season. kind: flower | fruit | root — it changes the ripe drawing.
export const CROPS = [
  { id: "tulip", name: "Tulip", season: 0, days: 2, seed: 4, sell: 9, kind: "flower", color: "#ff5e8a" },
  { id: "pea", name: "Pea", season: 0, days: 3, seed: 5, sell: 12, kind: "fruit", color: "#7ed321" },
  { id: "strawberry", name: "Strawberry", season: 0, days: 4, seed: 8, sell: 20, kind: "fruit", color: "#e83e5a" },
  { id: "tomato", name: "Tomato", season: 1, days: 3, seed: 6, sell: 14, kind: "fruit", color: "#e8442e" },
  { id: "sunflower", name: "Sunflower", season: 1, days: 4, seed: 7, sell: 18, kind: "flower", color: "#f7c948" },
  { id: "corn", name: "Corn", season: 1, days: 5, seed: 9, sell: 24, kind: "fruit", color: "#f2d13d" },
  { id: "pumpkin", name: "Pumpkin", season: 2, days: 5, seed: 10, sell: 26, kind: "fruit", color: "#ef7d1a" },
  { id: "carrot", name: "Carrot", season: 2, days: 3, seed: 4, sell: 11, kind: "root", color: "#ed7a1e" },
  { id: "apple", name: "Apple", season: 2, days: 4, seed: 8, sell: 21, kind: "fruit", color: "#d92b2b" },
  { id: "snowberry", name: "Snowberry", season: 3, days: 4, seed: 9, sell: 24, kind: "fruit", color: "#bfe3ff" },
  { id: "frostcabbage", name: "Frost Cabbage", season: 3, days: 3, seed: 6, sell: 15, kind: "root", color: "#9fd8c9" },
  { id: "iciclemelon", name: "Icicle Melon", season: 3, days: 6, seed: 12, sell: 34, kind: "fruit", color: "#7fd4e8" },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export const PESTS = [
  { id: "aphid", name: "Aphid", icon: "🐜", stunt: 0.5 },
  { id: "snail", name: "Snail", icon: "🐌", stunt: 0.4 },
  { id: "mildew", name: "Mildew", icon: "🍄", stunt: 0.6 },
];

export const WEATHERS = [
  { id: "sunny", name: "Sunny", icon: "☀️", rain: false },
  { id: "rain", name: "Rain", icon: "🌧️", rain: true },
  { id: "cloudy", name: "Cloudy", icon: "⛅", rain: false },
  { id: "breeze", name: "Breeze", icon: "🍃", rain: false },
];

export const QUESTS = [
  { id: "q1", text: "Harvest 6 crops", target: 6, reward: 40, kind: "harvest" },
  { id: "q2", text: "Water 12 beds", target: 12, reward: 35, kind: "water" },
  { id: "q3", text: "Bloom all 4 seasons", target: 4, reward: 60, kind: "harmony" },
];

export const GAME = {
  width: 1280,
  height: 720,
  days: 20,
  fairDay: 20,
  bedsPerZone: 6,
  zones: 4,
  startCoins: 60,
  harmonyMult: 1.5,
  inSeasonGrowth: 2.0,
  inSeasonValue: 1.5,
  outSeasonGrowth: 0.5,
  fairMult: 1.5,
  waterCost: 0,
  staminaMax: 100,
  staminaPerAction: 4,
};

export const TOOLS = [
  { id: "hoe", name: "Hoe", key: "Q", hint: "Till a bed" },
  { id: "seeds", name: "Seeds", key: "1", hint: "Plant a seed" },
  { id: "can", name: "Can", key: "W", hint: "Water a bed" },
  { id: "compost", name: "Compost", key: "C", hint: "Feed a bed" },
  { id: "harvest", name: "Harvest", key: "H", hint: "Pick ripe crops" },
  { id: "spray", name: "Spray", key: "X", hint: "Clear pests" },
  { id: "sleep", name: "Sleep", key: "N", hint: "End the day" },
];
