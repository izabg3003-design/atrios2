import { useCallback, useEffect, useRef, useState } from 'react';
import { Locale, translations, Translation } from '../translations';
import { clientHubTranslations } from '../components/clientHubTranslations';
import { transliterateRemainingLatin } from './pdfUnicodeHelper';

const STORAGE_KEY = 'atrios_ui_list_trans_v1';
const MAX_CACHE_ENTRIES = 600;

const memoryCache = new Map<string, string>();
const inFlightKeys = new Set<string>();
let storageHydrated = false;

function hydrateStorageCache(): void {
  if (storageHydrated || typeof window === 'undefined') return;
  storageHydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.trim()) {
          memoryCache.set(k, v);
        }
      }
    }
  } catch {
    // Ignore malformed localStorage cache
  }
}

function persistStorageCache(): void {
  if (typeof window === 'undefined') return;
  try {
    const entries = Array.from(memoryCache.entries());
    const trimmed = entries.length > MAX_CACHE_ENTRIES
      ? entries.slice(entries.length - MAX_CACHE_ENTRIES)
      : entries;
    const obj: Record<string, string> = {};
    for (const [k, v] of trimmed) {
      obj[k] = v;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore storage quota errors
  }
}

function getCacheKey(locale: Locale, text: string): string {
  const short = (locale || 'pt-PT').split('-')[0].toLowerCase();
  return `${short}::${text}`;
}

export function needsListTranslation(text: string | undefined | null, targetLocale: Locale): boolean {
  if (!text) return false;
  const trimmed = String(text).trim();
  if (!trimmed) return false;
  // Pure numbers, dates, IDs or symbols do not need translation
  if (/^[\d\s.,:/#+\-()]+$/.test(trimmed)) return false;

  const short = (targetLocale || 'pt-PT').split('-')[0].toLowerCase();
  if (short !== 'pt') {
    return true;
  }
  // If user is in Portuguese, translate non-Latin scripts back to Portuguese
  return /[\u0400-\u04FF\u0900-\u097F\u0980-\u09FF\u0600-\u06FF\u4E00-\u9FFF]/.test(trimmed);
}

async function fetchSingleTranslation(text: string, targetLocale: Locale): Promise<{ value: string; shouldPersist: boolean }> {
  const targetLang = (targetLocale || 'pt-PT').split('-')[0].toLowerCase();
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        sourceLang: 'auto',
        targetLang,
        context: 'pdf_document'
      })
    });
    if (res.ok) {
      const data = await res.json();
      const rawOut = typeof data?.translatedText === 'string' && data.translatedText.trim()
        ? data.translatedText.trim()
        : text;
      const normalized = transliterateRemainingLatin(rawOut, targetLocale);
      return {
        value: normalized,
        shouldPersist: data?.engine !== 'fallback'
      };
    }
  } catch {
    // Fallback to local phonetic transliteration for non-Latin scripts
  }
  return {
    value: transliterateRemainingLatin(text, targetLocale),
    shouldPersist: false
  };
}

