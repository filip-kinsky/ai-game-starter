# Game design

This file is persistent context, not a finished game implementation. `new-game` should keep it concise and current.

## Current game

- **Working title:** Starter Shell
- **Format:** browser-first, single-player, mobile-friendly
- **Engine:** Phaser baseline; Babylon.js only when a 3D conversion is requested
- **Status:** minimal launchable shell and reusable platform infrastructure are the target; game-specific mechanics are intentionally left for the developer.

## Vision

Make a small, responsive game that is enjoyable to play with keyboard, touch where practical, and a standard gamepad. Keep a playable loop throughout development.

## Core loop

1. Start the game.
2. Move and interact using the configured actions.
3. Reach the current game's goal or lose according to its rules.
4. Restart quickly and improve the design in small iterations.

## Controls

The concrete action map belongs in the typed game configuration. Document keyboard, touch, and gamepad mappings here whenever a game chooses them.

## Visual direction

Choose a coherent, original visual style. Prefer procedural or authored assets that can be redistributed with the repository. See `ASSETS.md`.

## Planned features

- Minimal playable shell
- Input, audio, storage, and PWA services
- Controller diagnostics
- Automated unit and browser tests
- Optional guided `Star Patrol` demo via `build-demo-game`

## Known issues

Track observed issues here with reproduction steps. Never mark a feature complete based only on a successful TypeScript build.
