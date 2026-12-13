import { Locale } from '../translations';
import { buildExtraAffiliateTranslations } from './affiliateExtraLocales';

export interface AffiliateTranslationSet {
  // Navigation & Shared
  portalBadge: string;
  portalTitle: string;
  portalSubtitle: string;
  backToHome: string;
  logout: string;
  refresh: string;
  loading: string;
  close: string;
  cancel: string;
  save: string;
  searchPlaceholder: string;

  // Type Labels
  typeIndividual: string;
  typeIndividualDesc: string;
  typeStore: string;
  typeStoreDesc: string;

  // Auth (Login & Register)
  tabLogin: string;
  tabRegister: string;
  loginTitle: string;
  loginSubtitle: string;
  registerTitle: string;
  registerSubtitle: string;
  accountTypeLabel: string;
  fullNameLabel: string;
  contactNameLabel: string;
  storeNameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  documentLabelIndividual: string;
  documentLabelStore: string;
  passwordLabel: string;
  loginBtn: string;
  registerBtn: string;
  authSuccessRegistered: string;
  authErrorGeneric: string;
  accountDisabledError: string;

  // Push Activation
  pushActiveTitle: string;
  pushActiveDesc: string;
  pushInactiveTitle: string;
  pushInactiveDesc: string;
  activatePushBtn: string;
  pushTestHint: string;

  // Code & QR Sharing
  referralCenterTitle: string;
  referralCenterDesc: string;
  uniqueCodeLabel: string;
  referralLinkLabel: string;
  copyCodeBtn: string;
  copyLinkBtn: string;
  copiedFeedback: string;
  downloadQrBtn: string;
  qrCaption: string;

  // Stats / KPIs
  statTotalSignups: string;
  statFreeSignups: string;
  statMonthlySales: string;
  statAnnualSales: string;
  statActivePaid: string;

  // Referrals Table
  referralsSectionTitle: string;
  referralsSectionDesc: string;
  filterAll: string;
  filterActive: string;
  filterFree: string;
  filterCancelled: string;
  filterExpired: string;
  filterBlocked: string;
  colUser: string;
  colSignupDate: string;
  colPlan: string;
  colStatus: string;
  colValue: string;
  colRenewal: string;
  emptyReferralsTitle: string;
  emptyReferralsDesc: string;

  // Plans & Statuses
  planFree: string;
  planMonthly: string;
  planAnnual: string;
  statusActive: string;
  statusFree: string;
  statusCancelled: string;
  statusExpired: string;
  statusBlocked: string;

  // Signup Referral Input (Company Signup Form)
  signupReferralLabel: string;
  signupReferralPlaceholder: string;
  signupReferralValid: string;
  signupReferralInvalid: string;
  signupReferralChecking: string;

  // Landing & Login Links
  landingNavLink: string;
  landingHeroPrompt: string;
  landingHeroLink: string;
  landingFooterTitle: string;
  landingFooterLink: string;

  // Master Panel Affiliates Section
  masterTabLabel: string;
  masterTitle: string;
  masterSubtitle: string;
  masterSectionIndividuals: string;
  masterSectionStores: string;
  masterNoIndividuals: string;
  masterNoStores: string;
  masterTotalAffiliates: string;
  masterTotalReferrals: string;
  masterTotalPaidSales: string;
  masterViewDashboardBtn: string;
  masterActivateBtn: string;
  masterDeactivateBtn: string;
  masterDeleteBtn: string;
  masterConfirmDelete: string;
  masterStatusEnabled: string;
  masterStatusDisabled: string;
  masterDetailTitle: string;
  masterDocumentInfo: string;
  masterCreatedAt: string;
  masterOnlyRegisterNotice: string;
  masterCreateAffiliateBtn: string;
  masterCreateTitle: string;
  masterCreateSubtitle: string;
  masterCreateSuccess: string;
  initialLocaleLabel: string;
  commissionRateLabel: string;
  payoutDetailsLabel: string;
  payoutDetailsPlaceholder: string;
  statCommissionPending: string;
  statCommissionPaid: string;
  colCommission: string;
  commissionPaidBadge: string;
  commissionPendingBadge: string;
  commissionNoneBadge: string;
  payCommissionBtn: string;
  markUnpaidBtn: string;
  payAllPendingBtn: string;
  paymentNotePlaceholder: string;
  saveCommissionSettingsBtn: string;
  commissionSavedFeedback: string;
  paidOnLabel: string;

  // Support Chat
  chatButton: string;
  chatTitle: string;
  chatSubtitle: string;
  chatPlaceholder: string;
  chatSend: string;
  chatEmpty: string;
  chatSupportTeam: string;
  chatYou: string;
  chatTranslatedLabel: string;
  chatAskQuestion: string;

  // Self-managed Affiliate Payout Details & Confirmation Modal
  payoutSelfManagedTitle: string;
  payoutSelfManagedDesc: string;
  payoutSaveBtn: string;
  payoutSavedSuccess: string;
  payoutLastUpdatedLabel: string;
  payoutNotSetLabel: string;
  payoutEmptyError: string;
  payoutSelfFilledMasterBadge: string;
  payoutMasterReadOnlyNote: string;
  payoutConfirmModalTitle: string;
  payoutConfirmModalQuestion: string;
  payoutConfirmModalWarning: string;
  payoutConfirmModalCancel: string;
  payoutConfirmModalConfirm: string;
}

const ptPT: AffiliateTranslationSet = {
  portalBadge: 'Programa de Afiliados Átrios',
  portalTitle: 'Portal de Afiliados & Parceiros',
  portalSubtitle: 'Partilhe o seu código ou QR Code único e acompanhe em tempo real todos os cadastros, planos e vendas.',
  backToHome: 'Voltar ao Início',
  logout: 'Terminar Sessão',
  refresh: 'Atualizar Dados',
  loading: 'A carregar painel do afiliado...',
  close: 'Fechar',
  cancel: 'Cancelar',
  save: 'Guardar',
  searchPlaceholder: 'Pesquisar por nome, email ou ID...',

  typeIndividual: 'Pessoa Física',
  typeIndividualDesc: 'Profissionais independentes, consultores e promotores.',
  typeStore: 'Loja / Empresa',
  typeStoreDesc: 'Lojas de materiais, drogarias, stands e parceiros comerciais.',

  tabLogin: 'Entrar como Afiliado',
  tabRegister: 'Criar Conta de Afiliado',
  loginTitle: 'Acesso à Área do Afiliado',
  loginSubtitle: 'Entre com o seu email e senha para consultar o seu QR Code, vendas e indicações.',
  registerTitle: 'Registo de Novo Afiliado',
  registerSubtitle: 'Escolha se é Pessoa Física ou Loja e receba na hora o seu código e QR Code exclusivo.',
  accountTypeLabel: 'Tipo de Afiliado',
  fullNameLabel: 'Nome Completo',
  contactNameLabel: 'Nome do Responsável',
  storeNameLabel: 'Nome da Loja / Empresa',
  emailLabel: 'Email',
  phoneLabel: 'Telemóvel / WhatsApp',
  documentLabelIndividual: 'NIF / CPF (Opcional)',
  documentLabelStore: 'NIF / CNPJ da Loja (Opcional)',
  passwordLabel: 'Senha de Acesso',
  loginBtn: 'Aceder ao Meu Painel',
  registerBtn: 'Gerar Código e Criar Conta',
  authSuccessRegistered: 'Conta de afiliado criada com sucesso!',
  authErrorGeneric: 'Não foi possível autenticar. Verifique os dados inseridos.',
  accountDisabledError: 'A sua conta de afiliado está temporariamente desativada.',

  pushActiveTitle: 'Notificações de Cadastros e Vendas Ativas',
  pushActiveDesc: 'Receberá um aviso push no seu dispositivo (mesmo com a aplicação fechada) sempre que alguém se registar ou comprar um plano com o seu código.',
  pushInactiveTitle: 'Ative os Avisos de Novas Vendas',
  pushInactiveDesc: 'Ative as notificações para receber em tempo real alertas de novos cadastros gratuitos, vendas mensais e vendas anuais.',
  activatePushBtn: 'Ativar Notificações Push',
  pushTestHint: 'As notificações são entregues no idioma selecionado acima.',

  referralCenterTitle: 'O Seu Código e QR Code Exclusivo',
  referralCenterDesc: 'Quando um novo utilizador ler este QR Code ou introduzir o seu código no registo, todas as adesões e vendas ficam ligadas à sua conta.',
  uniqueCodeLabel: 'Código Único',
  referralLinkLabel: 'Ligação Direta de Cadastro',
  copyCodeBtn: 'Copiar Código',
  copyLinkBtn: 'Copiar Ligação',
  copiedFeedback: 'Copiado!',
  downloadQrBtn: 'Descarregar QR Code',
  qrCaption: 'Aponte a câmara para registar com este afiliado',

  statTotalSignups: 'Total de Cadastros',
  statFreeSignups: 'Plano Grátis',
  statMonthlySales: 'Vendas Mensais',
  statAnnualSales: 'Vendas Anuais',
  statActivePaid: 'Assinaturas Ativas',

  referralsSectionTitle: 'Utilizadores & Vendas por Indicação',
  referralsSectionDesc: 'Consulte cada empresa ou utilizador registado através do seu código ou QR Code e o estado atual da assinatura.',
  filterAll: 'Todos',
  filterActive: 'Ativas',
  filterFree: 'Grátis',
  filterCancelled: 'Canceladas',
  filterExpired: 'Expiradas',
  filterBlocked: 'Suspensas',
  colUser: 'Utilizador / Empresa',
  colSignupDate: 'Data de Registo',
  colPlan: 'Plano',
  colStatus: 'Estado da Assinatura',
  colValue: 'Valor',
  colRenewal: 'Validade / Renovação',
  emptyReferralsTitle: 'Ainda sem cadastros por indicação',
  emptyReferralsDesc: 'Partilhe o seu QR Code na loja ou envie a ligação direta aos seus clientes para começar a acompanhar as vendas aqui.',

  planFree: 'Grátis',
  planMonthly: 'Mensal',
  planAnnual: 'Anual',
  statusActive: 'Ativa',
  statusFree: 'Plano Grátis',
  statusCancelled: 'Cancelada',
  statusExpired: 'Expirada',
  statusBlocked: 'Suspensa',

  signupReferralLabel: 'Código de Afiliado / Parceiro (Opcional)',
  signupReferralPlaceholder: 'Ex: AF-XXXXXX ou LJ-XXXXXX',
  signupReferralValid: 'Código validado:',
  signupReferralInvalid: 'Código de afiliado não encontrado ou inativo.',
  signupReferralChecking: 'A validar código...',

  landingNavLink: 'Afiliados',
  landingHeroPrompt: 'É loja ou parceiro?',
  landingHeroLink: 'Portal de Afiliados',
  landingFooterTitle: 'Parcerias',
  landingFooterLink: 'Programa de Afiliados',

  masterTabLabel: 'Afiliados',
  masterTitle: 'Gestão de Afiliados & Parceiros',
  masterSubtitle: 'Consulte separadamente afiliados Pessoa Física e Lojas, com acesso completo aos QR Codes, cadastros e estado das assinaturas.',
  masterSectionIndividuals: 'Afiliados Pessoa Física',
  masterSectionStores: 'Afiliados Lojas / Empresas',
  masterNoIndividuals: 'Ainda não existem afiliados Pessoa Física registados.',
  masterNoStores: 'Ainda não existem Lojas registadas como afiliadas.',
  masterTotalAffiliates: 'Total de Afiliados',
  masterTotalReferrals: 'Cadastros Totais',
  masterTotalPaidSales: 'Vendas Atribuidas',
  masterViewDashboardBtn: 'Ver Painel Completo',
  masterActivateBtn: 'Ativar',
  masterDeactivateBtn: 'Desativar',
  masterDeleteBtn: 'Eliminar',
  masterConfirmDelete: 'Tem a certeza que deseja eliminar este afiliado e o respetivo histórico?',
  masterStatusEnabled: 'Ativo',
  masterStatusDisabled: 'Inativo',
  masterDetailTitle: 'Página Dedicada do Afiliado',
  masterDocumentInfo: 'Documento / NIF',
  masterCreatedAt: 'Registado em',
  masterOnlyRegisterNotice: 'O registo de novos afiliados (Pessoa Física ou Lojas) é realizado exclusivamente pela administração Master.',
  masterCreateAffiliateBtn: 'Novo Afiliado',
  masterCreateTitle: 'Cadastrar Novo Afiliado',
  masterCreateSubtitle: 'Crie uma conta Pessoa Física ou Loja e gere na hora o código único e QR Code do afiliado.',
  masterCreateSuccess: 'Afiliado cadastrado com sucesso!',
  initialLocaleLabel: 'Idioma do Afiliado',
  commissionRateLabel: 'Comissão (%)',
  payoutDetailsLabel: 'Dados de Pagamento (IBAN / MBWay / PIX)',
  payoutDetailsPlaceholder: 'Ex: PT50..., MBWay +351..., PIX...',
  statCommissionPending: 'Comissão Pendente',
  statCommissionPaid: 'Comissão Paga',
  colCommission: 'Comissão & Pagamento',
  commissionPaidBadge: 'Comissão Paga',
  commissionPendingBadge: 'Pendente',
  commissionNoneBadge: 'Sem comissão',
  payCommissionBtn: 'Pagar Comissão',
  markUnpaidBtn: 'Anular Pagamento',
  payAllPendingBtn: 'Pagar Todas Pendentes',
  paymentNotePlaceholder: 'Ref. transferência / IBAN / MBWay (opcional)',
  saveCommissionSettingsBtn: 'Guardar Taxa (%)',
  commissionSavedFeedback: 'Dados de comissão guardados!',
  paidOnLabel: 'Pago em',
  chatButton: 'Chat Suporte',
  chatTitle: 'Chat com Suporte Átrios',
  chatSubtitle: 'Tem alguma dúvida sobre comissões, links ou vendas? Fale connosco aqui.',
  chatPlaceholder: 'Escreva a sua dúvida aqui...',
  chatSend: 'Enviar',
  chatEmpty: 'Ainda não existem mensagens. Envie a sua dúvida e responderemos em breve!',
  chatSupportTeam: 'Suporte Átrios',
  chatYou: 'Você',
  chatTranslatedLabel: 'Traduzido automaticamente',
  chatAskQuestion: 'Tirar Dúvida no Chat',

  payoutSelfManagedTitle: 'Dados de Pagamento (IBAN / MBWay / PIX)',
  payoutSelfManagedDesc: 'Preencha ou atualize abaixo os seus dados para receber as suas comissões. A responsabilidade pela exatidão destes dados é exclusivamente sua.',
  payoutSaveBtn: 'Guardar Dados de Pagamento',
  payoutSavedSuccess: 'Dados de pagamento guardados e registados com sucesso!',
  payoutLastUpdatedLabel: 'Última alteração em',
  payoutNotSetLabel: 'Ainda não preenchido pelo afiliado',
  payoutEmptyError: 'Por favor, preencha os seus dados de pagamento (IBAN / MBWay / PIX).',
  payoutSelfFilledMasterBadge: 'Preenchido pelo afiliado',
  payoutMasterReadOnlyNote: 'Os dados de pagamento (IBAN / MBWay / PIX) são preenchidos exclusivamente pelo próprio afiliado no Portal de Afiliados.',
  payoutConfirmModalTitle: 'Confirme os Dados de Pagamento',
  payoutConfirmModalQuestion: 'Estes dados estão realmente corretos?',
  payoutConfirmModalWarning: 'O pagamento das comissões será realizado exatamente com estes dados. A Átrios não assume qualquer culpa ou responsabilidade caso os dados estejam errados.',
  payoutConfirmModalCancel: 'Voltar e Corrigir',
  payoutConfirmModalConfirm: 'Sim, Estão Corretos — Guardar'
};

