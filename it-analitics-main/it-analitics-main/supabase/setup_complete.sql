-- ====================================================================
-- SCRIPT ÚNICO DE INSTALAÇÃO DO BANCO SUPABASE & MASTER ADMIN
-- Execute este script no SQL Editor do seu Supabase:
-- https://supabase.com/dashboard/project/apkmfhbiekmbriqxpgwp/sql/new
-- ====================================================================

-- Habilitar pgcrypto para criptografia de senhas
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. TABELA DE PERFIS DE USUÁRIOS
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'manager' CHECK (role IN ('admin', 'manager', 'analyst', 'viewer')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para criar perfil automaticamente ao cadastrar um usuário
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    COALESCE(new.raw_user_meta_data->>'role', 'manager'),
    'active'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. TABELA DE CHAMADOS / TICKETS
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ticket_code TEXT NOT NULL,
  title TEXT,
  client TEXT NOT NULL DEFAULT 'Cliente Geral',
  team TEXT NOT NULL DEFAULT 'Equipe de TI',
  category TEXT NOT NULL DEFAULT 'Geral',
  collaborator_name TEXT NOT NULL DEFAULT 'Atendente Não Atribuído',
  collaborator_id TEXT,
  
  -- SLA Resposta
  has_response_data BOOLEAN DEFAULT FALSE,
  sla_response_raw TEXT,
  sla_response_met BOOLEAN,
  target_response_str TEXT,
  actual_response_str TEXT,
  target_response_date TIMESTAMPTZ,
  actual_response_date TIMESTAMPTZ,
  actual_response_mins INT,
  
  -- SLA Solução
  has_solution_data BOOLEAN DEFAULT FALSE,
  sla_solution_raw TEXT,
  sla_solution_met BOOLEAN,
  target_solution_str TEXT,
  actual_solution_str TEXT,
  target_solution_date TIMESTAMPTZ,
  actual_solution_date TIMESTAMPTZ,
  actual_solution_mins INT,
  
  status TEXT DEFAULT 'Resolvido',
  created_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT unique_user_ticket UNIQUE(user_id, ticket_code)
);

CREATE INDEX IF NOT EXISTS idx_tickets_user_id ON public.tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_category ON public.tickets(category);
CREATE INDEX IF NOT EXISTS idx_tickets_client ON public.tickets(client);
CREATE INDEX IF NOT EXISTS idx_tickets_team ON public.tickets(team);
CREATE INDEX IF NOT EXISTS idx_tickets_collaborator ON public.tickets(collaborator_id);

-- 3. TABELA DE RESPONSABILIDADES KANBAN
CREATE TABLE IF NOT EXISTS public.kanban_responsibilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  assignee TEXT NOT NULL,
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_andamento', 'concluido')),
  impact TEXT DEFAULT 'medio' CHECK (impact IN ('alto', 'medio', 'baixo')),
  due_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kanban_user_id ON public.kanban_responsibilities(user_id);

-- 4. TABELA DE CATEGORIAS KANBAN
CREATE TABLE IF NOT EXISTS public.kanban_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT DEFAULT 'indigo',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================================
-- POLÍTICAS DE SEGURANÇA ROW LEVEL SECURITY (RLS)
-- ========================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kanban_responsibilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kanban_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuários autenticados lêem perfis" ON public.profiles;
CREATE POLICY "Usuários autenticados lêem perfis" ON public.profiles FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Usuário atualiza o próprio perfil ou admin atualiza" ON public.profiles;
CREATE POLICY "Usuário atualiza o próprio perfil ou admin atualiza" ON public.profiles FOR UPDATE USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins inserem perfis" ON public.profiles;
CREATE POLICY "Admins inserem perfis" ON public.profiles FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Usuário gerencia os próprios tickets" ON public.tickets;
CREATE POLICY "Usuário gerencia os próprios tickets" ON public.tickets FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuário gerencia suas responsabilidades kanban" ON public.kanban_responsibilities;
CREATE POLICY "Usuário gerencia suas responsabilidades kanban" ON public.kanban_responsibilities FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuário gerencia suas categorias kanban" ON public.kanban_categories;
CREATE POLICY "Usuário gerencia suas categorias kanban" ON public.kanban_categories FOR ALL USING (auth.uid() = user_id);

-- ====================================================================
-- 5. CRIAR O USUÁRIO MASTER ADMIN (rfcalaca@gmail.com)
-- ====================================================================

DO $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'rfcalaca@gmail.com';

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', v_user_id, 'authenticated', 'authenticated',
      'rfcalaca@gmail.com', crypt('Mister86!!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{"full_name":"Master Admin","role":"admin"}',
      now(), now()
    );
  ELSE
    UPDATE auth.users
    SET 
      encrypted_password = crypt('Mister86!!', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      raw_user_meta_data = '{"full_name":"Master Admin","role":"admin"}',
      updated_at = now()
    WHERE id = v_user_id;
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (v_user_id, 'rfcalaca@gmail.com', 'Master Admin', 'admin', 'active')
  ON CONFLICT (id) DO UPDATE SET role = 'admin', status = 'active', full_name = 'Master Admin';

END $$;
