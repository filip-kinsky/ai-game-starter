# Technology verification

Verified 2 December 2026 against official upstream pages. Versions in this note describe the evidence available on that date; they are not a promise that an unpinned future install will be compatible.

## Selected baseline

| Component         | Repository/package currently pinned here                          | Upstream evidence                                                                                                                                                                                  | Compatibility finding                                                                                                                                                                                         |
| ----------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js           | Current LTS (CI uses `lts/*`)                                     | [Node downloads](https://nodejs.org/en/download/) lists Node.js v26.13.1 LTS and the release/LTS policy.                                                                                           | Use the current LTS for local work and CI. The project does not claim that every future LTS is tested until CI runs it.                                                                                       |
| Phaser            | `4.2.1`                                                           | [Phaser 4.2.1 release](https://phaser.io/download/release/v4.2.1), [Phaser repository](https://github.com/phaserjs/phaser), [v4.2.1 skills](https://github.com/phaserjs/phaser/tree/v4.2.1/skills) | Phaser 4.2.1 is the verified Phaser release selected here. The release page identifies the v4.2.1 fixes and the repository publishes version-specific v4 skills. Do not mix Phaser 3 APIs into this codebase. |
| Vite              | `7.3.8` (lockfile resolution)                                     | [Vite releases/blog](https://vite.dev/blog) documents Vite 8.4 upstream.                                                                                                                           | The lockfile version is intentionally older than the current upstream line; upgrading requires a separate compatibility check.                                                                                |
| TypeScript        | `5.9.3`                                                           | [TypeScript 5.9 release notes](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-9.html)                                                                                     | The strict TypeScript configuration is compatible with the selected toolchain in local typecheck.                                                                                                             |
| `vite-plugin-pwa` | `1.3.0` (lockfile resolution; package range starts at `^1.0.2`)   | [v1.0.2 release](https://github.com/vite-pwa/vite-plugin-pwa/releases/tag/v1.0.2), [upstream compatibility notes](https://github.com/vite-pwa/vite-plugin-pwa#readme)                              | v1.0.1 added Vite 7 support and v1.0.2 followed it. Current v2 requires Node >=20.19 and is not adopted without a deliberate upgrade.                                                                         |
| Vitest            | `4.0.15`                                                          | [Vitest documentation](https://vitest.dev/)                                                                                                                                                        | Used for deterministic unit tests; browser behavior still needs Playwright/manual checks.                                                                                                                     |
| Playwright Test   | `1.65.2` (lockfile resolution; package range starts at `^1.57.0`) | [Playwright release notes](https://playwright.dev/docs/release-notes)                                                                                                                              | The lockfile currently resolves a newer release than the package's minimum range. Browser binaries must be installed in CI.                                                                                   |

### What was actually verified locally

The repository's lockfile and package metadata select the versions above. TypeScript typecheck, ESLint, and unit tests have been run in the current workspace. A full mobile-browser and physical-gamepad compatibility matrix has not been established; those are acceptance checks described in [test-on-phone.md](test-on-phone.md).

## Phaser 4.2.1 TypeScript and browser-input evidence

The official Phaser repository states that the npm package includes full TypeScript definitions in its `types` directory. Its v4.2.1 package metadata exposes `types: ./types/phaser.d.ts`; this starter's `moduleResolution: "Bundler"`, strict TypeScript configuration and local `npm run typecheck` verify that the pinned package can be consumed by this Vite project. This is a type/package compatibility check, not a guarantee that every Phaser API example is correct: the upstream [v4.2.1 issue tracker](https://github.com/phaserjs/phaser/issues?q=label%3A%22Version+4.2.1%22) contains version-specific typing/documentation issues, so examples must still be checked against the pinned docs.

Phaser's official repository describes Phaser 4 as an HTML5 framework for desktop and mobile web browsers. The official [input concept documentation](https://docs.phaser.io/phaser/concepts/input) documents enabling the Gamepad Manager, polling connected pads, button events, axes and standard mappings. The [GamepadPlugin API](https://docs.phaser.io/api-documentation/class/input-gamepad-gamepadplugin) documents up to four pads and notes that browsers may require a user gesture and a secure context before exposing gamepads. Therefore this starter treats keyboard and browser gamepad support as the supported web input path, but does not claim universal controller availability or physical-device compatibility.

The official [Phaser 4.2.1 changelog](https://github.com/phaserjs/phaser/blob/v4.2.1/changelog/v4/4.2.1/CHANGELOG-v4.2.1.md) is the version-specific change reference. The API pages currently label several input pages v4.1.0, so they are useful upstream API evidence but are not a complete v4.2.1 compatibility matrix. Before upgrading Phaser, repeat typecheck, production build, Playwright, PWA/offline, mobile-browser and physical-controller checks.

## Agent skills and upstream licensing

VS Code's [Agent Skills documentation](https://code.visualstudio.com/docs/agent-customization/agent-skills) states that the open standard is intended to work across compatible agents, including GitHub Copilot and experimental OpenAI Codex integration. This supports keeping project skills in `.github/skills/` and using `SKILL.md` frontmatter, while retaining `AGENTS.md` and `.github/copilot-instructions.md` for standing instructions.

The Phaser repository documents a dedicated v3-to-v4 migration skill in its [repository README](https://github.com/phaserjs/phaser) and is licensed under [MIT](https://github.com/phaserjs/phaser/blob/master/LICENSE.md). If upstream skill content is imported, pin it to a release or commit, preserve its license notice, and record the origin. No unpinned upstream skill copy is treated as part of this starter.

For Phaser-specific implementation details, consult the official [Phaser 4.2.1 agent skills](https://github.com/phaserjs/phaser/tree/v4.2.1/skills), including [v4 new features](https://github.com/phaserjs/phaser/blob/v4.2.1/skills/v4-new-features/SKILL.md). The reference is pinned to the same release as the lockfile. Phaser distributes the release under its [MIT license](https://github.com/phaserjs/phaser/blob/v4.2.1/LICENSE.md); these upstream files are linked rather than copied. Recheck the version and license if upgrading.

## Why Phaser for the baseline

- **Excalibur.js:** a credible TypeScript 2D engine, but Phaser has the larger established web-game ecosystem and the project specifically requires Phaser 4 verification.
- **KAPLAY:** approachable for small games, but its API and ecosystem are less suitable for this reusable Phaser-focused starter.
- **PixiJS:** excellent renderer, but it does not provide the same batteries-included game-loop, scene, input, and physics conventions expected here.
- **Three.js:** strong 3D rendering, but 3D is optional and would add complexity to the baseline.
- **Godot:** capable and approachable, but introduces a separate editor/runtime workflow and does not preserve the browser-first TypeScript toolchain.
- **React Native:** targets native application UI rather than a lightweight browser game and would add an unnecessary application framework.

For optional 3D work, the project definition selects Babylon.js rather than loading it into the default bundle. Confirm the current Babylon.js version and mobile rendering behavior at the time `create-3d-game` is invoked.

## Known uncertainties and upgrade rule

Official pages document releases and broad requirements, not a complete Phaser 4 + Vite + mobile-browser compatibility matrix. Before changing the pinned versions, run typecheck, lint, unit tests, production build, Playwright tests, an offline PWA check, and at least one real mobile-browser pass. Record failures here or in the relevant issue; do not infer compatibility from package installation alone.

On 2 December 2026, `npm audit --omit=dev` reported no production dependency vulnerabilities. A full audit reported four moderate build-tool findings in the `vite-plugin-pwa` / Workbox / glob / minimatch dependency chain; those tools are development dependencies. Recheck advisories and available compatible updates before release.
