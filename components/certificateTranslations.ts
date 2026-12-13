import { Locale } from '../translations';

export interface CertificateStrings {
  // Button in Settings
  viewCertificateBtn: string;

  // Not found / invalid state
  notFoundTitle: string;
  notFoundDesc: string;
  closeBtn: string;

  // Modal Header
  officialSealBadge: string;
  closeCertAriaLabel: string;

  // Main Badge & Title
  mainTitle: string;
  authenticitySubtitle: string;

  // Active Status Ribbon
  licenseStatusLabel: string;
  licenseStatusValue: string;
  securityIdLabel: string;

  // Company Card
  taxIdLabel: string;
  certifiedProviderBadge: string;

  // Guarantee Statement
  guaranteeBefore: string;
  guaranteeBrandBold: string;
  guaranteeAfter: string;

  // Action Buttons
  linkCopiedBtn: string;
  copyLinkBtn: string;
  printBtn: string;
  exploreAtriosBtn: string;

  // Bottom Footer Bar
  footerRights: (year: number) => string;
}

const ptPT: CertificateStrings = {
  viewCertificateBtn: 'Visualizar Certificado Átrios Ativo',

  notFoundTitle: 'Empresa Não Encontrada',
  notFoundDesc: 'O certificado consultado é inválido ou não se encontra registado no sistema Átrios.',
  closeBtn: 'Fechar',

  officialSealBadge: 'Selo Oficial Átrios Verified',
  closeCertAriaLabel: 'Fechar Certificado',

  mainTitle: 'Certificado Átrios Ativo',
  authenticitySubtitle: 'Confiança Total & Autenticidade',

  licenseStatusLabel: 'Estado da Licença',
  licenseStatusValue: 'Empresa Auditada e Ativa',
  securityIdLabel: 'ID de Segurança',

  taxIdLabel: 'NIF / NIPC:',
  certifiedProviderBadge: 'Prestador Certificado',

  guaranteeBefore: 'Garantia de Autenticidade emitida pela infraestrutura ',
  guaranteeBrandBold: 'Átrios Software & Gestão',
  guaranteeAfter: '. Os orçamentos e documentos desta empresa são protegidos contra modificações não autorizadas.',

  linkCopiedBtn: 'Link Copiado!',
  copyLinkBtn: 'Copiar Link do Certificado',
  printBtn: 'Imprimir',
  exploreAtriosBtn: 'Conhecer o Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Certificado de Segurança & Confiança Total`,
};

const ptBR: CertificateStrings = {
  ...ptPT,
  notFoundDesc: 'O certificado consultado é inválido ou não se encontra registrado no sistema Átrios.',
  licenseStatusLabel: 'Status da Licença',
  taxIdLabel: 'CNPJ / CPF:',
};

const enUS: CertificateStrings = {
  viewCertificateBtn: 'View Active Átrios Certificate',

  notFoundTitle: 'Company Not Found',
  notFoundDesc: 'The requested certificate is invalid or not registered in the Átrios system.',
  closeBtn: 'Close',

  officialSealBadge: 'Official Átrios Verified Seal',
  closeCertAriaLabel: 'Close Certificate',

  mainTitle: 'Active Átrios Certificate',
  authenticitySubtitle: 'Total Trust & Authenticity',

  licenseStatusLabel: 'License Status',
  licenseStatusValue: 'Audited & Active Company',
  securityIdLabel: 'Security ID',

  taxIdLabel: 'Tax ID / VAT:',
  certifiedProviderBadge: 'Certified Provider',

  guaranteeBefore: 'Guarantee of Authenticity issued by ',
  guaranteeBrandBold: 'Átrios Software & Management',
  guaranteeAfter: '. Quotes and documents issued by this company are protected against unauthorized tampering.',

  linkCopiedBtn: 'Link Copied!',
  copyLinkBtn: 'Copy Certificate Link',
  printBtn: 'Print',
  exploreAtriosBtn: 'Explore Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Security & Total Trust Certificate`,
};

