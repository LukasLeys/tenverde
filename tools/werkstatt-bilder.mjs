// Nimmt die Bilder der Werkstatt-Galerie auf, jede Arbeit in drei Stufen der Anonymisierung:
//   a  Namen weg:   Namen, Logos, Domains, Kontakte und Personen unkenntlich
//   b  Texte weich: zusätzlich jeder Text weichgezeichnet, Gestaltung und Bilder bleiben
//   c  Nur Form:    Texte als Balken in ihrer Farbe, Bilder weich; nur Layout und Stil bleiben
// Aufruf: node tools/werkstatt-bilder.mjs [id ...]   (ohne id: alle). Ziel: public/werkstatt/<stufe>/<id>.jpg
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const ZIEL = 'public/werkstatt';
const STUFEN = ['a', 'b', 'c'];
const TELEFON = '\\+?\\d{2}[\\d ()|/-]{7,}\\d';
const MAIL = '[\\w.-]+@[\\w-]+\\.[a-z]{2,}';
const DOMAIN = '[\\p{L}\\d-]+\\.(?:law|at|com|ai|io|de|eu)(?![\\p{L}])';
// Logos, die fast jede Seite so auszeichnet.
const LOGOS = ['a[href="/"] img', 'a[href="/"] svg', '[class*="logo" i]', '[class*="brand" i] img', '[class*="brand" i] svg'];

// verbergen: Muster (regulärer Ausdruck), überall weichgezeichnet. logo: Logos und Wortmarken.
// stark: große Wortmarken, ganz unkenntlich. personen: Bilder von Menschen, werden ganz unkenntlich. vorher: Klick oder Scroll vor der Aufnahme.
export const ARBEITEN = [
  { id: 'kanzlei', url: 'https://www.paulus.law/', verbergen: ['Theresa', 'Paulus', '1090'], logo: ['.hero__wm', 'svg[aria-label*="Paulus"]', 'header svg', 'header img'], personen: ['main img'] },
  { id: 'hof', url: 'https://pinwald.vercel.app/', verbergen: ['Pinwald', 'Kärnten'], logo: ['header a[href="/"] svg', 'header a[href="/"] img'] },
  { id: 'foerderfinder', url: 'https://iandi-foerderung.vercel.app/', verbergen: ['iandi'], logo: ['header svg', 'header img'] },
  { id: 'marke', url: 'https://gaucho-vorschau.vercel.app/', verbergen: ['GAUCHO'], logo: ['header img', 'header svg', '[class*="logo" i]', '[class*="stamp" i]', '[class*="badge" i]', '[class*="seal" i]'] },
  { id: 'makex-app', url: 'https://makex-plattform-test.vercel.app/', vorher: { klick: /Ohne Passwort testen/i }, verbergen: ['MakeX', 'Diözese', 'St\\. Pölten', 'Pfarre \\w+'], logo: [] },
  { id: 'verein', url: 'https://mein-verein-4auv.vercel.app/', verbergen: ['Mein\\s+Verein'], logo: ['header svg', 'header img', 'nav img', 'nav svg'] },
  { id: 'strafverteidigung', url: 'https://www.strafrecht-oesterreich.at/', verbergen: ['Theresa', 'Paulus', 'strafrecht-oesterreich', '1090'], logo: ['.hero__wm', 'svg[aria-label*="Paulus"]', 'header svg', 'header img'], personen: ['main img'] },
  { id: 'betrieb', url: 'https://beamwerk-lingsi-vorschau.vercel.app/', verbergen: ['Lingsi', 'Beamwerk'], logo: ['header svg', 'aside svg:first-child'] },
  { id: 'gruppe', url: 'https://iandi-vorschau.vercel.app/', verbergen: ['Immo & Invest Group', 'iandi'], logo: ['header svg', 'header img', '.stage__title'] },
  { id: 'immobily', url: 'https://www.immobily.io/', verbergen: ['\\bimmobily\\b', '\\bMobi\\b'], logo: ['header svg', 'header img'] },
  { id: 'geschenk', url: 'https://zukunftsgeschenk.vercel.app/', verbergen: ['Zukunftsgeschenk', 'Lena'], logo: ['header svg', 'header img'] },
  { id: 'foerderkarte', url: 'https://foerdergelder-at.vercel.app/landkarte', verbergen: ['fördergelder', 'Ferdl'], logo: ['header svg', 'header img'] },
  { id: 'vertraege', url: 'https://makex-plattform-test.vercel.app/', verbergen: ['MakeX', 'Diözese St\\. Pölten', 'St\\. Pölten', 'Diözese', 'Pfarrhof', 'Pfarren', 'Innsbruck', 'makex[\\w.-]*'], logo: ['.lg-left svg', '.lg-left img'], stark: ['.lg-hero h1'] },
  { id: 'beamwerk', url: 'https://beamwerk.ai/', verbergen: ['Beamwerk', '\\bBeams?\\b'], logo: ['header svg', 'header img'], stark: ['.wsp-buehne'] },
  { id: 'hof-patenschaft', url: 'https://pinwald.vercel.app/patenschaften', verbergen: ['Pinwald', 'Kärnten'], logo: ['header a[href="/"] svg', 'header a[href="/"] img'] },
  { id: 'kryptologen', url: 'https://diekryptologen.com/', verbergen: ['Kryptologen', 'Alexander', 'Kirchmaier', 'Lukas', 'Leys'], logo: ['header svg', 'header img'], personen: ['img[alt*="Alexander" i]', 'img[alt*="Lukas" i]'] },
  { id: 'marke-produkt', url: 'https://gaucho-vorschau.vercel.app/', vorher: { scroll: 1000 }, verbergen: ['GAUCHO'], logo: ['header img', 'header svg', '[class*="stamp" i]', '[class*="badge" i]', '[class*="seal" i]'] },
  { id: 'verein-demo', url: 'https://mein-verein-4auv.vercel.app/demo', verbergen: ['Mein\\s+Verein'], logo: ['header svg', 'header img', 'nav img', 'nav svg', 'aside svg:first-child'] },
  { id: 'neojuris', url: 'https://www.neojuris.ai/', verbergen: ['NeoJuris'], logo: ['header svg', 'header img'] },
  { id: 'karte', url: 'https://ziegenradar.vercel.app/', verbergen: ['Ziegenradar', 'Philipp Fessler'], logo: [] },
];

