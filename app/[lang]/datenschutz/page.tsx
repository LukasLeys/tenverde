import type { Metadata } from 'next';
import { spracheAus } from '@/components/Bausteine';
import { Leuchtwort } from '@/components/Leuchtwort';
import { Platzhalter } from '@/components/Platzhalter';
import { ADRESSE, EMAIL } from '@/lib/inhalt';
import { seitenMeta } from '@/lib/meta';
import { SPRACHEN } from '@/lib/routen';

export function generateStaticParams() {
  return SPRACHEN.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const sprache = await spracheAus(params);
  return seitenMeta('datenschutz', sprache, sprache === 'de' ? 'Datenschutz' : 'Privacy');
}

export default async function Datenschutz({ params }: { params: Promise<{ lang: string }> }) {
  const sprache = await spracheAus(params);
  const de = sprache === 'de';
  const mail = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;
  return (
    <section className="subhero wrap legal" aria-labelledby="seite-title">
      <div data-calm="">
        <Leuchtwort as="h1" id="seite-title">
          {de ? 'Datenschutz' : 'Privacy'}
        </Leuchtwort>
        <p>
          {de
            ? `Verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Website ist die ${ADRESSE.firma}, ${ADRESSE.strasse}, ${ADRESSE.ort}, Österreich, `
            : `The controller for personal data processed on this website is ${ADRESSE.firma}, ${ADRESSE.strasse}, ${ADRESSE.ort}, Austria, `}
          {mail}.
        </p>

        <h2>{de ? 'Besuch der Website' : 'Visiting this website'}</h2>
        <p>
          {de
            ? 'Diese Website setzt keine Cookies und verwendet keine Analyse- oder Trackingdienste. In Ihrem Browser speichert sie nur etwas, wenn Sie mit Beamy schreiben (siehe unten). Beim Aufruf speichert der Hosting-Anbieter '
            : 'This website sets no cookies and uses no analytics or tracking services. It only stores something in your browser if you chat with Beamy (see below). When you visit, the hosting provider '}
          Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA,
          {de
            ? ' technisch notwendige Server-Logdaten wie IP-Adresse, Datum, Uhrzeit und aufgerufene Seite. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO). Die Daten werden nach '
            : ' stores technically necessary server logs such as IP address, date, time and the page requested. The legal basis is our legitimate interest in secure operation (Art. 6(1)(f) GDPR). Logs are deleted after '}
          <Platzhalter>{de ? 'Frist ergänzen' : 'period to add'}</Platzhalter>
          {de ? ' gelöscht.' : '.'}
        </p>

        <p>
          {de
            ? 'Vercel betreibt ein weltweites Netz von Servern. Die Seiten werden möglichst nah am Besucher ausgeliefert, die Serverfunktionen laufen in Frankfurt am Main. Eine Übermittlung von Daten in die USA ist dabei nicht ausgeschlossen. Sie erfolgt auf Grundlage der Standardvertragsklauseln der Europäischen Kommission und des Auftragsverarbeitungsvertrags mit Vercel. '
            : 'Vercel operates a worldwide network of servers. Pages are delivered from locations close to the visitor, server functions run in Frankfurt am Main. A transfer of data to the USA cannot be ruled out. It is based on the European Commission’s standard contractual clauses and the data processing agreement with Vercel. '}
          <Platzhalter>{de ? 'rechtlich prüfen' : 'legal review'}</Platzhalter>
        </p>

        <h3>{de ? 'Schriftarten' : 'Fonts'}</h3>
        <p>
          {de
            ? 'Die Schriften Red Hat Display und Figtree werden von dieser Website selbst ausgeliefert. Es werden dabei keine Daten an Google oder andere Schriftanbieter übertragen.'
            : 'The fonts Red Hat Display and Figtree are served by this website itself. No data is sent to Google or any other font provider.'}
        </p>

        <h3>{de ? 'Kontakt per E-Mail oder Telefon' : 'Contact by email or phone'}</h3>
        <p>
          {de
            ? 'Wenn Sie uns schreiben oder anrufen, verarbeiten wir Ihre Angaben und mitgesendete Unterlagen wie Pitch Decks, Exposés oder Projektbeschreibungen, um Ihre Anfrage zu bearbeiten (Art. 6 Abs. 1 lit. b und f DSGVO). Wir geben diese Daten nicht ohne Ihre Zustimmung weiter und löschen sie, sobald sie für die Bearbeitung nicht mehr nötig sind und keine gesetzlichen Aufbewahrungspflichten bestehen.'
            : 'When you write to us or call us, we process your details and any documents you send, such as pitch decks, exposés or project descriptions, to handle your enquiry (Art. 6(1)(b) and (f) GDPR). We do not pass this data on without your consent and delete it once it is no longer needed and no statutory retention period applies.'}
        </p>

        <h3 id="ds-formular">{de ? 'Kontaktformular' : 'Contact form'}</h3>
        <p>
          {de
            ? 'Wenn Sie das Kontaktformular senden, schicken wir Ihre Angaben (Anliegen, Name, E-Mail-Adresse, auf Wunsch Telefonnummer und Firma, Ihre Nachricht) als E-Mail an unser Postfach. Wir verwenden sie nur, um Ihre Anfrage zu bearbeiten (Art. 6 Abs. 1 lit. b DSGVO). Danach bekommen Sie automatisch eine Bestätigung an Ihre E-Mail-Adresse. Auf der Website selbst wird nichts gespeichert. Die E-Mails gehen über '
            : 'When you send the contact form, we send your details (topic, name, email address, optionally phone number and company, your message) as an email to our mailbox. We use them only to handle your enquiry (Art. 6(1)(b) GDPR). You then automatically receive a confirmation at your email address. Nothing is stored on the website itself. The emails are sent and stored via '}
          Google Workspace (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, {de ? 'Irland' : 'Ireland'})
          {de
            ? ', auf Grundlage eines Auftragsverarbeitungsvertrags. Eine Übermittlung in die USA ist dabei nicht ausgeschlossen; sie erfolgt auf Grundlage der Standardvertragsklauseln der Europäischen Kommission.'
            : ', based on a data processing agreement. A transfer to the USA cannot be ruled out; it is based on the European Commission’s standard contractual clauses.'}
        </p>

        <h3 id="ds-whatsapp">WhatsApp</h3>
        <p>
          {de
            ? 'Der Knopf „WhatsApp“ öffnet WhatsApp mit unserer Nummer. Erst wenn Sie dort eine Nachricht schreiben, gelten die Datenschutzbestimmungen von WhatsApp (WhatsApp Ireland Limited, Meta). Dabei können Daten in die USA übertragen werden. Wenn Sie das nicht möchten, schreiben Sie uns lieber per E-Mail oder über das Formular.'
            : 'The “WhatsApp” button opens WhatsApp with our number. Only once you write a message there do the privacy terms of WhatsApp (WhatsApp Ireland Limited, Meta) apply. Data may be transferred to the USA. If you do not want this, please use email or the form instead.'}
        </p>

        <h3 id="ds-telegram">Telegram</h3>
        <p>
          {de
            ? 'Der Knopf „Telegram“ öffnet Telegram mit unserer Nummer. Erst wenn Sie dort eine Nachricht schreiben, gelten die Datenschutzbestimmungen von Telegram. Der Betreiber sitzt außerhalb der EU, Ihre Daten können daher in Länder ohne vergleichbaren Datenschutz übertragen werden. Wenn Sie das nicht möchten, schreiben Sie uns lieber per E-Mail oder über das Formular.'
            : 'The “Telegram” button opens Telegram with our number. Only once you write a message there do the privacy terms of Telegram apply. The operator is based outside the EU, so your data may be transferred to countries without comparable data protection. If you do not want this, please use email or the form instead.'}
        </p>

        <h3 id="ds-beamy">{de ? 'Beamy, der KI-Assistent' : 'Beamy, the AI assistant'}</h3>
        <p>
          {de
            ? 'Beamy beantwortet Fragen zu tenverde, nur aus den Inhalten dieser Website. Ihre Frage und die letzten Nachrichten des Gesprächs gehen dazu an Mistral AI SAS, 15 rue des Halles, 75001 Paris, Frankreich, die die Antwort erzeugt. Mistral verarbeitet die Daten in der EU als Auftragsverarbeiter und verwendet sie nicht, um Modelle zu trainieren. Wir speichern die Gespräche nicht. Ihr Browser merkt sich das Gespräch, bis Sie den Tab schließen (Session Storage). Rechtsgrundlage ist unser berechtigtes Interesse, Fragen schnell zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Bitte geben Sie im Chat keine persönlichen Daten ein. Beamy ist eine KI und kann sich irren.'
            : 'Beamy answers questions about tenverde, using only the content of this website. Your question and the latest messages of the conversation are sent to Mistral AI SAS, 15 rue des Halles, 75001 Paris, France, which generates the answer. Mistral processes the data in the EU as a processor and does not use it to train models. We do not store the conversations. Your browser keeps the conversation until you close the tab (session storage). The legal basis is our legitimate interest in answering questions quickly (Art. 6(1)(f) GDPR). Please do not enter personal data in the chat. Beamy is an AI and can make mistakes.'}{' '}
          <Platzhalter>{de ? 'Auftragsverarbeitung mit Mistral prüfen' : 'check processing agreement with Mistral'}</Platzhalter>
        </p>
        <p>
          {de
            ? 'Wenn Sie möchten, fasst Beamy das Gespräch zusammen. Sie sehen die Zusammenfassung, ergänzen Name und Kontakt und senden selbst. Dann geht sie wie das Kontaktformular als E-Mail an uns.'
            : 'If you wish, Beamy summarises the conversation. You see the summary, add your name and contact details and send it yourself. It then reaches us by email, like the contact form.'}
        </p>

        <h3>{de ? 'Links zu anderen Websites' : 'Links to other websites'}</h3>
        <p>
          {de
            ? 'Links zu LinkedIn und zu den Websites unserer Projekte öffnen Seiten anderer Anbieter. Erst wenn Sie einem Link folgen, gelten deren Datenschutzbestimmungen.'
            : "Links to LinkedIn and to our projects' websites open pages of other providers. Their privacy policies apply only once you follow such a link."}
        </p>

        <h2>{de ? 'Ihre Rechte' : 'Your rights'}</h2>
        <p>
          {de
            ? 'Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Eine Nachricht an '
            : 'You have the right of access, rectification, erasure, restriction of processing, data portability and objection. A message to '}
          {mail}
          {de
            ? ' genügt. Beschwerden können Sie bei der Österreichischen Datenschutzbehörde einbringen, Barichgasse 40-42, 1030 Wien, '
            : ' is enough. You can lodge a complaint with the Austrian Data Protection Authority, Barichgasse 40-42, 1030 Vienna, '}
          <a href="https://www.dsb.gv.at" target="_blank" rel="noopener">
            dsb.gv.at
          </a>
          .
        </p>
      </div>
    </section>
  );
}
