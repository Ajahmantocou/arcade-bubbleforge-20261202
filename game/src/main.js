// Bubbleforge — boot, state machine and the fixed-step loop.
// One job: own the game object, move it between title / playing / paused /
// game over, and turn input + time into one update + one draw per frame.

import { COLORS, HUD, PLAYER, VIEW, inksForWave } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createParticles, burst, floatText, ringBurst, updateParticles } from './particles.js';
import { createBubbles, removeBubble, updateBubbles } from './bubbles.js';
import { bubbleHitsSpike } from './spikes.js';
import { createScore, finalizeBest, isGameOver, onEscape, onMerge, onPop } from './score.js';
import { drawFrame } from './render.js';
import { mulberry32 } from './random.js';
import { SHOTS } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(
    window.innerWidth / VIEW.width,
    window.innerHeight / VIEW.height,
  );
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '20261202', 10);
const rng = mulberry32(Number.isFinite(seedParam) ? seedParam : 20261202);

const audio = createAudio();
const input = createInput(canvas);

const game = {
  state: 'title',
  time: 0,
  world: null,
  score: createScore(),
  nozzle: { x: VIEW.width / 2 },
  gust: { active: false, stamina: PLAYER.staminaMax, overheated: false, overheatTimer: 0 },
  particles: createParticles(),
  banner: null,
  shake: 0,
  inks: inksForWave(1),
  statusEl: document.getElementById('status'),
};

// Debug handle for automated play-testing (read-only inspection).
window.__bubbleforge = game;

function resetWorld() {
  game.world = createBubbles();
  game.world.time = 0;
  game.score = createScore();
  game.inks = inksForWave(1);
  game.nozzle.x = VIEW.width / 2;
  game.gust.stamina = PLAYER.staminaMax;
  game.gust.overheated = false;
  game.gust.overheatTimer = 0;
  game.gust.active = false;
  game.particles = createParticles();
  game.banner = null;
  game.shake = 0;
}

function setBanner(title, sub, life) {
  game.banner = { title, sub, age: 0, life: life || 1.8 };
}

function startGame() {
  resetWorld();
  game.state = 'playing';
  audio.unlock();
  audio.click();
  setBanner('WAVE 1', 'Two inks. Learn the wind.', 1.6);
  announce('Bubbleforge started. Wave 1. Three hearts.');
}

function endGame() {
  game.state = 'gameover';
  finalizeBest(game.score);
  audio.gameOver();
  announce(`Game over. Final score ${game.score.points}. Wave ${game.score.wave}.`);
}

function announce(text) {
  if (game.statusEl) game.statusEl.textContent = text;
}

function updateNozzle(dt) {
  const nozzle = game.nozzle;
  if (input.left()) nozzle.x -= PLAYER.moveSpeed * dt;
  if (input.right()) nozzle.x += PLAYER.moveSpeed * dt;
  if (input.pointer.active && input.pointer.x !== null) {
    const target = Math.max(56, Math.min(VIEW.width - 56, input.pointer.x));
    nozzle.x += (target - nozzle.x) * Math.min(1, PLAYER.mouseLerp * dt);
  }
  nozzle.x = Math.max(56, Math.min(VIEW.width - 56, nozzle.x));
}

function updateGust(dt) {
  const gust = game.gust;
  const want = input.gusting();
  if (gust.overheated) {
    gust.overheatTimer -= dt;
    gust.active = false;
    if (gust.overheatTimer <= 0) {
      gust.overheated = false;
      gust.stamina = 12;
    }
  } else if (want) {
    gust.active = true;
    gust.stamina -= PLAYER.staminaDrain * dt;
    if (gust.stamina <= 0) {
      gust.stamina = 0;
      gust.active = false;
      gust.overheated = true;
      gust.overheatTimer = PLAYER.overheatLockout;
    }
  } else {
    gust.active = false;
    gust.stamina = Math.min(PLAYER.staminaMax, gust.stamina + PLAYER.staminaRefill * dt);
  }
  gust.reach = PLAYER.gustReach;
  gust.push = PLAYER.gustPush;
}

