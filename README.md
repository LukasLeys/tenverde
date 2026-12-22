# tenverde.at

Website der tenverde GmbH (Lukas Leys, Innsbruck). Next.js 15 mit App Router, statisch vorgerendert, Deutsch und Englisch.

## Starten

```bash
npm install
npm run dev          # http://localhost:3200
npm run check        # Typprüfung, Lint, Production-Build
npm run build && npm start
node tools/pruefe-seiten.mjs http://localhost:3200 --shots <ordner>   # alle Seiten, beide Sprachen, Desktop und Handy
```

`tools/pruefe-seiten.mjs` braucht Chromium. Ein anderer Pfad lässt sich mit `CHROMIUM_PFAD` setzen.

Bilder der Galerie: `tools/werkstatt-bilder.mjs` nimmt die echten Arbeiten auf und macht sie unkenntlich. `tools/konzept-bilder.mjs` rendert die eigenen Konzepte aus `tools/konzepte/` (Pakete dafür stehen im Kopf der Datei). Konzepte haben keinen Auftraggeber und tragen in der Galerie immer „Eigenes Konzept“.

## Aufbau

- `app/[lang]/…`: alle Seiten. Deutsch liegt ohne Präfix an der Wurzel (`/strategie`), Englisch unter `/en` mit englischen Adressen (`/en/strategy`). `middleware.ts` übersetzt die öffentlichen Adressen auf die internen Ordner und leitet `/de/…` sowie deutsche Slugs unter `/en` um.
- `lib/routen.ts`: Seiten und ihre Adressen je Sprache.
- `lib/inhalt.ts`: alle sichtbaren Texte, Projekte, Kriterien, Lebenslauf und E-Mail-Vorlagen. Texte ändern heißt diese Datei ändern.
- `lib/unterholz/engine.js`: die Canvas-Szene (Wurzelnetz, Sporen, Lichtfeld, Blattrosette). Sie liest die Seite über `data-calm`, `data-anchor`, `data-ring`, `data-strong`, `data-bloom`, `.w` und `#rosette`.
- `components/`: Kopf, Fuß, Bausteine, Blatt-Sprite, Leuchtwörter, Kopierknopf.
- `app/globals.css`: das gesamte Styling, Farben als Variablen in `:root`.
- Schrift Geist wird selbst gehostet (`lib/schriften.ts`, Datei aus `@fontsource-variable/geist`).
- `vorschlaege/` und `design_handoff_tenverde_website/`: Entwurfsrunden und ursprüngliche Bauanleitung, nicht Teil des Builds.

## Einstiegsanimationen

`components/Einstiege.tsx` steuert auf allen Seiten, was beim Hinscrollen einsteigt (Listen der Selektoren oben in der Datei), die Bewegungen stehen in `app/globals.css` unter „Einstiege“. Jede läuft einmal. Ohne JavaScript und bei reduzierter Bewegung ist alles sofort sichtbar.

## Betrieb

- Live: https://tenverde.vercel.app (Vercel-Projekt `tenverde`, Team NeoJuris). Jeder Push auf `main` wird automatisch ausgeliefert.
- Domain: `tenverde.at` (Hauptadresse) und `www.tenverde.at` (308 auf `tenverde.at`) sind im Vercel-Projekt eingetragen. DNS beim Registrar: `A @ 216.150.1.1`, `A @ 216.150.16.1`, `CNAME www bf25a217546a877c.vercel-dns-016.com.`. Das HTTPS-Zertifikat stellt Vercel aus, sobald die Einträge greifen.
- Serverfunktionen laufen in Frankfurt (`vercel.json`). Sicherheits-Header (CSP, HSTS, X-Frame-Options und weitere) setzt `next.config.ts` im Production-Build.
- Suchmaschinen sind gesperrt (`noindex`, robots.txt `Disallow: /`), bis in Vercel für Production `TENVERDE_INDEXIEREN=1` gesetzt ist. Erst freischalten, wenn die Seite unter tenverde.at läuft und Impressum und Datenschutz vollständig sind.
- Kontaktwege: Formular am Ende jeder Inhaltsseite und auf der Kontaktseite (`app/api/kontakt`), WhatsApp, Telegram, Telefon und Beamy, der KI-Assistent (`components/Beamy.tsx`, `app/api/beamy`, `lib/beamy/`). Beamy antwortet über Mistral (Paris) nur aus den Texten in `lib/inhalt.ts` und speichert keine Gespräche. Umgebungsvariablen in Vercel:
  - `MISTRAL_API_KEY`: für Beamy. Ohne ihn zeigt Beamy E-Mail, WhatsApp und Telefon statt einer Antwort.
  - Mailversand für Formular und „Gespräch an tenverde senden“ (`lib/versand.ts`): `SMTP_BENUTZER` und `SMTP_PASSWORT` (bei Google Workspace ein App-Passwort), optional `SMTP_HOST` (Standard smtp.gmail.com), `SMTP_PORT` (465), `KONTAKT_AN` (lukas.leys@tenverde.at), `KONTAKT_ABSENDER`. Ohne Postfach geht auch `RESEND_API_KEY`. Ohne Versand bittet das Formular, direkt an lukas.leys@tenverde.at zu schreiben.
  - Bestätigung an die anfragende Person (`lib/bestaetigung.ts`): gestaltete E-Mail in Deutsch oder Englisch, höchstens eine je Adresse und Stunde. Kopfbild `public/mail/kopf.jpg` aus `node tools/mail-bild.mjs`. Damit Gmail als Absender lukas.leys@tenverde.at zeigt, muss die Adresse im Google-Konto unter „Senden als“ stehen.
- CI (`.github/workflows/ci.yml`): Typprüfung, Lint, Build und das Prüfskript über alle Seiten.
- Die Szene schaltet auf langsamen Geräten in eine Sparstufe (nur jedes zweite Bild) und steht bei „Bewegung reduzieren“ still.

## Offen

Alle offenen Angaben und Entscheidungen stehen in `FRAGEN.md`. Markierte Platzhalter auf der Seite (lila hinterlegt) zeigen, wo im Impressum und Datenschutz noch etwas fehlt.
