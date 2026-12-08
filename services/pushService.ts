import { requestFcmToken } from './firebase';

export interface PushSubscriptionMetadata {
  companyId?: string;
  plan?: string;
  email?: string;
  role?: 'master' | 'user' | 'client' | string;
  phone?: string;
  name?: string;
  companyName?: string;
  locale?: string;
  explicitLocaleChange?: boolean;
  resetMaster?: boolean;
}

export function resolveDeviceLocale(explicitLocale?: string): string {
  if (explicitLocale && explicitLocale.trim()) {
    return explicitLocale.trim();
  }
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('atrios_locale');
      if (stored && stored.trim()) return stored.trim();
    } catch {}
    if (navigator.language) {
      return navigator.language;
    }
  }
  return 'pt-PT';
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

let registerInFlight: Promise<{
  webSuccess: boolean;
  fcmSuccess: boolean;
  subscription?: PushSubscription | null;
  fcmToken?: string | null;
  error?: string;
}> | null = null;

function uint8ArraysEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

let lastPushRegistrationError = '';

export interface DevicePushStatus {
  notificationSupported: boolean;
  pushSupported: boolean;
  isIosNonStandalone: boolean;
  permission: NotificationPermission | 'unsupported';
  hasServiceWorker: boolean;
  hasWebSubscription: boolean;
  endpointHost: string;
  lastError: string;
}

export async function getDevicePushStatus(): Promise<DevicePushStatus> {
  if (typeof window === 'undefined') {
    return {
      notificationSupported: false,
      pushSupported: false,
      isIosNonStandalone: false,
      permission: 'unsupported',
      hasServiceWorker: false,
      hasWebSubscription: false,
      endpointHost: '',
      lastError: lastPushRegistrationError
    };
  }

  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as any).standalone);
  const notificationSupported = 'Notification' in window;
  const pushSupported = 'serviceWorker' in navigator && 'PushManager' in window;
  const isIosNonStandalone = isIos && !isStandalone && !(notificationSupported && pushSupported);
  const permission: NotificationPermission | 'unsupported' = notificationSupported ? Notification.permission : 'unsupported';

  let hasServiceWorker = false;
  let hasWebSubscription = false;
  let endpointHost = '';

  if (pushSupported) {
    try {
      const reg = (await navigator.serviceWorker.getRegistration('/')) || (await navigator.serviceWorker.getRegistration());
      if (reg && (reg.active || reg.waiting || reg.installing)) {
        hasServiceWorker = true;
        const sub = await reg.pushManager.getSubscription().catch(() => null);
        if (sub?.endpoint) {
          hasWebSubscription = true;
          try {
            endpointHost = new URL(sub.endpoint).hostname;
          } catch {}
        }
      }
    } catch {}
  }

  return {
    notificationSupported,
    pushSupported,
    isIosNonStandalone,
    permission,
    hasServiceWorker,
    hasWebSubscription,
    endpointHost,
    lastError: lastPushRegistrationError
  };
}

export const VAPID_PUBLIC_KEY_FALLBACK =
  'BDbP6H-i86jr1AR9GpbUJ6oNxH69LPQE5cntwWdI7Ez01T_isAPCAIyfFirzco3MLpTr9G1EWf-4z8-qqhzvMQU';

async function waitForWorkerActivated(worker: ServiceWorker | null | undefined, timeoutMs = 8000): Promise<boolean> {
  if (!worker) return false;
  if (worker.state === 'activated') return true;
  if (worker.state === 'redundant') return false;
  return await new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { worker.removeEventListener('statechange', onChange); } catch {}
      resolve(ok);
    };
    const onChange = () => {
      if (worker.state === 'activated') finish(true);
      else if (worker.state === 'redundant') finish(false);
    };
    const timer = setTimeout(() => finish(worker.state === 'activated'), timeoutMs);
    try {
      worker.addEventListener('statechange', onChange);
      if (worker.state === 'installed') {
        try { worker.postMessage({ type: 'SKIP_WAITING' }); } catch {}
      }
    } catch {
      finish(false);
    }
  });
}

