// Service Worker Unificado para Átrios App (v1.3.19)
// Suporta PWA (Caching), Web Push Padrão (VAPID) e Firebase Cloud Messaging (FCM) em Segundo Plano (App Fechado)
const SW_VERSION = '1.3.19';

const TAG_DEDUP_WINDOW_MS = 60000;
const CONTENT_DEDUP_WINDOW_MS = 2500;
const recentNotificationsMap = new Map();
const inFlightClaimKeys = new Set();
const inFlightClaimPromises = new Map();

const SW_LOCALE_DB = 'atrios_sw_prefs';
const SW_LOCALE_STORE = 'prefs';
const SW_LOCALE_CACHE = 'atrios-locale-v1';
let swCachedLocale = '';
const swTranslationCache = new Map();

function buildPerDispatchFallbackTag() {
  return 'atrios-push-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

function normalizeSwLang(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const clean = raw.trim().toLowerCase();
  if (!clean || clean === 'auto') return '';
  if (clean === 'pt-br' || clean === 'pt_br') return 'pt-BR';
  if (clean.startsWith('pt')) return 'pt';
  if (clean.startsWith('zh')) return 'zh-CN';
  return clean.split('-')[0];
}

function readLocaleFromIDB() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve('');
      const req = indexedDB.open(SW_LOCALE_DB, 1);
      req.onupgradeneeded = (e) => {
        try {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(SW_LOCALE_STORE)) {
            db.createObjectStore(SW_LOCALE_STORE);
          }
        } catch {}
      };
      req.onsuccess = (e) => {
        try {
          const db = e.target.result;
          const tx = db.transaction(SW_LOCALE_STORE, 'readonly');
          const store = tx.objectStore(SW_LOCALE_STORE);
          const getReq = store.get('locale');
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
}

function writeLocaleToIDB(locale) {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined' || !locale) return resolve();
      const req = indexedDB.open(SW_LOCALE_DB, 1);
      req.onupgradeneeded = (e) => {
        try {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(SW_LOCALE_STORE)) {
            db.createObjectStore(SW_LOCALE_STORE);
          }
        } catch {}
      };
      req.onsuccess = (e) => {
        try {
          const db = e.target.result;
          const tx = db.transaction(SW_LOCALE_STORE, 'readwrite');
          const store = tx.objectStore(SW_LOCALE_STORE);
          store.put(locale, 'locale');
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

async function setSwDeviceLocale(locale, options = {}) {
  if (!locale || typeof locale !== 'string') return;
  const clean = locale.trim();
  if (!clean) return;
  const preserveNonPtIfPt = Boolean(options && options.preserveNonPtIfPt);
  if (preserveNonPtIfPt && normalizeSwLang(clean).startsWith('pt')) {
    const existingIdb = await readLocaleFromIDB();
    if (existingIdb && !normalizeSwLang(existingIdb).startsWith('pt')) {
      swCachedLocale = existingIdb;
      return;
    }
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(SW_LOCALE_CACHE);
        const match = await cache.match('/_atrios_locale');
        if (match) {
          const cachedTxt = (await match.text()).trim();
          if (cachedTxt && !normalizeSwLang(cachedTxt).startsWith('pt')) {
            swCachedLocale = cachedTxt;
            return;
          }
        }
      } catch {}
    }
  }
  swCachedLocale = clean;
  const tasks = [writeLocaleToIDB(clean)];
  if (typeof caches !== 'undefined') {
    tasks.push(
      caches
        .open(SW_LOCALE_CACHE)
        .then((cache) => cache.put('/_atrios_locale', new Response(clean, { headers: { 'Content-Type': 'text/plain' } })))
        .catch(() => {})
    );
  }
  await Promise.all(tasks);
}

async function readLocaleFromClients(additionalData) {
  try {
    if (!self.clients || typeof self.clients.matchAll !== 'function' || typeof MessageChannel === 'undefined') {
      return { locale: '', isMaster: false };
    }
    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (!clientList || clientList.length === 0) return { locale: '', isMaster: false };

    const replies = await Promise.race([
      new Promise((resolve) => {
        const collected = [];
        let remaining = clientList.length;
        const maybeDone = () => {
          remaining -= 1;
          if (remaining <= 0) resolve(collected);
        };

        clientList.forEach((client) => {
          try {
            const channel = new MessageChannel();
            channel.port1.onmessage = (evt) => {
              const d = evt?.data;
              if (d && typeof d.locale === 'string' && d.locale.trim()) {
                collected.push({
                  locale: d.locale.trim(),
                  view: String(d.view || '').toLowerCase().trim(),
                  companyId: String(d.companyId || '').toLowerCase().trim(),
                  focused: Boolean(client.focused)
                });
              }
              maybeDone();
            };
            client.postMessage({ type: 'GET_LOCALE' }, [channel.port2]);
          } catch {
            maybeDone();
          }
        });
      }),
      new Promise((resolve) => setTimeout(() => resolve([]), 320))
    ]);

    if (!Array.isArray(replies) || replies.length === 0) {
      return { locale: '', isMaster: false };
    }

    const targetAud = String(additionalData?.targetAudience || '').toLowerCase().trim();
    const targetComp = String(additionalData?.companyId || '').toLowerCase().trim();

    if (targetAud === 'master') {
      const masterMatch = replies.find((r) => r.view === 'master');
      if (masterMatch) return { locale: masterMatch.locale, isMaster: true };
    }

    const nonMaster = replies.filter((r) => r.view !== 'master');
    if (targetComp && targetComp !== 'master' && targetComp !== 'guest') {
      const exactComp = nonMaster.find((r) => r.companyId && r.companyId === targetComp);
      if (exactComp) return { locale: exactComp.locale, isMaster: false };
    }

    const focusedNonMaster = nonMaster.find((r) => r.focused);
    if (focusedNonMaster) return { locale: focusedNonMaster.locale, isMaster: false };
    if (nonMaster.length > 0) return { locale: nonMaster[0].locale, isMaster: false };

    return { locale: replies[0].locale, isMaster: replies[0].view === 'master' };
  } catch {
    return { locale: '', isMaster: false };
  }
}

async function fetchTargetLocaleFromServer(data) {
  try {
    const companyId = String(data?.companyId || '').trim();
    const email = String(data?.email || '').trim();
    const phone = String(data?.clientPhone || data?.phone || '').trim();
    const rawTarget = String(data?.targetAudience || '').trim();
    const generalAudiences = new Set([
      'all', 'landing', 'guest', 'free', 'all_premium',
      'premium_monthly', 'premium_annual', 'client', 'clients',
      'users', 'companies', 'master'
    ]);
    const targetCandidate = rawTarget && !generalAudiences.has(rawTarget.toLowerCase()) ? rawTarget : '';
    const effectiveCompanyId = (companyId && companyId !== 'guest' && companyId !== 'master')
      ? companyId
      : (targetCandidate && !targetCandidate.includes('@') && !/^\+?\d{6,}$/.test(targetCandidate.replace(/\D/g, '')) ? targetCandidate : '');
    const effectiveEmail = email || (targetCandidate.includes('@') ? targetCandidate : '');
    const effectivePhone = phone || (!effectiveEmail && targetCandidate.replace(/\D/g, '').length >= 6 ? targetCandidate : '');

    if (!effectiveCompanyId && !effectiveEmail && !effectivePhone) {
      return '';
    }
    const params = new URLSearchParams();
    if (effectiveCompanyId) params.set('companyId', effectiveCompanyId);
    if (effectiveEmail) params.set('email', effectiveEmail);
    if (effectivePhone) params.set('phone', effectivePhone);

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 1600) : null;
    try {
      const origin = (self.location && self.location.origin) ? self.location.origin : '';
      const resp = await fetch(`${origin}/api/push/target-locale?${params.toString()}`, {
        cache: 'no-store',
        credentials: 'same-origin',
        signal: controller ? controller.signal : undefined
      });
      const contentType = (resp.headers && resp.headers.get('content-type')) || '';
      if (!resp.ok || resp.redirected || !contentType.toLowerCase().includes('application/json')) {
        return '';
      }
      const json = await resp.json();
      return typeof json?.locale === 'string' ? json.locale.trim() : '';
    } finally {
      if (timer) clearTimeout(timer);
    }
  } catch {
    return '';
  }
}

