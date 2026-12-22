// Beamys Wissen: die Texte dieser Website, je Sprache, in Abschnitte nach Seite geteilt.
// Kommt direkt aus lib/inhalt.ts, damit Beamy nie etwas anderes weiß als die Seite zeigt.
import { ADRESSE, EMAIL, TELEFON, TELEGRAM, WHATSAPP, inhalt } from '../inhalt';
import { pfad, type Seite, type Sprache } from '../routen';

export type Abschnitt = { id: string; seite: Seite; titel: string; url: string; text: string };

/** Welche Teile von inhalt.ts auf welcher Seite stehen. */
const QUELLEN: [schluessel: string, seite: Seite][] = [
  ['start', 'start'],
  ['projekte', 'start'],
  ['projekteVertraulich', 'start'],
  ['werkstatt', 'start'],
  ['strategie', 'strategie'],
  ['startups', 'strategie'],
  ['immobilien', 'strategie'],
  ['bauen', 'bauen'],
  ['ueber', 'ueber'],
  ['ankauf', 'ankaufsprofil'],
  ['kontakt', 'kontakt'],
  ['konzepte', 'start'],
];

/** Felder ohne Inhalt für Menschen: Adressen, Bilder, Kennungen. */
const WEG = new Set(['mail', 'href', 'url', 'logo', 'farbe', 'id', 'key', 'seite', 'bild', 'src', 'anker', 'formular', 'schnell', 'mailHinweis']);

function texte(wert: unknown, aus: string[]): void {
  if (typeof wert === 'string') {
    const t = wert.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-').replace(/\s+/g, ' ').trim();
    if (t.length > 1 && !/^(https?:|mailto:|tel:|\/|leaf-\d)/.test(t)) aus.push(t);
    return;
  }
  if (Array.isArray(wert)) return wert.forEach((x) => texte(x, aus));
  if (wert && typeof wert === 'object') {
    const o = wert as Record<string, unknown>;
    // Kriterien als „Lage: Innsbruck“ zusammenhalten
    if (typeof o.k === 'string' && typeof o.v === 'string') return void aus.push(`${o.k}: ${o.v}`);
    for (const [k, v] of Object.entries(o)) if (!WEG.has(k)) texte(v, aus);
  }
}

const cache = new Map<Sprache, Abschnitt[]>();

export function wissen(sprache: Sprache): Abschnitt[] {
  const fertig = cache.get(sprache);
  if (fertig) return fertig;
  const t = inhalt(sprache) as unknown as Record<string, unknown>;
  const nav = inhalt(sprache).nav;
  const titelVon = (s: Seite) => nav.find((n) => n.seite === s)?.text ?? (sprache === 'de' ? 'Startseite' : 'Home');
  const liste: Abschnitt[] = QUELLEN.map(([schluessel, seite], i) => {
    const aus: string[] = [];
    // Konzepte darf Beamy nie als Kundenarbeit ausgeben.
    if (schluessel === 'konzepte') {
      aus.push(
        sprache === 'en'
          ? 'The following are tenverde’s own concepts without a client. They are design studies, not references and not finished products:'
          : 'Das Folgende sind eigene Konzepte von tenverde ohne Auftraggeber. Es sind Entwürfe, keine Referenzen und keine fertigen Produkte:',
      );
    }
    texte(t[schluessel], aus);
    return { id: `a${i + 1}`, seite, titel: titelVon(seite), url: pfad(seite, sprache), text: [...new Set(aus)].join(' · ') };
  });
  const en = sprache === 'en';
  liste.push({
    id: `a${liste.length + 1}`,
    seite: 'kontakt',
    titel: titelVon('kontakt'),
    url: pfad('kontakt', sprache),
    text: en
      ? `Company: ${ADRESSE.firma}, ${ADRESSE.strasse}, ${ADRESSE.ort}, Austria. Email ${EMAIL}. Phone ${TELEFON.anzeige}. WhatsApp ${TELEFON.anzeige} (${WHATSAPP.href}). Telegram ${TELEGRAM.href}. Contact form at the end of every page and on the contact page. Pitch decks, exposés and documents are best sent by email.`
      : `Firma: ${ADRESSE.firma}, ${ADRESSE.strasse}, ${ADRESSE.ort}, Österreich. E-Mail ${EMAIL}. Telefon ${TELEFON.anzeige}. WhatsApp ${TELEFON.anzeige} (${WHATSAPP.href}). Telegram ${TELEGRAM.href}. Kontaktformular am Ende jeder Seite und auf der Kontaktseite. Pitch Decks, Exposés und Unterlagen am besten per E-Mail.`,
  });
  cache.set(sprache, liste);
  return liste;
}

/** Alle Seiten, die Beamy als Knopf öffnen darf, mit Titel. */
export function seiten(sprache: Sprache): Map<string, string> {
  const m = new Map<string, string>();
  for (const a of wissen(sprache)) m.set(a.url, a.titel);
  return m;
}
