import { Locale } from '../translations';

export interface PlansTranslation {
  title: string;
  subtitle: string;
  filterAll: string;
  planFree: string;
  planMonthly: string;
  planAnnual: string;
  periodMonth: string;
  periodYear: string;
  savingsAnnual: string;
  bestValue: string;
  startNow: string;
  currentPlan: string;
  couponPlaceholder: string;
  couponApply: string;
  couponApplied: string;
  couponInvalid: string;

  // Free Features
  featItemsLimit: string;
  featWorkersFree: string;
  featVoiceTranslatorFree: string;
  featExpenseLimit: string;
  featPdfLimit: string;
  featServiceLimit: string;
  featClientRequestsNotIncluded: string;
  featUnlimitedItemsNotIncluded: string;
  featProfitReportsNotIncluded: string;
  featUnlimitedPdfNotIncluded: string;
  featCloudBackupNotIncluded: string;
  featHdLogoNotIncluded: string;

  // Monthly Features
  featUnlimitedItems: string;
  featWorkersMonthly: string;
  featVoiceTranslatorMonthly: string;
  featClientRequestsMonthly: string;
  featUnlimitedExpenses: string;
  featUnlimitedPdf: string;
  featCloudBackup: string;
  featProfitReports: string;
  featHdLogo: string;
  featPrioritySupport: string;
  featAnnualDiscountNotIncluded: string;

  // Annual Features
  featWorkersAnnual: string;
  featVoiceTranslatorAnnual: string;
  featClientRequestsAnnual: string;
  featPrioritySupportVip: string;
  featAnnualSavingsText: string;
}

