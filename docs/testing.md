# Testing

Use the smallest relevant check, then verify the actual game in a browser.

```bash
npm run lint
npm run test
npm run build
npx playwright test
```

Unit tests cover deterministic core services. Playwright tests should cover launch, menus, keyboard input, responsive viewports, pause/restart, and observable game-state hooks. Canvas and WebGL games require screenshots and runtime inspection; DOM snapshots alone are insufficient.

Before calling a change complete, check browser console and network errors, asset loading, service-worker behavior, and the production build. Physical phone and gamepad checks remain manual acceptance tasks unless explicitly recorded otherwise.
