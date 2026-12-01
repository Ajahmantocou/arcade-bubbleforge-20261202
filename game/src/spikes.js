// Bubbleforge — the ceiling: escape gate and iron spikes.
// One job: the geometry of the top of the forge, and the one question that
// ends a bubble: did it touch a spike, or slip through the gate?

import { HUD, VIEW, gateWidthForWave } from './config.js';

// Teeth hang from the ceiling everywhere except the glowing gate.
// Each tooth is a triangle; teethPerSide grows with the wave.
export function spikeTeeth(wave) {
  const gateHalf = gateWidthForWave(wave) / 2;
  const teeth = [];
  const toothW = 34;
  const toothH = 26 + Math.min(10, (wave - 1) * 2);
  const cx = VIEW.width / 2;
  for (let x = 8; x + toothW < cx - gateHalf; x += toothW) {
    teeth.push({ x, w: toothW, h: toothH });
  }
  for (let x = cx + gateHalf; x + toothW <= VIEW.width - 8; x += toothW) {
    teeth.push({ x, w: toothW, h: toothH });
  }
  return { teeth, toothH, gateHalf };
}

// A bubble's rim grazed a tooth: it pops. The gate itself is safe.
export function bubbleHitsSpike(bubble, wave) {
  const { teeth, toothH } = spikeTeeth(wave);
  const top = HUD.ceilingY;
  for (const t of teeth) {
    // Approximate each triangle as the box its tip hangs in; a bubble
    // overlapping that box at the ceiling has touched iron.
    if (bubble.y - bubble.r < top + toothH && bubble.y + bubble.r > top) {
      const tipX = t.x + t.w / 2;
      const depth = Math.max(0, Math.min(1, (bubble.y - bubble.r - top) / toothH));
      const halfW = (t.w / 2) * (1 - depth);
      if (Math.abs(bubble.x - tipX) < halfW + bubble.r * 0.55) return t;
    }
  }
  return null;
}

export function gateRect(wave) {
  const half = gateWidthForWave(wave) / 2;
  return { x: VIEW.width / 2 - half, w: gateWidthForWave(wave) };
}
