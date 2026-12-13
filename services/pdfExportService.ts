import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Budget, BudgetStatus, Company, CurrencyCode, CURRENCIES, PdfTemplate } from '../types';
import { Locale, translations, Translation } from '../translations';
import ReactGA from 'react-ga4';
import {
  drawPdfText,
  getComplexScriptAutoTableHooks,
  measurePdfTextLines,
  measurePdfTextWidth,
  registerUnicodePdfFonts,
  transliterateRemainingLatin
} from './pdfUnicodeHelper';
import { getKnownServiceCategoryLabel } from './uiTranslationService';

// 12 Supported languages metadata
export interface SupportedPdfLanguage {
  code: Locale;
  label: string;
  nativeLabel: string;
  flag: string;
  shortCode: string;
}

export const SUPPORTED_PDF_LANGUAGES: SupportedPdfLanguage[] = [
  { code: 'pt-PT', label: 'Português (Portugal)', nativeLabel: 'Português (PT)', flag: '🇵🇹', shortCode: 'PT' },
  { code: 'pt-BR', label: 'Português (Brasil)', nativeLabel: 'Português (BR)', flag: '🇧🇷', shortCode: 'BR' },
  { code: 'en-US', label: 'English (US)', nativeLabel: 'English (US)', flag: '🇺🇸', shortCode: 'EN' },
  { code: 'en-GB', label: 'English (UK)', nativeLabel: 'English (UK)', flag: '🇬🇧', shortCode: 'UK' },
  { code: 'es-ES', label: 'Español', nativeLabel: 'Español', flag: '🇪🇸', shortCode: 'ES' },
  { code: 'fr-FR', label: 'Français', nativeLabel: 'Français', flag: '🇫🇷', shortCode: 'FR' },
  { code: 'de-DE', label: 'Deutsch', nativeLabel: 'Deutsch', flag: '🇩🇪', shortCode: 'DE' },
  { code: 'nl-NL', label: 'Nederlands', nativeLabel: 'Nederlands', flag: '🇳🇱', shortCode: 'NL' },
  { code: 'it-IT', label: 'Italiano', nativeLabel: 'Italiano', flag: '🇮🇹', shortCode: 'IT' },
  { code: 'ru-RU', label: 'Русский', nativeLabel: 'Русский', flag: '🇷🇺', shortCode: 'RU' },
  { code: 'hi-IN', label: 'हिन्दी', nativeLabel: 'हिन्दी (Hindi)', flag: '🇮🇳', shortCode: 'HI' },
  { code: 'bn-BD', label: 'বাংলা', nativeLabel: 'বাংলা (Bengali)', flag: '🇧🇩', shortCode: 'BN' }
];

// Cyrillic transliteration map for clean PDF standard font rendering
const CYRILLIC_MAP: Record<string, string> = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z',
  'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
  'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
  'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
  'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'Yo', 'Ж': 'Zh', 'З': 'Z',
  'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R',
  'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 'Х': 'Kh', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Shch',
  'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya'
};

// Hindi / Devanagari transliteration dictionary and character mapping
const HINDI_PHRASES: Record<string, string> = {
  'अनुमान': 'Anuman (Quote)',
  'ऑर्डर': 'Order (Pedido)',
  'कार्य आदेश': 'Karya Aadesh (OS)',
  'ग्राहक': 'Grahak (Client)',
  'विवरण': 'Vivaran (Description)',
  'मात्रा': 'Matra (Qty)',
  'दर': 'Dar (Unit Price)',
  'मूल्य': 'Mulya (Price)',
  'इकाई': 'Ikaee (Unit)',
  'कुल': 'Kul (Total)',
  'योग': 'Yog (Total)',
  'उप-योग': 'Up-Yog (Subtotal)',
  'कर': 'Kar / GST (Tax)',
  'भुगतान विधि': 'Bhugtan Vidhi (Payment)',
  'टिप्पणियाँ': 'Tippaniya (Notes)',
  'स्थान': 'Sthan (Location)',
  'तारीख': 'Tarikh (Date)',
  'वैधता': 'Vaidhata (Validity)',
  'स्थिति': 'Sthiti (Status)',
  'स्वीकृत': 'Swikrit (Approved)',
  'लंबित': 'Lambit (Pending)',
  'अस्वीकृत': 'Aswikrit (Rejected)'
};

const DEVANAGARI_CHARS: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  'अ': 'A', 'आ': 'Aa', 'इ': 'I', 'ई': 'Ee', 'उ': 'U', 'ऊ': 'Oo', 'ऋ': 'Ri', 'ए': 'E', 'ऐ': 'Ai', 'ओ': 'O', 'औ': 'Au', 'अं': 'An', 'अः': 'Ah',
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'क्ष': 'ksh', 'त्र': 'tr', 'ज्ञ': 'gy', 'क़': 'q', 'ख़': 'kh', 'ग़': 'gh', 'ज़': 'z', 'ड़': 'r', 'ढ़': 'rh', 'फ़': 'f'
};

// Bengali transliteration dictionary and character mapping
const BENGALI_PHRASES: Record<string, string> = {
  'হিসাব': 'Hisab (Quote)',
  'কোটেশন': 'Koteshon (Quote)',
  'অর্ডার': 'Order (Pedido)',
  'কাজের আদেশ': 'Kajer Adesh (OS)',
  'ক্লায়েন্ট': 'Client',
  'বিবরণ': 'Biboron (Description)',
  'পরিমাণ': 'Poriman (Qty)',
  'দর': 'Dor (Price)',
  'মূল্য': 'Mulya (Price)',
  'একক': 'Ekok (Unit)',
  'মোট': 'Mot (Total)',
  'উপ-মোট': 'Upo-Mot (Subtotal)',
  'কর / ভ্যাট': 'Kor / VAT',
  'পেমেন্ট পদ্ধতি': 'Payment Poddhoti',
  'মন্তব্য': 'Montobyo (Notes)',
  'ঠিকানা': 'Thikana (Location)',
  'তারিখ': 'Tarikh (Date)',
  'মেয়াদ': 'Meyad (Validity)',
  'অবস্থা': 'Obostha (Status)',
  'অনুমোদিত': 'Onumodito (Approved)',
  'মুলতুবি': 'Moltubi (Pending)',
  'প্রত্যাখ্যাত': 'Protyakhyato (Rejected)'
};

const BENGALI_CHARS: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  'অ': 'O', 'আ': 'A', 'ই': 'I', 'ঈ': 'I', 'উ': 'U', 'ঊ': 'U', 'ঋ': 'Ri', 'এ': 'E', 'ঐ': 'Oi', 'ও': 'O', 'ঔ': 'Ou',
  'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', 'ং': 'ng', 'ঃ': 'h', 'ঁ': 'n', '্': '',
  'ক': 'k', 'খ': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'ny',
  'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n', 'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
  'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y'
};

/**
 * Universal text normalizer for jsPDF supporting all 9 application languages:
 * Transliterates Cyrillic, Hindi, Bengali and cleans Latin diacritics to ensure
 * high-contrast, crisp PDF rendering across standard PDF engines.
 */