function updatePlaying(dt) {
  game.world.time += dt;
  updateNozzle(dt);
  updateGust(dt);

  const events = updateBubbles(game.world, dt, rng, game.score.wave, game.nozzle, game.gust);

  for (const m of events.merged) {
    const gained = onMerge(game.score, m.size);
    audio.merge(m.size);
    ringBurst(game.particles, m.bubble.x, m.bubble.y, m.bubble.ink.light, 8 + m.size * 2);
    floatText(game.particles, m.bubble.x, m.bubble.y - m.bubble.r - 8, `+${gained}`, '#fff3d6', false);
  }

  for (const b of events.escaped) {
    const { gained, waveUp } = onEscape(game.score, b.size);
    audio.escape(game.score.combo);
    ringBurst(game.particles, b.x, HUD.ceilingY + 10, '#ffd166', 12);
    floatText(game.particles, b.x, HUD.ceilingY + 52, `+${gained}`, '#ffd166', b.size >= 3);
    if (waveUp) {
      game.inks = inksForWave(game.score.wave);
      audio.waveUp();
      const inksNow = game.inks.length;
      setBanner(
        `WAVE ${game.score.wave}`,
        game.score.wave === 2
          ? 'A third ink joins the forge.'
          : game.score.wave === 3
            ? 'All four inks. The gate narrows.'
            : 'Faster bubbles. Narrower gate.',
        2.0,
      );
      announce(`Wave ${game.score.wave}. ${inksNow} ink colours in play.`);
    }
  }

  // Spikes: any bubble kissing iron pops, costs a heart, and says why.
  for (let i = game.world.list.length - 1; i >= 0; i--) {
    const b = game.world.list[i];
    if (b.y - b.r > HUD.ceilingY + 40) continue;
    if (bubbleHitsSpike(b, game.score.wave)) {
      removeBubble(game.world, b);
      const left = onPop(game.score);
      audio.pop();
      game.shake = 0.35;
      burst(game.particles, b.x, b.y, b.ink.main, 26, 260);
      burst(game.particles, b.x, b.y, '#ff4d4d', 10, 180);
      floatText(game.particles, b.x, b.y + 30, 'SPIKE! −1 ♥', '#ff6b6b', true);
      announce(`A ${b.ink.name} bubble burst on the spikes. ${left} ${left === 1 ? 'heart' : 'hearts'} left.`);
      if (isGameOver(game.score)) {
        endGame();
        return;
      }
    }
  }

  if (game.banner) {
    game.banner.age += dt;
    if (game.banner.age >= game.banner.life) game.banner = null;
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  updateParticles(game.particles, dt, rng, VIEW.width, VIEW.height);
}

input.onKey = (key) => {
  if (key === 'enter' || key === ' ') {
    if (game.state === 'title') startGame();
  }
  if (key === 'r') {
    if (game.state === 'playing' || game.state === 'gameover' || game.state === 'paused') startGame();
  }
  if (key === 'p') {
    if (game.state === 'playing') game.state = 'paused';
    else if (game.state === 'paused') game.state = 'playing';
  }
  if (key === 'm') {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }
  if (key === 'escape' && game.state === 'paused') game.state = 'playing';
};

input.onPress = () => {
  audio.unlock();
  if (game.state === 'title') startGame();
  else if (game.state === 'gameover') startGame();
};

// ---- screenshot staging: a fixed scene, one frame, no loop ----
function stageShot(name) {
  resetWorld();
  game.state = 'playing';
  game.time = 2.4; // a lived-in clock so glows and embers are mid-flight
  // Warm the embers up first, so the background is alive; the stage itself
  // runs after, so its bursts and floating texts are fresh, not aged out.
  for (let i = 0; i < 40; i++) updateParticles(game.particles, 0.05, rng, VIEW.width, VIEW.height);
  const stage = SHOTS[name];
  if (!stage) return false;
  stage(game);
  drawFrame(ctx, game);
  document.title = `Bubbleforge — shot ${name}`;
  return true;
}

// ---- main loop: fixed 120 Hz steps, one draw per animation frame ----
let last = performance.now();
let acc = 0;
const STEP = 1 / 120;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (game.state === 'playing') {
    acc += dt;
    while (acc >= STEP) {
      game.time += STEP;
      updatePlaying(STEP);
      acc -= STEP;
      if (game.state !== 'playing') break;
    }
  } else {
    game.time += dt;
    updateParticles(game.particles, dt, rng, VIEW.width, VIEW.height);
  }
  ctx.save();
  if (game.shake > 0) {
    const s = game.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawFrame(ctx, game);
  ctx.restore();
  requestAnimationFrame(frame);
}

resetWorld();
if (shotName && SHOTS[shotName]) {
  stageShot(shotName);
} else {
  announce('Bubbleforge. Press Enter or click to start.');
  requestAnimationFrame(frame);
}
