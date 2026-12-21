'use client';

// Kontaktformular: schickt die Angaben an /api/kontakt (E-Mail an tenverde, nichts wird gespeichert).
// Vorbelegung: ?anliegen=bauen in der Adresse wählt das Anliegen; Beamy kann Anliegen und Nachricht eintragen.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BEAMY_VORBELEGT } from '@/lib/beamy/texte';
import type { inhalt } from '@/lib/inhalt';
import type { Sprache } from '@/lib/routen';

type Texte = ReturnType<typeof inhalt>['kontakt']['formular'];
type Anliegen = Texte['anliegenListe'][number]['key'];

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TEL = /^\+?[\d\s/()-]{5,}$/;

export function KontaktFormular({ t, sprache, datenschutz, start = 'bauen' }: { t: Texte; sprache: Sprache; datenschutz: string; start?: Anliegen }) {
  const leer = { anliegen: start as Anliegen, name: '', firma: '', email: '', telefon: '', nachricht: '', datenschutz: false, website: '' };
  const [w, setW] = useState(leer);
  const [vonBeamy, setVonBeamy] = useState(false);
  const [fehler, setFehler] = useState<{ feld?: string; text: string } | null>(null);
  const [stand, setStand] = useState<'offen' | 'sendet' | 'gesendet'>('offen');
  const dankeRef = useRef<HTMLDivElement>(null);
  const setze = <K extends keyof typeof w>(k: K, v: (typeof w)[K]) => setW((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    const anliegen = new URLSearchParams(location.search).get('anliegen');
    if (anliegen && t.anliegenListe.some((a) => a.key === anliegen)) setW((x) => ({ ...x, anliegen: anliegen as Anliegen }));
    const ausBeamy = () => {
      try {
        const d = JSON.parse(sessionStorage.getItem(BEAMY_VORBELEGT) || 'null');
        if (!d || Date.now() - d.zeit > 30 * 60e3) return;
        sessionStorage.removeItem(BEAMY_VORBELEGT);
        setW((x) => ({
          ...x,
          anliegen: t.anliegenListe.some((a) => a.key === d.anliegen) ? d.anliegen : x.anliegen,
          nachricht: typeof d.nachricht === 'string' ? d.nachricht : x.nachricht,
        }));
        setVonBeamy(true);
        setStand('offen');
      } catch {}
    };
    ausBeamy();
    window.addEventListener(BEAMY_VORBELEGT, ausBeamy);
    return () => window.removeEventListener(BEAMY_VORBELEGT, ausBeamy);
  }, [t.anliegenListe]);

  useEffect(() => {
    if (stand === 'gesendet') dankeRef.current?.focus();
  }, [stand]);

  const falsch = (feld: string, text?: string) => {
    setFehler({ feld, text: text || t.fehler[feld] || t.fehler.allgemein });
    setTimeout(() => document.getElementById(`kf-${feld}`)?.focus(), 0);
  };

  const senden = async (e: FormEvent) => {
    e.preventDefault();
    setFehler(null);
    if (!w.name.trim()) return falsch('name');
    if (!MAIL.test(w.email.trim())) return falsch('email');
    if (w.telefon.trim() && !TEL.test(w.telefon.trim())) return falsch('telefon');
    if (w.nachricht.trim().length < 10) return falsch('nachricht');
    if (!w.datenschutz) return falsch('datenschutz');
    setStand('sendet');
    try {
      const r = await fetch('/api/kontakt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...w, sprache, vonBeamy }),
      });
      const d = await r.json().catch(() => ({ ok: false }));
      if (d.ok) {
        setStand('gesendet');
        setW(leer);
        setVonBeamy(false);
        return;
      }
      setStand('offen');
      if (d.felder?.length) falsch(d.felder[0]);
      else setFehler({ text: d.fehler || t.fehler.allgemein });
    } catch {
      setStand('offen');
      setFehler({ text: t.fehler.allgemein });
    }
  };

  if (stand === 'gesendet')
    return (
      <div className="kf-danke" ref={dankeRef} tabIndex={-1} role="status">
        <h3>{t.dankeH}</h3>
        <p>{t.danke}</p>
        <button type="button" className="btn btn--glow" onClick={() => setStand('offen')}>
          <span>{t.noch}</span>
        </button>
      </div>
    );

  const ungueltig = (f: string) => (fehler?.feld === f ? true : undefined);
  const fehlerId = (f: string) => (fehler?.feld === f ? 'kf-fehler' : undefined);
  return (
    <form className="kf" noValidate onSubmit={senden}>
      {vonBeamy && (
        <p className="kf-beamy" role="status">
          {t.vorbelegt}
        </p>
      )}
      <fieldset className="kf-anliegen">
        <legend>{t.anliegen}</legend>
        <div className="kf-pillen">
          {t.anliegenListe.map((a) => (
            <label key={a.key} className="kf-pille">
              <input type="radio" name="anliegen" value={a.key} checked={w.anliegen === a.key} onChange={() => setze('anliegen', a.key)} />
              <span>{a.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="kf-zeile">
        <div className="kf-feld">
          <label htmlFor="kf-name">{t.name}</label>
          <input id="kf-name" type="text" autoComplete="name" maxLength={120} value={w.name} aria-invalid={ungueltig('name')} aria-describedby={fehlerId('name')} onChange={(e) => setze('name', e.target.value)} />
        </div>
        <div className="kf-feld">
          <label htmlFor="kf-firma">
            {t.firma} <span className="kf-opt">({t.optional})</span>
          </label>
          <input id="kf-firma" type="text" autoComplete="organization" maxLength={160} value={w.firma} onChange={(e) => setze('firma', e.target.value)} />
        </div>
      </div>
      <div className="kf-zeile">
        <div className="kf-feld">
          <label htmlFor="kf-email">{t.email}</label>
          <input id="kf-email" type="email" autoComplete="email" maxLength={200} value={w.email} aria-invalid={ungueltig('email')} aria-describedby={fehlerId('email')} onChange={(e) => setze('email', e.target.value)} />
        </div>
        <div className="kf-feld">
          <label htmlFor="kf-telefon">
            {t.telefon} <span className="kf-opt">({t.optional})</span>
          </label>
          <input id="kf-telefon" type="tel" autoComplete="tel" maxLength={40} value={w.telefon} aria-invalid={ungueltig('telefon')} aria-describedby={fehlerId('telefon')} onChange={(e) => setze('telefon', e.target.value)} />
        </div>
      </div>
      <div className="kf-feld">
        <label htmlFor="kf-nachricht">{t.nachricht}</label>
        <textarea
          id="kf-nachricht"
          rows={6}
          maxLength={5000}
          placeholder={t.platzhalter[w.anliegen]}
          value={w.nachricht}
          aria-invalid={ungueltig('nachricht')}
          aria-describedby={fehlerId('nachricht')}
          onChange={(e) => setze('nachricht', e.target.value)}
        />
      </div>
      <label className="kf-check">
        <input id="kf-datenschutz" type="checkbox" checked={w.datenschutz} aria-invalid={ungueltig('datenschutz')} aria-describedby={fehlerId('datenschutz')} onChange={(e) => setze('datenschutz', e.target.checked)} />
        <span>
          {t.datenschutz} <a href={datenschutz}>{t.datenschutzLink}</a>
        </span>
      </label>
      <input className="kf-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={w.website} onChange={(e) => setze('website', e.target.value)} />
      <p className="kf-fehler" id="kf-fehler" role="alert">
        {fehler?.text}
      </p>
      <button type="submit" className="btn btn--bloom" disabled={stand === 'sendet'}>
        <span>{stand === 'sendet' ? t.sendet : t.senden}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <use href="#ico-right" />
        </svg>
      </button>
    </form>
  );
}
