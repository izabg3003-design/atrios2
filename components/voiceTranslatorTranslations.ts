import { Locale } from '../translations';
import { enGB, deDE, nlNL } from './voiceTranslatorExtraLocales';

export type SupportedLangCode =
  | 'pt-PT'
  | 'pt-BR'
  | 'en-US'
  | 'en-GB'
  | 'fr-FR'
  | 'es-ES'
  | 'uk-UA'
  | 'ro-RO'
  | 'de-DE'
  | 'it-IT'
  | 'pl-PL'
  | 'ru-RU'
  | 'ar-SA'
  | 'hi-IN'
  | 'bn-BD'
  | 'nl-NL'
  | 'zh-CN';

export interface QuickPhraseGroupStrings {
  category: string;
  phrases: [string, string, string];
}

export interface VoiceTranslatorStrings {
  // General & Runtime Labels
  defaultCompanyName: string;
  professionalLabel: string;
  clientLabel: string;
  clientDefaultName: (num: number) => string;
  errTranslateFallback: string;
  errNetworkFallback: string;
  alertTranslateError: (reason: string) => string;
  alertSpeechNotSupported: string;
  errMicPermissionDenied: string;
  errMicAccessFailed: string;
  confirmClearHistory: string;
  whatsappHeader: string;
  whatsappRoomInvite: (companyTitle: string, url: string) => string;

  // Language Names (full with native in parens, and short localized)
  languageNames: Record<SupportedLangCode, string>;
  languageShortNames: Record<SupportedLangCode, string>;

  // Modal 1: Limit Reached
  closeTitle: string;
  limitModalTitle: string;
  limitModalDescBefore: string;
  limitModalFreePlanBold: string;
  limitModalDescMiddle: string;
  limitModalClientsCountBold: (limit: number) => string;
  limitModalDescAfter: string;
  translatorUsageLabel: string;
  limitUsageRatio: (count: number, limit: number) => string;
  limitUsageHint: (limit: number) => string;
  monthlyPlanTitle: string;
  monthlyPlanPrice: string;
  mostPopularBadge: string;
  annualPlanTitle: string;
  annualPlanPrice: string;
  unlimitedClientsBold: string;
  inTranslatorSuffix: string;
  monthlyWorkersLine: string;
  unlimitedBudgetsInvoicesLine: string;
  annualWorkersBold: string;
  annualWorkersSuffix: string;
  upgradeUnlimitedCta: string;
  viewMyClientsBtn: (limit: number) => string;
  continueFreeBtn: string;

  // Modal 2: Clients Management
  clientsModalTitle: string;
  clientsModalFreeSub: (count: number, limit: number) => string;
  clientsModalPremiumSub: (count: number) => string;
  clientLimitLabel: string;
  clientLimitBadgeFree: (count: number, limit: number) => string;
  clientLimitBadgeUnlimited: string;
  clientLimitWarning: (limit: number) => string;
  upgradeBtn: string;
  startNewClientBtn: string;
  noClientsRegistered: string;
  editNameTitle: string;
  activeChatBadge: string;
  languageLabel: string;
  roomLabel: string;
  messagesLabel: string;
  qrCodeBtn: string;
  continueChatBtn: string;
  closeBtn: string;

  // Modal 3: Connect Client QR & Link
  connectModalTitle: string;
  connectModalDesc: string;
  qrCodeAlt: string;
  pointCameraHint: string;
  activeRoomLabel: string;
  copiedBtn: string;
  copyBtn: string;
  whatsappBtn: string;
  openChatBtn: string;
  roomShortLabel: string;
  roomPlaceholder: string;
  changeRoomBtn: string;
  doneBtn: string;

  // Hero Header Studio Card
  heroBadge: string;
  viewClientsTitle: string;
  clientsBadgeFree: (count: number, limit: number) => string;
  clientsBadgeUnlimited: (count: number) => string;
  limitShortBadge: (limit: number) => string;
  roomBadge: (roomId: string) => string;
  interlocutorBadge: (name: string) => string;
  clientConnectedBadge: string;
  newClientTitle: string;
  newClientBtn: string;
  clientsListTitle: string;
  clientsBtnCount: (count: number, limit?: number) => string;
  linkQrTitle: string;
  linkQrBtn: string;
  autoSpeakOnTitle: string;
  autoSpeakOffTitle: string;
  clearHistoryTitle: string;
  heroTitle: string;
  heroSubtitle: string;

  // Dual Language Dock
  sideALabel: string;
  swapLanguagesTitle: string;
  sideBDefaultLabel: string;
  sideBInterlocutorLabel: (name: string) => string;
  syncedBadge: string;

  // Mode Tabs & Quick QR Trigger
  tabLiveConversation: string;
  tabQuickPhrases: string;
  connectClientViaQrBtn: string;

  // Conversation Area & Input Dock
  emptyChannelTitle: string;
  emptyChannelDescBefore: string;
  emptyChannelDescMiddle: string;
  emptyChannelDescAfter: string;
  connectClientPhoneBtn: string;
  youSender: (name: string) => string;
  translationHeader: (langName: string) => string;
  originalHeader: (langName: string) => string;
  listenTranslationTitle: (langName: string) => string;
  speakingBtn: string;
  listenBtn: string;
  copyTranslationTitle: string;
  shareWhatsAppTitle: string;
  listeningToLang: (langName: string) => string;
  speakIntoMicPlaceholder: string;
  translatingRealtime: string;
  recordSideATitle: (langName: string) => string;
  listeningYouBtn: string;
  speakShortBtn: (shortLangName: string) => string;
  recordSideBTitle: (langName: string) => string;
  listeningClientBtn: string;
  typeMessageLabel: string;
  youShortLabel: string;
  interlocutorShortLabel: string;
  typeInLangPlaceholder: (shortLangName: string) => string;
  sendAndTranslateTitle: string;
  translateBtn: string;

  // Quick Phrases View
  quickPhrasesTitle: string;
  quickPhrasesDescBefore: string;
  quickPhrasesDescAfter: string;
  backToChatBtn: string;
  quickPhraseGroups: [
    QuickPhraseGroupStrings,
    QuickPhraseGroupStrings,
    QuickPhraseGroupStrings
  ];

  // Bottom Tip Banner
  tipPrefix: string;
  tipBody: string;
  viewQrCodeBtn: string;
}

const ptPT: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios Construtora',
  professionalLabel: 'Profissional',
  clientLabel: 'Cliente',
  clientDefaultName: (num) => `Cliente #${num}`,
  errTranslateFallback: 'Erro ao traduzir mensagem',
  errNetworkFallback: 'Erro de rede',
  alertTranslateError: (reason) => `Não foi possível traduzir a mensagem. Verifique a ligação à internet: ${reason}`,
  alertSpeechNotSupported: 'O seu navegador não suporta reconhecimento de voz direto. Pode digitar a mensagem no campo de texto abaixo.',
  errMicPermissionDenied: 'Permissão do microfone negada. Clique no cadeado do navegador para permitir o microfone.',
  errMicAccessFailed: 'Não foi possível aceder ao microfone. Pode digitar a mensagem no campo de texto.',
  confirmClearHistory: 'Tem a certeza que deseja limpar o seu histórico de conversação?',
  whatsappHeader: '*ÁTRIOS Intérprete*',
  whatsappRoomInvite: (companyTitle, url) =>
    `Olá! Aceda ao nosso Tradutor e Chat Ao Vivo em Tempo Real da *${companyTitle}* através deste link:\n\n${url}\n\nFale ou escreva no seu próprio idioma e conversaremos traduzido instantaneamente! 🌍💬`,

  languageNames: {
    'pt-PT': 'Português (Portugal)',
    'pt-BR': 'Português (Brasil)',
    'en-US': 'Inglês (EUA)',
    'en-GB': 'Inglês (Reino Unido)',
    'fr-FR': 'Francês (Français)',
    'es-ES': 'Espanhol (Español)',
    'uk-UA': 'Ucraniano (Українська)',
    'ro-RO': 'Romeno (Română)',
    'de-DE': 'Alemão (Deutsch)',
    'it-IT': 'Italiano (Italiano)',
    'pl-PL': 'Polaco (Polski)',
    'ru-RU': 'Russo (Русский)',
    'ar-SA': 'Árabe (العربية)',
    'hi-IN': 'Hindi (हिन्दी)',
    'bn-BD': 'Bengali (বাংলা)',
    'nl-NL': 'Holandês (Nederlands)',
    'zh-CN': 'Mandarim (中文)',
  },
  languageShortNames: {
    'pt-PT': 'Português',
    'pt-BR': 'Português (BR)',
    'en-US': 'Inglês (EUA)',
    'en-GB': 'Inglês (UK)',
    'fr-FR': 'Francês',
    'es-ES': 'Espanhol',
    'uk-UA': 'Ucraniano',
    'ro-RO': 'Romeno',
    'de-DE': 'Alemão',
    'it-IT': 'Italiano',
    'pl-PL': 'Polaco',
    'ru-RU': 'Russo',
    'ar-SA': 'Árabe',
    'hi-IN': 'Hindi',
    'bn-BD': 'Bengali',
    'nl-NL': 'Holandês',
    'zh-CN': 'Mandarim',
  },

  closeTitle: 'Fechar',
  limitModalTitle: 'Limite de Clientes Atingido',
  limitModalDescBefore: 'O ',
  limitModalFreePlanBold: 'Plano Gratuito',
  limitModalDescMiddle: ' permite o atendimento de até ',
  limitModalClientsCountBold: (limit) => `${limit} clientes`,
  limitModalDescAfter: ' no Tradutor de Voz & Intérprete Ao Vivo.',
  translatorUsageLabel: 'Utilização do Tradutor:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} Clientes (100%)`,
  limitUsageHint: (limit) => `Pode continuar a conversar com os ${limit} clientes já registados ou fazer upgrade para atender clientes sem limites.`,
  monthlyPlanTitle: 'Plano Mensal',
  monthlyPlanPrice: '9,90€/mês',
  mostPopularBadge: 'Mais Popular',
  annualPlanTitle: 'Plano Anual',
  annualPlanPrice: '89,90€/ano',
  unlimitedClientsBold: 'Clientes Ilimitados',
  inTranslatorSuffix: 'no Tradutor',
  monthlyWorkersLine: '3 Colaboradores no Ponto',
  unlimitedBudgetsInvoicesLine: 'Orçamentos e Faturas Ilimitados',
  annualWorkersBold: '15 Colaboradores',
  annualWorkersSuffix: 'no Ponto',
  upgradeUnlimitedCta: 'Fazer Upgrade para Clientes Ilimitados',
  viewMyClientsBtn: (limit) => `Ver Meus ${limit} Clientes`,
  continueFreeBtn: 'Continuar no Gratuito',

  clientsModalTitle: 'Clientes Atendidos no Tradutor',
  clientsModalFreeSub: (count, limit) => `Plano Gratuito: ${count} de ${limit} clientes registados`,
  clientsModalPremiumSub: (count) => `Plano Premium: ${count} clientes atendidos (Ilimitado)`,
  clientLimitLabel: 'Limite de Clientes:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} Clientes`,
  clientLimitBadgeUnlimited: 'Ilimitado (Premium)',
  clientLimitWarning: (limit) => `Atingiu o limite de ${limit} clientes. Faça upgrade para atender novos clientes sem limites.`,
  upgradeBtn: 'Upgrade',
  startNewClientBtn: '+ Iniciar Novo Atendimento / Cliente',
  noClientsRegistered: 'Ainda não há clientes atendidos registados.',
  editNameTitle: 'Editar nome',
  activeChatBadge: 'Conversa Ativa',
  languageLabel: 'Idioma:',
  roomLabel: 'Sala:',
  messagesLabel: 'Mensagens:',
  qrCodeBtn: 'QR Code',
  continueChatBtn: 'Continuar Conversa',
  closeBtn: 'Fechar',

  connectModalTitle: 'Conectar com o Cliente',
  connectModalDesc: 'Aponte a câmara do telemóvel para aceder à conversa com tradução em tempo real.',
  qrCodeAlt: 'QR Code da Sala de Chat',
  pointCameraHint: 'Aponte a câmara do telemóvel',
  activeRoomLabel: 'Sala Ativa:',
  copiedBtn: 'Copiado!',
  copyBtn: 'Copiar',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'Abrir Chat',
  roomShortLabel: 'Sala:',
  roomPlaceholder: 'ex: SALA_1',
  changeRoomBtn: 'Mudar',
  doneBtn: 'Concluir',

  heroBadge: 'Intérprete Simultâneo AI',
  viewClientsTitle: 'Ver Gestão de Clientes Atendidos',
  clientsBadgeFree: (count, limit) => `Clientes: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `Clientes: ${count} (Ilimitado)`,
  limitShortBadge: (limit) => `Limite ${limit}`,
  roomBadge: (roomId) => `Sala: ${roomId}`,
  interlocutorBadge: (name) => `Interlocutor: ${name}`,
  clientConnectedBadge: 'Cliente Conectado',
  newClientTitle: 'Iniciar Novo Cliente / Nova Sala',
  newClientBtn: 'Novo Cliente',
  clientsListTitle: 'Abrir Lista de Clientes Atendidos',
  clientsBtnCount: (count, limit) => `Clientes (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'Abrir Link e QR Code da Sala para o Cliente',
  linkQrBtn: 'Link & QR',
  autoSpeakOnTitle: 'Voz de leitura ativada',
  autoSpeakOffTitle: 'Voz de leitura desativada',
  clearHistoryTitle: 'Limpar histórico da conversa',
  heroTitle: 'Tradutor & Intérprete de Voz',
  heroSubtitle: 'Comunique sem barreiras linguísticas na obra ou reuniões. Fale no seu idioma e o cliente ouve e lê a tradução imediata.',

  sideALabel: 'Seu Idioma (Você)',
  swapLanguagesTitle: 'Inverter Idiomas (A ⇄ B)',
  sideBDefaultLabel: 'Cliente / Interlocutor',
  sideBInterlocutorLabel: (name) => `Interlocutor (${name})`,
  syncedBadge: 'Sincronizado',

  tabLiveConversation: 'Conversa Ao Vivo',
  tabQuickPhrases: 'Frases Rápidas de Obra',
  connectClientViaQrBtn: 'Conectar Cliente via QR Code',

  emptyChannelTitle: 'Canal de Tradução Pronto',
  emptyChannelDescBefore: 'Fale pelo microfone abaixo ou escreva a sua mensagem em ',
  emptyChannelDescMiddle: '. Ela será traduzida e falada instantaneamente em ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'Conectar Telemóvel do Cliente',
  youSender: (name) => `Você (${name})`,
  translationHeader: (langName) => `Tradução (${langName}):`,
  originalHeader: (langName) => `Original (${langName}):`,
  listenTranslationTitle: (langName) => `Ouvir Tradução em ${langName}`,
  speakingBtn: 'A Falar...',
  listenBtn: 'Ouvir',
  copyTranslationTitle: 'Copiar Tradução',
  shareWhatsAppTitle: 'Partilhar no WhatsApp',
  listeningToLang: (langName) => `A escutar ${langName}...`,
  speakIntoMicPlaceholder: 'Pode falar para o microfone...',
  translatingRealtime: 'A traduzir em tempo real...',
  recordSideATitle: (langName) => `Gravar voz em ${langName}`,
  listeningYouBtn: 'A Ouvir Você...',
  speakShortBtn: (shortLangName) => `Falar (${shortLangName})`,
  recordSideBTitle: (langName) => `Gravar voz do interlocutor em ${langName}`,
  listeningClientBtn: 'A Ouvir Cliente...',
  typeMessageLabel: 'Digitar mensagem para traduzir:',
  youShortLabel: 'Você',
  interlocutorShortLabel: 'Interlocutor',
  typeInLangPlaceholder: (shortLangName) => `Digite em ${shortLangName}...`,
  sendAndTranslateTitle: 'Enviar e Traduzir',
  translateBtn: 'Traduzir',

  quickPhrasesTitle: 'Frases Rápidas & Instruções de Obra',
  quickPhrasesDescBefore: 'Toque em qualquer instrução para traduzir e transmitir instantaneamente em ',
  quickPhrasesDescAfter: '.',
  backToChatBtn: 'Voltar ao Chat',
  quickPhraseGroups: [
    {
      category: 'Segurança & Acesso ao Local',
      phrases: [
        'Por favor, utilize o capacete, colete e botas de segurança no canteiro de obras.',
        'Onde se encontra o quadro elétrico geral e a chave de corte de água?',
        'Qual é o código do portão ou como acedemos ao local da obra?',
      ],
    },
    {
      category: 'Prazos, Medidas & Materiais',
      phrases: [
        'A entrega dos materiais e tintas está agendada para amanhã às 08:00.',
        'Precisamos de validar as medidas antes de aplicar o revestimento.',
        'O trabalho nesta área foi concluído com sucesso e está pronto para verificação.',
      ],
    },
    {
      category: 'Orçamentos & Validação Técnica',
      phrases: [
        'Enviei o orçamento detalhado. Pode confirmar a aprovação?',
        'Podemos agendar a visita técnica para amanhã de tarde?',
        'Ficou alguma dúvida sobre os valores ou materiais incluídos no projeto?',
      ],
    },
  ],

  tipPrefix: 'Dica de Tradução:',
  tipBody: 'Abra o Link/QR Code no telemóvel do cliente para que ele converse em tempo real no idioma dele sem precisar instalar nada!',
  viewQrCodeBtn: 'Ver QR Code',
};

