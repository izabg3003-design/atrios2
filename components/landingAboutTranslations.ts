import { Locale } from '../translations';

export interface TeamMemberInfo {
  name: string;
  role: string;
  area: string;
  description: string;
  initials: string;
}

export interface LandingAboutTranslationSet {
  navLabel: string;
  eyebrow: string;
  sectionTitle: string;
  sectionSubtitle: string;
  missionTitle: string;
  missionParagraph1: string;
  missionParagraph2: string;
  hqTitle: string;
  hqLocation: string;
  hqDetail: string;
  pillarsHeading: string;
  pillars: {
    title: string;
    detail: string;
  }[];
  teamTitle: string;
  teamSubtitle: string;
  members: TeamMemberInfo[];
  complianceHeading: string;
  complianceNote: string;
}

const ptPT: LandingAboutTranslationSet = {
  navLabel: 'Sobre Nós',
  eyebrow: 'SOBRE A ÁTRIOS • COIMBRA, PORTUGAL',
  sectionTitle: 'Software de Gestão para Construção Civil desenvolvido em Coimbra, Portugal',
  sectionSubtitle: 'Conheça a missão da Átrios e a equipa executiva e tecnológica que impulsiona a plataforma.',
  missionTitle: 'O Objetivo da Átrios',
  missionParagraph1:
    'A Átrios nasceu em Coimbra, Portugal, com o objetivo de transformar e profissionalizar a gestão na construção civil. Reunimos numa única plataforma tudo o que empreiteiros, equipas de obra e clientes precisam: orçamentos profissionais em PDF, acompanhamento diário de obras, controlo rigoroso de custos e tradução automática em tempo real.',
  missionParagraph2:
    'Eliminamos a burocracia do papel, folhas de cálculo dispersas e falhas de comunicação, oferecendo previsibilidade financeira, transparência total para o cliente final e produtividade real no terreno.',
  hqTitle: 'Sede & Origem Institucional',
  hqLocation: 'Coimbra, Portugal',
  hqDetail: 'Atrios Software • Desenvolvimento, operações e suporte dedicados à construção civil.',
  pillarsHeading: 'Pilares Estruturais da Plataforma',
  pillars: [
    {
      title: 'Gestão & Orçamentos em Obra',
      detail: 'Propostas comerciais rápidas, cronogramas, registos de horas e diário técnico num só fluxo.'
    },
    {
      title: 'Rigor Financeiro & Conformidade',
      detail: 'Controlo transparente de receitas, despesas, comissões e conformidade fiscal e contratual.'
    },
    {
      title: 'Engenharia de Software & IA',
      detail: 'Arquitetura em nuvem segura, tradução instantânea multilingue e estabilidade contínua.'
    }
  ],
  teamTitle: 'Equipa Criadora & Liderança',
  teamSubtitle: 'Os fundadores e responsáveis pela estratégia, finanças, engenharia de software e operações da Átrios.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Fundador',
      area: 'Direção Executiva & Visão de Produto',
      description: 'Liderança executiva, estratégia global, visão de produto e expansão da Átrios no setor da construção.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Cofundadora',
      area: 'Setor Financeiro, Estratégia Económica e Conformidade',
      description: 'Responsável pelo setor financeiro, estratégia económica, sustentabilidade financeira e conformidade institucional.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Arquiteto-Chefe de Software',
      area: 'Técnico e de Engenharia de Software',
      description: 'Liderança técnica e de engenharia de software, arquitetura de sistemas, segurança, nuvem e inteligência artificial.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Cofundadora',
      area: 'Operações, Experiência do Cliente e Coordenação',
      description: 'Coordenação operacional, qualidade de serviço, acompanhamento de clientes e articulação estratégica da equipa.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portugal • Informação Institucional e Transparência',
  complianceNote: 'Plataforma desenvolvida e gerida em Coimbra, Portugal, com suporte direto pelo email atriossoftware@gmail.com.'
};

