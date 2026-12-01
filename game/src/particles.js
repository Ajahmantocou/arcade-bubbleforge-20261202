// Bubbleforge — particles and floating text.
// One job: the juice. Bursts, sparks, rising embers and score popups;
// nothing here touches game rules, only how they look and feel.

export function createParticles() {
  return { sparks: [], texts: [], embers: [] };
}

export function burst(particles, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    particles.sparks.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: 0.55 + Math.random() * 0.35,
      age: 0,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
}

export function ringBurst(particles, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    particles.sparks.push({
      x, y,
      vx: Math.cos(a) * 150,
      vy: Math.sin(a) * 150,
      life: 0.5,
      age: 0,
      size: 3,
      color,
    });
  }
}

export function floatText(particles, x, y, text, color, big) {
  particles.texts.push({ x, y, text, color, age: 0, life: big ? 1.3 : 0.9, big: !!big });
}

export function spawnEmber(particles, rng, width, height) {
  particles.embers.push({
    x: rng() * width,
    y: height + 8,
    vy: -(12 + rng() * 26),
    vx: (rng() - 0.5) * 10,
    size: 1 + rng() * 2.4,
    age: 0,
    life: 9 + rng() * 6,
    color: rng() < 0.5 ? '#ff9a3c' : '#ffc46b',
  });
}

export function updateParticles(particles, dt, rng, width, height) {
  for (const s of particles.sparks) {
    s.age += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 260 * dt;
    s.vx *= 1 - 1.6 * dt;
  }
  particles.sparks = particles.sparks.filter((s) => s.age < s.life);
  for (const t of particles.texts) {
    t.age += dt;
    t.y -= 42 * dt;
  }
  particles.texts = particles.texts.filter((t) => t.age < t.life);
  for (const e of particles.embers) {
    e.age += dt;
    e.x += e.vx * dt + Math.sin(e.age * 2 + e.y * 0.01) * 8 * dt;
    e.y += e.vy * dt;
  }
  particles.embers = particles.embers.filter((e) => e.age < e.life && e.y > -12);
  while (particles.embers.length < 26) spawnEmber(particles, rng, width, height);
}
