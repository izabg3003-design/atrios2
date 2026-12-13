import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Budget,
  BudgetStatus,
  ClientServiceRequest,
  Company,
  CURRENCIES,
  CurrencyCode,
  CustomOrderRequest,
  StoreOrder,
  Worker,
  WorkTimeLog
} from '../types';
import { Locale, translations } from '../translations';
import { getPdfColors, getTranslatedBudgetStatus, normalizeForPdf, translateSingleText } from './pdfExportService';
import {
  drawPdfText,
  getComplexScriptAutoTableHooks,
  registerUnicodePdfFonts,
  transliterateRemainingLatin
} from './pdfUnicodeHelper';
import {
  getStoredBudgets,
  getStoredClientRequests,
  getStoredCustomOrders,
  getStoredStoreOrders,
  getWorkers,
  getWorkTimeLogs
} from './storage';

export type MonthlyBackupPeriodMode = 'month' | 'all';

export interface MonthlyBackupOptions {
  company: Company;
  budgets?: Budget[];
  locale: Locale;
  currencyCode: CurrencyCode;
  periodMode: MonthlyBackupPeriodMode;
  year: number; // e.g. 2026
  month: number; // 0-11
  clientFilter?: string; // 'ALL' or normalized clientName / budgetId
  activeQrCode?: string;
  autoTranslateContent?: boolean;
}

export interface MonthlyBackupPreviewStats {
  matchedBudgetsCount: number;
  clientsCount: number;
  totalQuotedWithIva: number;
  totalQuotedWithoutIva: number;
  totalReceivedInPeriod: number;
  totalExpensesInPeriod: number;
  totalPendingReceivable: number;
  purchasedSuppliesCount: number;
  totalSuppliesCount: number;
  storeOrdersCount: number;
  customOrdersCount: number;
  workHoursTotal: number;
}

interface BackupStrings {
  cardTitle: string;
  cardBadge: string;
  cardDesc: string;
  periodModeMonth: string;
  periodModeAll: string;
  selectMonthLabel: string;
  clientFilterLabel: string;
  allClientsOption: string;
  generateBtn: string;
  generatingBtn: string;
  noDataNote: string;
  pdfTitle: string;
  pdfSubtitle: string;
  periodLabel: string;
  allHistoryLabel: string;
  emittedAtLabel: string;
  currencyLabel: string;
  scopeLabel: string;
  generalSectionTitle: string;
  kpiClientsOrders: string;
  kpiQuotedTotal: string;
  kpiReceived: string;
  kpiPendingReceivable: string;
  kpiExpenses: string;
  kpiNetResult: string;
  clientsSummaryTableTitle: string;
  colClientWork: string;
  colStatus: string;
  colOrderVal: string;
  colReceived: string;
  colReceivable: string;
  colExpenses: string;
  colPurchases: string;
  colBalance: string;
  storeOrdersTitle: string;
  customOrdersTitle: string;
  workLogsTitle: string;
  clientRequestsTitle: string;
  individualSectionTitle: string;
  clientDossierPrefix: string;
  workSiteLabel: string;
  paymentMethodLabel: string;
  observationsLabel: string;
  servicesItemsTitle: string;
  paymentsReceivedTitle: string;
  expensesMadeTitle: string;
  suppliesPurchasedTitle: string;
  noItemsMsg: string;
  noPaymentsMsg: string;
  noExpensesMsg: string;
  noSuppliesMsg: string;
  colDate: string;
  colDesc: string;
  colQty: string;
  colUnit: string;
  colUnitPrice: string;
  colTotal: string;
  colNotes: string;
  colProof: string;
  colState: string;
  colWorker: string;
  colHours: string;
  colLocation: string;
  purchasedLabel: string;
  pendingLabel: string;
  yesLabel: string;
  noLabel: string;
  approvedCountLabel: string;
  pendingCountLabel: string;
  rejectedCountLabel: string;
  withoutIvaLabel: string;
  withIvaLabel: string;
  footerBrand: string;
  pdfLanguageLabel: string;
  autoTranslateLabel: string;
  exportSuccessPrefix: string;
  exportErrorText: string;
  filePrefix: string;
  fileHistoryTag: string;
}

