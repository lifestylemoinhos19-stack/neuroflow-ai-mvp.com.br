import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'

// Cria agendamento de spa com segurança.
// O navegador NÃO cria mais cadastro de hóspede nem escreve direto em
// spa_appointments: isso expunha nome/e-mail/telefone de clientes.
// Aqui roda com service_role, que ignora RLS.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, x-supabase-client-platform, apikey, content-type',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405)

  try {
    const body = await req.json()

    const serviceId = body?.service_id
    const therapistId = body?.therapist_id
    const appointmentDate = body?.appointment_date
    const startTime = body?.start_time
    const guest = body?.guest || {}

    if (!serviceId || !therapistId || !appointmentDate || !startTime) {
      return json({ error: 'Dados do agendamento incompletos.' }, 400)
    }
    const email = String(guest.email || '')
      .trim()
      .toLowerCase()
    if (!email || !email.includes('@')) {
      return json({ error: 'Informe um e-mail válido.' }, 400)
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    // Preço e duração vêm do banco — nunca do navegador
    const { data: service, error: svcErr } = await supabase
      .from('spa_services')
      .select('id, name, price, duration_minutes')
      .eq('id', serviceId)
      .maybeSingle()

    if (svcErr || !service) return json({ error: 'Tratamento não encontrado.' }, 400)

    const { data: therapist } = await supabase
      .from('therapists')
      .select('id, active')
      .eq('id', therapistId)
      .maybeSingle()

    if (!therapist || therapist.active === false) {
      return json({ error: 'Profissional indisponível.' }, 400)
    }

    // Horário de término calculado no servidor
    const [hh, mm] = String(startTime).split(':').map(Number)
    const duration = Number(service.duration_minutes || 60)
    const endMinutes = hh * 60 + (mm || 0) + duration
    const endTime = `${String(Math.floor(endMinutes / 60) % 24).padStart(2, '0')}:${String(
      endMinutes % 60,
    ).padStart(2, '0')}:00`

    // Evita duas reservas no mesmo horário com o mesmo profissional
    const { data: conflito } = await supabase
      .from('spa_appointments')
      .select('id')
      .eq('therapist_id', therapistId)
      .eq('appointment_date', appointmentDate)
      .eq('start_time', startTime)
      .neq('status', 'cancelled')
      .maybeSingle()

    if (conflito) {
      return json({ error: 'Este horário acabou de ser ocupado. Escolha outro.' }, 409)
    }

    // Reaproveita o cadastro pelo e-mail (não cria duplicado nem expõe a lista)
    const { data: existing } = await supabase
      .from('guests')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    let guestId = existing?.id as string | undefined

    if (!guestId) {
      const { data: created, error: guestErr } = await supabase
        .from('guests')
        .insert({
          first_name: String(guest.firstName || '').trim(),
          last_name: String(guest.lastName || '').trim(),
          email,
          phone: String(guest.phone || '').trim(),
        })
        .select('id')
        .single()

      if (guestErr || !created) return json({ error: 'Não foi possível salvar seus dados.' }, 400)
      guestId = created.id
    }

    const { data: appointment, error: apptErr } = await supabase
      .from('spa_appointments')
      .insert({
        guest_id: guestId,
        service_id: serviceId,
        therapist_id: therapistId,
        appointment_date: appointmentDate,
        start_time: startTime,
        end_time: endTime,
        status: 'scheduled',
      })
      .select('id')
      .single()

    if (apptErr) return json({ error: 'Não foi possível concluir o agendamento.' }, 400)

    return json({
      success: true,
      appointment_id: appointment?.id,
      service: service.name,
      price: service.price,
      date: appointmentDate,
      start_time: startTime,
      end_time: endTime,
    })
  } catch (error: any) {
    return json({ error: error?.message || 'Erro inesperado.' }, 400)
  }
})
