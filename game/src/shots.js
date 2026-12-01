// Bubbleforge — staged screenshot scenes.
// One job: build a fixed, good-looking game state for each screenshot
// (?shot=cover|action|wave|gameover), from a seeded RNG, so the renders
// are real frames of this game's own code and repeatable pixel for pixel.

import { BUBBLE, HUD, VIEW, inksForWave } from './config.js';
import { mulberry32, range } from './random.js';
import { burst, floatText, ringBurst } from './particles.js';

function stagedBubble(world, id, x, y, size, ink, vx, vy) {
  const b = {
    id, x, y, vx: vx || 0, vy: vy || 0, size, ink,
    r: BUBBLE.radiusBySize[size],
    wobblePhase: id * 1.7, wobbleSpeed: 1.6, born: 0, flash: 0, gusted: 0,
  };
  world.list.push(b);
  return b;
}

function scatter(world, rng, count, wave, sizes) {
  for (let i = 0; i < count; i++) {
    const ink = world.inks[Math.floor(rng() * world.inks.length)];
    stagedBubble(
      world,
      100 + i,
      range(rng, 70, VIEW.width - 70),
      range(rng, 150, HUD.floorY - 90),
      sizes[Math.floor(rng() * sizes.length)],
      ink,
      range(rng, -14, 14),
      0,
    );
  }
}

// Cover: wave 3, a healthy score, a big bubble riding the gust toward the
// gate and a fresh merge glowing mid-screen.
export function stageCover(game) {
  const rng = mulberry32(20261202);
  game.score.points = 1250;
  game.score.combo = 3;
  game.score.wave = 3;
  game.inks = inksForWave(3);
  game.score.lives = 3;
  game.score.escapes = 24;
  game.score.escapesThisWave = 0;
  game.score.merged = 18;
  const world = game.world;
  world.inks = game.inks;
  const big = stagedBubble(world, 1, 470, 190, 4, game.inks[0], 0, 0);
  big.flash = 0.3;
  stagedBubble(world, 2, 420, 250, 3, game.inks[0], 0, 0);
  stagedBubble(world, 3, 540, 260, 3, game.inks[0], 0, 0);
  stagedBubble(world, 4, 250, 330, 2, game.inks[1], 0, 0);
  stagedBubble(world, 5, 700, 320, 2, game.inks[1], 0, 0);
  stagedBubble(world, 6, 180, 480, 1, game.inks[2], 0, 0);
  stagedBubble(world, 7, 760, 470, 1, game.inks[2], 0, 0);
  stagedBubble(world, 8, 330, 540, 1, game.inks[3], 0, 0);
  stagedBubble(world, 9, 620, 550, 2, game.inks[3], 0, 0);
  game.nozzle.x = 470;
  game.gust.active = true;
  game.gust.stamina = 62;
  ringBurst(game.particles, big.x, big.y, game.inks[0].light, 10);
  floatText(game.particles, 470, 140, '+160', '#ffd166', true);
  scatter(world, rng, 2, 3, [1]);
}

// Action: wave 2, one heart already lost, a size-4 bubble mid-screen with
// the gust on, and a fresh pop bursting on the left spikes.
export function stageAction(game) {
  const rng = mulberry32(77);
  game.score.points = 640;
  game.score.combo = 2;
  game.score.wave = 2;
  game.inks = inksForWave(2);
  game.score.lives = 2;
  game.score.escapes = 9;
  game.score.merged = 7;
  game.score.popped = 1;
  const world = game.world;
  world.inks = game.inks;
  const big = stagedBubble(world, 1, 560, 300, 4, game.inks[1], 26, 0);
  big.gusted = 0.12;
  stagedBubble(world, 2, 300, 240, 2, game.inks[0], 0, 0);
  stagedBubble(world, 3, 340, 300, 2, game.inks[0], 0, 0);
  stagedBubble(world, 4, 700, 200, 1, game.inks[2], 0, 0);
  stagedBubble(world, 5, 180, 420, 1, game.inks[1], 0, 0);
  stagedBubble(world, 6, 820, 430, 2, game.inks[2], 0, 0);
  stagedBubble(world, 7, 460, 520, 1, game.inks[0], 0, 0);
  game.nozzle.x = 540;
  game.gust.active = true;
  game.gust.stamina = 45;
  burst(game.particles, 120, 92, '#ff4d4d', 26, 260);
  floatText(game.particles, 120, 130, 'SPIKE! −1 ♥', '#ff6b6b', true);
  scatter(world, rng, 3, 2, [1, 2]);
}

// Wave: wave 5 chaos — narrow gate, many bubbles, a full combo meter.
export function stageWave(game) {
  const rng = mulberry32(505);
  game.score.points = 2310;
  game.score.combo = 5;
  game.score.wave = 5;
  game.inks = inksForWave(5);
  game.score.lives = 2;
  game.score.escapes = 51;
  game.score.merged = 31;
  const world = game.world;
  world.inks = game.inks;
  stagedBubble(world, 1, 480, 150, 3, game.inks[3], 0, 0);
  stagedBubble(world, 2, 430, 210, 2, game.inks[3], 0, 0);
  stagedBubble(world, 3, 530, 215, 2, game.inks[3], 0, 0);
  scatter(world, rng, 9, 5, [1, 1, 2, 3]);
  game.nozzle.x = 480;
  game.gust.active = false;
  game.gust.stamina = 88;
  floatText(game.particles, 620, 140, '+90', '#ffd166', true);
}

// Game over: the forge cold, final score on the screen, two hearts gone.
export function stageGameOver(game) {
  const rng = mulberry32(999);
  game.score.points = 2310;
  game.score.combo = 0;
  game.score.comboBest = 4;
  game.score.wave = 5;
  game.inks = inksForWave(5);
  game.score.lives = 0;
  game.score.escapes = 51;
  game.score.merged = 31;
  game.score.best = 2310;
  const world = game.world;
  world.inks = game.inks;
  stagedBubble(world, 1, 300, 400, 2, game.inks[0], 0, 0);
  stagedBubble(world, 2, 660, 430, 1, game.inks[1], 0, 0);
  scatter(world, rng, 2, 5, [1]);
  game.state = 'gameover';
  game.gust.active = false;
  game.gust.stamina = 0;
}

export const SHOTS = { cover: stageCover, action: stageAction, wave: stageWave, gameover: stageGameOver };
