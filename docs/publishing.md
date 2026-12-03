# Publishing to GitHub Pages

The included workflow builds the game and uploads the `dist/` artifact to GitHub Pages. After deciding what to publish, enable Pages with **GitHub Actions** as the source in repository settings, then run **Deploy to GitHub Pages** from the Actions tab. The workflow is manually triggered on `main` to avoid publishing a private project unexpectedly; it does not auto-publish on pushes or deploy other branches. Before the deployment job runs, the workflow gates it on a fresh checkout passing typecheck, lint, formatting, unit tests, production build, and Chromium Playwright smoke tests.

The Vite build uses relative URLs so the artifact can work at a repository subpath without changing the owner or repository name in source. Before publishing, verify the production build and test manifest links, service-worker scope, asset loading, and offline behavior under a subpath. See [testing.md](testing.md). Confirm the deployed URL and workflow result before sharing it.

The service worker precaches common image, audio, model, and web asset types from the production build. Workbox applies a default per-file size limit; check build warnings and test offline access to your actual assets after adding new files or formats.

On an Android phone, open the HTTPS URL in Chrome and use the browser's install or add-to-home-screen option when available. An update notification lets the player choose when to reload; browsers may delay updates or evict cached data.

Autonomous acceptance does not require remote deployment: serve and test the generated artifact locally.