export function getMonthlyBackupStrings(locale: Locale): BackupStrings {
  const code = locale || 'pt-PT';
  const short = code.split('-')[0].toLowerCase();

  if (code === 'pt-BR') {
    return {
      cardTitle: 'Backup Mensal em PDF (Geral e por Cliente)',
      cardBadge: 'Exclusivo Teste',
      cardDesc: 'Gere um dossiê completo em PDF com resumo financeiro geral, pedidos, valores recebidos, gastos e compras individuais por cliente.',
      periodModeMonth: 'Mês Selecionado',
      periodModeAll: 'Histórico Completo',
      selectMonthLabel: 'Mês de Referência',
      clientFilterLabel: 'Filtro de Cliente',
      allClientsOption: 'Todos os Clientes (Geral + Individual)',
      generateBtn: 'Exportar Backup PDF',
      generatingBtn: 'Gerando Backup PDF...',
      noDataNote: 'Sem registros de clientes ou movimentações neste período (será gerado relatório com resumo zerado).',
      pdfTitle: 'BACKUP MENSAL DE GESTÃO',
      pdfSubtitle: 'Resumo Geral e Individual por Cliente',
      periodLabel: 'Período',
      allHistoryLabel: 'Histórico Completo',
      emittedAtLabel: 'Emitido em',
      currencyLabel: 'Moeda',
      scopeLabel: 'Abrangência',
      generalSectionTitle: '1. RESUMO GERAL DO PERÍODO',
      kpiClientsOrders: 'Clientes / Pedidos',
      kpiQuotedTotal: 'Total Orçado / Pedidos',
      kpiReceived: 'Valores Recebidos',
      kpiPendingReceivable: 'Saldo a Receber',
      kpiExpenses: 'Gastos / Despesas',
      kpiNetResult: 'Saldo Líquido Estimado',
      clientsSummaryTableTitle: 'Mapa Consolidado por Cliente / Obra',
      colClientWork: 'Cliente / Obra',
      colStatus: 'Status',
      colOrderVal: 'Valor Pedido',
      colReceived: 'Recebido',
      colReceivable: 'A Receber',
      colExpenses: 'Gastos',
      colPurchases: 'Compras',
      colBalance: 'Saldo Líq.',
      storeOrdersTitle: 'Compras na Loja Átrios no Período',
      customOrdersTitle: 'Pedidos Personalizados no Período',
      workLogsTitle: 'Registro de Horas / Equipe no Período',
      clientRequestsTitle: 'Obras e Pedidos Atribuídos',
      individualSectionTitle: '2. DETALHAMENTO INDIVIDUAL POR CLIENTE',
      clientDossierPrefix: 'CLIENTE / OBRA',
      workSiteLabel: 'Local da Obra',
      paymentMethodLabel: 'Pagamento',
      observationsLabel: 'Observações',
      servicesItemsTitle: 'Itens do Pedido / Serviços',
      paymentsReceivedTitle: 'Valores Recebidos (Pagamentos)',
      expensesMadeTitle: 'Gastos e Despesas Lançadas',
      suppliesPurchasedTitle: 'O que foi Comprado / Materiais',
      noItemsMsg: 'Sem itens detalhados neste pedido.',
      noPaymentsMsg: 'Nenhum pagamento registrado neste período.',
      noExpensesMsg: 'Nenhum gasto registrado neste período.',
      noSuppliesMsg: 'Nenhum material ou compra registrada.',
      colDate: 'Data',
      colDesc: 'Descrição',
      colQty: 'Qtd.',
      colUnit: 'Unid.',
      colUnitPrice: 'Preço Un.',
      colTotal: 'Total',
      colNotes: 'Notas',
      colProof: 'Comprov.',
      colState: 'Status',
      colWorker: 'Colaborador',
      colHours: 'Horas',
      colLocation: 'Local',
      purchasedLabel: 'Comprado',
      pendingLabel: 'Pendente',
      yesLabel: 'Sim',
      noLabel: 'Não',
      approvedCountLabel: 'Aprov.',
      pendingCountLabel: 'Pend.',
      rejectedCountLabel: 'Rej.',
      withoutIvaLabel: 's/ Imposto',
      withIvaLabel: 'c/ Imposto',
      footerBrand: 'Backup Mensal Átrios | Documento Confidencial de Gestão',
      pdfLanguageLabel: 'Idioma do PDF',
      autoTranslateLabel: 'Traduzir textos e descrições para o idioma do PDF',
      exportSuccessPrefix: 'Backup PDF gerado:',
      exportErrorText: 'Erro ao gerar o Backup Mensal em PDF. Tente novamente.',
      filePrefix: 'Atrios_Backup_Mensal',
      fileHistoryTag: 'HISTORICO_COMPLETO'
    };
  }

  if (short === 'pt') {
    return {
      cardTitle: 'Backup Mensal em PDF (Geral e por Cliente)',
      cardBadge: 'Exclusivo Teste',
      cardDesc: 'Gere um dossiê completo em PDF com resumo financeiro geral, pedidos, valores recebidos, gastos e compras individuais por cliente.',
      periodModeMonth: 'Mês Selecionado',
      periodModeAll: 'Histórico Completo',
      selectMonthLabel: 'Mês de Referência',
      clientFilterLabel: 'Filtro de Cliente',
      allClientsOption: 'Todos os Clientes (Geral + Individual)',
      generateBtn: 'Exportar Backup PDF',
      generatingBtn: 'A gerar Backup PDF...',
      noDataNote: 'Sem registos de clientes ou movimentações neste período (será gerado relatório com resumo zerado).',
      pdfTitle: 'BACKUP MENSAL DE GESTÃO',
      pdfSubtitle: 'Resumo Geral e Individual por Cliente',
      periodLabel: 'Período',
      allHistoryLabel: 'Histórico Completo',
      emittedAtLabel: 'Emitido em',
      currencyLabel: 'Moeda',
      scopeLabel: 'Abrangência',
      generalSectionTitle: '1. RESUMO GERAL DO PERÍODO',
      kpiClientsOrders: 'Clientes / Pedidos',
      kpiQuotedTotal: 'Total Orçado / Pedidos',
      kpiReceived: 'Valores Recebidos',
      kpiPendingReceivable: 'Saldo a Receber',
      kpiExpenses: 'Gastos / Despesas',
      kpiNetResult: 'Saldo Líquido Estimado',
      clientsSummaryTableTitle: 'Mapa Consolidado por Cliente / Obra',
      colClientWork: 'Cliente / Obra',
      colStatus: 'Estado',
      colOrderVal: 'Valor Pedido',
      colReceived: 'Recebido',
      colReceivable: 'A Receber',
      colExpenses: 'Gastos',
      colPurchases: 'Compras',
      colBalance: 'Saldo Líq.',
      storeOrdersTitle: 'Compras na Loja Átrios no Período',
      customOrdersTitle: 'Pedidos Personalizados no Período',
      workLogsTitle: 'Registo de Horas / Equipa no Período',
      clientRequestsTitle: 'Obras e Pedidos Atribuídos',
      individualSectionTitle: '2. DETALHAMENTO INDIVIDUAL POR CLIENTE',
      clientDossierPrefix: 'CLIENTE / OBRA',
      workSiteLabel: 'Local da Obra',
      paymentMethodLabel: 'Pagamento',
      observationsLabel: 'Observações',
      servicesItemsTitle: 'Itens do Pedido / Serviços',
      paymentsReceivedTitle: 'Valores Recebidos (Pagamentos)',
      expensesMadeTitle: 'Gastos e Despesas Lançadas',
      suppliesPurchasedTitle: 'O que foi Comprado / Materiais',
      noItemsMsg: 'Sem itens detalhados neste pedido.',
      noPaymentsMsg: 'Nenhum pagamento registado neste período.',
      noExpensesMsg: 'Nenhum gasto registado neste período.',
      noSuppliesMsg: 'Nenhum material ou compra registada.',
      colDate: 'Data',
      colDesc: 'Descrição',
      colQty: 'Qtd.',
      colUnit: 'Unid.',
      colUnitPrice: 'Preço Un.',
      colTotal: 'Total',
      colNotes: 'Notas',
      colProof: 'Comprov.',
      colState: 'Estado',
      colWorker: 'Colaborador',
      colHours: 'Horas',
      colLocation: 'Local',
      purchasedLabel: 'Comprado',
      pendingLabel: 'Pendente',
      yesLabel: 'Sim',
      noLabel: 'Não',
      approvedCountLabel: 'Aprov.',
      pendingCountLabel: 'Pend.',
      rejectedCountLabel: 'Rej.',
      withoutIvaLabel: 's/ IVA',
      withIvaLabel: 'c/ IVA',
      footerBrand: 'Backup Mensal Átrios | Documento Confidencial de Gestão',
      pdfLanguageLabel: 'Idioma do PDF',
      autoTranslateLabel: 'Traduzir textos e descrições para o idioma do PDF',
      exportSuccessPrefix: 'Backup PDF gerado:',
      exportErrorText: 'Erro ao gerar o Backup Mensal em PDF. Tente novamente.',
      filePrefix: 'Atrios_Backup_Mensal',
      fileHistoryTag: 'HISTORICO_COMPLETO'
    };
  }

  if (short === 'es') {
    return {
      cardTitle: 'Copia Mensual en PDF (General y por Cliente)',
      cardBadge: 'Exclusivo Test',
      cardDesc: 'Genere un informe completo en PDF con resumen financiero general, pedidos, cobros, gastos y compras por cliente.',
      periodModeMonth: 'Mes Seleccionado',
      periodModeAll: 'Historial Completo',
      selectMonthLabel: 'Mes de Referencia',
      clientFilterLabel: 'Filtro de Cliente',
      allClientsOption: 'Todos los Clientes (General + Individual)',
      generateBtn: 'Exportar Backup PDF',
      generatingBtn: 'Generando Backup PDF...',
      noDataNote: 'Sin movimientos registrados en este período.',
      pdfTitle: 'BACKUP MENSUAL DE GESTIÓN',
      pdfSubtitle: 'Resumen General e Individual por Cliente',
      periodLabel: 'Período',
      allHistoryLabel: 'Historial Completo',
      emittedAtLabel: 'Emitido el',
      currencyLabel: 'Moneda',
      scopeLabel: 'Alcance',
      generalSectionTitle: '1. RESUMEN GENERAL DEL PERÍODO',
      kpiClientsOrders: 'Clientes / Pedidos',
      kpiQuotedTotal: 'Total Presupuestado',
      kpiReceived: 'Valores Recibidos',
      kpiPendingReceivable: 'Saldo por Cobrar',
      kpiExpenses: 'Gastos Registrados',
      kpiNetResult: 'Saldo Neto Estimado',
      clientsSummaryTableTitle: 'Resumen Consolidado por Cliente / Obra',
      colClientWork: 'Cliente / Obra',
      colStatus: 'Estado',
      colOrderVal: 'Valor Pedido',
      colReceived: 'Recibido',
      colReceivable: 'Por Cobrar',
      colExpenses: 'Gastos',
      colPurchases: 'Compras',
      colBalance: 'Saldo Neto',
      storeOrdersTitle: 'Compras en Tienda Átrios',
      customOrdersTitle: 'Pedidos Personalizados',
      workLogsTitle: 'Registro de Horas / Equipo',
      clientRequestsTitle: 'Obras Asignadas',
      individualSectionTitle: '2. DETALLE INDIVIDUAL POR CLIENTE',
      clientDossierPrefix: 'CLIENTE / OBRA',
      workSiteLabel: 'Ubicación',
      paymentMethodLabel: 'Método de Pago',
      observationsLabel: 'Observaciones',
      servicesItemsTitle: 'Ítems y Servicios del Pedido',
      paymentsReceivedTitle: 'Pagos Recibidos',
      expensesMadeTitle: 'Gastos y Costos',
      suppliesPurchasedTitle: 'Compras y Materiales',
      noItemsMsg: 'Sin ítems detallados.',
      noPaymentsMsg: 'Sin pagos registrados en este período.',
      noExpensesMsg: 'Sin gastos registrados en este período.',
      noSuppliesMsg: 'Sin compras o materiales registrados.',
      colDate: 'Fecha',
      colDesc: 'Descripción',
      colQty: 'Cant.',
      colUnit: 'Und.',
      colUnitPrice: 'Precio Und.',
      colTotal: 'Total',
      colNotes: 'Notas',
      colProof: 'Compr.',
      colState: 'Estado',
      colWorker: 'Trabajador',
      colHours: 'Horas',
      colLocation: 'Ubicación',
      purchasedLabel: 'Comprado',
      pendingLabel: 'Pendiente',
      yesLabel: 'Sí',
      noLabel: 'No',
      approvedCountLabel: 'Aprob.',
      pendingCountLabel: 'Pend.',
      rejectedCountLabel: 'Rech.',
      withoutIvaLabel: 'sin IVA',
      withIvaLabel: 'con IVA',
      footerBrand: 'Backup Mensual Átrios | Documento Confidencial',
      pdfLanguageLabel: 'Idioma del PDF',
      autoTranslateLabel: 'Traducir textos y descripciones al idioma del PDF',
      exportSuccessPrefix: 'Backup PDF generado:',
      exportErrorText: 'Error al generar el Backup Mensual en PDF.',
      filePrefix: 'Atrios_Backup_Mensual',
      fileHistoryTag: 'HISTORIAL_COMPLETO'
    };
  }

  if (short === 'fr') {
    return {
      cardTitle: 'Sauvegarde Mensuelle PDF (Général et par Client)',
      cardBadge: 'Exclusif Test',
      cardDesc: 'Exportez un dossier PDF complet avec résumé financier global, commandes, paiements reçus, dépenses et achats par client.',
      periodModeMonth: 'Mois Sélectionné',
      periodModeAll: 'Historique Complet',
      selectMonthLabel: 'Mois de Référence',
      clientFilterLabel: 'Filtre Client',
      allClientsOption: 'Tous les Clients (Général + Individuel)',
      generateBtn: 'Exporter Backup PDF',
      generatingBtn: 'Génération du PDF...',
      noDataNote: 'Aucune activité client trouvée pour cette période.',
      pdfTitle: 'SAUVEGARDE MENSUELLE DE GESTION',
      pdfSubtitle: 'Résumé Général et Dossier par Client',
      periodLabel: 'Période',
      allHistoryLabel: 'Historique Complet',
      emittedAtLabel: 'Émis le',
      currencyLabel: 'Devise',
      scopeLabel: 'Portée',
      generalSectionTitle: '1. RÉSUMÉ GÉNÉRAL DE LA PÉRIODE',
      kpiClientsOrders: 'Clients / Commandes',
      kpiQuotedTotal: 'Total Devis / Commandes',
      kpiReceived: 'Montants Reçus',
      kpiPendingReceivable: 'Reste à Recevoir',
      kpiExpenses: 'Dépenses',
      kpiNetResult: 'Solde Net Estimé',
      clientsSummaryTableTitle: 'Tableau Consolidé par Client / Chantier',
      colClientWork: 'Client / Chantier',
      colStatus: 'Statut',
      colOrderVal: 'Montant',
      colReceived: 'Reçu',
      colReceivable: 'À Recevoir',
      colExpenses: 'Dépenses',
      colPurchases: 'Achats',
      colBalance: 'Solde Net',
      storeOrdersTitle: 'Achats Boutique Átrios',
      customOrdersTitle: 'Commandes Personnalisées',
      workLogsTitle: "Heures d'Équipe Enregistrées",
      clientRequestsTitle: 'Chantiers Assignés',
      individualSectionTitle: '2. DÉTAIL INDIVIDUEL PAR CLIENT',
      clientDossierPrefix: 'CLIENT / CHANTIER',
      workSiteLabel: 'Lieu du Chantier',
      paymentMethodLabel: 'Paiement',
      observationsLabel: 'Observations',
      servicesItemsTitle: 'Prestations et Articles Commandés',
      paymentsReceivedTitle: 'Paiements Reçus',
      expensesMadeTitle: 'Dépenses Enregistrées',
      suppliesPurchasedTitle: 'Matériaux et Achats',
      noItemsMsg: 'Aucun article détaillé.',
      noPaymentsMsg: 'Aucun paiement enregistré sur cette période.',
      noExpensesMsg: 'Aucune dépense enregistrée sur cette période.',
      noSuppliesMsg: 'Aucun matériel ou achat enregistré.',
      colDate: 'Date',
      colDesc: 'Description',
      colQty: 'Qté',
      colUnit: 'Unité',
      colUnitPrice: 'Prix Unit.',
      colTotal: 'Total',
      colNotes: 'Notes',
      colProof: 'Justif.',
      colState: 'Statut',
      colWorker: 'Collaborateur',
      colHours: 'Heures',
      colLocation: 'Lieu',
      purchasedLabel: 'Acheté',
      pendingLabel: 'En attente',
      yesLabel: 'Oui',
      noLabel: 'Non',
      approvedCountLabel: 'Approuvé',
      pendingCountLabel: 'Attente',
      rejectedCountLabel: 'Rejeté',
      withoutIvaLabel: 'HT',
      withIvaLabel: 'TTC',
      footerBrand: 'Sauvegarde Mensuelle Átrios | Document Confidentiel',
      pdfLanguageLabel: 'Langue du PDF',
      autoTranslateLabel: 'Traduire les descriptions et notes dans la langue du PDF',
      exportSuccessPrefix: 'Sauvegarde PDF exportée :',
      exportErrorText: 'Erreur lors de la génération du PDF.',
      filePrefix: 'Atrios_Sauvegarde_Mensuelle',
      fileHistoryTag: 'HISTORIQUE_COMPLET'
    };
  }

  if (short === 'it') {
    return {
      cardTitle: 'Backup Mensile PDF (Generale e per Cliente)',
      cardBadge: 'Esclusivo Test',
      cardDesc: 'Esporta un dossier PDF completo con riepilogo finanziario generale, ordini, incassi, spese e acquisti per singolo cliente.',
      periodModeMonth: 'Mese Selezionato',
      periodModeAll: 'Storico Completo',
      selectMonthLabel: 'Mese di Riferimento',
      clientFilterLabel: 'Filtro Cliente',
      allClientsOption: 'Tutti i Clienti (Generale + Individuale)',
      generateBtn: 'Esporta Backup PDF',
      generatingBtn: 'Generazione PDF...',
      noDataNote: 'Nessuna attività trovata per questo periodo.',
      pdfTitle: 'BACKUP MENSILE DI GESTIONE',
      pdfSubtitle: 'Riepilogo Generale e per Singolo Cliente',
      periodLabel: 'Periodo',
      allHistoryLabel: 'Storico Completo',
      emittedAtLabel: 'Emesso il',
      currencyLabel: 'Valuta',
      scopeLabel: 'Ambito',
      generalSectionTitle: '1. RIEPILOGO GENERALE DEL PERIODO',
      kpiClientsOrders: 'Clienti / Ordini',
      kpiQuotedTotal: 'Totale Preventivato',
      kpiReceived: 'Importi Incassati',
      kpiPendingReceivable: 'Da Incassare',
      kpiExpenses: 'Spese Registrate',
      kpiNetResult: 'Saldo Netto Stimato',
      clientsSummaryTableTitle: 'Riepilogo Consolidato per Cliente / Cantiere',
      colClientWork: 'Cliente / Cantiere',
      colStatus: 'Stato',
      colOrderVal: 'Valore Ordine',
      colReceived: 'Incassato',
      colReceivable: 'Da Incassare',
      colExpenses: 'Spese',
      colPurchases: 'Acquisti',
      colBalance: 'Saldo Netto',
      storeOrdersTitle: 'Acquisti Negozio Átrios',
      customOrdersTitle: 'Ordini Personalizzati',
      workLogsTitle: 'Registro Ore Squadra',
      clientRequestsTitle: 'Lavori Assegnati',
      individualSectionTitle: '2. DETTAGLIO INDIVIDUALE PER CLIENTE',
      clientDossierPrefix: 'CLIENTE / CANTIERE',
      workSiteLabel: 'Luogo Lavoro',
      paymentMethodLabel: 'Pagamento',
      observationsLabel: 'Note',
      servicesItemsTitle: 'Voci e Servizi Ordinati',
      paymentsReceivedTitle: 'Pagamenti Ricevuti',
      expensesMadeTitle: 'Spese Sostenute',
      suppliesPurchasedTitle: 'Materiali e Acquisti',
      noItemsMsg: 'Nessuna voce dettagliata.',
      noPaymentsMsg: 'Nessun pagamento registrato nel periodo.',
      noExpensesMsg: 'Nessuna spesa registrata nel periodo.',
      noSuppliesMsg: 'Nessun materiale o acquisto registrato.',
      colDate: 'Data',
      colDesc: 'Descrizione',
      colQty: 'Q.tà',
      colUnit: 'Unità',
      colUnitPrice: 'Prezzo Unit.',
      colTotal: 'Totale',
      colNotes: 'Note',
      colProof: 'Ricev.',
      colState: 'Stato',
      colWorker: 'Operatore',
      colHours: 'Ore',
      colLocation: 'Luogo',
      purchasedLabel: 'Acquistato',
      pendingLabel: 'In attesa',
      yesLabel: 'Sì',
      noLabel: 'No',
      approvedCountLabel: 'Appr.',
      pendingCountLabel: 'Attesa',
      rejectedCountLabel: 'Rif.',
      withoutIvaLabel: 'IVA escl.',
      withIvaLabel: 'IVA incl.',
      footerBrand: 'Backup Mensile Átrios | Documento Riservato',
      pdfLanguageLabel: 'Lingua del PDF',
      autoTranslateLabel: 'Traduci descrizioni e note nella lingua del PDF',
      exportSuccessPrefix: 'Backup PDF esportato:',
      exportErrorText: 'Errore nella generazione del Backup PDF.',
      filePrefix: 'Atrios_Backup_Mensile',
      fileHistoryTag: 'STORICO_COMPLETO'
    };
  }

  if (short === 'ru') {
    return {
      cardTitle: 'Ежемесячный PDF-бэкап (Общий и по клиентам)',
      cardBadge: 'Тестовый доступ',
      cardDesc: 'Экспортируйте полный PDF-отчет: общие финансовые итоги, заказы, полученные оплаты, расходы и закупки по каждому клиенту.',
      periodModeMonth: 'Выбранный месяц',
      periodModeAll: 'Вся история',
      selectMonthLabel: 'Отчетный месяц',
      clientFilterLabel: 'Фильтр клиента',
      allClientsOption: 'Все клиенты (Общий + Детальный)',
      generateBtn: 'Экспорт PDF-бэкапа',
      generatingBtn: 'Создание PDF...',
      noDataNote: 'Нет данных по клиентам за этот период.',
      pdfTitle: 'Ежемесячный PDF-бэкап',
      pdfSubtitle: 'Общий и по клиентам',
      periodLabel: 'Период',
      allHistoryLabel: 'Вся история',
      emittedAtLabel: 'Дата',
      currencyLabel: 'Валюта',
      scopeLabel: 'Охват',
      generalSectionTitle: '1. ОБЩАЯ СВОДКА ЗА ПЕРИОД',
      kpiClientsOrders: 'Клиенты / Заказы',
      kpiQuotedTotal: 'Сумма заказов',
      kpiReceived: 'Получено',
      kpiPendingReceivable: 'К получению',
      kpiExpenses: 'Расходы',
      kpiNetResult: 'Чистый баланс',
      clientsSummaryTableTitle: 'Сводная таблица по клиентам и объектам',
      colClientWork: 'Клиент / Объект',
      colStatus: 'Статус',
      colOrderVal: 'Сумма',
      colReceived: 'Оплачено',
      colReceivable: 'Долг',
      colExpenses: 'Расходы',
      colPurchases: 'Закупки',
      colBalance: 'Баланс',
      storeOrdersTitle: 'Заказы в магазине Atrios',
      customOrdersTitle: 'Индивидуальные заказы',
      workLogsTitle: 'Учет рабочего времени',
      clientRequestsTitle: 'Назначенные объекты',
      individualSectionTitle: '2. ДЕТАЛИЗАЦИЯ ПО КАЖДОМУ КЛИЕНТУ',
      clientDossierPrefix: 'КЛИЕНТ / ОБЪЕКТ',
      workSiteLabel: 'Адрес объекта',
      paymentMethodLabel: 'Способ оплаты',
      observationsLabel: 'Примечания',
      servicesItemsTitle: 'Услуги и позиции заказа',
      paymentsReceivedTitle: 'Полученные платежи',
      expensesMadeTitle: 'Расходы по объекту',
      suppliesPurchasedTitle: 'Материалы и закупки',
      noItemsMsg: 'Нет позиций.',
      noPaymentsMsg: 'Платежей за период нет.',
      noExpensesMsg: 'Расходов за период нет.',
      noSuppliesMsg: 'Закупок материалов нет.',
      colDate: 'Дата',
      colDesc: 'Описание',
      colQty: 'Кол-во',
      colUnit: 'Ед.',
      colUnitPrice: 'Цена',
      colTotal: 'Итого',
      colNotes: 'Заметки',
      colProof: 'Чек',
      colState: 'Статус',
      colWorker: 'Сотрудник',
      colHours: 'Часы',
      colLocation: 'Место',
      purchasedLabel: 'Куплено',
      pendingLabel: 'Ожидает',
      yesLabel: 'Да',
      noLabel: 'Нет',
      approvedCountLabel: 'Одобр.',
      pendingCountLabel: 'Ожид.',
      rejectedCountLabel: 'Откл.',
      withoutIvaLabel: 'без НДС',
      withIvaLabel: 'с НДС',
      footerBrand: 'Atrios Ежемесячный Бэкап | Конфиденциально',
      pdfLanguageLabel: 'Язык PDF',
      autoTranslateLabel: 'Переводить описания и заметки на язык PDF',
      exportSuccessPrefix: 'PDF-бэкап создан:',
      exportErrorText: 'Ошибка при создании PDF-бэкапа.',
      filePrefix: 'Atrios_Monthly_Backup',
      fileHistoryTag: 'FULL_HISTORY'
    };
  }

  if (short === 'hi') {
    return {
      cardTitle: 'मासिक PDF बैकअप (सामान्य और ग्राहक-वार)',
      cardBadge: 'परीक्षण सुविधा',
      cardDesc: 'सामान्य वित्तीय सारांश, ऑर्डर, प्राप्त भुगतान, खर्च और प्रत्येक ग्राहक की खरीद का पूरा PDF बैकअप निर्यात करें।',
      periodModeMonth: 'चयनित माह',
      periodModeAll: 'पूरा इतिहास',
      selectMonthLabel: 'संदर्भ माह',
      clientFilterLabel: 'ग्राहक फ़िल्टर',
      allClientsOption: 'सभी ग्राहक (सामान्य + व्यक्तिगत)',
      generateBtn: 'PDF बैकअप निर्यात करें',
      generatingBtn: 'PDF तैयार हो रहा है...',
      noDataNote: 'इस अवधि के लिए कोई ग्राहक गतिविधि नहीं मिली।',
      pdfTitle: 'मासिक प्रबंधन बैकअप',
      pdfSubtitle: 'सामान्य सारांश और व्यक्तिगत ग्राहक विवरण',
      periodLabel: 'अवधि',
      allHistoryLabel: 'पूरा इतिहास',
      emittedAtLabel: 'जारी तिथि',
      currencyLabel: 'मुद्रा',
      scopeLabel: 'दायरा',
      generalSectionTitle: '1. अवधि का सामान्य सारांश',
      kpiClientsOrders: 'ग्राहक / ऑर्डर',
      kpiQuotedTotal: 'कुल अनुमानित राशि',
      kpiReceived: 'प्राप्त भुगतान',
      kpiPendingReceivable: 'बकाया राशि',
      kpiExpenses: 'कुल खर्च',
      kpiNetResult: 'अनुमानित शुद्ध शेष',
      clientsSummaryTableTitle: 'ग्राहक / प्रोजेक्ट के अनुसार सारांश',
      colClientWork: 'ग्राहक / प्रोजेक्ट',
      colStatus: 'स्थिति',
      colOrderVal: 'ऑर्डर मूल्य',
      colReceived: 'प्राप्त',
      colReceivable: 'बकाया',
      colExpenses: 'खर्च',
      colPurchases: 'खरीद',
      colBalance: 'शुद्ध शेष',
      storeOrdersTitle: 'Atrios स्टोर खरीद',
      customOrdersTitle: 'कस्टम ऑर्डर',
      workLogsTitle: 'टीम कार्य घंटे लॉग',
      clientRequestsTitle: 'सौंपे गए ग्राहक कार्य',
      individualSectionTitle: '2. ग्राहक-वार व्यक्तिगत विवरण',
      clientDossierPrefix: 'ग्राहक / प्रोजेक्ट',
      workSiteLabel: 'कार्य स्थल',
      paymentMethodLabel: 'भुगतान विधि',
      observationsLabel: 'टिप्पणियाँ',
      servicesItemsTitle: 'ऑर्डर सेवाएं और आइटम',
      paymentsReceivedTitle: 'प्राप्त भुगतान',
      expensesMadeTitle: 'दर्ज किए गए खर्च',
      suppliesPurchasedTitle: 'खरीदी गई सामग्री और सूची',
      noItemsMsg: 'कोई आइटम विवरण नहीं।',
      noPaymentsMsg: 'इस अवधि में कोई भुगतान नहीं।',
      noExpensesMsg: 'इस अवधि में कोई खर्च नहीं।',
      noSuppliesMsg: 'कोई सामग्री या खरीद दर्ज नहीं।',
      colDate: 'तारीख',
      colDesc: 'विवरण',
      colQty: 'मात्रा',
      colUnit: 'इकाई',
      colUnitPrice: 'इकाई मूल्य',
      colTotal: 'कुल',
      colNotes: 'नोट्स',
      colProof: 'रसीद',
      colState: 'स्थिति',
      colWorker: 'कर्मचारी',
      colHours: 'घंटे',
      colLocation: 'स्थान',
      purchasedLabel: 'खरीदा गया',
      pendingLabel: 'लंबित',
      yesLabel: 'हाँ',
      noLabel: 'नहीं',
      approvedCountLabel: 'स्वीकृत',
      pendingCountLabel: 'लंबित',
      rejectedCountLabel: 'अस्वीकृत',
      withoutIvaLabel: 'कर रहित',
      withIvaLabel: 'कर सहित',
      footerBrand: 'Atrios मासिक बैकअप | गोपनीय दस्तावेज',
      pdfLanguageLabel: 'PDF भाषा',
      autoTranslateLabel: 'PDF भाषा में विवरण और नोट्स का अनुवाद करें',
      exportSuccessPrefix: 'PDF बैकअप निर्यात हुआ:',
      exportErrorText: 'मासिक PDF बैकअप बनाने में त्रुटि।',
      filePrefix: 'Atrios_Monthly_Backup',
      fileHistoryTag: 'FULL_HISTORY'
    };
  }

  if (short === 'bn') {
    return {
      cardTitle: 'মাসিক PDF ব্যাকআপ (সাধারণ ও গ্রাহকভিত্তিক)',
      cardBadge: 'পরীক্ষামূলক সুবিধা',
      cardDesc: 'সাধারণ আর্থিক সারসংক্ষেপ, অর্ডার, প্রাপ্ত অর্থ, খরচ এবং প্রতিটি গ্রাহকের ক্রয়ের সম্পূর্ণ PDF ব্যাকআপ রপ্তানি করুন।',
      periodModeMonth: 'নির্বাচিত মাস',
      periodModeAll: 'সম্পূর্ণ ইতিহাস',
      selectMonthLabel: 'নির্ধারিত মাস',
      clientFilterLabel: 'গ্রাহক ফিল্টার',
      allClientsOption: 'সকল গ্রাহক (সাধারণ + ব্যক্তিগত)',
      generateBtn: 'PDF ব্যাকআপ রপ্তানি',
      generatingBtn: 'PDF তৈরি হচ্ছে...',
      noDataNote: 'এই সময়কালের জন্য কোনো গ্রাহক কার্যক্রম পাওয়া যায়নি।',
      pdfTitle: 'মাসিক ব্যবস্থাপনা ব্যাকআপ',
      pdfSubtitle: 'সাধারণ সারসংক্ষেপ এবং ব্যক্তিগত গ্রাহক বিবরণ',
      periodLabel: 'সময়কাল',
      allHistoryLabel: 'সম্পূর্ণ ইতিহাস',
      emittedAtLabel: 'প্রকাশের তারিখ',
      currencyLabel: 'মুদ্রা',
      scopeLabel: 'পরিসর',
      generalSectionTitle: '১. সময়কালের সাধারণ সারসংক্ষেপ',
      kpiClientsOrders: 'গ্রাহক / অর্ডার',
      kpiQuotedTotal: 'মোট অর্ডার মূল্য',
      kpiReceived: 'প্রাপ্ত অর্থ',
      kpiPendingReceivable: 'বকেয়া পাওনা',
      kpiExpenses: 'মোট খরচ',
      kpiNetResult: 'আনুমানিক নিট ব্যালেন্স',
      clientsSummaryTableTitle: 'গ্রাহক ও প্রকল্প অনুযায়ী সারসংক্ষেপ',
      colClientWork: 'গ্রাহক / প্রকল্প',
      colStatus: 'অবস্থা',
      colOrderVal: 'অর্ডার মূল্য',
      colReceived: 'প্রাপ্ত',
      colReceivable: 'পাওনা',
      colExpenses: 'খরচ',
      colPurchases: 'ক্রয়',
      colBalance: 'ব্যালেন্স',
      storeOrdersTitle: 'Atrios স্টোর ক্রয়',
      customOrdersTitle: 'কাস্টম অর্ডার',
      workLogsTitle: 'দলের কাজের সময় লগ',
      clientRequestsTitle: 'নির্ধারিত গ্রাহক কাজ',
      individualSectionTitle: '২. গ্রাহক অনুযায়ী বিস্তারিত বিবরণ',
      clientDossierPrefix: 'গ্রাহক / প্রকল্প',
      workSiteLabel: 'কাজের স্থান',
      paymentMethodLabel: 'পেমেন্ট পদ্ধতি',
      observationsLabel: 'মন্তব্য',
      servicesItemsTitle: 'অর্ডারকৃত সেবা ও আইটেম',
      paymentsReceivedTitle: 'প্রাপ্ত পেমেন্টসমূহ',
      expensesMadeTitle: 'নথিভুক্ত খরচসমূহ',
      suppliesPurchasedTitle: 'ক্রয়কৃত সামগ্রী ও তালিকা',
      noItemsMsg: 'কোনো বিস্তারিত আইটেম নেই।',
      noPaymentsMsg: 'এই সময়ে কোনো পেমেন্ট নেই।',
      noExpensesMsg: 'এই সময়ে কোনো খরচ নেই।',
      noSuppliesMsg: 'কোনো সামগ্রী বা ক্রয় নথিভুক্ত নেই।',
      colDate: 'তারিখ',
      colDesc: 'বিবরণ',
      colQty: 'পরিমাণ',
      colUnit: 'একক',
      colUnitPrice: 'একক মূল্য',
      colTotal: 'মোট',
      colNotes: 'নোট',
      colProof: 'রসিদ',
      colState: 'অবস্থা',
      colWorker: 'কর্মী',
      colHours: 'ঘণ্টা',
      colLocation: 'অবস্থান',
      purchasedLabel: 'কেনা হয়েছে',
      pendingLabel: 'বাকি',
      yesLabel: 'হ্যাঁ',
      noLabel: 'না',
      approvedCountLabel: 'অনুমোদিত',
      pendingCountLabel: 'অপেক্ষমাণ',
      rejectedCountLabel: 'বাতিল',
      withoutIvaLabel: 'ভ্যাট ছাড়া',
      withIvaLabel: 'ভ্যাট সহ',
      footerBrand: 'Atrios মাসিক ব্যাকআপ | গোপনীয় নথি',
      pdfLanguageLabel: 'PDF ভাষা',
      autoTranslateLabel: 'PDF ভাষায় বিবরণ ও নোট অনুবাদ করুন',
      exportSuccessPrefix: 'PDF ব্যাকআপ তৈরি হয়েছে:',
      exportErrorText: 'মাসিক PDF ব্যাকআপ তৈরিতে ত্রুটি হয়েছে।',
      filePrefix: 'Atrios_Monthly_Backup',
      fileHistoryTag: 'FULL_HISTORY'
    };
  }

  if (short === 'de') {
    return {
      cardTitle: 'Monatliches PDF-Backup (Gesamt & pro Kunde)',
      cardBadge: 'Test-Funktion',
      cardDesc: 'Exportieren Sie ein vollständiges monatliches PDF-Dossier mit Finanzübersicht, Aufträgen, Zahlungseingängen, Ausgaben und Einkäufen pro Kunde.',
      periodModeMonth: 'Ausgewählter Monat',
      periodModeAll: 'Gesamter Verlauf',
      selectMonthLabel: 'Referenzmonat',
      clientFilterLabel: 'Kundenfilter',
      allClientsOption: 'Alle Kunden (Gesamt + Einzeln)',
      generateBtn: 'PDF-Backup exportieren',
      generatingBtn: 'PDF-Backup wird erstellt...',
      noDataNote: 'Keine Kundenaktivität in diesem Zeitraum gefunden.',
      pdfTitle: 'MONATLICHES VERWALTUNGS-BACKUP',
      pdfSubtitle: 'Gesamtübersicht & Einzel-Dossier pro Kunde',
      periodLabel: 'Zeitraum',
      allHistoryLabel: 'Gesamter Verlauf',
      emittedAtLabel: 'Erstellt am',
      currencyLabel: 'Währung',
      scopeLabel: 'Umfang',
      generalSectionTitle: '1. ALLGEMEINE ZEITRAUM-ÜBERSICHT',
      kpiClientsOrders: 'Kunden / Aufträge',
      kpiQuotedTotal: 'Angebotssumme gesamt',
      kpiReceived: 'Erhaltene Zahlungen',
      kpiPendingReceivable: 'Offene Forderungen',
      kpiExpenses: 'Ausgaben',
      kpiNetResult: 'Geschätzter Netto-Saldo',
      clientsSummaryTableTitle: 'Konsolidierte Übersicht nach Kunde / Projekt',
      colClientWork: 'Kunde / Projekt',
      colStatus: 'Status',
      colOrderVal: 'Auftragswert',
      colReceived: 'Erhalten',
      colReceivable: 'Offen',
      colExpenses: 'Ausgaben',
      colPurchases: 'Einkäufe',
      colBalance: 'Netto-Saldo',
      storeOrdersTitle: 'Átrios-Shop-Bestellungen im Zeitraum',
      customOrdersTitle: 'Sonderanfertigungen im Zeitraum',
      workLogsTitle: 'Erfasste Team-Arbeitsstunden im Zeitraum',
      clientRequestsTitle: 'Zugewiesene Kundenaufträge',
      individualSectionTitle: '2. EINZELAUFSCHLÜSSELUNG PRO KUNDE',
      clientDossierPrefix: 'KUNDE / PROJEKT',
      workSiteLabel: 'Einsatzort',
      paymentMethodLabel: 'Zahlungsart',
      observationsLabel: 'Hinweise',
      servicesItemsTitle: 'Leistungen & Positionen des Auftrags',
      paymentsReceivedTitle: 'Erhaltene Zahlungen',
      expensesMadeTitle: 'Erfasste Ausgaben',
      suppliesPurchasedTitle: 'Materialien & Einkäufe',
      noItemsMsg: 'Keine detaillierten Positionen.',
      noPaymentsMsg: 'Keine Zahlungen in diesem Zeitraum erfasst.',
      noExpensesMsg: 'Keine Ausgaben in diesem Zeitraum erfasst.',
      noSuppliesMsg: 'Keine Materialien oder Einkäufe erfasst.',
      colDate: 'Datum',
      colDesc: 'Beschreibung',
      colQty: 'Menge',
      colUnit: 'Einh.',
      colUnitPrice: 'Stk.-Preis',
      colTotal: 'Gesamt',
      colNotes: 'Notizen',
      colProof: 'Beleg',
      colState: 'Status',
      colWorker: 'Mitarbeiter',
      colHours: 'Stunden',
      colLocation: 'Standort',
      purchasedLabel: 'Gekauft',
      pendingLabel: 'Ausstehend',
      yesLabel: 'Ja',
      noLabel: 'Nein',
      approvedCountLabel: 'Gen.',
      pendingCountLabel: 'Offen',
      rejectedCountLabel: 'Abgel.',
      withoutIvaLabel: 'zzgl. MwSt.',
      withIvaLabel: 'inkl. MwSt.',
      footerBrand: 'Átrios Monats-Backup | Vertrauliches Management-Dokument',
      pdfLanguageLabel: 'PDF-Sprache',
      autoTranslateLabel: 'Beschreibungen und Notizen in die PDF-Sprache übersetzen',
      exportSuccessPrefix: 'PDF-Backup exportiert:',
      exportErrorText: 'Fehler beim Erstellen des monatlichen PDF-Backups.',
      filePrefix: 'Atrios_Monats_Backup',
      fileHistoryTag: 'GESAMTER_VERLAUF'
    };
  }

  if (short === 'nl') {
    return {
      cardTitle: 'Maandelijkse PDF-back-up (Algemeen & per klant)',
      cardBadge: 'Testfunctie',
      cardDesc: 'Exporteer een volledig maandelijks PDF-dossier met financieel totaaloverzicht, opdrachten, ontvangen betalingen, uitgaven en aankopen per klant.',
      periodModeMonth: 'Geselecteerde maand',
      periodModeAll: 'Volledige geschiedenis',
      selectMonthLabel: 'Referentiemaand',
      clientFilterLabel: 'Klantfilter',
      allClientsOption: 'Alle klanten (Algemeen + Individueel)',
      generateBtn: 'PDF-back-up exporteren',
      generatingBtn: 'PDF-back-up genereren...',
      noDataNote: 'Geen klantactiviteit gevonden voor deze periode.',
      pdfTitle: 'MAANDELIJKSE BEHEERBACK-UP',
      pdfSubtitle: 'Algemeen overzicht & individueel klantdossier',
      periodLabel: 'Periode',
      allHistoryLabel: 'Volledige geschiedenis',
      emittedAtLabel: 'Afgegeven op',
      currencyLabel: 'Valuta',
      scopeLabel: 'Bereik',
      generalSectionTitle: '1. ALGEMEEN OVERZICHT VAN DE PERIODE',
      kpiClientsOrders: 'Klanten / Opdrachten',
      kpiQuotedTotal: 'Totaal geoffreerd / opdrachten',
      kpiReceived: 'Ontvangen betalingen',
      kpiPendingReceivable: 'Nog te ontvangen',
      kpiExpenses: 'Uitgaven',
      kpiNetResult: 'Geschat nettoresultaat',
      clientsSummaryTableTitle: 'Geconsolideerd overzicht per klant / project',
      colClientWork: 'Klant / Project',
      colStatus: 'Status',
      colOrderVal: 'Opdrachtwaarde',
      colReceived: 'Ontvangen',
      colReceivable: 'Te ontvangen',
      colExpenses: 'Uitgaven',
      colPurchases: 'Aankopen',
      colBalance: 'Nettosaldo',
      storeOrdersTitle: 'Átrios-winkelaankopen in periode',
      customOrdersTitle: 'Maatwerkbestellingen in periode',
      workLogsTitle: 'Geregistreerde teamuren in periode',
      clientRequestsTitle: 'Toegewezen klantaanvragen',
      individualSectionTitle: '2. INDIVIDUELE SPECIFICATIE PER KLANT',
      clientDossierPrefix: 'KLANT / PROJECT',
      workSiteLabel: 'Werklocatie',
      paymentMethodLabel: 'Betaalmethode',
      observationsLabel: 'Opmerkingen',
      servicesItemsTitle: 'Geoffreerde / bestelde diensten & items',
      paymentsReceivedTitle: 'Ontvangen betalingen',
      expensesMadeTitle: 'Geregistreerde uitgaven',
      suppliesPurchasedTitle: 'Materialen & aankopen',
      noItemsMsg: 'Geen gespecificeerde items.',
      noPaymentsMsg: 'Geen betalingen geregistreerd in deze periode.',
      noExpensesMsg: 'Geen uitgaven geregistreerd in deze periode.',
      noSuppliesMsg: 'Geen materialen of aankopen geregistreerd.',
      colDate: 'Datum',
      colDesc: 'Omschrijving',
      colQty: 'Aant.',
      colUnit: 'Eenh.',
      colUnitPrice: 'Stukprijs',
      colTotal: 'Totaal',
      colNotes: 'Notities',
      colProof: 'Bewijs',
      colState: 'Status',
      colWorker: 'Medewerker',
      colHours: 'Uren',
      colLocation: 'Locatie',
      purchasedLabel: 'Gekocht',
      pendingLabel: 'In afwachting',
      yesLabel: 'Ja',
      noLabel: 'Nee',
      approvedCountLabel: 'Goedg.',
      pendingCountLabel: 'Afw.',
      rejectedCountLabel: 'Afgew.',
      withoutIvaLabel: 'excl. btw',
      withIvaLabel: 'incl. btw',
      footerBrand: 'Átrios Maandelijkse Back-up | Vertrouwelijk Beheerdossier',
      pdfLanguageLabel: 'PDF-taal',
      autoTranslateLabel: 'Omschrijvingen en notities vertalen naar de PDF-taal',
      exportSuccessPrefix: 'PDF-back-up geëxporteerd:',
      exportErrorText: 'Fout bij het genereren van de maandelijkse PDF-back-up.',
      filePrefix: 'Atrios_Maand_Backup',
      fileHistoryTag: 'VOLLEDIGE_GESCHIEDENIS'
    };
  }

  return {
    cardTitle: 'Monthly PDF Backup (General & Per-Client)',
    cardBadge: 'Test Feature',
    cardDesc: 'Export a complete monthly PDF dossier with overall financial totals, orders, payments received, expenses, and itemized purchases per client.',
    periodModeMonth: 'Selected Month',
    periodModeAll: 'Full History',
    selectMonthLabel: 'Reference Month',
    clientFilterLabel: 'Client Filter',
    allClientsOption: 'All Clients (General + Individual)',
    generateBtn: 'Export PDF Backup',
    generatingBtn: 'Generating PDF Backup...',
    noDataNote: 'No client activity found for this period.',
    pdfTitle: 'MONTHLY MANAGEMENT BACKUP',
    pdfSubtitle: 'General Summary & Individual Client Dossier',
    periodLabel: 'Period',
    allHistoryLabel: 'Full History',
    emittedAtLabel: 'Issued on',
    currencyLabel: 'Currency',
    scopeLabel: 'Scope',
    generalSectionTitle: '1. GENERAL PERIOD SUMMARY',
    kpiClientsOrders: 'Clients / Orders',
    kpiQuotedTotal: 'Total Quoted / Orders',
    kpiReceived: 'Payments Received',
    kpiPendingReceivable: 'Pending Receivable',
    kpiExpenses: 'Expenses',
    kpiNetResult: 'Estimated Net Balance',
    clientsSummaryTableTitle: 'Consolidated Summary by Client / Project',
    colClientWork: 'Client / Project',
    colStatus: 'Status',
    colOrderVal: 'Order Value',
    colReceived: 'Received',
    colReceivable: 'Receivable',
    colExpenses: 'Expenses',
    colPurchases: 'Purchases',
    colBalance: 'Net Bal.',
    storeOrdersTitle: 'Atrios Store Purchases in Period',
    customOrdersTitle: 'Custom Orders in Period',
    workLogsTitle: 'Team Work Time Logs in Period',
    clientRequestsTitle: 'Assigned Client Requests',
    individualSectionTitle: '2. INDIVIDUAL BREAKDOWN BY CLIENT',
    clientDossierPrefix: 'CLIENT / PROJECT',
    workSiteLabel: 'Work Site',
    paymentMethodLabel: 'Payment Method',
    observationsLabel: 'Notes',
    servicesItemsTitle: 'Quoted / Ordered Services & Items',
    paymentsReceivedTitle: 'Payments Received',
    expensesMadeTitle: 'Expenses Recorded',
    suppliesPurchasedTitle: 'Materials & Purchases',
    noItemsMsg: 'No itemized services.',
    noPaymentsMsg: 'No payments recorded in this period.',
    noExpensesMsg: 'No expenses recorded in this period.',
    noSuppliesMsg: 'No materials or purchases recorded.',
    colDate: 'Date',
    colDesc: 'Description',
    colQty: 'Qty',
    colUnit: 'Unit',
    colUnitPrice: 'Unit Price',
    colTotal: 'Total',
    colNotes: 'Notes',
    colProof: 'Proof',
    colState: 'Status',
    colWorker: 'Worker',
    colHours: 'Hours',
    colLocation: 'Location',
    purchasedLabel: 'Purchased',
    pendingLabel: 'Pending',
    yesLabel: 'Yes',
    noLabel: 'No',
    approvedCountLabel: 'Appr.',
    pendingCountLabel: 'Pend.',
    rejectedCountLabel: 'Rej.',
    withoutIvaLabel: 'excl. VAT',
    withIvaLabel: 'incl. VAT',
    footerBrand: 'Atrios Monthly Backup | Confidential Management Dossier',
    pdfLanguageLabel: 'PDF Language',
    autoTranslateLabel: 'Translate item descriptions and notes into PDF language',
    exportSuccessPrefix: 'PDF Backup exported:',
    exportErrorText: 'Failed to generate Monthly PDF Backup.',
    filePrefix: 'Atrios_Monthly_Backup',
    fileHistoryTag: 'FULL_HISTORY'
  };
}

