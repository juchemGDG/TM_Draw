// Tastenkürzel, Fangpunkte und eigene Dialoge
const { test, expect } = require('@playwright/test');
const { open, place, deselect, count, selectedCount, snapDots, tmDialog } = require('./helpers');

// Position des Festlagers ganz links
const leftSupport = page => page.evaluate(() => {
  const f = elements.filter(e => e.type === 'fixed').sort((a, b) => a.x - b.x)[0];
  return { id: f.id, x: Math.round(f.x), y: Math.round(f.y) };
});

test.describe('Tastenkürzel', () => {
  test.beforeEach(async ({ page }) => {
    await open(page);
    await place(page, 'Balken', 700, 400);
    await place(page, 'Einzelkraft', 700, 380);
    await place(page, 'Festlager', 300, 600);
    await deselect(page);
  });

  test('Strg+A, Strg+C/V', async ({ page }) => {
    await page.keyboard.press('Control+a');
    expect(await selectedCount(page)).toBe(3);
    await page.keyboard.press('Control+c');
    await page.keyboard.press('Control+v');
    expect(await count(page)).toBe(6);
    expect(await selectedCount(page)).toBe(3);
  });

  test('Pfeiltasten: Rasterschritt, mit Shift fein, Rückgängig', async ({ page }) => {
    await page.mouse.click(300, 600);
    const a = await leftSupport(page);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    const b = await leftSupport(page);
    expect([b.x - a.x, b.y - a.y]).toEqual([20, 20]);
    await page.keyboard.press('Shift+ArrowLeft');
    expect((await leftSupport(page)).x).toBe(b.x - 1);
    await page.keyboard.press('Control+z');
    expect((await leftSupport(page)).x).toBe(b.x);
  });

  test('Strg+X und Einfügen auf anderer Seite, Strg+D', async ({ page }) => {
    await page.mouse.click(300, 600);
    await page.keyboard.press('Control+x');
    expect(await count(page)).toBe(2);
    await page.click('#pageNew');
    await page.keyboard.press('Control+v');
    expect(await count(page)).toBe(1);
    await page.keyboard.press('Control+d');
    expect(await count(page)).toBe(2);
  });

  test('keine Wirkung beim Tippen im Eingabefeld', async ({ page }) => {
    await page.mouse.click(300, 600);
    await page.locator('#properties input:visible').first().click();
    await page.keyboard.press('Control+a');
    await page.keyboard.press('ArrowLeft');
    expect(await selectedCount(page)).toBe(1);
    expect(await count(page)).toBe(3);
  });
});

test('Fangpunkte nur am ausgewählten Balken und beim Ziehen/Platzieren', async ({ page }) => {
  await open(page);
  await place(page, 'Balken', 700, 400);
  expect(await snapDots(page)).toBe(15);              // ausgewählt
  await deselect(page);
  expect(await snapDots(page)).toBe(0);
  await page.click('#palette .palette-items button:has-text("Einzelkraft")');
  expect(await snapDots(page)).toBe(15);              // Werkzeug aktiv
  await page.keyboard.press('Escape');
  expect(await snapDots(page)).toBe(0);
  await place(page, 'Einzelkraft', 700, 380);
  await deselect(page);
  const box = await page.locator('#scene g[data-id]').nth(1).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 40, box.y + 20, { steps: 5 });
  expect(await snapDots(page)).toBe(15);              // während des Ziehens
  await page.mouse.up();
  expect(await snapDots(page)).toBe(0);
});

