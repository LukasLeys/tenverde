import type { Arbeit } from './inhalt';

/** Verteilt die Konzepte gleichmäßig zwischen die echten Arbeiten. Den Anfang macht immer eine echte Arbeit. */
export function mische(arbeiten: Arbeit[], konzepte: Arbeit[]): Arbeit[] {
  const abstand = arbeiten.length / konzepte.length;
  return arbeiten.flatMap((a, i) => {
    const von = Math.floor(i / abstand);
    const bis = Math.floor((i + 1) / abstand);
    return [a, ...konzepte.slice(von, bis)];
  });
}
