console.log(">>> SERVER INITIALIZING...");

process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("UNHANDLED REJECTION at:", promise, "reason:", reason);
  process.exit(1);
});

import express from "express";
import { createServer as createViteServer } from "vite";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import webPush from "web-push";
import fs from "fs";
import crypto from "crypto";
import { sendFcmNotification } from "./services/firebase-admin.js";
import { translateText, normalizeLangCode } from "./services/geminiService.js";


dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Carregar ou gerar chaves VAPID estáveis e persistentes para PWA Offline Push
const DEFAULT_VAPID = {
  publicKey: "BDbP6H-i86jr1AR9GpbUJ6oNxH69LPQE5cntwWdI7Ez01T_isAPCAIyfFirzco3MLpTr9G1EWf-4z8-qqhzvMQU",
  privateKey: "U6TDY19IqDqB8VOsu9JyQ2tzDbU_i3jwtzTD6aEQJd0"
};

let vapidKeys: { publicKey: string; privateKey: string };
const vapidFilePath = path.join(process.cwd(), "vapid_keys.json");

if (fs.existsSync(vapidFilePath)) {
  try {
    vapidKeys = JSON.parse(fs.readFileSync(vapidFilePath, "utf8"));
    console.log("[PWA Push] Loaded stable, existing VAPID keys successfully.");
  } catch (e) {
    console.error("[PWA Push] Error reading vapid_keys.json, using stable default keys...", e);
    vapidKeys = DEFAULT_VAPID;
  }
} else {
  vapidKeys = DEFAULT_VAPID;
  try {
    fs.writeFileSync(vapidFilePath, JSON.stringify(vapidKeys), "utf8");
    console.log("[PWA Push] Created stable vapid_keys.json on disk.");
  } catch (err) {
    console.warn("[PWA Push] Could not write vapid_keys.json to disk (read-only filesystem?), using stable memory keys.");
  }
}

