import { GoogleGenAI } from "@google/genai";

let genAIClient: GoogleGenAI | null = null;
let geminiQuotaExhaustedUntil = 0;

function getGenAI(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  // Se a cota estiver esgotada recentemente (429/RESOURCE_EXHAUSTED), pular Gemini temporariamente para velocidade máxima
  if (Date.now() < geminiQuotaExhaustedUntil) {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return genAIClient;
}

export interface TranslateRequest {
  text: string;
  sourceLang: string; // e.g. "pt", "en", "fr", "es", "uk", "de", "it", "ro", "ru", "auto"
  targetLang: string; // e.g. "en", "pt", "fr", "es", "uk", "de", "it", "ro", "ru"
  context?: string;   // e.g. "construction", "general"
}

export interface TranslateResponse {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  engine: 'gemini' | 'google-translate' | 'mymemory' | 'fallback';
}

export function normalizeLangCode(lang: string): string {
  if (!lang || lang === 'auto') return 'auto';
  const clean = lang.trim().toLowerCase();
  if (clean === 'pt-br' || clean === 'pt_br') return 'pt-BR';
  if (clean.startsWith('pt')) return 'pt';
  if (clean.startsWith('en')) return 'en';
  if (clean.startsWith('fr')) return 'fr';
  if (clean.startsWith('es')) return 'es';
  if (clean.startsWith('de')) return 'de';
  if (clean.startsWith('it')) return 'it';
  if (clean.startsWith('ro')) return 'ro';
  if (clean.startsWith('ru')) return 'ru';
  if (clean.startsWith('uk')) return 'uk';
  if (clean.startsWith('pl')) return 'pl';
  if (clean.startsWith('ar')) return 'ar';
  if (clean.startsWith('hi')) return 'hi';
  if (clean.startsWith('bn')) return 'bn';
  if (clean.startsWith('nl')) return 'nl';
  if (clean.startsWith('zh')) return 'zh-CN';
  return clean.split('-')[0];
}

const translationCache = new Map<string, { result: TranslateResponse; expiresAt: number }>();
const TRANSLATION_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const inFlightTranslations = new Map<string, Promise<TranslateResponse>>();
const endpointCooldownUntil = new Map<string, number>();

function parseGoogleSingleResponse(data: any): string | null {
  if (!Array.isArray(data) || data.length === 0) return null;
  // dict-chrome-ex with explicit sourceLang returns ["translated text"]
  if (typeof data[0] === 'string' && data[0].trim()) {
    return data[0].trim();
  }
  if (Array.isArray(data[0]) && data[0].length > 0) {
    // dict-chrome-ex with sl=auto returns [["translated text", "detectedLang"]]
    if (typeof data[0][0] === 'string') {
      return data[0][0].trim() || null;
    }
    // translate_a/single?client=gtx returns [[["part1", "orig1", ...], ["part2", ...]], ...]
    if (Array.isArray(data[0][0])) {
      const translatedParts = data[0]
        .map((item: any) => (Array.isArray(item) ? item[0] : ''))
        .filter((part: any) => typeof part === 'string' && part.length > 0);
      const result = translatedParts.join('').trim();
      if (result) return result;
    }
  }
  return null;
}

/**
 * Fallback 1: Google Translate public endpoints with per-host 429 cooldown & multi-host failover
 */
async function translateWithGooglePublic(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const sl = normalizeLangCode(sourceLang);
  const tl = normalizeLangCode(targetLang);

  const endpoints = [
    {
      id: 'googleapis-gtx',
      url: `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`
    },
    {
      id: 'google-gtx',
      url: `https://translate.google.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`
    },
    {
      id: 'clients5-dict',
      url: `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`
    },
    {
      id: 'googleapis-dict',
      url: `https://translate.googleapis.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`
    }
  ];

  const now = Date.now();
  const activeEndpoints = endpoints.filter(ep => (endpointCooldownUntil.get(ep.id) || 0) <= now);
  const candidateEndpoints = activeEndpoints.length > 0 ? activeEndpoints : endpoints;

  let lastError: any = null;
  for (const ep of candidateEndpoints) {
    try {
      const response = await fetch(ep.url, {
        signal: AbortSignal.timeout(2200),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'application/json, text/plain, */*'
        }
      });
      if (!response.ok) {
        if (response.status === 429 || response.status === 403) {
          endpointCooldownUntil.set(ep.id, Date.now() + 5 * 60 * 1000);
        }
        throw new Error(`HTTP ${response.status} from ${ep.id}`);
      }
      const data = await response.json();
      const parsed = parseGoogleSingleResponse(data);
      if (parsed) return parsed;
      throw new Error(`Empty parse from ${ep.id}`);
    } catch (err: any) {
      lastError = err;
    }
  }

  throw lastError || new Error('All Google Translate endpoints failed');
}

