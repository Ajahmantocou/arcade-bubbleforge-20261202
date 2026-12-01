// Bubbleforge — the bubbles themselves.
// One job: spawn, drift, wobble, merge, pop and escape. The world owns the
// list; this file owns everything a bubble can do inside it.

import {
  BUBBLE, HUD, VIEW, gateWidthForWave, inksForWave, riseSpeedForWave,
  spawnIntervalForWave,
} from './config.js';
import { pick, range } from './random.js';

export function createBubbles() {
  return { list: [], spawnTimer: 0.4, idNext: 1, spawned: 0, time: 0 };
}

function spawnBubble(world, rng, wave) {
  const inks = inksForWave(wave);
  // Streaky ink: two in three spawns repeat the last ink, so same-colour
  // bubbles keep meeting instead of the forge dealing a rainbow every time.
  let ink;
  if (world.lastInk && rng() < 0.65) ink = world.lastInk;
  else ink = pick(rng, inks);
  world.lastInk = ink;
  const vents = [VIEW.width * 0.2, VIEW.width * 0.5, VIEW.width * 0.8];
  // The first three bubbles of a run rise from the centre vent, straight
  // at the gate: a new player sees the goal before the chaos starts.
  const vent = world.spawned < 3 ? vents[1] : pick(rng, vents);
  world.spawned += 1;
  const bubble = {
    id: world.idNext++,
    x: vent + range(rng, -46, 46),
    y: HUD.floorY + 30,
    vx: 0,
    vy: 0,
    size: 1,
    ink,
    r: BUBBLE.radiusBySize[1],
    wobblePhase: rng() * Math.PI * 2,
    wobbleSpeed: BUBBLE.wobbleSpeed * range(rng, 0.8, 1.25),
    born: world.time,
    flash: 0, // merge glow timer
    gusted: 0, // gust shimmer timer
  };
  world.list.push(bubble);
  return bubble;
}

function mergePair(world, a, b) {
  // The bigger bubble absorbs the smaller; same size merges up one size.
  const big = a.size >= b.size ? a : b;
  const small = big === a ? b : a;
  big.size = Math.min(BUBBLE.maxSize, big.size + 1);
  big.r = BUBBLE.radiusBySize[big.size];
  big.x = (a.x + b.x) / 2;
  big.y = (a.y + b.y) / 2;
  big.vx = (a.vx + b.vx) / 2;
  big.vy = (a.vy + b.vy) / 2;
  big.flash = 0.35;
  world.list.splice(world.list.indexOf(small), 1);
  return big;
}

// Advance every bubble one step. Returns events for main.js to score:
// { merged: [{bubble, size}], escaped: [bubble], } — pops are checked
// against the spikes by spikes.js, which calls back into here.
export function updateBubbles(world, dt, rng, wave, nozzle, gust) {
  const events = { merged: [], escaped: [] };
  const rise = riseSpeedForWave(wave);

  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnBubble(world, rng, wave);
    world.spawnTimer = spawnIntervalForWave(wave) * range(rng, 0.75, 1.25);
  }

  for (const b of world.list) {
    // Rise, with a slow sideways wobble so no two bubbles share a lane.
    b.vy += ((rise * (1 + (b.size - 1) * 0.06)) - b.vy) * Math.min(1, dt * 2);
    b.y -= b.vy * dt;
    b.x += Math.sin(world.time * b.wobbleSpeed + b.wobblePhase) * BUBBLE.wobbleAmp * dt;
    // Gust: a sideways shove that falls off with distance from the nozzle.
    if (gust.active && gust.stamina > 0) {
      const dx = b.x - nozzle.x;
      const reach = gust.reach;
      if (Math.abs(dx) < reach && b.y > nozzle.y - 320) {
        const falloff = 1 - Math.abs(dx) / reach;
        const dir = dx === 0 ? (b.x < VIEW.width / 2 ? -1 : 1) : Math.sign(dx);
        b.vx += dir * gust.push * falloff * dt;
        b.gusted = 0.12;
      }
    }
    // Air drag and walls.
    b.vx *= Math.max(0, 1 - 1.4 * dt);
    b.x += b.vx * dt;
    if (b.x < b.r + 6) { b.x = b.r + 6; b.vx = Math.abs(b.vx) * 0.4; }
    if (b.x > VIEW.width - b.r - 6) { b.x = VIEW.width - b.r - 6; b.vx = -Math.abs(b.vx) * 0.4; }
    if (b.flash > 0) b.flash -= dt;
    if (b.gusted > 0) b.gusted -= dt;
  }

  // Same ink attracts: bubbles of one colour drift toward each other when
  // they are close, so merges happen in real play, not just in theory.
  // Different inks ignore each other completely.
  for (let i = 0; i < world.list.length; i++) {
    for (let j = i + 1; j < world.list.length; j++) {
      const a = world.list[i];
      const b = world.list[j];
      if (a.ink.name !== b.ink.name) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 4 && dist < 260) {
        const pull = 110 * (1 - dist / 260) * dt;
        const nx = dx / dist;
        const ny = dy / dist;
        a.vx += nx * pull;
        a.vy += ny * pull * 0.4;
        b.vx -= nx * pull;
        b.vy -= ny * pull * 0.4;
      }
    }
  }

  // Merges: same ink, touching, both alive. Repeat until nothing merges,
  // so a chain of three can collapse in one frame.
  let mergedSomething = true;
  while (mergedSomething) {
    mergedSomething = false;
    outer: for (let i = 0; i < world.list.length; i++) {
      for (let j = i + 1; j < world.list.length; j++) {
        const a = world.list[i];
        const b = world.list[j];
        if (a.ink.name !== b.ink.name) continue;
        if (a.size >= BUBBLE.maxSize && b.size >= BUBBLE.maxSize) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < (a.r + b.r) * 0.95) {
          const big = mergePair(world, a, b);
          events.merged.push({ bubble: big, size: big.size });
          mergedSomething = true;
          break outer;
        }
      }
    }
  }

  // Escapes: the bubble's centre crossed the ceiling inside the gate.
  const gateHalf = gateWidthForWave(wave) / 2;
  for (let i = world.list.length - 1; i >= 0; i--) {
    const b = world.list[i];
    if (b.y - b.r <= HUD.ceilingY && Math.abs(b.x - VIEW.width / 2) < gateHalf - 4) {
      world.list.splice(i, 1);
      events.escaped.push(b);
    }
  }
  return events;
}

export function removeBubble(world, bubble) {
  const i = world.list.indexOf(bubble);
  if (i >= 0) world.list.splice(i, 1);
}
