// Nimmt anonymisierte Bilder der Arbeiten für die Werkstatt-Galerie auf der Startseite auf.
// Namen, Logos, Gesichter, Telefonnummern und E-Mail-Adressen werden weichgezeichnet, Cookie-Banner weggeklickt.
// Aufruf: node tools/werkstatt-bilder.mjs [id ...]   (ohne id: alle)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const ZIEL = 'bilder/werkstatt';
const TELEFON = '\\+?\\d{2}[\\d ()|/-]{7,}\\d';
const MAIL = '[\\w.-]+@[\\w-]+\\.[a-z]{2,}';

// verbergen: Muster (regulärer Ausdruck), die überall auf der Seite weichgezeichnet werden (Groß- und Kleinschreibung egal).
// blur: CSS-Selektoren für Logos und Bilder von Personen, stark: für große Schriftzüge mit dem Namen. scroll: Startposition in Pixeln.
const ARBEITEN = [
  { id: 'hof', url: 'https://pinwald.vercel.app/', verbergen: ['Pinwald'], blur: ['header a[href="/"] svg', 'header a[href="/"] img'] },
  { id: 'kanzlei', url: 'https://www.paulus.law/', verbergen: ['Theresa', 'Paulus', 'PAULUS'], blur: ['main img', 'header svg', 'header img'], stark: ['svg[aria-label*="Paulus"]', '.hero__wm'] },
  { id: 'marke', url: 'https://gaucho-vorschau.vercel.app/', verbergen: ['GAUCHO', 'Gaucho'], blur: ['header img', 'header svg', '[class*="logo" i]', '[class*="stamp" i]', '[class*="badge" i]', '[class*="seal" i]'] },
  { id: 'gruppe', url: 'https://iandi-vorschau.vercel.app/', verbergen: ['Immo & Invest Group', 'iandi'], blur: ['header svg', 'header img'], stark: ['.stage__title'] },
  { id: 'foerderfinder', url: 'https://iandi-foerderung.vercel.app/', verbergen: ['iandi Förderung', 'iandi'], blur: ['header svg', 'header img'] },
  { id: 'vertraege', url: 'https://makex-plattform-test.vercel.app/', verbergen: ['MakeX', 'Diözese St. Pölten', 'St. Pölten', 'Diözese'], blur: [] },
  { id: 'verein', url: 'https://mein-verein-4auv.vercel.app/', verbergen: ['Mein Verein', 'Mein\\s+Verein'], blur: ['header svg', 'header img', 'nav img', 'nav svg'] },
  { id: 'geschenk', url: 'https://zukunftsgeschenk.vercel.app/', verbergen: ['Zukunftsgeschenk'], blur: ['header svg', 'header img'] },
  { id: 'betrieb', url: 'https://beamwerk-lingsi-vorschau.vercel.app/', verbergen: ['Lingsi', 'Beamwerk'], blur: ['header svg', 'aside svg:first-child'] },
  { id: 'karte', url: 'https://ziegenradar.vercel.app/', verbergen: ['Ziegenradar', 'Philipp Fessler'], blur: [] },
];

const auswahl = process.argv.slice(2);
const liste = auswahl.length ? ARBEITEN.filter((a) => auswahl.includes(a.id)) : ARBEITEN;
mkdirSync(ZIEL, { recursive: true });

const executablePath = process.env.CHROMIUM_PFAD || '/opt/pw-browsers/chromium';
const browser = await chromium.launch({ executablePath, args: ['--disable-blink-features=AutomationControlled'] });
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1.5,
  locale: 'de-AT',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
});

for (const a of liste) {
  const page = await ctx.newPage();
  try {
    await page.goto(a.url, { waitUntil: 'networkidle', timeout: 45000 });
  } catch {}
  await page.waitForTimeout(6000);

  // Cookie-Banner: ablehnen, sonst ausblenden.
  for (const muster of [/alle ablehnen/i, /^ablehnen$/i, /nur notwendig/i]) {
    const knopf = page.getByRole('button', { name: muster }).first();
    if (await knopf.isVisible().catch(() => false)) {
      await knopf.click().catch(() => {});
      await page.waitForTimeout(600);
      break;
    }
  }

  await page.evaluate(
    ({ verbergen, blur, stark, telefon, mail, scroll }) => {
      const css = document.createElement('style');
      css.textContent = `.tv-anon{filter:blur(7px)!important;user-select:none}
        [class*="cookie" i],[id*="cookie" i],[class*="consent" i],[id*="consent" i],[aria-label*="Privatsph" i]{display:none!important}
        ${blur.length ? blur.join(',') + '{filter:blur(12px)!important}' : ''}
        ${stark.length ? stark.join(',') + '{filter:blur(28px)!important}' : ''}`;
      document.head.appendChild(css);
      const re = new RegExp([...verbergen, telefon, mail].join('|'), 'gi');
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const knoten = [];
      while (walker.nextNode()) {
        re.lastIndex = 0;
        if (re.test(walker.currentNode.nodeValue)) knoten.push(walker.currentNode);
      }
      for (const n of knoten) {
        re.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let m, pos = 0;
        while ((m = re.exec(n.nodeValue))) {
          frag.append(n.nodeValue.slice(pos, m.index));
          const s = document.createElement('span');
          s.className = 'tv-anon';
          s.textContent = m[0];
          frag.append(s);
          pos = m.index + m[0].length;
        }
        frag.append(n.nodeValue.slice(pos));
        n.replaceWith(frag);
      }
      // Fest positionierte Banner mit Datenschutztext entfernen.
      for (const el of document.querySelectorAll('body *')) {
        const st = getComputedStyle(el);
        if ((st.position === 'fixed' || st.position === 'sticky') && /Privatsph|Cookie|Datenschutz-Einstellungen/i.test(el.textContent || '') && el.getBoundingClientRect().height < 700 && el.tagName !== 'HEADER') el.remove();
      }
      if (scroll) window.scrollTo(0, scroll);
    },
    { verbergen: a.verbergen, blur: a.blur, stark: a.stark ?? [], telefon: TELEFON, mail: MAIL, scroll: a.scroll ?? 0 },
  );
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${ZIEL}/${a.id}.jpg`, type: 'jpeg', quality: 80 });
  console.log('ok', a.id, await page.title().catch(() => ''));
  await page.close();
}
await browser.close();