async function getSwDeviceLocale(additionalData) {
  const clientInfo = await readLocaleFromClients(additionalData);
  const targetAud = String(additionalData?.targetAudience || '').toLowerCase().trim();
  if (clientInfo.locale && (!clientInfo.isMaster || targetAud === 'master')) {
    if (clientInfo.locale !== swCachedLocale) {
      await setSwDeviceLocale(clientInfo.locale).catch(() => {});
    }
    return clientInfo.locale;
  }

  let storedLoc = '';
  const idbVal = await readLocaleFromIDB();
  if (idbVal) {
    swCachedLocale = idbVal;
    storedLoc = idbVal;
  }

  if (!storedLoc && typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(SW_LOCALE_CACHE);
      const match = await cache.match('/_atrios_locale');
      if (match) {
        const txt = (await match.text()).trim();
        if (txt) {
          swCachedLocale = txt;
          storedLoc = txt;
        }
      }
    } catch {}
  }

  if (!storedLoc && swCachedLocale) {
    storedLoc = swCachedLocale;
  }

  // Se o dispositivo tiver um IDB vazio ou legado 'pt-PT', consultar o idioma real da conta no servidor antes de aceitar PT
  if (!storedLoc || storedLoc.toLowerCase().startsWith('pt')) {
    const serverLoc = await fetchTargetLocaleFromServer(additionalData);
    if (serverLoc && (!storedLoc || !serverLoc.toLowerCase().startsWith('pt'))) {
      await setSwDeviceLocale(serverLoc).catch(() => {});
      return serverLoc;
    }
  }

  if (storedLoc) return storedLoc;

  return clientInfo.locale || '';
}

