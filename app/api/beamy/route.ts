// POST /api/beamy: Beamy, der KI-Assistent der Website. Feld "art":
//   frage (Standard)  beantwortet eine Frage aus den Inhalten der Website (lib/beamy/agent.ts)
//   zusammenfassen    fasst das Gespräch für tenverde zusammen; nichts wird gesendet, die Person sieht und ändert den Text
//   senden            schickt die geprüfte Zusammenfassung mit Name und Kontakt per E-Mail an tenverde (lib/versand.ts)
// Gespräche werden nicht gespeichert. Die IP-Adresse dient nur kurz im Arbeitsspeicher als Grenze gegen zu viele Anfragen.
// Umgebungsvariablen: MISTRAL_API_KEY, dazu die des Versands.
import type { NextRequest } from 'next/server';
import { MAIL_MUSTER, TEL_MUSTER, antwort, eigeneHerkunft, grenze, ipVon, kurz, liesJson, schwaerze } from '@/lib/anfrage';
import { ANLIEGEN, beantworte, zusammenfassen, type Verlauf } from '@/lib/beamy/agent';
import { EMAIL, TELEFON } from '@/lib/inhalt';
import type { Sprache } from '@/lib/routen';
import { bestaetige, senden, versandBereit } from '@/lib/versand';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const GRENZEN = { frage: 600, verlauf: 8, zusammenfassen: 16, jeGespraech: 20 };
const zuVieleFragen = grenze(), zuVieleGesendet = grenze();

const M = {
  de: {
    schnell: 'Sie fragen gerade sehr schnell. Bitte warten Sie einen Moment und versuchen Sie es dann noch einmal.',
    leer: 'Bitte stellen Sie eine Frage.',
    lang: 'Dieses Gespräch ist schon recht lang. Für weitere Fragen sprechen wir gern persönlich mit Ihnen. ',
    weg: 'Beamy ist gerade nicht erreichbar. ',
    fehler: 'Ich konnte gerade keine Antwort finden. Bitte versuchen Sie es gleich noch einmal. ',
    keine: 'Dazu habe ich auf dieser Website leider nichts gefunden. Unser Team hilft Ihnen gern persönlich weiter. ',
    kontakt: `Schreiben Sie uns an ${EMAIL}, per WhatsApp oder rufen Sie an: ${TELEFON.anzeige}.`,
    sendenFehler: 'Das Senden hat nicht geklappt. ',
    sendenViele: 'Sie haben gerade schon mehrere Anfragen gesendet. Bitte versuchen Sie es später noch einmal. ',
    gesendet: 'Danke, Ihre Anfrage ist bei tenverde angekommen. Wir melden uns so bald wie möglich.',
    zuKurz: 'Das Gespräch ist noch zu kurz für eine Zusammenfassung. Stellen Sie gern zuerst eine Frage.',
  },
  en: {
    schnell: 'You are asking very quickly at the moment. Please wait a moment and then try again.',
    leer: 'Please ask a question.',
    lang: 'This conversation is already quite long. For further questions we are happy to talk to you in person. ',
    weg: 'Beamy cannot be reached at the moment. ',
    fehler: 'I could not find an answer just now. Please try again in a moment. ',
    keine: 'Unfortunately I did not find anything about this on this website. Our team will be happy to help you personally. ',
    kontakt: `Write to us at ${EMAIL}, on WhatsApp or call: ${TELEFON.anzeige}.`,
    sendenFehler: 'Sending did not work. ',
    sendenViele: 'You have already sent several requests. Please try again later. ',
    gesendet: 'Thank you, your request has reached tenverde. We will get back to you as soon as possible.',
    zuKurz: 'The conversation is still too short for a summary. Feel free to ask a question first.',
  },
};

const verlaufAus = (d: Record<string, unknown>, n: number): Verlauf =>
  (Array.isArray(d.verlauf) ? d.verlauf : [])
    .filter((m): m is { rolle: string; text: unknown } => !!m && typeof m === 'object' && (m.rolle === 'nutzer' || m.rolle === 'beamy'))
    .slice(-n)
    .map((m) => ({ role: m.rolle === 'nutzer' ? ('user' as const) : ('assistant' as const), content: kurz(m.text, 1200) }))
    .filter((m) => m.content);

