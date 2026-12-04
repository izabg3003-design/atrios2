import React, { useEffect, useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  ChevronLeft,
  ChevronRight,
  Users,
  Calendar,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  Globe,
  Languages
} from 'lucide-react';
import { Budget, Company, CURRENCIES, CurrencyCode } from '../types';
import { Locale } from '../translations';
import { SUPPORTED_PDF_LANGUAGES } from '../services/pdfExportService';
import {
  generateMonthlyBackupPDF,
  getMonthlyBackupPreviewStats,
  getMonthlyBackupStrings,
  MonthlyBackupPeriodMode
} from '../services/monthlyPdfBackupService';

interface MonthlyPdfBackupCardProps {
  company: Company;
  budgets: Budget[];
  locale: Locale;
  currencyCode: CurrencyCode;
  activeQrCode?: string;
  defaultMonth?: number;
  defaultYear?: number;
  compact?: boolean;
}

export const MonthlyPdfBackupCard: React.FC<MonthlyPdfBackupCardProps> = ({
  company,
  budgets,
  locale,
  currencyCode,
  activeQrCode,
  defaultMonth,
  defaultYear,
  compact = false
}) => {
  const now = new Date();
  const [periodMode, setPeriodMode] = useState<MonthlyBackupPeriodMode>('month');
  const [month, setMonth] = useState<number>(defaultMonth ?? now.getMonth());
  const [year, setYear] = useState<number>(defaultYear ?? now.getFullYear());
  const [clientFilter, setClientFilter] = useState<string>('ALL');
  const [pdfLocale, setPdfLocale] = useState<Locale>(locale);
  const [autoTranslateContent, setAutoTranslateContent] = useState<boolean>(() => !locale.toLowerCase().startsWith('pt'));
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setPdfLocale(locale);
    setAutoTranslateContent(!locale.toLowerCase().startsWith('pt'));
  }, [locale]);

  useEffect(() => {
    if (typeof defaultMonth === 'number') setMonth(defaultMonth);
  }, [defaultMonth]);

  useEffect(() => {
    if (typeof defaultYear === 'number') setYear(defaultYear);
  }, [defaultYear]);

  const bs = useMemo(() => getMonthlyBackupStrings(locale), [locale]);
  const currencyInfo = CURRENCIES[currencyCode] || CURRENCIES.EUR;

  const uniqueClients = useMemo(() => {
    const map = new Map<string, string>();
    budgets.forEach((b) => {
      const raw = (b.clientName || '').trim();
      if (!raw) return;
      const key = raw.toLowerCase();
      if (!map.has(key)) map.set(key, raw);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, locale));
  }, [budgets, locale]);

  const previewStats = useMemo(
    () =>
      getMonthlyBackupPreviewStats({
        company,
        budgets,
        locale,
        currencyCode,
        periodMode,
        year,
        month,
        clientFilter
      }),
    [company, budgets, locale, currencyCode, periodMode, year, month, clientFilter]
  );

  const monthLabel = useMemo(() => {
    const label = new Date(year, month, 1).toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric'
    });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [year, month, locale]);

  const formatCurrency = (eurAmount: number) => {
    const val = (eurAmount || 0) * currencyInfo.rate;
    return val.toLocaleString(locale, {
      style: 'currency',
      currency: currencyCode
    });
  };

  const handlePrevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handlePdfLocaleChange = (nextLocale: Locale) => {
    setPdfLocale(nextLocale);
    setAutoTranslateContent(!nextLocale.toLowerCase().startsWith('pt') || nextLocale !== locale);
  };

  const handleExport = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setStatusMessage(null);
    try {
      const fileName = await generateMonthlyBackupPDF({
        company,
        budgets,
        locale: pdfLocale,
        currencyCode,
        periodMode,
        year,
        month,
        clientFilter,
        activeQrCode,
        autoTranslateContent
      });
      setStatusMessage({ type: 'success', text: `${bs.exportSuccessPrefix} ${fileName}` });
    } catch (err) {
      setStatusMessage({ type: 'error', text: bs.exportErrorText });
      console.error('[MonthlyPdfBackupCard] Export failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const isPeriodEmpty =
    previewStats.matchedBudgetsCount === 0 &&
    previewStats.storeOrdersCount === 0 &&
    previewStats.customOrdersCount === 0 &&
    previewStats.workHoursTotal === 0;

  return (
    <div
      className={`bg-slate-900 text-white rounded-2xl lg:rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden ${
        compact ? 'p-5 lg:p-6' : 'p-6 lg:p-8'
      }`}
    >
      <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/10 blur-3xl -mr-14 -mt-14 pointer-events-none" />

      <div className="relative z-10 space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              <FileSpreadsheet size={22} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="text-sm lg:text-base font-black tracking-tight text-white">
                  {bs.cardTitle}
                </h4>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                  <Sparkles size={10} /> {bs.cardBadge}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium leading-relaxed mt-1">
                {bs.cardDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Controls Grid */}
        <div
          className={
            compact
              ? 'grid grid-cols-1 gap-3'
              : 'grid grid-cols-1 lg:grid-cols-12 gap-3'
          }
        >
          {/* Period Mode Toggle */}
          <div
            className={`bg-slate-800/80 border border-slate-700/70 rounded-2xl p-1.5 grid grid-cols-2 gap-1.5 min-w-0 ${
              compact ? '' : 'lg:col-span-5'
            }`}
          >
            <button
              type="button"
              onClick={() => setPeriodMode('month')}
              className={`min-w-0 py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                periodMode === 'month'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Calendar size={14} className="shrink-0" />
              <span className="truncate">{bs.periodModeMonth}</span>
            </button>
            <button
              type="button"
              onClick={() => setPeriodMode('all')}
              className={`min-w-0 py-2.5 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                periodMode === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers size={14} className="shrink-0" />
              <span className="truncate">{bs.periodModeAll}</span>
            </button>
          </div>

          {/* Month Selector */}
          <div
            className={`bg-slate-800/80 border border-slate-700/70 rounded-2xl px-3 py-2 flex items-center justify-between gap-2 min-w-0 transition-opacity ${
              compact ? '' : 'lg:col-span-3'
            } ${periodMode === 'all' ? 'opacity-40 pointer-events-none' : ''}`}
          >
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="text-center flex-1 min-w-0 px-1">
              <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400 truncate">
                {bs.selectMonthLabel}
              </span>
              <span className="block text-xs font-black text-white truncate">
                {monthLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Client Filter */}
          <div
            className={`bg-slate-800/80 border border-slate-700/70 rounded-2xl px-3.5 py-2 flex items-center gap-2.5 min-w-0 ${
              compact ? '' : 'lg:col-span-4'
            }`}
          >
            <Users size={16} className="text-amber-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400 truncate">
                {bs.clientFilterLabel}
              </span>
              <select
                value={clientFilter}
                onChange={(e) => setClientFilter(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-white outline-none cursor-pointer truncate"
              >
                <option value="ALL" className="bg-slate-900 text-white">
                  {bs.allClientsOption}
                </option>
                {uniqueClients.map((clientName) => (
                  <option key={clientName} value={clientName} className="bg-slate-900 text-white">
                    {clientName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Language & Optional Content Translation Row */}
        <div
          className={
            compact
              ? 'grid grid-cols-1 gap-3'
              : 'grid grid-cols-1 md:grid-cols-2 gap-3'
          }
        >
          <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl px-3.5 py-2 flex items-center gap-2.5 min-w-0">
            <Globe size={16} className="text-amber-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400 truncate">
                {bs.pdfLanguageLabel}
              </span>
              <select
                value={pdfLocale}
                onChange={(e) => handlePdfLocaleChange(e.target.value as Locale)}
                className="w-full bg-transparent text-xs font-bold text-white outline-none cursor-pointer truncate"
              >
                {SUPPORTED_PDF_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                    {lang.flag} {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAutoTranslateContent((v) => !v)}
            className={`rounded-2xl px-3.5 py-2.5 border text-left flex items-center gap-2.5 transition-all cursor-pointer min-w-0 ${
              autoTranslateContent
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:text-white'
            }`}
          >
            <Languages size={16} className={`shrink-0 ${autoTranslateContent ? 'text-amber-400' : 'text-slate-400'}`} />
            <span className="text-xs font-bold leading-snug flex-1 min-w-0">
              {bs.autoTranslateLabel}
            </span>
            <span
              className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 text-[10px] font-black ${
                autoTranslateContent
                  ? 'bg-amber-500 border-amber-500 text-slate-950'
                  : 'border-slate-500 text-transparent'
              }`}
            >
              ✓
            </span>
          </button>
        </div>

        {/* Preview Summary Metrics */}
        <div
          className={`grid gap-2.5 ${
            compact ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'
          }`}
        >
          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 min-w-0">
            <span className="block text-[9px] font-black uppercase tracking-wider text-slate-400 truncate">
              {bs.kpiClientsOrders}
            </span>
            <span className="block text-base font-black text-white mt-0.5 truncate">
              {previewStats.clientsCount} <span className="text-xs text-slate-400 font-bold">/ {previewStats.matchedBudgetsCount}</span>
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 min-w-0">
            <span className="block text-[9px] font-black uppercase tracking-wider text-emerald-400 truncate">
              {bs.kpiReceived}
            </span>
            <span className="block text-sm font-black text-emerald-300 mt-0.5 truncate" title={formatCurrency(previewStats.totalReceivedInPeriod)}>
              {formatCurrency(previewStats.totalReceivedInPeriod)}
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 min-w-0">
            <span className="block text-[9px] font-black uppercase tracking-wider text-red-400 truncate">
              {bs.kpiExpenses}
            </span>
            <span className="block text-sm font-black text-red-300 mt-0.5 truncate" title={formatCurrency(previewStats.totalExpensesInPeriod)}>
              {formatCurrency(previewStats.totalExpensesInPeriod)}
            </span>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 min-w-0">
            <span className="block text-[9px] font-black uppercase tracking-wider text-amber-400 truncate">
              {bs.colPurchases}
            </span>
            <span className="block text-base font-black text-amber-300 mt-0.5 truncate">
              {previewStats.purchasedSuppliesCount}
              <span className="text-xs text-slate-400 font-bold">/{previewStats.totalSuppliesCount}</span>
            </span>
          </div>
        </div>

        {isPeriodEmpty && (
          <p className="text-[11px] font-medium text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3.5 py-2">
            {bs.noDataNote}
          </p>
        )}

        {/* Action + Feedback */}
        <div
          className={`flex gap-3 pt-1 ${
            compact ? 'flex-col' : 'flex-col sm:flex-row sm:items-center justify-between'
          }`}
        >
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleExport}
            className={`${
              compact ? 'w-full' : 'w-full sm:w-auto'
            } px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 active:scale-95 disabled:opacity-60 cursor-pointer shrink-0`}
          >
            {isGenerating ? (
              <>
                <Loader2 size={16} className="animate-spin shrink-0" />
                <span>{bs.generatingBtn}</span>
              </>
            ) : (
              <>
                <Download size={16} className="shrink-0" />
                <span>{bs.generateBtn}</span>
              </>
            )}
          </button>

          {statusMessage && (
            <div
              className={`flex items-center gap-2 text-xs font-bold px-3.5 py-2.5 rounded-xl border min-w-0 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/15 border-red-500/30 text-red-300'
              }`}
            >
              {statusMessage.type === 'success' ? <CheckCircle2 size={15} className="shrink-0" /> : <AlertCircle size={15} className="shrink-0" />}
              <span className="truncate" title={statusMessage.text}>
                {statusMessage.text}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default MonthlyPdfBackupCard;
