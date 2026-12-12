import React, { useState, useEffect, useMemo, useRef } from 'react';
import EmojiPicker, { EmojiClickData, Theme as EmojiTheme } from 'emoji-picker-react';
import { 
  Users, 
  TrendingUp, 
  ShieldCheck, 
  Calendar, 
  ArrowLeft,
  Bell,
  Palette,
  Upload,
  Trash2,
  CheckCircle,
  XCircle,
  X,
  Lock,
  Unlock,
  AlertCircle,
  MessageSquare,
  Send,
  Loader2,
  Ticket,
  Percent,
  LayoutDashboard,
  Package,
  ArrowUpRight,
  ArrowRight,
  Search,
  Zap,
  Settings,
  UserPlus,
  Ban,
  BarChart3,
  Plus,
  Crown,
  CreditCard,
  Download,
  Globe,
  ShoppingBag,
  Smartphone,
  PieChart as PieChartIcon,
  Clock,
  Activity,
  Key,
  HardHat,
  MapPin,
  Euro,
  Phone,
  LogOut,
  Code,
  Eye,
  User,
  Mail,
  FileText,
  Award,
  Briefcase,
  Film,
  Video,
  Wrench,
  Hammer,
  Sparkles,
  Layers,
  Database,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Menu,
  QrCode,
  Copy,
  Check,
  Store as StoreIcon
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Company, PlanType, AudienceType, GlobalNotification, SupportMessage, Transaction, Coupon, StoreOrder, Product, CustomOrderRequest, PushNotification, JobOffer, JobOfferStatus, Candidate, ClientServiceRequest, ServiceCategory, AffiliateType, AffiliateWithDashboard, AffiliateReferral, AffiliateSubscriptionStatus } from '../types';
import { generateCompanyQrCode, generateQrCodeForUrl, getAppPublicOrigin } from '../services/qrcode';
import { 
  getStoredCompanies, 
  saveCompany, 
  removeCompany,
  getGlobalNotifications, 
  saveGlobalNotifications, 
  getMessages, 
  saveMessage, 
  markMessagesAsRead,
  getTransactions,
  saveTransaction,
  getCoupons,
  saveCoupon,
  removeCoupon,
  getStoreOrders,
  deleteStoreOrder,
  getStoredCustomOrders,
  getProducts,
  saveProduct,
  deleteProduct,
  generateShortId,
  mapCompanyFromSupabase,
  mapMessageFromSupabase,
  mapOrderFromSupabase,
  mapCustomOrderFromSupabase,
  mapBudgetFromSupabase,
  getStoredJobOffers,
  saveJobOffer,
  updateJobOfferStatus,
  deleteJobOffer,
  mapJobOfferFromSupabase,
  mapJobOfferToSupabasePayload,
  safeSetItem,
  getStoredCandidates,
  saveCandidate,
  deleteCandidate,
  mapCandidateFromSupabase,
  notifyJobOwnerNewCandidate,
  getStoredClientRequests,
  fetchClientRequestsFromSupabase,
  saveClientServiceRequest,
  deleteClientServiceRequest
} from '../services/storage';
import { supabase, testTableAccess, safeFetch, syncToCloud } from '../services/supabase';
import { Locale, translations } from '../translations';
import { LOCALE_OPTIONS } from './landingExtendedTranslations';
import { translateMessage, translateChatMessageCached, getCachedChatTranslation, normalizeChatLang } from '../services/gemini';
import { MasterHeroVideoSettings } from './MasterHeroVideoSettings';
import { MasterIntroBannersSettings } from './MasterIntroBannersSettings';
import { MasterBackupManager } from './MasterBackupManager';
import { MasterAppUpdateManager } from './MasterAppUpdateManager';
import { getAffiliateStrings } from './affiliateTranslations';
import { getAffiliateRegulationStrings } from './affiliateRegulationTranslations';
import { AffiliateRegulationModal } from './AffiliateRegulationModal';
import { getMasterStrings } from './masterTranslations';
import { registerPushSubscription, triggerInAppPush, triggerPushNotificationSubmit } from '../services/pushService';
import { getAuthHeaders, getAuthEmail } from '../services/authSession';

const MASTER_PANEL_EMAILS = ['atriossoftware@gmail.com', 'jeferson.goes36@gmail.com', 'izarellebraga@gmail.com'];
const isMasterPanelEmail = (email?: string | null): boolean =>
  Boolean(email && MASTER_PANEL_EMAILS.includes(String(email).toLowerCase().trim()));

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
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

const getActiveMasterEmail = (): string => {
  const fromAuth = getAuthEmail();
  if (fromAuth) return fromAuth;
  try {
    const stored = localStorage.getItem('atrios_master_email');
    if (stored && stored.trim()) return stored.trim().toLowerCase();
  } catch {}
  return 'jeferson.goes36@gmail.com';
};

const registerMasterPushSubscription = async (locale?: string) => {
  return await registerPushSubscription({
    companyId: 'master',
    plan: 'master',
    role: 'master',
    email: getActiveMasterEmail(),
    name: 'Master Admin',
    locale
  });
};

interface MasterPanelProps {
  onLogout: () => void;
  locale: Locale;
  onLocaleChange?: (locale: Locale) => void;
}

