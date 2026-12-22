import type { Metadata } from 'next';
import { ExternerLink, KontaktBereich, Portraet, Projekte, spracheAus } from '@/components/Bausteine';
import { Leuchtwort } from '@/components/Leuchtwort';
import { inhalt, LINKEDIN } from '@/lib/inhalt';
import { seitenMeta } from '@/lib/meta';
import { SPRACHEN } from '@/lib/routen';

export function generateStaticParams() {
  return SPRACHEN.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const sprache = await spracheAus(params);
  const t = inhalt(sprache).ueber;
  return seitenMeta('ueber', sprache, t.titel, t.text[0]);
}

export default async function UeberMich({ params }: { params: Promise<{ lang: string }> }) {
  const sprache = await spracheAus(params);
  const t = inhalt(sprache);
  const u = t.ueber;

  return (
    <>
      <section className="subhero wrap" aria-labelledby="seite-title">
        <div className="about">
          <Portraet text={u.portraet} />
          <div className="about__text" data-calm="">
            <Leuchtwort as="h1" id="seite-title">
              {u.h1}
            </Leuchtwort>
            <p className="role">{u.rolle}</p>
            <div className="prose about__prose">
              {u.text.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="about__links">
              <ExternerLink className="textlink" href={LINKEDIN} neuerTab={t.ui.neuerTab}>
                {u.linkedin}
              </ExternerLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="projekte-title">
        <div className="section__head" data-calm="">
          <Leuchtwort as="h2" id="projekte-title">
            {u.projekteH2}
          </Leuchtwort>
          <p className="lead">{t.start.projekteLead}</p>
        </div>
        <Projekte projekte={t.projekte} neuerTab={t.ui.neuerTab} websiteFolgt={t.start.websiteFolgt} vertraulich={t.projekteVertraulich} />
      </section>

      <section className="section wrap" aria-labelledby="themen-title">
        <div className="section__head" data-calm="">
          <Leuchtwort as="h2" id="themen-title">
            {u.themenH2}
          </Leuchtwort>
          <ul className="chips">
            {u.themen.map((th) => (
              <li key={th}>{th}</li>
            ))}
          </ul>
        </div>
      </section>

      <KontaktBereich sprache={sprache} titel={t.start.kontaktH2} anliegen="anderes" />
    </>
  );
}