function isDateInSelectedMonth(dateStr: string | undefined, year: number, month: number): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return false;
  return d.getFullYear() === year && d.getMonth() === month;
}

function getBudgetDate(budget: Budget): string {
  return budget.createdAt || (budget as any).created_at || '';
}

function getBudgetSubtotalWithoutIva(budget: Budget): number {
  if (budget.items && budget.items.length > 0) {
    return budget.items.reduce((sum, item) => sum + (item.total || 0), 0);
  }
  if (budget.includeIva && budget.ivaPercentage > 0) {
    return (budget.totalAmount || 0) / (1 + budget.ivaPercentage / 100);
  }
  return budget.totalAmount || 0;
}

function formatMoney(eurAmount: number, currencyCode: CurrencyCode): string {
  const info = CURRENCIES[currencyCode] || CURRENCIES.EUR;
  const converted = (eurAmount || 0) * info.rate;
  return `${converted.toFixed(2)} ${info.code}`;
}

function formatShortDate(dateStr: string | undefined, locale: Locale): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr).slice(0, 10);
  return d.toLocaleDateString(locale);
}

function collectCompanyBackupData(options: MonthlyBackupOptions) {
  const { company, periodMode, year, month, clientFilter } = options;
  const allCompanyBudgets = options.budgets && options.budgets.length > 0
    ? options.budgets
    : getStoredBudgets(company.id);

  const inPeriod = (dateStr?: string) =>
    periodMode === 'all' ? true : isDateInSelectedMonth(dateStr, year, month);

  const clientMatchedBudgets = allCompanyBudgets.filter((b) => {
    if (clientFilter && clientFilter !== 'ALL') {
      const target = clientFilter.toLowerCase().trim();
      const nameMatch = (b.clientName || '').toLowerCase().trim() === target;
      const idMatch = String(b.id) === clientFilter;
      if (!nameMatch && !idMatch) return false;
    }
    if (periodMode === 'all') return true;
    if (inPeriod(getBudgetDate(b))) return true;
    if ((b.payments || []).some((p) => inPeriod(p.date))) return true;
    if ((b.expenses || []).some((e) => inPeriod(e.date))) return true;
    return false;
  });

  const storeOrders: StoreOrder[] =
    clientFilter && clientFilter !== 'ALL'
      ? []
      : getStoredStoreOrders(company.id).filter((o) => inPeriod(o.createdAt));

  const customOrders: CustomOrderRequest[] =
    clientFilter && clientFilter !== 'ALL'
      ? []
      : getStoredCustomOrders(company.id).filter((o) => inPeriod(o.createdAt));

  const workers: Worker[] = getWorkers(company.id);
  const workerNameById = new Map<string, string>(workers.map((w) => [w.id, w.name]));
  const workTimeLogs: WorkTimeLog[] =
    clientFilter && clientFilter !== 'ALL'
      ? []
      : getWorkTimeLogs(company.id).filter((log) => inPeriod(log.date || log.createdAt));

  const clientRequests: ClientServiceRequest[] = getStoredClientRequests().filter((req) => {
    if (String(req.assignedCompanyId || '') !== String(company.id)) return false;
    if (clientFilter && clientFilter !== 'ALL') {
      return (req.clientName || '').toLowerCase().trim() === clientFilter.toLowerCase().trim();
    }
    return inPeriod(req.createdAt);
  });

  return {
    allCompanyBudgets,
    matchedBudgets: clientMatchedBudgets,
    storeOrders,
    customOrders,
    workTimeLogs,
    workerNameById,
    clientRequests,
    inPeriod
  };
}

