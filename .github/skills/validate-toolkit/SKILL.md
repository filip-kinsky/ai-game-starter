---
name: validate-toolkit
description: Acceptance-test a clean template through the real skill-driven workflow and produce an evidence-based report.
---

# Validate the toolkit

Run explicitly as a maintainer. This validates the developer experience, not just a compile. Keep the source checkout untouched and create a temporary isolated copy outside it (for example `mktemp -d`), or a disposable worktree. Do not copy a prebuilt demo or commit generated acceptance files to the template.

## Exact procedure

1. Record the template commit, OS, Node/npm versions, browser availability and starting `git status`. Copy only tracked template files into the isolated workspace.
2. Run `npm ci`; if Playwright browsers are not installed, run the documented `npx playwright install chromium` prerequisite. Run `npm run doctor` only if that script exists; do not invent a passing result.
3. Exercise the user path: start `npm run dev`, open the actual URL in a browser, invoke `welcome`, select demo option A, and invoke `build-demo-game` in autonomous mode. Follow its phases and `references/star-patrol-spec.md`; record each command and checkpoint.
4. Verify the generated demo is built in the isolated copy. Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npm run test:e2e`. Preserve reports, traces, screenshots and logs in an acceptance-artifacts directory.
5. Play the actual game in Chromium. Inspect title, play, pause/resume, game-over/restart and settings/diagnostics screenshots; check console errors and failed network requests. Use `window.__AI_GAME_STATE__` for the clean shell if no generated-game hook exists; use the generated game's documented `window.__GAME_TEST__` contract once the demo provides it. Exercise keyboard input and persistence across a fresh reload. Exercise gamepad through the documented injectable adapter and label it simulated.
6. Run the mobile project or an equivalent mobile viewport. Check canvas bounds, landscape readability, touch fallback, pause on backgrounding where available, and no horizontal page scroll.
7. Run a production preview (`npm run preview` after `npm run build`) and test manifest, icons, service-worker registration, offline reload and cache behavior. If a subpath preview is available, repeat from that path and inspect `start_url`, `scope` and asset URLs. Do not treat dev mode as proof of offline PWA behavior.
8. Run the optional `create-3d-game` guidance check: confirm it names the Babylon install/removal boundary, preserves platform infrastructure, and has a playable verification path. Do not install Babylon or rewrite the demo merely to claim this documentation check.
9. Check that generated assets have provenance, no secrets/personal data are present, and no external account or publication was implied. Do not publish during acceptance.

## Report format

Write a dated report in the isolated artifacts directory with commit/environment, commands, screenshots and a table separating: **verified**, **failed**, **simulated**, **manually verified**, **requires physical device**, **requires external account/unavailable**, and **known limitations**. Include exact reproduction steps and links to traces/logs for every failure. If another coding-agent product was not actually run, say that skill discovery there remains unverified. A passing build alone is never acceptance.