const ptBR: VoiceTranslatorStrings = {
  ...ptPT,
  alertTranslateError: (reason) => `Não foi possível traduzir a mensagem. Verifique a conexão com a internet: ${reason}`,
  alertSpeechNotSupported: 'O seu navegador não suporta reconhecimento de voz direto. Você pode digitar a mensagem no campo de texto abaixo.',
  errMicAccessFailed: 'Não foi possível acessar o microfone. Você pode digitar a mensagem no campo de texto.',
  confirmClearHistory: 'Tem certeza que deseja limpar o seu histórico de conversação?',
  whatsappRoomInvite: (companyTitle, url) =>
    `Olá! Acesse nosso Tradutor e Chat Ao Vivo em Tempo Real da *${companyTitle}* através deste link:\n\n${url}\n\nFale ou escreva no seu próprio idioma e conversaremos traduzido instantaneamente! 🌍💬`,
  limitUsageHint: (limit) => `Você pode continuar conversando com os ${limit} clientes já registrados ou fazer upgrade para atender clientes sem limites.`,
  clientsModalFreeSub: (count, limit) => `Plano Gratuito: ${count} de ${limit} clientes registrados`,
  noClientsRegistered: 'Ainda não há clientes atendidos registrados.',
  connectModalDesc: 'Aponte a câmera do celular para acessar a conversa com tradução em tempo real.',
  pointCameraHint: 'Aponte a câmera do celular',
  connectClientPhoneBtn: 'Conectar Celular do Cliente',
  speakingBtn: 'Falando...',
  shareWhatsAppTitle: 'Compartilhar no WhatsApp',
  listeningToLang: (langName) => `Ouvindo ${langName}...`,
  translatingRealtime: 'Traduzindo em tempo real...',
  listeningYouBtn: 'Ouvindo Você...',
  listeningClientBtn: 'Ouvindo Cliente...',
  quickPhraseGroups: [
    {
      category: 'Segurança & Acesso ao Local',
      phrases: [
        'Por favor, utilize o capacete, colete e botas de segurança no canteiro de obras.',
        'Onde fica o quadro elétrico geral e o registro de água?',
        'Qual é a senha do portão ou como acessamos o local da obra?',
      ],
    },
    {
      category: 'Prazos, Medidas & Materiais',
      phrases: [
        'A entrega dos materiais e tintas está agendada para amanhã às 08:00.',
        'Precisamos validar as medidas antes de aplicar o revestimento.',
        'O trabalho nesta área foi concluído com sucesso e está pronto para verificação.',
      ],
    },
    {
      category: 'Orçamentos & Validação Técnica',
      phrases: [
        'Enviei o orçamento detalhado. Pode confirmar a aprovação?',
        'Podemos agendar a visita técnica para amanhã à tarde?',
        'Ficou alguma dúvida sobre os valores ou materiais incluídos no projeto?',
      ],
    },
  ],
  tipBody: 'Abra o Link/QR Code no celular do cliente para que ele converse em tempo real no idioma dele sem precisar instalar nada!',
};

const enUS: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios Construction',
  professionalLabel: 'Professional',
  clientLabel: 'Client',
  clientDefaultName: (num) => `Client #${num}`,
  errTranslateFallback: 'Error translating message',
  errNetworkFallback: 'Network error',
  alertTranslateError: (reason) => `Could not translate message. Please check your internet connection: ${reason}`,
  alertSpeechNotSupported: 'Your browser does not support direct voice recognition. You can type your message in the text field below.',
  errMicPermissionDenied: 'Microphone permission denied. Click the browser padlock icon to allow microphone access.',
  errMicAccessFailed: 'Could not access the microphone. You can type your message in the text field.',
  confirmClearHistory: 'Are you sure you want to clear your conversation history?',
  whatsappHeader: '*ÁTRIOS Interpreter*',
  whatsappRoomInvite: (companyTitle, url) =>
    `Hello! Access *${companyTitle}*'s Real-Time Live Chat & Voice Translator via this link:\n\n${url}\n\nSpeak or type in your own language and we'll chat with instant translation! 🌍💬`,

  languageNames: {
    'pt-PT': 'Portuguese (Portugal)',
    'pt-BR': 'Portuguese (Brazil)',
    'en-US': 'English (US)',
    'en-GB': 'English (UK)',
    'fr-FR': 'French (Français)',
    'es-ES': 'Spanish (Español)',
    'uk-UA': 'Ukrainian (Українська)',
    'ro-RO': 'Romanian (Română)',
    'de-DE': 'German (Deutsch)',
    'it-IT': 'Italian (Italiano)',
    'pl-PL': 'Polish (Polski)',
    'ru-RU': 'Russian (Русский)',
    'ar-SA': 'Arabic (العربية)',
    'hi-IN': 'Hindi (हिन्दी)',
    'bn-BD': 'Bengali (বাংলা)',
    'nl-NL': 'Dutch (Nederlands)',
    'zh-CN': 'Mandarin (中文)',
  },
  languageShortNames: {
    'pt-PT': 'Portuguese',
    'pt-BR': 'Portuguese (BR)',
    'en-US': 'English (US)',
    'en-GB': 'English (UK)',
    'fr-FR': 'French',
    'es-ES': 'Spanish',
    'uk-UA': 'Ukrainian',
    'ro-RO': 'Romanian',
    'de-DE': 'German',
    'it-IT': 'Italian',
    'pl-PL': 'Polish',
    'ru-RU': 'Russian',
    'ar-SA': 'Arabic',
    'hi-IN': 'Hindi',
    'bn-BD': 'Bengali',
    'nl-NL': 'Dutch',
    'zh-CN': 'Mandarin',
  },

  closeTitle: 'Close',
  limitModalTitle: 'Client Limit Reached',
  limitModalDescBefore: 'The ',
  limitModalFreePlanBold: 'Free Plan',
  limitModalDescMiddle: ' allows up to ',
  limitModalClientsCountBold: (limit) => `${limit} clients`,
  limitModalDescAfter: ' in the Voice Translator & Live Interpreter.',
  translatorUsageLabel: 'Translator Usage:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} Clients (100%)`,
  limitUsageHint: (limit) => `You can keep chatting with the ${limit} registered clients or upgrade to serve unlimited clients.`,
  monthlyPlanTitle: 'Monthly Plan',
  monthlyPlanPrice: '€9.90/mo',
  mostPopularBadge: 'Most Popular',
  annualPlanTitle: 'Annual Plan',
  annualPlanPrice: '€89.90/yr',
  unlimitedClientsBold: 'Unlimited Clients',
  inTranslatorSuffix: 'in Translator',
  monthlyWorkersLine: '3 Workers on Time Tracker',
  unlimitedBudgetsInvoicesLine: 'Unlimited Quotes & Invoices',
  annualWorkersBold: '15 Workers',
  annualWorkersSuffix: 'on Time Tracker',
  upgradeUnlimitedCta: 'Upgrade for Unlimited Clients',
  viewMyClientsBtn: (limit) => `View My ${limit} Clients`,
  continueFreeBtn: 'Continue on Free Plan',

  clientsModalTitle: 'Clients Served in Translator',
  clientsModalFreeSub: (count, limit) => `Free Plan: ${count} of ${limit} clients registered`,
  clientsModalPremiumSub: (count) => `Premium Plan: ${count} clients served (Unlimited)`,
  clientLimitLabel: 'Client Limit:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} Clients`,
  clientLimitBadgeUnlimited: 'Unlimited (Premium)',
  clientLimitWarning: (limit) => `You have reached the ${limit}-client limit. Upgrade to serve unlimited new clients.`,
  upgradeBtn: 'Upgrade',
  startNewClientBtn: '+ Start New Session / Client',
  noClientsRegistered: 'No clients served yet.',
  editNameTitle: 'Edit name',
  activeChatBadge: 'Active Chat',
  languageLabel: 'Language:',
  roomLabel: 'Room:',
  messagesLabel: 'Messages:',
  qrCodeBtn: 'QR Code',
  continueChatBtn: 'Continue Chat',
  closeBtn: 'Close',

  connectModalTitle: 'Connect with Client',
  connectModalDesc: 'Point your phone camera to join the conversation with real-time translation.',
  qrCodeAlt: 'Chat Room QR Code',
  pointCameraHint: 'Point your phone camera',
  activeRoomLabel: 'Active Room:',
  copiedBtn: 'Copied!',
  copyBtn: 'Copy',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'Open Chat',
  roomShortLabel: 'Room:',
  roomPlaceholder: 'e.g. ROOM_1',
  changeRoomBtn: 'Update',
  doneBtn: 'Done',

  heroBadge: 'AI Simultaneous Interpreter',
  viewClientsTitle: 'View Attended Clients Management',
  clientsBadgeFree: (count, limit) => `Clients: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `Clients: ${count} (Unlimited)`,
  limitShortBadge: (limit) => `Limit ${limit}`,
  roomBadge: (roomId) => `Room: ${roomId}`,
  interlocutorBadge: (name) => `Partner: ${name}`,
  clientConnectedBadge: 'Client Connected',
  newClientTitle: 'Start New Client / New Room',
  newClientBtn: 'New Client',
  clientsListTitle: 'Open Attended Clients List',
  clientsBtnCount: (count, limit) => `Clients (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'Open Room Link & QR Code for Client',
  linkQrBtn: 'Link & QR',
  autoSpeakOnTitle: 'Auto voice playback enabled',
  autoSpeakOffTitle: 'Auto voice playback disabled',
  clearHistoryTitle: 'Clear conversation history',
  heroTitle: 'Voice Translator & Interpreter',
  heroSubtitle: 'Communicate with zero language barriers on site or in meetings. Speak in your language and your client hears and reads the instant translation.',

  sideALabel: 'Your Language (You)',
  swapLanguagesTitle: 'Swap Languages (A ⇄ B)',
  sideBDefaultLabel: 'Client / Partner',
  sideBInterlocutorLabel: (name) => `Partner (${name})`,
  syncedBadge: 'Synced',

  tabLiveConversation: 'Live Conversation',
  tabQuickPhrases: 'Site Quick Phrases',
  connectClientViaQrBtn: 'Connect Client via QR Code',

  emptyChannelTitle: 'Translation Channel Ready',
  emptyChannelDescBefore: 'Speak via the microphone below or type your message in ',
  emptyChannelDescMiddle: '. It will be translated and spoken instantly in ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'Connect Client Phone',
  youSender: (name) => `You (${name})`,
  translationHeader: (langName) => `Translation (${langName}):`,
  originalHeader: (langName) => `Original (${langName}):`,
  listenTranslationTitle: (langName) => `Listen to Translation in ${langName}`,
  speakingBtn: 'Speaking...',
  listenBtn: 'Listen',
  copyTranslationTitle: 'Copy Translation',
  shareWhatsAppTitle: 'Share on WhatsApp',
  listeningToLang: (langName) => `Listening in ${langName}...`,
  speakIntoMicPlaceholder: 'Speak into the microphone...',
  translatingRealtime: 'Translating in real time...',
  recordSideATitle: (langName) => `Record voice in ${langName}`,
  listeningYouBtn: 'Listening to You...',
  speakShortBtn: (shortLangName) => `Speak (${shortLangName})`,
  recordSideBTitle: (langName) => `Record partner voice in ${langName}`,
  listeningClientBtn: 'Listening to Client...',
  typeMessageLabel: 'Type a message to translate:',
  youShortLabel: 'You',
  interlocutorShortLabel: 'Partner',
  typeInLangPlaceholder: (shortLangName) => `Type in ${shortLangName}...`,
  sendAndTranslateTitle: 'Send and Translate',
  translateBtn: 'Translate',

  quickPhrasesTitle: 'Quick Phrases & Jobsite Instructions',
  quickPhrasesDescBefore: 'Tap any instruction to translate and send it instantly in ',
  quickPhrasesDescAfter: '.',
  backToChatBtn: 'Back to Chat',
  quickPhraseGroups: [
    {
      category: 'Safety & Site Access',
      phrases: [
        'Please wear your hard hat, safety vest, and work boots on the construction site.',
        'Where are the main electrical panel and the water shut-off valve located?',
        'What is the gate access code or how do we enter the jobsite?',
      ],
    },
    {
      category: 'Deadlines, Measurements & Materials',
      phrases: [
        'The delivery of materials and paint is scheduled for tomorrow at 08:00 AM.',
        'We need to verify the measurements before applying the finish.',
        'The work in this area has been successfully completed and is ready for inspection.',
      ],
    },
    {
      category: 'Quotes & Technical Approval',
      phrases: [
        'I have sent the detailed quote. Could you confirm your approval?',
        'Can we schedule the technical site visit for tomorrow afternoon?',
        'Do you have any questions about the pricing or materials included in the project?',
      ],
    },
  ],

  tipPrefix: 'Translation Tip:',
  tipBody: 'Open the Link/QR Code on your client’s phone so they can chat in real time in their own language without installing anything!',
  viewQrCodeBtn: 'View QR Code',
};

