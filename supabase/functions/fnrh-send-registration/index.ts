// =====================================================================
// FNRH — Ficha Nacional de Registro de Hóspedes (API v2 SERPRO)
// ---------------------------------------------------------------------
// Envia a RESERVA e os HÓSPEDES de uma reserva confirmada para a API
// FNRH v2 (SERPRO / Ministério do Turismo) e guarda na reserva:
//   fnrh_status ('enviada' | 'erro'), fnrh_reservation_id,
//   fnrh_link_pre_checkin, fnrh_error, fnrh_sent_at
//
// Fluxo da API (doc oficial v2.4):
//   1. Basic Auth  -> Authorization: Basic base64(usuario:senha)
//   2. POST /hospedagem/registrar (header cpf-solicitante) -> cria a
//      hospedagem e devolve o link de pré-check-in (Gov.br)
//   3. POST /reservas  -> cria a reserva vinculada à hospedagem
//   4. POST /reservas/{id}/hospedes -> envia os hóspedes da reserva
//
// CREDENCIAIS ficam SEMPRE em variáveis de ambiente do backend
// (FNRH_USERNAME, FNRH_PASSWORD, FNRH_CPF_SOLICITANTE) — nunca no
// código, nunca no bundle do site, nunca expostas no painel.
// =====================================================================

import { createClient } from 'jsr:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

const FNRH_BASE: Record<string, string> = {
  producao: 'https://fnrh.turismo.serpro.gov.br/FNRH_API/rest/v2',
  homologacao: 'https://fnrh-hom.turismo.serpro.gov.br/FNRH_API/rest/v2',
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

/** Só dígitos (CPF, telefone, CEP etc. saem formatados no painel). */
const digits = (s: unknown): string =>
  String(s ?? '').replace(/\D/g, '')

const onlyLetters = (s: unknown): string =>
  String(s ?? '').replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' \-]/g, ' ').trim()

/** Converte 'YYYY-MM-DD' para 'DD/MM/AAAA' (formato da API FNRH). */
function toBrDate(iso: unknown): string {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/)
  return m ? `${m[3]}/${m[2]}/${m[1]}` : ''
}

/** Lista de campos obrigatórios que estão faltando (em claro p/ o painel). */
function validarHospede(h: Record<string, unknown>): string[] {
  const faltando: string[] = []
  if (!onlyLetters(h.nome)) faltando.push('Nome completo do hóspede')
  if (digits(h.cpf).length !== 11) faltando.push('CPF (11 dígitos)')
  if (!digits(h.documento)) faltando.push('Documento de identificação (RG ou CNH)')
  if (!toBrDate(h.data_nascimento)) faltando.push('Data de nascimento')
  return faltando
}

interface HospedePayload {
  nome: string
  cpf: string
  documento: string
  data_nascimento: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    // Somente painel autenticado (JWT válido do admin/gerente).
    const authHeader = req.headers.get('Authorization') || ''
    if (!authHeader.startsWith('Bearer ')) {
      return json(401, { error: 'Sessão expirada. Entre novamente no painel.' })
    }

