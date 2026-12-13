import React, { useState, useEffect, useMemo, useRef } from 'react';
import ReactGA from 'react-ga4';
import { motion } from 'framer-motion';
import { Store } from './components/Store';
import { JobOffers } from './components/JobOffers';
import { ClientRequestsHub } from './components/ClientRequestsHub';
import { WorkTimeTracker } from './components/WorkTimeTracker';
import { ClientPortal } from './components/ClientPortal';
import { WorkerPortal } from './components/WorkerPortal';
import { ClientLiveChat } from './components/ClientLiveChat';
import { AffiliatePortal, getStoredAffiliateSession } from './components/AffiliatePortal';
import { getAffiliateStrings } from './components/affiliateTranslations';
import { InstallPWA } from './components/InstallPWA';
import { InAppPushBalloonContainer } from './components/InAppPushBalloon';
import { PdfExportModal } from './components/PdfExportModal';
import MonthlyPdfBackupCard from './components/MonthlyPdfBackupCard';
import { generateBudgetPDF, generateServiceOrderPDF, normalizeForPdf } from './services/pdfExportService';
import { requestFcmToken, onMessageListener } from './services/firebase';
import { registerPushSubscription, triggerInAppPush, triggerPushNotificationSubmit, getDevicePushStatus, DevicePushStatus, syncPushLocale, persistSwDeviceLocale, resolveDeviceLocale, isUntranslatedLatinMatch, translateSystemNotificationPair } from './services/pushService';
import { initAppUpdateListeners, purgeAllCachesAndRefreshServiceWorker } from './services/appUpdateService';
import { translateChatMessageCached, normalizeChatLang } from './services/gemini';
import { getSystemStrings } from './services/systemMessagesI18n';
import { useTranslatedTexts, getBudgetListExtraStrings } from './services/uiTranslationService';
import { 
  LayoutDashboard, 
  PlusCircle, 
  FileText, 
  Settings, 
  LogOut, 
  Search, 
  Bell, 
  User, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Banknote,
  Eye,
  EyeOff,
  Copy,
  Download,
  Crown,
  Construction,
  Globe,
  Wallet,
  CreditCard,
  TrendingUp,
  ClipboardList,
  Check,
  ArrowRight,
  Filter,
  Coins,
  X,
  QrCode,
  BarChart3,
  Lock,
  Unlock,
  Headphones,
  MessageSquare,
  ShieldCheck,
  Mail,
  ShoppingBag,
  ShoppingCart,
  HardHat,
  Palette,
  RefreshCw,
  Trash2,
  Facebook,
  Twitter,
  Smartphone,
  Sparkles,
  Gift,
  Volume2,
  VolumeX,
  Wrench,
  Languages,
  Mic
} from 'lucide-react';
import { Company, Budget, PlanType, BudgetStatus, CurrencyCode, CURRENCIES, GlobalNotification, SupportMessage, Transaction, PdfTemplate, StoreOrder } from './types';
import { 
  getStoredCompanies, 
  saveCompany, 
  getStoredBudgets, 
  getAllStoredBudgets,
  getStoredStoreOrders,
  getStoredProducts,
  mapCompanyFromSupabase,
  mapBudgetFromSupabase,
  mapMessageFromSupabase,
  mapOrderFromSupabase,
  saveBudget, 
  removeBudget,
  getPdfDownloadCount, 
  incrementPdfDownloadCount,
  getGlobalNotifications,
  getMessages,
  markMessagesAsRead,
  saveTransaction,
  hydrateLocalData,
  saveSession,
  getSession,
  generateShortId,
  safeSetItem,
  fetchCompanyForVerification,
  fetchResilient,
  saveMessage,
  fetchCloudAppSettings,
  checkHybridAuth
} from './services/storage';
import { generateCompanyQrCode, extractUrlRoutingParams } from './services/qrcode';
import { CertificateModal } from './components/CertificateModal';
import { getCertificateStrings } from './components/certificateTranslations';
import { getDevicePushStrings } from './components/devicePushTranslations';
import { supabase, safeFetch, syncToCloud } from './services/supabase';
import { FREE_PDF_LIMIT, FREE_BUDGET_LIMIT } from './constants';
import { Locale, translations } from './translations';
import { workTrackerTranslations } from './components/workTrackerTranslations';
import { clientHubTranslations } from './components/clientHubTranslations';
import Dashboard from './components/Dashboard';
import BudgetForm from './components/BudgetForm';
import PremiumBanner from './components/PremiumBanner';
import PaymentManager from './components/PaymentManager';
import ExpenseManager from './components/ExpenseManager';
import { SupplyListManager } from './components/SupplyListManager';
import Plans from './components/Plans';
import MasterPanel from './components/MasterPanel';
import Reports from './components/Reports';
import SupportChat from './components/SupportChat';
import WelcomeScreen from './components/WelcomeScreen';
import LandingPage from './components/LandingPage';
import FullscreenIntroBanner from './components/FullscreenIntroBanner';
import VoiceTranslator from './components/VoiceTranslator';
import { LOCALE_OPTIONS } from './components/landingExtendedTranslations';
import { getAuthToken, getAuthRole, getAuthEmail, getAuthHeaders, setAuthSession, clearAuthSession } from './services/authSession';

const MASTER_EMAILS = ['jeferson.goes36@gmail.com', 'atriossoftware@gmail.com', 'izarellebraga@gmail.com'];

const getActiveMasterEmail = (): string => {
  const authEmail = getAuthEmail();
  if (authEmail) return authEmail;
  try {
    const stored = localStorage.getItem('atrios_master_email');
    if (stored && stored.trim()) return stored.trim().toLowerCase();
  } catch {}
  return 'jeferson.goes36@gmail.com';
};

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const pushNotificationStrings: Record<string, {
  title: string;
  desc: string;
  allowBtn: string;
  laterBtn: string;
  statusTitle: string;
  statusGranted: string;
  statusDenied: string;
  statusDefault: string;
  unblockGuide: string;
}> = {
  'pt-PT': {
    title: 'Deseja receber Notificações Push?',
    desc: 'Ative as notificações para receber alertas instantâneos de novos orçamentos, alterações de status de pedidos e mensagens do suporte técnico, mesmo com o aplicativo fechado.',
    allowBtn: 'Ativar Notificações',
    laterBtn: 'Agora Não',
    statusTitle: 'Notificações do Aplicativo',
    statusGranted: 'Ativas',
    statusDenied: 'Bloqueadas pelo Navegador',
    statusDefault: 'Não Configurado',
    unblockGuide: 'As notificações estão bloqueadas nas configurações do seu navegador para este site. Para ativá-las, clique no ícone de cadeado ao lado do endereço (URL) do site e mude as permissões de Notificações para "Permitir".',
  },
  'pt-BR': {
    title: 'Deseja receber Notificações Push?',
    desc: 'Ative as notificações para receber alertas instantâneos de novos orçamentos, alterações de status de pedidos e mensagens do suporte técnico, mesmo com o aplicativo fechado.',
    allowBtn: 'Ativar Notificações',
    laterBtn: 'Agora Não',
    statusTitle: 'Notificações do Aplicativo',
    statusGranted: 'Ativadas',
    statusDenied: 'Bloqueadas pelo Navegador',
    statusDefault: 'Não Configurado',
    unblockGuide: 'As notificações estão bloqueadas nas configurações do seu navegador para este site. Para ativá-las, clique no ícone de cadeado ao lado do endereço (URL) do site e mude as permissões de Notificações para "Permitir".',
  },
  'en-US': {
    title: 'Enable Push Notifications?',
    desc: 'Enable notifications to receive instant alerts for new budgets, order updates, and support messages, even when the application is closed.',
    allowBtn: 'Enable Notifications',
    laterBtn: 'Not Now',
    statusTitle: 'App Notifications',
    statusGranted: 'Enabled',
    statusDenied: 'Blocked by Browser',
    statusDefault: 'Not Configured',
    unblockGuide: 'Notifications are blocked in your browser settings for this site. To enable them, click the lock icon next to the site address (URL) and change Notifications permission to "Allow".',
  },
  'en-GB': {
    title: 'Enable Push Notifications?',
    desc: 'Enable notifications to receive instant alerts for new quotes, order updates, and support messages, even when the application is closed.',
    allowBtn: 'Enable Notifications',
    laterBtn: 'Not Now',
    statusTitle: 'App Notifications',
    statusGranted: 'Enabled',
    statusDenied: 'Blocked by Browser',
    statusDefault: 'Not Configured',
    unblockGuide: 'Notifications are blocked in your browser settings for this site. To enable them, click the padlock icon next to the site address (URL) and change Notifications permission to "Allow".',
  },
  'de-DE': {
    title: 'Push-Benachrichtigungen aktivieren?',
    desc: 'Aktivieren Sie Benachrichtigungen, um sofortige Hinweise zu neuen Angeboten, Auftragsupdates und Support-Nachrichten zu erhalten – auch bei geschlossener App.',
    allowBtn: 'Benachrichtigungen aktivieren',
    laterBtn: 'Später',
    statusTitle: 'App-Benachrichtigungen',
    statusGranted: 'Aktiviert',
    statusDenied: 'Vom Browser blockiert',
    statusDefault: 'Nicht konfiguriert',
    unblockGuide: 'Benachrichtigungen sind in Ihren Browsereinstellungen für diese Website blockiert. Klicken Sie auf das Schloss-Symbol neben der Adresse (URL) und stellen Sie Benachrichtigungen auf „Zulassen“.',
  },
  'nl-NL': {
    title: 'Pushmeldingen inschakelen?',
    desc: 'Schakel meldingen in voor directe updates over nieuwe offertes, opdrachtstatussen en supportberichten, zelfs als de app gesloten is.',
    allowBtn: 'Meldingen inschakelen',
    laterBtn: 'Niet nu',
    statusTitle: 'App-meldingen',
    statusGranted: 'Ingeschakeld',
    statusDenied: 'Geblokkeerd door browser',
    statusDefault: 'Niet geconfigureerd',
    unblockGuide: 'Meldingen zijn geblokkeerd in uw browserinstellingen voor deze site. Klik op het slotpictogram naast het adres (URL) en zet Meldingen op "Toestaan".',
  }
};

const registerWebPushSubscription = async (
  companyId: string, 
  plan: string, 
  extraMeta: { email?: string; role?: string; phone?: string; name?: string; companyName?: string; locale?: string } = {}
) => {
  return await registerPushSubscription({
    companyId,
    plan,
    email: extraMeta.email,
    role: extraMeta.role,
    phone: extraMeta.phone,
    name: extraMeta.name,
    companyName: extraMeta.companyName,
    locale: extraMeta.locale
  });
};

