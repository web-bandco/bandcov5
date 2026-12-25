import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** The theme cross-fade (SiteHeader) and the shop button's hover colours (SiteCta). */
const isDark = (page: Page) => page.evaluate(() => document.documentElement.classList.contains('dark'));
const isSwitching = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains('theme-switching'));

test.describe('theme switch', () => {
  test('cross-fades the page as one picture and keeps the choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/about');
    await page.evaluate(() => {
      const original = document.startViewTransition.bind(document);
      const calls: string[][] = [];
      Object.assign(window, { calls });
      document.startViewTransition = ((update: () => void) => {
        const transition = original(update);
        void transition.ready.then(() => {
          calls.push(
            document.getAnimations().map((a) => {
              const effect = a.effect as KeyframeEffect;
              return a instanceof CSSTransition
                ? `transition ${a.transitionProperty}`
                : `${effect.pseudoElement} ${effect.getTiming().duration}`;
            })
          );
        });
        return transition;
      }) as typeof document.startViewTransition;
    });

    await page.locator('#theme-toggle').click();
    await expect.poll(() => isDark(page)).toBe(true);
    await expect.poll(() => isSwitching(page)).toBe(false);

    const calls = await page.evaluate(() => (window as unknown as { calls: string[][] }).calls);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain('::view-transition-old(root) 300');
    expect(calls[0]).toContain('::view-transition-new(root) 300');
    expect(calls[0].filter((a) => /^transition .*(color|shadow)/.test(a))).toEqual([]);

    await page.reload();
    expect(await isDark(page)).toBe(true);
  });

  test('every quick press counts', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/about');
    const box = (await page.locator('#theme-toggle').boundingBox())!;
    for (let i = 0; i < 3; i++) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(80);
    }
    await expect.poll(() => isSwitching(page)).toBe(false);
    expect(await isDark(page)).toBe(true);
  });

  test('changes at once with reduced motion, and works from the keyboard', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/about');
    await page.locator('#theme-toggle').focus();
    await page.keyboard.press('Enter');
    expect(await isDark(page)).toBe(true);
    expect(await isSwitching(page)).toBe(false);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`shop button takes the shop colours on hover and focus in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/about');
    const button = page.locator('.shop-cta');
    const look = () =>
      button.evaluate((el) => ({
        gradient: getComputedStyle(el, '::before').opacity,
        text: getComputedStyle(el).color,
      }));
    await button.scrollIntoViewIfNeeded();
    expect((await look()).gradient).toBe('0');

    await button.hover();
    await expect.poll(look).toEqual({ gradient: '1', text: 'rgb(255, 255, 255)' });
    const { violations } = await new AxeBuilder({ page }).include('.shop-cta').analyze();
    expect(violations).toEqual([]);

    await page.mouse.move(0, 0);
    await expect.poll(async () => (await look()).gradient).toBe('0');
    await page.locator('#cta a').last().focus();
    await page.keyboard.press('Shift+Tab');
    await expect(button).toBeFocused();
    await expect.poll(async () => (await look()).gradient).toBe('1');
  });
}
