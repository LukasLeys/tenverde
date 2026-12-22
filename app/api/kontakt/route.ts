// POST /api/kontakt: das Kontaktformular. Prüft die Angaben und schickt sie als E-Mail an tenverde (lib/versand.ts).
// Nichts wird gespeichert. Falle für Bots: verstecktes Feld "website". Grenze: 3 Nachrichten je IP-Adresse in 10 Minuten.
import type { NextRequest } from 'next/server';
import { MAIL_MUSTER, TEL_MUSTER, antwort, eigeneHerkunft, grenze, ipVon, kurz, liesJson, schwaerze } from '@/lib/anfrage';
import { EMAIL } from '@/lib/inhalt';
import { bestaetige, senden, versandBereit } from '@/lib/versand';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const zuViele = grenze();
const ANLIEGEN: Record<string, string> = { bauen: 'Projekt bauen', startups: 'Investment', immobilien: 'Immobilie', anderes: 'Etwas anderes' };

export async function POST(req: NextRequest) {
  if (!eigeneHerkunft(req)) return antwort(403, { ok: false });
  const d = await liesJson(req, 12000);
  if (!d) return antwort(400, { ok: false });
  const en = d.sprache === 'en';
  const nichtErreichbar = en
    ? `The form is not available right now. Please write to ${EMAIL}.`
    : `Das Formular ist gerade nicht erreichbar. Bitte schreiben Sie an ${EMAIL}.`;

  // Bots füllen das versteckte Feld aus: freundlich antworten, nichts senden.
  if (kurz(d.website, 200)) return antwort(200, { ok: true });

  const f = {
    anliegen: ANLIEGEN[kurz(d.anliegen, 20)] ? kurz(d.anliegen, 20) : 'anderes',
    name: kurz(d.name, 120),
    firma: kurz(d.firma, 160),
    email: kurz(d.email, 200),
    telefon: kurz(d.telefon, 40),
    nachricht: schwaerze(kurz(d.nachricht, 5000)),
    vonBeamy: d.vonBeamy === true,
  };
  const felder: string[] = [];
  if (!f.name) felder.push('name');
  if (!MAIL_MUSTER.test(f.email)) felder.push('email');
  if (f.telefon && !TEL_MUSTER.test(f.telefon)) felder.push('telefon');
  if (f.nachricht.length < 10) felder.push('nachricht');
  if (d.datenschutz !== true) felder.push('datenschutz');
  if (felder.length) return antwort(422, { ok: false, felder });

  if (zuViele(ipVon(req), [[600e3, 3]]))
    return antwort(429, { ok: false, fehler: en ? 'You have just sent several messages. Please try again later.' : 'Sie haben gerade schon mehrere Nachrichten gesendet. Bitte versuchen Sie es später noch einmal.' });
  if (!versandBereit()) return antwort(503, { ok: false, fehler: nichtErreichbar });

  const zeilen = ['Neue Nachricht über das Kontaktformular auf tenverde.at', ''];
  if (en) zeilen.push('Sprache: Englisch (bitte auf Englisch antworten)');
  zeilen.push(`Anliegen: ${ANLIEGEN[f.anliegen]}`, `Name: ${f.name}`);
  if (f.firma) zeilen.push(`Firma: ${f.firma}`);
  zeilen.push(`E-Mail: ${f.email}`);
  if (f.telefon) zeilen.push(`Telefon: ${f.telefon}`);
  if (f.vonBeamy) zeilen.push('Vorausgefüllt von Beamy, von der Person geprüft und selbst abgesendet.');
  zeilen.push('', 'Nachricht:', f.nachricht);

  try {
    await senden({ betreff: `${en ? '[EN] ' : ''}${ANLIEGEN[f.anliegen]}: ${f.firma || f.name}`, text: zeilen.join('\n'), antwortAn: f.email });
  } catch (e) {
    console.error('Kontakt: Versand fehlgeschlagen', (e as Error).message);
    return antwort(502, { ok: false, fehler: nichtErreichbar });
  }
  bestaetige({ name: f.name, email: f.email, anliegen: f.anliegen, sprache: en ? 'en' : 'de' });
  return antwort(200, { ok: true });
}