export function useTranslatedTexts(
  texts: Array<string | undefined | null>,
  targetLocale: Locale,
  enabled: boolean = true
): (raw?: string | null) => string {
  hydrateStorageCache();
  const [version, setVersion] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const missing: string[] = [];
  if (enabled) {
    const seen = new Set<string>();
    for (const raw of texts) {
      if (!raw) continue;
      const trimmed = String(raw).trim();
      if (!trimmed || seen.has(trimmed)) continue;
      seen.add(trimmed);
      if (!needsListTranslation(trimmed, targetLocale)) continue;
      const key = getCacheKey(targetLocale, trimmed);
      if (!memoryCache.has(key) && !inFlightKeys.has(key)) {
        missing.push(trimmed);
      }
    }
  }

  const missingSignature = missing.join('\u0001');

  useEffect(() => {
    if (!enabled || missing.length === 0) return;

    let cancelled = false;
    const queue = [...missing];
    queue.forEach((item) => inFlightKeys.add(getCacheKey(targetLocale, item)));

    const runBatch = async () => {
      const concurrency = 5;
      let resolvedSinceFlush = 0;

      const worker = async () => {
        while (queue.length > 0 && !cancelled) {
          const item = queue.shift();
          if (!item) break;
          const key = getCacheKey(targetLocale, item);
          try {
            const { value, shouldPersist } = await fetchSingleTranslation(item, targetLocale);
            memoryCache.set(key, value);
            if (shouldPersist) {
              persistStorageCache();
            }
          } finally {
            inFlightKeys.delete(key);
            resolvedSinceFlush += 1;
            if (!cancelled && mountedRef.current && (resolvedSinceFlush >= 3 || queue.length === 0)) {
              resolvedSinceFlush = 0;
              setVersion((v) => v + 1);
            }
          }
        }
      };

      const workers = Array.from({ length: Math.min(concurrency, queue.length) }, () => worker());
      await Promise.all(workers);

      if (!cancelled && mountedRef.current) {
        setVersion((v) => v + 1);
      }
    };

    runBatch();

    return () => {
      cancelled = true;
      for (const item of queue) {
        inFlightKeys.delete(getCacheKey(targetLocale, item));
      }
    };
  }, [targetLocale, enabled, missingSignature]);

  return useCallback((raw?: string | null): string => {
    if (!raw) return raw || '';
    const trimmed = String(raw).trim();
    if (!trimmed) return raw;
    if (!needsListTranslation(trimmed, targetLocale)) return raw;

    const key = getCacheKey(targetLocale, trimmed);
    const cached = memoryCache.get(key);
    if (cached) return cached;

    return transliterateRemainingLatin(trimmed, targetLocale);
  }, [targetLocale, version]);
}

export interface BudgetListExtraStrings {
  totalExclVat: string;
  inclVat: (pct: number, formattedTotal: string) => string;
  noVat: string;
  suppliesTooltip: string;
}

export function getBudgetListExtraStrings(locale: Locale): BudgetListExtraStrings {
  const short = (locale || 'pt-PT').split('-')[0].toLowerCase();
  switch (short) {
    case 'pt':
      return {
        totalExclVat: 'Total (s/ IVA)',
        inclVat: (pct, formattedTotal) => `c/ IVA (${pct}%): ${formattedTotal}`,
        noVat: '(Isento de IVA)',
        suppliesTooltip: 'Lista de Compras & Suprimentos da Obra'
      };
    case 'en':
      return {
        totalExclVat: 'Total (excl. VAT)',
        inclVat: (pct, formattedTotal) => `incl. VAT (${pct}%): ${formattedTotal}`,
        noVat: '(No VAT)',
        suppliesTooltip: 'Site Shopping & Supplies List'
      };
    case 'es':
      return {
        totalExclVat: 'Total (sin IVA)',
        inclVat: (pct, formattedTotal) => `con IVA (${pct}%): ${formattedTotal}`,
        noVat: '(Sin IVA)',
        suppliesTooltip: 'Lista de Compras y Suministros de Obra'
      };
    case 'fr':
      return {
        totalExclVat: 'Total (HT)',
        inclVat: (pct, formattedTotal) => `TTC (${pct}%): ${formattedTotal}`,
        noVat: '(Exonéré de TVA)',
        suppliesTooltip: 'Liste des Achats et Fournitures du Chantier'
      };
    case 'it':
      return {
        totalExclVat: 'Totale (IVA escl.)',
        inclVat: (pct, formattedTotal) => `IVA incl. (${pct}%): ${formattedTotal}`,
        noVat: '(Esente IVA)',
        suppliesTooltip: 'Lista Acquisti e Forniture di Cantiere'
      };
    case 'ru':
      return {
        totalExclVat: 'Итого (без НДС)',
        inclVat: (pct, formattedTotal) => `с НДС (${pct}%): ${formattedTotal}`,
        noVat: '(Без НДС)',
        suppliesTooltip: 'Список закупок и материалов объекта'
      };
    case 'hi':
      return {
        totalExclVat: 'कुल (बिना कर)',
        inclVat: (pct, formattedTotal) => `कर सहित (${pct}%): ${formattedTotal}`,
        noVat: '(कर मुक्त)',
        suppliesTooltip: 'साइट खरीद और आपूर्ति सूची'
      };
    case 'bn':
      return {
        totalExclVat: 'মোট (ভ্যাট ছাড়া)',
        inclVat: (pct, formattedTotal) => `ভ্যাট সহ (${pct}%): ${formattedTotal}`,
        noVat: '(ভ্যাট মুক্ত)',
        suppliesTooltip: 'সাইট ক্রয় ও সরবরাহ তালিকা'
      };
    case 'de':
      return {
        totalExclVat: 'Gesamt (zzgl. MwSt.)',
        inclVat: (pct, formattedTotal) => `inkl. MwSt. (${pct}%): ${formattedTotal}`,
        noVat: '(ohne MwSt.)',
        suppliesTooltip: 'Einkaufs- & Materialliste der Baustelle'
      };
    case 'nl':
      return {
        totalExclVat: 'Totaal (excl. btw)',
        inclVat: (pct, formattedTotal) => `incl. btw (${pct}%): ${formattedTotal}`,
        noVat: '(Zonder btw)',
        suppliesTooltip: 'Inkoop- & Materiaallijst van het Project'
      };
    default:
      return {
        totalExclVat: 'Total (excl. VAT)',
        inclVat: (pct, formattedTotal) => `incl. VAT (${pct}%): ${formattedTotal}`,
        noVat: '(No VAT)',
        suppliesTooltip: 'Site Shopping & Supplies List'
      };
  }
}