async function resolveActiveServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  const registered = await navigator.serviceWorker
    .register('/firebase-messaging-sw.js', { scope: '/', updateViaCache: 'none' })
    .catch((err) => {
      lastPushRegistrationError = `SW register error: ${err?.message || err}`;
      return null;
    });

  if (registered) {
    registered.update().catch(() => {});
    if (registered.waiting) {
      try { registered.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch {}
    }
    if (registered.active) {
      return registered;
    }

    const pendingWorker = registered.waiting || registered.installing;
    if (pendingWorker) {
      // Garantir que quando este worker ativar futuramente, a app re-sincronize imediatamente a subscrição
      try {
        pendingWorker.addEventListener('statechange', () => {
          if (pendingWorker.state === 'installed') {
            try { pendingWorker.postMessage({ type: 'SKIP_WAITING' }); } catch {}
          } else if (pendingWorker.state === 'activated' && typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('atrios_sw_activated'));
          }
        });
      } catch {}
    }
  }

  const readyOrTimeout = await Promise.race<ServiceWorkerRegistration | null>([
    navigator.serviceWorker.ready.catch(() => null),
    registered ? waitForWorkerActivated(registered.waiting || registered.installing, 9000).then((ok) => (ok ? registered : null)) : Promise.resolve(null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 9500))
  ]);

  if (readyOrTimeout?.active) {
    return readyOrTimeout;
  }

  const currentReg = (await navigator.serviceWorker.getRegistration('/').catch(() => null))
    || (await navigator.serviceWorker.getRegistration().catch(() => null))
    || registered;

  if (currentReg?.active) {
    return currentReg;
  }

  if (currentReg && (currentReg.waiting || currentReg.installing)) {
    const activated = await waitForWorkerActivated(currentReg.waiting || currentReg.installing, 4000);
    if (activated && currentReg.active) {
      return currentReg;
    }
  }

  return null;
}

async function postPushJsonWithRetry(url: string, bodyPayload: unknown): Promise<{ ok: boolean; status: number; redirected: boolean }> {
  let lastStatus = 0;
  let lastRedirected = false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });
      lastStatus = res.status;
      lastRedirected = Boolean(res.redirected);
      const ctype = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && !res.redirected && ctype.includes('application/json')) {
        return { ok: true, status: res.status, redirected: false };
      }
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 350));
      }
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 350));
      }
    }
  }
  return { ok: false, status: lastStatus, redirected: lastRedirected };
}

/**
 * Registers both Web Push (VAPID) and Firebase Cloud Messaging (FCM) tokens with the backend
 */
