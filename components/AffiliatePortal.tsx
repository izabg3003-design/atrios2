import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Building2,
  User,
  QrCode,
  Copy,
  Check,
  Download,
  Bell,
  BellOff,
  LogOut,
  RefreshCw,
  Users,
  Crown,
  Sparkles,
  Search,
  Globe,
  Store as StoreIcon,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Ban,
  Mail,
  Phone,
  FileText,
  Lock,
  Euro,
  Percent,
  CreditCard,
  MessageSquare,
  Send,
  X,
  Headphones,
  Loader2,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { Affiliate, AffiliateReferral, AffiliateStats, AffiliateSubscriptionStatus, AffiliateType, SupportMessage } from '../types';
import { Locale } from '../translations';
import { LOCALE_OPTIONS } from './landingExtendedTranslations';
import { getAffiliateStrings } from './affiliateTranslations';
import { getAffiliateRegulationStrings } from './affiliateRegulationTranslations';
import { AffiliateRegulationModal } from './AffiliateRegulationModal';
import { generateQrCodeForUrl, getAppPublicOrigin } from '../services/qrcode';
import { translateChatMessageCached, getCachedChatTranslation, normalizeChatLang } from '../services/gemini';
import {
  registerPushSubscription,
  getDevicePushStatus,
  syncPushLocale,
  persistSwDeviceLocale,
  DevicePushStatus,
  triggerPushNotificationSubmit
} from '../services/pushService';
import { getSystemStrings } from '../services/systemMessagesI18n';
import { safeGetItem, safeSetItem } from '../services/storage';
import { setAuthSession } from '../services/authSession';

export const AFFILIATE_SESSION_STORAGE_KEY = 'atrios_affiliate_session';

export interface StoredAffiliateSession {
  token: string;
  affiliate: Affiliate;
}

export function getStoredAffiliateSession(): StoredAffiliateSession | null {
  try {
    const raw = safeGetItem(AFFILIATE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.affiliate && parsed.affiliate.id) {
      return parsed;
    }
  } catch {}
  return null;
}

