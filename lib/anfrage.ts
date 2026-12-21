// Hilfen für die API-Routen: Herkunft prüfen, Grenzen je IP-Adresse (nur im Arbeitsspeicher), kurze Texte, Antworten.
import type { NextRequest } from 'next/server';

export function antwort(status: number, daten: unknown) {
  return new Response(JSON.stringify(daten), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/** Nur Anfragen von der eigenen Website. Ohne Origin-Header (manche Browser bei gleicher Herkunft) gilt der Host. */
export function eigeneHerkunft(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get('host');
  } catch {
    return false;
  }
}

export function ipVon(req: NextRequest): string {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unbekannt';
}

/** Zählt Ereignisse je Schlüssel. Liefert true, wenn eine der Grenzen überschritten ist. */
export function grenze() {
  const zaehler = new Map<string, number[]>();
  return (schluessel: string, grenzen: [fensterMs: number, max: number][]): boolean => {
    const jetzt = Date.now();
    const laengstes = Math.max(...grenzen.map(([f]) => f));
    const l = (zaehler.get(schluessel) || []).filter((t) => jetzt - t < laengstes);
    l.push(jetzt);
    zaehler.set(schluessel, l);
    if (zaehler.size > 5000) zaehler.clear();
    return grenzen.some(([f, max]) => l.filter((t) => jetzt - t < f).length > max);
  };
}

export const kurz = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const MAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const TEL_MUSTER = /^\+?[\d\s/()-]{5,}$/;

/** Konto- und Kartennummern entfernen, bevor etwas weitergeht. */
function luhn(z: string) {
  let s = 0;
  for (let i = 0; i < z.length; i++) {
    let d = +z[z.length - 1 - i];
    if (i % 2) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    s += d;
  }
  return s % 10 === 0;
}
export function schwaerze(text: string): string {
  return String(text || '')
    .replace(/\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}(?:[ ]?[A-Z0-9]{1,3})?\b/g, '[Kontonummer entfernt]')
    .replace(/\b\d(?:[ -]?\d){12,18}\b/g, (m) => (luhn(m.replace(/\D/g, '')) ? '[Kartennummer entfernt]' : m));
}

export async function liesJson(req: NextRequest, maxBytes: number): Promise<Record<string, unknown> | null> {
  const roh = await req.text();
  if (roh.length > maxBytes) return null;
  try {
    const d = JSON.parse(roh || '{}');
    return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
  } catch {
    return null;
  }
}
