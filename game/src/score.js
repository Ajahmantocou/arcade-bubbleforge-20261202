// Bubbleforge — score, combo, lives and waves.
// One job: the whole economy of the game. Every point, heart and wave
// change flows through here, so the HUD and the judge both see one truth.

import { BUBBLE, COMBO_MAX, ESCAPES_PER_WAVE, LIVES_START } from './config.js';

export function createScore() {
  return {
    points: 0,
    combo: 0,
    comboBest: 0,
    lives: LIVES_START,
    wave: 1,
    escapes: 0,
    escapesThisWave: 0,
    merged: 0,
    popped: 0,
    best: 0,
  };
}

export function escapeValue(size, combo) {
  return BUBBLE.escapeScore * size * size * Math.max(1, combo);
}

export function mergeValue(newSize) {
  return BUBBLE.mergeScore * newSize * newSize;
}

// A bubble slipped through the gate: pay by size squared, times the combo.
export function onEscape(score, size) {
  const gained = escapeValue(size, score.combo + 1 > COMBO_MAX ? COMBO_MAX : score.combo + 1);
  score.combo = Math.min(COMBO_MAX, score.combo + 1);
  score.comboBest = Math.max(score.comboBest, score.combo);
  score.points += gained;
  score.escapes += 1;
  score.escapesThisWave += 1;
  let waveUp = false;
  if (score.escapesThisWave >= ESCAPES_PER_WAVE) {
    score.escapesThisWave = 0;
    score.wave += 1;
    waveUp = true;
  }
  return { gained, waveUp };
}

// Two bubbles of one ink became a bigger one.
export function onMerge(score, newSize) {
  const gained = mergeValue(newSize);
  score.points += gained;
  score.merged += 1;
  return gained;
}

// A bubble burst on the spikes: one heart gone, the combo gone with it.
export function onPop(score) {
  score.lives = Math.max(0, score.lives - 1);
  score.combo = 0;
  score.popped += 1;
  return score.lives;
}

export function isGameOver(score) {
  return score.lives <= 0;
}

export function finalizeBest(score) {
  score.best = Math.max(score.best, score.points);
  return score.best;
}