const esES: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios Constructora',
  professionalLabel: 'Profesional',
  clientLabel: 'Cliente',
  clientDefaultName: (num) => `Cliente #${num}`,
  errTranslateFallback: 'Error al traducir el mensaje',
  errNetworkFallback: 'Error de red',
  alertTranslateError: (reason) => `No se pudo traducir el mensaje. Verifica tu conexión a internet: ${reason}`,
  alertSpeechNotSupported: 'Tu navegador no admite reconocimiento de voz directo. Puedes escribir el mensaje en el campo de texto abajo.',
  errMicPermissionDenied: 'Permiso de micrófono denegado. Haz clic en el candado del navegador para permitir el micrófono.',
  errMicAccessFailed: 'No se pudo acceder al micrófono. Puedes escribir el mensaje en el campo de texto.',
  confirmClearHistory: '¿Estás seguro de que deseas borrar el historial de conversación?',
  whatsappHeader: '*ÁTRIOS Intérprete*',
  whatsappRoomInvite: (companyTitle, url) =>
    `¡Hola! Accede a nuestro Traductor y Chat en Vivo en Tiempo Real de *${companyTitle}* mediante este enlace:\n\n${url}\n\n¡Habla o escribe en tu propio idioma y conversaremos traducido al instante! 🌍💬`,

  languageNames: {
    'pt-PT': 'Portugués (Portugal)',
    'pt-BR': 'Portugués (Brasil)',
    'en-US': 'Inglés (EE. UU.)',
    'en-GB': 'Inglés (Reino Unido)',
    'fr-FR': 'Francés (Français)',
    'es-ES': 'Español (España)',
    'uk-UA': 'Ucraniano (Українська)',
    'ro-RO': 'Rumano (Română)',
    'de-DE': 'Alemán (Deutsch)',
    'it-IT': 'Italiano (Italiano)',
    'pl-PL': 'Polaco (Polski)',
    'ru-RU': 'Ruso (Русский)',
    'ar-SA': 'Árabe (العربية)',
    'hi-IN': 'Hindi (हिन्दी)',
    'bn-BD': 'Bengalí (বাংলা)',
    'nl-NL': 'Neerlandés (Nederlands)',
    'zh-CN': 'Mandarín (中文)',
  },
  languageShortNames: {
    'pt-PT': 'Portugués',
    'pt-BR': 'Portugués (BR)',
    'en-US': 'Inglés (US)',
    'en-GB': 'Inglés (UK)',
    'fr-FR': 'Francés',
    'es-ES': 'Español',
    'uk-UA': 'Ucraniano',
    'ro-RO': 'Rumano',
    'de-DE': 'Alemán',
    'it-IT': 'Italiano',
    'pl-PL': 'Polaco',
    'ru-RU': 'Ruso',
    'ar-SA': 'Árabe',
    'hi-IN': 'Hindi',
    'bn-BD': 'Bengalí',
    'nl-NL': 'Neerlandés',
    'zh-CN': 'Mandarín',
  },

  closeTitle: 'Cerrar',
  limitModalTitle: 'Límite de Clientes Alcanzado',
  limitModalDescBefore: 'El ',
  limitModalFreePlanBold: 'Plan Gratuito',
  limitModalDescMiddle: ' permite atender hasta ',
  limitModalClientsCountBold: (limit) => `${limit} clientes`,
  limitModalDescAfter: ' en el Traductor de Voz e Intérprete en Vivo.',
  translatorUsageLabel: 'Uso del Traductor:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} Clientes (100%)`,
  limitUsageHint: (limit) => `Puedes seguir conversando con los ${limit} clientes ya registrados o mejorar tu plan para atender clientes sin límites.`,
  monthlyPlanTitle: 'Plan Mensual',
  monthlyPlanPrice: '9,90€/mes',
  mostPopularBadge: 'Más Popular',
  annualPlanTitle: 'Plan Anual',
  annualPlanPrice: '89,90€/año',
  unlimitedClientsBold: 'Clientes Ilimitados',
  inTranslatorSuffix: 'en el Traductor',
  monthlyWorkersLine: '3 Trabajadores en Control Horario',
  unlimitedBudgetsInvoicesLine: 'Presupuestos y Facturas Ilimitados',
  annualWorkersBold: '15 Trabajadores',
  annualWorkersSuffix: 'en Control Horario',
  upgradeUnlimitedCta: 'Mejorar a Clientes Ilimitados',
  viewMyClientsBtn: (limit) => `Ver Mis ${limit} Clientes`,
  continueFreeBtn: 'Continuar en Gratuito',

  clientsModalTitle: 'Clientes Atendidos en el Traductor',
  clientsModalFreeSub: (count, limit) => `Plan Gratuito: ${count} de ${limit} clientes registrados`,
  clientsModalPremiumSub: (count) => `Plan Premium: ${count} clientes atendidos (Ilimitado)`,
  clientLimitLabel: 'Límite de Clientes:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} Clientes`,
  clientLimitBadgeUnlimited: 'Ilimitado (Premium)',
  clientLimitWarning: (limit) => `Alcanzaste el límite de ${limit} clientes. Mejora tu plan para atender nuevos clientes sin límites.`,
  upgradeBtn: 'Mejorar',
  startNewClientBtn: '+ Iniciar Nueva Atención / Cliente',
  noClientsRegistered: 'Aún no hay clientes atendidos registrados.',
  editNameTitle: 'Editar nombre',
  activeChatBadge: 'Conversación Activa',
  languageLabel: 'Idioma:',
  roomLabel: 'Sala:',
  messagesLabel: 'Mensajes:',
  qrCodeBtn: 'Código QR',
  continueChatBtn: 'Continuar Conversación',
  closeBtn: 'Cerrar',

  connectModalTitle: 'Conectar con el Cliente',
  connectModalDesc: 'Apunta la cámara del móvil para acceder a la conversación con traducción en tiempo real.',
  qrCodeAlt: 'Código QR de la Sala de Chat',
  pointCameraHint: 'Apunta la cámara del móvil',
  activeRoomLabel: 'Sala Activa:',
  copiedBtn: '¡Copiado!',
  copyBtn: 'Copiar',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'Abrir Chat',
  roomShortLabel: 'Sala:',
  roomPlaceholder: 'ej: SALA_1',
  changeRoomBtn: 'Cambiar',
  doneBtn: 'Listo',

  heroBadge: 'Intérprete Simultáneo IA',
  viewClientsTitle: 'Ver Gestión de Clientes Atendidos',
  clientsBadgeFree: (count, limit) => `Clientes: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `Clientes: ${count} (Ilimitado)`,
  limitShortBadge: (limit) => `Límite ${limit}`,
  roomBadge: (roomId) => `Sala: ${roomId}`,
  interlocutorBadge: (name) => `Interlocutor: ${name}`,
  clientConnectedBadge: 'Cliente Conectado',
  newClientTitle: 'Iniciar Nuevo Cliente / Nueva Sala',
  newClientBtn: 'Nuevo Cliente',
  clientsListTitle: 'Abrir Lista de Clientes Atendidos',
  clientsBtnCount: (count, limit) => `Clientes (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'Abrir Enlace y Código QR de la Sala para el Cliente',
  linkQrBtn: 'Enlace & QR',
  autoSpeakOnTitle: 'Lectura por voz activada',
  autoSpeakOffTitle: 'Lectura por voz desactivada',
  clearHistoryTitle: 'Borrar historial de conversación',
  heroTitle: 'Traductor e Intérprete de Voz',
  heroSubtitle: 'Comunícate sin barreras idiomáticas en la obra o en reuniones. Habla en tu idioma y el cliente escucha y lee la traducción inmediata.',

  sideALabel: 'Tu Idioma (Tú)',
  swapLanguagesTitle: 'Invertir Idiomas (A ⇄ B)',
  sideBDefaultLabel: 'Cliente / Interlocutor',
  sideBInterlocutorLabel: (name) => `Interlocutor (${name})`,
  syncedBadge: 'Sincronizado',

  tabLiveConversation: 'Conversación en Vivo',
  tabQuickPhrases: 'Frases Rápidas de Obra',
  connectClientViaQrBtn: 'Conectar Cliente vía Código QR',

  emptyChannelTitle: 'Canal de Traducción Listo',
  emptyChannelDescBefore: 'Habla por el micrófono de abajo o escribe tu mensaje en ',
  emptyChannelDescMiddle: '. Se traducirá y reproducirá al instante en ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'Conectar Móvil del Cliente',
  youSender: (name) => `Tú (${name})`,
  translationHeader: (langName) => `Traducción (${langName}):`,
  originalHeader: (langName) => `Original (${langName}):`,
  listenTranslationTitle: (langName) => `Escuchar Traducción en ${langName}`,
  speakingBtn: 'Hablando...',
  listenBtn: 'Escuchar',
  copyTranslationTitle: 'Copiar Traducción',
  shareWhatsAppTitle: 'Compartir en WhatsApp',
  listeningToLang: (langName) => `Escuchando ${langName}...`,
  speakIntoMicPlaceholder: 'Puedes hablar al micrófono...',
  translatingRealtime: 'Traduciendo en tiempo real...',
  recordSideATitle: (langName) => `Grabar voz en ${langName}`,
  listeningYouBtn: 'Escuchándote...',
  speakShortBtn: (shortLangName) => `Hablar (${shortLangName})`,
  recordSideBTitle: (langName) => `Grabar voz del interlocutor en ${langName}`,
  listeningClientBtn: 'Escuchando al Cliente...',
  typeMessageLabel: 'Escribir mensaje para traducir:',
  youShortLabel: 'Tú',
  interlocutorShortLabel: 'Interlocutor',
  typeInLangPlaceholder: (shortLangName) => `Escribe en ${shortLangName}...`,
  sendAndTranslateTitle: 'Enviar y Traducir',
  translateBtn: 'Traducir',

  quickPhrasesTitle: 'Frases Rápidas e Instrucciones de Obra',
  quickPhrasesDescBefore: 'Toca cualquier instrucción para traducir y transmitir al instante en ',
  quickPhrasesDescAfter: '.',
  backToChatBtn: 'Volver al Chat',
  quickPhraseGroups: [
    {
      category: 'Seguridad y Acceso al Lugar',
      phrases: [
        'Por favor, utiliza casco, chaleco y botas de seguridad en la obra.',
        '¿Dónde se encuentra el cuadro eléctrico general y la llave de corte de agua?',
        '¿Cuál es el código del portón o cómo accedemos al lugar de la obra?',
      ],
    },
    {
      category: 'Plazos, Medidas y Materiales',
      phrases: [
        'La entrega de los materiales y pinturas está programada para mañana a las 08:00.',
        'Necesitamos validar las medidas antes de aplicar el revestimiento.',
        'El trabajo en esta área se ha completado con éxito y está listo para su revisión.',
      ],
    },
    {
      category: 'Presupuestos y Validación Técnica',
      phrases: [
        'He enviado el presupuesto detallado. ¿Puedes confirmar su aprobación?',
        '¿Podemos programar la visita técnica para mañana por la tarde?',
        '¿Quedó alguna duda sobre los precios o materiales incluidos en el proyecto?',
      ],
    },
  ],

  tipPrefix: 'Consejo de Traducción:',
  tipBody: '¡Abre el Enlace/Código QR en el móvil del cliente para que converse en tiempo real en su idioma sin instalar nada!',
  viewQrCodeBtn: 'Ver Código QR',
};

