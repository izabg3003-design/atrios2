import React, { useMemo, useState } from 'react';
import { 
  X, 
  ShoppingCart, 
  Plus, 
  Trash2, 
  Pencil, 
  Check, 
  Circle, 
  Share2, 
  Printer, 
  Sparkles, 
  PackageCheck, 
  Layers
} from 'lucide-react';
import { Budget, SupplyItem, PlanType, CurrencyCode, CURRENCIES } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Locale, translations } from '../translations';
import { escapeHtml } from '../services/security';
import { useTranslatedTexts } from '../services/uiTranslationService';
import {
  COMMON_SUPPLY_PRESETS,
  SUPPLY_UNITS,
  findSupplyPresetByName,
  getLocalizedSupplyPresetName,
  getSupplyUiStrings,
  translateSupplyUnit
} from '../services/supplyTranslations';

interface SupplyListManagerProps {
  budget: Budget;
  plan: PlanType;
  onSave: (updatedBudget: Budget) => void;
  onClose: () => void;
  onUpgrade?: () => void;
  locale: Locale;
  currencyCode: CurrencyCode;
}

export const SupplyListManager: React.FC<SupplyListManagerProps> = ({ 
  budget, 
  onSave, 
  onClose, 
  locale, 
  currencyCode 
}) => {
  const t = translations[locale];
  const ui = useMemo(() => getSupplyUiStrings(locale), [locale]);
  const currencyInfo = CURRENCIES[currencyCode];

  const supplies: SupplyItem[] = budget.supplies || [];

  const translatableTexts = useMemo(() => {
    const arr: Array<string | undefined> = [budget.clientName, budget.workLocation];
    supplies.forEach((s) => {
      if (!getLocalizedSupplyPresetName(s.name, locale)) {
        arr.push(s.name);
      }
      if (s.notes) arr.push(s.notes);
    });
    return arr;
  }, [budget.clientName, budget.workLocation, supplies, locale]);

  const translateDynamic = useTranslatedTexts(translatableTexts, locale, true);

  const getDisplaySupplyName = (rawName: string) => {
    const presetName = getLocalizedSupplyPresetName(rawName, locale);
    if (presetName) return presetName;
    return translateDynamic(rawName);
  };

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unit, setUnit] = useState<string>('sacos');
  const [estimatedPrice, setEstimatedPrice] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // Cálculos de resumo
  const totalItems = supplies.length;
  const purchasedItems = supplies.filter(s => s.purchased).length;
  const pendingItems = totalItems - purchasedItems;
  const progressPercent = totalItems > 0 ? Math.round((purchasedItems / totalItems) * 100) : 0;
  
  const totalEstimatedCost = supplies.reduce((sum, s) => {
    return sum + ((s.estimatedPrice || 0) * (s.quantity || 1));
  }, 0);

  const formatValue = (val: number) => {
    return (val * currencyInfo.rate).toLocaleString(locale, { style: 'currency', currency: currencyCode });
  };

  const handleStartEdit = (item: SupplyItem) => {
    setEditingId(item.id);
    setName(getLocalizedSupplyPresetName(item.name, locale) ?? item.name);
    setQuantity(item.quantity || 1);
    setUnit(item.unit || 'un');
    setEstimatedPrice(item.estimatedPrice ? Number((item.estimatedPrice * currencyInfo.rate).toFixed(2)) : '');
    setNotes(item.notes || '');
    setShowForm(true);
  };

  const handleSaveSupply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const eurPrice = estimatedPrice !== '' && Number(estimatedPrice) > 0 
      ? Number(estimatedPrice) / currencyInfo.rate 
      : undefined;

    let updatedSupplies: SupplyItem[];

    if (editingId) {
      updatedSupplies = supplies.map(item => {
        if (item.id === editingId) {
          return {
            ...item,
            name: name.trim(),
            quantity: Number(quantity) || 1,
            unit: unit.trim() || 'un',
            estimatedPrice: eurPrice,
            notes: notes.trim() || undefined
          };
        }
        return item;
      });
    } else {
      const newItem: SupplyItem = {
        id: uuidv4(),
        name: name.trim(),
        quantity: Number(quantity) || 1,
        unit: unit.trim() || 'un',
        estimatedPrice: eurPrice,
        notes: notes.trim() || undefined,
        purchased: false
      };
      updatedSupplies = [...supplies, newItem];
    }

    onSave({
      ...budget,
      supplies: updatedSupplies
    });
    resetForm();
  };

  const handleAddQuickSupply = (preset: typeof COMMON_SUPPLY_PRESETS[0]) => {
    const localizedName = getLocalizedSupplyPresetName(preset.canonicalName, locale) || preset.canonicalName;
    const matchSupply = (s: SupplyItem) => {
      const sPreset = findSupplyPresetByName(s.name);
      return (sPreset && sPreset.id === preset.id) || s.name.toLowerCase() === localizedName.toLowerCase();
    };
    const exists = supplies.some(matchSupply);
    if (exists) {
      const updated = supplies.map(s => {
        if (matchSupply(s)) {
          return { ...s, quantity: (s.quantity || 0) + preset.defaultQty };
        }
        return s;
      });
      onSave({ ...budget, supplies: updated });
      return;
    }

    const newItem: SupplyItem = {
      id: uuidv4(),
      name: localizedName,
      quantity: preset.defaultQty,
      unit: preset.unit,
      purchased: false
    };

    onSave({
      ...budget,
      supplies: [...supplies, newItem]
    });
  };

  const handleTogglePurchased = (id: string) => {
    const updatedSupplies = supplies.map(item => {
      if (item.id === id) {
        return { ...item, purchased: !item.purchased };
      }
      return item;
    });

    onSave({
      ...budget,
      supplies: updatedSupplies
    });
  };

  const handleRemoveSupply = (id: string) => {
    if (editingId === id) {
      resetForm();
    }
    const updatedSupplies = supplies.filter(s => s.id !== id);
    onSave({
      ...budget,
      supplies: updatedSupplies
    });
  };

  const resetForm = () => {
    setName('');
    setQuantity(1);
    setUnit('sacos');
    setEstimatedPrice('');
    setNotes('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleShareWhatsApp = () => {
    if (supplies.length === 0) return;

    let text = `${ui.waHeader}\n`;
    text += `🏢 *${ui.waClientLabel}:* ${translateDynamic(budget.clientName)}\n`;
    if (budget.workLocation) text += `📍 *${ui.waLocationLabel}:* ${translateDynamic(budget.workLocation)}\n`;
    text += `📅 *${ui.waDateLabel}:* ${new Date().toLocaleDateString(locale)}\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    const pending = supplies.filter(s => !s.purchased);
    const completed = supplies.filter(s => s.purchased);

    if (pending.length > 0) {
      text += `${ui.waToBuyHeader(pending.length)}\n`;
      pending.forEach(item => {
        const displayName = getDisplaySupplyName(item.name);
        const displayUnit = translateSupplyUnit(item.unit, locale);
        text += `▫️ ${item.quantity} ${displayUnit} - *${displayName}*`;
        if (item.notes) text += ` _(${translateDynamic(item.notes)})_`;
        text += `\n`;
      });
      text += `\n`;
    }

    if (completed.length > 0) {
      text += `${ui.waBoughtHeader(completed.length)}\n`;
      completed.forEach(item => {
        const displayName = getDisplaySupplyName(item.name);
        const displayUnit = translateSupplyUnit(item.unit, locale);
        text += `▪️ ~${item.quantity} ${displayUnit} - ${displayName}~\n`;
      });
      text += `\n`;
    }

    if (totalEstimatedCost > 0) {
      text += `━━━━━━━━━━━━━━━━━━━━━\n`;
      text += `💰 *${ui.waTotalEstLabel}:* ${formatValue(totalEstimatedCost)}\n`;
    }

    text += `\n${ui.waFooter}`;

    navigator.clipboard.writeText(text);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);

    const encoded = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const displayClient = translateDynamic(budget.clientName);
    const displayLocation = budget.workLocation ? translateDynamic(budget.workLocation) : ui.printNotSpecified;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${escapeHtml(ui.modalTitle)} - ${escapeHtml(displayClient)}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 30px; color: #0f172a; }
            h1 { font-size: 20px; font-weight: 800; margin-bottom: 4px; text-transform: uppercase; }
            .header-info { margin-bottom: 24px; padding-bottom: 12px; border-bottom: 2px solid #e2e8f0; font-size: 13px; color: #475569; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
            th { text-align: left; padding: 10px; background: #f8fafc; border-bottom: 2px solid #cbd5e1; font-weight: 700; font-size: 11px; text-transform: uppercase; }
            td { padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
            .done { text-decoration: line-through; color: #94a3b8; }
            .box { width: 16px; height: 16px; border: 2px solid #64748b; border-radius: 4px; display: inline-block; }
            .total-row { font-weight: 800; background: #f8fafc; font-size: 14px; }
            @media print {
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>📋 ${escapeHtml(ui.printTitle)}</h1>
          <div class="header-info">
            <strong>${escapeHtml(ui.printClientOrder)}:</strong> ${escapeHtml(displayClient)} | 
            <strong>${escapeHtml(ui.printRef)}:</strong> ${escapeHtml(budget.id)} | 
            <strong>${escapeHtml(ui.printLocation)}:</strong> ${escapeHtml(displayLocation)} | 
            <strong>${escapeHtml(ui.printDate)}:</strong> ${escapeHtml(new Date().toLocaleDateString(locale))}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 30px;">${escapeHtml(ui.printColStatus)}</th>
                <th>${escapeHtml(ui.printColMaterial)}</th>
                <th style="width: 120px;">${escapeHtml(ui.printColQty)}</th>
                <th style="width: 140px;">${escapeHtml(ui.printColEstCost)}</th>
                <th>${escapeHtml(ui.printColNotes)}</th>
              </tr>
            </thead>
            <tbody>
              ${supplies.map(item => `
                <tr class="${item.purchased ? 'done' : ''}">
                  <td style="text-align: center;">
                    ${item.purchased ? '✅' : '<div class="box"></div>'}
                  </td>
                  <td><strong>${escapeHtml(getDisplaySupplyName(item.name))}</strong></td>
                  <td>${escapeHtml(item.quantity)} ${escapeHtml(translateSupplyUnit(item.unit, locale))}</td>
                  <td>${item.estimatedPrice ? escapeHtml(formatValue(item.estimatedPrice * item.quantity)) : '-'}</td>
                  <td>${escapeHtml(item.notes ? translateDynamic(item.notes) : '-')}</td>
                </tr>
              `).join('')}
              ${totalEstimatedCost > 0 ? `
                <tr class="total-row">
                  <td colspan="3" style="text-align: right; padding: 12px;">${escapeHtml(ui.printTotalEstRow)}</td>
                  <td colspan="2" style="padding: 12px; color: #047857;">${escapeHtml(formatValue(totalEstimatedCost))}</td>
                </tr>
              ` : ''}
            </tbody>
          </table>
          <p style="margin-top: 30px; font-size: 11px; color: #94a3b8; text-align: center;">${escapeHtml(ui.printFooter)}</p>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-[2rem] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95dvh] sm:max-h-[90vh]">
        
        {/* Top Header */}
        <div className="px-6 sm:px-8 py-4 sm:py-6 bg-slate-900 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <ShoppingCart size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black">{ui.modalTitle}</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  {ui.siteBadge}
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-white/60 truncate max-w-[200px] sm:max-w-none">
                {t.clientName}: {translateDynamic(budget.clientName)} {budget.workLocation ? `• ${translateDynamic(budget.workLocation)}` : ''}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {supplies.length > 0 && (
              <>
                <button
                  onClick={handleShareWhatsApp}
                  className="p-2 sm:px-3 sm:py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                  title={ui.shareWhatsappTooltip}
                >
                  <Share2 size={15} />
                  <span className="hidden sm:inline">{copiedSuccess ? ui.copiedBtn : 'WhatsApp'}</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="p-2 sm:px-3 sm:py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                  title={ui.printTooltip}
                >
                  <Printer size={15} />
                  <span className="hidden sm:inline">{ui.printBtn}</span>
                </button>
              </>
            )}
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white ml-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 no-scrollbar">
          
          {/* Métricas e Progresso */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {ui.totalItems}
              </p>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{totalItems}</p>
            </div>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
              <p className="text-[9px] sm:text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                {ui.toBuy}
              </p>
              <p className="text-xl sm:text-2xl font-black text-amber-900">{pendingItems}</p>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
              <p className="text-[9px] sm:text-[10px] font-bold text-emerald-700 uppercase tracking-wider mb-1">
                {ui.alreadyBought}
              </p>
              <p className="text-xl sm:text-2xl font-black text-emerald-900">{purchasedItems}</p>
            </div>

            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
              <p className="text-[9px] sm:text-[10px] font-bold text-blue-700 uppercase tracking-wider mb-1">
                {ui.estCost}
              </p>
              <p className="text-base sm:text-lg font-black text-blue-900 truncate">
                {formatValue(totalEstimatedCost)}
              </p>
            </div>
          </div>

          {/* Barra de Progresso */}
          {totalItems > 0 && (
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                <span>{ui.progressTitle}</span>
                <span className="text-amber-600">{ui.progressDone(progressPercent)}</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Atalhos Rápidos de Materiais da Construção */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <Sparkles size={14} className="text-amber-500" />
              <span>{ui.quickInsertTitle}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_SUPPLY_PRESETS.filter(p => p.showInManager).map((preset) => {
                const localizedName = getLocalizedSupplyPresetName(preset.canonicalName, locale) || preset.canonicalName;
                const localizedUnit = translateSupplyUnit(preset.unit, locale);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleAddQuickSupply(preset)}
                    className="text-xs px-2.5 py-1.5 bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 rounded-lg font-bold transition-all border border-slate-200/80 active:scale-95 flex items-center gap-1"
                  >
                    <Plus size={12} className="text-slate-400" />
                    <span>{localizedName}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({preset.defaultQty} {localizedUnit})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botão para abrir formulário */}
          {!showForm ? (
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Plus size={16} className="text-amber-400" />
              <span>{ui.addCustomMaterialBtn}</span>
            </button>
          ) : (
            <form onSubmit={handleSaveSupply} className="bg-slate-50 p-5 rounded-2xl border-2 border-slate-200 space-y-4 animate-in fade-in">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <Layers size={14} className="text-amber-500" />
                  {editingId ? ui.editFormTitle : ui.newFormTitle}
                </h3>
                <button 
                  type="button" 
                  onClick={resetForm} 
                  className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  {ui.cancelBtn}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    {ui.materialNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={ui.materialNamePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-xs text-slate-800 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    {ui.quantityLabel}
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-xs text-slate-800 outline-none focus:border-slate-900 focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    {ui.unitLabel}
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-xs text-slate-800 outline-none focus:border-slate-900"
                  >
                    {SUPPLY_UNITS.map((u) => (
                      <option key={u.value} value={u.value}>
                        {translateSupplyUnit(u.value, locale, true)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    {ui.estUnitPriceLabel(currencyInfo.symbol)}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder={ui.estPricePlaceholder}
                    value={estimatedPrice}
                    onChange={(e) => setEstimatedPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-xs text-slate-800 outline-none focus:border-slate-900"
                  />
                </div>

                <div className="sm:col-span-7 space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    {ui.notesVendorLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={ui.notesPlaceholder}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-xs text-slate-800 outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  {ui.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm"
                >
                  {editingId ? ui.saveChangesBtn : ui.addToListBtn}
                </button>
              </div>
            </form>
          )}

          {/* Lista de Itens */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              {ui.listSectionTitle(supplies.length)}
            </h3>

            {supplies.length === 0 ? (
              <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <ShoppingCart size={32} className="mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-bold text-slate-600">{ui.emptyTitle}</p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                  {ui.emptyDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {supplies.map((item) => {
                  const itemTotal = (item.estimatedPrice || 0) * (item.quantity || 1);
                  const displayName = getDisplaySupplyName(item.name);
                  const displayUnit = translateSupplyUnit(item.unit, locale);
                  return (
                    <div 
                      key={item.id}
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                        item.purchased 
                          ? 'bg-slate-50/70 border-slate-200/60 opacity-75' 
                          : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                      }`}
                    >
                      {/* Checkbox de comprado */}
                      <button
                        type="button"
                        onClick={() => handleTogglePurchased(item.id)}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                          item.purchased
                            ? 'bg-emerald-500 text-white shadow-sm'
                            : 'bg-slate-100 hover:bg-amber-100 text-slate-400 hover:text-amber-600 border border-slate-300'
                        }`}
                        title={item.purchased ? ui.markPendingTitle : ui.markBoughtTitle}
                      >
                        {item.purchased ? <Check size={16} className="stroke-[3]" /> : <Circle size={14} />}
                      </button>

                      {/* Informações */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`font-black text-sm text-slate-900 ${item.purchased ? 'line-through text-slate-400' : ''}`}>
                            {displayName}
                          </span>
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                            {item.quantity} {displayUnit}
                          </span>
                          {item.purchased && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                              {ui.boughtBadge}
                            </span>
                          )}
                        </div>

                        {(item.notes || item.estimatedPrice) && (
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 flex-wrap">
                            {item.estimatedPrice && item.estimatedPrice > 0 && (
                              <span className="font-bold text-slate-600">
                                {ui.estPricePrefix} {formatValue(item.estimatedPrice)}/{displayUnit} 
                                <span className="text-slate-400 ml-1">({formatValue(itemTotal)})</span>
                              </span>
                            )}
                            {item.notes && (
                              <span className="italic text-slate-400">
                                {ui.notesPrefix} {translateDynamic(item.notes)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Botões de Ação */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                          title={ui.editTooltip}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSupply(item.id)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title={ui.removeTooltip}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            {pendingItems > 0 ? (
              <span>{ui.footerPending(pendingItems, totalItems)}</span>
            ) : totalItems > 0 ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <PackageCheck size={14} /> {ui.footerAllBought}
              </span>
            ) : (
              <span>{ui.footerNone}</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all"
          >
            {ui.closeBtn}
          </button>
        </div>

      </div>
    </div>
  );
};
