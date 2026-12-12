import { Locale } from '../translations';

export interface MasterStrings {
  // Navigation & Top Bar
  navGroupOperations: string;
  navGroupCommerce: string;
  navGroupMedia: string;
  navGroupSystem: string;
  navClientRequests: string;
  navJobs: string;
  navProducts: string;
  navSendPush: string;
  navBanners: string;
  navHeroVideo: string;
  navAppUpdate: string;
  navBackup: string;
  menuLabel: string;
  menuHide: string;
  menuOpen: string;

  // Floating & Top Banners
  unlockAlertSingle: string;
  unlockAlertPlural: string;
  unlockBtnNow: string;
  pendingUnlockBannerBadge: string;
  pendingUnlockBannerTitle: string;
  viewUsersTableBtn: string;
  pendingStatusBadge: string;
  unlockNowBtn: string;
  sendMessageTooltip: string;

  // Quick Home Badges
  quickClientRequestsTitle: string;
  quickClientRequestsSub: string;
  quickMessagesTitle: string;
  quickMessagesSub: string;
  quickUsersTitle: string;
  quickUsersSub: string;

  // Users Tab
  onlineNowSuffix: string;
  unlockRequestsSuffix: string;
  newSignupsSuffix: string;
  hideNewUsersTooltip: string;
  unlockAttentionBanner: string;
  actionRequiredBadge: string;
  searchUsersPlaceholder: string;
  clearBtn: string;
  colOnlineStatus: string;
  onlineLabel: string;
  activeNow: string;
  offlineLabel: string;
  noRecord: string;
  neverAccessed: string;
  ago1Min: string;
  agoMins: string;
  agoHours: string;
  ago1Day: string;
  agoDays: string;
  ago30PlusDays: string;
  unlockRequestedBadge: string;
  newBadge: string;
  editNoteTooltip: string;
  unlockedLabel: string;
  lockedLabel: string;
  releaseAccessRequested: string;
  unlockTooltipReq: string;
  unlockTooltipLock: string;
  unlockTooltipUnlock: string;
  managePlanTooltip: string;
  notesWithNoteTooltip: string;
  addNotesTooltip: string;
  notesModalTitle: string;
  notesModalLabel: string;
  notesPlaceholder: string;
  notesPrivacyHint: string;
  saveNoteBtn: string;
  durationTest2Min: string;
  duration7Days: string;
  duration14Days: string;
  duration30Days: string;
  duration1Year: string;
  durationRevertFree: string;
  newPassPlaceholder: string;
  revertFreeAlert: string;
  planActivatedAlert: string;
  daysUnit: string;
  twoMinUnit: string;
  confirmBlockMsg: string;
  confirmReactivateMsg: string;
  passChangedSuccess: string;
  passChangeNetError: string;

  // Messages Tab
  searchUserPlaceholder: string;
  noUsersFound: string;
  usersBackBtn: string;
  switchUserLabel: string;
  notesBtnLabel: string;
  addNoteBtnLabel: string;
  clearChatTooltip: string;
  clearChatConfirm: string;
  unknownUser: string;
  chatFilterAll: string;
  chatFilterUsers: string;
  chatFilterAffiliates: string;
  chatAffiliateBadge: string;
  chatOpenAffiliatePanel: string;

  // Store & Products
  pendingSuffix: string;
  refreshBtn: string;
  colProduct: string;
  colQty: string;
  colCustom: string;
  colImage: string;
  colStatus: string;
  colNotes: string;
  colDelete: string;
  colActions: string;
  deleteOrderTooltip: string;
  deleteOrderConfirm: string;
  deleteOrderSuccess: string;
  deleteOrderError: string;
  noOrdersFound: string;
  statusPending: string;
  statusProcessing: string;
  statusCompleted: string;
  editProductTitle: string;
  newProductTitle: string;
  productCodeLabel: string;
  productNameLabel: string;
  productPriceLabel: string;
  productCategoryLabel: string;
  catApparel: string;
  catSafety: string;
  catTools: string;
  productDescLabel: string;
  productDescPlaceholder: string;
  mainPhotoLabel: string;
  uploadMainPhoto: string;
  extraPhotosLabel: string;
  addBtn: string;
  updateBtn: string;
  saveBtn: string;
  activeProductsTitle: string;
  syncAllBtn: string;
  diagBtn: string;
  noProductsFound: string;
  deleteProductConfirm: string;
  offlineBadge: string;
  cloudBadge: string;
  imgTooLarge500: string;

  // Push Tab
  pushHeader: string;
  otaBannerTitle: string;
  otaBannerDesc: string;
  openOtaBtn: string;
  fcmConfigLabel: string;
  pushTitleLabel: string;
  pushTitlePlaceholder: string;
  pushBodyLabel: string;
  pushBodyPlaceholder: string;
  emojiBtn: string;
  pushAudienceLabel: string;
  audAll: string;
  audFree: string;
  audAllPremium: string;
  audMonthly: string;
  audLanding: string;
  scheduleToggleTitle: string;
  scheduleToggleDesc: string;
  scheduleTimeLabel: string;
  testScreenBtn: string;
  confirmScheduleBtn: string;
  sendPhonesBtn: string;
  historyTitle: string;
  historyEmpty: string;
  deleteHistoryTooltip: string;
  deleteHistoryConfirm: string;
  scheduledTitle: string;
  scheduledEmpty: string;
  cancelScheduleTooltip: string;
  cancelScheduleConfirm: string;
  fireTimePrefix: string;
  phoneSimApp: string;
  phoneSimNow: string;
  phoneSimTitlePlaceholder: string;
  phoneSimBodyPlaceholder: string;
  phoneSimEmptyTitle: string;
  phoneSimEmptyDesc: string;
  phoneSimSwipe: string;
  pushFillFields: string;
  pushSetScheduleTime: string;
  pushScheduleSuccess: string;
  pushScheduleError: string;
  pushScheduleNetError: string;
  pushSentSuccess: string;
  pushScheduleCancelled: string;
  pushScheduleCancelError: string;
  pushScheduleCancelNetError: string;
  pushTestFillFields: string;
  pushNotSupported: string;
  pushDeniedAlert: string;
  mobileNotifTitle: string;
  mobileNotifSub: string;
  mobileNotifDesc: string;
  mobilePermStatus: string;
  permActive: string;
  permBlocked: string;
  permUnset: string;
  activateMobileBtn: string;
  testNotifBtn: string;
  pwaInstallHint: string;