/**
 * Fallback 2: Free Translate API / Lingva public mirrors
 */
async function translateWithLingva(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const sl = sourceLang === 'auto' ? 'pt' : normalizeLangCode(sourceLang);
  const tl = normalizeLangCode(targetLang);

  // Try Free Translate API first (reliable when Google rate-limits), then Lingva
  try {
    const ftUrl = `https://ftapi.pythonanywhere.com/translate?sl=${encodeURIComponent(sl)}&dl=${encodeURIComponent(tl)}&text=${encodeURIComponent(text)}`;
    const ftRes = await fetch(ftUrl, {
      signal: AbortSignal.timeout(2500),
      headers: { 'Accept': 'application/json' }
    });
    if (ftRes.ok) {
      const ftData = await ftRes.json();
      const ftTxt = ftData?.['destination-text'];
      if (ftTxt && String(ftTxt).trim()) {
        return String(ftTxt).trim();
      }
    }
  } catch {}

  const url = `https://lingva.ml/api/v1/${encodeURIComponent(sl)}/${encodeURIComponent(tl)}/${encodeURIComponent(text)}`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(2500),
    headers: { 'Accept': 'application/json' }
  });
  if (!response.ok) {
    throw new Error(`Lingva retornou HTTP ${response.status}`);
  }
  const data = await response.json();
  if (data?.translation && String(data.translation).trim()) {
    return String(data.translation).trim();
  }
  throw new Error('Lingva translation empty');
}

/**
 * Fallback 3: MyMemory Translation API (Free, no key required)
 */
