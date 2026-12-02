// Grundfunktionen: Platzieren, Freischnitt, Rückgängig, Seiten, Export, Löschen, Hilfe
const { test, expect } = require('@playwright/test');
const { open, place, deselect, count, types } = require('./helpers');

test('Oberfläche im PAP-Stil lädt ohne Fehler', async ({ page }) => {
  const { errors } = await open(page);
  await expect(page.locator('#sidebar-title')).toHaveText('TM-Draw');
  await expect(page.locator('#sidebar-subtitle')).toContainText('Version');
  await expect(page.locator('#palette .palette-items button')).toHaveCount(23);
  await expect(page.locator('#footer')).toContainText('MIT-Lizenz');
  expect(errors).toEqual([]);
});

test('Symbole platzieren, Gesamtsystem freischneiden, Rückgängig', async ({ page }) => {
  const { errors } = await open(page);
  await place(page, 'Balken', 700, 400);
  await place(page, 'Festlager', 650, 430);
  await place(page, 'Einzelkraft', 760, 340);
  expect(await count(page)).toBe(3);

  await page.click('summary.btn-accent');
  await page.click('#freeBodyOpen');
  await expect(page.locator('#freeBodyDialog')).toBeVisible();
  await page.click('#freeBodyCreate');
  expect(await count(page)).toBeGreaterThan(3);
  expect(await types(page)).toContain('force');

  await page.click('#undo');
  expect(await count(page)).toBe(3);
  await expect(page.locator('#status')).not.toContainText('Version');
  expect(errors).toEqual([]);
});

test('Zeichnungsseiten anlegen und wechseln', async ({ page }) => {
  await open(page);
  await page.click('#pageNew');
  await expect(page.locator('#pageTabs button')).toHaveCount(2);
  await place(page, 'Balken', 700, 400);
  await page.locator('#pageTabs button').first().click();
  expect(await count(page)).toBe(0);
});

test('SVG-Export ohne Fangpunkte', async ({ page }) => {
  await open(page);
  await place(page, 'Balken', 700, 400);   // ausgewählt → Fangpunkte sichtbar
  await page.click('#exportOpen');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportDo')]);
  expect(download.suggestedFilename()).toMatch(/\.svg$/);
  const svg = require('fs').readFileSync(await download.path(), 'utf8');
  expect(svg).not.toContain('#dbeafe');
});

test('Löschen mit Entf und ⌫, nicht beim Tippen', async ({ page }) => {
  await open(page);
  await place(page, 'Balken', 700, 400);
  await place(page, 'Balken', 700, 250);
  expect(await count(page)).toBe(2);
  await page.locator('#properties input:visible').first().fill('5');
  await page.keyboard.press('Backspace');
  expect(await count(page)).toBe(2);
  await page.mouse.click(700, 250);
  await page.keyboard.press('Backspace');
  expect(await count(page)).toBe(1);
  await page.mouse.click(700, 400);
  await page.keyboard.press('Delete');
  expect(await count(page)).toBe(0);
});

test('Hilfe öffnen und schließen', async ({ page }) => {
  await open(page);
  await page.click('#btn-help-side');
  await expect(page.locator('#helpDialog')).toBeVisible();
  await expect(page.locator('#help-body h3').first()).toBeVisible();
  await page.click('#helpClose');
  await expect(page.locator('#helpDialog')).toBeHidden();
});

test('Schmaler Bildschirm: Seitenleisten als Overlay, Menü hinter ⋮', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await open(page);
  await expect(page.locator('#leftPanel')).toBeHidden();
  await expect(page.locator('#menubar')).toBeHidden();
  await page.click('#menu-toggle');
  await expect(page.locator('#menubar')).toBeVisible();
  await page.click('#menu-overlay');
  await page.click('#toggleLeft');
  await expect(page.locator('#leftPanel')).toBeVisible();
  await page.click('#palette .palette-items button:has-text("Balken")');
  await expect(page.locator('#leftPanel')).toBeHidden();   // Symbolwahl schließt die Leiste
  await page.mouse.click(380, 500);
  expect(await count(page)).toBe(1);
  await deselect(page);
});
