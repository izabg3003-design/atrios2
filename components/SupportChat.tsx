import React, { useState, useEffect, useRef } from 'react';
import { X, Send, MessageSquare, Headphones, Globe } from 'lucide-react';
import { SupportMessage, Company } from '../types';
import { saveMessage } from '../services/storage';
import { Locale, translations } from '../translations';
import {
  translateMessage,
  translateChatMessageCached,
  getCachedChatTranslation,
  normalizeChatLang
} from '../services/gemini';
import { registerPushSubscription } from '../services/pushService';

interface SupportChatProps {
  company: Company;
  locale: Locale;
  messages: SupportMessage[];
  onSendMessage?: (msg: SupportMessage) => void;
  onClose: () => void;
}

const CHAT_NOTIFY_I18N: Record<Locale, {
  bannerTitle: string;
  bannerDesc: string;
  enableBtn: string;
  enabledTitle: string;
  enabledBody: string;
}> = {
  'pt-PT': {
    bannerTitle: 'Receber Alertas com Logo 🏗️',
    bannerDesc: 'Ative as notificações para receber avisos do suporte em tempo real.',
    enableBtn: 'Ativar Alertas',
    enabledTitle: 'Átrios Suporte',
    enabledBody: 'Notificações do suporte ativadas! Será avisado quando respondermos. 📞'
  },
  'pt-BR': {
    bannerTitle: 'Receber Alertas com Logo 🏗️',
    bannerDesc: 'Ative as notificações para receber avisos do suporte em tempo real.',
    enableBtn: 'Ativar Alertas',
    enabledTitle: 'Átrios Suporte',
    enabledBody: 'Notificações do suporte ativadas! Você será avisado quando respondermos. 📞'
  },
  'en-US': {
    bannerTitle: 'Receive Instant Support Alerts 🏗️',
    bannerDesc: 'Enable notifications to receive real-time alerts when support replies.',
    enableBtn: 'Enable Alerts',
    enabledTitle: 'Átrios Support',
    enabledBody: 'Support notifications enabled! You will be notified when we reply. 📞'
  },
  'es-ES': {
    bannerTitle: 'Recibir Alertas de Soporte 🏗️',
    bannerDesc: 'Activa las notificaciones para recibir avisos del soporte en tiempo real.',
    enableBtn: 'Activar Alertas',
    enabledTitle: 'Soporte Átrios',
    enabledBody: '¡Notificaciones de soporte activadas! Te avisaremos cuando respondamos. 📞'
  },
  'fr-FR': {
    bannerTitle: 'Recevoir les Alertes Support 🏗️',
    bannerDesc: 'Activez les notifications pour recevoir les réponses du support en temps réel.',
    enableBtn: 'Activer les Alertes',
    enabledTitle: 'Support Átrios',
    enabledBody: 'Notifications du support activées ! Vous serez averti dès que nous répondrons. 📞'
  },
  'it-IT': {
    bannerTitle: 'Ricevi Avvisi Supporto 🏗️',
    bannerDesc: 'Attiva le notifiche per ricevere avvisi dal supporto in tempo reale.',
    enableBtn: 'Attiva Avvisi',
    enabledTitle: 'Supporto Átrios',
    enabledBody: 'Notifiche di supporto attivate! Ti avviseremo quando risponderemo. 📞'
  },
  'ru-RU': {
    bannerTitle: 'Уведомления поддержки 🏗️',
    bannerDesc: 'Включите уведомления, чтобы получать ответы службы поддержки в реальном времени.',
    enableBtn: 'Включить уведомления',
    enabledTitle: 'Поддержка Átrios',
    enabledBody: 'Уведомления поддержки включены! Мы сообщим вам, когда ответим. 📞'
  },
  'hi-IN': {
    bannerTitle: 'सहायता अलर्ट प्राप्त करें 🏗️',
    bannerDesc: 'सहायता टीम के जवाब तुरंत पाने के लिए नोटिफिकेशन चालू करें।',
    enableBtn: 'अलर्ट चालू करें',
    enabledTitle: 'Átrios सहायता',
    enabledBody: 'सहायता नोटिफिकेशन चालू हो गए हैं! जवाब आने पर आपको सूचित किया जाएगा। 📞'
  },
  'bn-BD': {
    bannerTitle: 'সাপোর্ট অ্যালার্ট পান 🏗️',
    bannerDesc: 'রিয়েল-টাইমে সাপোর্টের উত্তর পেতে নোটিফিকেশন চালু করুন।',
    enableBtn: 'অ্যালার্ট চালু করুন',
    enabledTitle: 'Átrios সাপোর্ট',
    enabledBody: 'সাপোর্ট নোটিফিকেশন চালু হয়েছে! আমরা উত্তর দিলে আপনাকে জানানো হবে। 📞'
  },
  'en-GB': {
    bannerTitle: 'Receive Instant Support Alerts 🏗️',
    bannerDesc: 'Enable notifications to receive real-time alerts when support replies.',
    enableBtn: 'Enable Alerts',
    enabledTitle: 'Átrios Support',
    enabledBody: 'Support notifications enabled! You will be notified when we reply. 📞'
  },
  'de-DE': {
    bannerTitle: 'Sofortige Support-Hinweise erhalten 🏗️',
    bannerDesc: 'Aktivieren Sie Benachrichtigungen, um Antworten des Supports in Echtzeit zu erhalten.',
    enableBtn: 'Hinweise aktivieren',
    enabledTitle: 'Átrios Support',
    enabledBody: 'Support-Benachrichtigungen aktiviert! Sie werden informiert, sobald wir antworten. 📞'
  },
  'nl-NL': {
    bannerTitle: 'Directe supportmeldingen ontvangen 🏗️',
    bannerDesc: 'Schakel meldingen in om realtime meldingen te ontvangen wanneer support antwoordt.',
    enableBtn: 'Meldingen inschakelen',
    enabledTitle: 'Átrios Support',
    enabledBody: 'Supportmeldingen ingeschakeld! U krijgt bericht zodra wij antwoorden. 📞'
  }
};

