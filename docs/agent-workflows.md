# Agent workflows

The repository's agent instructions and skills are the source of truth for conversational workflows. Agents should use clear English, ask only questions that change implementation, edit repository files directly, and verify runtime behavior rather than treating compilation as proof of correctness.

## Recommended loop

Understand the request, propose a small change, implement it, run focused checks, launch the game, play it with browser automation, inspect screenshots and console errors, fix regressions, and report exactly what was tested. Update `GAME_DESIGN.md` when behavior changes substantially.

## Demo workflow

`build-demo-game` coordinates `new-game`, asset generation, input, feel improvements, tests, playtesting, debugging, phone checks, and publishing. Guided mode pauses for creative decisions. Autonomous acceptance mode uses deterministic defaults and must produce an acceptance report. The generated demo is intentionally not kept as a large implementation in the clean template.

## Safety and scope

Prefer incremental changes and checkpoints. Preserve working infrastructure. Do not download paid or unlicensed assets. Do not say a physical gamepad or phone was tested when only an emulator or injected input was used.
