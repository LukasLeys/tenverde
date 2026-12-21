'use client';

// Beamy: KI-Assistent unten rechts, übernommen von beamwerk.ai (Figur und Ablauf), angepasst an tenverde.
// Antworten kommen von /api/beamy, nur aus den Inhalten dieser Website. Das Gespräch liegt nur im Tab (sessionStorage).
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { BEAMY_OEFFNEN, BEAMY_TEXTE, BEAMY_VORBELEGT, type BeamyTexte } from '@/lib/beamy/texte';
import { pfad, type Sprache } from '@/lib/routen';

type Quelle = { titel: string; url: string };
type Knopf = { id: string; text: string; url: string; felder?: { anliegen: string; nachricht: string } };
type Nachricht = { rolle: 'nutzer' | 'beamy'; text: string; quellen?: Quelle[]; aktionen?: Knopf[]; folgefragen?: string[]; fehler?: boolean; lokal?: boolean };
type Gespraech = { nachrichten: Nachricht[]; nr: number; angeboten?: boolean; gesendet?: boolean };
type Zustand = 'ruhe' | 'hallo' | 'denkt' | 'spricht';
type Karte = null | 'laedt' | { zusammenfassung: string; anliegen: string };

const SPEICHER = 'tv-beamy', GRUSS = 'tv-beamy-gruss', ENDPUNKT = '/api/beamy';
const KNOEPFE = new Set(['formular', 'projekt', 'whatsapp', 'telegram', 'seite_oeffnen', 'kontakt_vorbereiten']);
const intern = (url: string) => /^\/(?!\/)/.test(url);
const extern = (url: string) => /^https:\/\/(wa|t)\.me\//.test(url);

/* ---------- Figur: Punkt-Tafel mit Antenne, Augen (je 3×3) und Mund (2×5) aus Leuchtpunkten ---------- */
const AUGE = { offen: [1, 1, 1, 1, 1, 1, 1, 1, 1], zu: [0, 0, 0, 1, 1, 1, 0, 0, 0], froh: [0, 1, 0, 1, 0, 1, 0, 0, 0], oben: [1, 1, 1, 1, 1, 1, 0, 0, 0] };
const MUND = { ruhe: [0, 1, 1, 1, 0, 0, 0, 0, 0, 0], froh: [1, 0, 0, 0, 1, 0, 1, 1, 1, 0], offen: [0, 1, 1, 1, 0, 0, 1, 1, 1, 0], zu: [0, 0, 0, 0, 0, 0, 1, 1, 1, 0] };

function BeamyFigur({ zustand }: { zustand: Zustand }) {
  const [takt, setTakt] = useState(0);
  const [blinzelt, setBlinzelt] = useState(false);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setTakt(0);
    if (zustand === 'ruhe') {
      let zu: ReturnType<typeof setTimeout>;
      const i = setInterval(() => {
        setBlinzelt(true);
        zu = setTimeout(() => setBlinzelt(false), 180);
      }, 4200);
      return () => {
        clearInterval(i);
        clearTimeout(zu);
        setBlinzelt(false);
      };
    }
    const i = setInterval(() => setTakt((x) => x + 1), 260);
    return () => clearInterval(i);
  }, [zustand]);

  let auge: keyof typeof AUGE = 'offen', mund: keyof typeof MUND = 'ruhe';
  if (zustand === 'ruhe') auge = blinzelt ? 'zu' : 'offen';
  else if (zustand === 'hallo') [auge, mund] = ['froh', 'froh'];
  else if (zustand === 'denkt') [auge, mund] = ['oben', 'zu'];
  else [auge, mund] = [takt % 16 === 15 ? 'zu' : 'offen', takt % 2 ? 'offen' : 'ruhe'];

  const punkte = (ox: number) =>
    AUGE[auge].map((an, i) => <circle key={i} className="px" cx={ox + (i % 3) * 8} cy={42 + Math.floor(i / 3) * 8} r="3.4" fill="#C9CCFF" opacity={an ? 1 : 0.12} />);
  return (
    <svg className={`by-fig st-${zustand}`} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g className="denk">
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={84 + i * 9} cy="5" r="3.2" fill="#7073FF" />
        ))}
      </g>
      <g className="koerper">
        <rect x="14" y="18" width="92" height="84" rx="26" fill="#000929" />
        <rect x="14" y="18" width="92" height="84" rx="26" fill="none" stroke="#3E40C9" strokeWidth="2.5" />
        <circle cx="60" cy="11" r="4.5" fill="#7073FF" />
        <line x1="60" y1="15" x2="60" y2="18" stroke="#7073FF" strokeWidth="3" />
        {punkte(33)}
        {punkte(71)}
        {MUND[mund].map((an, i) => (
          <circle key={i} className="px" cx={44 + (i % 5) * 8} cy={74 + Math.floor(i / 5) * 7} r="3" fill="#9DB0FF" opacity={an ? 1 : 0.12} />
        ))}
      </g>
    </svg>
  );
}