const ptBR: LandingAboutTranslationSet = {
  ...ptPT,
  sectionTitle: 'Software de Gestão para Construção Civil desenvolvido em Coimbra, Portugal',
  missionParagraph2:
    'Eliminamos a burocracia do papel, planilhas dispersas e falhas de comunicação, oferecendo previsibilidade financeira, transparência total para o cliente final e produtividade real no canteiro de obras.',
  hqDetail: 'Atrios Software • Desenvolvimento, operações e suporte dedicados à construção civil.',
  pillars: [
    {
      title: 'Gestão & Orçamentos em Obra',
      detail: 'Propostas comerciais rápidas, cronogramas, registros de horas e diário técnico em um só fluxo.'
    },
    {
      title: 'Rigor Financeiro & Conformidade',
      detail: 'Controle transparente de receitas, despesas, comissões e conformidade fiscal e contratual.'
    },
    {
      title: 'Engenharia de Software & IA',
      detail: 'Arquitetura em nuvem segura, tradução instantânea multilíngue e estabilidade contínua.'
    }
  ],
  teamTitle: 'Equipe Criadora & Liderança',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Fundador',
      area: 'Direção Executiva & Visão de Produto',
      description: 'Liderança executiva, estratégia global, visão de produto e expansão da Átrios no setor da construção.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Cofundadora',
      area: 'Setor Financeiro, Estratégia Econômica e Conformidade',
      description: 'Responsável pelo setor financeiro, estratégia econômica, sustentabilidade financeira e conformidade institucional.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Arquiteto-Chefe de Software',
      area: 'Técnico e de Engenharia de Software',
      description: 'Liderança técnica e de engenharia de software, arquitetura de sistemas, segurança, nuvem e inteligência artificial.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Cofundadora',
      area: 'Operações, Experiência do Cliente e Coordenação',
      description: 'Coordenação operacional, qualidade de serviço, acompanhamento de clientes e articulação estratégica da equipe.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portugal • Informação Institucional e Transparência',
  complianceNote: 'Plataforma desenvolvida e gerida em Coimbra, Portugal, com suporte direto pelo email atriossoftware@gmail.com.'
};

const enUS: LandingAboutTranslationSet = {
  navLabel: 'About Us',
  eyebrow: 'ABOUT ÁTRIOS • COIMBRA, PORTUGAL',
  sectionTitle: 'Construction Management Software built in Coimbra, Portugal',
  sectionSubtitle: 'Learn about the mission of Átrios and the executive and engineering leadership behind the platform.',
  missionTitle: 'The Purpose of Átrios',
  missionParagraph1:
    'Átrios was founded in Coimbra, Portugal with a clear mission: to modernize and professionalize construction management. We bring together in one platform everything contractors, field crews, and property owners need — from professional PDF quotes and daily site tracking to transparent cost control and real-time multilingual AI translation.',
  missionParagraph2:
    'We eliminate paperwork bottlenecks, scattered spreadsheets, and miscommunication, delivering financial predictability, full transparency for clients, and real productivity on site.',
  hqTitle: 'Headquarters & Origin',
  hqLocation: 'Coimbra, Portugal',
  hqDetail: 'Atrios Software • Product engineering, operations, and support dedicated to the construction industry.',
  pillarsHeading: 'Core Platform Pillars',
  pillars: [
    {
      title: 'Site & Estimate Management',
      detail: 'Fast commercial proposals, schedules, timesheets, and project logs unified in a single workflow.'
    },
    {
      title: 'Financial Strategy & Compliance',
      detail: 'Transparent tracking of project revenue, expenses, commissions, and regulatory compliance.'
    },
    {
      title: 'Software Engineering & AI',
      detail: 'Secure cloud architecture, instant multilingual translation, and continuous system reliability.'
    }
  ],
  teamTitle: 'Founding Team & Leadership',
  teamSubtitle: 'Meet the founders and leaders driving strategy, finance, software engineering, and operations at Átrios.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Founder',
      area: 'Executive Leadership & Product Vision',
      description: 'Executive direction, strategic vision, product leadership, and international expansion of Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Co-Founder',
      area: 'Finance Sector, Economic Strategy & Compliance',
      description: 'Head of the finance sector, economic strategy, financial governance, and institutional compliance.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Chief Software Architect',
      area: 'Technical & Software Engineering',
      description: 'Head of technical leadership and software engineering, cloud architecture, security, and AI systems.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Co-Founder',
      area: 'Operations, Customer Experience & Coordination',
      description: 'Operational leadership, customer success, service quality, and executive coordination.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portugal • Institutional Transparency & Governance',
  complianceNote: 'Platform engineered and operated in Coimbra, Portugal. Official support: atriossoftware@gmail.com.'
};

