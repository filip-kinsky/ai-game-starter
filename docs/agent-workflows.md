# Agent workflows

The repository's agent instructions and skills are the source of truth for conversational workflows. Agents should use clear English, ask only questions that change implementation, edit repository files directly, and verify runtime behavior rather than treating compilation as proof of correctness.

## Recommended loop

Understand the request, propose a small change, implement it, run focused checks, launch the game, play it with browser automation, inspect screenshots and console errors, fix regressions, and report exactly what was tested. Update `GAME_DESIGN.md` when behavior changes substantially.

## Demo workflow

`build-demo-game` coordinates `new-game`, asset generation, input, feel improvements, tests, playtesting, debugging, phone checks, and publishing. Guided mode pauses for creative decisions. Autonomous acceptance mode uses deterministic defaults and must produce an acceptance report. The generated demo is intentionally not kept as a large implementation in the clean template.

## Skill map

- `new-game` keeps `GAME_DESIGN.md` concise and creates the smallest playable 2D loop; `create-3d-game` is the opt-in Babylon.js conversion path.
- `iterate-game`, `playtest-game`, `debug-game`, and `improve-game-feel` form the repeatable change-and-verify loop. Canvas/WebGL changes require a screenshot and runtime checks, not only a DOM snapshot.
- `generate-sprites`, `generate-images`, `generate-audio`, and `generate-3d-models` create original or provenance-recorded assets. `find-assets` requires an individually verified redistribution license and an `ASSETS.md` entry.
- `test-on-phone` distinguishes LAN layout checks from published HTTPS controller/PWA checks. Simulated gamepads do not prove physical controller support.
- `publish-game` supports validation-only mode as well as an explicitly approved GitHub Pages publication. `optimize-game` measures before changing performance-sensitive code.
- `learn-code` explains the actual repository to beginners; `save-checkpoint` recommends a safe Git checkpoint; `update-toolkit` applies upstream changes selectively using the [update guide](updating-toolkit.md); `validate-toolkit` runs isolated maintainer acceptance.

Project skills live in `.github/skills/` and are synchronized to `.agents/skills/` for Codex and `.claude/skills/` for Claude Code with `npm run skills:sync`. The sync marker protects user-authored skill directories. Copilot uses the canonical `.github/skills/` location. Start a fresh agent session after syncing and verify discovery in the agent you use.

## Safety and scope

Prefer incremental changes and checkpoints. Preserve working infrastructure. Do not download paid or unlicensed assets. Do not say a physical gamepad or phone was tested when only an emulator or injected input was used.
