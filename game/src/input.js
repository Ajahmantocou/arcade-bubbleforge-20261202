// Bubbleforge — keyboard and mouse input.
// One job: turn raw device events into one clean intent object per frame:
// where the nozzle should go, and whether the player is blowing a gust.

export function createInput(canvas) {
  const keys = new Set();
  const pointer = { x: null, y: null, down: false, active: false };

  function keyName(event) {
    return event.key.toLowerCase();
  }

  window.addEventListener('keydown', (event) => {
    const k = keyName(event);
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) {
      event.preventDefault();
    }
    keys.add(k);
    if (typeof input.onKey === 'function') input.onKey(k, true);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(keyName(event));
  });
  window.addEventListener('blur', () => {
    keys.clear();
    pointer.down = false;
  });

  function trackPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    pointer.x = (event.clientX - rect.left) * scaleX;
    pointer.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    pointer.active = true;
  }
  canvas.addEventListener('pointermove', trackPointer);
  canvas.addEventListener('pointerdown', (event) => {
    trackPointer(event);
    pointer.down = true;
    if (typeof input.onPress === 'function') input.onPress();
  });
  window.addEventListener('pointerup', () => {
    pointer.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  const input = {
    keys,
    pointer,
    // Called on any keydown; main.js uses it for start / restart / pause.
    onKey: null,
    // Called on pointer down; main.js uses it for start / restart.
    onPress: null,
    left() {
      return keys.has('arrowleft') || keys.has('a');
    },
    right() {
      return keys.has('arrowright') || keys.has('d');
    },
    gusting() {
      return keys.has(' ') || keys.has('arrowup') || keys.has('w') || pointer.down;
    },
    pressed(key) {
      return keys.has(key);
    },
  };
  return input;
}
