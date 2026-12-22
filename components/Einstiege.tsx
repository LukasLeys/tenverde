'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Glieder: erscheinen einzeln, sobald sie ins Bild kommen. Wie sie einsteigen, steht unter „Einstiege“ in globals.css */
const GLIEDER = [
  '.section .clearing > :not(dl)',
  '.criteria > div',
  // Kontakt: Feld für Feld, zum Schluss der Knopf
  '.contact h2',
  '.contact .lead',
  '.contact .direkt > li',
  '.contact address',
  '.kf > :not(.kf-zeile, .kf-hp, .kf-fehler, .kf-beamy)',
  '.kf-zeile > .kf-feld',
].join(', ');
/** Auf den Unterseiten zusätzlich. Die Startseite hat mit Rosette, Galerie und Gewächsen schon genug Bewegung. */
const GLIEDER_UNTERSEITEN = [
  '.section h2',
  '.section .lead',
  '.section .prose > p',
  '.section .badge',
  '.section .subhero__actions',
  '.section .list-title',
  '.section address',
  '.beleg',
  '.fragen details',
  '.growths > li',
  '.chips > li',
].join(', ');
/** Adern: eine Linie wächst, und jeder Punkt leuchtet auf, wenn sie ihn erreicht. */
const ADERN = '.vein-list, .principles';

const TAKT = 90;
const WARTEN_HOECHSTENS = 540;
const ADER_DAUER = 1800;
/** Dieselbe Kurve wie --ader-kurve in globals.css */
const KURVE = [0.45, 0.05, 0.35, 1] as const;

/** Zeitpunkt (0 bis 1), zu dem die Kurve den Weg `ziel` (0 bis 1) erreicht hat. */
function zeitFuer(ziel: number): number {
  const [x1, y1, x2, y2] = KURVE;
  const b = (u: number, p1: number, p2: number) => 3 * (1 - u) ** 2 * u * p1 + 3 * (1 - u) * u ** 2 * p2 + u ** 3;
  let von = 0;
  let bis = 1;
  for (let i = 0; i < 20; i++) {
    const u = (von + bis) / 2;
    if (b(u, y1, y2) < ziel) von = u;
    else bis = u;
  }
  return b((von + bis) / 2, x1, x2);
}

function lassWachsen(liste: HTMLElement) {
  const linie = getComputedStyle(liste, '::before');
  const breite = parseFloat(linie.width) || 0;
  const hoehe = parseFloat(linie.height) || 0;
  const quer = breite > hoehe;
  const laenge = Math.max(breite, hoehe, 1);
  const start = parseFloat(quer ? linie.left : linie.top) || 0;
  liste.dataset.richtung = quer ? 'quer' : 'abwaerts';
  liste.style.setProperty('--ader-weg', quer ? `${laenge}px, 0` : `0, ${laenge}px`);
  liste.style.setProperty('--ader-dauer', `${ADER_DAUER}ms`);
  for (const li of liste.children as HTMLCollectionOf<HTMLElement>) {
    const punkt = getComputedStyle(li, '::before');
    const mitte = quer
      ? li.offsetLeft + (parseFloat(punkt.left) || 0) + (parseFloat(punkt.width) || 0) / 2
      : li.offsetTop + (parseFloat(punkt.top) || 0) + (parseFloat(punkt.height) || 0) / 2;
    const weg = Math.min(1, Math.max(0, (mitte - start) / laenge));
    li.style.setProperty('--ader-ab', `${Math.round(zeitFuer(weg) * ADER_DAUER)}ms`);
  }
  liste.dataset.ader = 'waechst';
}

/**
 * Steuert alle Einstiegsanimationen beim Hinscrollen, jede läuft einmal. Was beim Laden schon im Bild steht, bleibt unberührt
 * (dafür gibt es reine CSS-Einstiege im Seitenkopf). Ohne JavaScript und bei reduzierter Bewegung ist alles sofort sichtbar.
 */
export function Einstiege() {
  const pfad = usePathname();

  useEffect(() => {
    const main = document.getElementById('inhalt');
    if (!main || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const startseite = !!main.querySelector('.hero');
    const unterBild = (el: Element) => el.getBoundingClientRect().top >= innerHeight;
    // Kriterienzeilen sind display: contents und haben keine eigene Fläche, darum wird ihr erstes Kind beobachtet.
    const glieder = new Map<Element, HTMLElement>();
    main.querySelectorAll<HTMLElement>(startseite ? GLIEDER : `${GLIEDER}, ${GLIEDER_UNTERSEITEN}`).forEach((el) => {
      const flaeche = el.matches('.criteria > div') ? el.firstElementChild : el;
      if (!flaeche || !unterBild(flaeche)) return;
      el.dataset.glied = 'wartet';
      glieder.set(flaeche, el);
    });
    const adern = [...main.querySelectorAll<HTMLElement>(ADERN)].filter(unterBild);
    adern.forEach((el) => (el.dataset.ader = 'wartet'));

    // Glieder desselben Blocks folgen aufeinander, auch wenn sie gleichzeitig ins Bild kommen.
    const frei = new Map<Element, number>();
    const gliedIo = new IntersectionObserver(
      (eintraege) => {
        const jetzt = performance.now();
        for (const e of eintraege) {
          const el = glieder.get(e.target);
          if (!e.isIntersecting || !el) continue;
          gliedIo.unobserve(e.target);
          const block = el.closest('.clearing, .split > *, .leistung__text, .leistung__bilder, .contact__grid > *, .section') ?? main;
          // Die rechte von zwei Spalten folgt der linken mit kleinem Abstand.
          const versatz = block.matches('.clearing, .contact__formular') && block.getBoundingClientRect().left > innerWidth / 3 ? 180 : 0;
          const ab = Math.max(frei.get(block) ?? 0, jetzt + versatz);
          frei.set(block, ab + TAKT);
          el.style.setProperty('--ab', `${Math.round(Math.min(ab - jetzt, WARTEN_HOECHSTENS + versatz))}ms`);
          el.dataset.glied = 'da';
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    glieder.forEach((_, flaeche) => gliedIo.observe(flaeche));

    const aderIo = new IntersectionObserver(
      (eintraege) => {
        for (const e of eintraege) {
          if (!e.isIntersecting) continue;
          aderIo.unobserve(e.target);
          lassWachsen(e.target as HTMLElement);
        }
      },
      { rootMargin: '0px 0px -28% 0px' },
    );
    adern.forEach((el) => aderIo.observe(el));

    return () => {
      gliedIo.disconnect();
      aderIo.disconnect();
      glieder.forEach((el) => delete el.dataset.glied);
      adern.forEach((el) => delete el.dataset.ader);
    };
  }, [pfad]);

  return null;
}