const App: React.FC = () => {
  const session = useMemo(() => getSession(), []);
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || params.get('locale')) as Locale;
      if (urlLang && translations[urlLang]) {
        return urlLang;
      }
    }
    const storedLocale = (() => {
      if (typeof window === 'undefined') return null;
      try {
        const val = localStorage.getItem('atrios_locale') as Locale;
        return val && translations[val] ? val : null;
      } catch {
        return null;
      }
    })();
    if (storedLocale && storedLocale !== 'pt-PT') {
      return storedLocale;
    }
    if (session?.companyId) {
      const companies = getStoredCompanies();
      const user = companies.find(c => c.id === session.companyId);
      if (user?.lastLocale && translations[user.lastLocale as Locale]) {
        return user.lastLocale as Locale;
      }
    }
    if (storedLocale) {
      return storedLocale;
    }
    return 'pt-PT';
  });
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(session?.currencyCode as any || 'EUR');
  const t = translations[locale];
  const dpt = getDevicePushStrings(locale);
  const sys = getSystemStrings(locale);

  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'verify' | 'forgot-password' | 'app' | 'master' | 'client-portal' | 'worker-portal' | 'client-live-chat' | 'affiliate'>(() => {
    if (typeof window !== 'undefined') {
      const params = extractUrlRoutingParams();
      const rawRef = (params.get('ref') || params.get('affiliate') || params.get('indicacao') || '').trim().toUpperCase();
      if (rawRef) {
        try { localStorage.setItem('atrios_pending_affiliate_ref', rawRef); } catch {}
      }
      if (params.get('portal') === 'chat' || params.get('room') || params.get('chat_room') || params.get('roomId') || params.get('r') || params.get('live_chat') || params.get('view') === 'client-live-chat') {
        return 'client-live-chat';
      }
      if (params.get('portal') === 'ponto' || params.get('colaborador') || params.get('workerId') || params.get('worker') || params.get('w') || params.get('view') === 'worker-portal') {
        return 'worker-portal';
      }
      if (params.get('portal') === 'client' || params.get('view') === 'client-portal') {
        return 'client-portal';
      }
      if (params.get('view') === 'affiliate' || params.get('portal') === 'affiliate' || window.location.pathname === '/afiliados') {
        return 'affiliate';
      }
      if (params.get('view') === 'signup') {
        return 'signup';
      }
      if (rawRef && !session?.companyId) {
        return 'landing';
      }
      if (params.get('view') === 'master') {
        return getAuthToken() && getAuthRole() === 'master' ? 'master' : 'login';
      }
    }
    if (session?.view === 'master' && !(getAuthToken() && getAuthRole() === 'master')) {
      return 'login';
    }
    return (session?.view as any) || 'landing';
  });

  const [liveChatRoomId, setLiveChatRoomId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = extractUrlRoutingParams();
      return params.get('room') || params.get('chat_room') || params.get('roomId') || params.get('r') || '';
    }
    return '';
  });

  const [liveChatCompanyId, setLiveChatCompanyId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = extractUrlRoutingParams();
      return params.get('companyId') || params.get('company') || params.get('c') || '';
    }
    return '';
  });

  const [liveChatCompanyName, setLiveChatCompanyName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = extractUrlRoutingParams();
      return params.get('companyName') || params.get('company_name') || '';
    }
    return '';
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'budgets' | 'plans' | 'settings' | 'reports' | 'store' | 'jobs' | 'client_requests' | 'work_hours' | 'translator'>(session?.activeTab as any || 'dashboard');

  const [currentUser, setCurrentUser] = useState<Company | null>(() => {
    if (session?.companyId) {
      const companies = getStoredCompanies();
      return companies.find(c => c.id === session.companyId) || null;
    }
    return null;
  });

  const viewRef = useRef<string>(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const currentUserRef = useRef<Company | null>(currentUser);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const [masterLocale, setMasterLocale] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('atrios_master_locale') as Locale;
        if (saved && translations[saved]) return saved;
      } catch {}
    }
    return 'pt-PT';
  });
  const masterLocaleRef = useRef<Locale>(masterLocale);
  useEffect(() => {
    masterLocaleRef.current = masterLocale;
  }, [masterLocale]);

  const pendingExplicitLocaleSyncRef = useRef<boolean>(false);

  const handleMasterSelectLocale = (nextLocale: Locale) => {
    pendingExplicitLocaleSyncRef.current = true;
    masterLocaleRef.current = nextLocale;
    try {
      localStorage.setItem('atrios_master_locale', nextLocale);
    } catch {}
    void persistSwDeviceLocale(nextLocale, { force: true });
    setMasterLocale(nextLocale);
  };

  const localeRef = useRef<Locale>(locale);
  const hasManualLocaleRef = useRef<boolean>(false);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const handleUserSelectLocale = (nextLocale: Locale) => {
    hasManualLocaleRef.current = true;
    pendingExplicitLocaleSyncRef.current = true;
    localeRef.current = nextLocale;
    try {
      localStorage.setItem('atrios_locale', nextLocale);
      localStorage.setItem('atrios_locale_manual', 'true');
      window.dispatchEvent(new CustomEvent('atrios_locale_changed', { detail: { locale: nextLocale } }));
    } catch {}
    void persistSwDeviceLocale(nextLocale, { force: true });
    setLocale(nextLocale);
  };

  useEffect(() => {
    const syncFromExternalLocale = (rawLoc: any) => {
      if (viewRef.current === 'master') return;
      if (typeof rawLoc !== 'string') return;
      const next = rawLoc.trim() as Locale;
      if (next && translations[next] && next !== localeRef.current) {
        localeRef.current = next;
        setLocale(next);
      }
    };
    const onCustomLocale = (e: any) => syncFromExternalLocale(e?.detail?.locale);
    const onStorageLocale = (e: StorageEvent) => {
      if (e.key === 'atrios_locale') syncFromExternalLocale(e.newValue);
    };
    window.addEventListener('atrios_locale_changed', onCustomLocale as EventListener);
    window.addEventListener('storage', onStorageLocale);
    return () => {
      window.removeEventListener('atrios_locale_changed', onCustomLocale as EventListener);
      window.removeEventListener('storage', onStorageLocale);
    };
  }, []);

  const [pwaPrompt, setPwaPrompt] = useState<any>(null);
  const [fcmToken, setFcmToken] = useState<string | null>(() => localStorage.getItem('atrios_fcm_token'));
  
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const isIosNonStandaloneBrowser = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const isIos = (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !(window as any).MSStream;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as any).standalone);
    return isIos && !isStandalone && !('Notification' in window && 'PushManager' in window);
  }, []);

  const [devicePushStatus, setDevicePushStatus] = useState<DevicePushStatus | null>(null);
  const [isSyncingDevicePush, setIsSyncingDevicePush] = useState<boolean>(false);
  const [userRealtimeNonce, setUserRealtimeNonce] = useState<number>(0);
  const notifiedMsgIdsRef = useRef<Set<string>>(new Set());

  const [showNotificationPrompt, setShowNotificationPrompt] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('atrios_push_prompt_snooze_until');
        localStorage.removeItem('atrios_push_prompt_dismissed');
      } catch {}
      const alreadyPermitted = localStorage.getItem('atrios_push_prompt_permitted') === 'true';
      const dismissedThisSession = sessionStorage.getItem('atrios_push_prompt_dismissed_session') === 'true';
      const hasPermission = 'Notification' in window && Notification.permission === 'granted';
      if (alreadyPermitted && hasPermission) return false;
      return !dismissedThisSession && !hasPermission;
    }
    return false;
  });

  const [showUnblockGuideModal, setShowUnblockGuideModal] = useState<boolean>(false);
  const [showJobsComingSoonModal, setShowJobsComingSoonModal] = useState<boolean>(false);
  const [showLogoutConfirmModal, setShowLogoutConfirmModal] = useState<boolean>(false);
  const [showFullscreenIntro, setShowFullscreenIntro] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = extractUrlRoutingParams();
      const v = params.get('view');
      if (
        v === 'master' ||
        v === 'login' ||
        v === 'affiliate' ||
        v === 'signup' ||
        params.get('portal') === 'affiliate' ||
        params.get('ref') ||
        window.location.pathname === '/afiliados'
      ) {
        return false;
      }
    }
    // Show intro banner initially before reaching landing page if not in a logged in user session
    if (session?.companyId) return false;
    return true;
  });
  const [unblockTab, setUnblockTab] = useState<'chrome' | 'edge' | 'firefox' | 'safari' | 'android'>('chrome');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Verificação de permissão para aba de Vagas (Livre apenas para a empresa/usuário teste "Átrios Build" / atriosbuild@gmail.com)
  const isAtriosBuildUser = useMemo(() => {
    if (!currentUser) return false;
    const name = (currentUser.name || '').toLowerCase().trim();
    const email = (currentUser.email || '').toLowerCase().trim();
    const code = (currentUser.code || '').toLowerCase().trim();
    return (
      email === 'atriosbuild@gmail.com' ||
      email.includes('atriosbuild') ||
      name.includes('átrios build') || 
      name.includes('atrios build') || 
      code.includes('atriosbuild')
    );
  }, [currentUser]);

  // Acesso exclusivo de teste ao Backup Mensal em PDF (somente atriosbuild@gmail.com)
  const isMonthlyPdfBackupTester = useMemo(() => {
    return (currentUser?.email || '').toLowerCase().trim() === 'atriosbuild@gmail.com';
  }, [currentUser?.email]);

  // Certificado Átrios State & Handling
  const [certificateCompany, setCertificateCompany] = useState<Company | null>(null);
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);
  const [isStandaloneCertificate, setIsStandaloneCertificate] = useState<boolean>(false);

  // Auto-verify Certificate parameter on URL mount (when scanning QR Code)
  useEffect(() => {
    const urlParams = extractUrlRoutingParams();
    const certCompanyId = urlParams.get('cert') || urlParams.get('verify');
    if (certCompanyId) {
      fetchCompanyForVerification(certCompanyId).then(comp => {
        if (comp) {
          setCertificateCompany(comp);
          setShowCertificateModal(true);
          setIsStandaloneCertificate(true);
        } else {
          setCertificateCompany(null);
          setShowCertificateModal(true);
          setIsStandaloneCertificate(true);
        }
      });
    }
  }, []);

  // Auto-detectar e rotear para a Sala de Chat / Tradutor ao escanear QR Code ou abrir link
  useEffect(() => {
    const handleUrlRouting = () => {
      const params = extractUrlRoutingParams();
      const room = params.get('room') || params.get('chat_room') || params.get('roomId') || params.get('r');
      const portal = params.get('portal');
      const urlView = params.get('view');
      const compId = params.get('companyId') || params.get('company') || params.get('c');
      const compName = params.get('companyName') || params.get('company_name');
      const tab = params.get('tab');

      // Se for escaneado para entrar na sala de chat / tradução
      if (room || portal === 'chat' || urlView === 'client-live-chat' || params.get('live_chat')) {
        if (room) setLiveChatRoomId(room);
        if (compId) setLiveChatCompanyId(compId);
        if (compName) setLiveChatCompanyName(compName);
        setView('client-live-chat');
        return;
      }

      // Se um profissional logado escaneou para abrir a aba do Tradutor de Voz
      if (tab === 'translator' && currentUser) {
        setActiveTab('translator');
        setView('app');
        return;
      }

      // Portal do colaborador / Ponto
      if (portal === 'ponto' || params.get('colaborador') || params.get('workerId') || urlView === 'worker-portal') {
        setView('worker-portal');
        return;
      }

      // Portal do cliente
      if (portal === 'client' || urlView === 'client-portal') {
        setView('client-portal');
        return;
      }

      // Capturar código de afiliado via QR Code / link (?ref=...)
      const urlRefCode = (params.get('ref') || params.get('affiliate') || params.get('indicacao') || '').trim().toUpperCase();
      if (urlRefCode) {
        try { localStorage.setItem('atrios_pending_affiliate_ref', urlRefCode); } catch {}
        setReferralCodeInput(urlRefCode);
      }

      // Portal de Afiliados (?view=affiliate ou /afiliados)
      if (urlView === 'affiliate' || portal === 'affiliate' || window.location.pathname === '/afiliados') {
        setShowFullscreenIntro(false);
        setView('affiliate');
        return;
      }

      // Cadastro direto (?view=signup) ou chegada na página principal via código/QR de afiliado (?ref=...)
      if (urlView === 'signup' && !currentUser) {
        setShowFullscreenIntro(false);
        setView('signup');
        return;
      }
      if (urlRefCode && !urlView && !currentUser) {
        setShowFullscreenIntro(false);
        setView('landing');
        return;
      }

      // Painel Master (?view=master)
      if (urlView === 'master') {
        setShowFullscreenIntro(false);
        if (getAuthToken() && getAuthRole() === 'master') {
          setView('master');
        } else {
          setView('login');
        }
        return;
      }
    };

    handleUrlRouting();
    window.addEventListener('popstate', handleUrlRouting);
    window.addEventListener('hashchange', handleUrlRouting);
    return () => {
      window.removeEventListener('popstate', handleUrlRouting);
      window.removeEventListener('hashchange', handleUrlRouting);
    };
  }, [currentUser]);

  // Ensure current user automatically has a valid QR Code pointing to their Átrios Certificate URL
  useEffect(() => {
    if (currentUser && currentUser.id) {
      const currentOrigin = window.location.origin;
      generateCompanyQrCode(currentUser.id, currentOrigin).then(qrUrl => {
        if (qrUrl && (!currentUser.qrCode || currentUser.qrCode.length < 50 || currentUser.qrCode !== qrUrl)) {
          const updated = { ...currentUser, qrCode: qrUrl };
          setCurrentUser(updated);
          saveCompany(updated);
        }
      });
    }
  }, [currentUser?.id]);

  const refreshDevicePushStatus = async () => {
    try {
      const status = await getDevicePushStatus();
      setDevicePushStatus(status);
      if (status.permission !== 'unsupported' && status.permission !== notificationPermission) {
        setNotificationPermission(status.permission);
      }
      if (status.permission === 'granted' && status.hasWebSubscription) {
        try {
          localStorage.setItem('atrios_push_prompt_permitted', 'true');
          sessionStorage.removeItem('atrios_push_prompt_dismissed_session');
        } catch {}
        setShowNotificationPrompt(false);
      } else {
        if (status.permission === 'granted' && !status.hasWebSubscription && !status.isIosNonStandalone) {
          try {
            localStorage.removeItem('atrios_push_prompt_permitted');
          } catch {}
        }
        const dismissedThisSession = sessionStorage.getItem('atrios_push_prompt_dismissed_session') === 'true';
        const alreadyPermitted = localStorage.getItem('atrios_push_prompt_permitted') === 'true';
        if (!dismissedThisSession && !(alreadyPermitted && status.permission === 'granted' && status.hasWebSubscription)) {
          setShowNotificationPrompt(true);
        }
      }
    } catch {}
  };

  const handleRequestPushPermission = async () => {
    if (isIosNonStandaloneBrowser) {
      setShowNotificationPrompt(false);
      window.dispatchEvent(new CustomEvent('open-install-pwa-modal', { detail: { showGuide: true } }));
      return;
    }

    if (!('Notification' in window)) {
      alert(getSystemStrings(locale).browserNoPushSupport);
      return;
    }

    setIsSyncingDevicePush(true);
    try {
      const isMaster = view === 'master';
      const isClient = view === 'client-portal';
      let clientSessionPhone = '';
      if (isClient) {
        try {
          clientSessionPhone = (localStorage.getItem('atrios_client_session_phone') || '').replace(/\D/g, '');
        } catch (e) {}
      }
      const companyId = isMaster ? "master" : (isClient ? (clientSessionPhone || "client") : (currentUser?.id || "guest"));
      const plan = isMaster ? "master" : (isClient ? "client" : (currentUser?.plan || "free"));
      const role = isMaster ? "master" : (isClient ? "client" : "user");
      const email = isMaster ? getActiveMasterEmail() : (currentUser?.email || "");
      const name = isMaster ? "Master Admin" : (isClient && clientSessionPhone ? `Cliente (${clientSessionPhone})` : (currentUser?.name || currentUser?.companyName || ""));
      const phone = isMaster ? "" : (isClient ? clientSessionPhone : (currentUser?.phone || currentUser?.contactPhone || ""));

      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        const res = await registerPushSubscription({
          companyId,
          plan,
          role,
          email,
          name,
          phone,
          companyName: currentUser?.companyName || currentUser?.name || '',
          locale,
          explicitLocaleChange: hasManualLocaleRef.current || !locale.toLowerCase().startsWith('pt')
        });

        if (res.fcmToken) {
          setFcmToken(res.fcmToken);
        }
        await refreshDevicePushStatus();

        if (res.webSuccess || res.fcmSuccess) {
          if (res.webSuccess) {
            try {
              localStorage.setItem('atrios_push_prompt_permitted', 'true');
              sessionStorage.removeItem('atrios_push_prompt_dismissed_session');
            } catch {}
          }
          setShowNotificationPrompt(false);
          const locSys = getSystemStrings(locale);
          triggerPushNotificationSubmit(
            locSys.pushActiveTitle,
            locSys.pushActiveBody,
            { alreadyLocalized: true }
          );
        } else if (res.error) {
          console.warn('[PushSetup] Subscrição Web Push/FCM não concluída:', res.error);
          alert(getSystemStrings(locale).pushSubRegFailed(res.error));
        }
      } else {
        await refreshDevicePushStatus();
        if (permission === 'denied') {
          setShowUnblockGuideModal(true);
        }
        console.warn('Permissão para notificações foi negada ou fechada pelo utilizador:', permission);
      }
    } catch (err) {
      console.error('Erro ao solicitar permissão de notificações:', err);
    } finally {
      setIsSyncingDevicePush(false);
    }
  };

  const dismissPushPrompt = () => {
    try {
      sessionStorage.setItem('atrios_push_prompt_dismissed_session', 'true');
    } catch {}
    setShowNotificationPrompt(false);
  };

  useEffect(() => {
    // Inicializar serviço de atualização remota contínua (OTA sem reinstalação)
    initAppUpdateListeners();

    // Carregar configurações globais da nuvem (vídeos do hero, vídeos de demonstração, etc.)
    fetchCloudAppSettings();

    // Registo imediato do Service Worker para receção de push em todas as telas (incluindo Landing Page)
    let removeSwListeners: (() => void) | undefined;
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const postLocaleToSwSafe = (sw: ServiceWorker | null | undefined, loc: string) => {
        if (!sw || !loc) return;
        try { sw.postMessage({ type: 'SET_LOCALE', locale: loc, preserveNonPtIfPt: true }); } catch {}
      };

      const pushLocaleToActiveSw = () => {
        const v = viewRef.current;
        const isMasterView = v === 'master';
        const activeLoc = isMasterView
          ? masterLocaleRef.current
          : resolveDeviceLocale(localeRef.current);
        void persistSwDeviceLocale(activeLoc, { preserveNonPtIfPt: true });
        const u = currentUserRef.current;
        let cachedFcm = '';
        try { cachedFcm = localStorage.getItem('atrios_fcm_token') || ''; } catch {}
        void syncPushLocale(activeLoc, {
          fcmToken: cachedFcm || undefined,
          companyId: isMasterView ? 'master' : u?.id,
          role: isMasterView ? 'master' : u?.role,
          email: isMasterView ? (u?.email || getActiveMasterEmail()) : u?.email,
          phone: isMasterView ? '' : (u?.phone || u?.contactPhone),
          explicitLocaleChange: false
        });
      };

      const onControllerChange = () => {
        pushLocaleToActiveSw();
      };
      const onSwMessage = (event: MessageEvent) => {
        if (event.data?.type === 'GET_LOCALE' && event.ports?.[0]) {
          try {
            const isMasterView = viewRef.current === 'master';
            event.ports[0].postMessage({
              locale: isMasterView ? masterLocaleRef.current : resolveDeviceLocale(localeRef.current),
              view: viewRef.current,
              companyId: currentUserRef.current?.id || ''
            });
          } catch {}
        }
      };

      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      navigator.serviceWorker.addEventListener('message', onSwMessage);
      removeSwListeners = () => {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      };

      navigator.serviceWorker
        .register('/firebase-messaging-sw.js', { scope: '/', updateViaCache: 'none' })
        .then((reg) => {
          const isMasterView = viewRef.current === 'master';
          const activeLoc = isMasterView
            ? masterLocaleRef.current
            : resolveDeviceLocale(localeRef.current);
          void persistSwDeviceLocale(activeLoc, { preserveNonPtIfPt: true });
          if (reg.waiting) {
            postLocaleToSwSafe(reg.waiting, activeLoc);
            try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch {}
          }
          if (reg.active) {
            postLocaleToSwSafe(reg.active, activeLoc);
          }
          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            const curMaster = viewRef.current === 'master';
            const curLoc = curMaster ? masterLocaleRef.current : resolveDeviceLocale(localeRef.current);
            postLocaleToSwSafe(installing, curLoc);
            installing.addEventListener('statechange', () => {
              const stMaster = viewRef.current === 'master';
              const stLoc = stMaster ? masterLocaleRef.current : resolveDeviceLocale(localeRef.current);
              if (installing.state === 'installed') {
                postLocaleToSwSafe(installing, stLoc);
                try { installing.postMessage({ type: 'SKIP_WAITING' }); } catch {}
              } else if (installing.state === 'activated') {
                pushLocaleToActiveSw();
              }
            });
          });
          return reg.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('[SW Reg]:', err?.message || err);
        });
    }

    const doesPushMatchCurrentSession = (targetAudience?: string, data?: any): boolean => {
      const targetLower = String(targetAudience || 'all').toLowerCase().trim();
      const msgType = String(data?.type || '').toLowerCase().trim();
      const currentView = viewRef.current;
      const isMasterView = currentView === 'master';
      const isLandingView = currentView === 'landing';
      const isAuthOrClientView =
        currentView === 'forgot-password' ||
        currentView === 'login' ||
        currentView === 'signup' ||
        currentView === 'client-portal';

      const activeUser = currentUserRef.current;
      let knownIdentity: any = null;
      try {
        const saved = localStorage.getItem('atrios_last_user_identity');
        if (saved) knownIdentity = JSON.parse(saved);
      } catch (e) {}

      const roleIdentity = activeUser || knownIdentity;
      const roleId = String(roleIdentity?.id || '').toLowerCase().trim();
      const roleEmail = String(roleIdentity?.email || '').toLowerCase().trim();
      const rolePlan = String(roleIdentity?.plan || '').toLowerCase().trim();

      const isMasterUser =
        isMasterView ||
        (activeUser
          ? (
              roleId === 'master' || rolePlan === 'master' ||
              roleEmail.includes('izarellebraga') || roleEmail.includes('jeferson') ||
              roleEmail.includes('atriossoftware') || roleEmail.includes('atriosbuild') ||
              roleId === 'fse8ge362'
            )
          : (
              !isAuthOrClientView && (
                roleId === 'master' || rolePlan === 'master' ||
                roleEmail.includes('izarellebraga') || roleEmail.includes('jeferson') ||
                roleEmail.includes('atriossoftware') || roleEmail.includes('atriosbuild') ||
                roleId === 'fse8ge362'
              )
            ));

      const isPasswordResetMasterPush =
        msgType === 'password_reset' ||
        msgType === 'forgot-password' ||
        msgType === 'forgot_password';

      if (isPasswordResetMasterPush || targetLower === 'master') {
        return Boolean(isMasterUser);
      }

      if (targetLower === 'all' || targetLower === 'landing' || targetLower === 'guest') {
        return true;
      }

      if (targetLower === 'free') {
        return isLandingView
          ? (!activeUser || activeUser.plan === PlanType.FREE || !activeUser.plan)
          : Boolean(activeUser && (activeUser.plan === PlanType.FREE || !activeUser.plan));
      }
      if (targetLower === 'all_premium') {
        return Boolean(activeUser && activeUser.plan !== PlanType.FREE);
      }
      if (targetLower === 'premium_monthly') {
        return Boolean(activeUser && activeUser.plan === PlanType.PREMIUM_MONTHLY);
      }
      if (targetLower === 'premium_annual') {
        return Boolean(activeUser && activeUser.plan === PlanType.PREMIUM_ANNUAL);
      }
      if (targetLower === 'users' || targetLower === 'companies') {
        return !isMasterView && currentView !== 'client-portal';
      }
      if (targetLower === 'client' || targetLower === 'clients') {
        return currentView === 'client-portal';
      }

      // Alvo privado específico (ex: mensagem do chat do Master para um utilizador, pedido ou orçamento de cliente)
      if (isMasterView) {
        return false;
      }

      const dataCompId = String(data?.companyId || '').toLowerCase().trim();
      const dataEmail = String(data?.email || '').toLowerCase().trim();
      const dataPhone = String(data?.clientPhone || data?.phone || '').replace(/\D/g, '');
      const targetDigits = targetLower.replace(/\D/g, '');

      if (currentView === 'client-portal') {
        let clientPhone = '';
        try {
          clientPhone = (localStorage.getItem('atrios_client_session_phone') || '').replace(/\D/g, '');
        } catch (e) {}
        if (!clientPhone || clientPhone.length < 6) return false;
        return (
          (targetDigits.length >= 6 && (clientPhone === targetDigits || clientPhone.endsWith(targetDigits) || targetDigits.endsWith(clientPhone))) ||
          (dataPhone.length >= 6 && (clientPhone === dataPhone || clientPhone.endsWith(dataPhone) || dataPhone.endsWith(clientPhone)))
        );
      }

      if (targetLower === 'affiliates') {
        return Boolean(currentView === 'affiliate' || getStoredAffiliateSession());
      }

      const affSess = getStoredAffiliateSession();
      if (affSess?.affiliate?.id && (currentView === 'affiliate' || !activeUser)) {
        const affIdLower = String(affSess.affiliate.id).toLowerCase().trim();
        const affCompIdLower = `affiliate_${affIdLower}`;
        const affEmailLower = String(affSess.affiliate.email || '').toLowerCase().trim();
        const dataAffId = String(data?.affiliateId || '').toLowerCase().trim();
        if (
          targetLower === affCompIdLower ||
          dataCompId === affCompIdLower ||
          (dataAffId && dataAffId === affIdLower) ||
          (affEmailLower && (targetLower === affEmailLower || dataEmail === affEmailLower))
        ) {
          return true;
        }
      }

      if (!activeUser) {
        return false;
      }

      const activeId = String(activeUser.id || '').toLowerCase().trim();
      const activeEmail = String(activeUser.email || '').toLowerCase().trim();
      const activePhone = String(activeUser.phone || activeUser.contactPhone || '').replace(/\D/g, '');

      if (activeId && activeId !== 'guest' && (activeId === targetLower || (dataCompId && activeId === dataCompId))) {
        return true;
      }
      if (activeEmail && (activeEmail === targetLower || (dataEmail && activeEmail === dataEmail))) {
        return true;
      }
      if (
        activePhone.length >= 6 &&
        ((targetDigits.length >= 6 && (activePhone === targetDigits || activePhone.endsWith(targetDigits) || targetDigits.endsWith(activePhone))) ||
          (dataPhone.length >= 6 && (activePhone === dataPhone || activePhone.endsWith(dataPhone) || dataPhone.endsWith(activePhone))))
      ) {
        return true;
      }

      return false;
    };

    const unsubscribe = onMessageListener((payload) => {
      console.log('Foreground notification received:', payload);
      if (!doesPushMatchCurrentSession(payload.data?.targetAudience, payload.data)) {
        return;
      }

      const activeLoc = viewRef.current === 'master' ? (masterLocaleRef.current || 'pt-PT') : (localeRef.current || 'pt-PT');
      const locSys = getSystemStrings(activeLoc);
      const shortLang = activeLoc.toLowerCase().split('-')[0];
      const serverTranslated =
        payload.data?.serverTranslated === '1' || payload.data?.serverTranslated === 'true';
      const payloadTarget = String(payload.data?.targetLocale || '').toLowerCase().split('-')[0];
      let transMap: any = payload.data?.translations;
      if (typeof transMap === 'string') {
        try { transMap = JSON.parse(transMap); } catch { transMap = null; }
      }
      const rawTitle = payload.notification?.title || payload.data?.title || locSys.alertDefaultTitle;
      const rawBody = payload.notification?.body || payload.data?.body || '';
      const rawPre = transMap?.[activeLoc] || transMap?.[shortLang] || transMap?.[activeLoc.toLowerCase()];
      const preTranslated =
        rawPre && !isUntranslatedLatinMatch(rawPre, rawTitle, rawBody, activeLoc)
          ? rawPre
          : null;
      const title = preTranslated?.title || rawTitle;
      const body = preTranslated?.body || rawBody;
      const payloadMatchedTarget =
        serverTranslated &&
        payloadTarget === shortLang &&
        !isUntranslatedLatinMatch({ title: rawTitle, body: rawBody }, rawTitle, rawBody, activeLoc);
      const alreadyLocalized =
        Boolean(preTranslated?.title || preTranslated?.body) ||
        payloadMatchedTarget ||
        activeLoc.toLowerCase().startsWith('pt');
      triggerPushNotificationSubmit(title, body, {
        ...(payload.data || {}),
        targetLocale: activeLoc,
        alreadyLocalized
      });
    });

    return () => {
      unsubscribe();
      if (removeSwListeners) removeSwListeners();
    };
  }, []);

  // Push de boas-vindas / convite de instalação ao entrar na Landing Page
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sessionKey = 'atrios_landing_welcome_push_sent';
    const alreadyDispatched = sessionStorage.getItem(sessionKey);

    if (!alreadyDispatched && 'Notification' in window && Notification.permission === 'granted') {
      sessionStorage.setItem(sessionKey, 'true');
      const timer = setTimeout(() => {
        const locSys = getSystemStrings(localeRef.current);
        triggerPushNotificationSubmit(
          locSys.installLandingTitle,
          locSys.installLandingBody,
          { alreadyLocalized: true }
        );
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [notificationPermission, view]);

  // Subscrição Global Contínua para Notificações Push via Supabase Realtime (Todas as Telas com reconexão automática)
  useEffect(() => {
    currentUserRef.current = currentUser;

    let isDisposed = false;
    let pushChannel: any = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const resolveRealtimeTexts = async (
      rawTitle: string,
      rawBody: string,
      data: any
    ): Promise<{ displayTitle: string; displayBody: string; localized: boolean; activeLoc: string }> => {
      const activeLoc = viewRef.current === 'master' ? (masterLocaleRef.current || 'pt-PT') : (localeRef.current || 'pt-PT');
      const lowerLoc = activeLoc.toLowerCase();
      if (data?.skipTranslation || lowerLoc.startsWith('pt')) {
        return { displayTitle: rawTitle, displayBody: rawBody, localized: true, activeLoc };
      }

      const shortLang = lowerLoc.split('-')[0];
      let transMap: any = data?.translations;
      if (typeof transMap === 'string') {
        try { transMap = JSON.parse(transMap); } catch { transMap = null; }
      }
      const preTranslated = transMap?.[activeLoc] || transMap?.[shortLang] || transMap?.[lowerLoc];
      if (
        preTranslated &&
        (preTranslated.title || preTranslated.body) &&
        !isUntranslatedLatinMatch(preTranslated, rawTitle, rawBody, activeLoc)
      ) {
        return {
          displayTitle: preTranslated.title || rawTitle,
          displayBody: preTranslated.body || rawBody,
          localized: true,
          activeLoc
        };
      }

      const srcLang = data?.sourceLang || 'pt';
      if (srcLang !== 'auto' && String(srcLang).toLowerCase().startsWith(shortLang)) {
        return { displayTitle: rawTitle, displayBody: rawBody, localized: true, activeLoc };
      }

      try {
        const locPair = await translateSystemNotificationPair(rawTitle, rawBody, activeLoc, srcLang);
        const wasLocalized = Boolean(
          (!rawTitle || locPair.title !== rawTitle) ||
          (!rawBody || locPair.body !== rawBody)
        );
        return {
          displayTitle: locPair.title || rawTitle,
          displayBody: locPair.body || rawBody,
          localized: wasLocalized,
          activeLoc
        };
      } catch {
        return { displayTitle: rawTitle, displayBody: rawBody, localized: false, activeLoc };
      }
    };

    const scheduleReconnect = () => {
      if (isDisposed || reconnectTimer) return;
      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        if (!isDisposed) {
          connectPushChannel();
        }
      }, 2500);
    };

    const connectPushChannel = () => {
      if (isDisposed) return;
      if (pushChannel) {
        try { supabase.removeChannel(pushChannel); } catch {}
        pushChannel = null;
      }

      pushChannel = supabase
        .channel('global-push-notifications')
        .on(
          'broadcast',
          { event: 'push' },
          (payload) => {
            console.log('[Supabase Realtime Push Broadcast Received]:', payload);
            if (!payload || !payload.payload) return;
            
            const { title, body, targetAudience, data } = payload.payload;

            // Se for ordem de atualização forçada disparada pelo Master (OTA sem reinstalação)
            if (data?.type === 'FORCE_UPDATE' || payload.payload?.type === 'FORCE_UPDATE') {
              console.log('[AppUpdate] Comando de atualização remota forçada recebido via Realtime WebSocket!');
              const newVer = data?.version || '';
              const activeLoc = viewRef.current === 'master' ? masterLocaleRef.current : localeRef.current;
              const locSys = getSystemStrings(activeLoc);
              triggerPushNotificationSubmit(
                locSys.otaUpdateAppliedTitle,
                locSys.otaUpdateAppliedBody(newVer),
                { alreadyLocalized: true, targetLocale: activeLoc }
              );
              purgeAllCachesAndRefreshServiceWorker().then(() => {
                if (data?.updatedAt) {
                  localStorage.setItem('atrios_applied_version_time', data.updatedAt);
                }
                setTimeout(() => {
                  window.location.reload();
                }, 1200);
              });
              return;
            }

            const targetLower = String(targetAudience || 'all').toLowerCase().trim();
            const msgType = String(data?.type || '').toLowerCase().trim();
            const currentView = viewRef.current;
            const isMasterView = currentView === 'master';
            const isLandingView = currentView === 'landing';
            const isAuthOrClientView =
              currentView === 'forgot-password' ||
              currentView === 'login' ||
              currentView === 'signup' ||
              currentView === 'client-portal';

            const activeUser = currentUserRef.current;
            let knownIdentity: any = null;
            try {
              const saved = localStorage.getItem('atrios_last_user_identity');
              if (saved) knownIdentity = JSON.parse(saved);
            } catch (e) {}

            const roleIdentity = activeUser || knownIdentity;
            const roleId = String(roleIdentity?.id || '').toLowerCase().trim();
            const roleEmail = String(roleIdentity?.email || '').toLowerCase().trim();
            const rolePlan = String(roleIdentity?.plan || '').toLowerCase().trim();

            const isMasterUser =
              isMasterView ||
              (activeUser
                ? (
                    roleId === 'master' || rolePlan === 'master' ||
                    roleEmail.includes('izarellebraga') || roleEmail.includes('jeferson') ||
                    roleEmail.includes('atriossoftware') || roleEmail.includes('atriosbuild') ||
                    roleId === 'fse8ge362'
                  )
                : (
                    !isAuthOrClientView && (
                      roleId === 'master' || rolePlan === 'master' ||
                      roleEmail.includes('izarellebraga') || roleEmail.includes('jeferson') ||
                      roleEmail.includes('atriossoftware') || roleEmail.includes('atriosbuild') ||
                      roleId === 'fse8ge362'
                    )
                  ));

            const isPasswordResetMasterPush =
              msgType === 'password_reset' ||
              msgType === 'forgot-password' ||
              msgType === 'forgot_password';

            let isMatch = false;

            if (isPasswordResetMasterPush || targetLower === 'master') {
              isMatch = Boolean(isMasterUser);
            } else if (targetLower === 'all' || targetLower === 'landing' || targetLower === 'guest') {
              isMatch = true;
            } else if (targetLower === 'free') {
              isMatch = isLandingView
                ? (!activeUser || activeUser.plan === PlanType.FREE || !activeUser.plan)
                : Boolean(activeUser && (activeUser.plan === PlanType.FREE || !activeUser.plan));
            } else if (targetLower === 'all_premium') {
              isMatch = Boolean(activeUser && activeUser.plan !== PlanType.FREE);
            } else if (targetLower === 'premium_monthly') {
              isMatch = Boolean(activeUser && activeUser.plan === PlanType.PREMIUM_MONTHLY);
            } else if (targetLower === 'premium_annual') {
              isMatch = Boolean(activeUser && activeUser.plan === PlanType.PREMIUM_ANNUAL);
            } else if (targetLower === 'users' || targetLower === 'companies') {
              isMatch = !isMasterView && currentView !== 'client-portal';
            } else if (targetLower === 'client' || targetLower === 'clients') {
              isMatch = currentView === 'client-portal';
            } else if (targetLower === 'affiliates') {
              isMatch = Boolean(currentView === 'affiliate' || getStoredAffiliateSession());
            } else if (!isMasterView) {
              // Alvo específico privado: apenas o utilizador autenticado correspondente, afiliado autenticado ou cliente autenticado no portal
              const dataCompId = String(data?.companyId || '').toLowerCase().trim();
              const dataEmail = String(data?.email || '').toLowerCase().trim();
              const dataPhone = String(data?.clientPhone || data?.phone || '').replace(/\D/g, '');
              const targetDigits = targetLower.replace(/\D/g, '');

              const affSess = getStoredAffiliateSession();
              if (affSess?.affiliate?.id && (currentView === 'affiliate' || !activeUser)) {
                const affIdLower = String(affSess.affiliate.id).toLowerCase().trim();
                const affCompIdLower = `affiliate_${affIdLower}`;
                const affEmailLower = String(affSess.affiliate.email || '').toLowerCase().trim();
                const dataAffId = String(data?.affiliateId || '').toLowerCase().trim();
                if (
                  targetLower === affCompIdLower ||
                  dataCompId === affCompIdLower ||
                  (dataAffId && dataAffId === affIdLower) ||
                  (affEmailLower && (targetLower === affEmailLower || dataEmail === affEmailLower))
                ) {
                  isMatch = true;
                }
              }

              if (!isMatch && currentView === 'client-portal') {
                let clientPhone = '';
                try {
                  clientPhone = (localStorage.getItem('atrios_client_session_phone') || '').replace(/\D/g, '');
                } catch (e) {}
                if (clientPhone.length >= 6) {
                  isMatch =
                    (targetDigits.length >= 6 && (clientPhone === targetDigits || clientPhone.endsWith(targetDigits) || targetDigits.endsWith(clientPhone))) ||
                    (dataPhone.length >= 6 && (clientPhone === dataPhone || clientPhone.endsWith(dataPhone) || dataPhone.endsWith(clientPhone)));
                }
              } else if (!isMatch && activeUser) {
                const activeId = String(activeUser.id || '').toLowerCase().trim();
                const activeEmail = String(activeUser.email || '').toLowerCase().trim();
                const activePhone = String(activeUser.phone || activeUser.contactPhone || '').replace(/\D/g, '');

                if (activeId && activeId !== 'guest' && (activeId === targetLower || (dataCompId && activeId === dataCompId))) {
                  isMatch = true;
                } else if (activeEmail && (activeEmail === targetLower || (dataEmail && activeEmail === dataEmail))) {
                  isMatch = true;
                } else if (
                  activePhone.length >= 6 &&
                  ((targetDigits.length >= 6 && (activePhone === targetDigits || activePhone.endsWith(targetDigits) || targetDigits.endsWith(activePhone))) ||
                    (dataPhone.length >= 6 && (activePhone === dataPhone || activePhone.endsWith(dataPhone) || dataPhone.endsWith(activePhone))))
                ) {
                  isMatch = true;
                }
              }
            }
              
            if (isMatch) {
              void (async () => {
                const { displayTitle, displayBody, localized, activeLoc } = await resolveRealtimeTexts(title, body, data);
                console.log('[Push Match] Exibindo notificação:', displayTitle, displayBody);
                triggerPushNotificationSubmit(displayTitle, displayBody, {
                  ...(payload.payload?.data || {}),
                  targetLocale: activeLoc,
                  alreadyLocalized: localized,
                  ...(isMasterView ? { inAppOnly: targetLower !== 'master' } : {})
                });
              })();
            }
          }
        )
        .subscribe((status) => {
          console.log('[App PushChannel Realtime Status]:', status);
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            scheduleReconnect();
          }
        });
    };

    connectPushChannel();

    const checkAndRecoverChannel = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (!pushChannel || pushChannel.state !== 'joined') {
        scheduleReconnect();
      }
    };

    window.addEventListener('online', checkAndRecoverChannel);
    document.addEventListener('visibilitychange', checkAndRecoverChannel);

    return () => {
      isDisposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      window.removeEventListener('online', checkAndRecoverChannel);
      document.removeEventListener('visibilitychange', checkAndRecoverChannel);
      if (pushChannel) {
        try { supabase.removeChannel(pushChannel); } catch {}
      }
    };
  }, []); // Mantém canal permanente conectado por toda a sessão

  // Salvar identidade persistente do utilizador no dispositivo para push mesmo deslogado
  useEffect(() => {
    if (currentUser && currentUser.id && currentUser.id !== 'guest') {
      try {
        localStorage.setItem('atrios_last_user_identity', JSON.stringify({
          id: currentUser.id,
          email: currentUser.email,
          name: currentUser.name || currentUser.companyName,
          plan: currentUser.plan,
          role: currentUser.role,
          phone: currentUser.phone || currentUser.contactPhone,
          locale
        }));
      } catch (e) {}
    }
  }, [currentUser, locale]);

  const webPushAutoRetryCountRef = useRef<number>(0);

  // Sincronização unificada do token FCM e Web Push (VAPID) com o backend + re-sincronização ao voltar para primeiro plano
  useEffect(() => {
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const syncDeviceSubscriptions = () => {
      let knownIdentity: any = null;
      try {
        const saved = localStorage.getItem('atrios_last_user_identity');
        if (saved) knownIdentity = JSON.parse(saved);
      } catch (e) {}

      const hasActiveMasterAuth = getAuthRole() === 'master' && Boolean(getAuthToken());
      const isMaster = view === 'master' || (hasActiveMasterAuth && !currentUser && view !== 'client-portal' && view !== 'affiliate');
      const isClient = view === 'client-portal';
      const affSession = getStoredAffiliateSession();
      const isAffiliateActive = !isMaster && !isClient && Boolean(affSession?.affiliate?.id) && (view === 'affiliate' || !currentUser);
      let clientSessionPhone = '';
      if (isClient) {
        try {
          clientSessionPhone = (localStorage.getItem('atrios_client_session_phone') || '').replace(/\D/g, '');
        } catch (e) {}
      }

      const nonMasterKnown =
        knownIdentity &&
        String(knownIdentity.id || '').toLowerCase() !== 'master' &&
        String(knownIdentity.role || '').toLowerCase() !== 'master' &&
        String(knownIdentity.role || '').toLowerCase() !== 'affiliate'
          ? knownIdentity
          : null;

      const effectiveUser = isClient || isAffiliateActive
        ? null
        : (currentUser || nonMasterKnown);

      const cId = isMaster
        ? 'master'
        : isAffiliateActive
          ? `affiliate_${affSession!.affiliate.id}`
          : (isClient ? (clientSessionPhone || 'client') : (effectiveUser?.id || 'guest'));
      const uPlan = isMaster
        ? 'master'
        : isAffiliateActive
          ? 'affiliate'
          : (isClient ? 'client' : (effectiveUser?.plan || 'free'));
      const uEmail = isClient
        ? ''
        : isAffiliateActive
          ? (affSession!.affiliate.email || '')
          : (currentUser?.email || (isMaster ? getActiveMasterEmail() : (effectiveUser?.email || '')));
      const uRole = isMaster
        ? 'master'
        : isAffiliateActive
          ? 'affiliate'
          : (isClient ? 'client' : (effectiveUser?.role || (cId === 'guest' ? 'guest' : 'user')));
      const uName = isMaster
        ? 'Master Admin'
        : isAffiliateActive
          ? (affSession!.affiliate.type === 'store'
              ? (affSession!.affiliate.storeName || affSession!.affiliate.name)
              : affSession!.affiliate.name)
          : (isClient
              ? (clientSessionPhone ? `Cliente (${clientSessionPhone})` : 'Cliente')
              : (currentUser?.name || currentUser?.companyName || effectiveUser?.name || 'Visitante'));
      const uPhone = isMaster
        ? ''
        : isAffiliateActive
          ? (affSession!.affiliate.phone || '')
          : (isClient
              ? clientSessionPhone
              : (currentUser?.phone || currentUser?.contactPhone || effectiveUser?.phone || ''));

      const effectiveLocale = isMaster
        ? (masterLocaleRef.current || 'pt-PT')
        : (() => {
            if (localeRef.current && localeRef.current.trim()) return localeRef.current.trim();
            try {
              const stored = localStorage.getItem('atrios_locale');
              if (stored && stored.trim()) return stored.trim();
            } catch {}
            return locale || 'pt-PT';
          })();
      void persistSwDeviceLocale(effectiveLocale, { preserveNonPtIfPt: true });

      if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission !== notificationPermission) {
          setNotificationPermission(Notification.permission);
        }
        if (Notification.permission === 'granted') {
          registerPushSubscription({
            companyId: cId,
            plan: uPlan,
            email: uEmail,
            role: uRole,
            name: uName,
            phone: uPhone,
            companyName: currentUser?.companyName || currentUser?.name || '',
            locale: effectiveLocale,
            explicitLocaleChange: false
          })
            .then(async res => {
              if (res.fcmToken && !fcmToken) {
                setFcmToken(res.fcmToken);
              }
              await refreshDevicePushStatus();
              if (!res.webSuccess && webPushAutoRetryCountRef.current < 2) {
                webPushAutoRetryCountRef.current += 1;
                if (retryTimer) clearTimeout(retryTimer);
                retryTimer = setTimeout(() => {
                  syncDeviceSubscriptions();
                }, 3000);
              } else if (res.webSuccess) {
                webPushAutoRetryCountRef.current = 0;
              }
            })
            .catch(async err => {
              console.warn('[AutoRegister] Push subscription sync skipped:', err);
              await refreshDevicePushStatus();
            });
        } else {
          if (fcmToken) {
            fetch('/api/push/fcm-subscribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                token: fcmToken,
                companyId: cId,
                plan: uPlan,
                email: uEmail,
                role: uRole,
                name: uName,
                phone: uPhone,
                locale: effectiveLocale,
                explicitLocaleChange: false
              })
            }).catch(() => {});
          }
          void refreshDevicePushStatus();
        }
      } else {
        void refreshDevicePushStatus();
      }
    };

    syncDeviceSubscriptions();

    let lastVisibilitySync = Date.now();
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      const now = Date.now();
      const cooldownMs = devicePushStatus?.hasWebSubscription ? 30000 : 10000;
      if (now - lastVisibilitySync < cooldownMs) return;
      lastVisibilitySync = now;
      syncDeviceSubscriptions();
    };

    const handleImmediatePushSync = () => {
      lastVisibilitySync = Date.now();
      syncDeviceSubscriptions();
    };

    const handleInstallPwaClosed = () => {
      void refreshDevicePushStatus();
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleImmediatePushSync);
    window.addEventListener('atrios_sw_activated', handleImmediatePushSync);
    window.addEventListener('atrios_push_permission_updated', handleImmediatePushSync);
    window.addEventListener('atrios_install_pwa_closed', handleInstallPwaClosed);
    return () => {
      if (retryTimer) clearTimeout(retryTimer);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleImmediatePushSync);
      window.removeEventListener('atrios_sw_activated', handleImmediatePushSync);
      window.removeEventListener('atrios_push_permission_updated', handleImmediatePushSync);
      window.removeEventListener('atrios_install_pwa_closed', handleInstallPwaClosed);
    };
  }, [fcmToken, currentUser?.id, currentUser?.plan, currentUser?.email, view, notificationPermission, locale, masterLocale, devicePushStatus?.hasWebSubscription]);

  // Heartbeat para atualizar o status online do utilizador no servidor, Supabase Presence e LocalStorage
  useEffect(() => {
    if (!currentUser?.id) return;

    let lastCloudPresenceSync = 0;
    let presenceChannel: any = null;
    let isPresenceSubscribed = false;

    const syncCloudPresence = (companyId: string, email: string | undefined, nowIso: string, force = false) => {
      const nowMs = Date.now();
      if (!force && nowMs - lastCloudPresenceSync < 12000) return;
      lastCloudPresenceSync = nowMs;
      const safeId = String(companyId || email || '').trim().replace(/[^a-zA-Z0-9_@.-]/g, '_');
      if (!safeId) return;
      try {
        supabase
          .from('app_settings')
          .upsert({
            id: `presence_${safeId}`,
            config_data: JSON.stringify({
              companyId: String(companyId),
              email: email ? String(email).toLowerCase().trim() : undefined,
              lastSeenAt: nowIso
            }),
            updated_at: nowIso
          })
          .then(() => {}, () => {});
      } catch {}
    };

    const pingOnlineStatus = (forceCloud = false) => {
      const curr = currentUserRef.current || currentUser;
      if (!curr?.id) return;

      const nowIso = new Date().toISOString();
      const companyId = String(curr.id);
      const email = curr.email ? String(curr.email).toLowerCase().trim() : '';

      if (currentUserRef.current) {
        currentUserRef.current.lastSeenAt = nowIso;
        (currentUserRef.current as any).last_seen_at = nowIso;
      }

      // 1. Atualizar no LocalStorage APENAS a data de último acesso para não sobrescrever dados sensíveis/bloqueios
      const localCompanies = getStoredCompanies();
      const idx = localCompanies.findIndex(c => String(c.id) === companyId);
      if (idx > -1) {
        localCompanies[idx].lastSeenAt = nowIso;
        (localCompanies[idx] as any).last_seen_at = nowIso;
        safeSetItem('atrios_companies', JSON.stringify(localCompanies));
      }

      // 2. Transmitir via BroadcastChannel (sincronização instantânea entre abas no mesmo navegador)
      try {
        if ('BroadcastChannel' in window) {
          const bc = new BroadcastChannel('atrios_presence_channel');
          bc.postMessage({ companyId, email, lastSeenAt: nowIso });
          bc.close();
        }
      } catch (e) {}

      // 3. Ping do servidor Express (persistido e cross-device)
      fetch('/api/user/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId, email }),
        keepalive: true
      }).catch(err => console.warn('Ping error:', err));

      // 4. Atualizar presença persistente na nuvem (app_settings) e no canal Realtime Presence
      syncCloudPresence(companyId, email, nowIso, forceCloud);
      if (presenceChannel && isPresenceSubscribed) {
        try {
          presenceChannel.track({ companyId, email, lastSeenAt: nowIso }).catch(() => {});
        } catch {}
      }
    };

    try {
      const initId = String(currentUser.id);
      const initEmail = currentUser.email ? String(currentUser.email).toLowerCase().trim() : '';
      presenceChannel = supabase.channel('atrios-online-presence', {
        config: { presence: { key: initId } }
      });
      presenceChannel.subscribe((status: string) => {
        if (status === 'SUBSCRIBED') {
          isPresenceSubscribed = true;
          const nowIso = new Date().toISOString();
          presenceChannel.track({ companyId: initId, email: initEmail, lastSeenAt: nowIso }).catch(() => {});
        }
      });
    } catch {}

    pingOnlineStatus(true);

    const interval = setInterval(() => {
      pingOnlineStatus(false);
    }, 5000); // Heartbeat a cada 5 segundos

    let lastPing = 0;
    const handleUserActivity = () => {
      const now = Date.now();
      if (now - lastPing > 3000) {
        lastPing = now;
        pingOnlineStatus(false);
      }
    };

    const handleVisibility = () => {
      pingOnlineStatus(document.visibilityState === 'visible');
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    window.addEventListener('pointerdown', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('touchstart', handleUserActivity);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      if (presenceChannel) {
        try {
          presenceChannel.untrack().catch(() => {});
          supabase.removeChannel(presenceChannel);
        } catch {}
      }
    };
  }, [currentUser?.id, currentUser?.email]);


  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setPwaPrompt(e);
      (window as any).deferredPrompt = e;
    };
    window.addEventListener('beforeinstallprompt', handler);

    if ((window as any).deferredPrompt) {
      setPwaPrompt((window as any).deferredPrompt);
    }

    (window as any).onPwaPromptAvailable = (prompt: any) => {
      setPwaPrompt(prompt);
    };

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      delete (window as any).onPwaPromptAvailable;
    };
  }, []);

  const handlePwaDownload = async () => {
    window.dispatchEvent(new CustomEvent('open-install-pwa-modal'));
  };

  useEffect(() => {
    if (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y') {
      const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y';
      
      // Set user ID for cross-device tracking if logged in
      if (currentUser) {
        ReactGA.set({ user_id: currentUser.id });
      }

      ReactGA.send({ 
        hitType: "pageview", 
        page: `/${view}/${activeTab}`,
        title: `${view.toUpperCase()} - ${activeTab.toUpperCase()}`
      });
    }
  }, [view, activeTab, currentUser]);

  useEffect(() => {
    setSearchTerm('');
  }, [view, currentUser?.id]);
  const [isHydrating, setIsHydrating] = useState(false);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | undefined>(undefined);
  const [showPaymentManager, setShowPaymentManager] = useState(false);
  const [showExpenseManager, setShowExpenseManager] = useState(false);
  const [showSupplyListManager, setShowSupplyListManager] = useState(false);
  const [pdfExportModalBudget, setPdfExportModalBudget] = useState<{ budget: Budget; docType: 'budget' | 'service_order' } | null>(null);
  const [budgetFilter, setBudgetFilter] = useState<BudgetStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showWelcome, setShowWelcome] = useState(false);
  const [activeNotification, setActiveNotification] = useState<GlobalNotification | null>(null);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  
  const [showSupportChat, setShowSupportChat] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNewMessageAlert, setShowNewMessageAlert] = useState(false);
  const [showUnlockAlert, setShowUnlockAlert] = useState(false);
  const [showExpiryAlert, setShowExpiryAlert] = useState(false);
  const [expiryAlertDismissed, setExpiryAlertDismissed] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('atrios_expiry_banner_dismissed') === 'true';
    }
    return false;
  });
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
  const [showSupportGreeting, setShowSupportGreeting] = useState(false);
  const [greetingShown, setGreetingShown] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showCompanyId, setShowCompanyId] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const idTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [pushSoundEnabled, setPushSoundEnabledState] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const val = localStorage.getItem('atrios_push_sound_enabled');
      return val === null ? true : val === 'true';
    }
    return true;
  });

  const handleTogglePushSound = () => {
    const nextVal = !pushSoundEnabled;
    setPushSoundEnabledState(nextVal);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atrios_push_sound_enabled', nextVal ? 'true' : 'false');
      window.dispatchEvent(new CustomEvent('atrios_push_sound_changed', { detail: { enabled: nextVal } }));
    }
  };

  const handleToggleShowCompanyId = () => {
    if (showCompanyId) {
      setShowCompanyId(false);
      if (idTimerRef.current) {
        clearTimeout(idTimerRef.current);
        idTimerRef.current = null;
      }
    } else {
      setShowCompanyId(true);
      if (idTimerRef.current) clearTimeout(idTimerRef.current);
      idTimerRef.current = setTimeout(() => {
        setShowCompanyId(false);
        idTimerRef.current = null;
      }, 10000);
    }
  };

  const expiredNotifiedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const checkExpiry = () => {
      const u = currentUserRef.current || currentUser;
      if (u && u.subscriptionExpiresAt && u.plan !== PlanType.FREE) {
        const expiryDate = new Date(u.subscriptionExpiresAt);
        const today = new Date();
        
        if (!isNaN(expiryDate.getTime()) && expiryDate.getTime() <= today.getTime()) {
          const notifyKey = `${u.id}:${u.subscriptionExpiresAt}`;
          const updated = {
            ...u,
            plan: PlanType.FREE,
            subscriptionExpiresAt: undefined,
            canEditSensitiveData: false,
            unlockRequested: false
          };
          setCurrentUser(updated);
          currentUserRef.current = updated;
          saveCompany(updated);
          supabase
            .from('companies')
            .update({
              plan: PlanType.FREE,
              subscriptionExpiresAt: null,
              canEditSensitiveData: false,
              unlockRequested: false
            })
            .eq('id', u.id)
            .then(() => {}, () => {});

          if (expiredNotifiedKeyRef.current !== notifyKey) {
            expiredNotifiedKeyRef.current = notifyKey;
            const locSys = getSystemStrings(localeRef.current);
            triggerPushNotificationSubmit(
              locSys.trialExpiredTitle,
              locSys.trialExpiredBody,
              { alreadyLocalized: true, tag: `sub-expired-${u.id}-${expiryDate.getTime()}` }
            );
            alert(locSys.trialExpiredAlert);
          }
          return;
        }

        const diffTime = expiryDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        setDaysRemaining(diffDays);

        const locSys = getSystemStrings(localeRef.current);
        const formatRemainingExpiryTime = (ms: number): string => {
          if (ms < 60 * 60 * 1000) {
            const mins = Math.max(1, Math.ceil(ms / (60 * 1000)));
            return `${mins} min`;
          }
          if (ms < 24 * 60 * 60 * 1000) {
            const hours = Math.max(1, Math.ceil(ms / (60 * 60 * 1000)));
            return `${hours} ${hours === 1 ? locSys.hourSingular : locSys.hourPlural}`;
          }
          const days = Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
          return `${days} ${days === 1 ? locSys.daySingular : locSys.dayPlural}`;
        };

        const isMonthlyExpiring = u.plan === PlanType.PREMIUM_MONTHLY && diffDays <= 5 && diffTime > 0;
        const isAnnualExpiring = u.plan === PlanType.PREMIUM_ANNUAL && diffDays <= 30 && diffTime > 0;

        if (isMonthlyExpiring || isAnnualExpiring) {
          const expiryPushKey = `${u.id}:${u.subscriptionExpiresAt}`;
          if (sessionStorage.getItem('notified_expiry_push') !== expiryPushKey) {
            const remainingLabel = formatRemainingExpiryTime(diffTime);
            const planLabel = u.plan === PlanType.PREMIUM_ANNUAL ? locSys.planAnnualLabel : locSys.planMonthlyLabel;
            triggerPushNotificationSubmit(
              locSys.expiryWarningTitle,
              locSys.expiryWarningBody(planLabel, remainingLabel),
              { alreadyLocalized: true, tag: `sub-warning-${u.id}-${expiryDate.getTime()}` }
            );
            sessionStorage.setItem('notified_expiry_push', expiryPushKey);
          }
        }

        const isDismissed = sessionStorage.getItem('atrios_expiry_banner_dismissed') === 'true';

        if (!isDismissed) {
          if (isMonthlyExpiring || isAnnualExpiring) {
            setShowExpiryAlert(true);
          } else {
            setShowExpiryAlert(false);
          }
        }
      } else {
        setShowExpiryAlert(false);
        setDaysRemaining(null);
      }
    };

    checkExpiry();
    const expiryInterval = setInterval(checkExpiry, 3000);
    return () => clearInterval(expiryInterval);
  }, [currentUser?.subscriptionExpiresAt, currentUser?.plan]);

  const handleDismissExpiryAlert = () => {
    setShowExpiryAlert(false);
    setExpiryAlertDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('atrios_expiry_banner_dismissed', 'true');
    }
  };

  useEffect(() => {
    if (currentUser && view === 'app' && !greetingShown) {
      const timer = setTimeout(() => {
        setShowSupportGreeting(true);
        setGreetingShown(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
    if (!currentUser) {
      setGreetingShown(false);
      setShowSupportGreeting(false);
    }
  }, [currentUser?.id, view, greetingShown]);

  useEffect(() => {
    if (isEditingBudget) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const mainContent = document.querySelector('main > div');
      if (mainContent) mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isEditingBudget]);

  const [email, setEmail] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedSession = getSession();
        if (savedSession?.view === 'master') {
          return localStorage.getItem('atrios_master_email') || '';
        }
      } catch {}
    }
    return '';
  });
  const [password, setPassword] = useState('');
  const [masterAuthStatus, setMasterAuthStatus] = useState<{ needsSetup: boolean; hasEnvPasscode: boolean } | null>(null);
  const [masterSetupConfirmPass, setMasterSetupConfirmPass] = useState('');
  const [isMasterAuthSubmitting, setIsMasterAuthSubmitting] = useState(false);

  useEffect(() => {
    if (view === 'master' && !(getAuthToken() && getAuthRole() === 'master')) {
      setView('login');
      return;
    }
    if (view === 'login') {
      fetch('/api/auth/master-status', { cache: 'no-store' })
        .then((res) => res.json())
        .then((data) => {
          if (data && typeof data.needsSetup === 'boolean') {
            setMasterAuthStatus({
              needsSetup: Boolean(data.needsSetup),
              hasEnvPasscode: Boolean(data.hasEnvPasscode)
            });
          }
        })
        .catch(() => {});
    }
  }, [view]);
  const [companyName, setCompanyName] = useState('');
  const [referralCodeInput, setReferralCodeInput] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      const params = extractUrlRoutingParams();
      const fromUrl = (params.get('ref') || params.get('affiliate') || params.get('indicacao') || '').trim().toUpperCase();
      if (fromUrl) return fromUrl;
      return (localStorage.getItem('atrios_pending_affiliate_ref') || '').trim().toUpperCase();
    } catch {
      return '';
    }
  });
  const [referralValidation, setReferralValidation] = useState<{
    checking: boolean;
    valid: boolean;
    displayName?: string;
    affiliateId?: string;
    code?: string;
  } | null>(null);

  useEffect(() => {
    const clean = referralCodeInput.trim().toUpperCase();
    if (!clean || clean.length < 4) {
      setReferralValidation(null);
      return;
    }
    let cancelled = false;
    setReferralValidation({ checking: true, valid: false });
    const timer = setTimeout(() => {
      fetch(`/api/affiliates/validate-code/${encodeURIComponent(clean)}`)
        .then((r) => r.json())
        .then((d) => {
          if (cancelled) return;
          if (d?.valid) {
            setReferralValidation({
              checking: false,
              valid: true,
              displayName: d.displayName,
              affiliateId: d.affiliateId,
              code: d.code
            });
          } else {
            setReferralValidation({ checking: false, valid: false });
          }
        })
        .catch(() => {
          if (!cancelled) setReferralValidation(null);
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [referralCodeInput]);

  const [settingsLogo, setSettingsLogo] = useState<string | undefined>(undefined);
  const [settingsCompanyName, setSettingsCompanyName] = useState('');
  const [settingsQrCode, setSettingsQrCode] = useState<string | undefined>(undefined);
  const [settingsAddress, setSettingsAddress] = useState('');
  const [settingsNif, setSettingsNif] = useState('');
  const [settingsPhone, setSettingsPhone] = useState('');
  const [settingsWebsite, setSettingsWebsite] = useState('');
  const [settingsPdfTemplate, setSettingsPdfTemplate] = useState<PdfTemplate>('default' as PdfTemplate);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showSettingsConfirmModal, setShowSettingsConfirmModal] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState<'terms' | 'privacy' | null>(null);

  useEffect(() => {
    if (currentUser && view === 'app') {
      currentUserRef.current = currentUser;
      let realtimeReconnectTimer: ReturnType<typeof setTimeout> | null = null;
      const scheduleUserRealtimeReconnect = () => {
        if (realtimeReconnectTimer) return;
        realtimeReconnectTimer = setTimeout(() => {
          realtimeReconnectTimer = null;
          setUserRealtimeNonce((n) => n + 1);
        }, 2500);
      };

      // Subscrição para Produtos (Store Products)
      const productsChannel = supabase
        .channel('user-products')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'products'
          },
          (payload) => {
            console.log('Product change detected:', payload.eventType, payload);
            // Simplesmente re-hidrata os produtos locais
            supabase.from('products').select('*').then(({ data }) => {
              if (data) {
                const sorted = data.sort((a, b) => {
                  const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                  const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                  return dateB - dateA;
                });
                safeSetItem('atrios_products', JSON.stringify(sorted));
              }
            });
          }
        )
        .subscribe();

      // Subscrição para mudanças na própria empresa (ex: desbloqueio aprovado ou exclusão)
      const companyChannel = supabase
        .channel(`user-company-${currentUser.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'companies',
            filter: `id=eq.${currentUser.id}`
          },
          (payload) => {
            console.log('Company change detected:', payload.eventType, payload);
            
            if (payload.eventType === 'DELETE') {
              console.warn('Sua conta foi excluída do servidor. Fazendo logout...');
              forceLogout();
              return;
            }

            const currentLocal = currentUserRef.current || getStoredCompanies().find(c => String(c.id) === String(payload.new?.id));
            const updated = mapCompanyFromSupabase({
              ...currentLocal,
              ...payload.new
            });
            if (!updated) return;
            
            // Notificações sobre alteração de acesso
            if (currentUserRef.current) {
              const locSys = getSystemStrings(localeRef.current);
              const prevCanEdit = Boolean(currentUserRef.current.canEditSensitiveData);
              const newCanEdit = Boolean(updated.canEditSensitiveData);
              if (!prevCanEdit && newCanEdit) {
                setShowUnlockAlert(true);
                setTimeout(() => setShowUnlockAlert(false), 8000);
                triggerPushNotificationSubmit(
                  locSys.unlockGrantedTitle,
                  locSys.unlockGrantedBody,
                  { alreadyLocalized: true }
                );
              } else if (prevCanEdit && !newCanEdit) {
                triggerPushNotificationSubmit(
                  locSys.unlockRevokedTitle,
                  locSys.unlockRevokedBody,
                  { alreadyLocalized: true }
                );
              }
            }

            if (currentUserRef.current && currentUserRef.current.plan !== updated.plan && updated.plan !== PlanType.FREE) {
              const locSys = getSystemStrings(localeRef.current);
              const locT = translations[localeRef.current] || t;
              const planLabel = updated.plan === PlanType.PREMIUM_ANNUAL ? locT.premiumAnnual : locT.premiumMonthly;
              triggerPushNotificationSubmit(
                locSys.upgradeCongratsTitle,
                locSys.upgradeCongratsBody(planLabel),
                { alreadyLocalized: true }
              );
            }
            
            // Atualizar localStorage e estado
            const companies = getStoredCompanies();
            const idx = companies.findIndex(c => c.id === updated.id);
            if (idx > -1) {
              companies[idx] = updated;
              safeSetItem('atrios_companies', JSON.stringify(companies));
            }
            
            setCurrentUser(updated);
            currentUserRef.current = updated;
          }
        )
        .on(
          'broadcast',
          { event: 'unlock-status-change' },
          (payload) => {
            console.log('Received broadcast unlock-status-change:', payload);
            if (payload && payload.payload) {
              const { canEditSensitiveData } = payload.payload;
              if (currentUserRef.current) {
                const newCanEdit = Boolean(canEditSensitiveData);
                const updated: Company = {
                  ...currentUserRef.current,
                  canEditSensitiveData: newCanEdit,
                  unlockRequested: false
                };
                setCurrentUser(updated);
                currentUserRef.current = updated;
                saveCompany(updated);
                const locSys = getSystemStrings(localeRef.current);
                if (newCanEdit) {
                  setShowUnlockAlert(true);
                  setTimeout(() => setShowUnlockAlert(false), 8000);
                  triggerPushNotificationSubmit(
                    locSys.unlockGrantedTitle,
                    locSys.unlockGrantedBody,
                    { alreadyLocalized: true }
                  );
                } else {
                  setShowUnlockAlert(false);
                  triggerPushNotificationSubmit(
                    locSys.unlockRevokedTitle,
                    locSys.unlockRevokedBySupportBody,
                    { alreadyLocalized: true }
                  );
                }
              }
            }
          }
        )
        .subscribe((status) => {
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            scheduleUserRealtimeReconnect();
          }
        });

      // Sincronização de Solicitações de Orçamentos de 10 em 10 minutos (para economizar gás do banco de dados)
      const fetchBudgetsThrottled = async () => {
        const currentId = currentUserRef.current?.id;
        if (!currentId) return;
        try {
          console.log('[Budget Sync] Sincronizando solicitações de orçamentos (intervalo de 10 min)...');
          const { data: cloudBudgets } = await safeFetch<any[]>(
            supabase.from('budgets').select('*').eq('company_id', currentId)
          );
          if (cloudBudgets && Array.isArray(cloudBudgets)) {
            const mapped = cloudBudgets.map(mapBudgetFromSupabase).filter(Boolean);
            const allBudgets = getAllStoredBudgets();
            const otherBudgets = allBudgets.filter(b => String(b.companyId) !== String(currentId));
            safeSetItem('atrios_budgets', JSON.stringify([...otherBudgets, ...mapped]));
            setBudgets(mapped);
          }
        } catch (err) {
          console.warn('[Budget Sync] Erro na sincronização de 10 minutos:', err);
        }
      };

      // Executa 1ª sincronização e agenda para cada 10 minutos (600.000 ms)
      fetchBudgetsThrottled();
      const budgetSyncInterval = setInterval(fetchBudgetsThrottled, 10 * 60 * 1000);

      // Subscrição para Pedidos da Loja (Store Orders)
      const ordersChannel = supabase
        .channel(`user-orders-${currentUser.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'store_orders'
          },
          (payload) => {
            console.log('Order change detected:', payload.eventType, payload);
            
            const currentId = currentUserRef.current?.id;
            if (!currentId) return;

            const allOrders = getStoredStoreOrders();
            const otherOrders = allOrders.filter(o => String(o.companyId) !== String(currentId));
            const myOrders = allOrders.filter(o => String(o.companyId) === String(currentId));
            let changed = false;
            
            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const orderData = payload.new as any;
              const orderCompanyId = orderData?.companyId || orderData?.company_id || orderData?.companyid;
              
              if (String(orderCompanyId) !== String(currentId)) return;

              const newOrder = mapOrderFromSupabase(payload.new);
              if (!newOrder) return;
              
              const idx = myOrders.findIndex(o => o.id === newOrder.id);
              if (idx > -1) {
                if (JSON.stringify(myOrders[idx]) !== JSON.stringify(newOrder)) {
                  myOrders[idx] = newOrder;
                  changed = true;
                }
              } else {
                myOrders.unshift(newOrder);
                changed = true;
              }
            } else if (payload.eventType === 'DELETE') {
              const deletedId = payload.old?.id;
              if (!deletedId) {
                console.warn('Order DELETE event received but old payload ID is missing:', payload);
                return;
              }
              
              const idx = myOrders.findIndex(o => String(o.id) === String(deletedId));
              if (idx > -1) {
                console.log(`Removing order ${deletedId} from local state (real-time DELETE)`);
                myOrders.splice(idx, 1);
                changed = true;
              } else {
                console.log(`Order ${deletedId} not found in local state for deletion`);
              }
            }
            
            if (changed) {
              const sorted = myOrders.sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                return dateB - dateA;
              });
              safeSetItem('atrios_store_orders', JSON.stringify([...otherOrders, ...sorted]));
              setOrders([...sorted]);
              console.log('Orders state updated from real-time event');
            }
          }
        )
        .subscribe((status) => {
          console.log(`Orders subscription status for ${currentUser.id}:`, status);
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            scheduleUserRealtimeReconnect();
          }
        });

      // Subscrição para novas mensagens do Master
      const msgChannel = supabase
        .channel(`user-messages-${currentUser.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'messages'
          },
          (payload) => {
            console.log('Message change detected:', payload.eventType, payload);
            
            const currentId = currentUserRef.current?.id;
            if (!currentId) return;

            const msgData = (payload.new || payload.old) as any;
            const msgCompanyId = msgData?.companyId || msgData?.company_id || msgData?.companyid;
            
            // Se for DELETE, tentamos encontrar nas mensagens locais se não tiver companyId no old
            if (payload.eventType !== 'DELETE' && String(msgCompanyId) !== String(currentId)) return;

            const allMsgs = getMessages();
            let changed = false;

            if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
              const newMessage = mapMessageFromSupabase(payload.new);
              if (!newMessage || !newMessage.id) return;
              
              const idx = allMsgs.findIndex(m => String(m.id) === String(newMessage.id));
              if (idx === -1) {
                allMsgs.push(newMessage);
                changed = true;
                
                if (newMessage.senderRole === 'master' && !newMessage.read && payload.eventType === 'INSERT') {
                  notifiedMsgIdsRef.current.add(String(newMessage.id));
                  setShowNewMessageAlert(true);
                  setTimeout(() => setShowNewMessageAlert(false), 8000);
                  void (async () => {
                    const activeLoc = localeRef.current || 'pt-PT';
                    const activeTitle = (translations[activeLoc]?.notifyNewMessageTitle || 'Nova Mensagem do Suporte') + ' 💬';
                    let alertBody = newMessage.content;
                    if (normalizeChatLang(activeLoc) !== 'pt') {
                      if (newMessage.translatedContent && newMessage.translatedContent !== newMessage.content) {
                        alertBody = newMessage.translatedContent;
                      } else {
                        alertBody = await translateChatMessageCached(newMessage.id, newMessage.content, activeLoc, 'auto').catch(() => newMessage.content);
                      }
                    }
                    triggerPushNotificationSubmit(activeTitle, alertBody, {
                      alreadyLocalized: true,
                      tag: `chat-msg-${newMessage.id}`
                    });
                  })();
                }
              } else {
                if (JSON.stringify(allMsgs[idx]) !== JSON.stringify(newMessage)) {
                  allMsgs[idx] = { ...allMsgs[idx], ...newMessage };
                  changed = true;
                }
              }
            } else if (payload.eventType === 'DELETE') {
              const deletedId = payload.old?.id;
              if (!deletedId) {
                console.warn('Message DELETE event received but old payload ID is missing:', payload);
                return;
              }
              
              const idx = allMsgs.findIndex(m => String(m.id) === String(deletedId));
              if (idx > -1) {
                console.log(`Removing message ${deletedId} from local state (real-time DELETE)`);
                allMsgs.splice(idx, 1);
                changed = true;
              } else {
                console.log(`Message ${deletedId} not found in local state for deletion`);
              }
            }

            if (changed) {
              safeSetItem('atrios_messages', JSON.stringify(allMsgs));
              const myMsgs = allMsgs.filter(m => String(m.companyId) === String(currentId));
              setMessages(myMsgs);
              
              const unread = myMsgs.filter(m => m.senderRole === 'master' && !m.read);
              setUnreadCount(unread.length);
              console.log('Messages state updated from real-time event');
            }
          }
        )
        .subscribe((status) => {
          console.log(`Messages subscription status for ${currentUser.id}:`, status);
          if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            scheduleUserRealtimeReconnect();
          }
        });


      // Fallback polling para dados básicos e mensagens de suporte em tempo real
      const fallback = setInterval(async () => {
        const currentId = currentUserRef.current?.id;
        if (!currentId) return;

        // 1. Polling de status e permissão da empresa em tempo real na cloud + servidor híbrido autoritativo
        try {
          const [{ data: cloudComp }, hybridStatusRes] = await Promise.all([
            safeFetch<any>(supabase.from('companies').select('*').eq('id', currentId).maybeSingle()),
            fetch(`/api/hybrid/company-status/${encodeURIComponent(currentId)}`, { cache: 'no-store' })
              .then(r => (r.ok ? r.json() : null))
              .catch(() => null)
          ]);
          const serverComp = hybridStatusRes?.found && hybridStatusRes?.company ? hybridStatusRes.company : null;
          const mergedSource = cloudComp || serverComp;
          if (mergedSource) {
            const mappedComp = mapCompanyFromSupabase(mergedSource);
            if (hybridStatusRes?.found && typeof hybridStatusRes.isBlocked === 'boolean') {
              mappedComp.isBlocked = hybridStatusRes.isBlocked;
            }
            const curr = currentUserRef.current;
            if (curr && mappedComp) {
              const prevCanEdit = Boolean(curr.canEditSensitiveData);
              const newCanEdit = Boolean(mappedComp.canEditSensitiveData);
              const prevBlocked = Boolean(curr.isBlocked);
              const newBlocked = Boolean(mappedComp.isBlocked);

              const wasTrialExpiredNow =
                curr.plan !== PlanType.FREE &&
                mappedComp.plan === PlanType.FREE &&
                Boolean(curr.subscriptionExpiresAt) &&
                new Date(curr.subscriptionExpiresAt!).getTime() <= Date.now();

              if (prevCanEdit !== newCanEdit && !wasTrialExpiredNow) {
                console.log(`[Realtime Lock/Unlock] Status alterado de ${prevCanEdit} para ${newCanEdit}`);
                const updatedUser: Company = {
                  ...curr,
                  ...mappedComp,
                  canEditSensitiveData: newCanEdit,
                  unlockRequested: false
                };
                setCurrentUser(updatedUser);
                currentUserRef.current = updatedUser;
                saveCompany(updatedUser);

                const locSys = getSystemStrings(localeRef.current);
                if (newCanEdit) {
                  setShowUnlockAlert(true);
                  setTimeout(() => setShowUnlockAlert(false), 8000);
                  triggerPushNotificationSubmit(
                    locSys.unlockGrantedTitle,
                    locSys.unlockGrantedBody,
                    { alreadyLocalized: true }
                  );
                } else {
                  setShowUnlockAlert(false);
                  triggerPushNotificationSubmit(
                    locSys.unlockRevokedTitle,
                    locSys.unlockRevokedBySupportBody,
                    { alreadyLocalized: true }
                  );
                }
              } else if (
                curr.plan !== mappedComp.plan ||
                curr.unlockRequested !== mappedComp.unlockRequested ||
                curr.subscriptionExpiresAt !== mappedComp.subscriptionExpiresAt ||
                prevBlocked !== newBlocked ||
                prevCanEdit !== newCanEdit
              ) {
                const updatedUser: Company = {
                  ...curr,
                  ...mappedComp
                };
                setCurrentUser(updatedUser);
                currentUserRef.current = updatedUser;
                saveCompany(updatedUser);
                if (prevBlocked && !newBlocked) {
                  // Conta foi reativada: forçar re-sincronização imediata da subscrição push
                  window.dispatchEvent(new Event('atrios_push_permission_updated'));
                }
                if (wasTrialExpiredNow) {
                  const notifyKey = `${curr.id}:${curr.subscriptionExpiresAt}`;
                  if (expiredNotifiedKeyRef.current !== notifyKey) {
                    expiredNotifiedKeyRef.current = notifyKey;
                    const locSys = getSystemStrings(localeRef.current);
                    const expTs = curr.subscriptionExpiresAt ? new Date(curr.subscriptionExpiresAt).getTime() : 0;
                    triggerPushNotificationSubmit(
                      locSys.trialExpiredTitle,
                      locSys.trialExpiredBody,
                      {
                        alreadyLocalized: true,
                        ...(expTs && !isNaN(expTs) ? { tag: `sub-expired-${curr.id}-${expTs}` } : {})
                      }
                    );
                    alert(locSys.trialExpiredAlert);
                  }
                }
              }
            }
          }
        } catch (compErr) {
          console.warn('Erro ao verificar status em tempo real da empresa:', compErr);
        }

        // 2. Polling de mensagens com o Supabase
        try {
          const { data: cloudMsgs } = await fetchResilient('messages', currentId, undefined, '*');
          if (cloudMsgs && Array.isArray(cloudMsgs)) {
            const mappedCloud = cloudMsgs.map(mapMessageFromSupabase);
            const localMsgs = getMessages();
            const otherMsgs = localMsgs.filter(m => String(m.companyId) !== String(currentId));
            const userLocalMsgs = localMsgs.filter(m => String(m.companyId) === String(currentId));

            let changed = false;
            const mergedUserMsgs = [...mappedCloud];

            userLocalMsgs.forEach(lm => {
              if (!mergedUserMsgs.some(mm => String(mm.id) === String(lm.id))) {
                mergedUserMsgs.push(lm);
                changed = true;
              }
            });

            if (!changed) {
              changed = mappedCloud.some((cm) => {
                const localMatch = userLocalMsgs.find(lm => String(lm.id) === String(cm.id));
                return !localMatch || localMatch.translatedContent !== cm.translatedContent || localMatch.read !== cm.read;
              });
            }

            if (mappedCloud.length !== userLocalMsgs.length || changed) {
              const newlyArrivedMasterMsgs = mappedCloud.filter((cm) => {
                const msgId = String(cm.id || '');
                if (!msgId || notifiedMsgIdsRef.current.has(msgId)) return false;
                if (userLocalMsgs.some(lm => String(lm.id) === msgId)) return false;
                if (cm.senderRole !== 'master' || cm.read) return false;
                const msgTs = cm.timestamp ? new Date(cm.timestamp).getTime() : 0;
                return !msgTs || (Date.now() - msgTs < 5 * 60 * 1000);
              });

              const updatedAll = [...otherMsgs, ...mergedUserMsgs];
              safeSetItem('atrios_messages', JSON.stringify(updatedAll));
              setMessages(mergedUserMsgs);
              const unread = mergedUserMsgs.filter(m => m.senderRole === 'master' && !m.read);
              setUnreadCount(unread.length);

              if (newlyArrivedMasterMsgs.length > 0) {
                setShowNewMessageAlert(true);
                setTimeout(() => setShowNewMessageAlert(false), 8000);
                newlyArrivedMasterMsgs.forEach((cm) => {
                  notifiedMsgIdsRef.current.add(String(cm.id));
                  void (async () => {
                    const activeLoc = localeRef.current || 'pt-PT';
                    const activeTitle = (translations[activeLoc]?.notifyNewMessageTitle || 'Nova Mensagem do Suporte') + ' 💬';
                    let alertBody = cm.content;
                    if (normalizeChatLang(activeLoc) !== 'pt') {
                      if (cm.translatedContent && cm.translatedContent !== cm.content) {
                        alertBody = cm.translatedContent;
                      } else {
                        alertBody = await translateChatMessageCached(cm.id, cm.content, activeLoc, 'auto').catch(() => cm.content);
                      }
                    }
                    triggerPushNotificationSubmit(activeTitle, alertBody, {
                      alreadyLocalized: true,
                      tag: `chat-msg-${cm.id}`
                    });
                  })();
                });
              }
            }
          }
        } catch (e) {
          console.warn('Erro no polling de mensagens:', e);
        }
      }, 2000);

      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'atrios_messages' && currentUserRef.current?.id) {
          const myMsgs = getMessages(currentUserRef.current.id);
          setMessages(myMsgs);
          const unread = myMsgs.filter(m => m.senderRole === 'master' && !m.read);
          setUnreadCount(unread.length);
        }
      };
      const handleChannelRecovery = () => {
        if (document.visibilityState && document.visibilityState !== 'visible') return;
        if (
          companyChannel.state !== 'joined' ||
          ordersChannel.state !== 'joined' ||
          msgChannel.state !== 'joined'
        ) {
          scheduleUserRealtimeReconnect();
        }
      };
      window.addEventListener('storage', handleStorageChange);
      window.addEventListener('online', handleChannelRecovery);
      document.addEventListener('visibilitychange', handleChannelRecovery);

      return () => {
        if (realtimeReconnectTimer) clearTimeout(realtimeReconnectTimer);
        supabase.removeChannel(productsChannel);
        supabase.removeChannel(companyChannel);
        clearInterval(budgetSyncInterval);
        supabase.removeChannel(ordersChannel);
        supabase.removeChannel(msgChannel);
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('online', handleChannelRecovery);
        document.removeEventListener('visibilitychange', handleChannelRecovery);
        clearInterval(fallback);
      };
    }
  }, [view, currentUser?.id, userRealtimeNonce]);

  useEffect(() => {
    if (view === 'app' && !currentUser) {
      setView('landing');
      saveSession(null);
    }
  }, [view, currentUser]);

  useEffect(() => {
    if (currentUser) {
      currentUserRef.current = currentUser;
      setBudgets(getStoredBudgets(currentUser.id));
      setSettingsLogo(currentUser.logo || undefined);
      setSettingsCompanyName(currentUser.name || '');
      setSettingsQrCode(currentUser.qrCode || undefined);
      setSettingsAddress(currentUser.address || '');
      setSettingsNif(currentUser.nif || '');
      setSettingsPhone(currentUser.phone || '');
      setSettingsWebsite(currentUser.website || '');
      setSettingsPdfTemplate(currentUser.pdfTemplate || 'default' as PdfTemplate);
      
      const checkMessages = () => {
        const msgs = getMessages(currentUser.id);
        setMessages(msgs);
        const unread = msgs.filter(m => m.senderRole === 'master' && !m.read);
        setUnreadCount(unread.length);
      };

      checkMessages();
    }
  }, [currentUser?.id]);

  useEffect(() => {
    const isExplicitChange = pendingExplicitLocaleSyncRef.current;
    pendingExplicitLocaleSyncRef.current = false;

    if (view === 'master') {
      void syncPushLocale(masterLocale, {
        fcmToken,
        companyId: 'master',
        role: 'master',
        email: currentUser?.email || getActiveMasterEmail(),
        phone: '',
        explicitLocaleChange: isExplicitChange
      });
      return;
    }

    const manualSelected = (() => {
      try { return localStorage.getItem('atrios_locale_manual') === 'true'; } catch { return false; }
    })();

    if (
      !hasManualLocaleRef.current &&
      (!manualSelected || locale.toLowerCase().startsWith('pt')) &&
      currentUser?.lastLocale &&
      translations[currentUser.lastLocale as Locale] &&
      locale.toLowerCase().startsWith('pt') &&
      !currentUser.lastLocale.toLowerCase().startsWith('pt')
    ) {
      const accountLocale = currentUser.lastLocale as Locale;
      localeRef.current = accountLocale;
      try {
        localStorage.setItem('atrios_locale', accountLocale);
        window.dispatchEvent(new CustomEvent('atrios_locale_changed', { detail: { locale: accountLocale } }));
      } catch {}
      void persistSwDeviceLocale(accountLocale, { force: true });
      setLocale(accountLocale);
      return;
    }

    try {
      localStorage.setItem('atrios_locale', locale);
      window.dispatchEvent(new CustomEvent('atrios_locale_changed', { detail: { locale } }));
    } catch {}

    if (currentUser && !isHydrating && currentUser.lastLocale !== locale && (isExplicitChange || !locale.toLowerCase().startsWith('pt') || !currentUser.lastLocale)) {
      const updated = { ...currentUser, lastLocale: locale };
      saveCompany(updated);
      setCurrentUser(updated);
      currentUserRef.current = updated;
    }

    void syncPushLocale(locale, {
      fcmToken,
      companyId: currentUser?.id,
      role: currentUser?.role,
      email: currentUser?.email,
      phone: currentUser?.phone || currentUser?.contactPhone,
      explicitLocaleChange: isExplicitChange
    });
  }, [locale, masterLocale, currentUser?.id, view, fcmToken]);

  useEffect(() => {
    if (currentUser && view === 'app' && !showWelcome) {
      const justPurchased = sessionStorage.getItem('just_purchased');
      
      const bannerTimer = setTimeout(() => {
        const allNotifications = getGlobalNotifications();
        const activeBanners = allNotifications.filter(n => n.active);
        const userPlan = currentUser.plan;
        const isPremium = userPlan === PlanType.PREMIUM_MONTHLY || userPlan === PlanType.PREMIUM_ANNUAL || userPlan === PlanType.PREMIUM;
        
        const matchingBanner = [...activeBanners].reverse().find(n => {
          // Priority for purchase success banners
          if (justPurchased === PlanType.PREMIUM_MONTHLY && n.targetAudience === 'monthly_purchase') return true;
          if (justPurchased === PlanType.PREMIUM_ANNUAL && n.targetAudience === 'annual_purchase') return true;
          
          // Regular banners (only if not just purchased or if no purchase banner found)
          if (!justPurchased) {
            if (n.targetAudience === 'all') return true;
            if (n.targetAudience === 'free' && userPlan === PlanType.FREE) return true;
            if (n.targetAudience === 'premium_monthly' && (userPlan === PlanType.PREMIUM_MONTHLY || userPlan === PlanType.PREMIUM)) return true;
            if (n.targetAudience === 'premium_annual' && userPlan === PlanType.PREMIUM_ANNUAL) return true;
            if (n.targetAudience === 'all_premium' && isPremium) return true;
          }
          return false;
        });

        if (matchingBanner) {
          setActiveNotification(matchingBanner);
          setShowNotificationModal(true);
          if (justPurchased) sessionStorage.removeItem('just_purchased');
        }
      }, justPurchased ? 1000 : 25000);
      return () => clearTimeout(bannerTimer);
    }
  }, [view, showWelcome, currentUser?.id, currentUser?.plan]);

  useEffect(() => {
    saveSession(currentUser?.id || null, view, activeTab, currencyCode);
  }, [currentUser?.id, view, activeTab, currencyCode]);



  useEffect(() => {
    const initData = async () => {
      if (currentUser?.id) {
        setIsHydrating(true);
        console.log("Iniciando hidratação de dados para:", currentUser.id);
        try {
          // Hydrate data from cloud
          await hydrateLocalData(currentUser.id);
          
          // Update budgets state after hydration
          const currentBudgets = getStoredBudgets(currentUser.id);
          setBudgets(currentBudgets);
          
          const currentOrders = getStoredStoreOrders(currentUser.id);
          setOrders(currentOrders);
          
          const currentMessages = getMessages(currentUser.id);
          setMessages(currentMessages);
          
          console.log(`Hidratação concluída. ${currentBudgets.length} orçamentos, ${currentOrders.length} pedidos e ${currentMessages.length} mensagens carregados.`);
          
          const all = getStoredCompanies();
          let updated = all.find(c => String(c.id) === String(currentUser.id));
          try {
            const stRes = await fetch(`/api/hybrid/company-status/${encodeURIComponent(currentUser.id)}`, { cache: 'no-store' });
            if (stRes.ok) {
              const stJson = await stRes.json();
              if (stJson?.found && updated && typeof stJson.isBlocked === 'boolean') {
                updated = { ...updated, isBlocked: stJson.isBlocked };
                saveCompany(updated);
              }
            }
          } catch {}
          if (updated) {
            const wasBlocked = Boolean(currentUser.isBlocked);
            setCurrentUser(updated);
            currentUserRef.current = updated;
            if (wasBlocked && !updated.isBlocked) {
              window.dispatchEvent(new Event('atrios_push_permission_updated'));
            }
            const manualSelected = (() => {
              try { return localStorage.getItem('atrios_locale_manual') === 'true'; } catch { return false; }
            })();
            if (
              !hasManualLocaleRef.current &&
              (!manualSelected || localeRef.current.toLowerCase().startsWith('pt')) &&
              updated.lastLocale &&
              translations[updated.lastLocale as Locale] &&
              localeRef.current.toLowerCase().startsWith('pt') &&
              !updated.lastLocale.toLowerCase().startsWith('pt')
            ) {
              const accountLocale = updated.lastLocale as Locale;
              pendingExplicitLocaleSyncRef.current = true;
              localeRef.current = accountLocale;
              try {
                localStorage.setItem('atrios_locale', accountLocale);
                window.dispatchEvent(new CustomEvent('atrios_locale_changed', { detail: { locale: accountLocale } }));
              } catch {}
              void persistSwDeviceLocale(accountLocale, { force: true });
              setLocale(accountLocale);
            }
          } else {
            console.warn("Conta não encontrada no Supabase após hidratação. Fazendo logout.");
            forceLogout();
          }
        } catch (error) {
          console.warn("Erro durante a hidratação inicial:", error);
          // Fallback to local data
          const localBudgets = getStoredBudgets(currentUser.id);
          setBudgets(localBudgets);
        } finally {
          setIsHydrating(false);
        }
      }
    };
    initData();
  }, [currentUser?.id]);

  const isSettingsLocked = useMemo(() => {
    if (!currentUser) return false;
    return currentUser.canEditSensitiveData !== true;
  }, [currentUser]);

  const isPremium = useMemo(() => {
    if (!currentUser) return false;
    return currentUser.plan !== PlanType.FREE;
  }, [currentUser]);

  const canCreateBudget = useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.plan !== PlanType.FREE) return true;
    return budgets.length < FREE_BUDGET_LIMIT;
  }, [currentUser, budgets]);

  const budgetListTranslatableTexts = useMemo(
    () => budgets.flatMap((b) => [b.clientName, b.contactName]),
    [budgets]
  );
  const translateBudgetListText = useTranslatedTexts(
    budgetListTranslatableTexts,
    locale,
    activeTab === 'budgets'
  );
  const budgetListExtraStrings = useMemo(() => getBudgetListExtraStrings(locale), [locale]);

  const filteredBudgets = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return budgets.filter(budget => {
      const matchesFilter = budgetFilter === 'all' || budget.status === budgetFilter;
      const matchesSearch = 
        budget.clientName.toLowerCase().includes(term) || 
        translateBudgetListText(budget.clientName).toLowerCase().includes(term) ||
        budget.id.toLowerCase().includes(term) ||
        budget.contactName.toLowerCase().includes(term) ||
        translateBudgetListText(budget.contactName).toLowerCase().includes(term) ||
        budget.contactPhone.toLowerCase().includes(term) ||
        budget.clientNif.toLowerCase().includes(term) ||
        budget.workLocation.toLowerCase().includes(term) ||
        budget.workNumber.toLowerCase().includes(term) ||
        budget.workPostalCode.toLowerCase().includes(term) ||
        (budget.observations || '').toLowerCase().includes(term) ||
        (budget.paymentMethod || '').toLowerCase().includes(term) ||
        budget.totalAmount.toString().includes(term) ||
        budget.items.some(item => item.description.toLowerCase().includes(term) || item.total.toString().includes(term)) ||
        budget.expenses.some(exp => exp.description.toLowerCase().includes(term) || exp.amount.toString().includes(term)) ||
        (budget.payments || []).some(pay => pay.amount.toString().includes(term) || pay.notes?.toLowerCase().includes(term));
      return matchesFilter && matchesSearch;
    });
  }, [budgets, budgetFilter, searchTerm, translateBudgetListText]);

  const getTranslatedPlan = (plan: PlanType) => {
    switch (plan) {
      case PlanType.FREE: return t.planFree;
      case PlanType.PREMIUM_MONTHLY: return t.planMonthly;
      case PlanType.PREMIUM_ANNUAL: return t.planAnnual;
      case PlanType.PREMIUM: return t.planMonthly;
      default: return plan;
    }
  };

  const getTranslatedStatus = (status: BudgetStatus) => {
    switch (status) {
      case BudgetStatus.PENDING: return t.statusPending;
      case BudgetStatus.APPROVED: return t.statusApproved;
      case BudgetStatus.REJECTED: return t.statusRejected;
      case BudgetStatus.COMPLETED: return t.statusApproved;
      default: return status;
    }
  };

  const handleRequestUnlock = async () => {
    if (!currentUser) return;
    const updated: Company = {
      ...currentUser,
      unlockRequested: true
    };

    // 1. Disparar notificação push ao Master IMEDIATAMENTE (sem qualquer bloqueio ou await)
    fetch('/api/push/notify-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'unlock_request',
        details: {
          companyName: currentUser.name || currentUser.companyName || currentUser.email || 'Empresa',
          companyId: currentUser.id,
          email: currentUser.email
        }
      })
    }).catch(pushErr => console.warn("Erro ao enviar push notification de desbloqueio ao master:", pushErr));

    // Disparar balão informativo in-app
    triggerPushNotificationSubmit(
      sys.unlockRequestSentTitle,
      sys.unlockRequestSentBody,
      { alreadyLocalized: true }
    );

    // 2. Atualizar estado e dar feedback visual instantâneo
    setCurrentUser(updated);
    currentUserRef.current = updated;
    alert(t.unlockRequestSent);

    // 3. Persistir na cloud/Supabase em segundo plano
    saveCompany(updated).catch(() => {});
    supabase
      .from('companies')
      .update({ unlock_requested: true, unlockrequested: true })
      .or(`id.eq.${currentUser.id},email.eq.${currentUser.email}`)
      .then(() => {}, e => console.warn("Direct update for unlock_requested:", e));
  };

  const openPdfExportModal = (budget: Budget, docType: 'budget' | 'service_order' = 'budget') => {
    setPdfExportModalBudget({ budget, docType });
  };

  const exportToPDF = async (budget: Budget, targetLocale?: Locale, autoTranslate?: boolean) => {
    const company = currentUser;
    if (!company) return;

    if (company.plan === PlanType.FREE) {
      const count = getPdfDownloadCount(company.id);
      if (count >= FREE_PDF_LIMIT) {
        alert(t.pdfLimitReached || sys.pdfLimitReachedFallback);
        setActiveTab('plans');
        return;
      }
    }

    // Ensure company has a valid QR code pointing to Átrios Certificate
    let activeQrCode = company.qrCode;
    if (!activeQrCode || activeQrCode.length < 50) {
      activeQrCode = await generateCompanyQrCode(company.id, window.location.origin);
      if (activeQrCode) {
        company.qrCode = activeQrCode;
        setCurrentUser({ ...company, qrCode: activeQrCode });
        saveCompany({ ...company, qrCode: activeQrCode });
      }
    }

    await generateBudgetPDF(budget, {
      targetLocale: targetLocale || locale,
      currencyCode: currencyCode,
      company: company,
      activeQrCode: activeQrCode,
      autoTranslateContent: autoTranslate ?? !(targetLocale || locale).toLowerCase().startsWith('pt')
    });

    if (company.plan === PlanType.FREE) incrementPdfDownloadCount(company.id);
  };

  const exportServiceOrderToPDF = async (budget: Budget, targetLocale?: Locale, autoTranslate?: boolean) => {
    const company = currentUser;
    if (!company) return;

    if (company.plan === PlanType.FREE) {
      const count = getPdfDownloadCount(company.id);
      if (count >= FREE_PDF_LIMIT) {
        alert(t.pdfLimitReached || sys.pdfLimitReachedFallback);
        setActiveTab('plans');
        return;
      }
    }

    let activeQrCode = company.qrCode;
    if (!activeQrCode || activeQrCode.length < 50) {
      activeQrCode = await generateCompanyQrCode(company.id, window.location.origin);
      if (activeQrCode) {
        company.qrCode = activeQrCode;
        setCurrentUser({ ...company, qrCode: activeQrCode });
        saveCompany({ ...company, qrCode: activeQrCode });
      }
    }

    await generateServiceOrderPDF(budget, {
      targetLocale: targetLocale || locale,
      currencyCode: currencyCode,
      company: company,
      activeQrCode: activeQrCode,
      autoTranslateContent: autoTranslate ?? !(targetLocale || locale).toLowerCase().startsWith('pt')
    });

    if (company.plan === PlanType.FREE) incrementPdfDownloadCount(company.id);
  };

  const forceLogout = () => {
    saveSession(null);
    setView('landing');
    setCurrentUser(null);
    currentUserRef.current = null;
    setBudgets([]);
    setSearchTerm('');
    setShowLogoutConfirmModal(false);
  };

  const handleLogout = () => {
    setShowLogoutConfirmModal(true);
  };

  const completeMasterSignIn = (token: string, masterEmail: string) => {
    const normalizedEmail = masterEmail.toLowerCase().trim();
    setAuthSession({ token, role: 'master', email: normalizedEmail });
    try {
      localStorage.setItem('atrios_master_email', normalizedEmail);
      localStorage.setItem(
        'atrios_last_user_identity',
        JSON.stringify({
          id: 'master',
          email: normalizedEmail,
          plan: 'master',
          role: 'master',
          name: 'Master Admin'
        })
      );
    } catch {}
    setCurrentUser(null);
    currentUserRef.current = null;
    setBudgets([]);
    setShowWelcome(false);
    setPassword('');
    setMasterSetupConfirmPass('');
    saveSession(null, 'master', activeTab, currencyCode);
    setView('master');
  };

  const tryServerMasterAuth = async (cleanEmail: string, rawPassword: string) => {
    const isSetupMode = Boolean(masterAuthStatus?.needsSetup && masterSetupConfirmPass.trim());
    if (isSetupMode) {
      if (rawPassword.trim().length < 4) {
        return { handled: true, error: locale.startsWith('pt') ? 'A senha Master deve ter pelo menos 4 caracteres.' : 'Master password must be at least 4 characters.' };
      }
      if (rawPassword !== masterSetupConfirmPass) {
        return { handled: true, error: locale.startsWith('pt') ? 'As senhas informadas não coincidem.' : 'Passwords do not match.' };
      }
      const setupRes = await fetch('/api/auth/master-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: rawPassword })
      });
      const setupData = await setupRes.json().catch(() => ({}));
      if (setupRes.ok && setupData?.success && setupData?.token) {
        setMasterAuthStatus({ needsSetup: false, hasEnvPasscode: false });
        completeMasterSignIn(setupData.token, setupData.email || cleanEmail);
        return { handled: true, success: true };
      }
      return { handled: true, error: setupData?.error || (locale.startsWith('pt') ? 'Não foi possível definir a senha Master.' : 'Unable to configure Master password.') };
    }

    const loginRes = await fetch('/api/auth/master-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password: rawPassword })
    });
    const loginData = await loginRes.json().catch(() => ({}));
    if (loginRes.ok && loginData?.success && loginData?.token) {
      completeMasterSignIn(loginData.token, loginData.email || cleanEmail);
      return { handled: true, success: true };
    }
    if (loginRes.status === 409 && loginData?.needsSetup) {
      setMasterAuthStatus({ needsSetup: true, hasEnvPasscode: false });
      return {
        handled: true,
        needsSetup: true,
        error: locale.startsWith('pt')
          ? 'Primeiro acesso Master detetado. Confirme a senha no campo abaixo para ativar o Painel Master.'
          : 'First Master access detected. Please confirm your password below to activate the Master Panel.'
      };
    }
    return {
      handled: MASTER_EMAILS.includes(cleanEmail),
      status: loginRes.status,
      error: loginData?.error || t.invalidCredentials
    };
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isMasterAuthSubmitting) return;
    const cleanEmail = email.toLowerCase().trim();
    const cleanPass = password.trim();

    if (MASTER_EMAILS.includes(cleanEmail) || (masterAuthStatus?.needsSetup && masterSetupConfirmPass.trim())) {
      setIsMasterAuthSubmitting(true);
      try {
        const masterRes = await tryServerMasterAuth(cleanEmail, password);
        if (masterRes.success) return;
        if (masterRes.handled) {
          alert(masterRes.error || t.invalidCredentials);
          return;
        }
      } catch {
        alert(locale.startsWith('pt') ? 'Erro de ligação ao validar acesso Master.' : 'Network error verifying Master access.');
        return;
      } finally {
        setIsMasterAuthSubmitting(false);
      }
    }
    
    // 1. Verificar se a conta existe no armazenamento local previamente
    const localCompanies = getStoredCompanies();
    const localUser = localCompanies.find(c => c.email?.toLowerCase().trim() === cleanEmail);

    let companyData: any = null;
    let loginError: any = null;

    // 2. Tentar buscar no Supabase
    try {
      const fetchRes = await safeFetch<any>(supabase
        .from('companies')
        .select('*')
        .eq('email', cleanEmail)
        .eq('password', password)
        .single());
      companyData = fetchRes.data;
      loginError = fetchRes.error;
    } catch (err: any) {
      loginError = err;
    }

    // 3. Mecanismo de contingência híbrido (quando Supabase excede cota, dá erro 402/429 ou falha de rede)
    if (!companyData) {
      // 3.1 Se o usuário existe localmente no dispositivo, validar a senha local
      if (localUser) {
        const localPass = (localUser.password || '').trim();
        const passMatches = Boolean(localPass) && (localPass === cleanPass || localPass === password);
        if (passMatches) {
          console.log("[Auth Híbrido] Login autenticado com sucesso via armazenamento local seguro.");
          companyData = localUser;
        }
      }

      // 3.2 Se não encontrou no dispositivo, consultar a camada do servidor híbrido
      if (!companyData) {
        try {
          const hybridUser = await checkHybridAuth(cleanEmail, cleanPass);
          if (hybridUser) {
            console.log("[Auth Híbrido] Login autenticado com sucesso via servidor de contingência.");
            companyData = hybridUser;
            saveCompany(hybridUser);
          }
        } catch (e) {
          console.warn("[Auth Híbrido] Falha ao verificar no servidor:", e);
        }
      }

      // 3.3 Se o Supabase falhou apenas por comparação de espaço na senha, validar explicitamente com senha não vazia
      if (!companyData && !loginError?.isFetchError && loginError?.code !== '429' && loginError?.status !== 402) {
        try {
          const { data: userByEmail } = await safeFetch<any>(supabase
            .from('companies')
            .select('*')
            .eq('email', cleanEmail)
            .single());
          if (userByEmail && Boolean(userByEmail.password) && (userByEmail.password === password || userByEmail.password === cleanPass)) {
            companyData = userByEmail;
          }
        } catch (e) {}
      }
    }

    // 4. Caso seja um email Master adicional configurado via variável de ambiente MASTER_EMAIL no servidor
    if (!companyData) {
      try {
        const extraMasterRes = await tryServerMasterAuth(cleanEmail, password);
        if (extraMasterRes.success) return;
      } catch {}
      alert(t.invalidCredentials);
      return;
    }

    const nowIso = new Date().toISOString();
    const companyMapped = mapCompanyFromSupabase(companyData);
    const firstLoginAt = companyMapped.firstLoginAt || (companyData as any).first_login_at || (companyData as any).firstLoginAt || companyMapped.lastSeenAt || nowIso;
    let authoritativeBlocked = Boolean(companyMapped.isBlocked);

    try {
      const statusRes = await Promise.race([
        fetch(`/api/hybrid/company-status/${encodeURIComponent(companyMapped.id)}`, { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null),
        new Promise<null>(resolve => setTimeout(() => resolve(null), 2000))
      ]);
      if (statusRes?.found && typeof statusRes.isBlocked === 'boolean') {
        authoritativeBlocked = statusRes.isBlocked;
      }
    } catch {}

    const company: Company = {
      ...companyMapped,
      isBlocked: authoritativeBlocked,
      firstLoginAt,
      lastSeenAt: nowIso,
      last_seen_at: nowIso
    };
    (company as any).first_login_at = firstLoginAt;

    if (company.isBlocked) {
      alert(t.masterAccountBlocked);
      return;
    }

    if (!companyData.firstLoginAt && !(companyData as any).first_login_at) {
      safeFetch(supabase.from('companies').update({ firstLoginAt }).eq('id', company.id)).catch(() => {});
    }
    
    // Ping de login imediato (servidor + cloud app_settings + BroadcastChannel)
    fetch('/api/user/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyId: company.id, email: company.email }),
      keepalive: true
    }).catch(() => {});

    try {
      const safeId = String(company.id || company.email || '').trim().replace(/[^a-zA-Z0-9_@.-]/g, '_');
      if (safeId) {
        supabase
          .from('app_settings')
          .upsert({
            id: `presence_${safeId}`,
            config_data: JSON.stringify({
              companyId: String(company.id),
              email: company.email ? String(company.email).toLowerCase().trim() : undefined,
              lastSeenAt: nowIso
            }),
            updated_at: nowIso
          })
          .then(() => {}, () => {});
      }
    } catch {}

    try {
      if ('BroadcastChannel' in window) {
        const bc = new BroadcastChannel('atrios_presence_channel');
        bc.postMessage({ companyId: company.id, email: company.email, lastSeenAt: nowIso });
        bc.close();
      }
    } catch (e) {}

    await saveCompany(company); // Atualiza/Salva no local storage e no servidor híbrido com status desbloqueado atualizado
    if (!company.verified) {
      setView('verify');
      return;
    }
    
    // Hidratar dados ao logar com sucesso (preservando 100% dos dados locais caso a nuvem falhe)
    try {
      await hydrateLocalData(company.id);
    } catch (e) {
      console.warn("[Auth] Erro ao sincronizar nuvem, mantendo dados locais:", e);
    }
    
    // Atualizar orçamentos do estado após sincronização
    setBudgets(getStoredBudgets(company.id));
    
    if (!company.firstLoginAt) {
      company.firstLoginAt = new Date().toISOString();
      saveCompany(company);
    }
    if (
      !hasManualLocaleRef.current &&
      company.lastLocale &&
      translations[company.lastLocale as Locale]
    ) {
      const accountLocale = company.lastLocale as Locale;
      pendingExplicitLocaleSyncRef.current = true;
      localeRef.current = accountLocale;
      try {
        localStorage.setItem('atrios_locale', accountLocale);
        window.dispatchEvent(new CustomEvent('atrios_locale_changed', { detail: { locale: accountLocale } }));
      } catch {}
      void persistSwDeviceLocale(accountLocale, { force: true });
      setLocale(accountLocale);
    } else {
      const chosenLocale = localeRef.current || locale;
      pendingExplicitLocaleSyncRef.current = true;
      if (company.lastLocale !== chosenLocale) {
        company.lastLocale = chosenLocale;
        void saveCompany(company).catch(() => {});
      }
      void persistSwDeviceLocale(chosenLocale, { force: true });
    }

    setCurrentUser(company);
    currentUserRef.current = company;
    saveSession(company.id, 'app', activeTab, currencyCode);
    // Garantir re-vinculação imediata da subscrição WebPush ao dispositivo após login/desbloqueio
    setTimeout(() => {
      window.dispatchEvent(new Event('atrios_push_permission_updated'));
    }, 250);
    
    // Track login event
    if (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y') {
      ReactGA.event({
        category: 'User',
        action: 'Login',
        label: company.email
      });
    }

    setShowWelcome(true);
    setTimeout(() => {
      setShowWelcome(false);
      setView('app');
      try {
        const hasPerm = 'Notification' in window && Notification.permission === 'granted';
        const permitted = localStorage.getItem('atrios_push_prompt_permitted') === 'true' && hasPerm;
        if (!permitted) {
          sessionStorage.removeItem('atrios_push_prompt_dismissed_session');
          setShowNotificationPrompt(true);
        }
      } catch {}
    }, 3500);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const cleanEmail = email.toLowerCase().trim();

    if (MASTER_EMAILS.includes(cleanEmail)) {
      alert(
        locale.startsWith('pt')
          ? 'O acesso Master é gerido exclusivamente pelas definições de segurança do servidor (MASTER_PASSWORD).'
          : 'Master access is managed exclusively via server security settings (MASTER_PASSWORD).'
      );
      return;
    }
    
    try {
      // 1. Verificar se o e-mail existe na base de dados
      const { data: company, error } = await supabase
        .from('companies')
        .select('*')
        .eq('email', cleanEmail)
        .single();
        
      if (error || !company) {
        alert(sys.emailNotFound);
        return;
      }

      // 2. Criar uma mensagem de suporte automática para o Master Panel (no idioma do utilizador e PT para o Master)
      const resetRequestMsg = {
        id: Math.random().toString(36).substr(2, 9),
        companyId: company.id,
        content: sys.resetPasswordSystemChat(email),
        translatedContent: getSystemStrings('pt-PT').resetPasswordSystemChat(email),
        senderRole: 'user',
        read: false,
        timestamp: new Date().toISOString()
      };

      await saveMessage(resetRequestMsg as SupportMessage);

      // Disparar balão informativo in-app
      triggerPushNotificationSubmit(
        sys.passwordResetSentTitle,
        sys.passwordResetSentBody(email),
        { alreadyLocalized: true }
      );

      // Notificar o Master
      fetch('/api/push/notify-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'password_reset',
          details: {
            companyName: company.name,
            email: company.email,
            companyId: company.id
          }
        })
      }).catch(err => console.warn('Erro ao notificar master de reset de senha:', err));

      alert(t.resetLinkSent);
      setView('login');
    } catch (err) {
      console.error("Erro ao solicitar recuperação:", err);
      alert(t.errorResetPassword);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.toLowerCase().trim();
    const cleanCompanyName = companyName.trim();
    const cleanPassword = typeof password === 'string' ? password : '';
    if (!cleanEmail || !cleanCompanyName || !cleanPassword.trim()) {
      alert(t.enterData);
      return;
    }
    
    // 1. Checar primeiro no armazenamento local se já existe conta com este e-mail
    const localCompanies = getStoredCompanies();
    const existingLocal = localCompanies.find(c => c.email?.toLowerCase().trim() === cleanEmail);
    if (existingLocal) {
      alert(sys.emailAlreadyRegistered);
      setView('login');
      return;
    }

    // 2. Verificar no Supabase (se a nuvem estiver acessível com cota)
    try {
      const { data: existingEmail } = await safeFetch<any>(supabase.from('companies').select('id').eq('email', cleanEmail).single());
      if (existingEmail) {
        alert(sys.emailInUse);
        return;
      }

      const { data: existingName } = await safeFetch<any>(supabase.from('companies').select('id').eq('name', cleanCompanyName).single());
      if (existingName) {
        alert(sys.companyNameInUse);
        return;
      }
    } catch (e) {
      console.warn("[Signup] Checagem na nuvem ignorada (modo híbrido):", e);
    }

    const nowIso = new Date().toISOString();
    const newCompanyId = Math.random().toString(36).substr(2, 9).toUpperCase();
    const autoQrCode = await generateCompanyQrCode(newCompanyId, window.location.origin);
    const cleanRefCode = (referralCodeInput || '').trim().toUpperCase();

    const newCompany: Company = {
      id: newCompanyId,
      name: cleanCompanyName,
      email: cleanEmail,
      password,
      plan: PlanType.FREE,
      verified: true,
      createdAt: nowIso,
      firstLoginAt: nowIso,
      lastSeenAt: nowIso,
      last_seen_at: nowIso,
      lastLocale: locale,
      qrCode: autoQrCode || '',
      ...(referralValidation?.valid
        ? { referredByAffiliateId: referralValidation.affiliateId, referredByCode: referralValidation.code || cleanRefCode }
        : cleanRefCode
          ? { referredByCode: cleanRefCode }
          : {})
    };

    fetch('/api/user/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ companyId: newCompany.id, email: newCompany.email }),
      keepalive: true
    }).catch(() => {});

    try {
      const safeId = String(newCompany.id || newCompany.email || '').trim().replace(/[^a-zA-Z0-9_@.-]/g, '_');
      if (safeId) {
        supabase
          .from('app_settings')
          .upsert({
            id: `presence_${safeId}`,
            config_data: JSON.stringify({
              companyId: String(newCompany.id),
              email: newCompany.email ? String(newCompany.email).toLowerCase().trim() : undefined,
              lastSeenAt: nowIso
            }),
            updated_at: nowIso
          })
          .then(() => {}, () => {});
      }
    } catch {}

    try {
      if ('BroadcastChannel' in window) {
        const bc = new BroadcastChannel('atrios_presence_channel');
        bc.postMessage({ companyId: newCompany.id, email: newCompany.email, lastSeenAt: nowIso });
        bc.close();
      }
    } catch (e) {}

    const saveResult = await saveCompany(newCompany);
    if (!saveResult?.success) {
      try {
        await syncToCloud('companies', newCompany);
      } catch {}
    }

    if (cleanRefCode) {
      fetch('/api/affiliates/track-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referralCode: cleanRefCode,
          companyId: newCompany.id,
          companyName: cleanCompanyName,
          companyEmail: cleanEmail,
          plan: 'free'
        })
      }).catch(() => {});
      try { localStorage.removeItem('atrios_pending_affiliate_ref'); } catch {}
    }

    // Salva a sessão imediatamente
    saveSession(newCompany.id, 'app', activeTab, currencyCode);

    // Disparar balão informativo in-app
    triggerPushNotificationSubmit(
      sys.signupSuccessTitle,
      sys.signupSuccessBody(cleanCompanyName),
      { alreadyLocalized: true, targetLocale: locale }
    );

    // Notificar o Master por Push
    fetch('/api/push/notify-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'signup',
        details: { name: cleanCompanyName, email: cleanEmail, sourceLang: 'pt' }
      })
    }).catch(err => console.error('Error notifying master of signup:', err));
    
    // Track signup event
    if (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y') {
      ReactGA.event({
        category: 'User',
        action: 'Signup',
        label: newCompany.email
      });
    }

    pendingExplicitLocaleSyncRef.current = true;
    void persistSwDeviceLocale(locale, { force: true });
    void syncPushLocale(locale, {
      fcmToken,
      companyId: newCompany.id,
      role: 'user',
      email: newCompany.email,
      phone: newCompany.phone || '',
      explicitLocaleChange: true
    });

    setCurrentUser(newCompany);
    currentUserRef.current = newCompany;
    setShowWelcome(true);
    setTimeout(() => {
      setShowWelcome(false);
      setView('app');
      try {
        const hasPerm = 'Notification' in window && Notification.permission === 'granted';
        const permitted = localStorage.getItem('atrios_push_prompt_permitted') === 'true' && hasPerm;
        if (!permitted) {
          sessionStorage.removeItem('atrios_push_prompt_dismissed_session');
          setShowNotificationPrompt(true);
        }
      } catch {}
    }, 3500);
  };

  const handleVerify = async () => {
    const companies = getStoredCompanies();
    let company = companies.find(c => c.email === email);
    
    if (!company) {
       // Buscar se foi criado recentemente no signup mas não está no cache (improvável mas possível)
       const { data } = await supabase.from('companies').select('*').eq('email', email).single();
       if (data) company = mapCompanyFromSupabase(data);
    }

    if (company) {
      company.verified = true;
      company.firstLoginAt = new Date().toISOString();
      saveCompany(company);
      
      await hydrateLocalData(company.id);
      
      // Update budgets state after hydration
      setBudgets(getStoredBudgets(company.id));
      
      setCurrentUser(company);
      currentUserRef.current = company;
      setShowWelcome(true);
      setTimeout(() => {
        setShowWelcome(false);
        setView('app');
      }, 3500);
    }
  };

  const viewProof = (url: string) => {
    const win = window.open();
    if (win) {
      if (url.startsWith('data:application/pdf')) {
        win.document.write(`<iframe src="${url}" style="width:100%; height:100%; border:none;"></iframe>`);
      } else {
        win.document.write(`<img src="${url}" style="max-width:100%">`);
      }
    }
  };

  const downloadProof = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveBudget = (budget: Budget) => {
    if (!currentUser) {
      return;
    }

    // Check limit for new budgets
    const isNew = !budgets.find(b => b.id === budget.id);
    if (isNew && !canCreateBudget) {
      alert(t.budgetLimitReached);
      setActiveTab('plans');
      setIsEditingBudget(false);
      return;
    }

    try {
      saveBudget(budget);
      
      // Disparar balão informativo in-app
      if (isNew) {
        triggerPushNotificationSubmit(
          sys.budgetCreatedTitle,
          sys.budgetCreatedBody(budget.clientName || t.clientName, Number(budget.totalAmount || 0).toFixed(2)),
          { alreadyLocalized: true }
        );
        fetch('/api/push/notify-master', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'budget',
            details: {
              companyName: currentUser.name || currentUser.companyName || 'Empresa',
              clientName: budget.clientName || 'Cliente',
              total: Number(budget.totalAmount || 0).toFixed(2)
            }
          })
        }).catch(() => {});
      } else {
        triggerPushNotificationSubmit(
          sys.budgetUpdatedTitle,
          sys.budgetUpdatedBody(budget.clientName || t.clientName),
          { alreadyLocalized: true }
        );
      }

      // Notificar cliente associado ao orçamento caso tenha telefone de contacto
      if (budget.contactPhone) {
        fetch('/api/push/notify-client', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            clientPhone: budget.contactPhone,
            title: isNew ? 'Novo Orçamento Recebido! 📑' : 'Orçamento Atualizado! 📑',
            body: `A empresa ${currentUser.name || 'Átrios'} enviou um orçamento no valor de €${Number(budget.totalAmount || 0).toFixed(2)}.`,
            url: '/',
            sourceLang: 'pt'
          })
        }).catch(() => {});
      }
      
      // Track budget save event
      if (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y') {
        ReactGA.event({
          category: 'Budget',
          action: isNew ? 'Create' : 'Update',
          label: budget.clientName,
          value: Math.round(budget.totalAmount)
        });
      }

      setBudgets(getStoredBudgets(currentUser.id));
      setIsEditingBudget(false);
      setSelectedBudget(undefined);
    } catch (error: any) {
      console.error("Erro ao guardar orçamento:", error);
      alert(sys.errorSavingBudget(error?.message || ''));
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (!currentUser) return;
    
    if (!isPremium) {
      alert(t.deleteBudgetRestriction);
      setActiveTab('plans');
      return;
    }

    if (window.confirm(t.confirmDeleteBudget)) {
      const success = await removeBudget(id);
      if (success) {
        setBudgets(getStoredBudgets(currentUser.id));
        alert(t.deleteBudgetSuccess);
      } else {
        alert(sys.errorDeletingBudget);
      }
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get('session_id');
      if (sessionId && currentUser) {
        // Refresh user data to see the new plan
        await hydrateLocalData(currentUser.id);
        
        // Update budgets state after hydration
        setBudgets(getStoredBudgets(currentUser.id));
        
        const updatedCompanies = getStoredCompanies();
        const updatedUser = updatedCompanies.find(c => String(c.id) === String(currentUser.id));
        if (updatedUser) {
          setCurrentUser(updatedUser);
          currentUserRef.current = updatedUser;
          // Flag for purchase success banner
          sessionStorage.setItem('just_purchased', updatedUser.plan);
          alert(t.upgradeSuccess);
        }
        // Clean up URL
        window.history.replaceState({}, document.title, "/");
      }
    };
    checkSession();
  }, [currentUser]);

  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const handleUpgrade = async (plan: PlanType, finalPrice: number, coupon?: string) => {
    if (!currentUser) return;
    
    if (plan === PlanType.FREE) {
      const updated = { ...currentUser, plan: PlanType.FREE, subscriptionExpiresAt: undefined };
      saveCompany(updated);
      setCurrentUser(updated);
      currentUserRef.current = updated;
      setActiveTab('dashboard');
      return;
    }

    setIsProcessingPayment(true);
    try {
      console.log('Initiating checkout for plan:', plan);
      const planName = plan === PlanType.PREMIUM_ANNUAL ? 'Premium Anual' : 'Premium Mensal';

      // Notificar o Master INSTANTANEAMENTE por Push (zero latência)
      fetch('/api/push/notify-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'checkout_intent',
          details: {
            companyName: currentUser.name || currentUser.companyName || currentUser.email || 'Utilizador',
            email: currentUser.email,
            companyId: currentUser.id,
            planName: planName,
            planType: plan,
            finalPrice
          }
        })
      }).catch(e => console.warn('Erro ao notificar master de checkout intent:', e));

      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          companyId: currentUser.id,
          email: currentUser.email,
          planType: plan,
          couponCode: coupon,
          origin: window.location.origin,
        }),
      });

      const contentType = response.headers.get("content-type");
      const text = await response.text();
      
      if (!contentType || !contentType.includes("application/json")) {
        console.error("Non-JSON response received:", text);
        if (text.includes("<!DOCTYPE html>") || text.includes("<html")) {
          throw new Error("O servidor retornou HTML em vez de JSON. Isso geralmente acontece se o Render estiver configurado como 'Static Site' em vez de 'Web Service', ou se a rota da API não estiver sendo encontrada.");
        }
        throw new Error(`O servidor não retornou JSON. Status: ${response.status}. Conteúdo: ${text.substring(0, 100)}`);
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error("Failed to parse JSON:", text);
        throw new Error("Erro ao processar resposta do servidor (JSON inválido).");
      }
      
      if (!response.ok || data.error) {
        throw new Error(data.error || `Erro do servidor (${response.status})`);
      }

      if (data.url) {
        // Ensure session is saved with dashboard tab before redirecting
        setActiveTab('dashboard');
        // Immediate redirect to Stripe Checkout
        await new Promise(resolve => setTimeout(resolve, 500));
        window.location.href = data.url;
      } else {
        throw new Error("URL de checkout não recebida.");
      }
    } catch (err: any) {
      console.error('Stripe error:', err);
      alert(sys.errorProcessingPayment(err?.message || ''));
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleSaveSettings = () => {
    if (!currentUser) return;
    if (isSettingsLocked) { alert(t.settingsPassError); return; }
    setShowSettingsConfirmModal(true);
  };

  const handleChangePassword = async () => {
    if (!currentUser) return;
    if (!newPassword || !confirmPassword) {
      alert(t.enterData);
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(t.passwordsDontMatch);
      return;
    }
    
    const updated = { ...currentUser, password: newPassword };
    await saveCompany(updated);
    setCurrentUser(updated);
    currentUserRef.current = updated;
    setNewPassword('');
    setConfirmPassword('');
    alert(t.saveSuccess);
  };

  const confirmSensitiveSave = async () => {
    if (!currentUser) return;

    // Verificar se NIF já existe em outra empresa
    if (settingsNif) {
      const { data: existingNif } = await supabase
        .from('companies')
        .select('id')
        .eq('nif', settingsNif)
        .neq('id', currentUser.id)
        .single();
      
      if (existingNif) {
        alert(sys.nifInUse);
        return;
      }
    }

    // Verificar se Telefone já existe em outra empresa
    if (settingsPhone) {
      const { data: existingPhone } = await supabase
        .from('companies')
        .select('id')
        .eq('phone', settingsPhone)
        .neq('id', currentUser.id)
        .single();
      
      if (existingPhone) {
        alert(sys.phoneInUse);
        return;
      }
    }

    // Verificar se Nome da Empresa já existe em outra empresa
    if (settingsCompanyName && settingsCompanyName !== currentUser.name) {
      const { data: existingName } = await supabase
        .from('companies')
        .select('id')
        .eq('name', settingsCompanyName)
        .neq('id', currentUser.id)
        .single();
      
      if (existingName) {
        alert(sys.companyNameInUseOther);
        return;
      }
    }

    const updated: Company = {
      ...currentUser,
      name: settingsCompanyName,
      logo: settingsLogo,
      qrCode: settingsQrCode,
      address: settingsAddress,
      nif: settingsNif,
      phone: settingsPhone,
      website: settingsWebsite,
      pdfTemplate: settingsPdfTemplate,
      canEditSensitiveData: false,
      unlockRequested: false
    };

    // Atualiza o estado React e ref imediatamente
    setCurrentUser(updated);
    currentUserRef.current = updated;

    // Atualiza variáveis de estado de Definições explicitamente
    setSettingsCompanyName(updated.name || '');
    setSettingsLogo(updated.logo);
    setSettingsQrCode(updated.qrCode);
    setSettingsAddress(updated.address || '');
    setSettingsNif(updated.nif || '');
    setSettingsPhone(updated.phone || '');
    setSettingsWebsite(updated.website || '');
    setSettingsPdfTemplate(updated.pdfTemplate || 'default' as PdfTemplate);

    // Salva localmente e sincroniza com a nuvem
    await saveCompany(updated);
    
    // Atualiza diretamente no Supabase enviando payload seguro (evita quebrar por imagens gigantes ou colunas ausentes)
    try {
      const cloudPayload: any = {
        name: settingsCompanyName,
        fiscal_address: settingsAddress,
        address: settingsAddress,
        nif: settingsNif,
        phone: settingsPhone,
        website: settingsWebsite,
        pdf_template: settingsPdfTemplate,
        can_edit_sensitive_data: false,
        caneditsensitivedata: false,
        unlock_requested: false,
        unlockrequested: false
      };

      if (settingsLogo && settingsLogo.length < 500000) {
        cloudPayload.logo = settingsLogo;
      }
      if (settingsQrCode && settingsQrCode.length < 500000) {
        cloudPayload.qr_code = settingsQrCode;
        cloudPayload.qrcode = settingsQrCode;
      }

      if (currentUser.id) {
        await supabase.from('companies').update(cloudPayload).eq('id', currentUser.id);
      }
      if (currentUser.email) {
        await supabase.from('companies').update(cloudPayload).eq('email', currentUser.email.toLowerCase().trim());
      }
    } catch (e) {
      console.warn("Erro ao atualizar bloqueio diretamente no Supabase após salvar definições:", e);
    }

    try {
      const companyChannel = supabase.channel(`user-company-${currentUser.id}`);
      await companyChannel.send({
        type: 'broadcast',
        event: 'unlock-status-change',
        payload: {
          companyId: currentUser.id,
          canEditSensitiveData: false,
          unlockRequested: false
        }
      });
    } catch (e) {
      console.warn('Broadcast lock status error after save:', e);
    }

    setShowSettingsConfirmModal(false);
    setTimeout(() => alert(t.saveSuccess), 100);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    if (isSettingsLocked) return;
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 200000) { alert(t.imageTooLarge); return; }
      const reader = new FileReader();
      reader.onloadend = () => setter(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const Selectors = ({ dark = true }: { dark?: boolean }) => {
    return (
      <div className="flex items-center gap-1 sm:gap-2">
        <div className={`flex items-center gap-1 sm:gap-1.5 ${dark ? 'bg-slate-800 text-white border-slate-700' : 'bg-slate-100 text-slate-900 border-slate-200'} border rounded-xl px-2 sm:px-2.5 py-1 shadow-sm transition-all hover:border-amber-400`}>
          <Coins size={12} className={dark ? 'text-amber-400' : 'text-amber-600'} />
          <select 
            value={currencyCode} 
            onChange={(e) => setCurrencyCode(e.target.value as CurrencyCode)} 
            className={`bg-transparent text-[10px] sm:text-xs font-black ${dark ? 'text-white' : 'text-slate-900'} outline-none cursor-pointer tracking-wider`}
          >
            {Object.values(CURRENCIES).map(curr => (
              <option key={curr.code} value={curr.code} className="text-slate-900 font-bold">
                {curr.code} ({curr.symbol})
              </option>
            ))}
          </select>
        </div>
        <div className={`flex items-center gap-1 sm:gap-1.5 ${dark ? 'bg-slate-800 text-white border-slate-700' : 'bg-slate-100 text-slate-900 border-slate-200'} border rounded-xl px-2 sm:px-2.5 py-1 shadow-sm transition-all hover:border-amber-400`}>
          <Globe size={12} className={dark ? 'text-amber-400' : 'text-amber-600'} />
          <select 
            value={locale} 
            onChange={(e) => handleUserSelectLocale(e.target.value as Locale)} 
            className={`bg-transparent text-[10px] sm:text-xs font-black ${dark ? 'text-white' : 'text-slate-900'} outline-none cursor-pointer tracking-wider`}
          >
            {LOCALE_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value} className="text-slate-900 font-bold">
                {opt.flag} {opt.shortLabel}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  if (view === 'master' && getAuthToken() && getAuthRole() === 'master') {
    return (
      <>
        <InAppPushBalloonContainer locale={masterLocale} />
        <MasterPanel
          onLogout={() => {
            clearAuthSession();
            try {
              localStorage.removeItem('atrios_master_email');
              localStorage.removeItem('atrios_last_user_identity');
            } catch {}
            setCurrentUser(null);
            currentUserRef.current = null;
            saveSession(null);
            setView('landing');
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              void registerPushSubscription({
                companyId: 'guest',
                plan: 'free',
                role: 'guest',
                locale: localeRef.current || 'pt-PT',
                resetMaster: true
              }).catch(() => {});
            }
          }}
          locale={masterLocale}
          onLocaleChange={handleMasterSelectLocale}
        />
      </>
    );
  }

  return (
    <>
      <InAppPushBalloonContainer locale={locale} />

      {/* Notificação Push Prompt Global (Visível na Landing Page, Login, App, etc.) */}
      {showNotificationPrompt && (notificationPermission === 'default' || notificationPermission === 'denied' || (devicePushStatus !== null && !devicePushStatus.hasWebSubscription)) && (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:right-8 sm:bottom-8 sm:max-w-md z-[99999] bg-white text-slate-900 p-6 rounded-[2rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] border border-slate-100 animate-in slide-in-from-bottom-8 duration-500">
          <button 
            onClick={dismissPushPrompt} 
            className="absolute top-4 right-4 w-8 h-8 bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full flex items-center justify-center transition-all cursor-pointer"
          >
            <X size={14} />
          </button>
          <div className="flex gap-4 items-start">
            <div className={`w-12 h-12 rounded-[1rem] flex items-center justify-center shrink-0 shadow-lg ${
              notificationPermission === 'denied' 
                ? 'bg-amber-100 text-amber-600 shadow-amber-500/5' 
                : 'bg-amber-500 text-white shadow-amber-500/20'
            }`}>
              {notificationPermission === 'denied' ? (
                <Lock size={24} />
              ) : (
                <Bell className="animate-bounce" size={24} />
              )}
            </div>
            <div className="flex-1 min-w-0 pr-6 space-y-2">
              <h4 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {notificationPermission === 'denied'
                  ? dpt.promptDeniedTitle
                  : (isIosNonStandaloneBrowser ? dpt.iosPromptTitle : dpt.promptTitle)}
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                {notificationPermission === 'denied'
                  ? dpt.promptDeniedDesc
                  : (isIosNonStandaloneBrowser
                    ? dpt.iosPromptDesc
                    : dpt.promptDesc)}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4">
                {notificationPermission !== 'denied' ? (
                  <button 
                    onClick={handleRequestPushPermission} 
                    disabled={isSyncingDevicePush}
                    className="px-5 py-3 bg-slate-900 text-white hover:bg-slate-800 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-xl active:scale-95 cursor-pointer disabled:opacity-60"
                  >
                    {isSyncingDevicePush ? dpt.activatingBtn : (isIosNonStandaloneBrowser ? dpt.iosHowToInstallBtn : dpt.promptAllowBtn)}
                  </button>
                ) : (
                  <button 
                    onClick={() => {
                      setShowUnblockGuideModal(true);
                    }} 
                    className="px-5 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-xl active:scale-95 cursor-pointer"
                  >
                    {dpt.howToEnableBtn}
                  </button>
                )}
                <button 
                  onClick={dismissPushPrompt} 
                  className="text-slate-400 hover:text-slate-600 text-[10px] sm:text-xs font-black uppercase tracking-widest transition-colors cursor-pointer"
                >
                  {dpt.promptLaterBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Guia de Desbloqueio Global */}
      {showUnblockGuideModal && (
        <div className="fixed inset-0 z-[100005] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="relative bg-white rounded-[2rem] w-full max-w-2xl border border-slate-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[85vh] animate-in zoom-in-95 duration-300">
            {/* Botão de Fechar */}
            <button 
              onClick={() => setShowUnblockGuideModal(false)} 
              className="absolute top-6 right-6 p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 rounded-full transition-all z-10 cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Cabeçalho */}
            <div className="p-6 pb-4 sm:p-8 sm:pb-4 border-b border-slate-100 shrink-0 text-left">
              <div className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-[1rem] bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                  <Lock size={24} />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {dpt.unblockTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed mt-1">
                    {dpt.unblockSubtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Seletor de Abas */}
            <div className="px-6 py-2 sm:px-8 border-b border-slate-50 overflow-x-auto flex gap-2 scrollbar-none shrink-0 bg-slate-50/50">
              <button 
                onClick={() => setUnblockTab('chrome')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  unblockTab === 'chrome' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Google Chrome
              </button>
              <button 
                onClick={() => setUnblockTab('edge')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  unblockTab === 'edge' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Microsoft Edge
              </button>
              <button 
                onClick={() => setUnblockTab('firefox')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  unblockTab === 'firefox' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Mozilla Firefox
              </button>
              <button 
                onClick={() => setUnblockTab('safari')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  unblockTab === 'safari' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Safari (Mac)
              </button>
              <button 
                onClick={() => setUnblockTab('android')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  unblockTab === 'android' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {dpt.androidTab}
              </button>
            </div>

            {/* Conteúdo das Instruções */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-left">
              {unblockTab === 'chrome' && (
                <div className="space-y-6">
                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-3">
                    <h4 className="text-sm font-black text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 size={16} /> {dpt.method1Easy}
                    </h4>
                    <ol className="text-xs sm:text-sm text-emerald-950 font-medium space-y-2 list-decimal pl-5">
                      {dpt.chromeSteps1.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl space-y-3">
                    <h4 className="text-sm font-black text-blue-800 flex items-center gap-2">
                      <CheckCircle2 size={16} /> {dpt.method2Direct}
                    </h4>
                    <p className="text-xs sm:text-sm text-blue-950 font-medium">
                      {dpt.copyUrlDescChrome}
                    </p>
                    <div className="flex items-center gap-2 bg-white border border-blue-100 p-2 rounded-xl">
                      <code className="text-xs sm:text-sm font-mono text-blue-600 flex-1 select-all">
                        chrome://settings/content/notifications
                      </code>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText('chrome://settings/content/notifications');
                          setCopiedUrl('chrome');
                          setTimeout(() => setCopiedUrl(null), 2000);
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shrink-0 cursor-pointer"
                      >
                        {copiedUrl === 'chrome' ? dpt.copiedBtn : dpt.copyBtn}
                      </button>
                    </div>
                    <ol className="text-xs sm:text-sm text-blue-950 font-medium space-y-1 list-decimal pl-5 mt-2">
                      {dpt.chromeSteps2.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}

              {unblockTab === 'edge' && (
                <div className="space-y-6">
                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-3">
                    <h4 className="text-sm font-black text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 size={16} /> {dpt.stepByStep}
                    </h4>
                    <ol className="text-xs sm:text-sm text-emerald-950 font-medium space-y-2 list-decimal pl-5">
                      {dpt.edgeSteps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl space-y-3">
                    <h4 className="text-sm font-black text-blue-800 flex items-center gap-2">
                      <CheckCircle2 size={16} /> {dpt.directLink}
                    </h4>
                    <p className="text-xs sm:text-sm text-blue-950 font-medium">
                      {dpt.copyUrlDescEdge}
                    </p>
                    <div className="flex items-center gap-2 bg-white border border-blue-100 p-2 rounded-xl">
                      <code className="text-xs sm:text-sm font-mono text-blue-600 flex-1 select-all">
                        edge://settings/content/notifications
                      </code>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText('edge://settings/content/notifications');
                          setCopiedUrl('edge');
                          setTimeout(() => setCopiedUrl(null), 2000);
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shrink-0 cursor-pointer"
                      >
                        {copiedUrl === 'edge' ? dpt.copiedBtn : dpt.copyBtn}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {unblockTab === 'firefox' && (
                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-3">
                  <h4 className="text-sm font-black text-amber-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {dpt.firefoxTitle}
                  </h4>
                  <ol className="text-xs sm:text-sm text-amber-950 font-medium space-y-2 list-decimal pl-5">
                    {dpt.firefoxSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {unblockTab === 'safari' && (
                <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-2xl space-y-3">
                  <h4 className="text-sm font-black text-purple-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {dpt.safariTitle}
                  </h4>
                  <ol className="text-xs sm:text-sm text-purple-950 font-medium space-y-2 list-decimal pl-5">
                    {dpt.safariSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {unblockTab === 'android' && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                    <CheckCircle2 size={16} /> {dpt.androidTitle}
                  </h4>
                  <ol className="text-xs sm:text-sm text-slate-900 font-medium space-y-2 list-decimal pl-5">
                    {dpt.androidSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Alerta importante */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
                <h5 className="text-xs sm:text-sm font-black text-amber-800 flex items-center gap-2 uppercase tracking-wide">
                  {dpt.importantTitle}
                </h5>
                <ul className="text-xs text-amber-950 font-semibold space-y-1 list-disc pl-5">
                  {dpt.importantLines.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Rodapé */}
            <div className="p-4 sm:p-6 border-t border-slate-100 shrink-0 bg-slate-50 flex justify-end gap-3">
              <button 
                onClick={() => {
                  setShowUnblockGuideModal(false);
                  window.location.reload();
                }}
                className="px-5 py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw size={14} /> {dpt.refreshPageBtn}
              </button>
              <button 
                onClick={() => setShowUnblockGuideModal(false)}
                className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer"
              >
                {dpt.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`flex ${(view === 'landing' || view === 'client-portal' || view === 'worker-portal' || view === 'affiliate' || view === 'login' || view === 'signup' || view === 'forgot-password') ? 'min-h-screen overflow-y-auto items-start' : 'h-screen overflow-hidden items-center'} bg-slate-50 relative w-full max-w-full overflow-x-hidden justify-center`}>
      {showCertificateModal && (
        <CertificateModal 
          company={certificateCompany || currentUser} 
          onClose={() => setShowCertificateModal(false)}
          isStandalone={isStandaloneCertificate}
          locale={locale}
          onLocaleChange={handleUserSelectLocale}
        />
      )}

      {showWelcome && currentUser && <WelcomeScreen company={currentUser} locale={locale} />}
      
      {showUnlockAlert && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[10000] bg-emerald-600 text-white px-8 py-5 rounded-[2rem] shadow-2xl flex items-center gap-4 animate-in slide-in-from-top duration-700 border border-emerald-400">
           <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse"><ShieldCheck size={28} /></div>
           <div><p className="font-black text-sm uppercase tracking-widest">{t.notifyUnlockTitle}</p><p className="text-xs font-bold text-white/80">{t.notifyUnlockDesc}</p></div>
           <button onClick={() => setShowUnlockAlert(false)} className="ml-4 p-2 hover:bg-white/10 rounded-full"><X size={20} /></button>
        </div>
      )}

      {showExpiryAlert && !expiryAlertDismissed && daysRemaining !== null && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[10000] bg-amber-600 text-white px-8 py-5 rounded-[2rem] shadow-2xl flex items-center gap-4 animate-in slide-in-from-top duration-700 border border-amber-400">
           <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center animate-pulse"><Clock size={28} /></div>
           <div>
             <p className="font-black text-sm uppercase tracking-widest">{sys.attentionHeader}</p>
             <p className="text-xs font-bold text-white/80">
               {t.subscriptionExpiryAlert.replace('{{days}}', daysRemaining.toString())}
             </p>
           </div>
           <button onClick={handleDismissExpiryAlert} className="ml-4 p-2 hover:bg-white/10 rounded-full" title={sys.closeNoticeTitle}><X size={20} /></button>
        </div>
      )}

      {showNewMessageAlert && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[9998] bg-slate-900 text-white px-8 py-5 rounded-[2rem] shadow-2xl flex items-center gap-4 animate-in slide-in-from-top duration-500 border border-white/10">
          <div className="w-12 h-12 bg-amber-500 text-slate-900 rounded-full flex items-center justify-center animate-bounce shadow-lg"><MessageSquare size={24} /></div>
          <div><p className="font-black text-sm uppercase tracking-widest">{t.notifyNewMessageTitle}</p><p className="text-xs font-bold text-white/60">{t.notifyNewMessageDesc}</p></div>
          <button onClick={() => { setShowNewMessageAlert(false); setShowSupportChat(true); }} className="px-6 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all">{t.viewProof}</button>
          <button onClick={() => setShowNewMessageAlert(false)} className="p-1 hover:bg-white/10 rounded-full"><X size={16} /></button>
        </div>
      )}

      {showNotificationModal && activeNotification && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-6 animate-in fade-in duration-700">
          <div className="relative max-w-4xl w-full bg-white rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
            <button onClick={() => setShowNotificationModal(false)} className="absolute top-6 right-6 z-10 p-3 bg-black/50 text-white rounded-full hover:bg-black transition-all"><X size={24} /></button>
            <div className="aspect-video w-full bg-slate-100 flex items-center justify-center"><img src={activeNotification.imageUrl} alt="Notification" className="w-full h-full object-contain" /></div>
            <div className="p-8 text-center bg-white"><button onClick={() => setShowNotificationModal(false)} className="px-12 py-4 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl">{t.understood}</button></div>
          </div>
        </div>
      )}

      {showSettingsConfirmModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-lg w-full shadow-2xl space-y-8 text-center">
            <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto"><CheckCircle2 size={40} /></div>
            <div className="space-y-4"><h3 className="text-2xl font-black text-slate-900">{t.settingsConfirmTitle}</h3><p className="text-slate-500 font-medium leading-relaxed">{t.settingsConfirmDesc}</p></div>
            <div className="flex flex-col gap-3"><button onClick={confirmSensitiveSave} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-slate-800 transition-all">{t.settingsConfirmBtn}</button><button onClick={() => setShowSettingsConfirmModal(false)} className="w-full py-4 border-2 border-slate-100 rounded-2xl font-black uppercase tracking-widest text-xs text-slate-400">{t.cancel}</button></div>
          </div>
        </div>
      )}

      {showLegalModal && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-6 animate-in fade-in duration-500">
          <div className="relative max-w-3xl w-full bg-white rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
                {showLegalModal === 'terms' ? t.termsTitle : t.privacyTitle}
              </h3>
              <button onClick={() => setShowLegalModal(null)} className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-900">
                <X size={24} />
              </button>
            </div>
            <div className="p-10 overflow-y-auto no-scrollbar flex-1">
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                  {showLegalModal === 'terms' ? t.termsContent : t.privacyContent}
                </p>
              </div>
            </div>
            <div className="p-8 border-t border-slate-100 text-center shrink-0">
              <button onClick={() => setShowLegalModal(null)} className="px-12 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl">
                {t.understood}
              </button>
            </div>
          </div>
        </div>
      )}

      <InstallPWA view={view} locale={locale} />

      {showFullscreenIntro && view === 'landing' && (
        <FullscreenIntroBanner
          locale={locale}
          onFinish={() => setShowFullscreenIntro(false)}
        />
      )}

      {view === 'client-live-chat' ? (
        <ClientLiveChat
          roomId={liveChatRoomId || (currentUser?.id ? `SAL_${currentUser.id.replace(/[^a-zA-Z0-9]/g, '').substring(0, 8).toUpperCase()}` : 'SALA_ATRIOS')}
          companyId={liveChatCompanyId || currentUser?.id}
          companyName={
            liveChatCompanyName ||
            (liveChatCompanyId ? getStoredCompanies().find(c => c.id === liveChatCompanyId)?.name : null) ||
            currentUser?.name ||
            'Átrios Construtora'
          }
          companyPhone={
            (liveChatCompanyId ? getStoredCompanies().find(c => c.id === liveChatCompanyId)?.phone : null) ||
            currentUser?.phone
          }
          onClose={() => {
            if (typeof window !== 'undefined') {
              const url = new URL(window.location.href);
              url.search = '';
              url.hash = '';
              window.history.replaceState({}, document.title, url.pathname);
            }
            setView(currentUser ? 'app' : 'landing');
          }}
        />
      ) : view === 'worker-portal' ? (
        <WorkerPortal
          initialLocale={locale}
          onBackToHome={() => {
            if (typeof window !== 'undefined') {
              const url = new URL(window.location.href);
              url.search = '';
              window.history.replaceState({}, document.title, url.toString());
            }
            setView(currentUser ? 'app' : 'landing');
          }}
        />
      ) : view === 'affiliate' ? (
        <AffiliatePortal
          locale={locale}
          onLocaleChange={handleUserSelectLocale}
          onBackToHome={() => {
            if (typeof window !== 'undefined') {
              const url = new URL(window.location.href);
              url.search = '';
              window.history.replaceState({}, document.title, url.pathname === '/afiliados' ? '/' : url.toString());
            }
            setView(currentUser ? 'app' : 'landing');
          }}
        />
      ) : view === 'client-portal' ? (
        <ClientPortal
          onBackToHome={() => setView('landing')}
          currencyCode={currencyCode}
          initialLocale={locale}
        />
      ) : view === 'landing' ? (
        <LandingPage
          t={t}
          locale={locale}
          setLocale={handleUserSelectLocale}
          currencyCode={currencyCode}
          setCurrencyCode={setCurrencyCode}
          onStartFree={() => setView('signup')}
          onLogin={() => setView('login')}
          onDownloadApp={handlePwaDownload}
          onOpenLegal={(type) => setShowLegalModal(type)}
          onOpenClientPortal={() => setView('client-portal')}
          onOpenAffiliatePortal={() => setView('affiliate')}
          onOpenIntroBanners={() => setShowFullscreenIntro(true)}
          isIntroActive={showFullscreenIntro}
          notificationPermission={notificationPermission}
          onRequestPushPermission={handleRequestPushPermission}
        />
      ) : view === 'login' ? (
        <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,1)_0%,rgba(241,245,249,1)_100%)]" />
          <div className="w-full max-w-md space-y-6 p-6 sm:p-8 bg-white rounded-3xl shadow-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-6 duration-500 relative z-10">
            <div className="text-center space-y-2">
              <div className="inline-flex w-12 h-12 items-center justify-center bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-500/20 mb-1">
                <Construction size={22} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{t.welcomeBack}</h2>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{t.enterData}</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.emailLabel}</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" placeholder="exemplo@empresa.pt" />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.passwordLabel}</label>
                  <button type="button" onClick={() => setView('forgot-password')} className="text-[9px] font-black text-amber-600 uppercase tracking-widest hover:text-amber-700 transition-colors">{t.forgotPassword}</button>
                </div>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" placeholder="••••••••" />
              </div>
              {masterAuthStatus?.needsSetup && MASTER_EMAILS.includes(email.toLowerCase().trim()) && (
                <div className="space-y-2 p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
                  <p className="text-[11px] font-bold text-amber-900 leading-snug">
                    {locale.startsWith('pt')
                      ? 'Primeiro acesso Master: defina e confirme a sua senha de administrador para ativar o painel.'
                      : 'First Master access: set and confirm your admin password to activate the panel.'}
                  </p>
                  <input
                    type="password"
                    required
                    value={masterSetupConfirmPass}
                    onChange={e => setMasterSetupConfirmPass(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-amber-300 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800"
                    placeholder={locale.startsWith('pt') ? 'Confirmar nova senha Master' : 'Confirm new Master password'}
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={isMasterAuthSubmitting}
                className="w-full py-3 sm:py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg active:scale-95 disabled:opacity-60"
              >
                {masterAuthStatus?.needsSetup && MASTER_EMAILS.includes(email.toLowerCase().trim())
                  ? (locale.startsWith('pt') ? 'Definir Senha Master e Entrar' : 'Set Master Password & Sign In')
                  : t.loginBtn}
              </button>
            </form>
            <div className="text-center space-y-4 pt-1">
              <p className="text-slate-500 font-medium text-xs">{t.noAccount} <button onClick={() => setView('signup')} className="font-bold text-amber-600 hover:text-amber-700 underline decoration-2 underline-offset-4">{t.registerHere}</button></p>
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setView('affiliate')}
                  className="inline-flex items-center justify-center gap-1.5 text-slate-700 hover:text-[#ff5722] font-bold text-xs transition-colors cursor-pointer"
                >
                  <QrCode size={14} className="text-[#ff5722]" />
                  <span>{getAffiliateStrings(locale).landingHeroLink}</span>
                </button>
                <button onClick={() => setView('landing')} className="text-slate-400 font-black uppercase tracking-widest text-[10px] hover:text-slate-900 transition-colors">{t.backToLogin}</button>
                <div className="flex items-center justify-center gap-4 pt-3 border-t border-slate-100">
                  <a href="https://www.facebook.com/atriossoftware" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
                    <Facebook size={16} />
                  </a>
                  <a href="https://x.com/Atrios_Software" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-900 transition-colors">
                    <Twitter size={16} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : view === 'signup' ? (
        <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,1)_0%,rgba(241,245,249,1)_100%)]" />
          <div className="w-full max-w-lg space-y-6 p-6 sm:p-8 bg-white rounded-3xl shadow-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-6 duration-500 relative z-10">
            <div className="text-center space-y-2">
              <div className="inline-flex w-12 h-12 items-center justify-center bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-500/20 mb-1">
                <Construction size={22} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{t.createAccount}</h2>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{t.enterData}</p>
            </div>
            <form onSubmit={handleSignup} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.companyLabel}</label>
                <input type="text" required value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" placeholder="Nome da sua Empresa" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.emailLabel}</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" placeholder="exemplo@empresa.pt" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.passwordLabel}</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" placeholder="••••••••" />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                  {getAffiliateStrings(locale).signupReferralLabel}
                </label>
                <input
                  type="text"
                  value={referralCodeInput}
                  onChange={e => setReferralCodeInput(e.target.value.toUpperCase())}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-mono font-bold text-sm text-slate-800 uppercase"
                  placeholder={getAffiliateStrings(locale).signupReferralPlaceholder}
                />
                {referralValidation?.checking && (
                  <p className="text-[11px] font-bold text-slate-500 ml-1">
                    {getAffiliateStrings(locale).signupReferralChecking}
                  </p>
                )}
                {referralValidation && !referralValidation.checking && referralValidation.valid && (
                  <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5 inline-flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="shrink-0" />
                    <span>{getAffiliateStrings(locale).signupReferralValid} {referralValidation.displayName}</span>
                  </p>
                )}
                {referralValidation && !referralValidation.checking && !referralValidation.valid && referralCodeInput.trim().length >= 4 && (
                  <p className="text-[11px] font-bold text-amber-700 ml-1">
                    {getAffiliateStrings(locale).signupReferralInvalid}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2 pt-1">
                <button type="submit" className="w-full py-3 sm:py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg active:scale-95">{t.registerBtn}</button>
              </div>
            </form>
            <div className="text-center space-y-4 pt-1">
              <p className="text-slate-500 font-medium text-xs">{t.haveAccount} <button onClick={() => setView('login')} className="font-bold text-amber-600 hover:text-amber-700 underline decoration-2 underline-offset-4">{t.loginBtn}</button></p>
              <button onClick={() => setView('login')} className="text-slate-400 font-black uppercase tracking-widest text-[10px] hover:text-slate-900 transition-colors">{t.backToLogin}</button>
              
              <div className="flex items-center justify-center gap-4 pt-3 border-t border-slate-100">
                <a href="https://www.facebook.com/atriossoftware" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
                  <Facebook size={16} />
                </a>
                <a href="https://x.com/Atrios_Software" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-900 transition-colors">
                  <Twitter size={16} />
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-[9px] font-black uppercase tracking-widest text-slate-400 pt-2 border-t border-slate-100">
                <button onClick={() => setShowLegalModal('terms')} className="hover:text-slate-900 transition-colors">{t.termsOfService}</button>
                <button onClick={() => setShowLegalModal('privacy')} className="hover:text-slate-900 transition-colors">{t.privacyPolicy}</button>
              </div>
            </div>
          </div>
        </div>
      ) : view === 'forgot-password' ? (
        <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,1)_0%,rgba(241,245,249,1)_100%)]" />
          <div className="w-full max-w-md space-y-6 p-6 sm:p-8 bg-white rounded-3xl shadow-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-6 duration-500 relative z-10">
            <div className="text-center space-y-2">
              <div className="inline-flex w-12 h-12 items-center justify-center bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-500/20 mb-1">
                <Construction size={22} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{t.resetPasswordTitle}</h2>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{t.resetPasswordDesc}</p>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.emailLabel}</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" placeholder="exemplo@empresa.pt" />
              </div>
              <button type="submit" className="w-full py-3 sm:py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg active:scale-95">{t.sendResetLink}</button>
            </form>
            <div className="text-center space-y-4 pt-1">
              <button onClick={() => setView('login')} className="text-slate-400 font-black uppercase tracking-widest text-[10px] hover:text-slate-900 transition-colors">{t.backToLogin}</button>
              
              <div className="flex items-center justify-center gap-4 pt-3 border-t border-slate-100">
                <a href="https://www.facebook.com/atriossoftware" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
                  <Facebook size={16} />
                </a>
                <a href="https://x.com/Atrios_Software" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-slate-900 transition-colors">
                  <Twitter size={16} />
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{t.orContactSupport}</p>
                <a href="mailto:atriossoftware@gmail.com" className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-all">
                   <Mail size={12} className="text-amber-500" />
                   atriossoftware@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : view === 'verify' ? (
        <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,1)_0%,rgba(241,245,249,1)_100%)]" />
          <div className="w-full max-w-md space-y-6 p-6 sm:p-8 bg-white rounded-3xl shadow-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-6 duration-500 text-center relative z-10">
            <div className="space-y-2">
              <div className="inline-flex w-12 h-12 items-center justify-center bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-500/20 mb-1"><Mail size={22} /></div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{t.verifyEmailTitle}</h2>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{t.verifyEmailDesc} {email}</p>
            </div>
            <div className="space-y-3 pt-2">
              <button onClick={handleVerify} className="w-full py-3 sm:py-3.5 bg-slate-900 text-white rounded-xl font-black text-xs sm:text-sm uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg active:scale-95">{t.simulateVerify}</button>
              <button onClick={() => setView('login')} className="text-slate-400 font-black uppercase tracking-widest text-[10px] hover:text-slate-900 transition-colors">{t.backToLogin}</button>
            </div>
          </div>
        </div>
      ) : currentUser?.isBlocked ? (
        <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
              <Lock size={26} />
            </div>
            <h2 className="text-xl font-black text-slate-950">{t.masterAccountBlocked}</h2>
            <p className="text-xs text-slate-500 font-semibold">{currentUser.email}</p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const r = await fetch(`/api/hybrid/company-status/${encodeURIComponent(currentUser.id)}`, { cache: 'no-store' });
                    if (r.ok) {
                      const d = await r.json();
                      if (d?.found && d.isBlocked === false) {
                        const updated = { ...currentUser, isBlocked: false };
                        setCurrentUser(updated);
                        currentUserRef.current = updated;
                        saveCompany(updated);
                        window.dispatchEvent(new Event('atrios_push_permission_updated'));
                      }
                    }
                  } catch {}
                }}
                className="flex-1 py-3 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                <RefreshCw size={14} className="inline mr-1.5" />
                {getAffiliateStrings(locale).refresh}
              </button>
              <button
                type="button"
                onClick={forceLogout}
                className="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-screen bg-slate-50 overflow-hidden relative w-full max-w-[1440px] mx-auto shadow-2xl border-x border-slate-100">
          {/* Mobile Sidebar Overlay */}
          {isMobileMenuOpen && (
            <div 
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}

          <aside className={`fixed inset-y-0 left-0 w-72 sm:w-80 bg-white border-r border-slate-100 flex flex-col shrink-0 shadow-2xl lg:shadow-sm z-[70] transition-transform duration-300 lg:relative lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-5 lg:p-6 pb-2">
              <div className="flex items-center justify-between mb-4 sm:mb-6 lg:mb-8">
                <div className="flex items-center gap-2.5">
                  <div className="bg-amber-500 p-2 rounded-xl"><Construction className="text-white" size={18} /></div>
                  <span className="text-xl sm:text-2xl font-black tracking-tighter">{t.appName}</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-slate-900">
                  <X size={20} />
                </button>
              </div>
              <nav className="space-y-1 sm:space-y-1.5 lg:space-y-2">
                {[
                  { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
                  { id: 'budgets', label: t.budgets, icon: FileText },
                  { id: 'client_requests', label: (clientHubTranslations[locale as Locale] || clientHubTranslations['pt-PT'])?.title || (locale.startsWith('pt') ? 'Obras & Clientes' : 'Client Requests'), icon: Wrench, isNew: true },
                  { id: 'work_hours', label: (workTrackerTranslations[locale as Locale] || workTrackerTranslations['pt-PT'])?.title || (locale.startsWith('pt') ? 'Registo de Horas' : 'Time Tracking'), icon: Clock, isNew: true },
                  { id: 'translator', label: locale === 'es-ES' ? 'Traductor de Voz' : locale === 'fr-FR' ? 'Traducteur Vocal' : locale === 'it-IT' ? 'Traduttore Vocale' : locale === 'de-DE' ? 'Sprachübersetzer' : locale === 'nl-NL' ? 'Spraakvertaler' : locale === 'ru-RU' ? 'Голосовой переводчик' : locale === 'hi-IN' ? 'वॉइस ट्रांसलेटर' : locale === 'bn-BD' ? 'ভয়েস অনুবাদক' : locale.startsWith('pt') ? 'Tradutor de Voz' : 'Voice Translator', icon: Languages, isNew: true },
                  { id: 'reports', label: t.reports, icon: BarChart3 },
                  { id: 'jobs', label: locale === 'es-ES' ? 'Ofertas de Empleo' : locale === 'fr-FR' ? "Offres d'Emploi" : locale === 'it-IT' ? 'Offerte di Lavoro' : locale === 'de-DE' ? 'Stellenangebote' : locale === 'nl-NL' ? 'Vacatures' : locale === 'ru-RU' ? 'Вакансии' : locale === 'hi-IN' ? 'नौकरी के अवसर' : locale === 'bn-BD' ? 'কাজের সুযোগ' : locale.startsWith('pt') ? 'Vagas de Trabalho' : 'Job Offers', icon: HardHat },
                  { id: 'store', label: t.store, icon: ShoppingBag },
                  { id: 'plans', label: t.plans, icon: Crown },
                  { id: 'settings', label: t.settings, icon: Settings }
                ].map(item => {
                  const isReportsLocked = item.id === 'reports' && currentUser?.plan === PlanType.FREE;
                  const isJobsCreationRestricted = item.id === 'jobs' && !isAtriosBuildUser;
                  const hasPendingUnlock = item.id === 'settings' && currentUser?.unlockRequested;
                  const newBadgeLabel = locale === 'es-ES' ? 'Nuevo' : locale === 'fr-FR' ? 'Nouveau' : locale === 'it-IT' ? 'Nuovo' : locale === 'de-DE' ? 'Neu' : locale === 'nl-NL' ? 'Nieuw' : locale === 'ru-RU' ? 'Новый' : locale === 'hi-IN' ? 'नया' : locale === 'bn-BD' ? 'নতুন' : locale.startsWith('pt') ? 'Novo' : 'New';
                  
                  return (
                    <button 
                      key={item.id} 
                      onClick={() => { 
                        if (item.id === 'jobs' && !isAtriosBuildUser) {
                          setShowJobsComingSoonModal(true);
                          setIsMobileMenuOpen(false);
                          return;
                        }
                        setActiveTab(item.id as any); 
                        setIsMobileMenuOpen(false); 
                      }} 
                      className={`w-full flex items-center justify-between px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl lg:rounded-2xl font-black transition-all text-xs sm:text-sm ${activeTab === item.id ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <item.icon size={16} className="w-4 h-4 shrink-0" />
                          {(isReportsLocked || isJobsCreationRestricted) && <Lock size={9} className="absolute -top-1 -right-1 text-amber-500" />}
                          {hasPendingUnlock && <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full border border-white animate-pulse" />}
                        </div>
                        <span>{item.label}</span>
                      </div>
                      {(item as any).isNew && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-amber-500 text-slate-950">
                          {newBadgeLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="shrink-0 p-3 sm:p-4 border-t border-slate-100 bg-white space-y-2">
              <div className="lg:hidden flex flex-col gap-2 animate-in slide-in-from-bottom duration-500">
                <div className="flex items-center gap-2 bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 shadow-sm">
                  <Coins size={13} className="text-white/60" />
                  <select value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value as CurrencyCode)} className="bg-transparent text-[10px] font-black text-white uppercase outline-none cursor-pointer tracking-widest w-full">
                    {Object.values(CURRENCIES).map(curr => <option key={curr.code} value={curr.code} className="text-slate-900">{curr.label}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 shadow-sm">
                  <Globe size={13} className="text-white/60" />
                  <select value={locale} onChange={(e) => handleUserSelectLocale(e.target.value as Locale)} className="bg-transparent text-[10px] font-black text-white uppercase outline-none cursor-pointer tracking-widest w-full">
                    {LOCALE_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value} className="text-slate-900">
                        {opt.flag} {opt.shortLabel} ({opt.label})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="bg-slate-50 p-2 rounded-xl flex items-center gap-2.5 relative">
                <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center font-black text-white text-xs uppercase overflow-hidden shrink-0">
                  {currentUser?.logo ? <img src={currentUser.logo} className="w-full h-full object-cover" alt="Logo" /> : (currentUser?.name?.charAt(0) || '')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-slate-900 truncate text-xs">{currentUser?.name}</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{getTranslatedPlan(currentUser?.plan || PlanType.FREE)}</p>
                </div>
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </div>
              <button 
                onClick={handleLogout} 
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 transition-all font-black uppercase tracking-wider text-xs shadow-xs active:scale-95 cursor-pointer"
              >
                <LogOut size={15} />
                <span>{t.logout}</span>
              </button>
            </div>
          </aside>

          <main className="flex-1 flex flex-col overflow-hidden w-full relative">
            {isHydrating && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
                <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="font-black text-slate-900 uppercase tracking-widest text-[10px] animate-pulse">{sys.syncingWithCloud}</p>
              </div>
            )}
            <header className="h-20 lg:h-24 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 lg:px-12 shrink-0 gap-4">
              <div className="flex items-center gap-2 sm:gap-3 lg:hidden">
                <button 
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="p-2 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/40 animate-pulse"
                >
                  <LayoutDashboard size={20} />
                </button>
                <span className="text-lg sm:text-xl font-black tracking-tighter">{t.appName}</span>
              </div>

              <div className="hidden md:flex items-center bg-slate-50 rounded-xl lg:rounded-2xl px-4 lg:px-6 py-2.5 lg:py-3 w-full max-w-[12rem] sm:max-w-[16rem] lg:max-w-[28rem] border border-slate-100 focus-within:border-slate-300 transition-all">
                <Search className="text-slate-400 lg:w-5 lg:h-5" size={18} />
                <input 
                  type="search" 
                  name="search"
                  id="app_search_input"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  autoCapitalize="none"
                  value={searchTerm} 
                  onChange={(e) => setSearchTerm(e.target.value)} 
                  placeholder={t.searchPlaceholder} 
                  className="bg-transparent border-none outline-none px-3 lg:px-4 w-full text-xs lg:text-sm font-bold text-slate-700" 
                />
              </div>

              <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-8">
                <div className="bg-slate-900 rounded-xl p-0.5 shadow-sm"><Selectors dark={true} /></div>
                <button 
                  onClick={() => { 
                    if (!canCreateBudget) {
                      alert(t.budgetLimitReached);
                      setActiveTab('plans');
                      return;
                    }
                    setSelectedBudget(undefined); 
                    setIsEditingBudget(true); 
                  }} 
                  className="hidden sm:flex px-4 lg:px-8 py-2.5 lg:py-4 bg-slate-900 text-white rounded-xl lg:rounded-[1.5rem] font-black items-center gap-2 lg:gap-3 hover:bg-slate-800 transition-all shadow-xl text-xs lg:text-base shrink-0"
                >
                  <PlusCircle size={18} className="lg:w-[22px] lg:h-[22px]" /> 
                  <span>{t.newBudget}</span>
                </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-2 sm:p-6 lg:p-12 no-scrollbar max-w-full overflow-x-hidden">
              {isEditingBudget ? (
                <BudgetForm locale={locale} currencyCode={currencyCode} company={currentUser || ({} as Company)} onSave={handleSaveBudget} onCancel={() => setIsEditingBudget(false)} onUpgrade={() => { setIsEditingBudget(false); setActiveTab('plans'); }} initialData={selectedBudget} />
              ) : (
                <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 lg:space-y-12">
                  {/* Botão Novo Orçamento para Mobile (Posicionado abaixo dos selecionadores e acima do banner laranja) */}
                  <div className="sm:hidden">
                    <button 
                      onClick={() => { 
                        if (!canCreateBudget) {
                          alert(t.budgetLimitReached);
                          setActiveTab('plans');
                          return;
                        }
                        setSelectedBudget(undefined); 
                        setIsEditingBudget(true); 
                      }} 
                      className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 border border-slate-800"
                    >
                      <PlusCircle size={18} className="text-amber-400" /> 
                      <span>{t.newBudget}</span>
                    </button>
                  </div>

                  {currentUser?.plan === PlanType.FREE && activeTab === 'dashboard' && <PremiumBanner locale={locale} onUpgrade={() => setActiveTab('plans')} />}
                  {activeTab === 'dashboard' && <Dashboard locale={locale} currencyCode={currencyCode} budgets={budgets} plan={currentUser?.plan || PlanType.FREE} onUpgrade={() => setActiveTab('plans')} />}
                  
                  {activeTab === 'reports' && (
                    currentUser?.plan === PlanType.FREE ? (
                      <div className="flex flex-col items-center justify-center min-h-[50vh] lg:min-h-[60vh] text-center animate-in fade-in duration-500 bg-white rounded-[2rem] lg:rounded-[3rem] border border-slate-100 shadow-sm p-8 lg:p-12">
                         <div className="w-16 h-16 lg:w-24 lg:h-24 bg-amber-50 text-amber-600 rounded-[1.5rem] lg:rounded-[2.5rem] flex items-center justify-center mb-6 lg:mb-8 shadow-xl shadow-amber-500/10 border border-amber-100"><Lock size={32} className="lg:w-12 lg:h-12" /></div>
                         <h2 className="text-2xl lg:text-4xl font-black text-slate-900 mb-3 lg:mb-4">{t.premiumAnalysisTitle}</h2>
                         <p className="text-sm lg:text-base text-slate-500 max-w-md mx-auto mb-8 lg:mb-10 font-medium leading-relaxed">{t.premiumAnalysisDesc}</p>
                         <button onClick={() => setActiveTab('plans')} className="px-8 lg:px-12 py-4 lg:py-5 bg-slate-900 text-white rounded-xl lg:rounded-[1.5rem] font-black hover:bg-slate-800 transition-all shadow-2xl flex items-center gap-3 lg:gap-4 text-sm lg:text-base"><Crown size={20} className="text-amber-400 lg:w-6 lg:h-6" /> {t.viewPremiumPlans}</button>
                      </div>
                    ) : (
                      <Reports 
                        budgets={budgets} 
                        locale={locale} 
                        currencyCode={currencyCode} 
                        onExportPdf={(b) => openPdfExportModal(b, 'budget')} 
                        onSaveBudget={handleSaveBudget}
                        plan={currentUser?.plan || PlanType.FREE}
                        onUpgrade={() => setActiveTab('plans')}
                        company={currentUser || undefined}
                        canExportMonthlyBackup={isMonthlyPdfBackupTester}
                        activeQrCode={settingsQrCode || currentUser?.qrCode}
                      />
                    )
                  )}

                  {activeTab === 'store' && currentUser && (
                    <Store 
                      t={t} 
                      locale={locale} 
                      companyId={currentUser.id} 
                      companyName={currentUser.name} 
                      companyEmail={currentUser.email}
                      orders={orders}
                    />
                  )}

                  {activeTab === 'jobs' && currentUser && (
                    isAtriosBuildUser ? (
                      <JobOffers company={currentUser} locale={locale} />
                    ) : (
                      <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-100 shadow-xl text-center space-y-6 max-w-2xl mx-auto my-8 animate-in fade-in">
                        <div className="w-20 h-20 bg-amber-500/10 text-amber-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                          <Lock size={36} />
                        </div>
                        <div className="space-y-2">
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-500/10 text-amber-700 text-xs font-black uppercase tracking-wider border border-amber-500/20">
                            <Sparkles size={13} /> {sys.jobsComingSoonBadge}
                          </span>
                          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                            {sys.jobsModalTitle}
                          </h2>
                          <p className="text-slate-500 text-sm font-medium leading-relaxed max-w-md mx-auto">
                            {sys.jobsModalDesc1} {sys.jobsModalDesc2}
                          </p>
                        </div>
                        <button
                          onClick={() => setActiveTab('dashboard')}
                          className="px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-slate-800 transition-all shadow-md active:scale-95 cursor-pointer"
                        >
                          {sys.backToDashboard}
                        </button>
                      </div>
                    )
                  )}

                  {activeTab === 'client_requests' && currentUser && (
                    <ClientRequestsHub
                      currentUser={currentUser}
                      locale={locale}
                      onCreateBudgetForClient={(clientData) => {
                        if (!canCreateBudget) {
                          alert(t.budgetLimitReached);
                          setActiveTab('plans');
                          return;
                        }
                        setSelectedBudget({
                          id: generateShortId(),
                          companyId: currentUser.id,
                          clientName: clientData.clientName,
                          contactName: clientData.clientName,
                          contactPhone: clientData.clientPhone || '',
                          workLocation: clientData.clientAddress || '',
                          status: BudgetStatus.PENDING,
                          items: [
                            {
                              id: generateShortId(),
                              description: clientData.projectTitle + (clientData.projectDescription ? ` - ${clientData.projectDescription}` : ''),
                              quantity: 1,
                              unit: t.unitDefault,
                              pricePerUnit: 0,
                              total: 0
                            }
                          ],
                          servicesSelected: [clientData.category],
                          expenses: [],
                          payments: [],
                          projectFiles: [],
                          createdAt: new Date().toISOString()
                        } as any);
                        setIsEditingBudget(true);
                      }}
                      onUpgrade={() => setActiveTab('plans')}
                    />
                  )}

                  {activeTab === 'work_hours' && currentUser && (
                    <WorkTimeTracker 
                      company={currentUser} 
                      locale={locale} 
                      currencyCode={currencyCode} 
                      onUpgrade={() => setActiveTab('plans')}
                    />
                  )}

                  {activeTab === 'translator' && (
                    <VoiceTranslator 
                      currentLocale={locale} 
                      currentUser={currentUser}
                      onUpgrade={() => setActiveTab('plans')}
                    />
                  )}

                  {activeTab === 'budgets' && (
                    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                        <h2 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">{t.budgetListTitle}</h2>
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <Filter size={18} className="text-slate-400 shrink-0" />
                          <select value={budgetFilter} onChange={(e) => setBudgetFilter(e.target.value as any)} className="w-full sm:w-auto px-4 lg:px-5 py-2.5 lg:py-3 rounded-xl border-2 border-slate-100 bg-white font-black text-[10px] lg:text-xs text-slate-500 uppercase tracking-widest outline-none focus:border-slate-900 transition-all">
                            <option value="all">{t.allStatuses}</option>
                            <option value={BudgetStatus.PENDING}>{t.statusPending}</option>
                            <option value={BudgetStatus.APPROVED}>{t.statusApproved}</option>
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 lg:gap-5">
                        {filteredBudgets.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-12 lg:py-20 bg-white rounded-[2rem] lg:rounded-[3rem] border-2 border-dashed border-slate-100 p-6 text-center">
                            <button 
                              onClick={() => { 
                                if (!canCreateBudget) {
                                  alert(t.budgetLimitReached);
                                  setActiveTab('plans');
                                  return;
                                }
                                setSelectedBudget(undefined); 
                                setIsEditingBudget(true); 
                              }}
                              className="px-8 lg:px-12 py-4 lg:py-6 bg-slate-900 text-white rounded-[1.5rem] lg:rounded-[2rem] font-black text-lg lg:text-2xl hover:scale-105 transition-all shadow-2xl active:scale-95 uppercase tracking-tighter italic"
                            >
                              {t.newBudget}
                            </button>
                          </div>
                        ) : (
                          filteredBudgets.map(budget => (
                            <div 
                              key={budget.id} 
                              onClick={() => {
                                setSelectedBudget(budget); 
                                setIsEditingBudget(true); 
                              }}
                              className="bg-white p-5 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-4 lg:gap-6 group hover:border-slate-300 transition-all relative cursor-pointer"
                            >
                              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:gap-10">
                                <div className={`w-12 h-12 lg:w-16 lg:h-16 rounded-xl lg:rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner ${budget.status === BudgetStatus.APPROVED ? 'bg-emerald-50 text-emerald-600' : budget.status === BudgetStatus.REJECTED ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                                  {budget.status === BudgetStatus.APPROVED ? <CheckCircle2 size={24} className="lg:w-7 lg:h-7" /> : budget.status === BudgetStatus.REJECTED ? <XCircle size={24} className="lg:w-7 lg:h-7" /> : <Clock size={24} className="lg:w-7 lg:h-7" />}
                                </div>
                                <div className="flex-1 min-w-0 w-full sm:w-auto">
                                  <div className="flex flex-wrap items-center gap-2 lg:gap-3 mb-1 lg:mb-2">
                                    <h4 className="font-black text-slate-900 text-base sm:text-lg lg:text-xl truncate">{translateBudgetListText(budget.clientName)}</h4>
                                    <div className="flex flex-wrap gap-2">
                                      <span className="text-[7px] sm:text-[8px] lg:text-[10px] font-black bg-slate-100 text-slate-500 px-2 lg:px-3 py-0.5 lg:py-1 rounded-full border border-slate-200 tracking-tighter uppercase">{t.budgetRef}: {budget.id}</span>
                                      <span className={`text-[7px] sm:text-[8px] lg:text-[10px] font-black px-2 lg:px-3 py-0.5 lg:py-1 rounded-full border tracking-tighter uppercase ${budget.status === BudgetStatus.APPROVED ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : budget.status === BudgetStatus.REJECTED ? 'bg-red-100 text-red-700 border-red-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>{getTranslatedStatus(budget.status)}</span>
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 lg:gap-6 text-[7px] sm:text-[8px] lg:text-[10px] font-black text-slate-400 uppercase tracking-widest lg:tracking-[0.2em]">
                                    <span className="flex items-center gap-1.5 lg:gap-2"><User size={10} className="sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5" /> {translateBudgetListText(budget.contactName)}</span>
                                    <span className="flex items-center gap-1.5 lg:gap-2"><Clock size={10} className="sm:w-3 sm:h-3 lg:w-3.5 lg:h-3.5" /> {new Date(budget.createdAt).toLocaleDateString(locale)}</span>
                                  </div>
                                  {isPremium && budget.projectFiles && budget.projectFiles.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      {budget.projectFiles.map(file => (
                                        <div key={file.id} className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 group/file">
                                          <FileText size={12} className="text-red-500" />
                                          <span className="text-[9px] font-bold text-slate-600 truncate max-w-[100px]">{file.name}</span>
                                          <div className="flex items-center gap-1 ml-1">
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); viewProof(file.url); }}
                                              className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                                              title={t.viewPdfLabel}
                                            >
                                              <Eye size={12} />
                                            </button>
                                            <button 
                                              onClick={(e) => { e.stopPropagation(); downloadProof(file.url, file.name); }}
                                              className="p-1 text-slate-400 hover:text-slate-900 transition-colors"
                                              title={t.downloadPdfLabel}
                                            >
                                              <Download size={12} />
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                {(() => {
                                  const subtotalWithoutIva = budget.items && budget.items.length > 0
                                    ? budget.items.reduce((sum, item) => sum + (item.total || 0), 0)
                                    : (budget.includeIva 
                                        ? budget.totalAmount / (1 + (budget.ivaPercentage || 23) / 100) 
                                        : budget.totalAmount);

                                  const formattedSubtotal = (subtotalWithoutIva * CURRENCIES[currencyCode].rate).toLocaleString(locale, { style: 'currency', currency: currencyCode });
                                  const formattedTotalWithIva = (budget.totalAmount * CURRENCIES[currencyCode].rate).toLocaleString(locale, { style: 'currency', currency: currencyCode });

                                  const labelSemIva = budgetListExtraStrings.totalExclVat;
                                  const labelComIva = budgetListExtraStrings.inclVat(budget.ivaPercentage || 23, formattedTotalWithIva);

                                  return (
                                    <div className="sm:text-right w-full sm:w-auto border-t sm:border-t-0 border-slate-50 pt-3 sm:pt-0 flex sm:flex-col justify-between items-center sm:items-end">
                                      <p className="text-[7px] sm:text-[8px] lg:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5 lg:mb-1">{labelSemIva}</p>
                                      <p className="text-lg sm:text-xl lg:text-3xl font-black text-slate-900">{formattedSubtotal}</p>
                                      {budget.includeIva ? (
                                        <p className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5">
                                          {labelComIva}
                                        </p>
                                      ) : (
                                        <p className="text-[9px] sm:text-[10px] font-bold text-emerald-600/80 mt-0.5">
                                          {budgetListExtraStrings.noVat}
                                        </p>
                                      )}
                                    </div>
                                  );
                                })()}
                                <div className="flex gap-2 lg:gap-3 sm:opacity-0 sm:group-hover:opacity-100 transition-all transform sm:translate-x-2 sm:group-hover:translate-x-0 w-full sm:w-auto justify-center sm:justify-end mt-2 sm:mt-0">
                                   <button 
                                    onClick={(e) => { 
                                      e.stopPropagation();
                                      setSelectedBudget(budget); 
                                      setShowPaymentManager(true); 
                                    }} 
                                    className="flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 bg-emerald-50 text-emerald-600 rounded-xl lg:rounded-2xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                                  >
                                    <CreditCard size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />
                                  </button>
                                   <button 
                                    onClick={(e) => { 
                                      e.stopPropagation();
                                      setSelectedBudget(budget); 
                                      setShowExpenseManager(true); 
                                    }} 
                                    className="flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 bg-red-50 text-red-600 rounded-xl lg:rounded-2xl hover:bg-red-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                                  >
                                    <Wallet size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />
                                  </button>
                                   <button 
                                    onClick={(e) => { 
                                      e.stopPropagation();
                                      setSelectedBudget(budget); 
                                      setShowSupplyListManager(true); 
                                    }} 
                                    className="flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 bg-amber-50 text-amber-600 rounded-xl lg:rounded-2xl hover:bg-amber-500 hover:text-white transition-all shadow-sm flex items-center justify-center relative"
                                    title={budgetListExtraStrings.suppliesTooltip}
                                  >
                                    <ShoppingCart size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />
                                    {budget.supplies && budget.supplies.length > 0 && (
                                      <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-900 text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
                                        {budget.supplies.length}
                                      </span>
                                    )}
                                  </button>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); openPdfExportModal(budget, 'budget'); }} 
                                    className="flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 bg-blue-50 text-blue-600 rounded-xl lg:rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                                    title={t.downloadPdfLabel || 'Exportar PDF Multilíngue'}
                                  >
                                    <Download size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />
                                  </button>
                                   <button 
                                     onClick={(e) => { 
                                       e.stopPropagation();
                                       openPdfExportModal(budget, 'service_order');
                                     }} 
                                     className="flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 bg-amber-50 text-amber-600 rounded-xl lg:rounded-2xl hover:bg-amber-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                                     title={t.serviceOrderLabel || 'Ordem de Serviço (OS)'}
                                   >
                                     <FileText size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />
                                   </button>
                                   <button 
                                    onClick={(e) => { 
                                      e.stopPropagation();
                                      if (!isPremium) {
                                        alert(t.deleteBudgetRestriction);
                                        setActiveTab('plans');
                                        return;
                                      }
                                      handleDeleteBudget(budget.id);
                                    }} 
                                    className={`flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 rounded-xl lg:rounded-2xl transition-all shadow-sm flex items-center justify-center ${!isPremium ? 'bg-slate-50 text-slate-400' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                                    title={!isPremium ? t.premiumFeature : t.masterRemove}
                                  >
                                    {!isPremium ? <Lock size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" /> : <Trash2 size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />}
                                  </button>
                                   <button 
                                    onClick={(e) => { 
                                      e.stopPropagation();
                                      setSelectedBudget(budget); 
                                      setIsEditingBudget(true); 
                                    }} 
                                    className="flex-1 sm:flex-none p-2.5 sm:p-3 lg:p-4 bg-slate-50 text-slate-900 rounded-xl lg:rounded-2xl hover:bg-slate-900 hover:text-white transition-all shadow-sm flex items-center justify-center"
                                  >
                                    <ChevronRight size={16} className="sm:w-[18px] sm:h-[18px] lg:w-[22px] lg:h-[22px]" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                  {activeTab === 'plans' && <Plans currentPlan={currentUser?.plan || PlanType.FREE} onSelect={handleUpgrade} locale={locale} currencyCode={currencyCode} isProcessing={isProcessingPayment} />}
                  {activeTab === 'settings' && (
                    <div className="bg-white rounded-[2rem] lg:rounded-[3rem] p-6 sm:p-8 lg:p-12 border border-slate-100 shadow-sm animate-in fade-in duration-500 max-w-5xl mx-auto relative overflow-hidden">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 lg:mb-10">
                        <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">{t.companySettings}</h2>
                        {isSettingsLocked && (
                          <div className="flex flex-wrap items-center gap-3 lg:gap-4">
                            <span className="flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-2.5 bg-amber-50 text-amber-600 rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest border border-amber-100"><Lock size={12} className="lg:w-3.5 lg:h-3.5" /> {t.dashboard}</span>
                            <button onClick={handleRequestUnlock} disabled={currentUser?.unlockRequested} className={`flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-2.5 rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest transition-all ${currentUser?.unlockRequested ? 'bg-amber-100 text-amber-600 opacity-80' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}><Headphones size={12} className="lg:w-3.5 lg:h-3.5" /> {currentUser?.unlockRequested ? t.unlockRequestedNotify : t.settingsRequestUnlock}</button>
                          </div>
                        )}
                        {!isSettingsLocked && (currentUser?.logo || currentUser?.nif) && (<span className="flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-2.5 bg-emerald-50 text-emerald-600 rounded-lg lg:rounded-xl font-black text-[8px] lg:text-[10px] uppercase tracking-widest border border-emerald-100 animate-pulse"><Unlock size={12} className="lg:w-3.5 lg:h-3.5" /> {t.masterUnlockAction}</span>)}
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                         <div className="space-y-6 lg:space-y-8">
                            <div className="space-y-3 lg:space-y-4">
                              <label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">{t.companyLogo} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}</label>
                              <label className={`border-4 border-dashed border-slate-100 rounded-[1.5rem] lg:rounded-[2.5rem] p-6 lg:p-10 flex flex-col items-center justify-center gap-3 lg:gap-4 transition-all overflow-hidden h-40 lg:h-48 relative ${isSettingsLocked ? 'bg-slate-50 cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-slate-50'}`}>
                                {settingsLogo ? <img src={settingsLogo} className={`absolute inset-0 w-full h-full object-contain p-4 ${isSettingsLocked ? 'opacity-40 grayscale' : ''}`} alt="Logo" /> : <><div className="w-10 h-10 lg:w-12 lg:h-12 bg-slate-100 text-slate-300 rounded-lg lg:rounded-[1rem] flex items-center justify-center group-hover:scale-110 transition-transform"><Download size={20} className="lg:w-6 lg:h-6" /></div><span className="text-[8px] lg:text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.uploadImage}</span></>}
                                <input disabled={isSettingsLocked} type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, setSettingsLogo)} />
                              </label>
                            </div>
                            {currentUser && (
                              <div className="pt-2 space-y-4">
                                <button
                                  type="button"
                                  onClick={() => { setCertificateCompany(currentUser); setShowCertificateModal(true); setIsStandaloneCertificate(false); }}
                                  className="w-full py-4 px-5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-2 border-emerald-200/80 rounded-xl lg:rounded-2xl text-xs lg:text-sm font-black flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm active:scale-[0.99]"
                                >
                                  <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
                                  <span>{getCertificateStrings(locale).viewCertificateBtn}</span>
                                </button>

                                <div className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl lg:rounded-3xl">
                                  <div className="flex items-center justify-between mb-2">
                                    <label className="text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                      <span>{t.accountIdLabel}</span>
                                    </label>
                                    {showCompanyId && (
                                      <span className="text-[10px] text-amber-600 font-bold animate-pulse">
                                        {t.autoHidesIn10s}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl font-mono font-black text-xs sm:text-sm text-slate-800 flex items-center justify-between tracking-wider select-all overflow-hidden">
                                      {showCompanyId ? (
                                        <span className="text-slate-900 font-black">{currentUser?.id || '—'}</span>
                                      ) : (
                                        <span className="text-slate-300 font-bold select-none">••••••••••••••••</span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={handleToggleShowCompanyId}
                                      className={`px-3 py-3 rounded-xl border-2 transition-all flex items-center justify-center gap-1.5 font-black text-xs uppercase cursor-pointer ${
                                        showCompanyId
                                          ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md'
                                          : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800'
                                      }`}
                                      title={showCompanyId ? t.hideId : t.showId}
                                    >
                                      {showCompanyId ? <EyeOff size={16} /> : <Eye size={16} />}
                                      <span className="hidden sm:inline">
                                        {showCompanyId ? t.hideId : t.showId}
                                      </span>
                                    </button>
                                    {showCompanyId && currentUser?.id && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(currentUser.id);
                                          setCopiedId(true);
                                          setTimeout(() => setCopiedId(false), 2000);
                                        }}
                                        className="p-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-all flex items-center justify-center cursor-pointer"
                                        title={t.copyId}
                                      >
                                        {copiedId ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Botão de Ativar / Desativar Som do Push */}
                                <div className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl lg:rounded-3xl">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                        pushSoundEnabled 
                                          ? 'bg-amber-500/15 text-amber-600 border border-amber-500/30' 
                                          : 'bg-slate-200 text-slate-500 border border-slate-300'
                                      }`}>
                                        {pushSoundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                                      </div>
                                      <div className="min-w-0">
                                        <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                                          {t.pushSoundLabel || 'Som de Notificações'}
                                        </label>
                                        <p className="text-[11px] font-bold text-slate-500 leading-tight mt-0.5">
                                          {pushSoundEnabled 
                                            ? (t.pushSoundActiveDesc || 'Som ativado para novos alertas') 
                                            : (t.pushSoundMutedDesc || 'Notificações em modo silencioso')}
                                        </p>
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={handleTogglePushSound}
                                      className={`px-4 py-2.5 rounded-xl border-2 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                                        pushSoundEnabled
                                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm hover:bg-emerald-700 active:scale-95'
                                          : 'bg-slate-200 border-slate-300 text-slate-800 hover:bg-slate-300 active:scale-95'
                                      }`}
                                      title={pushSoundEnabled ? (t.pushSoundDisabled || 'Desativar Som') : (t.pushSoundEnabled || 'Ativar Som')}
                                    >
                                      {pushSoundEnabled ? (
                                        <>
                                          <Check size={16} className="text-emerald-200" />
                                          <span className="whitespace-nowrap">{t.pushSoundEnabled || 'Som Ativado'}</span>
                                        </>
                                      ) : (
                                        <>
                                          <VolumeX size={16} className="text-slate-600" />
                                          <span className="whitespace-nowrap">{t.pushSoundDisabled || 'Som Desativado'}</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>

                                {/* Estado e Ativação de Notificações Push neste Dispositivo */}
                                <div className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl lg:rounded-3xl">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                        notificationPermission === 'granted' && devicePushStatus?.hasWebSubscription
                                          ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                                          : notificationPermission === 'denied'
                                            ? 'bg-red-500/15 text-red-600 border border-red-500/30'
                                            : 'bg-amber-500/15 text-amber-600 border border-amber-500/30'
                                      }`}>
                                        {notificationPermission === 'denied' ? <Lock size={20} /> : <Bell size={20} />}
                                      </div>
                                      <div className="min-w-0">
                                        <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                                          {dpt.sectionTitle}
                                        </label>
                                        <p className="text-[11px] font-bold text-slate-500 leading-tight mt-0.5">
                                          {isIosNonStandaloneBrowser
                                            ? dpt.iosDesc
                                            : notificationPermission === 'denied'
                                              ? dpt.deniedDesc
                                              : (notificationPermission === 'granted' && devicePushStatus?.hasWebSubscription)
                                                ? dpt.activeDesc
                                                : (devicePushStatus?.lastError
                                                  ? dpt.pendingError(devicePushStatus.lastError)
                                                  : dpt.inactiveDesc)}
                                        </p>
                                      </div>
                                    </div>

                                    {notificationPermission === 'denied' ? (
                                      <button
                                        type="button"
                                        onClick={() => setShowUnblockGuideModal(true)}
                                        className="px-4 py-2.5 rounded-xl border-2 bg-amber-500 border-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 hover:bg-amber-400 active:scale-95"
                                      >
                                        <Lock size={15} />
                                        <span className="whitespace-nowrap">{dpt.howToUnblockBtn}</span>
                                      </button>
                                    ) : (notificationPermission === 'granted' && devicePushStatus?.hasWebSubscription) ? (
                                      <button
                                        type="button"
                                        disabled={isSyncingDevicePush}
                                        onClick={async () => {
                                          await handleRequestPushPermission();
                                          if (currentUser?.id) {
                                            fetch('/api/push/notify-user', {
                                              method: 'POST',
                                              headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                                              body: JSON.stringify({
                                                companyId: currentUser.id,
                                                email: currentUser.email,
                                                title: dpt.testPushTitle,
                                                body: dpt.testPushBody,
                                                sourceLang: locale
                                              })
                                            }).catch(() => {});
                                          }
                                        }}
                                        className="px-4 py-2.5 rounded-xl border-2 bg-emerald-600 border-emerald-600 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 hover:bg-emerald-700 active:scale-95 disabled:opacity-60"
                                      >
                                        <Check size={15} />
                                        <span className="whitespace-nowrap">{isSyncingDevicePush ? dpt.syncingBtn : dpt.testInBarBtn}</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={isSyncingDevicePush}
                                        onClick={handleRequestPushPermission}
                                        className="px-4 py-2.5 rounded-xl border-2 bg-slate-900 border-slate-900 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 hover:bg-slate-800 active:scale-95 disabled:opacity-60"
                                      >
                                        <Bell size={15} />
                                        <span className="whitespace-nowrap">{isSyncingDevicePush ? dpt.activatingBtn : (isIosNonStandaloneBrowser ? dpt.installAppIosBtn : dpt.activateNotificationsBtn)}</span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                              </div>
                            )}

                            {isMonthlyPdfBackupTester && currentUser && (
                              <MonthlyPdfBackupCard
                                company={currentUser}
                                budgets={budgets}
                                locale={locale}
                                currencyCode={currencyCode}
                                activeQrCode={settingsQrCode || currentUser.qrCode}
                                compact
                              />
                            )}
                         </div>
                         <div className="space-y-6 lg:space-y-8">
                            <div><label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2">{t.companyLabel} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}</label><input disabled={isSettingsLocked} type="text" value={settingsCompanyName || ''} onChange={e => setSettingsCompanyName(e.target.value)} className={`w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base ${isSettingsLocked ? 'opacity-50' : 'focus:border-slate-900'}`} /></div>
                            <div><label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2">{t.fiscalAddress} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}</label><input disabled={isSettingsLocked} type="text" value={settingsAddress || ''} onChange={e => setSettingsAddress(e.target.value)} className={`w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base ${isSettingsLocked ? 'opacity-50' : 'focus:border-slate-900'}`} /></div>
                            <div><label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2">{t.nifLabel} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}</label><input disabled={isSettingsLocked} type="text" value={settingsNif || ''} onChange={e => setSettingsNif(e.target.value)} className={`w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base ${isSettingsLocked ? 'opacity-50' : 'focus:border-slate-900'}`} /></div>
                            <div><label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2">{t.phone} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}</label><input disabled={isSettingsLocked} type="text" value={settingsPhone || ''} onChange={e => setSettingsPhone(e.target.value)} className={`w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base ${isSettingsLocked ? 'opacity-50' : 'focus:border-slate-900'}`} /></div>
                            
                            <div><label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2">{t.websiteLabel} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}</label><input disabled={isSettingsLocked} type="url" placeholder="https://www.exemplo.com" value={settingsWebsite || ''} onChange={e => setSettingsWebsite(e.target.value)} className={`w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base ${isSettingsLocked ? 'opacity-50' : 'focus:border-slate-900'}`} /></div>
                             
                             <div>
                              <label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3 flex items-center gap-2">
                                {t.pdfTemplateLabel} {isSettingsLocked && <Lock size={10} className="text-amber-500" />}
                              </label>
                              <select 
                                disabled={isSettingsLocked}
                                value={settingsPdfTemplate}
                                onChange={e => setSettingsPdfTemplate(e.target.value as PdfTemplate)}
                                className={`w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base appearance-none cursor-pointer ${isSettingsLocked ? 'opacity-50' : 'focus:border-slate-900'}`}
                              >
                                <option value="default">{t.pdfTemplateDefault}</option>
                                <option value="blue_modern">{t.pdfTemplateBlue}</option>
                                <option value="green_professional">{t.pdfTemplateGreen}</option>
                                <option value="light_blue_clean">{t.pdfTemplateLightBlue}</option>
                                <option value="dark_elegant">{t.pdfTemplateDark}</option>
                                <option value="modern_v2">{t.pdfTemplateModernV2}</option>
                              </select>
                            </div>

                            <div className="pt-4 lg:pt-6"><button onClick={handleSaveSettings} className="w-full py-5 lg:py-6 bg-slate-900 text-white rounded-2xl lg:rounded-[2rem] font-black text-lg lg:text-xl hover:bg-slate-800 shadow-2xl disabled:opacity-30">{t.saveChanges}</button></div>
                             
                             <div className="pt-8 lg:pt-12 border-t border-slate-100 mt-8 lg:mt-12">
                               <h3 className="text-lg lg:text-xl font-black text-slate-900 mb-6 uppercase tracking-tighter italic">{t.resetPasswordTitle}</h3>
                               <div className="space-y-4 lg:space-y-6">
                                 <div>
                                   <label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3">{t.newPasswordLabel}</label>
                                   <input type="password" value={newPassword || ''} onChange={e => setNewPassword(e.target.value)} className="w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base focus:border-slate-900" />
                                 </div>
                                 <div>
                                   <label className="block text-[10px] lg:text-xs font-black text-slate-400 uppercase tracking-widest mb-2 lg:mb-3">{t.confirmPasswordLabel}</label>
                                   <input type="password" value={confirmPassword || ''} onChange={e => setConfirmPassword(e.target.value)} className="w-full px-5 lg:px-6 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold transition-all text-sm lg:text-base focus:border-slate-900" />
                                 </div>
                                 <button onClick={handleChangePassword} className="w-full py-4 lg:py-5 bg-slate-100 text-slate-900 rounded-xl lg:rounded-2xl font-black text-base lg:text-lg hover:bg-slate-200 transition-all">{t.saveChanges}</button>
                               </div>
                             </div>

                             
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>
          {showPaymentManager && selectedBudget && <PaymentManager locale={locale} currencyCode={currencyCode} budget={selectedBudget} plan={currentUser?.plan || PlanType.FREE} onUpgrade={() => { setShowPaymentManager(false); setActiveTab('plans'); }} onSave={(updated) => { handleSaveBudget(updated); setSelectedBudget(updated); }} onClose={() => setShowPaymentManager(false)} />}
          {showExpenseManager && selectedBudget && <ExpenseManager locale={locale} currencyCode={currencyCode} budget={selectedBudget} plan={currentUser?.plan || PlanType.FREE} onUpgrade={() => { setShowExpenseManager(false); setActiveTab('plans'); }} onSave={(updated) => { handleSaveBudget(updated); setSelectedBudget(updated); }} onClose={() => setShowExpenseManager(false)} />}
          {showSupplyListManager && selectedBudget && (
            <SupplyListManager 
              locale={locale} 
              currencyCode={currencyCode} 
              budget={selectedBudget} 
              plan={currentUser?.plan || PlanType.FREE} 
              onUpgrade={() => { setShowSupplyListManager(false); setActiveTab('plans'); }} 
              onSave={(updated) => { handleSaveBudget(updated); setSelectedBudget(updated); }} 
              onClose={() => setShowSupplyListManager(false)} 
            />
          )}
          {pdfExportModalBudget && currentUser && (
            <PdfExportModal
              isOpen={!!pdfExportModalBudget}
              onClose={() => setPdfExportModalBudget(null)}
              budget={pdfExportModalBudget.budget}
              company={currentUser}
              currentLocale={locale}
              currencyCode={currencyCode}
              initialDocumentType={pdfExportModalBudget.docType}
              onPdfGenerated={() => {
                if (currentUser.plan === PlanType.FREE) {
                  incrementPdfDownloadCount(currentUser.id);
                }
              }}
              onUpgrade={() => {
                setPdfExportModalBudget(null);
                setActiveTab('plans');
              }}
              freePdfLimitReached={
                currentUser.plan === PlanType.FREE && getPdfDownloadCount(currentUser.id) >= FREE_PDF_LIMIT
              }
            />
          )}
          <button onClick={() => { if (currentUser) { setShowSupportChat(true); setUnreadCount(0); markMessagesAsRead(currentUser.id, 'user'); setMessages(getMessages(currentUser.id)); } }} className="fixed bottom-8 right-8 w-16 h-16 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all z-[40]"><div className="relative"><Headphones size={28} />{unreadCount > 0 && <span className="absolute -top-4 -right-4 bg-red-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-4 border-slate-50">{unreadCount}</span>}</div></button>
          {showSupportChat && currentUser && (
            <SupportChat 
              locale={locale} 
              company={currentUser} 
              messages={messages}
              onSendMessage={(msg) => {
                setMessages(prev => {
                  const exists = prev.some(m => String(m.id) === String(msg.id));
                  if (exists) return prev.map(m => String(m.id) === String(msg.id) ? msg : m);
                  return [...prev, msg];
                });
              }}
              onClose={() => { 
                setShowSupportChat(false); 
                markMessagesAsRead(currentUser.id, 'user'); 
              }} 
            />
          )}
          
          {showSupportGreeting && !showSupportChat && (
            <div className="fixed bottom-28 right-8 z-[40] animate-in slide-in-from-bottom-4 fade-in duration-500">
              <div className="bg-white text-slate-900 p-6 rounded-[2rem] shadow-2xl border border-slate-100 max-w-xs relative">
                <button 
                  onClick={() => setShowSupportGreeting(false)} 
                  className="absolute -top-2 -right-2 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-slate-800 transition-all"
                >
                  <X size={14} />
                </button>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-amber-500 text-slate-900 rounded-full flex items-center justify-center shrink-0">
                    <MessageSquare size={20} />
                  </div>
                  <p className="text-sm font-bold leading-relaxed">{t.supportGreeting}</p>
                </div>
                <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white border-r border-b border-slate-100 rotate-45"></div>
              </div>
            </div>
          )}
          
          {isProcessingPayment && (
            <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/90 backdrop-blur-xl animate-in fade-in duration-500">
              <div className="bg-white p-16 rounded-[4rem] shadow-2xl max-w-2xl w-full text-center space-y-10 transform animate-in zoom-in-95 duration-500 border border-slate-100">
                <div className="w-32 h-32 bg-amber-50 text-amber-500 rounded-[2.5rem] flex items-center justify-center mx-auto animate-bounce shadow-inner">
                  <ShieldCheck size={64} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-4xl font-black text-slate-900 leading-tight tracking-tighter">
                    {t.stripeSecurePayment}
                  </h3>
                  <p className="text-slate-500 text-xl font-bold">
                    {t.redirecting}
                  </p>
                </div>
                <div className="space-y-6">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 border-8 border-amber-500/10 border-t-amber-500 rounded-full animate-spin" />
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden max-w-xs mx-auto">
                    <div className="h-full bg-amber-500 animate-[progress_8s_linear_forwards]" />
                  </div>
                </div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Powered by Stripe & Átrios Security
                </p>
              </div>
              <style>{`
                @keyframes progress {
                  0% { width: 0%; }
                  100% { width: 100%; }
                }
              `}</style>
            </div>
          )}

          {/* Modal Vêm Aí Novidades - Vagas de Trabalho */}
          {showJobsComingSoonModal && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
              <div className="w-full max-w-md bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-100 relative overflow-hidden text-slate-900 animate-in zoom-in-95 duration-300">
                <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 blur-3xl rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-orange-500/10 blur-3xl rounded-full pointer-events-none" />

                <button 
                  onClick={() => setShowJobsComingSoonModal(false)}
                  className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  title={sys.closeLabel}
                >
                  <X size={20} />
                </button>

                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-tr from-amber-500 to-amber-400 rounded-3xl flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/25">
                      <HardHat size={38} className="text-slate-950" />
                    </div>
                    <div className="absolute -top-1.5 -right-1.5 w-7 h-7 bg-slate-900 text-amber-400 rounded-full flex items-center justify-center shadow-md animate-bounce">
                      <Sparkles size={14} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 text-[10px] font-black uppercase tracking-wider border border-amber-500/20">
                      <Sparkles size={12} /> {sys.jobsComingSoonBadge}
                    </span>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                      {sys.jobsModalTitle}
                    </h3>
                    <p className="text-[11px] font-black text-amber-600 uppercase tracking-widest">
                      {sys.jobsModalSubtitle}
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl text-left space-y-2 text-xs text-slate-600 leading-relaxed font-medium w-full">
                    <p>{sys.jobsModalDesc1}</p>
                    <p className="text-slate-500">{sys.jobsModalDesc2}</p>
                  </div>

                  <button
                    onClick={() => setShowJobsComingSoonModal(false)}
                    className="w-full py-3.5 px-6 bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-wider text-xs rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    {sys.jobsModalBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal Informativo de Confirmação de Logout */}
          {showLogoutConfirmModal && (
            <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
              <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 relative overflow-hidden text-slate-900 animate-in zoom-in-95 duration-300">
                <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 blur-3xl rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-rose-500/10 blur-3xl rounded-full pointer-events-none" />

                <button 
                  onClick={() => setShowLogoutConfirmModal(false)}
                  className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  title={sys.closeLabel}
                >
                  <X size={20} />
                </button>

                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-tr from-amber-400 via-amber-500 to-rose-500 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-amber-500/25">
                      <Gift size={38} className="text-white animate-pulse" />
                    </div>
                    <div className="absolute -top-1.5 -right-1.5 w-7 h-7 bg-slate-900 text-amber-400 rounded-full flex items-center justify-center shadow-md animate-bounce">
                      <Sparkles size={14} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-wider border border-amber-200/80">
                      <Sparkles size={12} className="text-amber-500" /> {sys.logoutExclusiveBadge}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      {t.logoutConfirmTitle}
                    </h3>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50/80 to-orange-50/80 border border-amber-200/70 p-4.5 rounded-2xl text-left space-y-2.5 text-xs text-slate-700 leading-relaxed font-medium w-full shadow-inner">
                    <p className="font-bold text-slate-900 leading-snug">
                      {t.logoutConfirmMessage}
                    </p>
                    
                    <div className="pt-2 border-t border-amber-200/60 space-y-2">
                      <p className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-ping" />
                        {sys.logoutKeepActiveNote}
                      </p>

                      <div className="p-2.5 bg-emerald-50/90 border border-emerald-200/80 rounded-xl flex items-start gap-2 text-[11px] text-emerald-900 leading-snug font-medium">
                        <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{t.logoutConfirmSafetyNote}</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full space-y-2.5 pt-2">
                    <button
                      onClick={() => setShowLogoutConfirmModal(false)}
                      className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black uppercase tracking-wider text-xs rounded-2xl transition-all shadow-lg shadow-emerald-600/25 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 size={16} className="text-white" />
                      {t.logoutConfirmKeep}
                    </button>

                    <button
                      onClick={forceLogout}
                      className="w-full py-2.5 px-5 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold text-xs rounded-2xl transition-all border border-slate-200 hover:border-rose-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut size={14} />
                      {t.logoutConfirmExit}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
    </>
  );
};

export default App;