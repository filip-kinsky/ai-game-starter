# Maintainer acceptance workflow

Use the `validate-toolkit` skill to test a clean template without putting generated demo files in the canonical checkout. The workflow must be run by a coding agent because it exercises the conversational skills and browser playtesting; normal CI remains deterministic and does not require AI credentials.

## Invoke the skill

From a clean checkout, ask the connected agent:

```text
Run validate-toolkit in autonomous acceptance mode. Create an isolated copy, invoke welcome, select the demo option, follow build-demo-game, and produce the dated acceptance report in the isolated acceptance-artifacts directory.
```

The agent should record the source commit, OS, Node/npm/browser versions, commands, screenshots, traces, console/network findings, and the distinction between verified, failed, simulated, manual, physical-device-required, unavailable and known-limitation checks. Do not ask the agent to copy a finished demo into the template.

## Reproduce the production PWA/subpath check locally

After the isolated demo has been built, run this from the isolated workspace on macOS/Linux/WSL:

```bash
npm ci
npx playwright install chromium
npm run build
rm -rf .pwa-test
mkdir -p .pwa-test/preview
cp -R dist/. .pwa-test/preview/
python3 -m http.server 4173 --bind 127.0.0.1 --directory .pwa-test
```

In a second terminal, while that server is running:

```bash
E2E_BASE_URL=http://127.0.0.1:4173/preview/ \
E2E_PRODUCTION=1 npm run test:e2e
```

On PowerShell, copy `dist` into `.pwa-test\preview`, run `python -m http.server 4173 --bind 127.0.0.1 --directory .pwa-test`, then set `$env:E2E_BASE_URL='http://127.0.0.1:4173/preview/'; $env:E2E_PRODUCTION='1'; npm run test:e2e`. This checks the production manifest, service worker, offline reload and relative project-subpath URLs; it is not proof of a published GitHub Pages deployment.

## Artifacts and cleanup

Keep acceptance reports and browser artifacts in the isolated workspace, for example `acceptance-artifacts/`, and do not commit them to the template. Playwright writes `playwright-report/` and `test-results/`; CI uploads these directories, plus `dist/` for the production job, as run artifacts. Remove the temporary workspace and stop its server after review. Record physical Android/controller testing separately; injected gamepad input is simulated.