  // Jobs Tab
  jobsTitle: string;
  jobsSubtitle: string;
  filterAll: string;
  filterPending: string;
  filterApproved: string;
  filterAdjustment: string;
  filterRejected: string;
  noJobsTitle: string;
  noJobsDesc: string;
  statusApproved: string;
  statusAdjustment: string;
  statusRejected: string;
  startPrefix: string;
  durationPrefix: string;
  descLabel: string;
  contactPrefix: string;
  feedbackLabel: string;
  candidatesJsonTitle: string;
  jsonEmptyBadge: string;
  jsonValidBadge: string;
  jsonInvalidBadge: string;
  candidateSingular: string;
  candidatePlural: string;
  jsonPlaceholder: string;
  jsonHint: string;
  saveCandidatesJobBtn: string;
  jsonPreviewTitle: string;
  clickFullProfile: string;
  noName: string;
  viewProfileBtn: string;
  telPrefix: string;
  expYearsPrefix: string;
  yearsUnit: string;
  permitBadge: string;
  licenseBadge: string;
  constructionExpBadge: string;
  savedCandidatesTitle: string;
  viewSheetBtn: string;
  removeCandidateTooltip: string;
  removeCandidateConfirm: string;
  approveBtn: string;
  adjustBtn: string;
  rejectBtn: string;
  publishedPrefix: string;
  deleteJobBtn: string;
  deleteJobConfirm: string;
  deleteJobSuccess: string;
  jobModalAdjustTitle: string;
  jobModalRejectTitle: string;
  jobFeedbackLabel: string;
  jobFeedbackPlaceholder: string;
  confirmNotifyBtn: string;
  candEmailLabel: string;
  candPhoneLabel: string;
  candQualTitle: string;
  candPermitLabel: string;
  candLicenseLabel: string;
  candExpLabel: string;
  candExpTimeLabel: string;
  candDocTypeLabel: string;
  candCoverLetterLabel: string;
  yesCheck: string;
  noNotIndicated: string;
  notSpecified: string;
  closeSheetBtn: string;
  jsonInvalidAlert: string;
  jobSavedAlert: string;

  // Client Requests Tab
  crTitle: string;
  crPendingSuffix: string;
  crSubtitle: string;
  crRefreshBtn: string;
  crSearchPlaceholder: string;
  crAllStatuses: string;
  crStatusOpen: string;
  crStatusInProgress: string;
  crStatusCompleted: string;
  crStatusCancelled: string;
  crAllCategories: string;
  catRemodel: string;
  catPainting: string;
  catElectric: string;
  catPlumbing: string;
  catCarpentry: string;
  catNewBuild: string;
  catDrywall: string;
  catRoofing: string;
  catGarden: string;
  catOther: string;
  crEmptyTitle: string;
  crEmptyDesc: string;
  crUnknownLocation: string;
  crSubmittedPrefix: string;
  crViewDetailsBtn: string;
  crDeleteTooltip: string;
  crDeleteConfirm: string;
  crModalSubmittedAt: string;
  crModalDescTitle: string;
  crModalClientName: string;
  crModalPhone: string;
  crModalEmail: string;
  crModalLocation: string;
  crNotProvided: string;
  crModalPhotos: string;
  crModalChangeStatus: string;
  closeBtn: string;

  // Subcomponents: OTA Update Manager
  otaBadge: string;
  otaTitle: string;
  otaSubtitle: string;
  otaActiveVersion: string;
  otaNotTriggered: string;
  otaTarget: string;
  otaTargetVal: string;
  otaForceBtn: string;
  otaUpdatingBtn: string;
  otaSuccessTitle: string;
  otaErrorPrefix: string;
  otaConfirm: string;
  otaHowItWorks: string;
  otaStep1: string;
  otaStep2: string;
  otaStep3: string;

  // Subcomponents: Backup Manager
  bkBadge: string;
  bkTitle: string;
  bkSubtitle: string;
  bkDownloadBtn: string;
  bkDownloadingBtn: string;
  bkRestoreBtn: string;
  bkRestoringBtn: string;
  bkLastBackup: string;
  bkNever: string;
  bkCloudTablesTitle: string;
  bkCompanies: string;
  bkBudgets: string;
  bkJobs: string;
  bkCandidates: string;
  bkClientRequests: string;
  bkProducts: string;
  bkOrders: string;
  bkRestoreConfirm: string;
  bkBackupSuccess: string;
  bkRestoreSuccess: string;
  bkRestoreError: string;
  bkInvalidFile: string;
  bkSecurityTitle: string;
  bkSecurityDesc: string;

  // Subcomponents: Hero Video Settings
  hvBadge: string;
  hvTitle: string;
  hvSubtitle: string;
  hvDesktopTitle: string;
  hvDesktopDesc: string;
  hvMobileTitle: string;
  hvMobileDesc: string;
  hvUploadBtn: string;
  hvUploadingBtn: string;
  hvUrlLabel: string;
  hvUrlPlaceholder: string;
  hvSaveBtn: string;
  hvSavingBtn: string;
  hvRemoveBtn: string;
  hvResetBtn: string;
  hvPreviewTitle: string;
  hvNoVideo: string;
  hvActiveBadge: string;
  hvDefaultBadge: string;
  hvConfirmReset: string;
  hvSaveSuccess: string;
  hvSaveError: string;
  hvUploadSuccess: string;
  hvUploadError: string;
  hvInvalidFile: string;

  // Subcomponents: Intro Banners Settings
  ibBadge: string;
  ibTitle: string;
  ibSubtitle: string;
  ibLivePreviewBtn: string;
  ibNewBannerBtn: string;
  ibSyncActive: string;
  ibFormNewTitle: string;
  ibFormEditTitle: string;
  ibTagLabel: string;
  ibTagColorLabel: string;
  ibTitleLabel: string;
  ibDescLabel: string;
  ibHighlightsLabel: string;
  ibAddHighlightBtn: string;
  ibHighlightPlaceholder: string;
  ibAccentColorLabel: string;
  ibMobileImgTitle: string;
  ibMobileImgDesc: string;
  ibDesktopImgTitle: string;
  ibDesktopImgDesc: string;
  ibUploadMobilePrompt: string;
  ibUploadDesktopPrompt: string;
  ibUploadingLabel: string;
  ibMobileReady: string;
  ibDesktopReady: string;
  ibClickToChange: string;
  ibDirectUrlLabel: string;
  ibMockupSectionLabel: string;
  ibMockupBadgePlaceholder: string;
  ibMockupHeadlinePlaceholder: string;
  ibStatusLabel: string;
  ibStatusSub: string;
  ibActivePill: string;
  ibHiddenPill: string;
  ibCancelBtn: string;
  ibSaveBtn: string;
  ibSavingBtn: string;
  ibListTitle: string;
  ibOrderHint: string;
  ibRestoreDefaultsBtn: string;
  ibEmptyTitle: string;
  ibEmptyDesc: string;
  ibEditBtn: string;
  ibActivateBtn: string;
  ibDeactivateBtn: string;
  ibDeleteTooltip: string;
  ibConfirmDelete: string;
  ibConfirmRestore: string;
  ibValidationError: string;
  ibSaveSuccess: string;
  ibSaveError: string;
  ibUploadError: string;
  ibDeleteError: string;
  ibMobileBadge: string;
  ibDesktopBadge: string;
  ibMockupBadge: string;

