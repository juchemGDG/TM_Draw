// Gemeinsame Hilfsfunktionen für die Browsertests.
// Die Tests lesen den Zustand über die globalen Variablen von editor.js
// (elements, selection, placing …), weil die Zeichnung ein SVG ist.

const { expect } = require('@playwright/test');

// App öffnen; native Browser-Dialoge zählen (sollte es außer beforeunload keine geben)
async function open(page) {
  const native = [];
  page.on('dialog', d => { native.push(d.type()); d.accept(); });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/index.html');
  await expect(page.locator('#status')).toHaveText('Bereit');
  return { native, errors };
}

// Symbol aus der Leiste wählen und an Bildschirmposition platzieren
async function place(page, label, x, y) {
  await page.click(`#palette .palette-items button:has-text("${label}")`);
  await page.mouse.click(x, y);
}

// Klick auf eine leere Stelle der Zeichenfläche hebt die Auswahl auf
async function deselect(page) {
  await page.mouse.click(400, 760);
}

const count = page => page.evaluate(() => elements.length);
const types = page => page.evaluate(() => elements.map(e => e.type));
const selectedCount = page => page.evaluate(() => selection.size);
// blaue Fangpunkte an Balken (nur im Editor, nicht im Export)
const snapDots = page => page.locator('#scene > circle[fill="#dbeafe"]').count();

// Eigener Dialog aus js/dialogs.js
const tmDialog = page => page.locator('dialog.tm-dialog[open]');

module.exports = { open, place, deselect, count, types, selectedCount, snapDots, tmDialog };