export async function POST(req: NextRequest) {
  if (!eigeneHerkunft(req)) return antwort(403, { ok: false });
  const d = await liesJson(req, 16000);
  if (!d) return antwort(400, { ok: false });
  const sprache: Sprache = d.sprache === 'en' ? 'en' : 'de', T = M[sprache], ip = ipVon(req);

  if (d.art === 'senden') return sende(d, ip, sprache);
  if (zuVieleFragen(ip, [[60e3, 6], [3600e3, 30]])) return antwort(429, { ok: false, fehler: T.schnell });
  if (!process.env.MISTRAL_API_KEY) return antwort(503, { ok: false, fehler: T.weg + T.kontakt });

  if (d.art === 'zusammenfassen') {
    const verlauf = verlaufAus(d, GRENZEN.zusammenfassen);
    if (!verlauf.some((m) => m.role === 'user')) return antwort(422, { ok: false, fehler: T.zuKurz });
    return antwort(200, { ok: true, ...(await zusammenfassen(verlauf, sprache)) });
  }

  const frage = kurz(d.frage, GRENZEN.frage);
  if (frage.length < 2) return antwort(422, { ok: false, fehler: T.leer });
  const nr = Math.max(0, Math.min(999, Number(d.nr) || 0));
  if (nr >= GRENZEN.jeGespraech) return antwort(429, { ok: false, fehler: T.lang + T.kontakt });
  try {
    const e = await beantworte({ frage, verlauf: verlaufAus(d, GRENZEN.verlauf), seitenSprache: sprache, nr });
    return antwort(200, { ok: true, antwort: e.text || T.keine + T.kontakt, quellen: e.quellen, aktionen: e.aktionen, folgefragen: e.folgefragen, senden: e.senden });
  } catch (e) {
    console.error('Beamy: Antwort fehlgeschlagen', (e as Error).message);
    return antwort(502, { ok: false, fehler: T.fehler + T.kontakt });
  }
}

const ANLIEGEN_TEXT: Record<string, string> = { bauen: 'Projekt bauen', startups: 'Investment', immobilien: 'Immobilie', anderes: 'Etwas anderes' };

async function sende(d: Record<string, unknown>, ip: string, sprache: Sprache) {
  const T = M[sprache];
  if (kurz(d.website, 200)) return antwort(200, { ok: true, meldung: T.gesendet }); // Falle für Bots
  const f = {
    name: kurz(d.name, 120),
    email: kurz(d.email, 200),
    telefon: kurz(d.telefon, 40),
    zusammenfassung: schwaerze(kurz(d.zusammenfassung, 3000)),
    anliegen: (ANLIEGEN as readonly string[]).includes(d.anliegen as string) ? (d.anliegen as string) : '',
    rueckruf: d.rueckruf === true,
  };
  const felder: string[] = [];
  if (!f.name) felder.push('name');
  const mailOk = MAIL_MUSTER.test(f.email), telOk = TEL_MUSTER.test(f.telefon);
  if (f.email && !mailOk) felder.push('email');
  if (f.telefon && !telOk) felder.push('telefon');
  if (!mailOk && !telOk && !felder.includes('email') && !felder.includes('telefon')) felder.push('kontakt');
  if (f.rueckruf && !telOk && !felder.includes('telefon')) felder.push('telefon');
  if (f.zusammenfassung.length < 10) felder.push('zusammenfassung');
  if (d.datenschutz !== true) felder.push('datenschutz');
  if (felder.length) return antwort(422, { ok: false, felder });
  if (zuVieleGesendet(ip, [[600e3, 3]])) return antwort(429, { ok: false, fehler: T.sendenViele + T.kontakt });
  if (!versandBereit()) return antwort(503, { ok: false, fehler: T.sendenFehler + T.kontakt });

  const zeilen = ['Neue Anfrage über Beamy (KI-Assistent auf tenverde.at)', 'Von Beamy zusammengefasst, von der Person geprüft und selbst abgesendet.', ''];
  if (sprache === 'en') zeilen.push('Sprache: Englisch (bitte auf Englisch antworten)');
  zeilen.push(`Name: ${f.name}`);
  if (f.email) zeilen.push(`E-Mail: ${f.email}`);
  if (f.telefon) zeilen.push(`Telefon: ${f.telefon}`);
  if (f.anliegen) zeilen.push(`Anliegen: ${ANLIEGEN_TEXT[f.anliegen]}`);
  if (f.rueckruf) zeilen.push('Rückruf gewünscht: ja');
  zeilen.push('', 'Zusammenfassung des Gesprächs:', f.zusammenfassung);
  try {
    await senden({
      betreff: `${sprache === 'en' ? '[EN] ' : ''}Beamy-Anfrage: ${f.name}${f.rueckruf ? ' (Rückruf)' : ''}`,
      text: zeilen.join('\n'),
      antwortAn: mailOk ? f.email : undefined,
    });
  } catch (e) {
    console.error('Beamy: Senden fehlgeschlagen', (e as Error).message);
    return antwort(502, { ok: false, fehler: T.sendenFehler + T.kontakt });
  }
  if (mailOk) bestaetige({ name: f.name, email: f.email, anliegen: f.anliegen, sprache });
  return antwort(200, { ok: true, meldung: T.gesendet });
}
