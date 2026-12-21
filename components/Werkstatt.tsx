'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Arbeit } from '@/lib/inhalt';
import { Icon } from './Blatt';

type Texte = { zurueck: string; weiter: string; von: string; anonym: string; stufen: string[]; stufeLabel: string };

const STUFEN = ['a', 'b', 'c'] as const;

function farbe(art: string) {
  if (art === 'Website') return 'cyan';
  if (art === 'Software') return 'lilac';
  return 'ice';
}

const zwei = (n: number) => String(n).padStart(2, '0');

/** Galerie der anonymisierten Arbeiten: wischen, mit Pfeiltasten oder mit den Knöpfen durchgehen. */
export function Werkstatt({
  arbeiten,
  texte,
  kopf,
  stufeWaehlbar,
}: {
  arbeiten: Arbeit[];
  texte: Texte;
  kopf: React.ReactNode;
  /** Nur in der Vorschau: zwischen den Stufen der Anonymisierung umschalten. */
  stufeWaehlbar?: boolean;
}) {
  const bahn = useRef<HTMLUListElement>(null);
  const [aktiv, setAktiv] = useState(0);
  const [stufe, setStufe] = useState<(typeof STUFEN)[number]>('b');

  const schritt = useCallback(() => {
    const el = bahn.current;
    const erste = el?.children[0] as HTMLElement | undefined;
    const zweite = el?.children[1] as HTMLElement | undefined;
    if (!erste) return 1;
    return zweite ? zweite.offsetLeft - erste.offsetLeft : erste.offsetWidth;
  }, []);

  useEffect(() => {
    const el = bahn.current;
    if (!el) return;
    const beimScrollen = () => {
      const i = Math.round(el.scrollLeft / schritt());
      setAktiv(Math.max(0, Math.min(arbeiten.length - 1, i)));
    };
    el.addEventListener('scroll', beimScrollen, { passive: true });
    return () => el.removeEventListener('scroll', beimScrollen);
  }, [arbeiten.length, schritt]);

  const gehe = (i: number) => {
    const el = bahn.current;
    if (!el) return;
    const ziel = Math.max(0, Math.min(arbeiten.length - 1, i));
    el.scrollTo({ left: ziel * schritt(), behavior: 'smooth' });
  };

  const tasten = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); gehe(aktiv + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); gehe(aktiv - 1); }
  };

  return (
    <div className="werkstatt" aria-roledescription="carousel">
      <div className="werkstatt__kopf">
        {kopf}
        <div className="werkstatt__steuer">
          <p className="werkstatt__zaehler" aria-live="polite">
            <span>{zwei(aktiv + 1)}</span> {texte.von} {zwei(arbeiten.length)}
          </p>
          <button type="button" className="rund rund--zurueck" onClick={() => gehe(aktiv - 1)} disabled={aktiv === 0} aria-label={texte.zurueck}>
            <Icon name="right" />
          </button>
          <button type="button" className="rund" onClick={() => gehe(aktiv + 1)} disabled={aktiv === arbeiten.length - 1} aria-label={texte.weiter}>
            <Icon name="right" />
          </button>
        </div>
      </div>
      {stufeWaehlbar ? (
        <div className="werkstatt__stufen" role="group" aria-label={texte.stufeLabel}>
          <span>{texte.stufeLabel}</span>
          {STUFEN.map((s, i) => (
            <button key={s} type="button" aria-pressed={stufe === s} onClick={() => setStufe(s)}>
              {texte.stufen[i]}
            </button>
          ))}
        </div>
      ) : null}
      <ul className="werkstatt__bahn" ref={bahn} tabIndex={0} onKeyDown={tasten} aria-label={texte.weiter}>
        {arbeiten.map((a, i) => (
          <li
            key={a.id}
            className={`arbeit arbeit--${farbe(a.art)}${i === aktiv ? ' ist-aktiv' : ''}`}
            aria-roledescription="slide"
            aria-label={`${i + 1} ${texte.von} ${arbeiten.length}`}
            onClick={() => i !== aktiv && gehe(i)}
          >
            <div className="arbeit__rahmen">
              <div className="arbeit__leiste" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>{texte.anonym}</span>
              </div>
              <Image
                src={`/werkstatt/${stufe}/${a.id}.jpg`}
                width={1800}
                height={1125}
                alt={`${a.art}: ${a.titel} (${texte.anonym})`}
                sizes="(max-width: 860px) 86vw, 54rem"
              />
            </div>
            <div className="arbeit__text" data-calm="">
              <div className="arbeit__zeile">
                <span className="pille">{a.art}</span>
                <span className="arbeit__nr">{zwei(i + 1)}</span>
              </div>
              <h3>{a.titel}</h3>
              <p>{a.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