const frFR: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios Construction',
  professionalLabel: 'Professionnel',
  clientLabel: 'Client',
  clientDefaultName: (num) => `Client #${num}`,
  errTranslateFallback: 'Erreur lors de la traduction du message',
  errNetworkFallback: 'Erreur réseau',
  alertTranslateError: (reason) => `Impossible de traduire le message. Vérifiez votre connexion internet : ${reason}`,
  alertSpeechNotSupported: 'Votre navigateur ne prend pas en charge la reconnaissance vocale directe. Vous pouvez saisir le message ci-dessous.',
  errMicPermissionDenied: 'Autorisation du microphone refusée. Cliquez sur le cadenas du navigateur pour autoriser le microphone.',
  errMicAccessFailed: "Impossible d'accéder au microphone. Vous pouvez saisir le message dans le champ de texte.",
  confirmClearHistory: "Êtes-vous sûr de vouloir effacer l'historique de conversation ?",
  whatsappHeader: '*ÁTRIOS Interprète*',
  whatsappRoomInvite: (companyTitle, url) =>
    `Bonjour ! Accédez au Traducteur et Chat en Direct en Temps Réel de *${companyTitle}* via ce lien :\n\n${url}\n\nParlez ou écrivez dans votre langue et nous échangerons avec traduction instantanée ! 🌍💬`,

  languageNames: {
    'pt-PT': 'Portugais (Portugal)',
    'pt-BR': 'Portugais (Brésil)',
    'en-US': 'Anglais (US)',
    'en-GB': 'Anglais (Royaume-Uni)',
    'fr-FR': 'Français (France)',
    'es-ES': 'Espagnol (Español)',
    'uk-UA': 'Ukrainien (Українська)',
    'ro-RO': 'Roumain (Română)',
    'de-DE': 'Allemand (Deutsch)',
    'it-IT': 'Italien (Italiano)',
    'pl-PL': 'Polonais (Polski)',
    'ru-RU': 'Russe (Русский)',
    'ar-SA': 'Arabe (العربية)',
    'hi-IN': 'Hindi (हिन्दी)',
    'bn-BD': 'Bengali (বাংলা)',
    'nl-NL': 'Néerlandais (Nederlands)',
    'zh-CN': 'Mandarin (中文)',
  },
  languageShortNames: {
    'pt-PT': 'Portugais',
    'pt-BR': 'Portugais (BR)',
    'en-US': 'Anglais (US)',
    'en-GB': 'Anglais (UK)',
    'fr-FR': 'Français',
    'es-ES': 'Espagnol',
    'uk-UA': 'Ukrainien',
    'ro-RO': 'Roumain',
    'de-DE': 'Allemand',
    'it-IT': 'Italien',
    'pl-PL': 'Polonais',
    'ru-RU': 'Russe',
    'ar-SA': 'Arabe',
    'hi-IN': 'Hindi',
    'bn-BD': 'Bengali',
    'nl-NL': 'Néerlandais',
    'zh-CN': 'Mandarin',
  },

  closeTitle: 'Fermer',
  limitModalTitle: 'Limite de Clients Atteinte',
  limitModalDescBefore: 'Le ',
  limitModalFreePlanBold: 'Plan Gratuit',
  limitModalDescMiddle: " permet de gérer jusqu'à ",
  limitModalClientsCountBold: (limit) => `${limit} clients`,
  limitModalDescAfter: " dans le Traducteur Vocal & Interprète en Direct.",
  translatorUsageLabel: 'Utilisation du Traducteur :',
  limitUsageRatio: (count, limit) => `${count} / ${limit} Clients (100%)`,
  limitUsageHint: (limit) => `Vous pouvez continuer à discuter avec les ${limit} clients déjà enregistrés ou passer à un plan supérieur pour un nombre illimité.`,
  monthlyPlanTitle: 'Plan Mensuel',
  monthlyPlanPrice: '9,90€/mois',
  mostPopularBadge: 'Le Plus Populaire',
  annualPlanTitle: 'Plan Annuel',
  annualPlanPrice: '89,90€/an',
  unlimitedClientsBold: 'Clients Illimités',
  inTranslatorSuffix: 'dans le Traducteur',
  monthlyWorkersLine: '3 Employés au Pointage',
  unlimitedBudgetsInvoicesLine: 'Devis & Factures Illimités',
  annualWorkersBold: '15 Employés',
  annualWorkersSuffix: 'au Pointage',
  upgradeUnlimitedCta: 'Passer aux Clients Illimités',
  viewMyClientsBtn: (limit) => `Voir Mes ${limit} Clients`,
  continueFreeBtn: 'Continuer en Gratuit',

  clientsModalTitle: 'Clients Traités dans le Traducteur',
  clientsModalFreeSub: (count, limit) => `Plan Gratuit : ${count} sur ${limit} clients enregistrés`,
  clientsModalPremiumSub: (count) => `Plan Premium : ${count} clients traités (Illimité)`,
  clientLimitLabel: 'Limite de Clients :',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} Clients`,
  clientLimitBadgeUnlimited: 'Illimité (Premium)',
  clientLimitWarning: (limit) => `Vous avez atteint la limite de ${limit} clients. Passez à Premium pour servir de nouveaux clients sans limites.`,
  upgradeBtn: 'Mettre à niveau',
  startNewClientBtn: '+ Démarrer un Nouveau Client / Suivi',
  noClientsRegistered: 'Aucun client enregistré pour le moment.',
  editNameTitle: 'Modifier le nom',
  activeChatBadge: 'Discussion Active',
  languageLabel: 'Langue :',
  roomLabel: 'Salle :',
  messagesLabel: 'Messages :',
  qrCodeBtn: 'QR Code',
  continueChatBtn: 'Reprendre la Discussion',
  closeBtn: 'Fermer',

  connectModalTitle: 'Connecter avec le Client',
  connectModalDesc: 'Pointez la caméra du téléphone pour accéder à la conversation traduite en temps réel.',
  qrCodeAlt: 'QR Code de la Salle de Chat',
  pointCameraHint: 'Pointez la caméra du téléphone',
  activeRoomLabel: 'Salle Active :',
  copiedBtn: 'Copié !',
  copyBtn: 'Copier',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'Ouvrir le Chat',
  roomShortLabel: 'Salle :',
  roomPlaceholder: 'ex : SALLE_1',
  changeRoomBtn: 'Changer',
  doneBtn: 'Terminer',

  heroBadge: 'Interprète Simultané IA',
  viewClientsTitle: 'Gérer les Clients Traités',
  clientsBadgeFree: (count, limit) => `Clients : ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `Clients : ${count} (Illimité)`,
  limitShortBadge: (limit) => `Limite ${limit}`,
  roomBadge: (roomId) => `Salle : ${roomId}`,
  interlocutorBadge: (name) => `Interlocuteur : ${name}`,
  clientConnectedBadge: 'Client Connecté',
  newClientTitle: 'Démarrer un Nouveau Client / Nouvelle Salle',
  newClientBtn: 'Nouveau Client',
  clientsListTitle: 'Ouvrir la Liste des Clients Traités',
  clientsBtnCount: (count, limit) => `Clients (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'Ouvrir le Lien et QR Code de la Salle pour le Client',
  linkQrBtn: 'Lien & QR',
  autoSpeakOnTitle: 'Lecture vocale activée',
  autoSpeakOffTitle: 'Lecture vocale désactivée',
  clearHistoryTitle: "Effacer l'historique de conversation",
  heroTitle: 'Traducteur & Interprète Vocal',
  heroSubtitle: 'Communiquez sans barrière linguistique sur chantier ou en réunion. Parlez dans votre langue et le client entend et lit la traduction immédiate.',

  sideALabel: 'Votre Langue (Vous)',
  swapLanguagesTitle: 'Inverser les Langues (A ⇄ B)',
  sideBDefaultLabel: 'Client / Interlocuteur',
  sideBInterlocutorLabel: (name) => `Interlocuteur (${name})`,
  syncedBadge: 'Synchronisé',

  tabLiveConversation: 'Conversation en Direct',
  tabQuickPhrases: 'Phrases Rapides de Chantier',
  connectClientViaQrBtn: 'Connecter le Client via QR Code',

  emptyChannelTitle: 'Canal de Traduction Prêt',
  emptyChannelDescBefore: 'Parlez via le micro ci-dessous ou saisissez votre message en ',
  emptyChannelDescMiddle: '. Il sera traduit et prononcé instantanément en ',
  emptyChannelDescAfter: ' !',
  connectClientPhoneBtn: 'Connecter le Téléphone du Client',
  youSender: (name) => `Vous (${name})`,
  translationHeader: (langName) => `Traduction (${langName}) :`,
  originalHeader: (langName) => `Original (${langName}) :`,
  listenTranslationTitle: (langName) => `Écouter la Traduction en ${langName}`,
  speakingBtn: 'Lecture...',
  listenBtn: 'Écouter',
  copyTranslationTitle: 'Copier la Traduction',
  shareWhatsAppTitle: 'Partager sur WhatsApp',
  listeningToLang: (langName) => `Écoute en ${langName}...`,
  speakIntoMicPlaceholder: 'Parlez dans le microphone...',
  translatingRealtime: 'Traduction en temps réel...',
  recordSideATitle: (langName) => `Enregistrer votre voix en ${langName}`,
  listeningYouBtn: 'Vous écoute...',
  speakShortBtn: (shortLangName) => `Parler (${shortLangName})`,
  recordSideBTitle: (langName) => `Enregistrer l'interlocuteur en ${langName}`,
  listeningClientBtn: 'Écoute du Client...',
  typeMessageLabel: 'Saisir un message à traduire :',
  youShortLabel: 'Vous',
  interlocutorShortLabel: 'Interlocuteur',
  typeInLangPlaceholder: (shortLangName) => `Écrire en ${shortLangName}...`,
  sendAndTranslateTitle: 'Envoyer et Traduire',
  translateBtn: 'Traduire',

  quickPhrasesTitle: 'Phrases Rapides & Instructions de Chantier',
  quickPhrasesDescBefore: 'Touchez une instruction pour la traduire et la transmettre instantanément en ',
  quickPhrasesDescAfter: '.',
  backToChatBtn: 'Retour au Chat',
  quickPhraseGroups: [
    {
      category: 'Sécurité & Accès au Chantier',
      phrases: [
        'Veuillez porter votre casque, gilet et chaussures de sécurité sur le chantier.',
        "Où se trouvent le tableau électrique principal et la vanne d'arrêt d'eau ?",
        "Quel est le code du portail ou comment accéder au lieu du chantier ?",
      ],
    },
    {
      category: 'Délais, Mesures & Matériaux',
      phrases: [
        'La livraison des matériaux et peintures est prévue demain à 08h00.',
        'Nous devons valider les mesures avant de poser le revêtement.',
        'Le travail dans cette zone est terminé avec succès et prêt pour vérification.',
      ],
    },
    {
      category: 'Devis & Validation Technique',
      phrases: [
        "J'ai envoyé le devis détaillé. Pouvez-vous confirmer votre accord ?",
        'Pouvons-nous planifier la visite technique demain après-midi ?',
        'Avez-vous des questions sur les prix ou les matériaux inclus dans le projet ?',
      ],
    },
  ],

  tipPrefix: 'Astuce de Traduction :',
  tipBody: "Ouvrez le Lien/QR Code sur le téléphone du client pour qu'il discute en temps réel dans sa langue sans rien installer !",
  viewQrCodeBtn: 'Voir le QR Code',
};

