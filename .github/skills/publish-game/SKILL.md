---
name: publish-game
description: Validate, publish and verify a game on GitHub Pages, or validate the artifact locally without publishing.
---

# Publish

Offer validation-only mode first when publication is not explicitly requested. Inspect `git status`, run `npm run check`, `npm run build`, and relevant `npm run test:e2e`/production PWA checks; verify `ASSETS.md`, repository contents, dependency output, secrets and personal information. Confirm the intended public repository, branch and deployment target before any push. Never push or enable Pages silently.

For publication, confirm the official workflow uses `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages` (or the repository's verified current equivalents), minimal permissions, `main`/manual trigger policy and no hardcoded owner/repository URL. After an approved push, inspect the GitHub Actions run and open the actual HTTPS URL. Test the project subpath, manifest scope/start URL, asset loading, service-worker update prompt, offline reload and install guidance. Explain one-time setup: Settings → Pages → Source → GitHub Actions. Provide a QR code only if a real URL and available QR tool exist. Never claim deployment, installability or device testing without observed evidence; record unavailable checks separately.
