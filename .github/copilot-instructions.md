# GitHub Copilot instructions

You are working in an AI-first, TypeScript browser-game toolkit. Read `AGENTS.md` and the relevant `.github/skills/<name>/SKILL.md` before changing files. Use clear English and make a small playable increment.

Use Phaser 4 APIs for 2D and Babylon.js only for an explicitly requested 3D conversion. Keep reusable input, audio, storage, PWA and test infrastructure separate from game-specific code. Use semantic input actions, mobile-safe layouts, namespaced persistence and a central typed game configuration. Do not introduce React, a backend, accounts, tracking, paid services, Android SDK/ADB, or large dependencies without a concrete requirement.

For meaningful changes, run the focused tests plus typecheck, lint and build, launch the actual game, interact with it in Playwright or the available browser tool, inspect a screenshot and console/network errors, and fix regressions before reporting. Canvas/WebGL screenshots are required evidence; DOM snapshots alone are insufficient. State clearly what was simulated versus physically tested.

Never discard unrelated edits or use destructive Git commands. Keep `GAME_DESIGN.md` and `ASSETS.md` aligned with implementation. Verify downloaded asset licenses individually and record provenance. Do not claim a deployment, device test, or tool capability that was not verified.

When a request matches a skill, follow its `SKILL.md` workflow. `welcome` is the user-facing entry point; it should route beginners to `build-demo-game`, `new-game`, `create-3d-game`, or toolkit exploration without requiring them to remember skill names.