const HUB_CATEGORY_ALIAS_MAP: Record<string, keyof typeof clientHubTranslations['pt-PT']['categoryLabels']> = {
  doors_windows: 'doors_windows',
  painting: 'painting',
  electrical: 'electrical',
  eletricidade: 'electrical',
  plumbing: 'plumbing',
  canalizacao: 'plumbing',
  'canalização': 'plumbing',
  plasterboard: 'plasterboard',
  renovation: 'renovation',
  remodelacao: 'renovation',
  'remodelação': 'renovation',
  construction: 'construction',
  construcao_raiz: 'construction',
  'construção do zero': 'construction',
  roofing: 'roofing',
  telhados: 'roofing',
  flooring: 'flooring',
  carpentry: 'carpentry',
  carpintaria: 'carpentry',
  jardim: 'jardim',
  other: 'other',
  outro: 'other',
  'outro serviço': 'other'
};

const CORE_SERVICE_ALIAS_MAP: Record<string, keyof Translation> = {
  pedreiro: 'service_pedreiro',
  mason: 'service_pedreiro',
  canalizador: 'service_canalizador',
  plumber: 'service_canalizador',
  eletricista: 'service_eletricista',
  electrician: 'service_eletricista',
  pladur: 'service_pladur',
  drywall: 'service_pladur',
  capoto: 'service_capoto',
  isolamento: 'service_capoto',
  insulation: 'service_capoto',
  pintura: 'service_pintura',
  pintor: 'service_pintura',
  carpinteiro: 'service_carpinteiro',
  carpenter: 'service_carpinteiro',
  estuque: 'service_estuque',
  stucco: 'service_estuque'
};

export function getKnownServiceCategoryLabel(id: string | undefined | null, locale: Locale): string | null {
  if (!id) return null;
  const norm = String(id).trim().toLowerCase();
  if (!norm) return null;

  const t = translations[locale] || translations['pt-PT'];
  const directKey = `service_${norm}` as keyof Translation;
  if (typeof t[directKey] === 'string' && t[directKey]) {
    return String(t[directKey]);
  }

  const coreKey = CORE_SERVICE_ALIAS_MAP[norm];
  if (coreKey && typeof t[coreKey] === 'string' && t[coreKey]) {
    return String(t[coreKey]);
  }

  const hubKey = HUB_CATEGORY_ALIAS_MAP[norm];
  if (hubKey) {
    const cht = clientHubTranslations[locale] || clientHubTranslations['pt-PT'];
    const hubLabel = cht?.categoryLabels?.[hubKey];
    if (hubLabel) return hubLabel;
  }

  return null;
}

export interface BudgetFormExtraStrings {
  shoppingListTab: string;
  exclVatShort: string;
  orderValueExclVat: string;
  totalInclVat: string;
  newCategoryNameLabel: string;
  newCategoryPlaceholder: string;
  addBtn: string;
  totalSupplies: string;
  toBuy: string;
  alreadyBought: string;
  estMaterialCost: string;
  quickAddTitle: string;
  sendWhatsapp: string;
  emptyMaterialsMsg: string;
  addMaterialBtn: string;
  statusLabel: string;
  materialLabel: string;
  qtyLabel: string;
  unitLabel: string;
  estPriceLabel: string;
  notesVendorLabel: string;
  boughtLabel: string;
  pendingLabel: string;
  notesPlaceholder: string;
  materialPlaceholder: string;
}