const itIT: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios Costruzioni',
  professionalLabel: 'Professionista',
  clientLabel: 'Cliente',
  clientDefaultName: (num) => `Cliente #${num}`,
  errTranslateFallback: 'Errore nella traduzione del messaggio',
  errNetworkFallback: 'Errore di rete',
  alertTranslateError: (reason) => `Impossibile tradurre il messaggio. Verifica la connessione internet: ${reason}`,
  alertSpeechNotSupported: 'Il tuo browser non supporta il riconoscimento vocale diretto. Puoi scrivere il messaggio nel campo di testo qui sotto.',
  errMicPermissionDenied: 'Permesso microfono negato. Clicca sul lucchetto del browser per consentire il microfono.',
  errMicAccessFailed: 'Impossibile accedere al microfono. Puoi scrivere il messaggio nel campo di testo.',
  confirmClearHistory: 'Sei sicuro di voler cancellare la cronologia della conversazione?',
  whatsappHeader: '*ÁTRIOS Interprete*',
  whatsappRoomInvite: (companyTitle, url) =>
    `Ciao! Accedi al Traduttore e Chat dal Vivo in Tempo Reale di *${companyTitle}* tramite questo link:\n\n${url}\n\nParla o scrivi nella tua lingua e parleremo con traduzione istantanea! 🌍💬`,

  languageNames: {
    'pt-PT': 'Portoghese (Portogallo)',
    'pt-BR': 'Portoghese (Brasile)',
    'en-US': 'Inglese (USA)',
    'en-GB': 'Inglese (Regno Unito)',
    'fr-FR': 'Francese (Français)',
    'es-ES': 'Spagnolo (Español)',
    'uk-UA': 'Ucraino (Українська)',
    'ro-RO': 'Rumeno (Română)',
    'de-DE': 'Tedesco (Deutsch)',
    'it-IT': 'Italiano (Italia)',
    'pl-PL': 'Polacco (Polski)',
    'ru-RU': 'Russo (Русский)',
    'ar-SA': 'Arabo (العربية)',
    'hi-IN': 'Hindi (हिन्दी)',
    'bn-BD': 'Bengalese (বাংলা)',
    'nl-NL': 'Olandese (Nederlands)',
    'zh-CN': 'Mandarino (中文)',
  },
  languageShortNames: {
    'pt-PT': 'Portoghese',
    'pt-BR': 'Portoghese (BR)',
    'en-US': 'Inglese (US)',
    'en-GB': 'Inglese (UK)',
    'fr-FR': 'Francese',
    'es-ES': 'Spagnolo',
    'uk-UA': 'Ucraino',
    'ro-RO': 'Rumeno',
    'de-DE': 'Tedesco',
    'it-IT': 'Italiano',
    'pl-PL': 'Polacco',
    'ru-RU': 'Russo',
    'ar-SA': 'Arabo',
    'hi-IN': 'Hindi',
    'bn-BD': 'Bengalese',
    'nl-NL': 'Olandese',
    'zh-CN': 'Mandarino',
  },

  closeTitle: 'Chiudi',
  limitModalTitle: 'Limite Clienti Raggiunto',
  limitModalDescBefore: 'Il ',
  limitModalFreePlanBold: 'Piano Gratuito',
  limitModalDescMiddle: ' consente di gestire fino a ',
  limitModalClientsCountBold: (limit) => `${limit} clienti`,
  limitModalDescAfter: ' nel Traduttore Vocale & Interprete Live.',
  translatorUsageLabel: 'Utilizzo del Traduttore:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} Clienti (100%)`,
  limitUsageHint: (limit) => `Puoi continuare a chattare con i ${limit} clienti già registrati o passare al piano superiore per clienti illimitati.`,
  monthlyPlanTitle: 'Piano Mensile',
  monthlyPlanPrice: '9,90€/mese',
  mostPopularBadge: 'Più Popolare',
  annualPlanTitle: 'Piano Annuale',
  annualPlanPrice: '89,90€/anno',
  unlimitedClientsBold: 'Clienti Illimitati',
  inTranslatorSuffix: 'nel Traduttore',
  monthlyWorkersLine: '3 Collaboratori nelle Presenze',
  unlimitedBudgetsInvoicesLine: 'Preventivi e Fatture Illimitati',
  annualWorkersBold: '15 Collaboratori',
  annualWorkersSuffix: 'nelle Presenze',
  upgradeUnlimitedCta: 'Passa a Clienti Illimitati',
  viewMyClientsBtn: (limit) => `Vedi i Miei ${limit} Clienti`,
  continueFreeBtn: 'Continua Gratis',

  clientsModalTitle: 'Clienti Serviti nel Traduttore',
  clientsModalFreeSub: (count, limit) => `Piano Gratuito: ${count} di ${limit} clienti registrati`,
  clientsModalPremiumSub: (count) => `Piano Premium: ${count} clienti serviti (Illimitato)`,
  clientLimitLabel: 'Limite Clienti:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} Clienti`,
  clientLimitBadgeUnlimited: 'Illimitato (Premium)',
  clientLimitWarning: (limit) => `Hai raggiunto il limite di ${limit} clienti. Passa a Premium per nuovi clienti senza limiti.`,
  upgradeBtn: 'Aggiorna',
  startNewClientBtn: '+ Avvia Nuova Sessione / Cliente',
  noClientsRegistered: 'Nessun cliente servito registrato finora.',
  editNameTitle: 'Modifica nome',
  activeChatBadge: 'Chat Attiva',
  languageLabel: 'Lingua:',
  roomLabel: 'Stanza:',
  messagesLabel: 'Messaggi:',
  qrCodeBtn: 'Codice QR',
  continueChatBtn: 'Continua Chat',
  closeBtn: 'Chiudi',

  connectModalTitle: 'Connetti con il Cliente',
  connectModalDesc: 'Inquadra con la fotocamera del telefono per accedere alla chat con traduzione in tempo reale.',
  qrCodeAlt: 'Codice QR della Stanza Chat',
  pointCameraHint: 'Inquadra con la fotocamera',
  activeRoomLabel: 'Stanza Attiva:',
  copiedBtn: 'Copiato!',
  copyBtn: 'Copia',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'Apri Chat',
  roomShortLabel: 'Stanza:',
  roomPlaceholder: 'es: STANZA_1',
  changeRoomBtn: 'Cambia',
  doneBtn: 'Fine',

  heroBadge: 'Interprete Simultaneo IA',
  viewClientsTitle: 'Gestione Clienti Serviti',
  clientsBadgeFree: (count, limit) => `Clienti: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `Clienti: ${count} (Illimitato)`,
  limitShortBadge: (limit) => `Limite ${limit}`,
  roomBadge: (roomId) => `Stanza: ${roomId}`,
  interlocutorBadge: (name) => `Interlocutore: ${name}`,
  clientConnectedBadge: 'Cliente Connesso',
  newClientTitle: 'Avvia Nuovo Cliente / Nuova Stanza',
  newClientBtn: 'Nuovo Cliente',
  clientsListTitle: 'Apri Lista Clienti Serviti',
  clientsBtnCount: (count, limit) => `Clienti (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'Apri Link e Codice QR della Stanza per il Cliente',
  linkQrBtn: 'Link & QR',
  autoSpeakOnTitle: 'Lettura vocale attivata',
  autoSpeakOffTitle: 'Lettura vocale disattivata',
  clearHistoryTitle: 'Cancella cronologia conversazione',
  heroTitle: 'Traduttore & Interprete Vocale',
  heroSubtitle: 'Comunica senza barriere linguistiche in cantiere o in riunione. Parla nella tua lingua e il cliente ascolta e legge la traduzione immediata.',

  sideALabel: 'La Tua Lingua (Tu)',
  swapLanguagesTitle: 'Scambia Lingue (A ⇄ B)',
  sideBDefaultLabel: 'Cliente / Interlocutore',
  sideBInterlocutorLabel: (name) => `Interlocutore (${name})`,
  syncedBadge: 'Sincronizzato',

  tabLiveConversation: 'Conversazione Live',
  tabQuickPhrases: 'Frasi Rapide da Cantiere',
  connectClientViaQrBtn: 'Connetti Cliente via Codice QR',

  emptyChannelTitle: 'Canale di Traduzione Pronto',
  emptyChannelDescBefore: 'Parla dal microfono qui sotto o scrivi il messaggio in ',
  emptyChannelDescMiddle: '. Verrà tradotto e pronunciato istantaneamente in ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'Connetti Telefono del Cliente',
  youSender: (name) => `Tu (${name})`,
  translationHeader: (langName) => `Traduzione (${langName}):`,
  originalHeader: (langName) => `Originale (${langName}):`,
  listenTranslationTitle: (langName) => `Ascolta Traduzione in ${langName}`,
  speakingBtn: 'In riproduzione...',
  listenBtn: 'Ascolta',
  copyTranslationTitle: 'Copia Traduzione',
  shareWhatsAppTitle: 'Condividi su WhatsApp',
  listeningToLang: (langName) => `Ascolto in ${langName}...`,
  speakIntoMicPlaceholder: 'Puoi parlare nel microfono...',
  translatingRealtime: 'Traduzione in tempo reale...',
  recordSideATitle: (langName) => `Registra voce in ${langName}`,
  listeningYouBtn: 'Ti sto ascoltando...',
  speakShortBtn: (shortLangName) => `Parla (${shortLangName})`,
  recordSideBTitle: (langName) => `Registra voce interlocutore in ${langName}`,
  listeningClientBtn: 'Ascoltando il Cliente...',
  typeMessageLabel: 'Scrivi messaggio da tradurre:',
  youShortLabel: 'Tu',
  interlocutorShortLabel: 'Interlocutore',
  typeInLangPlaceholder: (shortLangName) => `Scrivi in ${shortLangName}...`,
  sendAndTranslateTitle: 'Invia e Traduci',
  translateBtn: 'Traduci',

  quickPhrasesTitle: 'Frasi Rapide & Istruzioni di Cantiere',
  quickPhrasesDescBefore: 'Tocca una qualsiasi istruzione per tradurla e inviarla istantaneamente in ',
  quickPhrasesDescAfter: '.',
  backToChatBtn: 'Torna alla Chat',
  quickPhraseGroups: [
    {
      category: 'Sicurezza & Accesso al Cantiere',
      phrases: [
        'Per favore, indossa casco, giubbotto e scarpe antinfortunistiche in cantiere.',
        "Dove si trovano il quadro elettrico generale e la valvola di chiusura dell'acqua?",
        'Qual è il codice del cancello o come si accede al cantiere?',
      ],
    },
    {
      category: 'Tempi, Misure & Materiali',
      phrases: [
        'La consegna dei materiali e delle vernici è prevista per domani alle 08:00.',
        'Dobbiamo verificare le misure prima di applicare il rivestimento.',
        'Il lavoro in questa zona è stato completato con successo ed è pronto per il controllo.',
      ],
    },
    {
      category: 'Preventivi & Approvazione Tecnica',
      phrases: [
        'Ho inviato il preventivo dettagliato. Puoi confermare l’approvazione?',
        'Possiamo fissare il sopralluogo tecnico per domani pomeriggio?',
        'Hai domande sui prezzi o sui materiali inclusi nel progetto?',
      ],
    },
  ],

  tipPrefix: 'Suggerimento:',
  tipBody: 'Apri il Link/Codice QR sul telefono del cliente per chattare in tempo reale nella sua lingua senza installare nulla!',
  viewQrCodeBtn: 'Vedi Codice QR',
};