const ptBR: AffiliateTranslationSet = {
  ...ptPT,
  portalSubtitle: 'Compartilhe o seu código ou QR Code único e acompanhe em tempo real todos os cadastros, planos e vendas.',
  logout: 'Sair',
  loading: 'Carregando painel do afiliado...',
  pushActiveDesc: 'Você receberá uma notificação push no dispositivo (mesmo com o app fechado) sempre que alguém se cadastrar ou comprar um plano com o seu código.',
  referralLinkLabel: 'Link Direto de Cadastro',
  copyLinkBtn: 'Copiar Link',
  downloadQrBtn: 'Baixar QR Code',
  referralCenterDesc: 'Quando um novo usuário escanear este QR Code ou digitar o seu código no cadastro, todas as adesões e vendas ficam vinculadas à sua conta.',
  emptyReferralsDesc: 'Compartilhe o seu QR Code na loja ou envie o link direto aos seus clientes para começar a acompanhar as vendas aqui.',
  signupReferralChecking: 'Validando código...',
  masterConfirmDelete: 'Tem certeza que deseja excluir este afiliado e todo o histórico?',
  masterOnlyRegisterNotice: 'O cadastro de novos afiliados (Pessoa Física ou Lojas) é realizado exclusivamente pela administração Master.',
  saveCommissionSettingsBtn: 'Salvar Taxa (%)',
  commissionSavedFeedback: 'Dados de comissão salvos!',
  chatSubtitle: 'Tem alguma dúvida sobre comissões, links ou vendas? Fale conosco aqui.',
  payoutSelfManagedDesc: 'Preencha ou atualize abaixo os seus dados para receber as suas comissões. A responsabilidade pela exatidão destes dados é exclusivamente sua.',
  payoutSaveBtn: 'Salvar Dados de Pagamento',
  payoutSavedSuccess: 'Dados de pagamento salvos e registrados com sucesso!',
  payoutConfirmModalConfirm: 'Sim, Estão Corretos — Salvar'
};

const enUS: AffiliateTranslationSet = {
  portalBadge: 'Átrios Affiliate Program',
  portalTitle: 'Affiliates & Partners Portal',
  portalSubtitle: 'Share your unique code or QR Code and track every signup, plan, and sale in real time.',
  backToHome: 'Back to Home',
  logout: 'Sign Out',
  refresh: 'Refresh Data',
  loading: 'Loading affiliate dashboard...',
  close: 'Close',
  cancel: 'Cancel',
  save: 'Save',
  searchPlaceholder: 'Search by name, email or ID...',

  typeIndividual: 'Individual',
  typeIndividualDesc: 'Independent professionals, consultants, and promoters.',
  typeStore: 'Store / Company',
  typeStoreDesc: 'Hardware stores, supply shops, showrooms, and retail partners.',

  tabLogin: 'Affiliate Sign In',
  tabRegister: 'Become an Affiliate',
  loginTitle: 'Affiliate Account Access',
  loginSubtitle: 'Sign in with your email and password to view your QR Code, sales, and referrals.',
  registerTitle: 'New Affiliate Registration',
  registerSubtitle: 'Choose Individual or Store and get your exclusive referral code and QR Code right away.',
  accountTypeLabel: 'Affiliate Type',
  fullNameLabel: 'Full Name',
  contactNameLabel: 'Contact Person Name',
  storeNameLabel: 'Store / Company Name',
  emailLabel: 'Email',
  phoneLabel: 'Phone / WhatsApp',
  documentLabelIndividual: 'Tax ID (Optional)',
  documentLabelStore: 'Store Tax / Business ID (Optional)',
  passwordLabel: 'Password',
  loginBtn: 'Open My Dashboard',
  registerBtn: 'Create Affiliate Account',
  authSuccessRegistered: 'Affiliate account created successfully!',
  authErrorGeneric: 'Unable to authenticate. Please verify your details.',
  accountDisabledError: 'Your affiliate account is currently disabled.',

  pushActiveTitle: 'Signup & Sales Push Alerts Enabled',
  pushActiveDesc: 'You will receive a push alert on this device (even with the app closed) whenever someone signs up or buys a plan using your code.',
  pushInactiveTitle: 'Enable Real-Time Sales Alerts',
  pushInactiveDesc: 'Turn on push notifications to be notified instantly of free signups, monthly sales, and annual sales.',
  activatePushBtn: 'Enable Push Notifications',
  pushTestHint: 'Alerts are delivered in the language selected above.',

  referralCenterTitle: 'Your Unique Code & QR Code',
  referralCenterDesc: 'When a new user scans this QR Code or enters your code during signup, every registration and subscription stays linked to your account.',
  uniqueCodeLabel: 'Unique Code',
  referralLinkLabel: 'Direct Signup Link',
  copyCodeBtn: 'Copy Code',
  copyLinkBtn: 'Copy Link',
  copiedFeedback: 'Copied!',
  downloadQrBtn: 'Download QR Code',
  qrCaption: 'Scan to register with this affiliate',

  statTotalSignups: 'Total Signups',
  statFreeSignups: 'Free Plan',
  statMonthlySales: 'Monthly Sales',
  statAnnualSales: 'Annual Sales',
  statActivePaid: 'Active Subscriptions',

  referralsSectionTitle: 'Referred Users & Sales',
  referralsSectionDesc: 'Review each company registered through your code or QR Code along with their current subscription status.',
  filterAll: 'All',
  filterActive: 'Active',
  filterFree: 'Free',
  filterCancelled: 'Cancelled',
  filterExpired: 'Expired',
  filterBlocked: 'Suspended',
  colUser: 'User / Company',
  colSignupDate: 'Signup Date',
  colPlan: 'Plan',
  colStatus: 'Subscription Status',
  colValue: 'Amount',
  colRenewal: 'Valid Until',
  emptyReferralsTitle: 'No referrals yet',
  emptyReferralsDesc: 'Display your QR Code at your store counter or send your direct link to clients to see registrations and sales here.',

  planFree: 'Free',
  planMonthly: 'Monthly',
  planAnnual: 'Annual',
  statusActive: 'Active',
  statusFree: 'Free Plan',
  statusCancelled: 'Cancelled',
  statusExpired: 'Expired',
  statusBlocked: 'Suspended',

  signupReferralLabel: 'Affiliate / Partner Code (Optional)',
  signupReferralPlaceholder: 'e.g. AF-XXXXXX or LJ-XXXXXX',
  signupReferralValid: 'Code verified:',
  signupReferralInvalid: 'Affiliate code not found or inactive.',
  signupReferralChecking: 'Verifying code...',

  landingNavLink: 'Affiliates',
  landingHeroPrompt: 'Store or partner?',
  landingHeroLink: 'Affiliate Portal',
  landingFooterTitle: 'Partners',
  landingFooterLink: 'Affiliate Program',

  masterTabLabel: 'Affiliates',
  masterTitle: 'Affiliates & Partners Management',
  masterSubtitle: 'View Individual Affiliates and Store Affiliates separately with full access to QR Codes, signups, and subscription statuses.',
  masterSectionIndividuals: 'Individual Affiliates',
  masterSectionStores: 'Store / Company Affiliates',
  masterNoIndividuals: 'No individual affiliates registered yet.',
  masterNoStores: 'No store affiliates registered yet.',
  masterTotalAffiliates: 'Total Affiliates',
  masterTotalReferrals: 'Total Referrals',
  masterTotalPaidSales: 'Attributed Sales',
  masterViewDashboardBtn: 'Open Full Page Data',
  masterActivateBtn: 'Activate',
  masterDeactivateBtn: 'Deactivate',
  masterDeleteBtn: 'Delete',
  masterConfirmDelete: 'Are you sure you want to delete this affiliate and its referral history?',
  masterStatusEnabled: 'Active',
  masterStatusDisabled: 'Inactive',
  masterDetailTitle: 'Dedicated Affiliate Page Data',
  masterDocumentInfo: 'Tax / Business ID',
  masterCreatedAt: 'Registered on',
  masterOnlyRegisterNotice: 'New affiliate accounts (Individual or Store) are created exclusively by the Master administration.',
  masterCreateAffiliateBtn: 'New Affiliate',
  masterCreateTitle: 'Register New Affiliate',
  masterCreateSubtitle: 'Create an Individual or Store affiliate account and immediately generate their unique code and QR Code.',
  masterCreateSuccess: 'Affiliate created successfully!',
  initialLocaleLabel: 'Affiliate Language',
  commissionRateLabel: 'Commission (%)',
  payoutDetailsLabel: 'Payout Details (IBAN / Bank / PayPal)',
  payoutDetailsPlaceholder: 'e.g. IBAN, PayPal email, bank info...',
  statCommissionPending: 'Pending Commission',
  statCommissionPaid: 'Paid Commission',
  colCommission: 'Commission & Payout',
  commissionPaidBadge: 'Paid',
  commissionPendingBadge: 'Pending',
  commissionNoneBadge: 'No commission',
  payCommissionBtn: 'Pay Commission',
  markUnpaidBtn: 'Undo Payout',
  payAllPendingBtn: 'Pay All Pending',
  paymentNotePlaceholder: 'Transfer ref / payout note (optional)',
  saveCommissionSettingsBtn: 'Save Commission Rate (%)',
  commissionSavedFeedback: 'Commission settings saved!',
  paidOnLabel: 'Paid on',
  chatButton: 'Support Chat',
  chatTitle: 'Chat with Átrios Support',
  chatSubtitle: 'Have a question about commissions, links, or sales? Message us here.',
  chatPlaceholder: 'Write your question here...',
  chatSend: 'Send',
  chatEmpty: 'No messages yet. Send your question and we will reply shortly!',
  chatSupportTeam: 'Átrios Support',
  chatYou: 'You',
  chatTranslatedLabel: 'Auto-translated',
  chatAskQuestion: 'Ask via Chat',

  payoutSelfManagedTitle: 'Payout Details (IBAN / Bank / PayPal)',
  payoutSelfManagedDesc: 'Enter or update your payout details below to receive your commissions. You are solely responsible for ensuring these details are accurate.',
  payoutSaveBtn: 'Save Payout Details',
  payoutSavedSuccess: 'Payout details saved and timestamped!',
  payoutLastUpdatedLabel: 'Last updated on',
  payoutNotSetLabel: 'Not yet filled in by the affiliate',
  payoutEmptyError: 'Please enter your payout details first.',
  payoutSelfFilledMasterBadge: 'Filled by affiliate',
  payoutMasterReadOnlyNote: 'Payout details (IBAN / MBWay / PIX) are filled in exclusively by the affiliate inside the Affiliate Portal.',
  payoutConfirmModalTitle: 'Confirm Your Payout Details',
  payoutConfirmModalQuestion: 'Are these payout details truly correct?',
  payoutConfirmModalWarning: 'All commission payments will be sent using these exact details. Átrios assumes no liability or responsibility if the provided details are incorrect.',
  payoutConfirmModalCancel: 'Review & Edit',
  payoutConfirmModalConfirm: 'Yes, They Are Correct — Save'
};