const MasterPanel: React.FC<MasterPanelProps> = ({ onLogout, locale, onLocaleChange }) => {
  const t = translations[locale];
  const at = useMemo(() => getAffiliateStrings(locale), [locale]);
  const mt = useMemo(() => getMasterStrings(locale), [locale]);
  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'users' | 'affiliates' | 'notifications' | 'messages' | 'coupons' | 'store' | 'products' | 'push' | 'jobs' | 'hero_video' | 'banners' | 'client_requests' | 'backup' | 'app_update'>('home');
  const [mobileNavOpen, setMobileNavOpen] = useState(true);
  const [newUsersSeenAt, setNewUsersSeenAt] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('atrios_master_seen_new_users_at');
      const num = saved ? parseInt(saved, 10) : 0;
      return isNaN(num) ? 0 : num;
    } catch {
      return 0;
    }
  });
  const markNewUsersAsSeen = () => {
    const now = Date.now();
    setNewUsersSeenAt(now);
    try {
      localStorage.setItem('atrios_master_seen_new_users_at', String(now));
    } catch {}
  };

  // Affiliates Management State
  const [affiliatesList, setAffiliatesList] = useState<AffiliateWithDashboard[]>([]);
  const affiliatesListRef = useRef<AffiliateWithDashboard[]>([]);
  affiliatesListRef.current = affiliatesList;
  const [affiliateChatMessages, setAffiliateChatMessages] = useState<SupportMessage[]>([]);
  const affiliateChatMessagesRef = useRef<SupportMessage[]>([]);
  affiliateChatMessagesRef.current = affiliateChatMessages;
  const [affiliatesLoading, setAffiliatesLoading] = useState(false);
  const [affiliatesSearch, setAffiliatesSearch] = useState('');
  const [selectedAffiliateDetail, setSelectedAffiliateDetail] = useState<AffiliateWithDashboard | null>(null);
  const [selectedAffiliateQr, setSelectedAffiliateQr] = useState('');
  const [affiliateDetailCopied, setAffiliateDetailCopied] = useState<'code' | 'link' | 'payout' | null>(null);
  const [affiliatePublicOrigin, setAffiliatePublicOrigin] = useState<string>(
    typeof window !== 'undefined' ? window.location.origin : 'https://atrios.app'
  );
  const [showCreateAffiliateModal, setShowCreateAffiliateModal] = useState(false);
  const [newAffType, setNewAffType] = useState<AffiliateType>('individual');
  const [newAffName, setNewAffName] = useState('');
  const [newAffStoreName, setNewAffStoreName] = useState('');
  const [newAffEmail, setNewAffEmail] = useState('');
  const [newAffPhone, setNewAffPhone] = useState('');
  const [newAffDocument, setNewAffDocument] = useState('');
  const [newAffPassword, setNewAffPassword] = useState('');
  const [newAffLocale, setNewAffLocale] = useState<Locale>(locale);
  const [newAffCommissionRate, setNewAffCommissionRate] = useState('20');
  const [isCreatingAffiliate, setIsCreatingAffiliate] = useState(false);
  const [createAffiliateError, setCreateAffiliateError] = useState<string | null>(null);
  const [createAffiliateSuccess, setCreateAffiliateSuccess] = useState<string | null>(null);
  const [affCommissionRateInput, setAffCommissionRateInput] = useState('20');
  const [savingCommissionSettings, setSavingCommissionSettings] = useState(false);
  const [commissionSaveMsg, setCommissionSaveMsg] = useState<string | null>(null);
  const [commissionPayNoteMap, setCommissionPayNoteMap] = useState<Record<string, string>>({});
  const [payingReferralId, setPayingReferralId] = useState<string | null>(null);
  const [payingAllCommissions, setPayingAllCommissions] = useState(false);
  const [showAffRegulationModal, setShowAffRegulationModal] = useState(false);
  const [activeNotifications, setActiveNotifications] = useState<GlobalNotification[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [targetAudience, setTargetAudience] = useState<AudienceType>('all');
  
  // Client Service Requests (Obras & Clientes) State for Master
  const [clientRequestsList, setClientRequestsList] = useState<ClientServiceRequest[]>([]);
  const [clientRequestStatusFilter, setClientRequestStatusFilter] = useState<'all' | string>('all');
  const [clientRequestCategoryFilter, setClientRequestCategoryFilter] = useState<'all' | string>('all');
  const [clientRequestSearch, setClientRequestSearch] = useState('');
  const [selectedClientRequestModal, setSelectedClientRequestModal] = useState<ClientServiceRequest | null>(null);
  
  // Job Offers State for Master
  const [jobOffers, setJobOffers] = useState<JobOffer[]>([]);
  const [jobStatusFilter, setJobStatusFilter] = useState<'all' | JobOfferStatus>('all');
  const [jobSearch, setJobSearch] = useState('');
  const [jobFeedbackModal, setJobFeedbackModal] = useState<{ id: string; status: JobOfferStatus; companyId: string; specialty?: string; title: string } | null>(null);
  const [jobFeedbackText, setJobFeedbackText] = useState('');
  
  // Candidates and JSON draft state
  const [candidatesList, setCandidatesList] = useState<Candidate[]>([]);
  const [candidateJsonInputs, setCandidateJsonInputs] = useState<Record<string, string>>({});
  const candidateJsonInputsRef = useRef<Record<string, string>>({});
  candidateJsonInputsRef.current = candidateJsonInputs;
  const [selectedCandidatePreview, setSelectedCandidatePreview] = useState<Partial<Candidate> | null>(null);
  
  // Custom Push notifications composer states
  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');
  const [showEmojiPickerFor, setShowEmojiPickerFor] = useState<'title' | 'body' | null>(null);
  const [pushAudience, setPushAudience] = useState<AudienceType>('all');
  const globalPushChannelRef = useRef<any>(null);
  const [pushHistory, setPushHistory] = useState<PushNotification[]>(() => {
    try {
      const stored = localStorage.getItem('atrios_push_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [scheduledPushes, setScheduledPushes] = useState<any[]>([]);

  const loadScheduledPushes = () => {
    fetch('/api/push/scheduled', { headers: getAuthHeaders() })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setScheduledPushes(data.scheduled || []);
        }
      })
      .catch(err => {
        console.error('Error loading scheduled pushes:', err);
      });
  };

  useEffect(() => {
    if (activeTab === 'push') {
      loadScheduledPushes();
    }
  }, [activeTab]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [serverLastSeenMap, setServerLastSeenMap] = useState<Record<string, string>>({});
  const [realtimeOnlineKeys, setRealtimeOnlineKeys] = useState<Record<string, boolean>>({});
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [storeOrders, setStoreOrders] = useState<StoreOrder[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrderRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Product Form State
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productName, setProductName] = useState('');
  const [productCode, setProductCode] = useState('');
  const [productCategory, setProductCategory] = useState('Branding');
  const [productDescription, setProductDescription] = useState('');
  const [productPrice, setProductPrice] = useState<number | ''>('');
  const [productImage, setProductImage] = useState<string | null>(null);
  const [additionalProductImages, setAdditionalProductImages] = useState<string[]>([]);
  
  const [lastMessageAlert, setLastMessageAlert] = useState<{name: string, content: string, companyId?: string} | null>(null);
  const [lastUnlockAlert, setLastUnlockAlert] = useState<string | null>(null);
  
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied'
  );

  const requestPushPermission = async () => {
    if (!('Notification' in window)) {
      alert(mt.pushNotSupported);
      return;
    }
    const perm = await Notification.requestPermission();
    setPushPermission(perm);
    if (perm === 'granted') {
      try {
        window.dispatchEvent(new Event('atrios_push_permission_updated'));
      } catch {}
      triggerPushNotificationSubmit(
        "Átrios App",
        "Perfeito! Notificações com o logo oficial da Átrios ativadas com sucesso. 🎉",
        { targetLocale: localeRef.current, sourceLang: 'pt' }
      );
      await registerMasterPushSubscription(localeRef.current);
    } else if (perm === 'denied') {
      alert(mt.pushDeniedAlert);
    }
  };

  useEffect(() => {
    if (pushPermission === 'granted') {
      registerMasterPushSubscription(locale);
    }
  }, [pushPermission, locale]);

  const testPushNotification = async () => {
    if (pushPermission !== 'granted') {
      requestPushPermission();
      return;
    }
    triggerPushNotificationSubmit(
      "Teste de Notificação 🏗️",
      "Esta é uma demonstração de como as notificações com o logotipo oficial do Átrios aparecem no seu telemóvel!",
      { targetLocale: localeRef.current, sourceLang: 'pt' }
    );
    try {
      await fetch('/api/push/notify-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'test',
          details: {
            title: "Átrios Master 🏗️",
            body: "Teste de notificação recebido com sucesso no seu telemóvel/computador!",
            sourceLang: 'pt'
          }
        })
      });
    } catch (e) {
      console.warn('Erro ao disparar teste push remoto:', e);
    }
  };

  const prevUnlockCount = useRef(0);
  const prevUnreadCount = useRef(0);
  const prevCompaniesCount = useRef(0);
  const prevBudgetsCount = useRef(0);
  const companiesRef = useRef<Company[]>([]);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const selectedCompanyIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedCompanyIdRef.current = selectedCompanyId;
  }, [selectedCompanyId]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [masterChatTranslations, setMasterChatTranslations] = useState<Record<string, string>>({});
  const [newMessage, setNewMessage] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [chatUserSearch, setChatUserSearch] = useState('');
  const [chatFilterType, setChatFilterType] = useState<'all' | 'users' | 'affiliates'>('all');
  const chatMessagesContainerRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Traduz automaticamente as mensagens enviadas pelos utilizadores para o idioma ativo no painel Master
  useEffect(() => {
    let cancelled = false;
    const masterShort = normalizeChatLang(locale);
    const userMsgs = messages.filter(m => m.senderRole === 'user' && m.content?.trim());
    if (userMsgs.length === 0) return;

    const initialHits: Record<string, string> = {};
    const toTranslate: SupportMessage[] = [];

    userMsgs.forEach((m) => {
      const key = `${m.id}::${masterShort}`;
      if (masterShort === 'pt' && m.translatedContent && m.translatedContent !== m.content) {
        initialHits[key] = m.translatedContent;
        return;
      }
      const cached = getCachedChatTranslation(m.id, locale, m.content);
      if (cached) {
        initialHits[key] = cached;
      } else {
        toTranslate.push(m);
      }
    });

    if (Object.keys(initialHits).length > 0) {
      setMasterChatTranslations(prev => ({ ...prev, ...initialHits }));
    }

    if (toTranslate.length > 0) {
      Promise.all(
        toTranslate.map(async (m) => {
          const key = `${m.id}::${masterShort}`;
          const translated = await translateChatMessageCached(m.id, m.content, locale, 'auto');
          return { key, translated };
        })
      ).then((results) => {
        if (cancelled) return;
        const updates: Record<string, string> = {};
        results.forEach(({ key, translated }) => {
          if (translated) updates[key] = translated;
        });
        if (Object.keys(updates).length > 0) {
          setMasterChatTranslations(prev => ({ ...prev, ...updates }));
        }
      }).catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [messages, locale]);

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [manualUserName, setManualUserName] = useState('');
  const [manualUserEmail, setManualUserEmail] = useState('');
  const [manualUserPass, setManualUserPass] = useState('');
  const [manualUserPlan, setManualUserPlan] = useState<PlanType>(PlanType.PREMIUM_MONTHLY);
  const [manualProofPreview, setManualProofPreview] = useState<string | null>(null);
  const [showProofModal, setShowProofModal] = useState<string | null>(null);
  const [showDurationModal, setShowDurationModal] = useState<Company | null>(null);
  const [showResetPassModal, setShowResetPassModal] = useState<Company | null>(null);
  const [showNotesModal, setShowNotesModal] = useState<Company | null>(null);
  const [notesTextValue, setNotesTextValue] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRefundFilter, setUserRefundFilter] = useState<'all' | 'eligible' | 'expired'>('all');
  const [refundCheckCompany, setRefundCheckCompany] = useState<Company | null>(null);
  const [isRecordingManualRefund, setIsRecordingManualRefund] = useState(false);
  const [newPassValue, setNewPassValue] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState(10);

  const handleDownloadImage = (base64: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = base64;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAffiliateThreadId = (id?: string | null) => Boolean(id && String(id).startsWith('affiliate_'));
  const getAffiliateIdFromThread = (id: string) => String(id).replace(/^affiliate_/, '');

  const buildAffiliateThreadMessages = (
    affId: string,
    overrideAffMsgs?: SupportMessage[]
  ): SupportMessage[] => {
    const targetCompId = `affiliate_${affId}`;
    const map = new Map<string, SupportMessage>();
    const addList = (list: SupportMessage[]) => {
      list.forEach((m: any) => {
        if (!m?.id) return;
        const mComp = String(m.companyId || '');
        const mAff = String(m.affiliateId || '');
        if (mComp !== targetCompId && mAff !== affId) return;
        const normalized: SupportMessage = {
          id: String(m.id),
          companyId: targetCompId,
          senderRole: m.senderRole === 'master' ? 'master' : 'user',
          content: String(m.content || ''),
          translatedContent: m.translatedContent ? String(m.translatedContent) : undefined,
          timestamp: String(m.timestamp || new Date().toISOString()),
          read: Boolean(m.read)
        };
        const prev = map.get(normalized.id);
        if (!prev) {
          map.set(normalized.id, normalized);
        } else {
          map.set(normalized.id, {
            ...prev,
            ...normalized,
            read: Boolean(prev.read || normalized.read),
            translatedContent: normalized.translatedContent || prev.translatedContent
          });
        }
      });
    };
    addList(getMessages());
    addList(overrideAffMsgs ?? affiliateChatMessagesRef.current);
    return Array.from(map.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  };

  const loadAffiliateChats = async () => {
    try {
      const res = await fetch('/api/master/affiliates/chats', {
        headers: getAuthHeaders(),
        cache: 'no-store'
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && Array.isArray(data.messages)) {
        const normalized: SupportMessage[] = data.messages.map((m: any) => ({
          id: String(m.id),
          companyId: m.companyId ? String(m.companyId) : `affiliate_${m.affiliateId}`,
          senderRole: m.senderRole === 'master' ? 'master' : 'user',
          content: String(m.content || ''),
          translatedContent: m.translatedContent ? String(m.translatedContent) : undefined,
          timestamp: String(m.timestamp || new Date().toISOString()),
          read: Boolean(m.read)
        }));
        setAffiliateChatMessages(normalized);
        affiliateChatMessagesRef.current = normalized;

        const currentSelected = selectedCompanyIdRef.current;
        if (isAffiliateThreadId(currentSelected)) {
          const affId = getAffiliateIdFromThread(currentSelected!);
          setMessages(buildAffiliateThreadMessages(affId, normalized));
        }
      }
    } catch (err) {
      console.warn('Could not fetch master affiliate chats:', err);
    }
  };

  const loadAffiliates = async (silent = false) => {
    if (!silent) setAffiliatesLoading(true);
    try {
      const res = await fetch('/api/master/affiliates', {
        headers: getAuthHeaders(),
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.affiliates)) {
          setAffiliatesList(data.affiliates);
          setSelectedAffiliateDetail(prev => {
            if (!prev) return null;
            return data.affiliates.find((a: AffiliateWithDashboard) => a.id === prev.id) || null;
          });
        }
      }
    } catch (err) {
      console.warn('Could not fetch master affiliates:', err);
    } finally {
      if (!silent) setAffiliatesLoading(false);
    }
  };

  useEffect(() => {
    getAppPublicOrigin()
      .then(origin => {
        if (origin) setAffiliatePublicOrigin(origin);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedAffiliateDetail?.code) {
      setSelectedAffiliateQr('');
      return;
    }
    const url = `${affiliatePublicOrigin}/?ref=${encodeURIComponent(selectedAffiliateDetail.code)}`;
    let cancelled = false;
    generateQrCodeForUrl(url)
      .then(qr => {
        if (!cancelled && qr) setSelectedAffiliateQr(qr);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedAffiliateDetail?.id, selectedAffiliateDetail?.code, affiliatePublicOrigin]);

  useEffect(() => {
    if (selectedAffiliateDetail) {
      setAffCommissionRateInput(String(selectedAffiliateDetail.commissionRate ?? 20));
      setCommissionSaveMsg(null);
    }
  }, [selectedAffiliateDetail?.id, selectedAffiliateDetail?.commissionRate]);

  const loadData = async () => {
    setIsSyncing(true);
    void loadAffiliates(true);
    void loadAffiliateChats();
    try {
      setActiveNotifications(getGlobalNotifications());

      // Fetch server + Supabase cloud real-time presence map
      const serverPresenceMap: Record<string, string> = {};
      const mergePresenceEntry = (key: string | undefined | null, iso: string | undefined | null) => {
        if (!key || !iso) return;
        const ts = new Date(iso).getTime();
        if (isNaN(ts)) return;
        const existingTs = serverPresenceMap[key] ? new Date(serverPresenceMap[key]).getTime() : 0;
        if (ts > existingTs) {
          serverPresenceMap[key] = new Date(ts).toISOString();
        }
      };

      await Promise.all([
        fetch('/api/user/last-seen', { headers: getAuthHeaders(), cache: 'no-store' })
          .then(res => res.json())
          .then(pJson => {
            if (pJson?.success && pJson.lastSeenMap) {
              Object.entries(pJson.lastSeenMap).forEach(([k, v]) => {
                mergePresenceEntry(k, v as string);
              });
            }
          })
          .catch(err => console.warn("Could not fetch presence map:", err)),
        safeFetch<any[]>(
          supabase.from('app_settings').select('id, config_data, updated_at').like('id', 'presence_%')
        )
          .then(({ data }) => {
            if (!Array.isArray(data)) return;
            data.forEach((row) => {
              let parsed: any = null;
              try {
                parsed = typeof row.config_data === 'string' ? JSON.parse(row.config_data) : row.config_data;
              } catch {}
              const lastSeenAt = parsed?.lastSeenAt || row.updated_at;
              const cId = parsed?.companyId ? String(parsed.companyId).trim() : String(row.id || '').replace(/^presence_/, '').trim();
              const em = parsed?.email ? String(parsed.email).toLowerCase().trim() : '';
              if (cId) {
                mergePresenceEntry(cId, lastSeenAt);
                mergePresenceEntry(cId.toLowerCase(), lastSeenAt);
                mergePresenceEntry(cId.toUpperCase(), lastSeenAt);
              }
              if (em) mergePresenceEntry(em, lastSeenAt);
            });
          })
          .catch(() => {})
      ]);

      if (Object.keys(serverPresenceMap).length > 0) {
        setServerLastSeenMap(prev => {
          const updated = { ...prev };
          Object.entries(serverPresenceMap).forEach(([k, v]) => {
            const existingTs = updated[k] ? new Date(updated[k]).getTime() : 0;
            const newTs = new Date(v).getTime();
            if (newTs >= existingTs) updated[k] = v;
          });
          return updated;
        });
      }
    
    // Buscar empresas diretamente do Supabase para garantir que todos os usuários apareçam
    const { data: cloudCompanies, error: companiesError } = await safeFetch<Company[]>(supabase
      .from('companies')
      .select('*')
      .not('email', 'in', '("atriossoftware@gmail.com", "jeferson.goes36@gmail.com", "izarellebraga@gmail.com")'));
    
    if (companiesError) {
      console.warn("MasterPanel: Falha ao buscar empresas (Cloud). Usando cache local.", companiesError.message);
    }
    
    const localCompanies = getStoredCompanies().filter(c => !isMasterPanelEmail(c.email));
    const localMap = new Map(localCompanies.map(c => [c.id, c]));

    let rawCompanies: Company[] = [];
    if (cloudCompanies) {
      rawCompanies = [...cloudCompanies];
      // Apenas mesclar empresas locais criadas no último minuto (ainda não sincronizadas)
      const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
      localCompanies.forEach(lc => {
        const isVeryNew = lc.createdAt && lc.createdAt > oneMinuteAgo;
        if (isVeryNew && !rawCompanies.some(c => c.id === lc.id || (c.email && lc.email && c.email.toLowerCase().trim() === lc.email.toLowerCase().trim()))) {
          rawCompanies.push(lc);
        }
      });
    } else {
      rawCompanies = localCompanies;
    }

    // Mapear empresas garantindo que planos e expirações do Supabase sejam normalizados
    let allCompanies = await Promise.all(rawCompanies.map(async (company) => {
      const mapped = mapCompanyFromSupabase(company);
      const localComp = localMap.get(mapped.id);
      
      const possibleKeys = [
        mapped.id,
        mapped.id ? String(mapped.id).toLowerCase() : null,
        mapped.id ? String(mapped.id).toUpperCase() : null,
        mapped.email ? String(mapped.email).toLowerCase().trim() : null
      ].filter(Boolean) as string[];

      const validTimes: number[] = [];

      for (const key of possibleKeys) {
        if (serverPresenceMap[key]) {
          const t = new Date(serverPresenceMap[key]).getTime();
          if (!isNaN(t)) validTimes.push(t);
        }
      }

      const cloudTime = mapped.lastSeenAt || (mapped as any).last_seen_at;
      const localTime = localComp?.lastSeenAt || (localComp as any)?.last_seen_at;

      if (cloudTime && !isNaN(new Date(cloudTime).getTime())) validTimes.push(new Date(cloudTime).getTime());
      if (localTime && !isNaN(new Date(localTime).getTime())) validTimes.push(new Date(localTime).getTime());

      const existingInState = companiesRef.current?.find(c => c.id === mapped.id || (c.email && mapped.email && c.email.toLowerCase().trim() === mapped.email.toLowerCase().trim()));
      const stateTime = existingInState?.lastSeenAt || (existingInState as any)?.last_seen_at;
      if (stateTime && !isNaN(new Date(stateTime).getTime())) validTimes.push(new Date(stateTime).getTime());

      const maxTime = validTimes.length > 0 ? Math.max(...validTimes) : null;
      const bestLastSeen = maxTime ? new Date(maxTime).toISOString() : undefined;

      const dbUnlockReq = Boolean(mapped.unlockRequested || (mapped as any).unlock_requested || (mapped as any).unlockrequested);
      const dbCanEdit = Boolean(mapped.canEditSensitiveData || (mapped as any).can_edit_sensitive_data || (mapped as any).caneditsensitivedata);

      let isExpired = false;
      if (mapped.plan !== PlanType.FREE && mapped.subscriptionExpiresAt) {
        const expTime = new Date(mapped.subscriptionExpiresAt).getTime();
        if (!isNaN(expTime) && expTime < Date.now()) {
          isExpired = true;
        }
      }

      let finalPlan = isExpired ? PlanType.FREE : mapped.plan;
      let finalExpiresAt = isExpired ? undefined : mapped.subscriptionExpiresAt;
      let finalCanEdit = isExpired ? false : (dbUnlockReq ? false : dbCanEdit);

      const rawFirstLogin = mapped.firstLoginAt || (mapped as any).first_login_at || bestLastSeen || mapped.lastSeenAt || (mapped as any).createdAt || (mapped as any).created_at;

      const updatedCompany: Company = {
        ...mapped,
        firstLoginAt: rawFirstLogin,
        first_login_at: rawFirstLogin,
        plan: finalPlan,
        subscriptionExpiresAt: finalExpiresAt,
        canEditSensitiveData: finalCanEdit,
        unlockRequested: isExpired ? false : dbUnlockReq,
        lastSeenAt: bestLastSeen || mapped.lastSeenAt,
        last_seen_at: bestLastSeen || (mapped as any).last_seen_at
      };

      if (rawFirstLogin && !mapped.firstLoginAt && supabase) {
        supabase.from('companies').update({ firstLoginAt: rawFirstLogin }).eq('id', mapped.id).then(() => {}, () => {});
      }

      const rawExp = (company as any).subscriptionExpiresAt || (company as any).subscription_expires_at || null;
      if (
        String(company.plan || '').toLowerCase() !== String(updatedCompany.plan || '').toLowerCase() ||
        (rawExp || null) !== (updatedCompany.subscriptionExpiresAt || null)
      ) {
        await saveCompany(updatedCompany);
        if (updatedCompany.plan === PlanType.FREE && supabase) {
          supabase.from('companies').update({
            plan: PlanType.FREE,
            subscriptionExpiresAt: null,
            canEditSensitiveData: false,
            unlockRequested: false
          }).eq('id', updatedCompany.id).then(() => {}, () => {});
          if (isExpired && rawExp) {
            const expTime = new Date(rawExp).getTime();
            if (!isNaN(expTime)) {
              notifyCompanyExpiredPush(updatedCompany, expTime);
            }
          }
        }
      }

      return updatedCompany;
    }));
    
    // Check for expired subscriptions and downgrade them automatically in background
    const nowTime = Date.now();
    let updatedAny = false;
    
    const checkedCompanies = await Promise.all(allCompanies.map(async (company) => {
      if (company.plan !== PlanType.FREE && company.subscriptionExpiresAt) {
        const expiryDate = new Date(company.subscriptionExpiresAt);
        if (!isNaN(expiryDate.getTime()) && expiryDate.getTime() <= nowTime) {
          console.log(`[MasterPanel] Auto-downgrade for ${company.name} (Expired ${company.subscriptionExpiresAt})`);
          const updated = {
            ...company,
            plan: PlanType.FREE,
            subscriptionExpiresAt: undefined,
            canEditSensitiveData: false,
            unlockRequested: false
          };
          await saveCompany(updated);
          if (supabase) {
            supabase.from('companies').update({
              plan: PlanType.FREE,
              subscriptionExpiresAt: null,
              canEditSensitiveData: false,
              unlockRequested: false
            }).eq('id', company.id).then(() => {}, () => {});
          }
          notifyCompanyExpiredPush(company, expiryDate.getTime());
          updatedAny = true;
          return updated;
        }
      }
      return company;
    }));
    
    if (updatedAny) {
      allCompanies = checkedCompanies;
    }
    
    // Atualizar localStorage com os dados da nuvem
    if (cloudCompanies) {
      safeSetItem('atrios_companies', JSON.stringify(allCompanies));
    }

    // Buscar mensagens do Supabase
    const { data: cloudMessages, error: messagesError } = await safeFetch<any[]>(supabase.from('messages').select('*'));
    
    if (messagesError) {
      console.warn("MasterPanel: Falha ao buscar mensagens (Cloud).", messagesError.message);
    } else if (cloudMessages) {
      const fetchedMsgs = cloudMessages.map(mapMessageFromSupabase);
      const fifteenSecsAgo = new Date(Date.now() - 15 * 1000).toISOString();
      const localMsgsStr = localStorage.getItem('atrios_messages');
      let localMsgs: SupportMessage[] = localMsgsStr ? JSON.parse(localMsgsStr) : [];
      
      const mergedMsgs = [...fetchedMsgs];
      localMsgs.forEach(lm => {
        if (!mergedMsgs.some(mm => String(mm.id) === String(lm.id))) {
          // Apenas preserva mensagens locais super recentes enviadas nos últimos 15s que ainda não chegaram à cloud
          const isBrandNew = lm.timestamp && lm.timestamp > fifteenSecsAgo;
          if (isBrandNew) {
            mergedMsgs.push(lm);
            syncToCloud('messages', lm).catch(e => console.warn('MasterPanel: Erro ao re-sincronizar mensagem local:', e));
          }
        }
      });
      
      safeSetItem('atrios_messages', JSON.stringify(mergedMsgs));
    }

    const allMsgs = getMessages();
    const currentSelected = selectedCompanyIdRef.current;
    if (currentSelected) {
      if (isAffiliateThreadId(currentSelected)) {
        setMessages(buildAffiliateThreadMessages(getAffiliateIdFromThread(currentSelected)));
      } else {
        setMessages(allMsgs.filter(m => String(m.companyId) === String(currentSelected)));
      }
    } else {
      setMessages([]);
    }

    // Normalizar unlockRequested em allCompanies com base em mensagens de solicitação de desbloqueio pendentes
    allCompanies = allCompanies.map(c => {
      const hasUnlockMsg = allMsgs.some(m => 
        String(m.companyId) === String(c.id) && 
        m.senderRole === 'user' && 
        (m.content.includes("SOLICITAÇÃO DE DESBLOQUEIO") || m.content.includes("SOLICITACAO DE DESBLOQUEIO"))
      );
      const isReq = Boolean(
        c.unlockRequested || 
        (c as any).unlock_requested || 
        (c as any).unlockrequested || 
        (hasUnlockMsg && c.canEditSensitiveData === false)
      );
      return {
        ...c,
        unlockRequested: isReq
      };
    });

    // Alertas de Desbloqueio
    const unlockCount = allCompanies.filter(c => c.unlockRequested).length;
    if (unlockCount > prevUnlockCount.current) {
       const newReq = allCompanies.find(c => c.unlockRequested && !companiesRef.current.find(old => old.id === c.id && old.unlockRequested));
       if (newReq) {
         setLastUnlockAlert(newReq.name);
         triggerPushNotificationSubmit(
           "Solicitação de Desbloqueio 🔑",
           `A empresa ${newReq.name} solicitou o desbloqueio da conta para editar dados nas Definições.`,
           { targetLocale: localeRef.current, sourceLang: 'pt' }
         );
       }
    }
    prevUnlockCount.current = unlockCount;

    // Alertas de Novos Cadastros detectados na sincronização
    if (prevCompaniesCount.current > 0 && allCompanies.length > prevCompaniesCount.current) {
      const newlyAdded = allCompanies.filter(c => !companiesRef.current.some(old => old.id === c.id));
      newlyAdded.forEach(newC => {
        triggerPushNotificationSubmit(
          "Novo Cadastro de Usuário! 👤",
          `A empresa "${newC.name}" (${newC.email}) acabou de se cadastrar no Átrios App!`,
          { targetLocale: localeRef.current, sourceLang: 'pt' }
        );
      });
    }
    prevCompaniesCount.current = allCompanies.length;

    const unreadMessages = allMsgs.filter(m => m.senderRole === 'user' && !m.read);
    const unreadCount = unreadMessages.length;
    if (unreadCount > prevUnreadCount.current) {
       const last = unreadMessages[unreadMessages.length - 1];
       const sender = allCompanies.find(c => String(c.id) === String(last.companyId));
       const affSender = !sender && isAffiliateThreadId(last.companyId)
         ? affiliatesListRef.current.find(a => String(a.id) === getAffiliateIdFromThread(String(last.companyId)))
         : null;
       const senderName = sender?.name || (affSender ? (affSender.type === 'store' ? (affSender.storeName || affSender.name) : affSender.name) : '');
       if (senderName) {
         const displayLastText = (last.translatedContent && last.translatedContent !== last.content) ? last.translatedContent : last.content;
         if (activeTab !== 'messages') setLastMessageAlert({ name: senderName, content: displayLastText, companyId: String(last.companyId) });
         const isPasswordReset = last.content?.includes("SOLICITAÇÃO DE RECUPERAÇÃO DE SENHA") || 
                                last.content?.includes("RECUPERAÇÃO DE SENHA") || 
                                last.content?.includes("RECUPERACAO DE SENHA") ||
                                last.content?.includes("SOLICITACAO DE SENHA");
         if (isPasswordReset && sender) {
           triggerPushNotificationSubmit(
             "Solicitação de Nova Senha 🔑",
             `O utilizador "${sender.name}" (${sender.email}) solicitou a recuperação/redefinição de senha da sua conta.`,
             { targetLocale: localeRef.current, sourceLang: 'pt' }
           );
         } else {
           void (async () => {
             const curLoc = localeRef.current;
             const alertBody = (last.translatedContent && last.translatedContent !== last.content && normalizeChatLang(curLoc) === 'pt')
               ? last.translatedContent
               : await translateChatMessageCached(last.id, last.content, curLoc, 'auto').catch(() => displayLastText);
             triggerPushNotificationSubmit(
               `Mensagem de ${senderName} 💬`,
               alertBody,
               { targetLocale: curLoc, sourceLang: 'pt' }
             );
           })();
         }
       }
    }
    prevUnreadCount.current = unreadCount;

    // Buscar pedidos da loja
    console.log("MasterPanel: Buscando pedidos da loja no Supabase...");
    const { data: cloudOrders, error: ordersError } = await safeFetch<any[]>(supabase.from('store_orders').select('*'));
    const mappedOrders = cloudOrders ? cloudOrders.map(mapOrderFromSupabase) : [];
    
    // Buscar orçamentos no Supabase
    console.log("MasterPanel: Buscando orçamentos no Supabase...");
    const { data: cloudBudgets, error: budgetsError } = await safeFetch<any[]>(supabase.from('budgets').select('*'));
    if (!budgetsError && cloudBudgets) {
      const mappedBudgets = cloudBudgets.map(mapBudgetFromSupabase);
      safeSetItem('atrios_budgets', JSON.stringify(mappedBudgets));

      if (prevBudgetsCount.current > 0 && mappedBudgets.length > prevBudgetsCount.current) {
        const newBudgetCount = mappedBudgets.length - prevBudgetsCount.current;
        triggerPushNotificationSubmit(
          "Novo Pedido de Orçamento! 📑",
          `${newBudgetCount} novo(s) orçamento(s) registado(s) na plataforma.`,
          { targetLocale: localeRef.current, sourceLang: 'pt' }
        );
      }
      prevBudgetsCount.current = mappedBudgets.length;
    }

    if (ordersError) {
      console.warn("MasterPanel: Erro ao buscar pedidos da loja:", ordersError.message, ordersError.details);
    } else {
      console.log(`MasterPanel: ${mappedOrders.length} pedidos recebidos do cloud.`);
    }
    
    if (!ordersError && cloudOrders) {
      safeSetItem('atrios_store_orders', JSON.stringify(mappedOrders));
      setStoreOrders(mappedOrders.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      }));
    } else {
      setStoreOrders(getStoreOrders());
    }

    setCustomOrders(getStoredCustomOrders());

    // Buscar produtos da loja
    const { data: cloudProducts, error: productsError } = await safeFetch<any[]>(supabase.from('products').select('*'));
    if (productsError) {
      console.warn("Erro ao buscar produtos:", productsError.message);
    }
    console.log("Produtos recebidos do cloud:", cloudProducts);

    if (cloudProducts && cloudProducts.length > 0) {
      const syncedProducts = cloudProducts.map(p => ({ ...p, synced: true }));
      safeSetItem('atrios_products', JSON.stringify(syncedProducts));
      setProducts(syncedProducts.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      }));
    } else {
      const localProducts = await getProducts();
      if (localProducts.length > 0) {
        setProducts(localProducts);
      }
    }

    // Buscar Vagas de Trabalho
    console.log("MasterPanel: Buscando vagas de trabalho no Supabase...");
    const { data: cloudJobOffers } = await safeFetch<any[]>(supabase.from('job_offers').select('*'));
    const localJobs = getStoredJobOffers();
    let finalJobs: JobOffer[] = [];

    if (cloudJobOffers && Array.isArray(cloudJobOffers)) {
      const mappedJobs = cloudJobOffers.map(mapJobOfferFromSupabase);
      const unsyncedLocal = localJobs.filter(lj => (lj as any).synced === false && !mappedJobs.some(mj => String(mj.id) === String(lj.id)));
      finalJobs = [...mappedJobs, ...unsyncedLocal];
    } else {
      finalJobs = localJobs;
    }

    // Retain candidatesJson from local storage if cloud version is empty
    const localJobsMap = new Map(localJobs.map(lj => [String(lj.id), lj]));
    finalJobs = finalJobs.map(fj => {
      const localVer = localJobsMap.get(String(fj.id));
      if (!fj.candidatesJson && localVer?.candidatesJson) {
        return { ...fj, candidatesJson: localVer.candidatesJson };
      }
      return fj;
    });

    safeSetItem('atrios_job_offers', JSON.stringify(finalJobs));
    setJobOffers(finalJobs.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    }).map(j => {
      if (candidateJsonInputsRef.current[j.id] !== undefined) {
        return { ...j, candidatesJson: candidateJsonInputsRef.current[j.id] };
      }
      return j;
    }));

    // Buscar Candidatos na Tabela candidates
    console.log("MasterPanel: Buscando candidatos no Supabase...");
    const { data: cloudCandidates } = await safeFetch<any[]>(supabase.from('candidates').select('*'));
    const localCandidates = getStoredCandidates();
    let finalCandidates: Candidate[] = [];

    if (cloudCandidates && Array.isArray(cloudCandidates)) {
      const mappedCand = cloudCandidates.map(mapCandidateFromSupabase);
      const candMap = new Map<string, Candidate>();
      localCandidates.forEach(c => candMap.set(String(c.id), c));
      mappedCand.forEach(c => candMap.set(String(c.id), c));
      finalCandidates = Array.from(candMap.values());
    } else {
      finalCandidates = localCandidates;
    }
    setCandidatesList(finalCandidates);

    // Buscar Pedidos de Obras / Serviços de Clientes Particulares
    console.log("MasterPanel: Buscando pedidos de orçamento de particulares...");
    const cloudRequests = await fetchClientRequestsFromSupabase();
    setClientRequestsList(cloudRequests);

    // Buscar transações no Supabase
    let allTransactions: Transaction[] = [];
    try {
      const { data: cloudTransactions, error: txError } = await safeFetch<any[]>(supabase.from('transactions').select('*'));
      if (!txError && Array.isArray(cloudTransactions)) {
        allTransactions = cloudTransactions.map((t: any) => ({
          id: String(t.id),
          companyId: t.companyId || t.company_id || '',
          companyName: t.companyName || t.company_name || 'Cliente',
          planType: t.planType || t.plan_type || PlanType.PREMIUM_MONTHLY,
          amount: Number(t.amount || 0),
          ivaAmount: Number(t.ivaAmount || t.iva_amount || 0),
          totalAmount: Number(t.totalAmount || t.total_amount || 0),
          couponUsed: t.couponUsed || t.coupon_used,
          date: t.date || t.created_at || new Date().toISOString()
        }));
        // Supabase é a fonte de verdade para transações
        safeSetItem('atrios_transactions', JSON.stringify(allTransactions));
      } else {
        allTransactions = getTransactions();
      }
    } catch (txErr) {
      allTransactions = getTransactions();
    }

    setCompanies(prevCompanies => {
      const prevMap = new Map<string, Company>(prevCompanies.map(c => [c.id, c]));
      const merged = allCompanies.map((c: Company) => {
        const prev = prevMap.get(c.id);
        if (!prev) return c;
        const prevTime = prev.lastSeenAt ? new Date(prev.lastSeenAt).getTime() : 0;
        const currTime = c.lastSeenAt ? new Date(c.lastSeenAt).getTime() : 0;
        if (prevTime > currTime) {
          const bestIso = new Date(prevTime).toISOString();
          return { ...c, lastSeenAt: bestIso, last_seen_at: bestIso };
        }
        return c;
      });
      companiesRef.current = merged;
      return merged;
    });
    setTransactions(allTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setCoupons(getCoupons());

    if (selectedCompanyId) {
      setMessages(allMsgs.filter(m => String(m.companyId) === String(selectedCompanyId)));
    }
    } catch (error) {
      console.error("Error loading data in MasterPanel:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    loadData();

    if (!supabase) return;

    // Subscrição para novas mensagens (todas, para o Master)
    const msgChannel = supabase
      .channel('master-messages')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        (payload) => {
          console.log('Master message change detected:', payload.eventType, payload);
          const newMessage = mapMessageFromSupabase(payload['new'] || payload['old']);
          if (!newMessage || !newMessage.id) return;
          
          const allMsgs = getMessages();
          let changed = false;

          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const existingIdx = allMsgs.findIndex(m => String(m.id) === String(newMessage.id));
            if (existingIdx === -1) {
              allMsgs.push(newMessage);
              changed = true;
              
              if (newMessage.senderRole === 'user' && payload.eventType === 'INSERT') {
                const allCompanies = getStoredCompanies();
                const sender = allCompanies.find(c => String(c.id) === String(newMessage.companyId));
                const affSender = !sender && isAffiliateThreadId(newMessage.companyId)
                  ? affiliatesListRef.current.find(a => String(a.id) === getAffiliateIdFromThread(String(newMessage.companyId)))
                  : null;
                const currentSelected = selectedCompanyIdRef.current;
                const displayMsgText = (newMessage.translatedContent && newMessage.translatedContent !== newMessage.content)
                  ? newMessage.translatedContent
                  : newMessage.content;
                const resolvedSenderName = sender
                  ? sender.name
                  : (affSender ? (affSender.type === 'store' ? (affSender.storeName || affSender.name) : affSender.name) : 'Cliente');
                if ((sender || affSender) && (activeTab !== 'messages' || String(currentSelected) !== String(newMessage.companyId))) {
                  setLastMessageAlert({ name: resolvedSenderName, content: displayMsgText, companyId: String(newMessage.companyId) });
                }
                const isPasswordReset = newMessage.content?.includes("SOLICITAÇÃO DE RECUPERAÇÃO DE SENHA") || 
                                       newMessage.content?.includes("RECUPERAÇÃO DE SENHA") || 
                                       newMessage.content?.includes("RECUPERACAO DE SENHA") ||
                                       newMessage.content?.includes("SOLICITACAO DE SENHA");
                if (isPasswordReset && sender) {
                  triggerPushNotificationSubmit(
                    "Solicitação de Nova Senha 🔑",
                    `O utilizador "${resolvedSenderName}" (${sender.email}) solicitou recuperação de senha.`,
                    { targetLocale: localeRef.current, sourceLang: 'pt' }
                  );
                } else {
                  void (async () => {
                    const curLoc = localeRef.current;
                    const alertBody = (newMessage.translatedContent && newMessage.translatedContent !== newMessage.content && normalizeChatLang(curLoc) === 'pt')
                      ? newMessage.translatedContent
                      : await translateChatMessageCached(newMessage.id, newMessage.content, curLoc, 'auto').catch(() => displayMsgText);
                    triggerPushNotificationSubmit(
                      `Mensagem de ${resolvedSenderName} 💬`,
                      alertBody,
                      { targetLocale: curLoc, sourceLang: 'pt' }
                    );
                  })();
                }
              }
            } else {
              if (JSON.stringify(allMsgs[existingIdx]) !== JSON.stringify(newMessage)) {
                allMsgs[existingIdx] = { ...allMsgs[existingIdx], ...newMessage };
                changed = true;
              }
            }
          } else if (payload.eventType === 'DELETE') {
            const idx = allMsgs.findIndex(m => String(m.id) === String(newMessage.id));
            if (idx > -1) {
              allMsgs.splice(idx, 1);
              changed = true;
            }
          }

          if (isAffiliateThreadId(newMessage.companyId)) {
            setAffiliateChatMessages(prev => {
              if (payload.eventType === 'DELETE') {
                return prev.filter(m => String(m.id) !== String(newMessage.id));
              }
              const idx = prev.findIndex(m => String(m.id) === String(newMessage.id));
              if (idx === -1) return [...prev, newMessage];
              const next = [...prev];
              next[idx] = { ...next[idx], ...newMessage };
              return next;
            });
          }

          if (changed) {
            safeSetItem('atrios_messages', JSON.stringify(allMsgs));
            const currentSelected = selectedCompanyIdRef.current;
            if (currentSelected && String(currentSelected) === String(newMessage.companyId)) {
              if (isAffiliateThreadId(currentSelected)) {
                setMessages(buildAffiliateThreadMessages(getAffiliateIdFromThread(currentSelected)));
              } else {
                setMessages(allMsgs.filter(m => String(m.companyId) === String(currentSelected)));
              }
            } else {
              setCompanies(prev => [...prev]);
            }
          }
        }
      )
      .subscribe((status) => {
        console.log('Master messages subscription status:', status);
      });

    // Subscrição para mudanças nas empresas (novos usuários e pedidos de desbloqueio)
    const companyChannel = supabase
      .channel('master-companies')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'companies' },
        (payload) => {
          console.log('Master company change detected:', payload.eventType, payload);
          const raw = payload['new'] || payload['old'];
          if (!raw) return;
          const updatedCompany = mapCompanyFromSupabase(raw);
          if (!updatedCompany || isMasterPanelEmail(updatedCompany.email)) return;
          
          const companies = getStoredCompanies();
          let changed = false;

          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const idx = companies.findIndex(c => 
              c.id === updatedCompany.id || 
              (c.email && updatedCompany.email && c.email.toLowerCase().trim() === updatedCompany.email.toLowerCase().trim())
            );
            if (idx > -1) {
              const old = companies[idx];
              if (!old.unlockRequested && updatedCompany.unlockRequested) {
                setLastUnlockAlert(updatedCompany.name);
                triggerPushNotificationSubmit(
                  "Acesso Solicitado 🔑",
                  `A empresa ${updatedCompany.name} solicitou o desbloqueio da sua conta.`,
                  { targetLocale: localeRef.current, sourceLang: 'pt' }
                );
              }
              
              const existingInState = companiesRef.current?.find(c => 
                c.id === updatedCompany.id || 
                (c.email && updatedCompany.email && c.email.toLowerCase().trim() === updatedCompany.email.toLowerCase().trim())
              );

              // Preservar a data mais recente de atividade (lastSeenAt / last_seen_at)
              const bestLastSeenTimes = [
                updatedCompany.lastSeenAt,
                (updatedCompany as any).last_seen_at,
                old.lastSeenAt,
                (old as any).last_seen_at,
                existingInState?.lastSeenAt,
                (existingInState as any)?.last_seen_at
              ].filter(Boolean)
               .map(t => new Date(t!).getTime())
               .filter(t => !isNaN(t));

              const maxLastSeenIso = bestLastSeenTimes.length > 0 ? new Date(Math.max(...bestLastSeenTimes)).toISOString() : undefined;

              const dbUnlockReq = Boolean(updatedCompany.unlockRequested || (updatedCompany as any).unlock_requested || (updatedCompany as any).unlockrequested);
              const dbCanEdit = Boolean(updatedCompany.canEditSensitiveData || (updatedCompany as any).can_edit_sensitive_data || (updatedCompany as any).caneditsensitivedata);

              let isExpired = false;
              if (updatedCompany.plan !== PlanType.FREE && updatedCompany.subscriptionExpiresAt) {
                const expTime = new Date(updatedCompany.subscriptionExpiresAt).getTime();
                if (!isNaN(expTime) && expTime < Date.now()) {
                  isExpired = true;
                }
              }

              let finalPlan = isExpired ? PlanType.FREE : updatedCompany.plan;
              let finalExpiresAt = isExpired ? undefined : updatedCompany.subscriptionExpiresAt;
              let finalCanEdit = isExpired ? false : (dbUnlockReq ? false : dbCanEdit);

              const mergedCompany: Company = {
                ...old,
                ...updatedCompany,
                plan: finalPlan,
                subscriptionExpiresAt: finalExpiresAt,
                canEditSensitiveData: finalCanEdit,
                unlockRequested: isExpired ? false : dbUnlockReq,
                lastSeenAt: maxLastSeenIso || old.lastSeenAt || updatedCompany.lastSeenAt,
                last_seen_at: maxLastSeenIso || (old as any).last_seen_at || (updatedCompany as any).last_seen_at
              };

              if (JSON.stringify(old) !== JSON.stringify(mergedCompany)) {
                companies[idx] = mergedCompany;
                changed = true;
              }
            } else {
              companies.push(updatedCompany);
              changed = true;
              if (payload.eventType === 'INSERT') {
                triggerPushNotificationSubmit(
                  "Novo Cadastro de Usuário! 👤",
                  `A empresa "${updatedCompany.name}" acabou de se registar no Átrios App!`,
                  { targetLocale: localeRef.current, sourceLang: 'pt' }
                );
              }
            }
          } else if (payload.eventType === 'DELETE') {
            const oldRaw = payload['old'];
            const delId = oldRaw?.id || oldRaw?.company_id || updatedCompany?.id;
            const delEmail = oldRaw?.email || updatedCompany?.email;
            
            const idx = companies.findIndex(c => 
              (delId && c.id === delId) || 
              (delEmail && c.email && c.email.toLowerCase().trim() === delEmail.toLowerCase().trim())
            );
            if (idx > -1) {
              companies.splice(idx, 1);
              changed = true;
            }
          }
          
          if (changed) {
            safeSetItem('atrios_companies', JSON.stringify(companies));
            const filtered = companies.filter(c => !isMasterPanelEmail(c.email));
            setCompanies(prevCompanies => {
              return filtered.map(c => {
                const prev = prevCompanies.find(p => p.id === c.id);
                if (prev) {
                  const prevTime = prev.lastSeenAt ? new Date(prev.lastSeenAt).getTime() : 0;
                  const currTime = c.lastSeenAt ? new Date(c.lastSeenAt).getTime() : 0;
                  if (prevTime > currTime) {
                    const bestIso = new Date(prevTime).toISOString();
                    return { ...c, lastSeenAt: bestIso, last_seen_at: bestIso };
                  }
                }
                return c;
              });
            });
          }
        }
      )
      .subscribe((status) => {
        console.log('Master companies subscription status:', status);
      });

    // Subscrição para novos pedidos da loja
    const storeOrdersChannel = supabase
      .channel('master-store-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_orders' },
        (payload) => {
          console.log("Master order change detected:", payload.eventType, payload);
          if (payload.eventType === 'INSERT') {
            const prodName = payload['new']?.productName || payload['new']?.product_name || 'Produto';
            triggerPushNotificationSubmit(
              "Novo Pedido na Loja! 🛒",
              `Novo pedido recebido: ${prodName}`,
              { targetLocale: localeRef.current, sourceLang: 'pt' }
            );
          }
          loadData();
        }
      )
      .subscribe((status) => {
        console.log('Master orders subscription status:', status);
      });

    // Subscrição para vagas de trabalho
    const jobOffersChannel = supabase
      .channel('master-job-offers')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'job_offers' },
        (payload) => {
          console.log("Master job offer change detected:", payload.eventType, payload);
          if (payload.eventType === 'INSERT') {
            const specialty = payload['new']?.specialty || 'Vaga de Trabalho';
            triggerPushNotificationSubmit(
              "Nova Vaga Submetida! 💼",
              `Nova vaga submetida para avaliação: ${specialty}`,
              { targetLocale: localeRef.current, sourceLang: 'pt' }
            );
          }
          loadData();
        }
      )
      .subscribe();

    // Subscrição para orçamentos
    const budgetsChannel = supabase
      .channel('master-budgets')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'budgets' },
        (payload) => {
          console.log("Master budget change detected:", payload.eventType, payload);
          if (payload.eventType === 'INSERT') {
            const raw = payload['new'];
            const clientName = raw?.client_name || raw?.clientName || raw?.companyName || raw?.company_name || 'Cliente';
            const total = raw?.total_amount || raw?.totalAmount || raw?.total || '';
            const totalStr = total ? ` (€${total})` : '';
            triggerPushNotificationSubmit(
              "Novo Pedido de Orçamento! 📑",
              `Solicitação de orçamento recebida de ${clientName}${totalStr}`,
              { targetLocale: localeRef.current, sourceLang: 'pt' }
            );
          }
          loadData();
        }
      )
      .subscribe();

    // Subscrição para pedidos personalizados / projetos especiais
    const customOrdersChannel = supabase
      .channel('master-custom-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'custom_order_requests' },
        (payload) => {
          console.log("Master custom order change detected:", payload.eventType, payload);
          if (payload.eventType === 'INSERT') {
            const raw = payload['new'];
            const clientName = raw?.companyName || raw?.company_name || raw?.clientName || raw?.client_name || 'Cliente';
            const projectType = raw?.projectType || raw?.project_type || raw?.title || 'Projeto Especial';
            triggerPushNotificationSubmit(
              "Nova Solicitação Especial! 🎨",
              `Novo projeto personalizado recebido de ${clientName}: ${projectType}`,
              { targetLocale: localeRef.current, sourceLang: 'pt' }
            );
          }
          loadData();
        }
      )
      .subscribe();

    // Subscrição para novos candidatos a vagas
    const candidatesChannel = supabase
      .channel('master-candidates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'candidates' },
        (payload) => {
          console.log("Master candidate change detected:", payload.eventType, payload);
          if (payload.eventType === 'INSERT') {
            const raw = payload['new'];
            const candName = raw?.full_name || raw?.fullName || raw?.name || 'Candidato';
            triggerPushNotificationSubmit(
              "Novo Candidato Registado! 👤💼",
              `Nova candidatura submetida por ${candName}`,
              { targetLocale: localeRef.current, sourceLang: 'pt' }
            );
          }
          loadData();
        }
      )
      .subscribe();

    // Subscrição em tempo real para novos pedidos de obras e serviços de particulares
    const clientRequestsChannel = supabase
      .channel('master-client-requests')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'client_service_requests' },
        (payload) => {
          console.log("Master client request change detected:", payload.eventType, payload);
          if (payload.eventType === 'INSERT') {
            const raw = payload['new'];
            const clientName = raw?.client_name || raw?.clientName || 'Cliente';
            const cat = raw?.category || 'Serviço';
            triggerPushNotificationSubmit(
              "Novo Pedido de Obra & Cliente! 🏗️",
              `Novo pedido de serviço de ${clientName} (${cat})`,
              { targetLocale: localeRef.current, sourceLang: 'pt' }
            );
          }
          fetchClientRequestsFromSupabase().then(reqs => setClientRequestsList(reqs));
        }
      )
      .subscribe();

    // Nota: o canal permanente 'global-push-notifications' é gerido pelo App.tsx raiz (evita colisão no removeChannel).

    // Sincronização de solicitações de orçamentos e dados gerais a cada 10 minutos (economia de banco)
    const budgetSyncInterval = setInterval(() => {
      console.log("[MasterPanel] Sincronizando dados e orçamentos (intervalo 10 min)...");
      loadData();
    }, 10 * 60 * 1000);

    // Verificação em tempo real de expiração de teste/subscrição (a cada 2 segundos)
    const expiryRealtimeCheckInterval = setInterval(() => {
      const now = Date.now();
      setCompanies(prevCompanies => {
        let changed = false;
        const updatedList = prevCompanies.map(company => {
          if (company.plan !== PlanType.FREE && company.subscriptionExpiresAt) {
            const expTime = new Date(company.subscriptionExpiresAt).getTime();
            if (!isNaN(expTime) && expTime <= now) {
              changed = true;
              const downgraded: Company = {
                ...company,
                plan: PlanType.FREE,
                subscriptionExpiresAt: undefined,
                canEditSensitiveData: false,
                unlockRequested: false
              };
              saveCompany(downgraded);
              if (supabase) {
                supabase.from('companies').update({
                  plan: PlanType.FREE,
                  subscriptionExpiresAt: null,
                  canEditSensitiveData: false,
                  unlockRequested: false
                }).eq('id', company.id).then(() => {}, () => {});
              }
              broadcastUnlockStatus(company.id, false);
              notifyCompanyExpiredPush(company, expTime);
              return downgraded;
            }
          }
          return company;
        });
        if (changed) {
          companiesRef.current = updatedList;
        }
        return changed ? updatedList : prevCompanies;
      });
    }, 2000);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'atrios_messages') {
        const currentSelected = selectedCompanyIdRef.current;
        if (currentSelected) {
          setMessages(getMessages(currentSelected));
        }
      } else if (e.key === 'atrios_client_requests') {
        setClientRequestsList(getStoredClientRequests());
      }
    };
    window.addEventListener('storage', handleStorageChange);

    const handleCustomClientReqEvent = () => {
      setClientRequestsList(getStoredClientRequests());
    };
    window.addEventListener('atrios_client_requests_changed', handleCustomClientReqEvent);

    // Sincronização leve de chats de afiliados quando o painel de mensagens ou afiliados está aberto
    const affChatPollInterval = setInterval(() => {
      if (activeTab === 'messages' || activeTab === 'affiliates') {
        void loadAffiliateChats();
      }
    }, 10000);

    return () => {
      supabase.removeChannel(msgChannel);
      supabase.removeChannel(companyChannel);
      supabase.removeChannel(storeOrdersChannel);
      supabase.removeChannel(jobOffersChannel);
      supabase.removeChannel(budgetsChannel);
      supabase.removeChannel(customOrdersChannel);
      supabase.removeChannel(candidatesChannel);
      supabase.removeChannel(clientRequestsChannel);
      globalPushChannelRef.current = null;
      clearInterval(budgetSyncInterval);
      clearInterval(expiryRealtimeCheckInterval);
      clearInterval(affChatPollInterval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('atrios_client_requests_changed', handleCustomClientReqEvent);
    };
  }, [activeTab, selectedCompanyId]);

  const pendingJobsCount = useMemo(() => jobOffers.filter(j => j.status === 'pending').length, [jobOffers]);

  const handleApproveJob = async (job: JobOffer) => {
    setJobOffers(prev => prev.map(j => String(j.id) === String(job.id) ? { ...j, status: 'approved', feedback: '' } : j));
    const result = await updateJobOfferStatus(job.id, 'approved', '');
    if (!result.success) {
      console.warn("Aviso na atualização da vaga em nuvem:", result.error);
    }
    fetch('/api/push/notify-user', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: job.companyId,
        title: 'Vaga de Trabalho Aprovada! 🎉',
        body: `A sua vaga para "${job.specialty}" em ${job.location} foi aprovada e já se encontra ativa no Átrios Work.`,
        sourceLang: 'pt'
      })
    }).catch(err => console.warn("Push notify user failed:", err));
  };

  const handleOpenJobFeedbackModal = (job: JobOffer, status: JobOfferStatus) => {
    setJobFeedbackModal({
      id: job.id,
      status,
      companyId: job.companyId,
      specialty: job.specialty,
      title: status === 'adjustment_requested' ? mt.jobModalAdjustTitle : mt.jobModalRejectTitle
    });
    setJobFeedbackText(job.feedback || '');
  };

  const handleConfirmJobFeedback = async () => {
    if (!jobFeedbackModal) return;
    const { id, status, companyId, specialty } = jobFeedbackModal;
    setJobOffers(prev => prev.map(j => String(j.id) === String(id) ? { ...j, status, feedback: jobFeedbackText } : j));
    const result = await updateJobOfferStatus(id, status, jobFeedbackText);
    if (!result.success) {
      console.warn("Aviso na atualização da vaga em nuvem:", result.error);
    }
    const isAdjustment = status === 'adjustment_requested';
    const specStr = specialty ? ` ("${specialty}")` : '';
    fetch('/api/push/notify-user', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: companyId,
        title: isAdjustment ? 'Ajuste Solicitado na Vaga ⚠️' : 'Vaga de Trabalho Desaprovada ❌',
        body: isAdjustment
          ? `O suporte solicitou um ajuste na sua vaga${specStr}: "${jobFeedbackText}"`
          : `A sua vaga de trabalho${specStr} não foi aprovada. Motivo: "${jobFeedbackText}"`,
        sourceLang: 'pt'
      })
    }).catch(err => console.warn("Push notify user failed:", err));
    setJobFeedbackModal(null);
    setJobFeedbackText('');
  };

  const handleDeleteJob = async (id: string) => {
    if (!window.confirm(mt.deleteJobConfirm)) return;
    setJobOffers(prev => prev.filter(j => String(j.id) !== String(id)));
    const result = await deleteJobOffer(id);
    if (result.success) {
      alert(mt.deleteJobSuccess);
    } else {
      const err = result.error;
      if (err?.code === '42501' || String(err?.message || '').includes('row-level security')) {
        alert(`Vaga removida localmente, mas a exclusão no Supabase falhou por RLS (Row Level Security).\n\nCertifique-se de que a tabela 'job_offers' tem permissão de DELETE no Supabase.`);
      } else {
        alert(`Vaga removida localmente! Aviso Supabase: ${err?.message || 'Erro de conexão'}`);
      }
    }
  };

  useEffect(() => {
    const container = chatMessagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, selectedCompanyId]);

  // Contagem de Pedidos de Obras & Clientes pendentes ou abertos
  const pendingClientRequestsCount = useMemo(() => {
    return clientRequestsList.filter(r => !r.status || r.status === 'open' || r.status === 'pending').length;
  }, [clientRequestsList]);

  // Contagem de Solicitações de Desbloqueio
  const pendingRequestsCount = useMemo(() => companies.filter(c => Boolean(c.unlockRequested || (c as any).unlock_requested || (c as any).unlockrequested)).length, [companies]);

  // Contagem de Novos Utilizadores (cadastrados nos últimos 7 dias e ainda não vistos no Master)
  const recentNewUsersCount = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const cutoff = Math.max(sevenDaysAgo, newUsersSeenAt || 0);
    return companies.filter(c => {
      if (isMasterPanelEmail(c.email)) return false;
      if (!c.createdAt) return false;
      const createdTime = new Date(c.createdAt).getTime();
      return !isNaN(createdTime) && createdTime >= sevenDaysAgo && createdTime > cutoff;
    }).length;
  }, [companies, newUsersSeenAt]);

  // Total de novidades/pendências na aba de Utilizadores (desbloqueios + novos cadastros não vistos)
  const totalUsersBadgeCount = useMemo(() => {
    return pendingRequestsCount + recentNewUsersCount;
  }, [pendingRequestsCount, recentNewUsersCount]);

  const unreadAffiliateChatById = useMemo(() => {
    const seenByAff = new Map<string, Set<string>>();
    const counts: Record<string, number> = {};
    const recordMsg = (m: any) => {
      if (m.senderRole !== 'user' || m.read) return;
      const cid = String(m.companyId || '');
      const affId = m.affiliateId ? String(m.affiliateId) : (cid.startsWith('affiliate_') ? cid.replace(/^affiliate_/, '') : '');
      if (!affId) return;
      let set = seenByAff.get(affId);
      if (!set) {
        set = new Set<string>();
        seenByAff.set(affId, set);
      }
      if (!set.has(String(m.id))) {
        set.add(String(m.id));
        counts[affId] = (counts[affId] || 0) + 1;
      }
    };
    affiliateChatMessages.forEach(recordMsg);
    getMessages().forEach(m => {
      if (String(m.companyId || '').startsWith('affiliate_')) recordMsg(m);
    });
    return counts;
  }, [affiliateChatMessages, messages]);

  const unreadAffiliatesTotalCount = useMemo(
    () => (Object.values(unreadAffiliateChatById) as number[]).reduce((sum: number, n: number) => sum + n, 0),
    [unreadAffiliateChatById]
  );

  const unreadMessagesTotalCount = useMemo(() => {
    const allMsgs = getMessages();
    const regularUnread = allMsgs.filter(m => !String(m.companyId || '').startsWith('affiliate_') && m.senderRole === 'user' && !m.read).length;
    return regularUnread + unreadAffiliatesTotalCount;
  }, [companies, messages, storeOrders, customOrders, unreadAffiliatesTotalCount]);

  const pendingStoreOrdersCount = useMemo(() => {
    const pendingStore = storeOrders.filter(o => o.status === 'pending').length;
    const pendingCustom = customOrders.filter(o => o.status === 'pending').length;
    return pendingStore + pendingCustom;
  }, [storeOrders, customOrders]);

  const isFreePlan = (plan?: string) => {
    if (!plan) return true;
    const p = String(plan).toLowerCase().trim();
    return p === PlanType.FREE || p === 'free' || p === 'gratis' || p === 'gráti' || p === 'grátis';
  };

  const isAnnualPlan = (plan?: string) => {
    if (!plan || isFreePlan(plan)) return false;
    const p = String(plan).toLowerCase().trim();
    return p === PlanType.PREMIUM_ANNUAL || p === 'premium_annual' || p === 'annual' || p === 'anual' || p.includes('annual') || p.includes('anual');
  };

  const isMonthlyPlan = (plan?: string) => {
    if (!plan || isFreePlan(plan)) return false;
    if (isAnnualPlan(plan)) return false;
    return true;
  };

  const financialStats = useMemo(() => {
    let monthlySales = transactions
      .filter(tx => isMonthlyPlan(tx.planType))
      .reduce((sum, tx) => sum + (Number(tx.totalAmount) || 0), 0);
    let annualSales = transactions
      .filter(tx => isAnnualPlan(tx.planType))
      .reduce((sum, tx) => sum + (Number(tx.totalAmount) || 0), 0);

    const totalRevenue = monthlySales + annualSales;
    const totalIva = totalRevenue - (totalRevenue / 1.23);
    return { totalRevenue, totalIva, monthlySales, annualSales };
  }, [transactions]);

  const userStats = useMemo(() => ({
    total: companies.length,
    free: companies.filter(c => isFreePlan(c.plan)).length,
    monthly: companies.filter(c => isMonthlyPlan(c.plan)).length,
    annual: companies.filter(c => isAnnualPlan(c.plan)).length,
  }), [companies]);

  const chartDataPlans = [
    { name: t.planFree, value: userStats.free, color: '#94a3b8' },
    { name: t.planMonthly, value: userStats.monthly, color: '#3b82f6' },
    { name: t.planAnnual, value: userStats.annual, color: '#f59e0b' },
  ];

  const chartDataSales = [
    { name: t.planFree, value: 0, color: '#94a3b8' },
    { name: t.planMonthly, value: financialStats.monthlySales, color: '#3b82f6' },
    { name: t.planAnnual, value: financialStats.annualSales, color: '#f59e0b' },
  ];

  const getAudienceLabel = (audience: AudienceType) => {
    switch (audience) {
      case 'all': return t.masterAudienceAll;
      case 'free': return t.masterAudienceFree;
      case 'premium_monthly': return t.masterAudienceMonthly;
      case 'premium_annual': return t.masterAudienceAnnual;
      case 'all_premium': return t.masterAudiencePremiumAll;
      case 'monthly_purchase': return t.masterAudienceMonthlyPurchase;
      case 'annual_purchase': return t.masterAudienceAnnualPurchase;
      case 'landing': return mt.audLanding;
      default: return audience;
    }
  };

  const getTranslatedPlan = (plan: PlanType | string) => {
    if (isFreePlan(plan)) return t.planFree;
    if (isAnnualPlan(plan)) return t.planAnnual;
    return t.planMonthly;
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode) return;
    saveCoupon({ id: Math.random().toString(36).substr(2, 9), code: newCouponCode.toUpperCase(), discountPercentage: newCouponDiscount, active: true, createdAt: new Date().toISOString() });
    setCoupons(getCoupons());
    setNewCouponCode('');
  };

  const handleDeleteCoupon = (id: string) => { removeCoupon(id); setCoupons(getCoupons()); };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedCompanyId) return;

    const messageText = newMessage.trim();
    const targetCompanyId = selectedCompanyId;
    setNewMessage('');

    if (isAffiliateThreadId(targetCompanyId)) {
      const affId = getAffiliateIdFromThread(targetCompanyId);
      const tempId = `affmsg_tmp_${Date.now()}`;
      const optimisticMsg: SupportMessage = {
        id: tempId,
        companyId: targetCompanyId,
        senderRole: 'master',
        content: messageText,
        translatedContent: messageText,
        timestamp: new Date().toISOString(),
        read: false
      };
      setMessages(prev => [...prev, optimisticMsg]);
      setAffiliateChatMessages(prev => [...prev, optimisticMsg]);
      setIsTranslating(true);
      try {
        const res = await fetch(`/api/master/affiliates/${encodeURIComponent(affId)}/chat`, {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ content: messageText, locale })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.success && data.message) {
          const savedMsg: SupportMessage = {
            id: String(data.message.id),
            companyId: targetCompanyId,
            senderRole: 'master',
            content: String(data.message.content || messageText),
            translatedContent: data.message.translatedContent ? String(data.message.translatedContent) : messageText,
            timestamp: String(data.message.timestamp || optimisticMsg.timestamp),
            read: Boolean(data.message.read)
          };
          setMessages(prev => prev.map(m => m.id === tempId ? savedMsg : m));
          setAffiliateChatMessages(prev => prev.map(m => m.id === tempId ? savedMsg : m));
          void loadAffiliateChats();
        }
      } catch (err) {
        console.error('Error sending affiliate reply:', err);
      } finally {
        setIsTranslating(false);
      }
      return;
    }

    const targetComp = companies.find(c => String(c.id) === String(targetCompanyId));
    let targetLocale = (targetComp?.lastLocale as string) || (targetComp as any)?.last_locale || 'pt-PT';

    const msgId = Math.random().toString(36).substr(2, 9);
    const msg: SupportMessage = {
      id: msgId,
      companyId: targetCompanyId,
      senderRole: 'master',
      content: messageText,
      translatedContent: messageText,
      timestamp: new Date().toISOString(),
      read: false
    };

    // Exibir imediatamente na janela de chat do Master
    setMessages(prev => [...prev, msg]);

    // 1. Enviar notificação push offline para o utilizador (o servidor traduz automaticamente para o idioma do aparelho)
    fetch('/api/push/notify-user', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: targetCompanyId,
        email: targetComp?.email,
        title: "Nova Mensagem de Suporte Átrios 💬",
        body: messageText,
        sourceLang: locale.startsWith('pt') ? 'pt' : 'auto'
      })
    }).catch(err => console.error('Error sending push notify-user:', err));

    // 2. Verificar último idioma salvo do utilizador (push subscription ativa + Supabase companies.lastLocale)
    try {
      const targetEmailParam = targetComp?.email ? `&email=${encodeURIComponent(targetComp.email)}` : '';
      const [subLocaleRes, freshCompRes] = await Promise.race([
        Promise.all([
          fetch(`/api/push/target-locale?companyId=${encodeURIComponent(targetCompanyId)}${targetEmailParam}`)
            .then(r => (r.ok ? r.json() : null))
            .catch(() => null),
          supabase.from('companies').select('lastLocale').eq('id', targetCompanyId).maybeSingle()
        ]),
        new Promise<[null, null]>((resolve) => setTimeout(() => resolve([null, null]), 2000))
      ]);
      const subLoc = (subLocaleRes as any)?.locale;
      const freshLoc = (freshCompRes as any)?.data?.lastLocale;
      const resolvedLoc = (typeof subLoc === 'string' && subLoc.trim())
        ? subLoc.trim()
        : (typeof freshLoc === 'string' && freshLoc.trim() ? freshLoc.trim() : '');
      if (resolvedLoc) {
        targetLocale = resolvedLoc;
      }
    } catch {}

    // 3. Traduzir antes de guardar no Supabase para que chegue já traduzida no chat do utilizador
    let translatedForUser = messageText;
    const masterLang = normalizeChatLang(locale);
    const userLang = normalizeChatLang(targetLocale);
    const sourceForTranslation = masterLang === 'pt' ? 'pt' : 'auto';

    if (userLang !== masterLang || masterLang !== 'pt') {
      setIsTranslating(true);
      try {
        const translated = await Promise.race([
          translateMessage(messageText, targetLocale, sourceForTranslation, 'general'),
          new Promise<string>((resolve) => setTimeout(() => resolve(messageText), 5000))
        ]);
        if (translated && translated.trim()) {
          translatedForUser = translated.trim();
        }
      } catch (err) {
        console.error('Error translating master reply:', err);
      } finally {
        setIsTranslating(false);
      }
    }

    const finalMsg: SupportMessage = {
      ...msg,
      translatedContent: translatedForUser
    };

    await saveMessage(finalMsg);
    if (translatedForUser !== messageText) {
      setMessages(prev => prev.map(m => m.id === msgId ? finalMsg : m));
    }
  };

  const selectMasterTab = (tabId: typeof activeTab) => {
    setActiveTab(tabId);
    if (tabId === 'users') {
      markNewUsersAsSeen();
    }
    if (tabId === 'affiliates') {
      void loadAffiliates();
      void loadAffiliateChats();
    }
    if (tabId === 'messages') {
      void loadAffiliates(true);
      void loadAffiliateChats();
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileNavOpen(false);
    }
  };

  const selectChat = (companyId: string) => {
    setActiveTab('messages');
    setSelectedCompanyId(companyId);
    selectedCompanyIdRef.current = companyId;

    if (isAffiliateThreadId(companyId)) {
      const affId = getAffiliateIdFromThread(companyId);
      if (affiliatesListRef.current.length === 0) {
        void loadAffiliates(true);
      }
      setMessages(buildAffiliateThreadMessages(affId));
      // Otimisticamente marcar mensagens do afiliado como lidas
      setAffiliateChatMessages(prev =>
        prev.map(m =>
          (String(m.companyId) === companyId && m.senderRole === 'user' && !m.read)
            ? { ...m, read: true }
            : m
        )
      );
      markMessagesAsRead(companyId, 'master');
      void fetch(`/api/master/affiliates/${encodeURIComponent(affId)}/chat/read`, {
        method: 'POST',
        headers: getAuthHeaders()
      }).catch(() => {});
      void fetch(`/api/affiliates/chat?affiliateId=${encodeURIComponent(affId)}`, {
        headers: getAuthHeaders(),
        cache: 'no-store'
      })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data?.success && Array.isArray(data.messages)) {
            const fetched: SupportMessage[] = data.messages.map((m: any) => ({
              id: String(m.id),
              companyId,
              senderRole: m.senderRole === 'master' ? 'master' : 'user',
              content: String(m.content || ''),
              translatedContent: m.translatedContent ? String(m.translatedContent) : undefined,
              timestamp: String(m.timestamp || new Date().toISOString()),
              read: m.senderRole === 'user' ? true : Boolean(m.read)
            }));
            setAffiliateChatMessages(prev => {
              const others = prev.filter(m => String(m.companyId) !== companyId);
              return [...others, ...fetched];
            });
            if (selectedCompanyIdRef.current === companyId) {
              setMessages(buildAffiliateThreadMessages(affId, fetched));
            }
          }
        })
        .catch(() => {});
    } else {
      setMessages(getMessages(companyId));
      markMessagesAsRead(companyId, 'master');
    }

    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileNavOpen(false);
    }
  };

  const handleClearChat = async (companyId: string) => {
    if (!window.confirm(mt.clearChatConfirm)) return;
    
    if (isAffiliateThreadId(companyId)) {
      const affId = getAffiliateIdFromThread(companyId);
      try {
        await fetch(`/api/master/affiliates/${encodeURIComponent(affId)}/chat`, {
          method: 'DELETE',
          headers: getAuthHeaders()
        });
      } catch (e) {
        console.warn("Erro ao apagar mensagens do afiliado:", e);
      }
      setAffiliateChatMessages(prev => prev.filter(m => String(m.companyId) !== String(companyId)));
    } else {
      try {
        await supabase.from('messages').delete().eq('companyId', companyId);
        await supabase.from('messages').delete().eq('company_id', companyId);
        await supabase.from('messages').delete().eq('companyid', companyId);
      } catch (e) {
        console.warn("Erro ao apagar mensagens no Supabase:", e);
      }
    }

    const allMsgs = getMessages();
    const remaining = allMsgs.filter(m => String(m.companyId) !== String(companyId));
    safeSetItem('atrios_messages', JSON.stringify(remaining));
    
    setMessages([]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 200000) { alert(t.imageTooLarge); return; }
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const saveConfig = () => {
    if (!imagePreview) { alert(t.masterBannerSelectError); return; }
    const updated = [...activeNotifications, { id: Math.random().toString(36).substr(2, 9).toUpperCase(), imageUrl: imagePreview, targetAudience, active: true, createdAt: new Date().toISOString() }];
    saveGlobalNotifications(updated);
    setActiveNotifications(updated);
    setImagePreview(null);
    alert(t.masterConfigSuccess);
  };

  const removeNotification = (id: string) => {
    const updated = activeNotifications.filter(n => n.id !== id);
    saveGlobalNotifications(updated);
    setActiveNotifications(updated);
  };

  const handleSendPush = () => {
    if (!pushTitle.trim() || !pushBody.trim()) {
      alert(mt.pushFillFields);
      return;
    }

    if (isScheduled) {
      if (!scheduledTime) {
        alert(mt.pushSetScheduleTime);
        return;
      }

      let utcScheduledTime = scheduledTime;
      try {
        utcScheduledTime = new Date(scheduledTime).toISOString();
      } catch (err) {
        console.error('Error parsing scheduled time:', err);
      }

      fetch('/api/push/schedule', {
        method: 'POST',
        headers: getAuthHeaders({
          'Content-Type': 'application/json'
        }),
        body: JSON.stringify({
          title: pushTitle,
          body: pushBody,
          targetAudience: pushAudience,
          scheduledTime: utcScheduledTime,
          sourceLang: locale.startsWith('pt') ? 'pt' : 'auto'
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert(mt.pushScheduleSuccess);
          loadScheduledPushes();
          setPushTitle('');
          setPushBody('');
          setScheduledTime('');
        } else {
          alert(mt.pushScheduleError);
        }
      })
      .catch(err => {
        console.error('Error scheduling push:', err);
        alert(mt.pushScheduleNetError);
      });
      return;
    }
    
    const newPush: PushNotification = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      title: pushTitle,
      body: pushBody,
      targetAudience: pushAudience,
      createdAt: new Date().toISOString()
    };
    
    // Trigger visual confirmation balloon on Master's screen without polluting OS notifications
    triggerPushNotificationSubmit(pushTitle, pushBody, {
      targetLocale: locale,
      sourceLang: locale.startsWith('pt') ? 'pt' : 'auto',
      alreadyLocalized: locale.startsWith('pt'),
      inAppOnly: true
    });

    // Enviar broadcast (Realtime + WebPush + FCM para todos os alvos, evitando duplicação)
    fetch('/api/push/send-broadcast', {
      method: 'POST',
      headers: getAuthHeaders({
        'Content-Type': 'application/json'
      }),
      body: JSON.stringify({
        title: pushTitle,
        body: pushBody,
        targetAudience: pushAudience,
        sourceLang: locale.startsWith('pt') ? 'pt' : 'auto'
      })
    })
    .then(res => res.json())
    .then(data => {
      console.log('[MasterPanel] Offline PWA background push broadcast dispatched:', data);
    })
    .catch(err => {
      console.error('[MasterPanel] Error dispatching offline PWA push:', err);
    });

    const updated = [newPush, ...pushHistory];
    setPushHistory(updated);
    safeSetItem('atrios_push_history', JSON.stringify(updated));
    
    setPushTitle('');
    setPushBody('');
    
    alert(mt.pushSentSuccess);
  };

  const handleDeletePushHistory = (id: string) => {
    if (confirm(mt.deleteHistoryConfirm)) {
      const updated = pushHistory.filter(h => h.id !== id);
      setPushHistory(updated);
      safeSetItem('atrios_push_history', JSON.stringify(updated));
    }
  };

  const handleCancelScheduledPush = (id: string) => {
    if (confirm(mt.cancelScheduleConfirm)) {
      fetch(`/api/push/scheduled/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert(mt.pushScheduleCancelled);
          loadScheduledPushes();
        } else {
          alert(mt.pushScheduleCancelError);
        }
      })
      .catch(err => {
        console.error('Error deleting schedule:', err);
        alert(mt.pushScheduleCancelNetError);
      });
    }
  };

  const handleTestLocalPush = () => {
    if (!pushTitle.trim() || !pushBody.trim()) {
      alert(mt.pushTestFillFields);
      return;
    }
    triggerPushNotificationSubmit(pushTitle, pushBody, {
      targetLocale: localeRef.current,
      sourceLang: localeRef.current.startsWith('pt') ? 'pt' : 'auto'
    });
  };

  const notifyCompanyExpiredPush = (company: Company, expMs: number) => {
    if (!company?.id || !expMs || isNaN(expMs)) return;
    fetch('/api/push/notify-user', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: company.id,
        email: company.email,
        title: 'Período Expirado ❌',
        body: 'O seu tempo expirou e a sua conta foi revertida para o plano Grátis.',
        sourceLang: 'pt',
        url: '/?tab=plans',
        tag: `sub-expired-${company.id}-${expMs}`,
        dedupEventKey: `expired:${company.id}:${expMs}`
      })
    }).catch(() => {});
  };

  const broadcastUnlockStatus = (companyId: string, canEdit: boolean) => {
    try {
      const ch = supabase.channel(`user-company-${companyId}`);
      ch.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          ch.send({
            type: 'broadcast',
            event: 'unlock-status-change',
            payload: {
              companyId,
              canEditSensitiveData: canEdit,
              unlockRequested: false
            }
          });
          setTimeout(() => {
            try { supabase.removeChannel(ch); } catch (e) {}
          }, 2000);
        }
      });
    } catch (e) {
      console.warn('Broadcast unlock status error:', e);
    }
  };

  const toggleUnlock = async (company: Company) => {
    const newCanEdit = !company.canEditSensitiveData;
    const updatedCompany: Company = {
      ...company,
      canEditSensitiveData: newCanEdit,
      unlockRequested: false
    };

    // Update state immediately in Master UI
    setCompanies(prev => prev.map(c => (c.id === company.id || (c.email && company.email && c.email.toLowerCase().trim() === company.email.toLowerCase().trim())) ? updatedCompany : c));
    if (companiesRef.current) {
      companiesRef.current = companiesRef.current.map(c => (c.id === company.id || (c.email && company.email && c.email.toLowerCase().trim() === company.email.toLowerCase().trim())) ? updatedCompany : c);
    }

    // Direct update to Supabase database
    try {
      if (company.id) {
        await supabase
          .from('companies')
          .update({
            can_edit_sensitive_data: newCanEdit,
            caneditsensitivedata: newCanEdit,
            unlock_requested: false,
            unlockrequested: false
          })
          .eq('id', company.id);
      }
      if (company.email) {
        await supabase
          .from('companies')
          .update({
            can_edit_sensitive_data: newCanEdit,
            caneditsensitivedata: newCanEdit,
            unlock_requested: false,
            unlockrequested: false
          })
          .eq('email', company.email.toLowerCase().trim());
      }
    } catch (err) {
      console.warn("Direct Supabase update error in toggleUnlock:", err);
    }

    // Save locally and sync
    await saveCompany(updatedCompany);

    // Broadcast realtime event on company channel
    broadcastUnlockStatus(company.id, newCanEdit);

    // Send Support Message to company and dispatch Web/FCM Push
    try {
      const content = newCanEdit 
        ? "🔓 DESBLOQUEIO CONCEDIDO: O administrador Master autorizou a alteração dos dados da sua empresa nas Definições."
        : "🔒 DESBLOQUEIO REVOGADO: As Definições da empresa foram bloqueadas novamente pelo administrador Master.";
      const targetUserLocale = company.lastLocale || 'pt-PT';
      let translatedContent: string | undefined;
      if (!targetUserLocale.toLowerCase().startsWith('pt')) {
        try {
          const tr = await translateMessage(content, targetUserLocale, 'pt');
          if (tr && tr !== content) translatedContent = tr;
        } catch {}
      }

      const notifyMsg: SupportMessage = {
        id: generateShortId(),
        companyId: company.id,
        senderRole: 'master',
        content,
        ...(translatedContent ? { translatedContent } : {}),
        timestamp: new Date().toISOString(),
        read: false
      };
      await saveMessage(notifyMsg);

      fetch('/api/push/notify-user', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: company.id,
          email: company.email,
          title: newCanEdit ? "Acesso Liberado! 🔑" : "Acesso Bloqueado 🔒",
          body: content,
          sourceLang: 'pt'
        })
      }).catch(err => console.error('Error sending unlock push to user:', err));
    } catch (e) {
      console.warn('Error saving support message in toggleUnlock:', e);
    }

    loadData();
  };

  const toggleBlock = async (company: Company) => {
    const willBlock = !company.isBlocked;
    const label = company.name || company.email || company.id;
    const confirmMsg = (willBlock ? mt.confirmBlockMsg : mt.confirmReactivateMsg).replace('{name}', label);
    if (!window.confirm(confirmMsg)) return;

    const updated = { ...company, isBlocked: willBlock };
    try {
      await fetch('/api/master/toggle-block', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ companyId: company.id, isBlocked: willBlock })
      });
    } catch (err) {
      console.warn('Server toggle-block error:', err);
    }
    await saveCompany(updated);
    try {
      await supabase.from('companies').update({ isBlocked: willBlock }).eq('id', company.id);
    } catch (err) {
      console.warn('Direct Supabase update error in toggleBlock:', err);
    }
    setCompanies(prev => {
      const next = prev.map(c => c.id === company.id ? updated : c);
      companiesRef.current = next;
      return next;
    });
    fetch('/api/push/notify-user', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: company.id,
        email: company.email,
        title: willBlock ? 'Conta Suspensa ⚠️' : 'Conta Reativada! ✅',
        body: willBlock
          ? 'A sua conta foi temporariamente suspensa pelo suporte. Entre em contacto para mais informações.'
          : 'A sua conta foi reativada pelo suporte e já pode aceder normalmente ao Átrios App!',
        sourceLang: 'pt'
      })
    }).catch(() => {});
    loadData();
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showResetPassModal || !newPassValue) return;
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: showResetPassModal.id,
          newPassword: newPassValue
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.error || 'Erro ao alterar a senha no servidor.');
        return;
      }
      fetch('/api/push/notify-user', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: showResetPassModal.id,
          email: showResetPassModal.email,
          title: 'Senha Atualizada! 🔑',
          body: 'A sua senha de acesso foi atualizada pelo suporte do Átrios App.',
          sourceLang: 'pt'
        })
      }).catch(() => {});
      loadData();
      setShowResetPassModal(null);
      setNewPassValue('');
      alert(mt.passChangedSuccess);
    } catch {
      alert(mt.passChangeNetError);
    }
  };

  const handleSaveNotesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showNotesModal) return;
    const updated = { ...showNotesModal, masterNotes: notesTextValue };
    await saveCompany(updated);
    try {
      await supabase.from('companies').update({
        master_notes: notesTextValue,
        masternotes: notesTextValue
      }).eq('id', showNotesModal.id);
    } catch (err) {
      console.warn("Direct Supabase update error in master_notes:", err);
    }
    await loadData();
    setShowNotesModal(null);
    setNotesTextValue('');
  };

  const handleRemoveRestrictions = async (company: Company, minutes: number) => {
    if (minutes === 0) {
      const updated = {
        ...company,
        plan: PlanType.FREE,
        subscriptionExpiresAt: undefined,
        canEditSensitiveData: false,
        unlockRequested: false
      };
      await saveCompany(updated);
      try {
        await supabase.from('companies').update({
          plan: PlanType.FREE,
          subscriptionExpiresAt: null,
          canEditSensitiveData: false,
          unlockRequested: false
        }).eq('id', company.id);
      } catch (e) { console.warn("Direct update error:", e); }

      broadcastUnlockStatus(company.id, false);
      fetch('/api/affiliates/sync-referral-status', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: company.id,
          companyName: company.name,
          companyEmail: company.email,
          plan: 'free',
          triggerSalePush: false
        })
      }).catch(() => {});
      fetch('/api/push/notify-user', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: company.id,
          email: company.email,
          title: 'Plano Revertido para Grátis 🔒',
          body: 'A sua assinatura/teste foi encerrada e a sua conta voltou para o plano Grátis.',
          sourceLang: 'pt',
          url: '/?tab=plans'
        })
      }).catch(() => {});

      setCompanies(prev => {
        const next = prev.map(c => c.id === company.id ? updated : c);
        companiesRef.current = next;
        return next;
      });
      setShowDurationModal(null);
      await loadData();
      alert(mt.revertFreeAlert.replace('{name}', company.name || ''));
      return;
    }

    const isAnn = minutes >= 365 * 24 * 60;
    const selectedPlan = isAnn ? PlanType.PREMIUM_ANNUAL : PlanType.PREMIUM_MONTHLY;
    const expiresDate = new Date(Date.now() + minutes * 60 * 1000).toISOString();

    const currentCanEdit = Boolean(company.canEditSensitiveData);

    const updated = { 
      ...company, 
      plan: selectedPlan, 
      subscriptionExpiresAt: expiresDate,
      isManual: true,
      canEditSensitiveData: currentCanEdit,
      unlockRequested: false
    };
    await saveCompany(updated);
    try {
      await supabase.from('companies').update({
        plan: selectedPlan,
        subscriptionExpiresAt: expiresDate,
        isManual: true,
        canEditSensitiveData: currentCanEdit,
        unlockRequested: false
      }).eq('id', company.id);
    } catch (e) { console.warn("Direct update error:", e); }

    broadcastUnlockStatus(company.id, currentCanEdit);
    fetch('/api/affiliates/sync-referral-status', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: company.id,
        companyName: company.name,
        companyEmail: company.email,
        plan: selectedPlan,
        subscriptionExpiresAt: expiresDate,
        triggerSalePush: minutes >= 30 * 24 * 60
      })
    }).catch(() => {});
    const planLabelPt = isAnn ? 'Premium Anual' : 'Premium Mensal';
    const durationLabelPt = minutes === 2
      ? '2 minutos (Teste Rápido)'
      : `${Math.max(1, Math.round(minutes / (24 * 60)))} dias`;
    fetch('/api/push/notify-user', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        companyId: company.id,
        email: company.email,
        title: 'Assinatura Ativada! 🚀',
        body: `O seu plano ${planLabelPt} foi ativado pelo suporte por ${durationLabelPt}. Aproveite todos os recursos do Átrios App!`,
        sourceLang: 'pt',
        url: '/?tab=plans'
      })
    }).catch(() => {});

    setCompanies(prev => {
      const next = prev.map(c => c.id === company.id ? updated : c);
      companiesRef.current = next;
      return next;
    });
    setShowDurationModal(null);
    await loadData();
    const durText = minutes === 2 ? mt.twoMinUnit : `${Math.round(minutes / (24 * 60))} ${mt.daysUnit}`;
    alert(mt.planActivatedAlert.replace('{name}', company.name || '').replace('{dur}', durText));
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (window.confirm(`${t.masterDeleteUser} "${name}"?`)) {
      const targetCompany = companies.find(c => c.id === id);
      removeCompany(id, targetCompany?.email);
      setCompanies(prev => prev.filter(c => c.id !== id));
      if (selectedCompanyId === id) setSelectedCompanyId(null);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: 'pending' | 'processing' | 'completed') => {
    // 1. Disparar notificação Push instantaneamente
    const targetOrder = storeOrders.find(o => o.id === orderId);
    if (targetOrder?.companyId) {
      const statusText = newStatus === 'completed' ? 'Concluído ✅' : newStatus === 'processing' ? 'Em Processamento ⏳' : 'Pendente 🕒';
      fetch('/api/push/notify-user', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: targetOrder.companyId,
          title: 'Atualização do Pedido da Loja! 🛍️',
          body: `O seu pedido de "${targetOrder.productName}" foi atualizado para: ${statusText}`,
          sourceLang: 'pt'
        })
      }).catch(err => console.error('Error sending order status push:', err));
    }

    // 2. Atualizar estado visual instantaneamente
    setStoreOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    const localOrders = getStoreOrders();
    const updatedLocal = localOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    safeSetItem('atrios_store_orders', JSON.stringify(updatedLocal));

    // 3. Atualizar Supabase em segundo plano
    try {
      await supabase
        .from('store_orders')
        .update({ status: newStatus })
        .eq('id', orderId);
    } catch (err) {
      console.error('Error updating order status in cloud:', err);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm(mt.deleteOrderConfirm)) return;
    
    try {
      const success = await deleteStoreOrder(orderId);
      if (success) {
        setStoreOrders(prev => prev.filter(o => o.id !== orderId));
        alert(mt.deleteOrderSuccess);
      } else {
        alert(mt.deleteOrderError);
      }
    } catch (err) {
      console.error('Error deleting order:', err);
      alert(mt.deleteOrderError);
    }
  };

  const updateCustomOrderStatus = async (orderId: string, newStatus: 'pending' | 'processing' | 'completed') => {
    // 1. Disparar notificação Push instantaneamente
    const targetOrder = customOrders.find(o => o.id === orderId);
    if (targetOrder?.companyId) {
      const statusText = newStatus === 'completed' ? 'Concluído ✅' : newStatus === 'processing' ? 'Em Processamento ⏳' : 'Pendente 🕒';
      fetch('/api/push/notify-user', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: targetOrder.companyId,
          title: 'Atualização do Pedido Personalizado! 🎨',
          body: `O seu pedido de "${targetOrder.itemName}" foi atualizado para: ${statusText}`,
          sourceLang: 'pt'
        })
      }).catch(err => console.error('Error sending custom order push:', err));
    }

    // 2. Atualizar estado local e storage instantaneamente
    setCustomOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    const localOrders = getStoredCustomOrders();
    const updatedLocal = localOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    safeSetItem('atrios_custom_orders', JSON.stringify(updatedLocal));

    // 3. Atualizar cloud em segundo plano
    try {
      await supabase
        .from('custom_order_requests')
        .update({ status: newStatus })
        .eq('id', orderId);
    } catch (err) {
      console.error('Error updating custom order status in cloud:', err);
    }
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) {
        alert(mt.imgTooLarge500);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdditionalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const remainingSlots = 5 - additionalProductImages.length;
      const filesToProcess = Array.from(files).slice(0, remainingSlots);
      
      filesToProcess.forEach((file: any) => {
        if (file.size > 500000) {
          alert(mt.imgTooLarge500);
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          setAdditionalProductImages(prev => [...prev, reader.result as string].slice(0, 5));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeAdditionalImage = (index: number) => {
    setAdditionalProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const product: Product = {
      id: editingProduct?.id || generateShortId(),
      code: productCode,
      name: productName,
      category: productCategory,
      description: productDescription,
      price: productPrice === '' ? undefined : Number(productPrice),
      image: productImage || 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=800',
      additionalImages: additionalProductImages,
      active: true,
      createdAt: editingProduct?.createdAt || new Date().toISOString()
    };

    const result = await saveProduct(product);
    
    const finalProduct = { ...product, synced: result.success };
    
    if (!result.success) {
      console.warn("Falha na sincronização cloud, mas salvo localmente.", result.error);
      const err = result.error as any;
      if (err?.code === '42501') {
        alert("ERRO DE PERMISSÃO (RLS):\nO Supabase não permitiu salvar o produto. Clique no botão 'Diagnóstico' para ver como liberar o acesso (SQL).");
      } else if (err?.code === '22P02') {
        alert("ERRO DE TIPO (UUID):\nA coluna 'id' no Supabase parece ser do tipo UUID, mas o app usa Texto. Mude o tipo da coluna para TEXT no Supabase.");
      } else if (err?.message) {
        alert(`Erro ao sincronizar com nuvem: ${err.message}`);
      }
    }
    
    // Update local state immediately to prevent disappearing
    setProducts(prev => {
      const index = prev.findIndex(p => p.id === finalProduct.id);
      if (index > -1) {
        const updated = [...prev];
        updated[index] = finalProduct;
        return updated;
      }
      return [finalProduct, ...prev];
    });
    
    // Reset form
    setEditingProduct(null);
    setProductName('');
    setProductCode('');
    setProductPrice('');
    setProductCategory('Branding');
    setProductDescription('');
    setProductImage(null);
    setAdditionalProductImages([]);
    
    // Refresh from cloud in background with delay to allow sync to complete
    setTimeout(() => {
      loadData();
    }, 3000); // Increased delay to 3s
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductName(product.name);
    setProductCode(product.code);
    setProductPrice(product.price !== undefined ? product.price : '');
    setProductCategory(product.category);
    setProductDescription(product.description);
    setProductImage(product.image);
    setAdditionalProductImages(product.additionalImages || []);
    setActiveTab('products');
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm(mt.deleteProductConfirm)) {
      await deleteProduct(id);
      loadData();
    }
  };

  const handleManualUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualProofPreview) { alert(t.masterBannerSelectError); return; }
    
    const newCompanyId = Math.random().toString(36).substr(2, 9).toUpperCase();
    const isAnn = isAnnualPlan(manualUserPlan);
    const expiresDays = isAnn ? 365 : 30;

    const qrCode = await generateCompanyQrCode(newCompanyId, window.location.origin);

    const newCompany: Company = {
      id: newCompanyId,
      name: manualUserName,
      email: manualUserEmail.toLowerCase().trim(),
      password: '',
      plan: manualUserPlan,
      verified: true,
      createdAt: new Date().toISOString(),
      isManual: true,
      manualPaymentProof: manualProofPreview,
      qrCode: qrCode || '',
      subscriptionExpiresAt: isFreePlan(manualUserPlan) ? undefined : new Date(Date.now() + expiresDays * 24 * 60 * 60 * 1000).toISOString()
    };
    await saveCompany(newCompany);

    if (manualUserPass) {
      await fetch('/api/hybrid/sync-company', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ company: { ...newCompany, password: manualUserPass } })
      }).catch(() => {});

      await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ companyId: newCompanyId, newPassword: manualUserPass })
      }).catch(() => {});
    }

    if (!isFreePlan(manualUserPlan)) {
      const total = isAnn ? 89.90 : 9.90;
      const amount = total / 1.23;
      const iva = total - amount;
      const tx: Transaction = {
        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
        companyId: newCompanyId,
        companyName: manualUserName,
        planType: manualUserPlan,
        amount,
        ivaAmount: iva,
        totalAmount: total,
        date: new Date().toISOString()
      };
      saveTransaction(tx);
    }

    loadData();
    setShowAddUserModal(false);
    setManualUserName(''); setManualUserEmail(''); setManualUserPass(''); setManualProofPreview(null);
    alert(t.masterManualUserCreated);
  };

  const [, setTick] = useState(0);

  // Escutar BroadcastChannel, Realtime Presence e polling multi-fonte para status online instantâneo
  useEffect(() => {
    let bc: BroadcastChannel | null = null;
    let presenceChannel: any = null;

    const applyPresenceUpdates = (incomingMap: Record<string, string>) => {
      if (!incomingMap || Object.keys(incomingMap).length === 0) return;

      setServerLastSeenMap(prev => {
        const updated = { ...prev };
        Object.entries(incomingMap).forEach(([k, v]) => {
          const existingTime = updated[k] ? new Date(updated[k]).getTime() : 0;
          const newTime = v ? new Date(v).getTime() : 0;
          if (!isNaN(newTime) && newTime >= existingTime) {
            updated[k] = new Date(newTime).toISOString();
          }
        });
        return updated;
      });

      setCompanies(prevCompanies => {
        let changed = false;
        const next = prevCompanies.map(c => {
          const possibleKeys = [
            c.id ? String(c.id).trim() : null,
            c.id ? String(c.id).trim().toLowerCase() : null,
            c.id ? String(c.id).trim().toUpperCase() : null,
            c.email ? String(c.email).toLowerCase().trim() : null
          ].filter(Boolean) as string[];

          let bestServerTime = 0;
          for (const key of possibleKeys) {
            if (incomingMap[key]) {
              const t = new Date(incomingMap[key]).getTime();
              if (!isNaN(t) && t > bestServerTime) bestServerTime = t;
            }
          }

          if (bestServerTime > 0) {
            const currentCompanyTime = c.lastSeenAt ? new Date(c.lastSeenAt).getTime() : 0;
            if (bestServerTime > currentCompanyTime) {
              changed = true;
              const bestIso = new Date(bestServerTime).toISOString();
              return {
                ...c,
                lastSeenAt: bestIso,
                last_seen_at: bestIso
              };
            }
          }
          return c;
        });
        return changed ? next : prevCompanies;
      });
    };

    try {
      if ('BroadcastChannel' in window) {
        bc = new BroadcastChannel('atrios_presence_channel');
        bc.onmessage = (event) => {
          if (event.data && (event.data.companyId || event.data.email)) {
            const { companyId, email, lastSeenAt } = event.data;
            const incoming: Record<string, string> = {};
            if (companyId) {
              const cId = String(companyId).trim();
              incoming[cId] = lastSeenAt;
              incoming[cId.toLowerCase()] = lastSeenAt;
              incoming[cId.toUpperCase()] = lastSeenAt;
            }
            if (email) {
              incoming[String(email).toLowerCase().trim()] = lastSeenAt;
            }
            applyPresenceUpdates(incoming);
            setTick(t => t + 1);
          }
        };
      }
    } catch (e) {}

    try {
      presenceChannel = supabase.channel('atrios-online-presence');
      const syncRealtimeState = () => {
        try {
          const state = presenceChannel.presenceState() || {};
          const nextOnline: Record<string, boolean> = {};
          const incoming: Record<string, string> = {};
          const nowIso = new Date().toISOString();

          Object.entries(state).forEach(([presenceKey, metas]) => {
            const kTrim = String(presenceKey || '').trim();
            if (kTrim) {
              nextOnline[kTrim] = true;
              nextOnline[kTrim.toLowerCase()] = true;
              nextOnline[kTrim.toUpperCase()] = true;
              incoming[kTrim] = nowIso;
              incoming[kTrim.toLowerCase()] = nowIso;
              incoming[kTrim.toUpperCase()] = nowIso;
            }
            if (Array.isArray(metas)) {
              metas.forEach((m: any) => {
                const cId = m?.companyId ? String(m.companyId).trim() : '';
                const em = m?.email ? String(m.email).toLowerCase().trim() : '';
                const ts = m?.lastSeenAt || nowIso;
                if (cId) {
                  nextOnline[cId] = true;
                  nextOnline[cId.toLowerCase()] = true;
                  nextOnline[cId.toUpperCase()] = true;
                  incoming[cId] = ts;
                  incoming[cId.toLowerCase()] = ts;
                  incoming[cId.toUpperCase()] = ts;
                }
                if (em) {
                  nextOnline[em] = true;
                  incoming[em] = ts;
                }
              });
            }
          });

          setRealtimeOnlineKeys(nextOnline);
          if (Object.keys(incoming).length > 0) {
            applyPresenceUpdates(incoming);
          }
          setTick(t => t + 1);
        } catch {}
      };

      presenceChannel
        .on('presence', { event: 'sync' }, syncRealtimeState)
        .on('presence', { event: 'join' }, syncRealtimeState)
        .on('presence', { event: 'leave' }, syncRealtimeState)
        .subscribe();
    } catch {}

    const fetchPresence = async () => {
      const mergedMap: Record<string, string> = {};
      const putTime = (k: string, iso: string) => {
        if (!k || !iso) return;
        const ts = new Date(iso).getTime();
        if (isNaN(ts)) return;
        const existingTs = mergedMap[k] ? new Date(mergedMap[k]).getTime() : 0;
        if (ts > existingTs) mergedMap[k] = new Date(ts).toISOString();
      };

      await Promise.all([
        fetch('/api/user/last-seen', { headers: getAuthHeaders(), cache: 'no-store' })
          .then(res => res.json())
          .then(data => {
            if (data?.success && data.lastSeenMap) {
              Object.entries(data.lastSeenMap).forEach(([k, v]) => putTime(k, v as string));
            }
          })
          .catch(() => {}),
        safeFetch<any[]>(
          supabase.from('app_settings').select('id, config_data, updated_at').like('id', 'presence_%')
        )
          .then(({ data }) => {
            if (!Array.isArray(data)) return;
            data.forEach((row) => {
              let parsed: any = null;
              try {
                parsed = typeof row.config_data === 'string' ? JSON.parse(row.config_data) : row.config_data;
              } catch {}
              const lastSeenAt = parsed?.lastSeenAt || row.updated_at;
              const cId = parsed?.companyId ? String(parsed.companyId).trim() : String(row.id || '').replace(/^presence_/, '').trim();
              const em = parsed?.email ? String(parsed.email).toLowerCase().trim() : '';
              if (cId) {
                putTime(cId, lastSeenAt);
                putTime(cId.toLowerCase(), lastSeenAt);
                putTime(cId.toUpperCase(), lastSeenAt);
              }
              if (em) putTime(em, lastSeenAt);
            });
          })
          .catch(() => {})
      ]);

      applyPresenceUpdates(mergedMap);
    };

    fetchPresence();
    const timer = setInterval(() => {
      fetchPresence();
      setTick(t => t + 1);
    }, 4000); // Polling a cada 4 segundos

    return () => {
      if (bc) bc.close();
      if (presenceChannel) {
        try {
          supabase.removeChannel(presenceChannel);
        } catch {}
      }
      clearInterval(timer);
    };
  }, []);

  const getUserOnlineStatus = (company: Company) => {
    if (!company) {
      return {
        isOnline: false,
        lastSeenMs: 0,
        label: mt.offlineLabel,
        detail: mt.noRecord,
        badgeColor: 'bg-slate-800/80 text-slate-400 border border-slate-700/50',
        dotColor: 'bg-slate-600'
      };
    }

    const possibleKeys = [
      company.id ? String(company.id).trim() : null,
      company.id ? String(company.id).trim().toLowerCase() : null,
      company.id ? String(company.id).trim().toUpperCase() : null,
      company.email ? String(company.email).toLowerCase().trim() : null,
      (company as any).company_id ? String((company as any).company_id).trim() : null,
      (company as any).company_id ? String((company as any).company_id).trim().toLowerCase() : null,
      (company as any).companyid ? String((company as any).companyid).trim() : null
    ].filter(Boolean) as string[];

    const isRealtimeOnline = possibleKeys.some(key => Boolean(realtimeOnlineKeys[key]));

    const serverTimes: number[] = [];
    for (const key of possibleKeys) {
      if (serverLastSeenMap[key]) {
        const t = new Date(serverLastSeenMap[key]).getTime();
        if (!isNaN(t)) serverTimes.push(t);
      }
    }
    const maxServerTime = serverTimes.length > 0 ? Math.max(...serverTimes) : 0;

    // Também verificar armazenamento local de empresas
    const stored = getStoredCompanies();
    const localComp = stored.find(c => 
      String(c.id) === String(company.id) || 
      (c.email && company.email && c.email.toLowerCase().trim() === company.email.toLowerCase().trim())
    );

    const companyTimes = [
      company.lastSeenAt,
      (company as any).last_seen_at,
      localComp?.lastSeenAt,
      (localComp as any)?.last_seen_at
    ].filter(Boolean)
     .map(t => new Date(t!).getTime())
     .filter(t => !isNaN(t));

    const maxCompanyTime = companyTimes.length > 0 ? Math.max(...companyTimes) : 0;
    const timeMs = Math.max(maxServerTime, maxCompanyTime, isRealtimeOnline ? Date.now() : 0);

    if (isRealtimeOnline) {
      return {
        isOnline: true,
        lastSeenMs: timeMs || Date.now(),
        label: mt.onlineLabel,
        detail: mt.activeNow,
        badgeColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40',
        dotColor: 'bg-emerald-500 shadow-[0_0_8px_#10b981]'
      };
    }

    if (!timeMs) {
      return {
        isOnline: false,
        lastSeenMs: 0,
        label: mt.offlineLabel,
        detail: mt.neverAccessed,
        badgeColor: 'bg-slate-800/80 text-slate-400 border border-slate-700/50',
        dotColor: 'bg-slate-600'
      };
    }

    const nowMs = Date.now();
    const diffMs = Math.max(0, nowMs - timeMs);
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Menos de 2.5 minutos (150 segundos) de inatividade = ONLINE
    if (diffSeconds < 150) {
      return {
        isOnline: true,
        lastSeenMs: timeMs,
        label: mt.onlineLabel,
        detail: mt.activeNow,
        badgeColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40',
        dotColor: 'bg-emerald-500 shadow-[0_0_8px_#10b981]'
      };
    }

    let detail = '';
    if (diffMinutes < 1) {
      detail = mt.ago1Min;
    } else if (diffMinutes < 60) {
      detail = mt.agoMins.replace('{n}', String(diffMinutes));
    } else if (diffHours < 24) {
      detail = mt.agoHours.replace('{n}', String(diffHours));
    } else if (diffDays === 1) {
      detail = mt.ago1Day;
    } else if (diffDays < 30) {
      detail = mt.agoDays.replace('{n}', String(diffDays));
    } else {
      detail = mt.ago30PlusDays;
    }

    return {
      isOnline: false,
      lastSeenMs: timeMs,
      label: mt.offlineLabel,
      detail,
      badgeColor: 'bg-slate-800/80 text-slate-400 border border-slate-700/50',
      dotColor: 'bg-slate-500'
    };
  };

  const getDaysInfo = (company: Company) => {
    const rawLogin = company.firstLoginAt || (company as any).first_login_at || company.lastSeenAt || (company as any).last_seen_at || (company as any).createdAt || (company as any).created_at;
    if (!rawLogin) return t.masterWaitingLogin;
    const now = Date.now();
    const firstLogin = new Date(rawLogin).getTime();
    if (isNaN(firstLogin)) return t.masterWaitingLogin;

    if (company.subscriptionExpiresAt) {
      const expTime = new Date(company.subscriptionExpiresAt).getTime();
      if (!isNaN(expTime)) {
        return `${Math.max(0, Math.ceil((expTime - now) / 86400000))} ${t.masterDaysRemaining}`;
      }
    }

    const days = Math.floor((now - firstLogin) / 86400000);
    return `${days <= 0 ? 0 : days} ${t.masterDaysOfUse}`;
  };

  type ClientRefundInfo = {
    status: 'free' | 'eligible' | 'expired';
    purchaseMs: number | null;
    deadlineMs: number | null;
    amount: number;
    planLabel: string;
    source: 'stripe' | 'affiliate_log' | 'calculated' | 'manual' | 'none';
    timeText: string;
    isCurrentlyFree: boolean;
  };

  const getClientRefundInfo = (company: Company): ClientRefundInfo => {
    const REFUND_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
    const nowMs = Date.now();
    const isCurrentlyFree = company.plan === PlanType.FREE;

    const paidTxs = transactions
      .filter((tx) => String(tx.companyId) === String(company.id) && Number(tx.totalAmount || tx.amount || 0) > 0)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestTx = paidTxs[0] || null;

    let affMatch: AffiliateReferral | null = null;
    for (const aff of affiliatesList) {
      const found = (aff.referrals || []).find(
        (r) => String(r.companyId) === String(company.id) && Number(r.lastPurchaseAmount || 0) > 0 && r.lastPurchaseAt
      );
      if (found) {
        affMatch = found;
        break;
      }
    }

    let purchaseMs: number | null = null;
    let source: ClientRefundInfo['source'] = 'none';
    let amount = 0;
    let rawPlan = String(company.plan || PlanType.FREE);

    if (latestTx && latestTx.date && !isNaN(new Date(latestTx.date).getTime())) {
      purchaseMs = new Date(latestTx.date).getTime();
      source = 'stripe';
      amount = Number(latestTx.totalAmount || latestTx.amount || 0);
      rawPlan = String(latestTx.planType || company.plan);
    } else if (affMatch && affMatch.lastPurchaseAt && !isNaN(new Date(affMatch.lastPurchaseAt).getTime())) {
      purchaseMs = new Date(affMatch.lastPurchaseAt).getTime();
      source = 'affiliate_log';
      amount = Number(affMatch.lastPurchaseAmount || 0);
      rawPlan = String(affMatch.lastPurchasePlan || company.plan);
    } else if (!isCurrentlyFree && company.subscriptionExpiresAt) {
      const expMs = new Date(company.subscriptionExpiresAt).getTime();
      if (!isNaN(expMs)) {
        if (company.plan === PlanType.PREMIUM_ANNUAL) {
          const startDate = new Date(expMs);
          startDate.setFullYear(startDate.getFullYear() - 1);
          purchaseMs = startDate.getTime();
          amount = 89.9;
        } else {
          purchaseMs = expMs - 30 * 24 * 60 * 60 * 1000;
          amount = 9.9;
        }
        source = company.isManual ? 'manual' : 'calculated';
      }
    }

    if (!purchaseMs || (isCurrentlyFree && !latestTx)) {
      return {
        status: 'free',
        purchaseMs: null,
        deadlineMs: null,
        amount: 0,
        planLabel: getTranslatedPlan(company.plan),
        source: 'none',
        timeText: mt.refundFreeBadge,
        isCurrentlyFree
      };
    }

    const deadlineMs = purchaseMs + REFUND_WINDOW_MS;
    const isEligible = nowMs <= deadlineMs;
    const planLabel = getTranslatedPlan(rawPlan);

    if (isEligible) {
      const msLeft = Math.max(0, deadlineMs - nowMs);
      const dLeft = Math.floor(msLeft / (24 * 60 * 60 * 1000));
      const hLeft = Math.max(1, Math.floor((msLeft % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000)));
      const timeText = dLeft > 0
        ? `${mt.refundRemainingPrefix} ${dLeft}${mt.refundDaysShort} ${hLeft}${mt.refundHoursShort}`
        : `${mt.refundRemainingPrefix} ${hLeft}${mt.refundHoursShort}`;
      return {
        status: 'eligible',
        purchaseMs,
        deadlineMs,
        amount,
        planLabel,
        source,
        timeText,
        isCurrentlyFree
      };
    }

    const msElapsed = Math.max(0, nowMs - purchaseMs);
    const dElapsed = Math.floor(msElapsed / (24 * 60 * 60 * 1000));
    const timeText = `${mt.refundExpiredAgoPrefix} ${dElapsed}${mt.refundDaysShort}`;
    return {
      status: 'expired',
      purchaseMs,
      deadlineMs,
      amount,
      planLabel,
      source,
      timeText,
      isCurrentlyFree
    };
  };

  const handleRecordManualRefund = async (company: Company) => {
    const confirmText = mt.refundRecordManualConfirm.replace('{name}', company.name || '');
    if (!window.confirm(confirmText)) return;

    setIsRecordingManualRefund(true);
    try {
      const dateStr = new Date().toLocaleDateString(locale);
      const noteAddition = mt.refundManualNoteEntry.replace('{date}', dateStr);
      const updatedNotes = [company.masterNotes?.trim(), noteAddition].filter(Boolean).join('\n');

      const updated: Company = {
        ...company,
        plan: PlanType.FREE,
        subscriptionExpiresAt: undefined,
        masterNotes: updatedNotes
      };
      await saveCompany(updated);
      try {
        await supabase.from('companies').update({
          plan: PlanType.FREE,
          subscriptionExpiresAt: null,
          stripe_subscription_id: null,
          master_notes: updatedNotes
        }).eq('id', company.id);
      } catch (e) {
        console.warn('Direct Supabase update error on manual refund:', e);
      }

      await fetch('/api/affiliates/sync-referral-status', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: company.id,
          companyName: company.name,
          companyEmail: company.email,
          plan: 'free',
          subscriptionStatus: 'cancelled',
          amount: 0,
          triggerSalePush: false
        })
      }).catch(() => {});

      fetch('/api/push/notify-user', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          companyId: company.id,
          email: company.email,
          title: 'Cancelamento & Estorno Registado ✅',
          body: 'O cancelamento dentro do período experimental de 3 dias foi processado e a sua conta regressou ao Plano Grátis.',
          sourceLang: 'pt',
          url: '/?tab=plans'
        })
      }).catch(() => {});

      setCompanies(prev => {
        const next = prev.map(c => c.id === company.id ? updated : c);
        companiesRef.current = next;
        return next;
      });
      setRefundCheckCompany(null);
      await loadData();
      void loadAffiliates(true);
      alert(mt.refundRecordManualSuccess.replace('{name}', company.name || ''));
    } finally {
      setIsRecordingManualRefund(false);
    }
  };

  const pendingUnlockCompanies = useMemo(() => {
    return companies.filter(c => Boolean(c.unlockRequested || (c as any).unlock_requested || (c as any).unlockrequested));
  }, [companies]);

  const getUnreadCount = (companyId: string) => {
    return getMessages(companyId).filter(m => m.senderRole === 'user' && !m.read).length;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6 lg:p-8 font-sans relative overflow-x-hidden">
      
      {/* Balão Flutuante de Notificação de Desbloqueio no Master */}
      {pendingUnlockCompanies.length > 0 && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[10002] bg-gradient-to-r from-red-600 via-amber-600 to-red-600 text-white px-8 py-4 rounded-[2.5rem] shadow-2xl flex items-center gap-5 border-2 border-amber-400 animate-in slide-in-from-top backdrop-blur-xl">
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 animate-bounce">
            <Key size={26} className="text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping" />
              <p className="font-black text-xs uppercase tracking-widest text-amber-200">
                {pendingUnlockCompanies.length === 1 
                  ? mt.unlockAlertSingle 
                  : `${pendingUnlockCompanies.length} ${mt.unlockAlertPlural}`}
              </p>
            </div>
            <p className="text-xs font-bold text-white/90 truncate max-w-[320px] sm:max-w-[450px]">
              {pendingUnlockCompanies.map(c => c.name).join(', ')}
            </p>
          </div>
          <button 
            onClick={() => { setActiveTab('users'); setLastUnlockAlert(null); }} 
            className="px-5 py-2.5 bg-white text-slate-950 hover:bg-amber-300 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 shrink-0 flex items-center gap-2"
          >
            <Key size={14} />
            {mt.unlockBtnNow}
          </button>
        </div>
      )}

      {lastMessageAlert && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[10002] bg-blue-600 text-white px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-4 animate-in slide-in-from-top border border-blue-400">
           <MessageSquare size={24} className="animate-bounce" />
           <div><p className="font-black text-xs uppercase tracking-widest">{lastMessageAlert.name}</p><p className="text-[10px] font-bold opacity-80 truncate max-w-[200px]">{lastMessageAlert.content}</p></div>
           <button onClick={() => { if (lastMessageAlert.companyId) { selectChat(lastMessageAlert.companyId); } else { selectMasterTab('messages'); } setLastMessageAlert(null); }} className="px-4 py-2 bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer">{t.viewProof}</button>
           <button onClick={() => setLastMessageAlert(null)} className="cursor-pointer"><X size={18} /></button>
        </div>
      )}

      {lastUnlockAlert && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[10002] bg-amber-600 text-white px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-4 animate-in slide-in-from-top border border-amber-400">
           <AlertCircle size={24} className="animate-pulse" />
           <div><p className="font-black text-xs uppercase tracking-widest">{t.notifyMasterUnlockRequest}</p><p className="text-[10px] font-bold opacity-80">{lastUnlockAlert}</p></div>
           <button onClick={() => { setActiveTab('users'); setLastUnlockAlert(null); }} className="px-4 py-2 bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest">{t.viewProof}</button>
           <button onClick={() => setLastUnlockAlert(null)}><X size={18} /></button>
        </div>
      )}

      {showProofModal && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/95 p-12 backdrop-blur-md animate-in fade-in">
           <button onClick={() => setShowProofModal(null)} className="absolute top-8 right-8 p-4 bg-white/10 rounded-full hover:bg-red-500"><X size={32} /></button>
           <div className="max-w-4xl w-full h-full flex flex-col items-center justify-center gap-6"><h3 className="text-3xl font-black italic">{t.masterViewPaymentProof}</h3><div className="flex-1 w-full bg-white/5 rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl"><img src={showProofModal} className="w-full h-full object-contain p-4" alt="Comprovativo" /></div></div>
        </div>
      )}

      {showDurationModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm animate-in fade-in">
           <div className="bg-slate-900 w-full max-w-md rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h2 className="text-xl font-black italic flex items-center gap-3 text-emerald-500 uppercase"><Zap size={24} /> {t.masterUpgradeUser}</h2>
                <button onClick={() => setShowDurationModal(null)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
              </div>
              <div className="p-8 space-y-4">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest text-center mb-4">{t.masterTableIdCompany}: {showDurationModal.name}</p>
                <div className="grid grid-cols-1 gap-2.5">
                  {[
                    { label: mt.durationTest2Min, minutes: 2, isTest: true },
                    { label: mt.duration7Days, minutes: 7 * 24 * 60 },
                    { label: mt.duration14Days, minutes: 14 * 24 * 60 },
                    { label: mt.duration30Days, minutes: 30 * 24 * 60 },
                    { label: mt.duration1Year, minutes: 365 * 24 * 60 },
                    { label: mt.durationRevertFree, minutes: 0, isReset: true }
                  ].map(opt => (
                    <button 
                      key={opt.minutes}
                      onClick={() => handleRemoveRestrictions(showDurationModal, opt.minutes)}
                      className={`w-full py-3.5 px-4 rounded-2xl font-black text-xs uppercase tracking-wider transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                        opt.isTest 
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500 hover:text-slate-950 hover:border-amber-400 shadow-lg shadow-amber-500/10'
                          : opt.isReset
                            ? 'bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500 hover:text-white hover:border-red-400 mt-2'
                            : 'bg-white/5 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 border-white/5 hover:border-emerald-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button onClick={() => setShowDurationModal(null)} className="w-full py-3 mt-2 text-slate-500 font-black text-xs uppercase hover:text-white transition-all">
                  {t.cancel}
                </button>
              </div>
           </div>
        </div>
      )}

      {showResetPassModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm animate-in fade-in">
           <div className="bg-slate-900 w-full max-w-md rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h2 className="text-xl font-black italic flex items-center gap-3 text-amber-500 uppercase"><Lock size={24} /> {t.resetPasswordTitle}</h2>
                <button onClick={() => setShowResetPassModal(null)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
              </div>
              <form onSubmit={handleResetPasswordSubmit} className="p-10 space-y-6">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest text-center">{showResetPassModal.name}</p>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.passwordLabel}</label>
                  <input 
                    required 
                    type="text" 
                    value={newPassValue || ''} 
                    onChange={e => setNewPassValue(e.target.value)} 
                    placeholder={mt.newPassPlaceholder} 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold outline-none"
                  />
                </div>
                <button type="submit" className="w-full py-5 bg-amber-500 text-slate-950 rounded-[1.5rem] font-black text-lg hover:bg-amber-400 uppercase shadow-xl">
                  {t.saveChanges}
                </button>
                <button type="button" onClick={() => setShowResetPassModal(null)} className="w-full py-2 text-slate-500 font-black text-xs uppercase hover:text-white transition-all">
                  {t.cancel}
                </button>
              </form>
           </div>
        </div>
      )}

      {showNotesModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm animate-in fade-in">
           <div className="bg-slate-900 w-full max-w-lg rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h2 className="text-xl font-black italic flex items-center gap-3 text-amber-500 uppercase">
                  <FileText size={24} /> {mt.notesModalTitle}
                </h2>
                <button onClick={() => setShowNotesModal(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSaveNotesSubmit} className="p-8 space-y-6">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-500/20 text-amber-400 rounded-xl flex items-center justify-center font-black uppercase text-base shrink-0">
                    {showNotesModal.name?.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-black text-sm text-white truncate">{showNotesModal.name}</p>
                    <p className="text-xs font-bold text-slate-400 truncate">{showNotesModal.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <span>{mt.notesModalLabel}</span>
                  </label>
                  <textarea 
                    rows={6}
                    value={notesTextValue} 
                    onChange={e => setNotesTextValue(e.target.value)} 
                    placeholder={mt.notesPlaceholder} 
                    className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-xs font-medium text-white placeholder-slate-500 outline-none focus:border-amber-500/50 transition-colors leading-relaxed resize-none"
                  />
                  <p className="text-[10px] text-slate-500 italic ml-1">
                    {mt.notesPrivacyHint}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="submit" 
                    className="flex-1 py-4 bg-amber-500 text-slate-950 rounded-2xl font-black text-sm uppercase tracking-wider hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/10 cursor-pointer"
                  >
                    {mt.saveNoteBtn}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowNotesModal(null)} 
                    className="px-6 py-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl font-black text-xs uppercase tracking-wider transition-all"
                  >
                    {t.cancel}
                  </button>
                </div>
              </form>
           </div>
        </div>
      )}

      {showAddUserModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm animate-in fade-in">
           <div className="bg-slate-900 w-full max-w-2xl rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden">
              <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5"><h2 className="text-2xl font-black italic flex items-center gap-3 text-amber-500 uppercase"><UserPlus size={28} /> {t.masterCreateManualUser}</h2><button onClick={() => setShowAddUserModal(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button></div>
              <form onSubmit={handleManualUserSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto no-scrollbar">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input required type="text" value={manualUserName || ''} onChange={e => setManualUserName(e.target.value)} placeholder={t.companyLabel} className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 outline-none font-bold" />
                    <input required type="email" value={manualUserEmail || ''} onChange={e => setManualUserEmail(e.target.value)} placeholder={t.emailLabel} className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 outline-none font-bold" />
                    <input required type="password" value={manualUserPass || ''} onChange={e => setManualUserPass(e.target.value)} placeholder={t.passwordLabel} className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 outline-none font-bold" />
                    <select value={manualUserPlan} onChange={e => setManualUserPlan(e.target.value as PlanType)} className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 outline-none font-bold uppercase text-xs">
                       <option value={PlanType.FREE}>{t.planFree}</option><option value={PlanType.PREMIUM_MONTHLY}>{t.planMonthly}</option><option value={PlanType.PREMIUM_ANNUAL}>{t.planAnnual}</option>
                    </select>
                 </div>
                 <label className={`border-4 border-dashed border-white/10 rounded-[2.5rem] p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 h-48 relative ${manualProofPreview ? 'bg-emerald-500/5' : ''}`}>{manualProofPreview ? <img src={manualProofPreview} className="h-24 rounded-lg shadow-xl" /> : <div className="flex flex-col items-center"><Upload size={24} className="mb-2 text-slate-400" /><span className="text-[10px] font-black uppercase">{t.masterUploadClick}</span></div>}<input required type="file" className="hidden" accept="image/*" onChange={e => {const f=e.target.files?.[0]; if(f){const r=new FileReader(); r.onloadend=()=>setManualProofPreview(r.result as string); r.readAsDataURL(f);}}} /></label>
                 <div className="flex gap-4"><button type="submit" className="flex-1 py-5 bg-amber-500 text-slate-950 rounded-[1.5rem] font-black text-lg hover:bg-amber-400 shadow-xl uppercase">{t.masterAddUser}</button><button type="button" onClick={() => setShowAddUserModal(false)} className="px-10 py-5 bg-white/5 rounded-[1.5rem] font-black text-sm uppercase">{t.cancel}</button></div>
              </form>
           </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 min-w-0">
        {(() => {
          const navGroups: Array<{
            id: string;
            title: string;
            dotClass: string;
            items: Array<{
              id: typeof activeTab;
              label: string;
              icon: React.ComponentType<{ size?: number; className?: string }>;
              badge?: number;
              badgeColor?: 'red' | 'amber';
            }>;
          }> = [
            {
              id: 'operations',
              title: mt.navGroupOperations,
              dotClass: 'bg-amber-400',
              items: [
                { id: 'home', label: t.masterHomeTab, icon: LayoutDashboard },
                {
                  id: 'client_requests',
                  label: mt.navClientRequests,
                  icon: Wrench,
                  badge: pendingClientRequestsCount,
                  badgeColor: 'red',
                },
                {
                  id: 'users',
                  label: t.masterUsersTab,
                  icon: Users,
                  badge: totalUsersBadgeCount,
                  badgeColor: 'red',
                },
                {
                  id: 'messages',
                  label: t.masterMessagesTab,
                  icon: MessageSquare,
                  badge: unreadMessagesTotalCount,
                  badgeColor: 'red',
                },
                {
                  id: 'jobs',
                  label: mt.navJobs,
                  icon: HardHat,
                  badge: pendingJobsCount,
                  badgeColor: 'amber',
                },
              ],
            },
            {
              id: 'commerce',
              title: mt.navGroupCommerce,
              dotClass: 'bg-emerald-400',
              items: [
                {
                  id: 'affiliates',
                  label: at.masterTabLabel,
                  icon: QrCode,
                  badge: unreadAffiliatesTotalCount,
                  badgeColor: 'red',
                },
                {
                  id: 'store',
                  label: t.masterStoreTab,
                  icon: ShoppingBag,
                  badge: pendingStoreOrdersCount,
                  badgeColor: 'amber',
                },
                { id: 'products', label: mt.navProducts, icon: Package },
                { id: 'coupons', label: t.masterCouponsTab, icon: Ticket },
              ],
            },
            {
              id: 'media',
              title: mt.navGroupMedia,
              dotClass: 'bg-blue-400',
              items: [
                { id: 'push', label: mt.navSendPush, icon: Smartphone },
                { id: 'notifications', label: t.masterNotificationsTab, icon: Bell },
                { id: 'banners', label: mt.navBanners, icon: Layers },
                { id: 'hero_video', label: mt.navHeroVideo, icon: Film },
              ],
            },
            {
              id: 'system',
              title: mt.navGroupSystem,
              dotClass: 'bg-slate-400',
              items: [
                { id: 'app_update', label: mt.navAppUpdate, icon: RefreshCw },
                { id: 'backup', label: mt.navBackup, icon: Database },
              ],
            },
          ];

          const allNavItems = navGroups.flatMap(g => g.items);
          const currentTabMeta = allNavItems.find(item => item.id === activeTab) || allNavItems[0];
          const totalMenuAlerts =
            pendingClientRequestsCount +
            totalUsersBadgeCount +
            unreadMessagesTotalCount +
            pendingJobsCount +
            pendingStoreOrdersCount;

          return (
            <header className="space-y-4 border-b border-white/10 pb-6">
              {/* Top Utility Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="bg-amber-500 p-2.5 sm:p-3 rounded-2xl shadow-lg shadow-amber-500/20 shrink-0">
                    <ShieldCheck size={28} className="text-slate-950" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tighter italic uppercase truncate">
                      {t.masterPanelTitle}
                    </h1>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[11px] truncate">
                      {t.masterPanelSub}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 ml-auto">
                  {onLocaleChange && (
                    <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-xl px-3 py-2 shrink-0">
                      <Globe size={14} className="text-amber-400 shrink-0" />
                      <select
                        value={locale}
                        onChange={(e) => onLocaleChange(e.target.value as Locale)}
                        aria-label="Language"
                        className="bg-transparent text-xs font-black text-white uppercase outline-none cursor-pointer"
                      >
                        {LOCALE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                            {opt.flag} {opt.shortLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 transition-all font-black text-xs uppercase tracking-wider shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <LogOut size={15} /> {t.logout}
                  </button>
                </div>
              </div>

              {/* Mobile Menu Toggle Bar */}
              <div className="md:hidden">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(prev => !prev)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-900/90 border border-white/15 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Menu size={18} className="text-amber-400 shrink-0" />
                    <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 shrink-0">
                      {mt.menuLabel}
                    </span>
                    <span className="text-xs font-black uppercase text-white truncate flex items-center gap-1.5">
                      <currentTabMeta.icon size={14} className="text-amber-400 shrink-0" />
                      {currentTabMeta.label}
                    </span>
                    {totalMenuAlerts > 0 && (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tabular-nums">
                        +{totalMenuAlerts}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase text-amber-400 shrink-0">
                    <span>{mobileNavOpen ? mt.menuHide : mt.menuOpen}</span>
                    {mobileNavOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>
              </div>

              {/* Organized Grouped Navigation Dock */}
              <nav
                aria-label="Master Navigation"
                className={`${mobileNavOpen ? 'grid' : 'hidden'} md:grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-stretch`}
              >
                {navGroups.map(group => (
                  <div
                    key={group.id}
                    className="bg-slate-900/65 border border-white/10 rounded-2xl p-3 flex flex-col gap-2 min-w-0"
                  >
                    <div className="flex items-center gap-2 px-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${group.dotClass} shrink-0`} />
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400 truncate">
                        {group.title}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map(tab => {
                        const isActive = activeTab === tab.id;
                        const badgeVal = tab.badge || 0;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => selectMasterTab(tab.id)}
                            className={`relative px-3 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer border ${
                              isActive
                                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20 font-black'
                                : 'bg-white/[0.04] text-slate-300 border-white/[0.06] hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <tab.icon size={14} className="shrink-0" />
                            <span>{tab.label}</span>
                            {badgeVal > 0 && (
                              <span
                                className={`ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-black tabular-nums ${
                                  tab.badgeColor === 'amber'
                                    ? 'bg-amber-400 text-slate-950'
                                    : 'bg-red-600 text-white'
                                } ${isActive ? 'ring-1 ring-slate-950/30' : ''}`}
                              >
                                +{badgeVal}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            </header>
          );
        })()}

        {pendingUnlockCompanies.length > 0 && (
          <div className="bg-gradient-to-r from-red-600 via-amber-600 to-red-600 p-1 rounded-[2.5rem] shadow-2xl shadow-red-600/40 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-slate-950/95 backdrop-blur-xl rounded-[2.3rem] p-6 sm:p-8 border border-red-500/50 space-y-4">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xl shadow-red-600/80 ring-4 ring-amber-400/80 animate-pulse">
                    <Key size={30} className="animate-bounce text-amber-200" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-3.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-black uppercase tracking-wider animate-pulse border border-amber-300 shadow-md">
                        🚨 {pendingUnlockCompanies.length} {mt.pendingUnlockBannerBadge}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-white italic tracking-tight mt-1">
                      {mt.pendingUnlockBannerTitle}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => selectMasterTab('users')}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all border border-white/20 shrink-0"
                >
                  {mt.viewUsersTableBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {pendingUnlockCompanies.map(c => (
                  <div key={c.id} className="bg-white/5 border-2 border-red-500/60 hover:border-amber-400/80 p-5 rounded-2xl flex flex-col justify-between gap-3 shadow-xl transition-all group">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-black text-base text-amber-300 truncate">{c.name}</span>
                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-red-500/30 text-red-300 border border-red-500/40 text-[9px] font-black uppercase animate-pulse">
                          🔑 {mt.pendingStatusBadge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-bold truncate">{c.email}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">ID: {c.id}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => toggleUnlock(c)}
                        className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-emerald-500/30 active:scale-95 transition-all flex items-center justify-center gap-2"
                      >
                        <Unlock size={14} /> {mt.unlockNowBtn}
                      </button>
                      <button
                        onClick={() => selectChat(c.id)}
                        className="p-3 bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white rounded-xl font-black text-xs transition-all border border-blue-500/30"
                        title={mt.sendMessageTooltip}
                      >
                        <MessageSquare size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <div className="space-y-10 animate-in fade-in">
            {/* Quick Action Badges Bar */}
            {(pendingClientRequestsCount > 0 || unreadMessagesTotalCount > 0 || totalUsersBadgeCount > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {pendingClientRequestsCount > 0 && (
                  <button
                    onClick={() => setActiveTab('client_requests')}
                    className="p-5 bg-gradient-to-r from-amber-500/20 to-amber-600/10 border-2 border-amber-500/40 hover:border-amber-400 rounded-3xl flex items-center justify-between text-left transition-all group shadow-xl hover:scale-[1.01] cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-lg">
                        <Wrench size={22} />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase text-amber-400">{mt.quickClientRequestsTitle}</p>
                        <p className="text-sm font-black text-white">{mt.quickClientRequestsSub}</p>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-red-600 text-white font-black text-xs border border-red-400 shadow-md animate-pulse">
                      +{pendingClientRequestsCount}
                    </span>
                  </button>
                )}

                {unreadMessagesTotalCount > 0 && (
                  <button
                    onClick={() => setActiveTab('messages')}
                    className="p-5 bg-gradient-to-r from-blue-500/20 to-blue-600/10 border-2 border-blue-500/40 hover:border-blue-400 rounded-3xl flex items-center justify-between text-left transition-all group shadow-xl hover:scale-[1.01] cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-black shadow-lg">
                        <MessageSquare size={22} />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase text-blue-400">{mt.quickMessagesTitle}</p>
                        <p className="text-sm font-black text-white">{mt.quickMessagesSub}</p>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-red-600 text-white font-black text-xs border border-red-400 shadow-md animate-pulse">
                      +{unreadMessagesTotalCount}
                    </span>
                  </button>
                )}

                {totalUsersBadgeCount > 0 && (
                  <button
                    onClick={() => selectMasterTab('users')}
                    className="p-5 bg-gradient-to-r from-emerald-500/20 to-emerald-600/10 border-2 border-emerald-500/40 hover:border-emerald-400 rounded-3xl flex items-center justify-between text-left transition-all group shadow-xl hover:scale-[1.01] cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shadow-lg">
                        <Users size={22} />
                      </div>
                      <div>
                        <p className="text-xs font-black uppercase text-emerald-400">{mt.quickUsersTitle}</p>
                        <p className="text-sm font-black text-white">{mt.quickUsersSub}</p>
                      </div>
                    </div>
                    <span className="px-3.5 py-1.5 rounded-full bg-red-600 text-white font-black text-xs border border-red-400 shadow-md animate-pulse">
                      +{totalUsersBadgeCount}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Módulo de Atualização Remota Global OTA (Sem Reinstalar) */}
            <MasterAppUpdateManager locale={locale} />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] shadow-xl">
                <TrendingUp className="text-emerald-400 mb-4" />
                <p className="text-[10px] text-slate-500 uppercase font-black mb-1">{t.salesInPeriod}</p>
                <p className="text-3xl font-black">{financialStats.totalRevenue.toLocaleString(locale, { style: 'currency', currency: 'EUR' })}</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] shadow-xl">
                <Zap className="text-blue-400 mb-4" />
                <p className="text-[10px] text-slate-500 uppercase font-black mb-1">{t.masterMonthlyUsers}</p>
                <div className="flex items-end justify-between">
                  <p className="text-3xl font-black">{userStats.monthly}</p>
                  <p className="text-xs font-bold text-blue-400 mb-1">{financialStats.monthlySales.toLocaleString(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}</p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] shadow-xl">
                <Crown className="text-amber-400 mb-4" />
                <p className="text-[10px] text-slate-500 uppercase font-black mb-1">{t.masterAnnualUsers}</p>
                <div className="flex items-end justify-between">
                  <p className="text-3xl font-black">{userStats.annual}</p>
                  <p className="text-xs font-bold text-amber-400 mb-1">{financialStats.annualSales.toLocaleString(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}</p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] shadow-xl">
                <Users className="text-slate-400 mb-4" />
                <p className="text-[10px] text-slate-500 uppercase font-black mb-1">{t.masterFreeUsers}</p>
                <p className="text-3xl font-black">{userStats.free}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] h-[400px] shadow-2xl">
                 <h3 className="text-sm font-black uppercase mb-8 italic flex items-center gap-2">
                   <BarChart3 size={18} className="text-blue-400" /> {t.salesInPeriod}
                 </h3>
                 <ResponsiveContainer width="100%" height="80%">
                   <BarChart data={chartDataSales}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                     <XAxis dataKey="name" tick={{fill: '#94a3b8', fontSize: 11}} />
                     <YAxis tick={{fill: '#94a3b8', fontSize: 11}} />
                     <Tooltip 
                       contentStyle={{backgroundColor: '#0f172a', border: 'none', borderRadius: '12px'}}
                       itemStyle={{fontWeight: 'bold'}}
                     />
                     <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                       {chartDataSales.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Bar>
                   </BarChart>
                 </ResponsiveContainer>
               </div>
               <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] h-[400px] shadow-2xl">
                 <h3 className="text-sm font-black uppercase mb-8 italic flex items-center gap-2">
                   <PieChartIcon size={18} className="text-amber-400" /> {t.masterPlanDistribution}
                 </h3>
                 <ResponsiveContainer width="100%" height="80%">
                   <PieChart>
                     <Pie 
                       data={chartDataPlans} 
                       cx="50%" 
                       cy="50%" 
                       innerRadius={60} 
                       outerRadius={80} 
                       paddingAngle={5} 
                       dataKey="value"
                     >
                       {chartDataPlans.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip 
                       contentStyle={{backgroundColor: '#0f172a', border: 'none', borderRadius: '12px'}}
                       itemStyle={{fontWeight: 'bold'}}
                     />
                   </PieChart>
                 </ResponsiveContainer>
               </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden animate-in fade-in">
            <div className="p-8 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-xl font-black flex items-center gap-3 italic text-amber-500 uppercase">
                  <Users size={24} /> {t.masterUserManagement}
                </h2>
                {(() => {
                  const onlineCount = companies.filter(c => getUserOnlineStatus(c).isOnline).length;
                  return onlineCount > 0 ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-wider border border-emerald-500/40">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      {onlineCount} {mt.onlineNowSuffix}
                    </span>
                  ) : null;
                })()}
                {pendingRequestsCount > 0 && (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider animate-pulse border border-red-400 shadow-lg shadow-red-600/50">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300"></span>
                    </span>
                    +{pendingRequestsCount} {mt.unlockRequestsSuffix}
                  </span>
                )}
                {recentNewUsersCount > 0 && (
                  <button
                    type="button"
                    onClick={markNewUsersAsSeen}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30 cursor-pointer transition-colors"
                    title={mt.hideNewUsersTooltip}
                  >
                    +{recentNewUsersCount} {mt.newSignupsSuffix}
                  </button>
                )}
              </div>
              <button 
                onClick={() => setShowAddUserModal(true)} 
                className="px-6 py-3 bg-amber-500 text-slate-950 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-amber-400 flex items-center gap-2"
              >
                <UserPlus size={18} /> {t.masterAddUser}
              </button>
            </div>

            {pendingRequestsCount > 0 && (
              <div className="px-8 py-3.5 bg-gradient-to-r from-red-950/80 via-red-900/60 to-slate-950 border-b border-red-500/30 flex items-center justify-between text-red-200 animate-pulse">
                <div className="flex items-center gap-3 font-black text-xs uppercase tracking-wider">
                  <span className="relative flex h-3 w-3 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-90"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                  <Key size={18} className="text-amber-300 animate-bounce shrink-0" />
                  <span>{pendingRequestsCount} {mt.unlockAttentionBanner}</span>
                </div>
                <span className="text-[10px] bg-red-600 text-white font-black px-3 py-1 rounded-xl uppercase tracking-widest shadow-md">
                  {mt.actionRequiredBadge}
                </span>
              </div>
            )}

            <div className="px-8 py-4 bg-white/5 border-b border-white/10 space-y-3">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    value={userSearchQuery} 
                    onChange={e => setUserSearchQuery(e.target.value)} 
                    placeholder={mt.searchUsersPlaceholder} 
                    className="w-full bg-slate-950/60 border border-white/10 rounded-2xl pl-11 pr-4 py-3 text-xs font-bold text-white placeholder-slate-500 outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
                {userSearchQuery && (
                  <button 
                    onClick={() => setUserSearchQuery('')} 
                    className="text-xs font-black uppercase text-slate-400 hover:text-white px-3 py-2 bg-white/5 rounded-xl transition-all cursor-pointer"
                  >
                    {mt.clearBtn}
                  </button>
                )}
              </div>

              {/* Banner & Filter for 3-Day Manual Refund Eligibility */}
              {(() => {
                const eligibleCount = companies.filter(c => getClientRefundInfo(c).status === 'eligible').length;
                const expiredCount = companies.filter(c => getClientRefundInfo(c).status === 'expired').length;
                return (
                  <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-amber-500/20 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <ShieldCheck size={17} className="text-amber-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-black uppercase tracking-wider text-amber-300">{mt.refundBannerTitle}</p>
                        <p className="text-[11px] text-slate-400 leading-snug mt-0.5">{mt.refundBannerDesc}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setUserRefundFilter('all')}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                          userRefundFilter === 'all'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {mt.refundFilterAll} ({companies.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserRefundFilter('eligible')}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                          userRefundFilter === 'eligible'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                        }`}
                      >
                        {mt.refundFilterEligible} ({eligibleCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserRefundFilter('expired')}
                        className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                          userRefundFilter === 'expired'
                            ? 'bg-rose-500 text-white'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25'
                        }`}
                      >
                        {mt.refundFilterExpired} ({expiredCount})
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">
                    <th className="px-8 py-6">{t.masterTableIdCompany}</th>
                    <th className="px-8 py-6">{t.masterTableEmail}</th>
                    <th className="px-8 py-6">{mt.colOnlineStatus}</th>
                    <th className="px-8 py-6">{t.masterTablePlan}</th>
                    <th className="px-8 py-6">{t.masterTableStatus}</th>
                    <th className="px-8 py-6 text-right">{t.masterTableActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[...companies].filter(u => {
                    if (userRefundFilter !== 'all') {
                      const refInfo = getClientRefundInfo(u);
                      if (refInfo.status !== userRefundFilter) return false;
                    }
                    if (!userSearchQuery.trim()) return true;
                    const q = userSearchQuery.toLowerCase().trim();
                    return (
                      u.name?.toLowerCase().includes(q) ||
                      u.email?.toLowerCase().includes(q) ||
                      u.id?.toLowerCase().includes(q) ||
                      u.masterNotes?.toLowerCase().includes(q)
                    );
                  }).sort((a, b) => {
                    const statusA = getUserOnlineStatus(a);
                    const statusB = getUserOnlineStatus(b);
                    if (statusA.isOnline && !statusB.isOnline) return -1;
                    if (!statusA.isOnline && statusB.isOnline) return 1;
                    if (statusA.isOnline && statusB.isOnline) {
                      return (statusB.lastSeenMs || 0) - (statusA.lastSeenMs || 0);
                    }
                    const reqA = Boolean(a.unlockRequested || (a as any).unlock_requested || (a as any).unlockrequested);
                    const reqB = Boolean(b.unlockRequested || (b as any).unlock_requested || (b as any).unlockrequested);
                    if (reqA && !reqB) return -1;
                    if (!reqA && reqB) return 1;
                    return (statusB.lastSeenMs || 0) - (statusA.lastSeenMs || 0);
                  }).map(user => {
                    const onlineStatus = getUserOnlineStatus(user);
                    const isUnlockReq = Boolean(user.unlockRequested || (user as any).unlock_requested || (user as any).unlockrequested);
                    const isNewUser = Boolean(
                      user.createdAt &&
                      !isMasterPanelEmail(user.email) &&
                      new Date(user.createdAt).getTime() >= Date.now() - 7 * 24 * 60 * 60 * 1000 &&
                      new Date(user.createdAt).getTime() > (newUsersSeenAt || 0)
                    );
                    return (
                      <tr key={user.id} className={`hover:bg-white/5 transition-colors group ${user.isBlocked ? 'opacity-50' : ''} ${isUnlockReq ? 'bg-red-500/20 border-l-4 border-l-red-500' : onlineStatus.isOnline ? 'bg-emerald-500/10 border-l-4 border-l-emerald-500' : ''}`}>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className="relative shrink-0">
                              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black uppercase text-base ${user.isBlocked ? 'bg-red-500/20 text-red-500' : isUnlockReq ? 'bg-red-600 text-white shadow-xl shadow-red-600/60 ring-4 ring-red-500/80 animate-pulse' : onlineStatus.isOnline ? 'bg-emerald-500/20 text-emerald-400 ring-2 ring-emerald-500/70' : 'bg-white/10 text-amber-500'}`}>
                                {user.name?.charAt(0)}
                              </div>
                              <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${onlineStatus.dotColor}`} />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-black text-sm">{user.name}</p>
                                {isUnlockReq && (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-red-600 text-white animate-pulse shadow-md shadow-red-600/50 border border-red-400">
                                    <span className="relative flex h-2 w-2 shrink-0">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-90"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
                                    </span>
                                    <Key size={12} className="animate-bounce shrink-0 text-amber-200" />
                                    {mt.unlockRequestedBadge}
                                  </span>
                                )}
                                {!isUnlockReq && isNewUser && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    ✨ {mt.newBadge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">ID: {user.id}</p>
                              {user.masterNotes && user.masterNotes.trim() && (
                                <div 
                                  onClick={() => {
                                    setShowNotesModal(user);
                                    setNotesTextValue(user.masterNotes || '');
                                  }}
                                  className="mt-1 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-semibold cursor-pointer hover:bg-amber-500/20 transition-all max-w-xs truncate"
                                  title={mt.editNoteTooltip}
                                >
                                  <FileText size={12} className="shrink-0 text-amber-400" />
                                  <span className="truncate">{user.masterNotes}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 font-bold text-slate-400 text-sm">
                          {user.email}
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${onlineStatus.isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
                              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md ${onlineStatus.badgeColor}`}>
                                {onlineStatus.label}
                              </span>
                            </div>
                            <span className={`text-[10px] font-bold flex items-center gap-1 ml-0.5 ${onlineStatus.isOnline ? 'text-emerald-400' : 'text-slate-400'}`}>
                              <Clock size={11} className={onlineStatus.isOnline ? 'text-emerald-400' : 'text-slate-500'} />
                              {onlineStatus.detail}
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col items-start gap-1.5">
                            <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-amber-500/50 text-amber-500">
                              {getTranslatedPlan(user.plan)}
                            </span>
                            {(() => {
                              const refInfo = getClientRefundInfo(user);
                              if (refInfo.status === 'free') return null;
                              return (
                                <button
                                  type="button"
                                  onClick={() => setRefundCheckCompany(user)}
                                  title={mt.refundCheckTooltip}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                                    refInfo.status === 'eligible'
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
                                  }`}
                                >
                                  {refInfo.status === 'eligible' ? <ShieldCheck size={11} /> : <Ban size={11} />}
                                  <span>
                                    {refInfo.status === 'eligible' ? mt.refundEligibleBadge : mt.refundExpiredBadge}
                                  </span>
                                </button>
                              );
                            })()}
                            {(() => {
                              const refInfo = getClientRefundInfo(user);
                              if (!refInfo.purchaseMs) return null;
                              return (
                                <span className="text-[10px] text-slate-400 font-semibold tabular-nums">
                                  {mt.refundPurchasePrefix} {new Date(refInfo.purchaseMs).toLocaleDateString(locale)} • {refInfo.timeText}
                                </span>
                              );
                            })()}
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          {isUnlockReq ? (
                            <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase bg-red-600 text-white px-3.5 py-1.5 rounded-xl animate-pulse shadow-lg shadow-red-600/50 border border-red-400">
                              <span className="relative flex h-2 w-2 shrink-0">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-90"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300"></span>
                              </span>
                              <Key size={12} className="animate-bounce text-amber-200 shrink-0" />
                              {mt.unlockRequestedBadge}
                            </span>
                          ) : (
                            <p className="text-xs font-black text-emerald-400 flex items-center gap-2">
                              <Calendar size={12} /> {getDaysInfo(user)}
                            </p>
                          )}
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-3">
                            {getUnreadCount(user.id) > 0 && (
                              <button onClick={() => selectChat(user.id)} className="flex items-center gap-2 bg-blue-500 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase animate-pulse">
                                <MessageSquare size={12} /> {getUnreadCount(user.id)}
                              </button>
                            )}
                            <button 
                              onClick={() => toggleUnlock(user)} 
                              className={`relative px-4 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-2xl overflow-hidden cursor-pointer active:scale-95 ${
                                isUnlockReq 
                                  ? 'bg-gradient-to-r from-red-600 via-amber-600 to-red-600 text-white animate-bounce ring-4 ring-amber-400 shadow-red-600/90 hover:scale-105 border-2 border-amber-300' 
                                  : user.canEditSensitiveData 
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500 hover:text-slate-950' 
                                    : 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500 hover:text-white'
                              }`} 
                              title={isUnlockReq ? mt.unlockTooltipReq : user.canEditSensitiveData ? mt.unlockTooltipLock : mt.unlockTooltipUnlock}
                            >
                              {isUnlockReq && (
                                <>
                                  <span className="absolute inset-0 bg-amber-400/20 animate-ping opacity-40 rounded-xl pointer-events-none" />
                                  <span className="relative flex h-3 w-3 shrink-0">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-90"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-300"></span>
                                  </span>
                                </>
                              )}
                              <Key size={16} className={isUnlockReq ? "animate-bounce text-amber-200 shrink-0" : ""} />
                              <span className="relative z-10">{isUnlockReq ? mt.releaseAccessRequested : user.canEditSensitiveData ? mt.unlockedLabel : mt.lockedLabel}</span>
                            </button>
                            <button 
                              onClick={() => setShowDurationModal(user)} 
                              className={`p-2 rounded-xl transition-all ${
                                user.plan !== PlanType.FREE 
                                  ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/30' 
                                  : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white'
                              }`} 
                              title={user.plan !== PlanType.FREE ? mt.managePlanTooltip : t.masterUpgradeUser}
                            >
                              <Zap size={18} />
                            </button>
                            <button 
                              onClick={() => {
                                setShowNotesModal(user);
                                setNotesTextValue(user.masterNotes || '');
                              }} 
                              className={`p-2 rounded-xl transition-all relative ${
                                user.masterNotes && user.masterNotes.trim() 
                                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold shadow-lg shadow-amber-500/20' 
                                  : 'bg-white/5 text-slate-400 hover:text-amber-500'
                              }`} 
                              title={user.masterNotes && user.masterNotes.trim() ? mt.notesWithNoteTooltip : mt.addNotesTooltip}
                            >
                              <FileText size={18} />
                              {user.masterNotes && user.masterNotes.trim() && (
                                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-300 rounded-full border-2 border-slate-950 animate-pulse" />
                              )}
                            </button>
                            <button onClick={() => setShowResetPassModal(user)} className="p-2 bg-white/5 text-slate-400 hover:text-amber-500 rounded-xl transition-all" title={t.resetPasswordTitle}>
                              <Lock size={18} />
                            </button>
                            <button onClick={() => toggleBlock(user)} className={`p-2 rounded-xl transition-all ${user.isBlocked ? 'bg-red-500 text-white' : 'bg-white/5 text-slate-400 hover:text-red-500'}`} title={user.isBlocked ? t.masterUnblockUser : t.masterBlockUser}>
                              <Ban size={18} />
                            </button>
                            <button onClick={() => handleDeleteUser(user.id, user.name)} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all" title={t.masterDeleteUser}>
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'messages' && (() => {
          const normalizedQuery = chatUserSearch.trim().toLowerCase();

          type ChatThreadItem = {
            id: string;
            isAffiliate: boolean;
            name: string;
            email: string;
            code?: string;
            unread: number;
            lastMsgTime: number;
            company?: Company;
            affiliate?: AffiliateWithDashboard;
          };

          const companyThreads: ChatThreadItem[] = companies.map(c => {
            const cMsgs = getMessages(c.id);
            const unread = cMsgs.filter(m => m.senderRole === 'user' && !m.read).length;
            const lastMsg = cMsgs[cMsgs.length - 1];
            const lastMsgTime = lastMsg?.timestamp ? new Date(lastMsg.timestamp).getTime() || 0 : 0;
            return {
              id: c.id,
              isAffiliate: false,
              name: c.name || mt.unknownUser,
              email: c.email || '',
              unread,
              lastMsgTime,
              company: c
            };
          });

          const affiliateThreads: ChatThreadItem[] = affiliatesList.map(aff => {
            const threadId = `affiliate_${aff.id}`;
            const affMsgs = buildAffiliateThreadMessages(aff.id);
            const unread = affMsgs.filter(m => m.senderRole === 'user' && !m.read).length;
            const lastMsg = affMsgs[affMsgs.length - 1];
            const lastMsgTime = lastMsg?.timestamp ? new Date(lastMsg.timestamp).getTime() || 0 : 0;
            return {
              id: threadId,
              isAffiliate: true,
              name: aff.type === 'store' ? (aff.storeName || aff.name) : aff.name,
              email: aff.email || '',
              code: aff.code,
              unread,
              lastMsgTime,
              affiliate: aff
            };
          });

          const allThreads = [...companyThreads, ...affiliateThreads];
          const filteredThreads = allThreads
            .filter(th => {
              if (chatFilterType === 'users' && th.isAffiliate) return false;
              if (chatFilterType === 'affiliates' && !th.isAffiliate) return false;
              if (!normalizedQuery) return true;
              return (
                th.name.toLowerCase().includes(normalizedQuery) ||
                th.email.toLowerCase().includes(normalizedQuery) ||
                (th.code || '').toLowerCase().includes(normalizedQuery)
              );
            })
            .sort((a, b) => {
              if (a.unread !== b.unread) return b.unread - a.unread;
              if (a.lastMsgTime !== b.lastMsgTime) return b.lastMsgTime - a.lastMsgTime;
              const onlineA = a.company && getUserOnlineStatus(a.company).isOnline ? 1 : 0;
              const onlineB = b.company && getUserOnlineStatus(b.company).isOnline ? 1 : 0;
              if (onlineA !== onlineB) return onlineB - onlineA;
              return a.name.localeCompare(b.name);
            });

          const activeThread = selectedCompanyId
            ? allThreads.find(th => String(th.id) === String(selectedCompanyId)) || null
            : null;
          const activeComp = activeThread?.company || null;
          const activeAffiliate = activeThread?.affiliate || null;

          return (
            <div className="w-full max-w-full bg-white/5 border border-white/10 rounded-3xl lg:rounded-[2.5rem] overflow-hidden flex flex-col lg:flex-row h-[calc(100dvh-13rem)] min-h-[460px] max-h-[740px] animate-in fade-in">
              {/* Users & Affiliates Conversations Sidebar */}
              <div
                className={`${
                  selectedCompanyId ? 'hidden lg:flex' : 'flex'
                } w-full lg:w-80 xl:w-[340px] shrink-0 min-h-0 flex-1 lg:flex-initial border-b lg:border-b-0 lg:border-r border-white/10 flex-col bg-slate-950/60 overflow-hidden`}
              >
                <div className="shrink-0 p-4 sm:p-5 border-b border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-black text-xs sm:text-sm uppercase tracking-widest text-slate-300 italic truncate">
                      {t.masterChatConversations} ({allThreads.length})
                    </h3>
                    {unreadMessagesTotalCount > 0 && (
                      <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider border border-red-400 shadow-sm tabular-nums">
                        +{unreadMessagesTotalCount}
                      </span>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <Search size={14} className="absolute left-3 text-slate-500 pointer-events-none" />
                    <input
                      type="text"
                      value={chatUserSearch}
                      onChange={e => setChatUserSearch(e.target.value)}
                      placeholder={mt.searchUserPlaceholder}
                      className="w-full min-w-0 bg-white/5 border border-white/10 focus:border-amber-500/60 rounded-xl pl-8 pr-8 py-2 text-xs font-bold text-white placeholder:text-slate-500 outline-none transition-colors"
                    />
                    {chatUserSearch && (
                      <button
                        type="button"
                        onClick={() => setChatUserSearch('')}
                        className="absolute right-2.5 text-slate-400 hover:text-white cursor-pointer"
                        aria-label={mt.clearBtn}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Filter Tabs: All / Users / Affiliates */}
                  <div className="grid grid-cols-3 gap-1.5 bg-white/[0.03] p-1 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setChatFilterType('all')}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer truncate ${
                        chatFilterType === 'all'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mt.chatFilterAll} ({allThreads.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatFilterType('users')}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer truncate ${
                        chatFilterType === 'users'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mt.chatFilterUsers} ({companies.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatFilterType('affiliates')}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 truncate ${
                        chatFilterType === 'affiliates'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{mt.chatFilterAffiliates}</span>
                      {unreadAffiliatesTotalCount > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[9px] font-black tabular-nums">
                          +{unreadAffiliatesTotalCount}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar divide-y divide-white/5">
                  {filteredThreads.length === 0 ? (
                    <div className="p-8 text-center text-xs font-bold uppercase text-slate-500">
                      {mt.noUsersFound}
                    </div>
                  ) : (
                    filteredThreads.map(th => {
                      const isSelected = selectedCompanyId === th.id;
                      if (th.isAffiliate && th.affiliate) {
                        const aff = th.affiliate;
                        const isStore = aff.type === 'store';
                        const affMsgs = buildAffiliateThreadMessages(aff.id);
                        const lastMsg = affMsgs[affMsgs.length - 1];
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => selectChat(th.id)}
                            className={`w-full p-3.5 sm:p-4 text-left flex items-center gap-3 hover:bg-white/5 relative transition-colors cursor-pointer ${
                              isSelected ? 'bg-amber-500/15 border-l-4 border-l-amber-500' : ''
                            }`}
                          >
                            <div className="relative shrink-0">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${
                                isSelected ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              }`}>
                                {isStore ? <StoreIcon size={18} /> : <QrCode size={18} />}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1.5">
                                <p className="font-black text-sm truncate text-white">{th.name}</p>
                                <span className="shrink-0 text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                                  {mt.chatAffiliateBadge}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                {lastMsg
                                  ? lastMsg.content
                                  : `${isStore ? at.typeStore : at.typeIndividual} • ${aff.code}`}
                              </p>
                            </div>
                            {th.unread > 0 && (
                              <span className="shrink-0 inline-flex rounded-full h-5 min-w-[22px] px-1.5 bg-red-600 text-white items-center justify-center text-[10px] font-black border border-slate-950 tabular-nums">
                                +{th.unread}
                              </span>
                            )}
                          </button>
                        );
                      }

                      const comp = th.company!;
                      const status = getUserOnlineStatus(comp);
                      return (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => selectChat(comp.id)}
                          className={`w-full p-3.5 sm:p-4 text-left flex items-center gap-3 hover:bg-white/5 relative transition-colors cursor-pointer ${
                            isSelected ? 'bg-amber-500/15 border-l-4 border-l-amber-500' : ''
                          }`}
                        >
                          <div className="relative shrink-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${
                              isSelected ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-amber-500'
                            }`}>
                              {comp.name?.charAt(0)}
                            </div>
                            <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 ${status.dotColor}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1.5">
                              <p className="font-black text-sm truncate text-white">{comp.name}</p>
                              {comp.unlockRequested && (
                                <span className="shrink-0 text-[8px] font-black uppercase bg-red-500 text-white px-1.5 py-0.5 rounded" title={mt.unlockRequestedBadge}>
                                  🔑
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 truncate mt-0.5 flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${status.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                              <span className="truncate">{status.isOnline ? mt.onlineNowSuffix : status.detail}</span>
                            </p>
                          </div>
                          {th.unread > 0 && (
                            <span className="shrink-0 inline-flex rounded-full h-5 min-w-[22px] px-1.5 bg-red-600 text-white items-center justify-center text-[10px] font-black border border-slate-950 tabular-nums">
                              +{th.unread}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Active Conversation Pane */}
              <div
                className={`${
                  selectedCompanyId ? 'flex' : 'hidden lg:flex'
                } flex-1 min-w-0 min-h-0 flex-col bg-slate-900/30 overflow-hidden`}
              >
                {selectedCompanyId && (activeComp || activeAffiliate) ? (
                  <>
                    <div className="shrink-0 p-3.5 sm:p-5 border-b border-white/10 bg-white/5 flex flex-wrap items-center justify-between gap-2.5 min-w-0">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => setSelectedCompanyId(null)}
                          className="lg:hidden shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-black uppercase cursor-pointer transition-colors"
                        >
                          <ArrowLeft size={15} />
                          <span>{mt.usersBackBtn}</span>
                        </button>

                        {activeAffiliate ? (
                          <>
                            <div className="relative shrink-0">
                              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-emerald-500 text-slate-950 rounded-xl flex items-center justify-center font-black">
                                {activeAffiliate.type === 'store' ? <StoreIcon size={18} /> : <QrCode size={18} />}
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-black italic text-sm truncate text-white">
                                  {activeAffiliate.type === 'store' ? (activeAffiliate.storeName || activeAffiliate.name) : activeAffiliate.name}
                                </p>
                                <span className="shrink-0 text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                                  {mt.chatAffiliateBadge}
                                </span>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 mt-0.5 truncate">
                                {activeAffiliate.code} • {activeAffiliate.email}
                              </p>
                            </div>
                          </>
                        ) : activeComp ? (() => {
                          const status = getUserOnlineStatus(activeComp);
                          return (
                            <>
                              <div className="relative shrink-0">
                                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-amber-500 text-slate-950 rounded-xl flex items-center justify-center font-black">
                                  {activeComp.name?.charAt(0)}
                                </div>
                                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-950 ${status.dotColor}`} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-black italic text-sm truncate text-white">{activeComp.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${status.isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                                  <span className="truncate">{status.isOnline ? mt.onlineNowSuffix : status.detail}</span>
                                </p>
                              </div>
                            </>
                          );
                        })() : null}
                      </div>

                      <div className="flex items-center gap-2 shrink-0 max-w-full">
                        <select
                          aria-label={mt.switchUserLabel}
                          value={selectedCompanyId}
                          onChange={(e) => {
                            if (e.target.value) selectChat(e.target.value);
                          }}
                          className="max-w-[140px] sm:max-w-[190px] min-w-0 bg-slate-950/90 border border-white/15 focus:border-amber-500 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-200 outline-none cursor-pointer truncate"
                        >
                          {affiliatesList.length > 0 && (
                            <optgroup label={mt.chatFilterAffiliates} className="bg-slate-900 text-emerald-300">
                              {affiliatesList.map(aff => {
                                const unread = unreadAffiliateChatById[aff.id] || 0;
                                const label = aff.type === 'store' ? (aff.storeName || aff.name) : aff.name;
                                return (
                                  <option key={`affiliate_${aff.id}`} value={`affiliate_${aff.id}`} className="bg-slate-900 text-white">
                                    [{mt.chatAffiliateBadge}] {label}{unread > 0 ? ` (+${unread})` : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          <optgroup label={mt.chatFilterUsers} className="bg-slate-900 text-amber-300">
                            {companies.map(c => {
                              const unread = getMessages(c.id).filter(m => m.senderRole === 'user' && !m.read).length;
                              return (
                                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                                  {c.name}{unread > 0 ? ` (+${unread})` : ''}
                                </option>
                              );
                            })}
                          </optgroup>
                        </select>

                        {activeAffiliate ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('affiliates');
                              setSelectedAffiliateDetail(activeAffiliate);
                            }}
                            className="px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                            title={mt.chatOpenAffiliatePanel}
                          >
                            <QrCode size={15} />
                            <span className="hidden sm:inline">{mt.chatOpenAffiliatePanel}</span>
                          </button>
                        ) : activeComp ? (
                          <div className="flex items-center gap-2 shrink-0">
                            {(() => {
                              const refInfo = getClientRefundInfo(activeComp);
                              if (refInfo.status === 'free') return null;
                              return (
                                <button
                                  type="button"
                                  onClick={() => setRefundCheckCompany(activeComp)}
                                  title={mt.refundCheckTooltip}
                                  className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap border ${
                                    refInfo.status === 'eligible'
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-500/25'
                                  }`}
                                >
                                  {refInfo.status === 'eligible' ? <ShieldCheck size={14} /> : <Ban size={14} />}
                                  <span>
                                    {refInfo.status === 'eligible'
                                      ? `${mt.refundChatEligibleBadge} (${refInfo.timeText})`
                                      : mt.refundChatExpiredBadge}
                                  </span>
                                </button>
                              );
                            })()}
                            <button
                              type="button"
                              onClick={() => {
                                setShowNotesModal(activeComp);
                                setNotesTextValue(activeComp.masterNotes || '');
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                                activeComp.masterNotes && activeComp.masterNotes.trim()
                                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md'
                                  : 'bg-white/10 text-slate-300 hover:text-white hover:bg-white/20'
                              }`}
                              title={mt.editNoteTooltip}
                            >
                              <FileText size={15} />
                              <span className="hidden sm:inline">
                                {activeComp.masterNotes && activeComp.masterNotes.trim() ? mt.notesBtnLabel : mt.addNoteBtnLabel}
                              </span>
                            </button>
                          </div>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleClearChat(selectedCompanyId)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-white/10 transition-colors cursor-pointer shrink-0"
                          title={mt.clearChatTooltip}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <div
                      ref={chatMessagesContainerRef}
                      className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-4 no-scrollbar"
                    >
                      {messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-slate-500 uppercase font-black text-[10px]">
                          {t.supportNoMessages}
                        </div>
                      ) : (
                        messages.map(m => {
                          const masterLang = normalizeChatLang(locale);
                          const liveTr = masterChatTranslations[`${m.id}::${masterLang}`];
                          const fallbackTr = (masterLang === 'pt' && m.translatedContent && m.translatedContent !== m.content)
                            ? m.translatedContent
                            : m.content;
                          const displayBody = m.senderRole === 'user' ? (liveTr || fallbackTr) : m.content;
                          const wasTranslated = m.senderRole === 'user' && displayBody !== m.content;
                          return (
                            <div key={m.id} className={`flex min-w-0 ${m.senderRole === 'master' ? 'justify-end' : 'justify-start'}`}>
                              <div
                                title={wasTranslated ? m.content : undefined}
                                className={`max-w-[85%] sm:max-w-[75%] min-w-0 break-words [overflow-wrap:anywhere] whitespace-pre-wrap p-3.5 sm:p-4 rounded-2xl text-sm font-medium ${
                                  m.senderRole === 'master'
                                    ? 'bg-amber-500 text-slate-950 rounded-tr-none'
                                    : 'bg-white/10 text-white rounded-tl-none border border-white/10'
                                }`}
                              >
                                {displayBody}
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    <form
                      onSubmit={handleSendMessage}
                      className="shrink-0 p-3 sm:p-5 bg-white/5 border-t border-white/10 flex items-center gap-2.5 sm:gap-3 min-w-0"
                    >
                      <input
                        type="text"
                        value={newMessage || ''}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder={t.supportChatPlaceholder}
                        className="flex-1 min-w-0 w-full bg-white/5 border border-white/10 focus:border-amber-500/60 rounded-2xl px-4 sm:px-5 py-3.5 text-sm font-bold outline-none transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="shrink-0 bg-amber-500 text-slate-950 p-3.5 sm:p-4 rounded-2xl hover:bg-amber-400 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
                      >
                        {isTranslating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-50 gap-3">
                    <MessageSquare size={36} className="text-slate-500" />
                    <p className="uppercase font-black text-xs tracking-widest">{t.masterChatSelectUser}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {activeTab === 'store' && (
          <div className="bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden animate-in fade-in">
            <div className="p-8 border-b border-white/10 bg-white/5 flex justify-between items-center">
              <h2 className="text-xl font-black flex items-center gap-3 italic text-amber-500 uppercase">
                <ShoppingBag size={24} /> {t.masterStoreTab}
                {pendingStoreOrdersCount > 0 && (
                  <span className="ml-2 px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full text-xs font-black animate-pulse flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                    +{pendingStoreOrdersCount} {mt.pendingSuffix}
                  </span>
                )}
              </h2>
              <button 
                onClick={() => loadData()}
                className="p-3 bg-white/5 text-amber-500 rounded-2xl hover:bg-white/10 transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest"
              >
                <TrendingUp size={18} className="rotate-90" /> {mt.refreshBtn}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">
                    <th className="px-8 py-6">{t.masterTableIdCompany}</th>
                    <th className="px-8 py-6">{mt.colProduct}</th>
                    <th className="px-8 py-6">{mt.colQty}</th>
                    <th className="px-8 py-6">{mt.colCustom}</th>
                    <th className="px-8 py-6">{mt.colImage}</th>
                    <th className="px-8 py-6">{mt.colStatus}</th>
                    <th className="px-8 py-6">{mt.colNotes}</th>
                    <th className="px-8 py-6 text-center">{mt.colDelete}</th>
                    <th className="px-8 py-6 text-right">{mt.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {storeOrders.map(order => {
                    const company = companies.find(c => c.id === order.companyId);
                    return (
                      <tr key={order.id} className="hover:bg-white/5 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/10 text-amber-500 flex items-center justify-center font-black uppercase">
                              {company?.name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <p className="font-black text-sm">{company?.name || mt.unknownUser}</p>
                              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">ID: {order.companyId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 font-bold text-slate-400 text-sm">
                          {order.productName}
                        </td>
                        <td className="px-8 py-6 font-black text-amber-500">
                          {order.quantity}
                        </td>
                        <td className="px-8 py-6">
                          <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                            order.needsCustomization ? 'border-emerald-500/50 text-emerald-500' : 'border-slate-500/50 text-slate-500'
                          }`}>
                            {order.needsCustomization ? t.yes : t.no}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          {order.uploadedImage ? (
                            <button 
                              onClick={() => window.open(order.uploadedImage, '_blank')}
                              className="w-12 h-12 rounded-lg overflow-hidden border border-white/10 hover:border-amber-500 transition-all"
                            >
                              <img src={order.uploadedImage} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-600 uppercase font-black">N/A</span>
                          )}
                        </td>
                        <td className="px-8 py-6">
                          <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${
                            order.status === 'pending' ? 'border-amber-500/50 text-amber-500' :
                            order.status === 'processing' ? 'border-blue-500/50 text-blue-500' :
                            'border-emerald-500/50 text-emerald-500'
                          }`}>
                            {order.status === 'pending' ? mt.statusPending : order.status === 'processing' ? mt.statusProcessing : mt.statusCompleted}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <p className="text-xs text-slate-400 max-w-[200px] truncate" title={order.notes}>
                            {order.notes || '-'}
                          </p>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <button 
                            onClick={() => handleDeleteOrder(order.id)}
                            className="p-2 text-slate-500 hover:text-red-500 transition-colors"
                            title={mt.deleteOrderTooltip}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <select 
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as any)}
                              className="bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-black uppercase outline-none focus:border-amber-500"
                            >
                              <option value="pending">{mt.statusPending}</option>
                              <option value="processing">{mt.statusProcessing}</option>
                              <option value="completed">{mt.statusCompleted}</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {storeOrders.length === 0 && (
                <div className="p-20 text-center">
                  <ShoppingBag size={48} className="mx-auto text-slate-700 mb-4" />
                  <p className="text-slate-500 font-black uppercase text-xs tracking-widest">{mt.noOrdersFound}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in"><div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] space-y-8"><h2 className="text-2xl font-black italic flex items-center gap-3 text-amber-500 uppercase"><Ticket size={28} /> {t.masterCouponCreate}</h2><form onSubmit={handleCreateCoupon} className="space-y-6"><div><label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{t.masterCouponCode}</label><input required type="text" value={newCouponCode || ''} onChange={e => setNewCouponCode(e.target.value)} placeholder="EX: ATRIOS20" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none uppercase" /></div><div><label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{t.masterCouponDiscount}</label><div className="flex items-center gap-4"><input required type="range" min="5" max="90" step="5" value={newCouponDiscount} onChange={e => setNewCouponDiscount(Number(e.target.value))} className="flex-1 accent-amber-500" /><span className="w-20 text-center bg-white/10 py-3 rounded-xl font-black text-amber-500">{newCouponDiscount}%</span></div></div><button type="submit" className="w-full py-5 bg-amber-500 text-slate-950 rounded-[1.5rem] font-black text-lg hover:bg-amber-400 uppercase">{t.masterSaveActivate}</button></form></div><div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] space-y-8"><h2 className="text-2xl font-black italic flex items-center gap-3 text-blue-400 uppercase"><Percent size={28} /> {t.masterCouponActive}</h2><div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar">{coupons.length === 0 ? <div className="py-12 text-center text-slate-500 uppercase font-black text-xs border border-white/10 border-dashed rounded-[2rem]">{t.masterCouponEmpty}</div> : coupons.map(cp => (<div key={cp.id} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] flex justify-between items-center group"><div className="flex items-center gap-6"><div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center"><Ticket /></div><div><p className="text-xl font-black italic uppercase tracking-tighter">{cp.code}</p><p className="text-[10px] font-black text-emerald-400 uppercase">{cp.discountPercentage}% {t.masterDiscountOff}</p></div></div><button onClick={() => handleDeleteCoupon(cp.id)} className="p-4 text-red-500 rounded-xl hover:bg-red-500 transition-all"><Trash2 size={18} /></button></div>))}</div></div></div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-10 animate-in fade-in">
            <div className="flex justify-center">
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-8 w-full max-w-2xl">
                <h2 className="text-2xl font-black italic flex items-center gap-3 text-amber-500 uppercase"><Bell size={28} /> {t.newAdBanner}</h2>
                <div className="space-y-6">
                  <label className="relative border-4 border-dashed border-white/10 rounded-[2rem] p-10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white/5 transition-all overflow-hidden h-64">
                    {imagePreview ? <img src={imagePreview} className="absolute inset-0 w-full h-full object-cover opacity-60" /> : <div className="flex flex-col items-center"><Upload size={32} className="text-slate-400 mb-2" /><span className="text-xs font-black uppercase">{t.masterUploadClick}</span></div>}
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['all', 'free', 'premium_monthly', 'premium_annual', 'all_premium', 'monthly_purchase', 'annual_purchase'].map(aud => (
                      <button key={aud} onClick={() => setTargetAudience(aud as AudienceType)} className={`px-4 py-3 rounded-xl font-black text-[10px] uppercase border ${targetAudience === aud ? 'bg-amber-50 border-amber-500 text-slate-950' : 'bg-white/5 border-white/10 text-slate-400'}`}>{getAudienceLabel(aud as AudienceType)}</button>
                    ))}
                  </div>
                  <button onClick={saveConfig} className="w-full py-5 bg-emerald-600 text-white rounded-[1.5rem] font-black text-lg hover:bg-emerald-500 shadow-xl flex items-center justify-center gap-3 uppercase"><CheckCircle size={22} /> {t.masterSaveActivate}</button>
                </div>
              </div>
            </div>

            {/* Seção de Notificações Push no Telemóvel */}
            <div className="flex justify-center mt-10">
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-8 w-full max-w-2xl relative overflow-hidden group">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/10 blur-[80px] rounded-full group-hover:bg-amber-500/20 transition-all duration-700" />
                
                <h2 className="text-2xl font-black italic flex items-center gap-3 text-amber-500 uppercase">
                  <Smartphone size={28} /> {mt.mobileNotifTitle}
                </h2>
                
                <div className="space-y-6">
                  <div className="bg-white/5 p-6 rounded-2xl border border-white/5 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white flex items-center justify-center p-1.5 shrink-0 shadow-lg border border-white/10">
                      <img src="/favicon.svg" alt="App Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-200">{mt.mobileNotifSub}</h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {mt.mobileNotifDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between py-4 border-y border-white/5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{mt.mobilePermStatus}</span>
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tight ${
                      pushPermission === 'granted' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                      pushPermission === 'denied' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                      'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {pushPermission === 'granted' ? mt.permActive : 
                       pushPermission === 'denied' ? mt.permBlocked : 
                       mt.permUnset}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      onClick={requestPushPermission}
                      className="py-4 bg-amber-500 text-slate-950 rounded-2xl font-black text-xs uppercase hover:bg-amber-400 flex items-center justify-center gap-2 tracking-widest transition-all shadow-lg active:scale-95"
                    >
                      <Smartphone size={16} /> {mt.activateMobileBtn}
                    </button>
                    <button
                      onClick={testPushNotification}
                      disabled={pushPermission !== 'granted'}
                      className={`py-4 rounded-2xl font-black text-xs uppercase flex items-center justify-center gap-2 tracking-widest transition-all ${
                        pushPermission === 'granted' 
                          ? 'bg-white/10 border border-white/10 text-white hover:bg-white/15 cursor-pointer' 
                          : 'bg-white/5 border border-transparent text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      <Zap size={16} /> {mt.testNotifBtn}
                    </button>
                  </div>

                  {pushPermission !== 'granted' && (
                    <p className="text-[10px] text-slate-500 text-center uppercase font-bold mt-2">
                      {mt.pwaInstallHint}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-8">
              <h2 className="text-2xl font-black italic flex items-center gap-3 text-blue-400 uppercase"><Bell size={28} /> {t.activeBanners}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeNotifications.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-slate-500 uppercase font-black text-xs border border-white/10 border-dashed rounded-[2rem]">{t.noActiveBanners}</div>
                ) : (
                  activeNotifications.map(n => (
                    <div key={n.id} className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden group relative">
                      <div className="aspect-video w-full relative">
                        <img src={n.imageUrl} className="w-full h-full object-cover" alt="Banner" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button onClick={() => removeNotification(n.id)} className="p-4 bg-red-500 text-white rounded-full hover:scale-110 transition-transform"><Trash2 size={24} /></button>
                        </div>
                      </div>
                      <div className="p-4 flex justify-between items-center bg-white/5">
                        <span className="text-[10px] font-black uppercase text-amber-500">{getAudienceLabel(n.targetAudience)}</span>
                        <span className="text-[10px] font-black uppercase text-slate-500">{new Date(n.createdAt).toLocaleDateString(locale)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'push' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in">
            <div className="lg:col-span-2 space-y-10">
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <h2 className="text-2xl font-black italic flex items-center gap-3 text-amber-500 uppercase">
                    <Smartphone size={28} /> {mt.pushHeader}
                  </h2>
                  <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-black uppercase tracking-wider">FCM: pushbuild-164d9</span>
                  </div>
                </div>

                {/* Banner de Atualização Remota OTA */}
                <div className="bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/30 p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 font-black shadow-md">
                      <RefreshCw size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase text-amber-400">{mt.otaBannerTitle}</p>
                      <p className="text-xs text-slate-300">{mt.otaBannerDesc}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('app_update')}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider transition shrink-0 cursor-pointer shadow-lg shadow-amber-500/20 flex items-center gap-2"
                  >
                    {mt.openOtaBtn} <ArrowRight size={14} />
                  </button>
                </div>

                {/* Info do Projeto Firebase */}
                <div className="bg-slate-950/40 border border-white/5 p-5 rounded-2xl space-y-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{mt.fcmConfigLabel}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono text-slate-400">
                    <div>
                      <span className="text-slate-500">Project ID:</span> <span className="text-white font-bold">pushbuild-164d9</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Sender ID:</span> <span className="text-white font-bold">387301085750</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-500">VAPID Public Key:</span> <span className="text-amber-400 font-bold break-all">BDbP6H-i86jr1AR9GpbUJ6oNxH69LPQE5cntwWdI7Ez01T_isAPCAIyfFirzco3MLpTr9G1EWf-4z8-qqhzvMQU</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{mt.pushTitleLabel}</label>
                      <button 
                        type="button" 
                        onClick={() => setShowEmojiPickerFor(showEmojiPickerFor === 'title' ? null : 'title')}
                        className="text-xs bg-white/5 hover:bg-white/10 text-amber-400 font-bold px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-1.5 transition-all"
                      >
                        😊 <span className="text-[9px] uppercase tracking-wider">{mt.emojiBtn}</span>
                      </button>
                    </div>
                    <div className="relative">
                      <input 
                        type="text" 
                        value={pushTitle} 
                        onChange={e => setPushTitle(e.target.value)} 
                        placeholder={mt.pushTitlePlaceholder} 
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none placeholder:text-slate-600 text-white focus:border-amber-500 transition-colors" 
                      />
                      {showEmojiPickerFor === 'title' && (
                        <div className="absolute z-[100] mt-2 right-0 shadow-2xl rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
                          <EmojiPicker 
                            theme={EmojiTheme.DARK}
                            onEmojiClick={(emojiData: EmojiClickData) => {
                              setPushTitle(prev => prev + emojiData.emoji);
                              setShowEmojiPickerFor(null);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{mt.pushBodyLabel}</label>
                      <button 
                        type="button" 
                        onClick={() => setShowEmojiPickerFor(showEmojiPickerFor === 'body' ? null : 'body')}
                        className="text-xs bg-white/5 hover:bg-white/10 text-amber-400 font-bold px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-1.5 transition-all"
                      >
                        😊 <span className="text-[9px] uppercase tracking-wider">{mt.emojiBtn}</span>
                      </button>
                    </div>
                    <div className="relative">
                      <textarea 
                        value={pushBody} 
                        onChange={e => setPushBody(e.target.value)} 
                        placeholder={mt.pushBodyPlaceholder}
                        rows={3}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none placeholder:text-slate-600 resize-none animate-in duration-300 text-white focus:border-amber-500 transition-colors" 
                      />
                      {showEmojiPickerFor === 'body' && (
                        <div className="absolute z-[100] mt-2 right-0 shadow-2xl rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
                          <EmojiPicker 
                            theme={EmojiTheme.DARK}
                            onEmojiClick={(emojiData: EmojiClickData) => {
                              setPushBody(prev => prev + emojiData.emoji);
                              setShowEmojiPickerFor(null);
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">{mt.pushAudienceLabel}</label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {[
                        { id: 'all', label: mt.audAll },
                        { id: 'free', label: mt.audFree },
                        { id: 'all_premium', label: mt.audAllPremium },
                        { id: 'premium_monthly', label: mt.audMonthly },
                        { id: 'landing', label: mt.audLanding }
                      ].map(aud => (
                        <button
                          key={aud.id}
                          type="button"
                          onClick={() => setPushAudience(aud.id as AudienceType)}
                          className={`px-3 py-3 rounded-xl font-black text-[10px] uppercase border transition-all text-center ${
                            pushAudience === aud.id 
                              ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-md shadow-amber-500/10' 
                              : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                          }`}
                        >
                          {aud.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="block text-xs font-black text-slate-200 uppercase tracking-wider">{mt.scheduleToggleTitle}</span>
                        <span className="block text-[10px] text-slate-400 mt-0.5">{mt.scheduleToggleDesc}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsScheduled(!isScheduled)}
                        className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${
                          isScheduled ? 'bg-amber-500 justify-end' : 'bg-slate-700 justify-start'
                        }`}
                      >
                        <div className="w-4 h-4 bg-slate-950 rounded-full" />
                      </button>
                    </div>

                    {isScheduled && (
                      <div className="space-y-3 pt-4 border-t border-white/10 animate-in fade-in duration-200">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">{mt.scheduleTimeLabel}</label>
                        <input
                          type="datetime-local"
                          value={scheduledTime}
                          onChange={e => setScheduledTime(e.target.value)}
                          min={new Date().toISOString().slice(0, 16)}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-sm font-black outline-none text-white focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                      type="button"
                      onClick={handleTestLocalPush}
                      className="py-4.5 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Zap size={16} /> {mt.testScreenBtn}
                    </button>
                    <button 
                      type="button"
                      onClick={handleSendPush}
                      className="py-4.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl flex items-center justify-center gap-2"
                    >
                      <Smartphone size={16} /> {isScheduled ? mt.confirmScheduleBtn : mt.sendPhonesBtn}
                    </button>
                  </div>
                </div>
              </div>

              {/* Histórico de Disparos */}
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-6">
                <h3 className="text-xl font-black italic text-slate-300 uppercase flex items-center gap-2">
                  <Bell size={20} /> {mt.historyTitle}
                </h3>
                
                {pushHistory.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 uppercase font-black text-xs border border-white/10 border-dashed rounded-[2rem]">
                    {mt.historyEmpty}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    {pushHistory.map(hist => (
                      <div key={hist.id} className="bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative group">
                        <div>
                          <p className="font-extrabold text-white text-sm">{hist.title}</p>
                          <p className="text-slate-400 text-xs mt-1 leading-snug">{hist.body}</p>
                        </div>
                        <div className="flex sm:flex-col items-end gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase rounded-md">
                              {getAudienceLabel(hist.targetAudience)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeletePushHistory(hist.id)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/20 transition-all"
                              title={mt.deleteHistoryTooltip}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <span className="text-[8px] font-bold text-slate-500 uppercase self-end mt-1">
                            {new Date(hist.createdAt).toLocaleTimeString(locale)} - {new Date(hist.createdAt).toLocaleDateString(locale)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Agendamentos Ativos */}
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-6">
                <h3 className="text-xl font-black italic text-blue-400 uppercase flex items-center gap-2">
                  <Calendar size={20} /> {mt.scheduledTitle}
                </h3>
                
                {scheduledPushes.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 uppercase font-black text-xs border border-white/10 border-dashed rounded-[2rem]">
                    {mt.scheduledEmpty}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                    {scheduledPushes.map(sched => (
                      <div key={sched.id} className="bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative group">
                        <div>
                          <p className="font-extrabold text-white text-sm">{sched.title}</p>
                          <p className="text-slate-400 text-xs mt-1 leading-snug">{sched.body}</p>
                        </div>
                        <div className="flex sm:flex-col items-end gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black px-2.5 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase rounded-md">
                              {getAudienceLabel(sched.targetAudience)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCancelScheduledPush(sched.id)}
                              className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/20 transition-all"
                              title={mt.cancelScheduleTooltip}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <span className="text-[8px] font-bold text-amber-500 uppercase self-end mt-1">
                            {mt.fireTimePrefix} {new Date(sched.scheduledTime).toLocaleString(locale)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Simulador Phone Preview */}
            <div className="lg:col-span-1">
              <div className="bg-slate-900 border border-white/10 rounded-[4rem] p-6 shadow-2xl relative overflow-hidden h-[600px] flex flex-col">
                {/* Speaker e Camera do Telemóvel */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full z-20 flex items-center justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-slate-800" />
                  <div className="w-12 h-1 bg-slate-800 rounded-full" />
                </div>

                {/* Ecrã de Fundo */}
                <div className="flex-1 rounded-[3rem] bg-gradient-to-b from-indigo-950 via-slate-950 to-slate-950 relative overflow-hidden p-6 flex flex-col justify-between pt-12">
                  {/* Lockscreen Header Info */}
                  <div className="text-center space-y-1">
                    <p className="text-xs text-white/50 uppercase font-bold tracking-widest">{new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                    <p className="text-4xl font-extrabold text-white tracking-tighter">
                      {new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {/* Simulator Push Notification Notification Card */}
                  <div className="flex-1 flex items-center justify-center">
                    {(pushTitle || pushBody) ? (
                      <div className="w-full bg-slate-900/90 border border-white/10 backdrop-blur-md rounded-2xl p-4 space-y-3 shadow-2xl animate-bounce">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-white overflow-hidden p-0.5 border border-white/10 flex items-center justify-center shrink-0">
                              <img src="/favicon.svg" alt="App Icon" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                            </div>
                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest font-sans">{mt.phoneSimApp}</span>
                          </div>
                          <span className="text-[9px] font-bold text-slate-500 uppercase">{mt.phoneSimNow}</span>
                        </div>
                        <div>
                          <p className="font-extrabold text-white text-xs tracking-tight line-clamp-1">{pushTitle || mt.phoneSimTitlePlaceholder}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 leading-snug break-words line-clamp-3">{pushBody || mt.phoneSimBodyPlaceholder}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center p-6 space-y-2 border border-dashed border-white/5 rounded-2xl w-full">
                        <p className="text-xs text-slate-500 uppercase font-black">{mt.phoneSimEmptyTitle}</p>
                        <p className="text-[10px] text-slate-600 font-medium">{mt.phoneSimEmptyDesc}</p>
                      </div>
                    )}
                  </div>

                  {/* Lockscreen Swipe hint */}
                  <div className="text-center py-2 border-t border-white/5 shrink-0">
                    <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider animate-pulse">
                      {mt.phoneSimSwipe}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in">
            <div className="lg:col-span-1 bg-white/5 border border-white/10 p-10 rounded-[3rem] space-y-8 h-fit">
              <h2 className="text-2xl font-black italic flex items-center gap-3 text-amber-500 uppercase">
                <Package size={28} /> {editingProduct ? mt.editProductTitle : mt.newProductTitle}
              </h2>
              <form onSubmit={handleSaveProduct} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.productCodeLabel}</label>
                  <input 
                    required 
                    type="text" 
                    value={productCode || ''} 
                    onChange={e => setProductCode(e.target.value)} 
                    placeholder="EX: MUG-001" 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none uppercase" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.productNameLabel}</label>
                  <input 
                    required 
                    type="text" 
                    value={productName || ''} 
                    onChange={e => setProductName(e.target.value)} 
                    placeholder={mt.productNameLabel} 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.productPriceLabel}</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={productPrice === '' ? '' : productPrice} 
                    onChange={e => setProductPrice(e.target.value === '' ? '' : Number(e.target.value))} 
                    placeholder="EX: 19.90" 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.productCategoryLabel}</label>
                  <select 
                    value={productCategory} 
                    onChange={e => setProductCategory(e.target.value)} 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-black outline-none uppercase"
                  >
                    <option value="Branding">Branding</option>
                    <option value="Apparel">{mt.catApparel}</option>
                    <option value="Safety">{mt.catSafety}</option>
                    <option value="Tools">{mt.catTools}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.productDescLabel}</label>
                  <textarea 
                    required 
                    value={productDescription} 
                    onChange={e => setProductDescription(e.target.value)} 
                    placeholder={mt.productDescPlaceholder} 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-medium outline-none min-h-[100px] resize-none" 
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.mainPhotoLabel}</label>
                  <label className="relative border-4 border-dashed border-white/10 rounded-[2rem] p-6 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white/5 transition-all overflow-hidden h-40">
                    {productImage ? (
                      <img src={productImage} className="absolute inset-0 w-full h-full object-cover opacity-60" />
                    ) : (
                      <div className="flex flex-col items-center">
                        <Upload size={24} className="text-slate-400 mb-2" />
                        <span className="text-[10px] font-black uppercase">{mt.uploadMainPhoto}</span>
                      </div>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleProductImageUpload} />
                  </label>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{mt.extraPhotosLabel}</label>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {additionalProductImages.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group">
                        <img src={img} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => removeAdditionalImage(idx)}
                          className="absolute inset-0 bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                    {additionalProductImages.length < 5 && (
                      <label className="aspect-square border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/5 transition-all">
                        <Plus size={20} className="text-slate-400" />
                        <span className="text-[8px] font-black uppercase">{mt.addBtn}</span>
                        <input type="file" className="hidden" accept="image/*" multiple onChange={handleAdditionalImageUpload} />
                      </label>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 py-5 bg-amber-500 text-slate-950 rounded-[1.5rem] font-black text-lg hover:bg-amber-400 uppercase">
                    {editingProduct ? mt.updateBtn : mt.saveBtn}
                  </button>
                  {editingProduct && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingProduct(null);
                        setProductName('');
                        setProductCode('');
                        setProductDescription('');
                        setProductImage(null);
                      }}
                      className="px-6 py-5 bg-white/5 rounded-[1.5rem] font-black text-sm uppercase"
                    >
                      {t.cancel}
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-2 bg-white/5 border border-white/10 p-10 rounded-[3rem] space-y-8">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <h2 className="text-2xl font-black italic flex items-center gap-3 text-blue-400 uppercase">
                  <Package size={28} /> {mt.activeProductsTitle}
                </h2>
                <button
                  onClick={async () => {
                    const localProducts = await getProducts();
                    if (localProducts.length === 0) {
                      alert(mt.noProductsFound);
                      return;
                    }
                    
                    if (confirm(`${mt.syncAllBtn} (${localProducts.length})?`)) {
                      let successCount = 0;
                      for (const p of localProducts) {
                        const result = await saveProduct(p);
                        if (result.success) successCount++;
                      }
                      alert(`${mt.syncAllBtn}: ${successCount}/${localProducts.length}`);
                      loadData();
                    }
                  }}
                  className="px-4 py-2 bg-amber-500/10 text-amber-500 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-amber-500/20 transition-all flex items-center gap-2"
                >
                  <Zap size={14} />
                  {mt.syncAllBtn}
                </button>
                <button
                  onClick={async () => {
                    console.log("--- DIAGNÓSTICO DE PRODUTOS ---");
                    const localRaw = localStorage.getItem('atrios_products');
                    const localParsed = localRaw ? JSON.parse(localRaw) : [];
                    console.log("Local Storage 'atrios_products':", localRaw);
                    console.log("Estado 'products':", products);
                    
                    const hasViteUrl = !!import.meta.env.VITE_SUPABASE_URL;
                    const hasViteKey = !!import.meta.env.VITE_SUPABASE_ANON_KEY;
                    
                    console.log("Configuração Supabase:");
                    console.log("- VITE_SUPABASE_URL:", hasViteUrl ? "Definido" : "NÃO DEFINIDO (Usando fallback)");
                    console.log("- VITE_SUPABASE_ANON_KEY:", hasViteKey ? "Definido" : "NÃO DEFINIDO (Usando fallback)");
                    
                    try {
                      console.log("Testando conexão Supabase...");
                      const testProducts = await testTableAccess('products');
                      const testOrders = await testTableAccess('store_orders');
                      const testSubs = await testTableAccess('push_subscriptions');
                      
                      if (!testProducts.success || !testOrders.success || !testSubs.success) {
                        console.warn("Erro na conexão Supabase:", { products: testProducts.error, orders: testOrders.error, subs: testSubs.error });
                        const errP = testProducts.error as any;
                        const errO = testOrders.error as any;
                        const errS = testSubs.error as any;
                        
                        let msg = "DIAGNÓSTICO SUPABASE - TABELAS EM FALTA:\n\n";
                        
                        if (!testProducts.success) {
                          msg += `TABELA 'products':\nStatus: ${testProducts.status}\nMensagem: ${errP?.message || "Erro"}\n\n`;
                        }
                        
                        if (!testOrders.success) {
                          msg += `TABELA 'store_orders':\nStatus: ${testOrders.status}\nMensagem: ${errO?.message || "Erro"}\n\n`;
                        }

                        if (!testSubs.success) {
                          msg += `TABELA 'push_subscriptions':\nStatus: ${testSubs.status}\nMensagem: ${errS?.message || "Erro"}\n\n`;
                        }
                        
                        msg += "SQL:\n\n";
                        
                        if (!testProducts.success) {
                          msg += "CREATE TABLE products (\n  id TEXT PRIMARY KEY,\n  name TEXT,\n  code TEXT,\n  category TEXT,\n  description TEXT,\n  image TEXT,\n  price NUMERIC,\n  active BOOLEAN DEFAULT true,\n  created_at TIMESTAMPTZ DEFAULT now()\n);\n\n";
                          msg += "ALTER TABLE products ENABLE ROW LEVEL SECURITY;\nCREATE POLICY \"Public Access\" ON products FOR ALL USING (true) WITH CHECK (true);\n\n";
                        }

                        if (!testOrders.success) {
                          msg += "CREATE TABLE store_orders (\n  id TEXT PRIMARY KEY,\n  \"companyId\" TEXT,\n  \"productId\" TEXT,\n  \"productName\" TEXT,\n  quantity INTEGER,\n  notes TEXT,\n  \"uploadedImage\" TEXT,\n  status TEXT,\n  created_at TIMESTAMPTZ DEFAULT now()\n);\n\n";
                          msg += "ALTER TABLE store_orders ENABLE ROW LEVEL SECURITY;\nCREATE POLICY \"Public Access\" ON store_orders FOR ALL USING (true) WITH CHECK (true);\n\n";
                        }

                        if (!testSubs.success) {
                          msg += "CREATE TABLE push_subscriptions (\n  id TEXT PRIMARY KEY,\n  subscription TEXT,\n  token TEXT,\n  plan TEXT,\n  \"companyId\" TEXT,\n  \"company_id\" TEXT,\n  \"companyid\" TEXT,\n  created_at TIMESTAMPTZ DEFAULT now()\n);\n\n";
                          msg += "ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;\nCREATE POLICY \"Public Access\" ON push_subscriptions FOR ALL USING (true) WITH CHECK (true);\n\n";
                        }
                        
                        alert(msg);
                      } else {
                        console.log("Conexão Supabase OK. Status:", testProducts.status);
                        alert(`OK (${testProducts.status}) | ${localParsed.length} | ${storeOrders.length}`);
                      }
                    } catch (e) {
                      console.error("Falha crítica no diagnóstico:", e);
                      alert((e as Error).message);
                    }
                  }}
                  className="px-4 py-2 bg-white/10 text-slate-400 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-white/20 transition-all flex items-center gap-2"
                >
                  <Search size={14} />
                  {mt.diagBtn}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.length === 0 ? (
                  <div className="col-span-full py-20 text-center text-slate-500 uppercase font-black text-xs border border-white/10 border-dashed rounded-[2rem]">
                    {mt.noProductsFound}
                  </div>
                ) : (
                  products.map(p => (
                    <div key={p.id} className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden group relative flex flex-col">
                      <div className="aspect-video w-full relative">
                        <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button 
                            onClick={() => handleEditProduct(p)} 
                            className="p-4 bg-amber-500 text-slate-950 rounded-full hover:scale-110 transition-transform"
                          >
                            <Settings size={24} />
                          </button>
                          <button 
                            onClick={() => handleDeleteProduct(p.id)} 
                            className="p-4 bg-red-500 text-white rounded-full hover:scale-110 transition-transform"
                          >
                            <Trash2 size={24} />
                          </button>
                        </div>
                      </div>
                      <div className="p-6 space-y-3 flex-1 flex flex-col">
                        <div className="space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">{p.category}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[8px] font-black uppercase text-slate-400 bg-slate-400/10 px-2 py-0.5 rounded-md">{p.code}</span>
                              {p.synced === false && (
                                <span className="text-[7px] font-black uppercase text-red-500 bg-red-500/10 px-1 py-0.5 rounded flex items-center gap-1">
                                  <AlertCircle size={8} /> {mt.offlineBadge}
                                </span>
                              )}
                              {p.synced === true && (
                                <span className="text-[7px] font-black uppercase text-green-500 bg-green-500/10 px-1 py-0.5 rounded flex items-center gap-1">
                                  <CheckCircle size={8} /> {mt.cloudBadge}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex justify-between items-start">
                            <h3 className="text-xl font-black text-slate-900 leading-tight uppercase italic">{p.name}</h3>
                            {p.price != null && (
                              <span className="text-lg font-black text-amber-500 italic">
                                {p.price.toLocaleString(locale, { style: 'currency', currency: 'EUR' })}
                              </span>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-slate-500 font-medium leading-relaxed flex-1">
                          {p.description}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Top Bar / Stats */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
                  <HardHat size={14} /> Átrios Build ➔ Átrios Work
                </div>
                <h2 className="text-3xl font-black italic text-white uppercase flex items-center gap-3">
                  {mt.jobsTitle}
                </h2>
                <p className="text-slate-400 text-xs font-semibold max-w-xl">
                  {mt.jobsSubtitle}
                </p>
              </div>

              {/* Status Filter Badges */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-950/60 p-2 rounded-2xl border border-white/10">
                {[
                  { id: 'all', label: mt.filterAll, count: jobOffers.length },
                  { id: 'pending', label: mt.filterPending, count: jobOffers.filter(j => j.status === 'pending').length },
                  { id: 'approved', label: mt.filterApproved, count: jobOffers.filter(j => j.status === 'approved').length },
                  { id: 'adjustment_requested', label: mt.filterAdjustment, count: jobOffers.filter(j => j.status === 'adjustment_requested').length },
                  { id: 'rejected', label: mt.filterRejected, count: jobOffers.filter(j => j.status === 'rejected').length }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setJobStatusFilter(tab.id as any)}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all flex items-center gap-2 ${
                      jobStatusFilter === tab.id
                        ? 'bg-amber-500 text-slate-950 shadow-lg'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                    {tab.count > 0 && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                        jobStatusFilter === tab.id ? 'bg-slate-950 text-white' : 'bg-white/10 text-slate-300'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* List of Job Offers */}
            {jobOffers.filter(j => jobStatusFilter === 'all' || j.status === jobStatusFilter).length === 0 ? (
              <div className="bg-white/5 border border-white/10 rounded-[3rem] p-16 text-center space-y-4">
                <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto">
                  <HardHat size={32} />
                </div>
                <h3 className="text-xl font-black text-white italic uppercase">{mt.noJobsTitle}</h3>
                <p className="text-xs text-slate-400 font-medium">{mt.noJobsDesc}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobOffers
                  .filter(j => jobStatusFilter === 'all' || j.status === jobStatusFilter)
                  .map(job => (
                    <div
                      key={job.id}
                      className="bg-white/5 border border-white/10 hover:border-amber-500/40 p-6 rounded-[2.5rem] space-y-5 transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Company & Status */}
                        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block mb-1">
                              {job.companyName}
                            </span>
                            <h3 className="text-lg font-black text-white italic uppercase flex items-center gap-2">
                              <HardHat size={18} className="text-amber-500 shrink-0" />
                              {job.specialty}
                            </h3>
                          </div>
                          <div>
                            {job.status === 'approved' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                {mt.statusApproved}
                              </span>
                            )}
                            {job.status === 'pending' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">
                                {mt.statusPending}
                              </span>
                            )}
                            {job.status === 'adjustment_requested' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-amber-500/30 text-amber-300 border border-amber-400">
                                {mt.statusAdjustment}
                              </span>
                            )}
                            {job.status === 'rejected' && (
                              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase bg-rose-500/20 text-rose-400 border border-rose-500/30">
                                {mt.statusRejected}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-slate-300 font-semibold truncate flex items-center gap-2">
                            <MapPin size={14} className="text-amber-400 shrink-0" /> {job.location}
                          </div>
                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-emerald-400 font-black truncate flex items-center gap-2">
                            <Euro size={14} className="shrink-0" /> {job.salary}
                          </div>
                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-slate-300 font-semibold truncate flex items-center gap-2">
                            <Calendar size={14} className="text-amber-400 shrink-0" /> {mt.startPrefix} {job.startDate}
                          </div>
                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 text-slate-300 font-semibold truncate flex items-center gap-2">
                            <Clock size={14} className="text-amber-400 shrink-0" /> {mt.durationPrefix} {job.duration}
                          </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-1">
                          <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{mt.descLabel}</span>
                          <p className="text-xs text-slate-300 leading-relaxed font-medium bg-slate-950/40 p-3 rounded-xl border border-white/5 whitespace-pre-line">
                            {job.description}
                          </p>
                        </div>

                        {/* Contact */}
                        <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                          <Phone size={14} /> {mt.contactPrefix} {job.contact}
                        </div>

                        {/* Existing feedback if any */}
                        {job.feedback && (
                          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                            <span className="font-black uppercase text-[9px] tracking-wider block mb-1">{mt.feedbackLabel}</span>
                            {job.feedback}
                          </div>
                        )}

                        {/* Interested Candidates JSON & Table Candidates */}
                        {(() => {
                          const currentJson = candidateJsonInputs[job.id] !== undefined ? candidateJsonInputs[job.id] : (job.candidatesJson || '');
                          
                          // Parse helper function
                          const parseJsonInfo = (rawStr: string) => {
                            if (!rawStr || !rawStr.trim()) return { valid: true, list: [], count: 0, isEmpty: true };
                            try {
                              const cleaned = rawStr.trim();
                              const parsed = JSON.parse(cleaned);
                              if (Array.isArray(parsed)) {
                                return { valid: true, list: parsed, count: parsed.length, isEmpty: false };
                              } else if (typeof parsed === 'object' && parsed !== null) {
                                return { valid: true, list: [parsed], count: 1, isEmpty: false };
                              } else {
                                return { valid: false, list: [], count: 0, isEmpty: false, error: mt.jsonInvalidAlert };
                              }
                            } catch (err: any) {
                              return { valid: false, list: [], count: 0, isEmpty: false, error: err?.message || mt.jsonInvalidAlert };
                            }
                          };

                          const parseStatus = parseJsonInfo(currentJson);
                          const jobCandidatesFromTable = candidatesList.filter(c => String(c.jobOfferId) === String(job.id));

                          return (
                            <div className="space-y-3 bg-slate-950/60 p-4 rounded-2xl border border-white/10">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                                  <Code size={13} /> {mt.candidatesJsonTitle}
                                </span>
                                <div>
                                  {parseStatus.isEmpty ? (
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-slate-800 text-slate-400 border border-white/10">
                                      {mt.jsonEmptyBadge}
                                    </span>
                                  ) : parseStatus.valid ? (
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                      {mt.jsonValidBadge} ({parseStatus.count} {parseStatus.count === 1 ? mt.candidateSingular : mt.candidatePlural})
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                      {mt.jsonInvalidBadge}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <textarea
                                value={currentJson}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCandidateJsonInputs(prev => ({ ...prev, [job.id]: val }));
                                  setJobOffers(prev => prev.map(j => String(j.id) === String(job.id) ? { ...j, candidatesJson: val } : j));
                                  const localJobs = getStoredJobOffers();
                                  const updatedLocal = localJobs.map(lj => String(lj.id) === String(job.id) ? { ...lj, candidatesJson: val } : lj);
                                  safeSetItem('atrios_job_offers', JSON.stringify(updatedLocal));
                                }}
                                placeholder={mt.jsonPlaceholder}
                                className="w-full h-28 bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-amber-500 resize-y"
                              />

                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] text-slate-400">
                                <span>{mt.jsonHint}</span>
                                <button
                                  onClick={async () => {
                                    if (currentJson.trim() && !parseStatus.valid) {
                                      alert(parseStatus.error || mt.jsonInvalidAlert);
                                      return;
                                    }

                                    const updatedJob = { ...job, candidatesJson: currentJson };
                                    await saveJobOffer(updatedJob);

                                    let savedCount = 0;
                                    if (parseStatus.valid && parseStatus.list.length > 0) {
                                      for (const c of parseStatus.list) {
                                        const candidateRecord: Candidate = {
                                          id: String(c.id || 'cand_' + Math.random().toString(36).substring(2, 9)),
                                          jobOfferId: String(job.id),
                                          full_name: String(c.full_name || c.fullName || c.name || mt.noName),
                                          email: String(c.email || ''),
                                          phone: String(c.phone || ''),
                                          cover_letter: String(c.cover_letter || c.coverLetter || c.notes || ''),
                                          has_residence_permit: Boolean(c.has_residence_permit ?? c.hasResidencePermit ?? false),
                                          document_type: String(c.document_type || c.documentType || ''),
                                          has_drivers_license: Boolean(c.has_drivers_license ?? c.hasDriversLicense ?? false),
                                          has_construction_experience: Boolean(c.has_construction_experience ?? c.hasConstructionExperience ?? false),
                                          experience_duration: String(c.experience_duration || c.experienceDuration || ''),
                                          photo_url: String(c.photo_url || c.photoUrl || ''),
                                          created_at: new Date().toISOString()
                                        };
                                        const resCand = await saveCandidate(candidateRecord);
                                        if (resCand.success) savedCount++;
                                      }
                                    }

                                    // Refresh stored candidates
                                    const { data: cloudCandidates } = await safeFetch<any[]>(supabase.from('candidates').select('*'));
                                    const localCandidates = getStoredCandidates();
                                    if (cloudCandidates && Array.isArray(cloudCandidates)) {
                                      const mappedCand = cloudCandidates.map(mapCandidateFromSupabase);
                                      const candMap = new Map<string, Candidate>();
                                      localCandidates.forEach(cand => candMap.set(String(cand.id), cand));
                                      mappedCand.forEach(cand => candMap.set(String(cand.id), cand));
                                      setCandidatesList(Array.from(candMap.values()));
                                    } else {
                                      setCandidatesList(localCandidates);
                                    }

                                    alert(`${mt.jobSavedAlert}${savedCount > 0 ? ` (${savedCount})` : ''}`);
                                  }}
                                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl uppercase tracking-wider text-[10px] transition-all shadow flex items-center gap-1.5 self-end sm:self-auto"
                                >
                                  {mt.saveCandidatesJobBtn}
                                </button>
                              </div>

                              {/* Preview Parsed JSON Candidates */}
                              {parseStatus.valid && parseStatus.list.length > 0 && (
                                <div className="mt-3 space-y-2 pt-3 border-t border-white/10">
                                  <span className="text-[10px] font-black text-amber-300 uppercase tracking-wider flex items-center justify-between">
                                    <span>{mt.jsonPreviewTitle} ({parseStatus.list.length} {parseStatus.list.length === 1 ? mt.candidateSingular : mt.candidatePlural}):</span>
                                    <span className="text-[9px] text-slate-400 font-normal">{mt.clickFullProfile}</span>
                                  </span>
                                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                                    {parseStatus.list.map((c: any, idx: number) => (
                                      <div 
                                        key={idx} 
                                        onClick={() => setSelectedCandidatePreview(c)}
                                        className="p-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-white/10 hover:border-amber-500/50 text-xs text-slate-300 flex items-start gap-3 cursor-pointer transition-all group"
                                      >
                                        {c.photo_url ? (
                                          <img src={c.photo_url} alt={c.full_name || mt.candidateSingular} className="w-11 h-11 rounded-full object-cover border border-amber-500/30 flex-shrink-0 group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                                        ) : (
                                          <div className="w-11 h-11 rounded-full bg-slate-800 flex items-center justify-center font-black text-amber-400 flex-shrink-0 text-xs border border-white/10 group-hover:border-amber-500/30">
                                            {(c.full_name || c.name || 'C').charAt(0).toUpperCase()}
                                          </div>
                                        )}
                                        <div className="flex-1 min-w-0 space-y-1">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-white truncate group-hover:text-amber-300 transition-colors">
                                              {c.full_name || c.fullName || c.name || mt.noName}
                                            </span>
                                            <span className="text-[10px] text-amber-400 font-bold flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                                              <Eye size={11} /> {mt.viewProfileBtn}
                                            </span>
                                          </div>
                                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-400">
                                            {c.email && <span className="text-amber-300/90">{c.email}</span>}
                                            {c.phone && <span>{mt.telPrefix} {c.phone}</span>}
                                          </div>
                                          {(c.cover_letter || c.coverLetter || c.notes) && (
                                            <p className="text-[10px] text-slate-400 italic line-clamp-2 mt-1">"{c.cover_letter || c.coverLetter || c.notes}"</p>
                                          )}
                                          <div className="flex flex-wrap gap-1.5 pt-1">
                                            {(c.experience_duration || c.experienceDuration) && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 border border-white/10 font-mono">
                                                {mt.expYearsPrefix} {c.experience_duration || c.experienceDuration} {mt.yearsUnit}
                                              </span>
                                            )}
                                            {(c.has_residence_permit ?? c.hasResidencePermit) && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                                {mt.permitBadge}
                                              </span>
                                            )}
                                            {(c.has_drivers_license ?? c.hasDriversLicense) && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                                {mt.licenseBadge}
                                              </span>
                                            )}
                                            {(c.has_construction_experience ?? c.hasConstructionExperience) && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                                {mt.constructionExpBadge}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Saved Candidates in Candidates Table */}
                              {jobCandidatesFromTable.length > 0 && (
                                <div className="mt-3 space-y-2 pt-3 border-t border-emerald-500/20">
                                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider block">
                                    {mt.savedCandidatesTitle} ({jobCandidatesFromTable.length}):
                                  </span>
                                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                                    {jobCandidatesFromTable.map((cand) => (
                                      <div 
                                        key={cand.id} 
                                        onClick={() => setSelectedCandidatePreview(cand)}
                                        className="p-3 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-emerald-500/20 hover:border-emerald-500/50 text-xs text-slate-300 flex items-start gap-3 cursor-pointer transition-all group"
                                      >
                                        {cand.photo_url ? (
                                          <img src={cand.photo_url} alt={cand.full_name} className="w-11 h-11 rounded-full object-cover border border-emerald-500/40 flex-shrink-0 group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                                        ) : (
                                          <div className="w-11 h-11 rounded-full bg-emerald-950 flex items-center justify-center font-black text-emerald-400 border border-emerald-500/30 flex-shrink-0 text-xs">
                                            {(cand.full_name || 'C').charAt(0).toUpperCase()}
                                          </div>
                                        )}
                                        <div className="flex-1 min-w-0 space-y-1">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-white truncate group-hover:text-emerald-300 transition-colors">{cand.full_name}</span>
                                            <div className="flex items-center gap-1.5">
                                              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                                <Eye size={11} /> {mt.viewSheetBtn}
                                              </span>
                                              <button
                                                onClick={async (e) => {
                                                  e.stopPropagation();
                                                  if (confirm(mt.removeCandidateConfirm.replace('{name}', cand.full_name))) {
                                                    await deleteCandidate(cand.id);
                                                    setCandidatesList(prev => prev.filter(c => c.id !== cand.id));
                                                  }
                                                }}
                                                className="text-[10px] text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/10 transition-all"
                                                title={mt.removeCandidateTooltip}
                                              >
                                                <Trash2 size={12} />
                                              </button>
                                            </div>
                                          </div>
                                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[10px] text-slate-400">
                                            {cand.email && <span className="text-emerald-300/90">{cand.email}</span>}
                                            {cand.phone && <span>{mt.telPrefix} {cand.phone}</span>}
                                          </div>
                                          {cand.cover_letter && (
                                            <p className="text-[10px] text-slate-400 italic line-clamp-2 mt-1">"{cand.cover_letter}"</p>
                                          )}
                                          <div className="flex flex-wrap gap-1.5 pt-1">
                                            {cand.experience_duration && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 border border-white/10 font-mono">
                                                {mt.expYearsPrefix} {cand.experience_duration} {mt.yearsUnit}
                                              </span>
                                            )}
                                            {cand.has_residence_permit && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                                {mt.permitBadge}
                                              </span>
                                            )}
                                            {cand.has_drivers_license && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                                {mt.licenseBadge}
                                              </span>
                                            )}
                                            {cand.has_construction_experience && (
                                              <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                                {mt.constructionExpBadge}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Action Buttons for Master */}
                      <div className="pt-4 border-t border-white/10 space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => handleApproveJob(job)}
                            className="py-2.5 px-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase flex items-center justify-center gap-1 transition-all shadow-lg shadow-emerald-500/10"
                            title={mt.approveBtn}
                          >
                            <CheckCircle size={14} /> {mt.approveBtn}
                          </button>

                          <button
                            onClick={() => handleOpenJobFeedbackModal(job, 'adjustment_requested')}
                            className="py-2.5 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 font-black text-xs uppercase flex items-center justify-center gap-1 transition-all"
                            title={mt.adjustBtn}
                          >
                            <AlertCircle size={14} /> {mt.adjustBtn}
                          </button>

                          <button
                            onClick={() => handleOpenJobFeedbackModal(job, 'rejected')}
                            className="py-2.5 px-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 font-black text-xs uppercase flex items-center justify-center gap-1 transition-all"
                            title={mt.rejectBtn}
                          >
                            <X size={14} /> {mt.rejectBtn}
                          </button>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                          <span>{mt.publishedPrefix} {new Date(job.createdAt).toLocaleDateString(locale)}</span>
                          <button
                            onClick={() => handleDeleteJob(job.id)}
                            className="text-rose-400 hover:text-rose-300 flex items-center gap-1 font-bold"
                          >
                            <Trash2 size={12} /> {mt.deleteJobBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'hero_video' && (
          <MasterHeroVideoSettings 
            locale={locale}
            onSuccessToast={(msg) => triggerPushNotificationSubmit(mt.navHeroVideo, msg, { targetLocale: localeRef.current, alreadyLocalized: true })} 
          />
        )}

        {/* TAB: Banners de Apresentação em Tela Cheia (Tabela Supabase: intro_banners) */}
        {activeTab === 'banners' && (
          <MasterIntroBannersSettings 
            locale={locale}
            onSuccessToast={(msg) => triggerPushNotificationSubmit(mt.navBanners, msg, { targetLocale: localeRef.current, alreadyLocalized: true })}
          />
        )}

        {/* TAB: Obras & Clientes (Pedidos de Orçamento Particulares) */}
        {activeTab === 'client_requests' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header & Controls */}
            <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-6 lg:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-black italic uppercase text-white flex items-center gap-3">
                      <Wrench className="text-amber-400" />
                      {mt.crTitle}
                    </h2>
                    {pendingClientRequestsCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider animate-pulse border border-red-400 shadow-md">
                        +{pendingClientRequestsCount} {mt.crPendingSuffix}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs font-medium mt-1">
                    {mt.crSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={async () => {
                      setIsSyncing(true);
                      const reqs = await fetchClientRequestsFromSupabase();
                      setClientRequestsList(reqs);
                      setIsSyncing(false);
                    }}
                    className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 border border-white/10 transition-all cursor-pointer"
                  >
                    <Activity size={14} className={isSyncing ? "animate-spin text-amber-400" : "text-amber-400"} />
                    {mt.crRefreshBtn}
                  </button>
                </div>
              </div>

              {/* Filters & Search */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="relative">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={clientRequestSearch}
                    onChange={(e) => setClientRequestSearch(e.target.value)}
                    placeholder={mt.crSearchPlaceholder}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-amber-500 outline-none"
                  />
                </div>

                <div>
                  <select
                    value={clientRequestStatusFilter}
                    onChange={(e) => setClientRequestStatusFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 outline-none cursor-pointer"
                  >
                    <option value="all">{mt.crAllStatuses}</option>
                    <option value="open">{mt.crStatusOpen}</option>
                    <option value="in_progress">{mt.crStatusInProgress}</option>
                    <option value="completed">{mt.crStatusCompleted}</option>
                    <option value="cancelled">{mt.crStatusCancelled}</option>
                  </select>
                </div>

                <div>
                  <select
                    value={clientRequestCategoryFilter}
                    onChange={(e) => setClientRequestCategoryFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 outline-none cursor-pointer"
                  >
                    <option value="all">{mt.crAllCategories}</option>
                    <option value="remodelacao">{mt.catRemodel}</option>
                    <option value="pintura">{mt.catPainting}</option>
                    <option value="eletricidade">{mt.catElectric}</option>
                    <option value="canalizacao">{mt.catPlumbing}</option>
                    <option value="carpintaria">{mt.catCarpentry}</option>
                    <option value="construcao_raiz">{mt.catNewBuild}</option>
                    <option value="pladur">{mt.catDrywall}</option>
                    <option value="telhados">{mt.catRoofing}</option>
                    <option value="jardim">{mt.catGarden}</option>
                    <option value="outro">{mt.catOther}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* List Cards */}
            {clientRequestsList.length === 0 ? (
              <div className="bg-slate-900/60 border border-dashed border-white/10 rounded-[2.5rem] p-12 text-center">
                <Wrench size={40} className="text-slate-600 mx-auto mb-3 animate-bounce" />
                <h3 className="text-lg font-black text-white">{mt.crEmptyTitle}</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  {mt.crEmptyDesc}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {clientRequestsList
                  .filter((req) => {
                    const matchesSearch =
                      clientRequestSearch === '' ||
                      req.projectTitle?.toLowerCase().includes(clientRequestSearch.toLowerCase()) ||
                      req.clientName?.toLowerCase().includes(clientRequestSearch.toLowerCase()) ||
                      req.city?.toLowerCase().includes(clientRequestSearch.toLowerCase()) ||
                      req.projectDescription?.toLowerCase().includes(clientRequestSearch.toLowerCase());
                    const matchesStatus = clientRequestStatusFilter === 'all' || req.status === clientRequestStatusFilter;
                    const matchesCategory = clientRequestCategoryFilter === 'all' || req.category === clientRequestCategoryFilter;
                    return matchesSearch && matchesStatus && matchesCategory;
                  })
                  .map((req) => (
                    <div
                      key={req.id}
                      className="bg-slate-900 border border-white/10 hover:border-amber-500/40 rounded-[2rem] p-5 space-y-4 transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            {req.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              req.status === 'open'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : req.status === 'in_progress'
                                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                : req.status === 'completed'
                                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {req.status === 'open' ? mt.crStatusOpen : req.status === 'in_progress' ? mt.crStatusInProgress : req.status === 'completed' ? mt.crStatusCompleted : mt.crStatusCancelled}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-black text-white tracking-tight leading-snug line-clamp-1">
                            {req.projectTitle}
                          </h3>
                          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                            {req.projectDescription}
                          </p>
                        </div>

                        <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 space-y-1.5 text-xs text-slate-300">
                          <div className="flex items-center gap-2">
                            <User size={13} className="text-slate-500 shrink-0" />
                            <span className="font-bold text-white truncate">{req.clientName}</span>
                          </div>
                          {req.clientPhone && (
                            <div className="flex items-center gap-2">
                              <Phone size={13} className="text-emerald-400 shrink-0" />
                              <a href={`tel:${req.clientPhone}`} className="hover:underline font-mono text-[11px] text-emerald-300">{req.clientPhone}</a>
                            </div>
                          )}
                          {req.clientEmail && (
                            <div className="flex items-center gap-2">
                              <Mail size={13} className="text-amber-400 shrink-0" />
                              <a href={`mailto:${req.clientEmail}`} className="hover:underline text-[11px] text-slate-300 truncate">{req.clientEmail}</a>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <MapPin size={13} className="text-rose-400 shrink-0" />
                            <span className="truncate text-slate-400 text-[11px]">{req.city || req.location || mt.crUnknownLocation}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/5 space-y-2">
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>{mt.crSubmittedPrefix} {new Date(req.createdAt).toLocaleDateString(locale)}</span>
                          {req.estimatedBudget ? <span className="font-bold text-amber-400">{req.estimatedBudget}</span> : null}
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedClientRequestModal(req)}
                            className="flex-1 py-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Eye size={13} /> {mt.crViewDetailsBtn}
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm(mt.crDeleteConfirm.replace('{name}', req.clientName))) {
                                await deleteClientServiceRequest(req.id);
                                setClientRequestsList(prev => prev.filter(r => r.id !== req.id));
                              }
                            }}
                            className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-black transition-all cursor-pointer"
                            title={mt.crDeleteTooltip}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Modal de Detalhes do Pedido de Cliente (Master) */}
        {selectedClientRequestModal && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 p-4 sm:p-6 backdrop-blur-md animate-in fade-in">
            <div className="bg-slate-900 w-full max-w-2xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="bg-gradient-to-r from-amber-500/20 via-slate-900 to-emerald-500/20 p-6 border-b border-white/10 flex items-start justify-between">
                <div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 inline-block mb-2">
                    {selectedClientRequestModal.category}
                  </span>
                  <h3 className="text-xl font-black text-white tracking-tight">
                    {selectedClientRequestModal.projectTitle}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {mt.crModalSubmittedAt} {new Date(selectedClientRequestModal.createdAt).toLocaleString(locale)}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedClientRequestModal(null)}
                  className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
                {/* Description */}
                <div className="space-y-1.5 bg-slate-950/60 p-4 rounded-2xl border border-white/10">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <FileText size={13} /> {mt.crModalDescTitle}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selectedClientRequestModal.projectDescription}
                  </p>
                </div>

                {/* Client Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">{mt.crModalClientName}</span>
                    <p className="text-xs font-black text-white">{selectedClientRequestModal.clientName}</p>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">{mt.crModalPhone}</span>
                    <p className="text-xs font-mono font-bold text-emerald-400">
                      {selectedClientRequestModal.clientPhone ? (
                        <a href={`tel:${selectedClientRequestModal.clientPhone}`} className="hover:underline">{selectedClientRequestModal.clientPhone}</a>
                      ) : mt.crNotProvided}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">{mt.crModalEmail}</span>
                    <p className="text-xs font-bold text-amber-400 truncate">
                      {selectedClientRequestModal.clientEmail ? (
                        <a href={`mailto:${selectedClientRequestModal.clientEmail}`} className="hover:underline">{selectedClientRequestModal.clientEmail}</a>
                      ) : mt.crNotProvided}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500">{mt.crModalLocation}</span>
                    <p className="text-xs font-bold text-white truncate">
                      {selectedClientRequestModal.city || selectedClientRequestModal.location || mt.notSpecified}
                    </p>
                  </div>
                </div>

                {/* Photos */}
                {selectedClientRequestModal.photos && selectedClientRequestModal.photos.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                      {mt.crModalPhotos} ({selectedClientRequestModal.photos.length})
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {selectedClientRequestModal.photos.map((photo, idx) => (
                        <a
                          key={idx}
                          href={photo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl overflow-hidden border border-white/10 block aspect-video hover:opacity-80 transition-opacity"
                        >
                          <img
                            src={photo}
                            alt={`Photo ${idx + 1}`}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status changer */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-white/10 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    {mt.crModalChangeStatus}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {(['open', 'in_progress', 'completed', 'cancelled'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={async () => {
                          const updated = { ...selectedClientRequestModal, status: st };
                          await saveClientServiceRequest(updated);
                          setClientRequestsList(prev => prev.map(r => r.id === updated.id ? updated : r));
                          setSelectedClientRequestModal(updated);
                          if (updated.clientPhone || updated.clientEmail) {
                            const statusLabel = st === 'open' ? 'Aberto' : st === 'in_progress' ? 'Em Andamento 🔨' : st === 'completed' ? 'Concluído ✅' : 'Cancelado ❌';
                            fetch('/api/push/notify-client', {
                              method: 'POST',
                              headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                              body: JSON.stringify({
                                clientPhone: updated.clientPhone,
                                clientEmail: updated.clientEmail,
                                clientId: updated.id,
                                title: 'Atualização do Pedido de Serviço 🛠️',
                                body: `O estado do seu pedido "${updated.projectTitle}" foi atualizado para: ${statusLabel}.`,
                                sourceLang: 'pt',
                                url: '/?view=client-portal'
                              })
                            }).catch(() => {});
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all cursor-pointer ${
                          selectedClientRequestModal.status === st
                            ? 'bg-amber-500 text-slate-950 shadow-lg'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        {st === 'open' ? mt.crStatusOpen : st === 'in_progress' ? mt.crStatusInProgress : st === 'completed' ? mt.crStatusCompleted : mt.crStatusCancelled}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-950 border-t border-white/10 flex justify-end">
                <button
                  onClick={() => setSelectedClientRequestModal(null)}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg cursor-pointer"
                >
                  {mt.closeBtn}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Atualização Remota Global OTA (Sem Reinstalar) */}
        {activeTab === 'app_update' && (
          <div className="space-y-8 animate-in fade-in">
            <MasterAppUpdateManager locale={locale} />
          </div>
        )}

        {/* TAB: Afiliados (Pessoa Física vs Lojas + Acesso Completo aos Dados de Cada Afiliado) */}
        {activeTab === 'affiliates' && (() => {
          const affReg = getAffiliateRegulationStrings(locale);
          const q = affiliatesSearch.trim().toLowerCase();
          const matchesQuery = (a: AffiliateWithDashboard) => {
            if (!q) return true;
            return (
              (a.name || '').toLowerCase().includes(q) ||
              (a.storeName || '').toLowerCase().includes(q) ||
              (a.email || '').toLowerCase().includes(q) ||
              (a.code || '').toLowerCase().includes(q) ||
              (a.document || '').toLowerCase().includes(q)
            );
          };
          const individuals = affiliatesList.filter(a => a.type === 'individual' && matchesQuery(a));
          const stores = affiliatesList.filter(a => a.type === 'store' && matchesQuery(a));
          const totalReferrals = affiliatesList.reduce((acc, a) => acc + (a.stats?.totalSignups || 0), 0);
          const totalPaidSales = affiliatesList.reduce((acc, a) => acc + (a.stats?.monthlySales || 0) + (a.stats?.annualSales || 0), 0);

          const handleToggleAffiliateActive = async (aff: AffiliateWithDashboard) => {
            const nextActive = aff.active === false;
            const res = await fetch(`/api/master/affiliates/${encodeURIComponent(aff.id)}`, {
              method: 'PATCH',
              headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ active: nextActive })
            });
            if (res.ok) {
              await loadAffiliates(true);
            }
          };

          const handleDeleteAffiliate = async (aff: AffiliateWithDashboard) => {
            if (!window.confirm(at.masterConfirmDelete)) return;
            const res = await fetch(`/api/master/affiliates/${encodeURIComponent(aff.id)}`, {
              method: 'DELETE',
              headers: getAuthHeaders()
            });
            if (res.ok) {
              if (selectedAffiliateDetail?.id === aff.id) setSelectedAffiliateDetail(null);
              await loadAffiliates(true);
            }
          };

          const renderAffiliateCard = (aff: AffiliateWithDashboard) => {
            const isStore = aff.type === 'store';
            const displayName = isStore ? (aff.storeName || aff.name) : aff.name;
            const st = aff.stats || {
              totalSignups: 0,
              freeSignups: 0,
              monthlySales: 0,
              annualSales: 0,
              activeSubscriptions: 0,
              cancelledOrExpired: 0,
              totalRevenue: 0,
              totalCommissionEarned: 0,
              pendingCommission: 0,
              paidCommission: 0
            };
            const affRate = Number(aff.commissionRate ?? 20);
            const pendingComm = Number(st.pendingCommission || 0);
            const paidComm = Number(st.paidCommission || 0);
            return (
              <div
                key={aff.id}
                className={`bg-slate-900/90 border border-white/10 rounded-3xl p-5 flex flex-col justify-between gap-4 transition-all hover:border-amber-500/40 ${
                  aff.active === false ? 'opacity-65' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                        {isStore ? <StoreIcon size={20} /> : <User size={20} />}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-black text-white truncate">{displayName}</h4>
                        {isStore && aff.name && aff.name !== displayName && (
                          <p className="text-[11px] text-slate-400 truncate">{aff.name}</p>
                        )}
                        <p className="text-[11px] text-slate-400 truncate">{aff.email}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase border shrink-0 ${
                        aff.active !== false
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {aff.active !== false ? at.masterStatusEnabled : at.masterStatusDisabled}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 font-mono font-bold text-amber-300">
                      {aff.code}
                    </span>
                    {aff.phone && (
                      <span className="text-slate-400 flex items-center gap-1">
                        <Phone size={11} /> {aff.phone}
                      </span>
                    )}
                    {aff.document && (
                      <span className="text-slate-400 font-mono">
                        {aff.document}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                    <div className="p-2 rounded-xl bg-white/[0.04] border border-white/5">
                      <p className="text-[9px] font-black uppercase text-slate-400 truncate">{at.statTotalSignups}</p>
                      <p className="text-sm font-black text-white tabular-nums mt-0.5">{st.totalSignups}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.04] border border-white/5">
                      <p className="text-[9px] font-black uppercase text-slate-400 truncate">{at.planFree}</p>
                      <p className="text-sm font-black text-slate-300 tabular-nums mt-0.5">{st.freeSignups}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.04] border border-white/5">
                      <p className="text-[9px] font-black uppercase text-blue-300 truncate">{at.planMonthly}</p>
                      <p className="text-sm font-black text-blue-400 tabular-nums mt-0.5">{st.monthlySales}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-white/[0.04] border border-white/5">
                      <p className="text-[9px] font-black uppercase text-amber-300 truncate">{at.planAnnual}</p>
                      <p className="text-sm font-black text-amber-400 tabular-nums mt-0.5">{st.annualSales}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-[11px]">
                    <span className="font-bold text-slate-400">{affRate}%</span>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className={pendingComm > 0 ? 'font-black text-amber-400' : 'font-semibold text-slate-400'}>
                        {at.commissionPendingBadge}: {pendingComm.toFixed(2)} €
                      </span>
                      <span className="font-bold text-emerald-400">
                        {at.commissionPaidBadge}: {paidComm.toFixed(2)} €
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedAffiliateDetail(aff)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Eye size={14} />
                    <span>{at.masterViewDashboardBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectChat(`affiliate_${aff.id}`)}
                    className="relative px-3 py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 text-[11px] font-black uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
                    title={at.chatButton}
                  >
                    <MessageSquare size={14} />
                    {(unreadAffiliateChatById[aff.id] || 0) > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-white text-[9px] font-black tabular-nums">
                        +{unreadAffiliateChatById[aff.id]}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleAffiliateActive(aff)}
                    className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 text-[11px] font-black uppercase cursor-pointer"
                    title={aff.active !== false ? at.masterDeactivateBtn : at.masterActivateBtn}
                  >
                    {aff.active !== false ? at.masterDeactivateBtn : at.masterActivateBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAffiliate(aff)}
                    className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/20 text-rose-400 cursor-pointer"
                    title={at.masterDeleteBtn}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          };

          return (
            <div className="space-y-8 animate-in fade-in">
              {/* Top Summary & Controls */}
              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black italic text-amber-400 uppercase flex items-center gap-2.5">
                      <QrCode size={24} /> {at.masterTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1">{at.masterSubtitle}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative">
                      <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={affiliatesSearch}
                        onChange={(e) => setAffiliatesSearch(e.target.value)}
                        placeholder={at.searchPlaceholder}
                        className="w-full sm:w-64 pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs font-semibold text-white outline-none focus:border-amber-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAffRegulationModal(true)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-amber-300 font-black text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <FileText size={14} />
                      <span>{affReg.regulationBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCreateAffiliateError(null);
                        setNewAffLocale(locale);
                        setShowCreateAffiliateModal(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <Plus size={15} />
                      <span>{at.masterCreateAffiliateBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => loadAffiliates()}
                      disabled={affiliatesLoading}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw size={14} className={affiliatesLoading ? 'animate-spin' : ''} />
                      <span>{at.refresh}</span>
                    </button>
                  </div>
                </div>

                {createAffiliateSuccess && (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <CheckCircle size={16} />
                      {createAffiliateSuccess}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCreateAffiliateSuccess(null)}
                      className="text-emerald-300 hover:text-white cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{at.masterTotalAffiliates}</p>
                    <p className="text-2xl font-black text-white tabular-nums mt-1">{affiliatesList.length}</p>
                  </div>
                  <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{at.typeIndividual} / {at.typeStore}</p>
                    <p className="text-2xl font-black text-amber-400 tabular-nums mt-1">
                      {affiliatesList.filter(a => a.type === 'individual').length} / {affiliatesList.filter(a => a.type === 'store').length}
                    </p>
                  </div>
                  <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{at.masterTotalReferrals}</p>
                    <p className="text-2xl font-black text-blue-400 tabular-nums mt-1">{totalReferrals}</p>
                  </div>
                  <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-4">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{at.masterTotalPaidSales}</p>
                    <p className="text-2xl font-black text-emerald-400 tabular-nums mt-1">{totalPaidSales}</p>
                  </div>
                </div>
              </div>

              {/* Section 1: Afiliados Pessoa Física */}
              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                      <User size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white uppercase tracking-tight">{at.masterSectionIndividuals}</h3>
                      <p className="text-xs text-slate-400">{individuals.length} {at.typeIndividual}</p>
                    </div>
                  </div>
                </div>
                {individuals.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-400 py-4">{at.masterNoIndividuals}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {individuals.map(renderAffiliateCard)}
                  </div>
                )}
              </div>

              {/* Section 2: Afiliados Lojas / Empresas */}
              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-6 sm:p-8 space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                      <StoreIcon size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white uppercase tracking-tight">{at.masterSectionStores}</h3>
                      <p className="text-xs text-slate-400">{stores.length} {at.typeStore}</p>
                    </div>
                  </div>
                </div>
                {stores.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-400 py-4">{at.masterNoStores}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {stores.map(renderAffiliateCard)}
                  </div>
                )}
              </div>

              {/* Full Drill-Down Modal showing 100% of that affiliate's dedicated page data */}
              {selectedAffiliateDetail && (() => {
                const detail = selectedAffiliateDetail;
                const refUrl = `${affiliatePublicOrigin}/?ref=${encodeURIComponent(detail.code)}`;
                const getRefStatusStyle = (st: AffiliateSubscriptionStatus) => {
                  switch (st) {
                    case 'active': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
                    case 'cancelled': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
                    case 'expired': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                    case 'blocked': return 'bg-slate-700 text-slate-300 border-slate-600';
                    default: return 'bg-white/10 text-slate-300 border-white/15';
                  }
                };
                const getRefStatusLabel = (st: AffiliateSubscriptionStatus) => {
                  switch (st) {
                    case 'active': return at.statusActive;
                    case 'cancelled': return at.statusCancelled;
                    case 'expired': return at.statusExpired;
                    case 'blocked': return at.statusBlocked;
                    default: return at.statusFree;
                  }
                };
                const getRefPlanLabel = (p: string) => {
                  const low = String(p || '').toLowerCase();
                  if (low.includes('annual') || low.includes('anual')) return at.planAnnual;
                  if (low.includes('month') || low.includes('mensal') || low.includes('premium')) return at.planMonthly;
                  return at.planFree;
                };
                const copyDetailValue = async (val: string, kind: 'code' | 'link' | 'payout') => {
                  try {
                    await navigator.clipboard.writeText(val);
                    setAffiliateDetailCopied(kind);
                    setTimeout(() => setAffiliateDetailCopied(null), 2000);
                  } catch {}
                };

                return (
                  <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 backdrop-blur-md">
                    <div className="bg-slate-900 w-full max-w-5xl rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                      <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-white/[0.03]">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                            {detail.type === 'store' ? <StoreIcon size={22} /> : <User size={22} />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                              {at.masterDetailTitle} • {detail.type === 'store' ? at.typeStore : at.typeIndividual}
                            </p>
                            <h3 className="text-xl font-black text-white truncate">
                              {detail.type === 'store' ? (detail.storeName || detail.name) : detail.name}
                            </h3>
                            <p className="text-xs text-slate-400 truncate">
                              {detail.email} {detail.phone ? `• ${detail.phone}` : ''} {detail.document ? `• ${at.masterDocumentInfo}: ${detail.document}` : ''}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedAffiliateDetail(null)}
                          className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                        >
                          <X size={20} />
                        </button>
                      </div>

                      <div className="p-6 overflow-y-auto space-y-6">
                        {/* Stats */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                            <p className="text-[10px] font-black uppercase text-slate-400">{at.statTotalSignups}</p>
                            <p className="text-2xl font-black text-white tabular-nums mt-1">{detail.stats.totalSignups}</p>
                          </div>
                          <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                            <p className="text-[10px] font-black uppercase text-slate-400">{at.statFreeSignups}</p>
                            <p className="text-2xl font-black text-slate-300 tabular-nums mt-1">{detail.stats.freeSignups}</p>
                          </div>
                          <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                            <p className="text-[10px] font-black uppercase text-blue-300">{at.statMonthlySales}</p>
                            <p className="text-2xl font-black text-blue-400 tabular-nums mt-1">{detail.stats.monthlySales}</p>
                          </div>
                          <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                            <p className="text-[10px] font-black uppercase text-amber-300">{at.statAnnualSales}</p>
                            <p className="text-2xl font-black text-amber-400 tabular-nums mt-1">{detail.stats.annualSales}</p>
                          </div>
                          <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 col-span-2 sm:col-span-1">
                            <p className="text-[10px] font-black uppercase text-emerald-300">{at.statActivePaid}</p>
                            <p className="text-2xl font-black text-emerald-400 tabular-nums mt-1">{detail.stats.activeSubscriptions}</p>
                          </div>
                        </div>

                        {/* Commission Summary + Settings (Master Payout Control) */}
                        <div className="bg-slate-950 border border-amber-500/25 rounded-2xl p-5 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
                              <div>
                                <p className="text-[10px] font-black uppercase text-slate-400">{at.commissionRateLabel}</p>
                                <p className="text-xl font-black text-white tabular-nums mt-0.5">{Number(detail.commissionRate ?? 20)}%</p>
                              </div>
                              <Percent size={18} className="text-amber-400" />
                            </div>
                            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between">
                              <div>
                                <p className="text-[10px] font-black uppercase text-amber-300">{at.statCommissionPending}</p>
                                <p className="text-xl font-black text-amber-400 tabular-nums mt-0.5">
                                  {Number(detail.stats?.pendingCommission || 0).toFixed(2)} €
                                </p>
                                <p className="text-[10px] text-amber-200/80 mt-0.5 tabular-nums">
                                  {affReg.eligibleStatLabel}: {Number(detail.stats?.eligibleCommission || 0).toFixed(2)} € • {affReg.inTrialStatLabel}: {Number(detail.stats?.inTrialCommission || 0).toFixed(2)} €
                                </p>
                              </div>
                              <Clock size={18} className="text-amber-400" />
                            </div>
                            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
                              <div>
                                <p className="text-[10px] font-black uppercase text-emerald-300">{at.statCommissionPaid}</p>
                                <p className="text-xl font-black text-emerald-400 tabular-nums mt-0.5">
                                  {Number(detail.stats?.paidCommission || 0).toFixed(2)} €
                                </p>
                              </div>
                              <Euro size={18} className="text-emerald-400" />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start pt-2 border-t border-white/10">
                            <div className="md:col-span-3 space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                                {at.commissionRateLabel}
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  step={0.5}
                                  value={affCommissionRateInput}
                                  onChange={(e) => setAffCommissionRateInput(e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-black text-white outline-none focus:border-amber-500"
                                />
                              </div>
                              <button
                                type="button"
                                disabled={savingCommissionSettings}
                                onClick={async () => {
                                  setSavingCommissionSettings(true);
                                  setCommissionSaveMsg(null);
                                  try {
                                    const res = await fetch(`/api/master/affiliates/${encodeURIComponent(detail.id)}`, {
                                      method: 'PATCH',
                                      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                                      body: JSON.stringify({
                                        commissionRate: Number(affCommissionRateInput)
                                      })
                                    });
                                    const data = await res.json();
                                    if (res.ok && data?.success) {
                                      setCommissionSaveMsg(at.commissionSavedFeedback);
                                      if (data.affiliate) {
                                        setSelectedAffiliateDetail(prev => prev ? {
                                          ...prev,
                                          ...data.affiliate,
                                          referrals: data.referrals || prev.referrals,
                                          stats: data.stats || prev.stats
                                        } : null);
                                      }
                                      await loadAffiliates(true);
                                    }
                                  } finally {
                                    setSavingCommissionSettings(false);
                                  }
                                }}
                                className="w-full mt-1.5 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-[11px] uppercase tracking-wider cursor-pointer disabled:opacity-50"
                              >
                                {savingCommissionSettings ? at.loading : at.saveCommissionSettingsBtn}
                              </button>
                            </div>
                            <div className="md:col-span-9 p-3.5 rounded-xl bg-slate-900/80 border border-white/10 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    {at.payoutDetailsLabel}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300">
                                    {at.payoutSelfFilledMasterBadge}
                                  </span>
                                </div>
                                {detail.payoutDetails && (
                                  <button
                                    type="button"
                                    onClick={() => copyDetailValue(detail.payoutDetails || '', 'payout')}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black text-white cursor-pointer"
                                  >
                                    {affiliateDetailCopied === 'payout' ? <Check size={12} /> : <Copy size={12} />}
                                    <span>{affiliateDetailCopied === 'payout' ? at.copiedFeedback : at.copyCodeBtn}</span>
                                  </button>
                                )}
                              </div>
                              <p className={`text-xs font-mono break-all ${detail.payoutDetails ? 'font-bold text-white' : 'italic text-slate-400'}`}>
                                {detail.payoutDetails ? detail.payoutDetails : at.payoutNotSetLabel}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-400">
                                <span>{at.payoutMasterReadOnlyNote}</span>
                                {detail.payoutDetailsUpdatedAt && (
                                  <span className="font-semibold text-emerald-300 tabular-nums">
                                    {at.payoutLastUpdatedLabel}:{' '}
                                    {new Date(detail.payoutDetailsUpdatedAt).toLocaleString(locale, {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      second: '2-digit'
                                    })}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {commissionSaveMsg && (
                            <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                              <CheckCircle size={14} /> {commissionSaveMsg}
                            </p>
                          )}
                        </div>

                        {/* Code, Link & QR Code */}
                        <div className="bg-slate-950 border border-white/10 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                          <div className="md:col-span-8 space-y-3 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.04] border border-white/10">
                              <div>
                                <span className="text-[10px] font-black uppercase text-slate-400 block">{at.uniqueCodeLabel}</span>
                                <span className="text-lg font-mono font-black text-amber-400">{detail.code}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyDetailValue(detail.code, 'code')}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-black text-white cursor-pointer"
                              >
                                {affiliateDetailCopied === 'code' ? <Check size={13} /> : <Copy size={13} />}
                                <span>{affiliateDetailCopied === 'code' ? at.copiedFeedback : at.copyCodeBtn}</span>
                              </button>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.04] border border-white/10">
                              <div className="min-w-0 flex-1">
                                <span className="text-[10px] font-black uppercase text-slate-400 block">{at.referralLinkLabel}</span>
                                <p className="text-xs font-mono text-slate-300 truncate">{refUrl}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => copyDetailValue(refUrl, 'link')}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-black text-slate-950 cursor-pointer shrink-0"
                              >
                                {affiliateDetailCopied === 'link' ? <Check size={13} /> : <Copy size={13} />}
                                <span>{affiliateDetailCopied === 'link' ? at.copiedFeedback : at.copyLinkBtn}</span>
                              </button>
                            </div>
                          </div>
                          <div className="md:col-span-4 flex flex-col items-center justify-center gap-2">
                            {selectedAffiliateQr && (
                              <img
                                src={selectedAffiliateQr}
                                alt={`QR ${detail.code}`}
                                className="w-36 h-36 rounded-xl bg-white p-1.5"
                              />
                            )}
                            {selectedAffiliateQr && (
                              <button
                                type="button"
                                onClick={() => handleDownloadImage(selectedAffiliateQr, `QRCode-${detail.code}.png`)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-black uppercase cursor-pointer"
                              >
                                <Download size={13} /> {at.downloadQrBtn}
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Referrals Table */}
                        <div className="bg-slate-950 border border-white/10 rounded-2xl overflow-hidden">
                          <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h4 className="text-sm font-black uppercase text-white">{at.referralsSectionTitle} ({detail.referrals.length})</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5">{affReg.payoutNoticeTitle}</p>
                            </div>
                            {Number(detail.stats?.eligibleCommission || 0) > 0 && (
                              <button
                                type="button"
                                disabled={payingAllCommissions}
                                onClick={async () => {
                                  setPayingAllCommissions(true);
                                  try {
                                    const res = await fetch(`/api/master/affiliates/${encodeURIComponent(detail.id)}/pay-commission`, {
                                      method: 'POST',
                                      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                                      body: JSON.stringify({ payAll: true })
                                    });
                                    const data = await res.json();
                                    if (res.ok && data?.success && data.affiliate) {
                                      setSelectedAffiliateDetail(data.affiliate as AffiliateWithDashboard);
                                      await loadAffiliates(true);
                                    }
                                  } finally {
                                    setPayingAllCommissions(false);
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black uppercase cursor-pointer disabled:opacity-50"
                              >
                                <CreditCard size={14} />
                                <span>{payingAllCommissions ? at.loading : `${affReg.payEligibleBtn} (${Number(detail.stats?.eligibleCommission || 0).toFixed(2)} €)`}</span>
                              </button>
                            )}
                          </div>
                          {detail.referrals.length === 0 ? (
                            <p className="p-6 text-xs text-slate-400 text-center">{at.emptyReferralsTitle}</p>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs">
                                <thead>
                                  <tr className="bg-white/[0.03] border-b border-white/10 text-[10px] font-black uppercase text-slate-400">
                                    <th className="px-4 py-3">{at.colUser}</th>
                                    <th className="px-4 py-3">{at.colSignupDate}</th>
                                    <th className="px-4 py-3">{at.colPlan}</th>
                                    <th className="px-4 py-3">{at.colStatus}</th>
                                    <th className="px-4 py-3">{at.colValue}</th>
                                    <th className="px-4 py-3">{at.colCommission}</th>
                                    <th className="px-4 py-3">{at.colRenewal}</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                  {detail.referrals.map((r: AffiliateReferral) => {
                                    const commAmt = Number(r.commissionAmount || 0);
                                    const commStatus = r.commissionStatus || 'none';
                                    const isPayingThis = payingReferralId === r.id;
                                    const noteVal = commissionPayNoteMap[r.id] || '';
                                    const handlePayToggle = async (payIt: boolean) => {
                                      setPayingReferralId(r.id);
                                      try {
                                        const res = await fetch(`/api/master/affiliates/${encodeURIComponent(detail.id)}/pay-commission`, {
                                          method: 'POST',
                                          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                                          body: JSON.stringify({
                                            referralId: r.id,
                                            paid: payIt,
                                            commissionNote: payIt ? noteVal.trim() : undefined
                                          })
                                        });
                                        const data = await res.json();
                                        if (res.ok && data?.success && data.affiliate) {
                                          setSelectedAffiliateDetail(data.affiliate as AffiliateWithDashboard);
                                          setCommissionPayNoteMap(prev => {
                                            const copy = { ...prev };
                                            delete copy[r.id];
                                            return copy;
                                          });
                                          await loadAffiliates(true);
                                        }
                                      } finally {
                                        setPayingReferralId(null);
                                      }
                                    };
                                    return (
                                    <tr key={r.id} className="hover:bg-white/[0.03]">
                                      <td className="px-4 py-3">
                                        <p className="font-black text-white">{r.companyName}</p>
                                        <p className="text-[11px] text-slate-400">{r.companyEmail || r.companyId}</p>
                                      </td>
                                      <td className="px-4 py-3 text-slate-300 tabular-nums whitespace-nowrap">
                                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString(locale) : '—'}
                                      </td>
                                      <td className="px-4 py-3 font-bold text-slate-200 whitespace-nowrap">
                                        {getRefPlanLabel(r.plan)}
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap">
                                        <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-black uppercase ${getRefStatusStyle(r.subscriptionStatus)}`}>
                                          {getRefStatusLabel(r.subscriptionStatus)}
                                        </span>
                                      </td>
                                      <td className="px-4 py-3 font-black text-white tabular-nums whitespace-nowrap">
                                        {Number(r.lastPurchaseAmount || 0).toFixed(2)} €
                                      </td>
                                      <td className="px-4 py-3 whitespace-nowrap">
                                        {commStatus === 'paid' ? (
                                          <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                              <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tabular-nums">
                                                {at.commissionPaidBadge} • {commAmt.toFixed(2)} €
                                              </span>
                                              <button
                                                type="button"
                                                disabled={isPayingThis}
                                                onClick={() => handlePayToggle(false)}
                                                className="text-[10px] font-bold text-slate-400 hover:text-rose-300 underline cursor-pointer disabled:opacity-50"
                                              >
                                                {at.markUnpaidBtn}
                                              </button>
                                            </div>
                                            {(r.commissionPaidAt || r.commissionNote) && (
                                              <p className="text-[10px] text-slate-400">
                                                {r.commissionPaidAt ? `${at.paidOnLabel} ${new Date(r.commissionPaidAt).toLocaleDateString(locale)}` : ''}
                                                {r.commissionNote ? ` • ${r.commissionNote}` : ''}
                                              </p>
                                            )}
                                          </div>
                                        ) : r.commissionEligibility === 'forfeited' ? (
                                          <div className="space-y-0.5">
                                            <span className="px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[10px] font-black uppercase">
                                              {affReg.commissionForfeitedBadge} • 0.00 €
                                            </span>
                                            <p className="text-[10px] text-slate-500">{affReg.forfeitedHint}</p>
                                          </div>
                                        ) : commStatus === 'pending' ? (
                                          <div className="flex flex-col gap-1.5 min-w-[190px]">
                                            <div className="flex flex-col gap-0.5">
                                              <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tabular-nums inline-block w-fit ${
                                                r.commissionEligibility === 'in_trial'
                                                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                              }`}>
                                                {r.commissionEligibility === 'in_trial' ? affReg.commissionTrialHoldBadge : affReg.commissionEligibleBadge} • {commAmt.toFixed(2)} €
                                              </span>
                                              {r.commissionEligibility === 'in_trial' && r.commissionAvailableAt && (
                                                <span className="text-[10px] text-amber-300/80">
                                                  {affReg.availableAfterLabel} {new Date(r.commissionAvailableAt).toLocaleDateString(locale)}
                                                </span>
                                              )}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                              <input
                                                type="text"
                                                value={noteVal}
                                                onChange={(e) => setCommissionPayNoteMap(prev => ({ ...prev, [r.id]: e.target.value }))}
                                                placeholder={at.paymentNotePlaceholder}
                                                className="w-28 px-2 py-1 rounded-lg bg-slate-900 border border-white/15 text-[10px] text-white outline-none focus:border-emerald-400"
                                              />
                                              <button
                                                type="button"
                                                disabled={isPayingThis}
                                                onClick={() => handlePayToggle(true)}
                                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] uppercase cursor-pointer disabled:opacity-50"
                                              >
                                                {isPayingThis ? '...' : at.payCommissionBtn}
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <span className="text-[11px] text-slate-500">{at.commissionNoneBadge}</span>
                                        )}
                                      </td>
                                      <td className="px-4 py-3 text-slate-400 tabular-nums whitespace-nowrap">
                                        {r.subscriptionExpiresAt ? new Date(r.subscriptionExpiresAt).toLocaleDateString(locale) : '—'}
                                      </td>
                                    </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-4 bg-slate-950 border-t border-white/10 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const affId = detail.id;
                            setSelectedAffiliateDetail(null);
                            selectChat(`affiliate_${affId}`);
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase cursor-pointer"
                        >
                          <MessageSquare size={14} />
                          <span>{at.chatButton}</span>
                          {(unreadAffiliateChatById[detail.id] || 0) > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tabular-nums">
                              +{unreadAffiliateChatById[detail.id]}
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedAffiliateDetail(null)}
                          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase cursor-pointer"
                        >
                          {at.close}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Modal Exclusivo Master: Cadastrar Novo Afiliado (Pessoa Física ou Loja) */}
              {showCreateAffiliateModal && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 backdrop-blur-md">
                  <div className="bg-slate-900 w-full max-w-2xl rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                    <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-white/[0.03]">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                          {at.portalBadge}
                        </p>
                        <h3 className="text-xl font-black text-white mt-0.5">{at.masterCreateTitle}</h3>
                        <p className="text-xs text-slate-400 mt-1">{at.masterCreateSubtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCreateAffiliateModal(false)}
                        className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setCreateAffiliateError(null);
                        setIsCreatingAffiliate(true);
                        try {
                          const res = await fetch('/api/affiliates/register', {
                            method: 'POST',
                            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
                            body: JSON.stringify({
                              type: newAffType,
                              name: newAffName.trim(),
                              storeName: newAffType === 'store' ? (newAffStoreName.trim() || newAffName.trim()) : undefined,
                              email: newAffEmail.trim().toLowerCase(),
                              phone: newAffPhone.trim(),
                              document: newAffDocument.trim(),
                              password: newAffPassword,
                              locale: newAffLocale,
                              commissionRate: Number(newAffCommissionRate) || 20
                            })
                          });
                          const data = await res.json();
                          if (!res.ok || !data?.success) {
                            setCreateAffiliateError(data?.error || at.authErrorGeneric);
                            return;
                          }
                          setNewAffName('');
                          setNewAffStoreName('');
                          setNewAffEmail('');
                          setNewAffPhone('');
                          setNewAffDocument('');
                          setNewAffPassword('');
                          setNewAffCommissionRate('20');
                          setShowCreateAffiliateModal(false);
                          setCreateAffiliateSuccess(`${at.masterCreateSuccess} (${data.affiliate?.code || ''})`);
                          await loadAffiliates(true);
                          if (data.affiliate) {
                            setSelectedAffiliateDetail(data.affiliate as AffiliateWithDashboard);
                          }
                        } catch {
                          setCreateAffiliateError(at.authErrorGeneric);
                        } finally {
                          setIsCreatingAffiliate(false);
                        }
                      }}
                      className="p-6 overflow-y-auto space-y-5"
                    >
                      {createAffiliateError && (
                        <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center gap-2">
                          <AlertCircle size={16} className="shrink-0" />
                          <span>{createAffiliateError}</span>
                        </div>
                      )}

                      <div className="space-y-2">
                        <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                          {at.accountTypeLabel}
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setNewAffType('individual')}
                            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                              newAffType === 'individual'
                                ? 'bg-amber-500/15 border-amber-400 text-white'
                                : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              newAffType === 'individual' ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-slate-400'
                            }`}>
                              <User size={18} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-black">{at.typeIndividual}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{at.typeIndividualDesc}</p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setNewAffType('store')}
                            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                              newAffType === 'store'
                                ? 'bg-amber-500/15 border-amber-400 text-white'
                                : 'bg-slate-950/60 border-white/10 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              newAffType === 'store' ? 'bg-amber-500 text-slate-950' : 'bg-white/10 text-slate-400'
                            }`}>
                              <StoreIcon size={18} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-black">{at.typeStore}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{at.typeStoreDesc}</p>
                            </div>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {newAffType === 'store' && (
                          <div className="sm:col-span-2 space-y-1.5">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                              {at.storeNameLabel}
                            </label>
                            <input
                              type="text"
                              required
                              value={newAffStoreName}
                              onChange={(e) => setNewAffStoreName(e.target.value)}
                              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {newAffType === 'store' ? at.contactNameLabel : at.fullNameLabel}
                          </label>
                          <input
                            type="text"
                            required
                            value={newAffName}
                            onChange={(e) => setNewAffName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {at.phoneLabel}
                          </label>
                          <input
                            type="tel"
                            value={newAffPhone}
                            onChange={(e) => setNewAffPhone(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {newAffType === 'store' ? at.documentLabelStore : at.documentLabelIndividual}
                          </label>
                          <input
                            type="text"
                            value={newAffDocument}
                            onChange={(e) => setNewAffDocument(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {at.initialLocaleLabel}
                          </label>
                          <select
                            value={newAffLocale}
                            onChange={(e) => setNewAffLocale(e.target.value as Locale)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500 cursor-pointer"
                          >
                            {LOCALE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.flag} {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {at.emailLabel}
                          </label>
                          <input
                            type="email"
                            required
                            value={newAffEmail}
                            onChange={(e) => setNewAffEmail(e.target.value)}
                            placeholder="parceiro@exemplo.com"
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {at.passwordLabel}
                          </label>
                          <input
                            type="password"
                            required
                            minLength={4}
                            value={newAffPassword}
                            onChange={(e) => setNewAffPassword(e.target.value)}
                            placeholder="••••••"
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                            {at.commissionRateLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={newAffCommissionRate}
                            onChange={(e) => setNewAffCommissionRate(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-white/10 text-sm font-semibold text-white outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="space-y-1.5 flex flex-col justify-end">
                          <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-[11px] text-slate-300 leading-relaxed">
                            {at.payoutMasterReadOnlyNote}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-end gap-3 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => setShowCreateAffiliateModal(false)}
                          className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-xs uppercase cursor-pointer"
                        >
                          {at.cancel}
                        </button>
                        <button
                          type="submit"
                          disabled={isCreatingAffiliate}
                          className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase cursor-pointer disabled:opacity-60"
                        >
                          {isCreatingAffiliate ? at.loading : at.registerBtn}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
              <AffiliateRegulationModal
                open={showAffRegulationModal}
                onClose={() => setShowAffRegulationModal(false)}
                locale={locale}
              />
            </div>
          );
        })()}

        {/* TAB: Backup & Restauro Global da Base de Dados (Exclusivo Master) */}
        {activeTab === 'backup' && (
          <MasterBackupManager 
            locale={locale} 
            onDataRefreshed={() => {
              setCompanies(getStoredCompanies());
              setClientRequestsList(getStoredClientRequests());
              setJobOffers(getStoredJobOffers());
              setCandidatesList(getStoredCandidates());
            }}
          />
        )}

        {/* Modal de Verificação de Direito a Estorno Manual (3 Dias) */}
        {refundCheckCompany && (() => {
          const info = getClientRefundInfo(refundCheckCompany);
          const sourceLabel =
            info.source === 'stripe'
              ? mt.refundSourceStripe
              : info.source === 'affiliate_log'
                ? mt.refundSourceAffiliateLog
                : info.source === 'manual'
                  ? mt.refundSourceManual
                  : mt.refundSourceCalculated;

          return (
            <div className="fixed inset-0 z-[10002] flex items-center justify-center bg-slate-950/85 p-4 sm:p-6 backdrop-blur-md animate-in fade-in">
              <div className="bg-slate-900 w-full max-w-xl rounded-[2.2rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                <div className="p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-white/[0.03]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      info.status === 'eligible'
                        ? 'bg-emerald-500 text-slate-950'
                        : info.status === 'expired'
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-700 text-slate-200'
                    }`}>
                      {info.status === 'eligible' ? <ShieldCheck size={24} /> : info.status === 'expired' ? <Ban size={24} /> : <Clock size={24} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                        {mt.refundModalTitle}
                      </p>
                      <h3 className="text-lg sm:text-xl font-black text-white truncate">
                        {refundCheckCompany.name}
                      </h3>
                      <p className="text-xs text-slate-400 truncate">
                        {refundCheckCompany.email} • ID: {refundCheckCompany.id}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRefundCheckCompany(null)}
                    className="p-2 text-slate-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-4">
                  {/* Clear Verdict Card */}
                  <div className={`p-5 rounded-2xl border-2 space-y-1.5 ${
                    info.status === 'eligible'
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-100'
                      : info.status === 'expired'
                        ? 'bg-rose-500/15 border-rose-500/50 text-rose-100'
                        : 'bg-slate-800/70 border-white/10 text-slate-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      {info.status === 'eligible' ? (
                        <CheckCircle size={20} className="text-emerald-400 shrink-0" />
                      ) : info.status === 'expired' ? (
                        <XCircle size={20} className="text-rose-400 shrink-0" />
                      ) : (
                        <AlertCircle size={20} className="text-slate-400 shrink-0" />
                      )}
                      <h4 className={`text-sm sm:text-base font-black uppercase tracking-tight ${
                        info.status === 'eligible'
                          ? 'text-emerald-300'
                          : info.status === 'expired'
                            ? 'text-rose-300'
                            : 'text-slate-200'
                      }`}>
                        {info.status === 'eligible'
                          ? mt.refundVerdictEligibleTitle
                          : info.status === 'expired'
                            ? mt.refundVerdictExpiredTitle
                            : mt.refundVerdictFreeTitle}
                      </h4>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">
                      {info.status === 'eligible'
                        ? mt.refundVerdictEligibleDesc
                        : info.status === 'expired'
                          ? mt.refundVerdictExpiredDesc
                          : mt.refundVerdictFreeDesc}
                    </p>
                  </div>

                  {/* Exact Timestamps & Amounts */}
                  {info.status !== 'free' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                        <p className="text-[10px] font-black uppercase text-slate-400">{mt.refundPurchaseDateLabel}</p>
                        <p className="text-sm font-black text-white mt-1 tabular-nums">
                          {info.purchaseMs ? new Date(info.purchaseMs).toLocaleString(locale) : '—'}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                        <p className="text-[10px] font-black uppercase text-slate-400">{mt.refundDeadlineLabel}</p>
                        <p className={`text-sm font-black mt-1 tabular-nums ${
                          info.status === 'eligible' ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {info.deadlineMs ? new Date(info.deadlineMs).toLocaleString(locale) : '—'}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                        <p className="text-[10px] font-black uppercase text-slate-400">{mt.refundTimeStatusLabel}</p>
                        <p className={`text-sm font-black mt-1 ${
                          info.status === 'eligible' ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {info.timeText}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
                        <p className="text-[10px] font-black uppercase text-slate-400">{mt.refundAmountLabel}</p>
                        <p className="text-sm font-black text-amber-400 mt-1 tabular-nums">
                          {info.planLabel} {info.amount > 0 ? `• ${info.amount.toFixed(2)} €` : ''}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{mt.refundSourceLabel}: {sourceLabel}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-slate-950 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  {refundCheckCompany.plan !== PlanType.FREE && info.status === 'eligible' ? (
                    <button
                      type="button"
                      disabled={isRecordingManualRefund}
                      onClick={() => handleRecordManualRefund(refundCheckCompany)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
                    >
                      <CreditCard size={15} />
                      <span>{isRecordingManualRefund ? '...' : mt.refundRecordManualBtn}</span>
                    </button>
                  ) : (
                    <div />
                  )}
                  <button
                    type="button"
                    onClick={() => setRefundCheckCompany(null)}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase cursor-pointer"
                  >
                    {mt.closeBtn}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Modal for Master Feedback / Rejection reason */}
        {jobFeedbackModal && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm animate-in fade-in">
            <div className="bg-slate-900 w-full max-w-lg rounded-[2.5rem] border border-white/10 shadow-2xl p-8 space-y-6">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <h3 className="text-xl font-black italic text-amber-400 uppercase flex items-center gap-2">
                  <AlertCircle size={22} /> {jobFeedbackModal.title}
                </h3>
                <button
                  onClick={() => { setJobFeedbackModal(null); setJobFeedbackText(''); }}
                  className="p-2 text-slate-400 hover:text-white rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-300">
                  {mt.jobFeedbackLabel}
                </label>
                <textarea
                  rows={4}
                  value={jobFeedbackText}
                  onChange={e => setJobFeedbackText(e.target.value)}
                  placeholder={mt.jobFeedbackPlaceholder}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-xs font-medium text-white outline-none focus:border-amber-500 transition-all resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setJobFeedbackModal(null); setJobFeedbackText(''); }}
                  className="flex-1 py-3.5 bg-white/5 text-slate-300 rounded-xl font-black text-xs uppercase hover:bg-white/10"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={handleConfirmJobFeedback}
                  className="flex-1 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-black text-xs uppercase hover:bg-amber-400 shadow-lg shadow-amber-500/20"
                >
                  {mt.confirmNotifyBtn}
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Modal for Master Candidate Profile Preview */}
        {selectedCandidatePreview && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 p-4 sm:p-6 backdrop-blur-md animate-in fade-in">
            <div className="bg-slate-900 w-full max-w-xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              {/* Header */}
              <div className="bg-gradient-to-r from-amber-500/20 via-slate-900 to-emerald-500/20 p-6 border-b border-white/10 flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {selectedCandidatePreview.photo_url ? (
                    <img 
                      src={selectedCandidatePreview.photo_url} 
                      alt={selectedCandidatePreview.full_name || mt.candidateSingular} 
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-500/50 shadow-lg"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg">
                      {(selectedCandidatePreview.full_name || (selectedCandidatePreview as any).name || 'C').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                      {selectedCandidatePreview.full_name || (selectedCandidatePreview as any).name || mt.noName}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <User size={13} className="text-amber-400" /> ID: {selectedCandidatePreview.id || 'N/A'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCandidatePreview(null)}
                  className="p-2 text-slate-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-slate-200">
                {/* Contact information */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedCandidatePreview.email && (
                    <a 
                      href={`mailto:${selectedCandidatePreview.email}`}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950 border border-white/10 hover:border-amber-500/50 transition-all text-xs group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                        <Mail size={16} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 uppercase font-black block">{mt.candEmailLabel}</span>
                        <span className="font-medium text-white truncate block">{selectedCandidatePreview.email}</span>
                      </div>
                    </a>
                  )}

                  {selectedCandidatePreview.phone && (
                    <a 
                      href={`tel:${selectedCandidatePreview.phone}`}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950 border border-white/10 hover:border-emerald-500/50 transition-all text-xs group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
                        <Phone size={16} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] text-slate-400 uppercase font-black block">{mt.candPhoneLabel}</span>
                        <span className="font-medium text-white truncate block">{selectedCandidatePreview.phone}</span>
                      </div>
                    </a>
                  )}
                </div>

                {/* Candidate attributes & badges */}
                <div className="space-y-2 bg-slate-950/60 p-4 rounded-2xl border border-white/10">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block mb-2">
                    {mt.candQualTitle}
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {/* Residence permit */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/5">
                      <span className="text-slate-400 text-[11px]">{mt.candPermitLabel}</span>
                      {(selectedCandidatePreview.has_residence_permit ?? (selectedCandidatePreview as any).hasResidencePermit) ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          {mt.yesCheck}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400">
                          {mt.noNotIndicated}
                        </span>
                      )}
                    </div>

                    {/* Driver's license */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/5">
                      <span className="text-slate-400 text-[11px]">{mt.candLicenseLabel}</span>
                      {(selectedCandidatePreview.has_drivers_license ?? (selectedCandidatePreview as any).hasDriversLicense) ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                          {mt.yesCheck}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400">
                          {mt.noNotIndicated}
                        </span>
                      )}
                    </div>

                    {/* Construction experience */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/5">
                      <span className="text-slate-400 text-[11px]">{mt.candExpLabel}</span>
                      {(selectedCandidatePreview.has_construction_experience ?? (selectedCandidatePreview as any).hasConstructionExperience) ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {mt.yesCheck}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-400">
                          {mt.noNotIndicated}
                        </span>
                      )}
                    </div>

                    {/* Duration of experience */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/5">
                      <span className="text-slate-400 text-[11px]">{mt.candExpTimeLabel}</span>
                      <span className="font-mono text-amber-400 font-bold">
                        {selectedCandidatePreview.experience_duration || (selectedCandidatePreview as any).experienceDuration || mt.notSpecified} {selectedCandidatePreview.experience_duration ? mt.yearsUnit : ''}
                      </span>
                    </div>

                    {/* Document Type */}
                    {(selectedCandidatePreview.document_type || (selectedCandidatePreview as any).documentType) && (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/5 sm:col-span-2">
                        <span className="text-slate-400 text-[11px]">{mt.candDocTypeLabel}</span>
                        <span className="font-semibold text-white">
                          {selectedCandidatePreview.document_type || (selectedCandidatePreview as any).documentType}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Cover letter / notes */}
                {(selectedCandidatePreview.cover_letter || (selectedCandidatePreview as any).coverLetter || (selectedCandidatePreview as any).notes) && (
                  <div className="space-y-1.5 bg-slate-950/60 p-4 rounded-2xl border border-white/10">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <FileText size={13} /> {mt.candCoverLetterLabel}
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed italic whitespace-pre-wrap bg-slate-900 p-3 rounded-xl border border-white/5">
                      "{selectedCandidatePreview.cover_letter || (selectedCandidatePreview as any).coverLetter || (selectedCandidatePreview as any).notes}"
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-950 border-t border-white/10 flex justify-end">
                <button
                  onClick={() => setSelectedCandidatePreview(null)}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg"
                >
                  {mt.closeSheetBtn}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MasterPanel;