const esES: CertificateStrings = {
  viewCertificateBtn: 'Ver Certificado Átrios Activo',

  notFoundTitle: 'Empresa No Encontrada',
  notFoundDesc: 'El certificado consultado no es válido o no se encuentra registrado en el sistema Átrios.',
  closeBtn: 'Cerrar',

  officialSealBadge: 'Sello Oficial Átrios Verified',
  closeCertAriaLabel: 'Cerrar Certificado',

  mainTitle: 'Certificado Átrios Activo',
  authenticitySubtitle: 'Confianza Total y Autenticidad',

  licenseStatusLabel: 'Estado de la Licencia',
  licenseStatusValue: 'Empresa Auditada y Activa',
  securityIdLabel: 'ID de Seguridad',

  taxIdLabel: 'NIF / CIF:',
  certifiedProviderBadge: 'Proveedor Certificado',

  guaranteeBefore: 'Garantía de Autenticidad emitida por la infraestructura ',
  guaranteeBrandBold: 'Átrios Software & Gestión',
  guaranteeAfter: '. Los presupuestos y documentos de esta empresa están protegidos contra modificaciones no autorizadas.',

  linkCopiedBtn: '¡Enlace Copiado!',
  copyLinkBtn: 'Copiar Enlace del Certificado',
  printBtn: 'Imprimir',
  exploreAtriosBtn: 'Conocer Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Certificado de Seguridad y Confianza Total`,
};

const frFR: CertificateStrings = {
  viewCertificateBtn: 'Voir le Certificat Átrios Actif',

  notFoundTitle: 'Entreprise Introuvable',
  notFoundDesc: 'Le certificat consulté est invalide ou introuvable dans le système Átrios.',
  closeBtn: 'Fermer',

  officialSealBadge: 'Sceau Officiel Átrios Verified',
  closeCertAriaLabel: 'Fermer le Certificat',

  mainTitle: 'Certificat Átrios Actif',
  authenticitySubtitle: 'Confiance Totale & Authenticité',

  licenseStatusLabel: 'Statut de la Licence',
  licenseStatusValue: 'Entreprise Auditée et Active',
  securityIdLabel: 'ID de Sécurité',

  taxIdLabel: 'SIRET / TVA :',
  certifiedProviderBadge: 'Prestataire Certifié',

  guaranteeBefore: "Garantie d'Authenticité délivrée par l'infrastructure ",
  guaranteeBrandBold: 'Átrios Logiciel & Gestion',
  guaranteeAfter: '. Les devis et documents de cette entreprise sont protégés contre toute modification non autorisée.',

  linkCopiedBtn: 'Lien Copié !',
  copyLinkBtn: 'Copier le Lien du Certificat',
  printBtn: 'Imprimer',
  exploreAtriosBtn: 'Découvrir Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Certificat de Sécurité & Confiance Totale`,
};

const itIT: CertificateStrings = {
  viewCertificateBtn: 'Visualizza Certificato Átrios Attivo',

  notFoundTitle: 'Azienda Non Trovata',
  notFoundDesc: 'Il certificato richiesto non è valido o non risulta registrato nel sistema Átrios.',
  closeBtn: 'Chiudi',

  officialSealBadge: 'Sigillo Ufficiale Átrios Verified',
  closeCertAriaLabel: 'Chiudi Certificato',

  mainTitle: 'Certificato Átrios Attivo',
  authenticitySubtitle: 'Fiducia Totale & Autenticità',

  licenseStatusLabel: 'Stato della Licenza',
  licenseStatusValue: 'Azienda Verificata e Attiva',
  securityIdLabel: 'ID di Sicurezza',

  taxIdLabel: 'P. IVA / CF:',
  certifiedProviderBadge: 'Fornitore Certificato',

  guaranteeBefore: 'Garanzia di Autenticità emessa dall’infrastruttura ',
  guaranteeBrandBold: 'Átrios Software & Gestione',
  guaranteeAfter: '. I preventivi e i documenti di questa azienda sono protetti contro modifiche non autorizzate.',

  linkCopiedBtn: 'Link Copiato!',
  copyLinkBtn: 'Copia Link del Certificato',
  printBtn: 'Stampa',
  exploreAtriosBtn: 'Scopri Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Certificato di Sicurezza & Fiducia Totale`,
};