  // 3-Day Refund / Experimental Period Verification
  refundBannerTitle: string;
  refundBannerDesc: string;
  refundFilterAll: string;
  refundFilterEligible: string;
  refundFilterExpired: string;
  refundEligibleBadge: string;
  refundExpiredBadge: string;
  refundFreeBadge: string;
  refundRemainingPrefix: string;
  refundExpiredAgoPrefix: string;
  refundDaysShort: string;
  refundHoursShort: string;
  refundPurchasePrefix: string;
  refundChatEligibleBadge: string;
  refundChatExpiredBadge: string;
  refundCheckTooltip: string;
  refundModalTitle: string;
  refundVerdictEligibleTitle: string;
  refundVerdictEligibleDesc: string;
  refundVerdictExpiredTitle: string;
  refundVerdictExpiredDesc: string;
  refundVerdictFreeTitle: string;
  refundVerdictFreeDesc: string;
  refundPurchaseDateLabel: string;
  refundDeadlineLabel: string;
  refundTimeStatusLabel: string;
  refundAmountLabel: string;
  refundSourceLabel: string;
  refundSourceStripe: string;
  refundSourceCalculated: string;
  refundSourceManual: string;
  refundSourceAffiliateLog: string;
  refundRecordManualBtn: string;
  refundRecordManualConfirm: string;
  refundRecordManualSuccess: string;
  refundManualNoteEntry: string;
}