export const plansTranslations: Record<Locale, PlansTranslation> = {
  'pt-PT': {
    title: "Planos & Subscrições",
    subtitle: "Transforme a sua gestão com o ÁTRIOS Premium. Escolha o plano ideal para o seu negócio.",
    filterAll: "Todos",
    planFree: "Grátis",
    planMonthly: "Mensal",
    planAnnual: "Anual",
    periodMonth: "/mês",
    periodYear: "/ano",
    savingsAnnual: "De 118,80€ por 89,90€",
    bestValue: "Mais Popular • Melhor Valor",
    startNow: "Começar Agora",
    currentPlan: "Plano Atual",
    couponPlaceholder: "Código de Cupão de Desconto",
    couponApply: "Aplicar",
    couponApplied: "Cupão Aplicado",
    couponInvalid: "Cupão inválido ou expirado",

    featItemsLimit: "3 Itens por Orçamento",
    featWorkersFree: "1 Colaborador no Controlo de Ponto",
    featVoiceTranslatorFree: "Tradutor de Voz: Até 5 Clientes Atendidos",
    featExpenseLimit: "3 Registos de Despesas",
    featPdfLimit: "3 Downloads de PDF",
    featServiceLimit: "3 Serviços Incluídos",
    featClientRequestsNotIncluded: "Responder a Pedidos de Orçamentos de Clientes",
    featUnlimitedItemsNotIncluded: "Orçamentos e Itens Ilimitados",
    featProfitReportsNotIncluded: "Relatórios de Lucro e Gráficos Financeiros",
    featUnlimitedPdfNotIncluded: "Exportação de PDFs Ilimitada",
    featCloudBackupNotIncluded: "Sincronização na Nuvem em Tempo Real",
    featHdLogoNotIncluded: "Logótipo HD Personalizado no PDF",

    featUnlimitedItems: "Orçamentos e Itens Ilimitados",
    featWorkersMonthly: "Até 3 Colaboradores no Controlo de Ponto",
    featVoiceTranslatorMonthly: "Tradutor de Voz & Chat Ao Vivo Ilimitado",
    featClientRequestsMonthly: "Responda a 2 Pedidos de Clientes da Plataforma / mês",
    featUnlimitedExpenses: "Despesas e Serviços Ilimitados",
    featUnlimitedPdf: "Downloads de PDF Ilimitados",
    featCloudBackup: "Sincronização na Nuvem em Tempo Real",
    featProfitReports: "Relatórios Financeiros e de Lucro",
    featHdLogo: "Logótipo HD no Orçamento e PDF",
    featPrioritySupport: "Suporte Prioritário",
    featAnnualDiscountNotIncluded: "Desconto Especial Anual (25% Poupança)",

    featWorkersAnnual: "Até 15 Colaboradores no Controlo de Ponto",
    featVoiceTranslatorAnnual: "Tradutor de Voz & Chat Ao Vivo Ilimitado",
    featClientRequestsAnnual: "Responda a Pedidos de Clientes ILIMITADOS da Plataforma",
    featPrioritySupportVip: "Suporte VIP Prioritário",
    featAnnualSavingsText: "Poupança de 25% face ao mensal"
  },

  'pt-BR': {
    title: "Planos & Assinaturas",
    subtitle: "Transforme a sua gestão com o ÁTRIOS Premium. Escolha o plano ideal para a sua empresa.",
    filterAll: "Todos",
    planFree: "Grátis",
    planMonthly: "Mensal",
    planAnnual: "Anual",
    periodMonth: "/mês",
    periodYear: "/ano",
    savingsAnnual: "De R$ 599 por R$ 449",
    bestValue: "Mais Popular • Melhor Custo-Benefício",
    startNow: "Começar Agora",
    currentPlan: "Plano Atual",
    couponPlaceholder: "Código do Cupom de Desconto",
    couponApply: "Aplicar",
    couponApplied: "Cupom Aplicado",
    couponInvalid: "Cupom inválido ou expirado",

    featItemsLimit: "3 Itens por Orçamento",
    featWorkersFree: "1 Colaborador no Controle de Ponto",
    featVoiceTranslatorFree: "Tradutor de Voz: Até 5 Clientes Atendidos",
    featExpenseLimit: "3 Registros de Despesas",
    featPdfLimit: "3 Downloads de PDF",
    featServiceLimit: "3 Serviços Incluídos",
    featClientRequestsNotIncluded: "Responder a Pedidos de Orçamentos de Clientes",
    featUnlimitedItemsNotIncluded: "Orçamentos e Itens Ilimitados",
    featProfitReportsNotIncluded: "Relatórios de Lucro e Gráficos Financeiros",
    featUnlimitedPdfNotIncluded: "Exportação de PDFs Ilimitada",
    featCloudBackupNotIncluded: "Sincronização na Nuvem em Tempo Real",
    featHdLogoNotIncluded: "Logotipo HD Personalizado no PDF",

    featUnlimitedItems: "Orçamentos e Itens Ilimitados",
    featWorkersMonthly: "Até 3 Colaboradores no Controle de Ponto",
    featVoiceTranslatorMonthly: "Tradutor de Voz & Chat Ao Vivo Ilimitado",
    featClientRequestsMonthly: "Responda a 2 Pedidos de Clientes da Plataforma / mês",
    featUnlimitedExpenses: "Despesas e Serviços Ilimitados",
    featUnlimitedPdf: "Downloads de PDF Ilimitados",
    featCloudBackup: "Sincronização na Nuvem em Tempo Real",
    featProfitReports: "Relatórios Financeiros e de Lucro",
    featHdLogo: "Logotipo HD no Orçamento e PDF",
    featPrioritySupport: "Suporte Prioritário",
    featAnnualDiscountNotIncluded: "Desconto Especial Anual (25% Economia)",

    featWorkersAnnual: "Até 15 Colaboradores no Controle de Ponto",
    featVoiceTranslatorAnnual: "Tradutor de Voz & Chat Ao Vivo Ilimitado",
    featClientRequestsAnnual: "Responda a Pedidos de Clientes ILIMITADOS da Plataforma",
    featPrioritySupportVip: "Suporte VIP Prioritário",
    featAnnualSavingsText: "Economia de 25% em relação ao mensal"
  },

  'en-US': {
    title: "Plans & Subscriptions",
    subtitle: "Transform your management with ÁTRIOS Premium. Choose the perfect plan for your business.",
    filterAll: "All",
    planFree: "Free",
    planMonthly: "Monthly",
    planAnnual: "Annual",
    periodMonth: "/month",
    periodYear: "/year",
    savingsAnnual: "From €118.80 for €89.90",
    bestValue: "Most Popular • Best Value",
    startNow: "Get Started",
    currentPlan: "Current Plan",
    couponPlaceholder: "Discount Coupon Code",
    couponApply: "Apply",
    couponApplied: "Coupon Applied",
    couponInvalid: "Invalid or expired coupon",

    featItemsLimit: "3 Items per Estimate",
    featWorkersFree: "1 Worker in Time Tracking",
    featVoiceTranslatorFree: "AI Voice Translator: Up to 5 Attended Clients",
    featExpenseLimit: "3 Expense Records",
    featPdfLimit: "3 PDF Downloads",
    featServiceLimit: "3 Included Services",
    featClientRequestsNotIncluded: "Respond to Client Quote Requests",
    featUnlimitedItemsNotIncluded: "Unlimited Estimates & Items",
    featProfitReportsNotIncluded: "Profit Reports & Financial Charts",
    featUnlimitedPdfNotIncluded: "Unlimited PDF Exports",
    featCloudBackupNotIncluded: "Real-Time Cloud Synchronization",
    featHdLogoNotIncluded: "Custom HD Logo on PDFs",

    featUnlimitedItems: "Unlimited Estimates & Items",
    featWorkersMonthly: "Up to 3 Workers in Time Tracking",
    featVoiceTranslatorMonthly: "Unlimited AI Voice Translator & Live Chat",
    featClientRequestsMonthly: "Respond to 2 Platform Client Requests / month",
    featUnlimitedExpenses: "Unlimited Expenses & Services",
    featUnlimitedPdf: "Unlimited PDF Downloads",
    featCloudBackup: "Real-Time Cloud Synchronization",
    featProfitReports: "Financial & Profit Reports",
    featHdLogo: "HD Logo on Estimates & PDFs",
    featPrioritySupport: "Priority Support",
    featAnnualDiscountNotIncluded: "Special Annual Discount (25% Savings)",

    featWorkersAnnual: "Up to 15 Workers in Time Tracking",
    featVoiceTranslatorAnnual: "Unlimited AI Voice Translator & Live Chat",
    featClientRequestsAnnual: "Respond to UNLIMITED Platform Client Requests",
    featPrioritySupportVip: "VIP Priority Support",
    featAnnualSavingsText: "25% savings compared to monthly"
  },

  'es-ES': {
    title: "Planes y Suscripciones",
    subtitle: "Transforme su gestión con ÁTRIOS Premium. Elija el plan ideal para su empresa.",
    filterAll: "Todos",
    planFree: "Gratis",
    planMonthly: "Mensual",
    planAnnual: "Anual",
    periodMonth: "/mes",
    periodYear: "/año",
    savingsAnnual: "De 118,80€ por 89,90€",
    bestValue: "Más Popular • Mejor Valor",
    startNow: "Comenzar Ahora",
    currentPlan: "Plan Actual",
    couponPlaceholder: "Código de Cupón de Descuento",
    couponApply: "Aplicar",
    couponApplied: "Cupón Aplicado",
    couponInvalid: "Cupón inválido o caducado",

    featItemsLimit: "3 Artículos por Presupuesto",
    featWorkersFree: "1 Trabajador en Control Horario",
    featVoiceTranslatorFree: "Traductor de Voz: Hasta 5 Clientes Atendidos",
    featExpenseLimit: "3 Registros de Gastos",
    featPdfLimit: "3 Descargas de PDF",
    featServiceLimit: "3 Servicios Incluidos",
    featClientRequestsNotIncluded: "Responder a Solicitudes de Clientes",
    featUnlimitedItemsNotIncluded: "Presupuestos y Artículos Ilimitados",
    featProfitReportsNotIncluded: "Informes de Beneficios y Gráficos",
    featUnlimitedPdfNotIncluded: "Exportación de PDFs Ilimitada",
    featCloudBackupNotIncluded: "Sincronización en la Nube en Tiempo Real",
    featHdLogoNotIncluded: "Logotipo HD Personalizado en PDF",

    featUnlimitedItems: "Presupuestos y Artículos Ilimitados",
    featWorkersMonthly: "Hasta 3 Trabajadores en Control Horario",
    featVoiceTranslatorMonthly: "Traductor de Voz y Chat en Vivo Ilimitado",
    featClientRequestsMonthly: "Responda a 2 Solicitudes de Clientes / mes",
    featUnlimitedExpenses: "Gastos y Serviços Ilimitados",
    featUnlimitedPdf: "Descargas de PDF Ilimitadas",
    featCloudBackup: "Sincronización en la Nube en Tiempo Real",
    featProfitReports: "Informes Financieros y de Rentabilidad",
    featHdLogo: "Logotipo HD en Presupuesto y PDF",
    featPrioritySupport: "Soporte Prioritario",
    featAnnualDiscountNotIncluded: "Descuento Especial Anual (25% Ahorro)",

    featWorkersAnnual: "Hasta 15 Trabajadores en Control Horario",
    featVoiceTranslatorAnnual: "Traductor de Voz y Chat en Vivo Ilimitado",
    featClientRequestsAnnual: "Responda a Solicitudes de Clientes ILIMITADAS",
    featPrioritySupportVip: "Soporte VIP Prioritario",
    featAnnualSavingsText: "Ahorro del 25% respecto al mensual"
  },

  'fr-FR': {
    title: "Forfaits & Abonnements",
    subtitle: "Transformez votre gestion avec ÁTRIOS Premium. Choisissez le forfait idéal pour votre entreprise.",
    filterAll: "Tous",
    planFree: "Gratuit",
    planMonthly: "Mensuel",
    planAnnual: "Annuel",
    periodMonth: "/mois",
    periodYear: "/an",
    savingsAnnual: "De 118,80€ pour 89,90€",
    bestValue: "Plus Populaire • Meilleur Rapport Qualité/Prix",
    startNow: "Commencer Maintenant",
    currentPlan: "Forfait Actuel",
    couponPlaceholder: "Code Promo / Coupon de Réduction",
    couponApply: "Appliquer",
    couponApplied: "Coupon Appliqué",
    couponInvalid: "Coupon invalide ou expiré",

    featItemsLimit: "3 Articles par Devis",
    featWorkersFree: "1 Salarié dans le Suivi des Heures",
    featVoiceTranslatorFree: "Traducteur Vocal : Jusqu'à 5 Clients Traités",
    featExpenseLimit: "3 Enregistrements de Dépenses",
    featPdfLimit: "3 Téléchargements de PDF",
    featServiceLimit: "3 Services Inclus",
    featClientRequestsNotIncluded: "Répondre aux Demandes de Devis Clients",
    featUnlimitedItemsNotIncluded: "Devis & Articles Illimités",
    featProfitReportsNotIncluded: "Rapports de Rentabilité & Graphiques",
    featUnlimitedPdfNotIncluded: "Exportation PDF Illimitée",
    featCloudBackupNotIncluded: "Synchronisation Cloud en Temps Réel",
    featHdLogoNotIncluded: "Logo HD Personnalisé sur le PDF",

    featUnlimitedItems: "Devis & Articles Illimités",
    featWorkersMonthly: "Jusqu'à 3 Salariés dans le Suivi des Heures",
    featVoiceTranslatorMonthly: "Traducteur Vocal & Chat en Direct Illimités",
    featClientRequestsMonthly: "Répondez à 2 Demandes Clients de la Plateforme / mois",
    featUnlimitedExpenses: "Dépenses & Services Illimités",
    featUnlimitedPdf: "Téléchargements de PDF Illimités",
    featCloudBackup: "Synchronisation Cloud en Temps Réel",
    featProfitReports: "Rapports Financiers & Bénéfices",
    featHdLogo: "Logo HD sur Devis & PDF",
    featPrioritySupport: "Support Prioritaire",
    featAnnualDiscountNotIncluded: "Remise Annuelle Spéciale (25% d'Économie)",

    featWorkersAnnual: "Jusqu'à 15 Salariés dans le Suivi des Heures",
    featVoiceTranslatorAnnual: "Traducteur Vocal & Chat en Direct Illimités",
    featClientRequestsAnnual: "Répondez à des Demandes Clients ILLIMITÉES",
    featPrioritySupportVip: "Support VIP Prioritaire",
    featAnnualSavingsText: "25% d'économie par rapport au mensuel"
  },

  'it-IT': {
    title: "Piani & Abbonamenti",
    subtitle: "Trasforma la tua gestione con ÁTRIOS Premium. Scegli il piano ideale per la tua azienda.",
    filterAll: "Tutti",
    planFree: "Gratis",
    planMonthly: "Mensile",
    planAnnual: "Annuale",
    periodMonth: "/mese",
    periodYear: "/anno",
    savingsAnnual: "Da 118,80€ a 89,90€",
    bestValue: "Più Popolare • Miglior Valore",
    startNow: "Inizia Ora",
    currentPlan: "Piano Attuale",
    couponPlaceholder: "Codice Coupon Sconto",
    couponApply: "Applica",
    couponApplied: "Coupon Applicato",
    couponInvalid: "Coupon non valido o scaduto",

    featItemsLimit: "3 Voci per Preventivo",
    featWorkersFree: "1 Dipendente nel Controllo Presenze",
    featVoiceTranslatorFree: "Traduttore Vocale: Fino a 5 Clienti Serviti",
    featExpenseLimit: "3 Registrazioni Spese",
    featPdfLimit: "3 Download PDF",
    featServiceLimit: "3 Servizi Inclusi",
    featClientRequestsNotIncluded: "Rispondere alle Richieste di Preventivo Clienti",
    featUnlimitedItemsNotIncluded: "Preventivi & Voci Illimitati",
    featProfitReportsNotIncluded: "Report di Profitto & Grafici Finanziari",
    featUnlimitedPdfNotIncluded: "Esportazione PDF Illimitata",
    featCloudBackupNotIncluded: "Sincronizzazione Cloud in Tempo Reale",
    featHdLogoNotIncluded: "Logo HD Personalizzato nel PDF",

    featUnlimitedItems: "Preventivi & Voci Illimitati",
    featWorkersMonthly: "Fino a 3 Dipendenti nel Controllo Presenze",
    featVoiceTranslatorMonthly: "Traduttore Vocale e Chat dal Vivo Illimitati",
    featClientRequestsMonthly: "Rispondi a 2 Richieste Clienti della Piattaforma / mese",
    featUnlimitedExpenses: "Spese & Servizi Illimitati",
    featUnlimitedPdf: "Download PDF Illimitati",
    featCloudBackup: "Sincronizzazione Cloud in Tempo Reale",
    featProfitReports: "Report Finanziari & di Profitto",
    featHdLogo: "Logo HD su Preventivo e PDF",
    featPrioritySupport: "Supporto Prioritario",
    featAnnualDiscountNotIncluded: "Sconto Speciale Annuale (25% di Risparmio)",

    featWorkersAnnual: "Fino a 15 Dipendenti nel Controllo Presenze",
    featVoiceTranslatorAnnual: "Traduttore Vocale e Chat dal Vivo Illimitati",
    featClientRequestsAnnual: "Rispondi a Richieste Clienti ILLIMITATE",
    featPrioritySupportVip: "Supporto VIP Prioritario",
    featAnnualSavingsText: "Risparmio del 25% rispetto al mensile"
  },

  'ru-RU': {
    title: "Тарифы и подписки",
    subtitle: "Оптимизируйте управление бизнесом с ÁTRIOS Premium. Выберите подходящий тариф для вашей компании.",
    filterAll: "Все",
    planFree: "Бесплатный",
    planMonthly: "Месячный",
    planAnnual: "Годовой",
    periodMonth: "/месяц",
    periodYear: "/год",
    savingsAnnual: "Скидка 25% (89,90€ вместо 118,80€)",
    bestValue: "Самый популярный • Лучшая выгода",
    startNow: "Начать сейчас",
    currentPlan: "Текущий план",
    couponPlaceholder: "Промокод на скидку",
    couponApply: "Применить",
    couponApplied: "Купон применен",
    couponInvalid: "Неверный или просроченный купон",

    featItemsLimit: "3 позиции в смете",
    featWorkersFree: "1 сотрудник в учете времени",
    featVoiceTranslatorFree: "Голосовой переводчик: до 5 обслуженных клиентов",
    featExpenseLimit: "3 записи расходов",
    featPdfLimit: "3 загрузки PDF",
    featServiceLimit: "3 включенные услуги",
    featClientRequestsNotIncluded: "Ответы на заявки клиентов платформы",
    featUnlimitedItemsNotIncluded: "Неограниченные сметы и позиции",
    featProfitReportsNotIncluded: "Финансовые отчеты и графики прибыли",
    featUnlimitedPdfNotIncluded: "Неограниченный экспорт в PDF",
    featCloudBackupNotIncluded: "Синхронизация в облаке в реальном времени",
    featHdLogoNotIncluded: "HD логотип компании в PDF",

    featUnlimitedItems: "Неограниченные сметы и позиции",
    featWorkersMonthly: "До 3 сотрудников в учете времени",
    featVoiceTranslatorMonthly: "Безлимитный голосовой переводчик и онлайн-чат",
    featClientRequestsMonthly: "Ответы на 2 заявки клиентов / месяц",
    featUnlimitedExpenses: "Неограниченные расходы и услуги",
    featUnlimitedPdf: "Неограниченная загрузка PDF",
    featCloudBackup: "Облачная синхронизация в реальном времени",
    featProfitReports: "Финансовые отчеты и расчет прибыли",
    featHdLogo: "Логотип в HD на сметах и PDF",
    featPrioritySupport: "Приоритетная поддержка",
    featAnnualDiscountNotIncluded: "Специальная годовая скидка (25% экономии)",

    featWorkersAnnual: "До 15 сотрудников в учете времени",
    featVoiceTranslatorAnnual: "Безлимитный голосовой переводчик и онлайн-чат",
    featClientRequestsAnnual: "НЕОГРАНИЧЕННЫЕ ответы на заявки клиентов",
    featPrioritySupportVip: "VIP приоритетная поддержка",
    featAnnualSavingsText: "Экономия 25% по сравнению с помесячной оплатой"
  },

  'hi-IN': {
    title: "योजनाएं और सदस्यता",
    subtitle: "ÁTRIOS Premium के साथ अपने प्रबंधन को बेहतर बनाएं। अपने व्यवसाय के लिए सही योजना चुनें।",
    filterAll: "सभी",
    planFree: "निःशुल्क",
    planMonthly: "मासिक",
    planAnnual: "वार्षिक",
    periodMonth: "/माह",
    periodYear: "/वर्ष",
    savingsAnnual: "118.80€ के बजाय केवल 89.90€",
    bestValue: "सर्वाधिक लोकप्रिय • सर्वोत्तम मूल्य",
    startNow: "अभी शुरू करें",
    currentPlan: "वर्तमान योजना",
    couponPlaceholder: "डिस्काउंट कूपन कोड",
    couponApply: "लागू करें",
    couponApplied: "कूपन लागू हुआ",
    couponInvalid: "अमान्य या समाप्त कूपन",

    featItemsLimit: "प्रति कोटेशन 3 आइटम",
    featWorkersFree: "टाइम ट्रैकिंग में 1 कर्मचारी",
    featVoiceTranslatorFree: "वॉयस ट्रांसलेटर: 5 सेवित ग्राहकों तक",
    featExpenseLimit: "3 व्यय रिकॉर्ड",
    featPdfLimit: "3 पीडीएफ डाउनलोड",
    featServiceLimit: "3 शामिल सेवाएं",
    featClientRequestsNotIncluded: "ग्राहक कोटेशन अनुरोधों का उत्तर दें",
    featUnlimitedItemsNotIncluded: "असीमित कोटेशन और आइटम",
    featProfitReportsNotIncluded: "लाभ रिपोर्ट और वित्तीय चार्ट",
    featUnlimitedPdfNotIncluded: "असीमित पीडीएफ निर्यात",
    featCloudBackupNotIncluded: "रियल-टाइम क्लाउड सिंक",
    featHdLogoNotIncluded: "पीडीएफ पर कस्टम एचडी लोगो",

    featUnlimitedItems: "असीमित कोटेशन और आइटम",
    featWorkersMonthly: "टाइम ट्रैकिंग में 3 कर्मचारियों तक",
    featVoiceTranslatorMonthly: "असीमित वॉयस ट्रांसलेटर और लाइव चैट",
    featClientRequestsMonthly: "प्रति माह 2 ग्राहक अनुरोधों का उत्तर दें",
    featUnlimitedExpenses: "असीमित व्यय और सेवाएं",
    featUnlimitedPdf: "असीमित पीडीएफ डाउनलोड",
    featCloudBackup: "रियल-टाइम क्लाउड सिंक",
    featProfitReports: "वित्तीय और लाभ रिपोर्ट",
    featHdLogo: "कोटेशन और पीडीएफ पर एचडी लोगो",
    featPrioritySupport: "प्राथमिकता सहायता",
    featAnnualDiscountNotIncluded: "विशेष वार्षिक छूट (25% बचत)",

    featWorkersAnnual: "टाइम ट्रैकिंग में 15 कर्मचारियों तक",
    featVoiceTranslatorAnnual: "असीमित वॉयस ट्रांसलेटर और लाइव चैट",
    featClientRequestsAnnual: "असीमित ग्राहक अनुरोधों का उत्तर दें",
    featPrioritySupportVip: "वीआईपी प्राथमिकता सहायता",
    featAnnualSavingsText: "मासिक की तुलना में 25% की बचत"
  },

  'bn-BD': {
    title: "প্ল্যান ও সাবস্ক্রিপশন",
    subtitle: "ÁTRIOS Premium দিয়ে আপনার ব্যবসায়িক ব্যবস্থাপনা রূপান্তর করুন। আপনার ব্যবসার জন্য সেরা প্ল্যানটি বেছে নিন।",
    filterAll: "সমস্ত",
    planFree: "বিনামূল্যে",
    planMonthly: "মাসিক",
    planAnnual: "বার্ষিক",
    periodMonth: "/মাস",
    periodYear: "/বছর",
    savingsAnnual: "১১৮.৮০€ এর পরিবর্তে মাত্র ৮৯.৯০€",
    bestValue: "সর্বাধিক জনপ্রিয় • সেরা মূল্য",
    startNow: "এখনই শুরু করুন",
    currentPlan: "বর্তমান প্ল্যান",
    couponPlaceholder: "ডিসকাউন্ট কুপন কোড",
    couponApply: "প্রয়োগ করুন",
    couponApplied: "কুপন প্রয়োগ করা হয়েছে",
    couponInvalid: "মেয়াদোত্তীর্ণ বা ভুল কুপন",

    featItemsLimit: "প্রতি কোটেশনে ৩টি আইটেম",
    featWorkersFree: "টাইম ট্র্যাকিংয়ে ১ জন কর্মী",
    featVoiceTranslatorFree: "ভয়েস অনুবাদক: সর্বোচ্চ ৫ জন গ্রাহক সেবা",
    featExpenseLimit: "৩টি খরচ এন্ট্রি",
    featPdfLimit: "৩টি পিডিএফ ডাউনলোড",
    featServiceLimit: "৩টি অন্তর্ভুক্ত সেবা",
    featClientRequestsNotIncluded: "গ্রাহকদের কোটেশন অনুরোধে সাড়া দিন",
    featUnlimitedItemsNotIncluded: "আনলিমিটেড কোটেশন ও আইটেম",
    featProfitReportsNotIncluded: "লাভ রিপোর্ট ও আর্থিক গ্রাফ",
    featUnlimitedPdfNotIncluded: "আনলিমিটেড পিডিএফ এক্সপোর্ট",
    featCloudBackupNotIncluded: "রিয়েল-টাইম ক্লাউড সিঙ্ক",
    featHdLogoNotIncluded: "পিডিএফ-এ কাস্টম এইচডি লোগো",

    featUnlimitedItems: "আনলিমিটেড কোটেশন ও আইটেম",
    featWorkersMonthly: "টাইম ট্র্যাকিংয়ে ৩ জন কর্মী পর্যন্ত",
    featVoiceTranslatorMonthly: "আনলিমিটেড ভয়েস অনুবাদক ও লাইভ চ্যাট",
    featClientRequestsMonthly: "মাসে ২টি গ্রাহক অনুরোধের উত্তর দিন",
    featUnlimitedExpenses: "আনলিমিটেড খরচ ও সেবা",
    featUnlimitedPdf: "আনলিমিটেড পিডিএফ ডাউনলোড",
    featCloudBackup: "রিয়েল-টাইম ক্লাউড সিঙ্ক",
    featProfitReports: "আর্থিক ও মুনাফা রিপোর্ট",
    featHdLogo: "কোটেশন ও পিডিএফ-এ এইচডি লোগো",
    featPrioritySupport: "অগ্রাধিকার সহায়তা",
    featAnnualDiscountNotIncluded: "বিশেষ বার্ষিক ছাড় (২৫% সাশ্রয়)",

    featWorkersAnnual: "টাইম ট্র্যাকিংয়ে ১৫ জন কর্মী পর্যন্ত",
    featVoiceTranslatorAnnual: "আনলিমিটেড ভয়েস অনুবাদক ও লাইভ চ্যাট",
    featClientRequestsAnnual: "প্ল্যাটফর্মের আনলিমিটেড গ্রাহক অনুরোধে সাড়া দিন",
    featPrioritySupportVip: "ভিআইপি অগ্রাধিকার সহায়তা",
    featAnnualSavingsText: "মাসিকের তুলনায় ২৫% সাশ্রয়"
  }
};
