// E-Mail-Versand für das Kontaktformular und für Beamy („Gespräch an tenverde senden“). Nur auf dem Server.
// Weg 1: SMTP (z. B. das Postfach office@tenverde.at). Weg 2, nur wenn SMTP fehlt: Resend (api.resend.com).
// Umgebungsvariablen in Vercel:
//   SMTP_HOST         Server, Standard smtp.gmail.com (Google Workspace)
//   SMTP_PORT         Standard 465 (TLS)
//   SMTP_BENUTZER     Konto, über das gesendet wird, z. B. office@tenverde.at
//   SMTP_PASSWORT     Passwort des Kontos; bei Google ein App-Passwort (16 Zeichen), nicht das normale Passwort
//   RESEND_API_KEY    Ersatzweg ohne Postfach; KONTAKT_ABSENDER muss dann eine bei Resend bestätigte Domain haben
//   KONTAKT_AN        Empfänger, mehrere mit Komma (Standard office@tenverde.at)
//   KONTAKT_ABSENDER  Absender, z. B. "tenverde Website <office@tenverde.at>"
import nodemailer, { type Transporter } from 'nodemailer';
import { EMAIL } from './inhalt';

export type Nachricht = { betreff: string; text: string; antwortAn?: string };

let transport: Transporter | undefined;

const empfaenger = () => (process.env.KONTAKT_AN || EMAIL).split(',').map((s) => s.trim()).filter(Boolean);
const absender = () => process.env.KONTAKT_ABSENDER || process.env.SMTP_BENUTZER || `tenverde Website <${EMAIL}>`;
const ueberSmtp = () => !!(process.env.SMTP_BENUTZER && process.env.SMTP_PASSWORT);
const ueberResend = () => !ueberSmtp() && !!process.env.RESEND_API_KEY;

export function versandBereit(): boolean {
  return ueberSmtp() || ueberResend();
}

async function sendeResend({ betreff, text, antwortAn }: Nachricht) {
  const ctrl = new AbortController();
  const uhr = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: absender(), to: empfaenger(), reply_to: antwortAn || undefined, subject: betreff, text }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status} ${(await r.text()).slice(0, 200)}`);
  } finally {
    clearTimeout(uhr);
  }
}

export async function senden(n: Nachricht): Promise<void> {
  if (!versandBereit()) throw new Error('Versand nicht eingerichtet');
  if (ueberResend()) return sendeResend(n);
  const port = Number(process.env.SMTP_PORT) || 465;
  transport ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    // Google zeigt App-Passwörter mit Leerzeichen an.
    auth: { user: process.env.SMTP_BENUTZER, pass: (process.env.SMTP_PASSWORT || '').replace(/\s+/g, '') },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  await transport.sendMail({ from: absender(), to: empfaenger(), replyTo: n.antwortAn, subject: n.betreff, text: n.text });
}