export function getBudgetFormExtraStrings(locale: Locale): BudgetFormExtraStrings {
  const short = (locale || 'pt-PT').split('-')[0].toLowerCase();
  switch (short) {
    case 'pt':
      return {
        shoppingListTab: 'Lista de Compras',
        exclVatShort: 's/ IVA',
        orderValueExclVat: 'Valor do Pedido (s/ IVA)',
        totalInclVat: 'Total c/ IVA',
        newCategoryNameLabel: 'Nome da nova categoria de serviço',
        newCategoryPlaceholder: 'Ex: Jardinagem, Serralharia, etc.',
        addBtn: 'Adicionar',
        totalSupplies: 'Total de Suprimentos',
        toBuy: 'A Comprar',
        alreadyBought: 'Já Comprados',
        estMaterialCost: 'Custo Est. Materiais',
        quickAddTitle: 'Adicionar Rápido à Lista:',
        sendWhatsapp: 'Enviar no WhatsApp',
        emptyMaterialsMsg: 'Nenhum material adicionado. Use os botões acima ou clique em "Adicionar Material".',
        addMaterialBtn: 'Adicionar Material à Lista de Compras',
        statusLabel: 'Status',
        materialLabel: 'Material / Suprimento',
        qtyLabel: 'Qtd',
        unitLabel: 'Unidade',
        estPriceLabel: 'Preço Est. Unit.',
        notesVendorLabel: 'Obs. / Fornecedor',
        boughtLabel: 'Comprado',
        pendingLabel: 'Pendente',
        notesPlaceholder: 'Opcional: Loja, detalhes...',
        materialPlaceholder: 'Ex: Cimento, Areia, Brita...'
      };
    case 'en':
      return {
        shoppingListTab: 'Shopping List',
        exclVatShort: 'excl. VAT',
        orderValueExclVat: 'Order Value (excl. VAT)',
        totalInclVat: 'Total (incl. VAT)',
        newCategoryNameLabel: 'New service category name',
        newCategoryPlaceholder: 'E.g. Landscaping, Metalwork, etc.',
        addBtn: 'Add',
        totalSupplies: 'Total Supplies',
        toBuy: 'To Buy',
        alreadyBought: 'Already Bought',
        estMaterialCost: 'Est. Material Cost',
        quickAddTitle: 'Quick Add to List:',
        sendWhatsapp: 'Send on WhatsApp',
        emptyMaterialsMsg: 'No materials added yet. Use the quick buttons above or click "Add Material".',
        addMaterialBtn: 'Add Material to Shopping List',
        statusLabel: 'Status',
        materialLabel: 'Material / Supply',
        qtyLabel: 'Qty',
        unitLabel: 'Unit',
        estPriceLabel: 'Est. Unit Price',
        notesVendorLabel: 'Notes / Supplier',
        boughtLabel: 'Bought',
        pendingLabel: 'Pending',
        notesPlaceholder: 'Optional: Store, details...',
        materialPlaceholder: 'E.g. Cement, Sand, Gravel...'
      };
    case 'es':
      return {
        shoppingListTab: 'Lista de Compras',
        exclVatShort: 'sin IVA',
        orderValueExclVat: 'Valor del Pedido (sin IVA)',
        totalInclVat: 'Total con IVA',
        newCategoryNameLabel: 'Nombre de la nueva categoría de servicio',
        newCategoryPlaceholder: 'Ej: Jardinería, Cerrajería, etc.',
        addBtn: 'Añadir',
        totalSupplies: 'Total de Suministros',
        toBuy: 'Por Comprar',
        alreadyBought: 'Ya Comprados',
        estMaterialCost: 'Costo Est. Materiales',
        quickAddTitle: 'Añadir Rápido a la Lista:',
        sendWhatsapp: 'Enviar por WhatsApp',
        emptyMaterialsMsg: 'No hay materiales añadidos. Usa los botones de arriba o haz clic en "Añadir Material".',
        addMaterialBtn: 'Añadir Material a la Lista de Compras',
        statusLabel: 'Estado',
        materialLabel: 'Material / Suministro',
        qtyLabel: 'Cant.',
        unitLabel: 'Unidad',
        estPriceLabel: 'Precio Est. Unit.',
        notesVendorLabel: 'Obs. / Proveedor',
        boughtLabel: 'Comprado',
        pendingLabel: 'Pendiente',
        notesPlaceholder: 'Opcional: Tienda, detalles...',
        materialPlaceholder: 'Ej: Cemento, Arena, Grava...'
      };
    case 'fr':
      return {
        shoppingListTab: "Liste d'Achats",
        exclVatShort: 'HT',
        orderValueExclVat: 'Montant du Devis (HT)',
        totalInclVat: 'Total TTC',
        newCategoryNameLabel: 'Nom de la nouvelle catégorie de service',
        newCategoryPlaceholder: 'Ex : Jardinage, Ferronnerie, etc.',
        addBtn: 'Ajouter',
        totalSupplies: 'Total Fournitures',
        toBuy: 'À Acheter',
        alreadyBought: 'Déjà Achetés',
        estMaterialCost: 'Coût Est. Matériaux',
        quickAddTitle: 'Ajout Rapide à la Liste :',
        sendWhatsapp: 'Envoyer sur WhatsApp',
        emptyMaterialsMsg: 'Aucun matériau ajouté. Utilisez les boutons ci-dessus ou cliquez sur "Ajouter Matériau".',
        addMaterialBtn: "Ajouter un Matériau à la Liste d'Achats",
        statusLabel: 'Statut',
        materialLabel: 'Matériau / Fourniture',
        qtyLabel: 'Qté',
        unitLabel: 'Unité',
        estPriceLabel: 'Prix Est. Unit.',
        notesVendorLabel: 'Notes / Fournisseur',
        boughtLabel: 'Acheté',
        pendingLabel: 'En attente',
        notesPlaceholder: 'Optionnel : Magasin, détails...',
        materialPlaceholder: 'Ex : Ciment, Sable, Gravier...'
      };
    case 'it':
      return {
        shoppingListTab: 'Lista Acquisti',
        exclVatShort: 'IVA escl.',
        orderValueExclVat: 'Valore Preventivo (IVA escl.)',
        totalInclVat: 'Totale IVA incl.',
        newCategoryNameLabel: 'Nome della nuova categoria di servizio',
        newCategoryPlaceholder: 'Es: Giardinaggio, Carpenteria metallica, ecc.',
        addBtn: 'Aggiungi',
        totalSupplies: 'Totale Forniture',
        toBuy: 'Da Acquistare',
        alreadyBought: 'Già Acquistati',
        estMaterialCost: 'Costo Stim. Materiali',
        quickAddTitle: 'Aggiunta Rapida alla Lista:',
        sendWhatsapp: 'Invia su WhatsApp',
        emptyMaterialsMsg: 'Nessun materiale aggiunto. Usa i pulsanti sopra o clicca su "Aggiungi Materiale".',
        addMaterialBtn: 'Aggiungi Materiale alla Lista Acquisti',
        statusLabel: 'Stato',
        materialLabel: 'Materiale / Fornitura',
        qtyLabel: 'Qtà',
        unitLabel: 'Unità',
        estPriceLabel: 'Prezzo Stim. Unit.',
        notesVendorLabel: 'Note / Fornitore',
        boughtLabel: 'Acquistato',
        pendingLabel: 'In attesa',
        notesPlaceholder: 'Opzionale: Negozio, dettagli...',
        materialPlaceholder: 'Es: Cemento, Sabbia, Ghiaia...'
      };
    case 'ru':
      return {
        shoppingListTab: 'Список закупок',
        exclVatShort: 'без НДС',
        orderValueExclVat: 'Сумма заказа (без НДС)',
        totalInclVat: 'Итого с НДС',
        newCategoryNameLabel: 'Название новой категории услуг',
        newCategoryPlaceholder: 'Напр.: Ландшафт, металлоконструкции и т.д.',
        addBtn: 'Добавить',
        totalSupplies: 'Всего материалов',
        toBuy: 'К покупке',
        alreadyBought: 'Уже куплено',
        estMaterialCost: 'Оцен. стоимость',
        quickAddTitle: 'Быстрое добавление в список:',
        sendWhatsapp: 'Отправить в WhatsApp',
        emptyMaterialsMsg: 'Материалы не добавлены. Используйте кнопки выше или нажмите «Добавить материал».',
        addMaterialBtn: 'Добавить материал в список закупок',
        statusLabel: 'Статус',
        materialLabel: 'Материал / Товар',
        qtyLabel: 'Кол-во',
        unitLabel: 'Ед.',
        estPriceLabel: 'Ориент. цена',
        notesVendorLabel: 'Прим. / Поставщик',
        boughtLabel: 'Куплено',
        pendingLabel: 'Ожидает',
        notesPlaceholder: 'Необязательно: магазин, детали...',
        materialPlaceholder: 'Напр.: цемент, песок, щебень...'
      };
    case 'hi':
      return {
        shoppingListTab: 'खरीद सूची',
        exclVatShort: 'बिना कर',
        orderValueExclVat: 'ऑर्डर मूल्य (बिना कर)',
        totalInclVat: 'कुल (कर सहित)',
        newCategoryNameLabel: 'नई सेवा श्रेणी का नाम',
        newCategoryPlaceholder: 'उदा.: बागवानी, वेल्डिंग, आदि।',
        addBtn: 'जोड़ें',
        totalSupplies: 'कुल सामग्री',
        toBuy: 'खरीदना बाकी',
        alreadyBought: 'खरीदा गया',
        estMaterialCost: 'अनुमानित सामग्री लागत',
        quickAddTitle: 'सूची में त्वरित जोड़ें:',
        sendWhatsapp: 'WhatsApp पर भेजें',
        emptyMaterialsMsg: 'अभी तक कोई सामग्री नहीं जोड़ी गई। ऊपर दिए गए बटन या "सामग्री जोड़ें" का उपयोग करें।',
        addMaterialBtn: 'खरीद सूची में सामग्री जोड़ें',
        statusLabel: 'स्थिति',
        materialLabel: 'सामग्री / आपूर्ति',
        qtyLabel: 'मात्रा',
        unitLabel: 'इकाई',
        estPriceLabel: 'अनुमानित दर',
        notesVendorLabel: 'टिप्पणी / विक्रेता',
        boughtLabel: 'खरीदा गया',
        pendingLabel: 'लंबित',
        notesPlaceholder: 'वैकल्पिक: दुकान, विवरण...',
        materialPlaceholder: 'उदा.: सीमेंट, रेत, बजरी...'
      };
    case 'bn':
      return {
        shoppingListTab: 'কেনাকাটার তালিকা',
        exclVatShort: 'ভ্যাট ছাড়া',
        orderValueExclVat: 'অর্ডার মূল্য (ভ্যাট ছাড়া)',
        totalInclVat: 'মোট (ভ্যাট সহ)',
        newCategoryNameLabel: 'নতুন সেবা বিভাগের নাম',
        newCategoryPlaceholder: 'যেমন: বাগান, ধাতব কাজ ইত্যাদি',
        addBtn: 'যোগ করুন',
        totalSupplies: 'মোট উপকরণ',
        toBuy: 'কিনতে হবে',
        alreadyBought: 'ইতিমধ্যে কেনা',
        estMaterialCost: 'আনুমানিক উপকরণ খরচ',
        quickAddTitle: 'তালিকায় দ্রুত যোগ করুন:',
        sendWhatsapp: 'WhatsApp-এ পাঠান',
        emptyMaterialsMsg: 'এখনও কোনো উপকরণ যোগ করা হয়নি। উপরের বোতাম বা "উপকরণ যোগ করুন"-এ ক্লিক করুন।',
        addMaterialBtn: 'কেনাকাটার তালিকায় উপকরণ যোগ করুন',
        statusLabel: 'অবস্থা',
        materialLabel: 'উপকরণ / সরঞ্জাম',
        qtyLabel: 'পরিমাণ',
        unitLabel: 'একক',
        estPriceLabel: 'আনুমানিক মূল্য',
        notesVendorLabel: 'নোট / সরবরাহকারী',
        boughtLabel: 'কেনা হয়েছে',
        pendingLabel: 'বাকি আছে',
        notesPlaceholder: 'ঐচ্ছিক: দোকান, বিবরণ...',
        materialPlaceholder: 'যেমন: সিমেন্ট, বালি, পাথর...'
      };
    case 'de':
      return {
        shoppingListTab: 'Einkaufsliste',
        exclVatShort: 'zzgl. MwSt.',
        orderValueExclVat: 'Auftragswert (zzgl. MwSt.)',
        totalInclVat: 'Gesamt (inkl. MwSt.)',
        newCategoryNameLabel: 'Name der neuen Leistungskategorie',
        newCategoryPlaceholder: 'Z. B. Gartenbau, Metallbau usw.',
        addBtn: 'Hinzufügen',
        totalSupplies: 'Materialien gesamt',
        toBuy: 'Zu kaufen',
        alreadyBought: 'Bereits gekauft',
        estMaterialCost: 'Gesch. Materialkosten',
        quickAddTitle: 'Schnell zur Liste hinzufügen:',
        sendWhatsapp: 'Per WhatsApp senden',
        emptyMaterialsMsg: 'Noch keine Materialien hinzugefügt. Nutzen Sie die Schnellauswahl oben oder klicken Sie auf "Material hinzufügen".',
        addMaterialBtn: 'Material zur Einkaufsliste hinzufügen',
        statusLabel: 'Status',
        materialLabel: 'Material / Bedarf',
        qtyLabel: 'Menge',
        unitLabel: 'Einheit',
        estPriceLabel: 'Gesch. Stk.-Preis',
        notesVendorLabel: 'Notizen / Lieferant',
        boughtLabel: 'Gekauft',
        pendingLabel: 'Ausstehend',
        notesPlaceholder: 'Optional: Händler, Details...',
        materialPlaceholder: 'Z. B. Zement, Sand, Kies...'
      };
    case 'nl':
      return {
        shoppingListTab: 'Inkooplijst',
        exclVatShort: 'excl. btw',
        orderValueExclVat: 'Opdrachtwaarde (excl. btw)',
        totalInclVat: 'Totaal (incl. btw)',
        newCategoryNameLabel: 'Naam van de nieuwe dienstcategorie',
        newCategoryPlaceholder: 'Bijv. Tuinaanleg, Metaalwerk enz.',
        addBtn: 'Toevoegen',
        totalSupplies: 'Totaal materialen',
        toBuy: 'Nog te kopen',
        alreadyBought: 'Al gekocht',
        estMaterialCost: 'Gesch. materiaalkosten',
        quickAddTitle: 'Snel toevoegen aan lijst:',
        sendWhatsapp: 'Verzenden via WhatsApp',
        emptyMaterialsMsg: 'Nog geen materialen toegevoegd. Gebruik de snelle knoppen hierboven of klik op "Materiaal toevoegen".',
        addMaterialBtn: 'Materiaal aan inkooplijst toevoegen',
        statusLabel: 'Status',
        materialLabel: 'Materiaal / Benodigdheid',
        qtyLabel: 'Aantal',
        unitLabel: 'Eenheid',
        estPriceLabel: 'Gesch. eenh.-prijs',
        notesVendorLabel: 'Notities / Leverancier',
        boughtLabel: 'Gekocht',
        pendingLabel: 'In afwachting',
        notesPlaceholder: 'Optioneel: Winkel, details...',
        materialPlaceholder: 'Bijv. Cement, Zand, Grind...'
      };
    default:
      return {
        shoppingListTab: 'Shopping List',
        exclVatShort: 'excl. VAT',
        orderValueExclVat: 'Order Value (excl. VAT)',
        totalInclVat: 'Total (incl. VAT)',
        newCategoryNameLabel: 'New service category name',
        newCategoryPlaceholder: 'E.g. Landscaping, Metalwork, etc.',
        addBtn: 'Add',
        totalSupplies: 'Total Supplies',
        toBuy: 'To Buy',
        alreadyBought: 'Already Bought',
        estMaterialCost: 'Est. Material Cost',
        quickAddTitle: 'Quick Add to List:',
        sendWhatsapp: 'Send on WhatsApp',
        emptyMaterialsMsg: 'No materials added yet. Use the quick buttons above or click "Add Material".',
        addMaterialBtn: 'Add Material to Shopping List',
        statusLabel: 'Status',
        materialLabel: 'Material / Supply',
        qtyLabel: 'Qty',
        unitLabel: 'Unit',
        estPriceLabel: 'Est. Unit Price',
        notesVendorLabel: 'Notes / Supplier',
        boughtLabel: 'Bought',
        pendingLabel: 'Pending',
        notesPlaceholder: 'Optional: Store, details...',
        materialPlaceholder: 'E.g. Cement, Sand, Gravel...'
      };
  }
}
