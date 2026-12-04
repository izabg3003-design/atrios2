import jsPDF from 'jspdf';
import { CellHookData } from 'jspdf-autotable';
import { Locale } from '../translations';

export const PDF_UNICODE_FONT = 'LiberationSans';

interface CachedFontFiles {
  regular: string;
  bold: string;
  italic: string;
}

let cachedFontFiles: CachedFontFiles | null = null;
let fontLoadPromise: Promise<CachedFontFiles | null> | null = null;
let complexFontsPromise: Promise<void> | null = null;

const COMPLEX_SCRIPT_REGEX = /[\u0900-\u097F\u0980-\u09FF\u0600-\u06FF\u4E00-\u9FFF]/;

export function hasComplexScript(text?: string | null): boolean {
  if (!text) return false;
  return COMPLEX_SCRIPT_REGEX.test(text);
}

async function loadFontFiles(): Promise<CachedFontFiles | null> {
  if (cachedFontFiles) return cachedFontFiles;
  if (!fontLoadPromise) {
    fontLoadPromise = (async () => {
      try {
        const mod = await import('./pdfFontsData');
        if (mod?.LIBERATION_SANS_FONTS?.regular && mod?.LIBERATION_SANS_FONTS?.bold && mod?.LIBERATION_SANS_FONTS?.italic) {
          cachedFontFiles = mod.LIBERATION_SANS_FONTS;
          return cachedFontFiles;
        }
        throw new Error('Bundled font data incomplete');
      } catch (err) {
        console.warn('[pdfUnicodeHelper] Could not load bundled LiberationSans TTF fonts, falling back to helvetica:', err);
        fontLoadPromise = null;
        return null;
      }
    })();
  }
  return fontLoadPromise;
}

export async function ensureComplexScriptFontsLoaded(locale?: Locale): Promise<void> {
  if (typeof document === 'undefined') return;
  const short = (locale || '').split('-')[0].toLowerCase();
  if (short !== 'hi' && short !== 'bn') {
    return;
  }
  if (!complexFontsPromise) {
    complexFontsPromise = (async () => {
      try {
        const linkId = 'atrios-pdf-indic-fonts';
        if (!document.getElementById(linkId)) {
          const link = document.createElement('link');
          link.id = linkId;
          link.rel = 'stylesheet';
          link.href =
            'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&display=swap';
          document.head.appendChild(link);
        }
        if ('fonts' in document) {
          await Promise.race([
            Promise.all([
              document.fonts.load('400 16px "Noto Sans Devanagari"', 'अकखग'),
              document.fonts.load('700 16px "Noto Sans Devanagari"', 'अकखग'),
              document.fonts.load('400 16px "Noto Sans Bengali"', 'অকখগ'),
              document.fonts.load('700 16px "Noto Sans Bengali"', 'অকখগ')
            ]),
            new Promise((resolve) => setTimeout(resolve, 3500))
          ]);
        }
      } catch {
        // Fallback to OS system fonts silently
      }
    })();
  }
  await complexFontsPromise;
}

export async function registerUnicodePdfFonts(doc: jsPDF, locale?: Locale): Promise<string> {
  const [fonts] = await Promise.all([
    loadFontFiles(),
    ensureComplexScriptFontsLoaded(locale)
  ]);

  if (!fonts) {
    return 'helvetica';
  }

  try {
    doc.addFileToVFS('LiberationSans-Regular.ttf', fonts.regular);
    doc.addFont('LiberationSans-Regular.ttf', PDF_UNICODE_FONT, 'normal', 'Identity-H');

    doc.addFileToVFS('LiberationSans-Bold.ttf', fonts.bold);
    doc.addFont('LiberationSans-Bold.ttf', PDF_UNICODE_FONT, 'bold', 'Identity-H');
    doc.addFont('LiberationSans-Bold.ttf', PDF_UNICODE_FONT, 'bolditalic', 'Identity-H');

    doc.addFileToVFS('LiberationSans-Italic.ttf', fonts.italic);
    doc.addFont('LiberationSans-Italic.ttf', PDF_UNICODE_FONT, 'italic', 'Identity-H');

    doc.setFont(PDF_UNICODE_FONT, 'normal');
    return PDF_UNICODE_FONT;
  } catch (err) {
    console.warn('[pdfUnicodeHelper] Failed registering Unicode font:', err);
    return 'helvetica';
  }
}