export function getMonthlyBackupPreviewStats(options: MonthlyBackupOptions): MonthlyBackupPreviewStats {
  const { matchedBudgets, storeOrders, customOrders, workTimeLogs, inPeriod } = collectCompanyBackupData(options);

  let totalQuotedWithIva = 0;
  let totalQuotedWithoutIva = 0;
  let totalReceivedInPeriod = 0;
  let totalExpensesInPeriod = 0;
  let totalPendingReceivable = 0;
  let purchasedSuppliesCount = 0;
  let totalSuppliesCount = 0;
  const uniqueClients = new Set<string>();

  matchedBudgets.forEach((b) => {
    uniqueClients.add((b.clientName || b.id || '').toLowerCase().trim());
    const isRejected = b.status === BudgetStatus.REJECTED;
    if (!isRejected) {
      totalQuotedWithIva += b.totalAmount || 0;
      totalQuotedWithoutIva += getBudgetSubtotalWithoutIva(b);
    }

    const periodPayments = (b.payments || []).filter((p) => inPeriod(p.date));
    const paidPeriod = periodPayments.reduce((s, p) => s + (p.amount || 0), 0);
    const paidAll = (b.payments || []).reduce((s, p) => s + (p.amount || 0), 0);
    totalReceivedInPeriod += paidPeriod;

    const periodExpenses = (b.expenses || []).filter((e) => inPeriod(e.date));
    totalExpensesInPeriod += periodExpenses.reduce((s, e) => s + (e.amount || 0), 0);

    if (b.status === BudgetStatus.APPROVED || b.status === BudgetStatus.COMPLETED) {
      const remaining = Math.max(0, (b.totalAmount || 0) - paidAll);
      totalPendingReceivable += remaining;
    }

    const supplies = b.supplies || [];
    totalSuppliesCount += supplies.length;
    purchasedSuppliesCount += supplies.filter((s) => s.purchased).length;
  });

  const workHoursTotal = workTimeLogs.reduce((s, l) => s + (l.totalHours || 0), 0);

  return {
    matchedBudgetsCount: matchedBudgets.length,
    clientsCount: uniqueClients.size,
    totalQuotedWithIva,
    totalQuotedWithoutIva,
    totalReceivedInPeriod,
    totalExpensesInPeriod,
    totalPendingReceivable,
    purchasedSuppliesCount,
    totalSuppliesCount,
    storeOrdersCount: storeOrders.length,
    customOrdersCount: customOrders.length,
    workHoursTotal
  };
}