const esES: AffiliateTranslationSet = {
  portalBadge: 'Programa de Afiliados Átrios',
  portalTitle: 'Portal de Afiliados y Socios',
  portalSubtitle: 'Comparte tu código o QR Code único y sigue en tiempo real todos los registros, planes y ventas.',
  backToHome: 'Volver al Inicio',
  logout: 'Cerrar Sesión',
  refresh: 'Actualizar Datos',
  loading: 'Cargando panel del afiliado...',
  close: 'Cerrar',
  cancel: 'Cancelar',
  save: 'Guardar',
  searchPlaceholder: 'Buscar por nombre, email o ID...',

  typeIndividual: 'Persona Física',
  typeIndividualDesc: 'Profesionales independientes, consultores y promotores.',
  typeStore: 'Tienda / Empresa',
  typeStoreDesc: 'Tiendas de materiales, ferreterías, almacenes y socios comerciales.',

  tabLogin: 'Entrar como Afiliado',
  tabRegister: 'Crear Cuenta de Afiliado',
  loginTitle: 'Acceso al Área de Afiliado',
  loginSubtitle: 'Inicia sesión para consultar tu QR Code, ventas y registros recomendados.',
  registerTitle: 'Registro de Nuevo Afiliado',
  registerSubtitle: 'Elige si eres Persona Física o Tienda y obtén al instante tu código y QR Code exclusivo.',
  accountTypeLabel: 'Tipo de Afiliado',
  fullNameLabel: 'Nombre Completo',
  contactNameLabel: 'Nombre del Responsable',
  storeNameLabel: 'Nombre de la Tienda / Empresa',
  emailLabel: 'Correo Electrónico',
  phoneLabel: 'Teléfono / WhatsApp',
  documentLabelIndividual: 'NIF / DNI (Opcional)',
  documentLabelStore: 'CIF / NIF de la Tienda (Opcional)',
  passwordLabel: 'Contraseña',
  loginBtn: 'Entrar a Mi Panel',
  registerBtn: 'Crear Cuenta y Generar Código',
  authSuccessRegistered: '¡Cuenta de afiliado creada con éxito!',
  authErrorGeneric: 'No se pudo iniciar sesión. Verifica los datos.',
  accountDisabledError: 'Tu cuenta de afiliado está desactivada temporalmente.',

  pushActiveTitle: 'Notificaciones de Registros y Ventas Activas',
  pushActiveDesc: 'Recibirás una alerta push en tu dispositivo (incluso con la app cerrada) cada vez que alguien se registre o compre un plan con tu código.',
  pushInactiveTitle: 'Activa los Avisos de Nuevas Ventas',
  pushInactiveDesc: 'Activa las notificaciones para recibir alertas en tiempo real de registros gratuitos, ventas mensuales y ventas anuales.',
  activatePushBtn: 'Activar Notificaciones Push',
  pushTestHint: 'Las notificaciones se envían en el idioma seleccionado arriba.',

  referralCenterTitle: 'Tu Código y QR Code Exclusivo',
  referralCenterDesc: 'Cuando un nuevo usuario escanee este QR Code o ingrese tu código al registrarse, todas las altas y ventas quedarán asociadas a tu cuenta.',
  uniqueCodeLabel: 'Código Único',
  referralLinkLabel: 'Enlace Directo de Registro',
  copyCodeBtn: 'Copiar Código',
  copyLinkBtn: 'Copiar Enlace',
  copiedFeedback: '¡Copiado!',
  downloadQrBtn: 'Descargar QR Code',
  qrCaption: 'Escanea para registrarte con este afiliado',

  statTotalSignups: 'Total de Registros',
  statFreeSignups: 'Plan Gratis',
  statMonthlySales: 'Ventas Mensuales',
  statAnnualSales: 'Ventas Anuales',
  statActivePaid: 'Suscripciones Activas',

  referralsSectionTitle: 'Usuarios y Ventas por Código',
  referralsSectionDesc: 'Consulta cada usuario registrado mediante tu código o QR Code y el estado actual de su suscripción.',
  filterAll: 'Todos',
  filterActive: 'Activas',
  filterFree: 'Gratis',
  filterCancelled: 'Canceladas',
  filterExpired: 'Expiradas',
  filterBlocked: 'Suspendidas',
  colUser: 'Usuario / Empresa',
  colSignupDate: 'Fecha de Registro',
  colPlan: 'Plan',
  colStatus: 'Estado de Suscripción',
  colValue: 'Importe',
  colRenewal: 'Válido Hasta',
  emptyReferralsTitle: 'Aún sin registros por código',
  emptyReferralsDesc: 'Muestra tu QR Code en la tienda o comparte tu enlace directo para empezar a ver tus ventas aquí.',

  planFree: 'Gratis',
  planMonthly: 'Mensual',
  planAnnual: 'Anual',
  statusActive: 'Activa',
  statusFree: 'Plan Gratis',
  statusCancelled: 'Cancelada',
  statusExpired: 'Expirada',
  statusBlocked: 'Suspendida',

  signupReferralLabel: 'Código de Afiliado / Socio (Opcional)',
  signupReferralPlaceholder: 'Ej: AF-XXXXXX o LJ-XXXXXX',
  signupReferralValid: 'Código validado:',
  signupReferralInvalid: 'Código de afiliado no encontrado o inactivo.',
  signupReferralChecking: 'Validando código...',

  landingNavLink: 'Afiliados',
  landingHeroPrompt: '¿Eres tienda o socio?',
  landingHeroLink: 'Portal de Afiliados',
  landingFooterTitle: 'Socios',
  landingFooterLink: 'Programa de Afiliados',

  masterTabLabel: 'Afiliados',
  masterTitle: 'Gestión de Afiliados y Socios',
  masterSubtitle: 'Consulta por separado los afiliados Persona Física y Tiendas con acceso completo a sus páginas, QR Codes y ventas.',
  masterSectionIndividuals: 'Afiliados Persona Física',
  masterSectionStores: 'Afiliados Tiendas / Empresas',
  masterNoIndividuals: 'Aún no hay afiliados Persona Física registrados.',
  masterNoStores: 'Aún no hay Tiendas registradas como afiliadas.',
  masterTotalAffiliates: 'Total de Afiliados',
  masterTotalReferrals: 'Registros Totales',
  masterTotalPaidSales: 'Ventas Atribuidas',
  masterViewDashboardBtn: 'Ver Página Completa',
  masterActivateBtn: 'Activar',
  masterDeactivateBtn: 'Desactivar',
  masterDeleteBtn: 'Eliminar',
  masterConfirmDelete: '¿Seguro que deseas eliminar este afiliado y su historial?',
  masterStatusEnabled: 'Activo',
  masterStatusDisabled: 'Inactivo',
  masterDetailTitle: 'Datos Completos del Afiliado',
  masterDocumentInfo: 'Documento / NIF',
  masterCreatedAt: 'Registrado el',
  masterOnlyRegisterNotice: 'El registro de nuevos afiliados (Persona Física o Tiendas) lo realiza exclusivamente la administración Master.',
  masterCreateAffiliateBtn: 'Nuevo Afiliado',
  masterCreateTitle: 'Registrar Nuevo Afiliado',
  masterCreateSubtitle: 'Crea una cuenta Persona Física o Tienda y genera al instante su código único y QR Code.',
  masterCreateSuccess: '¡Afiliado registrado con éxito!',
  initialLocaleLabel: 'Idioma del Afiliado',
  commissionRateLabel: 'Comisión (%)',
  payoutDetailsLabel: 'Datos de Pago (IBAN / Bizum / PayPal)',
  payoutDetailsPlaceholder: 'Ej: ES00..., Bizum, PayPal...',
  statCommissionPending: 'Comisión Pendiente',
  statCommissionPaid: 'Comisión Pagada',
  colCommission: 'Comisión y Pago',
  commissionPaidBadge: 'Pagada',
  commissionPendingBadge: 'Pendiente',
  commissionNoneBadge: 'Sin comisión',
  payCommissionBtn: 'Pagar Comisión',
  markUnpaidBtn: 'Anular Pago',
  payAllPendingBtn: 'Pagar Todas Pendientes',
  paymentNotePlaceholder: 'Ref. transferencia / nota (opcional)',
  saveCommissionSettingsBtn: 'Guardar Tasa (%)',
  commissionSavedFeedback: '¡Datos de comisión guardados!',
  paidOnLabel: 'Pagado el',
  chatButton: 'Chat de Soporte',
  chatTitle: 'Chat con Soporte Átrios',
  chatSubtitle: '¿Tienes dudas sobre comisiones, enlaces o ventas? Escríbenos aquí.',
  chatPlaceholder: 'Escribe tu duda aquí...',
  chatSend: 'Enviar',
  chatEmpty: 'Aún no hay mensajes. ¡Envía tu duda y te responderemos pronto!',
  chatSupportTeam: 'Soporte Átrios',
  chatYou: 'Tú',
  chatTranslatedLabel: 'Traducido automáticamente',
  chatAskQuestion: 'Consultar por Chat',

  payoutSelfManagedTitle: 'Datos de Pago (IBAN / Bizum / PayPal)',
  payoutSelfManagedDesc: 'Introduce o actualiza tus datos de cobro para recibir tus comisiones. Eres el único responsable de la exactitud de estos datos.',
  payoutSaveBtn: 'Guardar Datos de Pago',
  payoutSavedSuccess: '¡Datos de pago guardados y registrados con éxito!',
  payoutLastUpdatedLabel: 'Última modificación el',
  payoutNotSetLabel: 'Aún no completado por el afiliado',
  payoutEmptyError: 'Por favor, introduce tus datos de pago.',
  payoutSelfFilledMasterBadge: 'Completado por el afiliado',
  payoutMasterReadOnlyNote: 'Los datos de pago son introducidos exclusivamente por el propio afiliado en el Portal de Afiliados.',
  payoutConfirmModalTitle: 'Confirma tus Datos de Pago',
  payoutConfirmModalQuestion: '¿Estos datos son realmente correctos?',
  payoutConfirmModalWarning: 'El pago de las comisiones se realizará exactamente con estos datos. Átrios no asume ninguna culpa ni responsabilidad si los datos son incorrectos.',
  payoutConfirmModalCancel: 'Volver y Corregir',
  payoutConfirmModalConfirm: 'Sí, Son Correctos — Guardar'
};

