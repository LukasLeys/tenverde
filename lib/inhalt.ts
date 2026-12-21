import type { StaticImageData } from 'next/image';
import logoBeamwerk from '@/bilder/projekte/beamwerk.png';
import logoImmobily from '@/bilder/projekte/immobily.png';
import logoKryptologen from '@/bilder/projekte/kryptologen.png';
import logoNeojuris from '@/bilder/projekte/neojuris.png';
import type { Seite, Sprache } from './routen';

export type NavEintrag = { seite: Seite; text: string };
export type Kontaktweg = { titel: string; text: string; cta: string; key: 'startups' | 'immobilien' | 'bauen' };

// Alle sichtbaren Texte der Website. Fakten stammen aus PRODUCT.md und den Angaben von Lukas Leys.
// Keine Gedankenstriche, keine Emojis, keine erfundenen Zahlen oder Referenzen.

export const EMAIL = 'office@tenverde.at';
export const TELEFON = { anzeige: '+43 676 331 4708', href: 'tel:+436763314708' };
/** WhatsApp auf derselben Nummer. text füllt die erste Nachricht vor. */
export const WHATSAPP = {
  href: 'https://wa.me/436763314708',
  mitText: (text: string) => `https://wa.me/436763314708?text=${encodeURIComponent(text)}`,
};
export const LINKEDIN = 'https://www.linkedin.com/in/lukasleys/';
export const ADRESSE = {
  firma: 'tenverde GmbH',
  strasse: 'Kirschentalgasse 14/D21',
  ort: '6020 Innsbruck',
};

export type FormAnliegen = { key: 'bauen' | 'startups' | 'immobilien' | 'anderes'; text: string };

export type Projekt = {
  name: string;
  /** Ohne url wird kein Link gezeigt, z. B. solange die Website noch nicht erreichbar ist. */
  url?: string;
  anzeige: string;
  art: 'leaf-1' | 'leaf-2' | 'leaf-3' | 'leaf-4' | 'leaf-5';
  farbe: 'cyan' | 'moss' | 'lilac' | 'ice';
  /** Kategorie, als Pille neben dem Namen. */
  feld: string;
  /** App-Symbol des Projekts, klein vor der Adresse im Link. */
  logo?: StaticImageData;
  text: string;
};

/** Eine Arbeit für Kunden oder ein Produkt, anonymisiert: ohne Namen, Logos und Gesichter. */
export type Arbeit = {
  /** Bild: public/werkstatt/<id>.jpg, aufgenommen mit tools/werkstatt-bilder.mjs */
  id: string;
  art: string;
  titel: string;
  text: string;
  /** Eigene Studie ohne Auftraggeber. Bild aus tools/konzept-bilder.mjs */
  konzept?: boolean;
};

export type Kriterium = { k: string; v: string };

export type Station = {
  zeit?: string;
  titel: string;
  ort?: string;
  text: string;
  link?: { href: string; text: string };
  /** true: aus öffentlichem Profil übernommen und noch nicht von Lukas bestätigt. Wird live nicht gezeigt. */
  pruefen?: boolean;
};

function mailto(betreff: string, text?: string) {
  const q = new URLSearchParams({ subject: betreff });
  if (text) q.set('body', text);
  return `mailto:${EMAIL}?${q.toString().replace(/\+/g, '%20')}`;
}

