-- ====================================================================
-- SCRIPT SQL: CRIAR USUÁRIO MASTER ADMINISTRADOR NO SUPABASE
-- Execute este script no SQL Editor do Supabase para criar o Master Admin
-- URL do SQL Editor: https://supabase.com/dashboard/project/apkmfhbiekmbriqxpgwp/sql/new
-- ====================================================================

-- Habilitar extensão para hash de senhas se não estiver ativa
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Inserir ou Atualizar o usuário no Supabase Auth com email e senha confirmados
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Verificar se o usuário já existe
  SELECT id INTO v_user_id FROM auth.users WHERE email = 'rfcalaca@gmail.com';

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();
    
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      'rfcalaca@gmail.com',
      crypt('Mister86!!', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"full_name":"Master Admin","role":"admin"}',
      now(),
      now()
    );
  ELSE
    -- Atualizar a senha e metadados se já existir
    UPDATE auth.users
    SET 
      encrypted_password = crypt('Mister86!!', gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      raw_user_meta_data = '{"full_name":"Master Admin","role":"admin"}',
      updated_at = now()
    WHERE id = v_user_id;
  END IF;

  -- 2. Inserir ou Atualizar o Perfil em public.profiles como 'admin'
  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (v_user_id, 'rfcalaca@gmail.com', 'Master Admin', 'admin', 'active')
  ON CONFLICT (id) DO UPDATE SET 
    role = 'admin', 
    status = 'active',
    full_name = 'Master Admin';

END $$;