async function translateWithMyMemory(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const sl = sourceLang === 'auto' ? 'pt' : normalizeLangCode(sourceLang);
  const tl = normalizeLangCode(targetLang);
  const langPair = `${sl}|${tl}`;

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langPair)}`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(2500),
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`MyMemory retornou HTTP ${response.status}`);
  }

  const data = await response.json();
  if (data?.responseData?.translatedText) {
    return data.responseData.translatedText;
  }

  throw new Error('MyMemory translation empty');
}

/**
 * High quality bidirectional translation tailored for construction, site management, clients, and workers.
 */
export async function translateText({
  text,
  sourceLang,
  targetLang,
  context = 'construction'
}: TranslateRequest): Promise<TranslateResponse> {
  if (!text || !text.trim()) {
    return {
      translatedText: '',
      sourceLang,
      targetLang,
      engine: 'google-translate'
    };
  }

  const cleanText = text.trim();

  // If source and target are the same language, return immediately
  const slCode = normalizeLangCode(sourceLang);
  const tlCode = normalizeLangCode(targetLang);
  if (slCode !== 'auto' && slCode === tlCode) {
    return {
      translatedText: cleanText,
      sourceLang,
      targetLang,
      engine: 'google-translate'
    };
  }

  const cacheKey = `${slCode}::${tlCode}::${context}::${cleanText}`;
  const cached = translationCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const existingInFlight = inFlightTranslations.get(cacheKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const saveCache = (res: TranslateResponse) => {
    if (res.engine === 'fallback') return;
    translationCache.set(cacheKey, { result: res, expiresAt: Date.now() + TRANSLATION_CACHE_TTL_MS });
    if (translationCache.size > 1000) {
      const now = Date.now();
      for (const [k, v] of translationCache.entries()) {
        if (v.expiresAt <= now) translationCache.delete(k);
      }
      if (translationCache.size > 1000) {
        const firstKey = translationCache.keys().next().value;
        if (firstKey) translationCache.delete(firstKey);
      }
    }
  };

  const runTranslation = async (): Promise<TranslateResponse> => {
    const isLikelyValidSameText = (srcText: string, tgtCode: string): boolean => {
      if (!/[\p{L}]/u.test(srcText)) return true;
      if (tgtCode.startsWith('pt') && slCode.startsWith('pt')) return true;
      const words = srcText.trim().split(/\s+/).filter(Boolean);
      const isNonLatinTarget = ['hi', 'bn', 'ru', 'uk', 'ar', 'zh-CN'].includes(tgtCode);
      if (isNonLatinTarget) {
        if (!/[a-zA-Z]{2,}/.test(srcText)) return true;
        const normalizedWords = words.map((w) =>
          w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
        ).filter(Boolean);
        return normalizedWords.length > 0 && normalizedWords.length <= 2 && normalizedWords.every((w) => w === 'atrios' || w.length <= 3);
      }
      if (/[ãõçÃÕÇ]/.test(srcText)) return false;
      const ptSignalRegex = /\b(você|vocês|não|sim|olá|oi|tudo|bom|boa|dia|tarde|noite|bem|como|posso|ajudar|ajuda|preciso|desculpa|desculpe|por favor|novo|nova|novos|novas|orçamento|orçamentos|mensagem|mensagens|usuário|usuários|utilizador|utilizadores|atualização|atualizações|pedido|pedidos|obrigado|obrigada|parabéns|atenção|agora|seu|sua|seus|suas|para|com|está|estão|foi|será|aqui|bem-vindo|notificação|notificações)\b/i;
      if (ptSignalRegex.test(srcText)) return false;
      return words.length <= 2;
    };

    const isEffectiveChange = (candidate: string): boolean => {
      const c = (candidate || '').trim();
      if (!c) return false;
      if (slCode === tlCode) return true;
      if (!/[\p{L}]/u.test(cleanText)) return true;
      if (c.toLowerCase() !== cleanText.toLowerCase()) return true;
      return isLikelyValidSameText(cleanText, tlCode);
    };

    const tryFastExternalEngines = async (): Promise<TranslateResponse | null> => {
      // A. Google Translate public endpoints (Fast <80ms, per-host 429 cooldown)
      try {
        let googleTrans = await translateWithGooglePublic(cleanText, sourceLang, targetLang);
        if (!isEffectiveChange(googleTrans)) {
          const retrySource = slCode === 'auto' ? 'pt' : sourceLang;
          const retryQuery =
            cleanText === cleanText.toUpperCase() && /[A-ZÀ-ÿ]/.test(cleanText)
              ? cleanText.toLowerCase()
              : cleanText;
          if (retrySource !== sourceLang || retryQuery !== cleanText) {
            const retried = await translateWithGooglePublic(retryQuery, retrySource, targetLang).catch(() => '');
            if (isEffectiveChange(retried)) {
              googleTrans = retried;
            }
          }
        }
        if (isEffectiveChange(googleTrans)) {
          const res: TranslateResponse = {
            translatedText: googleTrans,
            sourceLang,
            targetLang,
            engine: 'google-translate'
          };
          saveCache(res);
          return res;
        }
      } catch {}

      // B. Fallback to Free Translate API / Lingva
      try {
        const lingvaTrans = await translateWithLingva(cleanText, sourceLang, targetLang);
        if (isEffectiveChange(lingvaTrans)) {
          const res: TranslateResponse = {
            translatedText: lingvaTrans,
            sourceLang,
            targetLang,
            engine: 'google-translate'
          };
          saveCache(res);
          return res;
        }
      } catch {}

      // C. Fallback to MyMemory
      try {
        const myMemoryTrans = await translateWithMyMemory(cleanText, sourceLang, targetLang);
        if (isEffectiveChange(myMemoryTrans)) {
          const res: TranslateResponse = {
            translatedText: myMemoryTrans,
            sourceLang,
            targetLang,
            engine: 'mymemory'
          };
          saveCache(res);
          return res;
        }
      } catch {}

      return null;
    };

    // For push notifications and live support chat, prefer ultra-fast external translation (<80ms) first to avoid Gemini timeouts
    if (context === 'notification' || context === 'general' || context === 'chat') {
      const fastRes = await tryFastExternalEngines();
      if (fastRes) return fastRes;
    }

    const ai = getGenAI();

    // 1. Try Gemini if credits/quota are available (primary for domain/pdf/voice, fallback for notification)
    if (ai) {
      try {
        const prompt = context === 'notification'
          ? `You are a professional mobile app localization translator for the construction management platform "Átrios".