const esES: LandingAboutTranslationSet = {
  navLabel: 'Sobre Nosotros',
  eyebrow: 'SOBRE ÁTRIOS • COÍMBRA, PORTUGAL',
  sectionTitle: 'Software de Gestión para Construcción Civil desarrollado en Coímbra, Portugal',
  sectionSubtitle: 'Conoce la misión de Átrios y al equipo directivo y tecnológico que impulsa la plataforma.',
  missionTitle: 'El Objetivo de Átrios',
  missionParagraph1:
    'Átrios nació en Coímbra, Portugal, con el objetivo de transformar y profesionalizar la gestión en la construcción civil. Reunimos en una sola plataforma presupuestos profesionales en PDF, seguimiento diario de obras, control financiero riguroso y traducción automática en tiempo real.',
  missionParagraph2:
    'Eliminamos el papeleo, las hojas de cálculo dispersas y los fallos de comunicación, aportando previsibilidad económica, transparencia total para el cliente y productividad real en obra.',
  hqTitle: 'Sede Institucional',
  hqLocation: 'Coímbra, Portugal',
  hqDetail: 'Atrios Software • Ingeniería, operaciones y soporte dedicados al sector de la construcción.',
  pillarsHeading: 'Pilares de la Plataforma',
  pillars: [
    {
      title: 'Gestión de Obras y Presupuestos',
      detail: 'Propuestas rápidas, control horario y diario técnico unificados en un único flujo.'
    },
    {
      title: 'Estrategia Económica y Cumplimiento',
      detail: 'Control transparente de ingresos, gastos, comisiones y cumplimiento normativo.'
    },
    {
      title: 'Ingeniería de Software e IA',
      detail: 'Arquitectura en la nube segura, traducción multilingüe instantánea y alta fiabilidad.'
    }
  ],
  teamTitle: 'Equipo Fundador y Liderazgo',
  teamSubtitle: 'Los creadores y responsables de la estrategia, finanzas, ingeniería de software y operaciones de Átrios.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO y Fundador',
      area: 'Dirección Ejecutiva y Visión de Producto',
      description: 'Liderazgo ejecutivo, estrategia global, visión de producto y expansión de Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO y Cofundadora',
      area: 'Sector Financiero, Estrategia Económica y Cumplimiento',
      description: 'Dirección del sector financiero, estrategia económica, sostenibilidad y cumplimiento normativo.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO y Arquitecto Jefe de Software',
      area: 'Dirección Técnica e Ingeniería de Software',
      description: 'Liderazgo técnico y de ingeniería de software, arquitectura en la nube, seguridad e IA.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO y Cofundadora',
      area: 'Operaciones, Experiencia del Cliente y Coordinación',
      description: 'Gestión operativa, calidad del servicio, éxito del cliente y coordinación ejecutiva.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coímbra, Portugal • Transparencia Institucional',
  complianceNote: 'Plataforma desarrollada y gestionada en Coímbra, Portugal. Soporte oficial: atriossoftware@gmail.com.'
};

const frFR: LandingAboutTranslationSet = {
  navLabel: 'À Propos',
  eyebrow: 'À PROPOS D’ÁTRIOS • COIMBRA, PORTUGAL',
  sectionTitle: 'Logiciel de Gestion du Bâtiment conçu à Coimbra, Portugal',
  sectionSubtitle: 'Découvrez la mission d’Átrios ainsi que l’équipe dirigeante et technique à l’origine de la plateforme.',
  missionTitle: 'L’Objectif d’Átrios',
  missionParagraph1:
    'Átrios est née à Coimbra, au Portugal, avec un objectif clair : moderniser et professionnaliser la gestion dans le secteur du bâtiment. Nous réunissons devis PDF professionnels, suivi quotidien de chantier, maîtrise financière et traduction IA en temps réel.',
  missionParagraph2:
    'Nous supprimons la paperasse, les tableurs dispersés et les malentendus afin d’offrir une visibilité financière totale et une productivité réelle sur le terrain.',
  hqTitle: 'Siège & Origine',
  hqLocation: 'Coimbra, Portugal',
  hqDetail: 'Atrios Software • Ingénierie, opérations et support dédiés au secteur de la construction.',
  pillarsHeading: 'Piliers de la Plateforme',
  pillars: [
    {
      title: 'Devis & Suivi de Chantier',
      detail: 'Propositions commerciales rapides, pointage des heures et suivi technique centralisés.'
    },
    {
      title: 'Stratégie Économique & Conformité',
      detail: 'Contrôle transparent des recettes, dépenses, commissions et conformité réglementaire.'
    },
    {
      title: 'Ingénierie Logicielle & IA',
      detail: 'Architecture cloud sécurisée, traduction multilingue instantanée et disponibilité continue.'
    }
  ],
  teamTitle: 'Équipe Fondatrice & Direction',
  teamSubtitle: 'Les fondateurs responsables de la stratégie, des finances, de l’ingénierie logicielle et des opérations.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Fondateur',
      area: 'Direction Exécutive & Vision Produit',
      description: 'Direction générale, vision stratégique, développement produit et croissance d’Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Cofondatrice',
      area: 'Secteur Financier, Stratégie Économique et Conformité',
      description: 'Direction du secteur financier, stratégie économique, gouvernance et conformité.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Architecte Logiciel Principal',
      area: 'Direction Technique & Ingénierie Logicielle',
      description: 'Direction technique et d’ingénierie logicielle, architecture cloud, sécurité et IA.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Cofondatrice',
      area: 'Opérations, Expérience Client & Coordination',
      description: 'Pilotage opérationnel, accompagnement client et coordination exécutive.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portugal • Transparence Institutionnelle',
  complianceNote: 'Plateforme développée et gérée à Coimbra, Portugal. Support officiel : atriossoftware@gmail.com.'
};

