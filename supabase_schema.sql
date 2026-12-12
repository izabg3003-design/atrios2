-- =========================================================================
-- ÁTRIOS OBRA & GESTÃO - SCHEMA COMPLETO DO BANCO DE DADOS (SUPABASE POSTGRESQL)
-- =========================================================================

-- Tabela: companies (Empresas e Usuários)
CREATE TABLE IF NOT EXISTS public.companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  plan TEXT DEFAULT 'free',
  address TEXT,
  nif TEXT,
  phone TEXT,
  website TEXT,
  logo TEXT,
  "qrCode" TEXT,
  "subscriptionExpiresAt" TEXT,
  "isManual" BOOLEAN DEFAULT false,
  verified BOOLEAN DEFAULT true,
  "canEditSensitiveData" BOOLEAN DEFAULT false,
  "unlockRequested" BOOLEAN DEFAULT false,
  "lastLocale" TEXT DEFAULT 'pt',
  master_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: budgets (Orçamentos, Obras e Pedidos)
CREATE TABLE IF NOT EXISTS public.budgets (
  id TEXT PRIMARY KEY,
  company_id TEXT REFERENCES public.companies(id) ON DELETE CASCADE,
  "clientName" TEXT NOT NULL,
  "clientEmail" TEXT,
  "clientPhone" TEXT,
  "clientNif" TEXT,
  "workLocation" TEXT,
  notes TEXT,
  date TEXT,
  validity TEXT,
  status TEXT DEFAULT 'pending',
  "totalAmount" NUMERIC DEFAULT 0,
  "totalPaid" NUMERIC DEFAULT 0,
  "servicesSelected" JSONB DEFAULT '[]'::jsonb,
  items JSONB DEFAULT '[]'::jsonb,
  expenses JSONB DEFAULT '[]'::jsonb,
  supplies JSONB DEFAULT '[]'::jsonb,
  payments JSONB DEFAULT '[]'::jsonb,
  "projectFiles" JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índices de busca para budgets
CREATE INDEX IF NOT EXISTS idx_budgets_company_id ON public.budgets(company_id);
CREATE INDEX IF NOT EXISTS idx_budgets_created_at ON public.budgets(created_at DESC);

-- Tabela: products (Catálogo de Materiais e Produtos)
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT,
  category TEXT,
  description TEXT,
  image TEXT,
  price NUMERIC DEFAULT 0,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: store_orders (Pedidos da Loja)
CREATE TABLE IF NOT EXISTS public.store_orders (
  id TEXT PRIMARY KEY,
  "companyId" TEXT,
  "productId" TEXT,
  "productName" TEXT,
  quantity INTEGER DEFAULT 1,
  notes TEXT,
  "uploadedImage" TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: push_subscriptions (Notificações Push)
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id TEXT PRIMARY KEY,
  subscription TEXT,
  token TEXT,
  plan TEXT,
  "companyId" TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: intro_banners (Banners Promocionais e de Apresentação)
CREATE TABLE IF NOT EXISTS public.intro_banners (
  id TEXT PRIMARY KEY,
  tag TEXT DEFAULT 'DESTAQUE',
  tag_color TEXT,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  image_url TEXT,
  desktop_image_url TEXT,
  accent_color TEXT DEFAULT '#ff5722',
  highlights JSONB DEFAULT '[]'::jsonb,
  mockup_badge TEXT DEFAULT 'DESTAQUE',
  mockup_headline TEXT,
  mockup_details JSONB DEFAULT '[]'::jsonb,
  sort_order INTEGER DEFAULT 0,
  active BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: job_offers (Vagas de Emprego)
CREATE TABLE IF NOT EXISTS public.job_offers (
  id TEXT PRIMARY KEY,
  company_id TEXT,
  company_name TEXT,
  location TEXT,
  specialty TEXT,
  salary TEXT,
  start_date TEXT,
  duration TEXT,
  description TEXT,
  contact TEXT,
  status TEXT DEFAULT 'pending',
  feedback TEXT,
  candidates_json TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: candidates (Candidatos)
CREATE TABLE IF NOT EXISTS public.candidates (
  id TEXT PRIMARY KEY,
  job_offer_id TEXT,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  cover_letter TEXT,
  has_residence_permit BOOLEAN DEFAULT false,
  document_type TEXT,
  has_drivers_license BOOLEAN DEFAULT false,
  has_construction_experience BOOLEAN DEFAULT false,
  experience_duration TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabela: translation_messages (Mensagens do Chat de Tradução)
CREATE TABLE IF NOT EXISTS public.translation_messages (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL,
  company_id TEXT,
  sender TEXT,
  sender_name TEXT,
  original_text TEXT,
  translated_text TEXT,
  source_lang TEXT,
  target_lang TEXT,
  audio_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Colunas opcionais de afiliação na tabela companies
ALTER TABLE IF EXISTS public.companies ADD COLUMN IF NOT EXISTS referred_by_affiliate_id TEXT;
ALTER TABLE IF EXISTS public.companies ADD COLUMN IF NOT EXISTS referred_by_code TEXT;

-- Tabela: affiliates (Afiliados Pessoa Física e Lojas)
CREATE TABLE IF NOT EXISTS public.affiliates (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'individual',
  name TEXT NOT NULL,
  store_name TEXT,
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  phone TEXT,
  document TEXT,
  code TEXT UNIQUE NOT NULL,
  locale TEXT DEFAULT 'pt-PT',
  active BOOLEAN DEFAULT true,
  commission_rate NUMERIC DEFAULT 20,
  payout_details TEXT,
  payout_details_updated_at TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE IF EXISTS public.affiliates ADD COLUMN IF NOT EXISTS commission_rate NUMERIC DEFAULT 20;
ALTER TABLE IF EXISTS public.affiliates ADD COLUMN IF NOT EXISTS payout_details TEXT;
ALTER TABLE IF EXISTS public.affiliates ADD COLUMN IF NOT EXISTS payout_details_updated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_affiliates_code ON public.affiliates(code);
CREATE INDEX IF NOT EXISTS idx_affiliates_email ON public.affiliates(email);
CREATE INDEX IF NOT EXISTS idx_affiliates_type ON public.affiliates(type);

-- Tabela: affiliate_referrals (Cadastros e Vendas por Afiliado)
CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
  id TEXT PRIMARY KEY,
  affiliate_id TEXT NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
  affiliate_code TEXT NOT NULL,
  company_id TEXT NOT NULL,
  company_name TEXT,
  company_email TEXT,
  plan TEXT DEFAULT 'free',
  subscription_status TEXT DEFAULT 'free',
  last_purchase_plan TEXT,
  last_purchase_amount NUMERIC DEFAULT 0,
  commission_amount NUMERIC DEFAULT 0,
  commission_status TEXT DEFAULT 'none',
  commission_paid_at TEXT,
  commission_note TEXT,
  subscription_expires_at TEXT,
  is_blocked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE IF EXISTS public.affiliate_referrals ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT false;
ALTER TABLE IF EXISTS public.affiliate_referrals ADD COLUMN IF NOT EXISTS commission_amount NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.affiliate_referrals ADD COLUMN IF NOT EXISTS commission_status TEXT DEFAULT 'none';
ALTER TABLE IF EXISTS public.affiliate_referrals ADD COLUMN IF NOT EXISTS commission_paid_at TEXT;
ALTER TABLE IF EXISTS public.affiliate_referrals ADD COLUMN IF NOT EXISTS commission_note TEXT;

CREATE INDEX IF NOT EXISTS idx_aff_ref_affiliate_id ON public.affiliate_referrals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_aff_ref_company_id ON public.affiliate_referrals(company_id);
CREATE INDEX IF NOT EXISTS idx_aff_ref_status ON public.affiliate_referrals(subscription_status);

-- View resumida de vendas por afiliado (opcional para consulta rápida no Supabase)
CREATE OR REPLACE VIEW public.affiliate_sales_summary WITH (security_invoker = true) AS
SELECT
  a.id AS affiliate_id,
  a.type,
  COALESCE(NULLIF(a.store_name, ''), a.name) AS display_name,
  a.email,
  a.code,
  a.active,
  COALESCE(a.commission_rate, 20) AS commission_rate,
  COUNT(r.id) AS total_signups,
  COUNT(r.id) FILTER (WHERE r.subscription_status = 'free') AS free_signups,
  COUNT(r.id) FILTER (WHERE COALESCE(r.last_purchase_plan, r.plan) = 'premium_monthly') AS monthly_sales,
  COUNT(r.id) FILTER (WHERE COALESCE(r.last_purchase_plan, r.plan) = 'premium_annual') AS annual_sales,
  COUNT(r.id) FILTER (WHERE r.subscription_status = 'active') AS active_subscriptions,
  COALESCE(SUM(r.last_purchase_amount), 0) AS total_revenue,
  COALESCE(SUM(r.commission_amount) FILTER (WHERE r.commission_status = 'paid'), 0) AS commission_paid
FROM public.affiliates a
LEFT JOIN public.affiliate_referrals r ON r.affiliate_id = a.id
GROUP BY a.id, a.type, a.store_name, a.name, a.email, a.code, a.active, a.commission_rate;

-- =========================================================================
-- ATIVAÇÃO DE ROW LEVEL SECURITY (RLS) - PROTEÇÃO CONTRA VULNERABILIDADES
-- =========================================================================
ALTER TABLE IF EXISTS public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.store_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.intro_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.job_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.translation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.affiliates ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.affiliate_referrals ENABLE ROW LEVEL SECURITY;
