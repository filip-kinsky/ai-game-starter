import { expect, test } from '@playwright/test';

test.describe('starter shell', () => {
  test('loads the playable shell and responds to keyboard input', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedRequests: string[] = [];
    page.on('requestfailed', (request) =>
      failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`),
    );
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
    expect(failedRequests, failedRequests.join('\n')).toEqual([]);
  });

  test('opens and closes accessible controller diagnostics', async ({ page }) => {
    await page.goto('./');
    const toggle = page.getByRole('button', { name: 'Controller diagnostics' });
    await toggle.click();
    await expect(page.getByRole('heading', { name: 'Controller diagnostics' })).toBeVisible();
    await toggle.click();
    await expect(page.getByRole('heading', { name: 'Controller diagnostics' })).toBeHidden();
  });

  test('shows graceful PWA installation guidance', async ({ page }) => {
    await page.goto('./');
    const install = page.locator('#pwa-install');
    await expect(install).toBeVisible();
    await expect(install.getByRole('status')).toBeHidden();
    const installButton = install.getByRole('button', { name: 'Install game' });
    const beforeButton = await installButton.boundingBox();
    await installButton.click();
    await expect(install.getByRole('status')).toContainText(
      /Install|browser prompt is unavailable/,
    );
    const afterButton = await installButton.boundingBox();
    expect(afterButton?.y).toBe(beforeButton?.y);
    const diagnostics = await page.locator('#diagnostics-toggle').boundingBox();
    expect(afterButton && diagnostics).toBeTruthy();
    expect(
      afterButton!.x + afterButton!.width <= diagnostics!.x ||
        diagnostics!.x + diagnostics!.width <= afterButton!.x ||
        afterButton!.y + afterButton!.height <= diagnostics!.y ||
        diagnostics!.y + diagnostics!.height <= afterButton!.y,
    ).toBe(true);
    await installButton.click();
    await expect(install.getByRole('status')).toBeHidden();
  });

  test('runs the sandbox session through accessible start, pause, and restart controls', async ({
    page,
  }) => {
    await page.goto('./');
    const menu = page.locator('#game-menu');
    await expect(menu.getByRole('menuitem', { name: 'Start' })).toBeVisible();
    await menu.getByRole('menuitem', { name: 'Start' }).click();
    await expect(menu).toContainText('State: playing');
    await expect(menu).toHaveClass(/is-playing/);
    const menuRect = await menu.boundingBox();
    const viewport = page.viewportSize();
    expect(menuRect?.width ?? 999).toBeLessThan(160);
    expect((menuRect?.x ?? 0) + (menuRect?.width ?? 0)).toBeGreaterThan(
      (viewport?.width ?? 0) - 24,
    );
    await page.keyboard.press('KeyP');
    await expect(menu).toContainText('State: paused');
    const pausedPosition = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(150);
    await page.keyboard.up('ArrowRight');
    const stillPausedPosition = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(stillPausedPosition).toEqual(pausedPosition);
    await page.keyboard.press('KeyP');
    await expect(menu).toContainText('State: playing');
    await menu.getByRole('menuitem', { name: 'Pause' }).click();
    await expect(menu).toContainText('State: paused');
    await menu.getByRole('menuitem', { name: 'Restart' }).click();
    await expect(menu).toContainText('State: playing');
  });

  test('does not start the title session when Escape is pressed', async ({ page }) => {
    await page.goto('./');
    const menu = page.locator('#game-menu');
    await expect(menu).toContainText('State: title');
    await page.keyboard.press('Escape');
    await expect(menu).toContainText('State: title');
    await menu.getByRole('menuitem', { name: 'Start' }).click();
    await expect(menu).toContainText('State: playing');
  });

  test('gamepad confirm does not pause gameplay after restarting', async ({ page }) => {
    await page.addInitScript(() => {
      const pressed = new Set<number>();
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            id: 'Restart Focus Pad',
            index: 0,
            connected: true,
            mapping: 'standard',
            axes: [0, 0],
            buttons: Array.from({ length: 16 }, (_, index) => ({
              pressed: pressed.has(index),
              value: pressed.has(index) ? 1 : 0,
            })),
          },
        ],
      });
      Object.defineProperty(window, '__setRestartFocusButton', {
        value: (button: number, value: boolean) =>
          value ? pressed.add(button) : pressed.delete(button),
      });
    });
    await page.goto('./');
    const menu = page.locator('#game-menu');
    await menu.getByRole('menuitem', { name: 'Start' }).click();
    await expect(menu).toContainText('State: playing');
    await menu.getByRole('menuitem', { name: 'Pause' }).click();
    await expect(menu).toContainText('State: paused');

    const setButton = (button: number, value: boolean) =>
      page.evaluate(
        ({ button: index, value: next }) => {
          (
            window as typeof window & {
              __setRestartFocusButton: (button: number, value: boolean) => void;
            }
          ).__setRestartFocusButton(index, next);
        },
        { button, value },
      );

    await setButton(13, true);
    await page.waitForTimeout(150);
    await setButton(13, false);
    await setButton(0, true);
    await page.waitForTimeout(150);
    await setButton(0, false);
    await expect(menu).toContainText('State: playing');
    await page.waitForTimeout(200);

    await setButton(0, true);
    await page.waitForTimeout(200);
    await setButton(0, false);
    await expect(menu).toContainText('State: playing');
    await setButton(9, true);
    await page.waitForTimeout(150);
    await setButton(9, false);
    await expect(menu).toContainText('State: paused');
  });

  test('resets the player on restart but preserves position on resume', async ({ page }) => {
    test.skip(Boolean(process.env.E2E_PRODUCTION), 'Uses the development state hook.');
    await page.goto('./');
    const menu = page.locator('#game-menu');
    await menu.getByRole('menuitem', { name: 'Start' }).click();
    await expect(menu).toContainText('State: playing');

    const initial = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(150);
    await page.keyboard.up('ArrowRight');
    const moved = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(moved?.x).toBeGreaterThan(initial?.x ?? 0);

    await menu.getByRole('menuitem', { name: 'Pause' }).click();
    await expect(menu).toContainText('State: paused');
    const paused = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    await menu.getByRole('menuitem', { name: 'Resume' }).click();
    await expect(menu).toContainText('State: playing');
    const resumed = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(resumed).toEqual(paused);

    await menu.getByRole('menuitem', { name: 'Pause' }).click();
    await expect(menu).toContainText('State: paused');
    await menu.getByRole('menuitem', { name: 'Restart' }).click();
    await expect(menu).toContainText('State: playing');
    const restarted = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(restarted?.x).toBeCloseTo(initial?.x ?? 0, 0);
    expect(restarted?.y).toBeCloseTo(initial?.y ?? 0, 0);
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
    await page.getByRole('button', { name: 'Map selected action' }).click({ force: true });
    await page.evaluate(() =>
      (
        window as typeof window & { __setSimulatedButton: (value: boolean) => void }
      ).__setSimulatedButton(true),
    );
    await expect(page.getByText('Current buttons: 1')).toBeVisible({ timeout: 2_000 });
    await page.reload();
    await page.getByRole('button', { name: 'Controller diagnostics' }).click();
    await expect(page.getByText('Current buttons: 1')).toBeVisible();
  });

  test('uses remapped down binding to navigate the paused menu', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name === 'mobile-chrome',
      'Mobile emulation does not expose a focused document for Gamepad polling.',
    );
    await page.addInitScript(() => {
      const pressed = new Set<number>();
      Object.defineProperty(window, '__setRemappedMenuButton', {
        value: (button: number, value: boolean) =>
          value ? pressed.add(button) : pressed.delete(button),
      });
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            id: 'Remapped Menu Pad',
            index: 0,
            connected: true,
            mapping: 'standard',
            axes: [0, 0],
            buttons: Array.from({ length: 16 }, (_, index) => ({
              pressed: pressed.has(index),
              value: pressed.has(index) ? 1 : 0,
            })),
          },
        ],
      });
    });
    await page.goto('./');
    await page.bringToFront();
    await page.getByRole('button', { name: 'Controller diagnostics' }).click();
    await page.getByLabel('Action to map').selectOption('down');
    await page.getByRole('button', { name: 'Map selected action' }).click({ force: true });
    await page.evaluate(() =>
      (
        window as typeof window & {
          __setRemappedMenuButton: (button: number, value: boolean) => void;
        }
      ).__setRemappedMenuButton(2, true),
    );
    await expect(page.getByText('Current buttons: 2')).toBeVisible({ timeout: 2_000 });
    await page.evaluate(() =>
      (
        window as typeof window & {
          __setRemappedMenuButton: (button: number, value: boolean) => void;
        }
      ).__setRemappedMenuButton(2, false),
    );
    await page.getByRole('button', { name: 'Controller diagnostics' }).click({ force: true });

    const menu = page.locator('#game-menu');
    await menu.getByRole('menuitem', { name: 'Start' }).click();
    await menu.getByRole('menuitem', { name: 'Pause' }).click();
    await expect(menu).toContainText('State: paused');
    await page.evaluate(() =>
      (
        window as typeof window & {
          __setRemappedMenuButton: (button: number, value: boolean) => void;
        }
      ).__setRemappedMenuButton(2, false),
    );
    await page.evaluate(() =>
      (
        window as typeof window & {
          __setRemappedMenuButton: (button: number, value: boolean) => void;
        }
      ).__setRemappedMenuButton(2, true),
    );
    await expect(menu.getByRole('menuitem', { name: 'Restart' })).toHaveAttribute('tabindex', '0');
  });

  test('uses gamepad confirm and D-pad navigation for paused menu actions', async ({ page }) => {
    await page.addInitScript(() => {
      const pressed = new Set<number>();
      Object.defineProperty(window, '__setMenuPadButton', {
        value: (button: number, value: boolean) =>
          value ? pressed.add(button) : pressed.delete(button),
      });
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            id: 'Menu Pad',
            index: 0,
            connected: true,
            mapping: 'standard',
            axes: [0, 0],
            buttons: Array.from({ length: 16 }, (_, index) => ({
              pressed: pressed.has(index),
              value: pressed.has(index) ? 1 : 0,
            })),
          },
        ],
      });
    });
    await page.goto('./');
    const setButton = (button: number, value: boolean) =>
      page.evaluate(
        ({ button: index, value: next }) => {
          (
            window as typeof window & {
              __setMenuPadButton: (button: number, value: boolean) => void;
            }
          ).__setMenuPadButton(index, next);
        },
        { button, value },
      );
    const menu = page.locator('#game-menu');
    await menu.getByRole('menuitem', { name: 'Start' }).click();
    await expect(menu).toContainText('State: playing');
    await setButton(9, true);
    await page.waitForTimeout(150);
    await setButton(9, false);
    await expect(menu).toContainText('State: paused');
    await setButton(13, true);
    await page.waitForTimeout(150);
    await setButton(13, false);
    await setButton(0, true);
    await page.waitForTimeout(150);
    await setButton(0, false);
    await expect(menu).toContainText('State: playing');
    await setButton(9, true);
    await page.waitForTimeout(150);
    await setButton(9, false);
    await setButton(12, true);
    await page.waitForTimeout(150);
    await setButton(12, false);
    await setButton(0, true);
    await page.waitForTimeout(150);
    await setButton(0, false);
    await expect(menu).toContainText('State: playing');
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
    await page.setViewportSize({ width: 840, height: 390 });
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
    const controlsRect = await page.locator('#touch-controls').boundingBox();
    const utilityRects = await Promise.all(
      ['#diagnostics-toggle', '#touch-toggle', '#pwa-install', '#audio-toggle'].map(
        async (selector) => ({
          selector,
          rect: await page.locator(selector).boundingBox(),
        }),
      ),
    );
    const diagnosticsRect = utilityRects[0].rect;
    if (controlsRect) {
      expect(diagnosticsRect).not.toBeNull();
      expect(
        controlsRect.x + controlsRect.width <= diagnosticsRect!.x ||
          diagnosticsRect!.x + diagnosticsRect!.width <= controlsRect.x ||
          controlsRect.y + controlsRect.height <= diagnosticsRect!.y ||
          diagnosticsRect!.y + diagnosticsRect!.height <= controlsRect.y,
      ).toBe(true);
    }
    const visibleUtilities = utilityRects.filter(
      (item): item is { selector: string; rect: NonNullable<typeof item.rect> } =>
        item.rect !== null,
    );
    for (let index = 0; index < visibleUtilities.length; index += 1) {
      for (let next = index + 1; next < visibleUtilities.length; next += 1) {
        const first = visibleUtilities[index].rect;
        const second = visibleUtilities[next].rect;
        expect(
          first.x + first.width <= second.x ||
            second.x + second.width <= first.x ||
            first.y + first.height <= second.y ||
            second.y + second.height <= first.y,
        ).toBe(true);
      }
    }
    const installButton = page.locator('#pwa-install button');
    const beforeInstall = await installButton.boundingBox();
    await installButton.click();
    await expect(page.locator('#pwa-install [role="status"]')).toBeVisible();
    const afterInstall = await installButton.boundingBox();
    expect(afterInstall?.y).toBe(beforeInstall?.y);
    await installButton.click();
    await expect(page.locator('#pwa-install [role="status"]')).toBeHidden();
  });

  test('moves the sandbox with opt-in touch controls on a coarse pointer', async ({ page }) => {
    test.skip(Boolean(process.env.E2E_PRODUCTION), 'Uses the development state hook.');
    await page.goto('./');
    test.skip(
      !(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)),
      'Touch controls are shown for coarse pointers.',
    );
    const controls = page.locator('#touch-controls');
    await expect(controls).toBeVisible();
    const controlsRect = await controls.boundingBox();
    const diagnosticsRect = await page
      .getByRole('button', { name: 'Controller diagnostics' })
      .boundingBox();
    expect(
      controlsRect &&
        diagnosticsRect &&
        (controlsRect.x + controlsRect.width <= diagnosticsRect.x ||
          diagnosticsRect.x + diagnosticsRect.width <= controlsRect.x ||
          controlsRect.y + controlsRect.height <= diagnosticsRect.y ||
          diagnosticsRect.y + diagnosticsRect.height <= controlsRect.y),
    ).toBe(true);
    const touchToggle = page.getByRole('button', { name: 'Hide touch controls' });
    await touchToggle.click();
    await expect(controls).toBeHidden();
    await page.getByRole('button', { name: 'Show touch controls' }).click();
    await expect(controls).toBeVisible();
    await controls
      .locator('[data-action="confirm"]')
      .dispatchEvent('pointerdown', { pointerType: 'touch' });
    await page.waitForTimeout(100);
    await controls
      .locator('[data-action="confirm"]')
      .dispatchEvent('pointerup', { pointerType: 'touch' });
    const before = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    await controls
      .locator('[data-action="right"]')
      .dispatchEvent('pointerdown', { pointerType: 'touch' });
    await page.waitForTimeout(150);
    await controls
      .locator('[data-action="right"]')
      .dispatchEvent('pointerup', { pointerType: 'touch' });
    const after = await page.evaluate(() => window.__AI_GAME_STATE__?.());
    expect(after?.x).toBeGreaterThan(before?.x ?? 0);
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
        value: () => [{ axes: [0.8, 0], buttons: [{ pressed: true, value: 1 }], connected: true }],
      });
    });
    await page.goto('./');
    await page.bringToFront();
    await page.waitForTimeout(100);
    await expect
      .poll(() => page.evaluate(() => window.__AI_GAME_STATE__?.()?.x ?? 0))
      .toBeGreaterThan(480);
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