export const MASTER_PT_PT: MasterStrings = {
  navGroupOperations: 'Operação & Suporte',
  navGroupCommerce: 'Loja & Comercial',
  navGroupMedia: 'Comunicação & Mídia',
  navGroupSystem: 'Sistema & Dados',
  navClientRequests: 'Obras & Clientes',
  navJobs: 'Vagas de Trabalho',
  navProducts: 'Produtos',
  navSendPush: 'Disparar Push',
  navBanners: 'Banners Tela Cheia',
  navHeroVideo: 'Vídeos Landing',
  navAppUpdate: 'Atualizar App (OTA)',
  navBackup: 'Backup Base de Dados',
  menuLabel: 'Menu:',
  menuHide: 'Recolher',
  menuOpen: 'Abrir',

  unlockAlertSingle: '1 Empresa Solicitou Desbloqueio',
  unlockAlertPlural: 'Empresas Solicitaram Desbloqueio',
  unlockBtnNow: 'Desbloquear Agora',
  pendingUnlockBannerBadge: 'SOLICITAÇÃO(ÕES) DE DESBLOQUEIO PENDENTE(S)',
  pendingUnlockBannerTitle: 'Atenção: Os utilizadores abaixo solicitaram desbloqueio para editar dados nas Definições:',
  viewUsersTableBtn: 'Ver Tabela de Utilizadores →',
  pendingStatusBadge: 'PENDENTE',
  unlockNowBtn: 'DESBLOQUEAR AGORA',
  sendMessageTooltip: 'Enviar Mensagem ao Utilizador',

  quickClientRequestsTitle: 'Obras & Clientes',
  quickClientRequestsSub: 'Pedidos Pendentes',
  quickMessagesTitle: 'Mensagens',
  quickMessagesSub: 'Mensagens Não Lidas',
  quickUsersTitle: 'Utilizadores',
  quickUsersSub: 'Novos / Pendentes',

  onlineNowSuffix: 'Online agora',
  unlockRequestsSuffix: 'Solicitação(ões) de Desbloqueio',
  newSignupsSuffix: 'Novo(s) Registo(s)',
  hideNewUsersTooltip: 'Ocultar aviso de novos utilizadores',
  unlockAttentionBanner: 'utilizador(es) na lista abaixo solicitaram DESBLOQUEIO dos dados!',
  actionRequiredBadge: 'Ação Necessária 🚨',
  searchUsersPlaceholder: 'Pesquisar por nome, email, ID ou notas pessoais...',
  clearBtn: 'Limpar',
  colOnlineStatus: 'Status Online',
  onlineLabel: 'Online',
  activeNow: 'Ativo agora',
  offlineLabel: 'Offline',
  noRecord: 'Sem registo',
  neverAccessed: 'Nunca acedeu',
  ago1Min: 'Há 1 min',
  agoMins: 'Há {n} min',
  agoHours: 'Há {n} h',
  ago1Day: 'Há 1 dia',
  agoDays: 'Há {n} dias',
  ago30PlusDays: 'Há +30 dias',
  unlockRequestedBadge: 'SOLICITOU DESBLOQUEIO',
  newBadge: 'NOVO',
  editNoteTooltip: 'Clique para editar nota pessoal',
  unlockedLabel: 'DESBLOQUEADO',
  lockedLabel: 'BLOQUEADO',
  releaseAccessRequested: 'LIBERAR ACESSO (SOLICITADO) 🔑',
  unlockTooltipReq: 'Clique para Liberar Acesso ao Utilizador',
  unlockTooltipLock: 'Clique para Bloquear Acesso',
  unlockTooltipUnlock: 'Clique para Desbloquear Acesso',
  managePlanTooltip: 'Gerir Período / Alterar Plano (Raio ⚡)',
  notesWithNoteTooltip: 'Notas Pessoais (Com Nota)',
  addNotesTooltip: 'Adicionar Notas Pessoais',
  notesModalTitle: 'Notas Pessoais do Utilizador',
  notesModalLabel: 'Notas Privadas da Administração Master',
  notesPlaceholder: 'Escreva aqui observações ou notas pessoais sobre este utilizador (ex: cliente preferencial, detalhes do projeto, acordos, etc)...',
  notesPrivacyHint: '* Estas notas são privadas e visíveis apenas no Painel Master.',
  saveNoteBtn: 'Guardar Nota',
  durationTest2Min: '⚡ Teste Rápido (2 Minutos)',
  duration7Days: '7 Dias',
  duration14Days: '14 Dias',
  duration30Days: '30 Dias (1 Mês)',
  duration1Year: '1 Ano',
  durationRevertFree: '❌ Reverter para Plano Grátis (Bloquear)',
  newPassPlaceholder: 'Nova Senha',
  revertFreeAlert: 'Plano de {name} revertido para Grátis (Bloqueado).',
  planActivatedAlert: 'Plano/Período ativado para {name} por {dur}.',
  daysUnit: 'Dias',
  twoMinUnit: '2 Minutos (Teste Rápido)',
  confirmBlockMsg: 'Tem a certeza que deseja SUSPENDER a conta de "{name}"?\n\nO utilizador ficará impedido de aceder à conta até ser reativado.',
  confirmReactivateMsg: 'Deseja REATIVAR a conta de "{name}"?',
  passChangedSuccess: 'Senha alterada com sucesso!',
  passChangeNetError: 'Erro de rede ao alterar a senha.',

  searchUserPlaceholder: 'Pesquisar utilizador...',
  noUsersFound: 'Nenhum utilizador encontrado',
  usersBackBtn: 'Utilizadores',
  switchUserLabel: 'Trocar utilizador',
  notesBtnLabel: 'Notas 📝',
  addNoteBtnLabel: '+ Nota',
  clearChatTooltip: 'Limpar conversa',
  clearChatConfirm: 'Tem certeza que deseja apagar todas as mensagens desta conversa?',
  unknownUser: 'Desconhecido',
  chatFilterAll: 'Todos',
  chatFilterUsers: 'Utilizadores',
  chatFilterAffiliates: 'Afiliados',
  chatAffiliateBadge: 'Afiliado',
  chatOpenAffiliatePanel: 'Ver Afiliado',

  pendingSuffix: 'Pendentes',
  refreshBtn: 'Atualizar',
  colProduct: 'Produto',
  colQty: 'Qtd',
  colCustom: 'Personalização',
  colImage: 'Imagem',
  colStatus: 'Status',
  colNotes: 'Observações',
  colDelete: 'Excluir',
  colActions: 'Ações',
  deleteOrderTooltip: 'Excluir Solicitação',
  deleteOrderConfirm: 'Tem certeza que deseja excluir esta solicitação de orçamento?',
  deleteOrderSuccess: 'Solicitação excluída com sucesso!',
  deleteOrderError: 'Erro ao excluir solicitação.',
  noOrdersFound: 'Nenhum pedido encontrado',
  statusPending: 'Pendente',
  statusProcessing: 'Em Processamento',
  statusCompleted: 'Concluído',
  editProductTitle: 'Editar Produto',
  newProductTitle: 'Novo Produto',
  productCodeLabel: 'Código do Produto',
  productNameLabel: 'Nome do Produto',
  productPriceLabel: 'Preço (Opcional)',
  productCategoryLabel: 'Categoria',
  catApparel: 'Vestuário',
  catSafety: 'Segurança',
  catTools: 'Ferramentas',
  productDescLabel: 'Descrição',
  productDescPlaceholder: 'Descrição do produto...',
  mainPhotoLabel: 'Foto Principal',
  uploadMainPhoto: 'Upload Foto Principal',
  extraPhotosLabel: 'Fotos Adicionais (Máx 5)',
  addBtn: 'Add',
  updateBtn: 'Atualizar',
  saveBtn: 'Salvar',
  activeProductsTitle: 'Produtos Ativos',
  syncAllBtn: 'Sincronizar Tudo',
  diagBtn: 'Diagnóstico',
  noProductsFound: 'Nenhum produto cadastrado',
  deleteProductConfirm: 'Tem certeza que deseja excluir este produto?',
  offlineBadge: 'Offline',
  cloudBadge: 'Cloud',
  imgTooLarge500: 'A imagem é muito grande! Por favor, use uma imagem com menos de 500KB.',

  pushHeader: 'Disparar Alertas em Massa (Push)',
  otaBannerTitle: 'Atualização do App Sem Reinstalar (OTA)',
  otaBannerDesc: 'Precisa forçar todos os telemóveis e navegadores a carregar o código mais recente?',
  openOtaBtn: 'Abrir Painel OTA',
  fcmConfigLabel: 'Configuração do Firebase Cloud Messaging:',
  pushTitleLabel: 'Título da Notificação',
  pushTitlePlaceholder: 'Ex: Nova funcionalidade disponível! 🚀',
  pushBodyLabel: 'Corpo da Mensagem',
  pushBodyPlaceholder: 'Ex: Atualize o aplicativo PWA nos seus dispositivos para desfrutar da nova funcionalidade de orçamentos.',
  emojiBtn: 'Emoji',
  pushAudienceLabel: 'Público-Alvo das Notificações',
  audAll: 'Todos os Clientes',
  audFree: 'Plano Grátis',
  audAllPremium: 'Todos Premium',
  audMonthly: 'Premium Mensal',
  audLanding: 'Visitantes / Landing',
  scheduleToggleTitle: 'Agendar Notificação?',
  scheduleToggleDesc: 'Programe um dia e horário específicos para disparo automático',
  scheduleTimeLabel: 'Data e Hora de Disparo',
  testScreenBtn: 'Testar no meu Ecrã',
  confirmScheduleBtn: 'Confirmar Agendamento',
  sendPhonesBtn: 'Disparar para os Telemóveis',
  historyTitle: 'Histórico de Campanhas Enviadas nesta Sessão',
  historyEmpty: 'Nenhuma mensagem disparada recentemente.',
  deleteHistoryTooltip: 'Excluir do Histórico',
  deleteHistoryConfirm: 'Tem a certeza que deseja excluir esta notificação do histórico?',
  scheduledTitle: 'Agendamentos de Push Ativos',
  scheduledEmpty: 'Nenhum agendamento ativo no momento.',
  cancelScheduleTooltip: 'Cancelar Agendamento',
  cancelScheduleConfirm: 'Tem a certeza que deseja cancelar este agendamento?',
  fireTimePrefix: 'Disparo:',
  phoneSimApp: 'Átrios App',
  phoneSimNow: 'Agora mesmo',
  phoneSimTitlePlaceholder: 'Título da Notificação',
  phoneSimBodyPlaceholder: 'Digite ao lado para testar...',
  phoneSimEmptyTitle: 'Telemóvel do Cliente',
  phoneSimEmptyDesc: 'Insira o texto para testar a entrega no telemóvel.',
  phoneSimSwipe: '🔒 Deslize para abrir o aplicativo',
  pushFillFields: 'Por favor, preencha o título e a mensagem!',
  pushSetScheduleTime: 'Por favor, defina a data e a hora do agendamento!',
  pushScheduleSuccess: 'Notificação agendada com sucesso!',
  pushScheduleError: 'Erro ao agendar notificação.',
  pushScheduleNetError: 'Erro de rede ao agendar.',
  pushSentSuccess: 'Notificação enviada com sucesso em tempo real com logotipo!',
  pushScheduleCancelled: 'Agendamento cancelado com sucesso!',
  pushScheduleCancelError: 'Erro ao cancelar agendamento.',
  pushScheduleCancelNetError: 'Erro de rede ao cancelar agendamento.',
  pushTestFillFields: 'Por favor, insira o título de teste e a mensagem!',
  pushNotSupported: 'O seu telemóvel ou navegador não suporta notificações nativas.',
  pushDeniedAlert: 'As notificações foram negadas. Por favor ative-as nas definições do seu dispositivo ou navegador.',
  mobileNotifTitle: 'Notificações no Telemóvel',
  mobileNotifSub: 'Alertas em Tempo Real com Logotipo',
  mobileNotifDesc: 'Receba notificações diretamente no ecrã bloqueado do seu telemóvel quando houver novos registos e mensagens de suporte.',
  mobilePermStatus: 'Estado das Permissões',
  permActive: 'Ativo ✅',
  permBlocked: 'Bloqueado ⚠️',
  permUnset: 'Não Configurado 🔔',
  activateMobileBtn: 'Ativar no Telemóvel',
  testNotifBtn: 'Testar Notificação',
  pwaInstallHint: 'Nota: Certifique-se de que instalou o aplicativo (PWA) no seu telemóvel para receber notificações em segundo plano!',

  jobsTitle: 'Aprovação de Vagas de Trabalho',
  jobsSubtitle: 'Gerencie e analise as oportunidades de trabalho submetidas pelas empresas no Átrios Build para a rede Átrios Work.',
  filterAll: 'Todas',
  filterPending: 'Pendentes',
  filterApproved: 'Aprovadas',
  filterAdjustment: 'Ajuste Solicitado',
  filterRejected: 'Desaprovadas',
  noJobsTitle: 'Nenhuma vaga nesta categoria',
  noJobsDesc: 'Não existem vagas de trabalho com o estado selecionado.',
  statusApproved: 'Aprovada',
  statusAdjustment: 'Ajuste Solicitado',
  statusRejected: 'Desaprovada',
  startPrefix: 'Início:',
  durationPrefix: 'Duração:',
  descLabel: 'Descrição',
  contactPrefix: 'Contacto:',
  feedbackLabel: 'Observações / Ajustes solicitados:',
  candidatesJsonTitle: 'Candidatos (Código JSON)',
  jsonEmptyBadge: 'Nenhum JSON inserido',
  jsonValidBadge: '✓ JSON Válido',
  jsonInvalidBadge: '⚠️ Digitando / JSON Incompleto',
  candidateSingular: 'candidato',
  candidatePlural: 'candidatos',
  jsonPlaceholder: 'Cole aqui o código JSON dos candidatos interessados...',
  jsonHint: 'Salva os candidatos diretamente na tabela candidates e na vaga.',
  saveCandidatesJobBtn: 'Salvar Candidato(s) & Vaga',
  jsonPreviewTitle: 'Pré-Visualização do JSON',
  clickFullProfile: 'Clique para ver ficha completa',
  noName: 'Sem Nome',
  viewProfileBtn: 'Ver Perfil',
  telPrefix: 'Tel:',
  expYearsPrefix: 'Exp:',
  yearsUnit: 'anos',
  permitBadge: 'Permissão Residência',
  licenseBadge: 'Carta Condução',
  constructionExpBadge: 'Exp. Construção',
  savedCandidatesTitle: "Candidatos Guardados na Tabela 'candidates'",
  viewSheetBtn: 'Ver Ficha',
  removeCandidateTooltip: 'Remover Candidato',
  removeCandidateConfirm: 'Remover candidato {name} da tabela candidates?',
  approveBtn: 'Aprovar',
  adjustBtn: 'Ajuste',
  rejectBtn: 'Rejeitar',
  publishedPrefix: 'Publicado:',
  deleteJobBtn: 'Excluir Vaga',
  deleteJobConfirm: 'Excluir esta vaga de trabalho permanentemente?',
  deleteJobSuccess: 'Vaga excluída com sucesso!',
  jobModalAdjustTitle: 'Solicitar Ajuste na Vaga',
  jobModalRejectTitle: 'Desaprovar Vaga de Trabalho',
  jobFeedbackLabel: 'Descreva o motivo ou a informação que o utilizador precisa de ajustar:',
  jobFeedbackPlaceholder: 'Ex: Por favor indique se o alojamento está incluído e adicione um número de contacto direto...',
  confirmNotifyBtn: 'Confirmar e Notificar Utilizador',
  candEmailLabel: 'Email',
  candPhoneLabel: 'Telefone',
  candQualTitle: 'Informações e Qualificações',
  candPermitLabel: 'Permissão de Residência:',
  candLicenseLabel: 'Carta de Condução:',
  candExpLabel: 'Exp. em Construção:',
  candExpTimeLabel: 'Tempo de Experiência:',
  candDocTypeLabel: 'Tipo de Documento:',
  candCoverLetterLabel: 'Apresentação / Carta de Motivação',
  yesCheck: 'Sim ✓',
  noNotIndicated: 'Não / Não indicado',
  notSpecified: 'Não especificado',
  closeSheetBtn: 'Fechar Ficha',
  jsonInvalidAlert: '⚠️ Não foi possível guardar. Verifique se o código JSON tem fecho de aspas/chaves válido.',
  jobSavedAlert: '✅ Vaga guardada com sucesso!',

  crTitle: 'Pedidos de Obras e Serviços de Particulares',
  crPendingSuffix: 'Pendente(s)',
  crSubtitle: 'Gerencie e acompanhe todos os pedidos de orçamento submetidos por clientes particulares na Landing Page.',
  crRefreshBtn: 'Atualizar Lista',
  crSearchPlaceholder: 'Pesquisar por título, cliente, cidade...',
  crAllStatuses: 'Todos os Estados',
  crStatusOpen: 'Aberto (Disponível)',
  crStatusInProgress: 'Em Andamento',
  crStatusCompleted: 'Concluído',
  crStatusCancelled: 'Cancelado',
  crAllCategories: 'Todas as Categorias',
  catRemodel: 'Remodelação Geral',
  catPainting: 'Pintura & Acabamentos',
  catElectric: 'Eletricidade',
  catPlumbing: 'Canalização & Plumber',
  catCarpentry: 'Carpintaria & Portas/Janelas',
  catNewBuild: 'Construção do Zero',
  catDrywall: 'Pladur & Tetos Falsos',
  catRoofing: 'Telhados & Coberturas',
  catGarden: 'Jardins & Exteriores',
  catOther: 'Outro Serviço',
  crEmptyTitle: 'Nenhum pedido registado ainda',
  crEmptyDesc: 'Os pedidos submetidos por clientes particulares na Landing Page aparecerão aqui em tempo real.',
  crUnknownLocation: 'Local não indicado',
  crSubmittedPrefix: 'Submetido:',
  crViewDetailsBtn: 'Ver Detalhes',
  crDeleteTooltip: 'Eliminar Pedido',
  crDeleteConfirm: 'Deseja excluir o pedido de "{name}"?',
  crModalSubmittedAt: 'Submetido em',
  crModalDescTitle: 'Descrição da Obra / Serviço',
  crModalClientName: 'Nome do Cliente',
  crModalPhone: 'Telemóvel',
  crModalEmail: 'Email',
  crModalLocation: 'Localização / Cidade',
  crNotProvided: 'Não fornecido',
  crModalPhotos: 'Fotografias Anexadas',
  crModalChangeStatus: 'Alterar Estado do Pedido',
  closeBtn: 'Fechar',

  otaBadge: 'Atualização Remota Global (OTA)',
  otaTitle: 'Atualizar App em Todos os Dispositivos',
  otaSubtitle: 'Force todos os PWAs e navegadores ativos a recarregar instantaneamente a versão mais recente sem reinstalar.',
  otaActiveVersion: 'Versão Ativa:',
  otaNotTriggered: 'Nenhuma ainda',
  otaTarget: 'Alvo:',
  otaTargetVal: 'Todos os utilizadores e afiliados',
  otaForceBtn: 'Forçar Atualização Global Agora',
  otaUpdatingBtn: 'A enviar comando...',
  otaSuccessTitle: 'Comando enviado com sucesso! Todos os dispositivos estão a atualizar.',
  otaErrorPrefix: 'Erro:',
  otaConfirm: 'Tem a certeza que deseja forçar a atualização imediata do aplicativo em todos os telemóveis e computadores conectados?\n\nTodos os ecrãs irão recarregar automaticamente com a versão mais recente.',
  otaHowItWorks: 'Como funciona a atualização sem reinstalar:',
  otaStep1: '1. O comando grava um novo carimbo de versão no servidor e envia um sinal em tempo real.',
  otaStep2: '2. O Service Worker limpa os caches antigos em segundo plano nos telemóveis.',
  otaStep3: '3. O aplicativo recarrega automaticamente mostrando as novidades aos utilizadores.',

  bkBadge: 'Segurança & Recuperação Global',
  bkTitle: 'Backup & Restauro da Base de Dados',
  bkSubtitle: 'Exporte uma cópia integral de todas as tabelas do Supabase para ficheiro JSON ou restaure dados de um backup anterior.',
  bkDownloadBtn: 'Transferir Backup Completo (.json)',
  bkDownloadingBtn: 'A exportar tabelas...',
  bkRestoreBtn: 'Restaurar a partir de Backup',
  bkRestoringBtn: 'A restaurar dados...',
  bkLastBackup: 'Último backup local:',
  bkNever: 'Nunca efetuado nesta sessão',
  bkCloudTablesTitle: 'Tabelas Incluídas no Backup Global',
  bkCompanies: 'Empresas / Utilizadores',
  bkBudgets: 'Orçamentos',
  bkJobs: 'Vagas de Trabalho',
  bkCandidates: 'Candidatos',
  bkClientRequests: 'Obras & Clientes',
  bkProducts: 'Produtos da Loja',
  bkOrders: 'Pedidos da Loja',
  bkRestoreConfirm: 'ATENÇÃO: Restaurar um backup irá inserir ou atualizar registos na base de dados em nuvem e no cache local.\n\nDeseja continuar com o restauro?',
  bkBackupSuccess: 'Backup completo transferido com sucesso!',
  bkRestoreSuccess: 'Restauro concluído com sucesso! Os dados foram sincronizados.',
  bkRestoreError: 'Erro ao restaurar backup:',
  bkInvalidFile: 'Ficheiro de backup inválido ou corrompido.',
  bkSecurityTitle: 'Proteção Anti-Perda de Dados',
  bkSecurityDesc: 'Recomendamos exportar um backup semanal antes de alterações estruturais ou limpezas de base de dados.',

  hvBadge: 'Landing Page • Hero Media',
  hvTitle: 'Vídeos de Fundo da Landing Page',
  hvSubtitle: 'Configure vídeos MP4 dedicados para Computador (Widescreen) e Telemóvel (Vertical) exibidos na secção principal.',
  hvDesktopTitle: 'Vídeo para Computador (Desktop 16:9)',
  hvDesktopDesc: 'Recomendado: MP4 leve (H.264), resolução 1920x1080.',
  hvMobileTitle: 'Vídeo para Telemóvel (Mobile 9:16)',
  hvMobileDesc: 'Recomendado: MP4 vertical otimizado para carregamento rápido em 4G/5G.',
  hvUploadBtn: 'Carregar Vídeo MP4',
  hvUploadingBtn: 'A enviar vídeo...',
  hvUrlLabel: 'Ou cole o URL direto do vídeo MP4:',
  hvUrlPlaceholder: 'https://.../video.mp4',
  hvSaveBtn: 'Guardar Alterações de Vídeo',
  hvSavingBtn: 'A guardar...',
  hvRemoveBtn: 'Remover',
  hvResetBtn: 'Restaurar Padrão',
  hvPreviewTitle: 'Pré-Visualização Ativa',
  hvNoVideo: 'Nenhum vídeo personalizado configurado (usando animação/vídeo padrão).',
  hvActiveBadge: 'Personalizado Ativo',
  hvDefaultBadge: 'Padrão do Sistema',
  hvConfirmReset: 'Deseja remover os vídeos personalizados e voltar ao padrão da Landing Page?',
  hvSaveSuccess: 'Vídeos da Landing Page guardados e sincronizados com sucesso!',
  hvSaveError: 'Erro ao guardar configuração de vídeos.',
  hvUploadSuccess: 'Vídeo carregado com sucesso!',
  hvUploadError: 'Erro ao carregar o ficheiro de vídeo.',
  hvInvalidFile: 'Por favor, selecione um ficheiro de vídeo válido (MP4, WebM).',

  ibBadge: 'Landing Page • Apresentação',
  ibTitle: 'Banners de Apresentação em Tela Cheia',
  ibSubtitle: 'Personalize os slides exibidos na entrada em tela cheia para visitantes (suporte para imagens Mobile e Desktop independentes).',
  ibLivePreviewBtn: 'Pré-visualizar Tela Cheia',
  ibNewBannerBtn: 'Novo Banner',
  ibSyncActive: 'Sincronizado com Supabase',
  ibFormNewTitle: 'Criar Novo Banner de Tela Cheia',
  ibFormEditTitle: 'Editar Banner de Tela Cheia',
  ibTagLabel: 'Etiqueta (Tag)',
  ibTagColorLabel: 'Estilo da Etiqueta',
  ibTitleLabel: 'Título Principal (Suporta Quebras de Linha)',
  ibDescLabel: 'Descrição do Banner',
  ibHighlightsLabel: 'Destaques / Benefícios (Máx 4)',
  ibAddHighlightBtn: '+ Adicionar',
  ibHighlightPlaceholder: 'Ex: Orçamentos profissionais em PDF',
  ibAccentColorLabel: 'Cor de Destaque',
  ibMobileImgTitle: 'Imagem Vertical (Telemóvel)',
  ibMobileImgDesc: 'Opcional. Exibida em smartphones (proporção 9:16).',
  ibDesktopImgTitle: 'Imagem Horizontal (Computador)',
  ibDesktopImgDesc: 'Opcional. Exibida em monitores Widescreen (proporção 16:9).',
  ibUploadMobilePrompt: 'Upload de Banner para Telemóvel',
  ibUploadDesktopPrompt: 'Upload de Banner para Computador',
  ibUploadingLabel: 'A otimizar e enviar para o Supabase...',
  ibMobileReady: '✓ Banner de telemóvel pronto e sincronizado',
  ibDesktopReady: '✓ Banner de computador pronto e sincronizado',
  ibClickToChange: 'Clique para alterar a imagem',
  ibDirectUrlLabel: 'Ou URL direto:',
  ibMockupSectionLabel: 'Etiqueta & Headline do Card Visual (Fallback)',
  ibMockupBadgePlaceholder: 'Ex: NOVO PEDIDO DISPONÍVEL',
  ibMockupHeadlinePlaceholder: 'Ex: Remodelação Geral de Moradia T3',
  ibStatusLabel: 'Status do Banner',
  ibStatusSub: 'Visível na apresentação tela cheia',
  ibActivePill: '🟢 Ativo',
  ibHiddenPill: '⚪ Oculto',
  ibCancelBtn: 'Cancelar',
  ibSaveBtn: 'Salvar no Supabase',
  ibSavingBtn: 'A Salvar no Supabase...',
  ibListTitle: 'Banners Cadastrados',
  ibOrderHint: '• A ordem abaixo é a mesma exibida na apresentação',
  ibRestoreDefaultsBtn: 'Restaurar Padrões',
  ibEmptyTitle: 'Nenhum banner cadastrado',
  ibEmptyDesc: 'Clique no botão abaixo para restaurar os 4 banners originais de tela cheia ou criar um novo.',
  ibEditBtn: 'Editar',
  ibActivateBtn: 'Ativar',
  ibDeactivateBtn: 'Desativar',
  ibDeleteTooltip: 'Excluir banner',
  ibConfirmDelete: 'Tem certeza que deseja excluir o banner "{title}"?',
  ibConfirmRestore: 'Deseja restaurar os 4 banners originais de apresentação? Isto substituirá a lista atual.',
  ibValidationError: 'Por favor, preencha a Etiqueta, Título e Descrição do banner.',
  ibSaveSuccess: 'Banner guardado e sincronizado com sucesso!',
  ibSaveError: 'Erro ao salvar banner. Tente novamente.',
  ibUploadError: 'Erro ao processar ou enviar a imagem.',
  ibDeleteError: 'Erro ao excluir banner.',
  ibMobileBadge: 'Mobile',
  ibDesktopBadge: 'Computador (Desktop)',
  ibMockupBadge: 'Mockup',

  refundBannerTitle: 'Regra de Estorno Manual (Período Experimental de 3 Dias)',
  refundBannerDesc: 'Clientes que compram um plano pago (Anual/Mensal) têm até 3 dias corridos após a compra para cancelar e solicitar estorno manual. Passado o prazo de 3 dias, o cliente perde o direito ao estorno.',
  refundFilterAll: 'Todos',
  refundFilterEligible: 'Dentro de 3d (Direito a Estorno)',
  refundFilterExpired: 'Passou de 3d (Sem Estorno)',
  refundEligibleBadge: 'Tem Direito a Estorno (3d)',
  refundExpiredBadge: 'Sem Estorno (> 3 dias)',
  refundFreeBadge: 'Plano Grátis',
  refundRemainingPrefix: 'Restam',
  refundExpiredAgoPrefix: 'Compra há',
  refundDaysShort: 'd',
  refundHoursShort: 'h',
  refundPurchasePrefix: 'Compra:',
  refundChatEligibleBadge: 'Estorno 3d: TEM DIREITO',
  refundChatExpiredBadge: 'Estorno 3d: EXPIRADO',
  refundCheckTooltip: 'Verificar direito a estorno manual (3 dias)',
  refundModalTitle: 'Verificação de Direito a Estorno Manual (3 Dias)',
  refundVerdictEligibleTitle: 'TEM DIREITO A ESTORNO MANUAL',
  refundVerdictEligibleDesc: 'Este cliente ainda está dentro do período experimental de 3 dias corridos após a compra. Caso solicite o cancelamento, tem direito ao estorno manual.',
  refundVerdictExpiredTitle: 'NÃO TEM DIREITO A ESTORNO',
  refundVerdictExpiredDesc: 'Já passaram mais de 3 dias corridos desde a data da compra. De acordo com o regulamento, o cliente não pode mais solicitar estorno.',
  refundVerdictFreeTitle: 'CONTA GRÁTIS / SEM PAGAMENTO ATIVO',
  refundVerdictFreeDesc: 'Esta conta encontra-se no Plano Grátis ou não possui pagamento registado para estorno.',
  refundPurchaseDateLabel: 'Data & Hora da Compra',
  refundDeadlineLabel: 'Prazo Limite (3 Dias)',
  refundTimeStatusLabel: 'Situação do Prazo',
  refundAmountLabel: 'Plano & Valor Registado',
  refundSourceLabel: 'Origem da Compra',
  refundSourceStripe: 'Pagamento Stripe Confirmado',
  refundSourceCalculated: 'Estimado pela validade do plano',
  refundSourceManual: 'Ativação Manual pelo Master',
  refundSourceAffiliateLog: 'Registo de Compra (Afiliado)',
  refundRecordManualBtn: 'Registar Estorno Manual & Reverter p/ Grátis',
  refundRecordManualConfirm: 'Confirmar o estorno manual para "{name}"?\n\nA conta voltará para o Plano Grátis e eventual comissão de afiliado desta compra será automaticamente anulada.',
  refundRecordManualSuccess: 'Estorno manual registado! A conta de "{name}" foi revertida para Grátis e eventual comissão foi anulada.',
  refundManualNoteEntry: '[Estorno manual registado em {date}]'
};