const frFR: AffiliateTranslationSet = {
  portalBadge: 'Programme d’Affiliation Átrios',
  portalTitle: 'Portail des Affiliés & Partenaires',
  portalSubtitle: 'Partagez votre code ou QR Code unique et suivez en temps réel toutes les inscriptions, formules et ventes.',
  backToHome: 'Retour à l’Accueil',
  logout: 'Déconnexion',
  refresh: 'Actualiser',
  loading: 'Chargement de l’espace affilié...',
  close: 'Fermer',
  cancel: 'Annuler',
  save: 'Enregistrer',
  searchPlaceholder: 'Rechercher par nom, email ou ID...',

  typeIndividual: 'Particulier',
  typeIndividualDesc: 'Professionnels indépendants, consultants et apporteurs d’affaires.',
  typeStore: 'Magasin / Entreprise',
  typeStoreDesc: 'Magasins de matériaux, quincailleries et partenaires commerciaux.',

  tabLogin: 'Connexion Affilié',
  tabRegister: 'Devenir Affilié',
  loginTitle: 'Accès Espace Affilié',
  loginSubtitle: 'Connectez-vous pour consulter votre QR Code, vos ventes et vos parrainages.',
  registerTitle: 'Inscription Nouvel Affilié',
  registerSubtitle: 'Choisissez Particulier ou Magasin et recevez immédiatement votre code et QR Code exclusif.',
  accountTypeLabel: 'Type d’Affilié',
  fullNameLabel: 'Nom Complet',
  contactNameLabel: 'Nom du Responsable',
  storeNameLabel: 'Nom du Magasin / Entreprise',
  emailLabel: 'Email',
  phoneLabel: 'Téléphone / WhatsApp',
  documentLabelIndividual: 'N° Fiscal / Pièce (Optionnel)',
  documentLabelStore: 'SIRET / TVA du Magasin (Optionnel)',
  passwordLabel: 'Mot de passe',
  loginBtn: 'Accéder à Mon Tableau de Bord',
  registerBtn: 'Créer Mon Compte Affilié',
  authSuccessRegistered: 'Compte affilié créé avec succès !',
  authErrorGeneric: 'Connexion impossible. Vérifiez vos identifiants.',
  accountDisabledError: 'Votre compte affilié est temporairement désactivé.',

  pushActiveTitle: 'Alertes Inscriptions & Ventes Activées',
  pushActiveDesc: 'Vous recevrez une notification push sur cet appareil (même application fermée) dès qu’un utilisateur s’inscrit ou achète avec votre code.',
  pushInactiveTitle: 'Activez les Alertes de Ventes',
  pushInactiveDesc: 'Activez les notifications push pour recevoir en temps réel les inscriptions gratuites et les ventes mensuelles ou annuelles.',
  activatePushBtn: 'Activer les Notifications Push',
  pushTestHint: 'Les notifications sont envoyées dans la langue choisie ci-dessus.',

  referralCenterTitle: 'Votre Code & QR Code Exclusif',
  referralCenterDesc: 'Lorsqu’un utilisateur scanne ce QR Code ou saisit votre code à l’inscription, chaque compte et abonnement reste associé au vôtre.',
  uniqueCodeLabel: 'Code Unique',
  referralLinkLabel: 'Lien Direct d’Inscription',
  copyCodeBtn: 'Copier le Code',
  copyLinkBtn: 'Copier le Lien',
  copiedFeedback: 'Copié !',
  downloadQrBtn: 'Télécharger le QR Code',
  qrCaption: 'Scannez pour vous inscrire via cet affilié',

  statTotalSignups: 'Total Inscriptions',
  statFreeSignups: 'Offre Gratuite',
  statMonthlySales: 'Ventes Mensuelles',
  statAnnualSales: 'Ventes Annuelles',
  statActivePaid: 'Abonnements Actifs',

  referralsSectionTitle: 'Utilisateurs & Ventes Parrainés',
  referralsSectionDesc: 'Consultez chaque compte inscrit via votre code ou QR Code et le statut en direct de son abonnement.',
  filterAll: 'Tous',
  filterActive: 'Actifs',
  filterFree: 'Gratuit',
  filterCancelled: 'Annulés',
  filterExpired: 'Expirés',
  filterBlocked: 'Suspendus',
  colUser: 'Utilisateur / Entreprise',
  colSignupDate: 'Date d’Inscription',
  colPlan: 'Offre',
  colStatus: 'Statut Abonnement',
  colValue: 'Montant',
  colRenewal: 'Validité',
  emptyReferralsTitle: 'Aucune inscription parrainée pour le moment',
  emptyReferralsDesc: 'Affichez votre QR Code en magasin ou partagez votre lien direct pour suivre vos ventes ici.',

  planFree: 'Gratuit',
  planMonthly: 'Mensuel',
  planAnnual: 'Annuel',
  statusActive: 'Actif',
  statusFree: 'Offre Gratuite',
  statusCancelled: 'Annulé',
  statusExpired: 'Expiré',
  statusBlocked: 'Suspendu',

  signupReferralLabel: 'Code Affilié / Partenaire (Optionnel)',
  signupReferralPlaceholder: 'Ex : AF-XXXXXX ou LJ-XXXXXX',
  signupReferralValid: 'Code validé :',
  signupReferralInvalid: 'Code affilié introuvable ou inactif.',
  signupReferralChecking: 'Vérification du code...',

  landingNavLink: 'Affiliés',
  landingHeroPrompt: 'Magasin ou partenaire ?',
  landingHeroLink: 'Portail Affiliés',
  landingFooterTitle: 'Partenaires',
  landingFooterLink: 'Programme d’Affiliation',

  masterTabLabel: 'Affiliés',
  masterTitle: 'Gestion des Affiliés & Partenaires',
  masterSubtitle: 'Consultez séparément les affiliés Particuliers et Magasins avec accès complet aux pages dédiées et abonnements.',
  masterSectionIndividuals: 'Affiliés Particuliers (Personne Physique)',
  masterSectionStores: 'Affiliés Magasins / Entreprises',
  masterNoIndividuals: 'Aucun affilié particulier inscrit pour le moment.',
  masterNoStores: 'Aucun magasin affilié inscrit pour le moment.',
  masterTotalAffiliates: 'Total Affiliés',
  masterTotalReferrals: 'Total Inscriptions',
  masterTotalPaidSales: 'Ventes Attribuées',
  masterViewDashboardBtn: 'Voir la Page Complète',
  masterActivateBtn: 'Activer',
  masterDeactivateBtn: 'Désactiver',
  masterDeleteBtn: 'Supprimer',
  masterConfirmDelete: 'Voulez-vous vraiment supprimer cet affilié et son historique ?',
  masterStatusEnabled: 'Actif',
  masterStatusDisabled: 'Inactif',
  masterDetailTitle: 'Données Complètes de l’Affilié',
  masterDocumentInfo: 'Document / N° Entreprise',
  masterCreatedAt: 'Inscrit le',
  masterOnlyRegisterNotice: 'L’inscription de nouveaux affiliés (Particuliers ou Magasins) est effectuée exclusivement par l’administration Master.',
  masterCreateAffiliateBtn: 'Nouvel Affilié',
  masterCreateTitle: 'Créer un Nouvel Affilié',
  masterCreateSubtitle: 'Créez un compte Particulier ou Magasin et générez immédiatement son code unique et son QR Code.',
  masterCreateSuccess: 'Affilié créé avec succès !',
  initialLocaleLabel: 'Langue de l’Affilié',
  commissionRateLabel: 'Commission (%)',
  payoutDetailsLabel: 'Coordonnées de Paiement (IBAN / PayPal)',
  payoutDetailsPlaceholder: 'Ex : FR76..., PayPal...',
  statCommissionPending: 'Commission en Attente',
  statCommissionPaid: 'Commission Versée',
  colCommission: 'Commission & Paiement',
  commissionPaidBadge: 'Payée',
  commissionPendingBadge: 'En attente',
  commissionNoneBadge: 'Aucune',
  payCommissionBtn: 'Payer Commission',
  markUnpaidBtn: 'Annuler Paiement',
  payAllPendingBtn: 'Tout Payer en Attente',
  paymentNotePlaceholder: 'Réf. virement / note (optionnel)',
  saveCommissionSettingsBtn: 'Enregistrer Taux (%)',
  commissionSavedFeedback: 'Paramètres de commission enregistrés !',
  paidOnLabel: 'Payée le',
  chatButton: 'Chat Support',
  chatTitle: 'Chat avec le Support Átrios',
  chatSubtitle: 'Une question sur vos commissions, liens ou ventes ? Écrivez-nous ici.',
  chatPlaceholder: 'Écrivez votre question ici...',
  chatSend: 'Envoyer',
  chatEmpty: 'Aucun message pour le moment. Envoyez votre question et nous vous répondrons rapidement !',
  chatSupportTeam: 'Support Átrios',
  chatYou: 'Vous',
  chatTranslatedLabel: 'Traduit automatiquement',
  chatAskQuestion: 'Poser une question',

  payoutSelfManagedTitle: 'Coordonnées de Paiement (IBAN / PayPal)',
  payoutSelfManagedDesc: 'Saisissez ou mettez à jour vos coordonnées bancaires pour recevoir vos commissions. Vous êtes seul responsable de leur exactitude.',
  payoutSaveBtn: 'Enregistrer les Coordonnées',
  payoutSavedSuccess: 'Coordonnées enregistrées et horodatées avec succès !',
  payoutLastUpdatedLabel: 'Dernière modification le',
  payoutNotSetLabel: 'Pas encore renseigné par l’affilié',
  payoutEmptyError: 'Veuillez saisir vos coordonnées de paiement.',
  payoutSelfFilledMasterBadge: 'Saisi par l’affilié',
  payoutMasterReadOnlyNote: 'Les coordonnées de paiement sont saisies exclusivement par l’affilié depuis son Portail Affilié.',
  payoutConfirmModalTitle: 'Confirmez vos Coordonnées de Paiement',
  payoutConfirmModalQuestion: 'Ces informations sont-elles vraiment exactes ?',
  payoutConfirmModalWarning: 'Le versement des commissions sera effectué uniquement vers ces coordonnées. Átrios décline toute responsabilité en cas d’erreur dans les données fournies.',
  payoutConfirmModalCancel: 'Vérifier et Corriger',
  payoutConfirmModalConfirm: 'Oui, Elles Sont Exactes — Enregistrer'
};

