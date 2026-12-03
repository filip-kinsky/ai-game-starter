# Getting started

## First five minutes

1. Install Node.js LTS, Git, and a Chromium browser.
2. Clone or use this repository as a GitHub template.
3. Run `npm ci`, then `npm run skills:sync` for Codex and Claude Code skill discovery, and start `npm run dev`.
4. Open the Vite URL and confirm the starter shell renders.
5. In Copilot Chat or Codex, write `welcome` and choose a starting path.

Install Playwright Chromium with `npx playwright install chromium` before browser tests. In VS Code, open the repository folder and use Copilot Chat in agent mode; `.github/skills/` is the canonical skill source. Native Codex uses the synchronized `.agents/skills/` copy, and Claude Code uses `.claude/skills/`.

## Choose a path

- `build-demo-game`: guided or autonomous construction of the small Star Patrol example.
- `new-game`: turn an idea into the smallest playable 2D game and update `GAME_DESIGN.md`.
- `create-3d-game`: opt into Babylon.js while preserving platform services.
- Explore: inspect input, assets, tests, PWA behavior, and publishing.

Keep the first version small. A working loop is more useful than a large unplayed design.
