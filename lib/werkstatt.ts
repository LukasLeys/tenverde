import type { Arbeit } from './inhalt';

/**
 * Reihenfolge der Galerie. Dunkle und helle Bilder wechseln sich ab, Arbeiten desselben Kunden stehen auseinander.
 * Den Anfang macht eine echte Arbeit, die farblich zur Seite passt. Konzepte stehen hier ohne Sprachkürzel.
 */
const REIHENFOLGE = [
  'neojuris', 'gruppe', 'konzept-winterzug', 'verein', 'hof',
  'betrieb', 'marke', 'hof-patenschaft', 'konzept-tour', 'kanzlei',
  'foerderfinder', 'konzept-handwerk', 'kryptologen', 'makex-app', 'geschenk',
  'immobily', 'konzept-weinberg', 'foerderkarte', 'marke-produkt', 'beamwerk',
  'konzept-kaffeemuehle', 'vertraege', 'karte', 'konzept-baustoffe', 'verein-demo',
];

const platz = (a: Arbeit) => {
  const i = REIHENFOLGE.indexOf(a.konzept ? a.id.replace(/-(de|en)$/, '') : a.id);
  return i < 0 ? REIHENFOLGE.length : i;
};

/** Ordnet echte Arbeiten und Konzepte nach REIHENFOLGE. Was dort fehlt, kommt ans Ende. */
export function ordne(arbeiten: Arbeit[], konzepte: Arbeit[]): Arbeit[] {
  return [...arbeiten, ...konzepte].sort((a, b) => platz(a) - platz(b));
}