const itIT: LandingAboutTranslationSet = {
  navLabel: 'Chi Siamo',
  eyebrow: 'SU ÁTRIOS • COIMBRA, PORTOGALLO',
  sectionTitle: 'Software di Gestione per l’Edilizia sviluppato a Coimbra, Portogallo',
  sectionSubtitle: 'Scopri la missione di Átrios e il team esecutivo e ingegneristico dietro la piattaforma.',
  missionTitle: 'L’Obiettivo di Átrios',
  missionParagraph1:
    'Átrios è nata a Coimbra, in Portogallo, con l’obiettivo di modernizzare la gestione nell’edilizia. Uniamo in un’unica piattaforma preventivi PDF professionali, monitoraggio giornaliero dei cantieri, controllo finanziario trasparente e traduzione AI in tempo reale.',
  missionParagraph2:
    'Eliminiamo burocrazia cartacea, fogli sparsi e difficoltà di comunicazione, garantendo prevedibilità economica e produttività concreta in cantiere.',
  hqTitle: 'Sede Istituzionale',
  hqLocation: 'Coimbra, Portogallo',
  hqDetail: 'Atrios Software • Sviluppo, operazioni e supporto dedicati al settore edile.',
  pillarsHeading: 'Pilastri della Piattaforma',
  pillars: [
    {
      title: 'Gestione Cantieri e Preventivi',
      detail: 'Offerte commerciali rapide, registro presenze e diario tecnico in un unico flusso.'
    },
    {
      title: 'Strategia Economica e Conformità',
      detail: 'Controllo trasparente di ricavi, costi, commissioni e conformità normativa.'
    },
    {
      title: 'Ingegneria del Software e IA',
      detail: 'Architettura cloud sicura, traduzione multilingue istantanea e affidabilità continua.'
    }
  ],
  teamTitle: 'Team Fondatore e Leadership',
  teamSubtitle: 'I fondatori responsabili di strategia, finanza, ingegneria del software e operazioni.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Fondatore',
      area: 'Direzione Esecutiva e Visione di Prodotto',
      description: 'Guida esecutiva, strategia aziendale, visione di prodotto ed espansione di Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Cofondatrice',
      area: 'Settore Finanziario, Strategia Economica e Conformità',
      description: 'Responsabile del settore finanziario, strategia economica e conformità istituzionale.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Chief Software Architect',
      area: 'Direzione Tecnica e Ingegneria del Software',
      description: 'Leadership tecnica e di ingegneria del software, architettura cloud, sicurezza e IA.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Cofondatrice',
      area: 'Operazioni, Esperienza Cliente e Coordinamento',
      description: 'Gestione operativa, successo del cliente e coordinamento esecutivo.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portogallo • Trasparenza Istituzionale',
  complianceNote: 'Piattaforma sviluppata e gestita a Coimbra, Portogallo. Supporto ufficiale: atriossoftware@gmail.com.'
};

const ruRU: LandingAboutTranslationSet = {
  navLabel: 'О нас',
  eyebrow: 'О КОМПАНИИ ÁTRIOS • КОИМБРА, ПОРТУГАЛИЯ',
  sectionTitle: 'Платформа управления строительством, созданная в Коимбре, Португалия',
  sectionSubtitle: 'Узнайте о миссии Átrios и о команде руководителей и инженеров, развивающих платформу.',
  missionTitle: 'Цель Átrios',
  missionParagraph1:
    'Платформа Átrios была создана в Коимбре (Португалия) с чёткой целью: сделать управление в строительной отрасли современным, понятным и профессиональным. Мы объединили в одном месте сметы в PDF, ежедневный контроль объектов, финансовый учёт и автоматический ИИ-перевод.',
  missionParagraph2:
    'Мы устраняем бумажную волокиту, разрозненные таблицы и языковые барьеры, обеспечивая финансовую прозрачность и реальную эффективность на строительной площадке.',
  hqTitle: 'Штаб-квартира',
  hqLocation: 'Коимбра, Португалия',
  hqDetail: 'Atrios Software • Разработка, операции и поддержка строительной индустрии.',
  pillarsHeading: 'Ключевые опоры платформы',
  pillars: [
    {
      title: 'Управление объектами и сметами',
      detail: 'Быстрые коммерческие предложения, учёт рабочего времени и контроль этапов строительства.'
    },
    {
      title: 'Финансовая стратегия и комплаенс',
      detail: 'Прозрачный контроль доходов, расходов, комиссий и нормативного соответствия.'
    },
    {
      title: 'Программная инженерия и ИИ',
      detail: 'Надёжная облачная архитектура, мгновенный многоязычный перевод и безопасность данных.'
    }
  ],
  teamTitle: 'Команда основателей и руководство',
  teamSubtitle: 'Основатели, отвечающие за стратегию, финансы, разработку ПО и операционную деятельность Átrios.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO и основатель',
      area: 'Исполнительное руководство и стратегия продукта',
      description: 'Исполнительное руководство, стратегическое развитие, продукт и масштабирование Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO и сооснователь',
      area: 'Финансовый сектор, экономическая стратегия и комплаенс',
      description: 'Руководство финансовым сектором, экономическая стратегия и нормативное соответствие.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO и главный архитектор ПО',
      area: 'Техническое руководство и программная инженерия',
      description: 'Техническое руководство и программная инженерия, облачная архитектура, безопасность и ИИ.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO и сооснователь',
      area: 'Операции, клиентский сервис и координация',
      description: 'Операционное управление, качество сервиса и взаимодействие с клиентами.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Коимбра, Португалия • Корпоративная открытость',
  complianceNote: 'Платформа разработана в Коимбре, Португалия. Официальная поддержка: atriossoftware@gmail.com.'
};

