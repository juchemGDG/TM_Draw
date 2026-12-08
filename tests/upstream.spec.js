// Neuerungen aus upstream (KN-RBG) 2.1.7–2.1.18 in der PAP-Oberfläche
const { test, expect } = require('@playwright/test');
const { open, place } = require('./helpers');

test('Bezeichnung „Linienlast“ in der Symbolleiste', async ({ page }) => {
  await open(page);
  await expect(page.locator('#palette .palette-items button:has-text("Linienlast")')).toHaveCount(1);
  await expect(page.locator('#palette')).not.toContainText('Streckenlast');
});

test('Maßstabsgetreuer SVG-Export mit Rastergröße in mm', async ({ page }) => {
  const { errors } = await open(page);
  await place(page, 'Balken', 700, 400);
  await page.click('#exportOpen');
  await expect(page.locator('#exportGridMMRow')).toBeHidden();
  await page.check('#exportExactGrid');
  await expect(page.locator('#exportGridMMRow')).toBeVisible();
  await expect(page.locator('#exportSize')).toContainText('cm');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportDo')]);
  const svg = require('fs').readFileSync(await download.path(), 'utf8');
  expect(svg).toMatch(/<svg[^>]*width="[\d.]+cm"/);
  expect(errors).toEqual([]);
});

test('Objektfarbe im Eigenschaftenfeld', async ({ page }) => {
  const { errors } = await open(page);
  await place(page, 'Balken', 700, 400);
  await page.click('#properties summary:has-text("Darstellung")');
  // warten, bis editor.js die offene Gruppe vermerkt hat (toggle-Ereignis)
  await page.waitForFunction(() => propertyOpen.get('beam:Darstellung') === true);
  const farbe = page.locator('#properties label:has-text("Objektfarbe") input[type="color"]');
  await farbe.fill('#2563eb');
  expect(await page.evaluate(() => elements[0].objectColor)).toBe('#2563eb');
  // Eigenschaftenfeld wird neu aufgebaut, die Gruppe bleibt offen
  await expect(page.locator('#properties details:has(summary:has-text("Darstellung"))')).toHaveJSProperty('open', true);
  await page.click('#properties button:has-text("Standardfarbe wiederherstellen")');
  expect(await page.evaluate(() => elements[0].objectColor)).toBeUndefined();
  expect(errors).toEqual([]);
});
