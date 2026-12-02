import { expect, test } from '@playwright/test';

test.describe('starter shell', () => {
  test('loads the playable shell and responds to keyboard input', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.goto('./');
    await expect(page).toHaveTitle('AI Game Starter');
    const canvas = page.locator('#game canvas');
    await expect(canvas).toBeVisible();
    await expect(page.locator('#game')).toHaveAttribute('aria-label', 'Game');

    await page.keyboard.press('Enter');
    await expect.poll(async () => page.locator('#game canvas').count()).toBe(1);
    expect(pageErrors, pageErrors.join('\n')).toEqual([]);
    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  });

  test('opens and closes accessible controller diagnostics', async ({ page }) => {
    await page.goto('./');
    const toggle = page.getByRole('button', { name: 'Controller diagnostics' });
    await toggle.click();
    await expect(page.getByRole('heading', { name: 'Controller diagnostics' })).toBeVisible();
    await toggle.click();
    await expect(page.getByRole('heading', { name: 'Controller diagnostics' })).toBeHidden();
  });

  test('maps a simulated controller button and restores it after reload', async ({ page }) => {
    test.skip(
      Boolean(process.env.E2E_PRODUCTION),
      'Uses development-only simulated controller state.',
    );
    await page.addInitScript(() => {
      let pressedButton = -1;
      Object.defineProperty(window, '__setSimulatedButton', {
        value: (value: boolean) => {
          pressedButton = value ? 1 : -1;
        },
      });
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            id: 'Playwright Standard Pad',
            index: 0,
            connected: true,
            mapping: 'standard',
            axes: [0, 0],
            buttons: [
              { pressed: pressedButton === 0, value: pressedButton === 0 ? 1 : 0 },
              { pressed: pressedButton === 1, value: pressedButton === 1 ? 1 : 0 },
            ],
          },
        ],
      });
    });
    await page.goto('./');
    await page.getByRole('button', { name: 'Controller diagnostics' }).click();
    await expect(page.getByText('Playwright Standard Pad')).toBeVisible();
    await expect(page.getByText('Current buttons: 0')).toBeVisible();
    await page.getByRole('button', { name: 'Map selected action' }).click();
    await page.evaluate(() =>
      (
        window as typeof window & { __setSimulatedButton: (value: boolean) => void }
      ).__setSimulatedButton(true),
    );
    await expect(page.getByText('confirm mapped to button 1')).toBeVisible({ timeout: 2_000 });
    await page.reload();
    await page.getByRole('button', { name: 'Controller diagnostics' }).click();
    await expect(page.getByText('Current buttons: 1')).toBeVisible();
  });

  test('persists audio settings across reloads', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('button', { name: 'Audio settings' }).click();
    await page.getByRole('checkbox', { name: 'Mute all audio' }).check();
    await page.reload();
    await page.getByRole('button', { name: 'Audio settings' }).click();
    await expect(page.getByRole('checkbox', { name: 'Mute all audio' })).toBeChecked();
  });

  test('fits a landscape mobile viewport without horizontal scrolling', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#game canvas')).toBeVisible();
    const metrics = await page.evaluate(() => ({
      viewportWidth: document.documentElement.clientWidth,
      viewportHeight: document.documentElement.clientHeight,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      canvas: document.querySelector('#game canvas')?.getBoundingClientRect(),
    }));

    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.viewportHeight + 1);
    expect(metrics.canvas?.width).toBeGreaterThan(0);
    expect(metrics.canvas?.height).toBeGreaterThan(0);
  });

  test('keeps running when browser policy blocks gamepad access', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => {
          throw new DOMException('blocked', 'SecurityError');
        },
      });
    });
    await page.goto('./');
    await expect(page.locator('#game canvas')).toBeVisible();
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('moves with a simulated gamepad stick', async ({ page }) => {
    test.skip(Boolean(process.env.E2E_PRODUCTION), 'Uses the development state hook.');
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [{ axes: [0.8, 0], buttons: [], connected: true }],
      });
    });
    await page.goto('./');
    await page.bringToFront();
    await expect
      .poll(() => page.evaluate(() => window.__AI_GAME_STATE__?.()?.x ?? 0))
      .toBeGreaterThan(500);
  });

  test('moves the sandbox player with normal keyboard input', async ({ page }) => {
    test.skip(
      Boolean(process.env.E2E_PRODUCTION),
      'Development-only testing hook is absent from production.',
    );
    await page.goto('./');
    await expect(page.locator('#game canvas')).toBeVisible();
    const before = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(before).toBeTruthy();
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(150);
    await page.keyboard.up('ArrowRight');
    const after = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(after?.x).toBeGreaterThan(before?.x ?? 0);
  });
});

test.describe('production PWA', () => {
  test.skip(!process.env.E2E_PRODUCTION, 'Set E2E_PRODUCTION=1 with a production preview server.');

  test('publishes a manifest and registers a service worker', async ({ page, context }) => {
    const response = await page.goto('./');
    expect(response?.ok()).toBeTruthy();
    await expect(page.locator('#game canvas')).toBeVisible();

    expect(await page.evaluate(() => '__AI_GAME_STATE__' in window)).toBe(false);
    const manifest = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(manifest).toBeTruthy();
    const manifestResponse = await page.request.get(new URL(manifest!, page.url()).toString());
    expect(manifestResponse.ok()).toBeTruthy();
    const manifestJson = await manifestResponse.json();
    expect(manifestJson.display).toBe('standalone');
    expect(manifestJson.start_url).toBeTruthy();
    expect(manifestJson.scope).toBeTruthy();

    await expect
      .poll(() => context.serviceWorkers().length, { timeout: 10_000 })
      .toBeGreaterThan(0);
    await page.evaluate(() => navigator.serviceWorker.ready);
    // The first page may be outside the worker's control until an online reload.
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
      .toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('#game canvas')).toBeVisible();
  });
});