const hiIN: LandingAboutTranslationSet = {
  navLabel: 'हमारे बारे में',
  eyebrow: 'ÁTRIOS परिचय • कोयम्बरा, पुर्तगाल',
  sectionTitle: 'कोयम्बरा, पुर्तगाल में निर्मित निर्माण प्रबंधन सॉफ्टवेयर',
  sectionSubtitle: 'Átrios के उद्देश्य और इस प्लेटफॉर्म के पीछे की नेतृत्व व तकनीकी टीम को जानें।',
  missionTitle: 'Átrios का उद्देश्य',
  missionParagraph1:
    'Átrios की स्थापना कोयम्बरा, पुर्तगाल में निर्माण क्षेत्र के प्रबंधन को आधुनिक और सरल बनाने के उद्देश्य से की गई। हम पेशेवर PDF कोटेशन, दैनिक कार्य प्रगति, पारदर्शी वित्तीय नियंत्रण और रीयल-टाइम AI अनुवाद को एक ही प्लेटफॉर्म पर लाते हैं।',
  missionParagraph2:
    'हम कागजी जटिलता, बिखरी हुई स्प्रेडशीट्स और संवाद की कमियों को समाप्त करके वित्तीय स्पष्टता और कार्यस्थल पर वास्तविक उत्पादकता सुनिश्चित करते हैं।',
  hqTitle: 'मुख्यालय',
  hqLocation: 'कोयम्बरा, पुर्तगाल',
  hqDetail: 'Atrios Software • निर्माण उद्योग के लिए समर्पित विकास, संचालन और सहायता।',
  pillarsHeading: 'प्लेटफॉर्म के मुख्य स्तंभ',
  pillars: [
    {
      title: 'कार्यस्थल और कोटेशन प्रबंधन',
      detail: 'तेज़ व्यावसायिक प्रस्ताव, कार्य घंटे और तकनीकी रिकॉर्ड एक ही प्रणाली में।'
    },
    {
      title: 'वित्तीय रणनीति और अनुपालन',
      detail: 'आय, व्यय, कमीशन और नियामक अनुपालन का पारदर्शी नियंत्रण।'
    },
    {
      title: 'सॉफ्टवेयर इंजीनियरिंग और AI',
      detail: 'सुरक्षित क्लाउड आर्किटेक्चर, त्वरित बहुभाषी अनुवाद और निरंतर स्थिरता।'
    }
  ],
  teamTitle: 'संस्थापक टीम और नेतृत्व',
  teamSubtitle: 'Átrios की रणनीति, वित्त, सॉफ्टवेयर इंजीनियरिंग और संचालन का नेतृत्व करने वाले संस्थापक।',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO और संस्थापक',
      area: 'कार्यकारी नेतृत्व और उत्पाद दृष्टिकोण',
      description: 'कार्यकारी नेतृत्व, वैश्विक रणनीति, उत्पाद विकास और Átrios का विस्तार।',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO और सह-संस्थापक',
      area: 'वित्तीय क्षेत्र, आर्थिक रणनीति और अनुपालन',
      description: 'वित्तीय क्षेत्र, आर्थिक रणनीति, वित्तीय स्थिरता और संस्थागत अनुपालन का नेतृत्व।',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO और मुख्य सॉफ्टवेयर आर्किटेक्ट',
      area: 'तकनीकी और सॉफ्टवेयर इंजीनियरिंग नेतृत्व',
      description: 'तकनीकी और सॉफ्टवेयर इंजीनियरिंग नेतृत्व, क्लाउड आर्किटेक्चर, सुरक्षा और AI सिस्टम।',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO और सह-संस्थापक',
      area: 'संचालन, ग्राहक अनुभव और समन्वय',
      description: 'परिचालन प्रबंधन, सेवा गुणवत्ता, ग्राहक सफलता और कार्यकारी समन्वय।',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — कोयम्बरा, पुर्तगाल • संस्थागत पारदर्शिता',
  complianceNote: 'कोयम्बरा, पुर्तगाल से संचालित। आधिकारिक सहायता: atriossoftware@gmail.com।'
};

