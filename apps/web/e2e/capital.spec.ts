import { test, expect } from '@playwright/test';

test('Capital boots with canvas, HUD and no runtime page errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await expect(page.getByText('AETHERIA')).toBeVisible();
  await expect(page.getByText('Aetheria Capital · Plaza')).toBeVisible();
  expect(errors).toEqual([]);
});

test('interaction opens and closes NPC dialogue', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard interaction test; touch is covered by separate test');
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  // Initial spawn: (21,19) tiles. Mira is (20,18); move north ~2 seconds.
  await page.keyboard.down('w');
  await page.waitForTimeout(600);
  await page.keyboard.up('w');
  await page.keyboard.press('e');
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
