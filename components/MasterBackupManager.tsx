import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Database,
  Download,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileJson,
  ShieldCheck,
  HardDrive,
  Cloud,
  Copy,
  Check,
  X,
  FileText,
  Users,
  Clock,
  ShoppingCart,
  Loader2,
  Info,
  ArrowRight,
  Briefcase,
  Layers,
  Sparkles,
  Server,
  Key,
  Code,
  Terminal
} from 'lucide-react';
import { Locale, translations } from '../translations';
import { getMasterStrings } from './masterTranslations';
import { getMasterSubStrings } from './masterSubTranslations';
import {
  createGlobalDatabaseBackup,
  downloadGlobalBackupJSON,
  validateGlobalBackupContent,
  restoreGlobalDatabaseBackup,
  GlobalDatabaseBackupPayload,
  GlobalBackupValidationResult
} from '../services/backupService';
import { 
  getStoredCompanies, 
  getAllStoredBudgets, 
  getStoredProducts, 
  getStoredStoreOrders,
  getStoredJobOffers,
  getStoredCandidates,
  getStoredClientRequests,
  getStoredIntroBanners,
  getCoupons
} from '../services/storage';
import { supabase, processPendingSyncQueue, getPendingSyncQueue, syncToCloud } from '../services/supabase';
import { getAuthHeaders } from '../services/authSession';

interface MasterBackupManagerProps {
  locale: Locale;
  onDataRefreshed?: () => void;
}

