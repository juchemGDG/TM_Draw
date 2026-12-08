# Browsertests

Die App selbst braucht kein npm und keinen Build-Schritt. Node wird **nur für
die Tests** gebraucht.

## Einmalig einrichten

```bash
npm install                        # Playwright
npx playwright install chromium    # Testbrowser (entfällt, wenn schon vorhanden)
```

## Ausführen

```bash
npm test                                  # alle Tests
npx playwright test tests/ipad.spec.js    # nur eine Datei
npm run test:headed                       # mit sichtbarem Browser
```

Playwright startet selbst einen Webserver (`python3 -m http.server`, Port 4320,
siehe `playwright.config.js`). Es gibt zwei Projekte: **desktop** (1440 × 900)
und **ipad** (1180 × 820 mit Touch-Ereignissen).

## Dateien

| Datei | Inhalt |
|---|---|
| `basis.spec.js` | Oberfläche lädt, Platzieren, Freischnitt, Rückgängig, Seiten, SVG-Export ohne Fangpunkte, Löschen mit Entf/⌫, Hilfe, schmaler Bildschirm |
| `bedienung.spec.js` | Tastenkürzel, Fangpunkte nur bei Bedarf, eigene Dialoge, Wiederherstellung beim Start |
| `upstream.spec.js` | Neuerungen aus upstream 2.1.7–2.1.18: Bezeichnung „Linienlast“, maßstabsgetreuer Export, Objektfarbe |
| `ipad.spec.js` | Zwei-Finger-Verschieben und Pinch-Zoom, Zoom-Knöpfe, Symbol mit dem Finger aus der Leiste ziehen |
| `helpers.js` | gemeinsame Hilfsfunktionen |

Die Tests lesen den Zustand über die globalen Variablen von `editor.js`
(`elements`, `selection`, `placing` …).

## Nicht automatisch getestet

- Speichern über den Dateidialog des Browsers (`showSaveFilePicker`) – den kann
  der Testbrowser nicht bedienen. Von Hand prüfen.
- Echtes iPad/Safari (WebKit): Die Tests laufen mit Chromium in iPad-Maßen.
- PNG-, PDF- und PSTricks-Export.
