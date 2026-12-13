import { Locale } from '../translations';

export type SupplyLangShort = 'pt' | 'en' | 'es' | 'fr' | 'it' | 'ru' | 'hi' | 'bn' | 'de' | 'nl';

function getShortLang(locale: Locale | string): SupplyLangShort {
  const short = (locale || 'pt-PT').split('-')[0].toLowerCase();
  if (
    short === 'en' ||
    short === 'es' ||
    short === 'fr' ||
    short === 'it' ||
    short === 'ru' ||
    short === 'hi' ||
    short === 'bn' ||
    short === 'de' ||
    short === 'nl'
  ) {
    return short;
  }
  return 'pt';
}

export interface SupplyPreset {
  id: string;
  canonicalName: string;
  defaultQty: number;
  unit: string;
  showInBudgetForm: boolean;
  showInManager: boolean;
  names: Record<SupplyLangShort, string>;
}

export const COMMON_SUPPLY_PRESETS: SupplyPreset[] = [
  {
    id: 'cement_cp2',
    canonicalName: 'Cimento CP-II',
    defaultQty: 10,
    unit: 'sacos',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Cimento CP-II',
      en: 'Portland Cement CP-II',
      es: 'Cemento CP-II',
      fr: 'Ciment CP-II',
      it: 'Cemento CP-II',
      ru: 'Цемент CP-II',
      hi: 'सीमेंट CP-II',
      bn: 'সিমেন্ট CP-II',
      de: 'Portlandzement CP-II',
      nl: 'Portlandcement CP-II'
    }
  },
  {
    id: 'washed_sand',
    canonicalName: 'Areia Média Lavada',
    defaultQty: 2,
    unit: 'm³',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Areia Média Lavada',
      en: 'Medium Washed Sand',
      es: 'Arena Media Lavada',
      fr: 'Sable Moyen Lavé',
      it: 'Sabbia Media Lavata',
      ru: 'Мытый средний песок',
      hi: 'धुली हुई मध्यम रेत',
      bn: 'ধোয়া মাঝারি বালি',
      de: 'Gewaschener Mittelsand',
      nl: 'Gewassen middelgrof zand'
    }
  },
  {
    id: 'crushed_stone_1',
    canonicalName: 'Pedra Brita nº 1',
    defaultQty: 2,
    unit: 'm³',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Pedra Brita nº 1',
      en: 'Crushed Gravel #1',
      es: 'Grava Triturada nº 1',
      fr: 'Gravier Concassé n° 1',
      it: 'Ghiaia Spezzata nº 1',
      ru: 'Щебень фр. № 1',
      hi: 'गिट्टी (बजरी) नं. 1',
      bn: 'ভাঙা পাথর নং ১',
      de: 'Schotter / Splitt Nr. 1',
      nl: 'Gebroken grind nr. 1'
    }
  },
  {
    id: 'mortar_ac3',
    canonicalName: 'Argamassa AC-III',
    defaultQty: 5,
    unit: 'sacos',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Argamassa AC-III',
      en: 'Adhesive Mortar AC-III',
      es: 'Mortero Adhesivo AC-III',
      fr: 'Mortier-Colle AC-III',
      it: 'Malta Adesiva AC-III',
      ru: 'Клеевой раствор AC-III',
      hi: 'मोर्टार / गारा AC-III',
      bn: 'মর্টার অ্যাডহেসিভ AC-III',
      de: 'Flex-Fliesenkleber AC-III',
      nl: 'Tegellijmmortel AC-III'
    }
  },
  {
    id: 'ceramic_brick',
    canonicalName: 'Tijolo / Bloco Cerâmico',
    defaultQty: 500,
    unit: 'un',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Tijolo / Bloco Cerâmico',
      en: 'Ceramic Brick / Block',
      es: 'Ladrillo / Bloque Cerámico',
      fr: 'Brique / Bloc Céramique',
      it: 'Mattone / Blocco Ceramico',
      ru: 'Кирпич / Керамический блок',
      hi: 'ईंट / सिरेमिक ब्लॉक',
      bn: 'ইট / সিরামিক ব্লক',
      de: 'Ziegelstein / Hohlblockstein',
      nl: 'Keramische baksteen / bouwblok'
    }
  },
  {
    id: 'rebar_8mm',
    canonicalName: 'Aço / Ferro CA-50 8mm',
    defaultQty: 10,
    unit: 'barras',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Aço / Ferro CA-50 8mm',
      en: 'Steel Rebar CA-50 8mm',
      es: 'Varilla de Acero CA-50 8mm',
      fr: 'Acier / Fer à Béton CA-50 8mm',
      it: 'Ferro / Acciaio CA-50 8mm',
      ru: 'Арматура CA-50 8мм',
      hi: 'सरिया / स्टील रॉड CA-50 8mm',
      bn: 'রড / স্টিল CA-50 ৮মিমি',
      de: 'Bewehrungsstahl CA-50 8mm',
      nl: 'Wapeningsstaal CA-50 8mm'
    }
  },
  {
    id: 'matte_acrylic_paint',
    canonicalName: 'Tinta Acrílica Fosca',
    defaultQty: 2,
    unit: 'latas 18L',
    showInBudgetForm: true,
    showInManager: true,
    names: {
      pt: 'Tinta Acrílica Fosca',
      en: 'Matte Acrylic Paint',
      es: 'Pintura Acrílica Mate',
      fr: 'Peinture Acrylique Mate',
      it: 'Pittura Acrilica Opaca',
      ru: 'Матовая акриловая краска',
      hi: 'मैट ऐक्रेलिक पेंट',
      bn: 'ম্যাট অ্যাক্রিলিক পেইন্ট',
      de: 'Matte Acrylfarbe',
      nl: 'Matte acrylverf'
    }
  },
  {
    id: 'pvc_pipe_100',
    canonicalName: 'Tubo PVC 100mm',
    defaultQty: 4,
    unit: 'barras',
    showInBudgetForm: true,
    showInManager: false,
    names: {
      pt: 'Tubo PVC 100mm',
      en: 'PVC Pipe 100mm',
      es: 'Tubo PVC 100mm',
      fr: 'Tuyau PVC 100mm',
      it: 'Tubo PVC 100mm',
      ru: 'Труба ПВХ 100мм',
      hi: 'पीवीसी पाइप 100mm',
      bn: 'পিভিসি পাইপ ১০০মিমি',
      de: 'PVC-Rohr 100mm',
      nl: 'PVC-buis 100mm'
    }
  },
  {
    id: 'pvc_sewer_pipe_100',
    canonicalName: 'Tubo PVC Esgoto 100mm',
    defaultQty: 4,
    unit: 'barras 6m',
    showInBudgetForm: false,
    showInManager: true,
    names: {
      pt: 'Tubo PVC Esgoto 100mm',
      en: 'PVC Sewer Pipe 100mm',
      es: 'Tubo PVC Desagüe 100mm',
      fr: "Tuyau d'Évacuation PVC 100mm",
      it: 'Tubo Scarico PVC 100mm',
      ru: 'Канализационная труба ПВХ 100мм',
      hi: 'पीवीसी सीवर पाइप 100mm',
      bn: 'পিভিসি ড্রেন পাইপ ১০০মিমি',
      de: 'PVC-Abflussrohr 100mm',
      nl: 'PVC-rioolbuis 100mm'
    }
  },
  {
    id: 'ptfe_tape_18',
    canonicalName: 'Fita Veda-Rosca 18mm',
    defaultQty: 3,
    unit: 'un',
    showInBudgetForm: false,
    showInManager: true,
    names: {
      pt: 'Fita Veda-Rosca 18mm',
      en: 'PTFE Thread Seal Tape 18mm',
      es: 'Cinta de Teflón 18mm',
      fr: 'Ruban Téflon 18mm',
      it: 'Nastro Teflon 18mm',
      ru: 'Лента ФУМ 18мм',
      hi: 'टेफ्लॉन सील टेप 18mm',
      bn: 'টেফলন থ্রেড টেপ ১৮মিমি',
      de: 'PTFE-Dichtband 18mm',
      nl: 'PTFE-afdichtingstape 18mm'
    }
  },
  {
    id: 'steel_nail',
    canonicalName: 'Prego de Aço c/ Cabeça',
    defaultQty: 2,
    unit: 'kg',
    showInBudgetForm: false,
    showInManager: true,
    names: {
      pt: 'Prego de Aço c/ Cabeça',
      en: 'Steel Nails w/ Head',
      es: 'Clavos de Acero c/ Cabeza',
      fr: 'Clous en Acier à Tête',
      it: 'Chiodi in Acciaio c/ Testa',
      ru: 'Стальные гвозди со шляпкой',
      hi: 'सिर वाली स्टील की कीलें',
      bn: 'মাথাওয়ালা স্টিলের পেরেক',
      de: 'Stahlnägel mit Kopf',
      nl: 'Stalen spijkers met kop'
    }
  }
];

