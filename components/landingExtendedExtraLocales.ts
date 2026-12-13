import { Locale } from '../translations';
import { LandingExtended } from './landingExtendedTranslations';

export const buildExtraLandingExtended = (enUS: LandingExtended): Record<'en-GB' | 'de-DE' | 'nl-NL', LandingExtended> => ({
  'en-GB': {
    ...enUS,
    hero: {
      ...enUS.hero,
      headline: {
        ...enUS.hero.headline,
        highlight: 'All in one place with Átrios Build.'
      },
      subtitle: 'Receive quote requests from homeowners, send branded PDF proposals, and access complete project management tools in one intuitive platform.',
      proCard: {
        ...enUS.hero.proCard,
        sub: 'I want enquiries & project management'
      }
    },
    segments: {
      ...enUS.segments,
      pro: {
        ...enUS.segments.pro,
        title: 'Turn project enquiries into profitable contracts.',
        bullets: [
          'Receive fresh job enquiries in your area',
          'Inspect job scope, photos, and client details',
          'Create itemised quotes with 1 click',
          'Send branded PDF quotes with your logo',
          'Manage tasks, materials, and work orders',
          'Track crew hours and job site time tracking',
          'Track milestone payments and client invoices',
          'All inside one unified software'
        ],
        stat1Val: '£18,650',
        stat3Label: 'Enquiries',
        cta: 'START RECEIVING ENQUIRIES'
      },
      clients: {
        ...enUS.segments.clients,
        bullets: [
          'Submit your quote request 100% free',
          'Describe the exact work you need done',
          'Add location details and photos',
          'Receive detailed proposals from verified tradespeople',
          'Track your project requests in real time',
          'Pick the best quote for your budget'
        ]
      }
    },
    features10: {
      ...enUS.features10,
      items: [
        { title: 'Estimates & Quotes', desc: 'Create accurate, professional quotes in minutes.', category: 'commercial', tag: 'ESSENTIAL' },
        { title: 'Quote Requests', desc: 'Receive enquiries directly from homeowners in your area.', category: 'commercial', isNew: true, tag: 'NEW' },
        { title: 'Client Portal', desc: 'Dedicated portal for clients to review and approve proposals.', category: 'commercial', isHighlighted: true, tag: 'POPULAR' },
        { title: 'Real-Time Translation', desc: 'Communicate with international clients via AI voice and real-time chat.', category: 'aiTranslator', isNew: true, isHighlighted: true, tag: 'AI EXCLUSIVE' },
        { title: 'Multilingual Chat & QR', desc: 'Clients scan a QR code to chat and hear audio in their native language.', category: 'aiTranslator', isNew: true, tag: 'INNOVATION' },
        { title: 'Project Tracking', desc: 'Monitor job site progress, tasks, and milestones in real time.', category: 'site', tag: 'CORE' },
        { title: 'Employee Time Clock', desc: 'Track crew hours, regular vs overtime, and site labour costs with QR.', category: 'site', isNew: true, tag: 'NEW' },
        { title: 'Client Directory', desc: 'Organise customers, suppliers, and contractor contacts in one hub.', category: 'commercial' },
        { title: 'Invoicing & Payments', desc: 'Control incoming payments, deposits, and cash flow milestones.', category: 'finance' },
        { title: 'Profit Reports', desc: 'Real-time financial analytics and true margin calculation.', category: 'finance', tag: 'METRICS' },
        { title: 'Document Vault', desc: 'Safely store contracts, photos, and job receipts in the cloud.', category: 'finance' },
        { title: 'Mobile & Web App', desc: 'Full-featured access from your smartphone, tablet, or PC.', category: 'site' }
      ]
    },
    comparison: {
      ...enUS.comparison,
      before: {
        ...enUS.comparison.before,
        items: [
          'Quote requests scattered across texts, email & calls',
          'Messy paper notes or complex spreadsheets',
          'Disorganised project details and lost receipts',
          'Difficulty tracking client payment schedules',
          'No clear visibility into actual job profitability'
        ]
      },
      after: {
        ...enUS.comparison.after,
        items: [
          'All project enquiries organised in one clean inbox',
          'Branded PDF proposals generated in 60 seconds',
          'Clients, tasks, and job sites 100% structured',
          'Real-time cash flow and payment milestone alerts',
          'Save 10+ hours per week and boost your profit margins'
        ]
      },
      ctaBanner: {
        ...enUS.comparison.ctaBanner,
        sub: 'Better organisation, higher win rates, and higher profits. Get started free with Átrios Build.',
        proSub: 'GET ENQUIRIES & MANAGE PROJECTS'
      }
    }
  },

  'de-DE': {
    softwareSubtitle: 'BAUMANAGEMENT-SOFTWARE',
    nav: {
      features: 'Funktionen',
      howItWorks: 'So funktioniert’s',
      forClients: 'Für Kunden',
      forPros: 'Für Fachbetriebe',
      portalClient: 'Kundenportal (Angebote)',
      login: 'ANMELDEN',
      startFree: 'KOSTENLOS STARTEN',
      register: 'REGISTRIEREN'
    },
    hero: {
      bannerPill: 'FUNKTIONSPRÄSENTATION ANSEHEN',
      headline: {
        line1: 'Kunden gewinnen.',
        line2: 'Angebote erstellen.',
        line3: 'Baustellen steuern.',
        highlight: 'Alles an einem Ort mit Átrios Build.'
      },
      subtitle: 'Erhalten Sie Angebotsanfragen von Auftraggebern, versenden Sie PDF-Angebote mit Ihrem Firmenlogo und verwalten Sie Projekte, Teamzeiten und Finanzen in einer intuitiven Plattform.',
      clientCard: {
        title: 'KOSTENLOSES ANGEBOT ANFORDERN',
        sub: 'Ich benötige Handwerker oder eine Renovierung',
        portalPrompt: 'Bereits ein Angebot angefragt?',
        portalLink: 'Kundenportal'
      },
      proCard: {
        title: 'ICH BIN FACHBETRIEB / HANDWERKER',
        sub: 'Ich möchte Aufträge & Baustellenverwaltung',
        loginPrompt: 'Bereits registriert?',
        loginLink: 'Profi-Login'
      },
      video: {
        tabVideo: 'PRÄSENTATION',
        tabLive: 'LIVE-DEMO',
        badge60s: '60 SEKUNDEN',
        duration: '01:45 MIN',
        centerBtn: 'VOLLSTÄNDIGE DEMO ANSEHEN',
        subText: 'Klicken Sie, um Átrios Build in der Praxis zu sehen',
        step1: 'Anfragen',
        step2: 'Angebote',
        step3: 'Verwaltung'
      },
      trust: {
        secure: 'Sicher & verschlüsselt',
        secureSub: 'Verschlüsselung auf Bankniveau',
        verified: 'Geprüfte Fachbetriebe',
        verifiedSub: 'Mehr Vertrauen & Qualität',
        everywhere: 'Überall verfügbar',
        everywhereSub: 'Web, Tablet & Mobile App'
      }
    },
    steps7: {
      eyebrow: 'VOM ERSTKONTAKT BIS ZUR FERTIGSTELLUNG',
      title: 'So funktioniert es für alle Beteiligten',
      items: [
        { num: '01', title: 'Kunde fragt Angebot an', desc: 'Der Auftraggeber beschreibt sein Bauvorhaben und sendet es ab.' },
        { num: '02', title: 'Fachbetrieb erhält Anfrage', desc: 'Qualifizierte Betriebe in der Region werden sofort benachrichtigt.' },
        { num: '03', title: 'Profi kalkuliert das Angebot', desc: 'Ermittelt Material, Arbeitsstunden und Endpreise präzise.' },
        { num: '04', title: 'Versand als Profi-PDF', desc: 'Der Kunde erhält ein übersichtliches Angebot mit Firmenlogo.' },
        { num: '05', title: 'Kunde prüft & beauftragt', desc: 'Vergleicht Angebote und wählt den passenden Betrieb aus.' },
        { num: '06', title: 'Projektstart in Átrios', desc: 'Der Betrieb plant Aufgaben, Mitarbeiter und Baufortschritt.' },
        { num: '07', title: 'Zahlungen & Gewinn im Blick', desc: 'Materialkosten, Rechnungen und echte Marge transparent verfolgen.' }
      ]
    },
    segments: {
      clients: {
        badge: 'FÜR KUNDEN',
        title: 'Sie planen eine Renovierung oder ein Bauprojekt?',
        sub: 'Vernetzen Sie sich mit geprüften Handwerkern und Bauunternehmen in Ihrer Region.',
        bullets: [
          'Angebotsanfrage 100 % kostenlos & unverbindlich senden',
          'Beschreiben Sie genau, welche Arbeiten anstehen',
          'Standort und Fotos direkt mit hochladen',
          'Detaillierte Angebote von geprüften Fachbetrieben erhalten',
          'Status Ihrer Anfragen im Kundenportal in Echtzeit verfolgen',
          'Das passende Angebot für Ihr Budget auswählen'
        ],
        previewTitle: 'Angebote erhalten',
        previewBadge: '3 Angebote',
        previewCta: 'ALLE ANGEBOTE ANSEHEN →',
        cta: 'KOSTENLOSES ANGEBOT ANFORDERN',
        portalPrompt: 'Bereits angefragt? Kundenportal öffnen',
        portalLink: 'Kundenportal'
      },
      pro: {
        badge: 'FÜR FACHBETRIEBE',
        title: 'Verwandeln Sie Anfragen in rentable Bauaufträge.',
        sub: 'Gewinnen Sie neue Kunden, überzeugen Sie mit PDF-Angeboten und steuern Sie Ihr Geschäft zentral.',
        bullets: [
          'Aktuelle Bau- und Handwerksanfragen in Ihrer Region erhalten',
          'Projektbeschreibung, Fotos und Kundendaten direkt prüfen',
          'Positionierte Angebote mit wenigen Klicks erstellen',
          'PDF-Angebote mit Ihrem eigenen Firmenlogo versenden',
          'Aufgaben, Materiallisten und Arbeitsaufträge organisieren',
          'Mitarbeiterzeiten und Baustellenstunden per QR erfassen',
          'Abschlagszahlungen, Rechnungen und Kosten kontrollieren',
          'Alles vereint in einer einzigen Software'
        ],
        previewTitle: 'Monatsübersicht',
        previewBadge: '+24% diesen Monat',
        stat1Label: 'Umsatz',
        stat1Val: '18.650 €',
        stat2Label: 'Projekte',
        stat2Val: '8 Aktiv',
        stat3Label: 'Anfragen',
        stat3Val: '12 Neu',
        cta: 'JETZT AUFTRÄGE ERHALTEN'
      }
    },
    timeTrackerBanner: {
      badge: 'TEAMVERWALTUNG & ZEITERFASSUNG',
      title: 'Digitale Stempeluhr & Arbeitskosten pro Baustelle',
      sub: 'Arbeitsbeginn, Pausen und Überstunden direkt pro Projekt erfassen. Berechnen Sie die exakten Lohnkosten jeder Baustelle automatisch.',
      bullets: [
        'Mobile Zeiterfassung und QR-Code-Check-in auf der Baustelle',
        'Automatische Berechnung von Regelarbeitszeit und Überstunden',
        'Direkte Zuordnung der Lohnkosten zum jeweiligen Bauprojekt',
        'Ein-Klick-Export der Stundenzettel als PDF und Excel'
      ],
      sampleWorker: 'Lukas Weber',
      sampleRole: 'Vorarbeiter / Maurer',
      sampleProject: 'Baustelle: Sanierung Stadtvilla',
      sampleHours: '8,0 Std. Regulär',
      sampleExtra: '+1,5 Std. Überstunden',
      sampleCost: 'Berechnete Arbeitskosten',
      cta: 'ZEITERFASSUNG JETZT STARTEN'
    },
    translatorBanner: {
      badge: 'KÜNSTLICHE INTELLIGENZ & LIVE-ÜBERSETZUNG',
      title: 'Echtzeit-Übersetzung für internationale Kunden & Teams',
      sub: 'Sprechen und schreiben Sie mühelos mit Kunden und Kollegen aus aller Welt. Átrios Build übersetzt Sprache und Text sofort ohne Sprachbarrieren.',
      bullets: [
        'Sofortige Zwei-Wege-Übersetzung in über 15 Sprachen dank KI',
        'Schneller Kundenzugang per QR-Code oder WhatsApp-Link (ohne App-Download)',
        'Natürliche Sprachausgabe (Audio / TTS) und Live-Spracherkennung',
        'Übersetzungs- und Chatverlauf automatisch im Projekt gespeichert'
      ],
      sampleSourceLang: 'Deutsch',
      sampleSourceText: 'Hallo! Wir haben Ihre Renovierungspläne geprüft – das Angebot ist fertig.',
      sampleTargetLang: 'Englisch (English)',
      sampleTargetText: 'Hello! We reviewed your renovation specs and the estimate is ready.',
      liveInterpreterLabel: 'Aktiver KI-Live-Dolmetscher',
      qrConnectLabel: 'Schnellverbindung per QR-Code',
      voiceAudioLabel: 'Live-Audio & Sprachtranskription',
      cta: 'ECHTZEIT-ÜBERSETZER TESTEN'
    },
    features10: {
      eyebrow: 'ALLES FÜR IHREN ARBEITSALLTAG',
      title: 'Vollständige Funktionen für Ihren Betrieb',
      categories: {
        all: 'Alle Funktionen',
        commercial: 'Vertrieb & Kunden',
        site: 'Baustelle & Team',
        aiTranslator: 'KI-Übersetzer & Stimme',
        finance: 'Finanzen & Wachstum'
      },
      items: [
        { title: 'Angebote & Kalkulation', desc: 'Erstellen Sie präzise, professionelle Angebote in Minuten.', category: 'commercial', tag: 'ESSENZIELL' },
        { title: 'Kundenanfragen', desc: 'Erhalten Sie direkte Projektanfragen aus Ihrer Region.', category: 'commercial', isNew: true, tag: 'NEU' },
        { title: 'Kundenportal', desc: 'Eigener Zugang für Kunden zur Prüfung und Freigabe von Angeboten.', category: 'commercial', isHighlighted: true, tag: 'BELIEBT' },
        { title: 'Echtzeit-Übersetzung', desc: 'Kommunizieren Sie mit internationalen Kunden per KI-Stimme & Live-Chat.', category: 'aiTranslator', isNew: true, isHighlighted: true, tag: 'KI EXKLUSIV' },
        { title: 'Mehrsprachiger QR-Chat', desc: 'Kunden scannen den QR-Code und chatten in ihrer eigenen Muttersprache.', category: 'aiTranslator', isNew: true, tag: 'INNOVATION' },
        { title: 'Baufortschritt', desc: 'Verfolgen Sie Aufgaben, Bauabschnitte und Termine in Echtzeit.', category: 'site', tag: 'KERN' },
        { title: 'Zeiterfassung', desc: 'Arbeitszeiten, Überstunden und Lohnkosten per QR pro Baustelle.', category: 'site', isNew: true, tag: 'NEU' },
        { title: 'Kundenverzeichnis', desc: 'Kunden, Lieferanten und Ansprechpartner zentral organisiert.', category: 'commercial' },
        { title: 'Zahlungen & Rechnungen', desc: 'Anzahlungen, Teilrechnungen und offene Posten sicher im Griff.', category: 'finance' },
        { title: 'Gewinnberichte', desc: 'Echtzeit-Auswertungen und genaue Margenberechnung pro Projekt.', category: 'finance', tag: 'KENNZAHLEN' },
        { title: 'Dokumentenarchiv', desc: 'Verträge, Baustellenfotos und Belege sicher in der Cloud.', category: 'finance' },
        { title: 'Web & Mobile App', desc: 'Voller Zugriff per Smartphone, Tablet oder Computer.', category: 'site' }
      ]
    },
    comparison: {
      before: {
        badge: 'VOR ÁTRIOS...',
        title: 'Vor Átrios...',
        items: [
          'Anfragen verstreut in WhatsApp, E-Mails und Anrufen',
          'Unübersichtliche Notizzettel oder komplizierte Tabellen',
          'Verlorene Aufmaße, Belege und Projektdaten',
          'Fehlender Überblick über offene Kundenzahlungen',
          'Keine klare Sicht auf den tatsächlichen Projektgewinn'
        ]
      },
      after: {
        badge: 'JETZT MIT ÁTRIOS BUILD',
        title: 'Jetzt mit Átrios Build',
        items: [
          'Alle Projektanfragen sauber an einem Ort gesammelt',
          'Professionelle PDF-Angebote mit Logo in 60 Sekunden',
          'Kunden, Aufgaben, Materialien und Baustellen 100 % strukturiert',
          'Klare Übersicht über Zahlungseingänge und Ausgaben in Echtzeit',
          'Über 10 Stunden pro Woche sparen und Gewinnmargen steigern'
        ]
      },
      ctaBanner: {
        title: 'Die Komplettlösung für Bauprofis und Handwerksbetriebe.',
        sub: 'Mehr Ordnung, höhere Abschlussquoten und bessere Rentabilität. Starten Sie noch heute kostenlos.',
        trust: [
          { title: 'Volle Sicherheit', sub: 'Verschlüsseltes Cloud-Backup' },
          { title: 'Persönlicher Support', sub: 'Begleitung für Ihren Erfolg' },
          { title: 'Laufende Updates', sub: 'Ständige Weiterentwicklung' },
          { title: 'Starkes Netzwerk', sub: 'Wachsende Handwerker-Community' }
        ],
        clientTitle: 'ANGEBOT ANFORDERN',
        clientSub: 'ICH SUCHE EINEN FACHBETRIEB',
        proTitle: 'ALS FACHBETRIEB STARTEN',
        proSub: 'AUFTRÄGE ERHALTEN & PROJEKTE STEUERN'
      }
    },
    footer: {
      desc: 'Die vollständige Software für Bauangebote, Arbeitsaufträge, Zeiterfassung und finanzielle Projektkontrolle.',
      secure: 'Daten sicher und verschlüsselt',
      product: 'PRODUKT',
      company: 'UNTERNEHMEN',
      support: 'SUPPORT',
      features: 'Funktionen',
      howItWorks: 'So funktioniert’s',
      pdfQuotes: 'PDF-Angebote',
      createFree: 'Kostenloses Konto erstellen →',
      privacy: 'Datenschutzrichtlinie',
      terms: 'Nutzungsbedingungen',
      help: 'Hilfe & FAQ',
      demo: 'Demo ansehen',
      installApp: 'Mobile App installieren',
      clientPortal: 'Kundenportal (Login)',
      rights: 'Alle Rechte vorbehalten.',
      tagline: 'Präzise entwickelt für Profis am Bau.'
    }
  },

  'nl-NL': {
    softwareSubtitle: 'BOUWMANAGEMENT SOFTWARE',
    nav: {
      features: 'Functies',
      howItWorks: 'Hoe het werkt',
      forClients: 'Voor Klanten',
      forPros: 'Voor Vakmensen',
      portalClient: 'Klantportaal (Offertes)',
      login: 'INLOGGEN',
      startFree: 'GRATIS STARTEN',
      register: 'AANMELDEN'
    },
    hero: {
      bannerPill: 'BEKIJK FUNCTIEPRESENTATIE',
      headline: {
        line1: 'Klanten vinden.',
        line2: 'Offertes maken.',
        line3: 'Projecten beheren.',
        highlight: 'Alles op één plek met Átrios Build.'
      },
      subtitle: 'Ontvang offerteaanvragen van huiseigenaren, verstuur professionele PDF-offertes met uw logo en beheer al uw projecten, uren en financiën in één overzichtelijk platform.',
      clientCard: {
        title: 'GRATIS OFFERTE AANVRAGEN',
        sub: 'Ik zoek een vakman of aannemer voor mijn project',
        portalPrompt: 'Al een offerte aangevraagd?',
        portalLink: 'Klantportaal'
      },
      proCard: {
        title: 'IK BEN VAKMAN / AANNEMER',
        sub: 'Ik wil aanvragen & projectbeheer',
        loginPrompt: 'Heeft u al een account?',
        loginLink: 'Pro Login'
      },
      video: {
        tabVideo: 'INTRODUCTIEVIDEO',
        tabLive: 'LIVE DEMO',
        badge60s: '60 SECONDEN',
        duration: '01:45 MIN',
        centerBtn: 'BEKIJK VOLLEDIGE DEMO',
        subText: 'Klik om te zien hoe Átrios Build in de praktijk werkt',
        step1: 'Aanvragen',
        step2: 'Offertes',
        step3: 'Beheer'
      },
      trust: {
        secure: 'Veilig & betrouwbaar',
        secureSub: 'Gegevensversleuteling op bankniveau',
        verified: 'Geverifieerde vakmensen',
        verifiedSub: 'Zekerheid & transparantie',
        everywhere: 'Overal toegankelijk',
        everywhereSub: 'Web, tablet & mobiele app'
      }
    },
    steps7: {
      eyebrow: 'VAN EERSTE CONTACT TOT OPLEVERING',
      title: 'Hoe het werkt voor iedereen',
      items: [
        { num: '01', title: 'Klant vraagt offerte aan', desc: 'De klant beschrijft de werkzaamheden en dient de aanvraag in.' },
        { num: '02', title: 'Vakman ontvangt aanvraag', desc: 'Geschikte vakmensen en aannemers in de regio krijgen direct bericht.' },
        { num: '03', title: 'Vakman maakt offerte', desc: 'Berekent materialen, werkuren en eindbedrag nauwkeurig.' },
        { num: '04', title: 'Verzending als merk-PDF', desc: 'De klant ontvangt een heldere offerte met bedrijfslogo.' },
        { num: '05', title: 'Klant bekijkt & kiest', desc: 'Vergelijkt voorstellen en selecteert de beste vakman.' },
        { num: '06', title: 'Project start in Átrios', desc: 'Aannemer plant taken, urenregistratie en bouwmaterialen.' },
        { num: '07', title: 'Betalingen & winst volgen', desc: 'Houd materiaalkosten, facturen en nettowinst nauwkeurig bij.' }
      ]
    },
    segments: {
      clients: {
        badge: 'VOOR KLANTEN',
        title: 'Verbouwing of bouwproject gepland?',
        sub: 'Kom direct in contact met betrouwbare vakmensen en bouwbedrijven bij u in de buurt.',
        bullets: [
          'Dien uw offerteaanvraag 100% gratis en vrijblijvend in',
          'Beschrijf precies wat er gedaan moet worden',
          'Voeg locatiegegevens en foto’s van de situatie toe',
          'Ontvang duidelijke offertes van gecontroleerde vakmensen',
          'Volg uw aanvragen realtime via het klantportaal',
          'Kies de beste prijs-kwaliteitverhouding voor uw budget'
        ],
        previewTitle: 'Offertes ontvangen',
        previewBadge: '3 Offertes',
        previewCta: 'ALLE OFFERTES BEKIJKEN →',
        cta: 'GRATIS OFFERTE AANVRAGEN',
        portalPrompt: 'Al aangevraagd? Open het Klantportaal',
        portalLink: 'Klantportaal'
      },
      pro: {
        badge: 'VOOR VAKMENSEN',
        title: 'Zet aanvragen om in winstgevende opdrachten.',
        sub: 'Ontvang nieuwe leads, scoor met professionele offertes en beheer uw hele bedrijf op één plek.',
        bullets: [
          'Ontvang nieuwe klus- en bouwaanvragen in uw regio',
          'Bekijk projectomschrijving, foto’s en klantgegevens direct',
          'Maak gespecificeerde offertes met 1 klik',
          'Verstuur PDF-offertes met uw eigen bedrijfslogo',
          'Beheer taken, materialen en werkbonnen eenvoudig',
          'Registreer werkuren van medewerkers met QR-code',
          'Volg aanbetalingen, facturen en kosten per klus',
          'Alles overzichtelijk in één systeem'
        ],
        previewTitle: 'Maandoverzicht',
        previewBadge: '+24% deze maand',
        stat1Label: 'Omzet',
        stat1Val: '€ 18.650',
        stat2Label: 'Projecten',
        stat2Val: '8 Actief',
        stat3Label: 'Aanvragen',
        stat3Val: '12 Nieuw',
        cta: 'ONTVANG DIRECT AANVRAGEN'
      }
    },
    timeTrackerBanner: {
      badge: 'TEAMBEHEER & TIJDREGISTRATIE',
      title: 'Urenregistratie & Arbeidskosten per Bouwproject',
      sub: 'Registreer begin- en eindtijden, pauzes en overuren per locatie. Bereken automatisch de exacte loonkosten voor elk project.',
      bullets: [
        'Mobiele prikklok en QR-code registratie op de bouwplaats',
        'Automatische berekening van reguliere uren en overuren',
        'Directe toewijzing van arbeidskosten aan het juiste project',
        'Exporteer urenstaten met één klik naar PDF en Excel'
      ],
      sampleWorker: 'Daan de Vries',
      sampleRole: 'Timmerman / Uitvoerder',
      sampleProject: 'Locatie: Renovatie Villa Centrum',
      sampleHours: '8,0u Regulier',
      sampleExtra: '+1,5u Overwerk',
      sampleCost: 'Berekende Arbeidskosten',
      cta: 'START MET URENREGISTRATIE'
    },
    translatorBanner: {
      badge: 'KUNSTMATIGE INTELLIGENTIE & LIVE VERTALING',
      title: 'Realtime Live-Vertaling voor Internationale Klanten & Teams',
      sub: 'Spreek en chat moeiteloos met klanten en partners uit elk land. Átrios Build vertaalt spraak en tekst direct zonder taalbarrières.',
      bullets: [
        'Directe tweerichtingsvertaling in 15+ talen aangedreven door AI',
        'Directe klanttoegang via QR-code of WhatsApp-link (zonder app-download)',
        'Natuurlijke spraaksynthese (Audio / TTS) en realtime spraakherkenning',
        'Vertalingen en chatgeschiedenis automatisch bewaard bij het project'
      ],
      sampleSourceLang: 'Nederlands',
      sampleSourceText: 'Hallo! We hebben uw verbouwingsplannen bekeken en de offerte staat klaar.',
      sampleTargetLang: 'Engels (English)',
      sampleTargetText: 'Hello! We reviewed your renovation specs and the estimate is ready.',
      liveInterpreterLabel: 'Actieve AI-Live-Tolk',
      qrConnectLabel: 'Snel verbinden via QR-code',
      voiceAudioLabel: 'Live Audio & Spraak-naar-Tekst',
      cta: 'PROBEER REALTIME VERTALER'
    },
    features10: {
      eyebrow: 'ALLES WAT U NODIG HEEFT VOOR UW BEDRIJF',
      title: 'Complete functies voor uw dagelijkse operatie',
      categories: {
        all: 'Alle functies',
        commercial: 'Verkoop & Klanten',
        site: 'Bouwplaats & Team',
        aiTranslator: 'AI-Vertaling & Spraak',
        finance: 'Financiën & Groei'
      },
      items: [
        { title: 'Offertes & Calculatie', desc: 'Maak binnen enkele minuten nauwkeurige, professionele offertes.', category: 'commercial', tag: 'ESSENTIEEL' },
        { title: 'Offerteaanvragen', desc: 'Ontvang aanvragen rechtstreeks van opdrachtgevers in uw regio.', category: 'commercial', isNew: true, tag: 'NIEUW' },
        { title: 'Klantportaal', desc: 'Eigen portaal waar klanten offertes kunnen bekijken en goedkeuren.', category: 'commercial', isHighlighted: true, tag: 'POPULAIR' },
        { title: 'Realtime Vertaling', desc: 'Communiceer met buitenlandse klanten via AI-spraak en livechat.', category: 'aiTranslator', isNew: true, isHighlighted: true, tag: 'AI EXCLUSIEF' },
        { title: 'Meertalige QR-Chat', desc: 'Klanten scannen een QR-code en chatten in hun eigen taal.', category: 'aiTranslator', isNew: true, tag: 'INNOVATIE' },
        { title: 'Projectopvolging', desc: 'Volg voortgang, taken en mijlpalen op de bouwplaats realtime.', category: 'site', tag: 'KERN' },
        { title: 'Tijdregistratie', desc: 'Houd werkuren, overuren en loonkosten per project bij met QR.', category: 'site', isNew: true, tag: 'NIEUW' },
        { title: 'Klantenbestand', desc: 'Organiseer klanten, leveranciers en contacten centraal.', category: 'commercial' },
        { title: 'Facturatie & Betalingen', desc: 'Beheer aanbetalingen, termijnen en openstaande facturen.', category: 'finance' },
        { title: 'Winstoverzichten', desc: 'Realtime financiële analyses en exacte margeberekening.', category: 'finance', tag: 'CIJFERS' },
        { title: 'Documentkluis', desc: 'Bewaar contracten, foto’s en bonnetjes veilig in de cloud.', category: 'finance' },
        { title: 'Web & Mobiele App', desc: 'Volledige toegang via smartphone, tablet of computer.', category: 'site' }
      ]
    },
    comparison: {
      before: {
        badge: 'VOOR ÁTRIOS...',
        title: 'Voor Átrios...',
        items: [
          'Aanvragen verspreid over WhatsApp, e-mail en telefoontjes',
          'Rommelige papieren notities of ingewikkelde spreadsheets',
          'Ongeorganiseerde projectgegevens en kwijtgeraakte bonnen',
          'Lastig om betalingstermijnen van klanten bij te houden',
          'Geen duidelijk zicht op de werkelijke winst per klus'
        ]
      },
      after: {
        badge: 'NU MET ÁTRIOS BUILD',
        title: 'Nu met Átrios Build',
        items: [
          'Alle projectaanvragen geordend op één centrale plek',
          'Professionele PDF-offertes met logo in 60 seconden',
          'Klanten, taken en bouwplaatsen 100% gestructureerd',
          'Realtime inzicht in cashflow en betalingsmijlpalen',
          'Bespaar 10+ uur per week en verhoog uw winstmarge'
        ]
      },
      ctaBanner: {
        title: 'De complete software voor vakmensen en bouwbedrijven.',
        sub: 'Meer structuur, hogere gunningspercentages en meer winst. Start vandaag nog gratis met Átrios Build.',
        trust: [
          { title: 'Volledige Beveiliging', sub: 'Versleutelde cloudback-up' },
          { title: 'Toegewijde Support', sub: 'Wij helpen u vooruit' },
          { title: 'Regelmatige Updates', sub: 'Continue verbeteringen' },
          { title: 'Groeiend Netwerk', sub: 'Actieve bouwprofessionals' }
        ],
        clientTitle: 'GRATIS OFFERTE AANVRAGEN',
        clientSub: 'IK ZOEK EEN VAKMAN',
        proTitle: 'AANSLUITEN ALS AANNEMER',
        proSub: 'ONTVANG AANVRAGEN & BEHEER PROJECTEN'
      }
    },
    footer: {
      desc: 'De complete software voor bouwoffertes, werkbonnen en financiële projectcontrole voor moderne bouwers.',
      secure: 'Veilige & versleutelde gegevens',
      product: 'PRODUCT',
      company: 'BEDRIJF',
      support: 'ONDERSTEUNING',
      features: 'Functies',
      howItWorks: 'Hoe het werkt',
      pdfQuotes: 'PDF-Offertes',
      createFree: 'Gratis account maken →',
      privacy: 'Privacybeleid',
      terms: 'Gebruiksvoorwaarden',
      help: 'Hulp & FAQ',
      demo: 'Demo bekijken',
      installApp: 'Mobiele app installeren',
      clientPortal: 'Klantportaal (Login)',
      rights: 'Alle rechten voorbehouden.',
      tagline: 'Met precisie gebouwd voor professionals in de bouw.'
    }
  }
});