const ruRU: CertificateStrings = {
  viewCertificateBtn: 'Посмотреть активный сертификат Átrios',

  notFoundTitle: 'Компания не найдена',
  notFoundDesc: 'Запрошенный сертификат недействителен или не зарегистрирован в системе Átrios.',
  closeBtn: 'Закрыть',

  officialSealBadge: 'Официальная печать Átrios Verified',
  closeCertAriaLabel: 'Закрыть сертификат',

  mainTitle: 'Активный сертификат Átrios',
  authenticitySubtitle: 'Полное доверие и подлинность',

  licenseStatusLabel: 'Статус лицензии',
  licenseStatusValue: 'Проверенная и активная компания',
  securityIdLabel: 'ID безопасности',

  taxIdLabel: 'ИНН / НДС:',
  certifiedProviderBadge: 'Сертифицированный подрядчик',

  guaranteeBefore: 'Гарантия подлинности выдана платформой ',
  guaranteeBrandBold: 'Átrios Software & Management',
  guaranteeAfter: '. Сметы и документы этой компании защищены от несанкционированных изменений.',

  linkCopiedBtn: 'Ссылка скопирована!',
  copyLinkBtn: 'Копировать ссылку на сертификат',
  printBtn: 'Печать',
  exploreAtriosBtn: 'Узнать об Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Сертификат безопасности и полного доверия`,
};

const hiIN: CertificateStrings = {
  viewCertificateBtn: 'सक्रिय Átrios प्रमाणपत्र देखें',

  notFoundTitle: 'कंपनी नहीं मिली',
  notFoundDesc: 'अनुरोधित प्रमाणपत्र अमान्य है या Átrios सिस्टम में पंजीकृत नहीं है।',
  closeBtn: 'बंद करें',

  officialSealBadge: 'आधिकारिक Átrios Verified मुहर',
  closeCertAriaLabel: 'प्रमाणपत्र बंद करें',

  mainTitle: 'सक्रिय Átrios प्रमाणपत्र',
  authenticitySubtitle: 'पूर्ण विश्वास और प्रामाणिकता',

  licenseStatusLabel: 'लाइसेंस स्थिति',
  licenseStatusValue: 'सत्यापित और सक्रिय कंपनी',
  securityIdLabel: 'सुरक्षा आईडी',

  taxIdLabel: 'कर आईडी / GST:',
  certifiedProviderBadge: 'प्रमाणित प्रदाता',

  guaranteeBefore: 'प्रामाणिकता की गारंटी ',
  guaranteeBrandBold: 'Átrios सॉफ़्टवेयर और प्रबंधन',
  guaranteeAfter: ' द्वारा जारी की गई है। इस कंपनी के कोटेशन और दस्तावेज़ अनधिकृत बदलावों से सुरक्षित हैं।',

  linkCopiedBtn: 'लिंक कॉपी हो गया!',
  copyLinkBtn: 'प्रमाणपत्र लिंक कॉपी करें',
  printBtn: 'प्रिंट करें',
  exploreAtriosBtn: 'Átrios जानें',

  footerRights: (year) => `© ${year} Átrios Platform • सुरक्षा और पूर्ण विश्वास प्रमाणपत्र`,
};

const bnBD: CertificateStrings = {
  viewCertificateBtn: 'সক্রিয় Átrios সার্টিফিকেট দেখুন',

  notFoundTitle: 'কোম্পানি পাওয়া যায়নি',
  notFoundDesc: 'অনুসন্ধানকৃত সার্টিফিকেটটি অবৈধ অথবা Átrios সিস্টেমে নিবন্ধিত নয়।',
  closeBtn: 'বন্ধ করুন',

  officialSealBadge: 'অফিশিয়াল Átrios Verified সিল',
  closeCertAriaLabel: 'সার্টিফিকেট বন্ধ করুন',

  mainTitle: 'সক্রিয় Átrios সার্টিফিকেট',
  authenticitySubtitle: 'সম্পূর্ণ আস্থা ও সত্যতা',

  licenseStatusLabel: 'লাইসেন্সের অবস্থা',
  licenseStatusValue: 'যাচাইকৃত ও সক্রিয় কোম্পানি',
  securityIdLabel: 'নিরাপত্তা আইডি',

  taxIdLabel: 'ট্যাক্স / ভ্যাট আইডি:',
  certifiedProviderBadge: 'সনদপ্রাপ্ত প্রদানকারী',

  guaranteeBefore: 'সত্যতার নিশ্চয়তা প্রদান করেছে ',
  guaranteeBrandBold: 'Átrios সফটওয়্যার ও ম্যানেজমেন্ট',
  guaranteeAfter: '। এই কোম্পানির কোটেশন এবং নথিপত্র অননুমোদিত পরিবর্তন থেকে সুরক্ষিত।',

  linkCopiedBtn: 'লিংক কপি হয়েছে!',
  copyLinkBtn: 'সার্টিফিকেট লিংক কপি করুন',
  printBtn: 'প্রিন্ট করুন',
  exploreAtriosBtn: 'Átrios সম্পর্কে জানুন',

  footerRights: (year) => `© ${year} Átrios Platform • নিরাপত্তা ও পূর্ণ আস্থার সার্টিফিকেট`,
};

