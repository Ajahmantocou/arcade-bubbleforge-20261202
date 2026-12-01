// Bubbleforge — tuning, palette and wave table.
// One job: every number the game balances on lives here, so tuning never
// means hunting through logic files.

export const VIEW = { width: 960, height: 720 };

export const HUD = {
  topBarHeight: 76,
  ceilingY: 76,
  floorY: 688,
  nozzleY: 648,
};

export const PLAYER = {
  nozzleWidth: 92,
  nozzleHeight: 26,
  moveSpeed: 560, // px per second, keyboard
  mouseLerp: 18, // how fast the nozzle chases the pointer
  gustReach: 190, // horizontal reach of a gust, px
  gustPush: 620, // horizontal acceleration a gust applies
  gustLift: 46, // small upward nudge while gusting
  staminaMax: 100,
  staminaDrain: 42, // per second while gusting
  staminaRefill: 30, // per second while resting
  overheatLockout: 0.7, // seconds the gust refuses after empty
};

export const BUBBLE = {
  radiusBySize: [0, 16, 24, 33, 42],
  riseBase: 30, // px per second, wave 1
  risePerWave: 5,
  wobbleAmp: 16,
  wobbleSpeed: 1.6,
  maxSize: 4,
  spawnIntervalBase: 1.3, // seconds between spawns, wave 1
  spawnIntervalMin: 0.42,
  spawnIntervalPerWave: 0.07,
  escapeScore: 10, // times size squared, times combo
  mergeScore: 5, // times new size squared
};

// Four bubble inks. Wave 1 plays with two, wave 2 adds the third,
// wave 3 and up play with all four.
export const INKS = [
  { name: 'ember', main: '#ff7a1a', light: '#ffc46b', dark: '#b34700', glow: 'rgba(255,122,26,0.55)' },
  { name: 'aqua', main: '#22d3ee', light: '#a5f3fc', dark: '#0e7490', glow: 'rgba(34,211,238,0.55)' },
  { name: 'violet', main: '#c084fc', light: '#e9d5ff', dark: '#7e22ce', glow: 'rgba(192,132,252,0.55)' },
  { name: 'lime', main: '#a3e635', light: '#d9f99d', dark: '#4d7c0f', glow: 'rgba(163,230,53,0.55)' },
];

export function inksForWave(wave) {
  return INKS.slice(0, wave === 1 ? 2 : wave === 2 ? 3 : 4);
}

export function gateWidthForWave(wave) {
  return Math.max(92, 156 - (wave - 1) * 8);
}

export function riseSpeedForWave(wave) {
  return BUBBLE.riseBase + (wave - 1) * BUBBLE.risePerWave;
}

export function spawnIntervalForWave(wave) {
  return Math.max(
    BUBBLE.spawnIntervalMin,
    BUBBLE.spawnIntervalBase - (wave - 1) * BUBBLE.spawnIntervalPerWave,
  );
}

// Escapes needed to open the next wave.
export const ESCAPES_PER_WAVE = 12;

export const LIVES_START = 3;
export const COMBO_MAX = 5;

export const COLORS = {
  bgTop: '#160b08',
  bgBottom: '#2b120a',
  brick: '#1d0f0a',
  iron: '#3a3f4a',
  ironDark: '#23262e',
  spike: '#c7ccd6',
  gold: '#ffd166',
  cream: '#fff3d6',
  danger: '#ff4d4d',
  muted: '#b8a894',
};
