const LANGUAGE_CODE_MAP: Record<string, string> = {
  'pt-BR': 'pt',
  'pt-PT': 'pt',
  'en-US': 'en',
  'fr-FR': 'fr',
  'it-IT': 'it',
  'es-ES': 'es',
  'ru-RU': 'ru',
  'uk-UA': 'uk',
  'de-DE': 'de',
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
  const isSuspiciousIdentical = (val: string) =>
    Boolean(cleanOriginal && cleanOriginal.includes(' ') && val.trim().toLowerCase() === cleanOriginal);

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

const translateMessageWithMeta = async (
  text: string,
  targetLocale: string,
  sourceLocale: string = 'auto',
  context: 'general' | 'construction' | 'notification' = 'general'
): Promise<TranslateMetaResult> => {
  if (!text || !text.trim()) {
    return { translatedText: text, engine: 'empty', ok: true };
  }

  const targetShort = normalizeChatLang(targetLocale);
  const sourceShort = normalizeChatLang(sourceLocale);

  if (sourceShort !== 'auto' && sourceShort === targetShort) {
    return { translatedText: text.trim(), engine: 'same-lang', ok: true };
  }

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text.trim(),
        sourceLang: sourceShort,
        targetLang: targetShort,
        context
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.translatedText) {
        return {
          translatedText: String(data.translatedText).trim(),
          engine: String(data.engine || 'unknown'),
          ok: true
        };
      }
    }
  } catch (error) {
    console.warn('[translateMessage Error] Falha ao traduzir via API, usando texto original:', error);
  }

  return { translatedText: text, engine: 'fallback', ok: false };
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
      const shouldCache = res.ok && res.engine !== 'fallback' && finalTxt.length > 0;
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