const de = {
  meta: {
    titel: 'tenverde GmbH · Wir bauen Software und investieren in Startups und Immobilien',
    kurz: 'tenverde',
    beschreibung:
      'tenverde ist eine Software- und Beteiligungsgesellschaft aus Innsbruck. Wir bauen Websites, Apps und Software für eigene Unternehmen und für Kunden und investieren in Startups und Immobilien in Innsbruck und Wien.',
  },
  ui: {
    skip: 'Zum Inhalt springen',
    marke: 'tenverde, zur Startseite',
    navLabel: 'Hauptnavigation',
    menue: 'Menü',
    menueZu: 'Menü schließen',
    sprache: 'Sprache wählen',
    neuerTab: '(öffnet in neuem Tab)',
    kopieren: 'Adresse kopieren',
    kopiert: 'Kopiert',
    kopierFehler: 'Bitte markieren und kopieren',
    zurueck: 'Zur Startseite',
    land: 'Österreich',
    fussNav: 'Weitere Seiten',
    rechtliches: 'Rechtliches',
  },
  nav: [
    { seite: 'strategie', text: 'Strategie' },
    { seite: 'bauen', text: 'Projekte bauen' },
    { seite: 'ueber', text: 'Über uns' },
    { seite: 'ankaufsprofil', text: 'Ankaufsprofil' },
    { seite: 'kontakt', text: 'Kontakt' },
  ] as NavEintrag[],
  fuss: {
    impressum: 'Impressum',
    datenschutz: 'Datenschutz',
    zeile: 'Wir bauen Software und investieren in Startups und Immobilien. Innsbruck und Wien.',
  },

  start: {
    // Geschütztes Leerzeichen hält „die wachsen.“ zusammen: Umbruch wie im Entwurf.
    h1: 'Wir bauen und investieren. In Dinge, die\u00A0wachsen.',
    lead:
      'tenverde ist eine Software- und Beteiligungsgesellschaft aus Innsbruck. Wir bauen Websites, Apps und Software, für unsere eigenen Unternehmen und für Kunden. Und wir investieren in Startups und Immobilien in Innsbruck und Wien.',
    cta1: 'Projekt anfragen',
    cta2: 'Was wir suchen',
    projekteH2: 'Unsere Projekte',
    projekteLead: 'Unternehmen, die wir selbst aufbauen: Software für Recht, Immobilien und Unternehmen, dazu ein Podcast über Krypto.',
    werkstattH2: 'Aktuelle Referenzen',
    werkstattLead:
      'Websites, Apps und Software aus den letzten Monaten, für Kanzleien, Marken, Vereine und Betriebe. Namen, Logos und Gesichter haben wir unkenntlich gemacht. Dazwischen zeigen wir eigene Konzepte, sie sind so gekennzeichnet.',
    werkstattZurueck: 'Vorherige Arbeit',
    werkstattWeiter: 'Nächste Arbeit',
    werkstattVon: 'von',
    werkstattAnonym: 'anonymisiert',
    werkstattKonzept: 'Eigenes Konzept',
    websiteFolgt: 'Website folgt',
    strategieH2: 'Wo wir investieren',
    strategieLead:
      'tenverde investiert eigenes Kapital und hält langfristig. Wir entscheiden selbst und schnell, ohne Fonds und ohne Komitee.',
    // Zeilenumbruch gewollt: beide Titel zweizeilig, damit die Spalten gleich hoch beginnen.
    startupsH3: 'Startups in\nPre-Seed und Seed',
    startupsText: 'Am liebsten sind wir von Anfang an dabei, wenn ein Team noch klein ist und das Produkt gerade entsteht.',
    immoH3: 'Immobilien in\nInnsbruck und Wien',
    immoText: 'Wir suchen vor allem Wohnungen mit 1 bis 5 Zimmern, bevorzugt Neubau. Immobilien, die sich für Airbnb eignen, immer gern.',
    zurStrategie: 'Strategie lesen',
    zumProfil: 'Zum Ankaufsprofil',
    bauenH2: 'Sie haben eine Idee? Wir bauen sie.',
    bauenText:
      'Websites, Apps, Software und KI-Anwendungen: Wir entwerfen und bauen, was Sie brauchen, vom ersten Entwurf bis zum laufenden Betrieb. Schreiben Sie uns ein paar Sätze, wir melden uns mit einem Vorschlag.',
    bauenCta: 'Projekt anfragen',
    ueberH2: 'Lukas Leys',
    ueberText:
      'Lukas Leys hat tenverde gegründet und führt die Gesellschaft. Wir bauen Software für uns und für Kunden, investieren in junge Firmen und kaufen Immobilien. Was wir aufbauen, wollen wir lange halten und in Ruhe wachsen lassen.',
    ueberCta: 'Mehr über uns',
    kontaktH2: 'Schreiben Sie uns.',
  },

  projekte: [
    {
      name: 'neojuris.ai',
      url: 'https://neojuris.ai',
      anzeige: 'neojuris.ai',
      art: 'leaf-4',
      farbe: 'cyan',
      feld: 'Legal Tech',
      logo: logoNeojuris,
      text: 'KI-Software für juristische Arbeit. Recherche, Entwürfe und Prüfung von Dokumenten für Kanzleien und Rechtsabteilungen.',
    },
    {
      name: 'immobily.io',
      url: 'https://immobily.io',
      anzeige: 'immobily.io',
      art: 'leaf-2',
      farbe: 'moss',
      feld: 'Immobilienverwaltung',
      logo: logoImmobily,
      text: 'KI-Agent für Immobilien in Österreich. Behält Immobilie, Markt und Recht im Blick, erkennt Chancen und erinnert rechtzeitig. Für Eigentümer, Vermieter, Makler und Investoren.',
    },
    {
      name: 'beamwerk.ai',
      url: 'https://beamwerk.ai/',
      anzeige: 'beamwerk.ai',
      art: 'leaf-5',
      farbe: 'lilac',
      feld: 'HR-Tech',
      logo: logoBeamwerk,
      text: 'KI-Anwendungen für Unternehmen. Automatisierung von Abläufen, die heute noch von Hand laufen.',
    },
    {
      name: 'Die Kryptologen',
      url: 'https://diekryptologen.com/',
      anzeige: 'diekryptologen.com',
      art: 'leaf-1',
      farbe: 'ice',
      feld: 'Podcast',
      logo: logoKryptologen,
      text: 'Der Krypto-Podcast aus Wien. Bitcoin, Blockchain und Kryptoökonomie verständlich eingeordnet.',
    },
  ] satisfies Projekt[],

  /** Fünfte Karte unter den Projekten: was noch nicht gezeigt werden darf. */
  projekteVertraulich: {
    name: 'Weitere Projekte',
    feld: 'In Arbeit',
    text: 'Wir arbeiten an weiteren Unternehmen und Produkten. Manche stehen unter NDA, darum zeigen wir sie erst, wenn wir dürfen.',
    hinweis: 'Vertraulich, unter NDA',
  },

  werkstatt: [
    { id: 'kanzlei', art: 'Website', titel: 'Rechtsanwaltskanzlei', text: 'Mehrsprachiger Auftritt einer Kanzlei, mit Rechtsgebieten, Rechtstipps und einer direkten Nummer für Notfälle.' },
    { id: 'hof', art: 'Website', titel: 'Hof für Artenvielfalt', text: 'Website für einen Naturhof mit Buchung von Aufenthalten, Patenschaften, Führungen und Feiern.' },
    { id: 'foerderfinder', art: 'Software', titel: 'Förderfinder mit KI', text: 'Man beschreibt sein Vorhaben in eigenen Worten, die KI findet passende Förderungen aus Hunderten Programmen.' },
    { id: 'marke', art: 'Website', titel: 'Lebensmittelmarke', text: 'Markenauftritt für einen Snack vor dem Marktstart, mit Sorten, Herkunft, Vormerkliste und Bereich für Händler.' },
    { id: 'makex-app', art: 'Software', titel: 'Verwaltung für Mietverträge', text: 'Übersicht über Mieteinnahmen, Auslastung und offene Anfragen. Neue Verträge entstehen aus geprüften Vorlagen, ein KI-Assistent hilft.' },
    { id: 'verein', art: 'App', titel: 'Spenden für Vereine', text: 'Software, die Spenden erfasst, prüft und automatisch ans Finanzamt meldet. Dazu eine App für Spenderinnen und Spender.' },
    { id: 'strafverteidigung', art: 'Website', titel: 'Strafverteidigung', text: 'Eigener Auftritt für einen Schwerpunkt im Strafrecht, mit Ablauf, häufigen Fragen und einer Nummer für Eilfälle.' },
    { id: 'betrieb', art: 'Software', titel: 'KI-Team für Ferienwohnungen', text: 'Bots kümmern sich um Gäste, Marketing und Betrieb. Die Übersicht zeigt, was heute zu entscheiden ist.' },
    { id: 'gruppe', art: 'Website', titel: 'Immobilien- und Investmentgruppe', text: 'Auftritt einer Unternehmensgruppe für Immobilien, Investment, Energie und Förderung.' },
    { id: 'immobily', art: 'Website', titel: 'KI-Agent für Immobilien', text: 'Produktseite für einen KI-Agenten, der Immobilie, Markt und Recht im Blick behält, mit Funktionen, Preisen und Produkttour.' },
    { id: 'geschenk', art: 'Web-App', titel: 'Geschenkkarte fürs Kinderdepot', text: 'Karte gestalten, Betrag wählen, per QR-Code überweisen. Das Geld landet im Wertpapierdepot des Kindes.' },
    { id: 'foerderkarte', art: 'Software', titel: 'Förderlandkarte', text: 'Fördergeber und Programme nach Bundesland und Ebene geordnet, mit Beträgen, Fristen und Bedingungen.' },
    { id: 'vertraege', art: 'Software', titel: 'Vertragsplattform für Immobilien', text: 'Mietverträge für einen großen Liegenschaftsbestand, nach eigenen Mustervorlagen, von der rechtlichen Einordnung bis zur Unterschrift.' },
    { id: 'beamwerk', art: 'Website', titel: 'Agentur für KI-Mitarbeiter', text: 'Auftritt einer Agentur, die für Betriebe Teams aus Bots zusammenstellt und betreut.' },
    { id: 'hof-patenschaft', art: 'Website', titel: 'Patenschaften für Natur', text: 'Unterseite, auf der Besucher Bäume, Pflanzungen und Wildschutz mit einem Beitrag unterstützen.' },
    { id: 'kryptologen', art: 'Website', titel: 'Newsroom und Podcast', text: 'Rund um Krypto: News und Marktupdates für die eigenen Kanäle, Podcast-Folgen und ein eigenes Terminal mit Marktdaten. Dunkel gehalten, mit bewegtem Hintergrund.' },
    { id: 'marke-produkt', art: 'Website', titel: 'Produktseite einer Marke', text: 'Geschmack, Zutaten, Format und Anlass auf einen Blick, inszeniert mit großen Bildern und klarer Typografie.' },
    { id: 'verein-demo', art: 'App', titel: 'Vereinsverwaltung zum Ausprobieren', text: 'Eine Demo, in der Vereine ohne Anmeldung sehen, wie Spenden erfasst und gemeldet werden.' },
    { id: 'neojuris', art: 'Website', titel: 'KI für juristische Arbeit', text: 'Auftritt eines Legal-Tech-Unternehmens mit KI-Produkten für Recherche, Entwürfe und Prüfung von Dokumenten.' },
    { id: 'karte', art: 'Web-App', titel: 'Tierkarte für Reisende', text: 'Höfe, Streichelzoos und Tierparks in ganz Europa auf einer Karte, gefiltert nach Tierart und Umkreis.' },
  ] satisfies Arbeit[],

  /** Eigene Studien ohne Auftraggeber. In der Galerie immer als Konzept gekennzeichnet, nie als Referenz. */
  konzepte: [
    { id: 'konzept-tour-de', konzept: true, art: 'App', titel: 'Skitouren nach Tageszeit', text: 'Die Karte rechnet mit Sonne, Hangneigung und Uhrzeit. Wird ein Hang zu warm, dreht die Route auf die schattige Seite.' },
    { id: 'konzept-ersatzteil-de', konzept: true, art: 'App', titel: 'Ersatzteil aus dem Foto', text: 'Kaputtes Teil fotografieren, die App erkennt Maße und Zähne und schickt die Datei an einen 3D-Drucker in der Nähe.' },
    { id: 'konzept-leerstand-de', konzept: true, art: 'Web-App', titel: 'Leere Geschäfte auf Zeit', text: 'Leerstand wird für ein paar Tage buchbar: für Pop-up-Läden, Ausstellungen oder eine Backstube im Advent.' },
    { id: 'konzept-arztbrief-de', konzept: true, art: 'Web-App', titel: 'Arztbrief in klarer Sprache', text: 'Links der Befund, rechts, was er bedeutet. Jeder Satz bleibt mit der Stelle im Original verbunden.' },
    { id: 'konzept-sonnenstrom-de', konzept: true, art: 'Software', titel: 'Sonnenstrom für die Nachbarschaft', text: 'Zeigt einer Energiegemeinschaft live, welches Dach gerade abgibt und in welcher Küche der Strom ankommt.' },
    { id: 'konzept-waldradio-de', konzept: true, art: 'App', titel: 'Waldradio fürs Hotelzimmer', text: 'Ein Mikrofon am Balkon, eine Anzeige am Bett. Gäste sehen, welcher Vogel sie gerade weckt.' },
    { id: 'konzept-baustoffe-de', konzept: true, art: 'Web-App', titel: 'Restbörse für Baustoffe', text: 'Was auf der einen Baustelle übrig bleibt, holt die nächste ab. Sortiert nach Material, Menge und Entfernung.' },
    { id: 'konzept-erinnerungen-de', konzept: true, art: 'Website', titel: 'Familiengeschichte per Telefon', text: 'Jede Woche ein Anruf mit einer Frage. Aus den Antworten entsteht ein gedrucktes Buch für die Familie.' },
    { id: 'konzept-weinberg-de', konzept: true, art: 'Software', titel: 'Frostwarnung für Weingärten', text: 'Sagt für jede Parzelle voraus, wann die Temperatur unter null fällt, und stellt die Beregnung rechtzeitig.' },
    { id: 'konzept-rundgang-de', konzept: true, art: 'App', titel: 'Angebot aus dem Rundgang', text: 'Durch die Wohnung gehen und laut sagen, was zu tun ist. Am Ende steht ein fertiges Angebot mit Mengen und Preisen.' },
    { id: 'konzept-nachtzug-de', konzept: true, art: 'Website', titel: 'Buchung für Nachtzüge', text: 'Die Strecke als eine einzige Landschaft: links Abend in den Alpen, rechts Sonnenaufgang im Süden.' },
    { id: 'konzept-buffet-de', konzept: true, art: 'Software', titel: 'Frühstück ohne Überschuss', text: 'Rechnet aus Anreisen, Wetter und Gruppen aus, wie viel vom Buffet morgen wirklich gegessen wird.' },
  ] satisfies Arbeit[],

  startups: {
    titel: 'Startup-Beteiligungen',
    kriterien: [
      { k: 'Phase', v: 'Pre-Seed und Seed, wenn möglich von Anfang an' },
      { k: 'Branchen', v: 'Software, KI, LegalTech, PropTech' },
      { k: 'Region', v: 'Österreich, Deutschland, Schweiz' },
      { k: 'Ticket', v: 'nach Absprache' },
      { k: 'Dazu', v: 'Erfahrung aus Gründung, Produkt und Recht. Kontakte zu Kanzleien und in die Immobilienbranche.' },
    ] satisfies Kriterium[],
    cta: 'Pitch Deck senden',
    mail: mailto('Pitch Deck', 'Guten Tag,\n\nanbei unser Pitch Deck.\n\nTeam:\nProdukt:\nStand der Finanzierung:\n\nViele Grüße'),
  },

  immobilien: {
    titel: 'Ankaufsprofil Immobilien',
    kriterien: [
      { k: 'Lage', v: 'Innsbruck und Umgebung, Wien' },
      { k: 'Objekt', v: 'vor allem Wohnungen mit 1 bis 5 Zimmern' },
      { k: 'Zustand', v: 'bevorzugt Neubau' },
      { k: 'Nutzung', v: 'Immobilien, die sich für Airbnb eignen, immer gern' },
      { k: 'Ankauf', v: 'direkt von Eigentümern oder über Makler, auch off-market' },
    ] satisfies Kriterium[],
    cta: 'Exposé senden',
    mail: mailto(
      'Immobilie',
      'Guten Tag,\n\nich habe eine Immobilie für Sie.\n\nLage:\nZimmer und Fläche:\nBaujahr oder Neubau:\nPreisvorstellung:\n\nExposé und Fotos im Anhang.\n\nViele Grüße',
    ),
  },

  strategie: {
    titel: 'Strategie',
    h1: 'Früh dabei. Lange dabei.',
    lead:
      'tenverde investiert eigenes Kapital in zwei Felder: junge Softwareunternehmen und Immobilien in Innsbruck und Wien. Wir entscheiden selbst und schnell, ohne Fonds und ohne Komitee, und halten langfristig.',
    startupsH2: 'Wir steigen gern früh ein.',
    startupsText: [
      'Am liebsten sind wir von Anfang an dabei, wenn ein Team noch klein ist und ein Produkt gerade entsteht. Genau dort helfen Erfahrung aus Gründung, Produkt und Recht am meisten.',
      'Wir entwickeln selbst Software für Recht, Immobilien und Unternehmen. Gründerinnen und Gründer bekommen deshalb Partner, die die Arbeit kennen und mitdenken.',
    ],
    schickenH3: 'Was wir zum Start brauchen',
    schicken: ['Ihr Pitch Deck', 'ein paar Sätze zu Team und Produkt', 'den Stand der aktuellen Finanzierungsrunde'],
    immoH2: 'Immobilien in Innsbruck und Wien.',
    immoText: [
      'Bei Immobilien konzentrieren wir uns auf zwei Städte: Innsbruck und Wien. Wir suchen vor allem Wohnungen mit 1 bis 5 Zimmern, bevorzugt Neubau.',
      'Als Airbnb Superhost wissen wir, worauf es bei der kurzfristigen Vermietung ankommt. Immobilien, die sich dafür eignen, sind uns immer willkommen.',
    ],
    prinzipienH2: 'Wie wir investieren',
    prinzipien: [
      { titel: 'Eigenes Kapital', text: 'tenverde investiert eigenes Geld. Es gibt keine Investoren, denen wir berichten müssen.' },
      { titel: 'Schnelle Entscheidung', text: 'Wir entscheiden selbst, ohne Fonds und ohne Komitee. Sie wissen bald, woran Sie sind.' },
      { titel: 'Langer Atem', text: 'Was wir kaufen und aufbauen, wollen wir lange halten und in Ruhe wachsen lassen.' },
    ],
  },

  ankauf: {
    titel: 'Ankaufsprofil',
    h1: 'Wir kaufen Immobilien in Innsbruck und Wien.',
    lead:
      'Sie verkaufen eine Immobilie oder betreuen als Makler ein passendes Objekt? Hier steht, wonach wir suchen. Wir kaufen direkt und entscheiden selbst und rasch.',
    profilH2: 'Das Profil',
    airbnbH2: 'Gern auch für Airbnb.',
    airbnbText:
      'Wir sind selbst Airbnb Superhost. Immobilien, die sich für die kurzfristige Vermietung eignen, sind uns deshalb immer willkommen: gute Lage, sinnvoller Grundriss, eine Hausordnung, die es zulässt.',
    brauchtH2: 'Was wir von Ihnen brauchen',
    braucht: [
      'Lage mit Adresse oder Bezirk',
      'Zimmer, Wohnfläche und Stockwerk',
      'Baujahr oder Hinweis auf Neubau',
      'Preisvorstellung',
      'Exposé, Grundriss und Fotos, soweit vorhanden',
    ],
    maklerH2: 'Makler sind willkommen.',
    maklerText: 'Ob direkt vom Eigentümer oder über einen Makler: Wir prüfen jedes passende Angebot, auch off-market. Schicken Sie die Unterlagen, wir melden uns, sobald wir sie gesehen haben.',
  },

  bauen: {
    titel: 'Projekte bauen',
    h1: 'Lassen Sie uns etwas bauen.',
    lead:
      'Wir bauen Websites, Apps und Software, für unsere eigenen Unternehmen und für Sie. Schreiben Sie uns, was Sie brauchen. Und wenn Sie ein Unternehmen aufbauen, steigen wir auch als Partner oder Investor ein.',
    womitH2: 'Was wir bauen',
    womit: [
      { titel: 'Websites', text: 'Auftritte für Kanzleien, Marken, Betriebe und Vereine. Schnell, mehrsprachig und gut zu finden.' },
      { titel: 'Apps und Software', text: 'Plattformen, Kundenportale und Werkzeuge, die Ihrem Team Arbeit abnehmen.' },
      { titel: 'KI-Anwendungen', text: 'Assistenten und Agenten, die recherchieren, prüfen und Abläufe übernehmen, wie in unseren eigenen Produkten.' },
    ],
    wieH2: 'Wie wir anfangen',
    wie: [
      { titel: 'Sie schreiben uns', text: 'Ein paar Sätze reichen: was Sie bauen wollen, wo Sie stehen und was Sie suchen.' },
      { titel: 'Wir schauen es uns an', text: 'In einem Gespräch gehen wir Ihr Projekt gemeinsam durch.' },
      { titel: 'Sie bekommen einen Vorschlag', text: 'Passt es, machen wir Ihnen ein Angebot. Oder wir steigen als Mitgründer, Investor oder Partner ein.' },
    ],
    cta: 'Projekt anfragen',
    mail: mailto('Projekt', 'Guten Tag,\n\nwir haben ein Projekt für Sie.\n\nWas wir brauchen (Website, App, Software):\nWo wir stehen:\nBis wann:\n\nViele Grüße'),
  },

  ueber: {
    titel: 'Über uns',
    h1: 'Lukas Leys',
    rolle: 'Gründer und Geschäftsführer der tenverde GmbH',
    text: [
      'tenverde ist eine Software- und Beteiligungsgesellschaft mit Sitz in Innsbruck. Lukas Leys hat sie gegründet und führt sie. Wir bauen Websites, Apps und Software für eigene Unternehmen und für Kunden, beteiligen uns früh an Startups und investieren in Immobilien im Raum Innsbruck und Wien.',
      'Was wir aufbauen, wollen wir lange halten und in Ruhe wachsen lassen. Das gilt für Unternehmen genauso wie für Immobilien.',
    ],
    portraet: 'Lukas Leys, Gründer und Geschäftsführer der tenverde GmbH',
    superhost: 'Airbnb Superhost',
    lebenslaufH2: 'Lebenslauf',
    pruefenHinweis: 'Aus öffentlichem Profil übernommen, bitte bestätigen',
    stationen: [
      {
        zeit: 'heute',
        titel: 'tenverde GmbH',
        ort: 'Innsbruck',
        text: 'Gründer und Geschäftsführer. Software- und Beteiligungsgesellschaft für eigene Softwareprodukte, Startup-Beteiligungen und Immobilien.',
      },
      {
        zeit: 'heute',
        titel: 'neojuris.ai',
        ort: 'Innsbruck',
        text: 'Aufbau einer KI-Software für juristische Arbeit: Recherche, Entwürfe und Prüfung von Dokumenten.',
        link: { href: 'https://neojuris.ai', text: 'neojuris.ai' },
      },
      {
        zeit: 'heute',
        titel: 'immobily.io',
        text: 'Aufbau eines KI-Agenten für Immobilien in Österreich, für Eigentümer, Vermieter, Makler und Investoren.',
        link: { href: 'https://immobily.io', text: 'immobily.io' },
      },
      {
        zeit: 'heute',
        titel: 'beamwerk.ai',
        text: 'Aufbau von KI-Anwendungen, die Abläufe in Unternehmen automatisieren.',
        link: { href: 'https://beamwerk.ai', text: 'beamwerk.ai' },
      },
      {
        zeit: 'heute',
        titel: 'Die Kryptologen',
        ort: 'Wien',
        text: 'Podcast über Bitcoin, Blockchain und Kryptoökonomie.',
        link: { href: 'https://diekryptologen.com/', text: 'diekryptologen.com' },
      },
      {
        zeit: 'seit 2020',
        titel: 'kontractory',
        ort: 'Wien',
        text: 'Gründer und CEO eines Legal-Tech-Unternehmens.',
        pruefen: true,
      },
      {
        zeit: '2021 bis 2023',
        titel: 'Podcast Krypto.Logisch',
        text: 'Gastgeber eines Podcasts über Krypto.',
        pruefen: true,
      },
      {
        titel: 'Validvent',
        text: 'Mitgründer. Beratung zu Krypto und Staking.',
        pruefen: true,
      },
      {
        zeit: '2018',
        titel: 'Rechtsfux',
        text: 'Gründer.',
        pruefen: true,
      },
      {
        titel: 'Ehrenamt',
        text: 'Chainlink Community Advocate in Österreich. Co-Leitung einer NEOS-Arbeitsgruppe zur Kryptoökonomie.',
        pruefen: true,
      },
    ] satisfies Station[],
    themenH2: 'Themen, die uns beschäftigen',
    themen: ['Recht und LegalTech', 'Künstliche Intelligenz', 'Immobilien', 'Kurzzeitvermietung', 'Krypto und Blockchain', 'Frühe Startups'],
    linkedin: 'Profil auf LinkedIn',
  },

  kontakt: {
    titel: 'Kontakt',
    h1: 'Schreiben Sie uns.',
    lead: 'Schreiben Sie uns über das Formular, per E-Mail oder WhatsApp, oder fragen Sie Beamy, unseren KI-Assistenten. Sagen Sie kurz, worum es geht.',
    wege: [
      { titel: 'Startup', text: 'Pitch Deck, ein paar Sätze zu Team und Produkt, Stand der Runde.', cta: 'Pitch Deck senden', key: 'startups' },
      { titel: 'Immobilie', text: 'Lage, Zimmer, Fläche, Preisvorstellung, Exposé und Fotos.', cta: 'Exposé senden', key: 'immobilien' },
      { titel: 'Projekt', text: 'Website, App oder Software: was Sie brauchen, wo Sie stehen und bis wann.', cta: 'Projekt anfragen', key: 'bauen' },
    ] as Kontaktweg[],
    anliegenH2: 'Worum geht es?',
    adresseH2: 'Post',
    mailHinweis: 'Falls sich kein E-Mail-Programm öffnet, kopieren Sie die Adresse.',
    telefon: 'Telefon',
    schnell: {
      whatsapp: 'WhatsApp schreiben',
      whatsappText: 'Hallo tenverde, ',
      beamy: 'Beamy fragen',
      beamyHinweis: 'Unser KI-Assistent beantwortet Fragen zu tenverde sofort.',
      formular: 'Formular',
    },
    formular: {
      h2: 'Nachricht senden',
      lead: 'Wir melden uns so bald wie möglich. Pitch Decks, Exposés und andere Unterlagen schicken Sie am besten per E-Mail.',
      anliegen: 'Worum geht es?',
      anliegenListe: [
        { key: 'bauen', text: 'Projekt bauen' },
        { key: 'startups', text: 'Startup' },
        { key: 'immobilien', text: 'Immobilie' },
        { key: 'anderes', text: 'Etwas anderes' },
      ] as FormAnliegen[],
      platzhalter: {
        bauen: 'Website, App oder Software: was Sie brauchen, wo Sie stehen und bis wann.',
        startups: 'Ein paar Sätze zu Team, Produkt und Stand der Runde.',
        immobilien: 'Lage, Zimmer, Fläche und Preisvorstellung.',
        anderes: 'Worum geht es?',
      },
      name: 'Name',
      firma: 'Firma',
      email: 'E-Mail',
      telefon: 'Telefon',
      optional: 'optional',
      nachricht: 'Ihre Nachricht',
      datenschutz: 'Ich bin einverstanden, dass tenverde meine Angaben verwendet, um meine Anfrage zu bearbeiten.',
      datenschutzLink: 'Datenschutz',
      senden: 'Nachricht senden',
      sendet: 'Wird gesendet …',
      dankeH: 'Danke, Ihre Nachricht ist angekommen.',
      danke: 'Wir melden uns so bald wie möglich. Wenn Sie etwas ergänzen möchten, schreiben Sie einfach an office@tenverde.at.',
      noch: 'Noch eine Nachricht senden',
      vorbelegt: 'Beamy hat das Formular aus Ihrem Gespräch vorausgefüllt. Bitte prüfen Sie alles, bevor Sie senden.',
      fehler: {
        name: 'Bitte geben Sie Ihren Namen an.',
        email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
        telefon: 'Bitte prüfen Sie die Telefonnummer.',
        nachricht: 'Bitte schreiben Sie ein paar Worte, worum es geht.',
        datenschutz: 'Bitte stimmen Sie zu, damit wir Ihre Anfrage bearbeiten können.',
        allgemein: 'Das hat nicht geklappt. Bitte schreiben Sie direkt an office@tenverde.at.',
      } as Record<string, string>,
    },
  },

  rechtliches: {
    platzhalter: 'ergänzen',
  },

  nichtGefunden: {
    titel: 'Seite nicht gefunden',
    h1: 'Hier wächst noch nichts.',
    text: 'Diese Seite gibt es nicht oder nicht mehr. Vielleicht hilft einer dieser Wege weiter.',
  },
};

