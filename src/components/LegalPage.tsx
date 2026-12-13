import { useState, useEffect } from 'react';
import { Section, VStack, HStack, Heading, Text, Link, Button } from '@astryxdesign/core';
import { Icon } from '@astryxdesign/core/Icon';
import { CONTACTS } from '../data/curatedData';
import { TelemetryBackground } from './TelemetryBackground';

export type LegalTab = 'privacy' | 'cookies';
export type LegalLang = 'en' | 'it';

export interface LegalPageProps {
  tab: LegalTab;
  onNavigate: (path: '/' | '/privacy' | '/cookies') => void;
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;

interface LegalSection {
  num: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

const PRIVACY_EN: LegalSection[] = [
  {
    num: '01',
    title: 'Data Controller',
    paragraphs: [
      'This website (benassimatteo.dev) is a personal, non-commercial portfolio operated by Matteo Benassi, a Computer Engineering student based in Mantova (MN), Italy, acting as a private individual (no commercial activity or VAT registration).',
      'Data Controller: Matteo Benassi — Mantova, Italy. Dedicated contact email for any privacy inquiry or to exercise your rights: privacy@benassimatteo.dev.',
    ],
  },
  {
    num: '02',
    title: 'Personal Data Processed, Purposes and Legal Bases',
    paragraphs: [
      'This website does not include contact forms, user accounts, newsletters, comments, advertising, analytics or tracking scripts. Personal data is processed solely in the following limited cases:',
    ],
    bullets: [
      'Technical connection and browsing data: when you visit this website, the hosting and edge delivery infrastructure (Cloudflare) automatically processes technical HTTP request data (such as IP address, timestamp, requested URL, HTTP status code, browser User-Agent and Referer header) strictly to deliver static files, protect against abuse/DDoS attacks and keep the site available. Legal basis: legitimate interest of the Controller (Art. 6(1)(f) GDPR). Application-level Workers observability (invocation logs and traces) is disabled.',
      'Voluntary email correspondence: if you voluntarily send an email to info@benassimatteo.dev or privacy@benassimatteo.dev (or copy the address to contact me), I process your email address, name and any information or attachments you choose to include solely to read and reply to your message. Legal basis: performance of pre-contractual measures at your request (Art. 6(1)(b) GDPR) and/or legitimate interest in responding to inquiries (Art. 6(1)(f) GDPR).',
      'Compliance with legal obligations: where strictly necessary to comply with applicable EU or Italian law or lawful requests from authorities. Legal basis: legal obligation (Art. 6(1)(c) GDPR).',
    ],
  },
  {
    num: '03',
    title: 'Data Processors and Transfers Outside the EEA',
    paragraphs: [
      'Personal data is never sold, rented or shared with advertisers or data brokers. To host the website and receive emails, the Controller relies exclusively on the following service providers:',
    ],
    bullets: [
      'Cloudflare, Inc. (San Francisco, CA, USA) — provides static website hosting (Cloudflare Workers Static Assets), DNS, TLS/CDN delivery, DDoS protection and Cloudflare Email Routing for info@benassimatteo.dev and privacy@benassimatteo.dev. Cloudflare acts as Data Processor under the Cloudflare Data Processing Addendum (Art. 28 GDPR). Transfers to the United States are safeguarded by the European Commission adequacy decision for the EU–US Data Privacy Framework (Cloudflare is certified) and Standard Contractual Clauses (SCCs).',
      'Google LLC / Google Ireland Limited (Gmail) — receives and stores emails forwarded via Cloudflare Email Routing to info@benassimatteo.dev and privacy@benassimatteo.dev. Any transfer to the United States is safeguarded by the EU–US Data Privacy Framework adequacy decision and Standard Contractual Clauses (SCCs).',
    ],
  },
  {
    num: '04',
    title: 'Data Retention',
    paragraphs: [
      'In accordance with the storage limitation principle (Art. 5(1)(e) GDPR), personal data is kept only for as long as strictly necessary:',
    ],
    bullets: [
      'Technical infrastructure logs: Cloudflare Workers invocation log persistence is disabled in configuration; transient edge security/network logs managed by Cloudflare are retained only for the minimal operational window required for security and DDoS mitigation.',
      'Email correspondence: messages sent to info@benassimatteo.dev or privacy@benassimatteo.dev are kept for the time necessary to handle the conversation or request and are periodically deleted (ordinarily within 24 months of the last exchange), unless a longer period is needed for ongoing projects or legal obligations.',
    ],
  },
  {
    num: '05',
    title: 'Nature of Provision and Automated Decision-Making',
    paragraphs: [
      'Processing of technical connection data is necessary to serve the web pages requested by your browser. Providing personal data by emailing info@benassimatteo.dev or privacy@benassimatteo.dev is completely optional.',
      'No profiling, behavioral tracking or automated decision-making within the meaning of Art. 22 GDPR is performed on this website.',
    ],
  },
  {
    num: '06',
    title: 'Your Rights Under the GDPR',
    paragraphs: [
      'Under Articles 15–22 of Regulation (EU) 2016/679 (GDPR), you have the right at any time, free of charge, to request:',
    ],
    bullets: [
      'Access to your personal data and confirmation of whether it is being processed (Art. 15);',
      'Rectification of inaccurate or incomplete data (Art. 16);',
      'Erasure of your personal data ("right to be forgotten") where applicable (Art. 17);',
      'Restriction of processing (Art. 18) and data portability where applicable (Art. 20);',
      'Objection to processing based on legitimate interest (Art. 21).',
    ],
  },
  {
    num: '07',
    title: 'How to Exercise Rights and Right to Lodge a Complaint',
    paragraphs: [
      'To exercise any of the above rights, write to privacy@benassimatteo.dev. Requests are answered without undue delay and at the latest within one month (Art. 12(3) GDPR).',
      'If you believe that processing of your personal data infringes the GDPR or Italian privacy law, you also have the right to lodge a complaint with the Italian Supervisory Authority (Art. 77 GDPR): Garante per la Protezione dei Dati Personali, Piazza Venezia 11, 00187 Roma, Italy — PEC: protocollo@pec.gpdp.it — https://www.garanteprivacy.it.',
    ],
  },
  {
    num: '08',
    title: 'External Links, Subdomains and Legal Notice',
    paragraphs: [
      'This website contains outbound links to external websites and repositories (such as GitHub, LinkedIn, getoxide.dev, cavallinilorenzo.com) and to separate project subdomains (scrobblrs.benassimatteo.dev, spotify-history-analyzer.benassimatteo.dev). No connection is made to those destinations unless you explicitly click a link; each external site is governed by its own privacy policy.',
      'All self-hosted typefaces used on this website (Archivo, Space Grotesk and Geist Mono) are distributed under the SIL Open Font License 1.1 (OFL-1.1). Third-party names and marks shown in project descriptions (e.g., Consorzio di Bonifica Garda Chiese, UNIMORE, Novellini S.p.A.) belong to their respective owners and are used purely for descriptive attribution.',
    ],
  },
];

const PRIVACY_IT: LegalSection[] = [
  {
    num: '01',
    title: 'Titolare del Trattamento',
    paragraphs: [
      'Il presente sito web (benassimatteo.dev) è un portfolio personale non commerciale gestito da Matteo Benassi, studente di Ingegneria Informatica residente in provincia di Mantova (MN), Italia, in qualità di soggetto privato (senza Partita IVA né attività commerciale o professionale abituale).',
      'Titolare del Trattamento: Matteo Benassi — Mantova, Italia. Email dedicata per qualsiasi richiesta in materia di privacy o per l’esercizio dei diritti: privacy@benassimatteo.dev.',
    ],
  },
  {
    num: '02',
    title: 'Tipologie di Dati Trattati, Finalità e Basi Giuridiche',
    paragraphs: [
      'Questo sito non contiene form di raccolta dati, aree riservate, newsletter, sistemi di commenti, pubblicità, strumenti di analytics o script di tracciamento. I dati personali sono trattati esclusivamente nei seguenti casi limitati:',
    ],
    bullets: [
      'Dati tecnici di navigazione e connessione: durante l’accesso al sito, l’infrastruttura di hosting ed edge delivery (Cloudflare) tratta automaticamente dati tecnici della richiesta HTTP (quali indirizzo IP, data e ora, URL richiesto, codice di stato, User-Agent del browser e header Referer) al solo fine di erogare i file statici, prevenire abusi/attacchi DDoS e garantire la sicurezza del servizio. Base giuridica: legittimo interesse del Titolare (Art. 6, par. 1, lett. f, GDPR). L’observability applicativa su Cloudflare Workers (log di invocazione e trace) è disattivata.',
      'Comunicazioni volontarie via email: l’invio facoltativo e volontario di email a info@benassimatteo.dev o privacy@benassimatteo.dev comporta l’acquisizione dell’indirizzo del mittente, del nome e degli eventuali dati o allegati inseriti nel messaggio, trattati esclusivamente per rispondere alla richiesta. Base giuridica: esecuzione di misure precontrattuali adottate su richiesta dell’interessato (Art. 6, par. 1, lett. b, GDPR) e/o legittimo interesse a riscontrare le comunicazioni ricevute (Art. 6, par. 1, lett. f, GDPR).',
      'Adempimento di obblighi di legge: laddove strettamente necessario per ottemperare a norme UE o italiane o a ordini dell’Autorità. Base giuridica: obbligo legale (Art. 6, par. 1, lett. c, GDPR).',
    ],
  },
  {
    num: '03',
    title: 'Destinatari, Responsabili del Trattamento e Trasferimenti Extra-UE',
    paragraphs: [
      'I dati personali non vengono mai venduti, ceduti o condivisi con reti pubblicitarie o data broker. Per l’erogazione del sito e la gestione della posta elettronica, il Titolare si avvale esclusivamente dei seguenti fornitori:',
    ],
    bullets: [
      'Cloudflare, Inc. (San Francisco, CA, USA) — fornisce l’hosting statico (Cloudflare Workers Static Assets), DNS, distribuzione CDN/TLS, protezione DDoS e il servizio Cloudflare Email Routing per info@benassimatteo.dev e privacy@benassimatteo.dev. Cloudflare opera quale Responsabile del Trattamento ai sensi del Cloudflare Data Processing Addendum (Art. 28 GDPR). Il trasferimento verso gli Stati Uniti è garantito dalla Decisione di Adeguatezza della Commissione Europea relativa all’EU–US Data Privacy Framework (a cui Cloudflare aderisce) e dalle Clausole Contrattuali Tipo (SCC).',
      'Google LLC / Google Ireland Limited (Gmail) — riceve e conserva le email inoltrate da Cloudflare Email Routing verso info@benassimatteo.dev e privacy@benassimatteo.dev. Gli eventuali trasferimenti verso gli Stati Uniti sono tutelati dalla Decisione di Adeguatezza EU–US Data Privacy Framework e dalle Clausole Contrattuali Tipo (SCC).',
    ],
  },
  {
    num: '04',
    title: 'Periodo di Conservazione dei Dati',
    paragraphs: [
      'In conformità al principio di limitazione della conservazione (Art. 5, par. 1, lett. e, GDPR), i dati sono conservati solo per il tempo strettamente necessario:',
    ],
    bullets: [
      'Log tecnici infrastrutturali: la persistenza dei log di invocazione Workers è disabilitata; gli eventuali log transitori di rete/sicurezza gestiti da Cloudflare sono conservati per il solo intervallo tecnico minimo necessario alla sicurezza e alla mitigazione di abusi.',
      'Corrispondenza email: i messaggi ricevuti su info@benassimatteo.dev o privacy@benassimatteo.dev sono conservati per il tempo necessario a gestire la richiesta o la collaborazione e cancellati periodicamente (di norma entro 24 mesi dall’ultimo scambio), salvo progetti in corso o obblighi di legge.',
    ],
  },
  {
    num: '05',
    title: 'Natura del Conferimento e Assenza di Profilazione',
    paragraphs: [
      'Il trattamento dei dati tecnici di connessione è necessario per consentire la trasmissione delle pagine web richieste dal browser. L’invio di comunicazioni via email a info@benassimatteo.dev o privacy@benassimatteo.dev è del tutto facoltativo.',
      'Su questo sito non viene effettuata alcuna attività di profilazione, tracciamento comportamentale né alcun processo decisionale automatizzato ai sensi dell’Art. 22 GDPR.',
    ],
  },
  {
    num: '06',
    title: 'Diritti dell’Interessato',
    paragraphs: [
      'Ai sensi degli articoli 15–22 del Regolamento (UE) 2016/679 (GDPR), l’interessato può esercitare gratuitamente in qualsiasi momento i seguenti diritti:',
    ],
    bullets: [
      'Accesso ai propri dati personali e conferma dell’esistenza o meno di un trattamento (Art. 15);',
      'Rettifica dei dati inesatti o integrazione dei dati incompleti (Art. 16);',
      'Cancellazione dei dati personali («diritto all’oblio») nei casi previsti dalla legge (Art. 17);',
      'Limitazione del trattamento (Art. 18) e portabilità dei dati ove applicabile (Art. 20);',
      'Opposizione al trattamento basato sul legittimo interesse (Art. 21).',
    ],
  },
  {
    num: '07',
    title: 'Modalità di Esercizio dei Diritti e Reclamo al Garante',
    paragraphs: [
      'Per esercitare i propri diritti è possibile scrivere in qualsiasi momento a privacy@benassimatteo.dev. Il Titolare fornirà riscontro senza ingiustificato ritardo e comunque entro un mese dalla richiesta (Art. 12, par. 3, GDPR).',
      'Qualora ritenga che il trattamento violi il GDPR o il D.Lgs. 196/2003 (Codice Privacy), l’interessato ha il diritto di proporre reclamo all’Autorità di controllo competente (Art. 77 GDPR): Garante per la Protezione dei Dati Personali, Piazza Venezia 11, 00187 Roma — PEC: protocollo@pec.gpdp.it — https://www.garanteprivacy.it.',
    ],
  },
  {
    num: '08',
    title: 'Link Esterni, Sottodomini e Note Legali',
    paragraphs: [
      'Il sito contiene collegamenti verso siti e repository esterni (es. GitHub, LinkedIn, getoxide.dev, cavallinilorenzo.com) nonché verso sottodomini di progetti distinti (scrobblrs.benassimatteo.dev, spotify-history-analyzer.benassimatteo.dev). Nessuna connessione verso tali destinazioni avviene prima del clic esplicito dell’utente; ciascun sito esterno è regolato dalla propria informativa privacy.',
      'Tutti i font ospitati localmente su questo sito (Archivo, Space Grotesk e Geist Mono) sono rilasciati sotto licenza SIL Open Font License 1.1 (OFL-1.1). I nomi e i marchi di terze parti citati nella descrizione dei progetti (es. Consorzio di Bonifica Garda Chiese, UNIMORE, Novellini S.p.A.) appartengono ai rispettivi proprietari e sono usati a solo scopo descrittivo.',
    ],
  },
];

const COOKIES_EN: LegalSection[] = [
  {
    num: '01',
    title: 'Zero Tracking, Zero Profiling and Zero Third-Party Requests',
    paragraphs: [
      'benassimatteo.dev is designed with a strict Privacy-by-Design architecture (Art. 25 GDPR):',
    ],
    bullets: [
      'No application cookies are set by the website code;',
      'No localStorage, sessionStorage or IndexedDB entries are written by the website;',
      'No analytics, advertising, social media or profiling scripts (such as Google Analytics, Meta Pixel or Hotjar) are installed;',
      'No third-party network requests are triggered on page load: all fonts (Archivo, Space Grotesk, Geist Mono), icons, stylesheets and images are self-hosted directly on benassimatteo.dev and enforced via a strict Content-Security-Policy.',
    ],
  },
  {
    num: '02',
    title: 'Why No Cookie Consent Banner Is Displayed',
    paragraphs: [
      'Under Art. 122(1) of the Italian Privacy Code (D.Lgs. 196/2003, implementing the ePrivacy Directive 2002/58/EC) and Section 7.1 of the Italian Data Protection Authority (Garante) Cookie Guidelines of 10 June 2021 (Measure no. 231/2021), websites that do not install profiling, analytics or other non-technical cookies/trackers are not required to show a consent banner. Providing clear, accessible information in the footer is fully compliant.',
    ],
  },
  {
    num: '03',
    title: 'Strictly Necessary Infrastructure Security Cookies (Cloudflare)',
    paragraphs: [
      'This website is delivered through Cloudflare, Inc. During normal browsing, no cookies are set. Only in the event of anomalous traffic, automated abuse detection or a security challenge, Cloudflare may set strictly necessary technical security cookies:',
    ],
    bullets: [
      '__cf_bm (Cloudflare Bot Management, if triggered) — strictly technical cookie used solely to distinguish human visitors from automated bots and protect the site from malicious traffic. Typical duration: 30 minutes of inactivity.',
      'cf_clearance (Cloudflare Security Challenge, if triggered) — strictly technical cookie storing proof that a visitor passed a Cloudflare security challenge so it is not repeated on subsequent requests.',
    ],
  },
  {
    num: '04',
    title: 'How to Manage or Delete Cookies in Your Browser',
    paragraphs: [
      'You can view, block or delete cookies at any time through your browser privacy settings (Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge). Blocking strictly technical security cookies may occasionally cause security challenges to reappear.',
      'For full details on the Data Controller, data processors, retention periods and your GDPR rights (including complaints to the Garante per la Protezione dei Dati Personali), please see the Privacy Policy.',
    ],
  },
];

const COOKIES_IT: LegalSection[] = [
  {
    num: '01',
    title: 'Zero Tracciamento, Zero Profilazione e Zero Richieste a Terze Parti',
    paragraphs: [
      'benassimatteo.dev adotta un’architettura rigorosamente orientata alla Privacy by Design (Art. 25 GDPR):',
    ],
    bullets: [
      'Il codice del sito non installa alcun cookie applicativo;',
      'Il sito non utilizza localStorage, sessionStorage né IndexedDB;',
      'Non è presente alcuno script di analytics, marketing, social plugin o profilazione (es. Google Analytics, Meta Pixel, Hotjar, ecc.);',
      'Al caricamento iniziale non viene effettuata alcuna richiesta verso domini esterni: tutti i font (Archivo, Space Grotesk, Geist Mono), le icone, i fogli di stile e le immagini sono serviti localmente (self-hosted) da benassimatteo.dev, con vincolo tecnico tramite Content-Security-Policy.',
    ],
  },
  {
    num: '02',
    title: 'Perché Non È Presente un Cookie Banner',
    paragraphs: [
      'Ai sensi dell’Art. 122, comma 1, del D.Lgs. 196/2003 (Codice Privacy) e del § 7.1 delle Linee Guida cookie e altri strumenti di tracciamento del Garante per la Protezione dei Dati Personali (Provvedimento n. 231 del 10 giugno 2021), per i siti che non utilizzano cookie di profilazione, analytics non anonimizzati o altri strumenti non tecnici non è richiesto il consenso preventivo né la visualizzazione di un banner: è sufficiente rendere disponibile la presente informativa nel footer.',
    ],
  },
  {
    num: '03',
    title: 'Eventuali Cookie Tecnici di Sicurezza Infrastrutturale (Cloudflare)',
    paragraphs: [
      'Il sito è distribuito tramite Cloudflare, Inc. Nella normale navigazione non viene impostato alcun cookie. Esclusivamente in caso di traffico anomalo, mitigazione bot o verifica di sicurezza, l’infrastruttura Cloudflare può impostare cookie tecnici strettamente necessari:',
    ],
    bullets: [
      '__cf_bm (Cloudflare Bot Management, se attivato) — cookie strettamente tecnico utilizzato esclusivamente per distinguere gli utenti umani dai bot automatici e proteggere il sito da abusi. Durata tipica: 30 minuti di inattività.',
      'cf_clearance (Cloudflare Security Challenge, se attivato) — cookie strettamente tecnico che registra il superamento di una verifica di sicurezza anti-bot per evitare di riproporla alle richieste successive.',
    ],
  },
  {
    num: '04',
    title: 'Gestione dei Cookie tramite Browser',
    paragraphs: [
      'L’utente può visualizzare, bloccare o eliminare i cookie in qualsiasi momento tramite le impostazioni sulla privacy del proprio browser (Google Chrome, Mozilla Firefox, Apple Safari, Microsoft Edge). La disabilitazione di eventuali cookie tecnici di sicurezza potrebbe comportare la riproposizione di controlli anti-bot in caso di traffico anomalo.',
      'Per le informazioni complete su Titolare del Trattamento, Responsabili, tempi di conservazione e diritti dell’interessato (incluso il reclamo al Garante per la Protezione dei Dati Personali), si rinvia alla Privacy Policy.',
    ],
  },
];

export function LegalPage({ tab, onNavigate }: LegalPageProps) {
  const [lang, setLang] = useState<LegalLang>('en');

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const container = document.querySelector<HTMLElement>('.livrea-legal-shell');
    if (container) container.scrollTop = 0;
  }, [tab]);

