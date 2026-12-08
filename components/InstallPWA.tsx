import React, { useState, useEffect } from 'react';
import { Download, X, Zap, Bell, ShieldCheck, Share2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { triggerPushNotificationSubmit, resolveDeviceLocale } from '../services/pushService';
import { getSystemStrings } from '../services/systemMessagesI18n';
import { Locale } from '../translations';

interface InstallPWAProps {
  view: string;
  locale?: Locale;
}

export const InstallPWA: React.FC<InstallPWAProps> = ({ view, locale }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isIosThirdPartyBrowser, setIsIosThirdPartyBrowser] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeLocale, setActiveLocale] = useState<string>(() => locale || resolveDeviceLocale());

  useEffect(() => {
    if (locale) {
      setActiveLocale(locale);
    }
  }, [locale]);

  useEffect(() => {
    const onLocaleChanged = (ev: Event) => {
      const detailLocale = (ev as CustomEvent<{ locale?: string }>)?.detail?.locale;
      setActiveLocale(detailLocale || resolveDeviceLocale());
    };
    window.addEventListener('atrios_locale_changed', onLocaleChanged);
    return () => window.removeEventListener('atrios_locale_changed', onLocaleChanged);
  }, []);

  useEffect(() => {
    // Detectar iOS e Desktop
    const userAgent = navigator.userAgent || '';
    const checkIOS = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
    const checkMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    setIsIOS(checkIOS);
    setIsIosThirdPartyBrowser(checkIOS && /CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent));
    setIsDesktop(!checkMobile);

    // Registrar Service Worker de forma robusta
    if ('serviceWorker' in navigator) {
      const registerSW = () => {
        navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/', updateViaCache: 'none' }).then(registration => {
          registration.update().catch(() => {});
          console.log('[InstallPWA] SW registrado com sucesso:', registration.scope);
        }).catch(err => {
          console.log('[InstallPWA] SW falhou:', err);
        });
      };

      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        registerSW();
      } else {
        window.addEventListener('load', registerSW);
      }
    }

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;

    // Handler para capturar o evento de instalação
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      (window as any).deferredPrompt = e;
      if (typeof (window as any).onPwaPromptAvailable === 'function') {
        (window as any).onPwaPromptAvailable(e);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Ouvir evento customizado para abrir a janela a qualquer momento (ex: clique no botão "Baixar App" ou guia iOS)
    const handleOpenModal = (ev: Event) => {
      const detail = (ev as CustomEvent<{ showGuide?: boolean }>)?.detail;
      setIsVisible(true);
      setShowIosGuide(Boolean(detail?.showGuide));
    };
    window.addEventListener('open-install-pwa-modal', handleOpenModal);

    // Mostrar modal automaticamente após 3.5 segundos se não for standalone e não tiver sido dispensado na sessão
    const dismissedSession = sessionStorage.getItem('atrios_pwa_dismissed');
    let autoTimer: any = null;
    if (!isStandalone && !dismissedSession && view !== 'worker-portal' && view !== 'client-portal') {
      autoTimer = setTimeout(() => {
        setIsVisible(true);
      }, 3500);
    }

    const installedHandler = async () => {
      setIsVisible(false);
      setDeferredPrompt(null);
      const locStrings = getSystemStrings(locale || resolveDeviceLocale());
      triggerPushNotificationSubmit(
        locStrings.pwaInstalledTitle,
        locStrings.pwaInstalledBody,
        { alreadyLocalized: true }
      );
    };

    window.addEventListener('appinstalled', installedHandler);

    return () => {
      if (autoTimer) clearTimeout(autoTimer);
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('open-install-pwa-modal', handleOpenModal);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, [view, locale]);

  const handleInstallClick = async () => {
    if (showIosGuide) {
      handleDismiss();
      return;
    }

    const activePrompt = deferredPrompt || (window as any).deferredPrompt;

    if (activePrompt) {
      try {
        await activePrompt.prompt();
        const { outcome } = await activePrompt.userChoice;
        console.log(`[InstallPWA] Usuário escolheu: ${outcome}`);
        setDeferredPrompt(null);
        (window as any).deferredPrompt = null;
        if (outcome === 'accepted') {
          setIsVisible(false);
        } else {
          setShowIosGuide(true);
        }
      } catch (err) {
        console.error("[InstallPWA] Erro no prompt de instalação:", err);
        setShowIosGuide(true);
      }
    } else {
      setShowIosGuide(true);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setShowIosGuide(false);
    sessionStorage.setItem('atrios_pwa_dismissed', 'true');
    try {
      window.dispatchEvent(new Event('atrios_install_pwa_closed'));
    } catch {}
  };

  const sys = getSystemStrings(locale || activeLocale);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[99998] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="w-full max-w-md bg-slate-900 border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl shadow-emerald-950/40 relative overflow-hidden text-white"
          >
            {/* Efeitos de luz no fundo */}
            <div className="absolute -top-24 -right-24 w-56 h-56 bg-emerald-500/20 blur-[90px] rounded-full pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-56 h-56 bg-cyan-500/15 blur-[90px] rounded-full pointer-events-none" />

            {/* Botão Fechar */}
            <button 
              onClick={handleDismiss}
              className="absolute top-5 right-5 p-2.5 rounded-full bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
              title={sys.closeLabel}
            >
              <X size={18} />
            </button>

            {/* Cabeçalho */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative mb-4">
                <div className="w-20 h-20 bg-slate-950/80 border-2 border-amber-500/40 rounded-2xl flex items-center justify-center p-2.5 shadow-xl shadow-amber-500/20">
                  <img 
                    src="/pwa-192x192.png" 
                    alt="Átrios" 
                    className="w-full h-full object-contain rounded-xl"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/favicon.svg';
                    }}
                  />
                </div>
                <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-gradient-to-tr from-amber-500 to-orange-400 rounded-full flex items-center justify-center animate-bounce shadow-md">
                  <Download size={13} className="text-slate-950 font-black" />
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-bold uppercase tracking-wider mb-2">
                {sys.installBadge}
              </div>

              <h2 className="text-2xl font-black text-white leading-tight">
                {isDesktop ? sys.installDesktopTitle : sys.installMobileTitle}
              </h2>
              <p className="text-slate-400 text-xs md:text-sm mt-2 leading-relaxed max-w-sm">
                {isDesktop ? sys.installDesktopSubtitle : sys.installMobileSubtitle}
              </p>
            </div>

            {/* Vantagens */}
            {!showIosGuide ? (
              <div className="space-y-3 mb-6 bg-slate-950/50 p-4 rounded-2xl border border-white/5">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
                    <Zap size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{sys.installFastTitle}</h4>
                    <p className="text-[11px] text-slate-400">
                      {isDesktop ? sys.installFastDesktopDesc : sys.installFastMobileDesc}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 shrink-0">
                    <Bell size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{sys.installNotifTitle}</h4>
                    <p className="text-[11px] text-slate-400">{sys.installNotifDesc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{sys.installSafeTitle}</h4>
                    <p className="text-[11px] text-slate-400">{sys.installSafeDesc}</p>
                  </div>
                </div>
              </div>
            ) : (
              /* Guia Manual de Instalação */
              <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-4 mb-6 text-left space-y-3 animate-fadeIn">
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                  <Share2 size={16} /> {sys.installGuideHeading}
                </h4>
                {isIOS ? (
                  <div className="space-y-2">
                    {isIosThirdPartyBrowser && (
                      <p className="text-[11px] font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/30 rounded-lg px-2.5 py-1.5">
                        Safari (iPhone/iPad): abra este link primeiro no Safari para ativar notificações no iOS.
                      </p>
                    )}
                    <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                      <li>{sys.installIosStep1}</li>
                      <li>{sys.installIosStep2}</li>
                      <li>{sys.installIosStep3}</li>
                    </ol>
                  </div>
                ) : isDesktop ? (
                  <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                    <li>{sys.installDesktopStep1}</li>
                    <li>{sys.installDesktopStep2}</li>
                    <li>{sys.installDesktopStep3}</li>
                  </ol>
                ) : (
                  <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                    <li>{sys.installMobileStep1}</li>
                    <li>{sys.installMobileStep2}</li>
                  </ol>
                )}
              </div>
            )}

            {/* Ações */}
            <div className="space-y-2.5">
              <button
                onClick={handleInstallClick}
                className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black uppercase tracking-wider text-xs rounded-2xl transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-95"
              >
                <Download size={18} />
                {showIosGuide ? sys.installBtnUnderstood : sys.installBtnNow}
                {!showIosGuide && <ArrowRight size={16} />}
              </button>

              <button
                onClick={handleDismiss}
                className="w-full py-2.5 text-slate-400 hover:text-white text-xs font-semibold transition-colors"
              >
                {sys.installBtnContinueBrowser}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

