# Troubleshooting

- **Node or npm is missing:** Install the current Node.js LTS from [nodejs.org](https://nodejs.org/), reopen your terminal, and run `node --version` and `npm --version`.
- **Installation fails:** Check your network and Node version. Run `npm ci` in the repository folder and read the first error; do not delete the lockfile to hide a dependency problem.
- **The port is busy:** Stop the other development server or run `npm run dev -- --port 5180`. Open the URL Vite prints.
- **Playwright cannot launch:** Run `npx playwright install chromium` once. On Linux, Playwright may also report system packages that must be installed.
- **A browser screen is blank or assets are missing:** Check the browser console and network panel. Use paths relative to Vite's base URL; rebuild and test the production preview under a subpath.
- **A controller is not detected:** Open controller diagnostics, connect the controller, focus the page, and press a button. Confirm the page is HTTPS or localhost. Some local-network HTTP pages cannot use the Gamepad API. Check the mapping and reconnect the controller if needed.
- **The phone cannot reach the server:** Use `npm run dev:lan -- --port 5173`, put the phone and computer on the same trusted Wi-Fi, and open the computer's LAN IP and printed port (for example `http://192.168.1.20:5173`). Check local firewall settings. Do not expose the server to the public internet.
- **LAN features do not work:** Ordinary LAN HTTP is not a secure context. Gamepad discovery, service workers, installation, and some browser APIs may require `localhost` or published HTTPS; use a Pages deployment for reliable phone/controller/PWA checks rather than weakening browser security.
- **Touch controls cover the game:** On a coarse-pointer device, use **Hide touch controls**. The toggle releases held touch actions; use **Show touch controls** to restore them. A physical controller can therefore be used without leaving touch buttons over gameplay.
- **GitHub Pages fails or shows missing files:** Check the workflow result and Pages source settings. Run the production subpath test described in [maintainer.md](maintainer.md), then verify the deployed URL only after an approved publication.
- **An installed game shows an old version:** Reload at a safe point using the update notice. If it persists, inspect the site's service workers and storage in browser settings; clearing site data can remove saved games.
- **A game made from an older template needs an update:** Use the [selective update guide](updating-toolkit.md) and the `update-toolkit` skill to review upstream changes before applying them. Back up or commit the working game first.