function isSuspiciousUntranslatedInSw(cleanText, candidate, targetLang) {
  const tl = String(targetLang || '').toLowerCase();
  if (!candidate || tl.startsWith('pt')) return false;
  if (candidate.toLowerCase() !== cleanText.toLowerCase()) return false;
  const words = cleanText.trim().split(/\s+/).filter(Boolean);
  const isNonLatin = ['hi', 'bn', 'ru', 'uk', 'ar', 'zh-cn', 'zh'].includes(tl);
  if (isNonLatin) {
    if (!/[a-zA-Z]{2,}/.test(cleanText)) return false;
    const normWords = words
      .map((w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''))
      .filter(Boolean);
    return !(normWords.length > 0 && normWords.length <= 2 && normWords.every((w) => w === 'atrios' || w.length <= 3));
  }
  if (/[ãõçÃÕÇ]/.test(cleanText)) return true;
  const ptSignalRegex = /\b(você|vocês|não|sim|olá|novo|nova|novos|novas|orçamento|orçamentos|mensagem|mensagens|usuário|usuários|utilizador|utilizadores|atualização|atualizações|pedido|pedidos|obrigado|obrigada|parabéns|atenção|agora|seu|sua|seus|suas|para|com|está|estão|foi|será|aqui|bem-vindo|notificação|notificações)\b/i;
  if (ptSignalRegex.test(cleanText)) return true;
  return words.length > 2;
}