const bnBD: LandingAboutTranslationSet = {
  navLabel: 'আমাদের সম্পর্কে',
  eyebrow: 'ÁTRIOS পরিচিতি • কোয়েমব্রা, পর্তুগাল',
  sectionTitle: 'কোয়েমব্রা, পর্তুগালে তৈরি নির্মাণ ব্যবস্থাপনা সফটওয়্যার',
  sectionSubtitle: 'Átrios-এর লক্ষ্য এবং এই প্ল্যাটফর্মের পেছনের নেতৃত্ব ও প্রযুক্তিগত দল সম্পর্কে জানুন।',
  missionTitle: 'Átrios-এর লক্ষ্য',
  missionParagraph1:
    'निर्माण খাতের ব্যবস্থাপনাকে আধুনিক ও পেশাদার করার সুস্পষ্ট লক্ষ্য নিয়ে পর্তুগালের কোয়েমব্রায় Átrios-এর জন্ম। আমরা একটি প্ল্যাটফর্মেই পেশাদার PDF কোটেশন, দৈনিক কাজের অগ্রগতি, স্বচ্ছ আর্থিক নিয়ন্ত্রণ এবং রিয়েল-টাইম AI অনুবাদ একত্র করেছি।',
  missionParagraph2:
    'কাগজপত্রের জটিলতা, ছড়ানো স্প্রেডশিট ও যোগাযোগের ঘাটতি দূর করে আমরা আর্থিক স্পষ্টতা ও কাজের বাস্তব গতি নিশ্চিত করি।',
  hqTitle: 'প্রধান কার্যালয়',
  hqLocation: 'কোয়েমব্রা, পর্তুগাল',
  hqDetail: 'Atrios Software • নির্মাণ শিল্পের জন্য নিবেদিত উন্নয়ন, পরিচালনা ও সহায়তা।',
  pillarsHeading: 'প্ল্যাটফর্মের মূল ভিত্তি',
  pillars: [
    {
      title: 'কাজ ও কোটেশন ব্যবস্থাপনা',
      detail: 'দ্রুত বাণিজ্যিক প্রস্তাব, কর্মঘণ্টা ও প্রযুক্তিগত লগ একসাথে পরিচালনা।'
    },
    {
      title: 'আর্থিক কৌশল ও কমপ্লায়েন্স',
      detail: 'আয়, ব্যয়, কমিশন এবং প্রাতিষ্ঠানিক কমপ্লায়েন্সের স্বচ্ছ নিয়ন্ত্রণ।'
    },
    {
      title: 'সফটওয়্যার ইঞ্জিনিয়ারিং ও AI',
      detail: 'নিরাপদ ক্লাউড আর্কিটেকচার, তাৎক্ষণিক বহুভাষিক অনুবাদ ও নির্ভরযোগ্যতা।'
    }
  ],
  teamTitle: 'প্রতিষ্ঠাতা দল ও নেতৃত্ব',
  teamSubtitle: 'Átrios-এর কৌশল, অর্থনীতি, সফটওয়্যার ইঞ্জিনিয়ারিং ও পরিচালনার দায়িত্বে থাকা প্রতিষ্ঠাতাবৃন্দ।',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO ও প্রতিষ্ঠাতা',
      area: 'নির্বাহী নেতৃত্ব ও পণ্য কৌশল',
      description: 'নির্বাহী পরিচালনা, বৈশ্বিক কৌশল, পণ্য উন্নয়ন এবং Átrios-এর সম্প্রসারণ।',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO ও সহ-প্রতিষ্ঠাতা',
      area: 'আর্থিক খাত, অর্থনৈতিক কৌশল ও কমপ্লায়েন্স',
      description: 'আর্থিক খাত, অর্থনৈতিক কৌশল, আর্থিক স্থিতিশীলতা এবং প্রাতিষ্ঠানিক কমপ্লায়েন্স পরিচালনা।',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO ও প্রধান সফটওয়্যার আর্কিটেক্ট',
      area: 'প্রযুক্তিগত ও সফটওয়্যার ইঞ্জিনিয়ারিং নেতৃত্ব',
      description: 'প্রযুক্তিগত ও সফটওয়্যার ইঞ্জিনিয়ারিং নেতৃত্ব, ক্লাউড আর্কিটেকচার, নিরাপত্তা ও AI সিস্টেম।',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO ও সহ-প্রতিষ্ঠাতা',
      area: 'পরিচালনা, গ্রাহক অভিজ্ঞতা ও সমন্বয়',
      description: 'কার্যক্রম পরিচালনা, সেবার মান, গ্রাহক সহায়তা এবং নির্বাহী সমন্বয়।',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — কোয়েমব্রা, পর্তুগাল • প্রাতিষ্ঠানিক স্বচ্ছতা',
  complianceNote: 'কোয়েমব্রা, পর্তুগাল থেকে পরিচালিত। অফিসিয়াল সাপোর্ট: atriossoftware@gmail.com।'
};

