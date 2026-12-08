import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, deleteToken } from 'firebase/messaging';

export const firebaseConfig = {
  apiKey: "AIzaSyBZAyIZFSzqGwQkq853PA6yueVBkRYrDVg",
  authDomain: "pushbuild-164d9.firebaseapp.com",
  projectId: "pushbuild-164d9",
  storageBucket: "pushbuild-164d9.firebasestorage.app",
  messagingSenderId: "387301085750",
  appId: "1:387301085750:web:75a9b5c338eafeeb66fe97",
  measurementId: "G-2GE58ZJNWH"
};

export const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY || "BDbP6H-i86jr1AR9GpbUJ6oNxH69LPQE5cntwWdI7Ez01T_isAPCAIyfFirzco3MLpTr9G1EWf-4z8-qqhzvMQU";

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

let messaging: any = null;
try {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window) {
    messaging = getMessaging(app);
  }
} catch (e) {
  console.warn('Firebase Messaging não é suportado neste ambiente:', e);
}

export { app, messaging };

/**
 * Solicita permissão para receber notificações e obtém o Token do Firebase Cloud Messaging (FCM).
 * Inclui tratamento defensivo de erros e cache para entrega instantânea.
 */
export const requestFcmToken = async (preferredVapidKey?: string): Promise<string | null> => {
  if (!messaging || typeof window === 'undefined') {
    console.warn('FCM não é suportado neste navegador ou dispositivo.');
    return null;
  }

  try {
    if (!('Notification' in window)) {
      return null;
    }

    let permission: NotificationPermission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }
    if (permission !== 'granted') {
      console.warn('Permissão para notificações negada pelo utilizador.');
      return null;
    }

    // Registrar e aguardar o Service Worker estar pronto com timeout defensivo
    let registration: ServiceWorkerRegistration | undefined;
    try {
      registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/', updateViaCache: 'none' });
      registration.update().catch(() => {});
      if (registration.waiting) {
        try { registration.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch {}
      }
      if (!registration.active && 'ready' in navigator.serviceWorker) {
        const readyReg = await Promise.race<ServiceWorkerRegistration | undefined>([
          navigator.serviceWorker.ready.catch(() => undefined),
          new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 7000))
        ]);
        if (readyReg?.active) {
          registration = readyReg;
        }
      }
    } catch (swErr) {
      console.warn('[FCM SW] Aviso ao registrar Service Worker:', swErr);
    }

    if (!registration?.active) {
      return null;
    }

    // Preparar opções de subscrição FCM com VAPID Key alinhada com o servidor WebPush
    const effectiveVapid = (preferredVapidKey && preferredVapidKey.trim()) || (VAPID_KEY && VAPID_KEY.trim()) || '';
    const options: { vapidKey?: string; serviceWorkerRegistration?: ServiceWorkerRegistration } = {};
    if (effectiveVapid) {
      options.vapidKey = effectiveVapid;
    }
    if (registration) {
      options.serviceWorkerRegistration = registration;
    }

    let token: string | null = null;
    try {
      token = await getToken(messaging, options);
    } catch (tokenErr: any) {
      console.warn('[FCM] getToken com VAPID falhou (WebPush VAPID continua ativo):', tokenErr?.message || tokenErr);
      return null;
    }

    if (token) {
      console.log('[FCM Token] Token obtido com sucesso:', token);
      localStorage.setItem('atrios_fcm_token', token);
      return token;
    }
    return null;
  } catch (error: any) {
    console.warn('[FCM] Aviso na obtenção de token FCM:', error?.message || error);
    return null;
  }
};

/**
 * Escuta por mensagens recebidas em primeiro plano (quando o app está aberto).
 */
export const onMessageListener = (callback: (payload: any) => void) => {
  if (!messaging) return () => {};
  return onMessage(messaging, (payload) => {
    console.log('[FCM Message] Recebida mensagem em primeiro plano:', payload);
    callback(payload);
  });
};
