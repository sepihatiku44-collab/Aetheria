import { test, expect, type Page } from '@playwright/test';

// Headless CI renders WebGL in software, so allow for slow frames.
test.describe.configure({ timeout: 90000 });

async function openTown(page: Page, query = '') {
  await page.goto(`/?town=3d${query}`);
  await expect(page.locator('.town3d')).toHaveAttribute('data-state', 'ready', { timeout: 60000 });
}
const coordinate = (page: Page, axis: 'x' | 'y') => async () => Number(await page.locator('.town3d').getAttribute(`data-${axis}`));

test('3D town loads with one canvas and no runtime errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await openTown(page, '&stats=1');
  await expect(page.locator('canvas')).toHaveCount(1);
  await expect(page.getByText('Aetheria Capital · Plaza')).toBeVisible();
  await expect(page.locator('.town3d-stats')).toContainText('draw calls', { timeout: 30000 });
  expect(Number(await page.locator('.town3d').getAttribute('data-draw-calls'))).toBeLessThan(65); // about 80 without instancing
  expect(errors).toEqual([]);
});

test('the default route stays the 2D prototype and never downloads the model', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await expect(page.getByText('P1 · CAPITAL PROTOTYPE')).toBeAttached();
  await page.waitForLoadState('networkidle');
  expect(requested.filter((url) => url.endsWith('.glb'))).toEqual([]);
});

test('a missing model shows an error with a way back', async ({ page }) => {
  await page.route('**/models/capital-town.glb', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/?town=3d');
  await expect(page.getByRole('alert')).toContainText('could not be downloaded', { timeout: 30000 });
  await expect(page.getByRole('link', { name: 'Play the 2D town' })).toBeVisible();
});

test('keyboard talks to Mira, movement pauses during dialogue, and the fountain is solid', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard test; touch is covered separately');
  await openTown(page);
  await page.keyboard.press('e');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Mira the Merchant');
  await page.keyboard.down('w');
  await page.waitForTimeout(500);
  await page.keyboard.up('w');
  expect(await page.locator('.town3d').getAttribute('data-y')).toBeNull(); // never moved
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(dialog).toHaveCount(0);

  // W + D walks due north from spawn, straight into the fountain (radius 3.3).
  await page.keyboard.down('w');
  await page.keyboard.down('d');
  await expect.poll(coordinate(page, 'y'), { timeout: 30000 }).toBeGreaterThan(-3.8);
  await page.waitForTimeout(1500);
  await page.keyboard.up('w');
  await page.keyboard.up('d');
  const x = await coordinate(page, 'x')(), y = await coordinate(page, 'y')();
  expect(Math.hypot(x, y)).toBeGreaterThanOrEqual(3.6);
});

test('mobile joystick walks and TALK opens dialogue', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touch test');
  await openTown(page);
  await page.getByRole('button', { name: 'TALK' }).tap();
  await expect(page.getByRole('dialog')).toContainText('Mira the Merchant');
  await page.getByRole('button', { name: /Continue/ }).tap();
  const bounds = (await page.getByLabel('Movement joystick').boundingBox())!;
  const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y, { steps: 4 });
  await expect.poll(coordinate(page, 'x'), { timeout: 30000 }).toBeLessThan(-0.5);
  await page.mouse.up();
});

test('mobile 3D view fits portrait and landscape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Viewport test');
  await openTown(page);
  for (const viewport of [{ width: 375, height: 667 }, { width: 667, height: 375 }]) {
    await page.setViewportSize(viewport);
    await expect.poll(() => page.locator('canvas').evaluate((c) => c.clientWidth)).toBe(viewport.width);
    const fits = await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight &&
      ['.joystick', '.interact', '.hud'].every((s) => {
        const r = document.querySelector(s)!.getBoundingClientRect();
        return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
      }));
    expect(fits).toBe(true);
  }
});

test('a lost graphics context is reported and recovered from', async ({ page }) => {
  await openTown(page);
  await page.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
    const extension = canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!;
    (window as unknown as { restore: () => void }).restore = () => extension.restoreContext();
    extension.loseContext();
  });
  await expect(page.getByRole('alert')).toContainText('graphics context was lost');
  await page.evaluate(() => (window as unknown as { restore: () => void }).restore());
  await expect(page.locator('.town3d')).toHaveAttribute('data-state', 'ready');
  await expect(page.getByRole('alert')).toHaveCount(0);
});