const itIT: AffiliateTranslationSet = {
  portalBadge: 'Programma Affiliati Átrios',
  portalTitle: 'Portale Affiliati e Partner',
  portalSubtitle: 'Condividi il tuo codice o QR Code univoco e monitora in tempo reale iscrizioni, piani e vendite.',
  backToHome: 'Torna alla Home',
  logout: 'Esci',
  refresh: 'Aggiorna Dati',
  loading: 'Caricamento pannello affiliato...',
  close: 'Chiudi',
  cancel: 'Annulla',
  save: 'Salva',
  searchPlaceholder: 'Cerca per nome, email o ID...',

  typeIndividual: 'Persona Fisica',
  typeIndividualDesc: 'Professionisti indipendenti, consulenti e promotori.',
  typeStore: 'Negozio / Azienda',
  typeStoreDesc: 'Negozi di materiali edili, ferramenta e partner commerciali.',

  tabLogin: 'Accedi come Affiliato',
  tabRegister: 'Diventa Affiliato',
  loginTitle: 'Accesso Area Affiliato',
  loginSubtitle: 'Accedi per visualizzare il tuo QR Code, le vendite e gli utenti invitati.',
  registerTitle: 'Registrazione Nuovo Affiliato',
  registerSubtitle: 'Scegli Persona Fisica o Negozio e ricevi subito il tuo codice e QR Code esclusivo.',
  accountTypeLabel: 'Tipo di Affiliato',
  fullNameLabel: 'Nome Completo',
  contactNameLabel: 'Nome del Referente',
  storeNameLabel: 'Nome del Negozio / Azienda',
  emailLabel: 'Email',
  phoneLabel: 'Telefono / WhatsApp',
  documentLabelIndividual: 'Codice Fiscale (Opzionale)',
  documentLabelStore: 'P.IVA del Negozio (Opzionale)',
  passwordLabel: 'Password',
  loginBtn: 'Apri il Mio Pannello',
  registerBtn: 'Crea Account Affiliato',
  authSuccessRegistered: 'Account affiliato creato con successo!',
  authErrorGeneric: 'Accesso non riuscito. Controlla i dati.',
  accountDisabledError: 'Il tuo account affiliato è temporaneamente disattivato.',

  pushActiveTitle: 'Notifiche Iscrizioni e Vendite Attive',
  pushActiveDesc: 'Riceverai una notifica push sul dispositivo (anche con app chiusa) ogni volta che qualcuno si registra o acquista un piano con il tuo codice.',
  pushInactiveTitle: 'Attiva Avvisi Nuove Vendite',
  pushInactiveDesc: 'Attiva le notifiche push per ricevere avvisi in tempo reale su iscrizioni gratuite, vendite mensili e annuali.',
  activatePushBtn: 'Attiva Notifiche Push',
  pushTestHint: 'Le notifiche vengono inviate nella lingua selezionata sopra.',

  referralCenterTitle: 'Il Tuo Codice e QR Code Esclusivo',
  referralCenterDesc: 'Quando un nuovo utente scansiona questo QR Code o inserisce il tuo codice alla registrazione, ogni iscrizione e vendita viene collegata al tuo account.',
  uniqueCodeLabel: 'Codice Univoco',
  referralLinkLabel: 'Link Diretto di Registrazione',
  copyCodeBtn: 'Copia Codice',
  copyLinkBtn: 'Copia Link',
  copiedFeedback: 'Copiato!',
  downloadQrBtn: 'Scarica QR Code',
  qrCaption: 'Inquadra per registrarti con questo affiliato',

  statTotalSignups: 'Totale Iscrizioni',
  statFreeSignups: 'Piano Gratuito',
  statMonthlySales: 'Vendite Mensili',
  statAnnualSales: 'Vendite Annuali',
  statActivePaid: 'Abbonamenti Attivi',

  referralsSectionTitle: 'Utenti e Vendite da Codice',
  referralsSectionDesc: 'Visualizza ogni utente registrato con il tuo codice o QR Code e lo stato attuale dell’abbonamento.',
  filterAll: 'Tutti',
  filterActive: 'Attivi',
  filterFree: 'Gratuito',
  filterCancelled: 'Annullati',
  filterExpired: 'Scaduti',
  filterBlocked: 'Sospesi',
  colUser: 'Utente / Azienda',
  colSignupDate: 'Data Iscrizione',
  colPlan: 'Piano',
  colStatus: 'Stato Abbonamento',
  colValue: 'Importo',
  colRenewal: 'Validità',
  emptyReferralsTitle: 'Nessuna iscrizione tramite codice ancora',
  emptyReferralsDesc: 'Esponi il QR Code in negozio o condividi il link diretto per monitorare le tue vendite qui.',

  planFree: 'Gratuito',
  planMonthly: 'Mensile',
  planAnnual: 'Annuale',
  statusActive: 'Attivo',
  statusFree: 'Piano Gratuito',
  statusCancelled: 'Annullato',
  statusExpired: 'Scaduto',
  statusBlocked: 'Sospeso',

  signupReferralLabel: 'Codice Affiliato / Partner (Opzionale)',
  signupReferralPlaceholder: 'Es: AF-XXXXXX o LJ-XXXXXX',
  signupReferralValid: 'Codice verificato:',
  signupReferralInvalid: 'Codice affiliato non trovato o inattivo.',
  signupReferralChecking: 'Verifica codice...',

  landingNavLink: 'Affiliati',
  landingHeroPrompt: 'Sei un negozio o partner?',
  landingHeroLink: 'Portale Affiliati',
  landingFooterTitle: 'Partner',
  landingFooterLink: 'Programma Affiliati',

  masterTabLabel: 'Affiliati',
  masterTitle: 'Gestione Affiliati e Partner',
  masterSubtitle: 'Visualizza separatamente gli affiliati Persona Fisica e Negozi con accesso completo a tutti i dati e abbonamenti.',
  masterSectionIndividuals: 'Affiliati Persona Fisica',
  masterSectionStores: 'Affiliati Negozi / Aziende',
  masterNoIndividuals: 'Nessun affiliato persona fisica registrato.',
  masterNoStores: 'Nessun negozio affiliato registrato.',
  masterTotalAffiliates: 'Totale Affiliati',
  masterTotalReferrals: 'Iscrizioni Totali',
  masterTotalPaidSales: 'Vendite Attribuite',
  masterViewDashboardBtn: 'Vedi Pagina Completa',
  masterActivateBtn: 'Attiva',
  masterDeactivateBtn: 'Disattiva',
  masterDeleteBtn: 'Elimina',
  masterConfirmDelete: 'Sei sicuro di voler eliminare questo affiliato e il relativo storico?',
  masterStatusEnabled: 'Attivo',
  masterStatusDisabled: 'Inattivo',
  masterDetailTitle: 'Dati Completi dell’Affiliato',
  masterDocumentInfo: 'Documento / P.IVA',
  masterCreatedAt: 'Registrato il',
  masterOnlyRegisterNotice: 'La registrazione di nuovi affiliati (Persona Fisica o Negozi) viene effettuata esclusivamente dall’amministrazione Master.',
  masterCreateAffiliateBtn: 'Nuovo Affiliato',
  masterCreateTitle: 'Registra Nuovo Affiliato',
  masterCreateSubtitle: 'Crea un account Persona Fisica o Negozio e genera subito il codice univoco e il QR Code.',
  masterCreateSuccess: 'Affiliato registrato con successo!',
  initialLocaleLabel: 'Lingua dell’Affiliato',
  commissionRateLabel: 'Commissione (%)',
  payoutDetailsLabel: 'Dati di Pagamento (IBAN / PayPal)',
  payoutDetailsPlaceholder: 'Es: IT00..., PayPal...',
  statCommissionPending: 'Commissione in Sospeso',
  statCommissionPaid: 'Commissione Pagata',
  colCommission: 'Commissione e Pagamento',
  commissionPaidBadge: 'Pagata',
  commissionPendingBadge: 'In sospeso',
  commissionNoneBadge: 'Nessuna',
  payCommissionBtn: 'Paga Commissione',
  markUnpaidBtn: 'Annulla Pagamento',
  payAllPendingBtn: 'Paga Tutte in Sospeso',
  paymentNotePlaceholder: 'Rif. bonifico / nota (opzionale)',
  saveCommissionSettingsBtn: 'Salva Percentuale (%)',
  commissionSavedFeedback: 'Impostazioni commissione salvate!',
  paidOnLabel: 'Pagata il',
  chatButton: 'Chat Supporto',
  chatTitle: 'Chat con Supporto Átrios',
  chatSubtitle: 'Hai domande su commissioni, link o vendite? Scrivici qui.',
  chatPlaceholder: 'Scrivi qui la tua domanda...',
  chatSend: 'Invia',
  chatEmpty: 'Nessun messaggio ancora. Invia la tua domanda e ti risponderemo presto!',
  chatSupportTeam: 'Supporto Átrios',
  chatYou: 'Tu',
  chatTranslatedLabel: 'Tradotto automaticamente',
  chatAskQuestion: 'Chiedi in Chat',

  payoutSelfManagedTitle: 'Dati di Pagamento (IBAN / PayPal)',
  payoutSelfManagedDesc: 'Inserisci o aggiorna i tuoi dati per ricevere le commissioni. La correttezza dei dati inseriti è sotto la tua esclusiva responsabilità.',
  payoutSaveBtn: 'Salva Dati di Pagamento',
  payoutSavedSuccess: 'Dati di pagamento salvati e registrati con successo!',
  payoutLastUpdatedLabel: 'Ultima modifica il',
  payoutNotSetLabel: 'Non ancora compilato dall’affiliato',
  payoutEmptyError: 'Inserisci i tuoi dati di pagamento.',
  payoutSelfFilledMasterBadge: 'Compilato dall’affiliato',
  payoutMasterReadOnlyNote: 'I dati di pagamento vengono inseriti esclusivamente dall’affiliato nel proprio Portale Affiliati.',
  payoutConfirmModalTitle: 'Conferma i Dati di Pagamento',
  payoutConfirmModalQuestion: 'Questi dati sono davvero corretti?',
  payoutConfirmModalWarning: 'Il pagamento delle commissioni verrà effettuato esattamente con questi dati. Átrios non si assume alcuna colpa o responsabilità in caso di dati errati.',
  payoutConfirmModalCancel: 'Rivedi e Correggi',
  payoutConfirmModalConfirm: 'Sì, Sono Corretti — Salva'
};