export function saveAffiliateSession(session: StoredAffiliateSession | null) {
  try {
    if (!session) {
      localStorage.removeItem(AFFILIATE_SESSION_STORAGE_KEY);
    } else {
      safeSetItem(AFFILIATE_SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {}
}

interface AffiliatePortalProps {
  locale: Locale;
  onLocaleChange: (nextLocale: Locale) => void;
  onBackToHome: () => void;
}

export const AffiliatePortal: React.FC<AffiliatePortalProps> = ({
  locale,
  onLocaleChange,
  onBackToHome
}) => {
  const at = useMemo(() => getAffiliateStrings(locale), [locale]);
  const reg = useMemo(() => getAffiliateRegulationStrings(locale), [locale]);
  const sys = useMemo(() => getSystemStrings(locale), [locale]);

  const initialSession = useMemo(() => getStoredAffiliateSession(), []);
  const [token, setToken] = useState<string | null>(initialSession?.token || null);
  const [affiliate, setAffiliate] = useState<Affiliate | null>(initialSession?.affiliate || null);
  const [referrals, setReferrals] = useState<AffiliateReferral[]>([]);
  const [stats, setStats] = useState<AffiliateStats>({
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
  });

  // Auth form state (login only - affiliate accounts are created by Master)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dashboard UI state
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [publicOrigin, setPublicOrigin] = useState<string>(
    typeof window !== 'undefined' ? window.location.origin : 'https://atrios.app'
  );
  const [copiedTarget, setCopiedTarget] = useState<'code' | 'link' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AffiliateSubscriptionStatus>('all');
  const [pushStatus, setPushStatus] = useState<DevicePushStatus | null>(null);
  const [isActivatingPush, setIsActivatingPush] = useState(false);

  // Affiliate Support Chat & Regulation State
  const [showChat, setShowChat] = useState(false);
  const [showRegulationModal, setShowRegulationModal] = useState(false);
  const [chatMessages, setChatMessages] = useState<SupportMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatTranslations, setChatTranslations] = useState<Record<string, string>>({});
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Self-managed Payout Details state + confirmation balloon
  const [payoutInput, setPayoutInput] = useState<string>(initialSession?.affiliate?.payoutDetails || '');
  const [showPayoutConfirmModal, setShowPayoutConfirmModal] = useState(false);
  const [isSavingPayout, setIsSavingPayout] = useState(false);
  const [payoutError, setPayoutError] = useState<string | null>(null);
  const [payoutSuccessMsg, setPayoutSuccessMsg] = useState<string | null>(null);

  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;

  const referralUrl = useMemo(() => {
    if (!affiliate?.code) return '';
    return `${publicOrigin}/?ref=${encodeURIComponent(affiliate.code)}`;
  }, [affiliate?.code, publicOrigin]);

  useEffect(() => {
    getAppPublicOrigin()
      .then((origin) => {
        if (origin) setPublicOrigin(origin);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!referralUrl) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    generateQrCodeForUrl(referralUrl)
      .then((url) => {
        if (!cancelled && url) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [referralUrl]);

  const refreshPushState = async () => {
    try {
      const st = await getDevicePushStatus();
      setPushStatus(st);
    } catch {}
  };

  useEffect(() => {
    void refreshPushState();
  }, [affiliate?.id]);

  useEffect(() => {
    setPayoutInput(affiliate?.payoutDetails || '');
  }, [affiliate?.id, affiliate?.payoutDetails]);

  const handleRequestSavePayout = (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutError(null);
    setPayoutSuccessMsg(null);
    if (payoutInput.trim().length < 4) {
      setPayoutError(at.payoutEmptyError);
      return;
    }
    setShowPayoutConfirmModal(true);
  };

  const handleConfirmSavePayout = async () => {
    if (!token || !affiliate) return;
    setIsSavingPayout(true);
    setPayoutError(null);
    try {
      const res = await fetch('/api/affiliates/payout-details', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          payoutDetails: payoutInput.trim(),
          confirmedLiability: true
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !data.affiliate) {
        setPayoutError(data?.error || at.authErrorGeneric);
        setShowPayoutConfirmModal(false);
        return;
      }
      setAffiliate(data.affiliate);
      saveAffiliateSession({ token, affiliate: data.affiliate });
      setPayoutSuccessMsg(at.payoutSavedSuccess);
      setShowPayoutConfirmModal(false);
    } catch {
      setPayoutError(at.authErrorGeneric);
      setShowPayoutConfirmModal(false);
    } finally {
      setIsSavingPayout(false);
    }
  };

  const registerAffiliatePush = async (aff: Affiliate, targetLoc: Locale, explicit = false) => {
    const pushCompanyId = `affiliate_${aff.id}`;
    const displayName = aff.type === 'store' ? aff.storeName || aff.name : aff.name;
    try {
      localStorage.setItem(
        'atrios_last_affiliate_identity',
        JSON.stringify({
          id: pushCompanyId,
          affiliateId: aff.id,
          email: aff.email,
          phone: aff.phone || '',
          name: displayName,
          role: 'affiliate',
          locale: targetLoc
        })
      );
    } catch {}

    await persistSwDeviceLocale(targetLoc, { force: explicit });
    const res = await registerPushSubscription({
      companyId: pushCompanyId,
      plan: 'affiliate',
      role: 'affiliate',
      email: aff.email,
      phone: aff.phone || '',
      name: displayName,
      companyName: aff.storeName || aff.name,
      locale: targetLoc,
      explicitLocaleChange: explicit
    });
    await refreshPushState();
    return res;
  };

  const loadDashboard = async (activeToken: string, activeAffiliateId?: string, silent = false) => {
    if (!activeToken) return;
    if (!silent) setIsLoadingDashboard(true);
    try {
      const qs = activeAffiliateId ? `?affiliateId=${encodeURIComponent(activeAffiliateId)}` : '';
      const res = await fetch(`/api/affiliates/dashboard${qs}`, {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store'
      });
      if (res.status === 401) {
        saveAffiliateSession(null);
        setToken(null);
        setAffiliate(null);
        return;
      }
      const data = await res.json();
      if (data?.success && data.affiliate) {
        setAffiliate(data.affiliate);
        setReferrals(Array.isArray(data.referrals) ? data.referrals : []);
        if (data.stats) setStats(data.stats);
        saveAffiliateSession({ token: activeToken, affiliate: data.affiliate });
      }
    } catch (err) {
      console.warn('[AffiliatePortal] Dashboard load warning:', err);
    } finally {
      if (!silent) setIsLoadingDashboard(false);
    }
  };

  const loadChatMessages = async (activeToken: string) => {
    if (!activeToken) return;
    try {
      const res = await fetch('/api/affiliates/chat', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.messages)) {
          setChatMessages(data.messages);
        }
      }
    } catch {}
  };

  const markChatRead = async (activeToken: string) => {
    if (!activeToken) return;
    try {
      await fetch('/api/affiliates/chat/read', {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      setChatMessages((prev) =>
        prev.map((m) => (m.senderRole === 'master' ? { ...m, read: true } : m))
      );
    } catch {}
  };

  useEffect(() => {
    if (token && affiliate?.id) {
      setAuthSession({
        token,
        role: 'affiliate',
        companyId: `affiliate_${affiliate.id}`,
        email: affiliate.email
      });
      void loadDashboard(token, affiliate.id);
      void loadChatMessages(token);

      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        void registerAffiliatePush(affiliate, localeRef.current, false);
      }

      const pollTimer = setInterval(() => {
        void loadDashboard(token, affiliate.id, true);
      }, 15000);
      return () => clearInterval(pollTimer);
    }
  }, [token, affiliate?.id]);

  useEffect(() => {
    if (!token || !affiliate?.id) return;
    const chatPollMs = showChat ? 4000 : 12000;
    const timer = setInterval(() => {
      void loadChatMessages(token);
    }, chatPollMs);
    return () => clearInterval(timer);
  }, [token, affiliate?.id, showChat]);

  useEffect(() => {
    if (showChat && token) {
      void markChatRead(token);
      setTimeout(() => {
        chatScrollRef.current?.scrollTo({
          top: chatScrollRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 80);
    }
  }, [showChat, chatMessages.length, token]);

  useEffect(() => {
    let cancelled = false;
    const targetLang = normalizeChatLang(locale);
    const masterMsgs = chatMessages.filter((m) => m.senderRole === 'master' && m.content?.trim());
    if (masterMsgs.length === 0) return;

    const immediate: Record<string, string> = {};
    const pending: SupportMessage[] = [];

    masterMsgs.forEach((m) => {
      const cacheKey = `${m.id}::${targetLang}`;
      if (
        affiliate?.locale &&
        normalizeChatLang(affiliate.locale) === targetLang &&
        m.translatedContent &&
        m.translatedContent !== m.content
      ) {
        immediate[cacheKey] = m.translatedContent;
        return;
      }
      const cached = getCachedChatTranslation(m.id, locale, m.content);
      if (cached) {
        immediate[cacheKey] = cached;
      } else {
        pending.push(m);
      }
    });

    if (Object.keys(immediate).length > 0) {
      setChatTranslations((prev) => ({ ...prev, ...immediate }));
    }

    if (pending.length > 0) {
      Promise.all(
        pending.map(async (m) => {
          const cacheKey = `${m.id}::${targetLang}`;
          const tr = await translateChatMessageCached(m.id, m.content, locale, 'auto');
          return { cacheKey, tr };
        })
      )
        .then((results) => {
          if (cancelled) return;
          const updates: Record<string, string> = {};
          results.forEach(({ cacheKey, tr }) => {
            if (tr) updates[cacheKey] = tr;
          });
          if (Object.keys(updates).length > 0) {
            setChatTranslations((prev) => ({ ...prev, ...updates }));
          }
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [chatMessages, locale, affiliate?.locale]);

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!token || !trimmed || isSendingChat) return;

    setChatInput('');
    setIsSendingChat(true);
    try {
      const res = await fetch('/api/affiliates/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ content: trimmed, locale })
      });
      const data = await res.json();
      if (res.ok && data?.success && data.message) {
        setChatMessages((prev) =>
          prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
        );
        setTimeout(() => {
          chatScrollRef.current?.scrollTo({
            top: chatScrollRef.current.scrollHeight,
            behavior: 'smooth'
          });
        }, 60);
      } else {
        setChatInput(trimmed);
      }
    } catch {
      setChatInput(trimmed);
    } finally {
      setIsSendingChat(false);
    }
  };

  const unreadChatCount = useMemo(
    () => chatMessages.filter((m) => m.senderRole === 'master' && !m.read).length,
    [chatMessages]
  );

  const handleLocaleSwitch = async (nextLocale: Locale) => {
    onLocaleChange(nextLocale);
    await persistSwDeviceLocale(nextLocale, { force: true });
    if (affiliate?.id && token) {
      fetch('/api/affiliates/locale', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ locale: nextLocale, affiliateId: affiliate.id })
      }).catch(() => {});

      const pushCompanyId = `affiliate_${affiliate.id}`;
      let cachedFcm = '';
      try {
        cachedFcm = localStorage.getItem('atrios_fcm_token') || '';
      } catch {}
      void syncPushLocale(nextLocale, {
        fcmToken: cachedFcm || undefined,
        companyId: pushCompanyId,
        role: 'affiliate',
        email: affiliate.email,
        phone: affiliate.phone || '',
        explicitLocaleChange: true
      });
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        void registerAffiliatePush(affiliate, nextLocale, true);
      }
    }
  };

  const handleActivatePush = async () => {
    if (!affiliate) return;
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setAuthError(sys.browserNoPushSupport);
      return;
    }
    setIsActivatingPush(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        const res = await registerAffiliatePush(affiliate, locale, true);
        if (res.webSuccess || res.fcmSuccess) {
          try {
            localStorage.setItem('atrios_push_prompt_permitted', 'true');
          } catch {}
          triggerPushNotificationSubmit(sys.pushActiveTitle, sys.pushActiveBody, {
            alreadyLocalized: true,
            targetLocale: locale
          });
        }
      }
      await refreshPushState();
    } finally {
      setIsActivatingPush(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/affiliates/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
          locale
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setAuthError(data?.error || at.authErrorGeneric);
        return;
      }
      saveAffiliateSession({ token: data.token, affiliate: data.affiliate });
      setToken(data.token);
      setAffiliate(data.affiliate);
      setReferrals(Array.isArray(data.referrals) ? data.referrals : []);
      if (data.stats) setStats(data.stats);
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        void registerAffiliatePush(data.affiliate, locale, true);
      }
    } catch {
      setAuthError(at.authErrorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    saveAffiliateSession(null);
    setToken(null);
    setAffiliate(null);
    setReferrals([]);
    setPassword('');
  };

  const handleCopy = async (text: string, target: 'code' | 'link') => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2200);
    } catch {}
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !affiliate) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `QRCode-${affiliate.code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredReferrals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return referrals.filter((r) => {
      const matchesStatus = statusFilter === 'all' || r.subscriptionStatus === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        (r.companyName || '').toLowerCase().includes(q) ||
        (r.companyEmail || '').toLowerCase().includes(q) ||
        (r.companyId || '').toLowerCase().includes(q)
      );
    });
  }, [referrals, searchQuery, statusFilter]);

  const getPlanLabel = (plan: string) => {
    const p = String(plan || '').toLowerCase();
    if (p.includes('annual') || p.includes('anual')) return at.planAnnual;
    if (p.includes('month') || p.includes('mensal') || p.includes('premium')) return at.planMonthly;
    return at.planFree;
  };

  const getStatusMeta = (status: AffiliateSubscriptionStatus) => {
    switch (status) {
      case 'active':
        return {
          label: at.statusActive,
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          Icon: CheckCircle2
        };
      case 'cancelled':
        return {
          label: at.statusCancelled,
          cls: 'bg-rose-50 text-rose-700 border-rose-200',
          Icon: XCircle
        };
      case 'expired':
        return {
          label: at.statusExpired,
          cls: 'bg-amber-50 text-amber-800 border-amber-200',
          Icon: Clock
        };
      case 'blocked':
        return {
          label: at.statusBlocked,
          cls: 'bg-slate-200 text-slate-700 border-slate-300',
          Icon: Ban
        };
      default:
        return {
          label: at.statusFree,
          cls: 'bg-slate-100 text-slate-700 border-slate-200',
          Icon: User
        };
    }
  };

  const isPushReady = pushStatus?.permission === 'granted' && pushStatus?.hasWebSubscription;

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">{at.backToHome}</span>
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#ff5722] truncate">
                {at.portalBadge}
              </p>
              <h1 className="text-sm sm:text-base font-black text-slate-950 truncate tracking-tight">
                {at.portalTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <Globe size={14} className="text-slate-500 shrink-0" />
              <select
                value={locale}
                onChange={(e) => handleLocaleSwitch(e.target.value as Locale)}
                aria-label="Language"
                className="bg-transparent text-xs font-black text-slate-800 outline-none cursor-pointer"
              >
                {LOCALE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.flag} {opt.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowRegulationModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-black transition-colors cursor-pointer"
            >
              <FileText size={14} className="text-amber-700" />
              <span className="hidden sm:inline">{reg.regulationBtn}</span>
            </button>

            {affiliate && (
              <>
                <button
                  type="button"
                  onClick={() => setShowChat(true)}
                  className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b1329] hover:bg-[#15203f] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <MessageSquare size={14} className="text-amber-400" />
                  <span className="hidden sm:inline">{at.chatButton}</span>
                  {unreadChatCount > 0 && (
                    <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff5722] text-white text-[10px] font-black tabular-nums">
                      +{unreadChatCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <LogOut size={14} />
                  <span className="hidden sm:inline">{at.logout}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {!affiliate ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-950">
                {at.portalTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
                {at.portalSubtitle}
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center gap-2">
                <Lock size={15} className="text-[#ff5722]" />
                <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950">
                  {at.tabLogin}
                </span>
              </div>

              <form onSubmit={handleAuthSubmit} className="p-6 sm:p-8 space-y-5">
                <div>
                  <h3 className="text-lg font-black text-slate-950">
                    {at.loginTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    {at.loginSubtitle}
                  </p>
                </div>

                {authError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                    <XCircle size={16} className="shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                      {at.emailLabel}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
                      placeholder="parceiro@exemplo.com"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                      {at.passwordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
                      placeholder="••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#0b1329] hover:bg-[#15203f] text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-sm transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? at.loading : at.loginBtn}
                </button>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs leading-relaxed">
                  {at.masterOnlyRegisterNotice}
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 text-xs leading-relaxed text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span>
                    {reg.loginAcceptancePrefix}{' '}
                    <button
                      type="button"
                      onClick={() => setShowRegulationModal(true)}
                      className="font-black underline text-amber-900 hover:text-amber-700 cursor-pointer"
                    >
                      {reg.loginAcceptanceLink}
                    </button>
                    .
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRegulationModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] uppercase tracking-wider shrink-0 cursor-pointer self-start sm:self-auto"
                  >
                    <FileText size={13} />
                    <span>{reg.regulationBtn}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Affiliate Identity Header */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#0b1329] text-amber-400 flex items-center justify-center shrink-0">
                  {affiliate.type === 'store' ? <StoreIcon size={22} /> : <User size={22} />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md bg-orange-50 text-[#ff5722] border border-orange-200 text-[10px] font-black uppercase tracking-wider">
                      {affiliate.type === 'store' ? at.typeStore : at.typeIndividual}
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">{affiliate.code}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-950 truncate mt-0.5">
                    {affiliate.type === 'store' ? (affiliate.storeName || affiliate.name) : affiliate.name}
                  </h2>
                  <p className="text-xs text-slate-500 truncate">{affiliate.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowChat(true)}
                  className="relative inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1329] hover:bg-[#15203f] text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                >
                  <Headphones size={14} className="text-amber-400" />
                  <span>{at.chatAskQuestion}</span>
                  {unreadChatCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff5722] text-white text-[10px] font-black tabular-nums">
                      +{unreadChatCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => token && loadDashboard(token, affiliate.id)}
                  disabled={isLoadingDashboard}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                >
                  <RefreshCw size={14} className={isLoadingDashboard ? 'animate-spin' : ''} />
                  <span>{at.refresh}</span>
                </button>
              </div>
            </div>

            {/* Push Notification Activation Card */}
            <div className={`rounded-3xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              isPushReady
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-amber-50/80 border-amber-200'
            }`}>
              <div className="flex items-start gap-3.5 min-w-0">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  isPushReady ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950'
                }`}>
                  {isPushReady ? <Bell size={20} /> : <BellOff size={20} />}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-black text-slate-950">
                    {isPushReady ? at.pushActiveTitle : at.pushInactiveTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    {isPushReady ? at.pushActiveDesc : at.pushInactiveDesc}
                  </p>
                  <p className="text-[11px] font-bold text-slate-500 mt-1">
                    {at.pushTestHint}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleActivatePush}
                disabled={isActivatingPush}
                className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                  isPushReady
                    ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-[#0b1329] text-white hover:bg-[#15203f]'
                }`}
              >
                {at.activatePushBtn}
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider">{at.statTotalSignups}</span>
                  <Users size={16} className="text-slate-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-950 tabular-nums">{stats.totalSignups}</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider">{at.statFreeSignups}</span>
                  <Sparkles size={16} className="text-slate-400" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-700 tabular-nums">{stats.freeSignups}</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider">{at.statMonthlySales}</span>
                  <TrendingUp size={16} className="text-blue-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-blue-600 tabular-nums">{stats.monthlySales}</p>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider">{at.statAnnualSales}</span>
                  <Crown size={16} className="text-amber-500" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-amber-600 tabular-nums">{stats.annualSales}</p>
              </div>

              <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-[11px] font-black uppercase tracking-wider">{at.statActivePaid}</span>
                  <CheckCircle2 size={16} className="text-emerald-600" />
                </div>
                <p className="text-2xl sm:text-3xl font-black text-emerald-600 tabular-nums">{stats.activeSubscriptions}</p>
              </div>
            </div>

            {/* Commission KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                    {at.commissionRateLabel}
                  </span>
                  <p className="text-2xl font-black text-slate-950 tabular-nums mt-1">
                    {Number(affiliate.commissionRate ?? 20)}%
                  </p>
                  {affiliate.payoutDetails && (
                    <p className="text-[11px] text-slate-500 truncate mt-1 max-w-[220px]" title={affiliate.payoutDetails}>
                      {affiliate.payoutDetails}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Percent size={18} />
                </div>
              </div>

              <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-800 block">
                    {at.statCommissionPending}
                  </span>
                  <p className="text-2xl font-black text-amber-700 tabular-nums mt-1">
                    {Number(stats.pendingCommission || 0).toFixed(2)} €
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
                  <Clock size={18} />
                </div>
              </div>

              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 block">
                    {at.statCommissionPaid}
                  </span>
                  <p className="text-2xl font-black text-emerald-700 tabular-nums mt-1">
                    {Number(stats.paidCommission || 0).toFixed(2)} €
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0">
                  <CreditCard size={18} />
                </div>
              </div>
            </div>

            {/* Self-Managed Payout Details (IBAN / MBWay / PIX) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#0b1329] text-amber-400 flex items-center justify-center shrink-0">
                    <CreditCard size={19} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black text-slate-950">
                      {at.payoutSelfManagedTitle}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {at.payoutSelfManagedDesc}
                    </p>
                  </div>
                </div>
                {affiliate.payoutDetailsUpdatedAt && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 shrink-0 tabular-nums">
                    <Clock size={13} className="text-slate-500 shrink-0" />
                    <span>
                      {at.payoutLastUpdatedLabel}:{' '}
                      {new Date(affiliate.payoutDetailsUpdatedAt).toLocaleString(locale, {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </span>
                  </div>
                )}
              </div>

              <form onSubmit={handleRequestSavePayout} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  maxLength={300}
                  value={payoutInput}
                  onChange={(e) => {
                    setPayoutInput(e.target.value);
                    if (payoutError) setPayoutError(null);
                    if (payoutSuccessMsg) setPayoutSuccessMsg(null);
                  }}
                  placeholder={at.payoutDetailsPlaceholder}
                  className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-slate-950 text-sm font-semibold text-slate-900 outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0b1329] hover:bg-[#15203f] text-white text-xs font-black uppercase tracking-wider cursor-pointer shrink-0 transition-colors"
                >
                  <Check size={15} className="text-amber-400" />
                  <span>{at.payoutSaveBtn}</span>
                </button>
              </form>

              {payoutError && (
                <p className="text-xs font-bold text-rose-600 flex items-center gap-1.5">
                  <AlertTriangle size={14} className="shrink-0" /> {payoutError}
                </p>
              )}
              {payoutSuccessMsg && (
                <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="shrink-0" /> {payoutSuccessMsg}
                </p>
              )}
            </div>

            {/* Experimental Period & Anti-Fraud Rule Banner */}
            <div className="bg-white rounded-3xl border border-amber-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-xs sm:text-sm font-black text-slate-950 uppercase tracking-tight">
                    {reg.payoutNoticeTitle}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {reg.payoutNoticeDesc}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 tabular-nums">
                      {reg.inTrialStatLabel}: {Number(stats.inTrialCommission || 0).toFixed(2)} €
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
                      {reg.eligibleStatLabel}: {Number(stats.eligibleCommission || 0).toFixed(2)} €
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRegulationModal(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1329] hover:bg-[#15203f] text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer transition-colors"
              >
                <FileText size={14} className="text-amber-400" />
                <span>{reg.viewFullRegulation}</span>
              </button>
            </div>

            {/* Code & QR Code Center */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-5 min-w-0">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-950">{at.referralCenterTitle}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{at.referralCenterDesc}</p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                        {at.uniqueCodeLabel}
                      </span>
                      <span className="text-xl sm:text-2xl font-black font-mono tracking-wider text-slate-950">
                        {affiliate.code}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(affiliate.code, 'code')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-black uppercase tracking-wider text-slate-900 cursor-pointer shrink-0"
                    >
                      {copiedTarget === 'code' ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                      <span>{copiedTarget === 'code' ? at.copiedFeedback : at.copyCodeBtn}</span>
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 block">
                        {at.referralLinkLabel}
                      </span>
                      <p className="text-xs sm:text-sm font-mono text-slate-700 truncate mt-0.5">
                        {referralUrl}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(referralUrl, 'link')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff5722] hover:bg-[#e64a19] text-white text-xs font-black uppercase tracking-wider cursor-pointer shrink-0"
                    >
                      {copiedTarget === 'link' ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedTarget === 'link' ? at.copiedFeedback : at.copyLinkBtn}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR ${affiliate.code}`}
                    className="w-44 h-44 sm:w-48 sm:h-48 rounded-xl bg-white p-2 border border-slate-200"
                  />
                ) : (
                  <div className="w-44 h-44 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <QrCode size={48} />
                  </div>
                )}
                <p className="text-xs font-bold text-slate-600 max-w-xs">{at.qrCaption}</p>
                {qrDataUrl && (
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1329] hover:bg-[#15203f] text-white text-xs font-black uppercase tracking-wider cursor-pointer"
                  >
                    <Download size={14} />
                    <span>{at.downloadQrBtn}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Referrals List */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-black text-slate-950">{at.referralsSectionTitle}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{at.referralsSectionDesc}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={at.searchPlaceholder}
                      className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {([
                      ['all', at.filterAll],
                      ['active', at.filterActive],
                      ['free', at.filterFree],
                      ['cancelled', at.filterCancelled],
                      ['expired', at.filterExpired],
                      ['blocked', at.filterBlocked]
                    ] as Array<['all' | AffiliateSubscriptionStatus, string]>).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setStatusFilter(val)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          statusFilter === val
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredReferrals.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Users size={34} className="mx-auto text-slate-300" />
                  <h4 className="text-base font-black text-slate-900">{at.emptyReferralsTitle}</h4>
                  <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">{at.emptyReferralsDesc}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-3.5">{at.colUser}</th>
                        <th className="px-5 py-3.5">{at.colSignupDate}</th>
                        <th className="px-5 py-3.5">{at.colPlan}</th>
                        <th className="px-5 py-3.5">{at.colStatus}</th>
                        <th className="px-5 py-3.5">{at.colValue}</th>
                        <th className="px-5 py-3.5">{at.colCommission}</th>
                        <th className="px-5 py-3.5">{at.colRenewal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {filteredReferrals.map((ref) => {
                        const stMeta = getStatusMeta(ref.subscriptionStatus);
                        const StatusIcon = stMeta.Icon;
                        const amountVal = Number(ref.lastPurchaseAmount || 0);
                        const commVal = Number(ref.commissionAmount || 0);
                        const commStatus = ref.commissionStatus || 'none';
                        return (
                          <tr key={ref.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-5 py-4">
                              <p className="font-black text-slate-950">{ref.companyName}</p>
                              <p className="text-xs text-slate-500">{ref.companyEmail || ref.companyId}</p>
                              <p className="text-[10px] font-mono text-slate-400 mt-0.5">ID: {ref.companyId}</p>
                            </td>
                            <td className="px-5 py-4 font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                              {ref.createdAt ? new Date(ref.createdAt).toLocaleDateString(locale) : '—'}
                            </td>
                            <td className="px-5 py-4 font-bold text-slate-800 whitespace-nowrap">
                              {getPlanLabel(ref.plan)}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${stMeta.cls}`}>
                                <StatusIcon size={13} />
                                {stMeta.label}
                              </span>
                            </td>
                            <td className="px-5 py-4 font-black text-slate-900 tabular-nums whitespace-nowrap">
                              {amountVal > 0 ? `${amountVal.toFixed(2)} €` : '0.00 €'}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              {commStatus === 'paid' ? (
                                <div className="space-y-0.5">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black tabular-nums">
                                    <Euro size={12} />
                                    {commVal.toFixed(2)} € • {at.commissionPaidBadge}
                                  </span>
                                  {(ref.commissionPaidAt || ref.commissionNote) && (
                                    <p className="text-[11px] text-slate-500">
                                      {ref.commissionPaidAt ? `${at.paidOnLabel} ${new Date(ref.commissionPaidAt).toLocaleDateString(locale)}` : ''}
                                      {ref.commissionNote ? ` • ${ref.commissionNote}` : ''}
                                    </p>
                                  )}
                                </div>
                              ) : ref.commissionEligibility === 'forfeited' ? (
                                <div className="space-y-0.5">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                                    <XCircle size={12} />
                                    0.00 € • {reg.commissionForfeitedBadge}
                                  </span>
                                  <p className="text-[10px] text-slate-400">{reg.forfeitedHint}</p>
                                </div>
                              ) : commStatus === 'pending' && ref.commissionEligibility === 'in_trial' ? (
                                <div className="space-y-0.5">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black tabular-nums">
                                    <Clock size={12} />
                                    {commVal.toFixed(2)} € • {reg.commissionTrialHoldBadge}
                                  </span>
                                  {ref.commissionAvailableAt && (
                                    <p className="text-[11px] text-amber-700 font-semibold">
                                      {reg.availableAfterLabel} {new Date(ref.commissionAvailableAt).toLocaleDateString(locale)}
                                    </p>
                                  )}
                                </div>
                              ) : commStatus === 'pending' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black tabular-nums">
                                  <CheckCircle2 size={12} />
                                  {commVal.toFixed(2)} € • {reg.commissionEligibleBadge}
                                </span>
                              ) : (
                                <span className="text-xs font-semibold text-slate-400">{at.commissionNoneBadge}</span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-xs font-semibold text-slate-500 tabular-nums whitespace-nowrap">
                              {ref.subscriptionExpiresAt
                                ? new Date(ref.subscriptionExpiresAt).toLocaleDateString(locale)
                                : '—'}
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
        )}
      </main>

      {/* Affiliate Support Chat Launcher & Drawer */}
      {affiliate && token && (
        <>
          {!showChat && (
            <button
              type="button"
              onClick={() => setShowChat(true)}
              className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#0b1329] hover:bg-[#15203f] text-white shadow-xl border border-white/15 text-xs font-black uppercase tracking-wider transition-all hover:scale-105 cursor-pointer"
            >
              <MessageSquare size={18} className="text-amber-400" />
              <span>{at.chatButton}</span>
              {unreadChatCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#ff5722] text-white text-[10px] font-black tabular-nums animate-pulse">
                  +{unreadChatCount}
                </span>
              )}
            </button>
          )}

          {showChat && (
            <div className="fixed inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[420px] sm:h-[600px] sm:max-h-[82vh] z-50 bg-white sm:rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
              <div className="bg-[#0b1329] text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                    <Headphones size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-black tracking-tight truncate">{at.chatTitle}</h3>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{at.chatSubtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowChat(false)}
                  aria-label={at.close}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div
                ref={chatScrollRef}
                className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 bg-slate-50"
              >
                {chatMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10 space-y-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-200/80 text-slate-500 flex items-center justify-center">
                      <MessageSquare size={22} />
                    </div>
                    <p className="text-xs font-semibold text-slate-600 leading-relaxed max-w-xs">
                      {at.chatEmpty}
                    </p>
                  </div>
                ) : (
                  chatMessages.map((msg) => {
                    const isSelf = msg.senderRole === 'user';
                    const targetLang = normalizeChatLang(locale);
                    const cachedTr = chatTranslations[`${msg.id}::${targetLang}`];
                    const serverLocalized =
                      affiliate.locale &&
                      normalizeChatLang(affiliate.locale) === targetLang &&
                      msg.translatedContent &&
                      msg.translatedContent !== msg.content
                        ? msg.translatedContent
                        : '';
                    const displayText = isSelf ? msg.content : (cachedTr || serverLocalized || msg.content);
                    const showTranslatedNote = !isSelf && displayText !== msg.content;
                    return (
                      <div key={msg.id} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1 px-1">
                          {isSelf ? at.chatYou : at.chatSupportTeam}
                        </span>
                        <div
                          title={showTranslatedNote ? msg.content : undefined}
                          className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed break-words whitespace-pre-wrap shadow-sm ${
                            isSelf
                              ? 'bg-[#0b1329] text-white rounded-tr-none'
                              : 'bg-white text-slate-900 border border-slate-200 rounded-tl-none'
                          }`}
                        >
                          {displayText}
                        </div>
                        <div className="flex items-center gap-2 mt-1 px-1 text-[10px] text-slate-400">
                          {msg.timestamp && (
                            <span>
                              {new Date(msg.timestamp).toLocaleTimeString(locale, {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          )}
                          {showTranslatedNote && (
                            <span className="text-amber-600 font-semibold">• {at.chatTranslatedLabel}</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSendChatMessage}
                className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  maxLength={1500}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={at.chatPlaceholder}
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:border-slate-900 text-xs sm:text-sm font-medium text-slate-900 outline-none"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isSendingChat}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ff5722] hover:bg-[#e64a19] text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {isSendingChat ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  <span className="hidden sm:inline">{at.chatSend}</span>
                </button>
              </form>
            </div>
          )}
        </>
      )}

      {showPayoutConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <AlertTriangle size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-black text-slate-950 leading-tight">
                    {at.payoutConfirmModalTitle}
                  </h3>
                  <p className="text-sm font-bold text-slate-800 mt-1">
                    {at.payoutConfirmModalQuestion}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                  {at.payoutDetailsLabel}
                </span>
                <p className="text-sm font-mono font-bold text-slate-950 break-all mt-1">
                  {payoutInput.trim()}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950 leading-relaxed">
                {at.payoutConfirmModalWarning}
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isSavingPayout}
                  onClick={() => setShowPayoutConfirmModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {at.payoutConfirmModalCancel}
                </button>
                <button
                  type="button"
                  disabled={isSavingPayout}
                  onClick={handleConfirmSavePayout}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff5722] hover:bg-[#e64a19] text-white text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {isSavingPayout && <Loader2 size={14} className="animate-spin" />}
                  <span>{at.payoutConfirmModalConfirm}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AffiliateRegulationModal
        open={showRegulationModal}
        onClose={() => setShowRegulationModal(false)}
        locale={locale}
      />
    </div>
  );
};

export default AffiliatePortal;
