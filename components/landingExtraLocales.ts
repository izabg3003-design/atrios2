import { LandingTranslation } from './landingTranslations';

export const buildExtraLandingTranslations = (enUS: LandingTranslation): Record<'en-GB' | 'de-DE' | 'nl-NL', LandingTranslation> => ({
  'en-GB': {
    ...enUS,
    hero: {
      ...enUS.hero,
      subtitle: 'Create accurate quotes, send branded PDF proposals, track jobs, payments and profits — all in one centralised app.',
      ctaPrimary: 'CREATE MY FIRST FREE QUOTE',
      badgeAnywhereSub: 'Web, Tablet & Mobile'
    },
    whoFor: {
      ...enUS.whoFor,
      professions: {
        ...enUS.whoFor.professions,
        contractors: 'Builders & Contractors',
        masons: 'Bricklayers & Masons'
      }
    },
    comparison: {
      ...enUS.comparison,
      beforeItems: [
        'Quotes written on paper or messy spreadsheets',
        'Prices and messages scattered in WhatsApp chats',
        'Struggling to track pending client payments',
        'Lost measurements and disorganised files',
        'Wasting hours and money every single month'
      ],
      afterItems: [
        'Professional quotes generated in minutes',
        'Branded PDF proposals with your company logo',
        'Centralised jobs, tasks and material lists',
        '100% tracked client payments and expenses',
        'Everything in one place, right on your mobile'
      ]
    },
    testimonialsSection: {
      ...enUS.testimonialsSection,
      items: [
        {
          text: '“ÁtriosBuild completely transformed how I create quotes. I save hours and clients trust my professional presentation.”',
          author: 'Carlos Mendes',
          role: 'Tiling & Masonry Specialist'
        },
        {
          text: '“Finally I have complete control over all projects and client payments in one centralised dashboard!”',
          author: 'John Rodrigues',
          role: 'General Contractor'
        },
        {
          text: '“The instant professional PDF with logo makes all the difference when winning deals with clients.”',
          author: 'Bruno Silva',
          role: 'Renovation Specialist'
        }
      ]
    },
    finalCta: {
      ...enUS.finalCta,
      title: 'Your next project can start much more organised.'
    }
  },

  'de-DE': {
    nav: {
      features: 'Funktionen',
      howItWorks: 'So funktioniert’s',
      whoIsItFor: 'Für wen',
      pdfEstimates: 'PDF-Angebote',
      testimonials: 'Erfahrungen',
      login: 'Anmelden',
      startFree: 'Kostenlos starten'
    },
    hero: {
      badge: 'FÜR BAU- UND HANDWERKSPROFIS',
      titlePrefix: 'Professionelle Angebote erstellen und ',
      titleHighlight: 'volle Kontrolle über Ihre Baustellen behalten.',
      subtitle: 'Kalkulieren Sie präzise Angebote, senden Sie PDF-Vorschläge mit Logo und verwalten Sie Arbeiten, Zahlungen und Gewinne zentral an einem Ort.',
      ctaPrimary: 'ERSTES KOSTENLOSES ANGEBOT ERSTELLEN',
      ctaSecondary: 'SO FUNKTIONIERT ES',
      badgeFree: 'Kostenlos starten',
      badgeFreeSub: 'Keine Kreditkarte nötig',
      badgeFast: 'Schnell & Einfach',
      badgeFastSub: 'Angebote in Minuten',
      badgeAnywhere: 'Überall nutzbar',
      badgeAnywhereSub: 'Web, Tablet & Mobil'
    },
    preview: {
      estimateTitle: 'Angebot #042',
      statusPending: 'Ausstehend',
      clientLabel: 'Kunde: Thomas Müller',
      projectLabel: 'Projekt: Küchensanierung',
      totalGeneral: 'Gesamtsumme',
      materialsTitle: '1. Materialien',
      materialsCount: '3 Positionen',
      material1: 'Feinsteinzeug 60x60 (45 m²)',
      material2: 'Flexkleber (10 Säcke)',
      material3: 'Fugenmörtel wasserabweisend (5 Stk.)',
      laborTitle: '2. Arbeitsleistung',
      laborCount: '3 Gewerke',
      labor1: 'Fliesenleger / Maurer (40 Std.)',
      labor2: 'Sanitärinstallateur (12 Std.)',
      labor3: 'Elektriker (10 Std.)',
      taxIncluded: 'Inkl. Steuern & Gemeinkosten',
      generatePdf: 'PDF erstellen',
      pdfCardTitle: 'PDF-ANGEBOT',
      pdfCardReady: 'Bereit',
      pdfCardSub: 'Mit Logo, Fristen & Konditionen',
      downloadPdf: 'PDF herunterladen'
    },
    whoFor: {
      title: 'Entwickelt für alle Profis am Bau.',
      subtitle: 'Einfache und leistungsstarke Werkzeuge für Bauunternehmen, Sanierer und Handwerker.',
      professions: {
        contractors: 'Bauunternehmer',
        masons: 'Maurer & Betonbauer',
        painters: 'Maler & Lackierer',
        electricians: 'Elektriker',
        plumbers: 'Sanitär & Heizung',
        remodelers: 'Renovierungsbetriebe',
        more: 'Und vieles mehr'
      },
      highlightBox: 'Wenn Sie am Bau arbeiten und Angebote schreiben, Arbeitsfortschritte erfassen und Zahlungen überwachen wollen, ist ÁtriosBuild genau für Sie gemacht.'
    },
    comparison: {
      beforeBadge: '❌ VORHER',
      beforeTitle: 'Organisieren Sie Ihre Baustellen noch so?',
      beforeItems: [
        'Angebote auf Zetteln oder in chaotischen Excel-Tabellen',
        'Preise und Absprachen verstreut in WhatsApp-Chats',
        'Mühsames Nachverfolgen offener Kundenzahlungen',
        'Verlorene Aufmaße und unordentliche Dateien',
        'Jeden Monat Verlust wertvoller Zeit und Marge'
      ],
      beforeFooter: 'Täglicher Stress und unprofessioneller Auftritt',
      afterBadge: '✅ MIT ÁTRIOSBUILD',
      afterTitle: 'Mit ÁtriosBuild ist alles glasklar.',
      afterItems: [
        'Professionelle Angebote in wenigen Minuten erstellt',
        'Hochwertige PDF-Dokumente mit Ihrem Firmenlogo',
        'Aufträge, Aufgaben und Materiallisten zentral gepflegt',
        '100 % Überblick über Kundenzahlungen und Ausgaben',
        'Alles an einem Ort, direkt auf Ihrem Smartphone'
      ],
      afterFooter: 'Mehr Gewinn und Kundenvertrauen',
      tryFree: 'Kostenlos testen'
    },
    workflow: {
      title: 'Vom Angebot bis zur Schlusszahlung – alles in einer App.',
      subtitle: 'Ein klarer Arbeitsablauf für professionelle Bauprojekte.',
      step1Title: 'ANGEBOT',
      step1Desc: 'Materialien, Arbeitsstunden und Marge in Minuten erfassen.',
      step2Title: 'PDF-VERSAND',
      step2Desc: 'Gebrandetes PDF-Angebot erzeugen und direkt an den Kunden senden.',
      step3Title: 'BAUSTELLEN-TRACKING',
      step3Desc: 'Baufortschritt, Mitarbeiterzeiten und Fristen zuverlässig kontrollieren.',
      step4Title: 'ZAHLUNG',
      step4Desc: 'Abschläge verbuchen, Außenstände im Blick behalten und Gewinn sichern.'
    },
    videoSection: {
      eyebrow: 'IN AKTION SEHEN',
      title: 'So funktioniert’s in 60 Sekunden',
      desc: 'Vollständiges Angebot kalkulieren, PDF exportieren und an den Kunden senden. Schnell, mühelos und professionell.',
      overlayTitle: 'Interaktive Demo ansehen (60 Sekunden)',
      overlaySub: 'Ohne Umwege • Echter Praxis-Workflow',
      ctaBtn: 'DEMO ANSEHEN'
    },
    pdfSection: {
      eyebrow: 'PROFESSIONELLER AUFTRITT',
      titlePrefix: 'Präsentieren Sie sich wie ein ',
      titleHighlight: 'echter Bauprofi.',
      desc: 'Erstellen Sie saubere PDF-Angebote mit Firmenlogo, Zahlungszielen, klaren Positionen und Gültigkeitsdatum. Überzeugen Sie Kunden auf den ersten Blick.',
      bullets: [
        { title: 'PDF mit Ihrem Logo & Firmendaten', desc: 'Stärken Sie Ihre Marke bei jedem Kundenangebot.' },
        { title: 'Detaillierte Material- & Lohnaufstellung', desc: 'Volle Transparenz verhindert Missverständnisse und beschleunigt Freigaben.' },
        { title: 'Klare Zahlungspläne & Gültigkeit', desc: 'Legen Sie Anzahlung, Ausführungszeitraum und Konditionen fest.' },
        { title: 'Sofort per WhatsApp & E-Mail teilen', desc: 'Ihr Kunde erhält in Sekunden ein sauberes, verbindliches Dokument.' }
      ],
      ctaBtn: 'MEIN ERSTES KOSTENLOSES PDF ERSTELLEN',
      docHeader: 'ÁTRIOS BAU GMBH',
      docTaxId: 'USt-IdNr.: DE298765432 • München',
      docProposalNo: 'ANGEBOT NR.',
      docClientTitle: 'Kunde',
      docClientName: 'Stefan Becker',
      docClientAddress: 'Hauptstraße 42, Wohnung 2',
      docDateTitle: 'Datum / Gültigkeit',
      docValidity: '30 Tage gültig',
      docColDesc: 'Leistungsbeschreibung',
      docColQty: 'Menge / EP',
      docColTotal: 'Gesamt',
      docItem1Title: 'Komplettsanierung Badezimmer',
      docItem1Sub: 'Rückbau, Sanitärinstallation und Montage',
      docItem1Unit: '1 Pauschal',
      docItem2Title: 'Feuchtraum-Innenanstrich',
      docItem2Sub: '2 Anstriche mit Tiefengrundierung',
      docItem2Unit: '120 m²',
      docItem3Title: 'LED-Elektroinstallation',
      docItem3Sub: 'Unterverteilung und 8 Einbaustrahler',
      docItem3Unit: '8 Pkt.',
      docSubtotal: 'Zwischensumme',
      docTax: 'MwSt. (19 %)',
      docTotal: 'GESAMTBETRAG',
      docSignature: 'Unterschrift des Kunden: ____________',
      docCertified: 'Geprüftes Dokument',
      cards: [
        { title: 'Arbeitsaufträge', desc: 'Erstellen Sie klare Arbeitsaufträge für jede Bauphase.' },
        { title: 'Finanzberichte', desc: 'Verfolgen Sie Einnahmen, offene Posten und echten Projektgewinn.' },
        { title: 'Zahlungskontrolle', desc: 'Dokumentieren Sie Anzahlungen, Belege und Zahlungseingänge.' },
        { title: 'Überall verfügbar', desc: 'Am PC, Tablet oder Smartphone – Ihre Daten bleiben stets synchron.' }
      ]
    },
    testimonialsSection: {
      title: 'Das sagen Fachbetriebe',
      items: [
        {
          text: '„ÁtriosBuild hat meine Angebotserstellung komplett verändert. Ich spare Stunden und Kunden vertrauen meinem professionellen Auftritt.“',
          author: 'Carlos Mendes',
          role: 'Fliesen- & Bauprofi'
        },
        {
          text: '„Endlich habe ich alle Baustellen und Kundenzahlungen zentral in einem einzigen Dashboard unter Kontrolle!“',
          author: 'John Rodrigues',
          role: 'Generalunternehmer'
        },
        {
          text: '„Das sofortige PDF mit Firmenlogo macht beim Abschluss neuer Aufträge den entscheidenden Unterschied.“',
          author: 'Bruno Silva',
          role: 'Sanierungsspezialist'
        }
      ]
    },
    finalCta: {
      title: 'Ihr nächstes Bauprojekt startet viel organisierter.',
      subtitle: 'Jetzt kostenlos loslegen und die Erleichterung im Arbeitsalltag spüren.',
      btn: 'KOSTENLOS STARTEN',
      badge: 'Keine Kreditkarte erforderlich • Keine Bindung'
    },
    footer: {
      desc: 'Die Komplettsoftware für Bauangebote, Arbeitsaufträge und finanzielle Baustellenkontrolle.',
      product: 'Produkt',
      company: 'Unternehmen',
      support: 'Support',
      features: 'Funktionen',
      howItWorks: 'So funktioniert’s',
      pdfEstimates: 'PDF-Angebote',
      createFreeAccount: 'Kostenloses Konto erstellen',
      privacy: 'Datenschutz',
      terms: 'Nutzungsbedingungen',
      help: 'Hilfe & FAQ',
      demo: 'Demo ansehen',
      installApp: 'Mobile App installieren',
      rights: 'Alle Rechte vorbehalten.',
      createdBy: 'Entwickelt von'
    },
    demoModal: {
      title: 'ÁtriosBuild Interaktive Demo',
      subtitle: 'So erstellen Sie in 4 einfachen Schritten ein vollständiges Angebot',
      step1Tab: 'Kunde',
      step2Tab: 'Material',
      step3Tab: 'Arbeit',
      step4Tab: 'PDF bereit',
      step1Badge: 'Schritt 1: Kunde & Projekt erfassen',
      step1Client: 'Kundenname:',
      step1Location: 'Projektadresse:',
      step1Desc: 'Leistungsbeschreibung:',
      step1Footer: 'Einfach die Daten eingeben oder einen gespeicherten Kunden auswählen.',
      step2Badge: 'Schritt 2: Materialien & Kosten hinzufügen',
      step2Item1: 'Feinsteinzeugfliesen (35 m²)',
      step2Item2: 'Fliesenkleber + Fugenmasse',
      step2Item3: 'Sanitärrohre & Formstücke',
      step2Footer: 'Gesamtbeträge und Gewinnmarge werden sofort automatisch berechnet.',
      step3Badge: 'Schritt 3: Arbeitsstunden & Zeitplan',
      step3Item1: 'Maurer / Fliesenleger (30 Std.)',
      step3Item2: 'Installateur (10 Std.)',
      step3Total: 'Geschätzter Gesamtbetrag inkl. MwSt.:',
      step4Badge: 'Schritt 4: PDF mit 1 Klick fertig',
      step4File: 'Angebot_Stefan_Becker.pdf',
      step4Sub: 'Mit Ihrem Firmenlogo & Konditionen erstellt',
      step4Footer: 'Auf „PDF herunterladen“ klicken oder direkt per WhatsApp an den Kunden senden!',
      prev: '← Zurück',
      cta: 'Erstes kostenloses Angebot erstellen →'
    }
  },

  'nl-NL': {
    nav: {
      features: 'Functies',
      howItWorks: 'Hoe het werkt',
      whoIsItFor: 'Voor wie',
      pdfEstimates: 'PDF-Offertes',
      testimonials: 'Ervaringen',
      login: 'Inloggen',
      startFree: 'Gratis starten'
    },
    hero: {
      badge: 'VOOR BOUW- EN VAKMENSEN',
      titlePrefix: 'Maak professionele offertes en houd ',
      titleHighlight: 'volledige controle over uw projecten.',
      subtitle: 'Stel nauwkeurige offertes op, verstuur PDF-voorstellen met uw logo en volg klussen, betalingen en winst — alles vanuit één centrale app.',
      ctaPrimary: 'MIJN EERSTE GRATIS OFFERTE MAKEN',
      ctaSecondary: 'BEKIJK HOE HET WERKT',
      badgeFree: 'Gratis starten',
      badgeFreeSub: 'Geen creditcard nodig',
      badgeFast: 'Snel & Eenvoudig',
      badgeFastSub: 'Offertes in minuten',
      badgeAnywhere: 'Overal toegang',
      badgeAnywhereSub: 'Web, tablet & mobiel'
    },
    preview: {
      estimateTitle: 'Offerte #042',
      statusPending: 'In afwachting',
      clientLabel: 'Klant: Jan de Vries',
      projectLabel: 'Project: Keukenrenovatie',
      totalGeneral: 'Totaalbedrag',
      materialsTitle: '1. Materialen',
      materialsCount: '3 items',
      material1: 'Keramische tegels 60x60 (45 m²)',
      material2: 'Flexibele tegellijm (10 zakken)',
      material3: 'Waterafstotend voegmiddel (5 st.)',
      laborTitle: '2. Arbeid & Vakwerk',
      laborCount: '3 diensten',
      labor1: 'Metselaar / Tegelzetter (40 uur)',
      labor2: 'Erkend loodgieter (12 uur)',
      labor3: 'Elektricien (10 uur)',
      taxIncluded: 'Inclusief btw & overhead',
      generatePdf: 'PDF genereren',
      pdfCardTitle: 'PDF-OFFERTE',
      pdfCardReady: 'Klaar',
      pdfCardSub: 'Met logo, planning & voorwaarden',
      downloadPdf: 'PDF downloaden'
    },
    whoFor: {
      title: 'Gebouwd voor iedereen in de bouw.',
      subtitle: 'Eenvoudige, krachtige tools voor aannemers, klusbedrijven en zelfstandige vakmensen.',
      professions: {
        contractors: 'Aannemers',
        masons: 'Metselaars',
        painters: 'Schilders',
        electricians: 'Elektriciens',
        plumbers: 'Loodgieters',
        remodelers: 'Renovatiespecialisten',
        more: 'En nog veel meer'
      },
      highlightBox: 'Als u in de bouw werkt en offertes wilt maken, taken wilt opvolgen en betalingen wilt beheren, is ÁtriosBuild speciaal voor u gemaakt.'
    },
    comparison: {
      beforeBadge: '❌ VOORHEEN',
      beforeTitle: 'Beheert u uw projecten nog zo?',
      beforeItems: [
        'Offertes op losse briefjes of ingewikkelde Excel-bestanden',
        'Prijzen en afspraken verspreid in WhatsApp-gesprekken',
        'Moeite met het opvolgen van openstaande klantbetalingen',
        'Verdwenen maatvoering en rommelige mappen',
        'Elke maand onnodig verlies van tijd en geld'
      ],
      beforeFooter: 'Dagelijkse stress en weinig uitstraling',
      afterBadge: '✅ MET ÁTRIOSBUILD',
      afterTitle: 'Met ÁtriosBuild is alles helder.',
      afterItems: [
        'Professionele offertes binnen enkele minuten gemaakt',
        'PDF-voorstellen met uw eigen bedrijfslogo',
        'Projecten, taken en materiaallijsten centraal beheerd',
        '100% zicht op klantbetalingen en uitgaven',
        'Alles op één plek, direct op uw telefoon'
      ],
      afterFooter: 'Meer winst en vertrouwen van klanten',
      tryFree: 'Gratis proberen'
    },
    workflow: {
      title: 'Van offerte tot eindbetaling, alles in één app.',
      subtitle: 'Een eenvoudige werkwijze om uw bouwbedrijf professioneel te runnen.',
      step1Title: 'OFFERTE',
      step1Desc: 'Voeg materialen, uurtarieven en marges binnen enkele minuten toe.',
      step2Title: 'VOORSTEL',
      step2Desc: 'Genereer een PDF-offerte met uw logo en stuur deze direct naar uw klant.',
      step3Title: 'OPVOLGING',
      step3Desc: 'Volg mijlpalen, uren van medewerkers en planning op de bouwplaats.',
      step4Title: 'BETALING',
      step4Desc: 'Registreer aanbetalingen, volg openstaande bedragen en bescherm uw marge.'
    },
    videoSection: {
      eyebrow: 'BEKIJK IN ACTIE',
      title: 'Zie hoe het werkt in 60 seconden',
      desc: 'Stel een volledige offerte op, exporteer een strakke PDF en verstuur deze naar uw klant. Snel, moeiteloos en professioneel.',
      overlayTitle: 'Interactieve demo bekijken (60 seconden)',
      overlaySub: 'Geen omwegen • Bekijk de echte workflow',
      ctaBtn: 'DEMO BEKIJKEN'
    },
    pdfSection: {
      eyebrow: 'PROFESSIONELE UITSTRALING',
      titlePrefix: 'Presenteer uzelf als een ',
      titleHighlight: 'echte vakprofessional.',
      desc: 'Maak overzichtelijke PDF-offertes met uw logo, betaaltermijnen, gespecificeerde posten en geldigheidsduur. Wek direct vertrouwen en win meer opdrachten.',
      bullets: [
        { title: 'PDF met uw logo & bedrijfsgegevens', desc: 'Laat uw merk opvallen bij ieder klantvoorstel.' },
        { title: 'Gespecificeerde materialen & arbeid', desc: 'Volledige transparantie die misverstanden voorkomt en akkoord versnelt.' },
        { title: 'Duidelijke betaalschema’s & geldigheid', desc: 'Leg aanbetalingen, opleverdata en projectomvang helder vast.' },
        { title: 'Direct delen via WhatsApp & e-mail', desc: 'Uw klant ontvangt binnen seconden een net, betrouwbaar document.' }
      ],
      ctaBtn: 'MIJN EERSTE GRATIS PDF MAKEN',
      docHeader: 'ÁTRIOS BOUWBEDRIJF',
      docTaxId: 'Btw-nr: NL001234567B01 • Amsterdam',
      docProposalNo: 'OFFERTE #',
      docClientTitle: 'Klant',
      docClientName: 'Pieter Bakker',
      docClientAddress: 'Bloemstraat 42, 1016 LA',
      docDateTitle: 'Datum / Geldigheid',
      docValidity: '30 dagen geldig',
      docColDesc: 'Omschrijving',
      docColQty: 'Aantal / Prijs',
      docColTotal: 'Totaal',
      docItem1Title: 'Complete badkamerrenovatie',
      docItem1Sub: 'Sloopwerk, leidingwerk en sanitair plaatsen',
      docItem1Unit: '1 klus',
      docItem2Title: 'Vochtwerend binnenschilderwerk',
      docItem2Sub: '2 lagen met beschermende primer',
      docItem2Unit: '120 m²',
      docItem3Title: 'LED-elektra-installatie',
      docItem3Sub: 'Groepenkast en 8 inbouwspots',
      docItem3Unit: '8 pnt',
      docSubtotal: 'Subtotaal',
      docTax: 'Btw (21%)',
      docTotal: 'TOTAALBEDRAG',
      docSignature: 'Handtekening voor akkoord: ____________',
      docCertified: 'Gecertificeerd document',
      cards: [
        { title: 'Werkbonnen', desc: 'Maak duidelijke werkbonnen voor elke fase van het project.' },
        { title: 'Financiële overzichten', desc: 'Volg inkomsten, openstaande betalingen en nettowinst per klus.' },
        { title: 'Betalingsoverzicht', desc: 'Registreer aanbetalingen, kwitanties en houd uw administratie op orde.' },
        { title: 'Overal toegang', desc: 'Werk op pc, tablet of mobiel. Uw cloud-offertes zijn altijd bij de hand.' }
      ]
    },
    testimonialsSection: {
      title: 'Wat vakmensen zeggen',
      items: [
        {
          text: '“ÁtriosBuild heeft mijn offerteproces compleet veranderd. Ik bespaar uren en klanten vertrouwen mijn professionele aanpak.”',
          author: 'Carlos Mendes',
          role: 'Tegel- & metselwerk specialist'
        },
        {
          text: '“Eindelijk heb ik volledig overzicht over alle projecten en klantbetalingen in één centraal dashboard!”',
          author: 'John Rodrigues',
          role: 'Algemeen aannemer'
        },
        {
          text: '“De directe PDF met bedrijfslogo maakt hét verschil bij het binnenhalen van opdrachten.”',
          author: 'Bruno Silva',
          role: 'Renovatiespecialist'
        }
      ]
    },
    finalCta: {
      title: 'Uw volgende project kan veel georganiseerder starten.',
      subtitle: 'Begin vandaag gratis en ervaar direct het verschil in uw dagelijkse werk.',
      btn: 'GRATIS STARTEN',
      badge: 'Geen creditcard vereist • Vrijblijvend'
    },
    footer: {
      desc: 'De complete software voor bouwoffertes, werkbonnen en financiële projectcontrole.',
      product: 'Product',
      company: 'Bedrijf',
      support: 'Ondersteuning',
      features: 'Functies',
      howItWorks: 'Hoe het werkt',
      pdfEstimates: 'PDF-Offertes',
      createFreeAccount: 'Gratis account aanmaken',
      privacy: 'Privacybeleid',
      terms: 'Gebruiksvoorwaarden',
      help: 'Hulp & FAQ',
      demo: 'Demo bekijken',
      installApp: 'Mobiele app installeren',
      rights: 'Alle rechten voorbehouden.',
      createdBy: 'Gemaakt door'
    },
    demoModal: {
      title: 'ÁtriosBuild Interactieve Demo',
      subtitle: 'Hoe u in 4 simpele stappen een complete offerte maakt',
      step1Tab: 'Klant',
      step2Tab: 'Materialen',
      step3Tab: 'Arbeid',
      step4Tab: 'PDF klaar',
      step1Badge: 'Stap 1: Klant- & projectgegevens',
      step1Client: 'Klantnaam:',
      step1Location: 'Projectlocatie:',
      step1Desc: 'Werkomschrijving:',
      step1Footer: 'Vul de gegevens in of kies eenvoudig een bestaande klant.',
      step2Badge: 'Stap 2: Materialen & kosten toevoegen',
      step2Item1: 'Porseleinen tegels (35 m²)',
      step2Item2: 'Tegellijm + waterdicht voegmiddel',
      step2Item3: 'PVC-buizen & koppelingen',
      step2Footer: 'Totalen en uw winstmarge worden direct automatisch berekend.',
      step3Badge: 'Stap 3: Arbeidsuren & planning',
      step3Item1: 'Metselaar / Tegelzetter (30 uur)',
      step3Item2: 'Erkend loodgieter (10 uur)',
      step3Total: 'Geschat totaal incl. btw:',
      step4Badge: 'Stap 4: PDF klaar met 1 klik',
      step4File: 'Offerte_Pieter_Bakker.pdf',
      step4Sub: 'Gegenereerd met uw logo en voorwaarden',
      step4Footer: 'Klik op „PDF downloaden” of stuur direct via WhatsApp naar uw klant!',
      prev: '← Vorige',
      cta: 'Eerste gratis offerte maken →'
    }
  }
});
