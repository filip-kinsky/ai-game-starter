# Publishing to GitHub Pages

The included workflow builds the game and uploads the `dist/` artifact to GitHub Pages. After deciding what to publish, enable Pages with **GitHub Actions** as the source in repository settings, then run **Deploy to GitHub Pages** from the Actions tab. The workflow is manually triggered on `main` to avoid publishing a private project unexpectedly; it does not auto-publish on pushes or deploy other branches. Before the deployment job runs, the workflow gates it on a fresh checkout passing typecheck, lint, formatting, unit tests, production build, and Chromium Playwright smoke tests.

Once you approve the changes and the intended destination, commit and push the game to `main`, or merge an approved branch into `main`. Then start the manual deployment and inspect the Actions run. Share the URL shown by the successful deployment only after opening and checking it.

A public game repository exposes its source code and game assets to others. Review both before making the repository public or publishing the game.

The Vite build uses relative URLs so the artifact can work at a repository subpath without changing the owner or repository name in source. Before publishing, verify the production build and test manifest links, service-worker scope, asset loading, and offline behavior under a subpath. See [testing.md](testing.md). Confirm the deployed URL and workflow result before sharing it.

The service worker precaches common image, audio, model, and web asset types from the production build. Workbox applies a default per-file size limit; check build warnings and test offline access to your actual assets after adding new files or formats.

Save data uses versioned `localStorage`, scoped to the game and its deployed path. Browser storage can be unavailable or full, and private browsing or site-data clearing can discard saves. The storage helper returns a fallback or `false` when access fails; the starter does not currently show a save-failure warning. Browsers can also evict offline caches, so a player may need to reconnect before a later offline session.

On an Android phone, open the HTTPS URL in Chrome and use the browser's install or add-to-home-screen option when available. An update notification lets the player choose when to reload; browsers may delay updates or evict cached data.

Autonomous acceptance does not require remote deployment: serve and test the generated artifact locally.

For branch previews, use CI artifacts and local previews by default. If a team later needs hosted HTTPS previews, a service such as Cloudflare Pages can be evaluated separately; it is not configured by this starter.
