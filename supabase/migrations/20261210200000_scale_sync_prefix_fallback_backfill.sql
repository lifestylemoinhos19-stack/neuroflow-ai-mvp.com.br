-- Corrige a vinculação automática de scale_assignments quando uma sessão
-- de escala é concluída, e reprocessa sessões órfãs antigas.
--
-- Problemas corrigidos:
-- 1) O trigger só rodava em UPDATE; sessões inseridas já com status
--    'completed' (ex.: Y-BOCS no fluxo guest) nunca eram vinculadas.
-- 2) Sem metadata.scaleType nenhuma vinculação era tentada — agora há
--    fallback por prefixo das respostas (moca_*, asrs_*, snapiv_*, hamd_*,
--    hama_*, bdi_*, bai_*, ybocs_*, ftdrs_*, fas_*, fluencia_*, meem_* e
--    fallback genérico <prefixo>_qN / <prefixo>_total).
-- 3) Sessões órfãs antigas (ex.: guest 5e0e5732, 16/11 — MoCA, ASRS-18,
--    SNAP-IV, HAM-D) são vinculadas aos scale_assignments correspondentes.

-- ---------------------------------------------------------------------------
-- 1) Trigger function robusta (UPDATE + INSERT, com fallback por prefixo)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_scale_assignment_on_session_completed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $function$
DECLARE
  v_scale_type TEXT;
  v_guest_id UUID;
  v_assignment_id UUID;
  v_min_key TEXT;
BEGIN
  IF NEW.status = 'completed' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'completed') THEN
    v_scale_type := NULLIF(NEW.metadata->>'scaleType', '');
    v_guest_id := NULL;
    v_assignment_id := NULL;

    BEGIN
      IF NULLIF(NEW.metadata->>'guest_id', '') IS NOT NULL THEN
        v_guest_id := (NEW.metadata->>'guest_id')::UUID;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      v_guest_id := NULL;
    END;

    BEGIN
      IF NULLIF(NEW.metadata->>'assignment_id', '') IS NOT NULL THEN
        v_assignment_id := (NEW.metadata->>'assignment_id')::UUID;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      v_assignment_id := NULL;
    END;

    -- Fallback: infere a escala pelo prefixo das respostas da sessão
    -- quando metadata.scaleType está ausente.
    IF v_scale_type IS NULL AND v_assignment_id IS NULL THEN
      SELECT min(question_key) INTO v_min_key
      FROM public.anamnesis_responses
      WHERE session_id = NEW.id;

      IF v_min_key IS NOT NULL THEN
        v_scale_type := CASE
          WHEN v_min_key LIKE 'moca%' THEN 'moca'
          WHEN v_min_key LIKE 'asrs%' THEN 'asrs18'
          WHEN v_min_key LIKE 'snapiv%' THEN 'snapiv'
          WHEN v_min_key LIKE 'hamd%' THEN 'hamd'
          WHEN v_min_key LIKE 'hama%' THEN 'hama'
          WHEN v_min_key LIKE 'bdi%' THEN 'bdi'
          WHEN v_min_key LIKE 'bai%' THEN 'bai'
          WHEN v_min_key LIKE 'ybocs%' THEN 'ybocs'
          WHEN v_min_key LIKE 'ftdrs%' THEN 'ftdrs'
          WHEN v_min_key LIKE 'fas%' THEN 'fas'
          WHEN v_min_key LIKE 'fluencia%' THEN 'fluencia-semantica'
          WHEN v_min_key LIKE 'meem%' THEN 'meem'
          ELSE regexp_replace(regexp_replace(v_min_key, '_q[0-9]+.*$', ''), '_total$', '')
        END;
      END IF;
    END IF;

    -- Vincula o scale_assignment correspondente (ainda sem sessão).
    UPDATE public.scale_assignments sa
    SET session_id = NEW.id,
        status = 'completed',
        completed_at = COALESCE(sa.completed_at, NEW.completed_at, NOW()),
        updated_at = NOW()
    WHERE sa.session_id IS NULL
      AND (v_guest_id IS NULL OR sa.guest_id = v_guest_id)
      AND (
        (v_assignment_id IS NOT NULL AND sa.id = v_assignment_id)
        OR (
          v_assignment_id IS NULL
          AND v_scale_type IS NOT NULL AND v_scale_type <> ''
          AND LOWER(REPLACE(REPLACE(REPLACE(sa.scale_type, '-', ''), ' ', ''), '_', ''))
            = LOWER(REPLACE(REPLACE(REPLACE(v_scale_type, '-', ''), ' ', ''), '_', ''))
        )
      );
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_sync_scale_assignment_on_session_completed ON public.anamnesis_sessions;
CREATE TRIGGER trg_sync_scale_assignment_on_session_completed
AFTER UPDATE ON public.anamnesis_sessions
FOR EACH ROW EXECUTE FUNCTION public.sync_scale_assignment_on_session_completed();

