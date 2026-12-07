import { test, expect, type Page } from '@playwright/test';

// Every screen must fit the visible viewport on phones and tablets: no sideways
// panning and no vertical scrolling. Heights are Safari's visible area with its
// toolbars showing, not the full screen.
const viewports = [
  { name: 'iPhone SE Safari', width: 375, height: 548 },
  { name: 'iPhone 16e Safari', width: 390, height: 630 },
  { name: 'iPhone 16e home screen', width: 390, height: 844 },
  { name: 'iPhone Pro Max Safari', width: 440, height: 760 },
  { name: 'small Android', width: 360, height: 600 },
  { name: 'iPhone 16e landscape', width: 844, height: 340 },
  { name: 'iPad portrait', width: 768, height: 960 },
  { name: 'iPad landscape', width: 1024, height: 700 },
];

async function overflow(page: Page) {
  return page.evaluate(() => {
    const { innerWidth: w, innerHeight: h } = window;
    const de = document.documentElement;
    const outside = [...document.querySelectorAll<HTMLElement>('body *')]
      .filter(el => el.checkVisibility() && !el.closest('dialog:not([open])'))
      .map(el => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width && r.height && (r.left < -0.5 || r.right > w + 0.5 || r.top < -0.5 || r.bottom > h + 0.5))
      .map(({ el, r }) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${el.className} [${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)}]`);
    return { scrollWidth: de.scrollWidth, scrollHeight: de.scrollHeight, width: w, height: h, outside: outside.slice(0, 5) };
  });
}
// Retries briefly so a frame measured before fonts or a resize settle doesn't
// fail the deploy; overflow that persists still does.
async function expectFits(page: Page, screen: string) {
  await page.evaluate(() => document.fonts.ready);
  await expect(async () => {
    const o = await overflow(page);
    expect(o.outside, `${screen}: elements outside ${o.width}×${o.height}`).toEqual([]);
    expect(o.scrollWidth, `${screen}: page is wider than the screen`).toBeLessThanOrEqual(o.width);
    expect(o.scrollHeight, `${screen}: page is taller than the screen`).toBeLessThanOrEqual(o.height);
  }).toPass({ timeout: 3000 });
}

for (const vp of viewports) {
  test(`every screen fits without scrolling: ${vp.name} ${vp.width}×${vp.height}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto('/');
    await expectFits(page, 'lobby');
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    await expect(page.locator('[data-cell]')).toHaveCount(81);
    await expect(page.locator('#status')).not.toHaveText('Preparing your puzzle…');
    await expectFits(page, 'game');
    // A status line ("Incorrect number") must not push the keypad off screen.
    await page.locator('#status').evaluate(el => { el.textContent = 'Incorrect number'; });
    await expectFits(page, 'game with status');
  });
}