const enGB: LandingAboutTranslationSet = {
  ...enUS,
  sectionSubtitle: 'Learn about the mission of Átrios and the executive and engineering leadership behind the platform.',
  missionParagraph1:
    'Átrios was founded in Coimbra, Portugal with a clear mission: to modernise and professionalise construction management. We bring together in one platform everything contractors, tradespeople, and property owners need — from professional PDF quotes and daily site tracking to transparent cost control and real-time multilingual AI translation.'
};

const deDE: LandingAboutTranslationSet = {
  navLabel: 'Über uns',
  eyebrow: 'ÜBER ÁTRIOS • COIMBRA, PORTUGAL',
  sectionTitle: 'Baumanagement-Software entwickelt in Coimbra, Portugal',
  sectionSubtitle: 'Erfahren Sie mehr über die Mission von Átrios und das Führungs- und Ingenieurteam hinter der Plattform.',
  missionTitle: 'Die Mission von Átrios',
  missionParagraph1:
    'Átrios wurde in Coimbra, Portugal, mit einer klaren Mission gegründet: das Management im Bauwesen zu modernisieren und zu professionalisieren. Wir bündeln an einem Ort alles, was Bauunternehmen, Handwerker und Auftraggeber benötigen — von professionellen PDF-Angeboten über tägliche Baustellenerfassung bis hin zu transparenter Kostenkontrolle und KI-Echtzeitübersetzung.',
  missionParagraph2:
    'Wir beseitigen Papierchaos, verstreute Tabellen und Kommunikationshürden und sorgen für finanzielle Planbarkeit, volle Transparenz für Kunden und echte Produktivität auf der Baustelle.',
  hqTitle: 'Hauptsitz & Herkunft',
  hqLocation: 'Coimbra, Portugal',
  hqDetail: 'Atrios Software • Softwareentwicklung, Betrieb und Support für die Bau- und Handwerksbranche.',
  pillarsHeading: 'Zentrale Säulen der Plattform',
  pillars: [
    {
      title: 'Bau- & Angebotsmanagement',
      detail: 'Schnelle Angebote, Zeitpläne, Stundenzettel und Baustellenberichte in einem durchgängigen Ablauf.'
    },
    {
      title: 'Finanzstrategie & Compliance',
      detail: 'Transparente Nachverfolgung von Projektumsätzen, Ausgaben, Provisionen und regulatorischer Konformität.'
    },
    {
      title: 'Software-Engineering & KI',
      detail: 'Sichere Cloud-Architektur, sofortige mehrsprachige Übersetzung und höchste Systemzuverlässigkeit.'
    }
  ],
  teamTitle: 'Gründerteam & Leitung',
  teamSubtitle: 'Lernen Sie die Köpfe hinter Strategie, Finanzen, Software-Engineering und Betrieb bei Átrios kennen.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Gründer',
      area: 'Geschäftsführung & Produktvision',
      description: 'Strategische Leitung, globale Vision, Produktführung und internationale Expansion von Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Mitgründerin',
      area: 'Finanzbereich, Wirtschaftsstrategie & Compliance',
      description: 'Verantwortlich für Finanzführung, Wirtschaftsstrategie, finanzielle Nachhaltigkeit und Compliance.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Chef-Softwarearchitekt',
      area: 'Technik & Software-Engineering',
      description: 'Technische Leitung und Software-Engineering, Cloud-Architektur, Sicherheit und KI-Systeme.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Mitgründerin',
      area: 'Betrieb, Kundenerlebnis & Koordination',
      description: 'Operative Leitung, Servicequalität, Kundenbetreuung und strategische Koordination.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portugal • Institutionelle Transparenz & Governance',
  complianceNote: 'Entwickelt und betrieben in Coimbra, Portugal. Offizieller Support: atriossoftware@gmail.com.'
};

