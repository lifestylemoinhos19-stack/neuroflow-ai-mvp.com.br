import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

// Função de TESTE (temporária): grava um .ics fixo no Storage e chama ical-sync para validar o parse.
Deno.serve(async (req: Request) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  }
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Teste//iCal//PT-BR',
      'BEGIN:VEVENT',
      'UID:teste-airbnb-1@fixture',
      'DTSTAMP:20261109T120000Z',
      'DTSTART;VALUE=DATE:20261211',
      'DTEND;VALUE=DATE:20261214',
      'SUMMARY:Reserva Airbnb teste',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'UID:teste-booking-1@fixture',
      'DTSTAMP:20261109T120000Z',
      'DTSTART;VALUE=DATE:20261218',
      'DTEND;VALUE=DATE:20261221',
      'SUMMARY:Reserva Booking teste',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const { error: upErr } = await supabase.storage
      .from('public-assets')
      .upload('ical-teste/fixture.ics', new TextEncoder().encode(ics), {
        contentType: 'text/calendar',
        upsert: true,
      })
    if (upErr) throw upErr

    const { data: pub } = supabase.storage
      .from('public-assets')
      .getPublicUrl('ical-teste/fixture.ics')

    return new Response(JSON.stringify({ success: true, url: pub.publicUrl }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || 'Erro' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