export type Inhalt = typeof de;

const en: Inhalt = {
  meta: {
    titel: 'tenverde GmbH · We build software and invest in startups and real estate',
    kurz: 'tenverde',
    beschreibung:
      'tenverde is a software and investment company from Innsbruck. We build websites, apps and software for our own companies and for clients, and invest in startups and real estate in Innsbruck and Vienna.',
  },
  ui: {
    skip: 'Skip to content',
    marke: 'tenverde, to the home page',
    navLabel: 'Main navigation',
    menue: 'Menu',
    menueZu: 'Close menu',
    sprache: 'Choose language',
    neuerTab: '(opens in a new tab)',
    kopieren: 'Copy address',
    kopiert: 'Copied',
    kopierFehler: 'Please select and copy',
    zurueck: 'Back to home',
    land: 'Austria',
    fussNav: 'More pages',
    rechtliches: 'Legal',
  },
  nav: [
    { seite: 'strategie', text: 'Strategy' },
    { seite: 'bauen', text: 'Build with us' },
    { seite: 'ueber', text: 'About' },
    { seite: 'ankaufsprofil', text: 'Acquisition profile' },
    { seite: 'kontakt', text: 'Contact' },
  ],
  fuss: {
    impressum: 'Legal notice',
    datenschutz: 'Privacy',
    zeile: 'We build software and invest in startups and real estate. Innsbruck and Vienna.',
  },

  start: {
    h1: 'We build and we invest. In things that\u00A0grow.',
    lead:
      'tenverde is a software and investment company from Innsbruck. We build websites, apps and software, for our own companies and for clients. And we invest in startups and real estate in Innsbruck and Vienna.',
    cta1: 'Start a project',
    cta2: 'What we look for',
    projekteH2: 'Our projects',
    projekteLead: 'Companies we build ourselves: software for law, real estate and businesses, plus a podcast about crypto.',
    werkstattH2: 'Recent work',
    werkstattLead:
      'Websites, apps and software from the past few months, for law firms, brands, associations and businesses. We have blurred names, logos and faces. In between you will find concepts of our own, marked as such.',
    werkstattZurueck: 'Previous work',
    werkstattWeiter: 'Next work',
    werkstattVon: 'of',
    werkstattAnonym: 'anonymised',
    werkstattKonzept: 'Our own concept',
    websiteFolgt: 'Website coming soon',
    strategieH2: 'Where we invest',
    strategieLead: 'tenverde invests its own capital and holds for the long term. We decide ourselves and quickly, with no fund and no committee.',
    startupsH3: 'Startups at\npre-seed and seed',
    startupsText: 'We like to be there from the very start, while the team is still small and the product is taking shape.',
    immoH3: 'Real estate in\nInnsbruck and Vienna',
    immoText: 'Mostly apartments with 1 to 5 rooms, ideally new builds. Properties suited to Airbnb are always welcome.',
    zurStrategie: 'Read the strategy',
    zumProfil: 'See the acquisition profile',
    bauenH2: 'Got an idea? We build it.',
    bauenText:
      'Websites, apps, software and AI applications: we design and build what you need, from the first draft to running it. Write us a few sentences and we will come back with a proposal.',
    bauenCta: 'Start a project',
    ueberH2: 'Lukas Leys',
    ueberText:
      'Lukas Leys founded tenverde and runs the company. We build software for ourselves and for clients, invest in young businesses and buy real estate. What we build, we intend to hold for a long time and let grow at its own pace.',
    ueberCta: 'More about us',
    kontaktH2: 'Write to us.',
  },

  projekte: [
    { ...de.projekte[0], feld: 'Legal tech', text: 'AI software for legal work. Research, drafting and document review for law firms and in-house teams.' },
    { ...de.projekte[1], feld: 'Property management', text: 'AI agent for real estate in Austria. Keeps an eye on property, market and law, spots opportunities and sends timely reminders. For owners, landlords, agents and investors.' },
    { ...de.projekte[2], feld: 'HR tech', text: 'AI applications for businesses. Automating workflows that still run by hand today.' },
    { ...de.projekte[3], feld: 'Podcast', text: 'The crypto podcast from Vienna. Bitcoin, blockchain and the crypto economy explained clearly.' },
  ],

  projekteVertraulich: {
    name: 'More projects',
    feld: 'In progress',
    text: 'We are working on further companies and products. Some are under NDA, so we will show them once we are allowed to.',
    hinweis: 'Confidential, under NDA',
  },

  werkstatt: [
    { ...de.werkstatt[0], art: 'Website', titel: 'Law firm', text: 'Multilingual site for a law firm, with practice areas, legal tips and a direct emergency line.' },
    { ...de.werkstatt[1], art: 'Website', titel: 'Biodiversity farm', text: 'Site for a nature farm with bookings for stays, sponsorships, guided tours and events.' },
    { ...de.werkstatt[2], art: 'Software', titel: 'AI grant finder', text: 'Describe your plan in your own words and the AI finds matching grants among hundreds of programmes.' },
    { ...de.werkstatt[3], art: 'Website', titel: 'Food brand', text: 'Brand site for a snack ahead of its launch, with flavours, origin, a waiting list and an area for retailers.' },
    { ...de.werkstatt[4], art: 'Software', titel: 'Lease management', text: 'Overview of rental income, occupancy and open requests. New leases come from vetted templates, helped by an AI assistant.' },
    { ...de.werkstatt[5], art: 'App', titel: 'Donations for associations', text: 'Software that records and checks donations and reports them to the tax office automatically. Plus an app for donors.' },
    { ...de.werkstatt[6], art: 'Website', titel: 'Criminal defence', text: 'A dedicated site for a criminal law practice, with the process, common questions and an emergency number.' },
    { ...de.werkstatt[7], art: 'Software', titel: 'AI team for holiday rentals', text: 'Bots look after guests, marketing and operations. The overview shows what needs a decision today.' },
    { ...de.werkstatt[8], art: 'Website', titel: 'Real estate and investment group', text: 'Site for a group working in real estate, investment, energy and grants.' },
    { ...de.werkstatt[9], art: 'Website', titel: 'AI agent for real estate', text: 'Product site for an AI agent that keeps an eye on property, market and law, with features, pricing and a product tour.' },
    { ...de.werkstatt[10], art: 'Web app', titel: 'Gift card for a child’s portfolio', text: 'Design a card, pick an amount, pay by QR code. The money goes into the child’s investment account.' },
    { ...de.werkstatt[11], art: 'Software', titel: 'Grant map', text: 'Funders and programmes sorted by region and level, with amounts, deadlines and conditions.' },
    { ...de.werkstatt[12], art: 'Software', titel: 'Real estate contract platform', text: 'Leases for a large property portfolio, based on in-house templates, from legal assessment to signature.' },
    { ...de.werkstatt[13], art: 'Website', titel: 'Agency for AI staff', text: 'Site for an agency that puts together and runs teams of bots for businesses.' },
    { ...de.werkstatt[14], art: 'Website', titel: 'Sponsorships for nature', text: 'A subpage where visitors support trees, planting and wildlife protection with a contribution.' },
    { ...de.werkstatt[15], art: 'Website', titel: 'Newsroom and podcast', text: 'All about crypto: news and market updates for its own channels, podcast episodes and a custom terminal with market data. Kept dark, with a moving background.' },
    { ...de.werkstatt[16], art: 'Website', titel: 'Brand product page', text: 'Taste, ingredients, format and occasion at a glance, staged with large images and clear typography.' },
    { ...de.werkstatt[17], art: 'App', titel: 'Association software demo', text: 'A demo where associations see, without signing up, how donations are recorded and reported.' },
    { ...de.werkstatt[18], art: 'Website', titel: 'AI for legal work', text: 'Site for a legal tech company with AI products for research, drafting and document review.' },
    { ...de.werkstatt[19], art: 'Web app', titel: 'Animal map for travellers', text: 'Farms, petting zoos and wildlife parks across Europe on one map, filtered by animal and distance.' },
  ],

  /** Eigene Studien ohne Auftraggeber. In der Galerie immer als Konzept gekennzeichnet, nie als Referenz. */
  konzepte: [
    { id: 'konzept-tour-en', konzept: true, art: 'App', titel: 'Ski tours by time of day', text: 'The map works with sun, slope angle and time. When a face gets too warm, the route turns to the shaded side.' },
    { id: 'konzept-ersatzteil-en', konzept: true, art: 'App', titel: 'Spare part from a photo', text: 'Photograph the broken part. The app recognises dimensions and teeth and sends the file to a 3D printer nearby.' },
    { id: 'konzept-leerstand-en', konzept: true, art: 'Web app', titel: 'Empty shops for a while', text: 'Vacant shops can be booked for a few days, for pop-up stores, exhibitions or a bakery in Advent.' },
    { id: 'konzept-arztbrief-en', konzept: true, art: 'Web app', titel: 'Doctor’s letter in plain words', text: 'The report on the left, what it means on the right. Every sentence stays linked to its place in the original.' },
    { id: 'konzept-sonnenstrom-en', konzept: true, art: 'Software', titel: 'Solar power for the neighbourhood', text: 'Shows an energy community live which roof is sharing and whose kitchen the power ends up in.' },
    { id: 'konzept-waldradio-en', konzept: true, art: 'App', titel: 'Forest radio for hotel rooms', text: 'A microphone on the balcony, a display by the bed. Guests see which bird is waking them up.' },
    { id: 'konzept-baustoffe-en', konzept: true, art: 'Web app', titel: 'Exchange for leftover materials', text: 'What one site has left over, the next one collects. Sorted by material, quantity and distance.' },
    { id: 'konzept-erinnerungen-en', konzept: true, art: 'Website', titel: 'Family history by phone', text: 'One call a week with one question. The answers become a printed book for the family.' },
    { id: 'konzept-weinberg-en', konzept: true, art: 'Software', titel: 'Frost warning for vineyards', text: 'Predicts for every plot when the temperature drops below zero and sets the sprinklers in time.' },
    { id: 'konzept-rundgang-en', konzept: true, art: 'App', titel: 'A quote from a walk-through', text: 'Walk through the flat and say out loud what needs doing. At the end there is a finished quote with quantities and prices.' },
    { id: 'konzept-nachtzug-en', konzept: true, art: 'Website', titel: 'Booking for night trains', text: 'The whole route as one landscape: evening in the Alps on the left, sunrise in the south on the right.' },
    { id: 'konzept-buffet-en', konzept: true, art: 'Software', titel: 'Breakfast without surplus', text: 'Uses arrivals, weather and groups to work out how much of the buffet will really be eaten tomorrow.' },
  ],

  startups: {
    titel: 'Startup investments',
    kriterien: [
      { k: 'Stage', v: 'Pre-seed and seed, from the very start if possible' },
      { k: 'Sectors', v: 'Software, AI, LegalTech, PropTech' },
      { k: 'Region', v: 'Austria, Germany, Switzerland' },
      { k: 'Ticket', v: 'by arrangement' },
      { k: 'Plus', v: 'Experience in founding, product and law. Contacts to law firms and the real estate industry.' },
    ],
    cta: 'Send pitch deck',
    mail: mailto('Pitch deck', 'Hello,\n\nplease find our pitch deck attached.\n\nTeam:\nProduct:\nFunding round:\n\nBest regards'),
  },

  immobilien: {
    titel: 'Real estate acquisition profile',
    kriterien: [
      { k: 'Location', v: 'Innsbruck and surroundings, Vienna' },
      { k: 'Property', v: 'mainly apartments with 1 to 5 rooms' },
      { k: 'Condition', v: 'ideally new builds' },
      { k: 'Use', v: 'properties suited to Airbnb are always welcome' },
      { k: 'Deals', v: 'directly from owners or through agents, off-market welcome' },
    ],
    cta: 'Send exposé',
    mail: mailto(
      'Property',
      'Hello,\n\nI have a property for you.\n\nLocation:\nRooms and size:\nYear built or new build:\nAsking price:\n\nExposé and photos attached.\n\nBest regards',
    ),
  },

  strategie: {
    titel: 'Strategy',
    h1: 'In early. In for the long run.',
    lead:
      'tenverde invests its own capital in two fields: young software companies and real estate in Innsbruck and Vienna. We decide ourselves and quickly, with no fund and no committee, and hold for the long term.',
    startupsH2: 'We like to come in early.',
    startupsText: [
      'We prefer to be there from the very start, while the team is still small and a product is taking shape. That is where experience in founding, product and law helps most.',
      'We develop software for law, real estate and businesses ourselves. Founders get partners who know the work and think along.',
    ],
    schickenH3: 'What we need to start',
    schicken: ['your pitch deck', 'a few sentences on team and product', 'the status of your current funding round'],
    immoH2: 'Real estate in Innsbruck and Vienna.',
    immoText: [
      'In real estate we focus on two cities: Innsbruck and Vienna. We mainly look for apartments with 1 to 5 rooms, ideally new builds.',
      'As an Airbnb Superhost we know what matters for short-term rentals. Properties suited to that are always welcome.',
    ],
    prinzipienH2: 'How we invest',
    prinzipien: [
      { titel: 'Own capital', text: 'tenverde invests its own money. There are no investors we report to.' },
      { titel: 'Quick decisions', text: 'We decide ourselves, with no fund and no committee. You will soon know where you stand.' },
      { titel: 'Patience', text: 'What we buy and build, we intend to hold for a long time and let grow at its own pace.' },
    ],
  },

  ankauf: {
    titel: 'Acquisition profile',
    h1: 'We buy real estate in Innsbruck and Vienna.',
    lead:
      'Are you selling a property, or do you represent a suitable one as an agent? This is what we are looking for. We buy directly and decide ourselves, quickly.',
    profilH2: 'The profile',
    airbnbH2: 'Airbnb welcome.',
    airbnbText:
      'We are Airbnb Superhosts ourselves. Properties suited to short-term rentals are therefore always welcome: a good location, a sensible layout and house rules that allow it.',
    brauchtH2: 'What we need from you',
    braucht: [
      'location with address or district',
      'rooms, floor area and floor',
      'year built or a note on new build',
      'asking price',
      'exposé, floor plan and photos, where available',
    ],
    maklerH2: 'Agents are welcome.',
    maklerText:
      'Directly from the owner or through an agent: we review every suitable offer, off-market too. Send the documents and we will get back to you once we have seen them.',
  },

  bauen: {
    titel: 'Build with us',
    h1: 'Let us build something.',
    lead:
      'We build websites, apps and software, for our own companies and for you. Tell us what you need. And if you are building a company, we also come in as a partner or investor.',
    womitH2: 'What we build',
    womit: [
      { titel: 'Websites', text: 'Sites for law firms, brands, businesses and associations. Fast, multilingual and easy to find.' },
      { titel: 'Apps and software', text: 'Platforms, customer portals and tools that take work off your team.' },
      { titel: 'AI applications', text: 'Assistants and agents that research, check and take over workflows, as in our own products.' },
    ],
    wieH2: 'How we start',
    wie: [
      { titel: 'You write to us', text: 'A few sentences are enough: what you want to build, where you are and what you are looking for.' },
      { titel: 'We take a look', text: 'We go through your project together in a conversation.' },
      { titel: 'You get a proposal', text: 'If it fits, we send you a quote. Or we come in as co-founder, investor or partner.' },
    ],
    cta: 'Start a project',
    mail: mailto('Project', 'Hello,\n\nwe have a project for you.\n\nWhat we need (website, app, software):\nWhere we are:\nBy when:\n\nBest regards'),
  },

  ueber: {
    titel: 'About',
    h1: 'Lukas Leys',
    rolle: 'Founder and managing director of tenverde GmbH',
    text: [
      'tenverde is a software and investment company based in Innsbruck. Lukas Leys founded it and runs it. We build websites, apps and software for our own companies and for clients, invest early in startups and invest in real estate in the Innsbruck and Vienna areas.',
      'What we build, we intend to hold for a long time and let grow at its own pace. That goes for companies as much as for real estate.',
    ],
    portraet: 'Lukas Leys, founder and managing director of tenverde GmbH',
    superhost: 'Airbnb Superhost',
    lebenslaufH2: 'Résumé',
    pruefenHinweis: 'Taken from a public profile, please confirm',
    stationen: [
      { ...de.ueber.stationen[0], zeit: 'today', text: 'Founder and managing director. Software and investment company for our own software products, startup stakes and real estate.' },
      { ...de.ueber.stationen[1], zeit: 'today', text: 'Building AI software for legal work: research, drafting and document review.' },
      { ...de.ueber.stationen[2], zeit: 'today', text: 'Building an AI agent for real estate in Austria, for owners, landlords, agents and investors.' },
      { ...de.ueber.stationen[3], zeit: 'today', text: 'Building AI applications that automate workflows in companies.', },
      { ...de.ueber.stationen[4], zeit: 'today', ort: 'Vienna', text: 'Podcast about bitcoin, blockchain and the crypto economy.' },
      { ...de.ueber.stationen[5], zeit: 'since 2020', ort: 'Vienna', text: 'Founder and CEO of a legal tech company.' },
      { ...de.ueber.stationen[6], zeit: '2021 to 2023', titel: 'Podcast Krypto.Logisch', text: 'Host of a podcast about crypto.' },
      { ...de.ueber.stationen[7], text: 'Co-founder. Crypto and staking consultancy.' },
      { ...de.ueber.stationen[8], text: 'Founder.' },
      { ...de.ueber.stationen[9], titel: 'Volunteering', text: 'Chainlink Community Advocate in Austria. Co-lead of a NEOS working group on the crypto economy.' },
    ],
    themenH2: 'Topics we work on',
    themen: ['Law and LegalTech', 'Artificial intelligence', 'Real estate', 'Short-term rentals', 'Crypto and blockchain', 'Early-stage startups'],
    linkedin: 'Profile on LinkedIn',
  },

  kontakt: {
    titel: 'Contact',
    h1: 'Write to us.',
    lead: 'Write to us using the form, by email or on WhatsApp, or ask Beamy, our AI assistant. Tell us briefly what it is about.',
    wege: [
      { titel: 'Startup', text: 'Pitch deck, a few sentences on team and product, status of the round.', cta: 'Send pitch deck', key: 'startups' },
      { titel: 'Property', text: 'Location, rooms, floor area, asking price, exposé and photos.', cta: 'Send exposé', key: 'immobilien' },
      { titel: 'Project', text: 'Website, app or software: what you need, where you are and by when.', cta: 'Start a project', key: 'bauen' },
    ],
    anliegenH2: 'What is it about?',
    adresseH2: 'Post',
    mailHinweis: 'If no email app opens, copy the address.',
    telefon: 'Phone',
    schnell: {
      whatsapp: 'Write on WhatsApp',
      whatsappText: 'Hello tenverde, ',
      beamy: 'Ask Beamy',
      beamyHinweis: 'Our AI assistant answers questions about tenverde right away.',
      formular: 'Form',
    },
    formular: {
      h2: 'Send a message',
      lead: 'We will get back to you as soon as possible. Pitch decks, exposés and other documents are best sent by email.',
      anliegen: 'What is it about?',
      anliegenListe: [
        { key: 'bauen', text: 'Build a project' },
        { key: 'startups', text: 'Startup' },
        { key: 'immobilien', text: 'Property' },
        { key: 'anderes', text: 'Something else' },
      ],
      platzhalter: {
        bauen: 'Website, app or software: what you need, where you are and by when.',
        startups: 'A few sentences on team, product and status of the round.',
        immobilien: 'Location, rooms, floor area and asking price.',
        anderes: 'What is it about?',
      },
      name: 'Name',
      firma: 'Company',
      email: 'Email',
      telefon: 'Phone',
      optional: 'optional',
      nachricht: 'Your message',
      datenschutz: 'I agree that tenverde uses my details to handle my request.',
      datenschutzLink: 'Privacy',
      senden: 'Send message',
      sendet: 'Sending …',
      dankeH: 'Thank you, your message has arrived.',
      danke: 'We will get back to you as soon as possible. If you want to add something, simply write to office@tenverde.at.',
      noch: 'Send another message',
      vorbelegt: 'Beamy has pre-filled the form from your conversation. Please check everything before you send.',
      fehler: {
        name: 'Please enter your name.',
        email: 'Please enter a valid email address.',
        telefon: 'Please check the phone number.',
        nachricht: 'Please write a few words about what it is about.',
        datenschutz: 'Please agree so that we can handle your request.',
        allgemein: 'That did not work. Please write directly to office@tenverde.at.',
      },
    },
  },

  rechtliches: {
    platzhalter: 'to add',
  },

  nichtGefunden: {
    titel: 'Page not found',
    h1: 'Nothing grows here yet.',
    text: 'This page does not exist or no longer exists. One of these paths may help.',
  },
};

export const INHALT: Record<Sprache, Inhalt> = { de, en };

export function inhalt(sprache: Sprache): Inhalt {
  return INHALT[sprache];
}

/** Unbestätigte Lebenslaufstationen nur in der Vorschau zeigen (TENVERDE_VORSCHAU=1), nie live. */
export const ZEIGE_UNBESTAETIGT = process.env.TENVERDE_VORSCHAU === '1';