const ruRU: AffiliateTranslationSet = {
  portalBadge: 'Партнёрская программа Átrios',
  portalTitle: 'Портал партнёров и аффилиатов',
  portalSubtitle: 'Делитесь своим уникальным кодом или QR-кодом и отслеживайте регистрации, тарифы и продажи в реальном времени.',
  backToHome: 'На главную',
  logout: 'Выйти',
  refresh: 'Обновить',
  loading: 'Загрузка панели партнёра...',
  close: 'Закрыть',
  cancel: 'Отмена',
  save: 'Сохранить',
  searchPlaceholder: 'Поиск по имени, email или ID...',

  typeIndividual: 'Физическое лицо',
  typeIndividualDesc: 'Частные специалисты, консультанты и промоутеры.',
  typeStore: 'Магазин / Компания',
  typeStoreDesc: 'Строительные магазины, базы материалов и торговые партнёры.',

  tabLogin: 'Вход для партнёров',
  tabRegister: 'Стать партнёром',
  loginTitle: 'Вход в кабинет партнёра',
  loginSubtitle: 'Войдите, чтобы увидеть свой QR-код, продажи и приглашённых пользователей.',
  registerTitle: 'Регистрация нового партнёра',
  registerSubtitle: 'Выберите статус (физлицо или магазин) и сразу получите уникальный код и QR-код.',
  accountTypeLabel: 'Тип партнёра',
  fullNameLabel: 'Полное имя',
  contactNameLabel: 'Контактное лицо',
  storeNameLabel: 'Название магазина / компании',
  emailLabel: 'Email',
  phoneLabel: 'Телефон / WhatsApp',
  documentLabelIndividual: 'ИНН / Документ (необязательно)',
  documentLabelStore: 'ИНН / Рег. номер магазина (необязательно)',
  passwordLabel: 'Пароль',
  loginBtn: 'Войти в кабинет',
  registerBtn: 'Создать аккаунт партнёра',
  authSuccessRegistered: 'Аккаунт партнёра успешно создан!',
  authErrorGeneric: 'Не удалось войти. Проверьте данные.',
  accountDisabledError: 'Ваш партнёрский аккаунт временно отключён.',

  pushActiveTitle: 'Уведомления о регистрациях и продажах включены',
  pushActiveDesc: 'Вы будете получать push-уведомления (даже при закрытом приложении) при каждой регистрации или покупке тарифа по вашему коду.',
  pushInactiveTitle: 'Включите уведомления о продажах',
  pushInactiveDesc: 'Включите push-уведомления, чтобы мгновенно узнавать о бесплатных регистрациях, месячных и годовых продажах.',
  activatePushBtn: 'Включить Push-уведомления',
  pushTestHint: 'Уведомления приходят на языке, выбранном выше.',

  referralCenterTitle: 'Ваш уникальный код и QR-код',
  referralCenterDesc: 'Когда новый пользователь сканирует этот QR-код или вводит ваш код при регистрации, все его регистрации и оплаты привязываются к вам.',
  uniqueCodeLabel: 'Уникальный код',
  referralLinkLabel: 'Прямая ссылка для регистрации',
  copyCodeBtn: 'Копировать код',
  copyLinkBtn: 'Копировать ссылку',
  copiedFeedback: 'Скопировано!',
  downloadQrBtn: 'Скачать QR-код',
  qrCaption: 'Отсканируйте для регистрации от партнёра',

  statTotalSignups: 'Всего регистраций',
  statFreeSignups: 'Бесплатный план',
  statMonthlySales: 'Месячные продажи',
  statAnnualSales: 'Годовые продажи',
  statActivePaid: 'Активные подписки',

  referralsSectionTitle: 'Привлечённые пользователи и продажи',
  referralsSectionDesc: 'Отслеживайте каждого пользователя, пришедшего по вашему коду или QR-коду, и текущий статус его подписки.',
  filterAll: 'Все',
  filterActive: 'Активные',
  filterFree: 'Бесплатный',
  filterCancelled: 'Отменены',
  filterExpired: 'Истекли',
  filterBlocked: 'Приостановлены',
  colUser: 'Пользователь / Компания',
  colSignupDate: 'Дата регистрации',
  colPlan: 'Тариф',
  colStatus: 'Статус подписки',
  colValue: 'Сумма',
  colRenewal: 'Действует до',
  emptyReferralsTitle: 'Пока нет привлечённых регистраций',
  emptyReferralsDesc: 'Разместите QR-код в магазине или отправьте прямую ссылку клиентам, чтобы видеть продажи здесь.',

  planFree: 'Бесплатный',
  planMonthly: 'Месячный',
  planAnnual: 'Годовой',
  statusActive: 'Активна',
  statusFree: 'Бесплатный план',
  statusCancelled: 'Отменена',
  statusExpired: 'Истекла',
  statusBlocked: 'Приостановлена',

  signupReferralLabel: 'Код партнёра / магазина (необязательно)',
  signupReferralPlaceholder: 'Напр.: AF-XXXXXX или LJ-XXXXXX',
  signupReferralValid: 'Код подтверждён:',
  signupReferralInvalid: 'Код партнёра не найден или неактивен.',
  signupReferralChecking: 'Проверка кода...',

  landingNavLink: 'Партнёрам',
  landingHeroPrompt: 'Вы магазин или партнёр?',
  landingHeroLink: 'Портал партнёров',
  landingFooterTitle: 'Партнёрство',
  landingFooterLink: 'Партнёрская программа',

  masterTabLabel: 'Партнёры',
  masterTitle: 'Управление партнёрами и магазинами',
  masterSubtitle: 'Просматривайте отдельно физлиц и магазины с полным доступом к их QR-кодам, регистрациям и статусам подписок.',
  masterSectionIndividuals: 'Партнёры (Физические лица)',
  masterSectionStores: 'Партнёры (Магазины / Компании)',
  masterNoIndividuals: 'Физические лица ещё не зарегистрированы.',
  masterNoStores: 'Магазины-партнёры ещё не зарегистрированы.',
  masterTotalAffiliates: 'Всего партнёров',
  masterTotalReferrals: 'Всего регистраций',
  masterTotalPaidSales: 'Продаж по кодам',
  masterViewDashboardBtn: 'Открыть полную страницу',
  masterActivateBtn: 'Активировать',
  masterDeactivateBtn: 'Отключить',
  masterDeleteBtn: 'Удалить',
  masterConfirmDelete: 'Вы уверены, что хотите удалить этого партнёра и историю регистраций?',
  masterStatusEnabled: 'Активен',
  masterStatusDisabled: 'Неактивен',
  masterDetailTitle: 'Данные страницы партнёра',
  masterDocumentInfo: 'Документ / ИНН',
  masterCreatedAt: 'Дата регистрации',
  masterOnlyRegisterNotice: 'Регистрация новых партнёров (физлиц и магазинов) осуществляется исключительно администратором Master.',
  masterCreateAffiliateBtn: 'Новый партнёр',
  masterCreateTitle: 'Регистрация нового партнёра',
  masterCreateSubtitle: 'Создайте аккаунт физлица или магазина и сразу получите уникальный код и QR-код.',
  masterCreateSuccess: 'Партнёр успешно зарегистрирован!',
  initialLocaleLabel: 'Язык партнёра',
  commissionRateLabel: 'Комиссия (%)',
  payoutDetailsLabel: 'Реквизиты выплаты (IBAN / карта / PayPal)',
  payoutDetailsPlaceholder: 'Напр.: IBAN, счёт...',
  statCommissionPending: 'Ожидает выплаты',
  statCommissionPaid: 'Выплачено',
  colCommission: 'Комиссия и выплата',
  commissionPaidBadge: 'Выплачено',
  commissionPendingBadge: 'Ожидает',
  commissionNoneBadge: 'Нет комиссии',
  payCommissionBtn: 'Выплатить комиссию',
  markUnpaidBtn: 'Отменить выплату',
  payAllPendingBtn: 'Выплатить все ожидающие',
  paymentNotePlaceholder: 'Номер перевода / заметка (необяз.)',
  saveCommissionSettingsBtn: 'Сохранить ставку (%)',
  commissionSavedFeedback: 'Настройки комиссии сохранены!',
  paidOnLabel: 'Выплачено',
  chatButton: 'Чат поддержки',
  chatTitle: 'Чат с поддержкой Átrios',
  chatSubtitle: 'Есть вопросы о комиссиях, ссылках или продажах? Напишите нам здесь.',
  chatPlaceholder: 'Напишите ваш вопрос здесь...',
  chatSend: 'Отправить',
  chatEmpty: 'Сообщений пока нет. Отправьте ваш вопрос, и мы скоро ответим!',
  chatSupportTeam: 'Поддержка Átrios',
  chatYou: 'Вы',
  chatTranslatedLabel: 'Автоматический перевод',
  chatAskQuestion: 'Задать вопрос в чате',

  payoutSelfManagedTitle: 'Реквизиты выплаты (IBAN / карта / PayPal)',
  payoutSelfManagedDesc: 'Укажите или обновите реквизиты для получения комиссий. Вы несёте полную ответственность за их точность.',
  payoutSaveBtn: 'Сохранить реквизиты',
  payoutSavedSuccess: 'Реквизиты сохранены и зафиксированы по времени!',
  payoutLastUpdatedLabel: 'Последнее изменение',
  payoutNotSetLabel: 'Ещё не заполнено партнёром',
  payoutEmptyError: 'Пожалуйста, введите реквизиты выплаты.',
  payoutSelfFilledMasterBadge: 'Заполнено партнёром',
  payoutMasterReadOnlyNote: 'Реквизиты выплаты заполняются исключительно самим партнёром в личном кабинете.',
  payoutConfirmModalTitle: 'Подтвердите реквизиты выплаты',
  payoutConfirmModalQuestion: 'Эти реквизиты действительно указаны верно?',
  payoutConfirmModalWarning: 'Выплата комиссий будет производиться строго по этим реквизитам. Átrios не несёт ответственности, если указанные данные ошибочны.',
  payoutConfirmModalCancel: 'Проверить и исправить',
  payoutConfirmModalConfirm: 'Да, всё верно — Сохранить'
};

