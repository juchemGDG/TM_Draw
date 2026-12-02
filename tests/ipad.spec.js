// iPad: Bedienung per Touch (Chromium mit Touch-Ereignissen in iPad-Maßen)
const { test, expect } = require('@playwright/test');
const { open, count } = require('./helpers');

// Touch-Ereignisse mit mehreren Fingern über das Chrome-DevTools-Protokoll
async function touch(page) {
  const cdp = await page.context().newCDPSession(page);
  return (type, points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(([x, y], id) => ({ x, y, id })),
  });
}

const view = page => page.evaluate(() => {
  const v = canvas.viewBox.baseVal;
  return { x: v.x, y: v.y, zoom: +document.getElementById('zoom').value };
});

async function pinch(T, from, to, steps = 5) {
  await T('touchStart', [from[0]]);
  await T('touchStart', from);
  for (let i = 1; i <= steps; i++) {
    const f = i / steps;
    await T('touchMove', from.map(([x, y], k) => [x + (to[k][0] - x) * f, y + (to[k][1] - y) * f]));
  }
  await T('touchEnd', []);
}

test('mit zwei Fingern verschieben und zoomen', async ({ page }) => {
  const { errors } = await open(page);
  const T = await touch(page);
  const a = await view(page);
  await pinch(T, [[400, 300], [500, 300]], [[500, 350], [600, 350]]);       // verschieben
  const b = await view(page);
  expect(b.x).toBeLessThan(a.x);
  expect(b.y).toBeLessThan(a.y);
  expect(Math.abs(b.zoom - a.zoom)).toBeLessThanOrEqual(1);
  await pinch(T, [[450, 350], [550, 350]], [[350, 350], [650, 350]]);       // auseinander = vergrößern
  expect((await view(page)).zoom).toBeGreaterThan(b.zoom * 1.5);
  expect(errors).toEqual([]);
});

test('Geste platziert kein Symbol, Werkzeug bleibt aktiv', async ({ page }) => {
  await open(page);
  const T = await touch(page);
  await page.click('#palette .palette-items button:has-text("Festlager")');
  await pinch(T, [[600, 300], [700, 300]], [[570, 300], [730, 300]], 3);
  expect(await count(page)).toBe(0);
  expect(await page.evaluate(() => placing)).toBe('fixed');
  await T('touchStart', [[600, 300]]);
  await T('touchEnd', []);
  expect(await count(page)).toBe(1);
});

test('Zoom-Knöpfe', async ({ page }) => {
  await open(page);
  const z0 = (await view(page)).zoom;
  await page.click('#zoomIn');
  expect((await view(page)).zoom).toBeGreaterThan(z0);
  await page.click('#zoomOut');
  await page.click('#zoomOut');
  expect((await view(page)).zoom).toBeLessThan(z0);
});

test('Symbol mit dem Finger aus der Leiste ziehen', async ({ page }) => {
  await open(page);
  const T = await touch(page);
  const box = await page.locator('#palette .palette-items button:has-text("Festlager")').boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  // waagerecht ziehen → platzieren
  await T('touchStart', [[x, y]]);
  for (let i = 1; i <= 12; i++) await T('touchMove', [[x + i * 50, y + i * 5]]);
  await expect(page.locator('.palette-ghost')).toHaveCount(1);
  await T('touchEnd', []);
  await expect.poll(() => count(page)).toBe(1);
  expect(await page.evaluate(() => placing)).toBeNull();
  // senkrecht wischen → nur scrollen
  await T('touchStart', [[x, y]]);
  for (let i = 1; i <= 6; i++) await T('touchMove', [[x + 2, y - i * 30]]);
  await T('touchEnd', []);
  await page.waitForTimeout(1200);
  expect(await count(page)).toBe(1);
  // antippen aktiviert weiterhin das Werkzeug
  const box2 = await page.locator('#palette .palette-items button:has-text("Loslager")').boundingBox();
  await page.touchscreen.tap(box2.x + box2.width / 2, box2.y + box2.height / 2);
  await expect.poll(() => page.evaluate(() => placing)).toBe('roller');
});