export const MasterBackupManager: React.FC<MasterBackupManagerProps> = ({
  locale,
  onDataRefreshed
}) => {
  const t = translations[locale] || translations['pt-PT'];
  const mt = getMasterStrings(locale);
  const ms = getMasterSubStrings(locale);

  // Local stats state
  const [refreshKey, setRefreshKey] = useState(0);
  const companies = getStoredCompanies();
  const budgets = getAllStoredBudgets();
  const products = getStoredProducts();
  const storeOrders = getStoredStoreOrders();
  const jobOffers = getStoredJobOffers();
  const candidates = getStoredCandidates();
  const clientRequests = getStoredClientRequests();
  const introBanners = getStoredIntroBanners();
  const coupons = getCoupons();

  // Export State
  const [isExporting, setIsExporting] = useState(false);
  const [exportCopied, setExportCopied] = useState(false);

  // Restore State
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreText, setRestoreText] = useState<string>('');
  const [validationResult, setValidationResult] = useState<GlobalBackupValidationResult | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreProgress, setRestoreProgress] = useState<{ step: string; percent: number }>({ step: '', percent: 0 });
  const [restoreSuccessStats, setRestoreSuccessStats] = useState<any | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  // Cloud Sync Test State
  const [isTestingCloud, setIsTestingCloud] = useState(false);
  const [cloudTestMessage, setCloudTestMessage] = useState<string | null>(null);
  const [hybridStatus, setHybridStatus] = useState<{ supabaseStatus?: string; hybridCompaniesSaved?: number; hybridStorageActive?: boolean } | null>(null);
  const [isSyncingHybrid, setIsSyncingHybrid] = useState(false);
  const [syncHybridSuccess, setSyncHybridSuccess] = useState<string | null>(null);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);
  const [isProcessingQueueState, setIsProcessingQueueState] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setPendingQueueCount(getPendingSyncQueue().length);
    fetch('/api/hybrid/status', { headers: getAuthHeaders() })
      .then(r => r.json())
      .then(d => setHybridStatus(d))
      .catch(() => {});
  }, []);

  const SQL_MIGRATION_QUERY = `-- ADICIONA A COLUNA 'supplies' NA TABELA 'budgets'
ALTER TABLE public.budgets ADD COLUMN IF NOT EXISTS supplies JSONB DEFAULT '[]'::jsonb;`;

  // Force sync all local data and queue to Supabase
  const handleForceSyncToSupabase = async () => {
    setIsProcessingQueueState(true);
    setSyncHybridSuccess(null);
    try {
      let totalSynced = 0;

      const qRes = await processPendingSyncQueue();
      totalSynced += qRes.synced;

      for (const comp of companies) {
        const res = await syncToCloud('companies', comp);
        if (res.success) totalSynced++;
      }

      for (const b of budgets) {
        const res = await syncToCloud('budgets', b);
        if (res.success) totalSynced++;
      }

      setPendingQueueCount(getPendingSyncQueue().length);
      if (totalSynced > 0) {
        setSyncHybridSuccess(`${ms.bkSyncDone} ${totalSynced}`);
      } else {
        setCloudTestMessage(ms.bkSyncQuota);
      }
    } catch (e: any) {
      alert(`${ms.bkSyncErr} ${e.message}`);
    } finally {
      setIsProcessingQueueState(false);
      setPendingQueueCount(getPendingSyncQueue().length);
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SQL_MIGRATION_QUERY);
      setSqlCopied(true);
      setTimeout(() => setSqlCopied(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Export Global Backup
  const handleDownloadBackup = async () => {
    setIsExporting(true);
    try {
      const payload = await createGlobalDatabaseBackup();
      downloadGlobalBackupJSON(payload);
    } catch (err: any) {
      console.error('Error generating global backup:', err);
      alert(mt.bkRestoreError);
    } finally {
      setIsExporting(false);
    }
  };

  // Copy JSON
  const handleCopyJSON = async () => {
    try {
      const payload = await createGlobalDatabaseBackup();
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setExportCopied(true);
      setTimeout(() => setExportCopied(false), 2500);
    } catch (err) {
      console.error('Error copying JSON:', err);
    }
  };

  // Upload and Validate File
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setRestoreFile(file);
    setRestoreError(null);
    setRestoreSuccessStats(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target?.result as string;
      setRestoreText(content);
      const validation = validateGlobalBackupContent(content);
      setValidationResult(validation);
      if (!validation.isValid) {
        setRestoreError(validation.error || mt.bkInvalidFile);
      }
    };
    reader.onerror = () => {
      setRestoreError(ms.bkReadErr);
    };
    reader.readAsText(file);
  };

  // Execute Global Restore
  const handleExecuteRestore = async () => {
    if (!validationResult || !validationResult.isValid || !validationResult.payload) {
      setRestoreError(ms.bkNoValidBackup);
      return;
    }

    const confirmRestore = window.confirm(mt.bkRestoreConfirm);
    if (!confirmRestore) return;

    setIsRestoring(true);
    setRestoreError(null);

    try {
      const result = await restoreGlobalDatabaseBackup(
        validationResult.payload,
        (stepText, percent) => {
          setRestoreProgress({ step: stepText, percent });
        }
      );

      if (result.success) {
        setRestoreSuccessStats(result.stats);
        setRefreshKey(prev => prev + 1);
        if (onDataRefreshed) {
          onDataRefreshed();
        }
      } else {
        setRestoreError(result.error || mt.bkRestoreError);
      }
    } catch (err: any) {
      console.error('Restore error:', err);
      setRestoreError(err.message || ms.bkRestoreUnexpected);
    } finally {
      setIsRestoring(false);
    }
  };

  // Test Supabase & Hybrid Server Connection
  const handleTestCloudConnection = async () => {
    setIsTestingCloud(true);
    setCloudTestMessage(null);
    try {
      let hybridData: any = null;
      try {
        const res = await fetch('/api/hybrid/status', { headers: getAuthHeaders() });
        hybridData = await res.json();
        setHybridStatus(hybridData);
      } catch (e) {}

      const { error } = await supabase.from('companies').select('count', { count: 'exact', head: true });
      if (error) {
        const isQuota = error.code === '429' || String(error.message || '').toLowerCase().includes('quota') || String(error.message || '').toLowerCase().includes('limit');
        if (isQuota) {
          setCloudTestMessage(`⚠️ ${ms.bkQuotaMsg}`);
        } else {
          setCloudTestMessage(`${ms.bkWarningPrefix} ${error.message}`);
        }
      } else {
        setCloudTestMessage(ms.bkConnOk);
      }
    } catch (err: any) {
      setCloudTestMessage(ms.bkConnFail);
    } finally {
      setIsTestingCloud(false);
    }
  };

  // Sync all local companies to Express Contingency Server
  const handleSyncAllToHybrid = async () => {
    setIsSyncingHybrid(true);
    setSyncHybridSuccess(null);
    try {
      let syncedCount = 0;
      for (const comp of companies) {
        await fetch('/api/hybrid/sync-company', {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ company: comp })
        }).catch(() => {});
        syncedCount++;
      }
      const res = await fetch('/api/hybrid/status', { headers: getAuthHeaders() });
      const hData = await res.json();
      setHybridStatus(hData);
      setSyncHybridSuccess(`${ms.bkHybridSyncOk} ${syncedCount}`);
    } catch (e: any) {
      alert(`${ms.bkHybridSyncErr} ${e.message}`);
    } finally {
      setIsSyncingHybrid(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950 border border-amber-500/20 p-6 md:p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-widest">
              <ShieldCheck size={14} /> {mt.bkBadge}
            </div>
            <h2 className="text-2xl md:text-3xl font-black italic tracking-tight flex items-center gap-3">
              <Database className="text-amber-400 w-8 h-8" />
              {mt.bkTitle}
            </h2>
            <p className="text-slate-300 text-xs md:text-sm max-w-2xl leading-relaxed">
              {mt.bkSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleDownloadBackup}
              disabled={isExporting}
              className="px-6 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              <span>{isExporting ? mt.bkDownloadingBtn : mt.bkDownloadBtn}</span>
            </button>

            <button
              onClick={handleCopyJSON}
              className="px-4 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
            >
              {exportCopied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
              <span>{exportCopied ? ms.bkCopied : ms.bkCopyJson}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Database Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl flex flex-col items-center text-center">
          <Users className="w-5 h-5 text-amber-400 mb-2" />
          <span className="text-2xl font-black text-white">{companies.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{mt.bkCompanies}</span>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl flex flex-col items-center text-center">
          <FileText className="w-5 h-5 text-blue-400 mb-2" />
          <span className="text-2xl font-black text-white">{budgets.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{mt.bkBudgets}</span>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl flex flex-col items-center text-center">
          <ShoppingCart className="w-5 h-5 text-emerald-400 mb-2" />
          <span className="text-2xl font-black text-white">{storeOrders.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{ms.bkStoreOrdersStat}</span>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl flex flex-col items-center text-center">
          <Briefcase className="w-5 h-5 text-purple-400 mb-2" />
          <span className="text-2xl font-black text-white">{jobOffers.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{ms.bkJobsCandStat}</span>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl flex flex-col items-center text-center">
          <Layers className="w-5 h-5 text-rose-400 mb-2" />
          <span className="text-2xl font-black text-white">{clientRequests.length}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{ms.bkClientReqStat}</span>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-4 rounded-2xl flex flex-col items-center text-center">
          <Cloud className="w-5 h-5 text-cyan-400 mb-2" />
          <span className="text-xs font-black text-emerald-400 mt-1">{ms.bkSyncedStat}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Supabase</span>
        </div>
      </div>

      {/* Main Action Grid: Restore & Cloud Connection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1 & 2: Global Restore Zone */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">{ms.bkUploadTitle}</h3>
              <p className="text-xs text-slate-400">{ms.bkUploadSubtitle}</p>
            </div>
          </div>

          {/* Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 hover:border-amber-500 hover:bg-amber-500/5 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all text-center group"
          >
            <FileJson className="w-12 h-12 text-slate-500 group-hover:text-amber-400 transition-colors" />
            <div>
              <div className="text-sm font-bold text-white">
                {restoreFile ? restoreFile.name : ms.bkDropPlaceholder}
              </div>
              <span className="text-xs text-slate-400">{ms.bkDropHint}</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Backup Validation */}
          {validationResult?.isValid && validationResult.summary && (
            <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-black text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                {ms.bkValidatedTitle}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-slate-950/60 rounded-xl border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">{mt.bkCompanies}</div>
                  <div className="text-base font-black text-amber-400">{validationResult.summary.totalCompanies}</div>
                </div>
                <div className="p-3 bg-slate-950/60 rounded-xl border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">{mt.bkBudgets}</div>
                  <div className="text-base font-black text-emerald-400">{validationResult.summary.totalBudgets}</div>
                </div>
                <div className="p-3 bg-slate-950/60 rounded-xl border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">{mt.bkProducts}</div>
                  <div className="text-base font-black text-blue-400">{validationResult.summary.totalProducts}</div>
                </div>
                <div className="p-3 bg-slate-950/60 rounded-xl border border-white/10">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">{ms.bkBackupDateStat}</div>
                  <div className="text-xs font-bold text-slate-300 mt-1">{validationResult.summary.exportedAt.split(',')[0]}</div>
                </div>
              </div>

              {/* Execute Restore Button */}
              <button
                onClick={handleExecuteRestore}
                disabled={isRestoring}
                className="w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {isRestoring ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {mt.bkRestoringBtn}
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    {mt.bkRestoreBtn}
                  </>
                )}
              </button>
            </div>
          )}

          {/* Restore Error */}
          {restoreError && (
            <div className="p-4 rounded-2xl bg-red-950/50 border border-red-500/50 text-red-300 text-xs flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{restoreError}</span>
            </div>
          )}

          {/* Restore Progress */}
          {isRestoring && (
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-amber-400">
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {restoreProgress.step || mt.bkRestoringBtn}
                </span>
                <span>{restoreProgress.percent}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${restoreProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {/* Restore Success */}
          {restoreSuccessStats && (
            <div className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-500 text-emerald-200 space-y-2">
              <div className="flex items-center gap-2 font-black text-sm text-emerald-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                {mt.bkRestoreSuccess}
              </div>
              <div className="text-xs text-slate-300 pl-7 space-y-1">
                <p>• {ms.bkStatsCompanies} {restoreSuccessStats.companiesRestored}</p>
                <p>• {ms.bkStatsBudgets} {restoreSuccessStats.budgetsRestored}</p>
                <p>• {ms.bkStatsWorkers} {restoreSuccessStats.workersRestored}</p>
                <p>• {ms.bkStatsProducts} {restoreSuccessStats.productsRestored}</p>
                <p className="font-bold text-emerald-400 mt-1">{ms.bkStatsNote}</p>
              </div>
            </div>
          )}
        </div>

        {/* Column 3: Info Panel & Supabase Cloud */}
        <div className="space-y-6">
          
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white">{ms.bkHybridTitle}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  {hybridStatus?.supabaseStatus === 'quota_exceeded' ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      {ms.bkHybridQuotaBadge}
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                      {ms.bkHybridActiveBadge}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {ms.bkHybridDesc}
            </p>

            {hybridStatus && (
              <div className="bg-slate-950/80 border border-white/10 rounded-2xl p-3 text-xs space-y-1">
                <div className="flex justify-between items-center text-slate-300">
                  <span>{ms.bkStatusSupabase}</span>
                  <span className={`font-bold ${hybridStatus.supabaseStatus === 'quota_exceeded' ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {hybridStatus.supabaseStatus === 'quota_exceeded' ? ms.bkQuotaReached : ms.bkOperational}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span>{ms.bkAccountsServer}</span>
                  <span className="font-bold text-amber-300">{hybridStatus.hybridCompaniesSaved}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300 pt-1 border-t border-white/5">
                  <span>{ms.bkPendingQueue}</span>
                  <span className={`font-bold ${pendingQueueCount > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                    {pendingQueueCount} {pendingQueueCount === 1 ? ms.bkRecordSingular : ms.bkRecordPlural}
                  </span>
                </div>
              </div>
            )}

            {cloudTestMessage && (
              <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-xs text-slate-300 flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{cloudTestMessage}</span>
              </div>
            )}

            {syncHybridSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{syncHybridSuccess}</span>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <button
                onClick={handleTestCloudConnection}
                disabled={isTestingCloud}
                className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isTestingCloud ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                <span>{ms.bkTestConnBtn}</span>
              </button>

              <button
                onClick={handleForceSyncToSupabase}
                disabled={isProcessingQueueState}
                className="w-full py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 active:scale-95 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isProcessingQueueState ? <Loader2 size={14} className="animate-spin text-emerald-400" /> : <RefreshCw size={14} />}
                <span>{ms.bkSyncQueueBtn}</span>
              </button>

              <button
                onClick={() => setShowSqlModal(true)}
                className="w-full py-3 px-4 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 active:scale-95 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Code size={14} />
                <span>{ms.bkViewSqlBtn}</span>
              </button>

              <button
                onClick={handleSyncAllToHybrid}
                disabled={isSyncingHybrid}
                className="w-full py-3 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 active:scale-95 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSyncingHybrid ? <Loader2 size={14} className="animate-spin text-amber-400" /> : <ShieldCheck size={14} />}
                <span>{isSyncingHybrid ? ms.bkSavingHybridBtn : ms.bkSaveHybridBtn}</span>
              </button>
            </div>
          </div>

          {/* Security Tip */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-3xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-black text-xs uppercase tracking-wider">
              <ShieldCheck size={16} /> {mt.bkSecurityTitle}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {mt.bkSecurityDesc}
            </p>
          </div>

        </div>

      </div>

      {/* SUPABASE SQL QUERY MODAL */}
      <AnimatePresence>
        {showSqlModal && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-4 sm:p-6 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <Terminal size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">{ms.bkSqlModalTitle}</h3>
                    <p className="text-xs text-slate-400">{ms.bkSqlModalSub}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowSqlModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {ms.bkSqlModalDesc}
              </p>

              <div className="relative bg-slate-950 rounded-2xl border border-white/10 p-4 overflow-x-auto flex-1 font-mono text-xs text-emerald-400">
                <pre className="whitespace-pre-wrap">{SQL_MIGRATION_QUERY}</pre>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <span className="text-[11px] text-slate-400">{ms.bkSqlFilesNote}</span>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopySql}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20 transition-all"
                  >
                    {sqlCopied ? <Check size={16} /> : <Copy size={16} />}
                    <span>{sqlCopied ? ms.bkCopied : ms.bkCopySqlBtn}</span>
                  </button>
                  <button
                    onClick={() => setShowSqlModal(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
                  >
                    {ms.bkCloseBtn}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
