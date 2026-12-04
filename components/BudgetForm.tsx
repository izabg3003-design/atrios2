import React, { useState, useMemo, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  X, 
  FileText, 
  User, 
  Phone, 
  Briefcase,
  DollarSign,
  Tag,
  CreditCard,
  Wallet,
  ShoppingCart,
  Check,
  Circle,
  Sparkles,
  Share2,
  Upload,
  Calendar,
  Crown,
  MapPin,
  Hash,
  Mail,
  MessageSquare,
  Percent,
  Clock,
  Banknote,
  Eye,
  Download
} from 'lucide-react';
import { 
  Budget, 
  BudgetStatus, 
  Company, 
  PlanType, 
  ServiceItem,
  ExpenseRecord,
  SupplyItem,
  PaymentRecord,
  CurrencyCode,
  CURRENCIES
} from '../types';
import { openSafeProofWindow } from '../services/security';
import { 
  SERVICE_CATEGORIES, 
  FREE_ITEM_LIMIT, 
  FREE_SERVICE_LIMIT, 
  FREE_EXPENSE_LIMIT, 
  FREE_PAYMENT_LIMIT 
} from '../constants';
import { Locale, translations, Translation } from '../translations';
import { getSystemStrings } from '../services/systemMessagesI18n';
import {
  useTranslatedTexts,
  getKnownServiceCategoryLabel,
  getBudgetFormExtraStrings
} from '../services/uiTranslationService';
import {
  COMMON_SUPPLY_PRESETS,
  SUPPLY_UNITS,
  findSupplyPresetByName,
  getLocalizedSupplyPresetName,
  getSupplyUiStrings,
  translateSupplyUnit
} from '../services/supplyTranslations';
import { 
  generateShortId, 
  saveBudget, 
  getStoredBudgets, 
  saveCompany,
  saveCustomServiceToCloud,
  removeCustomServiceFromCloud
} from '../services/storage';
import { v4 as uuidv4 } from 'uuid';

interface BudgetFormProps {
  company: Company;
  onSave: (budget: Budget) => void;
  onCancel: () => void;
  onUpgrade: () => void;
  initialData?: Budget;
  locale: Locale;
  currencyCode: CurrencyCode;
}

type FormTab = 'items' | 'expenses' | 'supplies' | 'payments';

