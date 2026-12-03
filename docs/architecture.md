# Architecture

The starter separates engine-independent platform services from game-specific code.

```text
src/core/   input, audio, storage, PWA
src/game/   scenes, entities, game configuration
src/ui/     menus and accessible status UI
tests/      unit, browser, and acceptance checks
public/     game-owned static assets
```

Keep one typed configuration as the source of truth for game name, PWA metadata, colors, orientation, dimensions, actions, audio defaults, save namespace, and build identifier. Do not copy these values into multiple files.

The default engine is Phaser. Babylon.js is an opt-in 3D path; do not ship both large engines unless a game genuinely needs both. Core services should remain usable after an engine switch, but no abstraction layer should hide normal Phaser or Babylon APIs.

`InputManager` exposes semantic button actions and `vector('move')` / `vector('aim')`. Movement combines directional actions with the left stick; aim uses the right stick. Both use the configured dead zone. Raw axes remain available for games with custom controller layouts.
