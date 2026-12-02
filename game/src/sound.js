// sound.js — tiny WebAudio blips for Fourfold Acres.
// No audio files, no network: every sound is a short oscillator note.
// Silently no-ops where there is no audio (headless screenshots).

let ctx = null;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

export function blip(freq = 440, dur = 0.08, type = "sine", gain = 0.05) {
  const c = ac();
  if (!c) return;
  try {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  } catch {
    // Audio is decoration; a failure never breaks the game.
  }
}

export const sounds = {
  plant: () => blip(520, 0.09, "sine", 0.05),
  water: () => {
    blip(300, 0.12, "sine", 0.04);
    setTimeout(() => blip(420, 0.1, "sine", 0.04), 70);
  },
  harvest: () => {
    blip(660, 0.08, "triangle", 0.05);
    setTimeout(() => blip(880, 0.12, "triangle", 0.05), 80);
  },
  coin: () => {
    blip(990, 0.07, "square", 0.03);
    setTimeout(() => blip(1320, 0.1, "square", 0.03), 70);
  },
  error: () => blip(180, 0.15, "sawtooth", 0.04),
  day: () => {
    blip(440, 0.1, "sine", 0.05);
    setTimeout(() => blip(554, 0.1, "sine", 0.05), 90);
    setTimeout(() => blip(659, 0.14, "sine", 0.05), 180);
  },
};
