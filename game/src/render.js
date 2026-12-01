// Bubbleforge — everything the player sees.
// One job: draw one frame. Background forge, bubbles, nozzle, spikes,
// gate, HUD, banners, title and game-over screens; no rules live here.

import { BUBBLE, COLORS, HUD, PLAYER, VIEW } from './config.js';
import { gateRect, spikeTeeth } from './spikes.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -6, -11, 0, -5);
  ctx.bezierCurveTo(6, -11, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#ff8fa3' : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawBackground(ctx, time, embers) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLORS.bgTop);
  g.addColorStop(0.7, COLORS.bgBottom);
  g.addColorStop(1, '#3a1a0c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Brick courses, faint, for the forge wall.
  ctx.fillStyle = COLORS.brick;
  for (let row = 0; row < 9; row++) {
    const y = 96 + row * 68;
    const off = row % 2 === 0 ? 0 : 60;
    for (let x = -60 + off; x < VIEW.width; x += 120) {
      ctx.fillRect(x, y, 112, 60);
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let row = 0; row < 9; row++) {
    ctx.fillRect(0, 96 + row * 68 + 60, VIEW.width, 3);
  }

  // Anvil glow at the floor.
  const glow = ctx.createRadialGradient(
    VIEW.width / 2, HUD.floorY, 10, VIEW.width / 2, HUD.floorY, 320,
  );
  glow.addColorStop(0, 'rgba(255,140,40,0.30)');
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, HUD.floorY - 260, VIEW.width, 260);
  ctx.fillStyle = '#170c07';
  ctx.fillRect(0, HUD.floorY, VIEW.width, VIEW.height - HUD.floorY);

  // Rising embers.
  for (const e of embers) {
    const a = Math.max(0, 1 - e.age / e.life) * 0.8;
    ctx.globalAlpha = a;
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Vignette: the eye stays on the middle of the forge.
  const v = ctx.createRadialGradient(
    VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.42,
    VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.85,
  );
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  void time;
}

function drawCeiling(ctx, wave, time) {
  const { teeth, toothH } = spikeTeeth(wave);
  const gate = gateRect(wave);

  // Iron beam across the top.
  ctx.fillStyle = COLORS.iron;
  ctx.fillRect(0, 0, VIEW.width, HUD.ceilingY);
  ctx.fillStyle = COLORS.ironDark;
  ctx.fillRect(0, HUD.ceilingY - 8, VIEW.width, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let x = 20; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.arc(x, 18, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Teeth.
  for (const t of teeth) {
    ctx.beginPath();
    ctx.moveTo(t.x, HUD.ceilingY);
    ctx.lineTo(t.x + t.w / 2, HUD.ceilingY + toothH);
    ctx.lineTo(t.x + t.w, HUD.ceilingY);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, HUD.ceilingY, 0, HUD.ceilingY + toothH);
    grad.addColorStop(0, '#dfe3ea');
    grad.addColorStop(1, '#8b93a3');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // The escape gate: a lit gap with a pulsing glow. Its name sits just
  // below the beam, inside the gap, where it never covers the score.
  const pulse = 0.75 + Math.sin(time * 3) * 0.25;
  const gg = ctx.createLinearGradient(gate.x, 0, gate.x + gate.w, 0);
  gg.addColorStop(0, 'rgba(255,209,102,0)');
  gg.addColorStop(0.5, `rgba(255,209,102,${0.5 * pulse})`);
  gg.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(gate.x - 26, 0, gate.w + 52, HUD.ceilingY + 44);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(gate.x - 3, 0, 6, HUD.ceilingY);
  ctx.fillRect(gate.x + gate.w - 3, 0, 6, HUD.ceilingY);
  ctx.fillStyle = `rgba(255,241,180,${0.55 + pulse * 0.3})`;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESCAPE', VIEW.width / 2, HUD.ceilingY + 20);
}

function drawBubble(ctx, b, time) {
  if (!b.ink) return;
  const ink = b.ink;
  ctx.save();
  // Glow halo, stronger right after a merge.
  const halo = b.flash > 0 ? 0.9 : 0.45;
  const hg = ctx.createRadialGradient(b.x, b.y, b.r * 0.4, b.x, b.y, b.r * 1.7);
  hg.addColorStop(0, ink.glow);
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = halo;
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Body: radial glass.
  const body = ctx.createRadialGradient(
    b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.1, b.x, b.y, b.r,
  );
  body.addColorStop(0, ink.light);
  body.addColorStop(0.45, ink.main);
  body.addColorStop(1, ink.dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.stroke();

  // Shine + inner swirl, so a bubble reads at a glance even small.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(b.x - b.r * 0.38, b.y - b.r * 0.42, b.r * 0.28, b.r * 0.16, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 0.55, time * 0.8 + b.wobblePhase, time * 0.8 + b.wobblePhase + 2.4);
  ctx.stroke();

  // Size pips: a merged bubble shows how big it is.
  if (b.size > 1) {
    ctx.fillStyle = COLORS.cream;
    ctx.font = `bold ${Math.round(b.r * 0.72)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`×${b.size}`, b.x, b.y + 1);
  }
  ctx.restore();
}

function drawNozzle(ctx, nozzle, gust, time) {
  const x = nozzle.x;
  const y = HUD.nozzleY;
  ctx.save();
  // Heat shimmer while gusting.
  if (gust.active && gust.stamina > 0) {
    const gg = ctx.createLinearGradient(x, y - 150, x, y);
    gg.addColorStop(0, 'rgba(255,209,102,0)');
    gg.addColorStop(1, 'rgba(255,209,102,0.35)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 6);
    ctx.lineTo(x - 12, y - 150 - Math.sin(time * 22) * 8);
    ctx.lineTo(x + 12, y - 150 - Math.cos(time * 19) * 8);
    ctx.lineTo(x + 26, y - 6);
    ctx.closePath();
    ctx.fill();
  }
  // Brass bellows nozzle.
  const body = ctx.createLinearGradient(x - 46, 0, x + 46, 0);
  body.addColorStop(0, '#8a5a1d');
  body.addColorStop(0.5, '#ffd166');
  body.addColorStop(1, '#8a5a1d');
  ctx.fillStyle = body;
  roundRect(ctx, x - 46, y, PLAYER.nozzleWidth, PLAYER.nozzleHeight, 9);
  ctx.fill();
  ctx.strokeStyle = '#5d3a0e';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Mouth.
  ctx.fillStyle = '#2b1a08';
  roundRect(ctx, x - 30, y - 8, 60, 12, 6);
  ctx.fill();
  ctx.fillStyle = gust.active && gust.stamina > 0 ? '#ffe9a8' : '#7a5a2a';
  roundRect(ctx, x - 26, y - 5, 52, 6, 3);
  ctx.fill();
  // Side handles.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 54, y + 5, 8, 16);
  ctx.fillRect(x + 46, y + 5, 8, 16);
  ctx.restore();
}

function drawVents(ctx, time) {
  const vents = [VIEW.width * 0.2, VIEW.width * 0.5, VIEW.width * 0.8];
  for (const vx of vents) {
    const flicker = 0.5 + Math.sin(time * 5 + vx) * 0.2;
    const g = ctx.createRadialGradient(vx, HUD.floorY, 4, vx, HUD.floorY, 64);
    g.addColorStop(0, `rgba(255,150,50,${0.5 * flicker})`);
    g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(vx, HUD.floorY, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241207';
    ctx.fillRect(vx - 34, HUD.floorY - 4, 68, 8);
    ctx.fillStyle = '#4a2c12';
    for (let i = -2; i <= 2; i++) ctx.fillRect(vx + i * 12 - 2, HUD.floorY - 4, 4, 8);
  }
}

function drawHud(ctx, score, gust) {
  // The iron beam behind this bar is drawn by drawCeiling; the HUD only
  // adds a gold underline so the bar reads as one cabinet strip.
  ctx.fillStyle = 'rgba(255,209,102,0.25)';
  ctx.fillRect(0, HUD.topBarHeight - 2, VIEW.width, 2);

  // Lives, top left: hearts you can count at a glance.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 18, 24);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, 30 + i * 30, 48, 15, i < score.lives);
  }

  // Score, top centre, big.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('SCORE', VIEW.width / 2, 20);
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText(String(score.points).padStart(5, '0'), VIEW.width / 2, 52);
  if (score.combo >= 2) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`COMBO ×${score.combo}`, VIEW.width / 2, 71);
  }

  // Wave, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('WAVE', VIEW.width - 18, 24);
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(String(score.wave), VIEW.width - 18, 52);

  // Gust stamina, bottom centre.
  const bw = 220;
  const bx = VIEW.width / 2 - bw / 2;
  const by = VIEW.height - 26;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 11px system-ui, sans-serif';
  const label = gust.overheated ? 'GUST OVERHEATED!' : 'GUST — HOLD SPACE / CLICK';
  ctx.fillStyle = gust.overheated ? COLORS.danger : COLORS.muted;
  ctx.fillText(label, VIEW.width / 2, by - 6);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, bx, by, bw, 10, 5);
  ctx.fill();
  const frac = Math.max(0, gust.stamina / PLAYER.staminaMax);
  ctx.fillStyle = gust.overheated ? COLORS.danger : COLORS.gold;
  if (frac > 0.01) {
    roundRect(ctx, bx, by, bw * frac, 10, 5);
    ctx.fill();
  }

  // Hints, bottom corners.
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,243,214,0.45)';
  ctx.textAlign = 'left';
  ctx.fillText('ARROWS / MOUSE — move bellows', 14, VIEW.height - 12);
  ctx.textAlign = 'right';
  ctx.fillText('R — restart · P — pause · M — mute', VIEW.width - 14, VIEW.height - 12);
}

function drawParticles(ctx, particles, time) {
  void time;
  for (const s of particles.sparks) {
    const a = Math.max(0, 1 - s.age / s.life);
    ctx.globalAlpha = a;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size * a + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const t of particles.texts) {
    const a = Math.max(0, 1 - t.age / t.life);
    ctx.globalAlpha = a;
    ctx.fillStyle = t.color;
    ctx.font = t.big ? 'bold 30px system-ui, sans-serif' : 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, banner) {
  if (!banner || banner.age >= banner.life) return;
  const a = banner.age < 0.15 ? banner.age / 0.15 : banner.age > banner.life - 0.3 ? (banner.life - banner.age) / 0.3 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText(banner.title, VIEW.width / 2, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(banner.sub, VIEW.width / 2, 274);
  ctx.restore();
}

function drawTitle(ctx, time) {
  ctx.fillStyle = 'rgba(8,4,2,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  const bob = Math.sin(time * 1.4) * 6;
  // Logo bubbles.
  const logo = [
    { x: 350, y: 150 + bob, r: 30, c: '#ff7a1a' },
    { x: 480, y: 128 - bob, r: 42, c: '#22d3ee' },
    { x: 610, y: 152 + bob * 0.7, r: 26, c: '#c084fc' },
  ];
  for (const b of logo) {
    const g = ctx.createRadialGradient(b.x - 10, b.y - 12, 4, b.x, b.y, b.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, b.c);
    g.addColorStop(1, '#3a1a08');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(255,122,26,0.55)';
  ctx.shadowBlur = 30;
  ctx.fillText('BUBBLEFORGE', VIEW.width / 2, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Blow the bubbles together. Keep them off the spikes.', VIEW.width / 2, 344);
  ctx.fillStyle = COLORS.muted;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Same colour merges into a bigger bubble — bigger bubbles pay more', VIEW.width / 2, 378);
  ctx.fillText('through the golden gate. A bubble on the spikes costs one heart.', VIEW.width / 2, 404);
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 20px system-ui, sans-serif';
  const blink = 0.6 + Math.sin(time * 4) * 0.4;
  ctx.globalAlpha = blink;
  ctx.fillText('PRESS ENTER OR CLICK TO START', VIEW.width / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.muted;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('← → or mouse to move · hold SPACE or click to gust · 3 hearts · 12 escapes per wave', VIEW.width / 2, 512);
}

function drawGameOver(ctx, score, time) {
  ctx.fillStyle = 'rgba(10,3,2,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.danger;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(255,60,60,0.5)';
  ctx.shadowBlur = 26;
  ctx.fillText('FORGE COLD', VIEW.width / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.cream;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('The last bubble burst on the spikes. The forge has gone dark.', VIEW.width / 2, 292);
  ctx.fillStyle = COLORS.muted;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 356);
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText(String(score.points), VIEW.width / 2, 432);
  ctx.fillStyle = COLORS.cream;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(
    `WAVE ${score.wave}  ·  ${score.escapes} escaped  ·  ${score.merged} merged  ·  best combo ×${score.comboBest}`,
    VIEW.width / 2, 480,
  );
  if (score.best > 0) {
    ctx.fillStyle = COLORS.muted;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(`BEST ${score.best}`, VIEW.width / 2, 512);
  }
  const blink = 0.6 + Math.sin(time * 4) * 0.4;
  ctx.globalAlpha = blink;
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO REKINDLE', VIEW.width / 2, 566);
  ctx.globalAlpha = 1;
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8,4,2,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.cream;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 350);
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('Press P to keep forging', VIEW.width / 2, 392);
}

export function drawFrame(ctx, game) {
  const { state, world, score, nozzle, gust, particles, banner, time } = game;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawBackground(ctx, time, particles.embers);
  drawCeiling(ctx, score.wave, time);
  drawVents(ctx, time);
  for (const b of world.list) drawBubble(ctx, b, time);
  drawNozzle(ctx, nozzle, gust, time);
  drawParticles(ctx, particles, time);
  drawHud(ctx, score, gust);
  drawBanner(ctx, banner);
  if (state === 'title') drawTitle(ctx, time);
  if (state === 'gameover') drawGameOver(ctx, score, time);
  if (state === 'paused') drawPaused(ctx);
}