const ruRU: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios Строй',
  professionalLabel: 'Специалист',
  clientLabel: 'Клиент',
  clientDefaultName: (num) => `Клиент #${num}`,
  errTranslateFallback: 'Ошибка при переводе сообщения',
  errNetworkFallback: 'Ошибка сети',
  alertTranslateError: (reason) => `Не удалось перевести сообщение. Проверьте подключение к интернету: ${reason}`,
  alertSpeechNotSupported: 'Ваш браузер не поддерживает прямое распознавание речи. Вы можете ввести сообщение в текстовое поле ниже.',
  errMicPermissionDenied: 'Доступ к микрофону запрещён. Нажмите на значок замка в браузере, чтобы разрешить микрофон.',
  errMicAccessFailed: 'Не удалось получить доступ к микрофону. Вы можете ввести сообщение в текстовое поле.',
  confirmClearHistory: 'Вы уверены, что хотите очистить историю переписки?',
  whatsappHeader: '*ÁTRIOS Переводчик*',
  whatsappRoomInvite: (companyTitle, url) =>
    `Здравствуйте! Перейдите в живой голосовой переводчик и чат компании *${companyTitle}* по этой ссылке:\n\n${url}\n\nГоворите или пишите на своём языке — мы общаемся с мгновенным переводом! 🌍💬`,

  languageNames: {
    'pt-PT': 'Португальский (Portugal)',
    'pt-BR': 'Португальский (Бразилия)',
    'en-US': 'Английский (США)',
    'en-GB': 'Английский (Великобритания)',
    'fr-FR': 'Французский (Français)',
    'es-ES': 'Испанский (Español)',
    'uk-UA': 'Украинский (Українська)',
    'ro-RO': 'Румынский (Română)',
    'de-DE': 'Немецкий (Deutsch)',
    'it-IT': 'Итальянский (Italiano)',
    'pl-PL': 'Польский (Polski)',
    'ru-RU': 'Русский (Россия)',
    'ar-SA': 'Арабский (العربية)',
    'hi-IN': 'Хинди (हिन्दी)',
    'bn-BD': 'Бенгальский (বাংলা)',
    'nl-NL': 'Нидерландский (Nederlands)',
    'zh-CN': 'Китайский (中文)',
  },
  languageShortNames: {
    'pt-PT': 'Португальский',
    'pt-BR': 'Португальский (BR)',
    'en-US': 'Английский (US)',
    'en-GB': 'Английский (UK)',
    'fr-FR': 'Французский',
    'es-ES': 'Испанский',
    'uk-UA': 'Украинский',
    'ro-RO': 'Румынский',
    'de-DE': 'Немецкий',
    'it-IT': 'Итальянский',
    'pl-PL': 'Польский',
    'ru-RU': 'Русский',
    'ar-SA': 'Арабский',
    'hi-IN': 'Хинди',
    'bn-BD': 'Бенгальский',
    'nl-NL': 'Нидерландский',
    'zh-CN': 'Китайский',
  },

  closeTitle: 'Закрыть',
  limitModalTitle: 'Достигнут лимит клиентов',
  limitModalDescBefore: '',
  limitModalFreePlanBold: 'Бесплатный тариф',
  limitModalDescMiddle: ' позволяет обслуживать до ',
  limitModalClientsCountBold: (limit) => `${limit} клиентов`,
  limitModalDescAfter: ' в голосовом переводчике и живом чате.',
  translatorUsageLabel: 'Использование переводчика:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} клиентов (100%)`,
  limitUsageHint: (limit) => `Вы можете продолжить общение с ${limit} уже добавленными клиентами или перейти на платный тариф без ограничений.`,
  monthlyPlanTitle: 'Месячный тариф',
  monthlyPlanPrice: '9,90€/мес',
  mostPopularBadge: 'Популярный',
  annualPlanTitle: 'Годовой тариф',
  annualPlanPrice: '89,90€/год',
  unlimitedClientsBold: 'Безлимитные клиенты',
  inTranslatorSuffix: 'в переводчике',
  monthlyWorkersLine: '3 сотрудника в табеле',
  unlimitedBudgetsInvoicesLine: 'Безлимитные сметы и счета',
  annualWorkersBold: '15 сотрудников',
  annualWorkersSuffix: 'в табеле',
  upgradeUnlimitedCta: 'Перейти на безлимит клиентов',
  viewMyClientsBtn: (limit) => `Мои ${limit} клиентов`,
  continueFreeBtn: 'Остаться на бесплатном',

  clientsModalTitle: 'Клиенты в переводчике',
  clientsModalFreeSub: (count, limit) => `Бесплатный тариф: ${count} из ${limit} клиентов`,
  clientsModalPremiumSub: (count) => `Премиум-тариф: ${count} клиентов (безлимит)`,
  clientLimitLabel: 'Лимит клиентов:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} клиентов`,
  clientLimitBadgeUnlimited: 'Безлимит (Premium)',
  clientLimitWarning: (limit) => `Достигнут лимит в ${limit} клиентов. Обновите тариф для безлимитной работы.`,
  upgradeBtn: 'Улучшить',
  startNewClientBtn: '+ Начать новый диалог / клиента',
  noClientsRegistered: 'Пока нет зарегистрированных клиентов.',
  editNameTitle: 'Изменить имя',
  activeChatBadge: 'Активный чат',
  languageLabel: 'Язык:',
  roomLabel: 'Комната:',
  messagesLabel: 'Сообщений:',
  qrCodeBtn: 'QR-код',
  continueChatBtn: 'Продолжить чат',
  closeBtn: 'Закрыть',

  connectModalTitle: 'Подключить клиента',
  connectModalDesc: 'Наведите камеру телефона, чтобы войти в чат с переводом в реальном времени.',
  qrCodeAlt: 'QR-код комнаты чата',
  pointCameraHint: 'Наведите камеру телефона',
  activeRoomLabel: 'Активная комната:',
  copiedBtn: 'Скопировано!',
  copyBtn: 'Копировать',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'Открыть чат',
  roomShortLabel: 'Комната:',
  roomPlaceholder: 'напр. ROOM_1',
  changeRoomBtn: 'Сменить',
  doneBtn: 'Готово',

  heroBadge: 'Синхронный ИИ-переводчик',
  viewClientsTitle: 'Управление клиентами',
  clientsBadgeFree: (count, limit) => `Клиенты: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `Клиенты: ${count} (Безлимит)`,
  limitShortBadge: (limit) => `Лимит ${limit}`,
  roomBadge: (roomId) => `Комната: ${roomId}`,
  interlocutorBadge: (name) => `Собеседник: ${name}`,
  clientConnectedBadge: 'Клиент подключён',
  newClientTitle: 'Новый клиент / новая комната',
  newClientBtn: 'Новый клиент',
  clientsListTitle: 'Открыть список клиентов',
  clientsBtnCount: (count, limit) => `Клиенты (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'Открыть ссылку и QR-код комнаты для клиента',
  linkQrBtn: 'Ссылка и QR',
  autoSpeakOnTitle: 'Автоозвучка включена',
  autoSpeakOffTitle: 'Автоозвучка выключена',
  clearHistoryTitle: 'Очистить историю переписки',
  heroTitle: 'Голосовой переводчик и интерпретатор',
  heroSubtitle: 'Общайтесь на объекте и встречах без языковых барьеров. Говорите на своём языке — клиент сразу слышит и видит перевод.',

  sideALabel: 'Ваш язык (Вы)',
  swapLanguagesTitle: 'Поменять языки (A ⇄ B)',
  sideBDefaultLabel: 'Клиент / Собеседник',
  sideBInterlocutorLabel: (name) => `Собеседник (${name})`,
  syncedBadge: 'Синхронизировано',

  tabLiveConversation: 'Живой диалог',
  tabQuickPhrases: 'Быстрые фразы для стройки',
  connectClientViaQrBtn: 'Подключить клиента по QR-коду',

  emptyChannelTitle: 'Канал перевода готов',
  emptyChannelDescBefore: 'Говорите в микрофон ниже или введите сообщение на языке: ',
  emptyChannelDescMiddle: '. Оно будет мгновенно переведено и озвучено на языке: ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'Подключить телефон клиента',
  youSender: (name) => `Вы (${name})`,
  translationHeader: (langName) => `Перевод (${langName}):`,
  originalHeader: (langName) => `Оригинал (${langName}):`,
  listenTranslationTitle: (langName) => `Прослушать перевод (${langName})`,
  speakingBtn: 'Воспроизведение...',
  listenBtn: 'Озвучить',
  copyTranslationTitle: 'Копировать перевод',
  shareWhatsAppTitle: 'Поделиться в WhatsApp',
  listeningToLang: (langName) => `Слушаю (${langName})...`,
  speakIntoMicPlaceholder: 'Говорите в микрофон...',
  translatingRealtime: 'Перевод в реальном времени...',
  recordSideATitle: (langName) => `Запись речи (${langName})`,
  listeningYouBtn: 'Слушаю вас...',
  speakShortBtn: (shortLangName) => `Говорить (${shortLangName})`,
  recordSideBTitle: (langName) => `Запись собеседника (${langName})`,
  listeningClientBtn: 'Слушаю клиента...',
  typeMessageLabel: 'Введите сообщение для перевода:',
  youShortLabel: 'Вы',
  interlocutorShortLabel: 'Собеседник',
  typeInLangPlaceholder: (shortLangName) => `Пишите на: ${shortLangName}...`,
  sendAndTranslateTitle: 'Отправить и перевести',
  translateBtn: 'Перевести',

  quickPhrasesTitle: 'Быстрые фразы и инструкции для объекта',
  quickPhrasesDescBefore: 'Нажмите на любую фразу для мгновенного перевода и отправки на языке: ',
  quickPhrasesDescAfter: '.',
  backToChatBtn: 'Вернуться в чат',
  quickPhraseGroups: [
    {
      category: 'Безопасность и доступ на объект',
      phrases: [
        'Пожалуйста, используйте на стройплощадке каску, жилет и защитную обувь.',
        'Где находятся главный электрощит и кран перекрытия воды?',
        'Какой код от ворот или как пройти на строительный объект?',
      ],
    },
    {
      category: 'Сроки, замеры и материалы',
      phrases: [
        'Доставка материалов и краски запланирована на завтра на 08:00.',
        'Нам нужно проверить замеры перед нанесением покрытия.',
        'Работа на этом участке успешно завершена и готова к проверке.',
      ],
    },
    {
      category: 'Сметы и техническое согласование',
      phrases: [
        'Я отправил подробную смету. Подтвердите, пожалуйста, согласование.',
        'Можем ли мы назначить технический осмотр на завтра во второй половине дня?',
        'Остались ли вопросы по стоимости или материалам, включённым в проект?',
      ],
    },
  ],

  tipPrefix: 'Совет:',
  tipBody: 'Откройте ссылку/QR-код на телефоне клиента, чтобы он общался в реальном времени на своём языке без установки приложений!',
  viewQrCodeBtn: 'Показать QR-код',
};

