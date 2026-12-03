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

- [Node.js LTS](https://nodejs.org/) (includes npm) and [Git](https://git-scm.com/install/)
- [VS Code](https://code.visualstudio.com/) and a Chromium-based browser
- GitHub Copilot, OpenAI Codex, or Claude Code for the guided workflow

## Quick start

1. On GitHub, click **Use this template** and create a repository for your game.
2. Clone your new repository and open its folder in VS Code. Install the recommended extensions if prompted.
3. Open a terminal in the folder and run:

   ```bash
   npm ci
   npm run skills:sync  # Make skills discoverable by Codex and Claude Code
   npm run dev
   ```

4. Open the local URL printed by Vite to play the starter sandbox.
5. Open Copilot Chat in agent mode, or start Codex or Claude Code. Ask it `welcome`, then choose to build the guided demo or create your own game.
6. Describe changes to your agent, playtest the game, and save working versions with Git. Try: “Add new enemies and difficulty levels.”
7. When ready, follow [publishing](docs/publishing.md) to deploy your game. Open its HTTPS link in Android Chrome, install it from the browser menu, and share the link with friends.

For browser tests, install Chromium once with `npx playwright install chromium`.

Useful checks:

```bash
npm run lint
npm run test
npm run build
npm run test:e2e
```

For a first guided experience, ask the agent to invoke `build-demo-game`. For a new game, invoke `new-game`; for a Babylon.js conversion, invoke `create-3d-game`. These workflows are documented in [docs/agent-workflows.md](docs/agent-workflows.md).

## Common tasks

Ask your agent in plain English, or name the relevant skill:

| Goal                       | Example request                                                              | Skill                              |
| -------------------------- | ---------------------------------------------------------------------------- | ---------------------------------- |
| Start a game               | “I want a racing game controlled with a gamepad.”                            | `new-game`                         |
| Build a 3D game            | “Create a 3D game where I explore an island.”                                | `create-3d-game`                   |
| Add features               | “Add new enemies and difficulty levels.”                                     | `iterate-game`                     |
| Create or find art         | “Generate a spaceship sprite.” / “Find a freely available racing car model.” | `generate-sprites` / `find-assets` |
| Add sound                  | “Create music and sound effects.”                                            | `generate-audio`                   |
| Playtest                   | “Launch the game and test it in a browser.”                                  | `playtest-game`                    |
| Test a phone or controller | “Help me test on my phone.” / “Why is my gamepad not working?”               | `test-on-phone` / `debug-game`     |
| Learn or save progress     | “Explain collision detection.” / “Save the current working version.”         | `learn-code` / `save-checkpoint`   |
| Publish                    | “Publish a new version of my game.”                                          | `publish-game`                     |

See the [skill and workflow guide](docs/agent-workflows.md) for more options.

## Repository map

`src/core/` contains reusable input, audio, storage, and PWA services. `src/game/` contains the current game's scenes and entities. `tests/` contains unit, end-to-end, and acceptance coverage. `public/` contains game-owned assets. `GAME_DESIGN.md` and `ASSETS.md` are persistent context for people and agents.

Read [docs/getting-started.md](docs/getting-started.md), [docs/architecture.md](docs/architecture.md), and [docs/testing.md](docs/testing.md) before extending the starter.

Maintainers running the complete clean-template acceptance workflow should use [docs/maintainer.md](docs/maintainer.md). It documents the `validate-toolkit` invocation, isolated workspaces, acceptance artifacts, and reproducible production PWA/subpath checks.

## Mobile and publishing

The PWA is intended to work offline after its first successful load. Use [docs/test-on-phone.md](docs/test-on-phone.md) for Wi-Fi testing on a phone; simulated gamepad input is not the same as physical controller testing. GitHub Pages deployment is described in [docs/publishing.md](docs/publishing.md), including repository subpath configuration.

For common setup, controller, offline, and deployment problems, see [troubleshooting](docs/troubleshooting.md).

## Contributing and license

Keep changes small, document meaningful gameplay changes, and never claim a browser or device test that was not actually run. This project is released under the [MIT License](LICENSE).
