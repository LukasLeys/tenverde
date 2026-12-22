// Rendert die eigenen Konzepte der Werkstatt-Galerie, je einmal auf Deutsch und Englisch.
// Das sind Studien von tenverde, keine Kundenarbeiten. In der Galerie sind sie als Konzept gekennzeichnet.
// Quellen: tools/konzepte/<id>.html, Texte darin als {{Deutsch|English}}.
// Texte sind weichgezeichnet, passend zu den übrigen Bildern der Galerie. Mit KONZEPT_SCHARF=1 bleiben sie lesbar.
// Nicht gezeigte Entwürfe liegen in tools/konzepte/reserve/ und tools/konzepte/vorschlaege/.
// Die 3D-Bilder in tools/konzepte/bild/ kommen aus Blender, siehe tools/konzepte/3d/.
// Aufruf: node tools/konzept-bilder.mjs [id ...]   Ziel: public/werkstatt/konzept-<id>-<sprache>.jpg
//
// Schriften und three.js gehören nicht zur Website. Einmalig in einen beliebigen Ordner installieren
// und ihn als KONZEPT_PAKETE angeben:
//   npm i three@0.170 @fontsource/young-serif $(printf '@fontsource-variable/%s ' familjen-grotesk literata \
//     bricolage-grotesque big-shoulders instrument-sans onest atkinson-hyperlegible-next jost petrona hanken-grotesk gabarito)
import { chromium } from 'playwright-core';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const QUELLE = 'tools/konzepte';
const ZIEL = process.env.KONZEPT_ZIEL || 'public/werkstatt';
const PAKETE = join(process.env.KONZEPT_PAKETE || '.', 'node_modules');
const TYPEN = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.html': 'text/html', '.jpg': 'image/jpeg' };

const alle = readdirSync(QUELLE).filter((f) => f.endsWith('.html')).map((f) => f.replace('.html', ''));
const auswahl = process.argv.slice(2);
const liste = auswahl.length ? alle.filter((id) => auswahl.includes(id)) : alle;
const sprachen = (process.env.KONZEPT_SPRACHEN || 'de,en').split(',');

/** Zeichnet jeden Text weich, große Schrift stärker. Flächen, Farben und Bilder bleiben scharf. */
function weich() {
  const gang = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const texte = [];
  while (gang.nextNode()) if (gang.currentNode.data.trim() && !gang.currentNode.parentElement.closest('script, style')) texte.push(gang.currentNode);
  for (const t of texte) {
    const e = t.parentElement;
    const staerke = Math.max(3.2, parseFloat(getComputedStyle(e).fontSize) * 0.13);
    if (e.namespaceURI.endsWith('svg')) { e.style.filter = `blur(${staerke}px)`; continue; }
    const s = document.createElement('span');
    s.style.cssText = `all: unset; filter: blur(${staerke}px)`;
    t.replaceWith(s);
    s.append(t);
  }
}

mkdirSync(ZIEL, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PFAD || '/opt/pw-browsers/chromium',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

for (const id of liste) {
  for (const sprache of sprachen) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.25 });
    page.on('pageerror', (e) => console.log('FEHLER', id, sprache, e.message));
    page.on('console', (m) => m.type() === 'error' && console.log('KONSOLE', id, m.text()));
    await page.route('http://konzept.local/**', (route) => {
      const pfad = new URL(route.request().url()).pathname;
      const datei = pfad.startsWith('/npm/') ? join(PAKETE, pfad.slice(5)) : join(QUELLE, pfad);
      if (!existsSync(datei)) return route.fulfill({ status: 404, body: pfad });
      let body = readFileSync(datei);
      if (datei.endsWith('.html')) {
        body = body.toString().replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (_, de, en) => (sprache === 'de' ? de : en));
      }
      return route.fulfill({ body, contentType: TYPEN[extname(datei)] || 'application/octet-stream' });
    });
    await page.goto(`http://konzept.local/${id}.html`);
    await page.evaluate(() => document.fonts.ready);
    // 3D-Szenen melden sich selbst, sobald sie gezeichnet sind.
    await page.waitForFunction(() => !window.wartet, null, { timeout: 90000 });
    if (!process.env.KONZEPT_SCHARF) await page.evaluate(weich);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${ZIEL}/konzept-${id}-${sprache}.jpg`, type: 'jpeg', quality: 84 });
    console.log('ok', id, sprache);
    await page.close();
  }
}
await browser.close();