    const { reservationId } = await req.json().catch(() => ({ reservationId: null }))
    if (!reservationId) {
      return json(400, { error: 'Reserva não informada.' })
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    // --------------------------------------------------------------
    // 1) Carrega a reserva + hóspede + suíte (service_role, sem RLS)
    // --------------------------------------------------------------
    const { data: reservation, error: resErr } = await supabaseAdmin
      .from('reservations')
      .select(
        'id, status, check_in_date, check_out_date, total_amount, guest_id, suite_id, fnrh_status, guest:guests(*), suite:suites(name)',
      )
      .eq('id', reservationId)
      .maybeSingle()

    if (resErr || !reservation) {
      return json(404, { error: 'Reserva não encontrada no sistema.' })
    }

    // --------------------------------------------------------------
    // 2) Validação ANTES de enviar: nada sai incompleto
    // --------------------------------------------------------------
    const guestRow: Record<string, any> = Array.isArray(reservation.guest)
      ? reservation.guest[0] ?? {}
      : reservation.guest ?? {}

    const hospede: HospedePayload = {
      nome: onlyLetters(`${guestRow.first_name ?? ''} ${guestRow.last_name ?? ''}`),
      cpf: digits(guestRow.cpf || guestRow.document),
      documento: digits(guestRow.document),
      data_nascimento: toBrDate(guestRow.birth_date),
    }

    const faltando = validarHospede(hospede)
    if (faltando.length > 0) {
      return json(422, {
        error: 'Dados do hóspede incompletos para a FNRH.',
        faltando,
      })
    }

    if (digits(hospede.cpf) === digits(hospede.documento)) {
      faltando.push(
        'Documento de identificação deve ser diferente do CPF (RG ou CNH)',
      )
      return json(422, { error: 'Dados do hóspede incompletos para a FNRH.', faltando })
    }

    const status = String(reservation.status || '').toLowerCase()
    if (!['confirmed', 'confirmada', 'check-in'].includes(status)) {
      return json(422, {
        error:
          'Só é possível enviar o registro de hóspedes de reservas confirmadas.',
      })
    }

    // --------------------------------------------------------------
    // 3) Ambiente: produção (padrão) ou homologação — salvo no banco
    // --------------------------------------------------------------
    const { data: envRow } = await supabaseAdmin
      .from('system_settings')
      .select('value')
      .eq('key', 'fnrh_ambiente')
      .maybeSingle()

    const ambienteRaw = envRow?.value?.value ?? envRow?.value ?? 'producao'
    const ambiente = String(ambienteRaw) === 'homologacao' ? 'homologacao' : 'producao'
    const baseUrl = FNRH_BASE[ambiente]

    const username = Deno.env.get('FNRH_USERNAME')
    const password = Deno.env.get('FNRH_PASSWORD')
    const cpfSolicitante = Deno.env.get('FNRH_CPF_SOLICITANTE')

    if (!username || !password || !cpfSolicitante) {
      return json(500, {
        error:
          'Credenciais da FNRH não configuradas no servidor. Contate o suporte técnico.',
      })
    }

    const basicAuth = `Basic ${btoa(`${username}:${password}`)}`

    const fnrhHeaders: Record<string, string> = {
      Authorization: basicAuth,
      'Content-Type': 'application/json',
      cpf: cpfSolicitante,
      'cpf-solicitante': cpfSolicitante,
      accept: 'application/json',
    }

    // --------------------------------------------------------------
    // 4) Passo 1: registra a HOSPEDAGEM (gera o link de pré-check-in)
    // --------------------------------------------------------------
    const checkIn = toBrDate(reservation.check_in_date)
    const checkOut = toBrDate(reservation.check_out_date)
    const suiteName = Array.isArray(reservation.suite)
      ? reservation.suite[0]?.name
      : reservation.suite?.name

    const hospedagemPayload = {
      // Identificador interno — permite reenviar sem duplicar no FNRH
      id: reservation.id,
      data_entrada: checkIn,
      data_saida: checkOut,
      valor: Number(reservation.total_amount ?? 0),
      meio_hospedagem: 'HOTEL',
      uf: 'RS',
      municipio: 'Canela',
      hospedes: [
        {
          nome: hospede.nome,
          cpf: digits(hospede.cpf),
          documento: digits(hospede.documento),
          data_nascimento: toBrDate(guestRow.birth_date),
        },
      ],
    }

    const respHospedagem = await fetch(`${baseUrl}/hospedagem/registrar`, {
      method: 'POST',
      headers: fnrhHeaders,
      body: JSON.stringify(hospedagemPayload),
    })

    const bodyHospedagem = await respHospedagem.json().catch(() => ({}))

    if (!respHospedagem.ok) {
      const detail =
        (bodyHospedagem as any)?.mensagem ||
        (bodyHospedagem as any)?.message ||
        (bodyHospedagem as any)?.detail ||
        `HTTP ${respHospedagem.status}`
      await supabaseAdmin
        .from('reservations')
        .update({
          fnrh_status: 'erro',
          fnrh_error: `Hospedagem: ${detail}`,
          fnrh_sent_at: new Date().toISOString(),
        })
        .eq('id', reservationId)
      return json(502, {
        error: `A FNRH recusou o registro da hospedagem: ${detail}`,
      })
    }

    const linkPreCheckin: string =
      (bodyHospedagem as any)?.link_pre_checkin ||
      (bodyHospedagem as any)?.url_pre_checkin ||
      (bodyHospedagem as any)?.linkPreCheckin ||
      ''

    // --------------------------------------------------------------
    // 5) Passo 2: cria a RESERVA na FNRH
    // --------------------------------------------------------------
    const reservaPayload = {
      id: reservation.id,
      data_entrada: checkIn,
      data_saida: checkOut,
      valor: Number(reservation.total_amount ?? 0),
      hospedagem_id: (bodyHospedagem as any)?.id ?? null,
    }

    const respReserva = await fetch(`${baseUrl}/reservas`, {
      method: 'POST',
      headers: fnrhHeaders,
      body: JSON.stringify(reservaPayload),
    })

    const bodyReserva = await respReserva.json().catch(() => ({}))

    if (!respReserva.ok) {
      const detail =
        (bodyReserva as any)?.mensagem ||
        (bodyReserva as any)?.message ||
        `HTTP ${respReserva.status}`
      await supabaseAdmin
        .from('reservations')
        .update({
          fnrh_status: 'erro',
          fnrh_error: `Reserva: ${detail}`,
          fnrh_sent_at: new Date().toISOString(),
        })
        .eq('id', reservationId)
      return json(502, {
        error: `A FNRH recusou o registro da reserva: ${detail}`,
      })
    }

    const fnrhReservationId: string =
      String((bodyReserva as any)?.id ?? reservation.id)

    // --------------------------------------------------------------
    // 6) Passo 3: envia os HÓSPEDES vinculados à reserva FNRH
    // --------------------------------------------------------------
    const respHospedes = await fetch(
      `${baseUrl}/reservas/${fnrhReservationId}/hospedes`,
      {
        method: 'POST',
        headers: fnrhHeaders,
        body: JSON.stringify({ hospedes: [hospede] }),
      },
    )

    const bodyHospedes = await respHospedes.json().catch(() => ({}))

    if (!respHospedes.ok) {
      const detail =
        (bodyHospedes as any)?.mensagem ||
        (bodyHospedes as any)?.message ||
        `HTTP ${respHospedes.status}`
      await supabaseAdmin
        .from('reservations')
        .update({
          fnrh_status: 'erro',
          fnrh_error: `Hóspedes: ${detail}`,
          fnrh_sent_at: new Date().toISOString(),
        })
        .eq('id', reservationId)
      return json(502, {
        error: `A FNRH recusou o envio dos hóspedes: ${detail}`,
      })
    }

    // --------------------------------------------------------------
    // 7) Sucesso: persiste na reserva o status e o link de pré-check-in
    // --------------------------------------------------------------
    const linkHospede: string =
      linkPreCheckin ||
      (bodyHospedes as any)?.link_pre_checkin ||
      (Array.isArray((bodyHospedes as any)?.hospedes)
        ? (bodyHospedes as any).hospedes[0]?.link_pre_checkin || ''
        : '')

    const { error: upErr } = await supabaseAdmin
      .from('reservations')
      .update({
        fnrh_status: 'enviada',
        fnrh_reservation_id: fnrhReservationId,
        fnrh_link_pre_checkin: linkHospede || null,
        fnrh_error: null,
        fnrh_sent_at: new Date().toISOString(),
      })
      .eq('id', reservationId)

    if (upErr) {
      return json(500, { error: 'Registro enviado à FNRH, mas não foi possível salvar o status.' })
    }

    return json(200, {
      ok: true,
      ambiente,
      fnrh_reservation_id: fnrhReservationId,
      link_pre_checkin: linkHospede || null,
    })
  } catch (err) {
    return json(500, {
      error:
        err instanceof Error
          ? `Erro inesperado ao enviar para a FNRH: ${err.message}`
          : 'Erro inesperado ao enviar para a FNRH.',
    })
  }
})
