// Automatische Antwort an Menschen, die uns über das Formular oder über Beamy schreiben: Text und Gestaltung.
// E-Mail-Programme können wenig: darum Tabellen, Stile direkt am Element, keine Webfonts, ein Kopfbild mit Alternativtext.
import { EMAIL } from './email';
import { TELEFON, WHATSAPP } from './inhalt';
import type { Sprache } from './routen';

const SEITE = 'https://tenverde.at';
const SCHRIFT = "Figtree,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const TEXTE = {
  de: {
    betreff: 'Danke für Ihre Nachricht an tenverde',
    vorschau: 'Ihre Nachricht ist gut angekommen. Wir melden uns in Kürze persönlich bei Ihnen.',
    h1: 'Danke für Ihre Nachricht.',
    anrede: (n: string) => (n ? `Guten Tag ${n},` : 'Guten Tag,'),
    absaetze: [
      'schön, dass Sie uns geschrieben haben. Ihre Nachricht ist gut bei uns angekommen.',
      'Wir nehmen uns Zeit dafür, lesen sie in Ruhe und melden uns in Kürze persönlich bei Ihnen.',
    ],
    tipp: {
      bauen: 'Haben Sie schon Skizzen, Beispiele oder einen Zeitplan? Antworten Sie einfach auf diese E-Mail. So können wir uns gleich ein besseres Bild von Ihrem Projekt machen.',
      startups: 'Haben Sie ein Pitch Deck? Schicken Sie es einfach als Antwort auf diese E-Mail. So lernen wir Ihr Unternehmen gleich besser kennen.',
      immobilien: 'Haben Sie ein Exposé, Grundrisse oder Fotos? Schicken Sie alles einfach als Antwort auf diese E-Mail. So können wir uns die Immobilie gleich genauer ansehen.',
      anderes: 'Fällt Ihnen noch etwas ein? Antworten Sie einfach auf diese E-Mail.',
    } as Record<string, string>,
    eilt: 'Wenn es eilt, erreichen Sie uns auch direkt:',
    whatsapp: 'Auf WhatsApp schreiben',
    anrufen: 'oder anrufen:',
    gruss: 'Herzliche Grüße',
    team: 'Lukas Leys, tenverde',
    warum: 'Diese E-Mail wurde automatisch verschickt, weil jemand auf tenverde.at mit dieser Adresse eine Nachricht gesendet hat. Waren Sie das nicht, können Sie sie einfach löschen.',
    firma: ['tenverde GmbH, Kirschentalgasse 14/D21, 6020 Innsbruck, Österreich', 'FN 485841 y, Landesgericht Innsbruck, UID ATU73321005'],
    links: [['Impressum', '/impressum'], ['Datenschutz', '/datenschutz']],
  },
  en: {
    betreff: 'Thank you for your message to tenverde',
    vorschau: 'Your message has arrived safely. We will be in touch with you personally very soon.',
    h1: 'Thank you for your message.',
    anrede: (n: string) => (n ? `Hello ${n},` : 'Hello,'),
    absaetze: [
      'It is good to hear from you. Your message has arrived safely.',
      'We will take the time to read it properly and get back to you personally very soon.',
    ],
    tipp: {
      bauen: 'Do you already have sketches, examples or a timeline? Simply reply to this email. It helps us get a better picture of your project right away.',
      startups: 'Do you have a pitch deck? Simply send it as a reply to this email. It helps us get to know your company right away.',
      immobilien: 'Do you have an exposé, floor plans or photos? Simply send them as a reply to this email, so we can take a closer look at the property right away.',
      anderes: 'Is there anything you would like to add? Simply reply to this email.',
    } as Record<string, string>,
    eilt: 'If it is urgent, you can also reach us directly:',
    whatsapp: 'Message us on WhatsApp',
    anrufen: 'or call:',
    gruss: 'Kind regards',
    team: 'Lukas Leys, tenverde',
    warum: 'This email was sent automatically because someone used this address to send a message on tenverde.at. If that was not you, you can simply delete it.',
    firma: ['tenverde GmbH, Kirschentalgasse 14/D21, 6020 Innsbruck, Austria', 'FN 485841 y, Regional Court of Innsbruck, VAT ID ATU73321005'],
    links: [['Legal notice', '/en/legal-notice'], ['Privacy', '/en/privacy']],
  },
};

/**
 * Nur echte Namen kommen in die Anrede. Sonst könnte jemand eine fremde Adresse eintragen und über das Namensfeld Werbung
 * oder Links verschicken. Aus demselben Grund steht die eingegebene Nachricht nicht in der Bestätigung.
 */