webPush.setVapidDetails(
  "mailto:suporte@atrios.app",
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

console.log("Starting server with environment check:");
console.log("- STRIPE_SECRET_KEY:", process.env.STRIPE_SECRET_KEY ? "Present" : "Missing");
console.log("- STRIPE_MONTHLY_PRICE_ID:", process.env.STRIPE_MONTHLY_PRICE_ID ? "Present" : "Missing");
console.log("- STRIPE_ANNUAL_PRICE_ID:", process.env.STRIPE_ANNUAL_PRICE_ID ? "Present" : "Missing");
console.log("- SUPABASE_URL:", process.env.SUPABASE_URL ? "Present" : "Missing");

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

const supabase = createClient(
  process.env.SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

const unsupportedPushSubColumns = new Set<string>();
let lastPushDbStatus: {
  status: 'unknown' | 'ok' | 'error' | 'timeout' | 'disabled' | 'no_table' | 'quota_restricted';
  error?: string;
  count?: number;
  checkedAt?: string;
} = { status: 'unknown' };

const pushTranslationCache = new Map<string, { title: string; body: string; expiresAt: number }>();
const PUSH_TRANSLATION_TTL_MS = 6 * 60 * 60 * 1000;

function normalizePushTargetLocale(rawLocale?: string): string {
  if (!rawLocale || typeof rawLocale !== 'string') return 'pt';
  const clean = rawLocale.trim().toLowerCase();
  if (!clean || clean.startsWith('pt')) return 'pt';
  const code = normalizeLangCode(clean);
  return code === 'auto' ? 'pt' : code;
}

async function translatePushContent(
  title: string,
  body: string,
  targetLangRaw: string,
  sourceLangRaw: string = 'pt'
): Promise<{ title: string; body: string; translated: boolean }> {
  const cleanTitle = (title || '').trim();
  const cleanBody = (body || '').trim();
  const sourceCode = normalizePushTargetLocale(sourceLangRaw === 'auto' ? '' : sourceLangRaw);
  const targetCode = normalizePushTargetLocale(targetLangRaw);

  if (sourceLangRaw !== 'auto' && sourceCode === targetCode) {
    return { title, body, translated: true };
  }

  const cacheKey = `${sourceLangRaw === 'auto' ? 'auto' : sourceCode}::${targetCode}::${cleanTitle}::${cleanBody}`;
  const cached = pushTranslationCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { title: cached.title, body: cached.body, translated: true };
  }

  try {
    const sl = sourceLangRaw === 'auto' ? 'auto' : sourceCode;
    const runAttempt = async (src: string) => {
      const translationPromise = Promise.all([
        cleanTitle
          ? translateText({ text: cleanTitle, sourceLang: src, targetLang: targetCode, context: 'notification' })
          : Promise.resolve({ translatedText: '', engine: 'google-translate' }),
        cleanBody
          ? translateText({ text: cleanBody, sourceLang: src, targetLang: targetCode, context: 'notification' })
          : Promise.resolve({ translatedText: '', engine: 'google-translate' })
      ]);

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Push translation timeout (${targetCode})`)), 7500)
      );

      return await Promise.race([translationPromise, timeoutPromise]);
    };

    let [tRes, bRes] = await runAttempt(sl);
    let tEngine = (tRes as any)?.engine;
    let bEngine = (bRes as any)?.engine;
    let finalTitle = (tRes as any)?.translatedText?.trim() || title;
    let finalBody = (bRes as any)?.translatedText?.trim() || body;

    const hasLetters = /[\p{L}]/u.test(`${cleanTitle} ${cleanBody}`);
    const isSameContent =
      (!cleanTitle || finalTitle.toLowerCase() === cleanTitle.toLowerCase()) &&
      (!cleanBody || finalBody.toLowerCase() === cleanBody.toLowerCase());

    if (sl === 'auto' && targetCode !== 'pt' && hasLetters && isSameContent) {
      [tRes, bRes] = await runAttempt('pt');
      tEngine = (tRes as any)?.engine;
      bEngine = (bRes as any)?.engine;
      finalTitle = (tRes as any)?.translatedText?.trim() || title;
      finalBody = (bRes as any)?.translatedText?.trim() || body;
    }

    const isCognateOrBrand = (txt: string): boolean => {
      const clean = (txt || '').trim();
      if (!clean || !/[\p{L}]/u.test(clean)) return true;
      const words = clean.split(/\s+/).filter(Boolean);
      const isNonLatin = ['hi', 'bn', 'ru', 'uk', 'ar', 'zh-CN'].includes(targetCode);
      if (isNonLatin) {
        if (!/[a-zA-Z]{2,}/.test(clean)) return true;
        const normWords = words.map((w) =>
          w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
        ).filter(Boolean);
        return normWords.length > 0 && normWords.length <= 2 && normWords.every((w) => w === 'atrios' || w.length <= 3);
      }
      if (/[ãõçÃÕÇ]/.test(clean)) return false;
      const ptSignalRegex = /\b(você|vocês|não|sim|olá|novo|nova|novos|novas|orçamento|orçamentos|mensagem|mensagens|usuário|usuários|utilizador|utilizadores|atualização|atualizações|pedido|pedidos|obrigado|obrigada|parabéns|atenção|agora|seu|sua|seus|suas|para|com|está|estão|foi|será|aqui|bem-vindo|notificação|notificações)\b/i;
      if (ptSignalRegex.test(clean)) return false;
      return words.length <= 2;
    };

    const tChanged = Boolean(cleanTitle && finalTitle.toLowerCase() !== cleanTitle.toLowerCase());
    const bChanged = Boolean(cleanBody && finalBody.toLowerCase() !== cleanBody.toLowerCase());
    const titleOk = !cleanTitle || (tEngine && tEngine !== 'fallback') || isCognateOrBrand(cleanTitle);
    const bodyOk = !cleanBody || (bEngine && bEngine !== 'fallback') || isCognateOrBrand(cleanBody);
    const actuallyDiff =
      !hasLetters ||
      (sourceLangRaw !== 'auto' && targetCode === sourceCode) ||
      tChanged ||
      bChanged ||
      (isCognateOrBrand(cleanTitle) && isCognateOrBrand(cleanBody));
    const atLeastOneRealTranslation =
      Boolean(tEngine && tEngine !== 'fallback' && tChanged) ||
      Boolean(bEngine && bEngine !== 'fallback' && bChanged);

    const isTranslated = Boolean((titleOk && bodyOk && actuallyDiff) || atLeastOneRealTranslation);
    if (!isTranslated) {
      return { title, body, translated: false };
    }

    pushTranslationCache.set(cacheKey, {
      title: finalTitle,
      body: finalBody,
      expiresAt: Date.now() + PUSH_TRANSLATION_TTL_MS
    });
    if (pushTranslationCache.size > 500) {
      const now = Date.now();
      for (const [k, v] of pushTranslationCache.entries()) {
        if (v.expiresAt <= now) pushTranslationCache.delete(k);
      }
      if (pushTranslationCache.size > 500) {
        const firstKey = pushTranslationCache.keys().next().value;
        if (firstKey) pushTranslationCache.delete(firstKey);
      }
    }

    return { title: finalTitle, body: finalBody, translated: true };
  } catch (err: any) {
    console.warn(`[Push Translate Fallback -> ${targetCode}]`, err?.message || err);
    return { title, body, translated: false };
  }
}

async function enrichMissingSubscriptionLocales(subs: any[]) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY || !Array.isArray(subs) || subs.length === 0) {
    return;
  }

  const candidateSubs = subs.filter(
    s =>
      s &&
      String(s.companyId || '').toLowerCase() !== 'master' &&
      ((s.companyId && s.companyId !== 'guest') || s.email)
  );
  if (candidateSubs.length === 0) return;

  const companyIds = Array.from(
    new Set(
      candidateSubs
        .map(s => String(s.companyId || '').trim())
        .filter(id => id && id !== 'guest' && id !== 'master')
    )
  );
  const emails = Array.from(
    new Set(candidateSubs.map(s => String(s.email || '').trim().toLowerCase()).filter(Boolean))
  );
  if (companyIds.length === 0 && emails.length === 0) return;

  try {
    const queries: Promise<any>[] = [];
    if (companyIds.length > 0) {
      queries.push(Promise.resolve(supabase.from("companies").select("*").in("id", companyIds.slice(0, 100))));
    }
    if (emails.length > 0) {
      queries.push(Promise.resolve(supabase.from("companies").select("*").in("email", emails.slice(0, 100))));
    }

    const results: any[] = await Promise.race([
      Promise.all(queries),
      new Promise<any[]>((resolve) => setTimeout(() => resolve([]), 1500))
    ]);

    const companyById = new Map<string, { locale: string; updatedMs: number }>();
    const companyByEmail = new Map<string, { locale: string; updatedMs: number }>();

    results.forEach((res) => {
      if (res?.data && Array.isArray(res.data)) {
        res.data.forEach((row: any) => {
          const loc = row?.lastLocale || row?.last_locale || row?.lastlocale;
          if (loc && typeof loc === 'string' && loc.trim()) {
            const updatedMs = new Date(row?.updated_at || row?.updatedAt || row?.last_seen_at || 0).getTime() || 0;
            const entry = { locale: loc.trim(), updatedMs };
            if (row.id) companyById.set(String(row.id).toLowerCase().trim(), entry);
            if (row.email) companyByEmail.set(String(row.email).toLowerCase().trim(), entry);
          }
        });
      }
    });

    candidateSubs.forEach((sub) => {
      const cIdKey = String(sub.companyId || '').toLowerCase().trim();
      const emailKey = String(sub.email || '').toLowerCase().trim();
      const companyEntry = companyById.get(cIdKey) || companyByEmail.get(emailKey);
      if (!companyEntry?.locale) return;

      const currentLoc = String(sub.locale || '').trim();

      // Only fill missing locale or upgrade a legacy default PT locale when company explicitly chose another language;
      // never overwrite an explicit non-PT device subscription locale with PT from another device's login.
      if (
        !currentLoc ||
        (currentLoc.toLowerCase().startsWith('pt') && !companyEntry.locale.toLowerCase().startsWith('pt'))
      ) {
        sub.locale = companyEntry.locale;
      }
    });
  } catch {
    // Non-blocking enrichment
  }
}

// Helper resiliente para salvar subscrição/token no Supabase (com embedding de metadados e cache de colunas ausentes)
async function saveSubscriptionToSupabase(
  record: {
    endpoint?: string;
    subscription?: any;
    token?: string;
    companyId: string;
    plan: string;
    email?: string;
    role?: string;
    phone?: string;
    name?: string;
    companyName?: string;
    locale?: string;
    createdAt?: string;
    updatedAt?: string;
  },
  options?: { skipCacheInvalidate?: boolean }
) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn("[Supabase Push] Supabase URL or Key missing. Skipping DB save.");
    return;
  }

  const idValue = record.token || record.endpoint || record.subscription?.endpoint;
  if (!idValue) return;

  const nowIso = new Date().toISOString();
  const createdIso = record.createdAt || nowIso;
  const updatedIso = record.updatedAt || nowIso;

  const isMasterMeta =
    String(record.companyId || '').toLowerCase() === 'master' ||
    String(record.role || '').toLowerCase() === 'master';
  const metaPayload = {
    companyId: record.companyId || 'guest',
    plan: record.plan || 'free',
    email: record.email || '',
    role: record.role || (record.companyId === 'master' ? 'master' : 'user'),
    phone: isMasterMeta ? '' : (record.phone || ''),
    name: record.name || record.companyName || '',
    locale: record.locale || 'pt-PT',
    createdAt: createdIso,
    updatedAt: updatedIso
  };

  let serializedSub: string | null = null;
  if (record.subscription) {
    const rawSub = typeof record.subscription === 'string'
      ? (() => { try { return JSON.parse(record.subscription); } catch { return null; } })()
      : record.subscription;
    if (rawSub && typeof rawSub === 'object') {
      const { _atriosMeta: _oldMeta, ...cleanSub } = rawSub;
      serializedSub = JSON.stringify({ ...cleanSub, _atriosMeta: metaPayload });
    } else {
      serializedSub = typeof record.subscription === 'string' ? record.subscription : JSON.stringify(record.subscription);
    }
  } else if (record.token) {
    serializedSub = JSON.stringify({ _atriosMeta: metaPayload });
  }

  const fullPayload: Record<string, any> = {
    id: idValue,
    subscription: serializedSub,
    token: record.token || null,
    plan: metaPayload.plan,
    companyId: metaPayload.companyId,
    company_id: metaPayload.companyId,
    companyid: metaPayload.companyId,
    email: metaPayload.email || null,
    role: metaPayload.role,
    phone: metaPayload.phone || null,
    name: metaPayload.name || null,
    locale: metaPayload.locale,
    created_at: createdIso,
    updated_at: updatedIso
  };

  for (const col of unsupportedPushSubColumns) {
    delete fullPayload[col];
  }

  const tryUpsert = async (data: Record<string, any>): Promise<any> => {
    try {
      const { error } = await supabase.from("push_subscriptions").upsert(data);
      if (!error) {
        console.log(`[Supabase Push Sync] Salvo com sucesso para ${metaPayload.companyId} (${metaPayload.role})`);
        return { success: true };
      }

      if (error.message?.includes("exceed_egress_quota") || error.message?.includes("restricted") || (error as any).status === 402) {
        console.log("[Supabase Push Sync] Cota do Supabase restrita. Subscrição preservada localmente no disco.");
        lastPushDbStatus = { status: 'quota_restricted', error: error.message, checkedAt: new Date().toISOString() };
        return { success: false, quotaRestricted: true };
      }

      if (error.code === 'PGRST116' || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        console.warn("[Supabase Push Sync] A tabela 'push_subscriptions' não existe no Supabase. Fallback para JSON local.");
        lastPushDbStatus = { status: 'no_table', error: error.message, checkedAt: new Date().toISOString() };
        return { success: false, noTable: true };
      }

      if (error.code === 'PGRST204' || error.message?.includes("column")) {
        const match = error.message.match(/Could not find the '(.+)' column/) || error.message.match(/column "(.+)" of relation/);
        const missingColumn = match ? match[1] : null;
        if (missingColumn && data[missingColumn] !== undefined) {
          unsupportedPushSubColumns.add(missingColumn);
          const nextData = { ...data };
          delete nextData[missingColumn];
          return await tryUpsert(nextData);
        }
      }

      console.warn(`[Supabase Push Sync Warn] Erro ao salvar subscrição:`, error.message);
      lastPushDbStatus = { status: 'error', error: error.message, checkedAt: new Date().toISOString() };
      return { success: false, error };
    } catch (err: any) {
      console.error("[Supabase Push Sync Exception]", err.message || err);
      return { success: false, error: err };
    }
  };

  await tryUpsert(fullPayload);
  if (!options?.skipCacheInvalidate) {
    invalidateSubCache();
  }
}

// Helper para limpar automaticamente subscrições inativas muito antigas (com mais de 180 dias) do Supabase
async function pruneOldSubscriptionsFromSupabase() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    const hundredEightyDaysAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString();
    supabase
      .from("push_subscriptions")
      .delete()
      .lt("created_at", hundredEightyDaysAgo)
      .then(({ error }) => {
        if (!error) console.log("[Supabase Prune] Subscrições inativas (>180 dias) limpas.");
      }, e => console.warn("[Supabase Prune Async Error]", e));
  } catch (err: any) {
    console.error("[Supabase Prune Exception]", err.message || err);
  }
}

// Helper resiliente para salvar mensagem do Tradutor / Sala no Supabase
async function saveTranslationMessageToSupabase(record: {
  id: string;
  roomId: string;
  sender: string;
  senderName?: string;
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  companyId?: string;
  audioUrl?: string;
  timestamp?: string;
}) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }

  const payload: any = {
    id: record.id,
    room_id: record.roomId,
    company_id: record.companyId || null,
    sender: record.sender || 'user',
    sender_name: record.senderName || null,
    original_text: record.originalText || '',
    translated_text: record.translatedText || '',
    source_lang: record.sourceLang || 'pt',
    target_lang: record.targetLang || 'en',
    audio_url: record.audioUrl || null,
    created_at: record.timestamp || new Date().toISOString()
  };

  const tryUpsert = async (data: any): Promise<any> => {
    try {
      const { error } = await supabase.from("translation_messages").upsert(data);
      if (!error) {
        console.log(`[Supabase Translation Sync] Mensagem ${record.id} salva no Supabase (sala: ${record.roomId})`);
        return { success: true };
      }
      
      if (error.message?.includes("exceed_egress_quota") || error.message?.includes("restricted") || (error as any).status === 402) {
        console.log("[Supabase Translation Sync] Cota do Supabase restrita. Usando armazenamento em memória.");
        return { success: false, quotaRestricted: true };
      }
      
      // Se a tabela não existir, falhar silenciosamente sem quebrar a execução
      if (error.code === 'PGRST116' || error.message?.includes("relation") || error.message?.includes("does not exist")) {
        console.warn("[Supabase Translation Sync] Tabela 'translation_messages' ainda não existe no Supabase. Usando armazenamento em memória.");
        return { success: false, noTable: true };
      }

      // Se der coluna não encontrada, tenta remover e reenviar
      if (error.code === 'PGRST204' || error.message?.includes("column")) {
        const match = error.message.match(/Could not find the '(.+)' column/) || error.message.match(/column "(.+)" of relation/);
        const missingColumn = match ? match[1] : null;
        if (missingColumn && data[missingColumn] !== undefined) {
          const nextData = { ...data };
          delete nextData[missingColumn];
          return await tryUpsert(nextData);
        }
      }
      return { success: false, error };
    } catch (err: any) {
      console.warn("[Supabase Translation Sync Exception]", err.message || err);
      return { success: false, error: err };
    }
  };

  await tryUpsert(payload);
}

// Cache em memória de subscrições para entregas ultrarrápidas com 0ms de latência
let cachedPushSubs: { web: any[], fcm: any[] } = loadLocalSubscriptions();
let lastSubCacheTime = Date.now();
const SUB_CACHE_TTL = 60000; // 60 segundos de intervalo de atualização em background

function invalidateSubCache() {
  // Recarrega do disco preservando registros mais recentes que já estejam em memória
  const disk = loadLocalSubscriptions();
  const getTs = (r: any) => new Date(r?.updatedAt || r?.createdAt || 0).getTime() || 0;

  const webMap = new Map<string, any>();
  disk.web.forEach((w) => {
    const ep = w?.subscription?.endpoint;
    if (ep) webMap.set(ep, w);
  });
  (cachedPushSubs?.web || []).forEach((w) => {
    const ep = w?.subscription?.endpoint;
    if (!ep) return;
    const prev = webMap.get(ep);
    if (!prev || getTs(w) >= getTs(prev)) {
      webMap.set(ep, prev ? mergeSubRecord(w, prev) : w);
    }
  });

  const fcmMap = new Map<string, any>();
  disk.fcm.forEach((f) => {
    if (f?.token) fcmMap.set(f.token, f);
  });
  (cachedPushSubs?.fcm || []).forEach((f) => {
    if (!f?.token) return;
    const prev = fcmMap.get(f.token);
    if (!prev || getTs(f) >= getTs(prev)) {
      fcmMap.set(f.token, prev ? mergeSubRecord(f, prev) : f);
    }
  });

  cachedPushSubs = {
    web: Array.from(webMap.values()),
    fcm: Array.from(fcmMap.values())
  };
  lastSubCacheTime = Date.now();
}

function updateSubCacheImmediate(newWeb?: any, newFcm?: any) {
  if (newWeb && newWeb.subscription?.endpoint) {
    const idx = cachedPushSubs.web.findIndex(w => w?.subscription?.endpoint === newWeb.subscription.endpoint);
    if (idx > -1) {
      cachedPushSubs.web[idx] = newWeb;
    } else {
      cachedPushSubs.web.push(newWeb);
    }
  }
  if (newFcm && newFcm.token) {
    const idx = cachedPushSubs.fcm.findIndex(f => f?.token === newFcm.token);
    if (idx > -1) {
      cachedPushSubs.fcm[idx] = newFcm;
    } else {
      cachedPushSubs.fcm.push(newFcm);
    }
  }
}

function getSubscriptionsImmediate(): { web: any[], fcm: any[] } {
  if (cachedPushSubs && (cachedPushSubs.web.length > 0 || cachedPushSubs.fcm.length > 0)) {
    return cachedPushSubs;
  }
  cachedPushSubs = loadLocalSubscriptions();
  return cachedPushSubs;
}

function parseSubRows(data: any[]): { web: any[], fcm: any[] } {
  const web: any[] = [];
  const fcm: any[] = [];
  data.forEach((row: any) => {
    let rawSub = row.subscription;
    if (typeof rawSub === 'string') {
      try {
        rawSub = JSON.parse(rawSub);
      } catch (e) {
        rawSub = null;
      }
    }

    const meta = (rawSub && typeof rawSub === 'object' && rawSub._atriosMeta && typeof rawSub._atriosMeta === 'object')
      ? rawSub._atriosMeta
      : {};

    const rowCompanyId = row.company_id || row.companyId || row.companyid;
    const metaCompanyId = meta.companyId;
    const companyId = (rowCompanyId && rowCompanyId !== 'guest')
      ? rowCompanyId
      : (metaCompanyId && metaCompanyId !== 'guest' ? metaCompanyId : (rowCompanyId || metaCompanyId || "guest"));

    const rowPlan = row.plan;
    const metaPlan = meta.plan;
    const plan = (rowPlan && rowPlan !== 'free')
      ? rowPlan
      : (metaPlan && metaPlan !== 'free' ? metaPlan : (rowPlan || metaPlan || "free"));

    const email = row.email || meta.email || "";
    const rawRole = (row.role && row.role !== 'guest') ? row.role : (meta.role && meta.role !== 'guest' ? meta.role : (row.role || meta.role));
    const role = rawRole || (companyId === 'master' ? 'master' : 'user');
    const isMasterRow = String(companyId).toLowerCase() === 'master' || String(role).toLowerCase() === 'master';
    const phone = isMasterRow ? "" : (row.phone || meta.phone || "");
    const name = row.name || row.company_name || row.companyName || meta.name || "";
    const locale = row.locale || meta.locale || "";
    const createdAt = row.created_at || meta.created_at || meta.createdAt || new Date().toISOString();
    const updatedAt = row.updated_at || meta.updated_at || meta.updatedAt || createdAt;

    if (row.token) {
      fcm.push({
        token: row.token,
        companyId,
        plan,
        email,
        role,
        phone,
        name,
        locale,
        createdAt,
        updatedAt
      });
    }

    if (rawSub && typeof rawSub === 'object' && rawSub.endpoint) {
      const { _atriosMeta: _ignored, ...cleanSubscription } = rawSub;
      web.push({
        subscription: cleanSubscription,
        companyId,
        plan,
        email,
        role,
        phone,
        name,
        locale,
        createdAt,
        updatedAt
      });
    }
  });
  return { web, fcm };
}

// Helper para carregar subscrições locais dos arquivos JSON em disco
function loadLocalSubscriptions(): { web: any[], fcm: any[] } {
  const web: any[] = [];
  const fcm: any[] = [];

  const subFile = path.join(process.cwd(), "push_subscriptions.json");
  if (fs.existsSync(subFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(subFile, "utf8"));
      if (Array.isArray(data)) {
        web.push(...data);
      }
    } catch (e) {}
  }

  const fcmSubFile = path.join(process.cwd(), "fcm_subscriptions.json");
  if (fs.existsSync(fcmSubFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(fcmSubFile, "utf8"));
      if (Array.isArray(data)) {
        fcm.push(...data);
      }
    } catch (e) {}
  }

  return { web, fcm };
}

function getFcmDevicePrefix(token?: string): string {
  if (!token || typeof token !== 'string') return '';
  const idx = token.indexOf(':');
  return (idx > 0 ? token.slice(0, idx) : token).trim();
}

function getSubRecordTime(r: any): number {
  const t = new Date(r?.updatedAt || r?.createdAt || r?.updated_at || r?.created_at || 0).getTime();
  return Number.isFinite(t) ? t : 0;
}

function mergeSubRecord(primary: any, secondary: any) {
  if (!primary) return secondary;
  if (!secondary) return primary;

  const primaryTime = getSubRecordTime(primary);
  const secondaryTime = getSubRecordTime(secondary);
  const newer = primaryTime >= secondaryTime ? primary : secondary;
  const older = primaryTime >= secondaryTime ? secondary : primary;

  const compNew = String(newer.companyId || newer.company_id || '').trim();
  const compOld = String(older.companyId || older.company_id || '').trim();
  const compNewLower = compNew.toLowerCase();
  const compOldLower = compOld.toLowerCase();

  const distinctIdentities =
    Boolean(compNewLower && compNewLower !== 'guest' && compOldLower && compOldLower !== 'guest' && compNewLower !== compOldLower);

  const pickCompanyId = (a?: string, b?: string) =>
    (a && a !== 'guest') ? a : ((b && b !== 'guest') ? b : (a || b || 'guest'));
  const pickPlan = (a?: string, b?: string) =>
    (a && a !== 'free') ? a : ((b && b !== 'free') ? b : (a || b || 'free'));
  const pickRole = (a?: string, b?: string, compId?: string) =>
    (a && a !== 'guest') ? a : ((b && b !== 'guest') ? b : (a || b || (compId === 'master' ? 'master' : 'user')));

  const mergedCompanyId = distinctIdentities ? compNew : pickCompanyId(newer.companyId, older.companyId);
  const isMergedMaster = mergedCompanyId.toLowerCase() === 'master';

  const mergedLocale = distinctIdentities
    ? (newer.locale || "")
    : (newer.locale || older.locale || "");

  const mergedPhone = isMergedMaster
    ? ""
    : (distinctIdentities ? (newer.phone || "") : (newer.phone || older.phone || ""));

  return {
    ...older,
    ...newer,
    companyId: mergedCompanyId,
    plan: distinctIdentities ? (newer.plan || "free") : pickPlan(newer.plan, older.plan),
    email: distinctIdentities ? (newer.email || "") : (newer.email || older.email || ""),
    role: distinctIdentities ? (newer.role || (isMergedMaster ? 'master' : 'user')) : pickRole(newer.role, older.role, mergedCompanyId),
    phone: mergedPhone,
    name: distinctIdentities ? (newer.name || "") : (newer.name || older.name || ""),
    locale: mergedLocale,
    createdAt: older.createdAt || newer.createdAt,
    updatedAt: newer.updatedAt || older.updatedAt
  };
}

function dedupeFcmListByDevice(list: any[]): { unique: any[]; obsoleteTokens: string[] } {
  const byPrefix = new Map<string, any>();
  const allTokensForPrefix = new Map<string, Set<string>>();

  (list || []).forEach((sub) => {
    if (!sub || !sub.token) return;
    const prefix = getFcmDevicePrefix(sub.token) || sub.token;
    const tokenSet = allTokensForPrefix.get(prefix) || new Set<string>();
    tokenSet.add(sub.token);
    allTokensForPrefix.set(prefix, tokenSet);

    const prev = byPrefix.get(prefix);
    if (!prev) {
      byPrefix.set(prefix, sub);
      return;
    }

    const subTime = getSubRecordTime(sub);
    const prevTime = getSubRecordTime(prev);
    if (subTime > prevTime) {
      byPrefix.set(prefix, sub);
    } else if (subTime === prevTime) {
      const subComp = String(sub.companyId || '').toLowerCase();
      const prevComp = String(prev.companyId || '').toLowerCase();
      const subScore = (subComp && subComp !== 'guest' ? 2 : 0) + (sub.locale ? 1 : 0);
      const prevScore = (prevComp && prevComp !== 'guest' ? 2 : 0) + (prev.locale ? 1 : 0);
      if (subScore > prevScore) {
        byPrefix.set(prefix, sub);
      }
    }
  });

  const unique = Array.from(byPrefix.values());
  const activeTokens = new Set(unique.map((u) => u.token));
  const obsoleteTokens: string[] = [];
  allTokensForPrefix.forEach((set) => {
    set.forEach((tok) => {
      if (!activeTokens.has(tok)) obsoleteTokens.push(tok);
    });
  });

  return { unique, obsoleteTokens };
}

async function pruneObsoleteFcmTokens(obsoleteTokens: string[]) {
  if (!obsoleteTokens || obsoleteTokens.length === 0) return;
  const obsoleteSet = new Set(obsoleteTokens);

  try {
    const fcmSubFile = path.join(process.cwd(), "fcm_subscriptions.json");
    if (fs.existsSync(fcmSubFile)) {
      const disk = JSON.parse(fs.readFileSync(fcmSubFile, "utf8"));
      if (Array.isArray(disk)) {
        const filtered = disk.filter((s) => s?.token && !obsoleteSet.has(s.token));
        if (filtered.length !== disk.length) {
          fs.writeFileSync(fcmSubFile, JSON.stringify(filtered, null, 2), "utf8");
        }
      }
    }
  } catch {}

  if (cachedPushSubs?.fcm?.length) {
    cachedPushSubs.fcm = cachedPushSubs.fcm.filter((s) => s?.token && !obsoleteSet.has(s.token));
  }

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      for (let i = 0; i < obsoleteTokens.length; i += 50) {
        const chunk = obsoleteTokens.slice(i, i + 50);
        await supabase.from("push_subscriptions").delete().in("id", chunk);
      }
      console.log(`[FCM Prefix Prune] Removidos ${obsoleteTokens.length} tokens FCM obsoletos do mesmo dispositivo.`);
    } catch (e: any) {
      console.warn("[FCM Prefix Prune Warn]:", e?.message || e);
    }
  }
}

// Helper resiliente para sincronizar subscrições do Supabase em background ou sob demanda
async function fetchSubscriptionsFromSupabase(forceRefresh = false): Promise<{ web: any[], fcm: any[] }> {
  const now = Date.now();
  if (!forceRefresh && cachedPushSubs && (now - lastSubCacheTime < SUB_CACHE_TTL)) {
    return cachedPushSubs;
  }

  const localFallback = loadLocalSubscriptions();

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    lastPushDbStatus = { status: 'disabled', checkedAt: new Date().toISOString() };
    cachedPushSubs = localFallback;
    lastSubCacheTime = now;
    return cachedPushSubs;
  }

  try {
    const fetchPromise = supabase.from("push_subscriptions").select("*");
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve({ data: null, timeout: true }), 4500));
    
    const result: any = await Promise.race([fetchPromise, timeoutPromise]);
    if (result.timeout) {
      console.warn("[Supabase Push Fetch] Timeout (4.5s) ao consultar push_subscriptions.");
      lastPushDbStatus = { status: 'timeout', error: 'Supabase select timeout after 4500ms', checkedAt: new Date().toISOString() };
      if (cachedPushSubs.web.length === 0 && cachedPushSubs.fcm.length === 0) {
        cachedPushSubs = localFallback;
      }
      lastSubCacheTime = now;
      return cachedPushSubs;
    }

    if (result.error) {
      console.warn("[Supabase Push Fetch Error]:", result.error.code || '', result.error.message || result.error);
      lastPushDbStatus = { status: 'error', error: result.error.message || String(result.error), checkedAt: new Date().toISOString() };
      if (cachedPushSubs.web.length === 0 && cachedPushSubs.fcm.length === 0) {
        cachedPushSubs = localFallback;
      }
      lastSubCacheTime = now;
      return cachedPushSubs;
    }

    if (result.data && Array.isArray(result.data)) {
      lastPushDbStatus = { status: 'ok', count: result.data.length, checkedAt: new Date().toISOString() };
      const dbParsed = parseSubRows(result.data);
      const getRecordTime = (r: any) => new Date(r?.updatedAt || r?.createdAt || 0).getTime() || 0;

      const webMap = new Map<string, any>();
      dbParsed.web.forEach(w => {
        const ep = w.subscription?.endpoint;
        if (ep) webMap.set(ep, w);
      });
      localFallback.web.forEach(w => {
        const ep = w.subscription?.endpoint;
        if (!ep) return;
        const existing = webMap.get(ep);
        if (!existing) {
          webMap.set(ep, w);
        } else if (getRecordTime(w) >= getRecordTime(existing)) {
          webMap.set(ep, mergeSubRecord(w, existing));
        } else {
          webMap.set(ep, mergeSubRecord(existing, w));
        }
      });

      const fcmMap = new Map<string, any>();
      dbParsed.fcm.forEach(f => {
        if (f.token) fcmMap.set(f.token, f);
      });
      localFallback.fcm.forEach(f => {
        if (!f.token) return;
        const existing = fcmMap.get(f.token);
        if (!existing) {
          fcmMap.set(f.token, f);
        } else if (getRecordTime(f) >= getRecordTime(existing)) {
          fcmMap.set(f.token, mergeSubRecord(f, existing));
        } else {
          fcmMap.set(f.token, mergeSubRecord(existing, f));
        }
      });

      cachedPushSubs = {
        web: Array.from(webMap.values()),
        fcm: Array.from(fcmMap.values())
      };
      lastSubCacheTime = now;
      return cachedPushSubs;
    }
  } catch (err: any) {
    console.warn("[Supabase Push Fetch Exception]:", err?.message || err);
    lastPushDbStatus = { status: 'error', error: err?.message || String(err), checkedAt: new Date().toISOString() };
    if (cachedPushSubs.web.length === 0 && cachedPushSubs.fcm.length === 0) {
      cachedPushSubs = localFallback;
    }
    lastSubCacheTime = now;
  }

  if (cachedPushSubs.web.length === 0 && cachedPushSubs.fcm.length === 0) {
    cachedPushSubs = localFallback;
  }
  lastSubCacheTime = now;
  return cachedPushSubs;
}

// Persistent server-side Supabase Realtime channel for instant push broadcasts
let serverPushChannel: any = null;
let serverPushChannelSubscribed = false;
let serverPushReconnectTimer: ReturnType<typeof setTimeout> | null = null;
function setupServerPushChannel() {
  if (serverPushReconnectTimer) {
    clearTimeout(serverPushReconnectTimer);
    serverPushReconnectTimer = null;
  }
  try {
    if (serverPushChannel) {
      try { supabase.removeChannel(serverPushChannel); } catch {}
      serverPushChannel = null;
      serverPushChannelSubscribed = false;
    }
    serverPushChannel = supabase.channel('global-push-notifications');
    serverPushChannel.subscribe((status: string) => {
      if (status === 'SUBSCRIBED') {
        serverPushChannelSubscribed = true;
        console.log('[Server Push Realtime] Subscribed & ready for instant zero-latency broadcast');
      } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        serverPushChannelSubscribed = false;
        console.warn(`[Server Push Realtime] Channel ${status}, reconnecting in 2s...`);
        if (!serverPushReconnectTimer) {
          serverPushReconnectTimer = setTimeout(() => {
            serverPushReconnectTimer = null;
            setupServerPushChannel();
          }, 2000);
        }
      }
    });
  } catch (e) {
    serverPushChannelSubscribed = false;
    console.warn('[Server Push Realtime] Setup error:', e);
  }
}
setupServerPushChannel();

function getDeterministicPushTag(title: string, body: string): string {
  const raw = `${(title || '').trim()}::${(body || '').trim()}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  return `atrios-push-${Math.abs(hash).toString(36)}`;
}

function broadcastRealtimePush(title: string, body: string, targetAudience: string, extraData?: any) {
  const dispatchTag =
    (extraData?.tag && String(extraData.tag).trim()) ||
    `atrios-push-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const payload = {
    id: Math.random().toString(36).substr(2, 9).toUpperCase(),
    title,
    body,
    targetAudience,
    data: { ...(extraData || {}), tag: dispatchTag },
    createdAt: new Date().toISOString()
  };

  try {
    if (serverPushChannel && serverPushChannelSubscribed) {
      serverPushChannel.send({
        type: 'broadcast',
        event: 'push',
        payload
      }).catch((e: any) => console.warn('[Supabase Realtime Push Error]', e?.message || e));
    } else {
      if (!serverPushChannel) {
        setupServerPushChannel();
      }
      const ch = supabase.channel('global-push-notifications');
      ch.send({
        type: 'broadcast',
        event: 'push',
        payload
      }).catch(() => {});
    }
  } catch (err) {
    console.warn('[Supabase Realtime Channel Exception]', err);
  }
}

// Pre-load push subscriptions into memory cache on boot
fetchSubscriptionsFromSupabase().catch(() => {});

async function startServer() {
  try {
    const app = express();
    const PORT = process.env.PORT || 3000;

  // Request logging
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Garantir zero-cache HTTP para o Service Worker, Manifest e Versão OTA em navegadores e proxies (Render/CDN)
  app.use((req, res, next) => {
    if (
      req.path === '/firebase-messaging-sw.js' ||
      req.path === '/app_version.json' ||
      req.path === '/manifest.json' ||
      req.path === '/manifest.webmanifest'
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  // Webhook needs raw body - MUST be before express.json()
  let dispatchPushBroadcastRef: ((title: string, body: string, targetAudience: string, extraData?: any) => Promise<any>) | null = null;
  const expiryPushLogFilePath = path.join(process.cwd(), "expiry_push_sent.json");
  const sentExpiryPushLog = new Map<string, number>();
  try {
    if (fs.existsSync(expiryPushLogFilePath)) {
      const parsedLog = JSON.parse(fs.readFileSync(expiryPushLogFilePath, "utf8"));
      if (parsedLog && typeof parsedLog === "object" && !Array.isArray(parsedLog)) {
        Object.entries(parsedLog).forEach(([k, v]) => {
          if (typeof v === "number" && Number.isFinite(v)) sentExpiryPushLog.set(k, v);
        });
      }
    }
  } catch {}

  const hasSentExpiryPush = (key: string): boolean => Boolean(key && sentExpiryPushLog.has(key));
  const markExpiryPushSent = (key: string) => {
    if (!key) return;
    const now = Date.now();
    sentExpiryPushLog.set(key, now);
    if (sentExpiryPushLog.size > 500) {
      const cutoff = now - 90 * 24 * 60 * 60 * 1000;
      for (const [k, ts] of sentExpiryPushLog.entries()) {
        if (ts < cutoff) sentExpiryPushLog.delete(k);
      }
    }
    try {
      fs.writeFileSync(expiryPushLogFilePath, JSON.stringify(Object.fromEntries(sentExpiryPushLog.entries())), "utf8");
    } catch {}
  };

  const formatPtRemainingTime = (ms: number): string => {
    if (ms < 60 * 60 * 1000) {
      const mins = Math.max(1, Math.ceil(ms / (60 * 1000)));
      return `${mins} min`;
    }
    if (ms < 24 * 60 * 60 * 1000) {
      const hours = Math.max(1, Math.ceil(ms / (60 * 60 * 1000)));
      return `${hours} ${hours === 1 ? "hora" : "horas"}`;
    }
    const days = Math.max(1, Math.ceil(ms / (24 * 60 * 60 * 1000)));
    return `${days} ${days === 1 ? "dia" : "dias"}`;
  };

  const dispatchSubscriptionPushEvent = async (params: {
    companyId: string;
    email?: string;
    kind: "warning" | "warning24h" | "expired";
    expMs: number;
    plan?: string;
    remainingMs?: number;
  }) => {
    const { companyId, email, kind, expMs, plan = "", remainingMs = 0 } = params;
    if (!companyId || !expMs || !dispatchPushBroadcastRef) return;
    const key = `${kind}:${companyId}:${expMs}`;
    if (hasSentExpiryPush(key)) return;
    markExpiryPushSent(key);

    const isAnnual = plan.toLowerCase().includes("annual") || plan.toLowerCase().includes("anual");
    const planLabel = isAnnual ? "Anual" : "Mensal";
    const isExpired = kind === "expired";
    const title = isExpired ? "Período Expirado ❌" : "Aviso de Assinatura ⏳";
    const body = isExpired
      ? "O seu tempo expirou e a sua conta foi revertida para o plano Grátis."
      : `A sua assinatura ${planLabel} expira em ${formatPtRemainingTime(remainingMs)}! Renove para não perder o acesso.`;
    const tag = isExpired ? `sub-expired-${companyId}-${expMs}` : `sub-warning-${companyId}-${expMs}`;

    try {
      await dispatchPushBroadcastRef(title, body, companyId, {
        companyId,
        ...(email ? { email } : {}),
        type: isExpired ? "subscription_expired" : "subscription_expiring",
        sourceLang: "pt",
        url: "/?tab=plans",
        tag
      });
    } catch (err) {
      console.warn(`[Expiry Push Dispatch Error] (${key})`, err);
    }
  };

  // =========================================================================
  // MOTOR DE AFILIADOS (Pessoa Física & Lojas) — Persistência Híbrida + Cloud
  // =========================================================================
  const affiliatesDataFilePath = path.join(process.cwd(), "affiliates_data.json");
  const AFFILIATES_APP_SETTINGS_ID = "affiliates_registry_v1";
  const affiliateChatFilePath = path.join(process.cwd(), "affiliates_chat.json");
  const AFFILIATE_CHAT_SETTINGS_ID = "affiliate_chat_messages_v1";

  interface AffiliateChatMessageRecord {
    id: string;
    companyId: string; // canonical: affiliate_<id>
    affiliateId: string;
    senderRole: "user" | "master";
    content: string;
    translatedContent?: string;
    timestamp: string;
    read: boolean;
  }

  let cachedAffiliateChat: AffiliateChatMessageRecord[] | null = null;
  let lastAffChatSyncMs = 0;

  const readLocalAffiliateChat = (): AffiliateChatMessageRecord[] => {
    try {
      if (fs.existsSync(affiliateChatFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(affiliateChatFilePath, "utf8"));
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  };

  const mergeAffiliateChatLists = (
    aList: AffiliateChatMessageRecord[],
    bList: AffiliateChatMessageRecord[]
  ): AffiliateChatMessageRecord[] => {
    const map = new Map<string, AffiliateChatMessageRecord>();
    [...aList, ...bList].forEach((m) => {
      if (!m?.id || !m?.companyId) return;
      const prev = map.get(m.id);
      if (!prev) {
        map.set(m.id, m);
      } else {
        map.set(m.id, {
          ...prev,
          ...m,
          read: Boolean(prev.read || m.read),
          translatedContent: m.translatedContent || prev.translatedContent
        });
      }
    });
    return Array.from(map.values()).sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  };

  const mapSupabaseRowToAffChat = (row: any): AffiliateChatMessageRecord | null => {
    if (!row?.id) return null;
    const rawCompId = String(row.companyId || row.company_id || row.companyid || "").trim();
    if (!rawCompId.startsWith("affiliate_")) return null;
    const affiliateId = rawCompId.replace(/^affiliate_/, "");
    return {
      id: String(row.id),
      companyId: rawCompId,
      affiliateId,
      senderRole: String(row.senderRole || row.sender_role || row.senderrole || "user").toLowerCase() === "master" ? "master" : "user",
      content: String(row.content || ""),
      ...(row.translatedContent || row.translated_content || row.translatedcontent
        ? { translatedContent: String(row.translatedContent || row.translated_content || row.translatedcontent) }
        : {}),
      timestamp: String(row.timestamp || row.created_at || new Date().toISOString()),
      read: Boolean(row.read)
    };
  };

  const loadAffiliateChatMessages = async (forceCloud = false): Promise<AffiliateChatMessageRecord[]> => {
    const localList = readLocalAffiliateChat();
    const now = Date.now();
    if (!forceCloud && cachedAffiliateChat && now - lastAffChatSyncMs < 4000) {
      return cachedAffiliateChat;
    }

    let cloudList: AffiliateChatMessageRecord[] = [];
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const [settingsRes, msgRes] = await Promise.all([
          supabase.from("app_settings").select("config_data").eq("id", AFFILIATE_CHAT_SETTINGS_ID).maybeSingle(),
          supabase.from("messages").select("*").like("companyId", "affiliate_%")
        ]);

        let settingsMsgs: AffiliateChatMessageRecord[] = [];
        if (settingsRes.data?.config_data) {
          const parsed = typeof settingsRes.data.config_data === "string"
            ? JSON.parse(settingsRes.data.config_data)
            : settingsRes.data.config_data;
          if (Array.isArray(parsed)) settingsMsgs = parsed;
        }

        let tableRows = Array.isArray(msgRes.data) ? msgRes.data : [];
        if (msgRes.error) {
          const altRes = await supabase.from("messages").select("*").like("company_id", "affiliate_%");
          if (!altRes.error && Array.isArray(altRes.data)) {
            tableRows = altRes.data;
          }
        }
        const tableMsgs = tableRows
          .map(mapSupabaseRowToAffChat)
          .filter((x): x is AffiliateChatMessageRecord => Boolean(x));

        cloudList = mergeAffiliateChatLists(settingsMsgs, tableMsgs);
      } catch (e) {
        console.warn("[Affiliates Chat] Cloud load warning:", e);
      }
    }

    const merged = mergeAffiliateChatLists(localList, cloudList);
    cachedAffiliateChat = merged;
    lastAffChatSyncMs = now;
    try {
      fs.writeFileSync(affiliateChatFilePath, JSON.stringify(merged, null, 2), "utf8");
    } catch {}
    return merged;
  };

  const saveAffiliateChatMessages = async (
    msgs: AffiliateChatMessageRecord[],
    upsertedMsg?: AffiliateChatMessageRecord
  ) => {
    const trimmed = msgs.slice(-2000);
    cachedAffiliateChat = trimmed;
    lastAffChatSyncMs = Date.now();
    try {
      fs.writeFileSync(affiliateChatFilePath, JSON.stringify(trimmed, null, 2), "utf8");
    } catch {}

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        await supabase.from("app_settings").upsert({
          id: AFFILIATE_CHAT_SETTINGS_ID,
          config_data: JSON.stringify(trimmed),
          updated_at: new Date().toISOString()
        });
      } catch {}

      if (upsertedMsg) {
        try {
          const { error: camelErr } = await supabase.from("messages").upsert({
            id: upsertedMsg.id,
            companyId: upsertedMsg.companyId,
            senderRole: upsertedMsg.senderRole,
            content: upsertedMsg.content,
            translatedContent: upsertedMsg.translatedContent || upsertedMsg.content,
            timestamp: upsertedMsg.timestamp,
            read: upsertedMsg.read
          });
          if (camelErr && /column|schema/i.test(camelErr.message)) {
            await supabase.from("messages").upsert({
              id: upsertedMsg.id,
              company_id: upsertedMsg.companyId,
              sender_role: upsertedMsg.senderRole,
              content: upsertedMsg.content,
              translated_content: upsertedMsg.translatedContent || upsertedMsg.content,
              timestamp: upsertedMsg.timestamp,
              read: upsertedMsg.read
            });
          }
        } catch {}
      }
    }
  };

  interface AffiliateRecord {
    id: string;
    type: "individual" | "store";
    name: string;
    storeName?: string;
    email: string;
    passwordHash: string;
    phone?: string;
    document?: string;
    code: string;
    locale: string;
    active: boolean;
    commissionRate?: number;
    payoutDetails?: string;
    payoutDetailsUpdatedAt?: string;
    createdAt: string;
    updatedAt?: string;
  }

  interface AffiliateReferralRecord {
    id: string;
    affiliateId: string;
    affiliateCode: string;
    companyId: string;
    companyName: string;
    companyEmail: string;
    plan: string;
    subscriptionStatus: "free" | "active" | "cancelled" | "expired" | "blocked";
    lastPurchasePlan?: string;
    lastPurchaseAmount?: number;
    lastPurchaseAt?: string;
    cancelledDuringTrial?: boolean;
    commissionAmount?: number;
    commissionStatus?: "none" | "pending" | "paid";
    commissionPaidAt?: string;
    commissionNote?: string;
    subscriptionExpiresAt?: string;
    isBlocked?: boolean;
    createdAt: string;
    updatedAt?: string;
  }

  const AFFILIATE_TRIAL_HOLD_DAYS = 3;

  interface AffiliatesStore {
    affiliates: AffiliateRecord[];
    referrals: AffiliateReferralRecord[];
    sentPushKeys: string[];
  }

  let cachedAffiliatesStore: AffiliatesStore | null = null;
  let lastAffiliatesSyncMs = 0;

  const readLocalAffiliatesStore = (): AffiliatesStore => {
    try {
      if (fs.existsSync(affiliatesDataFilePath)) {
        const parsed = JSON.parse(fs.readFileSync(affiliatesDataFilePath, "utf8"));
        if (parsed && typeof parsed === "object") {
          return {
            affiliates: Array.isArray(parsed.affiliates) ? parsed.affiliates : [],
            referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
            sentPushKeys: Array.isArray(parsed.sentPushKeys) ? parsed.sentPushKeys : []
          };
        }
      }
    } catch (e) {
      console.warn("[Affiliates] Failed reading affiliates_data.json:", e);
    }
    return { affiliates: [], referrals: [], sentPushKeys: [] };
  };

  const mergeAffiliateStores = (localStore: AffiliatesStore, cloudStore: AffiliatesStore | null): AffiliatesStore => {
    if (!cloudStore) return localStore;
    const affMap = new Map<string, AffiliateRecord>();
    [...cloudStore.affiliates, ...localStore.affiliates].forEach((a) => {
      if (!a?.id) return;
      const prev = affMap.get(a.id);
      if (!prev) {
        affMap.set(a.id, a);
      } else {
        const prevTs = new Date(prev.updatedAt || prev.createdAt || 0).getTime() || 0;
        const currTs = new Date(a.updatedAt || a.createdAt || 0).getTime() || 0;
        affMap.set(a.id, currTs >= prevTs ? { ...prev, ...a } : { ...a, ...prev });
      }
    });

    const refMap = new Map<string, AffiliateReferralRecord>();
    [...cloudStore.referrals, ...localStore.referrals].forEach((r) => {
      if (!r?.id && !r?.companyId) return;
      const key = String(r.companyId || r.id);
      const prev = refMap.get(key);
      if (!prev) {
        refMap.set(key, r);
      } else {
        const prevTs = new Date(prev.updatedAt || prev.createdAt || 0).getTime() || 0;
        const currTs = new Date(r.updatedAt || r.createdAt || 0).getTime() || 0;
        refMap.set(key, currTs >= prevTs ? { ...prev, ...r } : { ...r, ...prev });
      }
    });

    const sentSet = new Set<string>([...(cloudStore.sentPushKeys || []), ...(localStore.sentPushKeys || [])]);
    return {
      affiliates: Array.from(affMap.values()),
      referrals: Array.from(refMap.values()),
      sentPushKeys: Array.from(sentSet).slice(-500)
    };
  };

  const normalizeCommissionRate = (val: any, fallback = 20): number => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(100, Math.round(n * 100) / 100));
  };

  const mapAffiliateRowToRecord = (row: any): AffiliateRecord | null => {
    if (!row?.id || !row?.email || !row?.code) return null;
    return {
      id: String(row.id),
      type: row.type === "store" ? "store" : "individual",
      name: String(row.name || ""),
      ...(row.store_name ? { storeName: String(row.store_name) } : {}),
      email: String(row.email).toLowerCase().trim(),
      passwordHash: String(row.password || ""),
      phone: row.phone ? String(row.phone) : "",
      document: row.document ? String(row.document) : "",
      code: String(row.code).toUpperCase().trim(),
      locale: String(row.locale || "pt-PT"),
      active: row.active !== false,
      commissionRate: row.commission_rate !== undefined && row.commission_rate !== null
        ? normalizeCommissionRate(row.commission_rate, 20)
        : 20,
      payoutDetails: row.payout_details ? String(row.payout_details) : "",
      ...(row.payout_details_updated_at ? { payoutDetailsUpdatedAt: String(row.payout_details_updated_at) } : {}),
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || row.created_at || new Date().toISOString())
    };
  };

  const mapAffiliateRecordToRow = (a: AffiliateRecord, includeExtended = true, includePayoutUpdatedAt = false) => ({
    id: a.id,
    type: a.type === "store" ? "store" : "individual",
    name: a.name,
    store_name: a.type === "store" ? (a.storeName || a.name) : null,
    email: String(a.email).toLowerCase().trim(),
    password: a.passwordHash,
    phone: a.phone || null,
    document: a.document || null,
    code: String(a.code).toUpperCase().trim(),
    locale: a.locale || "pt-PT",
    active: a.active !== false,
    ...(includeExtended ? {
      commission_rate: normalizeCommissionRate(a.commissionRate, 20),
      payout_details: a.payoutDetails || null,
      ...(includePayoutUpdatedAt ? { payout_details_updated_at: a.payoutDetailsUpdatedAt || null } : {})
    } : {}),
    created_at: a.createdAt || new Date().toISOString(),
    updated_at: a.updatedAt || a.createdAt || new Date().toISOString()
  });

  const mapReferralRowToRecord = (row: any): AffiliateReferralRecord | null => {
    if (!row?.id || !row?.affiliate_id || !row?.company_id) return null;
    const rawCommStatus = String(row.commission_status || "").toLowerCase();
    const commStatus: "none" | "pending" | "paid" =
      rawCommStatus === "paid" ? "paid" : rawCommStatus === "pending" ? "pending" : "none";
    return {
      id: String(row.id),
      affiliateId: String(row.affiliate_id),
      affiliateCode: String(row.affiliate_code || "").toUpperCase().trim(),
      companyId: String(row.company_id),
      companyName: String(row.company_name || "Utilizador"),
      companyEmail: String(row.company_email || "").toLowerCase().trim(),
      plan: String(row.plan || "free"),
      subscriptionStatus: (row.subscription_status || "free") as AffiliateReferralRecord["subscriptionStatus"],
      ...(row.last_purchase_plan ? { lastPurchasePlan: String(row.last_purchase_plan) } : {}),
      ...(row.last_purchase_amount !== null && row.last_purchase_amount !== undefined
        ? { lastPurchaseAmount: Number(row.last_purchase_amount) || 0 }
        : {}),
      ...(row.commission_amount !== null && row.commission_amount !== undefined
        ? { commissionAmount: Number(row.commission_amount) || 0 }
        : {}),
      ...(row.commission_status ? { commissionStatus: commStatus } : {}),
      ...(row.commission_paid_at ? { commissionPaidAt: String(row.commission_paid_at) } : {}),
      ...(row.commission_note ? { commissionNote: String(row.commission_note) } : {}),
      ...(row.subscription_expires_at ? { subscriptionExpiresAt: String(row.subscription_expires_at) } : {}),
      isBlocked: Boolean(row.is_blocked),
      createdAt: String(row.created_at || new Date().toISOString()),
      updatedAt: String(row.updated_at || row.created_at || new Date().toISOString())
    };
  };

  const mapReferralRecordToRow = (r: AffiliateReferralRecord, includeExtended = true) => ({
    id: r.id,
    affiliate_id: r.affiliateId,
    affiliate_code: r.affiliateCode,
    company_id: r.companyId,
    company_name: r.companyName || null,
    company_email: r.companyEmail || null,
    plan: r.plan || "free",
    subscription_status: r.subscriptionStatus || "free",
    last_purchase_plan: r.lastPurchasePlan || null,
    last_purchase_amount: typeof r.lastPurchaseAmount === "number" ? r.lastPurchaseAmount : 0,
    ...(includeExtended ? {
      commission_amount: typeof r.commissionAmount === "number" ? r.commissionAmount : 0,
      commission_status: r.commissionStatus || "none",
      commission_paid_at: r.commissionPaidAt || null,
      commission_note: r.commissionNote || null
    } : {}),
    subscription_expires_at: r.subscriptionExpiresAt || null,
    is_blocked: Boolean(r.isBlocked),
    created_at: r.createdAt || new Date().toISOString(),
    updated_at: r.updatedAt || r.createdAt || new Date().toISOString()
  });

  const loadAffiliatesStore = async (forceCloud = false): Promise<AffiliatesStore> => {
    const localStore = readLocalAffiliatesStore();
    const now = Date.now();
    if (!forceCloud && cachedAffiliatesStore && now - lastAffiliatesSyncMs < 10000) {
      return cachedAffiliatesStore;
    }

    let sbAffTableCount = -1;
    let sbRefTableCount = -1;
    let cloudStore: AffiliatesStore | null = null;
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const [settingsRes, affRes, refRes] = await Promise.all([
          supabase.from("app_settings").select("config_data").eq("id", AFFILIATES_APP_SETTINGS_ID).maybeSingle(),
          supabase.from("affiliates").select("*"),
          supabase.from("affiliate_referrals").select("*")
        ]);

        if (!affRes.error && Array.isArray(affRes.data)) {
          sbAffTableCount = affRes.data.length;
        }
        if (!refRes.error && Array.isArray(refRes.data)) {
          sbRefTableCount = refRes.data.length;
        }

        let parsedSettings: AffiliatesStore = { affiliates: [], referrals: [], sentPushKeys: [] };
        if (settingsRes.data?.config_data) {
          const parsed = typeof settingsRes.data.config_data === "string"
            ? JSON.parse(settingsRes.data.config_data)
            : settingsRes.data.config_data;
          if (parsed && typeof parsed === "object") {
            parsedSettings = {
              affiliates: Array.isArray(parsed.affiliates) ? parsed.affiliates : [],
              referrals: Array.isArray(parsed.referrals) ? parsed.referrals : [],
              sentPushKeys: Array.isArray(parsed.sentPushKeys) ? parsed.sentPushKeys : []
            };
          }
        }

        const tableAffiliates = Array.isArray(affRes.data)
          ? affRes.data.map(mapAffiliateRowToRecord).filter((x): x is AffiliateRecord => Boolean(x))
          : [];
        const tableReferrals = Array.isArray(refRes.data)
          ? refRes.data.map(mapReferralRowToRecord).filter((x): x is AffiliateReferralRecord => Boolean(x))
          : [];

        cloudStore = mergeAffiliateStores(parsedSettings, {
          affiliates: tableAffiliates,
          referrals: tableReferrals,
          sentPushKeys: []
        });
      } catch (e) {
        console.warn("[Affiliates] Cloud load warning:", e);
      }
    }

    const merged = mergeAffiliateStores(localStore, cloudStore);
    if (
      process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      ((sbAffTableCount === 0 && merged.affiliates.length > 0) ||
        (sbRefTableCount === 0 && merged.referrals.length > 0))
    ) {
      void saveAffiliatesStore(merged);
    }
    cachedAffiliatesStore = merged;
    lastAffiliatesSyncMs = now;
    try {
      fs.writeFileSync(affiliatesDataFilePath, JSON.stringify(merged, null, 2), "utf8");
    } catch {}
    return merged;
  };

  const saveAffiliatesStore = async (store: AffiliatesStore) => {
    const trimmed: AffiliatesStore = {
      affiliates: store.affiliates || [],
      referrals: store.referrals || [],
      sentPushKeys: (store.sentPushKeys || []).slice(-500)
    };
    cachedAffiliatesStore = trimmed;
    lastAffiliatesSyncMs = Date.now();
    try {
      fs.writeFileSync(affiliatesDataFilePath, JSON.stringify(trimmed, null, 2), "utf8");
    } catch (e) {
      console.error("[Affiliates] Disk write error:", e);
    }

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        await supabase.from("app_settings").upsert({
          id: AFFILIATES_APP_SETTINGS_ID,
          config_data: JSON.stringify(trimmed),
          updated_at: new Date().toISOString()
        });
      } catch (e) {
        console.warn("[Affiliates] Cloud app_settings save warning:", e);
      }

      if (trimmed.affiliates.length > 0) {
        try {
          const fullRows = trimmed.affiliates.map((a) => mapAffiliateRecordToRow(a, true, true));
          const { error: affErr } = await supabase.from("affiliates").upsert(fullRows, { onConflict: "id" });
          if (affErr) {
            if (/column|schema cache/i.test(affErr.message)) {
              const extRows = trimmed.affiliates.map((a) => mapAffiliateRecordToRow(a, true, false));
              const { error: extErr } = await supabase.from("affiliates").upsert(extRows, { onConflict: "id" });
              if (extErr && /column|schema cache/i.test(extErr.message)) {
                const basicRows = trimmed.affiliates.map((a) => mapAffiliateRecordToRow(a, false, false));
                await supabase.from("affiliates").upsert(basicRows, { onConflict: "id" });
              }
            } else {
              console.warn("[Affiliates] Supabase affiliates table sync warning:", affErr.message);
            }
          }
        } catch (e) {
          console.warn("[Affiliates] Supabase affiliates table upsert error:", e);
        }
      }

      if (trimmed.referrals.length > 0) {
        try {
          const refRows = trimmed.referrals.map((r) => mapReferralRecordToRow(r, true));
          const { error: refErr } = await supabase.from("affiliate_referrals").upsert(refRows, { onConflict: "id" });
          if (refErr) {
            if (/column|schema cache/i.test(refErr.message)) {
              const basicRows = trimmed.referrals.map((r) => mapReferralRecordToRow(r, false));
              await supabase.from("affiliate_referrals").upsert(basicRows, { onConflict: "id" });
            } else {
              console.warn("[Affiliates] Supabase affiliate_referrals table sync warning:", refErr.message);
            }
          }
        } catch (e) {
          console.warn("[Affiliates] Supabase affiliate_referrals table upsert error:", e);
        }
      }
    }
  };

  const sanitizeAffiliatePublic = (aff: AffiliateRecord) => ({
    id: aff.id,
    type: aff.type,
    name: aff.name,
    storeName: aff.storeName || "",
    email: aff.email,
    phone: aff.phone || "",
    document: aff.document || "",
    code: aff.code,
    locale: aff.locale || "pt-PT",
    active: aff.active !== false,
    commissionRate: normalizeCommissionRate(aff.commissionRate, 20),
    payoutDetails: aff.payoutDetails || "",
    payoutDetailsUpdatedAt: aff.payoutDetailsUpdatedAt || "",
    createdAt: aff.createdAt,
    updatedAt: aff.updatedAt || aff.createdAt
  });

  const generateUniqueAffiliateCode = (name: string, type: "individual" | "store", existingCodes: Set<string>): string => {
    const cleaned = (name || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase();
    const prefix = type === "store" ? "LJ" : "AF";
    const stem = cleaned.slice(0, 3).padEnd(3, "X");
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    for (let i = 0; i < 40; i++) {
      let rand = "";
      for (let j = 0; j < 4; j++) {
        rand += chars[Math.floor(Math.random() * chars.length)];
      }
      const candidate = `${prefix}-${stem}${rand}`;
      if (!existingCodes.has(candidate)) return candidate;
    }
    return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  };

  const normalizePlanForAffiliate = (rawPlan?: string): "free" | "premium_monthly" | "premium_annual" => {
    const p = String(rawPlan || "").toLowerCase().trim();
    if (p.includes("annual") || p.includes("anual")) return "premium_annual";
    if (p.includes("month") || p.includes("mensal") || p === "premium") return "premium_monthly";
    return "free";
  };

  const resolveReferralLiveList = async (store: AffiliatesStore, affiliateId: string) => {
    const rawRefs = store.referrals.filter((r) => String(r.affiliateId) === String(affiliateId));
    if (rawRefs.length === 0) return [];

    const companyIds = Array.from(new Set(rawRefs.map((r) => String(r.companyId)).filter(Boolean)));
    const companyMap = new Map<string, any>();

    try {
      const hybridList = getHybridCompanies();
      hybridList.forEach((h: any) => {
        if (h?.id && companyIds.includes(String(h.id))) {
          companyMap.set(String(h.id), h);
        }
      });
    } catch {}

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && companyIds.length > 0) {
      try {
        const { data: sbComps } = await supabase.from("companies").select("*").in("id", companyIds.slice(0, 150));
        if (Array.isArray(sbComps)) {
          sbComps.forEach((c: any) => {
            if (c?.id) {
              const prev = companyMap.get(String(c.id)) || {};
              companyMap.set(String(c.id), { ...prev, ...c });
            }
          });
        }
      } catch {}
    }

    const affRecord = store.affiliates.find((a) => String(a.id) === String(affiliateId));
    const affRate = normalizeCommissionRate(affRecord?.commissionRate, 20);
    const affEmailClean = String(affRecord?.email || "").toLowerCase().trim();
    const affPhoneDigits = String(affRecord?.phone || "").replace(/\D/g, "");

    const nowMs = Date.now();
    const holdWindowMs = AFFILIATE_TRIAL_HOLD_DAYS * 24 * 60 * 60 * 1000;

    return rawRefs
      .map((r) => {
        const comp = companyMap.get(String(r.companyId));
        const livePlanRaw = comp?.plan || r.plan || "free";
        const livePlan = normalizePlanForAffiliate(livePlanRaw);
        const liveExp = comp?.subscriptionExpiresAt ?? comp?.subscription_expires_at ?? r.subscriptionExpiresAt;
        const isBlocked = Boolean(comp?.isBlocked ?? comp?.is_blocked ?? r.isBlocked ?? false);
        const expMs = liveExp && !isNaN(new Date(liveExp).getTime()) ? new Date(liveExp).getTime() : 0;

        let liveStatus: "free" | "active" | "cancelled" | "expired" | "blocked" = r.subscriptionStatus || "free";
        if (isBlocked) {
          liveStatus = "blocked";
        } else if (livePlan !== "free") {
          if (expMs > 0 && expMs <= nowMs) {
            liveStatus = "expired";
          } else {
            liveStatus = "active";
          }
        } else if (r.subscriptionStatus === "cancelled" || r.subscriptionStatus === "expired") {
          liveStatus = r.subscriptionStatus;
        } else {
          liveStatus = "free";
        }

        const effectivePlan = liveStatus === "expired" || liveStatus === "cancelled" ? "free" : livePlan;
        const displayPurchaseAmount =
          typeof r.lastPurchaseAmount === "number"
            ? r.lastPurchaseAmount
            : effectivePlan === "premium_annual"
              ? 89.9
              : effectivePlan === "premium_monthly"
                ? 9.9
                : 0;

        const compEmailClean = String(comp?.email || r.companyEmail || "").toLowerCase().trim();
        const compPhoneDigits = String(comp?.phone || "").replace(/\D/g, "");
        const isSelfReferral = Boolean(
          (affEmailClean && compEmailClean && affEmailClean === compEmailClean) ||
          (affPhoneDigits.length >= 7 && compPhoneDigits.length >= 7 && affPhoneDigits === compPhoneDigits)
        );

        const saleRefIso = r.lastPurchaseAt || (displayPurchaseAmount > 0 ? (r.createdAt || r.updatedAt) : r.createdAt);
        const saleStartMs = saleRefIso && !isNaN(new Date(saleRefIso).getTime()) ? new Date(saleRefIso).getTime() : nowMs;
        const holdEndMs = saleStartMs + holdWindowMs;
        const updatedMs = r.updatedAt && !isNaN(new Date(r.updatedAt).getTime()) ? new Date(r.updatedAt).getTime() : nowMs;
        const cancelledWithinTrial =
          Boolean(r.cancelledDuringTrial) ||
          ((liveStatus === "cancelled" || liveStatus === "expired") && updatedMs < holdEndMs) ||
          (liveStatus === "cancelled" && displayPurchaseAmount <= 0);

        const isPaidCommission = r.commissionStatus === "paid";
        const calculatedCommission = displayPurchaseAmount > 0
          ? Math.round(displayPurchaseAmount * (affRate / 100) * 100) / 100
          : 0;

        let commissionEligibility: "none" | "in_trial" | "eligible" | "forfeited" | "paid" = "none";
        let commissionStatus: "none" | "pending" | "paid" = "none";
        let commissionAmount = 0;

        if (isPaidCommission) {
          commissionEligibility = "paid";
          commissionStatus = "paid";
          commissionAmount =
            typeof r.commissionAmount === "number" && r.commissionAmount >= 0
              ? r.commissionAmount
              : calculatedCommission;
        } else if (isSelfReferral || liveStatus === "blocked" || (displayPurchaseAmount > 0 && cancelledWithinTrial)) {
          commissionEligibility = "forfeited";
          commissionStatus = "none";
          commissionAmount = 0;
        } else if (calculatedCommission <= 0) {
          commissionEligibility = "none";
          commissionStatus = "none";
          commissionAmount = 0;
        } else if (liveStatus === "active" && nowMs < holdEndMs) {
          commissionEligibility = "in_trial";
          commissionStatus = "pending";
          commissionAmount = calculatedCommission;
        } else if (liveStatus === "cancelled" || liveStatus === "expired") {
          commissionEligibility = "forfeited";
          commissionStatus = "none";
          commissionAmount = 0;
        } else {
          commissionEligibility = "eligible";
          commissionStatus = "pending";
          commissionAmount = calculatedCommission;
        }

        return {
          ...r,
          companyName: comp?.name || r.companyName || "Utilizador",
          companyEmail: compEmailClean,
          plan: effectivePlan,
          subscriptionStatus: liveStatus,
          subscriptionExpiresAt: liveExp || undefined,
          lastPurchaseAmount: displayPurchaseAmount,
          lastPurchaseAt: saleRefIso || undefined,
          cancelledDuringTrial: cancelledWithinTrial,
          commissionAmount,
          commissionStatus,
          commissionEligibility,
          commissionAvailableAt: displayPurchaseAmount > 0 ? new Date(holdEndMs).toISOString() : undefined,
          commissionPaidAt: r.commissionPaidAt,
          commissionNote: r.commissionNote,
          isBlocked
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const computeAffiliateStatsFromReferrals = (referrals: any[], commissionRate = 20) => {
    const rate = normalizeCommissionRate(commissionRate, 20);
    let freeSignups = 0;
    let monthlySales = 0;
    let annualSales = 0;
    let activeSubscriptions = 0;
    let cancelledOrExpired = 0;
    let totalRevenue = 0;
    let totalCommissionEarned = 0;
    let pendingCommission = 0;
    let inTrialCommission = 0;
    let eligibleCommission = 0;
    let paidCommission = 0;

    referrals.forEach((r) => {
      const p = normalizePlanForAffiliate(r.lastPurchasePlan || r.plan);
      if (r.subscriptionStatus === "active") {
        activeSubscriptions++;
        if (p === "premium_annual") annualSales++;
        else if (p === "premium_monthly") monthlySales++;
      } else if (r.subscriptionStatus === "cancelled" || r.subscriptionStatus === "expired") {
        cancelledOrExpired++;
        if (r.lastPurchasePlan) {
          const lp = normalizePlanForAffiliate(r.lastPurchasePlan);
          if (lp === "premium_annual") annualSales++;
          else if (lp === "premium_monthly") monthlySales++;
        }
      } else {
        freeSignups++;
      }
      const saleAmt = typeof r.lastPurchaseAmount === "number" && r.lastPurchaseAmount > 0 ? r.lastPurchaseAmount : 0;
      if (saleAmt > 0 && r.commissionEligibility !== "forfeited") {
        totalRevenue += saleAmt;
      }
      const commAmt = typeof r.commissionAmount === "number" && r.commissionAmount >= 0
        ? r.commissionAmount
        : Math.round(saleAmt * (rate / 100) * 100) / 100;
      if (r.commissionStatus === "paid") {
        paidCommission += commAmt;
        totalCommissionEarned += commAmt;
      } else if (r.commissionEligibility === "in_trial") {
        inTrialCommission += commAmt;
        pendingCommission += commAmt;
        totalCommissionEarned += commAmt;
      } else if (r.commissionEligibility === "eligible" || (r.commissionStatus === "pending" && r.commissionEligibility !== "forfeited" && commAmt > 0)) {
        eligibleCommission += commAmt;
        pendingCommission += commAmt;
        totalCommissionEarned += commAmt;
      }
    });

    const round2 = (n: number) => Math.round(n * 100) / 100;
    return {
      totalSignups: referrals.length,
      freeSignups,
      monthlySales,
      annualSales,
      activeSubscriptions,
      cancelledOrExpired,
      totalRevenue: round2(totalRevenue),
      totalCommissionEarned: round2(totalCommissionEarned),
      pendingCommission: round2(pendingCommission),
      inTrialCommission: round2(inTrialCommission),
      eligibleCommission: round2(eligibleCommission),
      paidCommission: round2(paidCommission)
    };
  };

  const triggerAffiliatePushNotification = async (params: {
    store: AffiliatesStore;
    affiliate: AffiliateRecord;
    companyName: string;
    eventKind: "signup_free" | "sale_monthly" | "sale_annual";
    eventUniqueId: string;
  }) => {
    const { store, affiliate, companyName, eventKind, eventUniqueId } = params;
    if (!dispatchPushBroadcastRef || !affiliate?.id) return;
    const pushKey = `${eventKind}:${affiliate.id}:${eventUniqueId}`;
    if (store.sentPushKeys.includes(pushKey)) return;

    store.sentPushKeys.push(pushKey);
    await saveAffiliatesStore(store);

    const safeCompany = (companyName || "Novo Utilizador").trim();
    let title = "";
    let body = "";
    if (eventKind === "signup_free") {
      title = "🎉 Novo Cadastro pelo Seu Código!";
      body = `O utilizador ${safeCompany} fez o cadastro através do seu código/QR Code no Plano Grátis. Continue o excelente trabalho!`;
    } else if (eventKind === "sale_monthly") {
      title = "🏆 Parabéns pela Venda no Plano Mensal!";
      body = `Muitos parabéns pelo seu esforço e dedicação! O utilizador ${safeCompany} realizou uma assinatura do Plano Premium Mensal através da sua indicação!`;
    } else {
      title = "🏆 Parabéns pela Venda no Plano Anual!";
      body = `Muitos parabéns pelo seu excelente esforço e conquista! O utilizador ${safeCompany} realizou uma assinatura do Plano Premium Anual através da sua indicação!`;
    }

    const affTargetId = `affiliate_${affiliate.id}`;
    try {
      await dispatchPushBroadcastRef(title, body, affTargetId, {
        companyId: affTargetId,
        affiliateId: affiliate.id,
        email: affiliate.email,
        phone: affiliate.phone || "",
        type: `affiliate_${eventKind}`,
        sourceLang: "pt",
        url: "/?view=affiliate",
        tag: `aff-${eventKind}-${eventUniqueId}`
      });
    } catch (err) {
      console.warn(`[Affiliate Push Error] (${pushKey})`, err);
    }
  };

  const updateAffiliateReferralsOnCompanyChange = async (params: {
    companyId: string;
    companyName?: string;
    companyEmail?: string;
    plan?: string;
    subscriptionStatus?: "free" | "active" | "cancelled" | "expired" | "blocked";
    lastPurchasePlan?: string;
    lastPurchaseAmount?: number;
    subscriptionExpiresAt?: string;
    eventUniqueId?: string;
    triggerSalePush?: boolean;
  }) => {
    const cleanCompanyId = String(params.companyId || "").trim();
    if (!cleanCompanyId) return;

    const store = await loadAffiliatesStore(true);
    let refIdx = store.referrals.findIndex((r) => String(r.companyId) === cleanCompanyId);

    // Se ainda não existe referral no registry mas a empresa tem referredByCode / referredByAffiliateId
    if (refIdx === -1) {
      let refCode = "";
      let refAffId = "";
      let compName = params.companyName || "";
      let compEmail = params.companyEmail || "";

      const hybridMatch = getHybridCompanies().find((c) => String(c.id) === cleanCompanyId);
      if (hybridMatch) {
        refCode = String(hybridMatch.referredByCode || "").trim().toUpperCase();
        refAffId = String(hybridMatch.referredByAffiliateId || "").trim();
        compName = compName || hybridMatch.name || "";
        compEmail = compEmail || hybridMatch.email || "";
      }

      if (!refCode && !refAffId && process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const { data: sbComp } = await supabase.from("companies").select("*").eq("id", cleanCompanyId).maybeSingle();
          if (sbComp) {
            refCode = String(sbComp.referred_by_code || sbComp.referredByCode || "").trim().toUpperCase();
            refAffId = String(sbComp.referred_by_affiliate_id || sbComp.referredByAffiliateId || "").trim();
            compName = compName || sbComp.name || "";
            compEmail = compEmail || sbComp.email || "";
          }
        } catch {}
      }

      const matchedAffiliate = store.affiliates.find(
        (a) =>
          (refAffId && String(a.id) === refAffId) ||
          (refCode && String(a.code).toUpperCase() === refCode)
      );

      if (matchedAffiliate) {
        const nowIso = new Date().toISOString();
        const newRef: AffiliateReferralRecord = {
          id: `REF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
          affiliateId: matchedAffiliate.id,
          affiliateCode: matchedAffiliate.code,
          companyId: cleanCompanyId,
          companyName: compName || "Utilizador",
          companyEmail: compEmail,
          plan: params.plan || "free",
          subscriptionStatus: params.subscriptionStatus || "free",
          createdAt: nowIso,
          updatedAt: nowIso
        };
        store.referrals.push(newRef);
        refIdx = store.referrals.length - 1;
      }
    }

    if (refIdx === -1) return;

    const existingRef = store.referrals[refIdx];
    const affiliate = store.affiliates.find((a) => String(a.id) === String(existingRef.affiliateId));
    const normPlan = params.plan ? normalizePlanForAffiliate(params.plan) : normalizePlanForAffiliate(existingRef.plan);
    const nowIso = new Date().toISOString();
    const hasPaidAmount = typeof params.lastPurchaseAmount === "number" && params.lastPurchaseAmount > 0;
    const prevSaleMs = existingRef.lastPurchaseAt
      ? new Date(existingRef.lastPurchaseAt).getTime()
      : new Date(existingRef.createdAt || nowIso).getTime();
    const isCancelledNow = params.subscriptionStatus === "cancelled" || params.subscriptionStatus === "blocked";
    const withinTrialWindow = Date.now() - prevSaleMs < AFFILIATE_TRIAL_HOLD_DAYS * 24 * 60 * 60 * 1000;

    const updatedRef: AffiliateReferralRecord = {
      ...existingRef,
      ...(params.companyName ? { companyName: params.companyName } : {}),
      ...(params.companyEmail ? { companyEmail: params.companyEmail } : {}),
      plan: params.plan ? normPlan : existingRef.plan,
      subscriptionStatus: params.subscriptionStatus || existingRef.subscriptionStatus,
      ...(params.lastPurchasePlan ? { lastPurchasePlan: normalizePlanForAffiliate(params.lastPurchasePlan) } : {}),
      ...(typeof params.lastPurchaseAmount === "number" ? { lastPurchaseAmount: params.lastPurchaseAmount } : {}),
      ...(hasPaidAmount ? { lastPurchaseAt: nowIso, cancelledDuringTrial: false } : {}),
      ...(isCancelledNow && withinTrialWindow ? { cancelledDuringTrial: true } : {}),
      ...(params.subscriptionExpiresAt !== undefined ? { subscriptionExpiresAt: params.subscriptionExpiresAt } : {}),
      updatedAt: nowIso
    };
    store.referrals[refIdx] = updatedRef;
    await saveAffiliatesStore(store);

    if (affiliate && params.triggerSalePush && (normPlan === "premium_monthly" || normPlan === "premium_annual")) {
      const eventKind = normPlan === "premium_annual" ? "sale_annual" : "sale_monthly";
      await triggerAffiliatePushNotification({
        store,
        affiliate,
        companyName: updatedRef.companyName || params.companyName || "Utilizador",
        eventKind,
        eventUniqueId: params.eventUniqueId || `${cleanCompanyId}:${normPlan}:${nowIso.slice(0, 16)}`
      });
    }
  };

  app.post(
    "/api/webhook",
    express.raw({ type: "application/json" }),
    async (req, res) => {
      const sig = req.headers["stripe-signature"] as string;
      let event;

      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET || ""
        );
      } catch (err: any) {
        console.error(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Handle the event
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const companyId = session.client_reference_id;
          const planType = session.metadata?.planType;

          if (companyId && planType) {
            const isAnn = planType === 'premium_annual' || planType === 'annual';
            const now = new Date();
            let expiryDate = new Date();
            if (isAnn) {
              expiryDate.setFullYear(now.getFullYear() + 1);
            } else {
              expiryDate.setDate(now.getDate() + 30);
            }

            const { error } = await supabase
              .from("companies")
              .update({ 
                plan: planType,
                stripe_customer_id: session.customer as string,
                stripe_subscription_id: session.subscription as string,
                subscription_expires_at: expiryDate.toISOString()
              })
              .eq("id", companyId);
            
            if (error) console.error("Error updating company plan:", error);

            try {
              const rawAmountTotal = typeof session.amount_total === "number"
                ? session.amount_total
                : (isAnn ? 8990 : 990);
              const amountTotal = rawAmountTotal / 100;
              const amountBase = Math.round((amountTotal / 1.23) * 100) / 100;
              const ivaAmount = Math.round((amountTotal - amountBase) * 100) / 100;

              const { data: comp } = await supabase.from("companies").select("name").eq("id", companyId).single();
              const companyName = comp?.name || "Cliente";

              await supabase.from("transactions").insert({
                id: Math.random().toString(36).substr(2, 9).toUpperCase(),
                company_id: companyId,
                company_name: companyName,
                plan_type: planType,
                amount: amountBase,
                iva_amount: ivaAmount,
                total_amount: amountTotal,
                date: new Date().toISOString()
              });

              if (dispatchPushBroadcastRef) {
                const planDisplay = isAnn ? "Premium Anual" : "Premium Mensal";
                dispatchPushBroadcastRef(
                  "🎉 Assinatura Ativada!",
                  `Parabéns! O seu plano ${planDisplay} já está ativo no Átrios App.`,
                  companyId,
                  { companyId, type: "subscription_activated", sourceLang: "pt", url: "/?tab=plans", tag: `sub-activated-${session.id}` }
                ).catch(() => {});
                dispatchPushBroadcastRef(
                  "💰 Nova Venda Confirmada! 🎉",
                  `A empresa "${companyName}" concluiu o pagamento do plano ${planDisplay} (€${amountTotal.toFixed(2)}).`,
                  "master",
                  { companyId, type: "sale_confirmed", sourceLang: "pt", url: "/?view=master", tag: `sale-confirmed-${session.id}` }
                ).catch(() => {});
              }

              void updateAffiliateReferralsOnCompanyChange({
                companyId,
                companyName,
                plan: planType,
                subscriptionStatus: "active",
                lastPurchasePlan: planType,
                lastPurchaseAmount: amountTotal,
                subscriptionExpiresAt: expiryDate.toISOString(),
                eventUniqueId: `stripe_${session.id}`,
                triggerSalePush: amountTotal > 0
              }).catch(() => {});
            } catch (txErr) {
              console.error("Error recording transaction in webhook:", txErr);
            }
          }
          break;
        }
        case "invoice.paid": {
          const invoice = event.data.object as any;
          const subscriptionId = invoice.subscription as string;
          
          if (subscriptionId) {
            const subscription: any = await stripe.subscriptions.retrieve(subscriptionId);
            const companyId = subscription?.metadata?.companyId;
            const planType = subscription?.metadata?.planType;

            if (companyId && planType) {
              const isAnn = planType === 'premium_annual' || planType === 'annual';
              const expiryDate = subscription?.current_period_end 
                ? new Date(subscription.current_period_end * 1000).toISOString()
                : (isAnn ? new Date(Date.now() + 365 * 86400000).toISOString() : new Date(Date.now() + 30 * 86400000).toISOString());

              const { error } = await supabase
                .from("companies")
                .update({ 
                  plan: planType,
                  stripe_customer_id: invoice.customer as string,
                  stripe_subscription_id: subscriptionId,
                  subscription_expires_at: expiryDate
                })
                .eq("id", companyId);
              
              if (error) console.error("Error updating company plan (invoice.paid):", error);
              if (!error && invoice.billing_reason === "subscription_cycle" && dispatchPushBroadcastRef) {
                const planDisplay = isAnn ? "Premium Anual" : "Premium Mensal";
                dispatchPushBroadcastRef(
                  "🔄 Assinatura Renovada!",
                  `A sua assinatura ${planDisplay} foi renovada com sucesso no Átrios App.`,
                  companyId,
                  { companyId, type: "subscription_renewed", sourceLang: "pt", url: "/?tab=plans", tag: `sub-renewed-${invoice.id}` }
                ).catch(() => {});
                dispatchPushBroadcastRef(
                  "💰 Renovação de Assinatura Paga!",
                  `A assinatura ${planDisplay} da empresa "${companyId}" foi renovada automaticamente.`,
                  "master",
                  { companyId, type: "sale_renewed", sourceLang: "pt", url: "/?view=master", tag: `sale-renewed-${invoice.id}` }
                ).catch(() => {});
              }
              if (!error) {
                const paidAmount = typeof invoice.amount_paid === "number"
                  ? invoice.amount_paid / 100
                  : (isAnn ? 89.9 : 9.9);
                if (paidAmount > 0) {
                  try {
                    const twoMinsAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
                    const { data: recentTx } = await supabase
                      .from("transactions")
                      .select("id")
                      .eq("company_id", companyId)
                      .gte("date", twoMinsAgo)
                      .limit(1);
                    if (!recentTx || recentTx.length === 0) {
                      const { data: compRow } = await supabase.from("companies").select("name").eq("id", companyId).maybeSingle();
                      const amountBase = Math.round((paidAmount / 1.23) * 100) / 100;
                      const ivaAmount = Math.round((paidAmount - amountBase) * 100) / 100;
                      await supabase.from("transactions").insert({
                        id: Math.random().toString(36).substr(2, 9).toUpperCase(),
                        company_id: companyId,
                        company_name: compRow?.name || "Cliente",
                        plan_type: planType,
                        amount: amountBase,
                        iva_amount: ivaAmount,
                        total_amount: paidAmount,
                        date: new Date().toISOString()
                      });
                    }
                  } catch (txInvErr) {
                    console.warn("Could not backfill transaction on invoice.paid:", txInvErr);
                  }
                }
                void updateAffiliateReferralsOnCompanyChange({
                  companyId,
                  plan: planType,
                  subscriptionStatus: "active",
                  lastPurchasePlan: planType,
                  lastPurchaseAmount: paidAmount,
                  subscriptionExpiresAt: expiryDate,
                  eventUniqueId: `inv_${invoice.id}`,
                  triggerSalePush: paidAmount > 0 && invoice.billing_reason !== "subscription_cycle"
                }).catch(() => {});
              }
            }
          }
          break;
        }
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          const { data: cancelledRows } = await supabase
            .from("companies")
            .select("id, email, plan, subscriptionExpiresAt, subscription_expires_at")
            .eq("stripe_subscription_id", subscription.id);
          const { error } = await supabase
            .from("companies")
            .update({ plan: "free", stripe_subscription_id: null, subscription_expires_at: null })
            .eq("stripe_subscription_id", subscription.id);
          
          if (error) console.error("Error reverting company to free plan:", error);
          if (Array.isArray(cancelledRows)) {
            for (const row of cancelledRows) {
              if (!row?.id) continue;
              const rawExp = row.subscriptionExpiresAt || row.subscription_expires_at;
              const expMs = (rawExp && !isNaN(new Date(rawExp).getTime())) ? new Date(rawExp).getTime() : Date.now();
              void dispatchSubscriptionPushEvent({
                companyId: String(row.id),
                email: row.email ? String(row.email) : undefined,
                kind: "expired",
                expMs,
                plan: String(row.plan || "")
              });
              void updateAffiliateReferralsOnCompanyChange({
                companyId: String(row.id),
                plan: "free",
                subscriptionStatus: "cancelled",
                subscriptionExpiresAt: "",
                eventUniqueId: `cancel_${subscription.id}_${row.id}`,
                triggerSalePush: false
              }).catch(() => {});
            }
          }
          break;
        }
        case "charge.refunded": {
          const charge = event.data.object as Stripe.Charge;
          const customerId = typeof charge.customer === "string" ? charge.customer : charge.customer?.id;
          const isFullRefund = Boolean(charge.refunded || (charge.amount > 0 && charge.amount_refunded >= charge.amount));
          if (customerId) {
            const { data: refundedRows } = await supabase
              .from("companies")
              .select("id")
              .eq("stripe_customer_id", customerId);
            if (Array.isArray(refundedRows)) {
              if (isFullRefund) {
                await supabase
                  .from("companies")
                  .update({ plan: "free", stripe_subscription_id: null, subscription_expires_at: null })
                  .eq("stripe_customer_id", customerId);
              }
              for (const row of refundedRows) {
                if (!row?.id) continue;
                void updateAffiliateReferralsOnCompanyChange({
                  companyId: String(row.id),
                  plan: "free",
                  subscriptionStatus: "cancelled",
                  lastPurchaseAmount: 0,
                  subscriptionExpiresAt: "",
                  eventUniqueId: `refund_${charge.id}_${row.id}`,
                  triggerSalePush: false
                }).catch(() => {});
              }
            }
          }
          break;
        }
      }

      res.json({ received: true });
    }
  );

  // Parse JSON bodies for other routes
  app.use(express.json());

  // Error handler for malformed JSON
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      console.error("Malformed JSON:", err.message);
      return res.status(400).json({ error: "Malformed JSON body" });
    }
    next();
  });

  // In-memory + persistent + cloud-synced real-time user online presence tracker
  const presenceCacheFilePath = path.join(process.cwd(), "presence_cache.json");
  const userOnlineMap: Record<string, string> = Object.create(null);

  const sanitizePresenceKey = (val: unknown): string => {
    if (typeof val !== "string" && typeof val !== "number") return "";
    const trimmed = String(val).trim();
    if (!trimmed || trimmed.length > 128) return "";
    if (trimmed === "__proto__" || trimmed === "constructor" || trimmed === "prototype") return "";
    return trimmed;
  };

  try {
    if (fs.existsSync(presenceCacheFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(presenceCacheFilePath, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed)) {
          const safeKey = sanitizePresenceKey(k);
          if (safeKey && typeof v === "string" && !isNaN(new Date(v).getTime())) {
            userOnlineMap[safeKey] = v;
          }
        }
      }
    }
  } catch (e) {
    console.warn("[Presence] Could not read presence_cache.json:", e);
  }

  let presenceSaveTimer: ReturnType<typeof setTimeout> | null = null;
  const schedulePresenceSave = () => {
    if (presenceSaveTimer) return;
    presenceSaveTimer = setTimeout(() => {
      presenceSaveTimer = null;
      try {
        const snapshot: Record<string, string> = {};
        for (const key of Object.keys(userOnlineMap)) {
          snapshot[key] = userOnlineMap[key];
        }
        fs.writeFileSync(presenceCacheFilePath, JSON.stringify(snapshot), "utf8");
      } catch (e) {
        console.warn("[Presence] Could not write presence_cache.json:", e);
      }
    }, 1500);
  };

  const lastSupabasePresenceWrite: Record<string, number> = Object.create(null);
  let lastSupabasePresenceRead = 0;

  const mergeCloudPresenceRows = async () => {
    const now = Date.now();
    if (now - lastSupabasePresenceRead < 4000) return;
    lastSupabasePresenceRead = now;
    try {
      const { data, error } = await supabase
        .from("app_settings")
        .select("id, config_data, updated_at")
        .like("id", "presence_%");
      if (error || !Array.isArray(data)) return;
      for (const row of data) {
        let parsed: any = null;
        try {
          parsed = typeof row.config_data === "string" ? JSON.parse(row.config_data) : row.config_data;
        } catch {}
        const lastSeenAt = parsed?.lastSeenAt || row.updated_at;
        if (!lastSeenAt || isNaN(new Date(lastSeenAt).getTime())) continue;
        const tsMs = new Date(lastSeenAt).getTime();
        const cId = sanitizePresenceKey(parsed?.companyId || String(row.id || "").replace(/^presence_/, ""));
        const em = sanitizePresenceKey(parsed?.email).toLowerCase();
        const keys = [cId, cId.toLowerCase(), cId.toUpperCase(), em].filter(Boolean);
        for (const k of keys) {
          const existingMs = userOnlineMap[k] ? new Date(userOnlineMap[k]).getTime() : 0;
          if (tsMs > existingMs) {
            userOnlineMap[k] = new Date(tsMs).toISOString();
          }
        }
      }
    } catch {}
  };

  app.post("/api/user/ping", (req, res) => {
    const cId = sanitizePresenceKey(req.body?.companyId || req.body?.company_id || req.body?.companyid || req.body?.id);
    const em = sanitizePresenceKey(req.body?.email).toLowerCase();
    const nowIso = new Date().toISOString();

    if (cId) {
      userOnlineMap[cId] = nowIso;
      userOnlineMap[cId.toLowerCase()] = nowIso;
      userOnlineMap[cId.toUpperCase()] = nowIso;
    }
    if (em) {
      userOnlineMap[em] = nowIso;
    }

    if (cId || em) {
      schedulePresenceSave();
      const cloudKey = (cId || em).replace(/[^a-zA-Z0-9_@.-]/g, "_");
      const nowMs = Date.now();
      if (!lastSupabasePresenceWrite[cloudKey] || nowMs - lastSupabasePresenceWrite[cloudKey] >= 15000) {
        lastSupabasePresenceWrite[cloudKey] = nowMs;
        try {
          supabase
            .from("app_settings")
            .upsert({
              id: `presence_${cloudKey}`,
              config_data: JSON.stringify({
                companyId: cId || undefined,
                email: em || undefined,
                lastSeenAt: nowIso
              }),
              updated_at: nowIso
            })
            .then(() => {}, () => {});
        } catch {}
      }

      return res.json({ success: true, companyId: cId || undefined, email: em || undefined, lastSeenAt: nowIso });
    }
    return res.status(400).json({ error: "companyId or email missing" });
  });

  const AUTH_TOKEN_SECRET = (process.env.AUTH_TOKEN_SECRET || crypto.randomBytes(32).toString("hex")).trim();
  const AUTH_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
  const MASTER_AUTH_FILE = path.join(process.cwd(), "master_auth.json");
  const DEFAULT_MASTER_EMAILS = [
    "jeferson.goes36@gmail.com",
    "atriossoftware@gmail.com",
    "izarellebraga@gmail.com"
  ];

  const getAllowedMasterEmails = (): Set<string> => {
    const allowed = new Set<string>(DEFAULT_MASTER_EMAILS);
    const rawEnv = (process.env.MASTER_EMAIL || "").trim();
    if (rawEnv) {
      rawEnv
        .split(/[\s,;]+/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .forEach((email) => allowed.add(email));
    }
    return allowed;
  };

  interface MasterAuthRecord {
    passwordHash: string;
    claimedByEmail?: string;
    updatedAt?: string;
  }

  const readMasterAuthFile = (): MasterAuthRecord | null => {
    try {
      if (!fs.existsSync(MASTER_AUTH_FILE)) return null;
      const parsed = JSON.parse(fs.readFileSync(MASTER_AUTH_FILE, "utf8"));
      if (parsed && typeof parsed.passwordHash === "string" && parsed.passwordHash.startsWith("scrypt:")) {
        return parsed as MasterAuthRecord;
      }
    } catch (e) {
      console.warn("[Auth] Could not read master_auth.json:", e);
    }
    return null;
  };

  const hasMasterAuthHash = (): boolean => Boolean(readMasterAuthFile());

  const hashMasterPassword = (password: string): string => {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return `scrypt:${salt}:${derived}`;
  };

  const verifyScryptHash = (password: string, storedHash: string): boolean => {
    try {
      const parts = storedHash.split(":");
      if (parts.length !== 3 || parts[0] !== "scrypt") return false;
      const [, salt, hexDigest] = parts;
      const expectedBuf = Buffer.from(hexDigest, "hex");
      const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length);
      return expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);
    } catch {
      return false;
    }
  };

  const verifyConstantTime = (a: string, b: string): boolean => {
    const hashA = crypto.createHash("sha256").update(a, "utf8").digest();
    const hashB = crypto.createHash("sha256").update(b, "utf8").digest();
    return crypto.timingSafeEqual(hashA, hashB);
  };

  const verifyMasterPassword = (candidatePassword: string): boolean => {
    const envPass = (process.env.MASTER_PASSWORD || "").trim();
    if (envPass) {
      return (
        verifyConstantTime(candidatePassword, envPass) ||
        verifyConstantTime(candidatePassword.trim(), envPass)
      );
    }
    const record = readMasterAuthFile();
    if (!record) return false;
    return (
      verifyScryptHash(candidatePassword, record.passwordHash) ||
      verifyScryptHash(candidatePassword.trim(), record.passwordHash)
    );
  };

  interface AuthTokenPayload {
    role: "master" | "user" | "affiliate";
    email?: string;
    companyId?: string;
    affiliateId?: string;
    iat: number;
    exp: number;
  }

  const createAuthToken = (claims: { role: "master" | "user" | "affiliate"; email?: string; companyId?: string; affiliateId?: string }): string => {
    const now = Date.now();
    const payload: AuthTokenPayload = {
      ...claims,
      iat: now,
      exp: now + AUTH_TOKEN_TTL_MS
    };
    const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
    const sig = crypto.createHmac("sha256", AUTH_TOKEN_SECRET).update(encoded).digest("base64url");
    return `${encoded}.${sig}`;
  };

  const verifyAuthToken = (token: string): AuthTokenPayload | null => {
    try {
      const parts = token.split(".");
      if (parts.length !== 2) return null;
      const [encoded, sig] = parts;
      const expectedSig = crypto.createHmac("sha256", AUTH_TOKEN_SECRET).update(encoded).digest("base64url");
      const sigBuf = Buffer.from(sig, "utf8");
      const expectedBuf = Buffer.from(expectedSig, "utf8");
      if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
        return null;
      }
      const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as AuthTokenPayload;
      if (!payload || typeof payload.exp !== "number" || payload.exp <= Date.now()) {
        return null;
      }
      if (payload.role !== "master" && payload.role !== "user" && payload.role !== "affiliate") {
        return null;
      }
      return payload;
    } catch {
      return null;
    }
  };

  const extractBearerToken = (req: express.Request): string | null => {
    const authHeader = req.headers.authorization;
    if (!authHeader || typeof authHeader !== "string") return null;
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    return match ? match[1].trim() : null;
  };

  const requireMasterAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }
    const payload = verifyAuthToken(token);
    if (!payload) {
      return res.status(401).json({ success: false, error: "Invalid or expired session token" });
    }
    if (payload.role !== "master") {
      return res.status(403).json({ success: false, error: "Master privileges required" });
    }
    (req as any).auth = payload;
    next();
  };

  app.get("/api/auth/master-status", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    const hasEnvPasscode = Boolean((process.env.MASTER_PASSWORD || "").trim());
    const needsSetup = !hasEnvPasscode && !hasMasterAuthHash();
    return res.json({
      success: true,
      needsSetup,
      hasEnvPasscode
    });
  });

  app.post("/api/auth/master-setup", (req, res) => {
    try {
      const hasEnvPasscode = Boolean((process.env.MASTER_PASSWORD || "").trim());
      if (hasEnvPasscode) {
        return res.status(409).json({
          success: false,
          error: "Senha Master já configurada nas variáveis de ambiente do servidor."
        });
      }
      if (hasMasterAuthHash()) {
        return res.status(409).json({
          success: false,
          error: "A senha Master já foi definida. Utilize o login normal."
        });
      }

      const cleanEmail = typeof req.body?.email === "string" ? req.body.email.toLowerCase().trim() : "";
      const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";

      if (!cleanEmail || !getAllowedMasterEmails().has(cleanEmail)) {
        return res.status(403).json({
          success: false,
          error: "Este email não tem permissão para configurar o acesso Master."
        });
      }
      if (rawPassword.trim().length < 4) {
        return res.status(400).json({
          success: false,
          error: "A senha Master deve ter pelo menos 4 caracteres."
        });
      }

      const record: MasterAuthRecord = {
        passwordHash: hashMasterPassword(rawPassword.trim()),
        claimedByEmail: cleanEmail,
        updatedAt: new Date().toISOString()
      };

      try {
        fs.writeFileSync(MASTER_AUTH_FILE, JSON.stringify(record, null, 2), {
          encoding: "utf8",
          flag: "wx",
          mode: 0o600
        });
      } catch (writeErr: any) {
        if (writeErr?.code === "EEXIST") {
          return res.status(409).json({
            success: false,
            error: "A senha Master já foi definida. Utilize o login normal."
          });
        }
        throw writeErr;
      }

      const token = createAuthToken({ role: "master", email: cleanEmail });
      console.log(`[Auth] Master password claimed successfully by ${cleanEmail}`);
      return res.json({
        success: true,
        token,
        role: "master",
        email: cleanEmail
      });
    } catch (err: any) {
      console.error("[Auth] master-setup error:", err);
      return res.status(500).json({ success: false, error: "Erro ao configurar senha Master." });
    }
  });

  app.post("/api/auth/master-login", (req, res) => {
    try {
      const cleanEmail = typeof req.body?.email === "string" ? req.body.email.toLowerCase().trim() : "";
      const rawPassword = typeof req.body?.password === "string" ? req.body.password : "";

      if (!cleanEmail || !rawPassword) {
        return res.status(400).json({
          success: false,
          error: "Email e senha são obrigatórios."
        });
      }

      if (!getAllowedMasterEmails().has(cleanEmail)) {
        return res.status(401).json({
          success: false,
          error: "Credenciais inválidas."
        });
      }

      const hasEnvPasscode = Boolean((process.env.MASTER_PASSWORD || "").trim());
      if (!hasEnvPasscode && !hasMasterAuthHash()) {
        return res.status(409).json({
          success: false,
          needsSetup: true,
          error: "Senha Master ainda não configurada. Defina uma senha para ativar o painel."
        });
      }

      if (!verifyMasterPassword(rawPassword)) {
        return res.status(401).json({
          success: false,
          error: "Credenciais inválidas."
        });
      }

      const token = createAuthToken({ role: "master", email: cleanEmail });
      console.log(`[Auth] Master login granted for ${cleanEmail}`);
      return res.json({
        success: true,
        token,
        role: "master",
        email: cleanEmail
      });
    } catch (err: any) {
      console.error("[Auth] master-login error:", err);
      return res.status(500).json({ success: false, error: "Erro interno na autenticação Master." });
    }
  });

  app.post("/api/auth/change-password", requireMasterAuth, async (req, res) => {
    try {
      const companyId = typeof req.body?.companyId === "string" ? req.body.companyId.trim() : "";
      const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

      if (!companyId || !newPassword.trim()) {
        return res.status(400).json({
          success: false,
          error: "companyId e newPassword são obrigatórios."
        });
      }

      let supabaseErrorMessage: string | null = null;
      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const { error } = await supabase
          .from("companies")
          .update({ password: newPassword })
          .eq("id", companyId);
        if (error) {
          supabaseErrorMessage = error.message;
          console.warn("[Auth] Failed updating company password in Supabase:", error.message);
        }
      }

      const hybridCompanies = getHybridCompanies();
      const idx = hybridCompanies.findIndex((c) => String(c.id) === companyId);
      if (idx > -1) {
        hybridCompanies[idx] = {
          ...hybridCompanies[idx],
          password: newPassword,
          updatedAt: new Date().toISOString()
        };
        saveHybridCompanies(hybridCompanies);
      }

      if (supabaseErrorMessage && idx === -1) {
        return res.status(500).json({ success: false, error: supabaseErrorMessage });
      }

      return res.json({ success: true });
    } catch (err: any) {
      console.error("[Auth] change-password error:", err);
      return res.status(500).json({ success: false, error: err?.message || "Erro ao alterar senha." });
    }
  });

  app.get("/api/user/last-seen", requireMasterAuth, async (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    await mergeCloudPresenceRows();
    const snapshot: Record<string, string> = {};
    for (const key of Object.keys(userOnlineMap)) {
      snapshot[key] = userOnlineMap[key];
    }
    return res.json({ success: true, lastSeenMap: snapshot });
  });

  // Monitor automático de expiração de planos/testes encontra-se abaixo após sendPushBroadcast (runSubscriptionExpiryMonitor)

  // =========================================================================
  // SISTEMA HÍBRIDO DE CONTINGÊNCIA (Fallback quando Supabase excede cota)
  // =========================================================================
  const hybridCompaniesFilePath = path.join(process.cwd(), "companies_hybrid.json");

  const getHybridCompanies = (): any[] => {
    try {
      if (fs.existsSync(hybridCompaniesFilePath)) {
        const raw = fs.readFileSync(hybridCompaniesFilePath, "utf8");
        return JSON.parse(raw) || [];
      }
    } catch (e) {
      console.warn("[Hybrid Engine] Error reading companies_hybrid.json:", e);
    }
    return [];
  };

  const saveHybridCompanies = (companies: any[]) => {
    try {
      fs.writeFileSync(hybridCompaniesFilePath, JSON.stringify(companies, null, 2), "utf8");
    } catch (e) {
      console.error("[Hybrid Engine] Error writing companies_hybrid.json:", e);
    }
  };

  // Sincronizar empresa para armazenamento de contingência local do servidor (+ backfill seguro no Supabase se faltar senha/createdAt)
  app.post("/api/hybrid/sync-company", async (req, res) => {
    try {
      const company = req.body?.company;
      if (!company || !company.id) {
        return res.status(400).json({ error: "Invalid company payload" });
      }

      const companies = getHybridCompanies();
      const normEmail = company.email ? String(company.email).toLowerCase().trim() : "";
      const idx = companies.findIndex(c => 
        String(c.id) === String(company.id) || 
        (normEmail && c.email && String(c.email).toLowerCase().trim() === normEmail)
      );

      const incomingPass = typeof company.password === 'string' && company.password.length > 0 ? company.password : "";
      const resolvedCreatedAt = company.createdAt || company.created_at || company.firstLoginAt || new Date().toISOString();

      if (idx > -1) {
        const existingPass = companies[idx]?.password ? String(companies[idx].password) : "";
        companies[idx] = {
          ...companies[idx],
          ...company,
          password: incomingPass || existingPass,
          createdAt: companies[idx]?.createdAt || resolvedCreatedAt,
          updatedAt: new Date().toISOString()
        };
      } else {
        companies.push({ ...company, createdAt: resolvedCreatedAt, updatedAt: new Date().toISOString() });
      }

      saveHybridCompanies(companies);

      if ((incomingPass || resolvedCreatedAt) && process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const sbPatch: Record<string, any> = {
            id: String(company.id),
            name: String(company.name || 'Empresa').trim(),
            email: normEmail,
            plan: String(company.plan || 'free'),
            createdAt: resolvedCreatedAt
          };
          if (incomingPass) sbPatch.password = incomingPass;
          if (company.lastLocale) sbPatch.lastLocale = company.lastLocale;
          if (company.isBlocked !== undefined) sbPatch.isBlocked = Boolean(company.isBlocked);
          await supabase.from("companies").upsert(sbPatch, { onConflict: "id" });
        } catch (sbErr) {
          console.warn("[Hybrid Engine] Supabase backfill warning:", sbErr);
        }
      }

      return res.json({ success: true, count: companies.length });
    } catch (err: any) {
      console.error("[Hybrid Engine] Error in sync-company:", err);
      return res.status(500).json({ error: err.message || "Internal server error" });
    }
  });

  // Autenticação de contingência contra o servidor (caso o Supabase esteja sem cota)
  app.post("/api/hybrid/auth-check", (req, res) => {
    try {
      const email = req.body?.email ? String(req.body.email).toLowerCase().trim() : "";
      const password = req.body?.password ? String(req.body.password).trim() : "";

      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Email and password required" });
      }

      const companies = getHybridCompanies();
      const found = companies.find(c => String(c.email).toLowerCase().trim() === email);

      if (found) {
        const storedPass = found.password ? String(found.password) : "";
        const passMatches = Boolean(storedPass) && (storedPass === password || storedPass.trim() === password);
        if (passMatches) {
          const safeCompany = { ...found };
          delete safeCompany.password;
          const token = createAuthToken({
            role: "user",
            companyId: String(found.id),
            email: String(found.email || email).toLowerCase().trim()
          });
          return res.json({ 
            success: true, 
            company: safeCompany, 
            token,
            source: "hybrid_server" 
          });
        }
      }

      return res.json({ success: false, error: "User not found or password incorrect" });
    } catch (err: any) {
      console.error("[Hybrid Engine] Error in auth-check:", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // Lista de empresas do servidor híbrido (para sincronização)
  app.get("/api/hybrid/companies", requireMasterAuth, (req, res) => {
    try {
      const companies = getHybridCompanies();
      return res.json({ success: true, companies, count: companies.length });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  // Consulta autoritativa de status (isBlocked/plano) para evitar bloqueio preso no cache local
  app.get("/api/hybrid/company-status/:id", async (req, res) => {
    try {
      const targetId = String(req.params.id || "").trim();
      if (!targetId) return res.status(400).json({ success: false, error: "Missing company ID" });

      let sbRow: any = null;
      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const { data } = await supabase.from("companies").select("id, isBlocked, plan, subscriptionExpiresAt, email, lastLocale").eq("id", targetId).maybeSingle();
        if (data) sbRow = data;
      }

      const hybridRow = getHybridCompanies().find((c) => String(c.id) === targetId);
      const sourceRow = sbRow || hybridRow;
      if (!sourceRow) {
        return res.json({ success: true, found: false });
      }

      return res.json({
        success: true,
        found: true,
        id: String(sourceRow.id),
        isBlocked: Boolean(sbRow ? (sbRow.isBlocked ?? sbRow.is_blocked) : (hybridRow?.isBlocked ?? hybridRow?.is_blocked ?? false)),
        plan: sourceRow.plan || "free",
        subscriptionExpiresAt: sourceRow.subscriptionExpiresAt || sourceRow.subscription_expires_at || null
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // Toggle atômico de suspensão/reativação no Supabase + servidor híbrido
  app.post("/api/master/toggle-block", requireMasterAuth, async (req, res) => {
    try {
      const companyId = String(req.body?.companyId || "").trim();
      const willBlock = Boolean(req.body?.isBlocked);
      if (!companyId) {
        return res.status(400).json({ success: false, error: "companyId obrigatório" });
      }

      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const { error: e1 } = await supabase.from("companies").update({ isBlocked: willBlock }).eq("id", companyId);
        if (e1) {
          await supabase.from("companies").update({ is_blocked: willBlock }).eq("id", companyId).then(() => {}, () => {});
        }
      }

      const companies = getHybridCompanies();
      const idx = companies.findIndex((c) => String(c.id) === companyId);
      let currentPlan = "free";
      if (idx > -1) {
        currentPlan = String(companies[idx].plan || "free");
        companies[idx] = {
          ...companies[idx],
          isBlocked: willBlock,
          updatedAt: new Date().toISOString()
        };
        saveHybridCompanies(companies);
      }

      void updateAffiliateReferralsOnCompanyChange({
        companyId,
        subscriptionStatus: willBlock
          ? "blocked"
          : (normalizePlanForAffiliate(currentPlan) === "free" ? "free" : "active")
      });

      return res.json({ success: true, companyId, isBlocked: willBlock });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // Status de saúde do modo híbrido
  app.get("/api/hybrid/status", requireMasterAuth, async (req, res) => {
    let supabaseStatus = "operational";
    let supabaseError: any = null;

    try {
      const { error } = await supabase.from("companies").select("id").limit(1);
      if (error) {
        supabaseError = error;
        const msg = String(error.message || "").toLowerCase();
        if (error.code === "429" || msg.includes("quota") || msg.includes("limit") || msg.includes("paused") || msg.includes("payment")) {
          supabaseStatus = "quota_exceeded";
        } else {
          supabaseStatus = "degraded";
        }
      }
    } catch (e: any) {
      supabaseStatus = "offline";
      supabaseError = e.message;
    }

    const hybridCount = getHybridCompanies().length;

    return res.json({
      success: true,
      supabaseStatus,
      supabaseError,
      hybridCompaniesSaved: hybridCount,
      hybridStorageActive: true
    });
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      env: {
        hasStripeKey: !!process.env.STRIPE_SECRET_KEY,
        hasMonthlyPrice: !!process.env.STRIPE_MONTHLY_PRICE_ID,
        hasAnnualPrice: !!process.env.STRIPE_ANNUAL_PRICE_ID,
        hasSupabaseUrl: !!process.env.SUPABASE_URL,
        hasSupabaseKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
        hasGeminiKey: !!process.env.GEMINI_API_KEY,
        appUrl: process.env.APP_URL,
        nodeEnv: process.env.NODE_ENV
      }
    });
  });

  // Configuração pública de URL para QR Codes, PWA e compartilhamento ao vivo
  app.get("/api/public-config", (req, res) => {
    const forwardedProto = (req.headers['x-forwarded-proto'] as string) || 'https';
    const forwardedHost = (req.headers['x-forwarded-host'] as string) || req.headers.host;
    const reqOrigin = forwardedHost ? `${forwardedProto}://${forwardedHost}` : null;
    const publicUrl = process.env.APP_URL || reqOrigin || "https://ais-dev-ahbfibyzzg5lvc7lb232ui-37225789255.europe-west1.run.app";

    return res.json({
      success: true,
      publicUrl,
      appUrl: process.env.APP_URL || null
    });
  });

  // Tradutor de Voz & Texto Bidirecional (Modo Intérprete) com Gemini + Google Translate Fallback
  app.post("/api/translate", async (req, res) => {
    try {
      const { text, sourceLang = "auto", targetLang = "en", context = "construction" } = req.body;
      if (!text || typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ error: "O texto para tradução é obrigatório." });
      }

      const result = await translateText({
        text,
        sourceLang,
        targetLang,
        context
      });

      return res.json({
        success: true,
        translatedText: result.translatedText,
        sourceLang: result.sourceLang,
        targetLang: result.targetLang,
        engine: result.engine
      });
    } catch (error: any) {
      console.error("[API /api/translate Error]", error);
      return res.status(500).json({ 
        success: false, 
        error: error.message || "Erro ao traduzir mensagem." 
      });
    }
  });

  // Streaming Text-to-Speech Endpoint de Alta Qualidade (Garante Áudio 100% Funcional em Qualquer Dispositivo/iOS/Android)
  app.get("/api/tts", async (req, res) => {
    try {
      const text = (req.query.text as string || "").trim();
      const rawLang = (req.query.lang as string || "pt").trim().toLowerCase();

      if (!text) {
        return res.status(400).send("Texto não fornecido.");
      }

      // Normalizar código de idioma para o motor de áudio
      let tl = "pt";
      if (rawLang.startsWith("pt")) tl = "pt";
      else if (rawLang.startsWith("en")) tl = "en";
      else if (rawLang.startsWith("fr")) tl = "fr";
      else if (rawLang.startsWith("es")) tl = "es";
      else if (rawLang.startsWith("de")) tl = "de";
      else if (rawLang.startsWith("it")) tl = "it";
      else if (rawLang.startsWith("ro")) tl = "ro";
      else if (rawLang.startsWith("ru")) tl = "ru";
      else if (rawLang.startsWith("uk")) tl = "uk";
      else if (rawLang.startsWith("pl")) tl = "pl";
      else if (rawLang.startsWith("ar")) tl = "ar";
      else if (rawLang.startsWith("hi")) tl = "hi";
      else if (rawLang.startsWith("bn")) tl = "bn";
      else if (rawLang.startsWith("nl")) tl = "nl";
      else if (rawLang.startsWith("zh")) tl = "zh-CN";
      else tl = rawLang.split("-")[0];

      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text.slice(0, 300))}&tl=${encodeURIComponent(tl)}&client=tw-ob`;

      const ttsResponse = await fetch(ttsUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          "Referer": "https://translate.google.com/"
        }
      });

      if (!ttsResponse.ok) {
        return res.status(ttsResponse.status).send("Erro ao obter áudio TTS");
      }

      const arrayBuffer = await ttsResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.set({
        "Content-Type": "audio/mpeg",
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "public, max-age=86400",
        "Accept-Ranges": "bytes"
      });

      return res.send(buffer);
    } catch (ttsErr: any) {
      console.error("[TTS Endpoint Error]", ttsErr);
      return res.status(500).send("Erro interno ao processar áudio.");
    }
  });

  // Memória para Salas de Chat Ao Vivo (Live Room / Intérprete Conectado)
  interface LiveChatRoom {
    messages: any[];
    clientLang?: string;
    userLang?: string;
    clientName?: string;
    lastActive?: number;
  }
  const activeChatRooms: Record<string, LiveChatRoom> = {};

  // Obter mensagens e estado da sala (incluindo idioma selecionado pelo cliente e persistência Supabase)
  app.get("/api/chat-room/:roomId", async (req, res) => {
    const { roomId } = req.params;
    let room = activeChatRooms[roomId];
    
    // Se a sala não estiver em memória ou sem mensagens, buscar histórico no Supabase
    if (!room || !room.messages || room.messages.length === 0) {
      if (!activeChatRooms[roomId]) {
        activeChatRooms[roomId] = { messages: [] };
      }
      room = activeChatRooms[roomId];

      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const { data, error } = await supabase
            .from("translation_messages")
            .select("*")
            .eq("room_id", roomId)
            .order("created_at", { ascending: true })
            .limit(100);

          if (!error && data && data.length > 0) {
            room.messages = data.map((d: any) => ({
              id: d.id,
              roomId: d.room_id || roomId,
              sender: d.sender || 'user',
              senderName: d.sender_name || (d.sender === 'user' ? 'Profissional' : 'Cliente'),
              originalText: d.original_text || '',
              translatedText: d.translated_text || d.original_text || '',
              sourceLang: d.source_lang || 'pt',
              targetLang: d.target_lang || 'en',
              timestamp: d.created_at,
              timeStr: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
          }
        } catch (dbErr) {
          console.warn("[Supabase Chat Room Fetch Warning]", dbErr);
        }
      }
    }

    return res.json({ 
      success: true, 
      roomId, 
      messages: room.messages || [],
      clientLang: room.clientLang || null,
      userLang: room.userLang || null,
      clientName: room.clientName || null,
      lastActive: room.lastActive || null
    });
  });

  // Notificar presença ou alteração de idioma na sala em tempo real
  app.post("/api/chat-room/:roomId/presence", (req, res) => {
    const { roomId } = req.params;
    const { clientLang, userLang, clientName, sender } = req.body;

    if (!activeChatRooms[roomId]) {
      activeChatRooms[roomId] = { messages: [] };
    }

    if (clientLang) activeChatRooms[roomId].clientLang = clientLang;
    if (userLang) activeChatRooms[roomId].userLang = userLang;
    if (clientName) activeChatRooms[roomId].clientName = clientName;
    activeChatRooms[roomId].lastActive = Date.now();

    return res.json({
      success: true,
      roomId,
      clientLang: activeChatRooms[roomId].clientLang,
      userLang: activeChatRooms[roomId].userLang,
      clientName: activeChatRooms[roomId].clientName
    });
  });

  // Enviar mensagem para a sala com tradução automática e sincronização Supabase
  app.post("/api/chat-room/:roomId/message", async (req, res) => {
    try {
      const { roomId } = req.params;
      const { 
        sender = 'user', // 'user' | 'client'
        senderName = '', 
        text = '', 
        sourceLang = 'pt', 
        targetLang = 'en',
        clientLang = '',
        userLang = '',
        companyId = '',
        audioData = null
      } = req.body;

      if (!text || !text.trim()) {
        return res.status(400).json({ error: "Texto da mensagem é obrigatório" });
      }

      if (!activeChatRooms[roomId]) {
        activeChatRooms[roomId] = { messages: [] };
      }

      if (sender === 'client' && clientLang) {
        activeChatRooms[roomId].clientLang = clientLang;
      }
      if (sender === 'user' && userLang) {
        activeChatRooms[roomId].userLang = userLang;
      }
      if (senderName && sender === 'client') {
        activeChatRooms[roomId].clientName = senderName;
      }
      activeChatRooms[roomId].lastActive = Date.now();

      // Determinar idiomas de origem e destino bidirecionais
      let effectiveSource = sourceLang;
      let effectiveTarget = targetLang;

      if (sender === 'client') {
        // Mensagem enviada pelo cliente: origem é idioma do cliente, destino é o idioma do profissional
        effectiveSource = sourceLang || clientLang || activeChatRooms[roomId].clientLang || 'en';
        effectiveTarget = userLang || activeChatRooms[roomId].userLang || targetLang || 'pt-PT';
      } else {
        // Mensagem enviada pelo profissional: origem é idioma do profissional, destino é o idioma do cliente
        effectiveSource = sourceLang || userLang || activeChatRooms[roomId].userLang || 'pt-PT';
        effectiveTarget = clientLang || activeChatRooms[roomId].clientLang || targetLang || 'en-US';
      }

      // Traduzir texto se os idiomas forem diferentes ou dialetos distintos
      let translatedText = text.trim();
      const cleanSrc = effectiveSource.trim().toLowerCase();
      const cleanTgt = effectiveTarget.trim().toLowerCase();
      const sl = cleanSrc.split('-')[0];
      const tl = cleanTgt.split('-')[0];

      if (cleanSrc !== cleanTgt && !(sl === tl && cleanSrc === cleanTgt)) {
        try {
          const transResult = await translateText({
            text: text.trim(),
            sourceLang: effectiveSource,
            targetLang: effectiveTarget,
            context: 'construction'
          });
          if (transResult && transResult.translatedText) {
            translatedText = transResult.translatedText;
          }
        } catch (e) {
          console.warn("[Chat Room Auto-Translate Warning]", e);
        }
      }

      const msgObj = {
        id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
        roomId,
        sender,
        senderName: senderName || (sender === 'user' ? 'Profissional' : 'Cliente'),
        originalText: text.trim(),
        translatedText,
        sourceLang: effectiveSource,
        targetLang: effectiveTarget,
        timestamp: new Date().toISOString(),
        timeStr: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      activeChatRooms[roomId].messages.push(msgObj);
      if (activeChatRooms[roomId].messages.length > 150) {
        activeChatRooms[roomId].messages = activeChatRooms[roomId].messages.slice(-150);
      }

      // Sincronizar no Supabase em background
      saveTranslationMessageToSupabase({
        id: msgObj.id,
        roomId,
        sender: msgObj.sender,
        senderName: msgObj.senderName,
        originalText: msgObj.originalText,
        translatedText: msgObj.translatedText,
        sourceLang: msgObj.sourceLang,
        targetLang: msgObj.targetLang,
        companyId: companyId || undefined,
        timestamp: msgObj.timestamp
      }).catch((err) => console.warn("[Supabase Background Save Warning]", err));

      // Se foi enviado pelo cliente, notificar o profissional por push se companyId foi fornecido
      if (sender === 'client' && companyId) {
        sendPushBroadcast(
          `💬 Nova mensagem do Cliente na Sala!`,
          `"${text.trim()}" (Traduzido: "${translatedText}")`,
          companyId,
          { url: `/?room=${roomId}`, sourceLang: 'pt' }
        ).catch(() => {});
      }

      return res.json({ success: true, message: msgObj });
    } catch (err: any) {
      console.error("[Chat Room Message Error]", err);
      return res.status(500).json({ error: err.message });
    }
  });

  // Limpar mensagens de uma sala (em memória e no Supabase)
  app.post("/api/chat-room/:roomId/clear", async (req, res) => {
    const { roomId } = req.params;
    if (activeChatRooms[roomId]) {
      activeChatRooms[roomId].messages = [];
    } else {
      activeChatRooms[roomId] = { messages: [] };
    }

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        supabase.from("translation_messages").delete().eq("room_id", roomId).then(() => {}, () => {});
      } catch (e) {}
    }

    return res.json({ success: true, message: "Histórico da sala limpo com sucesso." });
  });

  // ==========================================
  // API INTRO BANNERS (Banners de Apresentação em Tela Cheia)
  // Gerenciado com Supabase Service Role Key para garantir exclusão definitiva sem bloqueio RLS
  // ==========================================
  app.get("/api/intro-banners", async (req, res) => {
    try {
      if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        return res.json({ success: true, data: [] });
      }
      const { data, error } = await supabase.from("intro_banners").select("*");
      if (error) {
        console.warn("[API intro-banners] Aviso ao listar banners:", error);
        return res.status(200).json({ success: false, error: error.message, data: [] });
      }
      return res.json({ success: true, data: data || [] });
    } catch (err: any) {
      console.warn("[API intro-banners] Erro inesperado:", err);
      return res.status(200).json({ success: false, error: err.message, data: [] });
    }
  });

  app.delete("/api/intro-banners/:id", requireMasterAuth, async (req, res) => {
    try {
      const bannerId = req.params.id;
      if (!bannerId) {
        return res.status(400).json({ success: false, error: "ID do banner é obrigatório." });
      }

      console.log(`[API intro-banners] Excluindo banner ${bannerId} permanentemente da tabela intro_banners no Supabase...`);
      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const { error } = await supabase.from("intro_banners").delete().eq("id", bannerId);
        if (error) {
          console.error("[API intro-banners] Erro ao excluir no Supabase:", error);
          return res.status(500).json({ success: false, error: error.message });
        }
      }

      return res.json({ success: true, message: `Banner ${bannerId} excluído com sucesso.` });
    } catch (err: any) {
      console.error("[API intro-banners] Exceção ao excluir banner:", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // 1. Obter chave pública VAPID do Átrios para subscrever no browser
  app.get("/api/push/public-key", (req, res) => {
    res.json({ publicKey: vapidKeys.publicKey });
  });

  // 1.1 Estatísticas de Subscrições Ativas (para painel Master)
  app.get("/api/push/subscriptions", async (req, res) => {
    try {
      const force = req.query.refresh === '1' || req.query.refresh === 'true';
      const dbSubs = await fetchSubscriptionsFromSupabase(force);
      
      const subFile = path.join(process.cwd(), "push_subscriptions.json");
      let webSubscriptions: any[] = [];
      if (fs.existsSync(subFile)) {
        try {
          webSubscriptions = JSON.parse(fs.readFileSync(subFile, "utf8"));
        } catch (e) {}
      }

      const fcmSubFile = path.join(process.cwd(), "fcm_subscriptions.json");
      let fcmSubscriptions: any[] = [];
      if (fs.existsSync(fcmSubFile)) {
        try {
          fcmSubscriptions = JSON.parse(fs.readFileSync(fcmSubFile, "utf8"));
        } catch (e) {}
      }

      const webMap = new Map<string, any>();
      [...webSubscriptions, ...dbSubs.web].forEach(s => {
        const ep = s?.subscription?.endpoint;
        if (!ep) return;
        const prev = webMap.get(ep);
        webMap.set(ep, prev ? mergeSubRecord(s, prev) : s);
      });

      const uniqueWeb = Array.from(webMap.values()).map(s => ({
        companyId: s.companyId,
        plan: s.plan,
        role: s.role || (s.companyId === 'master' ? 'master' : 'user'),
        email: s.email,
        phone: s.phone,
        name: s.name,
        locale: s.locale || 'pt-PT',
        createdAt: s.createdAt,
        updatedAt: s.updatedAt
      }));

      const fcmMap = new Map<string, any>();
      [...fcmSubscriptions, ...dbSubs.fcm].forEach(s => {
        if (!s?.token) return;
        const prev = fcmMap.get(s.token);
        fcmMap.set(s.token, prev ? mergeSubRecord(s, prev) : s);
      });

      const { unique: dedupedFcm, obsoleteTokens } = dedupeFcmListByDevice(Array.from(fcmMap.values()));
      if (obsoleteTokens.length > 0) {
        void pruneObsoleteFcmTokens(obsoleteTokens);
      }

      const uniqueFcm = dedupedFcm.map(s => ({
        tokenPrefix: String(s.token || '').slice(0, 18),
        companyId: s.companyId,
        plan: s.plan,
        role: s.role || (s.companyId === 'master' ? 'master' : 'user'),
        email: s.email,
        phone: s.phone,
        name: s.name,
        locale: s.locale || 'pt-PT',
        createdAt: s.createdAt,
        updatedAt: s.updatedAt
      }));

      const isMasterRecord = (s: any) =>
        s.role === 'master' || s.companyId === 'master' || (s.plan === 'master' && s.role !== 'user');
      const masterCount = uniqueWeb.filter(isMasterRecord).length;
      const clientCount = uniqueWeb.filter(s => s.role === 'client' || (s.phone && !isMasterRecord(s) && !String(s.companyId || '').startsWith('comp_'))).length;
      const userCount = uniqueWeb.filter(s => !isMasterRecord(s) && s.role !== 'client').length;

      res.json({
        success: true,
        totals: {
          web: uniqueWeb.length,
          fcm: uniqueFcm.length,
          master: masterCount,
          users: userCount,
          clients: clientCount
        },
        dbDiagnostic: lastPushDbStatus,
        subscribers: uniqueWeb.slice(-50),
        fcmSubscribers: uniqueFcm.slice(-50)
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 2. Subscrever um dispositivo de utilizador no browser (Web Push VAPID)
  app.post("/api/push/subscribe", async (req, res) => {
    const { subscription, companyId, plan, email, role, phone, name, companyName, locale, explicitLocaleChange, resetMaster } = req.body;
    if (!subscription || !subscription.endpoint) {
      return res.status(400).json({ error: "Missing subscription object or endpoint URL" });
    }

    const subFile = path.join(process.cwd(), "push_subscriptions.json");
    let subscriptions: any[] = [];
    if (fs.existsSync(subFile)) {
      try {
        subscriptions = JSON.parse(fs.readFileSync(subFile, "utf8"));
      } catch (e) {
        console.error("Error reading subscriptions file", e);
      }
    }

    // Garantir lookup tanto no disco local quanto no cache/Supabase (vital após reinícios no Render)
    let knownSubs = getSubscriptionsImmediate().web;
    if (knownSubs.length === 0) {
      knownSubs = (await fetchSubscriptionsFromSupabase()).web;
    }

    const existingIndex = subscriptions.findIndex(sub => sub?.subscription?.endpoint === subscription.endpoint);
    const oldSubDisk = existingIndex > -1 ? subscriptions[existingIndex] : null;
    let oldSubCloud = knownSubs.find(sub => sub?.subscription?.endpoint === subscription.endpoint) || null;
    if (!oldSubDisk && !oldSubCloud) {
      const refreshed = await Promise.race([
        fetchSubscriptionsFromSupabase(true),
        new Promise<{ web: any[]; fcm: any[] }>((resolve) => setTimeout(() => resolve({ web: knownSubs, fcm: [] }), 1500))
      ]);
      oldSubCloud = refreshed.web.find(sub => sub?.subscription?.endpoint === subscription.endpoint) || null;
    }
    const oldSub = (oldSubDisk || oldSubCloud) ? mergeSubRecord(oldSubDisk, oldSubCloud) : null;

    // Preservar dados da conta já registada (incluindo Master no próprio aparelho) quando chegar um ping anónimo 'guest',
    // exceto quando for explicitamente solicitado logout do Master (`resetMaster: true`) ou login noutra conta.
    const isGuestIncoming = !companyId || companyId === 'guest';
    const isAffiliateIncoming = String(role || '').toLowerCase() === 'affiliate' || String(companyId || '').toLowerCase().startsWith('affiliate_');
    const isMasterIncoming = String(companyId || '').toLowerCase() === 'master' || String(role || '').toLowerCase() === 'master';
    const oldCompId = oldSub?.companyId ? String(oldSub.companyId) : '';
    const sameIdentity = !oldCompId || oldCompId === 'guest' || oldCompId.toLowerCase() === String(companyId || '').toLowerCase();
    const preserveOld = (isGuestIncoming && !Boolean(resetMaster)) || sameIdentity;

    const finalEmail = email || (preserveOld ? oldSub?.email : "") || "";
    const finalCompanyId = (companyId && companyId !== 'guest') ? companyId : (preserveOld && oldCompId && oldCompId !== 'guest' ? oldCompId : (companyId || "guest"));
    const isFinalAffiliate = isAffiliateIncoming || String(finalCompanyId).toLowerCase().startsWith('affiliate_');
    const isFinalMaster = !isFinalAffiliate && (String(finalCompanyId).toLowerCase() === 'master' || isMasterIncoming);
    const rawCandidatePlan = (plan && plan !== 'free') ? plan : (preserveOld && oldSub?.plan && oldSub.plan !== 'free' ? oldSub.plan : (plan || "free"));
    const finalPlan = isFinalMaster ? 'master' : (isFinalAffiliate ? 'affiliate' : (String(rawCandidatePlan).toLowerCase() === 'master' ? 'free' : rawCandidatePlan));
    const finalPhone = isFinalMaster ? "" : (phone || (preserveOld ? oldSub?.phone : "") || "");
    const finalRole = isFinalMaster
      ? 'master'
      : isFinalAffiliate
        ? 'affiliate'
        : ((role && role !== 'guest' && String(role).toLowerCase() !== 'master')
            ? role
            : (preserveOld && oldSub?.role && oldSub.role !== 'guest' && String(oldSub.role).toLowerCase() !== 'master'
                ? oldSub.role
                : (finalPhone && !finalCompanyId.startsWith('comp_') ? 'client' : 'user')));
    const finalName = name || companyName || (preserveOld ? oldSub?.name : "") || "";
    const incomingLocale = typeof locale === 'string' ? locale.trim() : '';
    const incomingIsPt = incomingLocale.toLowerCase().startsWith('pt');
    const existingSubLocale = preserveOld && typeof oldSub?.locale === 'string' ? oldSub.locale.trim() : '';
    let preservedNonPtLocale = (existingSubLocale && !existingSubLocale.toLowerCase().startsWith('pt')) ? existingSubLocale : '';
    if (!explicitLocaleChange && (!incomingLocale || incomingIsPt) && !preservedNonPtLocale && !isFinalMaster && finalCompanyId && finalCompanyId !== 'guest' && process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const { data: compLoc } = await supabase.from("companies").select("lastLocale").eq("id", finalCompanyId).maybeSingle();
        const dbLoc = typeof compLoc?.lastLocale === 'string' ? compLoc.lastLocale.trim() : '';
        if (dbLoc && !dbLoc.toLowerCase().startsWith('pt')) {
          preservedNonPtLocale = dbLoc;
        }
      } catch {}
    }
    const finalLocale = (!explicitLocaleChange && (!incomingLocale || incomingIsPt) && preservedNonPtLocale)
      ? preservedNonPtLocale
      : (incomingLocale || (preserveOld && oldSub?.locale ? oldSub.locale : "pt-PT"));
    const createdAt = oldSub?.createdAt || new Date().toISOString();
    const updatedAt = new Date().toISOString();

    const { _atriosMeta: _discardedMeta, ...cleanSubscription } = subscription;
    const newRecord = {
      subscription: cleanSubscription,
      companyId: finalCompanyId,
      plan: finalPlan,
      email: finalEmail,
      role: finalRole,
      phone: finalPhone,
      name: finalName,
      locale: finalLocale,
      updatedAt,
      createdAt
    };

    const isNewSub = (!oldSub);

    if (existingIndex > -1) {
      subscriptions[existingIndex] = newRecord;
    } else {
      subscriptions.push(newRecord);
    }

    try {
      fs.writeFileSync(subFile, JSON.stringify(subscriptions, null, 2), "utf8");
      updateSubCacheImmediate(newRecord, undefined);
      console.log(`[PWA Push] Registered/Updated subscription for: ${finalCompanyId} | Role: ${finalRole} | Locale: ${finalLocale} | Email: ${finalEmail || 'none'} | Plan: ${finalPlan}`);
    } catch (dbErr: any) {
      console.error("Failed to write subscriptions to disk", dbErr);
      return res.status(500).json({ error: "Failed to persist subscription" });
    }

    // Sincronizar em segundo plano com o Supabase sem invalidar o cache atualizado acima
    saveSubscriptionToSupabase(
      {
        subscription: cleanSubscription,
        companyId: finalCompanyId,
        plan: finalPlan,
        email: finalEmail,
        role: finalRole,
        phone: finalPhone,
        name: finalName,
        locale: finalLocale,
        createdAt,
        updatedAt
      },
      { skipCacheInvalidate: true }
    ).catch(err => console.error("[Supabase Push Sync Error] Web push sync:", err));

    // Enviar notificação push de boas-vindas / incentivo à instalação APENAS na PRIMEIRA subscrição
    if (isNewSub && cleanSubscription && cleanSubscription.endpoint) {
      (async () => {
        const ptTitle = "Átrios Notificações Ativadas! 🔔✨";
        const ptBody = "Pronto! Você receberá alertas em tempo real sobre orçamentos, mensagens e novidades.";
        const locCode = normalizePushTargetLocale(finalLocale);
        const localizedWelcome = await translatePushContent(ptTitle, ptBody, finalLocale, "pt");
        const isTranslatedWelcome = localizedWelcome.translated || locCode === 'pt';
        const welcomeTranslations: Record<string, { title: string; body: string }> = {
          pt: { title: ptTitle, body: ptBody },
          ...(localizedWelcome.translated ? { [locCode]: { title: localizedWelcome.title, body: localizedWelcome.body } } : {})
        };
        const welcomePayload = JSON.stringify({
          title: localizedWelcome.title,
          body: localizedWelcome.body,
          icon: "/pwa-192x192.png",
          badge: "/pwa-192x192.png",
          tag: "welcome-push-" + Date.now(),
          renotify: true,
          vibrate: [200, 100, 200],
          data: {
            targetLocale: isTranslatedWelcome ? locCode : "pt",
            sourceLang: "pt",
            serverTranslated: isTranslatedWelcome ? "1" : "0",
            translations: JSON.stringify(welcomeTranslations)
          }
        });
        await webPush.sendNotification(cleanSubscription, welcomePayload, {
          TTL: 86400,
          urgency: 'high'
        });
      })().catch(err => {
        console.error("[PWA Welcome Push Error] Web push send failed:", err.statusCode || '', err.message);
      });
    }

    return res.json({ success: true, role: finalRole, companyId: finalCompanyId, locale: finalLocale });
  });

  // 2.1 Subscrever um dispositivo utilizando Firebase Cloud Messaging (FCM)
  app.post("/api/push/fcm-subscribe", async (req, res) => {
    const { token, companyId, plan, email, role, phone, name, companyName, locale, explicitLocaleChange, resetMaster } = req.body;
    if (!token) {
      return res.status(400).json({ error: "Missing FCM token" });
    }

    const fcmSubFile = path.join(process.cwd(), "fcm_subscriptions.json");
    let subscriptions: any[] = [];
    if (fs.existsSync(fcmSubFile)) {
      try {
        subscriptions = JSON.parse(fs.readFileSync(fcmSubFile, "utf8"));
      } catch (e) {
        console.error("Error reading FCM subscriptions file", e);
      }
    }

    let knownFcm = getSubscriptionsImmediate().fcm;
    if (knownFcm.length === 0) {
      knownFcm = (await fetchSubscriptionsFromSupabase()).fcm;
    }

    const devicePrefix = getFcmDevicePrefix(token);
    const samePrefixOld = knownFcm
      .filter((sub) => sub?.token && sub.token !== token && devicePrefix && getFcmDevicePrefix(sub.token) === devicePrefix)
      .sort((a, b) => getSubRecordTime(b) - getSubRecordTime(a))[0] || null;

    const existingIndex = subscriptions.findIndex(sub => sub?.token === token);
    const oldSubDisk = existingIndex > -1 ? subscriptions[existingIndex] : null;
    let oldSubCloud = knownFcm.find(sub => sub?.token === token) || samePrefixOld || null;
    if (!oldSubDisk && !oldSubCloud) {
      const refreshed = await Promise.race([
        fetchSubscriptionsFromSupabase(true),
        new Promise<{ web: any[]; fcm: any[] }>((resolve) => setTimeout(() => resolve({ web: [], fcm: knownFcm }), 1500))
      ]);
      knownFcm = refreshed.fcm.length ? refreshed.fcm : knownFcm;
      const refreshedSamePrefix = knownFcm
        .filter((sub) => sub?.token && sub.token !== token && devicePrefix && getFcmDevicePrefix(sub.token) === devicePrefix)
        .sort((a, b) => getSubRecordTime(b) - getSubRecordTime(a))[0] || null;
      oldSubCloud = knownFcm.find(sub => sub?.token === token) || refreshedSamePrefix || null;
    }
    const oldSub = (oldSubDisk || oldSubCloud) ? mergeSubRecord(oldSubDisk, oldSubCloud) : null;

    // Preservar dados da conta já registada (incluindo Master no próprio aparelho) quando chegar um ping anónimo 'guest',
    // exceto quando for explicitamente solicitado logout do Master (`resetMaster: true`) ou login noutra conta.
    const isGuestIncoming = !companyId || companyId === 'guest';
    const isAffiliateIncoming = String(role || '').toLowerCase() === 'affiliate' || String(companyId || '').toLowerCase().startsWith('affiliate_');
    const isMasterIncoming = String(companyId || '').toLowerCase() === 'master' || String(role || '').toLowerCase() === 'master';
    const oldCompId = oldSub?.companyId ? String(oldSub.companyId) : '';
    const sameIdentity = !oldCompId || oldCompId === 'guest' || oldCompId.toLowerCase() === String(companyId || '').toLowerCase();
    const preserveOld = (isGuestIncoming && !Boolean(resetMaster)) || sameIdentity;

    const finalEmail = email || (preserveOld ? oldSub?.email : "") || "";
    const finalCompanyId = (companyId && companyId !== 'guest') ? companyId : (preserveOld && oldCompId && oldCompId !== 'guest' ? oldCompId : (companyId || "guest"));
    const isFinalAffiliate = isAffiliateIncoming || String(finalCompanyId).toLowerCase().startsWith('affiliate_');
    const isFinalMaster = !isFinalAffiliate && (String(finalCompanyId).toLowerCase() === 'master' || isMasterIncoming);
    const rawCandidatePlan = (plan && plan !== 'free') ? plan : (preserveOld && oldSub?.plan && oldSub.plan !== 'free' ? oldSub.plan : (plan || "free"));
    const finalPlan = isFinalMaster ? 'master' : (isFinalAffiliate ? 'affiliate' : (String(rawCandidatePlan).toLowerCase() === 'master' ? 'free' : rawCandidatePlan));
    const finalPhone = isFinalMaster ? "" : (phone || (preserveOld ? oldSub?.phone : "") || "");
    const finalRole = isFinalMaster
      ? 'master'
      : isFinalAffiliate
        ? 'affiliate'
        : ((role && role !== 'guest' && String(role).toLowerCase() !== 'master')
            ? role
            : (preserveOld && oldSub?.role && oldSub.role !== 'guest' && String(oldSub.role).toLowerCase() !== 'master'
                ? oldSub.role
                : (finalPhone && !finalCompanyId.startsWith('comp_') ? 'client' : 'user')));
    const finalName = name || companyName || (preserveOld ? oldSub?.name : "") || "";
    const incomingLocale = typeof locale === 'string' ? locale.trim() : '';
    const incomingIsPt = incomingLocale.toLowerCase().startsWith('pt');
    const existingSubLocale = preserveOld && typeof oldSub?.locale === 'string' ? oldSub.locale.trim() : '';
    let preservedNonPtLocale = (existingSubLocale && !existingSubLocale.toLowerCase().startsWith('pt')) ? existingSubLocale : '';
    if (!explicitLocaleChange && (!incomingLocale || incomingIsPt) && !preservedNonPtLocale && !isFinalMaster && finalCompanyId && finalCompanyId !== 'guest' && process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const { data: compLoc } = await supabase.from("companies").select("lastLocale").eq("id", finalCompanyId).maybeSingle();
        const dbLoc = typeof compLoc?.lastLocale === 'string' ? compLoc.lastLocale.trim() : '';
        if (dbLoc && !dbLoc.toLowerCase().startsWith('pt')) {
          preservedNonPtLocale = dbLoc;
        }
      } catch {}
    }
    const finalLocale = (!explicitLocaleChange && (!incomingLocale || incomingIsPt) && preservedNonPtLocale)
      ? preservedNonPtLocale
      : (incomingLocale || (preserveOld && oldSub?.locale ? oldSub.locale : "pt-PT"));
    const createdAt = oldSub?.createdAt || new Date().toISOString();
    const updatedAt = new Date().toISOString();

    const newRecord = {
      token,
      companyId: finalCompanyId,
      plan: finalPlan,
      email: finalEmail,
      role: finalRole,
      phone: finalPhone,
      name: finalName,
      locale: finalLocale,
      updatedAt,
      createdAt
    };

    // Garantir apenas 1 token FCM ativo por dispositivo (prefixo), removendo tokens anteriores obsoletos
    const obsoletePrefixTokens: string[] = [];
    subscriptions = subscriptions.filter((sub) => {
      if (!sub?.token) return false;
      if (sub.token === token) return false;
      if (devicePrefix && getFcmDevicePrefix(sub.token) === devicePrefix) {
        obsoletePrefixTokens.push(sub.token);
        return false;
      }
      return true;
    });
    knownFcm.forEach((sub) => {
      if (sub?.token && sub.token !== token && devicePrefix && getFcmDevicePrefix(sub.token) === devicePrefix) {
        if (!obsoletePrefixTokens.includes(sub.token)) obsoletePrefixTokens.push(sub.token);
      }
    });
    subscriptions.push(newRecord);

    try {
      fs.writeFileSync(fcmSubFile, JSON.stringify(subscriptions, null, 2), "utf8");
      if (cachedPushSubs?.fcm && devicePrefix) {
        cachedPushSubs.fcm = cachedPushSubs.fcm.filter((s) => s?.token === token || getFcmDevicePrefix(s?.token) !== devicePrefix);
      }
      updateSubCacheImmediate(undefined, newRecord);
      if (obsoletePrefixTokens.length > 0) {
        void pruneObsoleteFcmTokens(obsoletePrefixTokens);
      }
      console.log(`[FCM Push] Registered/Updated token for: ${finalCompanyId} | Role: ${finalRole} | Locale: ${finalLocale} | Email: ${finalEmail || 'none'} | Plan: ${finalPlan}`);
    } catch (dbErr: any) {
      console.error("Failed to write FCM subscriptions to disk", dbErr);
      return res.status(500).json({ error: "Failed to persist FCM subscription" });
    }

    // Sincronizar em segundo plano com o Supabase sem invalidar o cache atualizado acima
    saveSubscriptionToSupabase(
      {
        token,
        companyId: finalCompanyId,
        plan: finalPlan,
        email: finalEmail,
        role: finalRole,
        phone: finalPhone,
        name: finalName,
        locale: finalLocale,
        createdAt,
        updatedAt
      },
      { skipCacheInvalidate: true }
    ).catch(err => console.error("[Supabase Push Sync Error] FCM sync:", err));

    return res.json({ success: true, role: finalRole, locale: finalLocale });
  });

  // 2.2 Atualizar imediatamente o idioma (locale) nas subscrições push do dispositivo/utilizador
  app.post("/api/push/update-locale", async (req, res) => {
    const { locale, endpoint, token, companyId, email, phone, explicitLocaleChange } = req.body || {};
    if (!locale || typeof locale !== 'string' || !locale.trim()) {
      return res.status(400).json({ error: "Missing locale" });
    }

    const cleanLocale = locale.trim();
    const isExplicit = Boolean(explicitLocaleChange);
    const cleanIsPt = cleanLocale.toLowerCase().startsWith('pt');
    const nowIso = new Date().toISOString();
    const cleanCompanyId = String(companyId || '').trim();
    const cleanCompanyLower = cleanCompanyId.toLowerCase();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').replace(/\D/g, '');

    // Sempre consultar o Supabase ao trocar idioma para garantir que tokens/endpoints em nuvem também sejam atualizados
    const currentSubs = await fetchSubscriptionsFromSupabase(true);

    const cleanEndpoint = typeof endpoint === 'string' ? endpoint.trim() : '';
    const cleanToken = typeof token === 'string' ? token.trim() : '';
    const hasDeviceIdentifier = Boolean(cleanEndpoint || cleanToken);

    const matchesSub = (sub: any, kind: 'web' | 'fcm') => {
      if (!sub) return false;
      // Quando o dispositivo envia o seu endpoint/token, atualizar EXCLUSIVAMENTE esse dispositivo
      // para evitar que um login em outro navegador/dispositivo (especialmente Master) sobrescreva o idioma de outros aparelhos.
      if (hasDeviceIdentifier) {
        if (kind === 'web') {
          return Boolean(cleanEndpoint && sub.subscription?.endpoint === cleanEndpoint);
        }
        return Boolean(cleanToken && sub.token === cleanToken);
      }
      // Nunca fazer atualização em massa de todos os dispositivos 'master' sem identificador de dispositivo
      if (cleanCompanyLower === 'master') {
        return false;
      }
      if (
        cleanCompanyLower &&
        cleanCompanyLower !== 'guest' &&
        String(sub.companyId || sub.company_id || '').trim().toLowerCase() === cleanCompanyLower
      ) {
        return true;
      }
      if (cleanEmail && String(sub.email || '').trim().toLowerCase() === cleanEmail) return true;
      if (cleanPhone.length >= 6) {
        const subPhone = String(sub.phone || '').replace(/\D/g, '');
        if (subPhone.length >= 6 && (subPhone === cleanPhone || subPhone.endsWith(cleanPhone) || cleanPhone.endsWith(subPhone))) {
          return true;
        }
      }
      return false;
    };

    const resolveUpdatedSubLocale = (existingLocale?: string) => {
      const ex = typeof existingLocale === 'string' ? existingLocale.trim() : '';
      if (!isExplicit && cleanIsPt && ex && !ex.toLowerCase().startsWith('pt')) {
        return ex;
      }
      return cleanLocale;
    };

    let updatedWeb = 0;
    let updatedFcm = 0;
    const toSync: any[] = [];

    const subFile = path.join(process.cwd(), "push_subscriptions.json");
    const webList = [...currentSubs.web];
    webList.forEach((sub, idx) => {
      if (matchesSub(sub, 'web')) {
        const nextLoc = resolveUpdatedSubLocale(sub.locale);
        const updated = { ...sub, locale: nextLoc, updatedAt: nowIso };
        webList[idx] = updated;
        toSync.push(updated);
        updatedWeb++;
      }
    });

    if (updatedWeb > 0) {
      try {
        fs.writeFileSync(subFile, JSON.stringify(webList, null, 2), "utf8");
      } catch {}
    }

    const fcmSubFile = path.join(process.cwd(), "fcm_subscriptions.json");
    const fcmList = [...currentSubs.fcm];
    fcmList.forEach((sub, idx) => {
      if (matchesSub(sub, 'fcm')) {
        const nextLoc = resolveUpdatedSubLocale(sub.locale);
        const updated = { ...sub, locale: nextLoc, updatedAt: nowIso };
        fcmList[idx] = updated;
        toSync.push(updated);
        updatedFcm++;
      }
    });

    if (updatedFcm > 0) {
      try {
        fs.writeFileSync(fcmSubFile, JSON.stringify(fcmList, null, 2), "utf8");
      } catch {}
    }

    // Atualizar cache em memória imediatamente com as listas já atualizadas
    cachedPushSubs = { web: webList, fcm: fcmList };
    lastSubCacheTime = Date.now();

    // Atualizar também companies.lastLocale no Supabase caso seja uma conta empresarial autenticada (nunca Master/Guest)
    const dbSyncTasks: Promise<any>[] = toSync.map((rec) =>
      saveSubscriptionToSupabase(
        {
          subscription: rec.subscription,
          token: rec.token,
          companyId: rec.companyId || 'guest',
          plan: rec.plan || 'free',
          email: rec.email,
          role: rec.role,
          phone: rec.phone,
          name: rec.name,
          locale: rec.locale || cleanLocale,
          createdAt: rec.createdAt,
          updatedAt: nowIso
        },
        { skipCacheInvalidate: true }
      ).catch(() => {})
    );

    if (
      process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      cleanCompanyLower !== 'master' &&
      cleanCompanyLower !== 'guest' &&
      (isExplicit || !cleanIsPt)
    ) {
      if (cleanCompanyId) {
        dbSyncTasks.push(
          Promise.resolve(supabase.from("companies").update({ lastLocale: cleanLocale }).eq("id", cleanCompanyId)).catch(() => {})
        );
      }
      if (cleanEmail) {
        dbSyncTasks.push(
          Promise.resolve(supabase.from("companies").update({ lastLocale: cleanLocale }).eq("email", cleanEmail)).catch(() => {})
        );
      }
    }

    if (dbSyncTasks.length > 0) {
      await Promise.race([
        Promise.all(dbSyncTasks),
        new Promise((resolve) => setTimeout(resolve, 2500))
      ]);
    }

    return res.json({ success: true, locale: cleanLocale, updatedWeb, updatedFcm });
  });

  app.get("/api/push/target-locale", async (req, res) => {
    try {
      const companyId = String(req.query.companyId || '').trim().toLowerCase();
      const email = String(req.query.email || '').trim().toLowerCase();
      const phone = String(req.query.phone || '').replace(/\D/g, '');
      if (!companyId && !email && phone.length < 6) {
        return res.json({ success: true, locale: null });
      }

      let currentSubs = getSubscriptionsImmediate();
      try {
        currentSubs = await Promise.race([
          fetchSubscriptionsFromSupabase(true),
          new Promise<{ web: any[]; fcm: any[] }>((resolve) =>
            setTimeout(() => resolve(currentSubs), 1800)
          )
        ]);
      } catch {}

      const isMasterQuery = companyId === 'master';
      const matchesUser = (sub: any) => {
        if (!sub || !sub.locale) return false;
        const cId = String(sub.companyId || sub.company_id || '').trim().toLowerCase();
        const roleLower = String(sub.role || '').trim().toLowerCase();
        if (!isMasterQuery && (cId === 'master' || roleLower === 'master')) {
          return false;
        }
        const em = String(sub.email || '').trim().toLowerCase();
        const ph = String(sub.phone || '').replace(/\D/g, '');
        const matchesPhone = phone.length >= 6 && ph.length >= 6 && (ph === phone || ph.endsWith(phone) || phone.endsWith(ph));
        return Boolean((companyId && cId === companyId) || (email && em === email) || matchesPhone);
      };

      const matchingSubs = [...currentSubs.web, ...currentSubs.fcm].filter(matchesUser);
      matchingSubs.sort((a, b) => {
        const ta = getSubRecordTime(a);
        const tb = getSubRecordTime(b);
        return tb - ta;
      });

      if (matchingSubs.length > 0 && matchingSubs[0].locale) {
        return res.json({ success: true, locale: String(matchingSubs[0].locale).trim() });
      }

      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && companyId) {
        const { data } = await supabase.from("companies").select("lastLocale").eq("id", String(req.query.companyId)).maybeSingle();
        if (data?.lastLocale) {
          return res.json({ success: true, locale: String(data.lastLocale).trim() });
        }
      }

      return res.json({ success: true, locale: null });
    } catch {
      return res.json({ success: true, locale: null });
    }
  });

  const recentServerBroadcasts = new Map<string, number>();

  // Helper to trigger push broadcast (Realtime Broadcast + Web Push + FCM)
  const sendPushBroadcast = async (title: string, body: string, targetAudience: string, extraData?: any) => {
    const dedupKey = `${(title || '').trim().toLowerCase()}::${(body || '').trim().toLowerCase()}::${String(targetAudience || 'all').toLowerCase()}`;
    const now = Date.now();
    const lastSent = recentServerBroadcasts.get(dedupKey) || 0;
    if (now - lastSent < 1500) {
      console.log(`[PWA Push Dedup] Ignorando envio duplicado no servidor dentro de 1.5s: "${title}"`);
      return { successCount: 0, failureCount: 0, totalCount: 0, webCount: 0, fcmCount: 0 };
    }
    recentServerBroadcasts.set(dedupKey, now);
    if (recentServerBroadcasts.size > 100) {
      for (const [k, ts] of recentServerBroadcasts.entries()) {
        if (now - ts >= 1500) recentServerBroadcasts.delete(k);
      }
    }

    const dispatchTag =
      (extraData?.tag && String(extraData.tag).trim()) ||
      `atrios-push-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const sourceLang = extraData?.sourceLang ? String(extraData.sourceLang) : 'pt';
    const skipTranslation = Boolean(extraData?.skipTranslation);
    const {
      sourceLang: _ignoredSourceLang,
      skipTranslation: _ignoredSkipTranslation,
      translations: _ignoredTranslations,
      ...restExtraData
    } = extraData || {};
    const normalizedExtraData = { ...restExtraData, tag: dispatchTag, targetAudience: targetAudience || 'all' };

    let successCount = 0;
    let failureCount = 0;

    // 1. Obter subscrições garantindo sincronização fresca com o Supabase entre instâncias (Studio e navegador/Render)
    let currentSubs = getSubscriptionsImmediate();
    try {
      currentSubs = await Promise.race([
        fetchSubscriptionsFromSupabase(true),
        new Promise<{ web: any[]; fcm: any[] }>((resolve) =>
          setTimeout(() => resolve(currentSubs), 3000)
        )
      ]);
    } catch {}

    // --- PARTE A: Web Push padrão (VAPID) ---
    const dedupeWebSubs = (list: any[]) => {
      const byEndpoint = new Map<string, any>();
      list.forEach(sub => {
        const ep = sub?.subscription?.endpoint;
        if (!ep) return;
        const prev = byEndpoint.get(ep);
        if (!prev || getSubRecordTime(sub) >= getSubRecordTime(prev)) {
          byEndpoint.set(ep, prev ? mergeSubRecord(sub, prev) : sub);
        }
      });
      return Array.from(byEndpoint.values());
    };

    const obsoletePrefixFcmTokens: string[] = [];
    const dedupeFcmSubs = (list: any[]) => {
      const { unique, obsoleteTokens } = dedupeFcmListByDevice(list);
      obsoleteTokens.forEach((t) => {
        if (!obsoletePrefixFcmTokens.includes(t)) obsoletePrefixFcmTokens.push(t);
      });
      return unique;
    };

    let uniqueWebSubs = dedupeWebSubs(currentSubs.web);

    const allowedMasterSet = getAllowedMasterEmails();
    const isMasterSub = (sub: any) => {
      if (!sub) return false;
      const cId = String(sub.companyId || sub.company_id || sub.companyid || '').toLowerCase().trim();
      const plan = String(sub.plan || '').toLowerCase().trim();
      const email = String(sub.email || '').toLowerCase().trim();
      const role = String(sub.role || '').toLowerCase().trim();

      return cId === 'master' || role === 'master' || (plan === 'master' && role !== 'user') ||
             (email && allowedMasterSet.has(email)) ||
             cId.includes('izarellebraga') || email.includes('izarellebraga') ||
             cId.includes('jeferson') || email.includes('jeferson') ||
             cId.includes('atriossoftware') || email.includes('atriossoftware') ||
             email.includes('atriosbuild') ||
             cId === 'fse8ge362';
    };

    const targetLower = String(targetAudience || 'all').toLowerCase().trim();
    const generalAudiences = new Set([
      'all', 'landing', 'guest', 'free', 'all_premium',
      'premium_monthly', 'premium_annual', 'client', 'clients',
      'users', 'companies'
    ]);
    const isGeneralTarget = !targetAudience || generalAudiences.has(targetLower);

    const matchesTarget = (sub: any) => {
      if (!sub) return false;
      const cId = String(sub.companyId || sub.company_id || sub.companyid || '').toLowerCase().trim();
      const plan = String(sub.plan || '').toLowerCase().trim();
      const email = String(sub.email || '').toLowerCase().trim();
      const role = String(sub.role || '').toLowerCase().trim();
      const phone = String(sub.phone || '').replace(/\D/g, '');

      if (targetLower === 'master') {
        return isMasterSub(sub);
      }
      if (!targetAudience || targetLower === 'all') return true;
      if (targetLower === 'landing' || targetLower === 'guest') {
        // Landing deve ser entregue a TODOS os aparelhos (visitantes e utilizadores na landing page)
        return true;
      }
      if (targetLower === 'free') {
        return !isMasterSub(sub) && role !== 'client' && role !== 'affiliate' && (plan === 'free' || cId === 'guest' || !plan);
      }
      if (targetLower === 'all_premium') {
        return !isMasterSub(sub) && role !== 'client' && role !== 'affiliate' && plan !== 'free' && plan !== 'guest';
      }
      if (targetLower === 'premium_monthly') {
        return role !== 'affiliate' && plan === 'premium_monthly';
      }
      if (targetLower === 'premium_annual') {
        return role !== 'affiliate' && plan === 'premium_annual';
      }
      if (targetLower === 'client' || targetLower === 'clients') {
        return role !== 'affiliate' && (role === 'client' || (phone.length > 0 && !isMasterSub(sub) && !cId.startsWith('comp_') && !cId.startsWith('affiliate_')) || cId.startsWith('client'));
      }
      if (targetLower === 'users' || targetLower === 'companies') {
        return !isMasterSub(sub) && role !== 'client' && role !== 'affiliate';
      }

      // Alvo específico (utilizador/empresa ou cliente): correspondência EXATA por ID, email ou telefone
      const extraCompanyId = String(normalizedExtraData?.companyId || '').toLowerCase().trim();
      const extraEmail = String(normalizedExtraData?.email || '').toLowerCase().trim();
      const extraPhone = String(normalizedExtraData?.clientPhone || normalizedExtraData?.phone || '').replace(/\D/g, '');
      const targetDigits = String(targetAudience || '').replace(/\D/g, '');

      const matchesCompanyId = Boolean(
        cId && cId !== 'guest' && (
          cId === targetLower ||
          (extraCompanyId && cId === extraCompanyId)
        )
      );
      const matchesEmail = Boolean(
        email && (
          email === targetLower ||
          (extraEmail && email === extraEmail)
        )
      );
      const matchesPhone = Boolean(
        phone.length >= 6 && (
          (targetDigits.length >= 6 && (phone === targetDigits || phone.endsWith(targetDigits) || targetDigits.endsWith(phone))) ||
          (extraPhone.length >= 6 && (phone === extraPhone || phone.endsWith(extraPhone) || extraPhone.endsWith(phone)))
        )
      );

      return matchesCompanyId || matchesEmail || matchesPhone;
    };

    let filteredWeb = uniqueWebSubs.filter(matchesTarget);

    // --- PARTE B: Firebase Cloud Messaging (FCM) ---
    let uniqueFcmSubs = dedupeFcmSubs(currentSubs.fcm);
    let filteredFcm = uniqueFcmSubs.filter(matchesTarget);

    // Se ainda não encontrou o destinatário em cache local, força atualização do Supabase antes de desistir
    if (filteredWeb.length === 0 && filteredFcm.length === 0) {
      currentSubs = await fetchSubscriptionsFromSupabase(true);
      uniqueWebSubs = dedupeWebSubs(currentSubs.web);
      uniqueFcmSubs = dedupeFcmSubs(currentSubs.fcm);
      filteredWeb = uniqueWebSubs.filter(matchesTarget);
      filteredFcm = uniqueFcmSubs.filter(matchesTarget);
    }

    // Fallback de Entrega: APENAS para broadcasts públicos gerais ('all', 'landing', 'guest').
    // NUNCA redirecionar notificações privadas (utilizador específico, cliente específico ou 'master') para outros dispositivos!
    if (filteredWeb.length === 0 && filteredFcm.length === 0) {
      if (targetLower === 'all' || targetLower === 'landing' || targetLower === 'guest') {
        console.log(`[PWA Push Fallback] Usando todas as ${uniqueWebSubs.length} subscrições ativas para garantir entrega a '${targetAudience}'.`);
        filteredWeb = uniqueWebSubs;
        filteredFcm = uniqueFcmSubs;
      } else if (!isGeneralTarget || targetLower === 'master') {
        console.log(`[PWA Push Targeted] Nenhuma subscrição ativa encontrada para o alvo privado '${targetAudience}'; envio restrito sem fallback.`);
      }
    }

    // Enriquecer subscrições antigas sem locale consultando lastLocale na tabela companies (timeout 1.5s)
    await enrichMissingSubscriptionLocales([...filteredWeb, ...filteredFcm]);

    // Construir dicionário de traduções por idioma necessário para WebPush, FCM e Realtime
    const sourceCode = normalizePushTargetLocale(sourceLang === 'auto' ? '' : sourceLang);
    const translationsMap: Record<string, { title: string; body: string }> = {
      [sourceCode]: { title, body }
    };
    const translatedLangSet = new Set<string>(sourceLang === 'auto' ? [] : [sourceCode]);
    const priorityLangCodes: string[] = [];

    if (!skipTranslation) {
      const prioritySet = new Set<string>();
      [...filteredWeb, ...filteredFcm].forEach((sub) => {
        const langCode = normalizePushTargetLocale(sub?.locale);
        if (sourceLang === 'auto' || langCode !== sourceCode) {
          prioritySet.add(langCode);
        }
      });

      const CORE_APP_LANGS = sourceLang === 'auto'
        ? ['pt', 'en', 'es', 'fr', 'it', 'de', 'nl', 'ru', 'hi', 'bn']
        : ['en', 'es', 'fr', 'it', 'de', 'nl', 'ru', 'hi', 'bn'];
      const fallbackSet = new Set<string>();
      if (sourceCode === 'pt' || sourceLang === 'auto') {
        CORE_APP_LANGS.forEach((langCode) => {
          if ((sourceLang === 'auto' || langCode !== sourceCode) && !prioritySet.has(langCode)) {
            fallbackSet.add(langCode);
          }
        });
      }

      priorityLangCodes.push(...Array.from(prioritySet));
      const fallbackLangCodes = Array.from(fallbackSet);

      const translateLangBatch = async (langs: string[]) => {
        if (langs.length === 0) return;
        const queue = [...langs];
        const workerCount = Math.min(2, queue.length);
        await Promise.all(
          Array.from({ length: workerCount }, async () => {
            while (queue.length > 0) {
              const langCode = queue.shift();
              if (!langCode) break;
              try {
                const translated = await translatePushContent(title, body, langCode, sourceLang);
                if (translated.translated) {
                  translationsMap[langCode] = { title: translated.title, body: translated.body };
                  translatedLangSet.add(langCode);
                }
              } catch {}
            }
          })
        );
      };

      // Traduzir primeiro os idiomas reais dos dispositivos conectados para evitar contenção de rede/rate limit
      await translateLangBatch(priorityLangCodes);
      if (fallbackLangCodes.length > 0) {
        await Promise.race([
          translateLangBatch(fallbackLangCodes),
          new Promise<void>((resolve) => setTimeout(resolve, 8500))
        ]);
      }
    }

    const getLocalizedForSub = (sub: any): { title: string; body: string; langCode: string; translated: boolean } => {
      const langCode = skipTranslation ? sourceCode : normalizePushTargetLocale(sub?.locale);
      if (skipTranslation) return { title, body, langCode, translated: true };
      const isTranslated = translatedLangSet.has(langCode);
      const entry = isTranslated ? translationsMap[langCode] : null;
      return {
        title: entry?.title || title,
        body: entry?.body || body,
        langCode: isTranslated ? langCode : sourceCode,
        translated: isTranslated
      };
    };

    // 0. Disparo Instantâneo em tempo real via Supabase Realtime WebSocket (com traduções pré-carregadas)
    broadcastRealtimePush(title, body, targetAudience, {
      ...normalizedExtraData,
      sourceLang,
      skipTranslation,
      translations: translationsMap
    });

    // Serializar mapa compacto de traduções para permitir resolução offline direta (0ms) no Service Worker
    // Omitindo o idioma de origem quando já é 'pt' para caber todos os idiomas do app dentro dos tetos de payload (WebPush / FCM).
    const serializeTranslationsFor = (excludeSourcePt: boolean, maxUtf8Bytes: number): string => {
      try {
        const filteredEntries: Record<string, { title: string; body: string }> = {};
        const orderedKeys = [
          ...priorityLangCodes,
          ...Object.keys(translationsMap).filter((k) => !priorityLangCodes.includes(k))
        ];
        for (const k of orderedKeys) {
          if (!translatedLangSet.has(k)) continue;
          const v = translationsMap[k];
          if (!v) continue;
          if (excludeSourcePt && (k === 'pt' || k === 'pt-PT')) continue;
          const candidate = JSON.stringify({ ...filteredEntries, [k]: v });
          if (Buffer.byteLength(candidate, 'utf8') <= maxUtf8Bytes) {
            filteredEntries[k] = v;
          }
        }
        return Object.keys(filteredEntries).length > 0 ? JSON.stringify(filteredEntries) : '';
      } catch {
        return '';
      }
    };
    const omitRedundantPt = sourceLang !== 'auto' && sourceCode === 'pt';
    const serializedWebTranslations = serializeTranslationsFor(omitRedundantPt, 2600);
    const serializedFcmTranslations = serializeTranslationsFor(omitRedundantPt, 2200);

    console.log(`[PWA Push Dispatch] Alvo '${targetAudience}': ${filteredWeb.length} WebPush e ${filteredFcm.length} FCM destinatários | Idiomas traduzidos: ${Array.from(translatedLangSet).join(', ')}.`);

    const deadWebEndpoints: string[] = [];
    const webPayloadCache = new Map<string, string>();
    const getWebPayloadForLang = (sub: any) => {
      const requestedLang = skipTranslation ? sourceCode : normalizePushTargetLocale(sub?.locale);
      const loc = getLocalizedForSub(sub);
      const subComp =
        sub?.companyId && String(sub.companyId).toLowerCase() !== 'guest' && String(sub.companyId).toLowerCase() !== 'master'
          ? String(sub.companyId).trim()
          : '';
      const subEmail = sub?.email ? String(sub.email).trim() : '';
      const cacheKey = `${requestedLang}:${loc.translated ? '1' : '0'}:${subComp}:${subEmail}`;
      let cachedPayload = webPayloadCache.get(cacheKey);
      if (!cachedPayload) {
        const transPayloadStr = serializedWebTranslations;
        const buildPayload = (includeTrans: boolean) =>
          JSON.stringify({
            title: loc.title,
            body: loc.body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: dispatchTag,
            renotify: true,
            vibrate: [200, 100, 200, 100, 300],
            data: {
              targetAudience,
              url: normalizedExtraData?.url || '/',
              ...(subComp && !normalizedExtraData?.companyId ? { companyId: subComp } : {}),
              ...(subEmail && !normalizedExtraData?.email ? { email: subEmail } : {}),
              ...normalizedExtraData,
              sourceLang,
              targetLocale: loc.langCode,
              serverTranslated: loc.translated ? '1' : '0',
              skipTranslation: skipTranslation ? '1' : '',
              ...(includeTrans && transPayloadStr ? { translations: transPayloadStr } : {})
            }
          });
        cachedPayload = buildPayload(true);
        if (Buffer.byteLength(cachedPayload, 'utf8') > 3850) {
          cachedPayload = buildPayload(false);
        }
        webPayloadCache.set(cacheKey, cachedPayload);
      }
      return cachedPayload;
    };

    const webPromises = filteredWeb.map(async (sub) => {
      try {
        const sendAction = webPush.sendNotification(sub.subscription, getWebPayloadForLang(sub), {
          TTL: 86400,
          urgency: 'high'
        });
        const timeoutAction = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('WebPush sendNotification timeout after 10000ms')), 10000)
        );
        const sendResult: any = await Promise.race([sendAction, timeoutAction]);
        console.log(`[PWA WebPush OK] Status ${sendResult?.statusCode || 201} -> ${sub.companyId || 'guest'} (${normalizePushTargetLocale(sub?.locale)}) (${sub.subscription?.endpoint?.substring(0, 42)}...)`);
        successCount++;
      } catch (err: any) {
        const bodyText = typeof err?.body === 'string' ? err.body.slice(0, 160) : '';
        const errDetails = `${err?.message || ''} ${bodyText}`.toLowerCase();
        const isTimeout = errDetails.includes('timeout');
        const isDead =
          !isTimeout && (
            err?.statusCode === 410 ||
            err?.statusCode === 404 ||
            errDetails.includes('unregistered') ||
            errDetails.includes('notregistered') ||
            errDetails.includes('vapidpkhashmismatch') ||
            errDetails.includes('baddevicetoken')
          );

        if (isDead) {
          console.warn(`[PWA Push Cleanup] Subscrição Web Push expirada/inválida detetada (status ${err?.statusCode || 'N/A'} ${bodyText}) -> ${sub.subscription?.endpoint?.substring(0, 45)}...`);
          deadWebEndpoints.push(sub.subscription.endpoint);
        } else {
          console.warn(`[PWA Push Send Notice] Falha no endpoint (status ${err?.statusCode || 'N/A'} ${bodyText}) ${sub.subscription?.endpoint?.substring(0, 45)}...:`, err.message || err);
        }
        failureCount++;
      }
    });

    const fcmTokensToRemove: string[] = [];
    const fcmGroupsByLang = new Map<string, any[]>();
    filteredFcm.forEach((sub) => {
      if (!sub?.token) return;
      const langCode = skipTranslation ? sourceCode : normalizePushTargetLocale(sub?.locale);
      const group = fcmGroupsByLang.get(langCode) || [];
      group.push(sub);
      fcmGroupsByLang.set(langCode, group);
    });

    const fcmPromise = (async () => {
      if (fcmGroupsByLang.size > 0) {
        await Promise.all(
          Array.from(fcmGroupsByLang.entries()).map(async ([langCode, groupSubs]) => {
            try {
              const groupTokens = groupSubs.map((s) => s.token).filter(Boolean);
              const distinctCompanies = Array.from(
                new Set(
                  groupSubs
                    .map((s) => String(s?.companyId || '').trim())
                    .filter((id) => id && id.toLowerCase() !== 'guest' && id.toLowerCase() !== 'master')
                )
              );
              const distinctEmails = Array.from(
                new Set(groupSubs.map((s) => String(s?.email || '').trim()).filter(Boolean))
              );
              const sharedSubComp = distinctCompanies.length === 1 ? distinctCompanies[0] : '';
              const sharedSubEmail = distinctEmails.length === 1 ? distinctEmails[0] : '';
              const isTranslated = skipTranslation || translatedLangSet.has(langCode);
              const entry = (!skipTranslation && isTranslated) ? translationsMap[langCode] : null;
              const loc = {
                title: entry?.title || title,
                body: entry?.body || body
              };
              const effectiveTargetLocale = (skipTranslation || isTranslated) ? langCode : sourceCode;
              const transPayloadStr = serializedFcmTranslations;
              const fcmDataPayload: Record<string, any> = {
                ...(sharedSubComp && !normalizedExtraData?.companyId ? { companyId: sharedSubComp } : {}),
                ...(sharedSubEmail && !normalizedExtraData?.email ? { email: sharedSubEmail } : {}),
                ...normalizedExtraData,
                sourceLang,
                targetLocale: effectiveTargetLocale,
                serverTranslated: isTranslated ? '1' : '0',
                skipTranslation: skipTranslation ? '1' : '',
                ...(transPayloadStr ? { translations: transPayloadStr } : {})
              };
              const fcmResult = await sendFcmNotification(groupTokens, loc.title, loc.body, fcmDataPayload);
              successCount += fcmResult.successCount;
              failureCount += fcmResult.failureCount;
              if (fcmResult.tokensToRemove?.length) {
                fcmTokensToRemove.push(...fcmResult.tokensToRemove);
              }
            } catch (fcmErr) {
              console.warn(`[PWA FCM Send Warning (${langCode})]`, fcmErr);
            }
          })
        );
      }
    })();

    // Aguardar os envios de Web Push e FCM em PARALELO com limite de tempo
    await Promise.all([Promise.all(webPromises), fcmPromise]);

    // Pruning assíncrono de Web Push inativos
    if (deadWebEndpoints.length > 0) {
      const subFile = path.join(process.cwd(), "push_subscriptions.json");
      const activeWeb = uniqueWebSubs.filter(sub => !deadWebEndpoints.includes(sub.subscription?.endpoint));
      try {
        fs.writeFileSync(subFile, JSON.stringify(activeWeb, null, 2), "utf8");
      } catch (dbErr) {
        console.error("Failed to prune dead Web subscriptions", dbErr);
      }

      if (process.env.SUPABASE_URL) {
        for (const endpoint of deadWebEndpoints) {
          supabase.from("push_subscriptions").delete().eq("id", endpoint).then(() => {}, () => {});
        }
      }
      invalidateSubCache();
    }

    // Pruning assíncrono de FCM Tokens inativos ou obsoletos do mesmo aparelho
    const allFcmToPrune = Array.from(new Set([...fcmTokensToRemove, ...obsoletePrefixFcmTokens]));
    if (allFcmToPrune.length > 0) {
      await pruneObsoleteFcmTokens(allFcmToPrune);
      invalidateSubCache();
    }

    console.log(`[PWA Push Done] ${successCount} entregas com sucesso, ${failureCount} falhas.`);
    return { 
      successCount, 
      failureCount, 
      totalCount: filteredWeb.length + filteredFcm.length,
      webCount: filteredWeb.length,
      fcmCount: filteredFcm.length
    };
  };

  dispatchPushBroadcastRef = sendPushBroadcast;

  // Monitor automático no servidor de planos e testes a expirar / expirados -> envia push mesmo com o app fechado
  const runSubscriptionExpiryMonitor = async () => {
    try {
      const candidateById = new Map<string, any>();

      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        const { data, error } = await supabase
          .from("companies")
          .select("*")
          .neq("plan", "free");
        if (!error && Array.isArray(data)) {
          data.forEach((row: any) => {
            if (row?.id) candidateById.set(String(row.id), row);
          });
        }
      }

      const hybridList = getHybridCompanies();
      let hybridDirty = false;
      hybridList.forEach((h: any) => {
        if (!h?.id) return;
        const existing = candidateById.get(String(h.id));
        if (!existing) {
          candidateById.set(String(h.id), h);
        } else {
          const existingExp = existing.subscriptionExpiresAt || existing.subscription_expires_at || existing.subscriptionexpiresat;
          const hybridExp = h.subscriptionExpiresAt || h.subscription_expires_at;
          if (!existingExp && hybridExp) {
            candidateById.set(String(h.id), { ...existing, subscriptionExpiresAt: hybridExp });
          }
        }
      });

      const nowMs = Date.now();
      for (const row of candidateById.values()) {
        const rawPlan = String(row?.plan || "").trim();
        const planLower = rawPlan.toLowerCase();
        if (!rawPlan || planLower === "free" || planLower === "gratis" || planLower === "grátis" || planLower === "master") {
          continue;
        }
        const rawExp = row.subscriptionExpiresAt || row.subscription_expires_at || row.subscriptionexpiresat;
        if (!rawExp) continue;
        const expMs = new Date(rawExp).getTime();
        if (isNaN(expMs)) continue;

        const companyId = String(row.id);
        const companyEmail = row.email ? String(row.email).trim() : undefined;
        const diffTime = expMs - nowMs;

        if (diffTime <= 0) {
          // Expirado -> Reverter para Grátis no Supabase e no arquivo híbrido + Notificar via WebPush/FCM
          if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
            const { error: updErr } = await supabase
              .from("companies")
              .update({
                plan: "free",
                subscriptionExpiresAt: null,
                canEditSensitiveData: false,
                unlockRequested: false
              })
              .eq("id", companyId);
            if (updErr) {
              await supabase
                .from("companies")
                .update({
                  plan: "free",
                  subscription_expires_at: null,
                  can_edit_sensitive_data: false,
                  unlock_requested: false
                })
                .eq("id", companyId)
                .then(() => {}, () => {});
            }
          }

          const hIdx = hybridList.findIndex((h: any) => String(h?.id) === companyId);
          if (hIdx > -1 && String(hybridList[hIdx]?.plan || "").toLowerCase() !== "free") {
            hybridList[hIdx] = {
              ...hybridList[hIdx],
              plan: "free",
              subscriptionExpiresAt: undefined,
              canEditSensitiveData: false,
              unlockRequested: false
            };
            hybridDirty = true;
          }

          await dispatchSubscriptionPushEvent({
            companyId,
            email: companyEmail,
            kind: "expired",
            expMs,
            plan: rawPlan
          });
          void updateAffiliateReferralsOnCompanyChange({
            companyId,
            companyEmail,
            plan: "free",
            subscriptionStatus: "expired",
            subscriptionExpiresAt: "",
            eventUniqueId: `exp_${companyId}_${expMs}`,
            triggerSalePush: false
          }).catch(() => {});
        } else {
          // Aviso antes de expirar (funciona tanto para planos normais quanto para testes rápidos de 2 minutos)
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const isAnnual = planLower.includes("annual") || planLower.includes("anual");
          const updatedOrActivatedMs = new Date(row.updated_at || row.updatedAt || row.firstLoginAt || row.createdAt || 0).getTime() || 0;
          const totalGrantDurationMs = (updatedOrActivatedMs > 0 && expMs > updatedOrActivatedMs) ? (expMs - updatedOrActivatedMs) : 0;
          const isQuickTest = (totalGrantDurationMs > 0 && totalGrantDurationMs <= 10 * 60 * 1000) || (diffTime <= 150 * 1000 && !hasSentExpiryPush(`warn:${companyId}:${expMs}`));

          const shouldWarnNow = isQuickTest
            ? diffTime <= 70 * 1000
            : (isAnnual ? diffDays <= 30 : diffDays <= 5);

          if (shouldWarnNow && !hasSentExpiryPush(`warn:${companyId}:${expMs}`)) {
            await dispatchSubscriptionPushEvent({
              companyId,
              email: companyEmail,
              kind: "warning",
              expMs,
              plan: rawPlan,
              remainingMs: diffTime
            });
          } else if (
            !isQuickTest &&
            diffTime <= 24 * 60 * 60 * 1000 &&
            totalGrantDurationMs > 48 * 60 * 60 * 1000 &&
            !hasSentExpiryPush(`warn24h:${companyId}:${expMs}`)
          ) {
            await dispatchSubscriptionPushEvent({
              companyId,
              email: companyEmail,
              kind: "warning24h",
              expMs,
              plan: rawPlan,
              remainingMs: diffTime
            });
          }
        }
      }

      if (hybridDirty) {
        saveHybridCompanies(hybridList);
      }
    } catch (err) {
      console.warn("[Expiry Monitor Error]", err);
    }
  };
  setTimeout(() => { void runSubscriptionExpiryMonitor(); }, 4000);
  setInterval(() => { void runSubscriptionExpiryMonitor(); }, 15000);

  // 3. Enviar notificação push em transmissão geral (mesmo com app fechado)
  app.post("/api/push/send-broadcast", requireMasterAuth, async (req, res) => {
    const { title, body, targetAudience, url, sourceLang, skipTranslation, tag } = req.body;
    if (!title || !body) {
      return res.status(400).json({ error: "Missing required fields: title and body" });
    }

    console.log(`[PWA Push Broadcast] Dispatching: "${title}" | Audience: ${targetAudience || 'all'}`);

    try {
      const result = await sendPushBroadcast(title, body, targetAudience || 'all', {
        url: url || '/',
        sourceLang: sourceLang || 'pt',
        skipTranslation: Boolean(skipTranslation),
        ...(tag ? { tag } : {})
      });
      return res.json({ success: true, status: "delivered", ...result });
    } catch (err: any) {
      console.error("[PWA Broadcast Error]", err);
      return res.json({ success: true, status: "enqueued", error: err?.message });
    }
  });

  // 3.1 Notificação geral para todos (Master, Usuários e Clientes)
  app.post("/api/push/notify-all", requireMasterAuth, async (req, res) => {
    const { title, body, url, sourceLang, skipTranslation, tag } = req.body;
    if (!title || !body) {
      return res.status(400).json({ error: "Missing required fields: title and body" });
    }

    console.log(`[PWA Notify All] Dispatching: "${title}"`);
    try {
      const result = await sendPushBroadcast(title, body, 'all', {
        url: url || '/',
        sourceLang: sourceLang || 'pt',
        skipTranslation: Boolean(skipTranslation),
        ...(tag ? { tag } : {})
      });
      return res.json({ success: true, status: "delivered", ...result });
    } catch (err: any) {
      console.error("[PWA Notify All Error]", err);
      return res.json({ success: true, status: "enqueued", error: err?.message });
    }
  });

  // 3.2 Notificação específica para o Master (cadastro, orçamentos, vendas, pedidos, mensagens)
  app.post("/api/push/notify-master", async (req, res) => {
    const { type, details } = req.body;
    if (!type && !details) {
      return res.status(400).json({ error: "Missing required fields: type or details" });
    }

    let title = "";
    let body = "";

    if (type === "signup") {
      title = "Novo Usuário Cadastrado! 🚀";
      body = `O utilizador "${details?.name || details?.companyName || 'Novo Utilizador'}" (${details?.email || ''}) acabou de se cadastrar no aplicativo.`;
    } else if (type === "checkout_intent" || type === "checkout") {
      title = "🔥 Atenção: Usuário no Checkout! 💳";
      const planStr = details?.planName ? ` para o ${details.planName}` : "";
      const userStr = details?.companyName || details?.name || details?.email || 'Utilizador';
      const emailStr = details?.email ? ` (${details.email})` : "";
      body = `"${userStr}"${emailStr} acabou de entrar no Checkout${planStr}. Fique atento ao chat de suporte para ajudar a fechar a venda!`;
    } else if (type === "password_reset" || type === "forgot-password" || type === "forgot_password") {
      title = "🔑 Solicitação de Nova Senha!";
      body = `O utilizador "${details?.companyName || details?.name || details?.email || 'Utilizador'}" solicitou a recuperação de senha da sua conta.`;
    } else if (type === "budget" || type === "budget_request" || type === "orcamento") {
      title = "📑 Novo Pedido de Orçamento!";
      const totalStr = details?.total ? ` (€${details.total})` : "";
      body = `Novo orçamento registado para "${details?.clientName || details?.companyName || 'Cliente'}"${totalStr}.`;
    } else if (type === "client_request") {
      title = "🛠️ Novo Pedido de Obra/Serviço!";
      body = `"${details?.clientName || 'Cliente'}" em ${details?.location || 'Portugal'} solicitou orçamento para: "${details?.title || 'Serviço'}".`;
    } else if (type === "message") {
      title = "Nova Mensagem de Suporte! 💬";
      const sender = details?.companyName || details?.name || details?.email || 'Cliente';
      body = `"${sender}" enviou uma nova mensagem: "${details?.content || ''}"`;
    } else if (type === "sale" || type === "store_order") {
      title = "Novo Pedido na Loja Átrios! 🛍️";
      const clientStr = details?.companyName ? ` (Cliente: ${details.companyName})` : "";
      body = `Pedido recebido${clientStr}: ${details?.quantity || 1}x ${details?.productName || 'Produto'}.`;
    } else if (type === "custom_order") {
      title = "Novo Pedido Personalizado! 🎨";
      const clientStr = details?.companyName ? ` (Cliente: ${details.companyName})` : "";
      body = `Solicitação personalizada${clientStr}: ${details?.quantity || 1}x ${details?.productName || details?.itemName || 'Item'}.`;
    } else if (type === "unlock_request" || type === "unlock") {
      title = "🔑 Solicitação de Desbloqueio!";
      body = `A empresa "${details?.companyName || details?.name || details?.email || 'Cliente'}" solicitou autorização para alterar dados cadastrais.`;
    } else if (type === "job_offer" || type === "job_adjustment") {
      title = details?.title || (type === "job_adjustment" ? "🛠️ Ajuste Efetuado na Vaga!" : "💼 Nova Vaga Publicada!");
      body = details?.body || `A empresa "${details?.companyName || 'Cliente'}" publicou/ajustou a vaga de ${details?.specialty || 'Trabalho'}.`;
    } else {
      title = details?.title || "Notificação Átrios Master 🔔";
      body = details?.body || details?.content || JSON.stringify(details || {});
    }

    console.log(`[PWA Master Notify] Event: ${type || 'general'} | "${title}"`);
    res.json({ success: true, status: "enqueued" });

    sendPushBroadcast(title, body, 'master', {
      type,
      url: '/?view=master',
      ...(details || {}),
      sourceLang: details?.sourceLang || 'pt'
    }).catch(err => {
      console.error("[PWA Master Notify Error]", err);
    });
  });

  // 3.3 Notificação direcionada a um Usuário / Empresa específico
  app.post("/api/push/notify-user", async (req, res) => {
    const { companyId, email, title, body, url, sourceLang, skipTranslation, tag, dedupEventKey } = req.body;
    const target = email || companyId;
    if (!target || !title || !body) {
      return res.status(400).json({ error: "Missing required fields: companyId/email, title and body" });
    }

    if (typeof dedupEventKey === 'string' && dedupEventKey.trim()) {
      const cleanKey = dedupEventKey.trim();
      if (hasSentExpiryPush(cleanKey)) {
        return res.json({ success: true, status: "deduplicated" });
      }
      markExpiryPushSent(cleanKey);
    }

    console.log(`[PWA User Notify] Push for User '${companyId || email}': "${title}"`);
    res.json({ success: true, status: "enqueued" });

    sendPushBroadcast(title, body, companyId || email, {
      url: url || '/',
      email,
      companyId,
      sourceLang: sourceLang || 'pt',
      skipTranslation: Boolean(skipTranslation),
      ...(tag ? { tag } : {})
    }).catch(err => {
      console.error("[PWA User Notify Error]", err);
    });
  });

  // 3.4 Notificação direcionada a um Cliente específico (por telefone, email ou código)
  app.post("/api/push/notify-client", async (req, res) => {
    const { clientPhone, clientEmail, clientId, title, body, url, sourceLang, skipTranslation, tag } = req.body;
    const target = clientPhone || clientEmail || clientId;
    if (!target || !title || !body) {
      return res.status(400).json({ error: "Missing required fields: clientPhone/clientEmail/clientId, title and body" });
    }

    console.log(`[PWA Client Notify] Push for Client '${target}': "${title}"`);
    res.json({ success: true, status: "enqueued" });

    sendPushBroadcast(title, body, target, {
      url: url || '/?view=client-portal',
      clientPhone,
      clientEmail,
      clientId,
      sourceLang: sourceLang || 'pt',
      skipTranslation: Boolean(skipTranslation),
      ...(tag ? { tag } : {})
    }).catch(err => {
      console.error("[PWA Client Notify Error]", err);
    });
  });

  // 3.5. Limpar tokens antigos ou reiniciar tabela push_subscriptions
  app.post("/api/push/cleanup", requireMasterAuth, async (req, res) => {
    const { all } = req.body;
    try {
      if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        return res.status(400).json({ error: "Supabase integration not configured." });
      }

      if (all === true) {
        // Limpar tudo
        const { error } = await supabase.from("push_subscriptions").delete().neq("id", "placeholder_impossible_id");
        if (error) throw error;
        
        // Também limpar arquivos locais
        try {
          fs.writeFileSync(path.join(process.cwd(), "push_subscriptions.json"), "[]", "utf8");
          fs.writeFileSync(path.join(process.cwd(), "fcm_subscriptions.json"), "[]", "utf8");
        } catch (fErr) {
          console.warn("Failed to reset local push files during total cleanup:", fErr);
        }

        console.log("[Push Cleanup] Deletadas TODAS as subscrições com sucesso.");
        return res.json({ success: true, message: "Todas as subscrições foram reiniciadas com sucesso no Supabase e no servidor local." });
      } else {
        // Limpar apenas mais antigas de 7 dias
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const { error } = await supabase
          .from("push_subscriptions")
          .delete()
          .lt("created_at", sevenDaysAgo);

        if (error) throw error;
        console.log("[Push Cleanup] Subscrições mais antigas de 7 dias foram limpas.");
        return res.json({ success: true, message: "Subscrições inativas ou antigas (mais de 7 dias) foram limpas com sucesso do Supabase." });
      }
    } catch (err: any) {
      console.error("[Push Cleanup Error]", err);
      res.status(500).json({ error: "Failed to run cleanup", details: err.message });
    }
  });

  // 3.6. Consulta de versão e estado de atualização remota (OTA)
  const APP_VERSION_FILE = path.join(process.cwd(), "app_version.json");

  interface AppVersionData {
    version: string;
    versionCode: number;
    updatedAt: string;
    message?: string;
    forceUpdate?: boolean;
  }

  function getAppVersionData(): AppVersionData {
    if (fs.existsSync(APP_VERSION_FILE)) {
      try {
        const content = fs.readFileSync(APP_VERSION_FILE, "utf8");
        return JSON.parse(content);
      } catch (e) {
        console.error("[AppVersion] Error parsing app_version.json:", e);
      }
    }
    const defaultVersion: AppVersionData = {
      version: "1.2.0",
      versionCode: 120,
      updatedAt: new Date().toISOString(),
      message: "Sistema otimizado com notificações instantâneas e PWA atualizado.",
      forceUpdate: true
    };
    try {
      fs.writeFileSync(APP_VERSION_FILE, JSON.stringify(defaultVersion, null, 2), "utf8");
    } catch (err) {}
    return defaultVersion;
  }

  app.get("/api/app-version", (req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    const data = getAppVersionData();
    res.json(data);
  });

  // 3.7. Disparar Atualização Remota Forçada a partir do Master (OTA)
  app.post("/api/admin/force-update", requireMasterAuth, async (req, res) => {
    try {
      const { customMessage, sourceLang } = req.body || {};
      const current = getAppVersionData();
      const newCode = (current.versionCode || 120) + 1;
      const parts = (current.version || "1.2.0").split(".");
      const major = parts[0] || "1";
      const minor = parts[1] || "2";
      const patch = parseInt(parts[2] || "0", 10) + 1;
      const newVersion = `${major}.${minor}.${patch}`;
      const now = new Date().toISOString();

      const updatedData: AppVersionData = {
        version: newVersion,
        versionCode: newCode,
        updatedAt: now,
        message: customMessage || "O aplicativo foi atualizado pelo sistema com melhorias importantes e novidades.",
        forceUpdate: true
      };

      try {
        fs.writeFileSync(APP_VERSION_FILE, JSON.stringify(updatedData, null, 2), "utf8");
      } catch (saveErr) {
        console.error("[AppUpdate] Error writing app_version.json:", saveErr);
      }
      console.log(`[AppUpdate] Master disparou ATUALIZAÇÃO FORÇADA para versão ${newVersion} (code: ${newCode})`);

      // Disparo unificado via Realtime (traduzido) + Web Push + FCM para todos os dispositivos instalados / em segundo plano
      await Promise.race([
        sendPushBroadcast(
          "🚀 Sistema Átrios Atualizado!",
          updatedData.message || "O aplicativo foi atualizado. Toque para acessar as novidades!",
          "all",
          {
            type: "FORCE_UPDATE",
            version: updatedData.version,
            versionCode: updatedData.versionCode,
            updatedAt: updatedData.updatedAt,
            forceUpdate: true,
            sourceLang: (typeof sourceLang === 'string' && sourceLang.trim()) ? sourceLang.trim() : 'pt',
            url: `/?_upd=${Date.now()}`
          }
        ).catch(err => console.error("[AppUpdate] Push broadcast warning:", err)),
        new Promise<void>((resolve) => setTimeout(resolve, 7500))
      ]);

      return res.json({
        success: true,
        version: updatedData.version,
        versionCode: updatedData.versionCode,
        updatedAt: updatedData.updatedAt,
        message: "Atualização remota forçada com sucesso para todos os usuários!"
      });
    } catch (error: any) {
      console.error("[AppUpdate] Failed to trigger force update:", error);
      return res.status(500).json({ success: false, error: error?.message || "Falha ao disparar atualização remota." });
    }
  });

  // 4. Obter lista de agendamentos
  app.get("/api/push/scheduled", requireMasterAuth, (req, res) => {
    const schedFile = path.join(process.cwd(), "scheduled_push.json");
    let scheduledList: any[] = [];
    if (fs.existsSync(schedFile)) {
      try {
        scheduledList = JSON.parse(fs.readFileSync(schedFile, "utf8"));
      } catch (e) {
        console.error("Failed to parse scheduled push list", e);
      }
    }
    res.json({ success: true, scheduled: scheduledList });
  });

  // 5. Agendar uma nova notificação push
  app.post("/api/push/schedule", requireMasterAuth, (req, res) => {
    const { title, body, targetAudience, scheduledTime, sourceLang } = req.body;
    if (!title || !body || !scheduledTime) {
      return res.status(400).json({ error: "Missing required fields: title, body, or scheduledTime" });
    }

    const schedFile = path.join(process.cwd(), "scheduled_push.json");
    let scheduledList: any[] = [];
    if (fs.existsSync(schedFile)) {
      try {
        scheduledList = JSON.parse(fs.readFileSync(schedFile, "utf8"));
      } catch (e) {
        console.error("Failed to parse scheduled push list", e);
      }
    }

    const newSchedule = {
      id: "SCHED_" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      title,
      body,
      targetAudience: targetAudience || 'all',
      sourceLang: sourceLang || 'pt',
      scheduledTime, // Formato string ISO ou YYYY-MM-DDTHH:mm
      createdAt: new Date().toISOString()
    };

    scheduledList.push(newSchedule);

    try {
      fs.writeFileSync(schedFile, JSON.stringify(scheduledList, null, 2), "utf8");
      console.log(`[PWA Push Scheduler] Push scheduled at ${scheduledTime}: "${title}"`);
      res.json({ success: true, scheduled: newSchedule });
    } catch (err: any) {
      console.error("Failed to persist scheduled push", err);
      res.status(500).json({ error: "Failed to save scheduled push" });
    }
  });

  // 6. Cancelar/Eliminar um agendamento
  app.delete("/api/push/scheduled/:id", requireMasterAuth, (req, res) => {
    const { id } = req.params;
    const schedFile = path.join(process.cwd(), "scheduled_push.json");
    let scheduledList: any[] = [];
    if (fs.existsSync(schedFile)) {
      try {
        scheduledList = JSON.parse(fs.readFileSync(schedFile, "utf8"));
      } catch (e) {
        console.error("Failed to parse scheduled push list", e);
      }
    }

    const filtered = scheduledList.filter(item => item.id !== id);

    try {
      fs.writeFileSync(schedFile, JSON.stringify(filtered, null, 2), "utf8");
      console.log(`[PWA Push Scheduler] Cancelled scheduled push with ID: ${id}`);
      res.json({ success: true });
    } catch (err: any) {
      console.error("Failed to update scheduled list after delete", err);
      res.status(500).json({ error: "Failed to delete scheduled push" });
    }
  });

  // Background scheduler interval (executa a cada 30 segundos)
  setInterval(async () => {
    const schedFile = path.join(process.cwd(), "scheduled_push.json");
    if (!fs.existsSync(schedFile)) return;

    let scheduledList: any[] = [];
    try {
      scheduledList = JSON.parse(fs.readFileSync(schedFile, "utf8"));
    } catch (e) {
      return;
    }

    if (scheduledList.length === 0) return;

    const now = new Date();
    const readyToPublish = scheduledList.filter(item => new Date(item.scheduledTime) <= now);
    const remaining = scheduledList.filter(item => new Date(item.scheduledTime) > now);

    if (readyToPublish.length > 0) {
      console.log(`[PWA Scheduler Background Worker] Delivering ${readyToPublish.length} due scheduled pushes...`);
      for (const item of readyToPublish) {
        try {
          console.log(`[PWA Scheduler] Delivering ID: ${item.id} - Title: "${item.title}"`);
          const result = await sendPushBroadcast(item.title, item.body, item.targetAudience, {
            sourceLang: item.sourceLang || 'pt'
          });
          console.log(`[PWA Scheduler] Delivered with results: success ${result.successCount}, failure ${result.failureCount}`);
        } catch (err) {
          console.error(`[PWA Scheduler Error] Failed for scheduled push ${item.id}:`, err);
        }
      }

      try {
        fs.writeFileSync(schedFile, JSON.stringify(remaining, null, 2), "utf8");
      } catch (e) {
        console.error("Failed to write updated scheduled file", e);
      }
    }
  }, 30000);

  // Keep-alive function to prevent Render from sleeping
  const startKeepAlive = () => {
    const appUrl = process.env.APP_URL;
    if (!appUrl) {
      console.warn("[Keep-Alive] APP_URL not set. Skipping keep-alive.");
      return;
    }

    console.log(`[Keep-Alive] Starting keep-alive for ${appUrl} every 5 minutes`);
    
    setInterval(async () => {
      try {
        const response = await fetch(`${appUrl}/api/health`);
        console.log(`[Keep-Alive] Pinged ${appUrl}/api/health: ${response.status} ${response.statusText}`);
      } catch (error: any) {
        console.error(`[Keep-Alive] Error pinging ${appUrl}:`, error.message);
      }
    }, 5 * 60 * 1000); // 5 minutes
  };

  // Start keep-alive if in production
  if (process.env.NODE_ENV === "production") {
    startKeepAlive();
  }

  app.post(["/api/create-checkout-session", "/api/create-checkout-session/"], async (req, res) => {
    const { companyId, planType, couponCode } = req.body;

    console.log(`Creating checkout session for ${companyId}, plan: ${planType}`);

    let priceId = "";
    let mode: Stripe.Checkout.Session.Mode = "subscription";

    let monthlyId = (process.env.STRIPE_MONTHLY_PRICE_ID || "price_1T3e4x1kTCJBb2eQJBnM0adW").trim();
    let annualId = (process.env.STRIPE_ANNUAL_PRICE_ID || "price_1T3e8d1kTCJBb2eQgqKiRoN1").trim();
    
    // Hotfix: If the environment still has the old incorrect IDs, override them
    const invalidIds = [
      "price_1T3YhcP8uJW17aRIpkBFJHvu",
      "price_1T3YmmP8uJW17aRIQhPP5gmK"
    ];

    if (invalidIds.includes(monthlyId)) {
      console.log("Hotfix: Overriding old monthly price ID");
      monthlyId = "price_1T3e4x1kTCJBb2eQJBnM0adW";
    }
    if (invalidIds.includes(annualId)) {
      console.log("Hotfix: Overriding old annual price ID");
      annualId = "price_1T3e8d1kTCJBb2eQgqKiRoN1";
    }

    const secretKey = (process.env.STRIPE_SECRET_KEY || "").trim();

    console.log("--- STRIPE ENVIRONMENT CHECK ---");
    console.log(`Final Monthly Price ID: "${monthlyId}"`);
    console.log(`Final Annual Price ID: "${annualId}"`);
    console.log(`STRIPE_SECRET_KEY starts with: ${secretKey.substring(0, 8)}...`);
    console.log("--------------------------------");

    if (planType === "premium_monthly") {
      priceId = monthlyId;
      mode = "subscription";
    } else if (planType === "premium_annual") {
      priceId = annualId;
      mode = "subscription"; 
    }

    if (!priceId) {
      console.error(`ERROR: Price ID missing for plan ${planType}. Check your environment variables.`);
      return res.status(400).json({ error: `Invalid plan type or missing Price ID for: ${planType}` });
    }

    console.log(`Using Price ID: ${priceId.substring(0, 8)}... for plan: ${planType}`);

    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({ error: "Stripe Secret Key is not configured on the server." });
    }

    try {
      console.log("Request body:", JSON.stringify(req.body));
      const { origin, email: reqEmail } = req.body;
      const appUrl = origin || process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
      console.log("Using App URL:", appUrl);

      let customerId: string | undefined = undefined;
      let userEmail: string | undefined = reqEmail;

      if (companyId) {
        try {
          const { data: company } = await supabase
            .from("companies")
            .select("stripe_customer_id, email")
            .eq("id", companyId)
            .maybeSingle();

          if (company?.stripe_customer_id) {
            customerId = company.stripe_customer_id;
          }
          if (company?.email) {
            userEmail = company.email;
          }
        } catch (e) {
          console.warn("Could not fetch company for Stripe customer:", e);
        }
      }

      let sessionMode: Stripe.Checkout.SessionCreateParams.Mode = "subscription";
      try {
        const retrievedPrice = await stripe.prices.retrieve(priceId);
        if (retrievedPrice.type === 'one_time') {
          sessionMode = 'payment';
        } else {
          sessionMode = 'subscription';
        }
      } catch (errPrice) {
        console.warn('Could not check price type in Stripe, defaulting to subscription mode:', errPrice);
        sessionMode = mode as any;
      }

      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        payment_method_types: ["card"],
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        mode: sessionMode,
        success_url: `${appUrl}/?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/`,
        client_reference_id: companyId,
        metadata: {
          planType: planType,
          companyId: companyId
        },
        billing_address_collection: 'auto'
      };

      if (sessionMode === 'subscription') {
        sessionParams.subscription_data = {
          metadata: {
            planType: planType,
            companyId: companyId
          }
        };
      } else {
        sessionParams.payment_intent_data = {
          metadata: {
            planType: planType,
            companyId: companyId
          }
        };
      }

      if (customerId) {
        try {
          const cust = await stripe.customers.retrieve(customerId);
          if (cust && !(cust as any).deleted) {
            sessionParams.customer = customerId;
          } else {
            console.warn(`Stripe customer ${customerId} is deleted or invalid, falling back to customer_email.`);
            if (userEmail) sessionParams.customer_email = userEmail;
          }
        } catch (custErr) {
          console.warn(`Stripe customer ${customerId} not found on active account, falling back to customer_email.`);
          if (userEmail) sessionParams.customer_email = userEmail;
        }
      } else if (userEmail) {
        sessionParams.customer_email = userEmail;
      }

      let discountApplied = false;
      if (couponCode) {
        try {
          const promoCodes = await stripe.promotionCodes.list({
            code: couponCode,
            active: true,
            limit: 1,
          });
          if (promoCodes.data.length > 0) {
            sessionParams.discounts = [{ promotion_code: promoCodes.data[0].id }];
            discountApplied = true;
          }
        } catch (promoError) {
          console.warn("Could not find matching Stripe promotion code:", promoError);
        }
      }

      if (!discountApplied) {
        sessionParams.allow_promotion_codes = true;
      }

      const session = await stripe.checkout.sessions.create(sessionParams);

      // Notificar o Master instantaneamente sobre sessão de Checkout criada
      const planNameDisplay = planType === 'premium_annual' ? 'Premium Anual' : 'Premium Mensal';
      sendPushBroadcast(
        "🔥 Oportunidade de Venda: Usuário no Checkout! 💳",
        `O utilizador "${userEmail || companyId}" gerou sessão de checkout para o ${planNameDisplay}. Esteja atento ao suporte para fechar a venda!`,
        'master',
        { type: 'checkout_intent', url: '/?view=master', email: userEmail, companyId, planType, sourceLang: 'pt' }
      ).catch(e => console.warn("Error notifying master of checkout session:", e));

      res.setHeader('Content-Type', 'application/json');
      res.json({ id: session.id, url: session.url });
    } catch (error: any) {
      console.error("Stripe Session Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/create-subscription", async (req, res) => {
    const { companyId, planType, email } = req.body;

    let priceId = "";
    let monthlyId = (process.env.STRIPE_MONTHLY_PRICE_ID || "price_1T3e4x1kTCJBb2eQJBnM0adW").trim();
    let annualId = (process.env.STRIPE_ANNUAL_PRICE_ID || "price_1T3e8d1kTCJBb2eQgqKiRoN1").trim();

    // Hotfix: If the environment still has the old incorrect IDs, override them
    const invalidIds = [
      "price_1T3YhcP8uJW17aRIpkBFJHvu",
      "price_1T3YmmP8uJW17aRIQhPP5gmK"
    ];

    if (invalidIds.includes(monthlyId)) {
      monthlyId = "price_1T3e4x1kTCJBb2eQJBnM0adW";
    }
    if (invalidIds.includes(annualId)) {
      annualId = "price_1T3e8d1kTCJBb2eQgqKiRoN1";
    }

    if (planType === "premium_monthly") {
      priceId = monthlyId;
    } else if (planType === "premium_annual") {
      priceId = annualId;
    }

    if (!priceId) {
      return res.status(400).json({ error: "Invalid plan type" });
    }

    try {
      // Create or get customer
      let customer;
      const { data: company } = await supabase
        .from("companies")
        .select("stripe_customer_id, email")
        .eq("id", companyId)
        .single();

      if (company?.stripe_customer_id) {
        customer = await stripe.customers.retrieve(company.stripe_customer_id);
      } else {
        customer = await stripe.customers.create({
          email: email || company?.email,
          metadata: { companyId },
        });
        await supabase
          .from("companies")
          .update({ stripe_customer_id: customer.id })
          .eq("id", companyId);
      }

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: (customer as Stripe.Customer).id,
        items: [{ price: priceId }],
        payment_behavior: "default_incomplete",
        payment_settings: { save_default_payment_method: "on_subscription" },
        expand: ["latest_invoice.payment_intent", "pending_setup_intent"],
        metadata: { companyId, planType },
      });

      // Improved retrieval logic with retries to handle eventual consistency
      let currentSubscription = subscription;
      let attempts = 0;
      const maxAttempts = 7; // Increased attempts further
      let paymentIntent: any = null;
      let setupIntent: any = null;
      
      while (attempts < maxAttempts) {
        console.log(`[Stripe] Attempt ${attempts + 1} for sub ${currentSubscription.id}. Status: ${currentSubscription.status}`);
        
        // 1. Try to get invoice from subscription
        let invoice = currentSubscription.latest_invoice as any;
        
        // 2. If invoice is null, try to list invoices
        if (!invoice) {
          console.log(`[Stripe] latest_invoice is null, fetching invoices list...`);
          const invoices = await stripe.invoices.list({
            subscription: currentSubscription.id,
            limit: 1,
            expand: ['data.payment_intent']
          });
          if (invoices.data.length > 0) {
            invoice = invoices.data[0];
            console.log(`[Stripe] Found invoice via list: ${invoice.id}`);
          }
        }
        
        // 3. Resolve invoice if it's a string
        if (typeof invoice === 'string') {
          invoice = await stripe.invoices.retrieve(invoice, {
            expand: ['payment_intent']
          });
        }

        // 3.5 If invoice is still in draft, finalize it to generate a payment intent
        if (invoice && invoice.status === 'draft') {
          console.log(`[Stripe] Invoice ${invoice.id} is in draft status, finalizing...`);
          try {
            invoice = await stripe.invoices.finalizeInvoice(invoice.id, {
              expand: ['payment_intent']
            });
            console.log(`[Stripe] Invoice ${invoice.id} finalized.`);
          } catch (finalError) {
            console.error(`[Stripe] Error finalizing invoice:`, finalError);
          }
        }

        // 4. Extract intents
        paymentIntent = invoice?.payment_intent as any;
        setupIntent = currentSubscription.pending_setup_intent as any;

        // 5. If intents are still strings, retrieve them
        if (typeof paymentIntent === 'string') {
          paymentIntent = await stripe.paymentIntents.retrieve(paymentIntent);
        }
        if (typeof setupIntent === 'string') {
          setupIntent = await stripe.setupIntents.retrieve(setupIntent);
        }

        // 6. If we still don't have a payment intent, check if the invoice has one we missed
        if (invoice && !paymentIntent && invoice.payment_intent) {
           const piId = typeof invoice.payment_intent === 'string' ? invoice.payment_intent : invoice.payment_intent.id;
           if (piId) {
             paymentIntent = await stripe.paymentIntents.retrieve(piId);
           }
        }

        console.log(`[Stripe] Intent status - PaymentIntent: ${paymentIntent?.id || 'Missing'}, SetupIntent: ${setupIntent?.id || 'Missing'}`);

        // 7. Check if we have a client secret or if the subscription is already active
        if (paymentIntent?.client_secret || setupIntent?.client_secret || ['active', 'trialing'].includes(currentSubscription.status)) {
          console.log(`[Stripe] Success! Status: ${currentSubscription.status}, ClientSecret: ${!!(paymentIntent?.client_secret || setupIntent?.client_secret)}`);
          return res.json({
            subscriptionId: currentSubscription.id,
            clientSecret: paymentIntent?.client_secret || setupIntent?.client_secret || null,
            status: currentSubscription.status
          });
        }

        // 8. If we don't have an intent yet, wait and retry
        attempts++;
        if (attempts < maxAttempts) {
          const delay = 2500; // Increased delay to 2.5s
          console.log(`[Stripe] Attempt ${attempts} failed to find intent. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          currentSubscription = await stripe.subscriptions.retrieve(currentSubscription.id, {
            expand: ['latest_invoice.payment_intent', 'pending_setup_intent']
          });
        }
      }

      // If we reach here, we've exhausted retries and still have no intent
      console.error("CRITICAL: Exhausted retries. Missing payment/setup intent for subscription:", currentSubscription.id, "Status:", currentSubscription.status);
      
      // One last check: if status is incomplete but we have an invoice, maybe we can return the invoice URL?
      // But for the embedded flow we need the client secret.
      
      throw new Error(`Não foi possível gerar o formulário de pagamento após ${maxAttempts} tentativas. Status: ${currentSubscription.status}. Por favor, verifique se o seu método de pagamento é válido ou tente novamente mais tarde.`);
    } catch (error: any) {
      console.error("Subscription Creation Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // ENDPOINTS DO PROGRAMA DE AFILIADOS (Pessoa Física & Lojas)
  // =========================================================================

  app.post("/api/affiliates/register", requireMasterAuth, async (req, res) => {
    try {
      const type = req.body?.type === "store" ? "store" : "individual";
      const name = String(req.body?.name || "").trim();
      const storeName = String(req.body?.storeName || "").trim();
      const email = String(req.body?.email || "").toLowerCase().trim();
      const password = String(req.body?.password || "");
      const phone = String(req.body?.phone || "").trim();
      const document = String(req.body?.document || "").trim();
      const locale = String(req.body?.locale || "pt-PT").trim() || "pt-PT";

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.trim().length < 4) {
        return res.status(400).json({ success: false, error: "Nome, e-mail válido e senha (mín. 4 caracteres) são obrigatórios." });
      }
      if (type === "store" && !storeName && !name) {
        return res.status(400).json({ success: false, error: "Nome da loja é obrigatório." });
      }

      const store = await loadAffiliatesStore(true);
      const duplicate = store.affiliates.find((a) => String(a.email).toLowerCase().trim() === email);
      if (duplicate) {
        return res.status(409).json({ success: false, error: "Este e-mail já está registado como afiliado." });
      }

      const existingCodes = new Set(store.affiliates.map((a) => String(a.code).toUpperCase().trim()));
      const displayBasis = type === "store" ? (storeName || name) : name;
      const code = generateUniqueAffiliateCode(displayBasis, type, existingCodes);
      const nowIso = new Date().toISOString();
      const affId = `AFF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

      const commissionRate = normalizeCommissionRate(req.body?.commissionRate, 20);

      const newAffiliate: AffiliateRecord = {
        id: affId,
        type,
        name,
        ...(type === "store" ? { storeName: storeName || name } : {}),
        email,
        passwordHash: hashMasterPassword(password.trim()),
        phone,
        document,
        code,
        locale,
        active: true,
        commissionRate,
        payoutDetails: "",
        createdAt: nowIso,
        updatedAt: nowIso
      };

      store.affiliates.push(newAffiliate);
      await saveAffiliatesStore(store);

      const initialStats = computeAffiliateStatsFromReferrals([], commissionRate);
      return res.json({
        success: true,
        affiliate: {
          ...sanitizeAffiliatePublic(newAffiliate),
          referrals: [],
          stats: initialStats
        },
        referrals: [],
        stats: initialStats
      });
    } catch (err: any) {
      console.error("[Affiliates Register Error]", err);
      return res.status(500).json({ success: false, error: err.message || "Erro ao registar afiliado." });
    }
  });

  app.post("/api/affiliates/login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").toLowerCase().trim();
      const password = String(req.body?.password || "");
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "E-mail e senha são obrigatórios." });
      }

      const store = await loadAffiliatesStore(true);
      const affIdx = store.affiliates.findIndex((a) => String(a.email).toLowerCase().trim() === email);
      if (affIdx === -1) {
        return res.status(401).json({ success: false, error: "Credenciais de afiliado inválidas." });
      }

      const aff = store.affiliates[affIdx];
      const validPass =
        verifyScryptHash(password, aff.passwordHash) ||
        verifyScryptHash(password.trim(), aff.passwordHash);
      if (!validPass) {
        return res.status(401).json({ success: false, error: "Credenciais de afiliado inválidas." });
      }
      if (aff.active === false) {
        return res.status(403).json({ success: false, error: "Conta de afiliado temporariamente inativa." });
      }

      const reqLocale = typeof req.body?.locale === "string" && req.body.locale.trim() ? req.body.locale.trim() : "";
      if (reqLocale && reqLocale !== aff.locale) {
        store.affiliates[affIdx] = { ...aff, locale: reqLocale, updatedAt: new Date().toISOString() };
        await saveAffiliatesStore(store);
      }

      const referrals = await resolveReferralLiveList(store, aff.id);
      const stats = computeAffiliateStatsFromReferrals(referrals, aff.commissionRate);
      const token = createAuthToken({ role: "affiliate", email: aff.email, affiliateId: aff.id, companyId: `affiliate_${aff.id}` });

      return res.json({
        success: true,
        token,
        affiliate: sanitizeAffiliatePublic(store.affiliates[affIdx]),
        referrals,
        stats
      });
    } catch (err: any) {
      console.error("[Affiliates Login Error]", err);
      return res.status(500).json({ success: false, error: err.message || "Erro ao iniciar sessão." });
    }
  });

  app.get("/api/affiliates/validate-code/:code", async (req, res) => {
    try {
      const cleanCode = String(req.params.code || "").trim().toUpperCase();
      if (!cleanCode) {
        return res.json({ success: true, valid: false });
      }
      const store = await loadAffiliatesStore(true);
      const found = store.affiliates.find((a) => String(a.code).toUpperCase().trim() === cleanCode && a.active !== false);
      if (!found) {
        return res.json({ success: true, valid: false });
      }
      return res.json({
        success: true,
        valid: true,
        affiliateId: found.id,
        code: found.code,
        type: found.type,
        displayName: found.type === "store" ? (found.storeName || found.name) : found.name
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/affiliates/dashboard", async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const payload = token ? verifyAuthToken(token) : null;
      if (!payload || (payload.role !== "affiliate" && payload.role !== "master")) {
        return res.status(401).json({ success: false, error: "Autenticação necessária." });
      }

      const requestedId = String(req.query.affiliateId || "").trim();
      const targetId = payload.role === "master" ? requestedId : String(payload.affiliateId || requestedId);
      if (!targetId) {
        return res.status(400).json({ success: false, error: "affiliateId obrigatório." });
      }

      const store = await loadAffiliatesStore(true);
      const aff = store.affiliates.find((a) => String(a.id) === targetId);
      if (!aff) {
        return res.status(404).json({ success: false, error: "Afiliado não encontrado." });
      }

      const referrals = await resolveReferralLiveList(store, aff.id);
      const stats = computeAffiliateStatsFromReferrals(referrals, aff.commissionRate);
      return res.json({
        success: true,
        affiliate: sanitizeAffiliatePublic(aff),
        referrals,
        stats
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch("/api/affiliates/locale", async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const payload = token ? verifyAuthToken(token) : null;
      if (!payload || (payload.role !== "affiliate" && payload.role !== "master")) {
        return res.status(401).json({ success: false, error: "Autenticação necessária." });
      }
      const nextLocale = String(req.body?.locale || "").trim();
      const targetId = payload.role === "master" ? String(req.body?.affiliateId || "").trim() : String(payload.affiliateId || "");
      if (!nextLocale || !targetId) {
        return res.status(400).json({ success: false, error: "Idioma e ID inválidos." });
      }
      const store = await loadAffiliatesStore(true);
      const idx = store.affiliates.findIndex((a) => String(a.id) === targetId);
      if (idx === -1) return res.status(404).json({ success: false, error: "Afiliado não encontrado." });

      store.affiliates[idx] = { ...store.affiliates[idx], locale: nextLocale, updatedAt: new Date().toISOString() };
      await saveAffiliatesStore(store);

      return res.json({ success: true, locale: nextLocale });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch("/api/affiliates/payout-details", async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const payload = token ? verifyAuthToken(token) : null;
      if (!payload || payload.role !== "affiliate" || !payload.affiliateId) {
        return res.status(401).json({ success: false, error: "Apenas o próprio afiliado autenticado pode alterar os dados de pagamento." });
      }
      const payoutDetails = String(req.body?.payoutDetails || "").trim().slice(0, 300);
      const confirmedLiability = req.body?.confirmedLiability === true;
      if (!payoutDetails || payoutDetails.length < 4) {
        return res.status(400).json({ success: false, error: "Introduza os seus dados de pagamento (IBAN / MBWay / PIX)." });
      }
      if (!confirmedLiability) {
        return res.status(400).json({ success: false, error: "É necessário confirmar que os dados estão corretos." });
      }

      const targetId = String(payload.affiliateId).trim();
      const store = await loadAffiliatesStore(true);
      const idx = store.affiliates.findIndex((a) => String(a.id) === targetId);
      if (idx === -1) return res.status(404).json({ success: false, error: "Afiliado não encontrado." });

      const nowIso = new Date().toISOString();
      store.affiliates[idx] = {
        ...store.affiliates[idx],
        payoutDetails,
        payoutDetailsUpdatedAt: nowIso,
        updatedAt: nowIso
      };
      await saveAffiliatesStore(store);

      return res.json({
        success: true,
        affiliate: sanitizeAffiliatePublic(store.affiliates[idx])
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message || "Erro ao guardar dados de pagamento." });
    }
  });

  app.post("/api/affiliates/track-signup", async (req, res) => {
    try {
      const referralCode = String(req.body?.referralCode || req.body?.code || "").trim().toUpperCase();
      const companyId = String(req.body?.companyId || "").trim();
      const companyName = String(req.body?.companyName || "Novo Utilizador").trim();
      const companyEmail = String(req.body?.companyEmail || "").toLowerCase().trim();
      const rawPlan = String(req.body?.plan || "free").trim();
      const normPlan = normalizePlanForAffiliate(rawPlan);

      if (!referralCode || !companyId) {
        return res.status(400).json({ success: false, error: "referralCode e companyId são obrigatórios." });
      }

      const store = await loadAffiliatesStore(true);
      const affiliate = store.affiliates.find((a) => String(a.code).toUpperCase().trim() === referralCode && a.active !== false);
      if (!affiliate) {
        return res.json({ success: true, linked: false, reason: "Affiliate code not found or inactive" });
      }

      const affEmailClean = String(affiliate.email || "").toLowerCase().trim();
      if (companyEmail && affEmailClean && companyEmail === affEmailClean) {
        return res.json({ success: true, linked: false, reason: "Self-referral not allowed" });
      }

      const nowIso = new Date().toISOString();
      const existingIdx = store.referrals.findIndex((r) => String(r.companyId) === companyId);
      const refStatus: "free" | "active" = normPlan === "free" ? "free" : "active";
      const purchaseAmount = normPlan === "premium_annual" ? 89.9 : (normPlan === "premium_monthly" ? 9.9 : 0);

      const referralRec: AffiliateReferralRecord = existingIdx > -1
        ? {
            ...store.referrals[existingIdx],
            companyName: companyName || store.referrals[existingIdx].companyName,
            companyEmail: companyEmail || store.referrals[existingIdx].companyEmail,
            plan: normPlan,
            subscriptionStatus: refStatus,
            ...(normPlan !== "free" ? { lastPurchasePlan: normPlan, lastPurchaseAmount: purchaseAmount, lastPurchaseAt: nowIso } : {}),
            updatedAt: nowIso
          }
        : {
            id: `REF-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
            affiliateId: affiliate.id,
            affiliateCode: affiliate.code,
            companyId,
            companyName,
            companyEmail,
            plan: normPlan,
            subscriptionStatus: refStatus,
            ...(normPlan !== "free" ? { lastPurchasePlan: normPlan, lastPurchaseAmount: purchaseAmount, lastPurchaseAt: nowIso } : {}),
            createdAt: nowIso,
            updatedAt: nowIso
          };

      if (existingIdx > -1) store.referrals[existingIdx] = referralRec;
      else store.referrals.push(referralRec);

      await saveAffiliatesStore(store);

      // Salvar referência também no hybrid companies
      const hybridList = getHybridCompanies();
      const hIdx = hybridList.findIndex((c) => String(c.id) === companyId);
      if (hIdx > -1) {
        hybridList[hIdx] = {
          ...hybridList[hIdx],
          referredByAffiliateId: affiliate.id,
          referredByCode: affiliate.code
        };
        saveHybridCompanies(hybridList);
      }

      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        supabase
          .from("companies")
          .update({ referred_by_affiliate_id: affiliate.id, referred_by_code: affiliate.code })
          .eq("id", companyId)
          .then(() => {}, () => {});
      }

      const eventKind =
        normPlan === "premium_annual"
          ? "sale_annual"
          : normPlan === "premium_monthly"
            ? "sale_monthly"
            : "signup_free";

      await triggerAffiliatePushNotification({
        store,
        affiliate,
        companyName,
        eventKind,
        eventUniqueId: `signup_${companyId}`
      });

      return res.json({
        success: true,
        linked: true,
        affiliateId: affiliate.id,
        affiliateCode: affiliate.code,
        referral: referralRec
      });
    } catch (err: any) {
      console.error("[Affiliates Track Signup Error]", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/affiliates/sync-referral-status", requireMasterAuth, async (req, res) => {
    try {
      const companyId = String(req.body?.companyId || "").trim();
      const plan = String(req.body?.plan || "free").trim();
      const subscriptionExpiresAt = req.body?.subscriptionExpiresAt ? String(req.body.subscriptionExpiresAt) : "";
      const normPlan = normalizePlanForAffiliate(plan);
      const status =
        req.body?.subscriptionStatus ||
        (normPlan === "free" ? "free" : "active");
      const amount =
        typeof req.body?.amount === "number"
          ? req.body.amount
          : normPlan === "premium_annual"
            ? 89.9
            : normPlan === "premium_monthly"
              ? 9.9
              : 0;

      if (!companyId) {
        return res.status(400).json({ success: false, error: "companyId obrigatório" });
      }

      await updateAffiliateReferralsOnCompanyChange({
        companyId,
        companyName: req.body?.companyName,
        companyEmail: req.body?.companyEmail,
        plan: normPlan,
        subscriptionStatus: status,
        ...(normPlan !== "free" ? { lastPurchasePlan: normPlan, lastPurchaseAmount: amount } : {}),
        subscriptionExpiresAt,
        eventUniqueId: `manual_${companyId}_${normPlan}_${Date.now().toString(36)}`,
        triggerSalePush: Boolean(req.body?.triggerSalePush)
      });

      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/master/affiliates", requireMasterAuth, async (req, res) => {
    try {
      const store = await loadAffiliatesStore(true);
      const enriched = await Promise.all(
        store.affiliates.map(async (aff) => {
          const referrals = await resolveReferralLiveList(store, aff.id);
          const stats = computeAffiliateStatsFromReferrals(referrals, aff.commissionRate);
          return {
            ...sanitizeAffiliatePublic(aff),
            referrals,
            stats
          };
        })
      );

      enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return res.json({
        success: true,
        affiliates: enriched,
        individuals: enriched.filter((a) => a.type === "individual"),
        stores: enriched.filter((a) => a.type === "store")
      });
    } catch (err: any) {
      console.error("[Master Affiliates Error]", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch("/api/master/affiliates/:id", requireMasterAuth, async (req, res) => {
    try {
      const affId = String(req.params.id || "").trim();
      const store = await loadAffiliatesStore(true);
      const idx = store.affiliates.findIndex((a) => String(a.id) === affId);
      if (idx === -1) return res.status(404).json({ success: false, error: "Afiliado não encontrado." });

      const current = store.affiliates[idx];
      store.affiliates[idx] = {
        ...current,
        ...(typeof req.body?.active === "boolean" ? { active: req.body.active } : {}),
        ...(typeof req.body?.name === "string" && req.body.name.trim() ? { name: req.body.name.trim() } : {}),
        ...(typeof req.body?.storeName === "string" ? { storeName: req.body.storeName.trim() } : {}),
        ...(typeof req.body?.phone === "string" ? { phone: req.body.phone.trim() } : {}),
        ...(req.body?.commissionRate !== undefined
          ? { commissionRate: normalizeCommissionRate(req.body.commissionRate, current.commissionRate ?? 20) }
          : {}),
        updatedAt: new Date().toISOString()
      };
      await saveAffiliatesStore(store);

      const referrals = await resolveReferralLiveList(store, affId);
      const stats = computeAffiliateStatsFromReferrals(referrals, store.affiliates[idx].commissionRate);
      return res.json({
        success: true,
        affiliate: {
          ...sanitizeAffiliatePublic(store.affiliates[idx]),
          referrals,
          stats
        }
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/master/affiliates/:id/pay-commission", requireMasterAuth, async (req, res) => {
    try {
      const affId = String(req.params.id || "").trim();
      const referralId = String(req.body?.referralId || "").trim();
      const payAll = Boolean(req.body?.payAll);
      const markPaid = req.body?.paid !== false;
      const note = typeof req.body?.commissionNote === "string" ? req.body.commissionNote.trim() : "";

      const store = await loadAffiliatesStore(true);
      const aff = store.affiliates.find((a) => String(a.id) === affId);
      if (!aff) return res.status(404).json({ success: false, error: "Afiliado não encontrado." });

      const rate = normalizeCommissionRate(aff.commissionRate, 20);
      const nowIso = new Date().toISOString();
      const liveRefs = await resolveReferralLiveList(store, affId);
      let newlyPaidTotal = 0;
      let changedCount = 0;

      if (payAll) {
        liveRefs.forEach((lr) => {
          if (lr.commissionStatus === "paid") return;
          if (lr.commissionEligibility !== "eligible") return;
          const saleAmt = Number(lr.lastPurchaseAmount || 0);
          if (saleAmt <= 0) return;
          const rIdx = store.referrals.findIndex((r) => String(r.id) === String(lr.id));
          if (rIdx === -1) return;
          const amt = Math.round(saleAmt * (rate / 100) * 100) / 100;
          store.referrals[rIdx] = {
            ...store.referrals[rIdx],
            lastPurchaseAmount: saleAmt,
            commissionAmount: amt,
            commissionStatus: "paid",
            commissionPaidAt: nowIso,
            ...(note ? { commissionNote: note } : {}),
            updatedAt: nowIso
          };
          newlyPaidTotal += amt;
          changedCount++;
        });
      } else if (referralId) {
        const lr = liveRefs.find((r) => String(r.id) === referralId);
        const rIdx = store.referrals.findIndex((r) => String(r.id) === referralId && String(r.affiliateId) === affId);
        if (rIdx === -1 || !lr) {
          return res.status(404).json({ success: false, error: "Venda/registo de afiliado não encontrado." });
        }
        const saleAmt = Number(lr.lastPurchaseAmount || 0);
        const computedAmt = Math.round(saleAmt * (rate / 100) * 100) / 100;
        const customAmt = req.body?.commissionAmount !== undefined && Number.isFinite(Number(req.body.commissionAmount))
          ? Math.max(0, Math.round(Number(req.body.commissionAmount) * 100) / 100)
          : computedAmt;

        if (markPaid) {
          store.referrals[rIdx] = {
            ...store.referrals[rIdx],
            lastPurchaseAmount: saleAmt,
            commissionAmount: customAmt,
            commissionStatus: "paid",
            commissionPaidAt: nowIso,
            commissionNote: note || store.referrals[rIdx].commissionNote || "",
            updatedAt: nowIso
          };
          newlyPaidTotal += customAmt;
          changedCount++;
        } else {
          store.referrals[rIdx] = {
            ...store.referrals[rIdx],
            commissionStatus: saleAmt > 0 ? "pending" : "none",
            commissionAmount: saleAmt > 0 ? computedAmt : 0,
            commissionPaidAt: undefined,
            commissionNote: "",
            updatedAt: nowIso
          };
          changedCount++;
        }
      } else {
        return res.status(400).json({ success: false, error: "Informe referralId ou payAll." });
      }

      if (changedCount > 0) {
        await saveAffiliatesStore(store);
      }

      if (newlyPaidTotal > 0 && dispatchPushBroadcastRef) {
        const affTargetId = `affiliate_${aff.id}`;
        const formatted = newlyPaidTotal.toFixed(2);
        try {
          await dispatchPushBroadcastRef(
            "💸 Comissão Paga!",
            `A sua comissão de ${formatted} € referente às vendas pelo seu código foi paga pelo suporte Átrios.`,
            affTargetId,
            {
              companyId: affTargetId,
              affiliateId: aff.id,
              email: aff.email,
              phone: aff.phone || "",
              type: "affiliate_commission_paid",
              sourceLang: "pt",
              url: "/?view=affiliate",
              tag: `aff-payout-${Date.now()}`
            }
          );
        } catch {}
      }

      const refreshedRefs = await resolveReferralLiveList(store, affId);
      const stats = computeAffiliateStatsFromReferrals(refreshedRefs, aff.commissionRate);
      return res.json({
        success: true,
        changedCount,
        newlyPaidTotal: Math.round(newlyPaidTotal * 100) / 100,
        affiliate: {
          ...sanitizeAffiliatePublic(aff),
          referrals: refreshedRefs,
          stats
        },
        referrals: refreshedRefs,
        stats
      });
    } catch (err: any) {
      console.error("[Master Pay Commission Error]", err);
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.delete("/api/master/affiliates/:id", requireMasterAuth, async (req, res) => {
    try {
      const affId = String(req.params.id || "").trim();
      const store = await loadAffiliatesStore(true);
      const before = store.affiliates.length;
      store.affiliates = store.affiliates.filter((a) => String(a.id) !== affId);
      store.referrals = store.referrals.filter((r) => String(r.affiliateId) !== affId);
      if (store.affiliates.length === before) {
        return res.status(404).json({ success: false, error: "Afiliado não encontrado." });
      }
      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          await supabase.from("affiliate_referrals").delete().eq("affiliate_id", affId);
          await supabase.from("affiliates").delete().eq("id", affId);
        } catch (e) {
          console.warn("[Affiliates] Supabase delete warning:", e);
        }
      }
      await saveAffiliatesStore(store);
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // =========================================================================
  // CHAT DE SUPORTE PARA AFILIADOS (Afiliado <-> Master, com Tradução & Push)
  // =========================================================================
  app.get("/api/affiliates/chat", async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const payload = token ? verifyAuthToken(token) : null;
      if (!payload || (payload.role !== "affiliate" && payload.role !== "master")) {
        return res.status(401).json({ success: false, error: "Autenticação necessária." });
      }
      const requestedId = String(req.query.affiliateId || "").trim();
      const targetAffId = payload.role === "master" ? requestedId : String(payload.affiliateId || requestedId);
      if (!targetAffId) {
        return res.status(400).json({ success: false, error: "affiliateId obrigatório." });
      }
      const allMsgs = await loadAffiliateChatMessages(true);
      const threadMsgs = allMsgs.filter(
        (m) => m.affiliateId === targetAffId || m.companyId === `affiliate_${targetAffId}`
      );
      const viewerRole = payload.role === "master" ? "master" : "user";
      const unreadCount = threadMsgs.filter((m) => m.senderRole !== viewerRole && !m.read).length;
      return res.json({ success: true, messages: threadMsgs, unreadCount });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/affiliates/chat", async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const payload = token ? verifyAuthToken(token) : null;
      if (!payload || payload.role !== "affiliate" || !payload.affiliateId) {
        return res.status(401).json({ success: false, error: "Autenticação de afiliado necessária." });
      }
      const content = String(req.body?.content || "").trim().slice(0, 4000);
      const clientLocale = String(req.body?.locale || "").trim() || "pt-PT";
      if (!content) {
        return res.status(400).json({ success: false, error: "Mensagem vazia." });
      }

      const affId = String(payload.affiliateId);
      const store = await loadAffiliatesStore(true);
      const aff = store.affiliates.find((a) => String(a.id) === affId);
      if (!aff) {
        return res.status(404).json({ success: false, error: "Afiliado não encontrado." });
      }

      let translatedForMaster = content;
      if (!clientLocale.toLowerCase().startsWith("pt")) {
        try {
          const tr = await Promise.race([
            translateText({ text: content, sourceLang: clientLocale, targetLang: "pt-PT", context: "general" }),
            new Promise<string>((resolve) => setTimeout(() => resolve(content), 4500))
          ]);
          if (tr && typeof tr === "string" && tr.trim()) {
            translatedForMaster = tr.trim();
          }
        } catch {}
      }

      const msg: AffiliateChatMessageRecord = {
        id: `affmsg_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
        companyId: `affiliate_${aff.id}`,
        affiliateId: aff.id,
        senderRole: "user",
        content,
        translatedContent: translatedForMaster,
        timestamp: new Date().toISOString(),
        read: false
      };

      const allMsgs = await loadAffiliateChatMessages(true);
      allMsgs.push(msg);
      await saveAffiliateChatMessages(allMsgs, msg);

      const displayName = aff.type === "store" ? (aff.storeName || aff.name) : aff.name;
      if (dispatchPushBroadcastRef) {
        try {
          await dispatchPushBroadcastRef(
            `💬 Mensagem do Afiliado: ${displayName}`,
            translatedForMaster,
            "master",
            {
              type: "affiliate_chat",
              companyId: `affiliate_${aff.id}`,
              affiliateId: aff.id,
              email: aff.email,
              url: "/?view=master",
              sourceLang: "pt",
              tag: `aff-chat-${aff.id}`
            }
          );
        } catch {}
      }

      return res.json({ success: true, message: msg });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/affiliates/chat/read", async (req, res) => {
    try {
      const token = extractBearerToken(req);
      const payload = token ? verifyAuthToken(token) : null;
      if (!payload || payload.role !== "affiliate" || !payload.affiliateId) {
        return res.status(401).json({ success: false, error: "Autenticação necessária." });
      }
      const affId = String(payload.affiliateId);
      const allMsgs = await loadAffiliateChatMessages(true);
      let changed = false;
      const updated = allMsgs.map((m) => {
        if ((m.affiliateId === affId || m.companyId === `affiliate_${affId}`) && m.senderRole === "master" && !m.read) {
          changed = true;
          return { ...m, read: true };
        }
        return m;
      });
      if (changed) {
        await saveAffiliateChatMessages(updated);
        if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
          try {
            await supabase.from("messages").update({ read: true }).eq("companyId", `affiliate_${affId}`).eq("senderRole", "master");
          } catch {}
        }
      }
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get("/api/master/affiliates/chats", requireMasterAuth, async (req, res) => {
    try {
      const allMsgs = await loadAffiliateChatMessages(true);
      return res.json({ success: true, messages: allMsgs });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/master/affiliates/:id/chat", requireMasterAuth, async (req, res) => {
    try {
      const affId = String(req.params.id || "").trim();
      const content = String(req.body?.content || "").trim().slice(0, 4000);
      const masterLocale = String(req.body?.locale || "pt-PT").trim();
      if (!affId || !content) {
        return res.status(400).json({ success: false, error: "ID e mensagem são obrigatórios." });
      }

      const store = await loadAffiliatesStore(true);
      const aff = store.affiliates.find((a) => String(a.id) === affId);
      if (!aff) {
        return res.status(404).json({ success: false, error: "Afiliado não encontrado." });
      }

      const targetLocale = aff.locale || "pt-PT";
      let translatedForAffiliate = content;
      const srcShort = masterLocale.toLowerCase().startsWith("pt") ? "pt" : "auto";
      const tgtShort = normalizeLangCode(targetLocale);
      if (tgtShort !== (masterLocale.toLowerCase().startsWith("pt") ? "pt" : masterLocale.toLowerCase().split("-")[0])) {
        try {
          const tr = await Promise.race([
            translateText({ text: content, sourceLang: srcShort, targetLang: targetLocale, context: "general" }),
            new Promise<string>((resolve) => setTimeout(() => resolve(content), 4500))
          ]);
          if (tr && typeof tr === "string" && tr.trim()) {
            translatedForAffiliate = tr.trim();
          }
        } catch {}
      }

      const msg: AffiliateChatMessageRecord = {
        id: `affmsg_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
        companyId: `affiliate_${aff.id}`,
        affiliateId: aff.id,
        senderRole: "master",
        content,
        translatedContent: translatedForAffiliate,
        timestamp: new Date().toISOString(),
        read: false
      };

      const allMsgs = await loadAffiliateChatMessages(true);
      allMsgs.push(msg);
      await saveAffiliateChatMessages(allMsgs, msg);

      const affTargetId = `affiliate_${aff.id}`;
      if (dispatchPushBroadcastRef) {
        try {
          await dispatchPushBroadcastRef(
            "💬 Nova Mensagem de Suporte Átrios",
            content,
            affTargetId,
            {
              companyId: affTargetId,
              affiliateId: aff.id,
              email: aff.email,
              phone: aff.phone || "",
              type: "affiliate_chat_reply",
              sourceLang: srcShort,
              url: "/?view=affiliate",
              tag: `aff-chat-reply-${aff.id}`
            }
          );
        } catch {}
      }

      return res.json({ success: true, message: msg });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post("/api/master/affiliates/:id/chat/read", requireMasterAuth, async (req, res) => {
    try {
      const affId = String(req.params.id || "").trim();
      const allMsgs = await loadAffiliateChatMessages(true);
      let changed = false;
      const updated = allMsgs.map((m) => {
        if ((m.affiliateId === affId || m.companyId === `affiliate_${affId}`) && m.senderRole === "user" && !m.read) {
          changed = true;
          return { ...m, read: true };
        }
        return m;
      });
      if (changed) {
        await saveAffiliateChatMessages(updated);
        if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
          try {
            await supabase.from("messages").update({ read: true }).eq("companyId", `affiliate_${affId}`).eq("senderRole", "user");
          } catch {}
        }
      }
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  app.delete("/api/master/affiliates/:id/chat", requireMasterAuth, async (req, res) => {
    try {
      const affId = String(req.params.id || "").trim();
      const allMsgs = await loadAffiliateChatMessages(true);
      const remaining = allMsgs.filter(
        (m) => m.affiliateId !== affId && m.companyId !== `affiliate_${affId}`
      );
      await saveAffiliateChatMessages(remaining);
      if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          await supabase.from("messages").delete().eq("companyId", `affiliate_${affId}`);
        } catch {}
      }
      return res.json({ success: true });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // Catch-all for API routes that don't exist
  app.all("/api/*any", (req, res) => {
    res.status(404).json({ error: `API route ${req.method} ${req.url} not found` });
  });

  // Garantir cabeçalhos no-store para o Service Worker, Manifest e versão OTA em desenvolvimento e produção
  app.use((req, res, next) => {
    const cleanPath = (req.path || '').toLowerCase();
    if (
      cleanPath === '/firebase-messaging-sw.js' ||
      cleanPath === '/manifest.json' ||
      cleanPath === '/manifest.webmanifest' ||
      cleanPath === '/app_version.json'
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  // Vite middleware for development
  const isProduction = process.env.NODE_ENV === "production";
  
  if (!isProduction) {
    console.log("Starting in DEVELOPMENT mode with Vite middleware");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode serving static files");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, {
      setHeaders: (res, filePath) => {
        if (
          filePath.endsWith('firebase-messaging-sw.js') ||
          filePath.endsWith('manifest.json') ||
          filePath.endsWith('manifest.webmanifest') ||
          filePath.endsWith('app_version.json')
        ) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      }
    }));
    app.get("*any", (req, res) => {
      // Don't serve index.html for missing API routes
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: "API endpoint not found" });
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

    app.listen(Number(PORT), "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("FATAL ERROR DURING SERVER STARTUP:", error);
    process.exit(1);
  }
}

startServer();
