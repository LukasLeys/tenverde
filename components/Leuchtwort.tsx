import { createElement, type ReactNode } from 'react';

type Props = { as?: 'h1' | 'h2' | 'h3' | 'p'; id?: string; className?: string; children: string };

/**
 * Setzt jedes Wort als eigenes Element, damit das Unterholz es in Zeigernähe aufleuchten lässt.
 * Enthält der Text Zeilenumbrüche (\n), wird jede Zeile ein eigener Block und bricht nicht weiter um.
 */
export function Leuchtwort({ as = 'h2', id, className, children }: Props) {
  const zeilen = children.split('\n').map((z) => z.split(/[ \t]+/));
  const anzahl = zeilen.flat().length;
  let i = -1;
  const inhalt = zeilen.map((worte, nr) => {
    const teile: ReactNode[] = [];
    worte.forEach((wort, n) => {
      i++;
      const trieb = i === anzahl - 1 && as === 'h1';
      if (n) teile.push(' ');
      teile.push(
        <span key={i} className={trieb ? 'w w--trieb' : 'w'} style={{ ['--i' as string]: i }}>
          {wort}
          {trieb ? <Trieb /> : null}
        </span>,
      );
    });
    if (zeilen.length === 1) return teile;
    // Das Leerzeichen am Zeilenende trennt die Wörter für Vorleseprogramme und beim Kopieren.
    return (
      <span key={`z${nr}`} className="zeile">
        {teile}
        {nr < zeilen.length - 1 ? ' ' : null}
      </span>
    );
  });
  return createElement(as, { id, className, 'data-lit': '' }, inhalt);
}

/** Ein Trieb mit Knoten wächst aus dem letzten Buchstaben jeder Hauptüberschrift. */
function Trieb() {
  return (
    <svg className="trieb" viewBox="0 0 48 64" aria-hidden="true" focusable="false">
      <path className="trieb__stiel" d="M2 62C10 56 14 46 16 36C18 26 24 18 34 12" />
      <path className="trieb__zweig" d="M16 38C22 36 27 38 30 43" />
      <path className="trieb__blatt" d="M34 12C33 6 37 1 44 0C45 7 41 12 34 12Z" />
      <circle className="trieb__knoten" cx="16" cy="37" r="2.2" />
      <circle className="trieb__knoten" cx="30.5" cy="43.5" r="1.8" />
      <circle className="trieb__knoten trieb__knoten--hell" cx="34" cy="12" r="2.4" />
    </svg>
  );
}
