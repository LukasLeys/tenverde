import type { Metadata } from 'next';
import Image from 'next/image';
import { FormularKnopf, KontaktBereich, Kriterien, spracheAus } from '@/components/Bausteine';
import { Icon } from '@/components/Blatt';
import { Leuchtwort } from '@/components/Leuchtwort';
import { inhalt, type Arbeit } from '@/lib/inhalt';
import { seitenMeta } from '@/lib/meta';
import { SPRACHEN } from '@/lib/routen';

export function generateStaticParams() {
  return SPRACHEN.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const sprache = await spracheAus(params);
  const t = inhalt(sprache).bauen;
  return seitenMeta('bauen', sprache, t.titel, t.lead);
}

/** Je Leistung zwei echte Arbeiten aus der Galerie (id in t.werkstatt), groß und klein */
const BEISPIELE = [
  { farbe: 'cyan', bilder: ['gruppe', 'marke'] },
  { farbe: 'moss', bilder: ['makex-app', 'verein'] },
  { farbe: 'lilac', bilder: ['foerderfinder', 'betrieb'] },
] as const;

function Beleg({ arbeit, klein }: { arbeit?: Arbeit; klein?: boolean }) {
  if (!arbeit) return null;
  return (
    <figure className={`beleg beleg--${klein ? 'klein' : 'gross'}`}>
      <div className="arbeit__rahmen">
        <div className="arbeit__leiste" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <Image src={`/werkstatt/${arbeit.id}.jpg`} alt="" width={1800} height={1125} sizes={klein ? '(max-width: 860px) 50vw, 24rem' : '(max-width: 860px) 94vw, 42rem'} />
      </div>
      <figcaption>
        <strong>{arbeit.titel}</strong>
        <span>{arbeit.art}</span>
      </figcaption>
    </figure>
  );
}

export default async function ProjekteBauen({ params }: { params: Promise<{ lang: string }> }) {
  const sprache = await spracheAus(params);
  const t = inhalt(sprache);
  const b = t.bauen;

  return (
    <>
      <section className="subhero wrap" aria-labelledby="seite-title">
        <div className="rosette-anchor rosette-anchor--sub" id="rosette" data-art="4" data-farben="1,3,0" data-blaetter="11" aria-hidden="true" />
        <div className="subhero__text" data-calm="">
          <Leuchtwort as="h1" id="seite-title">
            {b.h1}
          </Leuchtwort>
          <p className="lead">{b.lead}</p>
          <div className="subhero__actions">
            <FormularKnopf text={b.cta} art="bloom" />
          </div>
        </div>
      </section>

      <div className="section section--tight wrap leistungen">
        {b.leistungen.map((l, i) => (
          <section key={l.titel} className={`leistung leistung--${BEISPIELE[i].farbe}`} aria-labelledby={`leistung-${i + 1}`}>
            <div className="leistung__text" data-calm="" data-anchor="">
              <Leuchtwort as="h2" id={`leistung-${i + 1}`}>
                {l.titel}
              </Leuchtwort>
              <p className="lead">{l.text}</p>
              <Kriterien liste={l.punkte} />
            </div>
            <div className="leistung__bilder">
              {BEISPIELE[i].bilder.map((id, n) => (
                <Beleg key={id} arbeit={t.werkstatt.find((a) => a.id === id)} klein={n === 1} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="section wrap weg" aria-labelledby="ablauf-title">
        <div className="weg__kopf" data-calm="">
          <Leuchtwort as="h2" id="ablauf-title">
            {b.ablaufH2}
          </Leuchtwort>
          <p className="lead">{b.ablaufLead}</p>
        </div>
        <ol className="vein-list weg__liste" data-calm="" data-anchor="">
          {b.ablauf.map((a) => (
            <li key={a.titel}>
              <h3>{a.titel}</h3>
              <p>{a.text}</p>
              <p className="weg__danach">
                <Icon name="right" />
                <span>{a.danach}</span>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap" aria-labelledby="wege-title">
        <div className="section__head" data-calm="">
          <Leuchtwort as="h2" id="wege-title">
            {b.wegeH2}
          </Leuchtwort>
        </div>
        <ul className="principles">
          {b.wege.map((w) => (
            <li key={w.titel} data-calm="" data-anchor="">
              <h3>{w.titel}</h3>
              <p>{w.text}</p>
              <p className="principles__fuer">{w.fuer}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap fragen" aria-labelledby="fragen-title">
        <Leuchtwort as="h2" id="fragen-title">
          {b.fragenH2}
        </Leuchtwort>
        <div className="fragen__liste" data-calm="">
          {b.fragen.map((f, i) => (
            <details key={f.frage} open={i === 0}>
              <summary>
                <span>{f.frage}</span>
                <Icon name="down" />
              </summary>
              <p>{f.antwort}</p>
            </details>
          ))}
        </div>
      </section>

      <KontaktBereich sprache={sprache} titel={t.start.kontaktH2} anliegen="bauen" />
    </>
  );
}