if (import.meta.url === `file://${process.argv[1]}`) {
  const auswahl = process.argv.slice(2);
  const liste = auswahl.length ? ARBEITEN.filter((a) => auswahl.includes(a.id)) : ARBEITEN;
  for (const s of STUFEN) mkdirSync(`${ZIEL}/${s}`, { recursive: true });

  const executablePath = process.env.CHROMIUM_PFAD || '/opt/pw-browsers/chromium';
  const browser = await chromium.launch({ executablePath, args: ['--disable-blink-features=AutomationControlled'] });
  const neuerKontext = () => browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.25,
    locale: 'de-AT',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  });

  for (const a of liste) {
    let ok = false;
    for (let versuch = 1; versuch <= 3 && !ok; versuch++) {
      // Eigener Kontext je Aufnahme: keine Anmeldung oder Cookies aus einer anderen Seite.
      const ctx = await neuerKontext();
      const page = await ctx.newPage();
      try {
        await page.goto(a.url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
        await page.waitForTimeout(6000);
        const gesperrt = await page.evaluate(() => /Failed to verify|Überprüfung Ihres Browsers|Security Checkpoint|Sicherheitskontrollpunkt/i.test(document.body.innerText));
        if (gesperrt) throw new Error('Bot-Schutz');
        await aufraeumen(page);
        if (a.vorher?.scroll) {
          await page.mouse.wheel(0, a.vorher.scroll);
          await page.waitForTimeout(3500);
        }
        if (a.vorher?.klick) {
          await page.getByText(a.vorher.klick).first().click({ timeout: 15000 });
          await page.waitForLoadState('networkidle').catch(() => {});
          await page.waitForTimeout(5000);
          await aufraeumen(page);
        }
        await page.evaluate(stufeA, { verbergen: [...a.verbergen, DOMAIN, TELEFON, MAIL], logo: [...LOGOS, ...a.logo], stark: a.stark ?? [], personen: a.personen ?? [] });
        await page.waitForTimeout(700);
        await page.screenshot({ path: `${ZIEL}/a/${a.id}.jpg`, type: 'jpeg', quality: 78 });
        await page.evaluate(stufeB);
        await page.waitForTimeout(500);
        await page.screenshot({ path: `${ZIEL}/b/${a.id}.jpg`, type: 'jpeg', quality: 78 });
        await page.evaluate(stufeC);
        await page.waitForTimeout(500);
        await page.screenshot({ path: `${ZIEL}/c/${a.id}.jpg`, type: 'jpeg', quality: 78 });
        ok = true;
        console.log('ok    ', a.id);
      } catch (e) {
        console.log('nochmal', a.id, versuch, e.message.split('\n')[0]);
        await page.waitForTimeout(4000);
      }
      await ctx.close();
    }
    if (!ok) console.log('FEHLER', a.id);
  }
  await browser.close();
}

