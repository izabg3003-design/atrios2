const LANGUAGE_CODE_MAP: Record<string, string> = {
  'pt-BR': 'pt',
  'pt-PT': 'pt',
  'en-US': 'en',
  'en-GB': 'en',
  'fr-FR': 'fr',
  'it-IT': 'it',
  'es-ES': 'es',
  'ru-RU': 'ru',
  'uk-UA': 'uk',
  'de-DE': 'de',
  'nl-NL': 'nl',
  'ro-RO': 'ro',
  'hi-IN': 'hi',
  'bn-BD': 'bn'
};

export const normalizeChatLang = (locale?: string): string => {
  if (!locale || locale === 'auto') return 'auto';
  return LANGUAGE_CODE_MAP[locale] || locale.trim().toLowerCase().split('-')[0] || 'pt';
};

const CHAT_TRANSLATION_STORAGE_KEY = 'atrios_chat_translations_v2';
const LEGACY_CHAT_TRANSLATION_STORAGE_KEY = 'atrios_chat_translations';
const chatTranslationMemCache = new Map<string, string>();
const chatTranslationInFlight = new Map<string, Promise<string>>();

function loadStoredChatTranslations(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    if (localStorage.getItem(LEGACY_CHAT_TRANSLATION_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_CHAT_TRANSLATION_STORAGE_KEY);
    }
    const raw = localStorage.getItem(CHAT_TRANSLATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function persistChatTranslation(cacheKey: string, value: string) {
  chatTranslationMemCache.set(cacheKey, value);
  if (typeof window === 'undefined') return;
  try {
    const stored = loadStoredChatTranslations();
    stored[cacheKey] = value;
    const keys = Object.keys(stored);
    if (keys.length > 300) {
      for (let i = 0; i < keys.length - 300; i++) {
        delete stored[keys[i]];
      }
    }
    localStorage.setItem(CHAT_TRANSLATION_STORAGE_KEY, JSON.stringify(stored));
  } catch {}
}

export const getCachedChatTranslation = (msgId: string, targetLocale: string, text?: string): string | undefined => {
  if (!msgId || !targetLocale) return undefined;
  const targetShort = normalizeChatLang(targetLocale);
  const textSig = text ? text.trim().slice(0, 48) : '';
  const cacheKey = `${msgId}::${targetShort}::${textSig}`;
  const cleanOriginal = text ? text.trim().toLowerCase() : '';
  const ptWordSignals = /^(ol[aá]|oi|sim|n[aã]o|obrigad[oa]|tudo|bom|boa|ajuda|desculp[ae])$/i;
  const isSuspiciousIdentical = (val: string) =>
    Boolean(
      targetShort !== 'pt' &&
      cleanOriginal &&
      val.trim().toLowerCase() === cleanOriginal &&
      (cleanOriginal.includes(' ') || /[ãõç]/i.test(cleanOriginal) || ptWordSignals.test(cleanOriginal))
    );

  if (chatTranslationMemCache.has(cacheKey)) {
    const cached = chatTranslationMemCache.get(cacheKey)!;
    if (!isSuspiciousIdentical(cached)) return cached;
    chatTranslationMemCache.delete(cacheKey);
  }
  const stored = loadStoredChatTranslations();
  if (stored[cacheKey]) {
    if (!isSuspiciousIdentical(stored[cacheKey])) {
      chatTranslationMemCache.set(cacheKey, stored[cacheKey]);
      return stored[cacheKey];
    }
  }
  return undefined;
};

interface TranslateMetaResult {
  translatedText: string;
  engine: string;
  ok: boolean;
}

const isClientTranslationEffective = (
  original: string,
  candidate: string,
  sourceShort: string,
  targetShort: string
): boolean => {
  const c = (candidate || '').trim();
  const orig = (original || '').trim();
  if (!c || !orig) return false;
  if (sourceShort !== 'auto' && sourceShort === targetShort) return true;
  if (c.toLowerCase() !== orig.toLowerCase()) return true;
  if (!/[\p{L}]/u.test(orig)) return true;
  if (/[ãõçÃÕÇ]/.test(orig) && targetShort !== 'pt') return false;
  const ptSignals = /\b(ol[aá]|oi|tudo|bom|boa|dia|tarde|noite|bem|como|posso|ajudar|ajuda|obrigad[oa]|sim|n[aã]o|voc[eê]|preciso|aqui|por favor|desculp[ae])\b/i;
  if (ptSignals.test(orig) && targetShort !== 'pt') return false;
  const words = orig.split(/\s+/).filter(Boolean);
  return words.length <= 2;
};

const translateViaPublicGoogleClient = async (
  text: string,
  sourceShort: string,
  targetShort: string
): Promise<string | null> => {
  const trySingle = async (sl: string): Promise<string | null> => {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(targetShort)}&dt=t&q=${encodeURIComponent(text)}`;
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 2800) : null;
      const resp = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (!resp.ok) return null;
      const data = await resp.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const joined = data[0]
          .map((item: any) => (Array.isArray(item) && typeof item[0] === 'string' ? item[0] : ''))
          .join('')
          .trim();
        return joined || null;
      }
      return null;
    } catch {
      return null;
    }
  };

  let translated = await trySingle(sourceShort || 'auto');
  if (
    (!translated || !isClientTranslationEffective(text, translated, sourceShort, targetShort)) &&
    (!sourceShort || sourceShort === 'auto') &&
    targetShort !== 'pt'
  ) {
    const ptRetry = await trySingle('pt');
    if (ptRetry && isClientTranslationEffective(text, ptRetry, 'pt', targetShort)) {
      translated = ptRetry;
    }
  }
  if (translated && isClientTranslationEffective(text, translated, sourceShort, targetShort)) {
    return translated;
  }
  return null;
};

const translateMessageWithMeta = async (
  text: string,
  targetLocale: string,
  sourceLocale: string = 'auto',
  context: 'general' | 'construction' | 'notification' = 'general'
): Promise<TranslateMetaResult> => {
  if (!text || !text.trim()) {
    return { translatedText: text, engine: 'empty', ok: true };
  }

  const cleanText = text.trim();
  const targetShort = normalizeChatLang(targetLocale);
  const sourceShort = normalizeChatLang(sourceLocale);

  if (sourceShort !== 'auto' && sourceShort === targetShort) {
    return { translatedText: cleanText, engine: 'same-lang', ok: true };
  }

  try {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: cleanText,
        sourceLang: sourceShort,
        targetLang: targetShort,
        context
      }),
      ...(controller ? { signal: controller.signal } : {})
    });
    if (timer) clearTimeout(timer);

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (response.ok && !response.redirected && contentType.includes('application/json')) {
      const data = await response.json();
      const candidate = data?.translatedText ? String(data.translatedText).trim() : '';
      const engine = String(data?.engine || 'unknown');
      if (
        candidate &&
        engine !== 'fallback' &&
        isClientTranslationEffective(cleanText, candidate, sourceShort, targetShort)
      ) {
        return {
          translatedText: candidate,
          engine,
          ok: true
        };
      }
    }
  } catch (error) {
    console.warn('[translateMessage Error] Falha ao traduzir via API, tentando contingência direta:', error);
  }

  const directGoogle = await translateViaPublicGoogleClient(cleanText, sourceShort, targetShort);
  if (directGoogle) {
    return {
      translatedText: directGoogle,
      engine: 'client-google-translate',
      ok: true
    };
  }

  return { translatedText: cleanText, engine: 'fallback', ok: false };
};

export const translateMessage = async (
  text: string,
  targetLocale: string,
  sourceLocale: string = 'auto',
  context: 'general' | 'construction' | 'notification' = 'general'
): Promise<string> => {
  const res = await translateMessageWithMeta(text, targetLocale, sourceLocale, context);
  return res.translatedText;
};

export const translateChatMessageCached = async (
  msgId: string,
  text: string,
  targetLocale: string,
  sourceLocale: string = 'auto'
): Promise<string> => {
  if (!text || !text.trim()) return text;
  const cleanText = text.trim();
  const targetShort = normalizeChatLang(targetLocale);
  const sourceShort = normalizeChatLang(sourceLocale);

  if (sourceShort !== 'auto' && sourceShort === targetShort) {
    return cleanText;
  }

  const cacheKey = `${msgId}::${targetShort}::${cleanText.slice(0, 48)}`;
  const cached = getCachedChatTranslation(msgId, targetLocale, cleanText);
  if (cached) return cached;

  const existingPromise = chatTranslationInFlight.get(cacheKey);
  if (existingPromise) return existingPromise;

  const run = translateMessageWithMeta(cleanText, targetLocale, sourceLocale, 'general')
    .then((res) => {
      const finalTxt = res.translatedText?.trim() || cleanText;
      const shouldCache =
        res.ok &&
        res.engine !== 'fallback' &&
        finalTxt.length > 0 &&
        isClientTranslationEffective(cleanText, finalTxt, sourceShort, targetShort);
      if (shouldCache) {
        persistChatTranslation(cacheKey, finalTxt);
      }
      return finalTxt;
    })
    .finally(() => {
      chatTranslationInFlight.delete(cacheKey);
    });

  chatTranslationInFlight.set(cacheKey, run);
  return run;
};