export async function registerPushSubscription(metadata: PushSubscriptionMetadata = {}): Promise<{
  webSuccess: boolean;
  fcmSuccess: boolean;
  subscription?: PushSubscription | null;
  fcmToken?: string | null;
  error?: string;
}> {
  if (registerInFlight) {
    await registerInFlight.catch(() => {});
  }

  const run = (async () => {
    let webSuccess = false;
    let fcmSuccess = false;
    let subscription: PushSubscription | null = null;
    let fcmToken: string | null = null;

    if (typeof window === 'undefined') {
      return { webSuccess, fcmSuccess };
    }

    const activeDeviceLocale = resolveDeviceLocale(metadata.locale);
    const shouldPreserveNonPt = !metadata.explicitLocaleChange;
    void persistSwDeviceLocale(activeDeviceLocale, { preserveNonPtIfPt: shouldPreserveNonPt });

    let activeReg: ServiceWorkerRegistration | null = null;
    let syncedServerPublicKey = VAPID_PUBLIC_KEY_FALLBACK;

    // 1. Web Push (VAPID) registration — always verified against server VAPID publicKey
    if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        try {
          const reg = await resolveActiveServiceWorker();
          activeReg = reg;
          if (!reg || !reg.active) {
            lastPushRegistrationError = lastPushRegistrationError || 'Service Worker ainda a ativar neste navegador.';
          } else {
            subscription = await reg.pushManager.getSubscription().catch(() => null);

            const fetchPublicKey = async (): Promise<string> => {
              for (let attempt = 0; attempt < 2; attempt++) {
                try {
                  const keyRes = await fetch('/api/push/public-key', {
                    cache: 'no-store',
                    credentials: 'same-origin'
                  });
                  const ctype = (keyRes.headers.get('content-type') || '').toLowerCase();
                  if (keyRes.ok && !keyRes.redirected && ctype.includes('application/json')) {
                    const data = await keyRes.json();
                    if (data?.publicKey) return String(data.publicKey).trim();
                  }
                } catch {
                  // Retry once on transient network hiccup
                }
              }
              return VAPID_PUBLIC_KEY_FALLBACK;
            };

            const serverPublicKey = await fetchPublicKey();
            syncedServerPublicKey = serverPublicKey;
            const convertedKey = serverPublicKey ? urlBase64ToUint8Array(serverPublicKey) : null;

            if (subscription && convertedKey && serverPublicKey) {
              const existingKey = subscription.options?.applicationServerKey;
              const hasKeyMismatch = existingKey && !uint8ArraysEqual(new Uint8Array(existingKey), convertedKey);
              if (hasKeyMismatch) {
                console.warn('[PushService] Subscrição Web Push antiga/divergente detetada. A renovar subscrição...');
                await subscription.unsubscribe().catch(() => {});
                subscription = null;
              }
            }

            if (!subscription && convertedKey) {
              try {
                subscription = await reg.pushManager.subscribe({
                  userVisibleOnly: true,
                  applicationServerKey: convertedKey
                });
              } catch (subErr: any) {
                // Limpar eventual subscrição residual ou aguardar breve intervalo antes de tentar novamente
                try {
                  const stale = await reg.pushManager.getSubscription().catch(() => null);
                  if (stale) {
                    await stale.unsubscribe().catch(() => {});
                  } else {
                    await new Promise((r) => setTimeout(r, 600));
                  }
                  subscription = await reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: convertedKey
                  });
                } catch (retrySubErr: any) {
                  lastPushRegistrationError = `PushManager subscribe: ${retrySubErr?.message || retrySubErr}`;
                  console.warn('[PushService] Web Push subscribe retry failed:', retrySubErr?.message || retrySubErr || subErr);
                }
              }
            }

            if (subscription) {
              const payload = {
                subscription,
                companyId: metadata.companyId || 'guest',
                plan: metadata.plan || 'free',
                email: metadata.email || '',
                role: metadata.role || (metadata.companyId === 'master' ? 'master' : 'user'),
                phone: metadata.phone || '',
                name: metadata.name || metadata.companyName || '',
                locale: resolveDeviceLocale(metadata.locale),
                explicitLocaleChange: Boolean(metadata.explicitLocaleChange),
                resetMaster: Boolean(metadata.resetMaster)
              };

              const res = await postPushJsonWithRetry('/api/push/subscribe', payload);

              if (res.ok) {
                webSuccess = true;
                lastPushRegistrationError = '';
                try {
                  localStorage.setItem('atrios_vapid_pub_synced', serverPublicKey);
                  if (subscription.endpoint) {
                    localStorage.setItem('atrios_web_push_endpoint', subscription.endpoint);
                  }
                } catch {}
                console.log('[PushService] Web Push subscription synced with backend:', metadata.companyId);
              } else {
                lastPushRegistrationError = res.redirected
                  ? 'Sessão/proxy redirecionou o registo push; tente recarregar o aplicativo.'
                  : `Backend /api/push/subscribe retornou status ${res.status || 'network'}`;
                console.warn('[PushService] Backend rejected /api/push/subscribe:', res.status, res.redirected);
              }
            }
          }
        } catch (err: any) {
          lastPushRegistrationError = err?.message || String(err);
          console.warn('[PushService] Error registering Web Push:', err?.message || err);
        }
      }
    }

    // 2. Firebase Cloud Messaging (FCM) registration usando a mesma VAPID key do servidor
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        fcmToken = await requestFcmToken(syncedServerPublicKey);
        if (fcmToken) {
          const payload = {
            token: fcmToken,
            companyId: metadata.companyId || 'guest',
            plan: metadata.plan || 'free',
            email: metadata.email || '',
            role: metadata.role || (metadata.companyId === 'master' ? 'master' : 'user'),
            phone: metadata.phone || '',
            name: metadata.name || metadata.companyName || '',
            locale: resolveDeviceLocale(metadata.locale),
            explicitLocaleChange: Boolean(metadata.explicitLocaleChange),
            resetMaster: Boolean(metadata.resetMaster)
          };

          const res = await postPushJsonWithRetry('/api/push/fcm-subscribe', payload);

          if (res.ok) {
            fcmSuccess = true;
            if (webSuccess) lastPushRegistrationError = '';
            console.log('[PushService] FCM token synced with backend:', metadata.companyId);
          }
        }

        // Garantir que se o SDK do FCM criou/rotacionou a subscrição PushManager, o endpoint final seja imediatamente salvo no backend
        if (activeReg?.active && 'pushManager' in activeReg) {
          const postFcmSub = await activeReg.pushManager.getSubscription().catch(() => null);
          if (postFcmSub?.endpoint && (!webSuccess || postFcmSub.endpoint !== subscription?.endpoint)) {
            subscription = postFcmSub;
            const resSync = await postPushJsonWithRetry('/api/push/subscribe', {
              subscription: postFcmSub,
              companyId: metadata.companyId || 'guest',
              plan: metadata.plan || 'free',
              email: metadata.email || '',
              role: metadata.role || (metadata.companyId === 'master' ? 'master' : 'user'),
              phone: metadata.phone || '',
              name: metadata.name || metadata.companyName || '',
              locale: resolveDeviceLocale(metadata.locale),
              explicitLocaleChange: Boolean(metadata.explicitLocaleChange),
              resetMaster: Boolean(metadata.resetMaster)
            });
            if (resSync.ok) {
              webSuccess = true;
              lastPushRegistrationError = '';
              try {
                localStorage.setItem('atrios_vapid_pub_synced', syncedServerPublicKey);
                localStorage.setItem('atrios_web_push_endpoint', postFcmSub.endpoint);
              } catch {}
              console.log('[PushService] Final Web Push endpoint synced after FCM:', metadata.companyId);
            }
          }
        }
      }
    } catch (fcmErr: any) {
      console.warn('[PushService] FCM sync skipped:', fcmErr.message || fcmErr);
    }

    return { webSuccess, fcmSuccess, subscription, fcmToken, error: lastPushRegistrationError || undefined };
  })();

  registerInFlight = run;
  try {
    return await run;
  } finally {
    if (registerInFlight === run) {
      registerInFlight = null;
    }
  }
}