const SupportChat: React.FC<SupportChatProps> = ({ company, locale, messages, onSendMessage, onClose }) => {
  const t = translations[locale] || translations['pt-PT'];
  const chatNotify = CHAT_NOTIFY_I18N[locale] || CHAT_NOTIFY_I18N['pt-PT'];
  const [newMessage, setNewMessage] = useState('');
  const [liveTranslations, setLiveTranslations] = useState<Record<string, string>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [notifyPermission, setNotifyPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'denied'
  );

  const requestPermission = async () => {
    if (!('Notification' in window)) return;
    const res = await Notification.requestPermission();
    setNotifyPermission(res);
    if (res === 'granted') {
      try {
        window.dispatchEvent(new Event('atrios_push_permission_updated'));
      } catch {}
      registerPushSubscription({
        companyId: company.id,
        plan: company.plan || 'free',
        email: company.email || '',
        role: company.role || 'user',
        phone: company.phone || company.contactPhone || '',
        name: company.name || company.companyName || '',
        companyName: company.companyName || company.name || '',
        locale,
        explicitLocaleChange: false
      }).catch(() => {});
      const options = {
        body: chatNotify.enabledBody,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        vibrate: [250, 150, 250]
      };
      try {
        if ('serviceWorker' in navigator) {
          const reg =
            (await navigator.serviceWorker.getRegistration('/')) ||
            (await navigator.serviceWorker.getRegistration()) ||
            (await Promise.race([
              navigator.serviceWorker.ready.catch(() => null),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000))
            ]));
          if (reg?.active) {
            await reg.showNotification(chatNotify.enabledTitle, options);
            return;
          }
        }
        new Notification(chatNotify.enabledTitle, options);
      } catch {}
    }
  };

  const companyMessages = messages.filter(m => String(m.companyId) === String(company.id));

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [companyMessages.length, liveTranslations]);

  // Traduz automaticamente todas as mensagens do suporte para o idioma ativo do utilizador
  useEffect(() => {
    let cancelled = false;
    const targetShort = normalizeChatLang(locale);
    const isPortuguese = targetShort === 'pt';

    const masterMsgs = companyMessages.filter(
      m => String(m.senderRole || '').trim().toLowerCase() === 'master' && m.content?.trim()
    );
    if (masterMsgs.length === 0) return;

    const initialHits: Record<string, string> = {};
    const toTranslate: SupportMessage[] = [];

    masterMsgs.forEach((m) => {
      const key = `${m.id}::${targetShort}`;
      const cached = getCachedChatTranslation(m.id, locale, m.content);
      if (cached) {
        initialHits[key] = cached;
      } else if (!isPortuguese) {
        toTranslate.push(m);
      }
    });

    if (Object.keys(initialHits).length > 0) {
      setLiveTranslations(prev => ({ ...prev, ...initialHits }));
    }

    if (toTranslate.length > 0) {
      toTranslate.forEach((m) => {
        const key = `${m.id}::${targetShort}`;
        translateChatMessageCached(m.id, m.content, locale, 'auto')
          .then((translated) => {
            if (cancelled || !translated) return;
            setLiveTranslations(prev => {
              if (prev[key] === translated) return prev;
              return { ...prev, [key]: translated };
            });
          })
          .catch(() => {});
      });
    }

    return () => {
      cancelled = true;
    };
  }, [messages, company.id, locale]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageText = newMessage.trim();
    setNewMessage('');

    const msgId = Math.random().toString(36).substr(2, 9);
    const msg: SupportMessage = {
      id: msgId,
      companyId: company.id,
      senderRole: 'user',
      content: messageText,
      translatedContent: messageText,
      timestamp: new Date().toISOString(),
      read: false
    };

    // Mostra imediatamente a mensagem na janela do utilizador
    if (onSendMessage) {
      onSendMessage(msg);
    }

    const userLang = normalizeChatLang(locale);
    let translatedForMaster = messageText;

    if (userLang !== 'pt') {
      try {
        const translated = await Promise.race([
          translateMessage(messageText, 'pt-PT', locale, 'general'),
          new Promise<string>((resolve) => setTimeout(() => resolve(messageText), 5000))
        ]);
        if (translated && translated.trim()) {
          translatedForMaster = translated.trim();
        }
      } catch {}
    }

    const finalMsg: SupportMessage = {
      ...msg,
      translatedContent: translatedForMaster
    };

    // 1. Notificar o Master por Push já com o texto traduzido para português
    fetch('/api/push/notify-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'message',
        details: {
          companyName: company.name,
          companyId: company.id,
          email: company.email,
          phone: company.phone,
          content: translatedForMaster,
          originalContent: messageText,
          sourceLocale: locale
        }
      })
    }).catch(err => console.error('Error notifying master of support message:', err));

    // 2. Guardar no Supabase e localStorage já com translatedContent preenchido
    await saveMessage(finalMsg);
    if (onSendMessage && translatedForMaster !== messageText) {
      onSendMessage(finalMsg);
    }
  };

  const targetShort = normalizeChatLang(locale);
  const isUserPt = targetShort === 'pt';

  const getDisplayText = (m: SupportMessage): { text: string; isTranslated: boolean } => {
    const isMasterMsg = String(m.senderRole || '').trim().toLowerCase() === 'master';
    if (!isMasterMsg) {
      return { text: m.content, isTranslated: false };
    }
    if (isUserPt) {
      return { text: m.content, isTranslated: false };
    }
    const cacheKey = `${m.id}::${targetShort}`;
    const live = liveTranslations[cacheKey];
    if (live && live !== m.content) {
      return { text: live, isTranslated: true };
    }
    if (m.translatedContent && m.translatedContent !== m.content) {
      return { text: m.translatedContent, isTranslated: true };
    }
    if (live) {
      return { text: live, isTranslated: false };
    }
    return { text: m.content, isTranslated: false };
  };

  return (
    <div className="fixed inset-x-0 bottom-0 sm:inset-auto sm:bottom-32 sm:right-8 w-full sm:w-96 h-[100dvh] sm:h-[500px] bg-white sm:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-500 z-[9999] border-t sm:border border-slate-100">
      <div className="p-4 lg:p-6 bg-slate-900 text-white flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 text-slate-900 rounded-full flex items-center justify-center">
            <Headphones size={20} />
          </div>
          <h3 className="font-black italic text-lg">{t.supportChatTitle}</h3>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all">
          <X size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4 no-scrollbar bg-slate-50/50">
        {notifyPermission === 'default' && (
          <div className="bg-amber-500/10 border border-amber-500/10 p-4 rounded-2xl flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-white flex items-center justify-center p-1 shrink-0 shadow-sm border border-slate-100">
              <img src="/favicon.svg" alt="Logo" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-black text-slate-800 leading-tight">
                {chatNotify.bannerTitle}
              </p>
              <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                {chatNotify.bannerDesc}
              </p>
              <button
                type="button"
                onClick={requestPermission}
                className="mt-2.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-[9px] uppercase tracking-wider rounded-lg transition-all active:scale-95 shadow-sm"
              >
                {chatNotify.enableBtn}
              </button>
            </div>
          </div>
        )}

        {companyMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 text-slate-300 rounded-3xl flex items-center justify-center">
              <MessageSquare size={32} />
            </div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-8">
              {t.supportNoMessages}
            </p>
          </div>
        ) : (
          companyMessages.map(m => {
            const { text, isTranslated } = getDisplayText(m);
            return (
              <div key={m.id} className={`flex ${m.senderRole === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  title={isTranslated ? m.content : undefined}
                  className={`max-w-[85%] sm:max-w-[80%] p-4 rounded-[1.5rem] text-sm font-bold shadow-sm ${
                    m.senderRole === 'user'
                      ? 'bg-slate-900 text-white rounded-tr-none'
                      : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
                  }`}
                >
                  {text}
                  <div className={`text-[8px] mt-2 font-black uppercase opacity-40 flex items-center gap-1.5 ${m.senderRole === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <span>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isTranslated && <Globe size={10} />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 lg:p-6 bg-white border-t border-slate-100 flex gap-3 shrink-0 pb-8 sm:pb-6">
        <input
          type="text"
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder={t.supportChatPlaceholder}
          className="flex-1 px-4 lg:px-5 py-3 lg:py-3.5 rounded-xl lg:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none font-bold text-sm focus:border-slate-900 transition-all"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="bg-slate-900 text-white p-3 lg:p-3.5 rounded-xl lg:rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-30 disabled:scale-100"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default SupportChat;