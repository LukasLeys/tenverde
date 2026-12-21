'use client';

import { useEffect, useState } from 'react';

// Schriftprobe nur für die Vorschau: Überschrift- und Textschrift auf der echten Seite umschalten.
// Die Wahl bleibt im Browser gespeichert (localStorage), die Live-Seite ist davon nicht betroffen.

const SCHRIFTEN: Record<string, string> = {
  Geist: 'var(--f-geist)',
  Inter: "'Inter Variable'",
  'Inter Tight': "'Inter Tight Variable'",
  Manrope: "'Manrope Variable'",
  'Plus Jakarta Sans': "'Plus Jakarta Sans Variable'",
  'DM Sans': "'DM Sans Variable'",
  'Space Grotesk': "'Space Grotesk Variable'",
  Sora: "'Sora Variable'",
  Outfit: "'Outfit Variable'",
  Urbanist: "'Urbanist Variable'",
  Onest: "'Onest Variable'",
  Figtree: "'Figtree Variable'",
  'Instrument Sans': "'Instrument Sans Variable'",
  'Bricolage Grotesque': "'Bricolage Grotesque Variable'",
  'Hanken Grotesk': "'Hanken Grotesk Variable'",
  'Schibsted Grotesk': "'Schibsted Grotesk Variable'",
  Jost: "'Jost Variable'",
  Archivo: "'Archivo Variable'",
  'Red Hat Display': "'Red Hat Display Variable'",
  Lexend: "'Lexend Variable'",
  'Albert Sans': "'Albert Sans Variable'",
  'Funnel Display': "'Funnel Display Variable'",
  Geologica: "'Geologica Variable'",
  'Host Grotesk': "'Host Grotesk Variable'",
  'Mona Sans': "'Mona Sans Variable'",
  Unbounded: "'Unbounded Variable'",
  Syne: "'Syne Variable'",
  Fraunces: "'Fraunces Variable'",
  Newsreader: "'Newsreader Variable'",
  'Playfair Display': "'Playfair Display Variable'",
  'Instrument Serif': "'Instrument Serif'",
  'Geist Mono': "'Geist Mono Variable'",
};

type Wahl = { titel: string; text: string; gewicht: number; sperrung: number };

// Kombinationen zum schnellen Durchklicken: Überschrift / Text, Strichstärke, Laufweite der Überschrift.
const PAARE: Wahl[] = [
  { titel: 'Geist', text: 'Geist', gewicht: 300, sperrung: -0.045 },
  { titel: 'Inter Tight', text: 'Inter', gewicht: 400, sperrung: -0.04 },
  { titel: 'Manrope', text: 'Manrope', gewicht: 400, sperrung: -0.04 },
  { titel: 'Plus Jakarta Sans', text: 'Plus Jakarta Sans', gewicht: 400, sperrung: -0.04 },
  { titel: 'Space Grotesk', text: 'Inter', gewicht: 400, sperrung: -0.035 },
  { titel: 'Sora', text: 'DM Sans', gewicht: 300, sperrung: -0.04 },
  { titel: 'Bricolage Grotesque', text: 'Instrument Sans', gewicht: 400, sperrung: -0.04 },
  { titel: 'Mona Sans', text: 'Mona Sans', gewicht: 400, sperrung: -0.035 },
  { titel: 'Host Grotesk', text: 'Host Grotesk', gewicht: 300, sperrung: -0.04 },
  { titel: 'Funnel Display', text: 'Albert Sans', gewicht: 400, sperrung: -0.035 },
  { titel: 'Outfit', text: 'Outfit', gewicht: 300, sperrung: -0.03 },
  { titel: 'Urbanist', text: 'Urbanist', gewicht: 400, sperrung: -0.03 },
  { titel: 'Onest', text: 'Onest', gewicht: 400, sperrung: -0.04 },
  { titel: 'Schibsted Grotesk', text: 'Hanken Grotesk', gewicht: 400, sperrung: -0.04 },
  { titel: 'Geologica', text: 'Geologica', gewicht: 300, sperrung: -0.04 },
  { titel: 'Red Hat Display', text: 'Figtree', gewicht: 400, sperrung: -0.035 },
  { titel: 'Unbounded', text: 'Onest', gewicht: 300, sperrung: -0.04 },
  { titel: 'Syne', text: 'Figtree', gewicht: 500, sperrung: -0.03 },
  { titel: 'Jost', text: 'Jost', gewicht: 300, sperrung: -0.025 },
  { titel: 'Lexend', text: 'Lexend', gewicht: 300, sperrung: -0.04 },
  { titel: 'Archivo', text: 'Archivo', gewicht: 400, sperrung: -0.035 },
  { titel: 'Instrument Serif', text: 'Inter', gewicht: 400, sperrung: -0.02 },
  { titel: 'Fraunces', text: 'Manrope', gewicht: 300, sperrung: -0.035 },
  { titel: 'Newsreader', text: 'Geist', gewicht: 300, sperrung: -0.03 },
  { titel: 'Playfair Display', text: 'DM Sans', gewicht: 400, sperrung: -0.025 },
  { titel: 'Geist', text: 'Geist Mono', gewicht: 300, sperrung: -0.045 },
];