async function aufraeumen(page) {
  for (const muster of [/alle ablehnen/i, /^ablehnen$/i, /nur notwendig/i]) {
    const knopf = page.getByRole('button', { name: muster }).first();
    if (await knopf.isVisible().catch(() => false)) {
      await knopf.click().catch(() => {});
      await page.waitForTimeout(600);
      break;
    }
  }
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const st = getComputedStyle(el);
      if ((st.position === 'fixed' || st.position === 'sticky') && el.tagName !== 'HEADER' && el.getBoundingClientRect().height < 700 && /Privatsph|Cookie|Datenschutz-Einstellungen|Frag mich/i.test(el.textContent || '')) el.remove();
    }
  });
}

// Alle Textknoten in Spans legen; Treffer der Muster bekommen die Klasse tv-anon.
function stufeA({ verbergen, logo, stark, personen }) {
  const css = document.createElement('style');
  css.id = 'tv-stil';
  css.textContent = `
    .tv-anon{filter:blur(max(7px,.32em))!important}
    ${logo.join(',')}{filter:blur(max(14px,.22em))!important}
    ${stark.length ? stark.join(',') + '{filter:blur(40px)!important}' : ''}
    .tv-person{filter:blur(48px) saturate(.5)!important}
    [class*="cookie" i],[id*="cookie" i],[class*="consent" i],[id*="consent" i]{display:none!important}`;
  document.head.appendChild(css);
  for (const sel of personen) document.querySelectorAll(sel).forEach((el) => el.classList.add('tv-person'));
  document.querySelectorAll('img[alt]').forEach((img) => {
    if (/Porträt|Portrait|Mag\.|lächelnd|Frau|Mann|Gründer|Team|Person|Kleid|Anzug/i.test(img.alt)) img.classList.add('tv-person');
  });
  const re = new RegExp(verbergen.join('|'), 'giu');
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue.trim() && !n.parentElement.closest('script,style,noscript,svg,textarea') ? 1 : 2),
  });
  const knoten = [];
  while (walker.nextNode()) knoten.push(walker.currentNode);
  for (const n of knoten) {
    const frag = document.createDocumentFragment();
    let m, pos = 0;
    re.lastIndex = 0;
    while ((m = re.exec(n.nodeValue))) {
      if (m.index > pos) frag.append(span(n.nodeValue.slice(pos, m.index), 'tv-t'));
      frag.append(span(m[0], 'tv-t tv-anon'));
      pos = m.index + m[0].length;
      if (!m[0].length) re.lastIndex++;
    }
    if (pos < n.nodeValue.length) frag.append(span(n.nodeValue.slice(pos), 'tv-t'));
    n.replaceWith(frag);
  }
  function span(text, cls) {
    const s = document.createElement('span');
    s.className = cls;
    s.textContent = text;
    return s;
  }
  document.querySelectorAll('input,textarea').forEach((el) => el.setAttribute('placeholder', el.getAttribute('placeholder') ? '·' : ''));
}

function stufeB() {
  document.getElementById('tv-stil').textContent += `
    .tv-t{filter:blur(max(2.6px,.11em))}
    .tv-anon{filter:blur(max(7px,.32em))!important}
    svg text{filter:blur(4px)}
    input,textarea{color:transparent!important}`;
}

function stufeC() {
  for (const s of document.querySelectorAll('.tv-t')) {
    const c = getComputedStyle(s).color.match(/[\d.]+/g) || [128, 128, 128];
    const alpha = c[3] !== undefined ? Number(c[3]) : 1;
    s.style.background = `rgba(${c[0]},${c[1]},${c[2]},${(0.5 * alpha).toFixed(2)})`;
    s.style.color = 'transparent';
    s.style.borderRadius = '0.3em';
    s.style.webkitBoxDecorationBreak = 'clone';
    s.style.boxDecorationBreak = 'clone';
  }
  document.getElementById('tv-stil').textContent += `
    .tv-t,.tv-anon{filter:none!important;text-shadow:none!important}
    img,video,picture,canvas{filter:blur(5px)}
    .tv-person{filter:blur(48px) saturate(.5)!important}
    svg text{fill:transparent}`;
}