async function post(daten: Record<string, unknown>) {
  const r = await fetch(ENDPUNKT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) });
  return r.json().catch(() => ({ ok: false }));
}

export function Beamy({ sprache }: { sprache: Sprache }) {
  const T: BeamyTexte = BEAMY_TEXTE[sprache];
  const [offen, setOffen] = useState(false);
  const [g, setG] = useState<Gespraech>({ nachrichten: [], nr: 0 });
  const [geladen, setGeladen] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [text, setText] = useState('');
  const [zustand, setZustand] = useState<Zustand>('ruhe');
  const [gruss, setGruss] = useState(false);
  const [angebot, setAngebot] = useState(false);
  const [karte, setKarte] = useState<Karte>(null);
  const verlaufRef = useRef<HTMLDivElement>(null);
  const eingabeRef = useRef<HTMLTextAreaElement>(null);
  const knopfRef = useRef<HTMLButtonElement>(null);
  const fensterRef = useRef<HTMLElement>(null);
  const vorher = useRef<Element | null>(null);
  const gRef = useRef(g);
  gRef.current = g;
  const offenRef = useRef(offen);
  offenRef.current = offen;

  // Gespräch aus dem Tab laden und bei jeder Änderung merken
  useEffect(() => {
    try {
      const alt = JSON.parse(sessionStorage.getItem(SPEICHER) || 'null');
      if (alt && Array.isArray(alt.nachrichten)) setG(alt);
    } catch {}
    setGeladen(true);
  }, []);
  useEffect(() => {
    if (!geladen) return;
    try {
      sessionStorage.setItem(SPEICHER, JSON.stringify(g));
    } catch {}
  }, [g, geladen]);

  const kurzZeigen = useCallback((st: Zustand, ms: number) => {
    setZustand(st);
    setTimeout(() => setZustand('ruhe'), ms);
  }, []);

  // Gruß nach ein paar Sekunden, einmal je Tab, nur auf breiten Bildschirmen
  useEffect(() => {
    let schon = false;
    try {
      schon = !!sessionStorage.getItem(GRUSS);
    } catch {}
    if (schon || !matchMedia('(min-width: 700px)').matches) return;
    const uhr = setTimeout(() => {
      let gesehen = false;
      try {
        gesehen = !!sessionStorage.getItem(GRUSS);
      } catch {}
      if (gesehen || offenRef.current) return;
      setGruss(true);
      kurzZeigen('hallo', 1600);
    }, 6000);
    return () => clearTimeout(uhr);
  }, [kurzZeigen]);
  const grussWeg = () => {
    setGruss(false);
    try {
      sessionStorage.setItem(GRUSS, '1');
    } catch {}
  };

  // Ans Ende scrollen, wenn etwas dazukommt
  useEffect(() => {
    const v = verlaufRef.current;
    if (v) v.scrollTop = v.scrollHeight;
  }, [g.nachrichten.length, laeuft, karte, angebot, offen]);

  const frage = useCallback(
    async (roh: string) => {
      const f = roh.trim();
      if (!f || laeuft) return;
      const aktuell = gRef.current;
      const verlauf = aktuell.nachrichten.filter((n) => !n.fehler && !n.lokal).slice(-8).map((n) => ({ rolle: n.rolle, text: n.text }));
      setAngebot(false);
      setG((x) => ({ ...x, nachrichten: [...x.nachrichten, { rolle: 'nutzer', text: f }] }));
      setText('');
      setLaeuft(true);
      setZustand('denkt');
      let a: Nachricht, anbieten = false;
      try {
        const d = await post({ frage: f, verlauf, sprache, nr: aktuell.nr });
        a = d?.ok
          ? { rolle: 'beamy', text: d.antwort, quellen: d.quellen || [], aktionen: d.aktionen || [], folgefragen: d.folgefragen || [] }
          : { rolle: 'beamy', fehler: true, text: d?.fehler || T.fehler };
        anbieten = !!d?.ok && d.senden === 'anbieten';
      } catch {
        a = { rolle: 'beamy', fehler: true, text: T.keineVerbindung };
      }
      setG((x) => ({ ...x, nr: a.fehler ? x.nr : x.nr + 1, nachrichten: [...x.nachrichten, a] }));
      setLaeuft(false);
      if (a.fehler) setZustand('ruhe');
      else kurzZeigen('spricht', 1400);
      if (anbieten && !aktuell.angeboten && !aktuell.gesendet) {
        setAngebot(true);
        setG((x) => ({ ...x, angeboten: true }));
      }
      eingabeRef.current?.focus();
    },
    [laeuft, sprache, T, kurzZeigen],
  );

  const oeffne = useCallback(
    (ersteFrage?: string) => {
      vorher.current = document.activeElement;
      grussWeg();
      setOffen(true);
      kurzZeigen('hallo', 1600);
      setTimeout(() => eingabeRef.current?.focus(), 30);
      if (ersteFrage) setTimeout(() => frage(ersteFrage), 60);
    },
    [kurzZeigen, frage],
  );
  const schliesse = () => {
    setOffen(false);
    const z = vorher.current;
    setTimeout(() => ((z instanceof HTMLElement && document.contains(z) ? z : knopfRef.current) as HTMLElement | null)?.focus(), 0);
  };

  // Andere Teile der Seite (z. B. „Beamy fragen“ auf der Kontaktseite) öffnen das Fenster
  useEffect(() => {
    const h = (e: Event) => oeffne((e as CustomEvent<{ frage?: string }>).detail?.frage);
    window.addEventListener(BEAMY_OEFFNEN, h);
    return () => window.removeEventListener(BEAMY_OEFFNEN, h);
  }, [oeffne]);

  const hinweis = (text: string, fehler = false) => setG((x) => ({ ...x, nachrichten: [...x.nachrichten, { rolle: 'beamy', text, lokal: true, fehler }] }));

  const zusammenfassenStart = async () => {
    setAngebot(false);
    const verlauf = g.nachrichten
      .filter((n) => !n.fehler && !n.lokal)
      .slice(-16)
      .map((n) => ({ rolle: n.rolle, text: n.text.slice(0, n.rolle === 'nutzer' ? 600 : 500) }));
    if (!verlauf.some((n) => n.rolle === 'nutzer')) return hinweis(T.kurzerHand);
    setKarte('laedt');
    setZustand('denkt');
    try {
      const d = await post({ art: 'zusammenfassen', verlauf, sprache });
      setZustand('ruhe');
      if (!d?.ok) {
        setKarte(null);
        return hinweis(d?.fehler || T.fehler, true);
      }
      setKarte({ zusammenfassung: d.zusammenfassung, anliegen: d.anliegen || '' });
    } catch {
      setZustand('ruhe');
      setKarte(null);
      hinweis(T.fehler, true);
    }
  };

  // Am Handy deckt das Fenster die Seite zu: Wer einem Link darin folgt, soll die Seite sehen.
  const linkGeklickt = () => {
    if (matchMedia('(max-width: 560px)').matches) setOffen(false);
  };

  const vorbelegen = (k: Knopf) => {
    try {
      sessionStorage.setItem(BEAMY_VORBELEGT, JSON.stringify({ ...k.felder, zeit: Date.now() }));
    } catch {}
    window.dispatchEvent(new Event(BEAMY_VORBELEGT));
    hinweis(T.vorbelegt);
    linkGeklickt();
  };

  // Am Handy füllt das Fenster den Bildschirm: Dort bleibt der Fokus im Fenster.
  const tasten = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      return schliesse();
    }
    if (e.key !== 'Tab' || !matchMedia('(max-width: 560px)').matches || !fensterRef.current) return;
    const f = Array.from(fensterRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),textarea,input')).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) {
      e.preventDefault();
      f[f.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
      e.preventDefault();
      f[0].focus();
    }
  };

  const absenden = (e: FormEvent) => {
    e.preventDefault();
    void frage(text);
  };

  const letzte = g.nachrichten.length - 1;
  const leisteZeigen = !g.gesendet && !karte && g.nachrichten.some((n) => n.rolle === 'beamy' && !n.fehler && !n.lokal);
  const datenschutz = `${pfad('datenschutz', sprache)}#ds-beamy`;

  return (
    <>
      {!offen && (
        <button ref={knopfRef} type="button" className="by-knopf" aria-label={T.oeffnen} aria-haspopup="dialog" aria-expanded="false" onClick={() => oeffne()}>
          <BeamyFigur zustand={zustand} />
        </button>
      )}
      {gruss && !offen && (
        <div className="by-gruss" role="status">
          {T.gruss}
          <button type="button" aria-label={T.grussZu} onClick={grussWeg}>
            ×
          </button>
        </div>
      )}
      {offen && (
        <section ref={fensterRef} className="by-fenster" role="dialog" aria-labelledby="by-titel" onKeyDown={tasten}>
          <div className="by-kopf">
            <BeamyFigur zustand={zustand} />
            <div>
              <b id="by-titel">Beamy</b>
              <small>{T.untertitel}</small>
            </div>
            <button type="button" className="by-zu" aria-label={T.schliessen} onClick={schliesse}>
              ×
            </button>
          </div>
          <div className="by-verlauf" ref={verlaufRef} role="log" aria-live="polite">
            <div className="by-n b">{T.einstieg}</div>
            <p className="by-hinweis">
              {T.hinweis} <Link href={datenschutz}>{T.datenschutz}</Link>
            </p>
            {g.nachrichten.map((n, i) => (
              <Eintrag key={i} n={n} letzte={i === letzte && !laeuft} T={T} frage={frage} vorbelegen={vorbelegen} linkGeklickt={linkGeklickt} />
            ))}
            {!g.nachrichten.length && (
              <div className="by-vorschlaege">
                {T.vorschlaege.map((v) => (
                  <button key={v} type="button" className="by-vorschlag" onClick={() => frage(v)}>
                    {v}
                  </button>
                ))}
              </div>
            )}
            {laeuft && (
              <div className="by-n b" aria-busy="true">
                {T.denkt}
              </div>
            )}
            {angebot && !karte && (
              <div className="by-angebot">
                <p>{T.angebot}</p>
                <div className="by-aktionen">
                  <button type="button" className="by-aktion" onClick={zusammenfassenStart}>
                    {T.ja}
                  </button>
                  <button
                    type="button"
                    className="by-aktion zwei"
                    onClick={() => {
                      setAngebot(false);
                      eingabeRef.current?.focus();
                    }}
                  >
                    {T.nein}
                  </button>
                </div>
              </div>
            )}
            {karte === 'laedt' && (
              <div className="by-n b" aria-busy="true">
                {T.fasst}
              </div>
            )}
            {karte && karte !== 'laedt' && (
              <SendeKarte
                T={T}
                sprache={sprache}
                daten={karte}
                datenschutz={datenschutz}
                fertig={(meldung) => {
                  setKarte(null);
                  if (meldung) {
                    setG((x) => ({ ...x, gesendet: true }));
                    hinweis(meldung);
                  } else hinweis(T.abgebrochen);
                  eingabeRef.current?.focus();
                }}
              />
            )}
          </div>
          {leisteZeigen && (
            <div className="by-leiste">
              <button type="button" onClick={zusammenfassenStart}>
                {T.uebergabe}
              </button>
            </div>
          )}
          <form className="by-form" onSubmit={absenden}>
            <label htmlFor="by-eingabe" className="sr-only">
              {T.eingabe}
            </label>
            <textarea
              id="by-eingabe"
              ref={eingabeRef}
              rows={1}
              maxLength={600}
              placeholder={T.platzhalter}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void frage(text);
                }
              }}
            />
            <button type="submit" className="by-senden" aria-label={T.senden} disabled={laeuft}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Eintrag({
  n,
  letzte,
  T,
  frage,
  vorbelegen,
  linkGeklickt,
}: {
  n: Nachricht;
  letzte: boolean;
  T: BeamyTexte;
  frage: (t: string) => void;
  vorbelegen: (k: Knopf) => void;
  linkGeklickt: () => void;
}) {
  const quellen = (n.quellen || []).filter((q) => intern(q.url) && q.titel).slice(0, 2);
  const aktionen = (n.aktionen || []).filter((k) => KNOEPFE.has(k.id) && k.text && (intern(k.url) || extern(k.url))).slice(0, 2);
  return (
    <>
      <div className={`by-n ${n.rolle === 'nutzer' ? 'u' : n.fehler ? 'b f' : 'b'}`}>
        {n.text}
        {quellen.length > 0 && (
          <div className="by-quellen">
            {T.mehr}
            {quellen.map((q, i) => (
              <span key={q.url}>
                {i > 0 && ', '}
                <Link href={q.url} onClick={linkGeklickt}>
                  {q.titel}
                </Link>
              </span>
            ))}
          </div>
        )}
      </div>
      {aktionen.length > 0 && (
        <div className="by-aktionen">
          {aktionen.map((k, i) =>
            extern(k.url) ? (
              <a key={k.id} className={`by-aktion${i ? ' zwei' : ''}`} href={k.url} target="_blank" rel="noopener">
                {k.text}
              </a>
            ) : (
              <Link key={k.id} className={`by-aktion${i ? ' zwei' : ''}`} href={k.url} onClick={k.id === 'kontakt_vorbereiten' ? () => vorbelegen(k) : linkGeklickt}>
                {k.text}
              </Link>
            ),
          )}
        </div>
      )}
      {letzte && n.folgefragen && n.folgefragen.length > 0 && (
        <div className="by-folge">
          {n.folgefragen.slice(0, 3).map((f) => (
            <button key={f} type="button" className="by-vorschlag" onClick={() => frage(f)}>
              {f}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function SendeKarte({
  T,
  sprache,
  daten,
  datenschutz,
  fertig,
}: {
  T: BeamyTexte;
  sprache: Sprache;
  daten: { zusammenfassung: string; anliegen: string };
  datenschutz: string;
  fertig: (meldung?: string) => void;
}) {
  const [w, setW] = useState({ zusammenfassung: daten.zusammenfassung, name: '', email: '', telefon: '', rueckruf: false, datenschutz: false, website: '' });
  const [fehler, setFehler] = useState<{ feld?: string; text: string } | null>(null);
  const [sendet, setSendet] = useState(false);
  const zfRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    formRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    zfRef.current?.focus();
  }, []);
  const setze = (k: keyof typeof w, v: string | boolean) => setW((x) => ({ ...x, [k]: v }));

  const falsch = (feld: string) => {
    setFehler({ feld, text: T.felder[feld] || T.fehler });
    const id = feld === 'kontakt' ? 'email' : feld;
    setTimeout(() => (document.getElementById(`by-k-${id}`) as HTMLElement | null)?.focus(), 0);
  };

  const senden = async (e: FormEvent) => {
    e.preventDefault();
    setFehler(null);
    const m = w.email.trim(), t = w.telefon.trim();
    if (!w.name.trim()) return falsch('name');
    if (!m && !t) return falsch('kontakt');
    if (m && !MAIL.test(m)) return falsch('email');
    if (w.rueckruf && !t) return falsch('telefon');
    if (w.zusammenfassung.trim().length < 10) return falsch('zusammenfassung');
    if (!w.datenschutz) return falsch('datenschutz');
    setSendet(true);
    try {
      const r = await post({ art: 'senden', sprache, ...w, email: m, telefon: t, anliegen: daten.anliegen });
      if (r?.ok) return fertig(r.meldung);
      setSendet(false);
      if (r?.felder?.length) falsch(r.felder[0]);
      else setFehler({ text: r?.fehler || T.fehler });
    } catch {
      setSendet(false);
      setFehler({ text: T.fehler });
    }
  };

  const ungueltig = (f: string) => (fehler?.feld === f || (fehler?.feld === 'kontakt' && (f === 'email' || f === 'telefon')) ? true : undefined);
  return (
    <form ref={formRef} className="by-karte" noValidate aria-labelledby="by-k-h" onSubmit={senden}>
      <p className="by-k-h" id="by-k-h">
        {T.karteTitel}
      </p>
      <p className="by-k-e">{T.karteErkl}</p>
      <label htmlFor="by-k-zusammenfassung">{T.zf}</label>
      <textarea
        id="by-k-zusammenfassung"
        ref={zfRef}
        maxLength={3000}
        value={w.zusammenfassung}
        aria-invalid={ungueltig('zusammenfassung')}
        onChange={(e) => setze('zusammenfassung', e.target.value)}
      />
      <label htmlFor="by-k-name">{T.name}</label>
      <input id="by-k-name" type="text" autoComplete="name" maxLength={120} value={w.name} aria-invalid={ungueltig('name')} onChange={(e) => setze('name', e.target.value)} />
      <div className="by-k-z">
        <div>
          <label htmlFor="by-k-email">{T.email}</label>
          <input
            id="by-k-email"
            type="email"
            autoComplete="email"
            maxLength={200}
            value={w.email}
            aria-describedby="by-k-kh"
            aria-invalid={ungueltig('email')}
            onChange={(e) => setze('email', e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="by-k-telefon">{T.telefon}</label>
          <input
            id="by-k-telefon"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            value={w.telefon}
            aria-describedby="by-k-kh"
            aria-invalid={ungueltig('telefon')}
            onChange={(e) => setze('telefon', e.target.value)}
          />
        </div>
      </div>
      <p className="by-k-e" id="by-k-kh" style={{ margin: '4px 0 0' }}>
        {T.kontaktHinweis}
      </p>
      <label className="by-k-c">
        <input type="checkbox" checked={w.rueckruf} onChange={(e) => setze('rueckruf', e.target.checked)} />
        {T.rueckruf}
      </label>
      <label className="by-k-c">
        <input id="by-k-datenschutz" type="checkbox" checked={w.datenschutz} aria-invalid={ungueltig('datenschutz')} onChange={(e) => setze('datenschutz', e.target.checked)} />
        <span>
          {T.ds}{' '}
          <a href={datenschutz} target="_blank" rel="noopener">
            {T.datenschutz}
          </a>
        </span>
      </label>
      <input className="by-k-hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={w.website} onChange={(e) => setze('website', e.target.value)} />
      <p className="by-k-f" role="alert">
        {fehler?.text}
      </p>
      <div className="by-k-b">
        <button type="submit" disabled={sendet}>
          {sendet ? T.sendet : T.absenden}
        </button>
        <button type="button" className="zwei" disabled={sendet} onClick={() => fertig()}>
          {T.abbrechen}
        </button>
      </div>
    </form>
  );
}