export const MASTER_PT_BR: MasterStrings = {
  ...MASTER_PT_PT,
  navBanners: 'Banners Tela Cheia',
  menuHide: 'Recolher',
  navBackup: 'Backup Banco de Dados',
  pendingUnlockBannerTitle: 'Atenção: Os usuários abaixo solicitaram desbloqueio para editar dados nas Definições:',
  viewUsersTableBtn: 'Ver Tabela de Usuários →',
  sendMessageTooltip: 'Enviar Mensagem ao Usuário',
  quickUsersTitle: 'Usuários',
  unlockAttentionBanner: 'usuário(s) na lista abaixo solicitaram DESBLOQUEIO dos dados!',
  hideNewUsersTooltip: 'Ocultar aviso de novos usuários',
  neverAccessed: 'Nunca acessou',
  notesModalTitle: 'Notas Pessoais do Usuário',
  notesPlaceholder: 'Escreva aqui observações ou notas pessoais sobre este usuário...',
  saveNoteBtn: 'Salvar Nota',
  confirmBlockMsg: 'Tem certeza que deseja SUSPENDER a conta de "{name}"?\n\nO usuário ficará impedido de acessar a conta até ser reativado.',
  confirmReactivateMsg: 'Deseja REATIVAR a conta de "{name}"?',
  searchUserPlaceholder: 'Pesquisar usuário...',
  chatFilterUsers: 'Usuários',
  noUsersFound: 'Nenhum usuário encontrado',
  usersBackBtn: 'Usuários',
  switchUserLabel: 'Trocar usuário',
  deleteOrderConfirm: 'Tem certeza que deseja excluir esta solicitação de orçamento?',
  testScreenBtn: 'Testar na minha Tela',
  sendPhonesBtn: 'Disparar para os Celulares',
  phoneSimEmptyTitle: 'Celular do Cliente',
  phoneSimEmptyDesc: 'Insira o texto para testar a entrega no celular.',
  pushNotSupported: 'Seu celular ou navegador não suporta notificações nativas.',
  mobileNotifTitle: 'Notificações no Celular',
  mobileNotifDesc: 'Receba notificações diretamente na tela bloqueada do seu celular quando houver novos cadastros e mensagens.',
  activateMobileBtn: 'Ativar no Celular',
  pwaInstallHint: 'Nota: Certifique-se de que instalou o aplicativo (PWA) no seu celular para receber notificações em segundo plano!',
  contactPrefix: 'Contato:',
  jobFeedbackLabel: 'Descreva o motivo ou a informação que o usuário precisa ajustar:',
  confirmNotifyBtn: 'Confirmar e Notificar Usuário',
  candPhoneLabel: 'Telefone',
  crModalPhone: 'Celular',
  bkBadge: 'Segurança & Recuperação Global',
  bkTitle: 'Backup & Restauração do Banco de Dados',
  bkDownloadBtn: 'Baixar Backup Completo (.json)',
  bkRestoreBtn: 'Restaurar a partir de Backup',
  bkRestoreConfirm: 'ATENÇÃO: Restaurar um backup irá inserir ou atualizar registros no banco de dados na nuvem e no cache local.\n\nDeseja continuar?',
  bkBackupSuccess: 'Backup completo baixado com sucesso!',
  bkRestoreSuccess: 'Restauração concluída com sucesso! Os dados foram sincronizados.',
  hvMobileTitle: 'Vídeo para Celular (Mobile 9:16)',
  hvSaveSuccess: 'Vídeos da Landing Page salvos e sincronizados com sucesso!',
  ibMobileImgTitle: 'Imagem Vertical (Celular)',
  ibUploadMobilePrompt: 'Upload de Banner para Celular',
  ibMobileReady: '✓ Banner de celular pronto e sincronizado',
  ibSaveSuccess: 'Banner salvo e sincronizado com sucesso!',
  refundBannerDesc: 'Clientes que compram um plano pago (Anual/Mensal) têm até 3 dias corridos após a compra para cancelar e solicitar estorno manual. Passado o prazo de 3 dias, o cliente não tem mais direito a estorno.',
  refundVerdictFreeDesc: 'Esta conta está no Plano Grátis ou não possui pagamento registrado para estorno.',
  refundAmountLabel: 'Plano & Valor Registrado',
  refundSourceAffiliateLog: 'Registro de Compra (Afiliado)',
  refundRecordManualBtn: 'Registrar Estorno Manual & Reverter p/ Grátis',
  refundRecordManualConfirm: 'Confirmar o estorno manual para "{name}"?\n\nA conta voltará para o Plano Grátis e eventual comissão de afiliado desta compra será automaticamente cancelada.',
  refundRecordManualSuccess: 'Estorno manual registrado! A conta de "{name}" foi revertida para Grátis e eventual comissão foi cancelada.',
  refundManualNoteEntry: '[Estorno manual registrado em {date}]'
};

export type MasterLocaleMap = Record<Locale, MasterStrings>;
