-- ====================================================================
-- SCRIPT SQL COM ELEVAÇÃO DE PERMISSÃO (SECURITY DEFINER)
-- Execute no SQL Editor do Supabase:
-- https://supabase.com/dashboard/project/apkmfhbiekmbriqxpgwp/sql/new
-- ====================================================================

-- 1. Habilitar a extensão pgcrypto
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Criar função com SECURITY DEFINER (Ignora restrição de permissão da tabela auth.users)
CREATE OR REPLACE FUNCTION public.force_reset_user_password(
  target_email TEXT,
  new_password TEXT
)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Buscar o ID do usuário
  SELECT id INTO v_user_id FROM auth.users WHERE email = target_email;

  IF v_user_id IS NULL THEN
    -- Se o usuário não existir, cria com a senha
    v_user_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', v_user_id, 'authenticated', 'authenticated',
      target_email, crypt(new_password, gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{"full_name":"Master Admin","role":"admin"}',
      now(), now()
    );
  ELSE
    -- Se existir, atualiza a senha
    UPDATE auth.users
    SET 
      encrypted_password = crypt(new_password, gen_salt('bf')),
      email_confirmed_at = COALESCE(email_confirmed_at, now()),
      updated_at = now()
    WHERE id = v_user_id;
  END IF;

  -- Garantir perfil como Admin em public.profiles
  INSERT INTO public.profiles (id, email, full_name, role, status)
  VALUES (v_user_id, target_email, 'Master Admin', 'admin', 'active')
  ON CONFLICT (id) DO UPDATE SET role = 'admin', status = 'active';

END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. EXECUTAR A REFINIÇÃO DE SENHA PARA rfcalaca@gmail.com -> Mister86!!
SELECT public.force_reset_user_password('rfcalaca@gmail.com', 'Mister86!!');
