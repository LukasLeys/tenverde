// Erzeugt die E-Mail-Signaturen (marke/signatur/): eine Seite zum Kopieren und das Logo für Variante B (public/mail/signatur-logo.png).
// Aufbau wie bei den Signaturen von NeoJuris und Beamwerk. Aufruf: node tools/signatur.mjs
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'fs';

const GRUEN = '#1e7a46', STRICH = '#1e7a46', TEXT = '#10251a', GRAU = '#5a665f';
const TEL = ['+43 676 3314708', '+436763314708'], MAIL = 'lukas.leys@tenverde.at', SEITE = 'https://tenverde.at';
const TABELLE = `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;color:${TEXT};font-size:13px;line-height:1.5">`;
const a = (url, text, farbe = TEXT) => `<a href="${url}" style="color:${farbe};text-decoration:none">${text}</a>`;
const zeile = (b, inhalt, oben = '') => `<div${oben}><span style="color:${GRUEN};font-weight:bold">${b}</span>&nbsp; ${inhalt}</div>`;

const person = `<div style="font-size:15px;font-weight:bold;line-height:1.3">Mag. Lukas Leys, MSc, BSc</div><div style="color:${GRAU};line-height:1.4">Geschäftsführer, tenverde</div>`
  + zeile('T', a('tel:' + TEL[1], TEL[0]), ' style="padding-top:6px"') + zeile('E', a('mailto:' + MAIL, MAIL)) + zeile('W', a(SEITE, 'tenverde.at', GRUEN));
const fuss = (n) => `<tr><td colspan="${n}" style="padding:12px 0 0"><div style="border-top:2px solid ${STRICH};width:48px;font-size:0;line-height:0">&nbsp;</div></td></tr>`
  + `<tr><td colspan="${n}" style="padding:8px 0 0;font-weight:bold;color:${GRUEN}">Wir bauen Dinge, die wachsen.</td></tr>`
  + `<tr><td colspan="${n}" style="padding:6px 0 0;font-size:11px;line-height:1.5;color:${GRAU}">tenverde GmbH · Kirschentalgasse 14/D21, 6020 Innsbruck<br>FN 485841 y, Landesgericht Innsbruck · UID ATU73321005</td></tr></table>`;

const signaturen = {
  a: ['A · Zeichen links, wie bei Beamwerk', `${TABELLE}<tr><td valign="top" style="padding:0 14px 0 0">${a(SEITE, `<img src="${SEITE}/apple-icon.png" width="60" height="60" alt="tenverde" style="display:block;border:0;width:60px;height:60px;border-radius:13px">`)}</td><td valign="top" style="padding:0">${person}</td></tr>${fuss(2)}`],
  b: ['B · Schriftzug oben, wie bei NeoJuris', `${TABELLE}<tr><td style="padding:0 0 12px">${a(SEITE, `<img src="${SEITE}/mail/signatur-logo.png" width="150" height="27" alt="tenverde" style="display:block;border:0;width:150px;height:27px">`)}</td></tr><tr><td style="padding:0">${person}</td></tr>${fuss(1)}`],
  kurz: ['Kurz · für Antworten', `${TABELLE}<tr><td style="padding:0;border-top:2px solid ${STRICH}"><div style="padding-top:8px"><b>Lukas Leys</b> · <span style="color:${GRUEN};font-weight:bold">tenverde</span> · ${a('tel:' + TEL[1], TEL[0])} · ${a(SEITE, 'tenverde.at', GRUEN)}</div></td></tr></table>`],
};

writeFileSync('marke/signatur/signatur.html', `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E-Mail-Signatur tenverde</title>
<style>
body{margin:0;padding:32px 20px 48px;background:#eef2ef;color:${TEXT};font:16px/1.5 Arial,Helvetica,sans-serif}
main{max-width:640px;margin:0 auto}h1{font-size:24px;margin:0 0 24px}h2{font-size:16px;margin:0 0 12px}
section{margin:0 0 28px}.blatt{background:#fff;padding:24px;border-radius:12px;overflow-x:auto}
button{margin-top:12px;min-height:44px;padding:0 20px;border:0;border-radius:22px;background:${GRUEN};color:#fff;font:bold 15px Arial,sans-serif;cursor:pointer}
button:focus-visible{outline:3px solid ${STRICH};outline-offset:2px}
</style></head><body><main><h1>E-Mail-Signatur tenverde</h1>
${Object.entries(signaturen).map(([k, [titel, code]]) => `<section><h2>${titel}</h2><div class="blatt"><div id="${k}">${code}</div></div><button type="button" data-ziel="${k}">Signatur kopieren</button></section>`).join('\n')}
</main><script>
document.querySelectorAll('button').forEach(function (b) {
  b.addEventListener('click', function () {
    // Markieren und kopieren wie von Hand: Gmail übernimmt so Gestaltung, Links und Bild.
    var s = getSelection(), r = document.createRange();
    r.selectNodeContents(document.getElementById(b.dataset.ziel)); s.removeAllRanges(); s.addRange(r);
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    b.textContent = ok ? 'Kopiert' : 'Markiert, jetzt Cmd+C oder Strg+C drücken';
    if (ok) { s.removeAllRanges(); setTimeout(function () { b.textContent = 'Signatur kopieren'; }, 2500); }
  });
});
</script></body></html>
`);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PFAD || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });
const p = await browser.newPage({ viewport: { width: 700, height: 300 }, deviceScaleFactor: 3 });
// Sichtbare Fläche im Logo (2000 x 442): x 57 bis 1943, y 56 bis 386. Davon bleiben 6 px Rand, damit nichts angeschnitten wird und das Logo trotzdem bündig mit dem Text steht.
const bild = readFileSync('marke/png/tenverde-horizontal-gruen.png').toString('base64'), f = 150 / 1898;
await p.setContent(`<body style="margin:0;background:transparent"><div id="logo" style="width:150px;height:27px;overflow:hidden"><img src="data:image/png;base64,${bild}" style="display:block;width:${2000 * f}px;margin:${-50 * f}px 0 0 ${-51 * f}px"></div>`);
await p.locator('#logo').screenshot({ path: 'public/mail/signatur-logo.png', omitBackground: true });
await browser.close();
console.log('ok');