const SPEICHER = 'tenverde-schriftprobe';

function anwenden(w: Wahl) {
  let el = document.getElementById('schriftprobe-stil');
  if (!el) {
    el = document.createElement('style');
    el.id = 'schriftprobe-stil';
    document.head.appendChild(el);
  }
  el.textContent = `
    :root { --f-display: ${SCHRIFTEN[w.titel]}, var(--f-geist), system-ui, sans-serif; --f-text: ${SCHRIFTEN[w.text]}, var(--f-geist), system-ui, sans-serif; }
    h1 { font-weight: ${w.gewicht}; letter-spacing: ${w.sperrung}em; }
    h2 { font-weight: ${w.gewicht}; letter-spacing: ${(w.sperrung * 0.8).toFixed(3)}em; }
    h3 { font-weight: ${Math.min(w.gewicht + 100, 700)}; }`;
  // Die Szene misst Wortpositionen; nach dem Umschalten neu messen lassen.
  setTimeout(() => window.dispatchEvent(new Event('resize')), 300);
}

export function SchriftProbe() {
  const [offen, setOffen] = useState(false);
  const [wahl, setWahl] = useState<Wahl>(PAARE[0]);

  useEffect(() => {
    import('./SchriftDateien');
    try {
      const gespeichert = JSON.parse(localStorage.getItem(SPEICHER) || 'null') as Wahl | null;
      if (gespeichert && SCHRIFTEN[gespeichert.titel] && SCHRIFTEN[gespeichert.text]) setWahl(gespeichert);
    } catch {}
  }, []);

  useEffect(() => {
    anwenden(wahl);
    try { localStorage.setItem(SPEICHER, JSON.stringify(wahl)); } catch {}
  }, [wahl]);

  const index = PAARE.findIndex((p) => p.titel === wahl.titel && p.text === wahl.text);
  const blaettern = (d: number) => setWahl(PAARE[(Math.max(index, 0) + d + PAARE.length) % PAARE.length]);
  const namen = Object.keys(SCHRIFTEN);

  return (
    <div className={`schriftprobe${offen ? ' ist-offen' : ''}`}>
      <div className="schriftprobe__leiste">
        <button type="button" onClick={() => blaettern(-1)} aria-label="Vorherige Kombination">‹</button>
        <button type="button" className="schriftprobe__name" onClick={() => setOffen(!offen)} aria-expanded={offen}>
          <span>Schrift</span> {wahl.titel === wahl.text ? wahl.titel : `${wahl.titel} + ${wahl.text}`}
          {index >= 0 ? <em> {index + 1}/{PAARE.length}</em> : null}
        </button>
        <button type="button" onClick={() => blaettern(1)} aria-label="Nächste Kombination">›</button>
      </div>
      {offen ? (
        <div className="schriftprobe__feld">
          <label>
            Überschriften
            <select value={wahl.titel} onChange={(e) => setWahl({ ...wahl, titel: e.target.value })}>
              {namen.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>
            Text
            <select value={wahl.text} onChange={(e) => setWahl({ ...wahl, text: e.target.value })}>
              {namen.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label>
            Stärke Überschrift <b>{wahl.gewicht}</b>
            <input type="range" min={200} max={700} step={50} value={wahl.gewicht} onChange={(e) => setWahl({ ...wahl, gewicht: Number(e.target.value) })} />
          </label>
          <label>
            Laufweite Überschrift <b>{wahl.sperrung.toFixed(3)} em</b>
            <input type="range" min={-0.07} max={0.02} step={0.005} value={wahl.sperrung} onChange={(e) => setWahl({ ...wahl, sperrung: Number(e.target.value) })} />
          </label>
          <ul className="schriftprobe__paare">
            {PAARE.map((p, i) => (
              <li key={i}>
                <button type="button" className={i === index ? 'ist-aktiv' : ''} onClick={() => setWahl(p)} style={{ fontFamily: SCHRIFTEN[p.titel] }}>
                  {p.titel === p.text ? p.titel : `${p.titel} + ${p.text}`}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