async function translateFieldViaPublicGoogleInSw(cleanText, sourceLang, targetLang) {
  const sl = normalizeSwLang(sourceLang) || 'pt';
  const tl = normalizeSwLang(targetLang) || 'en';
  if (!tl || sl === tl) return '';

  const runDirect = async (src) => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 2200) : null;
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(src)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(cleanText)}`;
      const resp = await fetch(url, { signal: controller ? controller.signal : undefined });
      if (!resp.ok) return '';
      const data = await resp.json();
      if (!Array.isArray(data) || !Array.isArray(data[0])) return '';
      const parts = data[0].map((item) => (Array.isArray(item) ? item[0] : '')).filter((p) => typeof p === 'string' && p.length > 0);
      return parts.join('').trim();
    } catch {
      return '';
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  let out = await runDirect(sl);
  if ((!out || isSuspiciousUntranslatedInSw(cleanText, out, tl)) && sl === 'auto' && !tl.startsWith('pt')) {
    const retried = await runDirect('pt');
    if (retried) out = retried;
  }
  if (out && !isSuspiciousUntranslatedInSw(cleanText, out, tl)) {
    return out;
  }
  return '';
}

async function translateFieldInSw(text, sourceLang, targetLang) {
  if (!text || !String(text).trim()) return text;
  const cleanText = String(text).trim();
  const cacheKey = `${targetLang}::${cleanText}`;
  if (swTranslationCache.has(cacheKey)) {
    return swTranslationCache.get(cacheKey);
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 2600) : null;
  try {
    const origin = (self.location && self.location.origin) ? self.location.origin : '';
    const resp = await fetch(`${origin}/api/translate`, {
      method: 'POST',
      cache: 'no-store',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText,
        sourceLang: sourceLang || 'pt',
        targetLang,
        context: 'notification'
      }),
      signal: controller ? controller.signal : undefined
    });
    const contentType = (resp.headers && resp.headers.get('content-type')) || '';
    if (resp.ok && !resp.redirected && contentType.toLowerCase().includes('application/json')) {
      const json = await resp.json();
      const translated = typeof json?.translatedText === 'string' ? json.translatedText.trim() : '';
      const suspicious = isSuspiciousUntranslatedInSw(cleanText, translated, targetLang);
      if (translated && !suspicious && (json?.engine !== 'fallback' || translated.toLowerCase() !== cleanText.toLowerCase())) {
        swTranslationCache.set(cacheKey, translated);
        if (swTranslationCache.size > 100) {
          const first = swTranslationCache.keys().next().value;
          if (first) swTranslationCache.delete(first);
        }
        return translated;
      }
    }
  } catch {
  } finally {
    if (timer) clearTimeout(timer);
  }

  // Contingency direct public translation if app backend is unreachable or behind proxy cookie-check redirect
  const directTranslated = await translateFieldViaPublicGoogleInSw(cleanText, sourceLang || 'pt', targetLang);
  if (directTranslated) {
    swTranslationCache.set(cacheKey, directTranslated);
    if (swTranslationCache.size > 100) {
      const first = swTranslationCache.keys().next().value;
      if (first) swTranslationCache.delete(first);
    }
    return directTranslated;
  }

  return text;
}

function isUntranslatedLatinInSw(pre, rawTitle, rawBody, shortLang) {
  if (!shortLang || shortLang.startsWith('pt')) return false;
  if (!/[a-zA-Z]{2,}/.test((rawTitle || '') + ' ' + (rawBody || ''))) return false;
  const pTitle = String((pre && pre.title) || '').trim().toLowerCase();
  const pBody = String((pre && pre.body) || '').trim().toLowerCase();
  const rTitle = String(rawTitle || '').trim().toLowerCase();
  const rBody = String(rawBody || '').trim().toLowerCase();
  return (!rTitle || pTitle === rTitle) && (!rBody || pBody === rBody);
}

async function resolveSwLocalizedContent(rawTitle, rawBody, data) {
  const skip =
    data?.skipTranslation === true ||
    data?.skipTranslation === '1' ||
    data?.skipTranslation === 'true';
  if (skip) {
    return { title: rawTitle, body: rawBody };
  }

  const payloadTarget = normalizeSwLang(data?.targetLocale || '');
  const serverTranslated =
    data?.serverTranslated === true ||
    data?.serverTranslated === '1' ||
    data?.serverTranslated === 'true';
  let deviceLocale = await getSwDeviceLocale(data);
  let shortLang = normalizeSwLang(deviceLocale);

  // Nunca reverter uma notificação já traduzida pelo servidor para outro idioma (ex: hi, bn, ru, es)
  // de volta para Português apenas porque o navegador guardou 'pt-PT' por defeito anteriormente.
  if (payloadTarget && !payloadTarget.startsWith('pt') && serverTranslated && (!shortLang || shortLang.startsWith('pt'))) {
    const liveClient = await readLocaleFromClients(data);
    const liveShort = normalizeSwLang(liveClient?.locale || '');
    if (liveShort && !liveShort.startsWith('pt') && !liveClient?.isMaster) {
      deviceLocale = liveClient.locale;
      shortLang = liveShort;
      void setSwDeviceLocale(liveClient.locale).catch(() => {});
    } else {
      const serverLoc = await fetchTargetLocaleFromServer(data);
      const serverShort = normalizeSwLang(serverLoc);
      if (serverShort && !serverShort.startsWith('pt')) {
        deviceLocale = serverLoc;
        shortLang = serverShort;
        void setSwDeviceLocale(serverLoc).catch(() => {});
      } else {
        return { title: rawTitle, body: rawBody };
      }
    }
  }

  if (!deviceLocale || !shortLang) {
    return { title: rawTitle, body: rawBody };
  }

  // 1. Apenas aceitar diretamente o texto do payload se o servidor confirmou tradução real e diferente para este idioma
  const srcNorm = normalizeSwLang(data?.sourceLang || 'pt');
  const trustedServerMatch =
    payloadTarget &&
    payloadTarget === shortLang &&
    (serverTranslated || (srcNorm && srcNorm === shortLang)) &&
    !isUntranslatedLatinInSw({ title: rawTitle, body: rawBody }, rawTitle, rawBody, shortLang);
  if (trustedServerMatch) {
    return { title: rawTitle, body: rawBody };
  }

  // 2. Verificar mapa de traduções pré-carregado no payload (descartando entradas idênticas não traduzidas)
  let transMap = data?.translations;
  if (typeof transMap === 'string' && transMap.trim()) {
    try {
      transMap = JSON.parse(transMap);
    } catch {
      transMap = null;
    }
  }
  if (transMap && typeof transMap === 'object') {
    const pre =
      transMap[deviceLocale] ||
      transMap[shortLang] ||
      transMap[deviceLocale.toLowerCase()] ||
      (shortLang === 'pt-BR' ? transMap['pt'] : null) ||
      (shortLang === 'pt' ? transMap['pt-PT'] : null);
    if (pre && (pre.title || pre.body) && !isUntranslatedLatinInSw(pre, rawTitle, rawBody, shortLang)) {
      return {
        title: pre.title || rawTitle,
        body: pre.body || rawBody
      };
    }
  }

  if (shortLang.startsWith('pt') && (!payloadTarget || payloadTarget.startsWith('pt'))) {
    return { title: rawTitle, body: rawBody };
  }

  // 3. Tradução de contingência direta em segundo plano pelo Service Worker para garantir idioma do dispositivo
  const srcLang = (serverTranslated && payloadTarget && !isUntranslatedLatinInSw({ title: rawTitle, body: rawBody }, rawTitle, rawBody, shortLang))
    ? payloadTarget
    : (data?.sourceLang || 'pt');
  const [finalTitle, finalBody] = await Promise.race([
    Promise.all([
      translateFieldInSw(rawTitle, srcLang, shortLang),
      translateFieldInSw(rawBody, srcLang, shortLang)
    ]),
    new Promise((resolve) => setTimeout(() => resolve([rawTitle, rawBody]), 4500))
  ]);

  return {
    title: finalTitle || rawTitle,
    body: finalBody || rawBody
  };
}

function isDuplicateNotification(tag, title, body) {
  const now = Date.now();
  const tagKey = tag ? `tag:${String(tag).trim()}` : '';
  const contentKey = `txt:${(title || '').trim().toLowerCase()}::${(body || '').trim().toLowerCase()}`;

  if (tagKey) {
    const lastTagTime = recentNotificationsMap.get(tagKey) || 0;
    if (now - lastTagTime < TAG_DEDUP_WINDOW_MS) {
      return true;
    }
  }

  const lastContentTime = recentNotificationsMap.get(contentKey) || 0;
  if (now - lastContentTime < CONTENT_DEDUP_WINDOW_MS) {
    return true;
  }

  if (tagKey) {
    recentNotificationsMap.set(tagKey, now);
  }
  recentNotificationsMap.set(contentKey, now);

  if (recentNotificationsMap.size > 80) {
    for (const [k, ts] of recentNotificationsMap.entries()) {
      if (now - ts >= TAG_DEDUP_WINDOW_MS) {
        recentNotificationsMap.delete(k);
      }
    }
  }
  return false;
}

function showSafeNotification(title, options) {
  return self.registration.showNotification(title, options).catch((err) => {
    console.warn('[SW] Fallback showNotification devido a erro nas opções:', err?.message || err);
    return self.registration.showNotification(title, {
      body: options.body || '',
      icon: '/pwa-192x192.png',
      tag: options.tag || buildPerDispatchFallbackTag(),
      data: options.data || { url: '/' }
    });
  });
}

function handleForceUpdateIfNeeded(additionalData, payloadType) {
  if (
    additionalData?.type === 'FORCE_UPDATE' ||
    additionalData?.type === 'app_update' ||
    payloadType === 'FORCE_UPDATE' ||
    additionalData?.forceUpdate === true ||
    additionalData?.forceUpdate === 'true'
  ) {
    console.log('[SW Push] Ordem de atualização remota do app recebida em segundo plano');
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== SW_LOCALE_CACHE).map((k) => caches.delete(k))))
        .catch(() => {});
    }
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'FORCE_UPDATE', version: additionalData?.version });
        });
      })
      .catch(() => {});
  }
}

async function dispatchSwBackgroundNotification({ rawTitle, rawBody, icon, explicitTag, additionalData, payloadType }) {
  const claimKey = explicitTag
    ? `tag:${String(explicitTag).trim()}`
    : `raw:${(rawTitle || '').trim().toLowerCase()}::${(rawBody || '').trim().toLowerCase()}`;

  if (inFlightClaimPromises.has(claimKey)) {
    return await inFlightClaimPromises.get(claimKey);
  }

  if (inFlightClaimKeys.has(claimKey)) {
    console.log('[SW] Notificação em processamento simultâneo ignorada:', rawTitle);
    return;
  }

  if (explicitTag && recentNotificationsMap.has(`tag:${String(explicitTag).trim()}`)) {
    const ts = recentNotificationsMap.get(`tag:${String(explicitTag).trim()}`) || 0;
    if (Date.now() - ts < TAG_DEDUP_WINDOW_MS) {
      console.log('[SW] Push duplicado por tag ignorado:', rawTitle);
      return;
    }
  }

  inFlightClaimKeys.add(claimKey);
  const runPromise = (async () => {
    try {
      handleForceUpdateIfNeeded(additionalData, payloadType);

      const localized = await resolveSwLocalizedContent(rawTitle, rawBody, additionalData);
      const title = localized.title || rawTitle;
      const body = localized.body || rawBody;
      const finalTag = explicitTag || buildPerDispatchFallbackTag();

      if (isDuplicateNotification(explicitTag, title, body)) {
        console.log('[SW] Push duplicado ignorado:', title);
        return;
      }

      const options = {
        body: body,
        icon: icon || '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        vibrate: [200, 100, 200, 100, 300],
        tag: finalTag,
        renotify: true,
        requireInteraction: true,
        data: additionalData || { url: '/' }
      };

      console.log('[SW] Exibindo notificação no SO (App Fechado / Segundo Plano):', title);
      return await showSafeNotification(title, options);
    } catch (swErr) {
      console.warn('[SW] Erro inesperado ao processar notificação em segundo plano; usando fallback imediato:', swErr);
      return await showSafeNotification(rawTitle || 'Átrios App', {
        body: rawBody || 'Nova atualização.',
        icon: icon || '/pwa-192x192.png',
        tag: explicitTag || buildPerDispatchFallbackTag(),
        renotify: true,
        data: additionalData || { url: '/' }
      });
    } finally {
      inFlightClaimKeys.delete(claimKey);
      inFlightClaimPromises.delete(claimKey);
    }
  })();
  inFlightClaimPromises.set(claimKey, runPromise);
  return await runPromise;
}

try {
  importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

  // 1. Inicializar Firebase no Service Worker com as credenciais do projeto Átrios
  firebase.initializeApp({
    apiKey: "AIzaSyBZAyIZFSzqGwQkq853PA6yueVBkRYrDVg",
    authDomain: "pushbuild-164d9.firebaseapp.com",
    projectId: "pushbuild-164d9",
    storageBucket: "pushbuild-164d9.firebasestorage.app",
    messagingSenderId: "387301085750",
    appId: "1:387301085750:web:75a9b5c338eafeeb66fe97",
    measurementId: "G-2GE58ZJNWH"
  });

  const messaging = firebase.messaging();

  // 2. Lidar com mensagens FCM em segundo plano (quando o app está fechado no telemóvel/PC)
  messaging.onBackgroundMessage((payload) => {
    console.log('[FCM SW] Recebida mensagem FCM em segundo plano:', payload);

    const rawTitle = payload.notification?.title || payload.data?.title || 'Átrios App';
    const rawBody = payload.notification?.body || payload.data?.body || 'Nova notificação recebida.';
    const explicitTag = payload.data?.tag || payload.notification?.tag || '';

    return dispatchSwBackgroundNotification({
      rawTitle,
      rawBody,
      icon: payload.notification?.icon || payload.data?.icon || '/pwa-192x192.png',
      explicitTag,
      additionalData: payload.data || payload,
      payloadType: payload.data?.type
    });
  });
} catch (e) {
  console.warn('[FCM SW] Falha ao carregar scripts compat do Firebase:', e);
}

// 3. Suporte PWA (Ciclo de vida e cache básico)
self.addEventListener('install', () => {
  console.log('[SW] PWA Instalado');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[SW] PWA Ativado - Limpando caches antigos e assumindo controle');
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      typeof caches !== 'undefined'
        ? caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SW_LOCALE_CACHE).map((k) => caches.delete(k))))
        : Promise.resolve()
    ])
  );
});

// Listener de mensagens enviadas pela aplicação cliente
self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data.type === 'SET_LOCALE' && event.data.locale) {
    event.waitUntil(
      setSwDeviceLocale(event.data.locale, {
        preserveNonPtIfPt: Boolean(event.data.preserveNonPtIfPt)
      })
    );
  }
  if (event.data.type === 'CLEAR_CACHES' || event.data.type === 'FORCE_UPDATE') {
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== SW_LOCALE_CACHE).map((k) => caches.delete(k))))
        .catch(() => {});
    }
    self.clients.claim();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(self.location.origin)) return;
  if (event.request.cache === 'only-if-cached' && event.request.mode !== 'same-origin') {
    return;
  }
  event.respondWith(fetch(event.request));
});

// 4. Listener resiliente para eventos Push nativos (VAPID padrão e FCM) em segundo plano / app fechado
self.addEventListener('push', (event) => {
  console.log('[SW] Evento Push nativo recebido:', event);

  const promiseChain = (async () => {
    let payload = null;
    if (event.data) {
      try {
        payload = event.data.json();
      } catch {
        try {
          payload = { body: event.data.text() };
        } catch {
          payload = null;
        }
      }
    }

    let rawTitle = 'Átrios App';
    let rawBody = 'Você tem uma nova atualização.';
    let icon = '/pwa-192x192.png';
    let explicitTag = '';
    let additionalData = {};

    if (payload) {
      if (payload.notification) {
        rawTitle = payload.notification.title || payload.data?.title || rawTitle;
        rawBody = payload.notification.body || payload.data?.body || rawBody;
        icon = payload.notification.icon || payload.data?.icon || icon;
      } else if (payload.data && (payload.data.title || payload.data.body)) {
        rawTitle = payload.data.title || payload.title || rawTitle;
        rawBody = payload.data.body || payload.body || rawBody;
        icon = payload.data.icon || payload.icon || icon;
      } else {
        rawTitle = payload.title || rawTitle;
        rawBody = payload.body || rawBody;
        icon = payload.icon || icon;
      }

      explicitTag = payload.tag || payload.notification?.tag || payload.data?.tag || '';
      additionalData = payload.data || payload;
    }

    return dispatchSwBackgroundNotification({
      rawTitle,
      rawBody,
      icon,
      explicitTag,
      additionalData,
      payloadType: payload?.type
    });
  })();

  event.waitUntil(promiseChain);
});

// 5. Manipulador de clique na notificação para focar ou abrir o app na tela correta
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || event.notification.data?.click_action || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          if ('navigate' in client && targetUrl && targetUrl !== '/') {
            client.navigate(targetUrl).catch(() => {});
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
