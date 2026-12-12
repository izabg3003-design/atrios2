import React from 'react';
import { ShieldCheck, FileText, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getAffiliateRegulationStrings } from './affiliateRegulationTranslations';

interface AffiliateRegulationModalProps {
  open: boolean;
  onClose: () => void;
  locale: string;
}

export const AffiliateRegulationModal: React.FC<AffiliateRegulationModalProps> = ({
  open,
  onClose,
  locale
}) => {
  if (!open) return null;
  const reg = getAffiliateRegulationStrings(locale);

  return (
    <div className="fixed inset-0 z-[10050] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#0b1329] text-white flex items-start justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2.5 bg-amber-500 text-slate-950 rounded-xl shrink-0">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                {reg.regModalBadge}
              </p>
              <h3 className="font-black text-base sm:text-lg tracking-tight text-white leading-snug mt-0.5">
                {reg.regModalTitle}
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-snug">
                {reg.regModalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={reg.regCloseBtn}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-slate-700 text-xs sm:text-sm leading-relaxed">
          {/* Highlighted Experimental Period & Anti-Fraud Summary Banner */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-amber-950 text-xs sm:text-sm">{reg.payoutNoticeTitle}</p>
              <p className="text-xs text-amber-900/90 mt-1">{reg.payoutNoticeDesc}</p>
            </div>
          </div>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h4 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-wide">{reg.sec1Title}</h4>
            <p>{reg.sec1Body}</p>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h4 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-wide">{reg.sec2Title}</h4>
            <p>{reg.sec2Body}</p>
          </section>

          <section className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-1.5">
            <h4 className="font-black text-rose-950 text-xs sm:text-sm uppercase tracking-wide">{reg.sec3Title}</h4>
            <p className="text-rose-950/90">{reg.sec3Body}</p>
          </section>

          <section className="p-4 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-400">
              <ShieldCheck size={17} className="shrink-0" />
              <h4 className="font-black text-xs sm:text-sm uppercase tracking-wide">{reg.sec4Title}</h4>
            </div>
            <p className="text-slate-300 text-xs sm:text-sm">{reg.sec4Intro}</p>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5">
              <li>{reg.sec4Bullet1}</li>
              <li>{reg.sec4Bullet2}</li>
              <li>{reg.sec4Bullet3}</li>
            </ul>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h4 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-wide">{reg.sec5Title}</h4>
            <p>{reg.sec5Body}</p>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h4 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-wide">{reg.sec6Title}</h4>
            <p>{reg.sec6Body}</p>
          </section>

          <section className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h4 className="font-black text-slate-950 text-xs sm:text-sm uppercase tracking-wide">{reg.sec7Title}</h4>
            <p>{reg.sec7Body}</p>
          </section>

          <p className="text-[11px] font-bold text-slate-500 text-center pt-1">
            {reg.regLastUpdated}
          </p>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0b1329] hover:bg-[#15203f] text-white rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-sm cursor-pointer"
          >
            <CheckCircle2 size={15} className="text-amber-400" />
            <span>{reg.regUnderstoodBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AffiliateRegulationModal;
