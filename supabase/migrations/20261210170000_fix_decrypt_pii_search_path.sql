-- ============================================================================
-- Correção da falha "function pgp_sym_decrypt(bytea, text) does not exist"
-- (SQLSTATE 42883) que derruba decrypt_pii e, por consequência, toda a
-- listagem de pacientes do painel admin (list_guests_admin), laudos e
-- histórico.
--
-- CAUSA RAIZ: a extensão pgcrypto vive no schema `extensions` no Supabase.
-- A versão em produção de public.decrypt_pii foi recriada em algum momento
-- (fora deste repositório) com `SET search_path TO 'public'` apenas — sem
-- `extensions` — e chamando pgp_sym_decrypt sem qualificar o schema. Em
-- qualquer conexão cujo search_path não inclua `extensions`, a resolução
-- da função falha com 42883.
--
-- ESTRATÉGIA DE DEFESA EM PROFUNDIDADE (dupla proteção):
--   1. `SET search_path TO 'public', 'extensions'` na definição da função;
--   2. chamadas a extensions.pgp_sym_encrypt / extensions.pgp_sym_decrypt
--      COM schema qualificado.
-- Assim a função fica resiliente mesmo que o search_path da sessão mude.
--
-- A LÓGICA É PRESERVADA EXATAMENTE COMO ESTÁ EM PRODUÇÃO (lida via
-- pg_get_functiondef antes desta migration): mesma chave
-- (public.get_encryption_key()), mesmo formato base64, mesmo
-- cipher-algo=aes256 no encrypt, mesmo tratamento de NULL e de valores que
-- não são cifra válida (retornar texto plano). NÃO alteramos o formato da
-- cifra — os dados existentes continuam legíveis.
--
-- A migration NÃO altera dados: apenas recria funções.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. decrypt_pii: SECURITY DEFINER + search_path com extensions + chamadas
--    schema-qualificadas. Preserva o comportamento de fallback (se o valor
--    não for uma cifra válida, devolve o texto como está).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.decrypt_pii(p_cipher text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
BEGIN
  IF p_cipher IS NULL THEN
    RETURN NULL;
  END IF;
  RETURN extensions.pgp_sym_decrypt(
    decode(p_cipher, 'base64'),
    public.get_encryption_key()
  );
EXCEPTION
  WHEN others THEN
    RETURN p_cipher;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2. encrypt_pii: mesmas proteções. Mantém cipher-algo=aes256 (formato
--    idêntico ao de produção, com o cast ::text da options string).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.encrypt_pii(p_text text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
BEGIN
  IF p_text IS NULL THEN
    RETURN NULL;
  END IF;
  RETURN encode(
    extensions.pgp_sym_encrypt(p_text, public.get_encryption_key(), 'cipher-algo=aes256'::text),
    'base64'
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- 3. Hardening das demais funções da cadeia de criptografia: as trigger
--    functions e os RPCs que chamam encrypt_pii/decrypt_pii/is_encrypted
--    recebem o mesmo search_path (public, extensions). Nenhuma mudança de
--    lógica — apenas a definição do search_path.
--    Obs.: decrypt_pii/encrypt_pii resolvem public.is_encrypted e
--    public.get_encryption_key via 'public' (primeiro na lista), e
--    is_encrypted chama decrypt_pii com schema qualificado.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_encrypted(p_text text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
BEGIN
  IF p_text IS NULL OR p_text = '' THEN
    RETURN false;
  END IF;
  PERFORM public.decrypt_pii(p_text);
  RETURN true;
EXCEPTION WHEN OTHERS THEN
  RETURN false;
END;
$$;

CREATE OR REPLACE FUNCTION public.encrypt_guests_pii()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
BEGIN
  IF NEW.first_name IS NOT NULL AND NEW.first_name <> '' AND NOT public.is_encrypted(NEW.first_name) THEN
    NEW.first_name := public.encrypt_pii(NEW.first_name);
  END IF;

  IF NEW.last_name IS NOT NULL AND NEW.last_name <> '' AND NOT public.is_encrypted(NEW.last_name) THEN
    NEW.last_name := public.encrypt_pii(NEW.last_name);
  END IF;

  IF NEW.document IS NOT NULL AND NEW.document <> '' AND NOT public.is_encrypted(NEW.document) THEN
    NEW.document := public.encrypt_pii(NEW.document);
  END IF;

  IF NEW.email IS NOT NULL AND NEW.email <> '' AND NOT public.is_encrypted(NEW.email) THEN
    NEW.email := public.encrypt_pii(NEW.email);
  END IF;

  IF NEW.phone IS NOT NULL AND NEW.phone <> '' AND NOT public.is_encrypted(NEW.phone) THEN
    NEW.phone := public.encrypt_pii(NEW.phone);
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.encrypt_anamnesis_response()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
BEGIN
  NEW.response_value := to_jsonb(public.encrypt_pii(NEW.response_value::text));
  RETURN NEW;
END;
$$;

-- get_guest_full (laudo PDF clínico) ainda tinha search_path = 'public' apenas.
CREATE OR REPLACE FUNCTION public.get_guest_full(p_guest_id uuid)
RETURNS TABLE(
  id uuid,
  first_name text,
  last_name text,
  birth_date date,
  document text,
  email text,
  profession text,
  address text,
  responsible_name text
) LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
  SELECT
    g.id,
    public.decrypt_pii(g.first_name),
    public.decrypt_pii(g.last_name),
    g.birth_date,
    public.decrypt_pii(g.document),
    public.decrypt_pii(g.email),
    g.profession,
    g.address,
    g.responsible_name
  FROM public.guests g
  WHERE g.id = p_guest_id
    AND public.get_user_role() IN ('admin', 'doctor', 'staff');
$$;

GRANT EXECUTE ON FUNCTION public.get_guest_full(uuid) TO authenticated;

-- get_session_responses_decrypted não tinha SET search_path (herdava o da
-- sessão — o motivo exato do bug 42883 intermitente).
CREATE OR REPLACE FUNCTION public.get_session_responses_decrypted(p_session_id uuid)
RETURNS TABLE (
  id uuid,
  question_key text,
  question_label text,
  response_value text,
  created_at timestamptz
) LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
BEGIN
  -- Verifica se a sessão pertence ao usuário atual, ou é admin, ou é sessão de guest
  IF NOT EXISTS (
    SELECT 1 FROM public.anamnesis_sessions s
    WHERE s.id = p_session_id
    AND (s.user_id IS NULL OR s.user_id = auth.uid() OR public.get_user_role() = 'admin')
  ) THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    r.id,
    r.question_key,
    r.question_label,
    CASE
      WHEN public.is_encrypted(r.response_value#>>'{}') THEN public.decrypt_pii(r.response_value#>>'{}')
      ELSE r.response_value#>>'{}'
    END AS response_value,
    r.created_at
  FROM public.anamnesis_responses r
  WHERE r.session_id = p_session_id
  ORDER BY r.created_at;
END;
$$;

-- ---------------------------------------------------------------------------
-- 4. VERIFICAÇÃO (roda no apply da migration — se algo quebrar, o apply
--    falha visivelmente em vez de deixar o painel quebrado em silêncio):
--    a) round-trip de criptografia: decrypt_pii(encrypt_pii('teste')) = 'teste'
--    b) list_guests_admin() executa sem erro 42883
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  v_roundtrip text;
  v_guest_count int;
  v_name_sample text;
BEGIN
  v_roundtrip := public.decrypt_pii(public.encrypt_pii('teste'));
  IF v_roundtrip IS DISTINCT FROM 'teste' THEN
    RAISE EXCEPTION 'Round-trip de criptografia falhou: decrypt_pii(encrypt_pii(''teste'')) retornou "%"', v_roundtrip;
  END IF;

  -- list_guests_admin deve listar os pacientes existentes sem erro.
  SELECT count(*), min(coalesce(first_name, '')) INTO v_guest_count, v_name_sample
  FROM public.list_guests_admin();

  RAISE NOTICE 'Verificação OK: round-trip = "%", list_guests_admin retornou % paciente(s), primeiro nome: "%"',
    v_roundtrip, v_guest_count, v_name_sample;
END $$;
