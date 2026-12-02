---
name: playtest-game
description: Play the actual game with browser automation and inspect behavior, screenshots and runtime health.
---

# Playtest

Start the server with `npm run dev -- --host 127.0.0.1` (or use an already running URL) and use Playwright or another browser tool only when it is actually available. Attach listeners before navigation for `pageerror`, console `error`, failed requests and responses with HTTP errors. Capture and inspect screenshots before/after meaningful interactions; Canvas/WebGL requires visual inspection, not DOM/accessibility snapshots alone.

Check title/start, active play, pause/resume, restart/game-over, settings and diagnostics. Exercise normal keyboard/pointer events, then desktop and mobile viewports. For the clean shell, use its development-only `window.__AI_GAME_STATE__` position hook; for a generated game, prefer the documented `window.__GAME_TEST__` state (scene, score, health, active entities, pause/game-over and seed). Do not assume either hook exists in production or mutate internals unless a documented test adapter requires it. Use an injectable simulated-controller adapter for gamepad tests and label them simulated; never claim physical controller validation. Save screenshot, trace, console and reproduction details for failures, then rerun after fixes.
