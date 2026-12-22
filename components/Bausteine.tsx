import Image from 'next/image';
import Link from 'next/link';
import lukasLeys from '@/bilder/lukas-leys.jpg';
import { ADRESSE, EMAIL, TELEFON, TELEGRAM, WHATSAPP, inhalt, type FormAnliegen, type Kriterium, type Projekt } from '@/lib/inhalt';
import { istSprache, pfad, type Sprache } from '@/lib/routen';
import { notFound } from 'next/navigation';
import { Icon } from './Blatt';
import { KontaktFormular } from './KontaktFormular';
import { Leuchtwort } from './Leuchtwort';

/** Liest die Sprache aus den Routenparametern; alles andere ist eine 404. */
export async function spracheAus(params: Promise<{ lang: string }>): Promise<Sprache> {
  const { lang } = await params;
  if (!istSprache(lang)) notFound();
  return lang;
}

export function ExternerLink({
  href,
  children,
  className,
  neuerTab,
  vor,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  neuerTab: string;
  /** Steht vor dem Linktext, z. B. ein Logo. */
  vor?: React.ReactNode;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener">
      {vor}
      <span>{children}</span>
      <span className="sr-only"> {neuerTab}</span>
      <Icon name="arrow" />
    </a>
  );
}

type Vertraulich = { name: string; feld: string; text: string; hinweis: string };

export function Projekte({
  projekte,
  neuerTab,
  websiteFolgt,
  vertraulich,
}: {
  projekte: Projekt[];
  neuerTab: string;
  websiteFolgt: string;
  /** Zusätzliche Karte am Ende, ohne Link: Projekte, die noch nicht genannt werden dürfen. */
  vertraulich?: Vertraulich;
}) {
  return (
    <ul className="growths">
      {projekte.map((p) => (
        <li key={p.name} className={`growth growth--${p.farbe}`} data-bloom="">
          <svg className="species" viewBox="0 0 64 64" aria-hidden="true" data-anchor="">
            <use href={`#${p.art}`} />
          </svg>
          <div className="growth__body" data-calm="">
            <div className="growth__kopf">
              <h3>{p.name}</h3>
              <span className="pille">{p.feld}</span>
            </div>
            <p>{p.text}</p>
            {p.url ? (
              <ExternerLink
                className="ext"
                href={p.url}
                neuerTab={neuerTab}
                vor={p.logo ? <Image className="ext__logo" src={p.logo} alt="" width={24} height={24} /> : null}
              >
                {p.anzeige}
              </ExternerLink>
            ) : (
              <p className="ext ext--bald">{websiteFolgt}</p>
            )}
          </div>
        </li>
      ))}
      {vertraulich ? (
        <li className="growth growth--moss growth--nda" data-bloom="">
          <svg className="species" viewBox="0 0 64 64" aria-hidden="true" data-anchor="">
            <use href="#knospe" />
          </svg>
          <div className="growth__body" data-calm="">
            <div className="growth__kopf">
              <h3>{vertraulich.name}</h3>
              <span className="pille">{vertraulich.feld}</span>
            </div>
            <p>{vertraulich.text}</p>
            <p className="ext ext--nda">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <use href="#ico-lock" />
              </svg>
              {vertraulich.hinweis}
            </p>
          </div>
        </li>
      ) : null}
    </ul>
  );
}

export function Kriterien({ liste }: { liste: Kriterium[] }) {
  return (
    <dl className="criteria">
      {liste.map((k) => (
        <div key={k.k} style={{ display: 'contents' }}>
          <dt>
            <span>{k.k}</span>
          </dt>
          <dd>
            <span>{k.v}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Lichtung({
  id,
  titel,
  farbe,
  children,
  as: Tag = 'h3',
}: {
  id: string;
  titel: string;
  farbe?: 'lilac' | 'ice';
  children: React.ReactNode;
  as?: 'h2' | 'h3';
}) {
  return (
    <article className={`clearing${farbe ? ` clearing--${farbe}` : ''}`} data-calm="" data-anchor="" data-ring="" aria-labelledby={id}>
      <Tag id={id}>{titel}</Tag>
      {children}
    </article>
  );
}

export function MailKnopf({ href, text, lila }: { href: string; text: string; lila?: boolean }) {
  return (
    <a className={`btn btn--glow${lila ? ' btn--lilac' : ''}`} href={href}>
      <span>{text}</span>
      <Icon name="mail" />
    </a>
  );
}

/** Führt zum Kontaktformular am Ende derselben Seite. */
export function FormularKnopf({ text, art = 'glow' }: { text: string; art?: 'glow' | 'bloom' | 'glow btn--lilac' }) {
  return (
    <a className={`btn btn--${art}`} href="#formular">
      <span>{text}</span>
      <Icon name="down" />
    </a>
  );
}

export function WeiterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="textlink" href={href}>
      <span>{children}</span>
      <Icon name="right" />
    </Link>
  );
}

/** WhatsApp, Telegram und Telefon als Knöpfe. */
export function Direktwege({ sprache }: { sprache: Sprache }) {
  const t = inhalt(sprache);
  const k = t.kontakt.schnell;
  return (
    <ul className="direkt">
      <li>
        <a className="btn btn--glow" href={WHATSAPP.mitText(k.whatsappText)} target="_blank" rel="noopener">
          <Icon name="whatsapp" />
          <span>{k.whatsapp}</span>
          <span className="sr-only">{t.ui.neuerTab}</span>
        </a>
      </li>
      <li>
        <a className="btn btn--glow" href={TELEGRAM.href} target="_blank" rel="noopener">
          <Icon name="telegram" />
          <span>{k.telegram}</span>
          <span className="sr-only">{t.ui.neuerTab}</span>
        </a>
      </li>
      <li>
        <a className="btn btn--glow" href={TELEFON.href}>
          <Icon name="phone" />
          <span>{k.anrufen}</span>
        </a>
      </li>
    </ul>
  );
}

/** Kontaktbereich am Ende jeder Inhaltsseite: links die direkten Wege, rechts das Formular. */
export function KontaktBereich({ sprache, titel, anliegen }: { sprache: Sprache; titel: string; anliegen?: FormAnliegen['key'] }) {
  const t = inhalt(sprache);
  const k = t.kontakt;
  return (
    <section className="section contact wrap" id="kontakt" aria-labelledby="kontakt-title">
      <div className="contact__grid">
        <div className="contact__wege" data-calm="" data-anchor="" data-ring="">
          <Leuchtwort as="h2" id="kontakt-title">
            {titel}
          </Leuchtwort>
          <p className="lead">{k.schnell.lead}</p>
          <Direktwege sprache={sprache} />
          <address>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <br />
            <a href={TELEFON.href}>{TELEFON.anzeige}</a>
            <br />
            {ADRESSE.firma}, {ADRESSE.strasse}
            <br />
            {ADRESSE.ort}, {t.ui.land}
          </address>
        </div>
        <div className="contact__formular" id="formular" data-calm="">
          <KontaktFormular t={k.formular} sprache={sprache} start={anliegen} datenschutz={`${pfad('datenschutz', sprache)}#ds-formular`} />
        </div>
      </div>
    </section>
  );
}

export function Portraet({ text }: { text: string }) {
  return (
    <div className="portrait" data-calm="" data-anchor="" data-ring="">
      <Image src={lukasLeys} alt={text} fill sizes="(max-width: 860px) 17rem, 22rem" placeholder="blur" />
    </div>
  );
}