export function findSupplyPresetByName(rawName: string | undefined | null): SupplyPreset | undefined {
  if (!rawName) return undefined;
  const norm = String(rawName).trim().toLowerCase();
  if (!norm) return undefined;
  return COMMON_SUPPLY_PRESETS.find(
    (preset) =>
      preset.canonicalName.toLowerCase() === norm ||
      Object.values(preset.names).some((label) => label.toLowerCase() === norm)
  );
}

export function getLocalizedSupplyPresetName(rawName: string | undefined | null, locale: Locale): string | null {
  const preset = findSupplyPresetByName(rawName);
  if (!preset) return null;
  const lang = getShortLang(locale);
  return preset.names[lang] || preset.canonicalName;
}

export interface SupplyUnitDef {
  value: string;
  short: Record<SupplyLangShort, string>;
  long: Record<SupplyLangShort, string>;
}

export const SUPPLY_UNITS: SupplyUnitDef[] = [
  {
    value: 'sacos',
    short: { pt: 'sacos', en: 'bags', es: 'sacos', fr: 'sacs', it: 'sacchi', ru: 'мешков', hi: 'बैग', bn: 'বস্তা', de: 'Säcke', nl: 'zakken' },
    long: { pt: 'sacos', en: 'bags', es: 'sacos', fr: 'sacs', it: 'sacchi', ru: 'мешков', hi: 'बैग / बोरी', bn: 'বস্তা', de: 'Säcke', nl: 'zakken' }
  },
  {
    value: 'm³',
    short: { pt: 'm³', en: 'm³', es: 'm³', fr: 'm³', it: 'm³', ru: 'м³', hi: 'm³', bn: 'm³', de: 'm³', nl: 'm³' },
    long: {
      pt: 'm³ (metros cúbicos)',
      en: 'm³ (cubic meters)',
      es: 'm³ (metros cúbicos)',
      fr: 'm³ (mètres cubes)',
      it: 'm³ (metri cubi)',
      ru: 'м³ (куб. метры)',
      hi: 'm³ (घन मीटर)',
      bn: 'm³ (ঘন মিটার)',
      de: 'm³ (Kubikmeter)',
      nl: 'm³ (kubieke meter)'
    }
  },
  {
    value: 'kg',
    short: { pt: 'kg', en: 'kg', es: 'kg', fr: 'kg', it: 'kg', ru: 'кг', hi: 'किग्रा', bn: 'কেজি', de: 'kg', nl: 'kg' },
    long: { pt: 'kg', en: 'kg', es: 'kg', fr: 'kg', it: 'kg', ru: 'кг', hi: 'किग्रा (kg)', bn: 'কেজি (kg)', de: 'kg', nl: 'kg' }
  },
  {
    value: 'ton',
    short: { pt: 'ton', en: 'tons', es: 'ton', fr: 'tonnes', it: 'ton', ru: 'тонн', hi: 'टन', bn: 'টন', de: 't', nl: 'ton' },
    long: { pt: 'toneladas', en: 'tons', es: 'toneladas', fr: 'tonnes', it: 'tonnellate', ru: 'тонны', hi: 'टन', bn: 'টন', de: 'Tonnen', nl: 'ton' }
  },
  {
    value: 'un',
    short: { pt: 'un', en: 'pcs', es: 'ud', fr: 'u.', it: 'pz', ru: 'шт.', hi: 'नग', bn: 'টি', de: 'Stk.', nl: 'st.' },
    long: {
      pt: 'un (unidades)',
      en: 'pcs (units)',
      es: 'ud (unidades)',
      fr: 'u. (unités)',
      it: 'pz (unità)',
      ru: 'шт. (единицы)',
      hi: 'नग (इकाइयाँ)',
      bn: 'টি (একক)',
      de: 'Stk. (Einheiten)',
      nl: 'st. (stuks)'
    }
  },
  {
    value: 'barras',
    short: { pt: 'barras', en: 'bars', es: 'barras', fr: 'barres', it: 'barre', ru: 'шт. (прут.)', hi: 'रॉड/पाइप', bn: 'রড/পাইপ', de: 'Stangen', nl: 'staven' },
    long: { pt: 'barras', en: 'bars / lengths', es: 'barras', fr: 'barres', it: 'barre', ru: 'прутки / трубы', hi: 'रॉड / पाइप', bn: 'রড / পাইপ', de: 'Stangen / Längen', nl: 'staven / lengtes' }
  },
  {
    value: 'barras 6m',
    short: { pt: 'barras 6m', en: '6m pipes', es: 'barras 6m', fr: 'barres 6m', it: 'barre 6m', ru: 'трубы 6м', hi: '6m पाइप', bn: '৬মি পাইপ', de: '6m-Rohre', nl: '6m buizen' },
    long: { pt: 'barras 6m', en: '6m lengths', es: 'barras 6m', fr: 'barres 6m', it: 'barre 6m', ru: 'трубы 6м', hi: '6m पाइप', bn: '৬মি পাইপ', de: '6m-Stangen', nl: '6m lengtes' }
  },
  {
    value: 'latas 18L',
    short: { pt: 'latas 18L', en: '18L cans', es: 'latas 18L', fr: 'pots 18L', it: 'latte 18L', ru: 'банки 18л', hi: '18L डिब्बे', bn: '১৮লি টিন', de: '18L-Eimer', nl: '18L blikken' },
    long: { pt: 'latas 18L', en: '18L buckets/cans', es: 'latas 18L', fr: 'pots 18L', it: 'latte 18L', ru: 'банки 18л', hi: '18L बाल्टी/डिब्बे', bn: '১৮লি টিন/বালতি', de: '18L-Eimer / Gebinde', nl: '18L emmers / blikken' }
  },
  {
    value: 'galões 3.6L',
    short: { pt: 'galões 3.6L', en: '3.6L cans', es: 'galones 3.6L', fr: 'pots 3,6L', it: 'latte 3,6L', ru: 'банки 3.6л', hi: '3.6L डिब्बे', bn: '৩.৬লি টিন', de: '3,6L-Dosen', nl: '3,6L blikken' },
    long: { pt: 'galões 3.6L', en: '3.6L gallons', es: 'galones 3.6L', fr: 'pots 3,6L', it: 'latte 3,6L', ru: 'банки 3.6л', hi: '3.6L गैलन', bn: '৩.৬লি গ্যালন', de: '3,6L-Kanister', nl: '3,6L kannen' }
  },
  {
    value: 'metros',
    short: { pt: 'metros', en: 'meters', es: 'metros', fr: 'mètres', it: 'metri', ru: 'метров', hi: 'मीटर', bn: 'মিটার', de: 'Meter', nl: 'meter' },
    long: { pt: 'metros (m)', en: 'meters (m)', es: 'metros (m)', fr: 'mètres (m)', it: 'metri (m)', ru: 'метры (м)', hi: 'मीटर (m)', bn: 'মিটার (m)', de: 'Meter (m)', nl: 'meter (m)' }
  },
  {
    value: 'caixas',
    short: { pt: 'caixas', en: 'boxes', es: 'cajas', fr: 'boîtes', it: 'scatole', ru: 'коробок', hi: 'डिब्बे', bn: 'বক্স', de: 'Kartons', nl: 'dozen' },
    long: { pt: 'caixas', en: 'boxes', es: 'cajas', fr: 'boîtes', it: 'scatole', ru: 'коробки', hi: 'बॉक्स / डिब्बे', bn: 'বক্স', de: 'Kartons / Kisten', nl: 'dozen' }
  },
  {
    value: 'rolo',
    short: { pt: 'rolo', en: 'roll', es: 'rollo', fr: 'rouleau', it: 'rotolo', ru: 'рулон', hi: 'रोल', bn: 'রোল', de: 'Rolle', nl: 'rol' },
    long: { pt: 'rolo', en: 'roll', es: 'rollo', fr: 'rouleau', it: 'rotolo', ru: 'рулон', hi: 'रोल', bn: 'রোল', de: 'Rolle', nl: 'rol' }
  }
];