/**
 * Requests push permission and automatically synchronizes subscriptions
 */
export async function requestPushPermissionAndRegister(metadata: PushSubscriptionMetadata = {}): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }

  try {
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      await registerPushSubscription(metadata);
    }
    return perm;
  } catch (err) {
    console.error('[PushService] Permission request failed:', err);
    return 'denied';
  }
}

/**
 * Persists the user's chosen language directly for the Service Worker (IndexedDB + CacheStorage + postMessage)
 * so background notifications received while the app is closed always resolve the chosen language.
 */
export async function persistSwDeviceLocale(
  locale: string,
  options: { preserveNonPtIfPt?: boolean; force?: boolean } = {}
): Promise<void> {
  if (typeof window === 'undefined' || !locale || !locale.trim()) return;
  const cleanLocale = locale.trim();
  const preserveNonPtIfPt = Boolean(options.preserveNonPtIfPt && !options.force);

  if (preserveNonPtIfPt && cleanLocale.toLowerCase().startsWith('pt')) {
    try {
      if ('indexedDB' in window) {
        const existingLoc = await new Promise<string>((resolve) => {
          try {
            const req = indexedDB.open('atrios_sw_prefs', 1);
            req.onupgradeneeded = (e: any) => {
              try {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('prefs')) db.createObjectStore('prefs');
              } catch {}
            };
            req.onsuccess = (e: any) => {
              try {
                const db = e.target.result;
                const getReq = db.transaction('prefs', 'readonly').objectStore('prefs').get('locale');
                getReq.onsuccess = () => {
                  const val = typeof getReq.result === 'string' ? getReq.result.trim() : '';
                  try { db.close(); } catch {}
                  resolve(val);
                };
                getReq.onerror = () => {
                  try { db.close(); } catch {}
                  resolve('');
                };
              } catch {
                resolve('');
              }
            };
            req.onerror = () => resolve('');
          } catch {
            resolve('');
          }
        });
        if (existingLoc && !existingLoc.toLowerCase().startsWith('pt')) {
          return;
        }
      }
      if ('caches' in window) {
        const cache = await caches.open('atrios-locale-v1');
        const match = await cache.match('/_atrios_locale');
        if (match) {
          const cachedTxt = (await match.text()).trim();
          if (cachedTxt && !cachedTxt.toLowerCase().startsWith('pt')) {
            return;
          }
        }
      }
    } catch {}
  }

  // 1. IndexedDB (sobrevive ao encerramento do app e limpezas de CacheStorage OTA)
  try {
    if ('indexedDB' in window) {
      await new Promise<void>((resolve) => {
        try {
          const req = indexedDB.open('atrios_sw_prefs', 1);
          req.onupgradeneeded = (e: any) => {
            try {
              const db = e.target.result;
              if (!db.objectStoreNames.contains('prefs')) {
                db.createObjectStore('prefs');
              }
            } catch {}
          };
          req.onsuccess = (e: any) => {
            try {
              const db = e.target.result;
              const tx = db.transaction('prefs', 'readwrite');
              tx.objectStore('prefs').put(cleanLocale, 'locale');
              tx.oncomplete = () => {
                try { db.close(); } catch {}
                resolve();
              };
              tx.onerror = () => {
                try { db.close(); } catch {}
                resolve();
              };
            } catch {
              resolve();
            }
          };
          req.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }
  } catch {}

  // 2. CacheStorage backup
  try {
    if ('caches' in window) {
      const cache = await caches.open('atrios-locale-v1');
      await cache.put('/_atrios_locale', new Response(cleanLocale, { headers: { 'Content-Type': 'text/plain' } }));
    }
  } catch {}

  // 3. Notificar imediatamente Service Workers ativos/instalando/em espera
  try {
    if ('serviceWorker' in navigator) {
      const msg = { type: 'SET_LOCALE', locale: cleanLocale, preserveNonPtIfPt };
      navigator.serviceWorker.controller?.postMessage(msg);
      const reg = (await navigator.serviceWorker.getRegistration('/')) || (await navigator.serviceWorker.getRegistration());
      reg?.active?.postMessage(msg);
      reg?.waiting?.postMessage(msg);
      reg?.installing?.postMessage(msg);
    }
  } catch {}
}

/**
 * Syncs the device/user's chosen app locale to Service Worker storage and backend push subscriptions immediately
 */
export async function syncPushLocale(
  locale: string,
  metadata: Partial<PushSubscriptionMetadata> & { fcmToken?: string | null; force?: boolean } = {}
): Promise<void> {
  if (typeof window === 'undefined' || !locale) return;

  const isExplicit = Boolean(metadata.explicitLocaleChange || metadata.force);
  void persistSwDeviceLocale(locale, { preserveNonPtIfPt: !isExplicit, force: isExplicit });

  try {
    let endpoint = '';
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        let reg =
          (await navigator.serviceWorker.getRegistration('/')) ||
          (await navigator.serviceWorker.getRegistration());
        if (!reg) {
          reg = await Promise.race<ServiceWorkerRegistration | undefined>([
            navigator.serviceWorker.ready.catch(() => undefined),
            new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 1500))
          ]);
        }
        const sub = await reg?.pushManager?.getSubscription().catch(() => null);
        if (sub?.endpoint) {
          endpoint = sub.endpoint;
        }
      } catch {}
    }

    let cachedFcmToken = '';
    try {
      cachedFcmToken = localStorage.getItem('atrios_fcm_token') || '';
    } catch {}

    const token = metadata.fcmToken || cachedFcmToken || '';
    const companyId = metadata.companyId || '';
    const email = metadata.email || '';
    const phone = metadata.phone || '';

    if (!endpoint && !token && (!companyId || companyId === 'guest') && !email && !phone) {
      return;
    }

    await fetch('/api/push/update-locale', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        locale,
        endpoint: endpoint || undefined,
        token: token || undefined,
        companyId: companyId || undefined,
        email: email || undefined,
        phone: phone || undefined,
        explicitLocaleChange: isExplicit
      })
    }).catch(() => {});
  } catch {
    // Non-blocking sync
  }
}

