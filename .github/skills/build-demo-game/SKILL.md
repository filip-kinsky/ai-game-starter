---
name: build-demo-game
description: Build and validate the small Star Patrol demo through the complete AI-assisted game workflow.
---

# Build the demo game

Read `references/star-patrol-spec.md` only after this skill is selected. It is the shared, compact specification—not a finished implementation. Do not copy a prebuilt demo into the template.

Ask whether the developer wants guided (default) or autonomous acceptance mode. Guided mode explains each phase, offers one small creative choice at a time, shows a playable result early, and asks before publishing. Autonomous mode uses the reference defaults, asks no unnecessary questions, and records an acceptance report.

## Workflow

1. Check `git status`, read the current `GAME_DESIGN.md`, and run `npm ci` if `node_modules` is absent. Confirm the starter remains clean before creating demo-specific files.
2. Invoke `new-game` to turn the reference into a concise `GAME_DESIGN.md`; do not design a second unrelated game. Set the central typed configuration and PWA identity.
3. Build the first playable loop with placeholder/procedural shapes: scene boot, player movement, one enemy, shooting, collision, health and score. Run `npm run typecheck`, `npm run test`, `npm run build`, then `npm run dev` and inspect a browser screenshot.
4. Invoke `generate-sprites`, `generate-images`, and `generate-audio` in that order. Keep source/generation scripts and provenance; do not download assets for the autonomous path. Add assets only after inspecting a contact sheet or output.
5. Add semantic keyboard/gamepad input, menu navigation, pause/restart/game-over, difficulty progression, local high score, settings and audio gesture handling. Add deterministic test hooks and focused tests as each state is introduced.
6. Invoke `improve-game-feel` for one coherent polish pass. Check mobile landscape layout and keep effects configurable.
7. Run `npm run check`, `npm run test:e2e`, and `playtest-game`. Exercise normal input, inspect screenshots, console errors and failed requests. Use simulated controller input only when the browser cannot provide a physical device.
8. Invoke `debug-game` for every reproducible issue. Re-run the failing check and the full relevant suite after each fix.
9. Validate production behavior with `npm run build` and `npm run preview`; test manifest, service worker, offline reload and a non-root Pages base path when configured. Do not claim physical phone/controller results.
10. Invoke `save-checkpoint`. In guided mode invoke `publish-game` only after explicit approval; in autonomous mode use its validation-only path unless publication credentials and approval exist.

At each phase report files changed, command results, screenshot evidence, and what remains unverified. Keep generated demo work separate from the canonical template during `validate-toolkit`.

During visual playtesting, verify the score, health, and other HUD elements remain readable and are not covered by starter menus, touch controls, safe-area cutouts, or update notices at desktop and landscape phone sizes. Fix the reusable starter if its default layout causes the overlap.
