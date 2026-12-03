---
name: welcome
description: Start the toolkit, check prerequisites, launch the shell, and route a developer to the right game workflow.
---

# Welcome

Use when the developer says `welcome` or asks how to start. Keep the first exchange short. Read `AGENTS.md`, inspect whether a game already exists, and never replace an in-progress game without consent.

1. Welcome them and explain that this toolkit helps build, test, play on phones, and publish browser games. Read `AGENTS.md` and check `git status`; if game-specific files already exist, offer to continue rather than replace them.
2. Check `node --version`, `npm --version`, `git --version`, `npm ls --depth=0`, and whether Chrome/Chromium is available. Check `package.json` scripts rather than assuming optional commands exist. Offer prerequisite commands (normally `npm ci` and, for Playwright, `npx playwright install chromium`); do not install software silently.
3. If dependencies are present, start `npm run dev -- --host 127.0.0.1`, use the available browser automation only if it is actually connected, and report the URL, screenshot result and any console errors. If binding is unavailable, explain the exact failure and leave the developer a command to run locally.
4. Present exactly these choices: **A** build the Star Patrol demo (`build-demo-game`), **B** create a 2D Phaser game (`new-game`), **C** create a Babylon.js 3D game (`create-3d-game`), **D** explore skills, gamepad, assets, tests and publishing. Recommend A to first-time users.
5. For a game created from a GitHub template, record its verified source URL in `.github/toolkit.json` when discoverable and appropriate for the repository visibility; otherwise leave it null for the update workflow to resolve later. Invoke the selected skill or explain the next prompt. Mention slash-command syntax only if the host supports it; never claim that a skill was invoked when the host only supports ordinary chat.

Do not implement a demo in this skill. A missing dependency is a prerequisite issue, not permission to redesign the stack.
