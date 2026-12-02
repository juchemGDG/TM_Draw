# TM-Draw – Technische Mechanik

Browserbasierter Zeichnungseditor für die Technische Mechanik: Balken, Lager,
Kräfte, Strecken- und Flächenlasten, Seile, Bemaßungen – mit automatischem
Freischnitt, Balkenschnitt (N, Q, M), Kräftezerlegung und Export als SVG, PNG,
PDF oder PSTricks.

TM-Draw gehört zur Werkzeugfamilie von [mint-checker.de](https://mint-checker.de)
und ist optisch an den [PAP-Editor](https://github.com/juchemGDG/PAP_Editor)
angeglichen (ebenso Mindmap- und IBD-Editor).

**Online:** https://juchemgdg.github.io/TM_Draw/

## Herkunft

Entwickelt von KN-RBG:
[KN-RBG/Programm_technische_Mechanik](https://github.com/KN-RBG/Programm_technische_Mechanik)
(Version 2.1.6). Dieses Repository übernimmt dessen vollständige Historie und
gestaltet die Oberfläche im Stil des PAP-Editors. Die Zeichen- und
Freischnittlogik (`js/editor.js`, `js/symbols.js`) ist unverändert.

Das ursprüngliche Repository ist als Remote `upstream` eingetragen; neue
Versionen lassen sich mit `git fetch upstream && git merge upstream/main`
übernehmen (Konflikte sind nur in `index.html`/`css/style.css` zu erwarten).

## Starten

Kein Build, kein Server nötig: `index.html` im Browser öffnen. Für einen
lokalen Testserver:

```bash
python3 -m http.server 8000   # dann http://localhost:8000
```

## Tests

```bash
npm install && npm test   # Browsertests mit Playwright, siehe tests/README.md
```

## Oberfläche (PAP-Stil)

| Bereich | Inhalt |
|---|---|
| Seitenleiste links (dunkel) | Symbolbibliothek in Kategorien, Bemaßungseinstellungen, Raster/Rasterfang/Bauteilfang, Maßstäbe, „Hilfe & Bedienung“ |
| Topbar | Statuszeile mit Hinweisen des Editors, Speicherstatus, roter Löschen-Knopf; darunter die Menüleiste (Datei, Bearbeiten, Ansicht, Anordnen, **Freischnitt**, Hilfe) und häufige Befehle |
| Mitte | Zeichenfläche, Seitenregister, Zoom/Gesamtansicht, Footer mit Lizenz- und Datenschutzhinweisen |
| Rechts | Eigenschaften, Objektliste, Ausrichten, Spiegeln |

Auf iPad und schmalen Bildschirmen (unter 800 px) werden beide Seitenleisten
zu einschiebbaren Overlays und die Menüleiste klappt hinter ⋮ auf.

Ausführliche Bedienung: [ANLEITUNG.md](ANLEITUNG.md) und
`TM-Draw_Kurzanleitung.pdf`. Änderungen: [VERSIONSHISTORIE.md](VERSIONSHISTORIE.md).

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Oberfläche und alle Dialoge |
| `css/style.css` | Gestaltung (Farben wie `pap.css` im PAP-Editor) |
| `js/dialogs.js` | Hinweis-, Rückfrage- und Eingabedialoge im PAP-Stil |
| `js/symbols.js` | Zeichnung der Symbole |
| `js/editor.js` | Editor, Freischnitt, Export, Speichern |
| `js/interface.js` | Menüs, Seitenleisten, Vollbild, Schmal-Modus |
| `tools/make_manual.js` | erzeugt `TM-Draw_Kurzanleitung.pdf` aus `ANLEITUNG.md` (`node tools/make_manual.js`) |
| `favicon.svg` | App-Icon (Quelle für `favicon-32.png`, `apple-touch-icon.png`) |