function getCanvasFontFamily(): string {
  return '"Noto Sans Devanagari", "Noto Sans Bengali", "Nirmala UI", "Kohinoor Devanagari", "Mangal", "Vrinda", "Liberation Sans", sans-serif';
}

function measureAndWrapCanvasLines(
  text: string,
  fontSizePt: number,
  fontStyle: 'normal' | 'bold' | 'italic',
  maxWidthMm?: number
): { lines: string[]; maxLineWidthMm: number } {
  const ptToMm = 25.4 / 72;
  const pxPerMm = 12;
  const fontSizePx = fontSizePt * ptToMm * pxPerMm;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { lines: [text], maxLineWidthMm: maxWidthMm || 40 };
  }

  const weight = fontStyle === 'bold' ? '700' : '400';
  const slant = fontStyle === 'italic' ? 'italic ' : '';
  ctx.font = `${slant}${weight} ${fontSizePx}px ${getCanvasFontFamily()}`;

  const rawParagraphs = String(text).split(/\r?\n/);
  const wrapped: string[] = [];
  const maxWidthPx = maxWidthMm ? Math.max(10, maxWidthMm * pxPerMm) : Infinity;

  for (const para of rawParagraphs) {
    if (!para) {
      wrapped.push('');
      continue;
    }
    if (!isFinite(maxWidthPx)) {
      wrapped.push(para);
      continue;
    }
    const words = para.split(/(\s+)/);
    let current = '';
    for (const token of words) {
      const candidate = current + token;
      if (ctx.measureText(candidate).width <= maxWidthPx || current.trim() === '') {
        current = candidate;
      } else {
        wrapped.push(current.trimEnd());
        current = token.trimStart();
      }
    }
    if (current.trim().length > 0 || wrapped.length === 0) {
      wrapped.push(current.trimEnd());
    }
  }

  let widestPx = 0;
  for (const line of wrapped) {
    const w = ctx.measureText(line).width;
    if (w > widestPx) widestPx = w;
  }

  return {
    lines: wrapped,
    maxLineWidthMm: Math.max(2, widestPx / pxPerMm)
  };
}