const hiIN: AffiliateTranslationSet = {
  portalBadge: 'Átrios सहबद्ध कार्यक्रम',
  portalTitle: 'एफिलिएट और पार्टनर पोर्टल',
  portalSubtitle: 'अपना अनूठा कोड या QR कोड साझा करें और रीयल टाइम में हर साइनअप, प्लान और बिक्री ट्रैक करें।',
  backToHome: 'होम पर वापस जाएं',
  logout: 'लॉग आउट',
  refresh: 'डेटा रीफ़्रेश करें',
  loading: 'एफिलिएट डैशबोर्ड लोड हो रहा है...',
  close: 'बंद करें',
  cancel: 'रद्द करें',
  save: 'सहेजें',
  searchPlaceholder: 'नाम, ईमेल या ID से खोजें...',

  typeIndividual: 'व्यक्तिगत (Individual)',
  typeIndividualDesc: 'स्वतंत्र पेशेवर, सलाहकार और प्रमोटर।',
  typeStore: 'स्टोर / कंपनी',
  typeStoreDesc: 'हार्डवेयर स्टोर, सामग्री की दुकानें और व्यावसायिक भागीदार।',

  tabLogin: 'एफिलिएट लॉगिन',
  tabRegister: 'एफिलिएट बनें',
  loginTitle: 'एफिलिएट खाता लॉगिन',
  loginSubtitle: 'अपना QR कोड, बिक्री और रेफरल देखने के लिए साइन इन करें।',
  registerTitle: 'नया एफिलिएट पंजीकरण',
  registerSubtitle: 'व्यक्तिगत या स्टोर चुनें और तुरंत अपना विशेष कोड व QR कोड प्राप्त करें।',
  accountTypeLabel: 'एफिलिएट प्रकार',
  fullNameLabel: 'पूरा नाम',
  contactNameLabel: 'संपर्क व्यक्ति का नाम',
  storeNameLabel: 'स्टोर / कंपनी का नाम',
  emailLabel: 'ईमेल',
  phoneLabel: 'फोन / WhatsApp',
  documentLabelIndividual: 'टैक्स ID / PAN (वैकल्पिक)',
  documentLabelStore: 'स्टोर GST / पंजीकरण संख्या (वैकल्पिक)',
  passwordLabel: 'पासवर्ड',
  loginBtn: 'मेरा डैशबोर्ड खोलें',
  registerBtn: 'एफिलिएट खाता बनाएं',
  authSuccessRegistered: 'एफिलिएट खाता सफलतापूर्वक बन गया!',
  authErrorGeneric: 'लॉगिन विफल रहा। कृपया विवरण जांचें।',
  accountDisabledError: 'आपका एफिलिएट खाता अस्थायी रूप से निष्क्रिय है।',

  pushActiveTitle: 'साइनअप और बिक्री पुश अलर्ट सक्रिय हैं',
  pushActiveDesc: 'जब भी कोई आपके कोड से साइन अप करेगा या प्लान खरीदेगा, आपको डिवाइस पर (ऐप बंद होने पर भी) पुश सूचना मिलेगी।',
  pushInactiveTitle: 'रीयल-टाइम बिक्री अलर्ट सक्रिय करें',
  pushInactiveDesc: 'मुफ़्त साइनअप, मासिक बिक्री और वार्षिक बिक्री की तुरंत सूचना पाने के लिए पुश नोटिफिकेशन चालू करें।',
  activatePushBtn: 'पुश नोटिफिकेशन सक्रिय करें',
  pushTestHint: 'सूचनाएं ऊपर चुनी गई भाषा में भेजी जाती हैं।',

  referralCenterTitle: 'आपका अनूठा कोड और QR कोड',
  referralCenterDesc: 'जब कोई नया उपयोगकर्ता यह QR कोड स्कैन करता है या साइनअप में आपका कोड डालता है, तो सभी पंजीकरण और बिक्री आपसे जुड़ जाती हैं।',
  uniqueCodeLabel: 'अनूठा कोड',
  referralLinkLabel: 'सीधा साइनअप लिंक',
  copyCodeBtn: 'कोड कॉपी करें',
  copyLinkBtn: 'लिंक कॉपी करें',
  copiedFeedback: 'कॉपी हो गया!',
  downloadQrBtn: 'QR कोड डाउनलोड करें',
  qrCaption: 'इस एफिलिएट के माध्यम से साइन अप करने के लिए स्कैन करें',

  statTotalSignups: 'कुल साइनअप',
  statFreeSignups: 'मुफ़्त प्लान',
  statMonthlySales: 'मासिक बिक्री',
  statAnnualSales: 'वार्षिक बिक्री',
  statActivePaid: 'सक्रिय सदस्यताएं',

  referralsSectionTitle: 'रेफर किए गए उपयोगकर्ता और बिक्री',
  referralsSectionDesc: 'अपने कोड या QR कोड से पंजीकृत प्रत्येक उपयोगकर्ता और उनकी सदस्यता की वर्तमान स्थिति देखें।',
  filterAll: 'सभी',
  filterActive: 'सक्रिय',
  filterFree: 'मुफ़्त',
  filterCancelled: 'रद्द',
  filterExpired: 'समाप्त',
  filterBlocked: 'निलंबित',
  colUser: 'उपयोगकर्ता / कंपनी',
  colSignupDate: 'पंजीकरण तिथि',
  colPlan: 'प्लान',
  colStatus: 'सदस्यता स्थिति',
  colValue: 'राशि',
  colRenewal: 'वैधता',
  emptyReferralsTitle: 'अभी तक कोई रेफरल नहीं',
  emptyReferralsDesc: 'बिक्री ट्रैक करने के लिए अपने स्टोर में QR कोड दिखाएं या ग्राहकों को सीधा लिंक भेजें।',

  planFree: 'मुफ़्त',
  planMonthly: 'मासिक',
  planAnnual: 'वार्षिक',
  statusActive: 'सक्रिय',
  statusFree: 'मुफ़्त प्लान',
  statusCancelled: 'रद्द',
  statusExpired: 'समाप्त',
  statusBlocked: 'निलंबित',

  signupReferralLabel: 'एफिलिएट / पार्टनर कोड (वैकल्पिक)',
  signupReferralPlaceholder: 'उदा: AF-XXXXXX या LJ-XXXXXX',
  signupReferralValid: 'कोड मान्य:',
  signupReferralInvalid: 'एफिलिएट कोड नहीं मिला या निष्क्रिय है।',
  signupReferralChecking: 'कोड सत्यापित हो रहा है...',

  landingNavLink: 'एफिलिएट',
  landingHeroPrompt: 'क्या आप स्टोर या पार्टनर हैं?',
  landingHeroLink: 'एफिलिएट पोर्टल',
  landingFooterTitle: 'पार्टनर',
  landingFooterLink: 'एफिलिएट प्रोग्राम',

  masterTabLabel: 'एफिलिएट',
  masterTitle: 'एफिलिएट और पार्टनर प्रबंधन',
  masterSubtitle: 'व्यक्तिगत और स्टोर एफिलिएट को अलग-अलग देखें और उनके QR कोड, पंजीकरण और सदस्यता स्थिति की पूरी जानकारी पाएं।',
  masterSectionIndividuals: 'व्यक्तिगत एफिलिएट',
  masterSectionStores: 'स्टोर / कंपनी एफिलिएट',
  masterNoIndividuals: 'अभी तक कोई व्यक्तिगत एफिलिएट पंजीकृत नहीं है।',
  masterNoStores: 'अभी तक कोई स्टोर एफिलिएट पंजीकृत नहीं है।',
  masterTotalAffiliates: 'कुल एफिलिएट',
  masterTotalReferrals: 'कुल पंजीकरण',
  masterTotalPaidSales: 'कुल बिक्री',
  masterViewDashboardBtn: 'पूरा पेज देखें',
  masterActivateBtn: 'सक्रिय करें',
  masterDeactivateBtn: 'निष्क्रिय करें',
  masterDeleteBtn: 'हटाएं',
  masterConfirmDelete: 'क्या आप वाकई इस एफिलिएट और उसके इतिहास को हटाना चाहते हैं?',
  masterStatusEnabled: 'सक्रिय',
  masterStatusDisabled: 'निष्क्रिय',
  masterDetailTitle: 'एफिलिएट पेज का पूरा डेटा',
  masterDocumentInfo: 'दस्तावेज़ / टैक्स ID',
  masterCreatedAt: 'पंजीकृत तिथि',
  masterOnlyRegisterNotice: 'नए एफिलिएट (व्यक्तिगत या स्टोर) का पंजीकरण केवल Master प्रशासन द्वारा किया जाता है।',
  masterCreateAffiliateBtn: 'नया एफिलिएट',
  masterCreateTitle: 'नया एफिलिएट जोड़ें',
  masterCreateSubtitle: 'व्यक्तिगत या स्टोर एफिलिएट खाता बनाएं और तुरंत अनूठा कोड व QR कोड प्राप्त करें।',
  masterCreateSuccess: 'एफिलिएट सफलतापूर्वक पंजीकृत हो गया!',
  initialLocaleLabel: 'एफिलिएट की भाषा',
  commissionRateLabel: 'कमीशन (%)',
  payoutDetailsLabel: 'भुगतान विवरण (IBAN / UPI / बैंक)',
  payoutDetailsPlaceholder: 'उदा: UPI, IBAN, बैंक खाता...',
  statCommissionPending: 'लंबित कमीशन',
  statCommissionPaid: 'भुगतान किया गया कमीशन',
  colCommission: 'कमीशन और भुगतान',
  commissionPaidBadge: 'भुगतान हो गया',
  commissionPendingBadge: 'लंबित',
  commissionNoneBadge: 'कोई कमीशन नहीं',
  payCommissionBtn: 'कमीशन भुगतान करें',
  markUnpaidBtn: 'भुगतान रद्द करें',
  payAllPendingBtn: 'सभी लंबित भुगतान करें',
  paymentNotePlaceholder: 'ट्रांसफर संदर्भ / नोट (वैकल्पिक)',
  saveCommissionSettingsBtn: 'कमीशन दर सहेजें (%)',
  commissionSavedFeedback: 'कमीशन विवरण सहेजे गए!',
  paidOnLabel: 'भुगतान तिथि',
  chatButton: 'सहायता चैट',
  chatTitle: 'Átrios सहायता के साथ चैट करें',
  chatSubtitle: 'कमीशन, लिंक या बिक्री के बारे में कोई सवाल है? हमें यहाँ लिखें।',
  chatPlaceholder: 'यहाँ अपना सवाल लिखें...',
  chatSend: 'भेजें',
  chatEmpty: 'अभी कोई संदेश नहीं है। अपना सवाल भेजें और हम जल्द जवाब देंगे!',
  chatSupportTeam: 'Átrios सहायता',
  chatYou: 'आप',
  chatTranslatedLabel: 'स्वचालित अनुवाद',
  chatAskQuestion: 'चैट पर पूछें',

  payoutSelfManagedTitle: 'भुगतान विवरण (IBAN / UPI / बैंक)',
  payoutSelfManagedDesc: 'कमीशन प्राप्त करने के लिए नीचे अपना भुगतान विवरण दर्ज करें। इन विवरणों की सटीकता की पूरी ज़िम्मेदारी आपकी होगी।',
  payoutSaveBtn: 'भुगतान विवरण सहेजें',
  payoutSavedSuccess: 'भुगतान विवरण सफलतापूर्वक सहेजे और दर्ज किए गए!',
  payoutLastUpdatedLabel: 'अंतिम बदलाव',
  payoutNotSetLabel: 'एफिलिएट द्वारा अभी तक नहीं भरा गया',
  payoutEmptyError: 'कृपया अपना भुगतान विवरण दर्ज करें।',
  payoutSelfFilledMasterBadge: 'एफिलिएट द्वारा भरा गया',
  payoutMasterReadOnlyNote: 'भुगतान विवरण केवल स्वयं एफिलिएट द्वारा एफिलिएट पोर्टल में भरे जाते हैं।',
  payoutConfirmModalTitle: 'अपने भुगतान विवरण की पुष्टि करें',
  payoutConfirmModalQuestion: 'क्या नीचे दिए गए भुगतान विवरण वास्तव में सही हैं?',
  payoutConfirmModalWarning: 'कमीशन का भुगतान इन्हीं विवरणों के आधार पर किया जाएगा। विवरण गलत होने पर Átrios की कोई ज़िम्मेदारी नहीं होगी।',
  payoutConfirmModalCancel: 'जांचें और सुधारें',
  payoutConfirmModalConfirm: 'हाँ, विवरण सही हैं — सहेजें'
};

