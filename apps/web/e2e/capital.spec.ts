import { test, expect } from '@playwright/test';

test('Capital boots with canvas, HUD and no runtime page errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.locator('.brand')).toBeVisible();
  await expect(page.getByText('Aetheria Capital · Plaza')).toBeVisible();
  expect(errors).toEqual([]);
});

test('interaction opens and closes NPC dialogue', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard interaction test; touch is covered by separate test');
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  // Spawn (21,19) is already within 115px of Mira (20,18); avoid timing-dependent movement.
  await expect(page.getByText('Aetheria Capital · Plaza')).toBeVisible();
  await page.keyboard.down('e');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.up('e');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue/ })).toBeVisible();
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('mobile joystick and TALK are present', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile touch-only test');
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByLabel('Movement joystick')).toBeVisible();
  await expect(page.getByRole('button', { name: 'TALK' })).toBeVisible();
});

test('joystick drag moves knob and release returns it to neutral', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile control regression');
  await page.goto('/');
  const pad = page.getByLabel('Movement joystick');
  await expect(pad).toBeVisible();
  const bounds = await pad.boundingBox();
  expect(bounds).not.toBeNull();
  const x = bounds!.x + bounds!.width / 2;
  const y = bounds!.y + bounds!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 25, y, { steps: 4 });
  await expect(page.locator('.joystick-knob')).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await page.mouse.up();
  await expect(page.locator('.joystick-knob')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});

test('joystick resets when browser loses focus', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile control regression');
  await page.goto('/');
  const pad = page.getByLabel('Movement joystick');
  const bounds = await pad.boundingBox();
  expect(bounds).not.toBeNull();
  const x = bounds!.x + bounds!.width / 2;
  const y = bounds!.y + bounds!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 25, y, { steps: 4 });
  await expect(page.locator('.joystick-knob')).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('.joystick-knob')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await page.mouse.up();
});

test('mobile TALK opens and closes nearby NPC dialogue', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile touch interaction regression');
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByText('Aetheria Capital · Plaza')).toBeVisible();
  await page.getByRole('button', { name: 'TALK' }).tap();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Mira the Merchant');
  await page.getByRole('button', { name: /Continue/ }).tap();
  await expect(dialog).toHaveCount(0);
});

test('mobile portrait and landscape keep controls within viewport without page scrolling', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile viewport regression');
  for (const viewport of [{ width: 393, height: 852 }, { width: 852, height: 393 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible();
    const result = await page.evaluate(() => {
      const controls = [document.querySelector('.joystick'), document.querySelector('.interact')];
      const rects = controls.map(element => element?.getBoundingClientRect());
      return {
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        controlsInside: rects.every(rect => !!rect && rect.left >= 0 && rect.top >= 0 && rect.right <= window.innerWidth && rect.bottom <= window.innerHeight)
      };
    });
    expect(result.controlsInside).toBe(true);
    expect(result.scrollWidth).toBeLessThanOrEqual(result.viewportWidth);
    expect(result.scrollHeight).toBeLessThanOrEqual(result.viewportHeight);
  }
});

test('mobile joystick returns to neutral on orientation resize while held', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile orientation stability regression');
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');
  const pad = page.getByLabel('Movement joystick');
  await expect(pad).toBeVisible();
  const bounds = await pad.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds!.x + bounds!.width / 2 + 30, bounds!.y + bounds!.height / 2, { steps: 3 });
  const knob = page.locator('.joystick-knob');
  await expect(knob).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await page.setViewportSize({ width: 852, height: 393 });
  await expect(knob).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await page.mouse.up();
});

test('mobile pointer cancellation clears joystick movement', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile pointer cancellation regression');
  await page.goto('/');
  const pad = page.getByLabel('Movement joystick');
  await expect(pad).toBeVisible();
  const bounds = await pad.boundingBox();
  expect(bounds).not.toBeNull();
  const x = bounds!.x + bounds!.width / 2;
  const y = bounds!.y + bounds!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 30, y, { steps: 3 });
  const knob = page.locator('.joystick-knob');
  await expect(knob).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await pad.evaluate(element => element.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 })));
  await page.mouse.up();
  await expect(knob).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});

test('mobile repeated rotation preserves a single canvas and usable controls', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile repeated orientation regression');
  await page.goto('/');
  for (const viewport of [
    { width: 393, height: 852 },
    { width: 852, height: 393 },
    { width: 393, height: 852 },
    { width: 852, height: 393 }
  ]) {
    await page.setViewportSize(viewport);
    await expect(page.locator('canvas')).toHaveCount(1);
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.getByLabel('Movement joystick')).toBeVisible();
    await expect(page.getByRole('button', { name: 'TALK' })).toBeVisible();
    const geometry = await page.evaluate(() => {
      const controls = [document.querySelector('.joystick'), document.querySelector('.interact')];
      return controls.every(element => {
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
      });
    });
    expect(geometry).toBe(true);
    await expect(page.locator('.joystick-knob')).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  }
});

test('mobile HUD and dialogue remain inside small portrait and landscape viewports', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile safe-area layout regression');
  for (const viewport of [{ width: 375, height: 667 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('canvas')).toBeVisible();
    const hud = page.locator('.hud');
    await expect(hud).toBeVisible();
    const hudInside = await hud.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
    });
    expect(hudInside).toBe(true);
    await page.getByRole('button', { name: 'TALK' }).tap();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const button = page.getByRole('button', { name: /Continue/ });
    await expect(button).toBeVisible();
    const buttonInside = await button.evaluate(element => {
      const rect = element.getBoundingClientRect();
      return rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
    });
    expect(buttonInside).toBe(true);
    await button.tap();
    await expect(dialog).toHaveCount(0);
  }
});
