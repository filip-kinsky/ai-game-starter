# Star Patrol reference specification

This document supplies deterministic defaults for autonomous acceptance and prompts for guided choices. It is intentionally not source code, an asset pack, or a finished game.

## Player experience

- Working title: **Star Patrol**; landscape-first; 960×540 logical world, FIT scaling, responsive letterboxing.
- Visual direction: deep navy space, cyan player ship, amber enemy drones, magenta damage feedback, high-contrast system font; use one consistent palette.
- Start screen: title, one-sentence objective, Start, Settings, Controller Diagnostics. Menus are keyboard/gamepad navigable and have visible focus.
- Controls: arrows/WASD move; Space/keyboard/gamepad attack; Escape or Start pauses; Enter/A confirms; Backspace/B cancels. Touch is a fallback, not the primary acceptance input.
- Loop: survive waves, shoot enemies, avoid collisions, earn 100 points per destroyed enemy. Start with 3 health; game over at zero; restart returns to a new run.
- Difficulty: spawn interval starts at 1.2 seconds and decreases by 0.1 seconds every 10 seconds, capped at 0.35 seconds; enemy speed rises from 80 to 180 world units/second; cap active enemies at 12.
- Determinism: use seed `star-patrol-acceptance-1` in test mode; expose scene, score, health, active enemy count, paused/game-over state and frame timing through development-only `window.__GAME_TEST__`.
- Persistence: save the highest score in a namespaced key; settings store music/SFX volume and mute state. A fresh test context must start with an empty namespace.

## Required acceptance states

The agent must reach and screenshot: title screen; active play with score/health; pause menu; resumed play; game over; restart; settings; controller diagnostics. Assert state through test hooks and normal keyboard events where possible. Simulated gamepad tests must be labelled simulated.

## Asset and audio defaults

Generate simple original SVG/Canvas sprites first: player ship, enemy drone, projectile, explosion frames and UI icons. Generate a procedural nebula background and short synthesized effects for shoot, hit, explosion, menu confirm, defeat and pause. Music is optional. Record every generated artifact and its generator/provenance in `ASSETS.md`; no external downloads are needed for acceptance.

## Production checks

Use the repository's existing scripts: `npm ci`, `npm run check`, `npm run test:e2e`, `npm run build`, and `npm run preview`. Verify manifest `display`, `scope`, `start_url`, icons, service-worker registration and offline reload. Test an explicit project subpath if the preview is configured with one; URLs and caches must not assume the template repository name. A physical phone, GameSir X5 Lite, Android install and published Pages URL are manual follow-ups unless actually available.
