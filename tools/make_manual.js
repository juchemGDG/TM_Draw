// Erzeugt TM-Draw_Kurzanleitung.pdf aus ANLEITUNG.md – im Stil des PAP-Editors,
// mit Titelseite, Inhaltsverzeichnis und einem Bildschirmfoto der Oberfläche.
//
//   npm install          (einmalig, Playwright)
//   node tools/make_manual.js
//
// ANLEITUNG.md ist die Quelle: "# Titel", "## Abschnitt", "- Aufzählung",
// sonst Absätze. Die Versionsnummer wird aus der ersten Zeile gelesen.

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');

const ROOT = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(ROOT, 'ANLEITUNG.md'), 'utf8');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Adressen im Text als Links
const inline = s => esc(s).replace(/https?:\/\/[^\s)]+/g, u => `<a href="${u}">${u}</a>`);

// ── Markdown (nur das, was ANLEITUNG.md verwendet) in Abschnitte zerlegen ──
const lines = md.split('\n');
const title = lines[0].replace(/^#\s*/, '');
const version = (title.match(/\d+\.\d+\.\d+/) || ['?'])[0];
const intro = [];
const sections = [];
let current = null;
for (const line of lines.slice(1)) {
  if (line.startsWith('## ')) { current = { heading: line.slice(3).trim(), blocks: [] }; sections.push(current); continue; }
  const target = current ? current.blocks : intro;
  if (!line.trim()) continue;
  if (line.startsWith('- ')) {
    const last = target.at(-1);
    if (last && last.list) last.items.push(line.slice(2)); else target.push({ list: true, items: [line.slice(2)] });
  } else target.push({ text: line });
}
const blocksHtml = blocks => blocks.map(b => b.list
  ? `<ul>${b.items.map(i => `<li>${inline(i)}</li>`).join('')}</ul>`
  : `<p>${inline(b.text)}</p>`).join('\n');

const today = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
const iconSvg = fs.readFileSync(path.join(ROOT, 'favicon.svg'), 'utf8').replace(/width="1024" height="1024"/, 'width="96" height="96"');

(async () => {
  const browser = await chromium.launch();

  // ── Bildschirmfoto: kleines Beispiel mit Balken, Lagern und Kraft ──
  const app = await browser.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 2 });
  await app.goto(pathToFileURL(path.join(ROOT, 'index.html')).href);
  const place = async (label, x, y) => { await app.click(`#palette .palette-items button:has-text("${label}")`); await app.mouse.click(x, y); };
  await place('Balken', 480, 360);
  // Bildschirmposition eines Balkenpunkts (t: 0 = Anfang, 1 = Ende; side: 1 = Unterkante)
  const onBeam = (t, side) => app.evaluate(([t, side]) => {
    const b = elements.find(e => e.type === 'beam'), p = beamPoint(b, t, side), m = canvas.getScreenCTM();
    return { x: m.a * p.x + m.e, y: m.d * p.y + m.f };
  }, [t, side]);
  let p = await onBeam(0, 1); await place('Festlager', p.x, p.y);
  p = await onBeam(1, 1); await place('Loslager', p.x, p.y);
  p = await onBeam(0.5, -1); await place('Einzelkraft', p.x, p.y);
  await app.keyboard.press('Escape');
  await app.evaluate(() => { select(null); document.getElementById('palette').scrollTop = 0; });
  await app.click('#fit');
  await app.waitForTimeout(300);
  const shot = (await app.screenshot()).toString('base64');
  await app.close();

  // ── PDF-Seite zusammensetzen ──
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 22mm 20mm 20mm; }
    body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5pt; line-height: 1.5; color: #1e293b; margin: 0; }
    a { color: #1d4ed8; text-decoration: none; }
    .cover { page-break-after: always; }
    .cover-head { display: flex; align-items: center; gap: 18px; margin-top: 30mm; }
    .cover h1 { font-size: 30pt; margin: 0; color: #0f172a; }
    .cover .sub { font-size: 16pt; color: #475569; margin: 4px 0 0; }
    .cover .meta { margin: 14mm 0 10mm; padding: 10px 14px; background: #f1f5f9; border-left: 3px solid #2563eb; border-radius: 4px; }
    .cover .meta p { margin: 2px 0; }
    .toc h2 { font-size: 13pt; color: #2563eb; margin: 0 0 6px; }
    .toc ol { margin: 0; padding-left: 22px; columns: 2; column-gap: 12mm; }
    .toc li { margin: 2px 0; break-inside: avoid; }
    section { break-inside: auto; }
    h2 { font-size: 14pt; color: #0f172a; margin: 16pt 0 5pt; padding-bottom: 3pt; border-bottom: 1px solid #e2e8f0; break-after: avoid; }
    h2 .nr { color: #2563eb; margin-right: 6px; }
    p { margin: 0 0 6pt; }
    ul { margin: 0 0 6pt; padding-left: 18px; }
    figure { margin: 8pt 0 10pt; }
    figure img { width: 100%; border: 1px solid #cbd5e1; border-radius: 6px; }
    figcaption { font-size: 9pt; color: #64748b; margin-top: 3pt; }
  </style></head><body>
  <div class="cover">
    <div class="cover-head">${iconSvg}<div><h1>TM-Draw ${esc(version)}</h1><p class="sub">Technische Mechanik · Bedienungsanleitung</p></div></div>
    <div class="meta">${blocksHtml(intro)}<p>Stand: ${today}</p></div>
    <div class="toc"><h2>Inhalt</h2><ol>${sections.map(s => `<li>${esc(s.heading)}</li>`).join('')}</ol></div>
  </div>
  ${sections.map((s, i) => `<section><h2><span class="nr">${i + 1}.</span>${esc(s.heading)}</h2>
    ${s.heading === 'Oberfläche' ? `<figure><img src="data:image/png;base64,${shot}" alt="Oberfläche von TM-Draw"><figcaption>Oberfläche: links Symbolbibliothek, oben Status- und Menüleiste, Mitte Zeichenfläche mit Seitenregistern, rechts Eigenschaften.</figcaption></figure>` : ''}
    ${blocksHtml(s.blocks)}</section>`).join('\n')}
  </body></html>`;

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: path.join(ROOT, 'TM-Draw_Kurzanleitung.pdf'),
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="width:100%;font:8px Helvetica,Arial;color:#64748b;padding:0 20mm;display:flex;justify-content:space-between"><span>TM-Draw ${esc(version)} · Bedienungsanleitung</span><span>juchemgdg.github.io/TM_Draw</span></div>`,
    footerTemplate: `<div style="width:100%;font:8px Helvetica,Arial;color:#64748b;text-align:center">Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>`,
    margin: { top: '22mm', bottom: '20mm', left: '20mm', right: '20mm' },
  });
  await browser.close();
  console.log('TM-Draw_Kurzanleitung.pdf erstellt (Version ' + version + ', ' + sections.length + ' Abschnitte)');
})();