export function sichererName(roh: string): string {
  const n = roh.replace(/\s+/g, ' ').trim();
  if (n.length > 50 || n.split(' ').length > 5 || /\.\S{2,}|www|http/i.test(n)) return '';
  return /^\p{L}[\p{L}\p{M}.'’ -]*$/u.test(n) ? n : '';
}

const html = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function bestaetigung({ name, anliegen, sprache }: { name: string; anliegen: string; sprache: Sprache }) {
  const t = TEXTE[sprache];
  const anrede = t.anrede(sichererName(name));
  const tipp = t.tipp[anliegen] || t.tipp.anderes;
  const p = (s: string, stil = '') => `<p style="margin:0 0 18px;font-family:${SCHRIFT};font-size:17px;line-height:1.65;color:#d4e3d9;${stil}">${s}</p>`;
  const link = (text: string, url: string, farbe = '#a9bdb0') => `<a href="${url}" style="color:${farbe};text-decoration:underline">${html(text)}</a>`;

  const inhalt = `<!DOCTYPE html>
<html lang="${sprache}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${html(t.betreff)}</title>
<style>
:root{color-scheme:dark;supported-color-schemes:dark}
@media (max-width:480px){.innen{padding-left:24px!important;padding-right:24px!important}.titel{font-size:30px!important}}
</style>
</head>
<body style="margin:0;padding:0;background:#090f0b" bgcolor="#090f0b">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${html(t.vorschau)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#090f0b" style="background:#090f0b">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td><a href="${SEITE}${sprache === 'en' ? '/en' : '/'}" style="text-decoration:none"><img src="${SEITE}/mail/kopf.jpg" width="600" alt="tenverde" style="display:block;width:100%;height:auto;border:0;font-family:${SCHRIFT};font-size:28px;line-height:90px;color:#f3fff7;text-align:center"></a></td></tr>
<tr><td class="innen" style="padding:20px 40px 0">
<h1 class="titel" style="margin:0 0 24px;font-family:'Red Hat Display',${SCHRIFT};font-size:36px;line-height:1.15;font-weight:400;color:#dcebe1">${html(t.h1)}</h1>
${p(html(anrede))}
${t.absaetze.map((a) => p(html(a))).join('\n')}
${p(html(tipp))}
</td></tr>
<tr><td class="innen" style="padding:14px 40px 0">
${p(html(t.eilt))}
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#f3fff7" style="background:#f3fff7;border-radius:999px"><a href="${WHATSAPP.href}" style="display:inline-block;padding:15px 28px;font-family:${SCHRIFT};font-size:16px;line-height:1.25;font-weight:600;color:#08110c;text-decoration:none;border-radius:999px">${html(t.whatsapp)}</a></td></tr></table>
${p(`${html(t.anrufen)} ${link(TELEFON.anzeige, TELEFON.href, '#86e8df')}`, 'margin-top:18px')}
</td></tr>
<tr><td class="innen" style="padding:18px 40px 40px">
${p(`${html(t.gruss)}<br><span style="color:#f3fff7">${html(t.team)}</span>`, 'margin:0')}
</td></tr>
<tr><td class="innen" style="padding:26px 40px 44px;border-top:1px solid #2a3b30">
<p style="margin:0 0 14px;font-family:${SCHRIFT};font-size:13px;line-height:1.6;color:#a9bdb0">${t.firma.map(html).join('<br>')}<br>${link(EMAIL, `mailto:${EMAIL}`)}</p>
<p style="margin:0 0 14px;font-family:${SCHRIFT};font-size:13px;line-height:1.6;color:#a9bdb0">${link('tenverde.at', SEITE + (sprache === 'en' ? '/en' : '/'))} &nbsp; ${t.links.map(([x, u]) => link(x, SEITE + u)).join(' &nbsp; ')}</p>
<p style="margin:0;font-family:${SCHRIFT};font-size:13px;line-height:1.6;color:#8ea596">${html(t.warum)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [t.h1, '', anrede, '', ...t.absaetze.flatMap((a) => [a, '']), tipp, '', t.eilt, `WhatsApp: ${WHATSAPP.href}`, `${TELEFON.anzeige}`, '', t.gruss, t.team, '', '--', ...t.firma, EMAIL, SEITE, '', t.warum].join('\n');
  return { betreff: t.betreff, text, html: inhalt };
}
