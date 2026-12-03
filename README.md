# AI Game Starter

An AI-first, browser-first starter for building small TypeScript games with Phaser, progressive web app support, automated tests, and gamepad-friendly controls.

> The starter includes a playable sandbox and workflows for building games with AI coding agents. See the documentation for setup and device testing.

## What this starter is for

Use one repository per game. Keep a playable version running while an AI coding agent helps you design, implement, test, playtest, and publish it. The baseline targets desktop and mobile browsers, including landscape play with a USB-C or Bluetooth controller. No backend, paid service, Android Studio, Android SDK, or ADB is required for a basic game.

The baseline stack is TypeScript, Vite, Phaser 4, `vite-plugin-pwa`, Vitest, Playwright Test, ESLint, Prettier, and GitHub Pages.

## Demo: Star Patrol

Star Patrol is an example game generated with the `build-demo-game` workflow. These screenshots show the generated game; the starter itself begins with a minimal sandbox.

**Desktop gameplay**

![Star Patrol gameplay on desktop, showing the ship, an enemy, and the game menu](docs/screenshots/star-patrol-desktop.png)

**Landscape play with touch controls**

![Star Patrol in landscape with on-screen directional and action controls](docs/screenshots/star-patrol-touch.png)

## Prerequisites

- Current Node.js LTS and npm
- Git
- VS Code (recommended)
- A Chromium-based browser for local playtesting
- GitHub Copilot or OpenAI Codex (optional, but central to the guided workflow)

## Quick start

```bash
npm ci
npm run skills:sync  # Make skills discoverable by Codex and Claude Code
npm run dev
```

Open the local URL printed by Vite. Start with the minimal shell, then ask your coding agent to run `welcome` or describe the game you want to make. The agent should update the real repository files, keep the game playable, and run relevant checks after each small change.

Useful checks:

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```

For a first guided experience, ask the agent to invoke `build-demo-game`. For a new game, invoke `new-game`; for a Babylon.js conversion, invoke `create-3d-game`. These workflows are documented in [docs/agent-workflows.md](docs/agent-workflows.md).

## Repository map

`src/core/` contains reusable input, audio, storage, and PWA services. `src/game/` contains the current game's scenes and entities. `tests/` contains unit, end-to-end, and acceptance coverage. `public/` contains game-owned assets. `GAME_DESIGN.md` and `ASSETS.md` are persistent context for people and agents.

Read [docs/getting-started.md](docs/getting-started.md), [docs/architecture.md](docs/architecture.md), and [docs/testing.md](docs/testing.md) before extending the starter.

Maintainers running the complete clean-template acceptance workflow should use [docs/maintainer.md](docs/maintainer.md). It documents the `validate-toolkit` invocation, isolated workspaces, acceptance artifacts, and reproducible production PWA/subpath checks.

## Mobile and publishing

The PWA is intended to work offline after its first successful load. Use [docs/test-on-phone.md](docs/test-on-phone.md) for Wi-Fi testing on a phone; simulated gamepad input is not the same as physical controller testing. GitHub Pages deployment is described in [docs/publishing.md](docs/publishing.md), including repository subpath configuration.

For common setup, controller, offline, and deployment problems, see [troubleshooting](docs/troubleshooting.md).

## Contributing and license

Keep changes small, document meaningful gameplay changes, and never claim a browser or device test that was not actually run. This project is released under the [MIT License](LICENSE).