export function translateSupplyUnit(unit: string | undefined | null, locale: Locale, useLong: boolean = false): string {
  if (!unit) return '';
  const lang = getShortLang(locale);
  const norm = unit.trim().toLowerCase();
  const found = SUPPLY_UNITS.find((u) => u.value.toLowerCase() === norm || u.short.pt.toLowerCase() === norm);
  if (found) {
    return useLong ? found.long[lang] : found.short[lang];
  }
  return unit;
}

export interface SupplyUiStrings {
  modalTitle: string;
  siteBadge: string;
  shareWhatsappTooltip: string;
  copiedBtn: string;
  printTooltip: string;
  printBtn: string;
  totalItems: string;
  toBuy: string;
  alreadyBought: string;
  estCost: string;
  progressTitle: string;
  progressDone: (pct: number) => string;
  quickInsertTitle: string;
  addCustomMaterialBtn: string;
  editFormTitle: string;
  newFormTitle: string;
  cancelBtn: string;
  materialNameLabel: string;
  materialNamePlaceholder: string;
  quantityLabel: string;
  unitLabel: string;
  estUnitPriceLabel: (symbol: string) => string;
  estPricePlaceholder: string;
  notesVendorLabel: string;
  notesPlaceholder: string;
  saveChangesBtn: string;
  addToListBtn: string;
  listSectionTitle: (count: number) => string;
  emptyTitle: string;
  emptyDesc: string;
  markPendingTitle: string;
  markBoughtTitle: string;
  boughtBadge: string;
  estPricePrefix: string;
  notesPrefix: string;
  editTooltip: string;
  removeTooltip: string;
  footerPending: (pending: number, total: number) => string;
  footerAllBought: string;
  footerNone: string;
  closeBtn: string;
  materialShortLabel: string;
  quantityShortLabel: string;
  notesMobileLabel: string;
  notesMobilePlaceholder: string;
  waHeader: string;
  waClientLabel: string;
  waLocationLabel: string;
  waDateLabel: string;
  waToBuyHeader: (count: number) => string;
  waBoughtHeader: (count: number) => string;
  waTotalEstLabel: string;
  waUnnamed: string;
  waFooter: string;
  printTitle: string;
  printClientOrder: string;
  printRef: string;
  printLocation: string;
  printNotSpecified: string;
  printDate: string;
  printColStatus: string;
  printColMaterial: string;
  printColQty: string;
  printColEstCost: string;
  printColNotes: string;
  printTotalEstRow: string;
  printFooter: string;
}

