---
name: new-game
description: Turn a game idea into a concise design and the smallest playable Phaser 4 version.
---

# New 2D game

Ask only for name, genre, mechanic, controls, win/lose conditions, visual direction, orientation, and single-player/multiplayer when unknown. Recommend single-player for a first version. Confirm 2D and keep the first loop small; if the request is 3D, hand off to `create-3d-game`.

1. Read the existing `GAME_DESIGN.md`, `src/game/`, central config and reusable `src/core/` layers before editing. Preserve platform code and unrelated work.
2. Create/update `GAME_DESIGN.md` with vision, core loop, controls, visual direction, current status, planned features and known issues. Separate must-have first-playable behavior from later polish.
3. Update the typed game configuration (name, short name, description, colors, orientation, dimensions, actions, audio defaults, save namespace and version), then align `index.html`/PWA metadata and icons without hardcoding a repository name.
4. Implement only the smallest playable loop with temporary SVG/Canvas assets if necessary. Use semantic actions through the reusable input layer; do not build a parallel engine or menu framework.
5. Run `npm run typecheck`, focused unit tests, `npm run build`, and `npm run dev`; use `playtest-game` for a real browser screenshot and keyboard interaction. Report exact evidence and defer asset polish, multiplayer and infrastructure work until the loop is fun.