test.describe('Eigene Dialoge statt Browser-Meldungen', () => {
  test('Hinweis, Eingabe, Rückfrage', async ({ page }) => {
    const { native, errors } = await open(page);
    await place(page, 'Balken', 600, 400);
    await place(page, 'Festlager', 520, 420);
    await deselect(page);
    // Hinweis: zweiter Gesamtfreischnitt ist nicht erlaubt
    for (let i = 0; i < 2; i++) {
      await page.click('summary.btn-accent');
      await page.click('#freeBodyOpen');
      await page.click('#freeBodyCreate');
    }
    await expect(tmDialog(page)).toContainText('bereits einen Freischnitt');
    await tmDialog(page).locator('.btn-primary').click();
    await page.click('#freeBodyCancel');
    // Eingabe: Seite umbenennen, dann mit Esc abbrechen
    await page.click('#pageRename');
    await tmDialog(page).locator('input').fill('Lageplan');
    await page.keyboard.press('Enter');
    await expect(page.locator('#pageTabs button').first()).toHaveText('Lageplan');
    await page.click('#pageRename');
    await tmDialog(page).locator('input').fill('XYZ');
    await page.keyboard.press('Escape');
    await expect(page.locator('#pageTabs button').first()).toHaveText('Lageplan');
    // Rückfrage: Seite löschen – erst abbrechen, dann bestätigen
    await page.click('#pageNew');
    await page.click('#pageDelete');
    await tmDialog(page).locator('button', { hasText: 'Abbrechen' }).click();
    await expect(page.locator('#pageTabs button')).toHaveCount(2);
    await page.click('#pageDelete');
    await tmDialog(page).locator('.btn-primary').click();
    await expect(page.locator('#pageTabs button')).toHaveCount(1);
    expect(native).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Wiederherstellung beim Start: Kopie bleibt erhalten, solange gefragt wird', async ({ page }) => {
    await open(page);
    await place(page, 'Balken', 600, 400);
    await place(page, 'Festlager', 520, 420);
    await page.waitForTimeout(2000);                   // Autosicherung (alle 1,5 s)
    await page.reload();
    await expect(tmDialog(page)).toContainText('Wiederherstellungskopie');
    await page.waitForTimeout(4000);                   // Autosicherung darf die Kopie nicht löschen
    await tmDialog(page).locator('.btn-primary').click();
    await expect.poll(() => count(page)).toBe(2);
  });
});

test.describe('Symbol mit der Maus aus der Leiste ziehen', () => {
  // Maus auf einem Symbol drücken und schrittweise bewegen
  async function grab(page, label) {
    const b = await page.locator(`#palette .palette-items button:has-text("${label}")`).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down();
    return b;
  }
  const linked = page => page.evaluate(() => elements.filter(e => e.type === 'fixed').map(e => !!e.link));

  test('echtes Bauteil folgt dem Zeiger und rastet am Balken ein', async ({ page }) => {
    const { errors } = await open(page);
    await place(page, 'Balken', 700, 400);
    await deselect(page);
    // Unterkante am Balkenanfang in Bildschirmkoordinaten
    const target = await page.evaluate(() => {
      const b = elements.find(e => e.type === 'beam'), p = beamPoint(b, 0, 1), m = canvas.getScreenCTM();
      return { x: m.a * p.x + m.e, y: m.d * p.y + m.f };
    });
    await grab(page, 'Festlager');
    await page.mouse.move(600, 600, { steps: 8 });
    expect(await count(page)).toBe(2);                         // Bauteil schon während des Ziehens da
    await expect(page.locator('.palette-ghost')).toBeHidden();  // keine Bildvorschau über der Fläche
    await page.mouse.move(target.x + 3, target.y + 2, { steps: 5 });
    expect(await snapDots(page)).toBe(15);                     // Fangpunkte beim Ziehen sichtbar
    expect(await linked(page)).toEqual([true]);                // am Balken eingerastet
    await page.mouse.up();
    expect(await count(page)).toBe(2);
    expect(await page.evaluate(() => placing)).toBeNull();
    expect(await snapDots(page)).toBe(0);                      // nach dem Ablegen wieder ausgeblendet
    expect(errors).toEqual([]);
  });

  test('zurück aus der Fläche ziehen oder Esc bricht ab', async ({ page }) => {
    await open(page);
    const b = await grab(page, 'Einzelkraft');
    await page.mouse.move(700, 400, { steps: 8 });
    expect(await count(page)).toBe(1);
    await page.mouse.move(b.x + 20, b.y + 10, { steps: 8 });  // zurück über die Leiste
    expect(await count(page)).toBe(0);
    await expect(page.locator('.palette-ghost')).toBeVisible();
    await page.mouse.up();
    expect(await count(page)).toBe(0);
    expect(await page.evaluate(() => placing)).toBeNull();     // kein Werkzeug versehentlich aktiv

    await grab(page, 'Einzelkraft');
    await page.mouse.move(700, 400, { steps: 8 });
    expect(await count(page)).toBe(1);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    expect(await count(page)).toBe(0);
  });

  test('Antippen/Klicken aktiviert weiterhin das Werkzeug, Rückgängig nach Ablegen', async ({ page }) => {
    await open(page);
    await page.click('#palette .palette-items button:has-text("Loslager")');
    expect(await page.evaluate(() => placing)).toBe('roller');
    await page.keyboard.press('Escape');
    await grab(page, 'Loslager');
    await page.mouse.move(700, 400, { steps: 8 });
    await page.mouse.up();
    expect(await count(page)).toBe(1);
    await page.click('#undo');
    expect(await count(page)).toBe(0);
  });
});