function renderLinesToPngDataUrl(
  lines: string[],
  fontSizePt: number,
  fontStyle: 'normal' | 'bold' | 'italic',
  colorRgb: [number, number, number],
  align: 'left' | 'center' | 'right',
  targetWidthMm: number
): { dataUrl: string; widthMm: number; heightMm: number; baselineOffsetMm: number } | null {
  if (typeof document === 'undefined' || lines.length === 0) return null;

  const ptToMm = 25.4 / 72;
  const pxPerMm = 12; // ~305 DPI crispness
  const fontSizeMm = fontSizePt * ptToMm;
  const lineHeightMm = fontSizeMm * 1.35;
  const topPadMm = fontSizeMm * 0.25;
  const bottomPadMm = fontSizeMm * 0.35;
  const sidePadMm = 0.5;

  const boxWidthMm = Math.max(2, targetWidthMm + sidePadMm * 2);
  const boxHeightMm = topPadMm + lines.length * lineHeightMm + bottomPadMm;

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(4, Math.ceil(boxWidthMm * pxPerMm));
  canvas.height = Math.max(4, Math.ceil(boxHeightMm * pxPerMm));

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const fontSizePx = fontSizeMm * pxPerMm;
  const weight = fontStyle === 'bold' ? '700' : '400';
  const slant = fontStyle === 'italic' ? 'italic ' : '';

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = `${slant}${weight} ${fontSizePx}px ${getCanvasFontFamily()}`;
  ctx.fillStyle = `rgb(${colorRgb[0]}, ${colorRgb[1]}, ${colorRgb[2]})`;
  ctx.textBaseline = 'alphabetic';

  const firstBaselineMm = topPadMm + fontSizeMm * 0.92;
  let drawX = sidePadMm * pxPerMm;
  if (align === 'center') {
    ctx.textAlign = 'center';
    drawX = canvas.width / 2;
  } else if (align === 'right') {
    ctx.textAlign = 'right';
    drawX = canvas.width - sidePadMm * pxPerMm;
  } else {
    ctx.textAlign = 'left';
  }

  lines.forEach((line, idx) => {
    const ly = (firstBaselineMm + idx * lineHeightMm) * pxPerMm;
    ctx.fillText(line, drawX, ly);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthMm: boxWidthMm,
    heightMm: boxHeightMm,
    baselineOffsetMm: firstBaselineMm
  };
}

export interface DrawPdfTextOptions {
  fontName: string;
  fontSize: number;
  fontStyle?: 'normal' | 'bold' | 'italic';
  color?: [number, number, number];
  align?: 'left' | 'center' | 'right';
  maxWidth?: number;
}

/**
 * Draws text into jsPDF using native Identity-H Unicode TTF for Latin & Cyrillic,
 * and automatic 300-DPI Canvas2D HarfBuzz shaping for complex scripts (Devanagari/Hindi, Bengali, etc.).
 */
export function drawPdfText(
  doc: jsPDF,
  rawText: string | undefined | null,
  x: number,
  y: number,
  opts: DrawPdfTextOptions
): number {
  const text = rawText == null ? '' : String(rawText);
  if (!text) return 0;

  const fontStyle = opts.fontStyle || 'normal';
  const color = opts.color || [15, 23, 42];
  const align = opts.align || 'left';

  if (!hasComplexScript(text)) {
    doc.setFont(opts.fontName, fontStyle);
    doc.setFontSize(opts.fontSize);
    doc.setTextColor(color[0], color[1], color[2]);

    if (opts.maxWidth) {
      const split = doc.splitTextToSize(text, opts.maxWidth);
      doc.text(split, x, y, { align });
      return Array.isArray(split) ? split.length : 1;
    }
    doc.text(text, x, y, { align });
    return 1;
  }

  const { lines, maxLineWidthMm } = measureAndWrapCanvasLines(text, opts.fontSize, fontStyle, opts.maxWidth);
  const renderWidth = opts.maxWidth ? Math.min(opts.maxWidth, Math.max(maxLineWidthMm, opts.maxWidth)) : maxLineWidthMm;
  const rendered = renderLinesToPngDataUrl(lines, opts.fontSize, fontStyle, color, align, renderWidth);
  if (!rendered) return lines.length;

  let imgX = x - 0.5;
  if (align === 'center') {
    imgX = x - rendered.widthMm / 2;
  } else if (align === 'right') {
    imgX = x - rendered.widthMm + 0.5;
  }
  const imgY = y - rendered.baselineOffsetMm;

  doc.addImage(rendered.dataUrl, 'PNG', imgX, imgY, rendered.widthMm, rendered.heightMm, undefined, 'FAST');
  return lines.length;
}

export function measurePdfTextWidth(
  doc: jsPDF,
  rawText: string | undefined | null,
  fontName: string,
  fontSize: number,
  fontStyle: 'normal' | 'bold' | 'italic' = 'normal'
): number {
  const text = rawText == null ? '' : String(rawText);
  if (!text) return 0;
  if (hasComplexScript(text) && typeof document !== 'undefined') {
    const { maxLineWidthMm } = measureAndWrapCanvasLines(text, fontSize, fontStyle);
    return maxLineWidthMm;
  }
  doc.setFont(fontName, fontStyle);
  doc.setFontSize(fontSize);
  return doc.getTextWidth(text);
}

export function measurePdfTextLines(
  doc: jsPDF,
  rawText: string | undefined | null,
  fontName: string,
  fontSize: number,
  fontStyle: 'normal' | 'bold' | 'italic',
  maxWidthMm: number
): string[] {
  const text = rawText == null ? '' : String(rawText);
  if (!text) return [];
  if (hasComplexScript(text) && typeof document !== 'undefined') {
    return measureAndWrapCanvasLines(text, fontSize, fontStyle, maxWidthMm).lines;
  }
  doc.setFont(fontName, fontStyle);
  doc.setFontSize(fontSize);
  const split = doc.splitTextToSize(text, maxWidthMm);
  return Array.isArray(split) ? split : [String(split)];
}

const PROTECTED_LATIN_TOKENS = new Set([
  'EUR', 'BRL', 'USD', 'GBP', 'IVA', 'GST', 'VAT', 'NIF', 'PDF', 'ATRIOS',
  'QR', 'ID', 'M2', 'CM', 'MM', 'KM', 'KG', 'ML', 'GPS', 'URL', 'OK', 'TV'
]);

function transliterateWordToScript(word: string, shortLang: string): string {
  const cleaned = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (PROTECTED_LATIN_TOKENS.has(cleaned.toUpperCase())) return word;
  if (!/[a-zA-Z]/.test(cleaned)) return word;

  if (shortLang === 'ru') {
    const digraphs: Array<[string, string]> = [
      ['shch', 'щ'], ['sch', 'щ'], ['sh', 'ш'], ['ch', 'ч'], ['zh', 'ж'],
      ['kh', 'х'], ['ts', 'ц'], ['yu', 'ю'], ['ya', 'я'], ['yo', 'ё'],
      ['th', 'т'], ['ph', 'ф'], ['qu', 'кв']
    ];
    const singles: Record<string, string> = {
      a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и',
      j: 'дж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р',
      s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс', y: 'и', z: 'з'
    };
    const isAllUpper = word === word.toUpperCase() && /[A-Z]/.test(word);
    let out = '';
    let i = 0;
    const lower = cleaned.toLowerCase();
    while (i < lower.length) {
      let matched = false;
      for (const [pat, rep] of digraphs) {
        if (lower.startsWith(pat, i)) {
          const isCap = cleaned[i] >= 'A' && cleaned[i] <= 'Z';
          out += isAllUpper ? rep.toUpperCase() : isCap ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
          i += pat.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
      const ch = lower[i];
      const rep = singles[ch];
      if (rep) {
        const isCap = cleaned[i] >= 'A' && cleaned[i] <= 'Z';
        out += isAllUpper ? rep.toUpperCase() : isCap ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
      } else {
        out += cleaned[i];
      }
      i += 1;
    }
    return out;
  }

  if (shortLang === 'hi' || shortLang === 'bn') {
    const isHi = shortLang === 'hi';
    const digraphs: Array<[string, string]> = isHi
      ? [
          ['sh', 'श'], ['ch', 'च'], ['kh', 'ख'], ['gh', 'घ'], ['jh', 'झ'],
          ['th', 'थ'], ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['ng', 'ंग'],
          ['qu', 'क्व'], ['oo', 'ू'], ['ee', 'ी'], ['aa', 'ा']
        ]
      : [
          ['sh', 'শ'], ['ch', 'চ'], ['kh', 'খ'], ['gh', 'ঘ'], ['jh', 'ঝ'],
          ['th', 'থ'], ['dh', 'ধ'], ['ph', 'ফ'], ['bh', 'ভ'], ['ng', 'ং'],
          ['qu', 'ক্ব'], ['oo', 'ূ'], ['ee', 'ী'], ['aa', 'া']
        ];
    const consonants: Record<string, string> = isHi
      ? {
          b: 'ब', c: 'क', d: 'द', f: 'फ', g: 'ग', h: 'ह', j: 'ज', k: 'क',
          l: 'ल', m: 'म', n: 'न', p: 'प', q: 'क', r: 'र', s: 'स', t: 'त',
          v: 'व', w: 'व', x: 'क्स', y: 'य', z: 'ज़'
        }
      : {
          b: 'ব', c: 'ক', d: 'দ', f: 'ফ', g: 'গ', h: 'হ', j: 'জ', k: 'ক',
          l: 'ল', m: 'ম', n: 'ন', p: 'প', q: 'ক', r: 'র', s: 'স', t: 'ত',
          v: 'ভ', w: 'ও', x: 'ক্স', y: 'য়', z: 'জ'
        };
    const initVowels: Record<string, string> = isHi
      ? { a: 'अ', e: 'ए', i: 'इ', o: 'ओ', u: 'उ' }
      : { a: 'অ', e: 'এ', i: 'ই', o: 'ও', u: 'উ' };
    const matras: Record<string, string> = isHi
      ? { a: 'ा', e: 'े', i: 'ि', o: 'ो', u: 'ु' }
      : { a: 'া', e: 'ে', i: 'ি', o: 'ো', u: 'ু' };

    let out = '';
    let i = 0;
    let prevWasConsonant = false;
    const lower = cleaned.toLowerCase();
    while (i < lower.length) {
      let matched = false;
      for (const [pat, rep] of digraphs) {
        if (lower.startsWith(pat, i)) {
          out += rep;
          prevWasConsonant = !['oo', 'ee', 'aa', 'ng'].includes(pat);
          i += pat.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
      const ch = lower[i];
      if (consonants[ch]) {
        out += consonants[ch];
        prevWasConsonant = true;
      } else if (initVowels[ch]) {
        out += prevWasConsonant ? matras[ch] : initVowels[ch];
        prevWasConsonant = false;
      } else {
        out += cleaned[i];
        prevWasConsonant = false;
      }
      i += 1;
    }
    return out;
  }

  return word;
}

export function transliterateRemainingLatin(text: string, locale: Locale): string {
  const short = (locale || '').split('-')[0].toLowerCase();
  if (short !== 'ru' && short !== 'hi' && short !== 'bn') return text;
  if (!/[a-zA-Z]/.test(text)) return text;

  return text
    .split(/(\s+)/)
    .map((segment) => {
      if (!segment || /^\s+$/.test(segment)) return segment;
      if (/@|https?:\/\/|^#/.test(segment)) return segment;
      if (/^\d+(?:\.\d+)?h$/i.test(segment)) return segment;
      return segment.replace(/[A-Za-z\u00C0-\u024F]{2,}/g, (word) => transliterateWordToScript(word, short));
    })
    .join('');
}

function toArrayRgb(input: unknown, fallback: [number, number, number]): [number, number, number] {
  if (Array.isArray(input) && input.length >= 3) {
    return [Number(input[0]) || 0, Number(input[1]) || 0, Number(input[2]) || 0];
  }
  if (typeof input === 'number') {
    return [input, input, input];
  }
  return fallback;
}

/**
 * AutoTable hooks that transparently shape complex-script cells (Hindi/Bengali)
 * while keeping standard Latin/Cyrillic cells as pure vector Identity-H text.
 */
export function getComplexScriptAutoTableHooks() {
  return {
    didParseCell: (data: CellHookData) => {
      const rawLines = Array.isArray(data.cell.text)
        ? data.cell.text
        : [String(data.cell.raw ?? '')];
      const fullText = rawLines.join('\n');
      if (hasComplexScript(fullText)) {
        (data.cell as any).__complexRawText = fullText;
        // Replace complex script characters with 'm' solely for autoTable width/line-height estimation
        data.cell.text = rawLines.map((line) =>
          String(line).replace(/[\u0900-\u097F\u0980-\u09FF\u0600-\u06FF\u4E00-\u9FFF]/g, 'm')
        );
      }
    },
    willDrawCell: (data: CellHookData) => {
      if ((data.cell as any).__complexRawText) {
        data.cell.text = [];
      }
    },
    didDrawCell: (data: CellHookData) => {
      const complexText: string | undefined = (data.cell as any).__complexRawText;
      if (!complexText) return;

      const padLeft = data.cell.padding('left');
      const padRight = data.cell.padding('right');
      const padTop = data.cell.padding('top');
      const padBottom = data.cell.padding('bottom');
      const innerW = Math.max(4, data.cell.width - padLeft - padRight);
      const fontSize = data.cell.styles.fontSize || 7.5;
      const rawStyle = data.cell.styles.fontStyle;
      const fontStyle: 'normal' | 'bold' | 'italic' =
        rawStyle === 'bold' ? 'bold' : rawStyle === 'italic' ? 'italic' : 'normal';
      const defaultColor: [number, number, number] =
        data.section === 'head' ? [255, 255, 255] : [15, 23, 42];
      const color = toArrayRgb(data.cell.styles.textColor, defaultColor);
      const halign: 'left' | 'center' | 'right' =
        data.cell.styles.halign === 'center'
          ? 'center'
          : data.cell.styles.halign === 'right'
            ? 'right'
            : 'left';

      const { lines } = measureAndWrapCanvasLines(complexText, fontSize, fontStyle, innerW);
      const rendered = renderLinesToPngDataUrl(lines, fontSize, fontStyle, color, halign, innerW);
      if (!rendered) return;

      const availH = Math.max(2, data.cell.height - padTop - padBottom);
      const drawY = data.cell.y + padTop + Math.max(0, (availH - rendered.heightMm) / 2);
      const drawX = data.cell.x + padLeft - 0.5;

      data.doc.addImage(
        rendered.dataUrl,
        'PNG',
        drawX,
        drawY,
        Math.min(rendered.widthMm, data.cell.width - padLeft - padRight + 1),
        rendered.heightMm,
        undefined,
        'FAST'
      );
    }
  };
}