export function normalizeForPdf(text: string | undefined): string {
  if (!text) return "";
  let str = String(text);

  // 1. Replace known phrases in Hindi & Bengali for maximum readability
  for (const [hindi, trans] of Object.entries(HINDI_PHRASES)) {
    if (str.includes(hindi)) {
      str = str.split(hindi).join(trans);
    }
  }
  for (const [bengali, trans] of Object.entries(BENGALI_PHRASES)) {
    if (str.includes(bengali)) {
      str = str.split(bengali).join(trans);
    }
  }

  // 2. Character-by-character transliteration for Cyrillic, Devanagari, Bengali
  let result = '';
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (CYRILLIC_MAP[char]) {
      result += CYRILLIC_MAP[char];
    } else if (DEVANAGARI_CHARS[char]) {
      result += DEVANAGARI_CHARS[char];
    } else if (BENGALI_CHARS[char]) {
      result += BENGALI_CHARS[char];
    } else {
      result += char;
    }
  }

  // 3. Normalize Latin accents (á -> a, ç -> c, ñ -> n, etc.)
  result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // 4. Sanitize control and unsupported binary characters while keeping standard ASCII
  result = result.replace(/[^\x20-\x7E\n\r\t]/g, " ");

  // 5. Clean excess whitespace
  return result.trim().replace(/ +/g, " ");
}

/**
 * Palette colors for PDF templates
 */
export function getPdfColors(template?: PdfTemplate) {
  switch (template) {
    case PdfTemplate.BLUE_MODERN:
      return {
        primary: [37, 99, 235], // Blue 600
        secondary: [239, 246, 255], // Blue 50
        accent: [30, 64, 175], // Blue 800
        textDark: [15, 23, 42],
        border: [191, 219, 254]
      };
    case PdfTemplate.GREEN_PROFESSIONAL:
      return {
        primary: [16, 185, 129], // Emerald 500
        secondary: [236, 253, 245], // Emerald 50
        accent: [4, 120, 87], // Emerald 700
        textDark: [15, 23, 42],
        border: [167, 243, 208]
      };
    case PdfTemplate.LIGHT_BLUE_CLEAN:
      return {
        primary: [2, 132, 199], // Sky 600
        secondary: [240, 249, 255], // Sky 50
        accent: [3, 105, 161], // Sky 700
        textDark: [15, 23, 42],
        border: [186, 230, 253]
      };
    case PdfTemplate.DARK_ELEGANT:
      return {
        primary: [30, 41, 59], // Slate 800
        secondary: [241, 245, 249], // Slate 100
        accent: [15, 23, 42], // Slate 900
        textDark: [15, 23, 42],
        border: [203, 213, 225]
      };
    case PdfTemplate.MODERN_V2:
      return {
        primary: [99, 102, 241], // Indigo 500
        secondary: [238, 242, 255], // Indigo 50
        accent: [67, 56, 202], // Indigo 700
        textDark: [15, 23, 42],
        border: [199, 210, 254]
      };
    case PdfTemplate.DEFAULT:
    default:
      return {
        primary: [249, 115, 22], // Orange 500 (Átrios Brand)
        secondary: [255, 247, 237], // Orange 50
        accent: [194, 65, 12], // Orange 700
        textDark: [15, 23, 42],
        border: [254, 215, 170]
      };
  }
}

/**
 * Translates text via backend `/api/translate` endpoint with Gemini and high-speed fallback
 */
export async function translateSingleText(
  text: string,
  targetLocale: Locale,
  context: string = 'construction'
): Promise<string> {
  if (!text || !text.trim()) return text;
  
  // Extract simple language code (e.g. 'fr', 'en', 'es', 'it', 'ru', 'hi', 'bn', 'pt')
  const targetLang = targetLocale.split('-')[0].toLowerCase();
  
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text.trim(),
        sourceLang: 'auto',
        targetLang: targetLang,
        context
      })
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.translatedText) {
        return data.translatedText;
      }
    }
  } catch (err) {
    console.warn('[PDF AI Translation Error]', err);
  }
  return text;
}

interface BudgetPdfExtraStrings {
  certBadge: string;
  budgetFooterPrefix: string;
  osFooterPrefix: string;
  techSignature: string;
  clientSignature: string;
  techDeclaration: string;
  clientDeclaration: string;
  progressPreparing: string;
  progressTranslating: string;
  progressFormatting: string;
}

function getBudgetPdfExtraStrings(locale: Locale): BudgetPdfExtraStrings {
  const code = locale || 'pt-PT';
  const short = code.split('-')[0].toLowerCase();

  if (short === 'pt') {
    return {
      certBadge: 'CERTIFICADO ÁTRIOS',
      budgetFooterPrefix: 'Documento processado na nuvem via ÁTRIOS - Segurança e Transparência | Gerado em',
      osFooterPrefix: 'Ordem de Serviço - ÁTRIOS | Segurança & Transparência | Gerado em',
      techSignature: 'ASSINATURA DO TÉCNICO',
      clientSignature: 'ASSINATURA DO CLIENTE',
      techDeclaration: 'Declaro a realização conforme os padrões técnicos',
      clientDeclaration: 'Declaro a conformidade e recebimento dos serviços',
      progressPreparing: 'Preparando documento em',
      progressTranslating: 'Traduzindo dados, itens e observações com IA...',
      progressFormatting: 'Formatando layout do PDF...'
    };
  }
  if (short === 'es') {
    return {
      certBadge: 'CERTIFICADO ÁTRIOS',
      budgetFooterPrefix: 'Documento procesado en la nube vía ÁTRIOS - Seguridad y Transparencia | Emitido el',
      osFooterPrefix: 'Orden de Servicio - ÁTRIOS | Seguridad y Transparencia | Emitido el',
      techSignature: 'FIRMA DEL TÉCNICO',
      clientSignature: 'FIRMA DEL CLIENTE',
      techDeclaration: 'Declaro la ejecución conforme a los estándares técnicos',
      clientDeclaration: 'Declaro conformidad y recepción de los servicios',
      progressPreparing: 'Preparando documento en',
      progressTranslating: 'Traduciendo datos, ítems y observaciones...',
      progressFormatting: 'Dando formato al PDF...'
    };
  }
  if (short === 'fr') {
    return {
      certBadge: 'CERTIFICAT ÁTRIOS',
      budgetFooterPrefix: 'Document traité dans le cloud via ÁTRIOS - Sécurité et Transparence | Émis le',
      osFooterPrefix: 'Ordre de Service - ÁTRIOS | Sécurité et Transparence | Émis le',
      techSignature: 'SIGNATURE DU TECHNICIEN',
      clientSignature: 'SIGNATURE DU CLIENT',
      techDeclaration: 'Exécution certifiée conforme aux normes techniques',
      clientDeclaration: 'Conforme et réceptionné avec satisfaction',
      progressPreparing: 'Préparation du document en',
      progressTranslating: 'Traduction des éléments et notes par IA...',
      progressFormatting: 'Mise en page du PDF...'
    };
  }
  if (short === 'it') {
    return {
      certBadge: 'CERTIFICATO ÁTRIOS',
      budgetFooterPrefix: 'Documento elaborato nel cloud tramite ÁTRIOS - Sicurezza e Trasparenza | Emesso il',
      osFooterPrefix: 'Ordine di Servizio - ÁTRIOS | Sicurezza e Trasparenza | Emesso il',
      techSignature: 'FIRMA DEL TECNICO',
      clientSignature: 'FIRMA DEL CLIENTE',
      techDeclaration: 'Dichiaro esecuzione conforme agli standard tecnici',
      clientDeclaration: 'Dichiaro conformità e ricezione dei servizi',
      progressPreparing: 'Preparazione documento in',
      progressTranslating: 'Traduzione voci e note con IA...',
      progressFormatting: 'Formattazione PDF...'
    };
  }
  if (short === 'ru') {
    return {
      certBadge: 'СЕРТИФИКАТ ATRIOS',
      budgetFooterPrefix: 'Документ сформирован в облаке ÁTRIOS - Безопасность и Прозрачность | Дата:',
      osFooterPrefix: 'Заказ-наряд - ÁTRIOS | Безопасность и Прозрачность | Дата:',
      techSignature: 'ПОДПИСЬ ТЕХНИКА',
      clientSignature: 'ПОДПИСЬ КЛИЕНТА',
      techDeclaration: 'Подтверждаю выполнение согласно техническим стандартам',
      clientDeclaration: 'Подтверждаю соответствие и приемку выполненных работ',
      progressPreparing: 'Подготовка документа:',
      progressTranslating: 'Перевод позиций и примечаний ИИ...',
      progressFormatting: 'Оформление макета PDF...'
    };
  }
  if (short === 'hi') {
    return {
      certBadge: 'ATRIOS प्रमाणित',
      budgetFooterPrefix: 'ÁTRIOS क्लाउड द्वारा संसाधित दस्तावेज़ - सुरक्षा और पारदर्शिता | जारी तिथि:',
      osFooterPrefix: 'सेवा आदेश - ÁTRIOS | सुरक्षा और पारदर्शिता | जारी तिथि:',
      techSignature: 'तकनीशियन के हस्ताक्षर',
      clientSignature: 'ग्राहक के हस्ताक्षर',
      techDeclaration: 'मैं तकनीकी मानकों के अनुसार कार्य पूर्ण होने की घोषणा करता हूँ',
      clientDeclaration: 'मैं सेवाओं की अनुरूपता और प्राप्ति की पुष्टि करता हूँ',
      progressPreparing: 'दस्तावेज़ तैयार किया जा रहा है:',
      progressTranslating: 'AI के साथ आइटम और विवरण का अनुवाद हो रहा है...',
      progressFormatting: 'PDF लेआउट तैयार किया जा रहा है...'
    };
  }
  if (short === 'bn') {
    return {
      certBadge: 'ATRIOS প্রত্যয়িত',
      budgetFooterPrefix: 'ÁTRIOS ক্লাউডের মাধ্যমে প্রক্রিয়াকৃত নথি - নিরাপত্তা ও স্বচ্ছতা | প্রকাশের তারিখ:',
      osFooterPrefix: 'সার্ভিস অর্ডার - ÁTRIOS | নিরাপত্তা ও স্বচ্ছতা | প্রকাশের তারিখ:',
      techSignature: 'প্রযুক্তিবিদের স্বাক্ষর',
      clientSignature: 'গ্রাহকের স্বাক্ষর',
      techDeclaration: 'কারিগরি মানদণ্ড অনুযায়ী কাজ সম্পন্ন হয়েছে বলে ঘোষণা করছি',
      clientDeclaration: 'সেবার মান ও গ্রহণযোগ্যতা নিশ্চিত করছি',
      progressPreparing: 'নথি প্রস্তুত করা হচ্ছে:',
      progressTranslating: 'AI দিয়ে আইটেম এবং বিবরণ অনুবাদ হচ্ছে...',
      progressFormatting: 'PDF লেআউট সাজানো হচ্ছে...'
    };
  }

  return {
    certBadge: 'ATRIOS CERTIFIED',
    budgetFooterPrefix: 'Cloud-processed via ÁTRIOS - Security & Transparency | Issued on',
    osFooterPrefix: 'Service Order - ÁTRIOS | Security & Transparency | Issued on',
    techSignature: 'TECHNICIAN SIGNATURE',
    clientSignature: 'CLIENT SIGNATURE',
    techDeclaration: 'Executed in accordance with technical standards',
    clientDeclaration: 'Confirmed compliance and receipt of services',
    progressPreparing: 'Preparing document in',
    progressTranslating: 'Translating items and remarks with AI...',
    progressFormatting: 'Formatting PDF layout...'
  };
}

