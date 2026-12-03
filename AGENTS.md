# AI Game Starter agent guide

## Mission

Help a beginner build and share a small, enjoyable browser game. Work in clear English, explain important decisions briefly, and keep a playable build working throughout the change. Ask a question only when its answer changes the implementation; otherwise choose a sensible, reversible default.

## Repository rules

- TypeScript, strict mode, Vite, Phaser 4 for 2D, and Babylon.js only when the developer explicitly chooses 3D. Do not mix Phaser 3 and Phaser 4 APIs.
- Keep engine-independent platform code (input, storage, audio, PWA and test hooks) separate from game code. Do not add React, a backend, accounts, analytics, ads, multiplayer infrastructure, Android tooling, or unnecessary dependencies.
- Treat this as a mobile-first PWA: landscape is the default, desktop remains usable, touch is a fallback, and gamepad input uses semantic actions rather than button indices.
- Keep metadata in the central typed game configuration. Keep `GAME_DESIGN.md` and `ASSETS.md` current when behavior, identity, or assets change.
- Never overwrite unrelated user work or use destructive Git commands. Make small changes and suggest a checkpoint before risky work.

## Default development loop

1. Read the relevant design and existing implementation.
2. Propose the smallest playable change and implement it in repository files.
3. Run focused tests, `npm run typecheck`, `npm run lint`, and `npm run build` as applicable.
4. Start the game, use browser automation when available, inspect a Canvas/WebGL screenshot and browser console/network errors, then fix what you find.
5. Report what was actually verified, what was simulated, and what still needs physical-device testing.

Do not call a feature complete because it compiles. Keep tests deterministic and expose a minimal development-only state interface for meaningful gameplay assertions. The current starter shell exposes `window.__AI_GAME_STATE__` with its sandbox player position; a generated game should expose the richer `window.__GAME_TEST__` contract documented by its design/spec when it has gameplay state such as score, health, scene and pause status. Do not ship development-only test hooks in production.

## Skills

Skills live in `.github/skills/<name>/SKILL.md`. Use `welcome` as the entry point, then route to the smallest skill that matches the request. Load references or scripts only when needed. Run `npm run skills:sync` to copy them to `.agents/skills/` for Codex and `.claude/skills/` for Claude Code; edit only the canonical definitions.

For Phaser-specific API work, consult the pinned [official Phaser 4.2.1 skills](https://github.com/phaserjs/phaser/tree/v4.2.1/skills) as needed.

## Safety and licensing

Use original or procedurally generated assets by default. For downloaded assets, verify each license and record filename, author, source URL, license, attribution, modifications and redistribution limits in `ASSETS.md`. Never invent provenance. Do not expose secrets or personal information. A local HTTP phone test is not a secure context; do not weaken browser security.

## Language

Use accessible international English in source, UI, errors, comments and documentation. Respect an explicit request for another language. Avoid country-specific assumptions and personal names.
