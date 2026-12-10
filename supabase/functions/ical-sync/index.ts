import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

/**
 * Importação de calendários iCal externos (Airbnb, Booking.com).
 *
 * POST { calendar_id }       → sincroniza um calendário específico
 * POST { calendar_id: 'all' } → sincroniza todos os ativos
 *
 * Para cada evento VEVENT do feed externo, grava um bloqueio em
 * public.disponibilidade (bloqueado = true, motivo_bloqueio = 'iCal: <nome>').
 * Regra: importações BLOQUEIAM datas — nunca sobrescrevem reservas do site
 * (linhas de disponibilidade nunca apagam nem mexem na tabela reservations).
 */

interface ParsedEvent {
  uid: string
  summary: string
  dtstart: string
  dtend: string
}

function unfoldIcs(raw: string): string[] {
  // RFC 5545: linhas de continuação começam com espaço ou tab.
  const rawLines = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
  const lines: string[] = []
  for (const line of rawLines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && lines.length > 0) {
      lines[lines.length - 1] += line.slice(1)
    } else {
      lines.push(line)
    }
  }
  return lines
}

function unescapeIcsText(value: string): string {
  return value
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
}

// Converte um valor DTSTART/DTEND em 'YYYY-MM-DD' (aceita DATE e DATE-TIME)
function toIsoDate(value: string): string | null {
  const v = value.trim()
  // DATE: AAAAMMDD
  let m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T|$)/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  // DATE-TIME completo: AAAAMMDDTHHMMSS(Z?)
  m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/)
  if (m) {
    if (m[7] === 'Z') {
      // UTC — converte para a data local do hotel (America/Sao_Paulo, UTC-3)
      const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]))
      d.setUTCHours(d.getUTCHours() - 3)
      return d.toISOString().slice(0, 10)
    }
    return `${m[1]}-${m[2]}-${m[3]}`
  }
  return null
}

function parseIcs(raw: string): ParsedEvent[] {
  const lines = unfoldIcs(raw)
  const events: ParsedEvent[] = []
  let current: Partial<ParsedEvent> | null = null

  for (const line of lines) {
    const upper = line.toUpperCase()
    if (upper.startsWith('BEGIN:VEVENT')) {
      current = { uid: '', summary: '', dtstart: '', dtend: '' }
      continue
    }
    if (upper.startsWith('END:VEVENT')) {
      if (current && current.dtstart) {
        events.push({
          uid: current.uid || `${current.dtstart}-${current.dtend || ''}`,
          summary: current.summary || 'Reserva externa',
          dtstart: current.dtstart,
          dtend: current.dtend || current.dtstart,
        })
      }
      current = null
      continue
    }
    if (!current) continue

    const colonIdx = line.indexOf(':')
    if (colonIdx === -1) continue
    const prop = line.slice(0, colonIdx).toUpperCase()
    const value = line.slice(colonIdx + 1)

    if (prop.startsWith('UID')) current.uid = value.trim()
    else if (prop.startsWith('SUMMARY')) current.summary = unescapeIcsText(value.trim())
    else if (prop.startsWith('DTSTART')) current.dtstart = toIsoDate(value) || ''
    else if (prop.startsWith('DTEND')) current.dtend = toIsoDate(value) || ''
  }

  return events
}