Translate the following push notification text accurately and naturally into the target language.

Source language: ${sourceLang || 'pt'}
Target language: ${targetLang}

Text to translate:
"""
${cleanText}
"""

Rules:
1. Return ONLY the direct translation in the target language, with no quotes or explanations.
2. Keep the brand name "Átrios" unchanged.
3. Preserve all emojis, numbers, prices/currencies, and formatting naturally.
4. Keep the tone clear, friendly, and concise for mobile push notifications.`
          : context === 'pdf_document'
            ? `You are a professional document translator for construction management PDF reports.
Translate the following field value completely into the target language and its native writing script.

Source language: ${sourceLang || 'auto-detect'}
Target language: ${targetLang}

Text to translate:
"""
${cleanText}
"""

Rules:
1. Return ONLY the translated text with no quotes, explanations, or markdown prefixes.
2. Translate ALL words, project titles, places, descriptions, items, and statuses into the target language.
3. If the text is a person's name, company, or proper noun (e.g., "João Silva", "Condominio Sol", "Hotel Master"), transliterate/adapt it into the native script of the target language (e.g., Cyrillic for ru, Devanagari for hi, Bengali script for bn) so no source-script words remain untranslated.
4. Keep numbers, currency codes, measurements, dates, and reference IDs like #ATR-... intact.`
            : `You are a professional, real-time voice interpreter and translator for a construction, renovation, and contracting company ("Átrios").
Translate the following spoken message accurately between people who do not speak the same language.

Source language: ${sourceLang || 'auto-detect'}
Target language: ${targetLang}
Domain context: ${context === 'construction' ? 'Construction, Civil Engineering, Renovation, Safety, Tools, Materials, Client Communication, Quotes & Payments' : 'General conversation'}

Text to translate:
"""
${cleanText}
"""

Rules:
1. Provide ONLY the direct translation in the target language.
2. Do not include quotes, explanatory notes, introductions, or markdown prefixes.
3. Preserve numbers, measurements, dates, currencies, and technical construction terminology accurately (e.g., drywall, concrete, scaffolding, circuit breaker, plomberie, maçonnerie, etc.).
4. Use natural, clear phrasing suitable for text-to-speech audio playback.`;

        const geminiTimeoutMs = context === 'notification' ? 1200 : 1800;
        const response = await Promise.race([
          ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error(`Gemini translation timeout after ${geminiTimeoutMs}ms`)), geminiTimeoutMs)
          )
        ]);

        const candidateText = response.text ? response.text.trim() : '';
        if (candidateText && (context !== 'notification' || isEffectiveChange(candidateText))) {
          const res: TranslateResponse = {
            translatedText: candidateText,
            sourceLang,
            targetLang,
            engine: 'gemini'
          };
          saveCache(res);
          return res;
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const upperErr = errMsg.toUpperCase();
        const isQuotaError =
          errMsg.includes("402") ||
          errMsg.includes("401") ||
          errMsg.includes("403") ||
          errMsg.includes("429") ||
          errMsg.includes("404") ||
          upperErr.includes("RESOURCE_EXHAUSTED") ||
          upperErr.includes("PREPAYMENT CREDITS") ||
          upperErr.includes("API_KEY_INVALID") ||
          upperErr.includes("PERMISSION_DENIED") ||
          upperErr.includes("NOT_FOUND");
        
        if (isQuotaError) {
          geminiQuotaExhaustedUntil = Date.now() + 60 * 60 * 1000;
        } else if (context === 'notification') {
          geminiQuotaExhaustedUntil = Date.now() + 3 * 60 * 1000;
        }
      }
    }

    if (context !== 'notification') {
      const fastRes = await tryFastExternalEngines();
      if (fastRes) return fastRes;
    }

    // Safe fallback: return original text without caching
    return {
      translatedText: cleanText,
      sourceLang,
      targetLang,
      engine: 'fallback'
    };
  };

  const promise = runTranslation().finally(() => {
    inFlightTranslations.delete(cacheKey);
  });
  inFlightTranslations.set(cacheKey, promise);
  return promise;
}
