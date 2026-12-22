// Erzeugt das Kopfbild der Bestätigungsmail (public/mail/kopf.jpg) aus der Rosette der laufenden Startseite.
// Aufruf: node tools/mail-bild.mjs [basis-url]
import { chromium } from 'playwright-core';
import { readFileSync } from 'fs';

const basis = process.argv[2] || 'http://localhost:3200';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PFAD || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
const p = await browser.newPage({ viewport: { width: 1200, height: 560 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
await p.goto(basis + '/', { waitUntil: 'networkidle' });
await p.addStyleTag({ content: `
  .top, .hero__text, .page > *:not(main), main > *:not(.hero), [class*="beamy"], [class^="by-"], nextjs-portal { display: none !important; }
  .hero { min-height: 560px !important; }
  #mail-marke { position: fixed; left: 80px; top: 236px; z-index: 30; color: #f3fff7; }
  #mail-marke svg { display: block; height: 88px; width: auto; }
  #mail-rand { position: fixed; inset: 0; z-index: 20; background: linear-gradient(to bottom, transparent 72%, #090f0b 100%); }
  .hero > .rosette-anchor { position: fixed !important; left: 660px !important; top: 0 !important; width: 520px !important; max-width: none !important; margin: 0 !important; flex: none !important; }
`});
await p.evaluate((marke) => {
  const d = document.createElement('div');
  d.innerHTML = '<div id="mail-rand"></div><div id="mail-marke">' + marke + '</div>';
  document.body.appendChild(d);
  window.dispatchEvent(new Event('resize'));
}, readFileSync('marke/quelle/horizontal-hell-ohne-rand.svg', 'utf8'));
await p.waitForTimeout(4500);
await p.screenshot({ path: 'public/mail/kopf.jpg', type: 'jpeg', quality: 84 });
await browser.close();
console.log('ok');