const bnBD: AffiliateTranslationSet = {
  portalBadge: 'Átrios অ্যাফিলিয়েট প্রোগ্রাম',
  portalTitle: 'অ্যাফিলিয়েট ও পার্টনার পোর্টাল',
  portalSubtitle: 'আপনার ইউনিক কোড বা QR কোড শেয়ার করুন এবং রিয়েল টাইমে প্রতিটি রেজিস্ট্রেশন, প্ল্যান ও বিক্রয় দেখুন।',
  backToHome: 'হোমে ফিরে যান',
  logout: 'লগ আউট',
  refresh: 'তথ্য রিফ্রেশ করুন',
  loading: 'অ্যাফিলিয়েট ড্যাশবোর্ড লোড হচ্ছে...',
  close: 'বন্ধ করুন',
  cancel: 'বাতিল',
  save: 'সংরক্ষণ করুন',
  searchPlaceholder: 'নাম, ইমেইল বা ID দিয়ে খুঁজুন...',

  typeIndividual: 'ব্যক্তিগত (Individual)',
  typeIndividualDesc: 'স্বাধীন পেশাদার, পরামর্শদাতা এবং প্রচারক।',
  typeStore: 'দোকান / প্রতিষ্ঠান',
  typeStoreDesc: 'হার্ডওয়্যার স্টোর, নির্মাণ সামগ্রীর দোকান এবং বাণিজ্যিক অংশীদার।',

  tabLogin: 'অ্যাফিলিয়েট লগইন',
  tabRegister: 'অ্যাফিলিয়েট অ্যাকাউন্ট খুলুন',
  loginTitle: 'অ্যাফিলিয়েট ড্যাশবোর্ড প্রবেশ',
  loginSubtitle: 'আপনার QR কোড, বিক্রয় এবং রেফারেল দেখতে সাইন ইন করুন।',
  registerTitle: 'নতুন অ্যাফিলিয়েট নিবন্ধন',
  registerSubtitle: 'ব্যক্তিগত বা দোকান নির্বাচন করুন এবং সাথে সাথে আপনার বিশেষ কোড ও QR কোড পান।',
  accountTypeLabel: 'অ্যাফিলিয়েটের ধরন',
  fullNameLabel: 'পূর্ণ নাম',
  contactNameLabel: 'দায়িত্বপ্রাপ্ত ব্যক্তির নাম',
  storeNameLabel: 'দোকান / প্রতিষ্ঠানের নাম',
  emailLabel: 'ইমেইল',
  phoneLabel: 'ফোন / WhatsApp',
  documentLabelIndividual: 'জাতীয় পরিচয় / কর ID (ঐচ্ছিক)',
  documentLabelStore: 'দোকানের ট্রেড / কর ID (ঐচ্ছিক)',
  passwordLabel: 'পাসওয়ার্ড',
  loginBtn: 'আমার ড্যাশবোর্ডে প্রবেশ করুন',
  registerBtn: 'অ্যাকাউন্ট তৈরি ও কোড পান',
  authSuccessRegistered: 'অ্যাফিলিয়েট অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!',
  authErrorGeneric: 'লগইন করা যায়নি। অনুগ্রহ করে তথ্য যাচাই করুন।',
  accountDisabledError: 'আপনার অ্যাফিলিয়েট অ্যাকাউন্ট সাময়িকভাবে নিষ্ক্রিয় করা হয়েছে।',

  pushActiveTitle: 'নিবন্ধন ও বিক্রয়ের পুশ নোটিফিকেশন সক্রিয়',
  pushActiveDesc: 'আপনার কোড ব্যবহার করে কেউ নিবন্ধন করলে বা প্ল্যান কিনলে অ্যাপ বন্ধ থাকলেও আপনার ফোনে পুশ নোটিফিকেশন যাবে।',
  pushInactiveTitle: 'বিক্রয়ের রিয়েল-টাইম নোটিফিকেশন চালু করুন',
  pushInactiveDesc: 'ফ্রি নিবন্ধন, মাসিক এবং বার্ষিক বিক্রয়ের তাৎক্ষণিক খবর পেতে পুশ নোটিফিকেশন সক্রিয় করুন।',
  activatePushBtn: 'পুশ নোটিফিকেশন চালু করুন',
  pushTestHint: 'নোটিফিকেশন উপরে নির্বাচিত ভাষায় পাঠানো হবে।',

  referralCenterTitle: 'আপনার ইউনিক কোড ও QR কোড',
  referralCenterDesc: 'নতুন ব্যবহারকারী এই QR কোড স্ক্যান করলে বা সাইনআপের সময় আপনার কোড দিলে সব নিবন্ধন ও বিক্রয় আপনার অ্যাকাউন্টে যুক্ত হবে।',
  uniqueCodeLabel: 'ইউনিক কোড',
  referralLinkLabel: 'সরাসরি নিবন্ধন লিংক',
  copyCodeBtn: 'কোড কপি করুন',
  copyLinkBtn: 'লিংক কপি করুন',
  copiedFeedback: 'কপি হয়েছে!',
  downloadQrBtn: 'QR কোড ডাউনলোড করুন',
  qrCaption: 'এই অ্যাফিলিয়েটের মাধ্যমে নিবন্ধন করতে স্ক্যান করুন',

  statTotalSignups: 'মোট নিবন্ধন',
  statFreeSignups: 'ফ্রি প্ল্যান',
  statMonthlySales: 'মাসিক বিক্রয়',
  statAnnualSales: 'বার্ষিক বিক্রয়',
  statActivePaid: 'সক্রিয় সাবস্ক্রিপশন',

  referralsSectionTitle: 'রেফারকৃত ব্যবহারকারী ও বিক্রয়',
  referralsSectionDesc: 'আপনার কোড বা QR কোডের মাধ্যমে নিবন্ধিত প্রতিটি ব্যবহারকারীর তথ্য এবং সাবস্ক্রিপশনের অবস্থা দেখুন।',
  filterAll: 'সব',
  filterActive: 'সক্রিয়',
  filterFree: 'ফ্রি',
  filterCancelled: 'বাতিল',
  filterExpired: 'মেয়াদোত্তীর্ণ',
  filterBlocked: 'স্থগিত',
  colUser: 'ব্যবহারকারী / কোম্পানি',
  colSignupDate: 'নিবন্ধনের তারিখ',
  colPlan: 'প্ল্যান',
  colStatus: 'সাবস্ক্রিপশনের অবস্থা',
  colValue: 'মূল্য',
  colRenewal: 'মেয়াদ',
  emptyReferralsTitle: 'এখনো কোনো রেফারেল নিবন্ধন নেই',
  emptyReferralsDesc: 'আপনার দোকানে QR কোড প্রদর্শন করুন বা গ্রাহকদের সরাসরি লিংক পাঠান।',

  planFree: 'ফ্রি',
  planMonthly: 'মাসিক',
  planAnnual: 'বার্ষিক',
  statusActive: 'সক্রিয়',
  statusFree: 'ফ্রি প্ল্যান',
  statusCancelled: 'বাতিল',
  statusExpired: 'মেয়াদোত্তীর্ণ',
  statusBlocked: 'স্থগিত',

  signupReferralLabel: 'অ্যাফিলিয়েট / পার্টনার কোড (ঐচ্ছিক)',
  signupReferralPlaceholder: 'যেমন: AF-XXXXXX বা LJ-XXXXXX',
  signupReferralValid: 'কোড যাচাইকৃত:',
  signupReferralInvalid: 'অ্যাফিলিয়েট কোড পাওয়া যায়নি বা নিষ্ক্রিয়।',
  signupReferralChecking: 'কোড যাচাই হচ্ছে...',

  landingNavLink: 'অ্যাফিলিয়েট',
  landingHeroPrompt: 'দোকান বা পার্টনার?',
  landingHeroLink: 'অ্যাফিলিয়েট পোর্টাল',
  landingFooterTitle: 'অংশীদার',
  landingFooterLink: 'অ্যাফিলিয়েট প্রোগ্রাম',

  masterTabLabel: 'অ্যাফিলিয়েট',
  masterTitle: 'অ্যাফিলিয়েট ও পার্টনার ব্যবস্থাপনা',
  masterSubtitle: 'ব্যক্তিগত এবং দোকান অ্যাফিলিয়েট আলাদাভাবে দেখুন এবং প্রতিটি অ্যাফিলিয়েটের সম্পূর্ণ ড্যাশবোর্ডে প্রবেশ করুন।',
  masterSectionIndividuals: 'ব্যক্তিগত অ্যাফিলিয়েট',
  masterSectionStores: 'দোকান / প্রতিষ্ঠান অ্যাফিলিয়েট',
  masterNoIndividuals: 'এখনো কোনো ব্যক্তিগত অ্যাফিলিয়েট নিবন্ধিত হয়নি।',
  masterNoStores: 'এখনো কোনো দোকান অ্যাফিলিয়েট নিবন্ধিত হয়নি।',
  masterTotalAffiliates: 'মোট অ্যাফিলিয়েট',
  masterTotalReferrals: 'মোট নিবন্ধন',
  masterTotalPaidSales: 'মোট বিক্রয়',
  masterViewDashboardBtn: 'সম্পূর্ণ পেজ দেখুন',
  masterActivateBtn: 'সক্রিয় করুন',
  masterDeactivateBtn: 'নিষ্ক্রিয় করুন',
  masterDeleteBtn: 'মুছে ফেলুন',
  masterConfirmDelete: 'আপনি কি নিশ্চিতভাবে এই অ্যাফিলিয়েট এবং এর ইতিহাস মুছে ফেলতে চান?',
  masterStatusEnabled: 'সক্রিয়',
  masterStatusDisabled: 'নিষ্ক্রিয়',
  masterDetailTitle: 'অ্যাফিলিয়েট পেজের সম্পূর্ণ তথ্য',
  masterDocumentInfo: 'ডকুমেন্ট / কর ID',
  masterCreatedAt: 'নিবন্ধনের তারিখ',
  masterOnlyRegisterNotice: 'নতুন অ্যাফিলিয়েট (ব্যক্তিগত বা দোকান) নিবন্ধন শুধুমাত্র Master অ্যাডমিনিস্ট্রেশনের মাধ্যমে করা হয়।',
  masterCreateAffiliateBtn: 'নতুন অ্যাফিলিয়েট',
  masterCreateTitle: 'নতুন অ্যাফিলিয়েট নিবন্ধন',
  masterCreateSubtitle: 'ব্যক্তিগত বা দোকান অ্যাকাউন্ট তৈরি করুন এবং সাথে সাথে ইউনিক কোড ও QR কোড পান।',
  masterCreateSuccess: 'অ্যাফিলিয়েট সফলভাবে নিবন্ধিত হয়েছে!',
  initialLocaleLabel: 'অ্যাফিলিয়েটের ভাষা',
  commissionRateLabel: 'কমিশন (%)',
  payoutDetailsLabel: 'পেমেন্ট তথ্য (IBAN / বিকাশ / ব্যাংক)',
  payoutDetailsPlaceholder: 'যেমন: ব্যাংক অ্যাকাউন্ট, IBAN...',
  statCommissionPending: 'বকেয়া কমিশন',
  statCommissionPaid: 'পরিশোধিত কমিশন',
  colCommission: 'কমিশন ও পেমেন্ট',
  commissionPaidBadge: 'পরিশোধিত',
  commissionPendingBadge: 'বকেয়া',
  commissionNoneBadge: 'কমিশন নেই',
  payCommissionBtn: 'কমিশন পরিশোধ করুন',
  markUnpaidBtn: 'পেমেন্ট বাতিল করুন',
  payAllPendingBtn: 'সব বকেয়া পরিশোধ করুন',
  paymentNotePlaceholder: 'ট্রান্সফার রেফারেন্স / নোট (ঐচ্ছিক)',
  saveCommissionSettingsBtn: 'কমিশনের হার সংরক্ষণ করুন (%)',
  commissionSavedFeedback: 'কমিশন তথ্য সংরক্ষিত হয়েছে!',
  paidOnLabel: 'পরিশোধের তারিখ',
  chatButton: 'সাপোর্ট চ্যাট',
  chatTitle: 'Átrios সাপোর্টের সাথে চ্যাট',
  chatSubtitle: 'কমিশন, লিঙ্ক বা বিক্রয় নিয়ে কোনো প্রশ্ন আছে? এখানে আমাদের মেসেজ করুন।',
  chatPlaceholder: 'আপনার প্রশ্নটি এখানে লিখুন...',
  chatSend: 'পাঠান',
  chatEmpty: 'এখনো কোনো বার্তা নেই। আপনার প্রশ্ন পাঠান, আমরা দ্রুত উত্তর দেব!',
  chatSupportTeam: 'Átrios সাপোর্ট',
  chatYou: 'আপনি',
  chatTranslatedLabel: 'স্বয়ংক্রিয়ভাবে অনূদিত',
  chatAskQuestion: 'চ্যাটে জিজ্ঞাসা করুন',

  payoutSelfManagedTitle: 'পেমেন্ট তথ্য (IBAN / বিকাশ / ব্যাংক)',
  payoutSelfManagedDesc: 'কমিশন পেতে নিচে আপনার পেমেন্ট তথ্য লিখুন বা আপডেট করুন। এই তথ্যের সঠিকতার সম্পূর্ণ দায়ভার আপনার।',
  payoutSaveBtn: 'পেমেন্ট তথ্য সংরক্ষণ করুন',
  payoutSavedSuccess: 'পেমেন্ট তথ্য সফলভাবে সংরক্ষিত ও নথিভুক্ত হয়েছে!',
  payoutLastUpdatedLabel: 'সর্বশেষ পরিবর্তনের সময়',
  payoutNotSetLabel: 'অ্যাফিলিয়েট এখনো পূরণ করেননি',
  payoutEmptyError: 'অনুগ্রহ করে আপনার পেমেন্ট তথ্য লিখুন।',
  payoutSelfFilledMasterBadge: 'অ্যাফিলিয়েট কর্তৃক পূরণকৃত',
  payoutMasterReadOnlyNote: 'পেমেন্ট তথ্য কেবল অ্যাফিলিয়েট নিজেই অ্যাফিলিয়েট পোর্টাল থেকে পূরণ করেন।',
  payoutConfirmModalTitle: 'পেমেন্ট তথ্য নিশ্চিত করুন',
  payoutConfirmModalQuestion: 'নিচের পেমেন্ট তথ্যগুলো কি আসলেই সঠিক?',
  payoutConfirmModalWarning: 'এই তথ্য ব্যবহার করেই কমিশন পরিশোধ করা হবে। তথ্য ভুল হলে Átrios কোনো দায়ভার গ্রহণ করবে না।',
  payoutConfirmModalCancel: 'ফিরে গিয়ে ঠিক করুন',
  payoutConfirmModalConfirm: 'হ্যাঁ, তথ্য সঠিক — সংরক্ষণ করুন'
};

const extraAffiliate = buildExtraAffiliateTranslations(enUS);

export const affiliateTranslations: Record<Locale, AffiliateTranslationSet> = {
  'pt-PT': ptPT,
  'pt-BR': ptBR,
  'en-US': enUS,
  'en-GB': extraAffiliate['en-GB'],
  'de-DE': extraAffiliate['de-DE'],
  'nl-NL': extraAffiliate['nl-NL'],
  'es-ES': esES,
  'fr-FR': frFR,
  'it-IT': itIT,
  'ru-RU': ruRU,
  'hi-IN': hiIN,
  'bn-BD': bnBD
};

export function getAffiliateStrings(locale: string): AffiliateTranslationSet {
  const key = (locale || 'pt-PT') as Locale;
  if (affiliateTranslations[key]) return affiliateTranslations[key];
  const lower = key.toLowerCase();
  if (lower.startsWith('en-gb') || lower.startsWith('en_gb')) return extraAffiliate['en-GB'];
  const short = lower.split('-')[0];
  if (short === 'pt') return ptPT;
  if (short === 'de') return extraAffiliate['de-DE'];
  if (short === 'nl') return extraAffiliate['nl-NL'];
  if (short === 'es') return esES;
  if (short === 'fr') return frFR;
  if (short === 'it') return itIT;
  if (short === 'ru') return ruRU;
  if (short === 'hi') return hiIN;
  if (short === 'bn') return bnBD;
  return enUS;
}