export function getSupplyUiStrings(locale: Locale): SupplyUiStrings {
  const lang = getShortLang(locale);
  switch (lang) {
    case 'pt':
      return {
        modalTitle: 'Lista de Compras & Suprimentos',
        siteBadge: 'Obra',
        shareWhatsappTooltip: 'Compartilhar lista formatada no WhatsApp',
        copiedBtn: 'Copiado!',
        printTooltip: 'Imprimir lista de compras',
        printBtn: 'Imprimir',
        totalItems: 'Total de Itens',
        toBuy: 'A Comprar',
        alreadyBought: 'Já Comprados',
        estCost: 'Custo Estimado',
        progressTitle: 'Progresso das compras',
        progressDone: (pct) => `${pct}% concluído`,
        quickInsertTitle: 'Inserir Material Frequente (1 Clique):',
        addCustomMaterialBtn: 'Adicionar Material Personalizado à Lista',
        editFormTitle: 'Editar Material da Lista',
        newFormTitle: 'Novo Material / Suprimento',
        cancelBtn: 'Cancelar',
        materialNameLabel: 'Nome do Material / Suprimento *',
        materialNamePlaceholder: 'Ex: Cimento, Areia Média, Pedra Brita...',
        quantityLabel: 'Quantidade *',
        unitLabel: 'Unidade',
        estUnitPriceLabel: (symbol) => `Preço Unitário Estimado (${symbol})`,
        estPricePlaceholder: 'Opcional (Ex: 35.00)',
        notesVendorLabel: 'Observação / Fornecedor Sugerido',
        notesPlaceholder: 'Ex: Comprar na loja X, Tipo CP-II',
        saveChangesBtn: 'Salvar Alteração',
        addToListBtn: 'Adicionar à Lista',
        listSectionTitle: (count) => `Itens da Lista de Compras (${count})`,
        emptyTitle: 'Nenhum material adicionado ainda.',
        emptyDesc: 'Clique nos atalhos acima ou no botão de adicionar para listar areia, pedra, cimento, tijolos e outros suprimentos necessários.',
        markPendingTitle: 'Marcar como pendente',
        markBoughtTitle: 'Marcar como já comprado',
        boughtBadge: 'Comprado',
        estPricePrefix: 'Preço est.:',
        notesPrefix: 'Obs:',
        editTooltip: 'Editar material',
        removeTooltip: 'Remover material',
        footerPending: (pending, total) => `Faltam ${pending} de ${total} materiais para comprar.`,
        footerAllBought: 'Todos os materiais já foram comprados!',
        footerNone: 'Nenhum material listado.',
        closeBtn: 'Fechar',
        materialShortLabel: 'Material',
        quantityShortLabel: 'Quantidade',
        notesMobileLabel: 'Observações / Loja',
        notesMobilePlaceholder: 'Opcional...',
        waHeader: '📋 *LISTA DE COMPRAS / SUPRIMENTOS*',
        waClientLabel: 'Obra/Cliente',
        waLocationLabel: 'Local',
        waDateLabel: 'Data',
        waToBuyHeader: (count) => `⏳ *A COMPRAR (${count}):*`,
        waBoughtHeader: (count) => `✅ *JÁ COMPRADO (${count}):*`,
        waTotalEstLabel: 'Custo Total Estimado',
        waUnnamed: 'Sem nome',
        waFooter: '_Gerado via ÁTRIOS Obra & Gestão_',
        printTitle: 'Lista de Compras & Suprimentos da Obra',
        printClientOrder: 'Cliente / Pedido',
        printRef: 'Ref',
        printLocation: 'Local',
        printNotSpecified: 'Não especificado',
        printDate: 'Data',
        printColStatus: 'Status',
        printColMaterial: 'Material / Suprimento',
        printColQty: 'Quantidade',
        printColEstCost: 'Custo Estimado',
        printColNotes: 'Observações',
        printTotalEstRow: 'TOTAL ESTIMADO DE MATERIAIS:',
        printFooter: 'Gerado pelo ÁTRIOS - Gestor de Obras e Orçamentos'
      };
    case 'en':
      return {
        modalTitle: 'Shopping & Supplies List',
        siteBadge: 'Site',
        shareWhatsappTooltip: 'Share formatted list on WhatsApp',
        copiedBtn: 'Copied!',
        printTooltip: 'Print shopping list',
        printBtn: 'Print',
        totalItems: 'Total Items',
        toBuy: 'To Buy',
        alreadyBought: 'Already Bought',
        estCost: 'Estimated Cost',
        progressTitle: 'Shopping progress',
        progressDone: (pct) => `${pct}% completed`,
        quickInsertTitle: 'Quick Add Common Material (1 Click):',
        addCustomMaterialBtn: 'Add Custom Material to List',
        editFormTitle: 'Edit Material in List',
        newFormTitle: 'New Material / Supply',
        cancelBtn: 'Cancel',
        materialNameLabel: 'Material / Supply Name *',
        materialNamePlaceholder: 'E.g. Cement, Medium Sand, Gravel...',
        quantityLabel: 'Quantity *',
        unitLabel: 'Unit',
        estUnitPriceLabel: (symbol) => `Estimated Unit Price (${symbol})`,
        estPricePlaceholder: 'Optional (e.g. 35.00)',
        notesVendorLabel: 'Notes / Suggested Supplier',
        notesPlaceholder: 'E.g. Buy at Store X, Type CP-II',
        saveChangesBtn: 'Save Changes',
        addToListBtn: 'Add to List',
        listSectionTitle: (count) => `Shopping List Items (${count})`,
        emptyTitle: 'No materials added yet.',
        emptyDesc: 'Click the quick shortcuts above or the add button to list sand, gravel, cement, bricks, and other required supplies.',
        markPendingTitle: 'Mark as pending',
        markBoughtTitle: 'Mark as bought',
        boughtBadge: 'Bought',
        estPricePrefix: 'Est. price:',
        notesPrefix: 'Notes:',
        editTooltip: 'Edit material',
        removeTooltip: 'Remove material',
        footerPending: (pending, total) => `${pending} of ${total} materials left to buy.`,
        footerAllBought: 'All materials have already been bought!',
        footerNone: 'No materials listed.',
        closeBtn: 'Close',
        materialShortLabel: 'Material',
        quantityShortLabel: 'Quantity',
        notesMobileLabel: 'Notes / Store',
        notesMobilePlaceholder: 'Optional...',
        waHeader: '📋 *SHOPPING / SUPPLIES LIST*',
        waClientLabel: 'Project/Client',
        waLocationLabel: 'Location',
        waDateLabel: 'Date',
        waToBuyHeader: (count) => `⏳ *TO BUY (${count}):*`,
        waBoughtHeader: (count) => `✅ *BOUGHT (${count}):*`,
        waTotalEstLabel: 'Total Estimated Cost',
        waUnnamed: 'Unnamed',
        waFooter: '_Generated via ÁTRIOS Site & Management_',
        printTitle: 'Site Shopping & Supplies List',
        printClientOrder: 'Client / Order',
        printRef: 'Ref',
        printLocation: 'Location',
        printNotSpecified: 'Not specified',
        printDate: 'Date',
        printColStatus: 'Status',
        printColMaterial: 'Material / Supply',
        printColQty: 'Quantity',
        printColEstCost: 'Estimated Cost',
        printColNotes: 'Notes',
        printTotalEstRow: 'TOTAL ESTIMATED MATERIALS:',
        printFooter: 'Generated by ÁTRIOS - Construction & Estimate Manager'
      };
    case 'es':
      return {
        modalTitle: 'Lista de Compras y Suministros',
        siteBadge: 'Obra',
        shareWhatsappTooltip: 'Compartir lista formateada en WhatsApp',
        copiedBtn: '¡Copiado!',
        printTooltip: 'Imprimir lista de compras',
        printBtn: 'Imprimir',
        totalItems: 'Total de Ítems',
        toBuy: 'Por Comprar',
        alreadyBought: 'Ya Comprados',
        estCost: 'Costo Estimado',
        progressTitle: 'Progreso de compras',
        progressDone: (pct) => `${pct}% completado`,
        quickInsertTitle: 'Insertar Material Frecuente (1 Clic):',
        addCustomMaterialBtn: 'Añadir Material Personalizado a la Lista',
        editFormTitle: 'Editar Material de la Lista',
        newFormTitle: 'Nuevo Material / Suministro',
        cancelBtn: 'Cancelar',
        materialNameLabel: 'Nombre del Material / Suministro *',
        materialNamePlaceholder: 'Ej: Cemento, Arena Media, Grava...',
        quantityLabel: 'Cantidad *',
        unitLabel: 'Unidad',
        estUnitPriceLabel: (symbol) => `Precio Unitario Estimado (${symbol})`,
        estPricePlaceholder: 'Opcional (Ej: 35.00)',
        notesVendorLabel: 'Observación / Proveedor Sugerido',
        notesPlaceholder: 'Ej: Comprar en tienda X, Tipo CP-II',
        saveChangesBtn: 'Guardar Cambios',
        addToListBtn: 'Añadir a la Lista',
        listSectionTitle: (count) => `Ítems de la Lista de Compras (${count})`,
        emptyTitle: 'Ningún material añadido todavía.',
        emptyDesc: 'Haz clic en los accesos rápidos de arriba o en el botón de añadir para listar arena, grava, cemento, ladrillos y otros suministros.',
        markPendingTitle: 'Marcar como pendiente',
        markBoughtTitle: 'Marcar como ya comprado',
        boughtBadge: 'Comprado',
        estPricePrefix: 'Precio est.:',
        notesPrefix: 'Obs:',
        editTooltip: 'Editar material',
        removeTooltip: 'Eliminar material',
        footerPending: (pending, total) => `Faltan ${pending} de ${total} materiales por comprar.`,
        footerAllBought: '¡Todos los materiales ya fueron comprados!',
        footerNone: 'Ningún material listado.',
        closeBtn: 'Cerrar',
        materialShortLabel: 'Material',
        quantityShortLabel: 'Cantidad',
        notesMobileLabel: 'Observaciones / Tienda',
        notesMobilePlaceholder: 'Opcional...',
        waHeader: '📋 *LISTA DE COMPRAS / SUMINISTROS*',
        waClientLabel: 'Obra/Cliente',
        waLocationLabel: 'Lugar',
        waDateLabel: 'Fecha',
        waToBuyHeader: (count) => `⏳ *POR COMPRAR (${count}):*`,
        waBoughtHeader: (count) => `✅ *YA COMPRADO (${count}):*`,
        waTotalEstLabel: 'Costo Total Estimado',
        waUnnamed: 'Sin nombre',
        waFooter: '_Generado vía ÁTRIOS Obra y Gestión_',
        printTitle: 'Lista de Compras y Suministros de Obra',
        printClientOrder: 'Cliente / Pedido',
        printRef: 'Ref',
        printLocation: 'Lugar',
        printNotSpecified: 'No especificado',
        printDate: 'Fecha',
        printColStatus: 'Estado',
        printColMaterial: 'Material / Suministro',
        printColQty: 'Cantidad',
        printColEstCost: 'Costo Estimado',
        printColNotes: 'Observaciones',
        printTotalEstRow: 'TOTAL ESTIMADO DE MATERIALES:',
        printFooter: 'Generado por ÁTRIOS - Gestor de Obras y Presupuestos'
      };
    case 'fr':
      return {
        modalTitle: "Liste d'Achats & Fournitures",
        siteBadge: 'Chantier',
        shareWhatsappTooltip: 'Partager la liste formatée sur WhatsApp',
        copiedBtn: 'Copié !',
        printTooltip: 'Imprimer la liste des achats',
        printBtn: 'Imprimer',
        totalItems: 'Total Articles',
        toBuy: 'À Acheter',
        alreadyBought: 'Déjà Achetés',
        estCost: 'Coût Estimé',
        progressTitle: 'Progression des achats',
        progressDone: (pct) => `${pct}% terminé`,
        quickInsertTitle: 'Ajout Rapide Matériau Fréquent (1 Clic) :',
        addCustomMaterialBtn: 'Ajouter un Matériau Personnalisé à la Liste',
        editFormTitle: 'Modifier le Matériau de la Liste',
        newFormTitle: 'Nouveau Matériau / Fourniture',
        cancelBtn: 'Annuler',
        materialNameLabel: 'Nom du Matériau / Fourniture *',
        materialNamePlaceholder: 'Ex : Ciment, Sable Moyen, Gravier...',
        quantityLabel: 'Quantité *',
        unitLabel: 'Unité',
        estUnitPriceLabel: (symbol) => `Prix Unitaire Estimé (${symbol})`,
        estPricePlaceholder: 'Optionnel (Ex : 35.00)',
        notesVendorLabel: 'Remarque / Fournisseur Suggéré',
        notesPlaceholder: 'Ex : Acheter au magasin X, Type CP-II',
        saveChangesBtn: 'Enregistrer',
        addToListBtn: 'Ajouter à la Liste',
        listSectionTitle: (count) => `Articles de la Liste d'Achats (${count})`,
        emptyTitle: 'Aucun matériau ajouté pour le moment.',
        emptyDesc: 'Cliquez sur les raccourcis ci-dessus ou sur le bouton ajouter pour lister sable, gravier, ciment, briques et autres fournitures.',
        markPendingTitle: 'Marquer comme en attente',
        markBoughtTitle: 'Marquer comme acheté',
        boughtBadge: 'Acheté',
        estPricePrefix: 'Prix est. :',
        notesPrefix: 'Notes :',
        editTooltip: 'Modifier le matériau',
        removeTooltip: 'Supprimer le matériau',
        footerPending: (pending, total) => `${pending} sur ${total} matériaux restants à acheter.`,
        footerAllBought: 'Tous les matériaux ont déjà été achetés !',
        footerNone: 'Aucun matériau listé.',
        closeBtn: 'Fermer',
        materialShortLabel: 'Matériau',
        quantityShortLabel: 'Quantité',
        notesMobileLabel: 'Notes / Magasin',
        notesMobilePlaceholder: 'Optionnel...',
        waHeader: "📋 *LISTE D'ACHATS / FOURNITURES*",
        waClientLabel: 'Chantier/Client',
        waLocationLabel: 'Lieu',
        waDateLabel: 'Date',
        waToBuyHeader: (count) => `⏳ *À ACHETER (${count}) :*`,
        waBoughtHeader: (count) => `✅ *DÉJÀ ACHETÉ (${count}) :*`,
        waTotalEstLabel: 'Coût Total Estimé',
        waUnnamed: 'Sans nom',
        waFooter: '_Généré via ÁTRIOS Chantier & Gestion_',
        printTitle: "Liste d'Achats et Fournitures de Chantier",
        printClientOrder: 'Client / Devis',
        printRef: 'Réf',
        printLocation: 'Lieu',
        printNotSpecified: 'Non spécifié',
        printDate: 'Date',
        printColStatus: 'Statut',
        printColMaterial: 'Matériau / Fourniture',
        printColQty: 'Quantité',
        printColEstCost: 'Coût Estimé',
        printColNotes: 'Observations',
        printTotalEstRow: 'TOTAL ESTIMÉ DES MATÉRIAUX :',
        printFooter: 'Généré par ÁTRIOS - Gestionnaire de Chantiers et Devis'
      };
    case 'it':
      return {
        modalTitle: 'Lista Acquisti e Forniture',
        siteBadge: 'Cantiere',
        shareWhatsappTooltip: 'Condividi lista formattata su WhatsApp',
        copiedBtn: 'Copiato!',
        printTooltip: 'Stampa lista acquisti',
        printBtn: 'Stampa',
        totalItems: 'Totale Articoli',
        toBuy: 'Da Acquistare',
        alreadyBought: 'Già Acquistati',
        estCost: 'Costo Stimato',
        progressTitle: 'Avanzamento acquisti',
        progressDone: (pct) => `${pct}% completato`,
        quickInsertTitle: 'Inserisci Materiale Frequente (1 Clic):',
        addCustomMaterialBtn: 'Aggiungi Materiale Personalizzato alla Lista',
        editFormTitle: 'Modifica Materiale della Lista',
        newFormTitle: 'Nuovo Materiale / Fornitura',
        cancelBtn: 'Annulla',
        materialNameLabel: 'Nome Materiale / Fornitura *',
        materialNamePlaceholder: 'Es: Cemento, Sabbia Media, Ghiaia...',
        quantityLabel: 'Quantità *',
        unitLabel: 'Unità',
        estUnitPriceLabel: (symbol) => `Prezzo Unitario Stimato (${symbol})`,
        estPricePlaceholder: 'Opzionale (Es: 35.00)',
        notesVendorLabel: 'Note / Fornitore Consigliato',
        notesPlaceholder: 'Es: Acquistare al negozio X, Tipo CP-II',
        saveChangesBtn: 'Salva Modifiche',
        addToListBtn: 'Aggiungi alla Lista',
        listSectionTitle: (count) => `Articoli della Lista Acquisti (${count})`,
        emptyTitle: 'Nessun materiale aggiunto finora.',
        emptyDesc: 'Clicca sulle scelte rapide sopra o sul pulsante aggiungi per elencare sabbia, ghiaia, cemento, mattoni e altre forniture.',
        markPendingTitle: 'Segna come in attesa',
        markBoughtTitle: 'Segna come acquistato',
        boughtBadge: 'Acquistato',
        estPricePrefix: 'Prezzo stim.:',
        notesPrefix: 'Note:',
        editTooltip: 'Modifica materiale',
        removeTooltip: 'Rimuovi materiale',
        footerPending: (pending, total) => `${pending} su ${total} materiali ancora da acquistare.`,
        footerAllBought: 'Tutti i materiali sono già stati acquistati!',
        footerNone: 'Nessun materiale in lista.',
        closeBtn: 'Chiudi',
        materialShortLabel: 'Materiale',
        quantityShortLabel: 'Quantità',
        notesMobileLabel: 'Note / Negozio',
        notesMobilePlaceholder: 'Opzionale...',
        waHeader: '📋 *LISTA ACQUISTI / FORNITURE*',
        waClientLabel: 'Cantiere/Cliente',
        waLocationLabel: 'Luogo',
        waDateLabel: 'Data',
        waToBuyHeader: (count) => `⏳ *DA ACQUISTARE (${count}):*`,
        waBoughtHeader: (count) => `✅ *GIÀ ACQUISTATO (${count}):*`,
        waTotalEstLabel: 'Costo Totale Stimato',
        waUnnamed: 'Senza nome',
        waFooter: '_Generato tramite ÁTRIOS Cantiere & Gestione_',
        printTitle: 'Lista Acquisti e Forniture di Cantiere',
        printClientOrder: 'Cliente / Preventivo',
        printRef: 'Rif',
        printLocation: 'Luogo',
        printNotSpecified: 'Non specificato',
        printDate: 'Data',
        printColStatus: 'Stato',
        printColMaterial: 'Materiale / Fornitura',
        printColQty: 'Quantità',
        printColEstCost: 'Costo Stimato',
        printColNotes: 'Note',
        printTotalEstRow: 'TOTALE STIMATO MATERIALI:',
        printFooter: 'Generato da ÁTRIOS - Gestione Cantieri e Preventivi'
      };
    case 'ru':
      return {
        modalTitle: 'Список закупок и материалов',
        siteBadge: 'Объект',
        shareWhatsappTooltip: 'Отправить список в WhatsApp',
        copiedBtn: 'Скопировано!',
        printTooltip: 'Распечатать список закупок',
        printBtn: 'Печать',
        totalItems: 'Всего позиций',
        toBuy: 'К покупке',
        alreadyBought: 'Уже куплено',
        estCost: 'Оцен. стоимость',
        progressTitle: 'Прогресс закупок',
        progressDone: (pct) => `Выполнено ${pct}%`,
        quickInsertTitle: 'Быстро добавить частый материал (1 клик):',
        addCustomMaterialBtn: 'Добавить свой материал в список',
        editFormTitle: 'Редактировать материал в списке',
        newFormTitle: 'Новый материал / товар',
        cancelBtn: 'Отмена',
        materialNameLabel: 'Название материала / товара *',
        materialNamePlaceholder: 'Напр.: цемент, песок, щебень...',
        quantityLabel: 'Количество *',
        unitLabel: 'Ед. изм.',
        estUnitPriceLabel: (symbol) => `Ориентировочная цена за ед. (${symbol})`,
        estPricePlaceholder: 'Необязательно (напр. 35.00)',
        notesVendorLabel: 'Примечание / Поставщик',
        notesPlaceholder: 'Напр.: купить в магазине X, марка CP-II',
        saveChangesBtn: 'Сохранить',
        addToListBtn: 'Добавить в список',
        listSectionTitle: (count) => `Позиции списка закупок (${count})`,
        emptyTitle: 'Материалы ещё не добавлены.',
        emptyDesc: 'Нажмите на быстрые кнопки выше или кнопку добавления, чтобы составить список песка, щебня, цемента, кирпича и других материалов.',
        markPendingTitle: 'Отметить как ожидает покупки',
        markBoughtTitle: 'Отметить как купленное',
        boughtBadge: 'Куплено',
        estPricePrefix: 'Ориент. цена:',
        notesPrefix: 'Прим.:',
        editTooltip: 'Редактировать материал',
        removeTooltip: 'Удалить материал',
        footerPending: (pending, total) => `Осталось купить ${pending} из ${total} материалов.`,
        footerAllBought: 'Все материалы уже куплены!',
        footerNone: 'Список материалов пуст.',
        closeBtn: 'Закрыть',
        materialShortLabel: 'Материал',
        quantityShortLabel: 'Количество',
        notesMobileLabel: 'Примечания / Магазин',
        notesMobilePlaceholder: 'Необязательно...',
        waHeader: '📋 *СПИСОК ЗАКУПОК / МАТЕРИАЛОВ*',
        waClientLabel: 'Объект/Клиент',
        waLocationLabel: 'Адрес',
        waDateLabel: 'Дата',
        waToBuyHeader: (count) => `⏳ *К ПОКУПКЕ (${count}):*`,
        waBoughtHeader: (count) => `✅ *КУПЛЕНО (${count}):*`,
        waTotalEstLabel: 'Общая оцен. стоимость',
        waUnnamed: 'Без названия',
        waFooter: '_Сформировано в ÁTRIOS_',
        printTitle: 'Список закупок и материалов объекта',
        printClientOrder: 'Клиент / Заказ',
        printRef: '№',
        printLocation: 'Адрес',
        printNotSpecified: 'Не указано',
        printDate: 'Дата',
        printColStatus: 'Статус',
        printColMaterial: 'Материал / Товар',
        printColQty: 'Количество',
        printColEstCost: 'Оцен. стоимость',
        printColNotes: 'Примечания',
        printTotalEstRow: 'ИТОГО ОЦЕН. СТОИМОСТЬ МАТЕРИАЛОВ:',
        printFooter: 'Сформировано в ÁTRIOS - Управление объектами и сметами'
      };
    case 'hi':
      return {
        modalTitle: 'खरीद और आपूर्ति सूची',
        siteBadge: 'साइट',
        shareWhatsappTooltip: 'WhatsApp पर सूची साझा करें',
        copiedBtn: 'कॉपी हो गया!',
        printTooltip: 'खरीद सूची प्रिंट करें',
        printBtn: 'प्रिंट',
        totalItems: 'कुल आइटम',
        toBuy: 'खरीदना बाकी',
        alreadyBought: 'खरीदा गया',
        estCost: 'अनुमानित लागत',
        progressTitle: 'खरीदारी की प्रगति',
        progressDone: (pct) => `${pct}% पूर्ण`,
        quickInsertTitle: 'सामान्य सामग्री जल्दी जोड़ें (1 क्लिक):',
        addCustomMaterialBtn: 'सूची में कस्टम सामग्री जोड़ें',
        editFormTitle: 'सूची की सामग्री संपादित करें',
        newFormTitle: 'नई सामग्री / आपूर्ति',
        cancelBtn: 'रद्द करें',
        materialNameLabel: 'सामग्री / आपूर्ति का नाम *',
        materialNamePlaceholder: 'उदा.: सीमेंट, मध्यम रेत, बजरी...',
        quantityLabel: 'मात्रा *',
        unitLabel: 'इकाई',
        estUnitPriceLabel: (symbol) => `अनुमानित प्रति इकाई मूल्य (${symbol})`,
        estPricePlaceholder: 'वैकल्पिक (उदा. 35.00)',
        notesVendorLabel: 'टिप्पणी / सुझाया गया विक्रेता',
        notesPlaceholder: 'उदा.: दुकान X से खरीदें, CP-II प्रकार',
        saveChangesBtn: 'बदलाव सहेजें',
        addToListBtn: 'सूची में जोड़ें',
        listSectionTitle: (count) => `खरीद सूची आइटम (${count})`,
        emptyTitle: 'अभी तक कोई सामग्री नहीं जोड़ी गई है।',
        emptyDesc: 'रेत, बजरी, सीमेंट, ईंटें और अन्य आवश्यक आपूर्ति जोड़ने के लिए ऊपर दिए गए त्वरित बटन या जोड़ें बटन पर क्लिक करें।',
        markPendingTitle: 'लंबित के रूप में चिह्नित करें',
        markBoughtTitle: 'खरीदा गया के रूप में चिह्नित करें',
        boughtBadge: 'खरीदा गया',
        estPricePrefix: 'अनुमानित मूल्य:',
        notesPrefix: 'टिप्पणी:',
        editTooltip: 'सामग्री संपादित करें',
        removeTooltip: 'सामग्री हटाएं',
        footerPending: (pending, total) => `${total} में से ${pending} सामग्री खरीदना बाकी है।`,
        footerAllBought: 'सभी सामग्री खरीदी जा चुकी हैं!',
        footerNone: 'कोई सामग्री सूचीबद्ध नहीं है।',
        closeBtn: 'बंद करें',
        materialShortLabel: 'सामग्री',
        quantityShortLabel: 'मात्रा',
        notesMobileLabel: 'टिप्पणी / दुकान',
        notesMobilePlaceholder: 'वैकल्पिक...',
        waHeader: '📋 *खरीद / आपूर्ति सूची*',
        waClientLabel: 'साइट/ग्राहक',
        waLocationLabel: 'स्थान',
        waDateLabel: 'तारीख',
        waToBuyHeader: (count) => `⏳ *खरीदना बाकी (${count}):*`,
        waBoughtHeader: (count) => `✅ *खरीदा गया (${count}):*`,
        waTotalEstLabel: 'कुल अनुमानित लागत',
        waUnnamed: 'बिना नाम',
        waFooter: '_ÁTRIOS प्रबंधन द्वारा तैयार_',
        printTitle: 'साइट खरीद और आपूर्ति सूची',
        printClientOrder: 'ग्राहक / ऑर्डर',
        printRef: 'नंबर',
        printLocation: 'स्थान',
        printNotSpecified: 'निर्दिष्ट नहीं',
        printDate: 'तारीख',
        printColStatus: 'स्थिति',
        printColMaterial: 'सामग्री / आपूर्ति',
        printColQty: 'मात्रा',
        printColEstCost: 'अनुमानित लागत',
        printColNotes: 'टिप्पणी',
        printTotalEstRow: 'कुल अनुमानित सामग्री लागत:',
        printFooter: 'ÁTRIOS द्वारा तैयार - निर्माण और अनुमान प्रबंधक'
      };
    case 'bn':
      return {
        modalTitle: 'কেনাকাটা ও সরবরাহ তালিকা',
        siteBadge: 'সাইট',
        shareWhatsappTooltip: 'WhatsApp-এ তালিকা শেয়ার করুন',
        copiedBtn: 'কপি হয়েছে!',
        printTooltip: 'কেনাকাটার তালিকা প্রিন্ট করুন',
        printBtn: 'প্রিন্ট',
        totalItems: 'মোট আইটেম',
        toBuy: 'কিনতে হবে',
        alreadyBought: 'ইতিমধ্যে কেনা',
        estCost: 'আনুমানিক খরচ',
        progressTitle: 'কেনাকাটার অগ্রগতি',
        progressDone: (pct) => `${pct}% সম্পন্ন`,
        quickInsertTitle: 'সাধারণ উপকরণ দ্রুত যোগ করুন (১ ক্লিক):',
        addCustomMaterialBtn: 'তালিকায় কাস্টম উপকরণ যোগ করুন',
        editFormTitle: 'তালিকার উপকরণ সম্পাদনা করুন',
        newFormTitle: 'নতুন উপকরণ / সরঞ্জাম',
        cancelBtn: 'বাতিল করুন',
        materialNameLabel: 'উপকরণ / সরঞ্জামের নাম *',
        materialNamePlaceholder: 'যেমন: সিমেন্ট, মাঝারি বালি, পাথর...',
        quantityLabel: 'পরিমাণ *',
        unitLabel: 'একক',
        estUnitPriceLabel: (symbol) => `আনুমানিক একক মূল্য (${symbol})`,
        estPricePlaceholder: 'ঐচ্ছিক (যেমন: 35.00)',
        notesVendorLabel: 'নোট / প্রস্তাবিত সরবরাহকারী',
        notesPlaceholder: 'যেমন: দোকান X থেকে কিনুন, CP-II ধরন',
        saveChangesBtn: 'পরিবর্তন সংরক্ষণ করুন',
        addToListBtn: 'তালিকায় যোগ করুন',
        listSectionTitle: (count) => `কেনাকাটার তালিকার আইটেম (${count})`,
        emptyTitle: 'এখনও কোনো উপকরণ যোগ করা হয়নি।',
        emptyDesc: 'বালি, পাথর, সিমেন্ট, ইট এবং অন্যান্য প্রয়োজনীয় সরঞ্জাম তালিকাভুক্ত করতে উপরের শর্টকাট বা যোগ করুন বোতামে ক্লিক করুন।',
        markPendingTitle: 'বাকি হিসেবে চিহ্নিত করুন',
        markBoughtTitle: 'কেনা হয়েছে হিসেবে চিহ্নিত করুন',
        boughtBadge: 'কেনা হয়েছে',
        estPricePrefix: 'আনুমানিক মূল্য:',
        notesPrefix: 'নোট:',
        editTooltip: 'উপকরণ সম্পাদনা করুন',
        removeTooltip: 'উপকরণ সরান',
        footerPending: (pending, total) => `${total} টির মধ্যে ${pending} টি উপকরণ কেনা বাকি আছে।`,
        footerAllBought: 'সব উপকরণ ইতিমধ্যে কেনা হয়ে গেছে!',
        footerNone: 'কোনো উপকরণ তালিকাভুক্ত নেই।',
        closeBtn: 'বন্ধ করুন',
        materialShortLabel: 'উপকরণ',
        quantityShortLabel: 'পরিমাণ',
        notesMobileLabel: 'নোট / দোকান',
        notesMobilePlaceholder: 'ঐচ্ছিক...',
        waHeader: '📋 *কেনাকাটা / সরবরাহ তালিকা*',
        waClientLabel: 'সাইট/গ্রাহক',
        waLocationLabel: 'অবস্থান',
        waDateLabel: 'তারিখ',
        waToBuyHeader: (count) => `⏳ *কিনতে হবে (${count}):*`,
        waBoughtHeader: (count) => `✅ *কেনা হয়েছে (${count}):*`,
        waTotalEstLabel: 'মোট আনুমানিক খরচ',
        waUnnamed: 'নামহীন',
        waFooter: '_ÁTRIOS ম্যানেজমেন্টের মাধ্যমে তৈরি_',
        printTitle: 'সাইট কেনাকাটা ও সরবরাহ তালিকা',
        printClientOrder: 'গ্রাহক / অর্ডার',
        printRef: 'নম্বর',
        printLocation: 'অবস্থান',
        printNotSpecified: 'উল্লেখ নেই',
        printDate: 'তারিখ',
        printColStatus: 'অবস্থা',
        printColMaterial: 'উপকরণ / সরঞ্জাম',
        printColQty: 'পরিমাণ',
        printColEstCost: 'আনুমানিক খরচ',
        printColNotes: 'মন্তব্য',
        printTotalEstRow: 'মোট আনুমানিক উপকরণ খরচ:',
        printFooter: 'ÁTRIOS দ্বারা তৈরি - নির্মাণ ও হিসাব ব্যবস্থাপক'
      };
    case 'de':
      return {
        modalTitle: 'Einkaufs- & Materialliste',
        siteBadge: 'Baustelle',
        shareWhatsappTooltip: 'Formatierte Liste per WhatsApp teilen',
        copiedBtn: 'Kopiert!',
        printTooltip: 'Einkaufsliste drucken',
        printBtn: 'Drucken',
        totalItems: 'Positionen gesamt',
        toBuy: 'Zu kaufen',
        alreadyBought: 'Bereits gekauft',
        estCost: 'Gesch. Kosten',
        progressTitle: 'Einkaufsfortschritt',
        progressDone: (pct) => `${pct}% abgeschlossen`,
        quickInsertTitle: 'Häufiges Material schnell einfügen (1 Klick):',
        addCustomMaterialBtn: 'Eigenes Material zur Liste hinzufügen',
        editFormTitle: 'Material in Liste bearbeiten',
        newFormTitle: 'Neues Material / Bedarf',
        cancelBtn: 'Abbrechen',
        materialNameLabel: 'Name des Materials / Bedarfs *',
        materialNamePlaceholder: 'Z. B. Zement, Mittelsand, Schotter...',
        quantityLabel: 'Menge *',
        unitLabel: 'Einheit',
        estUnitPriceLabel: (symbol) => `Gesch. Stückpreis (${symbol})`,
        estPricePlaceholder: 'Optional (z. B. 35.00)',
        notesVendorLabel: 'Hinweis / Empfohlener Lieferant',
        notesPlaceholder: 'Z. B. Bei Händler X kaufen, Typ CP-II',
        saveChangesBtn: 'Änderungen speichern',
        addToListBtn: 'Zur Liste hinzufügen',
        listSectionTitle: (count) => `Einkaufslisten-Positionen (${count})`,
        emptyTitle: 'Noch kein Material hinzugefügt.',
        emptyDesc: 'Klicken Sie auf die Schnellauswahl oben oder auf "Hinzufügen", um Sand, Schotter, Zement, Ziegel und weitere benötigte Baustoffe aufzulisten.',
        markPendingTitle: 'Als ausstehend markieren',
        markBoughtTitle: 'Als bereits gekauft markieren',
        boughtBadge: 'Gekauft',
        estPricePrefix: 'Gesch. Preis:',
        notesPrefix: 'Notiz:',
        editTooltip: 'Material bearbeiten',
        removeTooltip: 'Material entfernen',
        footerPending: (pending, total) => `Noch ${pending} von ${total} Materialien zu kaufen.`,
        footerAllBought: 'Alle Materialien wurden bereits gekauft!',
        footerNone: 'Keine Materialien in der Liste.',
        closeBtn: 'Schließen',
        materialShortLabel: 'Material',
        quantityShortLabel: 'Menge',
        notesMobileLabel: 'Notizen / Händler',
        notesMobilePlaceholder: 'Optional...',
        waHeader: '📋 *EINKAUFS- & MATERIALLISTE*',
        waClientLabel: 'Baustelle/Kunde',
        waLocationLabel: 'Standort',
        waDateLabel: 'Datum',
        waToBuyHeader: (count) => `⏳ *ZU KAUFEN (${count}):*`,
        waBoughtHeader: (count) => `✅ *GEKAUFT (${count}):*`,
        waTotalEstLabel: 'Geschätzte Gesamtkosten',
        waUnnamed: 'Unbenannt',
        waFooter: '_Erstellt über ÁTRIOS Verwaltung_',
        printTitle: 'Baustellen Einkaufs- & Materialliste',
        printClientOrder: 'Kunde / Auftrag',
        printRef: 'Nr.',
        printLocation: 'Standort',
        printNotSpecified: 'Nicht angegeben',
        printDate: 'Datum',
        printColStatus: 'Status',
        printColMaterial: 'Material / Bedarf',
        printColQty: 'Menge',
        printColEstCost: 'Gesch. Kosten',
        printColNotes: 'Notizen',
        printTotalEstRow: 'GESCHÄTZTE MATERIALKOSTEN GESAMT:',
        printFooter: 'Erstellt über ÁTRIOS - Bau- & Angebotsverwaltung'
      };
    case 'nl':
      return {
        modalTitle: 'Inkoop- & Materiaallijst',
        siteBadge: 'Project',
        shareWhatsappTooltip: 'Opgemaakte lijst delen via WhatsApp',
        copiedBtn: 'Gekopieerd!',
        printTooltip: 'Inkooplijst afdrukken',
        printBtn: 'Afdrukken',
        totalItems: 'Totaal artikelen',
        toBuy: 'Nog te kopen',
        alreadyBought: 'Al gekocht',
        estCost: 'Gesch. kosten',
        progressTitle: 'Inkoopvoortgang',
        progressDone: (pct) => `${pct}% voltooid`,
        quickInsertTitle: 'Veelgebruikt materiaal snel invoegen (1 klik):',
        addCustomMaterialBtn: 'Aangepast materiaal aan lijst toevoegen',
        editFormTitle: 'Materiaal in lijst bewerken',
        newFormTitle: 'Nieuw materiaal / benodigdheid',
        cancelBtn: 'Annuleren',
        materialNameLabel: 'Naam van materiaal / benodigdheid *',
        materialNamePlaceholder: 'Bijv. Cement, Zand, Grind...',
        quantityLabel: 'Aantal *',
        unitLabel: 'Eenheid',
        estUnitPriceLabel: (symbol) => `Gesch. eenheidsprijs (${symbol})`,
        estPricePlaceholder: 'Optioneel (bijv. 35.00)',
        notesVendorLabel: 'Opmerking / Aanbevolen leverancier',
        notesPlaceholder: 'Bijv. Kopen bij winkel X, Type CP-II',
        saveChangesBtn: 'Wijzigingen opslaan',
        addToListBtn: 'Toevoegen aan lijst',
        listSectionTitle: (count) => `Artikelen op inkooplijst (${count})`,
        emptyTitle: 'Nog geen materiaal toegevoegd.',
        emptyDesc: 'Klik op de sneltoetsen hierboven of op toevoegen om zand, grind, cement, bakstenen en andere benodigde materialen te noteren.',
        markPendingTitle: 'Markeren als in afwachting',
        markBoughtTitle: 'Markeren als al gekocht',
        boughtBadge: 'Gekocht',
        estPricePrefix: 'Gesch. prijs:',
        notesPrefix: 'Opm.:',
        editTooltip: 'Materiaal bewerken',
        removeTooltip: 'Materiaal verwijderen',
        footerPending: (pending, total) => `Nog ${pending} van ${total} materialen te kopen.`,
        footerAllBought: 'Alle materialen zijn al gekocht!',
        footerNone: 'Geen materialen in de lijst.',
        closeBtn: 'Sluiten',
        materialShortLabel: 'Materiaal',
        quantityShortLabel: 'Aantal',
        notesMobileLabel: 'Opmerkingen / Winkel',
        notesMobilePlaceholder: 'Optioneel...',
        waHeader: '📋 *INKOOP- & MATERIAALLIJST*',
        waClientLabel: 'Project/Klant',
        waLocationLabel: 'Locatie',
        waDateLabel: 'Datum',
        waToBuyHeader: (count) => `⏳ *NOG TE KOPEN (${count}):*`,
        waBoughtHeader: (count) => `✅ *GEKOCHT (${count}):*`,
        waTotalEstLabel: 'Geschatte totaalkosten',
        waUnnamed: 'Naamloos',
        waFooter: '_Gemaakt via ÁTRIOS Beheer_',
        printTitle: 'Project Inkoop- & Materiaallijst',
        printClientOrder: 'Klant / Opdracht',
        printRef: 'Nr.',
        printLocation: 'Locatie',
        printNotSpecified: 'Niet opgegeven',
        printDate: 'Datum',
        printColStatus: 'Status',
        printColMaterial: 'Materiaal / Benodigdheid',
        printColQty: 'Aantal',
        printColEstCost: 'Gesch. kosten',
        printColNotes: 'Opmerkingen',
        printTotalEstRow: 'GESCHATTE TOTALE MATERIAALKOSTEN:',
        printFooter: 'Gemaakt via ÁTRIOS - Bouw- & Offertebeheer'
      };
  }
}