const hiIN: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios कंस्ट्रक्शन',
  professionalLabel: 'पेशेवर',
  clientLabel: 'ग्राहक',
  clientDefaultName: (num) => `ग्राहक #${num}`,
  errTranslateFallback: 'संदेश अनुवाद करने में त्रुटि',
  errNetworkFallback: 'नेटवर्क त्रुटि',
  alertTranslateError: (reason) => `संदेश का अनुवाद नहीं हो सका। इंटरनेट कनेक्शन जांचें: ${reason}`,
  alertSpeechNotSupported: 'आपका ब्राउज़र सीधी वॉइस पहचान का समर्थन नहीं करता है। आप नीचे टेक्स्ट बॉक्स में संदेश लिख सकते हैं।',
  errMicPermissionDenied: 'माइक्रोफ़ोन की अनुमति अस्वीकार की गई। अनुमति देने के लिए ब्राउज़र के लॉक आइकन पर क्लिक करें।',
  errMicAccessFailed: 'माइक्रोफ़ोन तक पहुंच नहीं हो सकी। आप टेक्स्ट फ़ील्ड में संदेश टाइप कर सकते हैं।',
  confirmClearHistory: 'क्या आप वाकई अपनी बातचीत का इतिहास साफ़ करना चाहते हैं?',
  whatsappHeader: '*ÁTRIOS दुभाषिया*',
  whatsappRoomInvite: (companyTitle, url) =>
    `नमस्ते! इस लिंक के माध्यम से *${companyTitle}* के रीयल-टाइम लाइव ट्रांसलेटर और चैट से जुड़ें:\n\n${url}\n\nअपनी भाषा में बोलें या लिखें और तुरंत अनुवाद के साथ बात करें! 🌍💬`,

  languageNames: {
    'pt-PT': 'पुर्तगाली (Portugal)',
    'pt-BR': 'पुर्तगाली (ब्राज़ील)',
    'en-US': 'अंग्रेज़ी (US)',
    'en-GB': 'अंग्रेज़ी (UK)',
    'fr-FR': 'फ़्रेंच (Français)',
    'es-ES': 'स्पेनिश (Español)',
    'uk-UA': 'यूक्रेनी (Українська)',
    'ro-RO': 'रोमानियाई (Română)',
    'de-DE': 'जर्मन (Deutsch)',
    'it-IT': 'इतालवी (Italiano)',
    'pl-PL': 'पोलिश (Polski)',
    'ru-RU': 'रूसी (Русский)',
    'ar-SA': 'अरबी (العربية)',
    'hi-IN': 'हिन्दी (भारत)',
    'bn-BD': 'बंगाली (বাংলা)',
    'nl-NL': 'डच (Nederlands)',
    'zh-CN': 'मंदारिन (中文)',
  },
  languageShortNames: {
    'pt-PT': 'पुर्तगाली',
    'pt-BR': 'पुर्तगाली (BR)',
    'en-US': 'अंग्रेज़ी (US)',
    'en-GB': 'अंग्रेज़ी (UK)',
    'fr-FR': 'फ़्रेंच',
    'es-ES': 'स्पेनिश',
    'uk-UA': 'यूक्रेनी',
    'ro-RO': 'रोमानियाई',
    'de-DE': 'जर्मन',
    'it-IT': 'इतालवी',
    'pl-PL': 'पोलिश',
    'ru-RU': 'रूसी',
    'ar-SA': 'अरबी',
    'hi-IN': 'हिन्दी',
    'bn-BD': 'बंगाली',
    'nl-NL': 'डच',
    'zh-CN': 'मंदारिन',
  },

  closeTitle: 'बंद करें',
  limitModalTitle: 'ग्राहक सीमा पूरी हो गई',
  limitModalDescBefore: '',
  limitModalFreePlanBold: 'निःशुल्क प्लान',
  limitModalDescMiddle: ' में वॉइस ट्रांसलेटर और लाइव चैट में अधिकतम ',
  limitModalClientsCountBold: (limit) => `${limit} ग्राहकों`,
  limitModalDescAfter: ' की सेवा की अनुमति है।',
  translatorUsageLabel: 'ट्रांसलेटर उपयोग:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} ग्राहक (100%)`,
  limitUsageHint: (limit) => `आप पहले से दर्ज ${limit} ग्राहकों के साथ चैट जारी रख सकते हैं या असीमित ग्राहकों के लिए अपग्रेड कर सकते हैं।`,
  monthlyPlanTitle: 'मासिक प्लान',
  monthlyPlanPrice: '9,90€/माह',
  mostPopularBadge: 'सबसे लोकप्रिय',
  annualPlanTitle: 'वार्षिक प्लान',
  annualPlanPrice: '89,90€/वर्ष',
  unlimitedClientsBold: 'असीमित ग्राहक',
  inTranslatorSuffix: 'ट्रांसलेटर में',
  monthlyWorkersLine: 'टाइम ट्रैकर में 3 कर्मचारी',
  unlimitedBudgetsInvoicesLine: 'असीमित कोटेशन और चालान',
  annualWorkersBold: '15 कर्मचारी',
  annualWorkersSuffix: 'टाइम ट्रैकर में',
  upgradeUnlimitedCta: 'असीमित ग्राहकों के लिए अपग्रेड करें',
  viewMyClientsBtn: (limit) => `मेरे ${limit} ग्राहक देखें`,
  continueFreeBtn: 'निःशुल्क जारी रखें',

  clientsModalTitle: 'ट्रांसलेटर में सेवित ग्राहक',
  clientsModalFreeSub: (count, limit) => `निःशुल्क प्लान: ${limit} में से ${count} ग्राहक पंजीकृत`,
  clientsModalPremiumSub: (count) => `प्रीमियम प्लान: ${count} ग्राहक सेवित (असीमित)`,
  clientLimitLabel: 'ग्राहक सीमा:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} ग्राहक`,
  clientLimitBadgeUnlimited: 'असीमित (प्रीमियम)',
  clientLimitWarning: (limit) => `आप ${limit} ग्राहकों की सीमा पर पहुंच गए हैं। असीमित नए ग्राहकों के लिए अपग्रेड करें।`,
  upgradeBtn: 'अपग्रेड',
  startNewClientBtn: '+ नया सत्र / नया ग्राहक शुरू करें',
  noClientsRegistered: 'अभी तक कोई ग्राहक पंजीकृत नहीं है।',
  editNameTitle: 'नाम संपादित करें',
  activeChatBadge: 'सक्रिय चैट',
  languageLabel: 'भाषा:',
  roomLabel: 'रूम:',
  messagesLabel: 'संदेश:',
  qrCodeBtn: 'QR कोड',
  continueChatBtn: 'चैट जारी रखें',
  closeBtn: 'बंद करें',

  connectModalTitle: 'ग्राहक से जुड़ें',
  connectModalDesc: 'रीयल-टाइम अनुवाद वाली बातचीत से जुड़ने के लिए फ़ोन का कैमरा दिखाएं।',
  qrCodeAlt: 'चैट रूम QR कोड',
  pointCameraHint: 'फ़ोन का कैमरा स्कैन करें',
  activeRoomLabel: 'सक्रिय रूम:',
  copiedBtn: 'कॉपी हो गया!',
  copyBtn: 'कॉपी करें',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'चैट खोलें',
  roomShortLabel: 'रूम:',
  roomPlaceholder: 'जैसे: ROOM_1',
  changeRoomBtn: 'बदलें',
  doneBtn: 'हो गया',

  heroBadge: 'AI समकालिक दुभाषिया',
  viewClientsTitle: 'सेवित ग्राहकों का प्रबंधन देखें',
  clientsBadgeFree: (count, limit) => `ग्राहक: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `ग्राहक: ${count} (असीमित)`,
  limitShortBadge: (limit) => `सीमा ${limit}`,
  roomBadge: (roomId) => `रूम: ${roomId}`,
  interlocutorBadge: (name) => `वार्ताकार: ${name}`,
  clientConnectedBadge: 'ग्राहक जुड़ा हुआ है',
  newClientTitle: 'नया ग्राहक / नया रूम शुरू करें',
  newClientBtn: 'नया ग्राहक',
  clientsListTitle: 'ग्राहकों की सूची खोलें',
  clientsBtnCount: (count, limit) => `ग्राहक (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'ग्राहक के लिए रूम लिंक और QR कोड खोलें',
  linkQrBtn: 'लिंक व QR',
  autoSpeakOnTitle: 'ऑटो वॉइस प्लेबैक चालू है',
  autoSpeakOffTitle: 'ऑटो वॉइस प्लेबैक बंद है',
  clearHistoryTitle: 'बातचीत का इतिहास साफ़ करें',
  heroTitle: 'वॉइस ट्रांसलेटर और दुभाषिया',
  heroSubtitle: 'साइट या मीटिंग में बिना किसी भाषा बाधा के संवाद करें। अपनी भाषा में बोलें और ग्राहक तुरंत अनुवाद सुनेगा और पढ़ेगा।',

  sideALabel: 'आपकी भाषा (आप)',
  swapLanguagesTitle: 'भाषाएँ बदलें (A ⇄ B)',
  sideBDefaultLabel: 'ग्राहक / वार्ताकार',
  sideBInterlocutorLabel: (name) => `वार्ताकार (${name})`,
  syncedBadge: 'सिंक किया गया',

  tabLiveConversation: 'लाइव बातचीत',
  tabQuickPhrases: 'कार्यस्थल के त्वरित वाक्य',
  connectClientViaQrBtn: 'QR कोड से ग्राहक जोड़ें',

  emptyChannelTitle: 'अनुवाद चैनल तैयार है',
  emptyChannelDescBefore: 'नीचे माइक्रोफ़ोन से बोलें या अपना संदेश लिखें (',
  emptyChannelDescMiddle: ')। इसका तुरंत अनुवाद और उच्चारण होगा: ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'ग्राहक का फ़ोन जोड़ें',
  youSender: (name) => `आप (${name})`,
  translationHeader: (langName) => `अनुवाद (${langName}):`,
  originalHeader: (langName) => `मूल (${langName}):`,
  listenTranslationTitle: (langName) => `${langName} में अनुवाद सुनें`,
  speakingBtn: 'बोल रहा है...',
  listenBtn: 'सुनें',
  copyTranslationTitle: 'अनुवाद कॉपी करें',
  shareWhatsAppTitle: 'WhatsApp पर साझा करें',
  listeningToLang: (langName) => `${langName} सुन रहा है...`,
  speakIntoMicPlaceholder: 'माइक्रोफ़ोन में बोलें...',
  translatingRealtime: 'रीयल-टाइम में अनुवाद हो रहा है...',
  recordSideATitle: (langName) => `${langName} में आवाज़ रिकॉर्ड करें`,
  listeningYouBtn: 'आपकी आवाज़ सुन रहा है...',
  speakShortBtn: (shortLangName) => `बोलें (${shortLangName})`,
  recordSideBTitle: (langName) => `${langName} में ग्राहक की आवाज़ रिकॉर्ड करें`,
  listeningClientBtn: 'ग्राहक को सुन रहा है...',
  typeMessageLabel: 'अनुवाद के लिए संदेश लिखें:',
  youShortLabel: 'आप',
  interlocutorShortLabel: 'वार्ताकार',
  typeInLangPlaceholder: (shortLangName) => `${shortLangName} में लिखें...`,
  sendAndTranslateTitle: 'भेजें और अनुवाद करें',
  translateBtn: 'अनुवाद करें',

  quickPhrasesTitle: 'त्वरित वाक्य और साइट निर्देश',
  quickPhrasesDescBefore: 'तुरंत अनुवाद करने और भेजने के लिए किसी भी निर्देश पर टैप करें (',
  quickPhrasesDescAfter: ')।',
  backToChatBtn: 'चैट पर लौटें',
  quickPhraseGroups: [
    {
      category: 'सुरक्षा और साइट प्रवेश',
      phrases: [
        'कृपया निर्माण स्थल पर हेलमेट, सेफ़्टी जैकेट और सुरक्षा जूते पहनें।',
        'मुख्य बिजली पैनल और पानी बंद करने वाला वाल्व कहाँ स्थित है?',
        'गेट का कोड क्या है या हम निर्माण स्थल में कैसे प्रवेश करें?',
      ],
    },
    {
      category: 'समय-सीमा, माप और सामग्री',
      phrases: [
        'सामग्री और पेंट की डिलीवरी कल सुबह 08:00 बजे निर्धारित है।',
        'फिनिशिंग लगाने से पहले हमें माप की पुष्टि करनी होगी।',
        'इस क्षेत्र का कार्य सफलतापूर्वक पूरा हो गया है और जांच के लिए तैयार है।',
      ],
    },
    {
      category: 'कोटेशन और तकनीकी स्वीकृति',
      phrases: [
        'मैंने विस्तृत कोटेशन भेज दिया है। क्या आप स्वीकृति की पुष्टि कर सकते हैं?',
        'क्या हम कल दोपहर के लिए तकनीकी साइट विज़िट तय कर सकते हैं?',
        'क्या प्रोजेक्ट में शामिल कीमतों या सामग्री को लेकर कोई प्रश्न है?',
      ],
    },
  ],

  tipPrefix: 'सुझाव:',
  tipBody: 'ग्राहक के फ़ोन पर लिंक/QR कोड खोलें ताकि वह बिना कोई ऐप इंस्टॉल किए अपनी भाषा में रीयल-टाइम में बात कर सके!',
  viewQrCodeBtn: 'QR कोड देखें',
};

