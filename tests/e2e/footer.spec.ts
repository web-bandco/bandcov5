import { expect, test } from '@playwright/test';

/** The footer year stays right after New Year, without a new build. */
const built = new Date().getFullYear();

for (const [name, date, expected] of [
  ['moves on after New Year', `${built + 1}-01-01T12:00:00Z`, built + 1],
  ['ignores a clock that is behind', '2020-06-01T12:00:00Z', built],
] as const) {
  test(`footer year ${name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(date));
    await page.goto('/about');
    await expect(page.locator('[data-year]')).toHaveText(String(expected));
  });
}