function createBatchPdfTranslator(targetLocale: Locale, pdfT: Translation) {
  const cache = new Map<string, string>();
  const inflight = new Map<string, Promise<string>>();
  const maxConcurrent = 5;
  let activeCount = 0;
  const waitQueue: Array<() => void> = [];

  const acquire = () =>
    new Promise<void>((resolve) => {
      if (activeCount < maxConcurrent) {
        activeCount += 1;
        resolve();
      } else {
        waitQueue.push(() => {
          activeCount += 1;
          resolve();
        });
      }
    });

  const release = () => {
    activeCount = Math.max(0, activeCount - 1);
    const next = waitQueue.shift();
    if (next) next();
  };

  const unitShorthands = new Set(['un', 'un.', 'und', 'und.', 'unidade', 'unidades']);

  return async (raw?: string): Promise<string> => {
    if (!raw || !raw.trim()) return raw || '';
    const trimmed = raw.trim();
    if (/^[\d\s.,:/€$£R%+-]+$/.test(trimmed)) return raw;
    if (/^#[A-Z0-9-]+$/i.test(trimmed)) return raw;
    if (unitShorthands.has(trimmed.toLowerCase())) {
      return pdfT.unitDefault || raw;
    }

    const normalizedInput =
      /^[a-z0-9_]+$/i.test(trimmed) && trimmed.includes('_')
        ? trimmed.replace(/_/g, ' ')
        : trimmed;

    const cached = cache.get(normalizedInput);
    if (cached !== undefined) return cached;

    const existingPromise = inflight.get(normalizedInput);
    if (existingPromise) return existingPromise;

    const promise = (async () => {
      await acquire();
      try {
        let translated = await translateSingleText(normalizedInput, targetLocale, 'pdf_document');
        if (!translated || (translated.trim() === normalizedInput && normalizedInput.length > 3)) {
          try {
            translated = await translateSingleText(normalizedInput, targetLocale, 'pdf_document');
          } catch {
            // ignore retry error
          }
        }
        const finalValue = transliterateRemainingLatin(translated || raw, targetLocale);
        cache.set(normalizedInput, finalValue);
        return finalValue;
      } catch {
        const fallbackVal = transliterateRemainingLatin(raw, targetLocale);
        cache.set(normalizedInput, fallbackVal);
        return fallbackVal;
      } finally {
        inflight.delete(normalizedInput);
        release();
      }
    })();

    inflight.set(normalizedInput, promise);
    return promise;
  };
}

/**
 * Translates all dynamic text fields of a Budget into the target language & script
 */
export async function translateBudgetContent(budget: Budget, targetLocale: Locale): Promise<Budget> {
  const pdfT = translations[targetLocale] || translations['pt-PT'];
  const tx = createBatchPdfTranslator(targetLocale, pdfT);

  const [
    clientName,
    contactName,
    workLocation,
    validity,
    observations,
    paymentMethod,
    translatedItems
  ] = await Promise.all([
    tx(budget.clientName),
    tx(budget.contactName),
    tx(budget.workLocation),
    tx(budget.validity),
    tx(budget.observations),
    tx(budget.paymentMethod),
    Promise.all(
      (budget.items || []).map(async (item) => ({
        ...item,
        description: await tx(item.description),
        unit: await tx(item.unit)
      }))
    )
  ]);

  return {
    ...budget,
    clientName,
    contactName,
    workLocation,
    validity,
    observations,
    paymentMethod,
    items: translatedItems
  };
}

async function translateBudgetWithCompany(
  rawBudget: Budget,
  company: Company,
  targetLocale: Locale
): Promise<{ budget: Budget; companyName: string; companyAddress: string; serviceLabels: Record<string, string> }> {
  const pdfT = translations[targetLocale] || translations['pt-PT'];
  const tx = createBatchPdfTranslator(targetLocale, pdfT);
  const rawCompName = company.name || 'EMPRESA';

  const [
    companyName,
    companyAddress,
    clientName,
    contactName,
    workLocation,
    validity,
    observations,
    paymentMethod,
    translatedItems,
    translatedServicePairs
  ] = await Promise.all([
    !/^(á|a)trios$/i.test(rawCompName.trim()) ? tx(rawCompName) : Promise.resolve(rawCompName),
    tx(company.address),
    tx(rawBudget.clientName),
    tx(rawBudget.contactName),
    tx(rawBudget.workLocation),
    tx(rawBudget.validity),
    tx(rawBudget.observations),
    tx(rawBudget.paymentMethod),
    Promise.all(
      (rawBudget.items || []).map(async (item) => ({
        ...item,
        description: await tx(item.description),
        unit: await tx(item.unit)
      }))
    ),
    Promise.all(
      (rawBudget.servicesSelected || []).map(async (sId) => {
        const known = getKnownServiceCategoryLabel(sId, targetLocale);
        if (known) return [sId, known] as const;
        return [sId, await tx(sId)] as const;
      })
    )
  ]);

  const serviceLabels: Record<string, string> = {};
  for (const [k, v] of translatedServicePairs) {
    serviceLabels[k] = v;
  }

  return {
    budget: {
      ...rawBudget,
      clientName,
      contactName,
      workLocation,
      validity,
      observations,
      paymentMethod,
      items: translatedItems
    },
    companyName,
    companyAddress,
    serviceLabels
  };
}

export interface PdfExportOptions {
  targetLocale?: Locale;
  currencyCode?: CurrencyCode;
  company: Company;
  activeQrCode?: string;
  autoTranslateContent?: boolean;
  onProgress?: (stage: string) => void;
}

/**
 * Returns localized status string
 */
export function getTranslatedBudgetStatus(status: BudgetStatus, t: Translation): string {
  switch (status) {
    case BudgetStatus.APPROVED:
    case BudgetStatus.COMPLETED:
      return t.statusApproved || 'Aprovado';
    case BudgetStatus.REJECTED:
      return t.statusRejected || 'Rejeitado';
    case BudgetStatus.PENDING:
    default:
      return t.statusPending || 'Pendente';
  }
}

/**
 * Generates and downloads Budget / Commercial Proposal PDF in any of the 9 languages
 */
export async function generateBudgetPDF(rawBudget: Budget, options: PdfExportOptions): Promise<void> {
  const { company, currencyCode = 'EUR', activeQrCode, onProgress } = options;
  const targetLocale: Locale = options.targetLocale || 'pt-PT';
  const pdfT = translations[targetLocale] || translations['pt-PT'];
  const extra = getBudgetPdfExtraStrings(targetLocale);

  if (onProgress) {
    onProgress(`${extra.progressPreparing} ${SUPPORTED_PDF_LANGUAGES.find(l => l.code === targetLocale)?.label || targetLocale}...`);
  }

  let budget = rawBudget;
  let displayCompanyName = company.name || 'EMPRESA';
  let displayCompanyAddress = company.address || '';
  let serviceLabels: Record<string, string> = {};

  if (options.autoTranslateContent) {
    if (onProgress) onProgress(extra.progressTranslating);
    try {
      const translated = await translateBudgetWithCompany(rawBudget, company, targetLocale);
      budget = translated.budget;
      displayCompanyName = translated.companyName;
      displayCompanyAddress = translated.companyAddress;
      serviceLabels = translated.serviceLabels;
    } catch (e) {
      console.warn('Erro na tradução automática, usando dados originais:', e);
    }
  }

  if (onProgress) onProgress(extra.progressFormatting);

  const doc = new jsPDF();
  const pdfFont = await registerUnicodePdfFonts(doc, targetLocale);
  const tableHooks = getComplexScriptAutoTableHooks();
  const colors = getPdfColors(company.pdfTemplate);
  const currencyInfo = CURRENCIES[currencyCode] || CURRENCIES['EUR'];
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const usableWidth = pageWidth - margin * 2;

  // Dynamic Footer on Every Page
  const addFooter = (pdfDoc: jsPDF, pageNumber: number, totalPages: number) => {
    if (activeQrCode && activeQrCode.length > 50) {
      try {
        const qrFormat = activeQrCode.toLowerCase().includes('image/png') ? 'PNG' : 'JPEG';
        const qrSize = 14;
        const qrX = pageWidth - margin - qrSize;
        const qrY = pageHeight - 28;
        pdfDoc.addImage(activeQrCode, qrFormat, qrX, qrY, qrSize, qrSize, undefined, 'FAST');

        drawPdfText(pdfDoc, extra.certBadge, qrX - 2.5, qrY + 5.5, {
          fontName: pdfFont,
          fontSize: 5.8,
          fontStyle: 'bold',
          color: [71, 85, 105],
          align: 'right'
        });
        drawPdfText(pdfDoc, pdfT.scanMe || 'SCAN', qrX - 2.5, qrY + 9.8, {
          fontName: pdfFont,
          fontSize: 5.2,
          color: [148, 163, 184],
          align: 'right'
        });
      } catch {}
    }

    const dateFormatted = new Date().toLocaleDateString(targetLocale);
    const footerText = `${extra.budgetFooterPrefix} ${dateFormatted}`;
    drawPdfText(pdfDoc, footerText, pageWidth / 2 - 4, pageHeight - 6, {
      fontName: pdfFont,
      fontSize: 6.8,
      fontStyle: 'italic',
      color: [148, 163, 184],
      align: 'center'
    });
    drawPdfText(pdfDoc, `${pageNumber} / ${totalPages}`, pageWidth - margin, pageHeight - 6, {
      fontName: pdfFont,
      fontSize: 7,
      fontStyle: 'italic',
      color: [148, 163, 184],
      align: 'right'
    });
  };

  // 1. TOP BRAND ACCENT BAR
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
  doc.rect(0, 0, pageWidth, 4.5, 'F');

  // 2. HEADER: COMPANY IDENTITY (LEFT)
  let companyX = margin;
  if (company.logo && company.logo.length > 50) {
    try {
      const format = company.logo.toLowerCase().includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(company.logo, format, margin, 8, 45, 35, undefined, 'FAST');
      companyX = margin + 48;
    } catch {}
  }

  const maxCompanyW = Math.max(45, 130 - companyX);
  const compNameLines = drawPdfText(doc, displayCompanyName.toUpperCase(), companyX, 15.5, {
    fontName: pdfFont,
    fontSize: 17.5,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: maxCompanyW
  });

  let companyY = 15.5 + Math.max(1, compNameLines) * 6.5;
  if (company.nif) {
    drawPdfText(doc, `${pdfT.nifLabel || 'NIF'}: ${company.nif}`, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 9.2,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += 4.6;
  }
  drawPdfText(doc, company.email, companyX, companyY, {
    fontName: pdfFont,
    fontSize: 9.2,
    color: [100, 116, 139],
    maxWidth: maxCompanyW
  });
  companyY += 4.6;
  if (company.phone) {
    drawPdfText(doc, `${pdfT.phone}: ${company.phone}`, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 9.2,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += 4.6;
  }
  if (displayCompanyAddress) {
    const addrLines = drawPdfText(doc, displayCompanyAddress, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 8.8,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += Math.max(1, addrLines) * 4.4;
  }
  if (company.website) {
    companyY += 1;
    const formattedWeb =
      company.website.toLowerCase().startsWith('http') ||
      company.website.toLowerCase().startsWith('site') ||
      company.website.toLowerCase().startsWith('www')
        ? company.website
        : `${pdfT.websiteLabel || 'Site'}: ${company.website}`;
    drawPdfText(doc, formattedWeb, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 8.5,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += 4.5;
  }

  // 3. HEADER: BUDGET INFO CARD (RIGHT)
  const cardX = 135;
  const cardW = 60;
  const cardH = 42;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(cardX, 10, cardW, cardH, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240).setLineWidth(0.3);
  doc.roundedRect(cardX, 10, cardW, cardH, 2, 2, 'S');
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
  doc.rect(cardX, 10, 1.5, cardH, 'F');

  const isApproved = budget.status === BudgetStatus.APPROVED || budget.status === BudgetStatus.COMPLETED;
  const pdfDocTitle = isApproved ? (pdfT.orderSingle || 'Pedido') : (pdfT.budgetSingle || 'Orçamento');

  let cardLineY = 16.5;
  drawPdfText(doc, pdfDocTitle.toUpperCase(), cardX + 5, cardLineY, {
    fontName: pdfFont,
    fontSize: 7.5,
    fontStyle: 'bold',
    color: [colors.primary[0], colors.primary[1], colors.primary[2]],
    maxWidth: cardW - 7
  });
  cardLineY += 6.2;

  drawPdfText(doc, `#${budget.id.toUpperCase()}`, cardX + 5, cardLineY, {
    fontName: pdfFont,
    fontSize: 10.8,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: cardW - 7
  });
  cardLineY += 6;

  drawPdfText(doc, `${pdfT.date}: ${new Date(budget.createdAt).toLocaleDateString(targetLocale)}`, cardX + 5, cardLineY, {
    fontName: pdfFont,
    fontSize: 7.2,
    color: [100, 116, 139],
    maxWidth: cardW - 7
  });
  cardLineY += 5.2;

  if (budget.validity) {
    drawPdfText(doc, `${pdfT.estimateValidity}: ${budget.validity}`, cardX + 5, cardLineY, {
      fontName: pdfFont,
      fontSize: 7.2,
      color: [100, 116, 139],
      maxWidth: cardW - 7
    });
    cardLineY += 5.2;
  }

  const statusLabelText = `${pdfT.budgetStatusLabel || 'Estado'}: `;
  drawPdfText(doc, statusLabelText, cardX + 5, cardLineY, {
    fontName: pdfFont,
    fontSize: 7.2,
    color: [100, 116, 139]
  });

  const statusLabelWidth = measurePdfTextWidth(doc, statusLabelText, pdfFont, 7.2, 'normal');
  const statusColor: [number, number, number] = isApproved
    ? [16, 185, 129]
    : budget.status === BudgetStatus.REJECTED
      ? [239, 68, 68]
      : [245, 158, 11];
  const statusText = getTranslatedBudgetStatus(budget.status, pdfT);
  drawPdfText(doc, statusText, cardX + 5 + statusLabelWidth + 0.8, cardLineY, {
    fontName: pdfFont,
    fontSize: 7.2,
    fontStyle: 'bold',
    color: statusColor,
    maxWidth: Math.max(16, cardW - 7 - statusLabelWidth)
  });

  // 4. SIDE-BY-SIDE PANELS (CLIENTS & PROJECT DETAILS)
  const panelY = Math.max(56, companyY + 4);
  const panelW = 87;
  const panelH = 48;

  // --- LEFT CARD: CLIENT SPECIFICATIONS ---
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, panelY, panelW, panelH, 2, 2, 'F');
  doc.setDrawColor(241, 245, 249).setLineWidth(0.2);
  doc.roundedRect(margin, panelY, panelW, panelH, 2, 2, 'S');

  drawPdfText(doc, (pdfT.clientIdentification || 'Identificação do Cliente').toUpperCase(), margin + 5, panelY + 6, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [100, 116, 139],
    maxWidth: panelW - 10
  });
  doc.setDrawColor(226, 232, 240).line(margin + 5, panelY + 8.5, margin + panelW - 5, panelY + 8.5);

  const clientNameLines = drawPdfText(doc, budget.clientName || '-', margin + 5, panelY + 14.5, {
    fontName: pdfFont,
    fontSize: 9.2,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: panelW - 10
  });

  let clientRowY = panelY + 14.5 + Math.max(1, clientNameLines) * 5;
  drawPdfText(doc, `${pdfT.contactName}: ${budget.contactName || '-'}`, margin + 5, clientRowY, {
    fontName: pdfFont,
    fontSize: 8,
    color: [71, 85, 105],
    maxWidth: panelW - 10
  });
  clientRowY += 4.8;
  drawPdfText(doc, `${pdfT.phone}: ${budget.contactPhone || '-'}`, margin + 5, clientRowY, {
    fontName: pdfFont,
    fontSize: 8,
    color: [71, 85, 105],
    maxWidth: panelW - 10
  });
  clientRowY += 4.8;
  if (budget.clientNif) {
    drawPdfText(doc, `${pdfT.clientNif || 'NIF'}: ${budget.clientNif}`, margin + 5, clientRowY, {
      fontName: pdfFont,
      fontSize: 8,
      color: [71, 85, 105],
      maxWidth: panelW - 10
    });
  }

  // --- RIGHT CARD: PROJECT DETAILS & SERVICES ---
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(108, panelY, panelW, panelH, 2, 2, 'F');
  doc.setDrawColor(241, 245, 249).setLineWidth(0.2);
  doc.roundedRect(108, panelY, panelW, panelH, 2, 2, 'S');

  drawPdfText(doc, (pdfT.workLocation || 'Local da Obra').toUpperCase(), 113, panelY + 6, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [100, 116, 139],
    maxWidth: panelW - 10
  });
  doc.setDrawColor(226, 232, 240).line(113, panelY + 8.5, 108 + panelW - 5, panelY + 8.5);

  const workLocAddress = [budget.workLocation, budget.workNumber].filter(Boolean).join(', ') || '-';
  const locLinesCount = drawPdfText(doc, workLocAddress, 113, panelY + 14.5, {
    fontName: pdfFont,
    fontSize: 8,
    color: [15, 23, 42],
    maxWidth: 77
  });

  let siteRowY = panelY + 14.5 + Math.max(1, locLinesCount) * 4.4;
  if (budget.workPostalCode) {
    drawPdfText(doc, budget.workPostalCode, 113, siteRowY, {
      fontName: pdfFont,
      fontSize: 8,
      color: [71, 85, 105],
      maxWidth: 77
    });
    siteRowY += 4.5;
  }

  // Responsive Pill Badges for Services
  if (budget.servicesSelected && budget.servicesSelected.length > 0) {
    drawPdfText(doc, pdfT.servicesToPerform || 'Serviços a realizar:', 113, siteRowY + 1.5, {
      fontName: pdfFont,
      fontSize: 6.5,
      fontStyle: 'bold',
      color: [100, 116, 139],
      maxWidth: 77
    });

    let pillX = 113;
    let pillY = siteRowY + 7.2;

    budget.servicesSelected.forEach((serviceId) => {
      const label = String(
        serviceLabels[serviceId] ||
        getKnownServiceCategoryLabel(serviceId, targetLocale) ||
        pdfT[`service_${serviceId}` as keyof typeof pdfT] ||
        serviceId
      );
      const textWidth = measurePdfTextWidth(doc, label, pdfFont, 6.5, 'bold');
      const pillW = textWidth + 6;

      if (pillX + pillW > 108 + panelW - 4) {
        pillX = 113;
        pillY += 6;
      }

      if (pillY < panelY + panelH - 1.5) {
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(pillX, pillY - 4.3, pillW, 5.5, 1, 1, 'F');
        drawPdfText(doc, label, pillX + 3, pillY - 0.5, {
          fontName: pdfFont,
          fontSize: 6.5,
          fontStyle: 'bold',
          color: [colors.primary[0], colors.primary[1], colors.primary[2]]
        });
        pillX += pillW + 2.5;
      }
    });
  }

  // 5. ITEMIZED SERVICES TABLE
  autoTable(doc, {
    startY: panelY + panelH + 7,
    head: [[
      pdfT.description,
      pdfT.quantity,
      pdfT.unitPrice,
      pdfT.unit,
      pdfT.total
    ]],
    body: budget.items.map((i) => [
      i.description,
      String(i.quantity),
      `${(i.pricePerUnit * currencyInfo.rate).toFixed(2)} ${currencyInfo.code}`,
      i.unit,
      `${(i.total * currencyInfo.rate).toFixed(2)} ${currencyInfo.code}`
    ]),
    theme: 'grid',
    styles: {
      fontSize: 8,
      font: pdfFont,
      cellPadding: 3.5
    },
    headStyles: {
      fillColor: colors.primary as any,
      textColor: [255, 255, 255],
      font: pdfFont,
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
      valign: 'middle'
    },
    bodyStyles: {
      textColor: [71, 85, 105],
      lineColor: [241, 245, 249]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 'auto', halign: 'left' },
      1: { halign: 'center', cellWidth: 16 },
      2: { halign: 'right', cellWidth: 26 },
      3: { halign: 'center', cellWidth: 18 },
      4: { halign: 'right', cellWidth: 26 }
    },
    margin: { left: margin, right: margin, bottom: 22 },
    ...tableHooks
  });

  // 6. TOTALS & LOWER MEMORANDUM SECTION
  const finalY = (doc as any).lastAutoTable?.finalY || 120;
  let sumY = finalY + 12;
  if (sumY + 50 > pageHeight - 20) {
    doc.addPage();
    sumY = 25;
  }

  const subTotal = budget.items.reduce((s, i) => s + i.total, 0);
  const ivaVal = budget.includeIva ? (subTotal * budget.ivaPercentage) / 100 : 0;
  const grandTotal = subTotal + ivaVal;

  // --- LEFT COLUMN: OBSERVATIONS & REMARKS ---
  if (budget.observations) {
    const obsLines = measurePdfTextLines(doc, budget.observations, pdfFont, 7.5, 'normal', 101);
    const obsHeight = Math.max(1, obsLines.length) * 4.5 + 11;

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, sumY - 4, 110, obsHeight, 1.5, 1.5, 'F');
    doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.rect(15, sumY - 4, 1.2, obsHeight, 'F');

    drawPdfText(doc, (pdfT.observationsLabel || 'Observações').toUpperCase(), 19, sumY + 0.5, {
      fontName: pdfFont,
      fontSize: 7.5,
      fontStyle: 'bold',
      color: [colors.primary[0], colors.primary[1], colors.primary[2]],
      maxWidth: 101
    });

    drawPdfText(doc, budget.observations, 19, sumY + 5.5, {
      fontName: pdfFont,
      fontSize: 7.5,
      color: [100, 116, 139],
      maxWidth: 101
    });
  }

  // --- RIGHT COLUMN: TOTALS ---
  let rightY = sumY;
  drawPdfText(doc, pdfT.subtotal, 135, rightY, {
    fontName: pdfFont,
    fontSize: 8,
    color: [100, 116, 139]
  });
  drawPdfText(doc, `${(subTotal * currencyInfo.rate).toFixed(2)} ${currencyInfo.code}`, 195, rightY, {
    fontName: pdfFont,
    fontSize: 8.5,
    fontStyle: 'bold',
    color: [15, 23, 42],
    align: 'right'
  });

  rightY += 5.5;

  if (budget.includeIva) {
    drawPdfText(doc, `${pdfT.ivaValue} (${budget.ivaPercentage}%):`, 135, rightY, {
      fontName: pdfFont,
      fontSize: 8,
      color: [100, 116, 139]
    });
    drawPdfText(doc, `${(ivaVal * currencyInfo.rate).toFixed(2)} ${currencyInfo.code}`, 195, rightY, {
      fontName: pdfFont,
      fontSize: 8.5,
      fontStyle: 'bold',
      color: [15, 23, 42],
      align: 'right'
    });
    rightY += 5.5;
  }

  // Executive Total Badge
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(135, rightY, 60, 14, 1.5, 1.5, 'F');

  drawPdfText(doc, pdfT.total.toUpperCase(), 141, rightY + 5.5, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [255, 255, 255]
  });

  drawPdfText(doc, `${(grandTotal * currencyInfo.rate).toFixed(2)} ${currencyInfo.code}`, 189, rightY + 9.2, {
    fontName: pdfFont,
    fontSize: 12.2,
    fontStyle: 'bold',
    color: [255, 255, 255],
    align: 'right'
  });

  rightY += 14;

  if (budget.paymentMethod) {
    const pmLines = measurePdfTextLines(doc, budget.paymentMethod, pdfFont, 7.5, 'normal', 52);
    const pmHeight = Math.max(1, pmLines.length) * 4.5 + 11;
    const pmY = rightY + 6;

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(135, pmY - 4, 60, pmHeight, 1.5, 1.5, 'F');
    doc.setFillColor(100, 116, 139);
    doc.rect(135, pmY - 4, 1.2, pmHeight, 'F');

    drawPdfText(doc, (pdfT.paymentMethodLabel || 'Método de Pagamento').toUpperCase(), 139, pmY + 0.5, {
      fontName: pdfFont,
      fontSize: 7,
      fontStyle: 'bold',
      color: [15, 23, 42],
      maxWidth: 52
    });

    drawPdfText(doc, budget.paymentMethod, 139, pmY + 5.2, {
      fontName: pdfFont,
      fontSize: 7.5,
      color: [71, 85, 105],
      maxWidth: 52
    });
  }

  // 7. DRAW FOOTER WITH QR CODE ON ALL PAGES
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addFooter(doc, i, totalPages);
  }

  // 8. SAVE DOCUMENT
  const fileNamePrefix = isApproved ? 'Atrios_Pedido' : 'Atrios_Orcamento';
  const langSuffix = targetLocale.split('-')[0].toUpperCase();
  const safeClient = normalizeForPdf(rawBudget.clientName || 'Cliente').replace(/[^a-zA-Z0-9]+/g, '_');
  doc.save(`${fileNamePrefix}_${safeClient}_${budget.id}_${langSuffix}.pdf`);

  if (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y') {
    ReactGA.event({
      category: 'Export',
      action: 'Download Budget PDF',
      label: `${rawBudget.clientName} (${targetLocale})`
    });
  }
}