const enGB: CertificateStrings = {
  ...enUS,
  guaranteeAfter: '. Quotes and documents issued by this company are protected against unauthorised tampering.'
};

const deDE: CertificateStrings = {
  viewCertificateBtn: 'Aktives Átrios-Zertifikat ansehen',

  notFoundTitle: 'Unternehmen nicht gefunden',
  notFoundDesc: 'Das angeforderte Zertifikat ist ungültig oder nicht im Átrios-System registriert.',
  closeBtn: 'Schließen',

  officialSealBadge: 'Offizielles Átrios Verified Siegel',
  closeCertAriaLabel: 'Zertifikat schließen',

  mainTitle: 'Aktives Átrios-Zertifikat',
  authenticitySubtitle: 'Volles Vertrauen & Echtheit',

  licenseStatusLabel: 'Lizenzstatus',
  licenseStatusValue: 'Geprüftes & aktives Unternehmen',
  securityIdLabel: 'Sicherheits-ID',

  taxIdLabel: 'USt-IdNr. / Steuernr.:',
  certifiedProviderBadge: 'Zertifizierter Anbieter',

  guaranteeBefore: 'Echtheitsgarantie ausgestellt von ',
  guaranteeBrandBold: 'Átrios Software & Management',
  guaranteeAfter: '. Angebote und Dokumente dieses Unternehmens sind gegen unbefugte Änderungen geschützt.',

  linkCopiedBtn: 'Link kopiert!',
  copyLinkBtn: 'Zertifikatslink kopieren',
  printBtn: 'Drucken',
  exploreAtriosBtn: 'Átrios entdecken',

  footerRights: (year) => `© ${year} Átrios Platform • Sicherheits- & Vertrauenszertifikat`,
};

const nlNL: CertificateStrings = {
  viewCertificateBtn: 'Actief Átrios-certificaat bekijken',

  notFoundTitle: 'Bedrijf niet gevonden',
  notFoundDesc: 'Het opgevraagde certificaat is ongeldig of niet geregistreerd in het Átrios-systeem.',
  closeBtn: 'Sluiten',

  officialSealBadge: 'Officieel Átrios Verified Keurmerk',
  closeCertAriaLabel: 'Certificaat sluiten',

  mainTitle: 'Actief Átrios-certificaat',
  authenticitySubtitle: 'Volledig Vertrouwen & Echtheid',

  licenseStatusLabel: 'Licentiestatus',
  licenseStatusValue: 'Gecontroleerd & actief bedrijf',
  securityIdLabel: 'Beveiligings-ID',

  taxIdLabel: 'Btw- / KvK-nummer:',
  certifiedProviderBadge: 'Gecertificeerde Aanbieder',

  guaranteeBefore: 'Echtheidsgarantie afgegeven door ',
  guaranteeBrandBold: 'Átrios Software & Beheer',
  guaranteeAfter: '. Offertes en documenten van dit bedrijf zijn beschermd tegen ongeoorloofde wijzigingen.',

  linkCopiedBtn: 'Link gekopieerd!',
  copyLinkBtn: 'Certificaatlink kopiëren',
  printBtn: 'Afdrukken',
  exploreAtriosBtn: 'Ontdek Átrios',

  footerRights: (year) => `© ${year} Átrios Platform • Beveiligings- & Vertrouwenscertificaat`,
};

export const CERTIFICATE_TRANSLATIONS: Record<Locale, CertificateStrings> = {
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
  'bn-BD': bnBD,
};

export function getCertificateStrings(locale?: Locale | string): CertificateStrings {
  if (!locale) return ptPT;
  return CERTIFICATE_TRANSLATIONS[locale as Locale] || ptPT;
}