DROP TRIGGER IF EXISTS trg_sync_scale_assignment_on_session_completed_ins ON public.anamnesis_sessions;
CREATE TRIGGER trg_sync_scale_assignment_on_session_completed_ins
AFTER INSERT ON public.anamnesis_sessions
FOR EACH ROW EXECUTE FUNCTION public.sync_scale_assignment_on_session_completed();

-- ---------------------------------------------------------------------------
-- 2) Backfill de metadata: grava metadata.scaleType inferido pelo prefixo
--    das respostas em sessões legadas concluídas com metadata vazio.
-- ---------------------------------------------------------------------------
UPDATE public.anamnesis_sessions s
SET metadata = jsonb_set(COALESCE(s.metadata, '{}'::jsonb), '{scaleType}', to_jsonb(m.scale_type), true)
FROM (
  SELECT s2.id,
    CASE
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'moca%') THEN 'moca'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'asrs%') THEN 'asrs18'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'snapiv%') THEN 'snapiv'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'hamd%') THEN 'hamd'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'hama%') THEN 'hama'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'bdi%') THEN 'bdi'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'bai%') THEN 'bai'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'ybocs%') THEN 'ybocs'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'ftdrs%') THEN 'ftdrs'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'fas%') THEN 'fas'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'fluencia%') THEN 'fluencia-semantica'
      WHEN EXISTS (SELECT 1 FROM public.anamnesis_responses r WHERE r.session_id = s2.id AND r.question_key LIKE 'meem%') THEN 'meem'
    END AS scale_type
  FROM public.anamnesis_sessions s2
  WHERE s2.status = 'completed'
    AND COALESCE(s2.metadata->>'scaleType', '') = ''
) m
WHERE s.id = m.id AND m.scale_type IS NOT NULL;

-- ---------------------------------------------------------------------------
-- 3) Backfill: vincula scale_assignments órfãos (session_id NULL) a sessões
--    concluídas do mesmo guest cujo metadata.scaleType (normalizado) ou o
--    prefixo das respostas corresponde à escala atribuída. Idempotente.
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  rec RECORD;
  v_norm TEXT;
  v_sid UUID;
BEGIN
  FOR rec IN
    SELECT sa.id, sa.guest_id, sa.scale_type
    FROM public.scale_assignments sa
    WHERE sa.session_id IS NULL AND sa.guest_id IS NOT NULL
  LOOP
    v_norm := LOWER(REPLACE(REPLACE(REPLACE(rec.scale_type, '-', ''), ' ', ''), '_', ''));

    SELECT s.id INTO v_sid
    FROM public.anamnesis_sessions s
    WHERE s.status = 'completed'
      AND s.metadata->>'guest_id' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      AND (s.metadata->>'guest_id')::UUID = rec.guest_id
      AND (
        LOWER(REPLACE(REPLACE(REPLACE(COALESCE(s.metadata->>'scaleType', ''), '-', ''), ' ', ''), '_', '')) = v_norm
        OR EXISTS (
          SELECT 1
          FROM public.anamnesis_responses r
          WHERE r.session_id = s.id
            AND (
              (v_norm = 'moca' AND r.question_key LIKE 'moca%') OR
              (v_norm = 'asrs18' AND r.question_key LIKE 'asrs%') OR
              (v_norm = 'snapiv' AND r.question_key LIKE 'snapiv%') OR
              (v_norm = 'hamd' AND r.question_key LIKE 'hamd%') OR
              (v_norm = 'hama' AND r.question_key LIKE 'hama%') OR
              (v_norm = 'bdi' AND r.question_key LIKE 'bdi%') OR
              (v_norm = 'bai' AND r.question_key LIKE 'bai%') OR
              (v_norm = 'ybocs' AND r.question_key LIKE 'ybocs%') OR
              (v_norm = 'ftdrs' AND r.question_key LIKE 'ftdrs%') OR
              (v_norm = 'fas' AND r.question_key LIKE 'fas%') OR
              (v_norm = 'fluenciasemantica' AND r.question_key LIKE 'fluencia%') OR
              (v_norm = 'meem' AND r.question_key LIKE 'meem%')
            )
          LIMIT 1
        )
      )
    ORDER BY s.completed_at DESC NULLS LAST
    LIMIT 1;

    IF v_sid IS NOT NULL THEN
      UPDATE public.scale_assignments
      SET session_id = v_sid,
          status = 'completed',
          completed_at = COALESCE(completed_at, NOW()),
          updated_at = NOW()
      WHERE id = rec.id AND session_id IS NULL;
    END IF;
  END LOOP;
END $$;