/**
 * Dispatches an in-app visual toast balloon notification AND a native system bar notification
 */
export function triggerInAppPush(title: string, body: string, data?: any) {
  triggerPushNotificationSubmit(title, body, data);
}

/**
 * Reproduz um sino/som de notificação nítido via Web Audio API (sem arquivos externos ou latência de rede)
 */
export function playNotificationChime() {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem('atrios_push_sound_enabled') === 'false') {
      return;
    }
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    // Nota 1 (E5 - 659.25Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    // Nota 2 (A5 - 880Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, now + 0.12);
    gain2.gain.setValueAtTime(0.35, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.55);
  } catch (e) {
    // Restrição de autoplay do navegador antes de interação
  }
}

const TAG_DEDUP_WINDOW_MS = 30000;
const CONTENT_DEDUP_WINDOW_MS = 3000;
const recentPushMemoryMap = new Map<string, number>();

export function getDeterministicPushTag(title: string, body: string): string {
  const raw = `${(title || '').trim()}::${(body || '').trim()}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  return `atrios-push-${Math.abs(hash).toString(36)}`;
}

function isDuplicateClientPush(title: string, body: string, data?: any): boolean {
  const now = Date.now();
  const explicitTag = data?.tag ? `tag:${String(data.tag).trim()}` : '';
  const explicitId = data?.id ? `id:${String(data.id).trim()}` : '';
  const contentKey = `txt:${(title || '').trim().toLowerCase()}::${(body || '').trim().toLowerCase()}`;

  const checks: Array<{ key: string; windowMs: number }> = [];
  if (explicitTag) checks.push({ key: explicitTag, windowMs: TAG_DEDUP_WINDOW_MS });
  if (explicitId) checks.push({ key: explicitId, windowMs: TAG_DEDUP_WINDOW_MS });
  checks.push({ key: contentKey, windowMs: CONTENT_DEDUP_WINDOW_MS });

  for (const { key, windowMs } of checks) {
    const lastMem = recentPushMemoryMap.get(key) || 0;
    if (now - lastMem < windowMs) {
      return true;
    }
  }

  try {
    const raw = localStorage.getItem('atrios_recent_push_dedup');
    const parsed: Record<string, number> = raw ? JSON.parse(raw) : {};
    const cleaned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(parsed)) {
      if (typeof ts === 'number' && now - ts < TAG_DEDUP_WINDOW_MS) {
        cleaned[k] = ts;
      }
    }
    for (const { key, windowMs } of checks) {
      if (cleaned[key] && now - cleaned[key] < windowMs) {
        return true;
      }
    }
    for (const { key } of checks) {
      cleaned[key] = now;
    }
    localStorage.setItem('atrios_recent_push_dedup', JSON.stringify(cleaned));
  } catch {
    // Ignorar erros de storage
  }

  for (const { key } of checks) {
    recentPushMemoryMap.set(key, now);
  }
  if (recentPushMemoryMap.size > 50) {
    for (const [k, ts] of recentPushMemoryMap.entries()) {
      if (now - ts >= TAG_DEDUP_WINDOW_MS) {
        recentPushMemoryMap.delete(k);
      }
    }
  }
  return false;
}

const SYS_NOTIF_CACHE_KEY = 'atrios_sys_notif_cache_v1';

function readSysNotifCache(): Record<string, string> {
  try {
    const raw = localStorage.getItem(SYS_NOTIF_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeSysNotifCache(cache: Record<string, string>) {
  try {
    const entries = Object.entries(cache);
    const trimmed = entries.length > 150 ? Object.fromEntries(entries.slice(-120)) : cache;
    localStorage.setItem(SYS_NOTIF_CACHE_KEY, JSON.stringify(trimmed));
  } catch {}
}

async function translateViaPublicGoogleClient(
  txt: string,
  targetShort: string,
  sourceLang = 'pt'
): Promise<string> {
  if (!txt || !txt.trim()) return '';
  const sl = sourceLang && sourceLang !== 'auto' ? sourceLang.split('-')[0] : 'auto';
  const tl = targetShort === 'zh' ? 'zh-CN' : targetShort;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(txt)}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return '';
    const data = await res.json();
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const joined = data[0]
        .map((chunk: any) => (Array.isArray(chunk) && typeof chunk[0] === 'string' ? chunk[0] : ''))
        .join('')
        .trim();
      if (joined && joined.toLowerCase() !== txt.trim().toLowerCase()) {
        return joined;
      }
    }
  } catch {
    // ignore
  } finally {
    clearTimeout(timer);
  }
  return '';
}

export async function translateSystemNotificationPair(
  title: string,
  body: string,
  targetLocale?: string,
  sourceLang = 'pt'
): Promise<{ title: string; body: string }> {
  const resolved = (targetLocale || resolveDeviceLocale() || 'pt-PT').trim();
  const lower = resolved.toLowerCase();
  if (lower.startsWith('pt')) {
    return { title, body };
  }

  const shortLang = lower.split('-')[0];
  if (sourceLang !== 'auto' && String(sourceLang).toLowerCase().startsWith(shortLang)) {
    return { title, body };
  }

  const cache = readSysNotifCache();
  const titleKey = `${shortLang}::${title}`;
  const bodyKey = `${shortLang}::${body}`;
  const cachedTitle = cache[titleKey];
  const cachedBody = cache[bodyKey];

  if ((!title || cachedTitle) && (!body || cachedBody)) {
    return {
      title: cachedTitle || title,
      body: cachedBody || body
    };
  }

  const translateField = async (txt: string, cKey: string): Promise<string> => {
    if (!txt || !txt.trim()) return txt;
    if (cache[cKey]) return cache[cKey];
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const resp = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: txt,
            sourceLang: sourceLang || 'pt',
            targetLang: shortLang,
            context: 'notification'
          }),
          signal: controller.signal
        }).finally(() => clearTimeout(timer));

        const ctype = (resp.headers.get('content-type') || '').toLowerCase();
        if (!resp.ok || resp.redirected || !ctype.includes('application/json')) {
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 200));
            continue;
          }
          break;
        }
        const json = await resp.json();
        const translated = typeof json?.translatedText === 'string' ? json.translatedText.trim() : '';
        const sameAsSource =
          !shortLang.startsWith('pt') &&
          /[a-zA-Z]{2,}/.test(txt) &&
          translated.toLowerCase() === txt.trim().toLowerCase();
        if (translated && json?.engine !== 'fallback' && !sameAsSource) {
          cache[cKey] = translated;
          writeSysNotifCache(cache);
          return translated;
        }
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 200));
          continue;
        }
      } catch {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 200));
          continue;
        }
      }
    }

    const clientFallback = await translateViaPublicGoogleClient(txt, shortLang, sourceLang || 'pt');
    if (clientFallback) {
      cache[cKey] = clientFallback;
      writeSysNotifCache(cache);
      return clientFallback;
    }

    return txt;
  };

  try {
    const [finalTitle, finalBody] = await Promise.race([
      Promise.all([translateField(title, titleKey), translateField(body, bodyKey)]),
      new Promise<[string, string]>((resolve) => setTimeout(() => resolve([title, body]), 9000))
    ]);
    return { title: finalTitle, body: finalBody };
  } catch {
    return { title, body };
  }
}

function dispatchLocalizedPushOutput(finalTitle: string, finalBody: string, data?: any) {
  const notificationTag =
    (data?.tag && String(data.tag).trim()) ||
    getDeterministicPushTag(finalTitle, finalBody);

  // 0. Reproduzir toque sonoro de notificação uma única vez (respeitando silêncio configurado)
  playNotificationChime();

  // 1. Disparar o balão informativo in-app (já localizado para evitar retradução e sem som duplicado)
  try {
    window.dispatchEvent(
      new CustomEvent('in_app_push_toast', {
        detail: {
          id: String(Date.now() + Math.random()),
          title: finalTitle,
          body: finalBody,
          data: { ...(data || {}), alreadyLocalized: true },
          alreadyLocalized: true,
          alreadyPlayedSound: true,
          targetLocale: data?.targetLocale || undefined,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      })
    );
  } catch (err) {
    console.error('Erro ao disparar balão in-app:', err);
  }

  // 2. Disparar notificação nativa na barra do sistema do telemóvel/computador (exceto em eco puramente visual)
  if (!data?.inAppOnly && typeof window !== 'undefined' && 'Notification' in window) {
    const showDeviceNotification = async () => {
      const notificationOptions: any = {
        body: finalBody,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        vibrate: [200, 100, 200, 100, 300],
        tag: notificationTag,
        renotify: true,
        requireInteraction: false,
        data: data || {
          dateOfArrival: Date.now(),
          url: '/'
        }
      };

      const simpleOptions = {
        body: finalBody,
        icon: '/pwa-192x192.png',
        tag: notificationTag,
        data: notificationOptions.data
      };

      if ('serviceWorker' in navigator) {
        try {
          const existingReg = (await navigator.serviceWorker.getRegistration('/')) || (await navigator.serviceWorker.getRegistration());
          const reg = existingReg?.active
            ? existingReg
            : await Promise.race<ServiceWorkerRegistration | null>([
                navigator.serviceWorker.ready.catch(() => null),
                new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500))
              ]);
          if (reg && typeof reg.showNotification === 'function') {
            try {
              await reg.showNotification(finalTitle, notificationOptions);
              return;
            } catch {
              await reg.showNotification(finalTitle, simpleOptions);
              return;
            }
          }
        } catch {
          // Fall through to window Notification
        }
      }

      try {
        new Notification(finalTitle, notificationOptions);
      } catch {
        try {
          new Notification(finalTitle, simpleOptions);
        } catch {}
      }
    };

    if (Notification.permission === 'granted') {
      void showDeviceNotification();
    } else if (Notification.permission === 'default') {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') {
          void showDeviceNotification();
        }
      }).catch(() => {});
    }
  }
}

export function isUntranslatedLatinMatch(
  pre: { title?: string; body?: string } | null | undefined,
  rawTitle: string,
  rawBody: string,
  targetLocale?: string
): boolean {
  if (!pre || (!pre.title && !pre.body)) return false;
  const shortLang = String(targetLocale || '').trim().toLowerCase().split('-')[0];
  if (!shortLang || shortLang.startsWith('pt')) return false;
  if (!/[a-zA-Z]{2,}/.test(`${rawTitle || ''} ${rawBody || ''}`)) return false;
  const pTitle = String(pre.title || '').trim().toLowerCase();
  const pBody = String(pre.body || '').trim().toLowerCase();
  const rTitle = String(rawTitle || '').trim().toLowerCase();
  const rBody = String(rawBody || '').trim().toLowerCase();
  return (!rTitle || pTitle === rTitle) && (!rBody || pBody === rBody);
}

/**
 * Triggers both in-app toast AND native device notification bar push
 */
export function triggerPushNotificationSubmit(title: string, body: string, data?: any) {
  if (typeof window === 'undefined' || !title || !body) return;

  // Desduplicação entre Realtime, FCM e chamadas locais sem bloquear entregas em segundo plano/app fechado
  if (isDuplicateClientPush(title, body, data)) {
    return;
  }

  const activeLocale = data?.targetLocale || resolveDeviceLocale();
  const shortLang = activeLocale.toLowerCase().split('-')[0];
  let transMap = data?.translations;
  if (typeof transMap === 'string') {
    try { transMap = JSON.parse(transMap); } catch { transMap = null; }
  }
  const preTranslated = transMap?.[activeLocale] || transMap?.[shortLang] || transMap?.[activeLocale.toLowerCase()];
  if (preTranslated && (preTranslated.title || preTranslated.body) && !isUntranslatedLatinMatch(preTranslated, title, body, activeLocale)) {
    dispatchLocalizedPushOutput(preTranslated.title || title, preTranslated.body || body, {
      ...(data || {}),
      alreadyLocalized: true
    });
    return;
  }

  const skipTranslate = Boolean(data?.alreadyLocalized) || activeLocale.toLowerCase().startsWith('pt');

  if (skipTranslate) {
    dispatchLocalizedPushOutput(title, body, data);
    return;
  }

  void translateSystemNotificationPair(title, body, activeLocale, data?.sourceLang || 'pt').then((loc) => {
    dispatchLocalizedPushOutput(loc.title || title, loc.body || body, {
      ...(data || {}),
      alreadyLocalized: true
    });
  });
}