const BudgetForm: React.FC<BudgetFormProps> = ({ company, onSave, onCancel, onUpgrade, initialData, locale, currencyCode }) => {
  const t = translations[locale];
  const sys = getSystemStrings(locale);
  const formExtra = useMemo(() => getBudgetFormExtraStrings(locale), [locale]);
  const supplyUi = useMemo(() => getSupplyUiStrings(locale), [locale]);
  const currencyInfo = CURRENCIES[currencyCode];
  const [activeTab, setActiveTab] = useState<FormTab>('items');
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [contactName, setContactName] = useState(initialData?.contactName || '');
  const [contactPhone, setContactPhone] = useState(initialData?.contactPhone || '');
  const [workLocation, setWorkLocation] = useState(initialData?.workLocation || '');
  const [workNumber, setWorkNumber] = useState(initialData?.workNumber || '');
  const [workPostalCode, setWorkPostalCode] = useState(initialData?.workPostalCode || '');
  const [clientNif, setClientNif] = useState(initialData?.clientNif || '');
  const [observations, setObservations] = useState(initialData?.observations || '');
  const [validity, setValidity] = useState(initialData?.validity || '');
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || '');
  const [includeIva, setIncludeIva] = useState(initialData?.includeIva || false);
  const [ivaPercentage, setIvaPercentage] = useState(initialData?.ivaPercentage || 23);
  
  const [budgetDate, setBudgetDate] = useState(
    initialData?.createdAt 
    ? initialData.createdAt.split('T')[0] 
    : new Date().toISOString().split('T')[0]
  );
  
  const [status, setStatus] = useState<BudgetStatus>(initialData?.status || BudgetStatus.PENDING);
  const [selectedServices, setSelectedServices] = useState<string[]>(initialData?.servicesSelected || []);
  const [items, setItems] = useState<ServiceItem[]>(initialData?.items || [
    { id: uuidv4(), description: '', quantity: 1, unit: t.unitDefault, pricePerUnit: 0, total: 0 }
  ]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialData?.expenses || []);
  const [supplies, setSupplies] = useState<SupplyItem[]>(initialData?.supplies || []);
  const [payments, setPayments] = useState<PaymentRecord[]>(initialData?.payments || []);
  const [projectFiles, setProjectFiles] = useState<{ name: string; url: string; id: string }[]>(initialData?.projectFiles || []);

  const [customCategories, setCustomCategories] = useState<{ id: string; name: string }[]>(() => {
    try {
      const defaultIds = SERVICE_CATEGORIES.map(c => c.id.toLowerCase());
      const parsed: { id: string; name: string }[] = [];
      const parsedIds: string[] = [];

      const addCategory = (id: string, name: string) => {
        if (!id || !name) return;
        const normId = id.toLowerCase();
        if (!defaultIds.includes(normId) && !parsedIds.includes(normId)) {
          parsed.push({ id, name });
          parsedIds.push(normId);
        }
      };

      // 1. Prioridade para serviços salvos no objeto da empresa logada (sincronizado com Supabase)
      if (company?.customServices && Array.isArray(company.customServices)) {
        company.customServices.forEach(cs => addCategory(cs.id, cs.name));
      }

      // 2. Cache local do localStorage específico desta empresa
      const companyKey = company?.id ? `atrios_custom_service_categories_${company.id}` : null;
      const stored = companyKey ? localStorage.getItem(companyKey) : localStorage.getItem('atrios_custom_service_categories');
      if (stored) {
        try {
          const localParsed = JSON.parse(stored);
          if (Array.isArray(localParsed)) {
            localParsed.forEach((cs: any) => addCategory(cs.id || cs.name, cs.name || cs.id));
          }
        } catch (e) {}
      }

      // 3. Extrai do orçamento atual se estiver editando
      if (initialData?.servicesSelected) {
        initialData.servicesSelected.forEach(sId => addCategory(sId, sId));
      }

      // 4. Também examina orçamentos locais exclusivamente da empresa atual
      if (company?.id) {
        const companyBudgets = getStoredBudgets(company.id);
        companyBudgets.forEach(b => {
          if (b.servicesSelected) {
            b.servicesSelected.forEach(sId => addCategory(sId, sId));
          }
        });
      }

      if (companyKey) {
        try {
          localStorage.setItem(companyKey, JSON.stringify(parsed));
          localStorage.setItem('atrios_custom_service_categories', JSON.stringify(parsed));
        } catch (e) {
          console.error(e);
        }
      }
      
      return parsed;
    } catch {
      return [];
    }
  });

  // Atualizar as categorias customizadas se a empresa trouxer novos serviços do Supabase
  React.useEffect(() => {
    if (company?.customServices && Array.isArray(company.customServices)) {
      const defaultIds = SERVICE_CATEGORIES.map(c => c.id.toLowerCase());
      setCustomCategories(prev => {
        const updated = [...prev];
        let changed = false;
        company.customServices?.forEach(cs => {
          if (!cs.id || !cs.name) return;
          const normId = cs.id.toLowerCase();
          if (!defaultIds.includes(normId) && !updated.some(item => item.id.toLowerCase() === normId)) {
            updated.push({ id: cs.id, name: cs.name });
            changed = true;
          }
        });
        if (changed) {
          try {
            if (company?.id) {
              localStorage.setItem(`atrios_custom_service_categories_${company.id}`, JSON.stringify(updated));
            }
            localStorage.setItem('atrios_custom_service_categories', JSON.stringify(updated));
          } catch (e) {}
          return updated;
        }
        return prev;
      });
    }
  }, [company?.customServices, company?.id]);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const allCategories = useMemo(() => {
    const list = [...SERVICE_CATEGORIES];
    customCategories.forEach(custom => {
      if (!list.some(item => item.id.toLowerCase() === custom.id.toLowerCase())) {
        list.push({
          id: custom.id,
          icon: <Briefcase size={18} />
        });
      }
    });
    return list;
  }, [customCategories]);

  const customServiceNamesToTranslate = useMemo(() => {
    return allCategories
      .filter((cat) => !getKnownServiceCategoryLabel(cat.id, locale))
      .map((cat) => {
        const custom = customCategories.find((c) => c.id.toLowerCase() === cat.id.toLowerCase());
        return custom?.name || cat.id;
      });
  }, [allCategories, customCategories, locale]);

  const translateCustomServiceLabel = useTranslatedTexts(
    customServiceNamesToTranslate,
    locale,
    true
  );

  const isPremium = company.plan !== PlanType.FREE;
  const isLocked = !isPremium && !!initialData;
  const isExpenseLocked = (id: string) => isLocked && !!initialData?.expenses?.find(e => e.id === id);
  const isPaymentLocked = (id: string) => isLocked && !!initialData?.payments?.find(p => p.id === id);
  const canAddItem = isPremium || items.length < FREE_ITEM_LIMIT;
  const canAddService = (id: string) => isPremium || selectedServices.includes(id) || selectedServices.length < FREE_SERVICE_LIMIT;
  const canAddExpense = isPremium || expenses.length < FREE_EXPENSE_LIMIT;
  const canAddPayment = isPremium || payments.length < FREE_PAYMENT_LIMIT;

  const subtotalAmount = useMemo(() => items.reduce((sum, item) => sum + item.total, 0), [items]);
  const ivaValue = useMemo(() => includeIva ? (subtotalAmount * ivaPercentage) / 100 : 0, [subtotalAmount, includeIva, ivaPercentage]);
  const totalAmount = useMemo(() => subtotalAmount + ivaValue, [subtotalAmount, ivaValue]);

  const totalExpenses = useMemo(() => expenses.reduce((sum, exp) => sum + exp.amount, 0), [expenses]);
  const totalPaid = useMemo(() => payments.reduce((sum, p) => sum + p.amount, 0), [payments]);
  const estimatedProfit = subtotalAmount - totalExpenses;
  const remainingToPay = subtotalAmount - totalPaid;

  const addItem = () => {
    if (!canAddItem) return;
    setItems([...items, { id: uuidv4(), description: '', quantity: 1, unit: t.unitDefault, pricePerUnit: 0, total: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length === 1) return;
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof ServiceItem, value: any) => {
    const updatedItems = items.map(item => {
      if (item.id === id) {
        const newItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'pricePerUnit') {
          newItem.total = newItem.quantity * newItem.pricePerUnit;
        }
        return newItem;
      }
      return item;
    });
    setItems(updatedItems);
  };

  const addExpense = () => {
    if (!canAddExpense) return;
    setExpenses([...expenses, { 
      id: uuidv4(), 
      description: '', 
      quantity: 1, 
      unit: t.unitDefault, 
      pricePerUnit: 0, 
      amount: 0, 
      date: new Date().toISOString().split('T')[0] 
    }]);
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const updateExpense = (id: string, field: keyof ExpenseRecord, value: any) => {
    const updatedExpenses = expenses.map(exp => {
      if (exp.id === id) {
        const newExp = { ...exp, [field]: value };
        if (field === 'quantity' || field === 'pricePerUnit') {
          newExp.amount = newExp.quantity * newExp.pricePerUnit;
        }
        return newExp;
      }
      return exp;
    });
    setExpenses(updatedExpenses);
  };

  // Funções da Lista de Compras / Suprimentos (Areia, Pedra, Cimento, etc.)
  const addSupply = () => {
    setSupplies([
      ...supplies,
      {
        id: uuidv4(),
        name: '',
        quantity: 1,
        unit: 'sacos',
        purchased: false
      }
    ]);
  };

  const removeSupply = (id: string) => {
    setSupplies(supplies.filter(s => s.id !== id));
  };

  const updateSupply = (id: string, field: keyof SupplyItem, value: any) => {
    setSupplies(supplies.map(s => {
      if (s.id === id) {
        return { ...s, [field]: value };
      }
      return s;
    }));
  };

  const toggleSupplyPurchased = (id: string) => {
    setSupplies(supplies.map(s => {
      if (s.id === id) {
        return { ...s, purchased: !s.purchased };
      }
      return s;
    }));
  };

  const addQuickSupply = (quickName: string, defaultQty: number, unit: string) => {
    const preset = findSupplyPresetByName(quickName);
    const matchSupply = (s: SupplyItem) => {
      if (preset) {
        const sPreset = findSupplyPresetByName(s.name);
        if (sPreset && sPreset.id === preset.id) return true;
      }
      return s.name.toLowerCase() === quickName.toLowerCase();
    };
    const exists = supplies.some(matchSupply);
    if (exists) {
      setSupplies(supplies.map(s => {
        if (matchSupply(s)) {
          return { ...s, quantity: (s.quantity || 0) + defaultQty };
        }
        return s;
      }));
      return;
    }
    setSupplies([
      ...supplies,
      {
        id: uuidv4(),
        name: quickName,
        quantity: defaultQty,
        unit,
        purchased: false
      }
    ]);
  };

  const addPayment = () => {
    if (!canAddPayment) return;
    setPayments([...payments, { id: uuidv4(), amount: 0, date: new Date().toISOString().split('T')[0], proofUrl: '' }]);
  };

  const removePayment = (id: string) => {
    setPayments(payments.filter(p => p.id !== id));
  };

  const updatePayment = (id: string, field: keyof PaymentRecord, value: any) => {
    const updatedPayments = payments.map(p => {
      if (p.id === id) return { ...p, [field]: value };
      return p;
    });
    setPayments(updatedPayments);
  };

  const handlePaymentProofUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // 500kb limit
        alert(translations[locale].imageTooLarge);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        updatePayment(id, 'proofUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadProof = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    const isPdf = url.startsWith('data:application/pdf');
    link.download = isPdf ? name : `comprovativo_${name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const viewProof = (url: string) => {
    openSafeProofWindow(url);
  };

  const handleProjectFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      if (!isPremium) {
        alert(t.upgradeToUploadFiles);
        return;
      }

      Array.from(files).forEach((file: any) => {
        if (file.type !== 'application/pdf') {
          alert(sys.onlyPdfAllowed);
          return;
        }
        if (file.size > 2000000) { // 2MB limit for project files
          alert(translations[locale].imageTooLarge);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          setProjectFiles(prev => [...prev, {
            id: uuidv4(),
            name: file.name,
            url: reader.result as string
          }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeProjectFile = (id: string) => {
    setProjectFiles(prev => prev.filter(f => f.id !== id));
  };

  const toggleService = (serviceId: string) => {
    if (selectedServices.includes(serviceId)) {
      setSelectedServices(prev => prev.filter(s => s !== serviceId));
    } else if (canAddService(serviceId)) {
      setSelectedServices(prev => [...prev, serviceId]);
    }
  };

  const getTranslatedServiceLabel = (id: string) => {
    const known = getKnownServiceCategoryLabel(id, locale);
    if (known) return known;
    const custom = customCategories.find(c => c.id.toLowerCase() === id.toLowerCase());
    const rawLabel = custom ? custom.name : id;
    return translateCustomServiceLabel(rawLabel);
  };

  const handleAddCustomCategory = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newCategoryName.trim()) return;
    
    const cleanName = newCategoryName.trim();
    const id = cleanName;
    
    const defaultIds = SERVICE_CATEGORIES.map(c => c.id.toLowerCase());
    const customIds = customCategories.map(c => c.id.toLowerCase());
    
    if (defaultIds.includes(id.toLowerCase()) || customIds.includes(id.toLowerCase())) {
      alert(sys.serviceCategoryExists);
      return;
    }

    const updated = [...customCategories, { id, name: cleanName }];
    setCustomCategories(updated);
    try {
      if (company?.id) {
        localStorage.setItem(`atrios_custom_service_categories_${company.id}`, JSON.stringify(updated));
      }
      localStorage.setItem('atrios_custom_service_categories', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }

    // Sincroniza diretamente na tabela service_categories e no perfil da empresa
    if (company?.id) {
      saveCustomServiceToCloud(company.id, { id, name: cleanName }).catch(err => {
        console.warn("Erro ao salvar serviço em service_categories:", err);
      });

      const updatedCompany = {
        ...company,
        customServices: updated
      };
      saveCompany(updatedCompany).catch(err => console.error("Erro ao sincronizar novo serviço com o Supabase:", err));
    }

    if (canAddService(id)) {
      setSelectedServices(prev => [...prev, id]);
    } else {
      alert(sys.serviceCategoryFreeLimit);
    }

    setNewCategoryName('');
    setShowAddCategoryModal(false);
  };

  const handleRemoveCustomCategory = (categoryId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(sys.confirmRemoveCategory)) return;

    const updated = customCategories.filter(c => c.id.toLowerCase() !== categoryId.toLowerCase());
    setCustomCategories(updated);
    setSelectedServices(prev => prev.filter(s => s.toLowerCase() !== categoryId.toLowerCase()));
    try {
      if (company?.id) {
        localStorage.setItem(`atrios_custom_service_categories_${company.id}`, JSON.stringify(updated));
      }
      localStorage.setItem('atrios_custom_service_categories', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }

    if (company?.id) {
      removeCustomServiceFromCloud(company.id, categoryId).catch(err => {
        console.warn("Erro ao remover serviço de service_categories:", err);
      });

      const updatedCompany = {
        ...company,
        customServices: updated
      };
      saveCompany(updatedCompany).catch(err => console.error("Erro ao sincronizar remoção de serviço com o Supabase:", err));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientName || !contactName) {
      alert(sys.fillClientAndContact);
      return;
    }

    if (!isPremium) {
      const confirmSave = window.confirm(sys.freePlanLockWarning);
      if (!confirmSave) return;
    }

    try {
      const finalDate = new Date(budgetDate);
      if (isNaN(finalDate.getTime())) {
        finalDate.setTime(new Date().getTime());
      }

      const budgetToSave: Budget = {
        ...initialData,
        id: initialData?.id || generateShortId(),
        companyId: company.id,
        clientName,
        contactName,
        contactPhone,
        workLocation,
        workNumber,
        workPostalCode,
        clientNif,
        servicesSelected: selectedServices,
        items,
        expenses,
        supplies,
        payments,
        projectFiles,
        totalAmount,
        status,
        observations,
        validity,
        paymentMethod,
        includeIva,
        ivaPercentage,
        createdAt: finalDate.toISOString(),
      };

      onSave(budgetToSave);
    } catch (err: any) {
      console.error("Error in handleSubmit:", err);
      alert(sys.errorProcessingBudget(err?.message || ''));
    }
  };

  const formatValue = (val: number) => {
    return (val * currencyInfo.rate).toLocaleString(locale, { style: 'currency', currency: currencyCode });
  };

  return (
    <div className="bg-white rounded-[1.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in duration-500">
      <div className="relative px-4 sm:px-10 py-6 bg-slate-900 text-white flex flex-col lg:flex-row justify-between items-center gap-6">
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-4">
          <h2 className="text-xl sm:text-2xl font-black flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('items')}>
            <FileText size={20} className="sm:w-6 sm:h-6" /> {initialData ? t.saveBudget : t.newBudget} 
            {initialData && <span className="text-[10px] bg-white/20 px-2 sm:px-3 py-1 rounded-full uppercase ml-2">#{initialData.id}</span>}
          </h2>
          <div className="h-8 w-[1px] bg-white/20 hidden xl:block" />
          
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 bg-white/10 px-3 sm:px-4 py-1.5 rounded-full">
              <Calendar size={12} className="text-blue-400 sm:w-3.5 sm:h-3.5" />
              <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest">{t.date}:</span>
              <input 
                type="date" 
                value={budgetDate} 
                onChange={e => setBudgetDate(e.target.value)}
                disabled={isLocked}
                className="bg-transparent text-[8px] sm:text-[10px] font-black uppercase outline-none cursor-pointer text-white [color-scheme:dark] disabled:opacity-50"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 bg-white/10 px-3 sm:px-4 py-1.5 rounded-full">
              <Tag size={12} className="text-amber-400 sm:w-3.5 sm:h-3.5" />
              <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest">{t.budgetStatusLabel}:</span>
              <select 
                value={status} 
                onChange={e => setStatus(e.target.value as BudgetStatus)}
                className="bg-transparent text-[8px] sm:text-[10px] font-black uppercase outline-none cursor-pointer text-white disabled:opacity-50"
              >
                <option value={BudgetStatus.PENDING} className="text-slate-900">{t.statusPending}</option>
                <option value={BudgetStatus.APPROVED} className="text-slate-900">{t.statusApproved}</option>
                <option value={BudgetStatus.REJECTED} className="text-slate-900">{t.statusRejected}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button 
              type="button"
              onClick={() => setActiveTab('items')}
              className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-sm ${
                activeTab === 'items' ? 'bg-white text-slate-900 scale-105' : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <Briefcase size={14} className="sm:w-4 sm:h-4" /> {t.serviceItems}
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('expenses')}
              className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-sm ${
                activeTab === 'expenses' ? 'bg-red-50 text-white scale-105' : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <Wallet size={14} className="sm:w-4 sm:h-4" /> {t.recordExpenses}
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('supplies')}
              className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-sm ${
                activeTab === 'supplies' ? 'bg-amber-400 text-slate-900 scale-105 font-black' : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <ShoppingCart size={14} className="sm:w-4 sm:h-4 text-amber-300" /> {formExtra.shoppingListTab} ({supplies.length})
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('payments')}
              className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[8px] sm:text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-sm ${
                activeTab === 'payments' ? 'bg-emerald-50 text-white scale-105' : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              <CreditCard size={14} className="sm:w-4 sm:h-4" /> {t.recordPayments}
            </button>
          </div>
        </div>
        <button 
          type="button" 
          onClick={onCancel} 
          className="p-2.5 bg-rose-500/20 text-rose-300 hover:bg-rose-600 hover:text-white rounded-full transition-all shadow-lg animate-pulse hover:animate-none hover:scale-110 active:scale-95 cursor-pointer hidden lg:flex items-center justify-center border border-rose-400/30"
          title={t.cancel || "Sair"}
        >
          <X size={24} />
        </button>
        <button 
          type="button" 
          onClick={onCancel} 
          className="absolute top-4 right-4 p-2.5 bg-rose-500/20 text-rose-300 hover:bg-rose-600 hover:text-white rounded-full transition-all shadow-lg animate-pulse hover:animate-none hover:scale-110 active:scale-95 cursor-pointer lg:hidden flex items-center justify-center border border-rose-400/30 z-10"
          title={t.cancel || "Sair"}
        >
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-10 space-y-8 sm:space-y-12">
        <section className="space-y-4 sm:space-y-6">
          <h4 className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1"><User size={14} className="sm:w-4 sm:h-4" /> {t.clientIdentification}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="space-y-1 sm:space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1">{t.clientName}</label>
              <input type="text" value={clientName || ''} onChange={e => setClientName(e.target.value)} disabled={isLocked} placeholder={t.clientPlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1">{t.contactName}</label>
              <input type="text" value={contactName || ''} onChange={e => setContactName(e.target.value)} disabled={isLocked} placeholder={t.contactPlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1">{t.phone}</label>
              <input type="tel" value={contactPhone || ''} onChange={e => setContactPhone(e.target.value)} disabled={isLocked} placeholder={t.phonePlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1">{t.clientNif}</label>
              <input type="text" value={clientNif || ''} onChange={e => setClientNif(e.target.value)} disabled={isLocked} placeholder={t.nifPlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-2">
            <div className="space-y-1 sm:space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1 flex items-center gap-1"><MapPin size={12} /> {t.workLocation}</label>
              <input type="text" value={workLocation || ''} onChange={e => setWorkLocation(e.target.value)} disabled={isLocked} placeholder={t.locationPlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1 flex items-center gap-1"><Hash size={12} /> {t.workNumber}</label>
              <input type="text" value={workNumber || ''} onChange={e => setWorkNumber(e.target.value)} disabled={isLocked} placeholder={t.numberPlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
            <div className="space-y-1 sm:space-y-2 sm:col-span-2 lg:col-span-1">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1 flex items-center gap-1"><Mail size={12} /> {t.workPostalCode}</label>
              <input type="text" value={workPostalCode || ''} onChange={e => setWorkPostalCode(e.target.value)} disabled={isLocked} placeholder={t.postalCodePlaceholder} className="w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm disabled:opacity-50" />
            </div>
          </div>
        </section>

        <section className="space-y-4 sm:space-y-6">
          <h4 className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
            <FileText size={14} className="sm:w-4 sm:h-4" /> {t.projectFilesLabel}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projectFiles.map(file => (
              <div key={file.id} className="flex items-center justify-between p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileText size={20} className="text-red-500 shrink-0" />
                  <span className="text-sm font-bold text-slate-700 truncate">{file.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => viewProof(file.url)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                    <Eye size={16} />
                  </button>
                  <button type="button" onClick={() => downloadProof(file.url, file.name)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                    <Download size={16} />
                  </button>
                  <button type="button" onClick={() => removeProjectFile(file.id)} disabled={isLocked} className="p-2 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-30">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            
            {isPremium && !isLocked && (
              <button 
                type="button" 
                onClick={() => fileInputRefs.current['projectFiles']?.click()}
                className="flex items-center justify-center gap-3 p-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-slate-900 hover:text-slate-900 transition-all group"
              >
                <Upload size={20} className="group-hover:scale-110 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest">{t.addFileLabel}</span>
                <input 
                  type="file" 
                  ref={el => fileInputRefs.current['projectFiles'] = el}
                  onChange={handleProjectFileUpload}
                  accept=".pdf"
                  multiple
                  className="hidden"
                />
              </button>
            )}

            {!isPremium && !isLocked && (
              <div className="flex flex-col items-center justify-center gap-3 p-6 bg-amber-50 border-2 border-dashed border-amber-200 rounded-2xl text-amber-600">
                <div className="flex items-center gap-2">
                  <Crown size={18} className="text-amber-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Premium</span>
                </div>
                <p className="text-[10px] font-bold text-center opacity-80">{t.upgradeToUploadFiles}</p>
                <button type="button" onClick={onUpgrade} className="text-[10px] font-black uppercase underline decoration-2 underline-offset-4 hover:text-amber-700 transition-colors">
                  {t.updatePlanBtn}
                </button>
              </div>
            )}
          </div>
        </section>

        {activeTab === 'items' && (
          <div className="space-y-12 animate-in fade-in duration-300">
            <section className="space-y-6">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1"><Briefcase size={16} /> {t.servicesIncluded}</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
                {allCategories.map(category => {
                  const isCustom = customCategories.some(c => c.id.toLowerCase() === category.id.toLowerCase());
                  return (
                    <div key={category.id} className="relative group/card">
                      <button 
                        type="button" 
                        onClick={() => toggleService(category.id)} 
                        disabled={isLocked}
                        className={`w-full h-full flex flex-col items-center justify-center p-4 rounded-[1.5rem] border-2 transition-all group ${
                          selectedServices.includes(category.id) 
                          ? 'border-slate-900 bg-slate-900 text-white shadow-xl shadow-slate-900/10' 
                          : canAddService(category.id) 
                            ? 'border-slate-100 bg-white text-slate-500 hover:border-slate-300'
                            : 'border-slate-50 bg-slate-50 text-slate-200 cursor-not-allowed'
                        } ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <div className="mb-2">{category.icon}</div>
                        <span className="text-[9px] font-black uppercase text-center break-words max-w-full">{getTranslatedServiceLabel(category.id)}</span>
                      </button>
                      {isCustom && !isLocked && (
                        <button
                          type="button"
                          onClick={(e) => handleRemoveCustomCategory(category.id, e)}
                          title={t.removeService}
                          className="absolute -top-1.5 -right-1.5 p-1 bg-red-100 hover:bg-red-500 text-red-600 hover:text-white rounded-full transition-colors opacity-0 group-hover/card:opacity-100 shadow-sm"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}
                {!isLocked && (
                  <button 
                    type="button" 
                    onClick={() => setShowAddCategoryModal(true)}
                    className="flex flex-col items-center justify-center p-4 rounded-[1.5rem] border-2 border-dashed border-slate-200 bg-slate-50/50 text-slate-400 hover:border-amber-500 hover:text-amber-500 hover:bg-white transition-all cursor-pointer h-full min-h-[90px] group"
                  >
                    <div className="mb-2 bg-slate-100 group-hover:bg-amber-50 p-2 rounded-full text-slate-500 group-hover:text-amber-500 transition-colors">
                      <Plus size={18} />
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 group-hover:text-amber-500 transition-colors">{t.newCategory}</span>
                  </button>
                )}
              </div>
            </section>

            <section className="space-y-6">
              <div className="flex flex-wrap justify-between items-end px-1 gap-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Plus size={16} /> {t.serviceItems}</h4>
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                   <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
                      <input 
                        type="checkbox" 
                        id="includeIva"
                        checked={includeIva} 
                        onChange={e => setIncludeIva(e.target.checked)} 
                        disabled={isLocked}
                        className="w-5 h-5 accent-slate-900 rounded disabled:opacity-50"
                      />
                      <label htmlFor="includeIva" className="text-[10px] font-black text-slate-500 uppercase tracking-widest cursor-pointer select-none">{t.includeIva}</label>
                   </div>
                   {includeIva && (
                     <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 animate-in fade-in slide-in-from-right-2 duration-300">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.ivaRate}</label>
                        <input 
                          type="number" 
                          value={ivaPercentage === 0 ? '' : ivaPercentage} 
                          onChange={e => setIvaPercentage(e.target.value === '' ? 0 : Number(e.target.value))} 
                          disabled={isLocked}
                          placeholder="0"
                          className="w-16 bg-transparent outline-none font-black text-slate-900 disabled:opacity-50"
                        />
                     </div>
                   )}
                   <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">{t.currencyLabel}: <span className="text-slate-900 font-black">{currencyCode}</span></div>
                </div>
              </div>
              
              <div className="hidden md:block overflow-x-auto border-2 border-slate-100 rounded-[2rem]">
                <table className="w-full border-collapse min-w-[900px]">
                  <thead>
                    <tr className="text-left text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">
                      <th className="p-5 border-b border-slate-100">{t.description}</th>
                      <th className="p-5 border-b border-slate-100 w-24">{t.quantity}</th>
                      <th className="p-5 border-b border-slate-100 w-44">{t.unitPrice}</th>
                      <th className="p-5 border-b border-slate-100 w-24">{t.unit}</th>
                      <th className="p-5 border-b border-slate-100 w-64 text-right">{t.total}</th>
                      <th className="p-5 border-b border-slate-100 w-16"></th>
                    </tr>
                  </thead>
                   <tbody className="divide-y divide-slate-100">
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-5">
                          <input type="text" value={item.description || ''} onChange={e => updateItem(item.id, 'description', e.target.value)} disabled={isLocked} className="w-full bg-transparent outline-none font-bold text-slate-900 disabled:opacity-50" placeholder={t.descriptionPlaceholder} />
                        </td>
                        <td className="p-5">
                          <input type="number" value={item.quantity === 0 ? '' : item.quantity} onChange={e => updateItem(item.id, 'quantity', e.target.value === '' ? 0 : Number(e.target.value))} disabled={isLocked} placeholder="0" className="w-full bg-transparent outline-none font-black text-slate-900 disabled:opacity-50" />
                        </td>
                        <td className="p-5">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-black text-slate-400">{currencyInfo.symbol}</span>
                            <input 
                              type="number" 
                              step="0.01" 
                              value={item.pricePerUnit === 0 ? '' : (item.pricePerUnit * currencyInfo.rate)} 
                              onChange={e => updateItem(item.id, 'pricePerUnit', e.target.value === '' ? 0 : Number(e.target.value) / currencyInfo.rate)} 
                              disabled={isLocked}
                              placeholder="0.00"
                              className="w-full bg-transparent outline-none font-black disabled:opacity-50" 
                            />
                          </div>
                        </td>
                        <td className="p-5">
                          <input type="text" value={item.unit || ''} onChange={e => updateItem(item.id, 'unit', e.target.value)} disabled={isLocked} className="w-full bg-transparent outline-none font-bold text-slate-500 disabled:opacity-50" placeholder={t.unitDefault} />
                        </td>
                        <td className="p-5 font-black text-slate-900 text-right whitespace-nowrap text-lg">
                          {formatValue(item.total)}
                        </td>
                        <td className="p-5 text-right">
                          <button type="button" onClick={() => removeItem(item.id)} disabled={isLocked} className="p-2 text-slate-200 hover:text-red-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View for Items */}
              <div className="md:hidden space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="bg-white border-2 border-slate-100 rounded-[1.5rem] p-5 space-y-4 relative overflow-hidden group">
                    <button 
                      type="button" 
                      onClick={() => removeItem(item.id)} 
                      disabled={isLocked}
                      className="absolute top-4 right-4 p-2 text-slate-200 hover:text-red-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Trash2 size={18} />
                    </button>
                    
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.description}</label>
                      <input 
                        type="text" 
                        value={item.description || ''} 
                        onChange={e => updateItem(item.id, 'description', e.target.value)} 
                        disabled={isLocked}
                        className="w-full bg-transparent outline-none font-bold text-slate-900 text-sm disabled:opacity-50" 
                        placeholder={t.descriptionPlaceholder} 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.quantity}</label>
                        <input 
                          type="number" 
                          value={item.quantity === 0 ? '' : item.quantity} 
                          onChange={e => updateItem(item.id, 'quantity', e.target.value === '' ? 0 : Number(e.target.value))} 
                          disabled={isLocked}
                          placeholder="0" 
                          className="w-full bg-slate-50 px-3 py-2 rounded-lg outline-none font-black text-slate-900 text-sm disabled:opacity-50" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.unit}</label>
                        <input 
                          type="text" 
                          value={item.unit || ''} 
                          onChange={e => updateItem(item.id, 'unit', e.target.value)} 
                          disabled={isLocked}
                          className="w-full bg-slate-50 px-3 py-2 rounded-lg outline-none font-bold text-slate-500 text-sm disabled:opacity-50" 
                          placeholder={t.unitDefault} 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 items-end">
                      <div className="space-y-1">
                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.unitPrice}</label>
                        <div className="flex items-center gap-1 bg-slate-50 px-3 py-2 rounded-lg">
                          <span className="text-[10px] font-black text-slate-400">{currencyInfo.symbol}</span>
                          <input 
                            type="number" 
                            step="0.01" 
                            value={item.pricePerUnit === 0 ? '' : (item.pricePerUnit * currencyInfo.rate)} 
                            onChange={e => updateItem(item.id, 'pricePerUnit', e.target.value === '' ? 0 : Number(e.target.value) / currencyInfo.rate)} 
                            disabled={isLocked}
                            placeholder="0.00"
                            className="w-full bg-transparent outline-none font-black text-sm disabled:opacity-50" 
                          />
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.total}</p>
                        <p className="font-black text-slate-900 text-lg">{formatValue(item.total)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {canAddItem ? (
                <button type="button" onClick={addItem} disabled={isLocked} className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2rem] text-slate-400 font-black uppercase tracking-widest text-xs hover:border-slate-900 hover:text-slate-900 transition-all flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed">
                  <Plus size={18} /> {t.addItem}
                </button>
              ) : (
                <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 text-xs font-bold text-amber-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Crown size={16} className="text-amber-500" />
                    {t.itemsLimitReached}
                  </div>
                  <button type="button" onClick={onUpgrade} className="text-[10px] font-black uppercase text-amber-600 hover:underline">{t.updatePlanBtn}</button>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-8 mt-8">
                <div className="flex flex-col gap-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                      <Clock size={16} /> {t.estimateValidity}
                    </h4>
                    <input 
                      type="text" 
                      value={validity || ''} 
                      onChange={e => setValidity(e.target.value)} 
                      disabled={isLocked}
                      placeholder={t.validityPlaceholder}
                      className="w-full px-6 py-5 rounded-[2rem] bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-slate-700 disabled:opacity-50"
                    />
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                      <Banknote size={16} /> {t.paymentMethodLabel}
                    </h4>
                    <input 
                      type="text" 
                      value={paymentMethod || ''} 
                      onChange={e => setPaymentMethod(e.target.value)} 
                      disabled={isLocked}
                      placeholder={t.paymentMethodPlaceholder}
                      className="w-full px-6 py-5 rounded-[2rem] bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-slate-700 disabled:opacity-50"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                    <MessageSquare size={16} /> {t.observationsLabel}
                  </h4>
                  <textarea 
                    value={observations || ''} 
                    onChange={e => setObservations(e.target.value)} 
                    disabled={isLocked}
                    placeholder={t.observationsPlaceholder}
                    className="w-full h-full px-6 py-5 rounded-[2rem] bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-slate-700 resize-none min-h-[220px] disabled:opacity-50"
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="p-8 bg-red-50 rounded-[2rem] border border-red-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">{t.totalExpenses}</p>
                <p className="text-3xl font-black text-red-600">{formatValue(totalExpenses)}</p>
              </div>
              <div className="p-4 bg-white/50 rounded-2xl"><Wallet className="text-red-500" size={32} /></div>
            </div>

            <div className="hidden md:block overflow-x-auto border-2 border-slate-100 rounded-[2rem]">
              <table className="w-full border-collapse min-w-[900px]">
                <thead>
                  <tr className="text-left text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">
                    <th className="p-5 border-b border-slate-100">{t.description}</th>
                    <th className="p-5 border-b border-slate-100 w-32">{t.date}</th>
                    <th className="p-5 border-b border-slate-100 w-24 text-center">{t.quantity}</th>
                    <th className="p-5 border-b border-slate-100 w-44">{t.unitPrice}</th>
                    <th className="p-5 border-b border-slate-100 w-24">{t.unit}</th>
                    <th className="p-5 border-b border-slate-100 w-64 text-right">{t.total}</th>
                    <th className="p-5 border-b border-slate-100 w-16"></th>
                  </tr>
                </thead>
               <tbody className="divide-y divide-slate-100">
                 {expenses.map((expense) => (
                   <tr key={expense.id} className="hover:bg-slate-50/50 transition-colors">
                     <td className="p-5">
                       <input type="text" value={expense.description || ''} onChange={e => updateExpense(expense.id, 'description', e.target.value)} disabled={isExpenseLocked(expense.id)} className="w-full bg-transparent outline-none font-bold text-slate-900 disabled:opacity-50" placeholder={t.expenseDescription} />
                     </td>
                     <td className="p-5">
                       <input type="date" value={expense.date || ''} onChange={e => updateExpense(expense.id, 'date', e.target.value)} disabled={isExpenseLocked(expense.id)} className="w-full bg-transparent outline-none font-bold text-slate-500 disabled:opacity-50" />
                     </td>
                     <td className="p-5">
                       <input type="number" value={expense.quantity === 0 ? '' : expense.quantity} onChange={e => updateExpense(expense.id, 'quantity', e.target.value === '' ? 0 : Number(e.target.value))} disabled={isExpenseLocked(expense.id)} placeholder="0" className="w-full bg-transparent outline-none font-black text-slate-900 text-center disabled:opacity-50" />
                     </td>
                     <td className="p-5">
                       <div className="flex items-center gap-1">
                         <span className="text-[10px] font-black text-slate-400">{currencyInfo.symbol}</span>
                         <input 
                           type="number" 
                           step="0.01" 
                           value={expense.pricePerUnit === 0 ? '' : (expense.pricePerUnit * currencyInfo.rate)} 
                           onChange={e => updateExpense(expense.id, 'pricePerUnit', e.target.value === '' ? 0 : Number(e.target.value) / currencyInfo.rate)} 
                           disabled={isExpenseLocked(expense.id)}
                           placeholder="0.00"
                           className="w-full bg-transparent outline-none font-black disabled:opacity-50" 
                         />
                       </div>
                     </td>
                     <td className="p-5">
                       <input type="text" value={expense.unit || ''} onChange={e => updateExpense(expense.id, 'unit', e.target.value)} disabled={isExpenseLocked(expense.id)} className="w-full bg-transparent outline-none font-bold text-slate-500 disabled:opacity-50" placeholder={t.unitDefault} />
                     </td>
                     <td className="p-5 font-black text-slate-900 text-right whitespace-nowrap text-lg">
                       {formatValue(expense.amount)}
                     </td>
                     <td className="p-5 text-right">
                       <button type="button" onClick={() => removeExpense(expense.id)} disabled={isExpenseLocked(expense.id)} className="p-2 text-slate-200 hover:text-red-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                         <Trash2 size={18} />
                       </button>
                     </td>
                   </tr>
                 ))}
               </tbody>
              </table>
            </div>

             {/* Mobile Card View for Expenses */}
            <div className="md:hidden space-y-4">
              {expenses.map((expense) => (
                <div key={expense.id} className="bg-white border-2 border-slate-100 rounded-[1.5rem] p-5 space-y-4 relative overflow-hidden group">
                  <button 
                    type="button" 
                    onClick={() => removeExpense(expense.id)} 
                    disabled={isExpenseLocked(expense.id)}
                    className="absolute top-4 right-4 p-2 text-slate-200 hover:text-red-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Trash2 size={18} />
                  </button>
                  
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.description}</label>
                    <input 
                      type="text" 
                      value={expense.description || ''} 
                      onChange={e => updateExpense(expense.id, 'description', e.target.value)} 
                      disabled={isExpenseLocked(expense.id)}
                      className="w-full bg-transparent outline-none font-bold text-slate-900 text-sm disabled:opacity-50" 
                      placeholder={t.expenseDescription} 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.date}</label>
                      <input 
                        type="date" 
                        value={expense.date || ''} 
                        onChange={e => updateExpense(expense.id, 'date', e.target.value)} 
                        disabled={isExpenseLocked(expense.id)}
                        className="w-full bg-slate-50 px-3 py-2 rounded-lg outline-none font-bold text-slate-500 text-sm disabled:opacity-50" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.quantity}</label>
                      <input 
                        type="number" 
                        value={expense.quantity === 0 ? '' : expense.quantity} 
                        onChange={e => updateExpense(expense.id, 'quantity', e.target.value === '' ? 0 : Number(e.target.value))} 
                        disabled={isExpenseLocked(expense.id)}
                        placeholder="0" 
                        className="w-full bg-slate-50 px-3 py-2 rounded-lg outline-none font-black text-slate-900 text-sm disabled:opacity-50" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 items-end">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{t.unitPrice}</label>
                      <div className="flex items-center gap-1 bg-slate-50 px-3 py-2 rounded-lg">
                        <span className="text-[10px] font-black text-slate-400">{currencyInfo.symbol}</span>
                        <input 
                          type="number" 
                          step="0.01" 
                          value={expense.pricePerUnit === 0 ? '' : (expense.pricePerUnit * currencyInfo.rate)} 
                          onChange={e => updateExpense(expense.id, 'pricePerUnit', e.target.value === '' ? 0 : Number(e.target.value) / currencyInfo.rate)} 
                          disabled={isExpenseLocked(expense.id)}
                          placeholder="0.00"
                          className="w-full bg-transparent outline-none font-black text-sm disabled:opacity-50" 
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.total}</p>
                      <p className="font-black text-slate-900 text-lg">{formatValue(expense.amount)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

             {canAddExpense ? (
               <button type="button" onClick={addExpense} className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2rem] text-slate-400 font-black uppercase tracking-widest text-xs hover:border-red-500 hover:text-red-500 transition-all flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed">
                 <Plus size={18} /> {t.addExpense}
               </button>
             ) : (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 text-xs font-bold text-amber-700 flex items-center gap-3">
                <Crown size={16} className="text-amber-500" />
                {t.expenseLimitReached}
              </div>
            )}
          </div>
        )}

        {activeTab === 'supplies' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Header de Estatísticas e Ações */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{formExtra.totalSupplies}</p>
                <p className="text-2xl sm:text-3xl font-black text-slate-900">{supplies.length}</p>
              </div>

              <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">{formExtra.toBuy}</p>
                <p className="text-2xl sm:text-3xl font-black text-amber-800">
                  {supplies.filter(s => !s.purchased).length}
                </p>
              </div>

              <div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">{formExtra.alreadyBought}</p>
                <p className="text-2xl sm:text-3xl font-black text-emerald-800">
                  {supplies.filter(s => s.purchased).length}
                </p>
              </div>

              <div className="p-6 bg-slate-900 text-white rounded-[2rem] border border-slate-800 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{formExtra.estMaterialCost}</p>
                  <p className="text-xl sm:text-2xl font-black text-amber-400">
                    {formatValue(supplies.reduce((acc, s) => acc + ((s.estimatedPrice || 0) * (s.quantity || 1)), 0))}
                  </p>
                </div>
              </div>
            </div>

            {/* Ações e Atalhos Rápidos */}
            <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-200/80 space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600">
                  <Sparkles size={16} className="text-amber-500" />
                  <span>{formExtra.quickAddTitle}</span>
                </div>

                {supplies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      let text = `${supplyUi.waHeader}\n`;
                      text += `🏢 *${supplyUi.waClientLabel}:* ${clientName || t.budgetRef}\n`;
                      if (workLocation) text += `📍 *${supplyUi.waLocationLabel}:* ${workLocation}\n`;
                      text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

                      const pending = supplies.filter(s => !s.purchased);
                      const completed = supplies.filter(s => s.purchased);

                      if (pending.length > 0) {
                        text += `${supplyUi.waToBuyHeader(pending.length)}\n`;
                        pending.forEach(item => {
                          const itemName = getLocalizedSupplyPresetName(item.name, locale) || item.name || supplyUi.waUnnamed;
                          const itemUnit = translateSupplyUnit(item.unit, locale);
                          text += `▫️ ${item.quantity} ${itemUnit} - *${itemName}*`;
                          if (item.notes) text += ` _(${item.notes})_`;
                          text += `\n`;
                        });
                        text += `\n`;
                      }

                      if (completed.length > 0) {
                        text += `${supplyUi.waBoughtHeader(completed.length)}\n`;
                        completed.forEach(item => {
                          const itemName = getLocalizedSupplyPresetName(item.name, locale) || item.name || supplyUi.waUnnamed;
                          const itemUnit = translateSupplyUnit(item.unit, locale);
                          text += `▪️ ~${item.quantity} ${itemUnit} - ${itemName}~\n`;
                        });
                        text += `\n`;
                      }

                      navigator.clipboard.writeText(text);
                      const encoded = encodeURIComponent(text);
                      window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                  >
                    <Share2 size={14} />
                    <span>{formExtra.sendWhatsapp}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {COMMON_SUPPLY_PRESETS.filter(p => p.showInBudgetForm).map((preset) => {
                  const localizedName = getLocalizedSupplyPresetName(preset.canonicalName, locale) || preset.canonicalName;
                  const localizedUnit = translateSupplyUnit(preset.unit, locale);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => addQuickSupply(localizedName, preset.defaultQty, preset.unit)}
                      className="px-3 py-1.5 bg-white hover:bg-amber-100 hover:text-amber-900 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-all flex items-center gap-1 shadow-sm active:scale-95"
                    >
                      <Plus size={12} className="text-slate-400" />
                      <span>{localizedName}</span>
                      <span className="text-[10px] text-slate-400 font-normal">({preset.defaultQty} {localizedUnit})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tabela de Suprimentos no Desktop */}
            <div className="hidden md:block overflow-x-auto border-2 border-slate-100 rounded-[2rem]">
              <table className="w-full border-collapse min-w-[850px]">
                <thead>
                  <tr className="text-left text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">
                    <th className="p-5 border-b border-slate-100 w-16 text-center">{formExtra.statusLabel}</th>
                    <th className="p-5 border-b border-slate-100">{formExtra.materialLabel}</th>
                    <th className="p-5 border-b border-slate-100 w-24 text-center">{formExtra.qtyLabel}</th>
                    <th className="p-5 border-b border-slate-100 w-36">{formExtra.unitLabel}</th>
                    <th className="p-5 border-b border-slate-100 w-40">{formExtra.estPriceLabel}</th>
                    <th className="p-5 border-b border-slate-100">{formExtra.notesVendorLabel}</th>
                    <th className="p-5 border-b border-slate-100 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {supplies.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-slate-400 text-xs font-bold">
                        {formExtra.emptyMaterialsMsg}
                      </td>
                    </tr>
                  ) : (
                    supplies.map((supply) => (
                      <tr 
                        key={supply.id} 
                        className={`transition-colors ${supply.purchased ? 'bg-slate-50/60 opacity-70' : 'hover:bg-slate-50/50'}`}
                      >
                        <td className="p-5 text-center">
                          <button
                            type="button"
                            onClick={() => toggleSupplyPurchased(supply.id)}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all mx-auto ${
                              supply.purchased
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'bg-slate-100 hover:bg-amber-100 text-slate-400 border border-slate-300'
                            }`}
                            title={supply.purchased ? formExtra.boughtLabel : formExtra.pendingLabel}
                          >
                            {supply.purchased ? <Check size={16} className="stroke-[3]" /> : <Circle size={14} />}
                          </button>
                        </td>

                        <td className="p-5">
                          <input 
                            type="text" 
                            value={getLocalizedSupplyPresetName(supply.name, locale) ?? (supply.name || '')} 
                            onChange={e => updateSupply(supply.id, 'name', e.target.value)} 
                            placeholder={formExtra.materialPlaceholder} 
                            className={`w-full bg-transparent outline-none font-bold text-slate-900 ${supply.purchased ? 'line-through text-slate-400' : ''}`} 
                          />
                        </td>

                        <td className="p-5">
                          <input 
                            type="number" 
                            min="0.1"
                            step="any"
                            value={supply.quantity || 1} 
                            onChange={e => updateSupply(supply.id, 'quantity', parseFloat(e.target.value) || 0)} 
                            className="w-full bg-transparent outline-none font-black text-slate-900 text-center" 
                          />
                        </td>

                        <td className="p-5">
                          <select
                            value={supply.unit || 'sacos'}
                            onChange={e => updateSupply(supply.id, 'unit', e.target.value)}
                            className="w-full bg-transparent outline-none font-bold text-slate-700 text-xs cursor-pointer"
                          >
                            {SUPPLY_UNITS.map((u) => (
                              <option key={u.value} value={u.value}>
                                {translateSupplyUnit(u.value, locale, true)}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="p-5">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-black text-slate-400">{currencyInfo.symbol}</span>
                            <input 
                              type="number" 
                              step="0.01" 
                              value={supply.estimatedPrice === undefined ? '' : (supply.estimatedPrice * currencyInfo.rate)} 
                              onChange={e => updateSupply(supply.id, 'estimatedPrice', e.target.value === '' ? undefined : Number(e.target.value) / currencyInfo.rate)} 
                              placeholder="0.00"
                              className="w-full bg-transparent outline-none font-bold text-slate-700 text-sm" 
                            />
                          </div>
                        </td>

                        <td className="p-5">
                          <input 
                            type="text" 
                            value={supply.notes || ''} 
                            onChange={e => updateSupply(supply.id, 'notes', e.target.value)} 
                            placeholder={formExtra.notesPlaceholder}
                            className="w-full bg-transparent outline-none font-medium text-slate-500 text-xs" 
                          />
                        </td>

                        <td className="p-5 text-right">
                          <button 
                            type="button" 
                            onClick={() => removeSupply(supply.id)} 
                            className="p-2 text-slate-300 hover:text-red-500 transition-all"
                            title={supplyUi.removeTooltip}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Visualização em Cartões no Mobile */}
            <div className="md:hidden space-y-4">
              {supplies.map((supply) => (
                <div 
                  key={supply.id} 
                  className={`bg-white border-2 rounded-[1.5rem] p-5 space-y-4 relative overflow-hidden transition-all ${
                    supply.purchased ? 'border-slate-200 bg-slate-50/60 opacity-80' : 'border-slate-100 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleSupplyPurchased(supply.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                        supply.purchased
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-600 border border-slate-300'
                      }`}
                    >
                      {supply.purchased ? <Check size={14} /> : <Circle size={14} />}
                      <span>{supply.purchased ? formExtra.boughtLabel : formExtra.toBuy}</span>
                    </button>

                    <button 
                      type="button" 
                      onClick={() => removeSupply(supply.id)} 
                      className="p-2 text-slate-300 hover:text-red-500 transition-all"
                      title={supplyUi.removeTooltip}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{supplyUi.materialShortLabel}</label>
                    <input 
                      type="text" 
                      value={getLocalizedSupplyPresetName(supply.name, locale) ?? (supply.name || '')} 
                      onChange={e => updateSupply(supply.id, 'name', e.target.value)} 
                      className={`w-full bg-slate-50 px-3 py-2 rounded-xl outline-none font-bold text-slate-900 text-sm ${supply.purchased ? 'line-through text-slate-400' : ''}`}
                      placeholder={formExtra.materialPlaceholder} 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{supplyUi.quantityShortLabel}</label>
                      <input 
                        type="number" 
                        min="0.1"
                        step="any"
                        value={supply.quantity || 1} 
                        onChange={e => updateSupply(supply.id, 'quantity', parseFloat(e.target.value) || 0)} 
                        className="w-full bg-slate-50 px-3 py-2 rounded-xl outline-none font-black text-slate-900 text-sm text-center" 
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{supplyUi.unitLabel}</label>
                      <select
                        value={supply.unit || 'sacos'}
                        onChange={e => updateSupply(supply.id, 'unit', e.target.value)}
                        className="w-full bg-slate-50 px-3 py-2 rounded-xl outline-none font-bold text-slate-700 text-xs"
                      >
                        {SUPPLY_UNITS.map((u) => (
                          <option key={u.value} value={u.value}>
                            {translateSupplyUnit(u.value, locale, true)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{supplyUi.notesMobileLabel}</label>
                    <input 
                      type="text" 
                      value={supply.notes || ''} 
                      onChange={e => updateSupply(supply.id, 'notes', e.target.value)} 
                      className="w-full bg-slate-50 px-3 py-2 rounded-xl outline-none font-medium text-slate-600 text-xs" 
                      placeholder={supplyUi.notesMobilePlaceholder} 
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Botão de Adicionar */}
            <button 
              type="button" 
              onClick={addSupply} 
              className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2rem] text-slate-400 font-black uppercase tracking-widest text-xs hover:border-amber-500 hover:text-amber-600 transition-all flex items-center justify-center gap-2"
            >
              <Plus size={18} /> {formExtra.addMaterialBtn}
            </button>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-8 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">{t.totalReceived}</p>
                  <p className="text-3xl font-black text-emerald-600">{formatValue(totalPaid)}</p>
                </div>
                <div className="p-4 bg-white/50 rounded-2xl"><CreditCard className="text-emerald-500" size={32} /></div>
              </div>
              <div className="p-8 bg-slate-900 rounded-[2rem] border border-slate-800 flex items-center justify-between text-white">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                    {t.remaining} ({formExtra.exclVatShort})
                  </p>
                  <p className="text-3xl font-black text-white">{formatValue(remainingToPay)}</p>
                </div>
                <div className="p-4 bg-white/10 rounded-2xl"><DollarSign className="text-amber-400" size={32} /></div>
              </div>
            </div>

            <div className="overflow-x-auto border-2 border-slate-100 rounded-[2rem]">
              <table className="w-full border-collapse min-w-[700px]">
                <thead>
                  <tr className="text-left text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50">
                    <th className="p-5 border-b border-slate-100 w-48">{t.date}</th>
                    <th className="p-5 border-b border-slate-100">{t.amountLabel}</th>
                    <th className="p-5 border-b border-slate-100 w-24 text-center">{t.percentagePaid} (%)</th>
                    <th className="p-5 border-b border-slate-100 w-48 text-center">{t.proofLabel}</th>
                    <th className="p-5 border-b border-slate-100 w-16"></th>
                  </tr>
                </thead>
                 <tbody className="divide-y divide-slate-100">
                   {payments.map((payment) => (
                     <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors">
                       <td className="p-5">
                         <input type="date" value={payment.date || ''} onChange={e => updatePayment(payment.id, 'date', e.target.value)} className="w-full bg-transparent outline-none font-bold text-slate-500 disabled:opacity-50" />
                       </td>
                       <td className="p-5">
                         <div className="flex items-center gap-1">
                           <span className="text-[10px] font-black text-slate-400">{currencyInfo.symbol}</span>
                           <input 
                             type="number" 
                             step="0.01" 
                             value={payment.amount === 0 ? '' : (payment.amount * currencyInfo.rate)} 
                             onChange={e => updatePayment(payment.id, 'amount', e.target.value === '' ? 0 : Number(e.target.value) / currencyInfo.rate)} 
                             placeholder="0.00"
                             className="bg-transparent outline-none font-black w-full text-lg disabled:opacity-50" 
                           />
                         </div>
                       </td>
                       <td className="p-5 text-center">
                         <div className="flex items-center justify-center gap-1">
                           <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black">
                             {subtotalAmount > 0 ? ((payment.amount / subtotalAmount) * 100).toFixed(1) : '0'}%
                           </span>
                         </div>
                       </td>
                       <td className="p-5 text-center">
                         <div className="flex flex-col items-center gap-2">
                           {!payment.proofUrl ? (
                             <button 
                               type="button" 
                               onClick={() => fileInputRefs.current[payment.id]?.click()}
                               className="text-[10px] font-black uppercase text-slate-400 hover:text-slate-900 transition-colors flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                             >
                               <Upload size={14} /> {t.uploadProofBtn}
                             </button>
                           ) : (
                             <div className="flex items-center gap-2">
                               <button 
                                 type="button" 
                                 onClick={() => viewProof(payment.proofUrl!)}
                                 className="text-emerald-600 hover:text-emerald-700 p-1.5 bg-emerald-50 rounded-lg transition-all"
                                 title={t.viewProof}
                               >
                                 <Eye size={16} />
                               </button>
                               <button 
                                 type="button" 
                                 onClick={() => downloadProof(payment.proofUrl!, payment.id)}
                                 className="text-blue-600 hover:text-blue-700 p-1.5 bg-blue-50 rounded-lg transition-all"
                                 title={t.exportPdf}
                               >
                                 <Download size={16} />
                               </button>
                               <button 
                                 type="button" 
                                 onClick={() => fileInputRefs.current[payment.id]?.click()}
                                 className="text-slate-400 hover:text-slate-900 p-1.5 bg-slate-50 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                 title={t.uploadProofBtn}
                               >
                                 <Upload size={16} />
                               </button>
                             </div>
                           )}
                           <input 
                             type="file" 
                             className="hidden" 
                             accept="image/*"
                             ref={el => { fileInputRefs.current[payment.id] = el; }}
                             onChange={(e) => handlePaymentProofUpload(payment.id, e)}
                           />
                         </div>
                       </td>
                       <td className="p-5 text-right">
                         <button type="button" onClick={() => removePayment(payment.id)} disabled={isPaymentLocked(payment.id)} className="p-2 text-slate-200 hover:text-red-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed">
                           <Trash2 size={18} />
                         </button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
              </table>
            </div>

             {canAddPayment ? (
               <button type="button" onClick={addPayment} className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2rem] text-slate-400 font-black uppercase tracking-widest text-xs hover:border-emerald-500 hover:text-emerald-500 transition-all flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed">
                 <Plus size={18} /> {t.registerPayment}
               </button>
             ) : (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 text-xs font-bold text-amber-700 flex items-center gap-3">
                <Crown size={16} className="text-amber-500" />
                {t.paymentLimitReached}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-stretch p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 gap-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-8 w-full">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {formExtra.orderValueExclVat}
              </p>
              <p className="text-2xl font-black text-slate-800 break-all">{formatValue(subtotalAmount)}</p>
            </div>
            {includeIva && (
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.ivaValue} ({ivaPercentage}%)</p>
                <p className="text-2xl font-black text-slate-600 break-all">{formatValue(ivaValue)}</p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {includeIva ? formExtra.totalInclVat : t.total}
              </p>
              <p className="text-3xl font-black text-slate-900 break-all">{formatValue(totalAmount)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.totalExpenses}</p>
              <p className="text-2xl font-black text-red-500 break-all">{formatValue(totalExpenses)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.totalReceived}</p>
              <p className="text-2xl font-black text-emerald-600 break-all">{formatValue(totalPaid)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {t.profitEstimate} ({formExtra.exclVatShort})
              </p>
              <p className="text-2xl font-black text-blue-600 break-all">{formatValue(estimatedProfit)}</p>
            </div>
          </div>
          
           <div className="flex flex-col gap-4 w-full xl:w-80 shrink-0 pt-8 xl:pt-0 border-t xl:border-t-0 xl:border-l border-slate-200 xl:pl-8">
            <button type="submit" className="w-full py-6 rounded-3xl bg-slate-900 text-white font-black text-2xl hover:bg-slate-800 transition-all shadow-2xl">
              {t.saveBudget}
            </button>
            <button type="button" onClick={onCancel} className="w-full py-4 rounded-3xl border-2 border-slate-200 bg-white font-black text-slate-600 hover:bg-slate-50 transition-all">
              {t.cancel}
            </button>
          </div>
        </div>
      </form>

      {showAddCategoryModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setShowAddCategoryModal(false)}>
          <div 
            className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 space-y-6 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight italic flex items-center gap-2">
                <Plus className="text-amber-500" size={20} />
                {t.newCategory}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowAddCategoryModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-900 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddCustomCategory} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                  {formExtra.newCategoryNameLabel}
                </label>
                <input 
                  type="text" 
                  required
                  autoFocus
                  value={newCategoryName} 
                  onChange={e => setNewCategoryName(e.target.value)} 
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-100 outline-none focus:border-slate-900 transition-all font-bold text-sm text-slate-800" 
                  placeholder={formExtra.newCategoryPlaceholder} 
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowAddCategoryModal(false)}
                  className="flex-1 py-4 rounded-2xl border-2 border-slate-200 bg-white font-black text-slate-500 hover:bg-slate-50 transition-all text-xs uppercase tracking-widest"
                >
                  {t.cancel}
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 rounded-2xl bg-slate-900 text-white font-black hover:bg-slate-800 transition-all text-xs uppercase tracking-widest shadow-lg shadow-slate-900/10"
                >
                  {formExtra.addBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetForm;