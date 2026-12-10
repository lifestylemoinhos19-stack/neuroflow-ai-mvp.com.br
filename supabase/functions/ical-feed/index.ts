import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

/**
 * Feed .ics público — exportação das reservas confirmadas.
 *
 * Uso: https://<projeto>.supabase.co/functions/v1/ical-feed?token=<token>
 * O token é secretro (tabela ical_sync_tokens) e não é adivinhável.
 * O Google Calendar / Outlook consome esta URL em "Outros calendários → De URL".
 */

const HOTEL_NAME = 'Spa Lifestyle e Hotel Provençal'

// Status que aparecem no feed (reservas válidas do motor de reservas).
// Suporta minúsculas e maiúsculas (pt-BR e en).
const INCLUDED_STATUSES = [
  'confirmed',
  'Confirmada',
  'confirmada',
  'Check-in',
  'check-in',
  'checked_in',
  'checked_out',
  'concluida',
  'Concluída',
]

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

// Datas de check-in/check-out são all-day (VALUE=DATE), formato iCal AAAAMMDD.
function toIcsDate(dateStr: string): string {
  return dateStr.replace(/-/g, '')
}

function foldLine(line: string): string {
  // RFC 5545: linhas com no máximo 75 octetos, continuação com espaço inicial.
  if (line.length <= 73) return line
  const parts: string[] = []
  let rest = line
  while (rest.length > 73) {
    parts.push(rest.slice(0, 73))
    rest = ' ' + rest.slice(73)
  }
  parts.push(rest)
  return parts.join('\r\n')
}

Deno.serve(async (req: Request) => {
  const url = new URL(req.url)
  const token = url.searchParams.get('token') || ''
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  }

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (!token || token.length < 10) {
    return new Response('Token de feed inválido.', {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const { data: tokenRow, error: tokenError } = await supabase
      .from('ical_sync_tokens')
      .select('id, is_active')
      .eq('token', token)
      .single()

    if (tokenError || !tokenRow || !tokenRow.is_active) {
      return new Response('Token de feed inválido ou revogado.', {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
      })
    }

    const { data: reservations, error: resError } = await supabase
      .from('reservations')
      .select(
        'id, check_in_date, check_out_date, status, created_at, updated_at, suite:suites(name), guest:guests(first_name, last_name)',
      )
      .in('status', INCLUDED_STATUSES)
      .order('check_in_date', { ascending: true })

    if (resError) throw resError

    const nowStamp =
      new Date()
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, '') + 'Z'

    const lines: string[] = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Spa Lifestyle e Hotel Provençal//Reservas//PT-BR',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${escapeIcsText(HOTEL_NAME)} — Reservas`,
      'X-WR-TIMEZONE:America/Sao_Paulo',
    ]

    for (const r of reservations || []) {
      const suiteName =
        (r as any).suite && !Array.isArray((r as any).suite)
          ? (r as any).suite.name
          : ((r as any).suite?.[0]?.name ?? 'Suíte')
      const guestName = (r as any).guest
        ? `${(r as any).guest.first_name || ''} ${(r as any).guest.last_name || ''}`.trim()
        : ''
      // Título claro e profissional no Google Calendar: "Reservado — <Suíte>" ou com nome caso exista
      const title = guestName
        ? `Reservado — ${suiteName} (${guestName})`
        : `Reservado — ${suiteName}`

      const summary = escapeIcsText(title)
      const description = escapeIcsText(
        `Reserva confirmada — ${HOTEL_NAME}\n` +
          `Suíte: ${suiteName}\n` +
          (guestName ? `Hóspede: ${guestName}\n` : '') +
          `Check-in: ${r.check_in_date} (a partir das 14h)\n` +
          `Check-out: ${r.check_out_date} (até as 12h)\n` +
          `Status: ${r.status}`,
      )
      const uid = `reserva-${r.id}@provencal`
      const stamp =
        (r.updated_at || r.created_at || new Date().toISOString())
          .replace(/[-:]/g, '')
          .replace(/\.\d{3}/, '') + 'Z'

      lines.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${toIcsDate(r.check_in_date)}`,
        // Check-out é all-day no dia da saída — o hóspede sai às 12h;
        // o Google mostra o evento terminando na véspera do DTEND (RFC 5545).
        `DTEND;VALUE=DATE:${toIcsDate(r.check_out_date)}`,
        `SUMMARY:${summary}`,
        `DESCRIPTION:${description}`,
        'TRANSP:OPAQUE',
        'STATUS:CONFIRMED',
        'END:VEVENT',
      )
    }

    lines.push('END:VCALENDAR')

    const body = lines.map(foldLine).join('\r\n') + '\r\n'

    return new Response(body, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/calendar; charset=utf-8',
        'Content-Disposition': 'inline; filename="reservas-provencal.ics"',
        'Cache-Control': 'no-store',
      },
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || 'Erro interno' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