// Expande [dtstart, dtend) em datas individuais (check-out não bloqueia a noite)
function expandDates(startIso: string, endIso: string): string[] {
  const dates: string[] = []
  const start = new Date(startIso + 'T12:00:00Z')
  const end = new Date(endIso + 'T12:00:00Z')
  for (let d = start; d < end; d.setUTCDate(d.getUTCDate() + 1)) {
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates
}

async function syncCalendar(
  supabase: any,
  cal: any,
): Promise<{ ok: boolean; message: string; count: number }> {
  const fetchUrl = cal.url.startsWith('webcal://')
    ? 'https://' + cal.url.slice(9)
    : cal.url

  const feed = await fetch(fetchUrl, {
    headers: {
      Accept: 'text/calendar, text/plain, */*',
      'User-Agent': 'SpaLifestyleProvencal-iCalSync/1.0',
    },
  })
  if (!feed.ok) {
    return { ok: false, message: `Feed respondeu HTTP ${feed.status}`, count: 0 }
  }
  const raw = await feed.text()
  if (!raw.toUpperCase().includes('BEGIN:VCALENDAR')) {
    return { ok: false, message: 'Conteúdo não é um calendário iCal válido', count: 0 }
  }

  const events = parseIcs(raw)
  if (events.length === 0) {
    return { ok: true, message: 'Nenhum evento no feed', count: 0 }
  }

  // Determina as suítes alvo deste calendário
  let targetSuiteIds: string[] = []
  if (cal.suite_id) {
    targetSuiteIds = [cal.suite_id]
  } else {
    const { data: allSuites } = await supabase.from('suites').select('id').eq('ativo', true)
    targetSuiteIds = (allSuites || []).map((s: any) => s.id)
  }
  if (targetSuiteIds.length === 0) {
    return { ok: false, message: 'Nenhuma suíte ativa para bloquear', count: 0 }
  }

  // Identificador da origem para registrar com rastreabilidade
  const platformLabel =
    cal.platform === 'airbnb'
      ? 'Airbnb'
      : cal.platform === 'booking'
        ? 'Booking.com'
        : cal.platform || 'iCal'
  const blockPrefix = `iCal [${platformLabel}]`

  let blockedCount = 0
  let blockedNights = 0

  // Antes de regravar bloqueios deste calendário, remove bloqueios anteriores
  // gerados especificamente por este calendário para evitar órfãos quando
  // datas forem desmarcadas na plataforma externa.
  const reasonPattern = `${blockPrefix}: ${cal.name}%`
  const { error: delErr } = await supabase
    .from('disponibilidade')
    .delete()
    .in('suite_id', targetSuiteIds)
    .like('motivo_bloqueio', reasonPattern)
  if (delErr) {
    console.warn('Erro ao limpar bloqueios antigos do iCal:', delErr.message)
  }

  for (const ev of events) {
    const dates = expandDates(ev.dtstart, ev.dtend)
    if (dates.length === 0) continue

    const evUidSnippet = ev.uid ? ` (#${ev.uid.slice(0, 16)})` : ''
    const reasonText = `${blockPrefix}: ${cal.name}${evUidSnippet}`

    const payloads = targetSuiteIds.flatMap((suiteId) =>
      dates.map((data) => ({
        suite_id: suiteId,
        data,
        bloqueado: true,
        disponivel: false,
        motivo_bloqueio: reasonText,
      })),
    )

    // Upsert em lotes para evitar payload gigante
    const BATCH = 200
    for (let i = 0; i < payloads.length; i += BATCH) {
      const batch = payloads.slice(i, i + BATCH)
      const { error } = await supabase
        .from('disponibilidade')
        .upsert(batch, { onConflict: 'suite_id,data' })
      if (error) {
        return {
          ok: false,
          message: `Erro ao gravar bloqueios: ${error.message}`,
          count: blockedNights,
        }
      }
      blockedCount += batch.length
    }
    blockedNights += dates.length * targetSuiteIds.length
  }

  return {
    ok: true,
    message: `${events.length} evento(s) importado(s) — ${blockedNights} noite(s) bloqueada(s)`,
    count: events.length,
  }
}

Deno.serve(async (req: Request) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return new Response('Método não permitido', { status: 405, headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    let body: any = {}
    try {
      body = await req.json()
    } catch {
      body = {}
    }

    const calendarId = body?.calendar_id
    if (!calendarId) {
      return new Response(JSON.stringify({ error: 'calendar_id é obrigatório' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let calendars: any[] = []
    if (calendarId === 'all') {
      const { data, error } = await supabase
        .from('ical_external_calendars')
        .select('*')
        .eq('is_active', true)
      if (error) throw error
      calendars = data || []
    } else {
      const { data, error } = await supabase
        .from('ical_external_calendars')
        .select('*')
        .eq('id', calendarId)
        .maybeSingle()
      if (error) throw error
      if (!data) {
        return new Response(JSON.stringify({ error: 'Calendário não encontrado' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      calendars = [data]
    }

    const results = []
    for (const cal of calendars) {
      let outcome: { ok: boolean; message: string; count: number }
      try {
        outcome = await syncCalendar(supabase, cal)
      } catch (err: any) {
        outcome = { ok: false, message: err?.message || 'Erro inesperado', count: 0 }
      }

      await supabase
        .from('ical_external_calendars')
        .update({
          last_synced_at: new Date().toISOString(),
          last_sync_status: outcome.ok ? 'success' : 'error',
          last_sync_message: outcome.message,
          last_event_count: outcome.count,
          updated_at: new Date().toISOString(),
        })
        .eq('id', cal.id)

      results.push({
        id: cal.id,
        name: cal.name,
        status: outcome.ok ? 'success' : 'error',
        message: outcome.message,
      })
    }

    const allOk = results.length > 0 && results.every((r) => r.status === 'success')

    return new Response(JSON.stringify({ success: allOk, results }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || 'Erro interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
