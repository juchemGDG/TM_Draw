# CLAUDE.md – TM-Draw

## Projektüberblick

Zeichnungseditor für die Technische Mechanik (Freischnitte, Lasten, Bemaßungen).
Ursprünglich von KN-RBG (`upstream`: KN-RBG/Programm_technische_Mechanik),
hier im Stil des PAP-Editors (juchemGDG/PAP_Editor, `web/static/pap.css`)
gestaltet. Ausführlich: `README.md`, `ANLEITUNG.md`.

## Konventionen

- **Reines HTML/CSS/JavaScript, kein Build-Schritt, keine CDN.** Skripte als
  `defer`-Skripte in der Reihenfolge dialogs.js → symbols.js → editor.js → interface.js.
- **Alle Oberflächentexte und Kommentare auf Deutsch.**
- **`js/editor.js` und `js/symbols.js` gehören dem ursprünglichen Autor** und sind
  kompakt geschrieben. Nur ändern, wenn es nicht anders geht – sonst wird das
  Übernehmen neuer Versionen aus `upstream` schwierig. Oberflächenanpassungen
  gehören in `index.html`, `css/style.css` und `js/interface.js`.
- **Alle Element-IDs in `index.html` sind Schnittstelle zu editor.js** (Zugriff
  über `$("id")`). IDs nie umbenennen oder entfernen; Elemente dürfen verschoben
  und umgestaltet werden.
- **Gestaltung:** nur die Farben aus `pap.css` (Slate-Töne, Akzent `#2563eb`,
  Löschen `#dc2626`), Schrift Helvetica/Arial. Dialog-Knöpfe in
  `.dialog-buttons`: erst „Abbrechen“, dann Hauptaktion mit `.btn-primary`.
- **Keine Browser-Dialoge** (`alert`/`confirm`/`prompt`): `alert` wird von `js/dialogs.js`
  ersetzt; für Rückfragen `await askConfirm(text)`, für Eingaben `await askPrompt(text, vorgabe)`
  (umgebende Funktion `async`).
- Schmale Bildschirme (≤ 800 px): Seitenleisten als Overlay, Menüleiste hinter ⋮
  (Media-Query in style.css, Logik am Ende von interface.js).
- **Versionsnummer** steht nur in `index.html` (Untertitel `#sidebar-subtitle` und
  Versionshistorie-Dialog) sowie in `ANLEITUNG.md`, `VERSIONSHISTORIE.md` und
  `RELEASE-x.y.z.md`. Die Statuszeile zeigt im Ruhezustand „Bereit“.
- **PDF-Anleitung** nicht von Hand bearbeiten: `ANLEITUNG.md` ändern, dann
  `node tools/make_manual.js` (braucht `npm install`).
- Nach Änderungen den Cache-Buster `?v=N` in `index.html` hochzählen.
- Jeden Arbeitsschritt einzeln committen, damit die Anpassungen nachvollziehbar bleiben.

## Testen

```bash
python3 -m http.server 8000   # App starten: http://localhost:8000
npm install                   # einmalig für die Tests
npm test                      # alle Browsertests (Playwright, desktop + ipad)
```

**Alle Tests müssen grün bleiben.** Neue Funktionen bekommen einen Test in
`tests/` (siehe `tests/README.md`). Speichern über den Dateidialog und echtes
Safari auf dem iPad von Hand prüfen.
