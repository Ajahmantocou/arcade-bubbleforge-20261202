![Bubbleforge — make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![Bubbleforge — rank](https://make.fun/badge/best-arcade-game-20261201-2000/Ajahmantocou/arcade-bubbleforge-20261202/rank.svg)
![Bubbleforge — reward](https://make.fun/badge/best-arcade-game-20261201-2000/Ajahmantocou/arcade-bubbleforge-20261202/reward.svg)

# Bubbleforge

An original arcade game built for the [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) bounty on make.fun.

You work the bellows of a living forge. Bubbles of coloured ink rise from the vents below. Blow them together — two bubbles of the same colour merge into a bigger one — and guide them up through the golden gate at the top. A bubble that touches the iron spikes bursts, and costs you one of your three hearts. Bigger bubbles pay far more through the gate, but they are wider, slower, and harder to thread past the teeth. Twelve escapes open the next wave: faster bubbles, more colours, a narrower gate.

## How to play

- **Move the bellows:** ← → or A / D, or move the mouse.
- **Gust:** hold Space, ↑, W, or hold the mouse button. Gusts shove bubbles sideways; the stamina bar refills while you rest, and an empty gust overheats.
- **Merge:** bubbles of one colour drift toward each other and merge on touch — up to ×4. A merged bubble pays its size squared.
- **Escape:** guide a bubble through the golden gate at the top. Escapes chain a combo up to ×5.
- **Survive:** three hearts. A bubble on the spikes pops one heart and breaks the combo.
- **Restart instantly:** R. Pause: P. Mute: M.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests: `game/` is plain static files, and every sound is synthesized in the browser with the Web Audio API.

## Layout

- `game/` — the game: `index.html` plus one clear job per module under `game/src/` (`config`, `random`, `input`, `audio`, `particles`, `bubbles`, `spikes`, `score`, `render`, `shots`, `main`).
- `game/src/shots.js` — deterministic staged scenes behind `?shot=cover|action|wave|gameover`, used for the screenshots in `screenshots/`.
- `main.ts` — the hand-in program (Node 22, standard library only): copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of this game's own code: the cover, a spike pop mid-action, a wave-5 rush, and the game-over screen with the final score.
- `vendor/makefun-game.ts` — the kit's dossier library, copied unchanged.