/**
 * Generates and downloads Service Order (Ordem de Serviço) PDF in any of the 9 languages
 */
export async function generateServiceOrderPDF(rawBudget: Budget, options: PdfExportOptions): Promise<void> {
  const { company, activeQrCode, onProgress } = options;
  const targetLocale: Locale = options.targetLocale || 'pt-PT';
  const pdfT = translations[targetLocale] || translations['pt-PT'];
  const extra = getBudgetPdfExtraStrings(targetLocale);

  if (onProgress) {
    onProgress(`${extra.progressPreparing} ${SUPPORTED_PDF_LANGUAGES.find(l => l.code === targetLocale)?.label || targetLocale}...`);
  }

  let budget = rawBudget;
  let displayCompanyName = company.name || 'EMPRESA';
  let displayCompanyAddress = company.address || '';
  let serviceLabels: Record<string, string> = {};

  if (options.autoTranslateContent) {
    if (onProgress) onProgress(extra.progressTranslating);
    try {
      const translated = await translateBudgetWithCompany(rawBudget, company, targetLocale);
      budget = translated.budget;
      displayCompanyName = translated.companyName;
      displayCompanyAddress = translated.companyAddress;
      serviceLabels = translated.serviceLabels;
    } catch (e) {
      console.warn('Erro na tradução automática da OS:', e);
    }
  }

  if (onProgress) onProgress(extra.progressFormatting);

  const doc = new jsPDF();
  const pdfFont = await registerUnicodePdfFonts(doc, targetLocale);
  const tableHooks = getComplexScriptAutoTableHooks();
  const colors = getPdfColors(company.pdfTemplate);
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const usableWidth = pageWidth - margin * 2;

  const addFooter = (pdfDoc: jsPDF, pageNumber: number, totalPages: number) => {
    if (activeQrCode && activeQrCode.length > 50) {
      try {
        const qrFormat = activeQrCode.toLowerCase().includes('image/png') ? 'PNG' : 'JPEG';
        const qrSize = 14;
        const qrX = pageWidth - margin - qrSize;
        const qrY = pageHeight - 28;
        pdfDoc.addImage(activeQrCode, qrFormat, qrX, qrY, qrSize, qrSize, undefined, 'FAST');

        drawPdfText(pdfDoc, extra.certBadge, qrX - 2.5, qrY + 5.5, {
          fontName: pdfFont,
          fontSize: 5.8,
          fontStyle: 'bold',
          color: [71, 85, 105],
          align: 'right'
        });
        drawPdfText(pdfDoc, pdfT.scanMe || 'SCAN', qrX - 2.5, qrY + 9.8, {
          fontName: pdfFont,
          fontSize: 5.2,
          color: [148, 163, 184],
          align: 'right'
        });
      } catch {}
    }

    const footerText = `${extra.osFooterPrefix} ${new Date().toLocaleDateString(targetLocale)}`;
    drawPdfText(pdfDoc, footerText, pageWidth / 2 - 4, pageHeight - 6, {
      fontName: pdfFont,
      fontSize: 6.8,
      fontStyle: 'italic',
      color: [148, 163, 184],
      align: 'center'
    });
    drawPdfText(pdfDoc, `${pageNumber} / ${totalPages}`, pageWidth - margin, pageHeight - 6, {
      fontName: pdfFont,
      fontSize: 7,
      fontStyle: 'italic',
      color: [148, 163, 184],
      align: 'right'
    });
  };

  // 1. TOP ACCENT BAR
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
  doc.rect(0, 0, pageWidth, 4.5, 'F');

  // 2. HEADER: COMPANY IDENTITY
  let companyX = margin;
  if (company.logo && company.logo.length > 50) {
    try {
      const format = company.logo.toLowerCase().includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(company.logo, format, margin, 8, 45, 35, undefined, 'FAST');
      companyX = margin + 48;
    } catch {}
  }

  const maxCompanyW = Math.max(45, 130 - companyX);
  const compNameLines = drawPdfText(doc, displayCompanyName.toUpperCase(), companyX, 15.5, {
    fontName: pdfFont,
    fontSize: 17.5,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: maxCompanyW
  });

  let companyY = 15.5 + Math.max(1, compNameLines) * 6.5;
  if (company.nif) {
    drawPdfText(doc, `${pdfT.nifLabel || 'NIF'}: ${company.nif}`, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 9.2,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += 4.6;
  }
  drawPdfText(doc, company.email, companyX, companyY, {
    fontName: pdfFont,
    fontSize: 9.2,
    color: [100, 116, 139],
    maxWidth: maxCompanyW
  });
  companyY += 4.6;
  if (company.phone) {
    drawPdfText(doc, `${pdfT.phone}: ${company.phone}`, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 9.2,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += 4.6;
  }
  if (displayCompanyAddress) {
    const addrLines = drawPdfText(doc, displayCompanyAddress, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 8.8,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += Math.max(1, addrLines) * 4.4;
  }
  if (company.website) {
    companyY += 1;
    const formattedWeb =
      company.website.toLowerCase().startsWith('http') ||
      company.website.toLowerCase().startsWith('site') ||
      company.website.toLowerCase().startsWith('www')
        ? company.website
        : `${pdfT.websiteLabel || 'Site'}: ${company.website}`;
    drawPdfText(doc, formattedWeb, companyX, companyY, {
      fontName: pdfFont,
      fontSize: 8.5,
      color: [100, 116, 139],
      maxWidth: maxCompanyW
    });
    companyY += 4.5;
  }

  // 3. HEADER: OS DETAILS CARD
  const cardX = 135;
  const cardW = 60;
  const cardH = 40;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(cardX, 10, cardW, cardH, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240).setLineWidth(0.3);
  doc.roundedRect(cardX, 10, cardW, cardH, 2, 2, 'S');
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
  doc.rect(cardX, 10, 1.5, cardH, 'F');

  const osTitle = pdfT.serviceOrderTitle || pdfT.orderSingle || 'Ordem de Serviço';
  drawPdfText(doc, osTitle.toUpperCase(), cardX + 5, 16.5, {
    fontName: pdfFont,
    fontSize: 7.5,
    fontStyle: 'bold',
    color: [colors.primary[0], colors.primary[1], colors.primary[2]],
    maxWidth: cardW - 7
  });

  drawPdfText(doc, `#OS-${budget.id.toUpperCase()}`, cardX + 5, 22.8, {
    fontName: pdfFont,
    fontSize: 10.8,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: cardW - 7
  });

  drawPdfText(doc, `${pdfT.date}: ${new Date().toLocaleDateString(targetLocale)}`, cardX + 5, 29, {
    fontName: pdfFont,
    fontSize: 7.2,
    color: [100, 116, 139],
    maxWidth: cardW - 7
  });

  const statusLabelText = `${pdfT.budgetStatusLabel || 'Estado'}: `;
  drawPdfText(doc, statusLabelText, cardX + 5, 34.8, {
    fontName: pdfFont,
    fontSize: 7.2,
    color: [100, 116, 139]
  });

  const statusLabelWidth = measurePdfTextWidth(doc, statusLabelText, pdfFont, 7.2, 'normal');
  const isApproved = budget.status === BudgetStatus.APPROVED || budget.status === BudgetStatus.COMPLETED;
  const statusColor: [number, number, number] = isApproved
    ? [16, 185, 129]
    : budget.status === BudgetStatus.REJECTED
      ? [239, 68, 68]
      : [245, 158, 11];
  const statusText = getTranslatedBudgetStatus(budget.status, pdfT);
  drawPdfText(doc, statusText, cardX + 5 + statusLabelWidth + 0.8, 34.8, {
    fontName: pdfFont,
    fontSize: 7.2,
    fontStyle: 'bold',
    color: statusColor,
    maxWidth: Math.max(16, cardW - 7 - statusLabelWidth)
  });

  // 4. SIDE-BY-SIDE PANELS
  const panelY = Math.max(56, companyY + 4);
  const panelW = 87;
  const panelH = 48;

  // --- LEFT CARD: CLIENT SPECS ---
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, panelY, panelW, panelH, 2, 2, 'F');
  doc.setDrawColor(241, 245, 249).setLineWidth(0.2);
  doc.roundedRect(margin, panelY, panelW, panelH, 2, 2, 'S');

  drawPdfText(doc, (pdfT.contactInfoLabel || pdfT.clientIdentification || 'Dados do Cliente').toUpperCase(), margin + 5, panelY + 6, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [100, 116, 139],
    maxWidth: panelW - 10
  });
  doc.setDrawColor(226, 232, 240).line(margin + 5, panelY + 8.5, margin + panelW - 5, panelY + 8.5);

  const clientNameLines = drawPdfText(doc, budget.clientName || '-', margin + 5, panelY + 14.5, {
    fontName: pdfFont,
    fontSize: 9.2,
    fontStyle: 'bold',
    color: [15, 23, 42],
    maxWidth: panelW - 10
  });

  let clientRowY = panelY + 14.5 + Math.max(1, clientNameLines) * 5;
  drawPdfText(doc, `${pdfT.contactName}: ${budget.contactName || '-'}`, margin + 5, clientRowY, {
    fontName: pdfFont,
    fontSize: 8,
    color: [71, 85, 105],
    maxWidth: panelW - 10
  });
  clientRowY += 4.8;
  drawPdfText(doc, `${pdfT.phone}: ${budget.contactPhone || '-'}`, margin + 5, clientRowY, {
    fontName: pdfFont,
    fontSize: 8,
    color: [71, 85, 105],
    maxWidth: panelW - 10
  });
  clientRowY += 4.8;
  if (budget.clientNif) {
    drawPdfText(doc, `${pdfT.clientNif || 'NIF'}: ${budget.clientNif}`, margin + 5, clientRowY, {
      fontName: pdfFont,
      fontSize: 8,
      color: [71, 85, 105],
      maxWidth: panelW - 10
    });
  }

  // --- RIGHT CARD: WORK SITE ---
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(108, panelY, panelW, panelH, 2, 2, 'F');
  doc.setDrawColor(241, 245, 249).setLineWidth(0.2);
  doc.roundedRect(108, panelY, panelW, panelH, 2, 2, 'S');

  drawPdfText(doc, (pdfT.workLocation || 'Local da Obra').toUpperCase(), 113, panelY + 6, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [100, 116, 139],
    maxWidth: panelW - 10
  });
  doc.setDrawColor(226, 232, 240).line(113, panelY + 8.5, 108 + panelW - 5, panelY + 8.5);

  const workLocAddress = [budget.workLocation, budget.workNumber].filter(Boolean).join(', ') || '-';
  const locLinesCount = drawPdfText(doc, workLocAddress, 113, panelY + 14.5, {
    fontName: pdfFont,
    fontSize: 8,
    color: [15, 23, 42],
    maxWidth: 77
  });

  let siteRowY = panelY + 14.5 + Math.max(1, locLinesCount) * 4.4;
  if (budget.workPostalCode) {
    drawPdfText(doc, budget.workPostalCode, 113, siteRowY, {
      fontName: pdfFont,
      fontSize: 8,
      color: [71, 85, 105],
      maxWidth: 77
    });
    siteRowY += 4.5;
  }

  if (budget.servicesSelected && budget.servicesSelected.length > 0) {
    drawPdfText(doc, pdfT.servicesToPerform || 'Serviços a realizar:', 113, siteRowY + 1.5, {
      fontName: pdfFont,
      fontSize: 6.5,
      fontStyle: 'bold',
      color: [100, 116, 139],
      maxWidth: 77
    });

    let pillX = 113;
    let pillY = siteRowY + 7.2;

    budget.servicesSelected.forEach((serviceId) => {
      const label = String(
        serviceLabels[serviceId] ||
        getKnownServiceCategoryLabel(serviceId, targetLocale) ||
        pdfT[`service_${serviceId}` as keyof typeof pdfT] ||
        serviceId
      );
      const textWidth = measurePdfTextWidth(doc, label, pdfFont, 6.5, 'bold');
      const pillW = textWidth + 6;

      if (pillX + pillW > 108 + panelW - 4) {
        pillX = 113;
        pillY += 6;
      }

      if (pillY < panelY + panelH - 1.5) {
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(pillX, pillY - 4.3, pillW, 5.5, 1, 1, 'F');
        drawPdfText(doc, label, pillX + 3, pillY - 0.5, {
          fontName: pdfFont,
          fontSize: 6.5,
          fontStyle: 'bold',
          color: [colors.primary[0], colors.primary[1], colors.primary[2]]
        });
        pillX += pillW + 2.5;
      }
    });
  }

  // 5. MATERIALS & TASKS TABLE
  autoTable(doc, {
    startY: panelY + panelH + 7,
    head: [[
      pdfT.description,
      pdfT.quantity,
      pdfT.unit
    ]],
    body: budget.items.map((i) => [
      i.description,
      String(i.quantity),
      i.unit
    ]),
    theme: 'grid',
    styles: {
      fontSize: 8,
      font: pdfFont,
      cellPadding: 3.5
    },
    headStyles: {
      fillColor: colors.primary as any,
      textColor: [255, 255, 255],
      font: pdfFont,
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'center',
      valign: 'middle'
    },
    bodyStyles: {
      textColor: [71, 85, 105],
      lineColor: [241, 245, 249]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 'auto', halign: 'left' },
      1: { halign: 'center', cellWidth: 22 },
      2: { halign: 'center', cellWidth: 26 }
    },
    margin: { left: margin, right: margin, bottom: 22 },
    ...tableHooks
  });

  // 6. TECHNICAL OBSERVATIONS
  const finalY = (doc as any).lastAutoTable?.finalY || 120;
  let obsY = finalY + 12;

  if (budget.observations) {
    const obsLines = measurePdfTextLines(doc, budget.observations, pdfFont, 8, 'normal', usableWidth - 10);
    const obsHeight = Math.max(1, obsLines.length) * 4.5 + 11;

    if (obsY + obsHeight + 6 > pageHeight - 20) {
      doc.addPage();
      obsY = 25;
    }
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(15, obsY - 4, usableWidth, obsHeight, 1.5, 1.5, 'F');
    doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.rect(15, obsY - 4, 1.2, obsHeight, 'F');

    drawPdfText(doc, (pdfT.observationsLabel || 'Observações Técnicas').toUpperCase(), 20, obsY + 0.5, {
      fontName: pdfFont,
      fontSize: 7.5,
      fontStyle: 'bold',
      color: [colors.primary[0], colors.primary[1], colors.primary[2]],
      maxWidth: usableWidth - 10
    });

    drawPdfText(doc, budget.observations, 20, obsY + 5.5, {
      fontName: pdfFont,
      fontSize: 8,
      color: [100, 116, 139],
      maxWidth: usableWidth - 10
    });

    obsY += obsHeight + 6;
  }

  // 7. SIGNATURE FIELDS
  let sigY = obsY + 14;
  if (sigY + 36 > pageHeight - 20) {
    doc.addPage();
    sigY = 35;
  }

  doc.setDrawColor(226, 232, 240).setLineWidth(0.4);
  doc.line(margin + 5, sigY, margin + 70, sigY);
  doc.line(pageWidth - margin - 70, sigY, pageWidth - margin - 5, sigY);

  drawPdfText(doc, extra.techSignature, margin + 37.5, sigY + 5, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [100, 116, 139],
    align: 'center'
  });
  drawPdfText(doc, extra.clientSignature, pageWidth - margin - 37.5, sigY + 5, {
    fontName: pdfFont,
    fontSize: 7,
    fontStyle: 'bold',
    color: [100, 116, 139],
    align: 'center'
  });

  drawPdfText(doc, extra.techDeclaration, margin + 37.5, sigY + 9.2, {
    fontName: pdfFont,
    fontSize: 6,
    color: [148, 163, 184],
    align: 'center',
    maxWidth: 68
  });
  drawPdfText(doc, extra.clientDeclaration, pageWidth - margin - 37.5, sigY + 9.2, {
    fontName: pdfFont,
    fontSize: 6,
    color: [148, 163, 184],
    align: 'center',
    maxWidth: 68
  });

  // 8. FOOTER WITH QR CODE
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addFooter(doc, i, totalPages);
  }

  const langSuffix = targetLocale.split('-')[0].toUpperCase();
  const safeClient = normalizeForPdf(rawBudget.clientName || 'Cliente').replace(/[^a-zA-Z0-9]+/g, '_');
  doc.save(`OS_${safeClient}_${budget.id}_${langSuffix}.pdf`);

  if (import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-L75RSF4D1Y') {
    ReactGA.event({
      category: 'Export',
      action: 'Download OS PDF',
      label: `${rawBudget.clientName} (${targetLocale})`
    });
  }
}