const nlNL: LandingAboutTranslationSet = {
  navLabel: 'Over ons',
  eyebrow: 'OVER ÁTRIOS • COIMBRA, PORTUGAL',
  sectionTitle: 'Bouwmanagementsoftware ontwikkeld in Coimbra, Portugal',
  sectionSubtitle: 'Lees meer over de missie van Átrios en het leiderschaps- en engineeringteam achter het platform.',
  missionTitle: 'Het doel van Átrios',
  missionParagraph1:
    'Átrios werd opgericht in Coimbra, Portugal met een duidelijke missie: bouwbeheer moderniseren en professionaliseren. Wij brengen op één platform alles samen wat aannemers, vakmensen en opdrachtgevers nodig hebben — van professionele PDF-offertes en dagelijkse werfopvolging tot transparante kostenbeheersing en meertalige AI-vertaling in realtime.',
  missionParagraph2:
    'Wij maken een einde aan papierwerk, verspreide spreadsheets en miscommunicatie, en bieden financiële voorspelbaarheid, volledige transparantie voor klanten en echte productiviteit op de bouwplaats.',
  hqTitle: 'Hoofdkantoor & Oorsprong',
  hqLocation: 'Coimbra, Portugal',
  hqDetail: 'Atrios Software • Productengineering, bedrijfsvoering en ondersteuning voor de bouwsector.',
  pillarsHeading: 'Kernpijlers van het platform',
  pillars: [
    {
      title: 'Bouw- & Offertebeheer',
      detail: 'Snelle offertes, planningen, urenregistraties en bouwlogboeken in één centrale workflow.'
    },
    {
      title: 'Financiële Strategie & Compliance',
      detail: 'Transparant overzicht van projectomzet, uitgaven, commissies en naleving van regelgeving.'
    },
    {
      title: 'Software-engineering & AI',
      detail: 'Veilige cloudarchitectuur, directe meertalige vertaling en betrouwbare systeemprestaties.'
    }
  ],
  teamTitle: 'Oprichtingsteam & Directie',
  teamSubtitle: 'Maak kennis met de oprichters en leiders achter strategie, financiën, software-engineering en operatie bij Átrios.',
  members: [
    {
      name: 'Jeferson Santos',
      role: 'CEO & Oprichter',
      area: 'Directie & Productvisie',
      description: 'Algemene leiding, strategische visie, productleiderschap en internationale groei van Átrios.',
      initials: 'JS'
    },
    {
      name: 'Iza Braga',
      role: 'CFO & Medeoprichter',
      area: 'Financiële Sector, Economische Strategie & Compliance',
      description: 'Hoofd financiën, economische strategie, financieel bestuur en institutionele compliance.',
      initials: 'IB'
    },
    {
      name: 'João Paulo Magnovask',
      role: 'CTO & Hoofd Softwarearchitect',
      area: 'Techniek & Software-engineering',
      description: 'Technische leiding en software-engineering, cloudarchitectuur, beveiliging en AI-systemen.',
      initials: 'JP'
    },
    {
      name: 'Madalena Ferraz',
      role: 'COO & Medeoprichter',
      area: 'Operatie, Klantervaring & Coördinatie',
      description: 'Operationeel leiderschap, klantsucces, servicekwaliteit en directiecoördinatie.',
      initials: 'MF'
    }
  ],
  complianceHeading: 'Atrios Software — Coimbra, Portugal • Institutionele Transparantie & Governance',
  complianceNote: 'Ontwikkeld en beheerd vanuit Coimbra, Portugal. Officiële ondersteuning: atriossoftware@gmail.com.'
};

export const landingAboutTranslations: Record<Locale, LandingAboutTranslationSet> = {
  'pt-PT': ptPT,
  'pt-BR': ptBR,
  'en-US': enUS,
  'en-GB': enGB,
  'de-DE': deDE,
  'nl-NL': nlNL,
  'es-ES': esES,
  'fr-FR': frFR,
  'it-IT': itIT,
  'ru-RU': ruRU,
  'hi-IN': hiIN,
  'bn-BD': bnBD
};

export function getLandingAboutStrings(locale: string): LandingAboutTranslationSet {
  const key = (locale || 'pt-PT') as Locale;
  if (landingAboutTranslations[key]) return landingAboutTranslations[key];
  const lower = key.toLowerCase();
  if (lower.startsWith('en-gb') || lower.startsWith('en_gb')) return enGB;
  const short = lower.split('-')[0];
  if (short === 'pt') return ptPT;
  if (short === 'de') return deDE;
  if (short === 'nl') return nlNL;
  if (short === 'es') return esES;
  if (short === 'fr') return frFR;
  if (short === 'it') return itIT;
  if (short === 'ru') return ruRU;
  if (short === 'hi') return hiIN;
  if (short === 'bn') return bnBD;
  return enUS;
}
