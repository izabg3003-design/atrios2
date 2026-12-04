-- =========================================================================
-- ÁTRIOS OBRA & GESTÃO - CORREÇÃO TOTAL DE VULNERABILIDADES (TODAS AS TABELAS)
-- Execute este script no SQL Editor do seu painel Supabase (supabase.com)
-- =========================================================================

-- 1. HABILITAR ROW LEVEL SECURITY (RLS) EM TODAS AS TABELAS EXISTENTES
ALTER TABLE IF EXISTS public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.fcm_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.translation_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.work_time_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.store_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.job_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.client_service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.intro_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.candidates ENABLE ROW LEVEL SECURITY;

-- 2. REMOVER POLÍTICAS ANTIGAS EXCESSIVAMENTE PERMISSIVAS
DROP POLICY IF EXISTS "Permitir mensagens" ON public.messages;
DROP POLICY IF EXISTS "Permitir notificações" ON public.notifications;
DROP POLICY IF EXISTS "Permitir leitura de cupons" ON public.coupons;
DROP POLICY IF EXISTS "Permitir candidaturas de emprego" ON public.job_applications;
DROP POLICY IF EXISTS "Leitura pública controlada de catálogo" ON public.products;
DROP POLICY IF EXISTS "Leitura pública controlada de banners" ON public.intro_banners;
DROP POLICY IF EXISTS "Leitura pública controlada de vagas aprovadas" ON public.job_offers;
DROP POLICY IF EXISTS "Leitura pública controlada de notificações ativas" ON public.notifications;

-- 3. POLÍTICAS RESTRITIVAS DE LEITURA PÚBLICA APENAS PARA CATÁLOGO/CONTEÚDO PÚBLICO
CREATE POLICY "Leitura pública controlada de catálogo"
  ON public.products FOR SELECT TO anon, authenticated
  USING (active = true);

CREATE POLICY "Leitura pública controlada de banners"
  ON public.intro_banners FOR SELECT TO anon, authenticated
  USING (active = true);

CREATE POLICY "Leitura pública controlada de vagas aprovadas"
  ON public.job_offers FOR SELECT TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY "Leitura pública controlada de notificações ativas"
  ON public.notifications FOR SELECT TO anon, authenticated
  USING (active = true);

-- Nota: Tabelas sensíveis (companies, budgets, transactions, push_subscriptions, messages, store_orders)
-- permanecem protegidas com RLS ativo e sem políticas públicas abertas; o backend usa SUPABASE_SERVICE_ROLE_KEY
-- apenas após validar o token Bearer assinado e a propriedade do recurso.

-- 4. CONFIRMAÇÃO DE STATUS DE TODAS AS TABELAS
SELECT 
  tablename, 
  rowsecurity AS rls_ativo 
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename ASC;