  const sections =
    tab === 'privacy'
      ? lang === 'en'
        ? PRIVACY_EN
        : PRIVACY_IT
      : lang === 'en'
        ? COOKIES_EN
        : COOKIES_IT;

  const isPrivacy = tab === 'privacy';
  const pageTitle = isPrivacy
    ? lang === 'en'
      ? 'Privacy Policy'
      : 'Informativa sulla Privacy'
    : lang === 'en'
      ? 'Cookie Policy'
      : 'Informativa sui Cookie';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${pageTitle} — Matteo Benassi`;
    return () => {
      document.documentElement.lang = 'en';
    };
  }, [lang, pageTitle]);

  const pageSubtitle = isPrivacy
    ? lang === 'en'
      ? 'Information pursuant to Art. 13 of Regulation (EU) 2016/679 (GDPR) and Italian Legislative Decree 196/2003.'
      : 'Informativa ai sensi dell’Art. 13 del Regolamento (UE) 2016/679 (GDPR) e del D.Lgs. 196/2003 (Codice Privacy).'
    : lang === 'en'
      ? 'Information pursuant to Art. 122 of Italian Legislative Decree 196/2003 and the Garante Guidelines of 10 June 2021.'
      : 'Informativa ai sensi dell’Art. 122 del D.Lgs. 196/2003 e delle Linee Guida del Garante del 10 giugno 2021.';

  return (
    <Section variant="transparent" paddingBlock={0} paddingInline={0} className="livrea-legal-shell">
      <TelemetryBackground />

      <VStack as="main" gap={6} width="100%" className="livrea-legal-main">
        {/* Top bar */}
        <HStack justify="between" align="center" wrap="wrap" gap={3} width="100%" className="livrea-telemetry-header">
          <HStack align="center" gap={2} className="livrea-telemetry-left">
            <Text as="span" className="livrea-red-indicator" aria-hidden="true">
              {'\u00A0'}
            </Text>
            <Text type="code" size="sm" color="primary" className="livrea-kicker-num">
              {isPrivacy ? 'GDPR' : 'ePRIVACY'}
            </Text>
            <Text size="sm" color="secondary" className="livrea-kicker">
              benassimatteo.dev
            </Text>
          </HStack>

          <HStack align="center" gap={2} wrap="wrap">
            <Button
              label="EN"
              size="sm"
              variant={lang === 'en' ? 'primary' : 'secondary'}
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
            />
            <Button
              label="IT"
              size="sm"
              variant={lang === 'it' ? 'primary' : 'secondary'}
              onClick={() => setLang('it')}
              aria-pressed={lang === 'it'}
            />
            <Button
              label={lang === 'en' ? 'Back to portfolio' : 'Torna al portfolio'}
              size="sm"
              variant="secondary"
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            />
          </HStack>
        </HStack>

        {/* Document header & tab switch */}
        <VStack gap={3} width="100%">
          <HStack as="nav" gap={2} wrap="wrap" aria-label={lang === 'en' ? 'Legal documents' : 'Documenti legali'}>
            <Button
              label="Privacy Policy"
              size="sm"
              variant={isPrivacy ? 'primary' : 'secondary'}
              href="/privacy"
              aria-current={isPrivacy ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy');
              }}
            />
            <Button
              label="Cookie Policy"
              size="sm"
              variant={!isPrivacy ? 'primary' : 'secondary'}
              href="/cookies"
              aria-current={!isPrivacy ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/cookies');
              }}
            />
          </HStack>

          <Heading level={1} className="livrea-section-head">
            {pageTitle}
          </Heading>
          <Text as="p" color="secondary" className="livrea-section-lead">
            {pageSubtitle}
          </Text>
          <Text type="code" size="sm" color="secondary">
            {lang === 'en' ? 'Last updated: December 2026' : 'Ultimo aggiornamento: Dicembre 2026'}
          </Text>
        </VStack>

        {/* Sections */}
        <VStack as="article" gap={0} width="100%" className="livrea-grid-rows">
          {sections.map((section) => (
            <VStack key={section.num} gap={2} width="100%" className="livrea-legal-section">
              <HStack align="center" gap={2}>
                <Text type="code" size="sm" className="livrea-pillar-num">
                  {section.num}
                </Text>
                <Heading level={2} className="livrea-card-title">
                  {section.title}
                </Heading>
              </HStack>

              {section.paragraphs.map((paragraph, idx) => (
                <Text key={idx} as="p" type="body" color="secondary" className="livrea-legal-copy">
                  {paragraph}
                </Text>
              ))}

              {section.bullets && (
                <VStack as="ul" gap={1.5} width="100%" className="livrea-legal-list">
                  {section.bullets.map((bullet, idx) => (
                    <HStack as="li" key={idx} align="start" gap={2} width="100%">
                      <Text type="code" size="sm" color="secondary" aria-hidden="true">
                        —
                      </Text>
                      <Text as="p" type="body" color="secondary" className="livrea-legal-copy">
                        {bullet}
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              )}
            </VStack>
          ))}
        </VStack>

        {/* Footer */}
        <HStack as="footer" justify="between" align="center" wrap="wrap" gap={3} width="100%" className="livrea-bottom-strip">
          <HStack align="center" gap={3} wrap="wrap">
            <Text type="code" size="sm" color="secondary">
              © 2026 Matteo Benassi · Mantova, Italy
            </Text>
            <Link href={`mailto:${CONTACTS.privacyEmail}`} color="secondary" className="livrea-inline-link">
              {CONTACTS.privacyEmail}
            </Link>
          </HStack>
          <HStack align="center" gap={3} wrap="wrap">
            <Link
              href="https://www.garanteprivacy.it"
              {...external}
              color="secondary"
              className="livrea-card-link"
            >
              Garante Privacy
              <Icon icon="externalLink" size="sm" />
            </Link>
            <Link
              href={isPrivacy ? '/cookies' : '/privacy'}
              color="primary"
              className="livrea-card-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(isPrivacy ? '/cookies' : '/privacy');
              }}
            >
              {isPrivacy ? 'Cookie Policy' : 'Privacy Policy'}
            </Link>
          </HStack>
        </HStack>
      </VStack>
    </Section>
  );
}
