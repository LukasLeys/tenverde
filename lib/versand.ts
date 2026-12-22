// E-Mail-Versand für das Kontaktformular und für Beamy („Gespräch an tenverde senden“). Nur auf dem Server.
// Weg 1: SMTP (z. B. das Postfach lukas.leys@tenverde.at). Weg 2, nur wenn SMTP fehlt: Resend (api.resend.com).
// Umgebungsvariablen in Vercel:
//   SMTP_HOST         Server, Standard smtp.gmail.com (Google Workspace)
//   SMTP_PORT         Standard 465 (TLS)
//   SMTP_BENUTZER     Konto, über das gesendet wird, z. B. lukas.leys@tenverde.at
//   SMTP_PASSWORT     Passwort des Kontos; bei Google ein App-Passwort (16 Zeichen), nicht das normale Passwort
//   RESEND_API_KEY    Ersatzweg ohne Postfach; KONTAKT_ABSENDER muss dann eine bei Resend bestätigte Domain haben
//   KONTAKT_AN        Empfänger, mehrere mit Komma (Standard lukas.leys@tenverde.at)
//   KONTAKT_ABSENDER  Absender, z. B. "tenverde Website <lukas.leys@tenverde.at>"
//   IMAP_HOST         Server für das Ablegen im Posteingang, Standard imap.gmail.com, solange über Gmail gesendet wird
import { ImapFlow } from 'imapflow';
import { after } from 'next/server';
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

const smtpHost = () => process.env.SMTP_HOST || 'smtp.gmail.com';
const imapHost = () => process.env.IMAP_HOST || (smtpHost() === 'smtp.gmail.com' ? 'imap.gmail.com' : '');
// Google zeigt App-Passwörter mit Leerzeichen an.
const zugang = () => ({ user: process.env.SMTP_BENUTZER || '', pass: (process.env.SMTP_PASSWORT || '').replace(/\s+/g, '') });

/**
 * Sind Absender und Empfänger dasselbe Postfach (z. B. über einen Alias), zeigt Gmail die Nachricht nur unter „Gesendet“.
 * Darum die gesendete Nachricht über ihre Message-ID suchen und ungelesen auch in den Posteingang legen.
 */
async function inDenPosteingang(messageId: string) {
  const imap = new ImapFlow({
    host: imapHost(),
    port: Number(process.env.IMAP_PORT) || 993,
    secure: true,
    auth: zugang(),
    logger: false,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  });
  imap.on('error', () => {}); // Fehler kommen auch über die Aufrufe unten an, ohne Zuhörer würde der Prozess abbrechen.
  try {
    await imap.connect();
    const gesendet = (await imap.list()).find((o) => o.specialUse === '\\Sent');
    if (!gesendet) throw new Error('Ordner „Gesendet“ nicht gefunden');
    await imap.mailboxOpen(gesendet.path);
    for (let versuch = 1; versuch <= 5; versuch++) {
      const treffer = await imap.search({ header: { 'message-id': messageId } }, { uid: true });
      if (treffer && treffer.length) {
        await imap.messageFlagsRemove(treffer, ['\\Seen'], { uid: true });
        if (!(await imap.messageCopy(treffer, 'INBOX', { uid: true }))) throw new Error('Kopieren abgelehnt');
        return;
      }
      await new Promise((weiter) => setTimeout(weiter, 1000));
      await imap.noop();
    }
    throw new Error('gesendete Nachricht nicht gefunden');
  } finally {
    imap.close();
  }
}

export async function senden(n: Nachricht): Promise<void> {
  if (!versandBereit()) throw new Error('Versand nicht eingerichtet');
  if (ueberResend()) return sendeResend(n);
  const port = Number(process.env.SMTP_PORT) || 465;
  transport ||= nodemailer.createTransport({
    host: smtpHost(),
    port,
    secure: port === 465,
    auth: zugang(),
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  const { messageId } = await transport.sendMail({ from: absender(), to: empfaenger(), replyTo: n.antwortAn, subject: n.betreff, text: n.text });
  // Erst nach der Antwort an den Besucher. Geht das schief, ist die Nachricht trotzdem gesendet.
  if (imapHost()) after(() => inDenPosteingang(messageId).catch((e) => console.error('Versand: Ablegen im Posteingang fehlgeschlagen', (e as Error).message)));
}