export async function generateMonthlyBackupPDF(options: MonthlyBackupOptions): Promise<string> {
  const {
    company,
    locale = 'pt-PT',
    currencyCode = 'EUR',
    periodMode,
    year,
    month,
    clientFilter,
    activeQrCode,
    autoTranslateContent = false
  } = options;
  const pdfT = translations[locale] || translations['pt-PT'];
  const bs = getMonthlyBackupStrings(locale);
  const colors = getPdfColors(company.pdfTemplate);

  const collected = collectCompanyBackupData(options);
  let {
    matchedBudgets,
    storeOrders,
    customOrders,
    workTimeLogs,
    clientRequests
  } = collected;
  const {
    workerNameById,
    inPeriod
  } = collected;

  let displayCompanyName = company.name || 'EMPRESA';
  let displayCompanyAddress = company.address || '';
  let displayClientFilter = clientFilter || '';
  const translatedWorkerNameById = new Map<string, string>(workerNameById);

  if (autoTranslateContent) {
    const cache = new Map<string, string>();
    const inflight = new Map<string, Promise<string>>();
    const maxConcurrent = 5;
    let activeCount = 0;
    const waitQueue: Array<() => void> = [];

    const acquire = () =>
      new Promise<void>((resolve) => {
        if (activeCount < maxConcurrent) {
          activeCount += 1;
          resolve();
        } else {
          waitQueue.push(() => {
            activeCount += 1;
            resolve();
          });
        }
      });

    const release = () => {
      activeCount = Math.max(0, activeCount - 1);
      const next = waitQueue.shift();
      if (next) next();
    };

    const unitShorthands = new Set(['un', 'un.', 'und', 'und.', 'unidade', 'unidades']);

    const tx = async (raw?: string): Promise<string> => {
      if (!raw || !raw.trim()) return raw || '';
      const trimmed = raw.trim();
      if (/^[\d\s.,:/€$£R%+-]+$/.test(trimmed)) return raw;
      if (/^#[A-Z0-9-]+$/i.test(trimmed)) return raw;
      if (unitShorthands.has(trimmed.toLowerCase())) {
        return pdfT.unitDefault || raw;
      }

      const normalizedInput =
        /^[a-z0-9_]+$/i.test(trimmed) && trimmed.includes('_')
          ? trimmed.replace(/_/g, ' ')
          : trimmed;

      const cached = cache.get(normalizedInput);
      if (cached !== undefined) return cached;

      const existingPromise = inflight.get(normalizedInput);
      if (existingPromise) return existingPromise;

      const promise = (async () => {
        await acquire();
        try {
          let translated = await translateSingleText(normalizedInput, locale, 'pdf_document');
          if (!translated || (translated.trim() === normalizedInput && normalizedInput.length > 3)) {
            try {
              translated = await translateSingleText(normalizedInput, locale, 'pdf_document');
            } catch {
              // ignore retry failure
            }
          }
          const rawResult = translated || raw;
          const finalValue = transliterateRemainingLatin(rawResult, locale);
          cache.set(normalizedInput, finalValue);
          return finalValue;
        } catch {
          const fallbackVal = transliterateRemainingLatin(raw, locale);
          cache.set(normalizedInput, fallbackVal);
          return fallbackVal;
        } finally {
          inflight.delete(normalizedInput);
          release();
        }
      })();

      inflight.set(normalizedInput, promise);
      return promise;
    };

    const workerEntries = Array.from(workerNameById.entries());

    const [
      txCompanyName,
      txCompanyAddr,
      txFilter,
      txWorkers,
      translatedBudgets,
      translatedStoreOrders,
      translatedCustomOrders,
      translatedWorkLogs,
      translatedClientRequests
    ] = await Promise.all([
      !/^(á|a)trios$/i.test(displayCompanyName.trim()) ? tx(displayCompanyName) : Promise.resolve(displayCompanyName),
      tx(company.address),
      clientFilter && clientFilter !== 'ALL' ? tx(clientFilter) : Promise.resolve(clientFilter || ''),
      Promise.all(workerEntries.map(async ([id, name]) => [id, await tx(name)] as const)),
      Promise.all(
        matchedBudgets.map(async (b) => {
          const [clientName, contactName, workLocation, observations, paymentMethod, items, payments, expenses, supplies] = await Promise.all([
            tx(b.clientName),
            tx(b.contactName),
            tx(b.workLocation),
            tx(b.observations),
            tx(b.paymentMethod),
            Promise.all(
              (b.items || []).map(async (it) => ({
                ...it,
                description: await tx(it.description),
                unit: await tx(it.unit)
              }))
            ),
            Promise.all(
              (b.payments || []).map(async (p) => ({
                ...p,
                notes: await tx(p.notes)
              }))
            ),
            Promise.all(
              (b.expenses || []).map(async (e) => ({
                ...e,
                description: await tx(e.description),
                unit: await tx(e.unit)
              }))
            ),
            Promise.all(
              (b.supplies || []).map(async (s) => ({
                ...s,
                name: await tx(s.name),
                unit: await tx(s.unit),
                notes: await tx(s.notes)
              }))
            )
          ]);
          return {
            ...b,
            clientName,
            contactName,
            workLocation,
            observations,
            paymentMethod,
            items,
            payments,
            expenses,
            supplies
          };
        })
      ),
      Promise.all(
        storeOrders.map(async (o) => ({
          ...o,
          productName: await tx(o.productName),
          status: (await tx(o.status)) as any,
          notes: await tx(o.notes)
        }))
      ),
      Promise.all(
        customOrders.map(async (o) => ({
          ...o,
          itemName: await tx(o.itemName),
          status: (await tx(o.status)) as any,
          description: await tx(o.description)
        }))
      ),
      Promise.all(
        workTimeLogs.map(async (l) => ({
          ...l,
          workLocation: await tx(l.workLocation),
          details: await tx(l.details)
        }))
      ),
      Promise.all(
        clientRequests.map(async (r) => ({
          ...r,
          clientName: await tx(r.clientName),
          title: await tx(r.title),
          projectTitle: await tx(r.projectTitle),
          category: await tx(r.category),
          status: (await tx(r.status)) as any
        }))
      )
    ]);

    displayCompanyName = txCompanyName;
    displayCompanyAddress = txCompanyAddr;
    displayClientFilter = txFilter;
    txWorkers.forEach(([id, name]) => translatedWorkerNameById.set(id, name));
    matchedBudgets = translatedBudgets;
    storeOrders = translatedStoreOrders;
    customOrders = translatedCustomOrders;
    workTimeLogs = translatedWorkLogs;
    clientRequests = translatedClientRequests;
  }

  const stats = getMonthlyBackupPreviewStats(options);

  const doc = new jsPDF();
  const pdfFont = await registerUnicodePdfFonts(doc, locale);
  const tableHooks = getComplexScriptAutoTableHooks();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableWidth = pageWidth - margin * 2;

  const monthLabelRaw = new Date(year, month, 1).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric'
  });
  const periodDisplay =
    periodMode === 'all'
      ? bs.allHistoryLabel
      : monthLabelRaw.charAt(0).toUpperCase() + monthLabelRaw.slice(1);

  const addFooter = (pdfDoc: jsPDF, pageNumber: number, totalPages: number) => {
    if (activeQrCode && activeQrCode.length > 50) {
      try {
        const qrFormat = activeQrCode.toLowerCase().includes('image/png') ? 'PNG' : 'JPEG';
        const qrSize = 12;
        pdfDoc.addImage(activeQrCode, qrFormat, pageWidth - margin - qrSize, pageHeight - 24, qrSize, qrSize, undefined, 'FAST');
      } catch {}
    }
    pdfDoc.setDrawColor(226, 232, 240).setLineWidth(0.2);
    pdfDoc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);
    drawPdfText(
      pdfDoc,
      `${bs.footerBrand} | ${periodDisplay} | ${bs.emittedAtLabel} ${new Date().toLocaleDateString(locale)}`,
      margin,
      pageHeight - 6,
      { fontName: pdfFont, fontSize: 7, fontStyle: 'italic', color: [148, 163, 184] }
    );
    drawPdfText(pdfDoc, `${pageNumber} / ${totalPages}`, pageWidth - margin, pageHeight - 6, {
      fontName: pdfFont,
      fontSize: 7,
      fontStyle: 'italic',
      color: [148, 163, 184],
      align: 'right'
    });
  };

  // 1. TOP ACCENT BAR
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
  doc.rect(0, 0, pageWidth, 4.5, 'F');

  // 2. COMPANY HEADER
  let companyX = margin;
  if (company.logo && company.logo.length > 50) {
    try {
      const format = company.logo.toLowerCase().includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(company.logo, format, margin, 8, 36, 28, undefined, 'FAST');
      companyX = margin + 40;
    } catch {}
  }

  drawPdfText(doc, displayCompanyName.toUpperCase(), companyX, 15, {
    fontName: pdfFont,
    fontSize: 16,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: Math.max(45, 128 - companyX)
  });

  let cy = 21;
  if (company.nif) {
    drawPdfText(doc, `${pdfT.nifLabel || 'NIF'}: ${company.nif}`, companyX, cy, {
      fontName: pdfFont,
      fontSize: 8.6,
      color: [100, 116, 139]
    });
    cy += 4.2;
  }
  drawPdfText(doc, company.email, companyX, cy, {
    fontName: pdfFont,
    fontSize: 8.6,
    color: [100, 116, 139]
  });
  cy += 4.2;
  if (company.phone) {
    drawPdfText(doc, `${pdfT.phone}: ${company.phone}`, companyX, cy, {
      fontName: pdfFont,
      fontSize: 8.6,
      color: [100, 116, 139]
    });
    cy += 4.2;
  }
  if (displayCompanyAddress) {
    drawPdfText(doc, displayCompanyAddress, companyX, cy, {
      fontName: pdfFont,
      fontSize: 8.4,
      color: [100, 116, 139],
      maxWidth: Math.max(45, 128 - companyX)
    });
  }

  // 3. RIGHT METADATA BOX
  const cardX = 132;
  const cardW = pageWidth - margin - cardX;
  const cardH = 40;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(cardX, 8, cardW, cardH, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240).setLineWidth(0.3);
  doc.roundedRect(cardX, 8, cardW, cardH, 2, 2, 'S');
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
  doc.rect(cardX, 8, 1.5, cardH, 'F');

  let metaY = 13.2;
  const titleLines = drawPdfText(doc, bs.pdfTitle, cardX + 4, metaY, {
    fontName: pdfFont,
    fontSize: 7.4,
    fontStyle: 'bold',
    color: [colors.primary[0], colors.primary[1], colors.primary[2]],
    maxWidth: cardW - 6
  });
  metaY += Math.max(1, titleLines) * 3.8;

  const subLines = drawPdfText(doc, bs.pdfSubtitle, cardX + 4, metaY, {
    fontName: pdfFont,
    fontSize: 6.4,
    color: [71, 85, 105],
    maxWidth: cardW - 6
  });
  metaY += Math.max(1, subLines) * 3.5 + 1.2;

  const periodLines = drawPdfText(doc, periodDisplay, cardX + 4, metaY, {
    fontName: pdfFont,
    fontSize: 9.2,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: cardW - 6
  });
  metaY += Math.max(1, periodLines) * 4.4 + 0.6;

  const emitLines = drawPdfText(doc, `${bs.emittedAtLabel}: ${new Date().toLocaleDateString(locale)}`, cardX + 4, metaY, {
    fontName: pdfFont,
    fontSize: 7,
    color: [100, 116, 139],
    maxWidth: cardW - 6
  });
  metaY += Math.max(1, emitLines) * 3.7;

  const currLines = drawPdfText(doc, `${bs.currencyLabel}: ${currencyCode}`, cardX + 4, metaY, {
    fontName: pdfFont,
    fontSize: 7,
    color: [100, 116, 139],
    maxWidth: cardW - 6
  });
  metaY += Math.max(1, currLines) * 3.7;

  const scopeTxt = displayClientFilter && displayClientFilter !== 'ALL' ? displayClientFilter : bs.allClientsOption;
  drawPdfText(doc, `${bs.scopeLabel}: ${scopeTxt}`, cardX + 4, Math.min(45.5, metaY), {
    fontName: pdfFont,
    fontSize: 6.4,
    color: [100, 116, 139],
    maxWidth: cardW - 6
  });

  // 4. GENERAL SECTION HEADER & KPI GRID
  let cursorY = 55;
  drawPdfText(doc, bs.generalSectionTitle, margin, cursorY, {
    fontName: pdfFont,
    fontSize: 10.5,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: usableWidth
  });
  cursorY += 2.5;
  doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]).setLineWidth(0.6);
  doc.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 5;

  const approvedCount = matchedBudgets.filter((b) => b.status === BudgetStatus.APPROVED || b.status === BudgetStatus.COMPLETED).length;
  const pendingCount = matchedBudgets.filter((b) => b.status === BudgetStatus.PENDING).length;
  const rejectedCount = matchedBudgets.filter((b) => b.status === BudgetStatus.REJECTED).length;
  const netEstimated = stats.totalReceivedInPeriod - stats.totalExpensesInPeriod;

  const kpis = [
    {
      label: bs.kpiClientsOrders,
      value: `${stats.clientsCount} / ${stats.matchedBudgetsCount}`,
      sub: `${bs.approvedCountLabel} ${approvedCount} | ${bs.pendingCountLabel} ${pendingCount} | ${bs.rejectedCountLabel} ${rejectedCount}`,
      accent: [37, 99, 235]
    },
    {
      label: bs.kpiQuotedTotal,
      value: formatMoney(stats.totalQuotedWithIva, currencyCode),
      sub: `${bs.withoutIvaLabel}: ${formatMoney(stats.totalQuotedWithoutIva, currencyCode)}`,
      accent: [15, 23, 42]
    },
    {
      label: bs.kpiReceived,
      value: formatMoney(stats.totalReceivedInPeriod, currencyCode),
      sub: `${bs.pendingLabel}: ${formatMoney(stats.totalPendingReceivable, currencyCode)}`,
      accent: [16, 185, 129]
    },
    {
      label: bs.kpiPendingReceivable,
      value: formatMoney(stats.totalPendingReceivable, currencyCode),
      sub: `${bs.approvedCountLabel}: ${approvedCount}`,
      accent: [245, 158, 11]
    },
    {
      label: bs.kpiExpenses,
      value: formatMoney(stats.totalExpensesInPeriod, currencyCode),
      sub: `${bs.colPurchases}: ${stats.purchasedSuppliesCount}/${stats.totalSuppliesCount}`,
      accent: [239, 68, 68]
    },
    {
      label: bs.kpiNetResult,
      value: formatMoney(netEstimated, currencyCode),
      sub: `${bs.kpiReceived} - ${bs.kpiExpenses}`,
      accent: netEstimated >= 0 ? [16, 185, 129] : [239, 68, 68]
    }
  ];

  const boxGap = 4;
  const boxW = (usableWidth - boxGap * 2) / 3;
  const boxH = 19.5;
  kpis.forEach((k, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const bx = margin + col * (boxW + boxGap);
    const by = cursorY + row * (boxH + 3.5);

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(bx, by, boxW, boxH, 1.8, 1.8, 'F');
    doc.setDrawColor(226, 232, 240).setLineWidth(0.25);
    doc.roundedRect(bx, by, boxW, boxH, 1.8, 1.8, 'S');
    doc.setFillColor(k.accent[0], k.accent[1], k.accent[2]);
    doc.rect(bx, by, 1.4, boxH, 'F');

    drawPdfText(doc, k.label.toUpperCase(), bx + 4, by + 5.2, {
      fontName: pdfFont,
      fontSize: 6.4,
      fontStyle: 'bold',
      color: [100, 116, 139],
      maxWidth: boxW - 6
    });
    drawPdfText(doc, k.value, bx + 4, by + 11.4, {
      fontName: pdfFont,
      fontSize: 10.2,
      fontStyle: 'bold',
      color: [15, 23, 42],
      maxWidth: boxW - 6
    });
    drawPdfText(doc, k.sub, bx + 4, by + 16.4, {
      fontName: pdfFont,
      fontSize: 6.2,
      color: [100, 116, 139],
      maxWidth: boxW - 6
    });
  });

  cursorY += boxH * 2 + 12;

  // 5. GENERAL CONSOLIDATED TABLE PER CLIENT / ORDER
  drawPdfText(doc, bs.clientsSummaryTableTitle, margin, cursorY, {
    fontName: pdfFont,
    fontSize: 9.5,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: usableWidth
  });
  cursorY += 3;

  if (matchedBudgets.length === 0) {
    drawPdfText(doc, bs.noDataNote, margin, cursorY + 5, {
      fontName: pdfFont,
      fontSize: 8.4,
      fontStyle: 'italic',
      color: [100, 116, 139],
      maxWidth: usableWidth
    });
    cursorY += 13;
  } else {
    const summaryRows = matchedBudgets.map((b) => {
      const paidPeriod = (b.payments || []).filter((p) => inPeriod(p.date)).reduce((s, p) => s + (p.amount || 0), 0);
      const paidAll = (b.payments || []).reduce((s, p) => s + (p.amount || 0), 0);
      const expPeriod = (b.expenses || []).filter((e) => inPeriod(e.date)).reduce((s, e) => s + (e.amount || 0), 0);
      const receivable = b.status === BudgetStatus.REJECTED ? 0 : Math.max(0, (b.totalAmount || 0) - paidAll);
      const supplies = b.supplies || [];
      const supPurchased = supplies.filter((s) => s.purchased).length;
      const net = paidPeriod - expPeriod;

      return [
        `${b.clientName || '-'}${b.workLocation ? `\n${b.workLocation}` : ''}`,
        getTranslatedBudgetStatus(b.status, pdfT),
        formatMoney(b.totalAmount || 0, currencyCode),
        formatMoney(paidPeriod, currencyCode),
        formatMoney(receivable, currencyCode),
        formatMoney(expPeriod, currencyCode),
        `${supPurchased}/${supplies.length}`,
        formatMoney(net, currencyCode)
      ];
    });

    autoTable(doc, {
      startY: cursorY,
      head: [[
        bs.colClientWork,
        bs.colStatus,
        bs.colOrderVal,
        bs.colReceived,
        bs.colReceivable,
        bs.colExpenses,
        bs.colPurchases,
        bs.colBalance
      ]],
      body: summaryRows,
      theme: 'grid',
      styles: { fontSize: 7.2, font: pdfFont, cellPadding: 2.5 },
      headStyles: { fillColor: colors.primary as any, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.4, font: pdfFont },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 42 },
        1: { halign: 'center', cellWidth: 20 },
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' },
        5: { halign: 'right' },
        6: { halign: 'center', cellWidth: 16 },
        7: { halign: 'right' }
      },
      margin: { left: margin, right: margin, bottom: 18 },
      ...tableHooks
    });
    cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 8;
  }

  // 6. EXTRA GENERAL SECTIONS: STORE ORDERS, CUSTOM ORDERS, WORK LOGS, ASSIGNED REQUESTS
  const ensureSpace = (needed: number) => {
    if (cursorY + needed > pageHeight - 20) {
      doc.addPage();
      cursorY = 18;
    }
  };

  if (storeOrders.length > 0) {
    ensureSpace(28);
    drawPdfText(doc, bs.storeOrdersTitle, margin, cursorY, {
      fontName: pdfFont,
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [15, 23, 42]
    });
    cursorY += 3;
    autoTable(doc, {
      startY: cursorY,
      head: [[bs.colDate, bs.colDesc, bs.colQty, bs.colState, bs.colNotes]],
      body: storeOrders.map((o) => [
        formatShortDate(o.createdAt, locale),
        o.productName,
        String(o.quantity || 1),
        o.status,
        o.notes || '-'
      ]),
      theme: 'grid',
      styles: { fontSize: 7.4, font: pdfFont, cellPadding: 2.5 },
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
      margin: { left: margin, right: margin, bottom: 18 },
      ...tableHooks
    });
    cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 8;
  }

  if (customOrders.length > 0) {
    ensureSpace(28);
    drawPdfText(doc, bs.customOrdersTitle, margin, cursorY, {
      fontName: pdfFont,
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [15, 23, 42]
    });
    cursorY += 3;
    autoTable(doc, {
      startY: cursorY,
      head: [[bs.colDate, bs.colDesc, bs.colQty, bs.colState, bs.colNotes]],
      body: customOrders.map((o) => [
        formatShortDate(o.createdAt, locale),
        o.itemName,
        String(o.quantity || 1),
        o.status,
        o.description || '-'
      ]),
      theme: 'grid',
      styles: { fontSize: 7.4, font: pdfFont, cellPadding: 2.5 },
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
      margin: { left: margin, right: margin, bottom: 18 },
      ...tableHooks
    });
    cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 8;
  }

  if (workTimeLogs.length > 0) {
    ensureSpace(28);
    drawPdfText(doc, `${bs.workLogsTitle} (${stats.workHoursTotal.toFixed(1)}h)`, margin, cursorY, {
      fontName: pdfFont,
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [15, 23, 42]
    });
    cursorY += 3;
    autoTable(doc, {
      startY: cursorY,
      head: [[bs.colDate, bs.colWorker, bs.colLocation, bs.colHours, bs.colDesc]],
      body: workTimeLogs.map((l) => [
        formatShortDate(l.date || l.createdAt, locale),
        translatedWorkerNameById.get(l.workerId) || l.workerId,
        l.workLocation || '-',
        `${Number(l.totalHours || 0).toFixed(2)}h`,
        l.details || `${l.startTime} - ${l.endTime}`
      ]),
      theme: 'grid',
      styles: { fontSize: 7.4, font: pdfFont, cellPadding: 2.5 },
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
      margin: { left: margin, right: margin, bottom: 18 },
      ...tableHooks
    });
    cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 8;
  }

  if (clientRequests.length > 0) {
    ensureSpace(28);
    drawPdfText(doc, bs.clientRequestsTitle, margin, cursorY, {
      fontName: pdfFont,
      fontSize: 9.5,
      fontStyle: 'bold',
      color: [15, 23, 42]
    });
    cursorY += 3;
    autoTable(doc, {
      startY: cursorY,
      head: [[bs.colDate, bs.colClientWork, bs.colDesc, bs.colState]],
      body: clientRequests.map((r) => [
        formatShortDate(r.createdAt, locale),
        r.clientName || '-',
        r.title || r.projectTitle || r.category || '-',
        r.status
      ]),
      theme: 'grid',
      styles: { fontSize: 7.4, font: pdfFont, cellPadding: 2.5 },
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
      margin: { left: margin, right: margin, bottom: 18 },
      ...tableHooks
    });
  }

  // 7. INDIVIDUAL BREAKDOWN PER CLIENT (NEW PAGE PER SECTION START OR CLEAN FLOW)
  if (matchedBudgets.length > 0) {
    doc.addPage();
    cursorY = 16;

    drawPdfText(doc, bs.individualSectionTitle, margin, cursorY, {
      fontName: pdfFont,
      fontSize: 10.5,
      fontStyle: 'bold',
      color: [15, 23, 42],
      maxWidth: usableWidth
    });
    cursorY += 2.5;
    doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]).setLineWidth(0.6);
    doc.line(margin, cursorY, pageWidth - margin, cursorY);
    cursorY += 6;

    matchedBudgets.forEach((b, clientIndex) => {
      if (clientIndex > 0 && cursorY > pageHeight - 95) {
        doc.addPage();
        cursorY = 16;
      } else if (clientIndex > 0) {
        cursorY += 4;
      }

      const bPaidPeriod = (b.payments || []).filter((p) => inPeriod(p.date)).reduce((s, p) => s + (p.amount || 0), 0);
      const bPaidAll = (b.payments || []).reduce((s, p) => s + (p.amount || 0), 0);
      const bExpPeriod = (b.expenses || []).filter((e) => inPeriod(e.date)).reduce((s, e) => s + (e.amount || 0), 0);
      const bSupplies = b.supplies || [];
      const bReceivable = b.status === BudgetStatus.REJECTED ? 0 : Math.max(0, (b.totalAmount || 0) - bPaidAll);
      const bNet = bPaidPeriod - bExpPeriod;

      // Client header card
      const headerH = b.observations ? 32 : 25;
      ensureSpace(headerH + 16);
      doc.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
      doc.roundedRect(margin, cursorY, usableWidth, headerH, 2, 2, 'F');
      doc.setDrawColor(colors.border[0], colors.border[1], colors.border[2]).setLineWidth(0.3);
      doc.roundedRect(margin, cursorY, usableWidth, headerH, 2, 2, 'S');
      doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.rect(margin, cursorY, 1.8, headerH, 'F');

      drawPdfText(doc, `${clientIndex + 1}. ${b.clientName || '-'}  (#${String(b.id).toUpperCase()})`, margin + 5, cursorY + 6.2, {
        fontName: pdfFont,
        fontSize: 9.8,
        fontStyle: 'bold',
        color: [15, 23, 42],
        maxWidth: usableWidth - 58
      });

      drawPdfText(doc, `${getTranslatedBudgetStatus(b.status, pdfT)} | ${formatShortDate(getBudgetDate(b), locale)}`, pageWidth - margin - 4, cursorY + 6.2, {
        fontName: pdfFont,
        fontSize: 7.6,
        fontStyle: 'bold',
        color: [colors.accent[0], colors.accent[1], colors.accent[2]],
        align: 'right'
      });

      const contactLine = [
        b.contactName ? `${pdfT.contactName}: ${b.contactName}` : '',
        b.contactPhone ? `${pdfT.phone}: ${b.contactPhone}` : '',
        b.clientNif ? `${pdfT.clientNif || 'NIF'}: ${b.clientNif}` : ''
      ]
        .filter(Boolean)
        .join('  |  ');
      drawPdfText(doc, contactLine || '-', margin + 5, cursorY + 12.2, {
        fontName: pdfFont,
        fontSize: 7.5,
        color: [71, 85, 105],
        maxWidth: usableWidth - 10
      });

      const siteLine = [
        b.workLocation ? `${bs.workSiteLabel}: ${b.workLocation}${b.workNumber ? `, ${b.workNumber}` : ''}${b.workPostalCode ? ` (${b.workPostalCode})` : ''}` : '',
        b.paymentMethod ? `${bs.paymentMethodLabel}: ${b.paymentMethod}` : ''
      ]
        .filter(Boolean)
        .join('  |  ');
      drawPdfText(doc, siteLine || '-', margin + 5, cursorY + 18, {
        fontName: pdfFont,
        fontSize: 7.5,
        color: [71, 85, 105],
        maxWidth: usableWidth - 10
      });

      if (b.observations) {
        const obsStr = String(b.observations).trim();
        const obsPreview = obsStr.length > 130 ? `${obsStr.slice(0, 128).trimEnd()}...` : obsStr;
        drawPdfText(doc, `${bs.observationsLabel}: ${obsPreview}`, margin + 5, cursorY + 24.5, {
          fontName: pdfFont,
          fontSize: 7.1,
          fontStyle: 'italic',
          color: [100, 116, 139],
          maxWidth: usableWidth - 10
        });
      }
      cursorY += headerH + 3.5;

      // 4 mini client KPI boxes
      const mkW = (usableWidth - 9) / 4;
      const mkH = 14;
      const miniKpis = [
        { label: bs.colOrderVal, val: formatMoney(b.totalAmount || 0, currencyCode) },
        { label: bs.colReceived, val: `${formatMoney(bPaidPeriod, currencyCode)} (${bs.colReceivable}: ${formatMoney(bReceivable, currencyCode)})` },
        { label: bs.colExpenses, val: formatMoney(bExpPeriod, currencyCode) },
        { label: bs.colBalance, val: formatMoney(bNet, currencyCode) }
      ];
      miniKpis.forEach((mk, i) => {
        const mx = margin + i * (mkW + 3);
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(mx, cursorY, mkW, mkH, 1.5, 1.5, 'F');
        doc.setDrawColor(226, 232, 240).setLineWidth(0.2);
        doc.roundedRect(mx, cursorY, mkW, mkH, 1.5, 1.5, 'S');
        drawPdfText(doc, mk.label.toUpperCase(), mx + 3, cursorY + 4.8, {
          fontName: pdfFont,
          fontSize: 6.1,
          fontStyle: 'bold',
          color: [100, 116, 139],
          maxWidth: mkW - 5
        });
        drawPdfText(doc, mk.val, mx + 3, cursorY + 10.2, {
          fontName: pdfFont,
          fontSize: 7.1,
          fontStyle: 'bold',
          color: [15, 23, 42],
          maxWidth: mkW - 5
        });
      });
      cursorY += mkH + 5;

      // A. Ordered Items / Services
      ensureSpace(16);
      drawPdfText(doc, bs.servicesItemsTitle, margin, cursorY, {
        fontName: pdfFont,
        fontSize: 8.2,
        fontStyle: 'bold',
        color: [15, 23, 42]
      });
      cursorY += 2.5;
      if (b.items && b.items.length > 0) {
        autoTable(doc, {
          startY: cursorY,
          head: [[bs.colDesc, bs.colQty, bs.colUnit, bs.colUnitPrice, bs.colTotal]],
          body: b.items.map((it) => [
            it.description,
            String(it.quantity),
            it.unit,
            formatMoney(it.pricePerUnit, currencyCode),
            formatMoney(it.total, currencyCode)
          ]),
          theme: 'grid',
          styles: { fontSize: 7.2, font: pdfFont, cellPadding: 2 },
          headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
          columnStyles: { 1: { halign: 'center' }, 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' } },
          margin: { left: margin, right: margin, bottom: 18 },
          ...tableHooks
        });
        cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 4.5;
      } else {
        drawPdfText(doc, bs.noItemsMsg, margin, cursorY + 3.5, {
          fontName: pdfFont,
          fontSize: 7.4,
          fontStyle: 'italic',
          color: [148, 163, 184]
        });
        cursorY += 7.5;
      }

      // B. Payments Received
      ensureSpace(16);
      const clientPayments = (b.payments || []).filter((p) => inPeriod(p.date));
      drawPdfText(doc, bs.paymentsReceivedTitle, margin, cursorY, {
        fontName: pdfFont,
        fontSize: 8.2,
        fontStyle: 'bold',
        color: [16, 185, 129]
      });
      cursorY += 2.5;
      if (clientPayments.length > 0) {
        autoTable(doc, {
          startY: cursorY,
          head: [[bs.colDate, bs.colTotal, bs.colNotes, bs.colProof]],
          body: clientPayments.map((p) => [
            formatShortDate(p.date, locale),
            formatMoney(p.amount || 0, currencyCode),
            p.notes || '-',
            p.proofUrl ? bs.yesLabel : bs.noLabel
          ]),
          theme: 'grid',
          styles: { fontSize: 7.2, font: pdfFont, cellPadding: 2 },
          headStyles: { fillColor: [5, 150, 105], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
          columnStyles: { 1: { halign: 'right' }, 3: { halign: 'center' } },
          margin: { left: margin, right: margin, bottom: 18 },
          ...tableHooks
        });
        cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 4.5;
      } else {
        drawPdfText(doc, bs.noPaymentsMsg, margin, cursorY + 3.5, {
          fontName: pdfFont,
          fontSize: 7.4,
          fontStyle: 'italic',
          color: [148, 163, 184]
        });
        cursorY += 7.5;
      }

      // C. Expenses Recorded
      ensureSpace(16);
      const clientExpenses = (b.expenses || []).filter((e) => inPeriod(e.date));
      drawPdfText(doc, bs.expensesMadeTitle, margin, cursorY, {
        fontName: pdfFont,
        fontSize: 8.2,
        fontStyle: 'bold',
        color: [220, 38, 38]
      });
      cursorY += 2.5;
      if (clientExpenses.length > 0) {
        autoTable(doc, {
          startY: cursorY,
          head: [[bs.colDate, bs.colDesc, bs.colQty, bs.colUnit, bs.colUnitPrice, bs.colTotal]],
          body: clientExpenses.map((e) => [
            formatShortDate(e.date, locale),
            e.description,
            String(e.quantity || 1),
            e.unit || pdfT.unitDefault || 'un',
            formatMoney(e.pricePerUnit || 0, currencyCode),
            formatMoney(e.amount || 0, currencyCode)
          ]),
          theme: 'grid',
          styles: { fontSize: 7.2, font: pdfFont, cellPadding: 2 },
          headStyles: { fillColor: [220, 38, 38], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
          columnStyles: { 2: { halign: 'center' }, 3: { halign: 'center' }, 4: { halign: 'right' }, 5: { halign: 'right' } },
          margin: { left: margin, right: margin, bottom: 18 },
          ...tableHooks
        });
        cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 4.5;
      } else {
        drawPdfText(doc, bs.noExpensesMsg, margin, cursorY + 3.5, {
          fontName: pdfFont,
          fontSize: 7.4,
          fontStyle: 'italic',
          color: [148, 163, 184]
        });
        cursorY += 7.5;
      }

      // D. Supplies / What Was Purchased
      ensureSpace(16);
      drawPdfText(doc, bs.suppliesPurchasedTitle, margin, cursorY, {
        fontName: pdfFont,
        fontSize: 8.2,
        fontStyle: 'bold',
        color: [217, 119, 6]
      });
      cursorY += 2.5;
      if (bSupplies.length > 0) {
        autoTable(doc, {
          startY: cursorY,
          head: [[bs.colDesc, bs.colQty, bs.colUnit, bs.colUnitPrice, bs.colState, bs.colNotes]],
          body: bSupplies.map((s) => [
            s.name,
            String(s.quantity || 1),
            s.unit || pdfT.unitDefault || 'un',
            s.estimatedPrice ? formatMoney(s.estimatedPrice, currencyCode) : '-',
            s.purchased ? bs.purchasedLabel : bs.pendingLabel,
            s.notes || '-'
          ]),
          theme: 'grid',
          styles: { fontSize: 7.2, font: pdfFont, cellPadding: 2 },
          headStyles: { fillColor: [217, 119, 6], textColor: [255, 255, 255], fontStyle: 'bold', font: pdfFont },
          columnStyles: { 1: { halign: 'center' }, 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'center' } },
          margin: { left: margin, right: margin, bottom: 18 },
          ...tableHooks
        });
        cursorY = ((doc as any).lastAutoTable?.finalY || cursorY) + 6;
      } else {
        drawPdfText(doc, bs.noSuppliesMsg, margin, cursorY + 3.5, {
          fontName: pdfFont,
          fontSize: 7.4,
          fontStyle: 'italic',
          color: [148, 163, 184]
        });
        cursorY += 8;
      }
    });
  }

  // 8. FOOTER ON EVERY PAGE
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addFooter(doc, i, totalPages);
  }

  const ymTag = periodMode === 'all' ? bs.fileHistoryTag : `${year}-${String(month + 1).padStart(2, '0')}`;
  const companyTag = normalizeForPdf(company.name || 'Atrios').replace(/[^a-zA-Z0-9]+/g, '_');
  const fileName = `${bs.filePrefix}_${companyTag}_${ymTag}.pdf`;
  doc.save(fileName);
  return fileName;
}