const bnBD: VoiceTranslatorStrings = {
  defaultCompanyName: 'Átrios কনস্ট্রাকশন',
  professionalLabel: 'পেশাদার',
  clientLabel: 'ক্লায়েন্ট',
  clientDefaultName: (num) => `ক্লায়েন্ট #${num}`,
  errTranslateFallback: 'বার্তা অনুবাদে ত্রুটি',
  errNetworkFallback: 'নেটওয়ার্ক ত্রুটি',
  alertTranslateError: (reason) => `বার্তা অনুবাদ করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন: ${reason}`,
  alertSpeechNotSupported: 'আপনার ব্রাউজার সরাসরি ভয়েস শনাক্তকরণ সমর্থন করে না। নিচের টেক্সট বক্সে বার্তা লিখতে পারেন।',
  errMicPermissionDenied: 'মাইক্রোফোনের অনুমতি প্রত্যাখ্যান করা হয়েছে। অনুমতি দিতে ব্রাউজারের তালা আইকনে ক্লিক করুন।',
  errMicAccessFailed: 'মাইক্রোফোনে প্রবেশ করা যায়নি। আপনি টেক্সট বক্সে বার্তা লিখতে পারেন।',
  confirmClearHistory: 'আপনি কি নিশ্চিত যে কথোপকথনের ইতিহাস মুছে ফেলতে চান?',
  whatsappHeader: '*ÁTRIOS দোভাষী*',
  whatsappRoomInvite: (companyTitle, url) =>
    `হ্যালো! এই লিঙ্কের মাধ্যমে *${companyTitle}*-এর রিয়েল-টাইম লাইভ অনুবাদক ও চ্যাটে যোগ দিন:\n\n${url}\n\nআপনার নিজের ভাষায় বলুন বা লিখুন এবং তাৎক্ষণিক অনুবাদসহ কথা বলুন! 🌍💬`,

  languageNames: {
    'pt-PT': 'পর্তুগিজ (Portugal)',
    'pt-BR': 'পর্তুগিজ (ব্রাজিল)',
    'en-US': 'ইংরেজি (US)',
    'en-GB': 'ইংরেজি (UK)',
    'fr-FR': 'ফরাসি (Français)',
    'es-ES': 'স্প্যানিশ (Español)',
    'uk-UA': 'ইউক্রেনীয় (Українська)',
    'ro-RO': 'রোমানিয়ান (Română)',
    'de-DE': 'জার্মান (Deutsch)',
    'it-IT': 'ইতালীয় (Italiano)',
    'pl-PL': 'পোলিশ (Polski)',
    'ru-RU': 'রুশ (Русский)',
    'ar-SA': 'আরবি (العربية)',
    'hi-IN': 'হিন্দি (हिन्दी)',
    'bn-BD': 'বাংলা (বাংলাদেশ)',
    'nl-NL': 'ডাচ (Nederlands)',
    'zh-CN': 'মান্দারিন (中文)',
  },
  languageShortNames: {
    'pt-PT': 'পর্তুগিজ',
    'pt-BR': 'পর্তুগিজ (BR)',
    'en-US': 'ইংরেজি (US)',
    'en-GB': 'ইংরেজি (UK)',
    'fr-FR': 'ফরাসি',
    'es-ES': 'স্প্যানিশ',
    'uk-UA': 'ইউক্রেনীয়',
    'ro-RO': 'রোমানিয়ান',
    'de-DE': 'জার্মান',
    'it-IT': 'ইতালীয়',
    'pl-PL': 'পোলিশ',
    'ru-RU': 'রুশ',
    'ar-SA': 'আরবি',
    'hi-IN': 'হিন্দি',
    'bn-BD': 'বাংলা',
    'nl-NL': 'ডাচ',
    'zh-CN': 'মান্দারিন',
  },

  closeTitle: 'বন্ধ করুন',
  limitModalTitle: 'ক্লায়েন্ট সীমা পূর্ণ হয়েছে',
  limitModalDescBefore: '',
  limitModalFreePlanBold: 'ফ্রি প্ল্যান',
  limitModalDescMiddle: '-এ ভয়েস অনুবাদক ও লাইভ চ্যাটে সর্বোচ্চ ',
  limitModalClientsCountBold: (limit) => `${limit} জন ক্লায়েন্ট`,
  limitModalDescAfter: ' সেবা দেওয়া যায়।',
  translatorUsageLabel: 'অনুবাদকের ব্যবহার:',
  limitUsageRatio: (count, limit) => `${count} / ${limit} ক্লায়েন্ট (100%)`,
  limitUsageHint: (limit) => `আপনি ইতিমধ্যেই নিবন্ধিত ${limit} জন ক্লায়েন্টের সাথে চ্যাট চালিয়ে যেতে পারেন অথবা আনলিমিটেড ক্লায়েন্টের জন্য আপগ্রেড করতে পারেন।`,
  monthlyPlanTitle: 'মাসিক প্ল্যান',
  monthlyPlanPrice: '9,90€/মাস',
  mostPopularBadge: 'সর্বাধিক জনপ্রিয়',
  annualPlanTitle: 'বার্ষিক প্ল্যান',
  annualPlanPrice: '89,90€/বছর',
  unlimitedClientsBold: 'আনলিমিটেড ক্লায়েন্ট',
  inTranslatorSuffix: 'অনুবাদকে',
  monthlyWorkersLine: 'টাইম ট্র্যাকারে ৩ জন কর্মী',
  unlimitedBudgetsInvoicesLine: 'আনলিমিটেড কোটেশন ও ইনভয়েস',
  annualWorkersBold: '১৫ জন কর্মী',
  annualWorkersSuffix: 'টাইম ট্র্যাকারে',
  upgradeUnlimitedCta: 'আনলিমিটেড ক্লায়েন্টের জন্য আপগ্রেড করুন',
  viewMyClientsBtn: (limit) => `আমার ${limit} জন ক্লায়েন্ট দেখুন`,
  continueFreeBtn: 'ফ্রি প্ল্যানে চালিয়ে যান',

  clientsModalTitle: 'অনুবাদকে সেবাপ্রাপ্ত ক্লায়েন্ট',
  clientsModalFreeSub: (count, limit) => `ফ্রি প্ল্যান: ${limit} জনের মধ্যে ${count} জন নিবন্ধিত`,
  clientsModalPremiumSub: (count) => `প্রিমিয়াম প্ল্যান: ${count} জন ক্লায়েন্ট (আনলিমিটেড)`,
  clientLimitLabel: 'ক্লায়েন্ট সীমা:',
  clientLimitBadgeFree: (count, limit) => `${count}/${limit} ক্লায়েন্ট`,
  clientLimitBadgeUnlimited: 'আনলিমিটেড (প্রিমিয়াম)',
  clientLimitWarning: (limit) => `আপনি ${limit} জন ক্লায়েন্টের সীমায় পৌঁছেছেন। সীমাহীন নতুন ক্লায়েন্টের জন্য আপগ্রেড করুন।`,
  upgradeBtn: 'আপগ্রেড',
  startNewClientBtn: '+ নতুন সেশন / নতুন ক্লায়েন্ট শুরু করুন',
  noClientsRegistered: 'এখনো কোনো নিবন্ধিত ক্লায়েন্ট নেই।',
  editNameTitle: 'নাম সম্পাদনা করুন',
  activeChatBadge: 'সক্রিয় চ্যাট',
  languageLabel: 'ভাষা:',
  roomLabel: 'রুম:',
  messagesLabel: 'বার্তা:',
  qrCodeBtn: 'QR কোড',
  continueChatBtn: 'চ্যাট চালিয়ে যান',
  closeBtn: 'বন্ধ করুন',

  connectModalTitle: 'ক্লায়েন্টের সাথে যুক্ত হন',
  connectModalDesc: 'রিয়েল-টাইম অনুবাদসহ চ্যাটে যোগ দিতে ফোনের ক্যামেরা ধরুন।',
  qrCodeAlt: 'চ্যাট রুম QR কোড',
  pointCameraHint: 'ফোনের ক্যামেরা দিয়ে স্ক্যান করুন',
  activeRoomLabel: 'সক্রিয় রুম:',
  copiedBtn: 'কপি হয়েছে!',
  copyBtn: 'কপি করুন',
  whatsappBtn: 'WhatsApp',
  openChatBtn: 'চ্যাট খুলুন',
  roomShortLabel: 'রুম:',
  roomPlaceholder: 'যেমন: ROOM_1',
  changeRoomBtn: 'পরিবর্তন',
  doneBtn: 'সম্পন্ন',

  heroBadge: 'AI তাৎক্ষণিক দোভাষী',
  viewClientsTitle: 'ক্লায়েন্ট ব্যবস্থাপনা দেখুন',
  clientsBadgeFree: (count, limit) => `ক্লায়েন্ট: ${count}/${limit}`,
  clientsBadgeUnlimited: (count) => `ক্লায়েন্ট: ${count} (আনলিমিটেড)`,
  limitShortBadge: (limit) => `সীমা ${limit}`,
  roomBadge: (roomId) => `রুম: ${roomId}`,
  interlocutorBadge: (name) => `কথোপকথনকারী: ${name}`,
  clientConnectedBadge: 'ক্লায়েন্ট সংযুক্ত',
  newClientTitle: 'নতুন ক্লায়েন্ট / নতুন রুম শুরু করুন',
  newClientBtn: 'নতুন ক্লায়েন্ট',
  clientsListTitle: 'ক্লায়েন্ট তালিকা খুলুন',
  clientsBtnCount: (count, limit) => `ক্লায়েন্ট (${count}${limit !== undefined ? `/${limit}` : ''})`,
  linkQrTitle: 'ক্লায়েন্টের জন্য রুম লিংক ও QR কোড খুলুন',
  linkQrBtn: 'লিংক ও QR',
  autoSpeakOnTitle: 'স্বয়ংক্রিয় ভয়েস চালু আছে',
  autoSpeakOffTitle: 'স্বয়ংক্রিয় ভয়েস বন্ধ আছে',
  clearHistoryTitle: 'কথোপকথনের ইতিহাস মুছুন',
  heroTitle: 'ভয়েস অনুবাদক ও দোভাষী',
  heroSubtitle: 'কর্মস্থল বা মিটিংয়ে ভাষার বাধা ছাড়াই কথা বলুন। আপনার ভাষায় বলুন এবং ক্লায়েন্ট তাৎক্ষণিক অনুবাদ শুনতে ও পড়তে পারবেন।',

  sideALabel: 'আপনার ভাষা (আপনি)',
  swapLanguagesTitle: 'ভাষা অদলবদল করুন (A ⇄ B)',
  sideBDefaultLabel: 'ক্লায়েন্ট / কথোপকথনকারী',
  sideBInterlocutorLabel: (name) => `কথোপকথনকারী (${name})`,
  syncedBadge: 'সিঙ্ক হয়েছে',

  tabLiveConversation: 'লাইভ কথোপকথন',
  tabQuickPhrases: 'কাজের দ্রুত বাক্য',
  connectClientViaQrBtn: 'QR কোড দিয়ে ক্লায়েন্ট যুক্ত করুন',

  emptyChannelTitle: 'অনুবাদ চ্যানেল প্রস্তুত',
  emptyChannelDescBefore: 'নিচের মাইক্রোফোনে বলুন অথবা আপনার বার্তা লিখুন (',
  emptyChannelDescMiddle: ')। এটি তাৎক্ষণিকভাবে অনুবাদ ও উচ্চারণ করা হবে: ',
  emptyChannelDescAfter: '!',
  connectClientPhoneBtn: 'ক্লায়েন্টের ফোন যুক্ত করুন',
  youSender: (name) => `আপনি (${name})`,
  translationHeader: (langName) => `অনুবাদ (${langName}):`,
  originalHeader: (langName) => `মূল (${langName}):`,
  listenTranslationTitle: (langName) => `${langName} ভাষায় অনুবাদ শুনুন`,
  speakingBtn: 'বলছে...',
  listenBtn: 'শুনুন',
  copyTranslationTitle: 'অনুবাদ কপি করুন',
  shareWhatsAppTitle: 'WhatsApp-এ শেয়ার করুন',
  listeningToLang: (langName) => `${langName} শোনা হচ্ছে...`,
  speakIntoMicPlaceholder: 'মাইক্রোফোনে কথা বলুন...',
  translatingRealtime: 'রিয়েল-টাইমে অনুবাদ হচ্ছে...',
  recordSideATitle: (langName) => `${langName} ভাষায় ভয়েস রেকর্ড করুন`,
  listeningYouBtn: 'আপনাকে শোনা হচ্ছে...',
  speakShortBtn: (shortLangName) => `বলুন (${shortLangName})`,
  recordSideBTitle: (langName) => `${langName} ভাষায় ক্লায়েন্টের ভয়েস রেকর্ড করুন`,
  listeningClientBtn: 'ক্লায়েন্টকে শোনা হচ্ছে...',
  typeMessageLabel: 'অনুবাদের জন্য বার্তা লিখুন:',
  youShortLabel: 'আপনি',
  interlocutorShortLabel: 'কথোপকথনকারী',
  typeInLangPlaceholder: (shortLangName) => `${shortLangName}-এ লিখুন...`,
  sendAndTranslateTitle: 'পাঠান ও অনুবাদ করুন',
  translateBtn: 'অনুবাদ করুন',

  quickPhrasesTitle: 'দ্রুত বাক্য ও সাইট নির্দেশনা',
  quickPhrasesDescBefore: 'তাৎক্ষণিক অনুবাদ করে পাঠাতে যেকোনো নির্দেশনায় ট্যাপ করুন (',
  quickPhrasesDescAfter: ')।',
  backToChatBtn: 'চ্যাটে ফিরুন',
  quickPhraseGroups: [
    {
      category: 'নিরাপত্তা ও সাইট প্রবেশ',
      phrases: [
        'অনুগ্রহ করে নির্মাণ সাইটে হেলমেট, সেফটি ভেস্ট এবং নিরাপত্তা বুট পরুন।',
        'প্রধান বৈদ্যুতিক প্যানেল এবং পানি বন্ধের ভালভ কোথায় অবস্থিত?',
        'গেটের কোড কী বা আমরা কীভাবে কাজের জায়গায় প্রবেশ করব?',
      ],
    },
    {
      category: 'সময়সীমা, মাপ ও উপকরণ',
      phrases: [
        'উপকরণ ও রঙের ডেলিভারি আগামীকাল সকাল ০৮:০০ টায় নির্ধারিত রয়েছে।',
        'ফিনিশিং দেওয়ার আগে আমাদের মাপ যাচাই করা প্রয়োজন।',
        'এই অংশের কাজ সফলভাবে সম্পন্ন হয়েছে এবং যাচাইয়ের জন্য প্রস্তুত।',
      ],
    },
    {
      category: 'কোটেশন ও কারিগরি অনুমোদন',
      phrases: [
        'আমি বিস্তারিত কোটেশন পাঠিয়েছি। অনুগ্রহ করে অনুমোদন নিশ্চিত করবেন?',
        'আমরা কি আগামীকাল বিকেলে কারিগরি পরিদর্শন নির্ধারণ করতে পারি?',
        'প্রকল্পে অন্তর্ভুক্ত মূল্য বা উপকরণ নিয়ে কোনো প্রশ্ন আছে কি?',
      ],
    },
  ],

  tipPrefix: 'টিপস:',
  tipBody: 'ক্লায়েন্টের ফোনে লিংক/QR কোড খুলুন যাতে তিনি কোনো অ্যাপ ইনস্টল না করেই নিজের ভাষায় রিয়েল-টাইমে কথা বলতে পারেন!',
  viewQrCodeBtn: 'QR কোড দেখুন',
};

export const VOICE_TRANSLATOR_TRANSLATIONS: Record<Locale, VoiceTranslatorStrings> = {
  'pt-PT': ptPT,
  'pt-BR': ptBR,
  'en-US': enUS,
  'en-GB': enGB,
  'es-ES': esES,
  'fr-FR': frFR,
  'it-IT': itIT,
  'de-DE': deDE,
  'nl-NL': nlNL,
  'ru-RU': ruRU,
  'hi-IN': hiIN,
  'bn-BD': bnBD,
};

export function getVoiceTranslatorStrings(locale?: Locale | string): VoiceTranslatorStrings {
  if (!locale) return ptPT;
  return VOICE_TRANSLATOR_TRANSLATIONS[locale as Locale] || ptPT;
}
