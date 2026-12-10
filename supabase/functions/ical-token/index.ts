import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

/**
 * Gerencia o token do feed .ics de exportação.
 * - GET  → devolve o token ativo (para montar a URL no painel)
 * - POST { regenerate: true } → revoga o token antigo e cria um novo
 *
 * Chamada apenas pelo painel admin (RLS de `ical_sync_tokens` bloqueia
 * clientes comuns; aqui autenticamos o JWT do usuário chamador).
 */
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const corsJson = { ...corsHeaders, 'Content-Type': 'application/json' }

  try {
    const authHeader = req.headers.get('Authorization') || ''
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Não autenticado' }), {
        status: 401,
        headers: corsJson,
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    )

    // Verifica quem está chamando e se é admin/gerente
    const { data: userData, error: userError } = await supabase.auth.getUser()
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Não autenticado' }), {
        status: 401,
        headers: corsJson,
      })
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userData.user.id)
      .single()

    if (profileError || !profile || !['admin', 'gerente'].includes(profile.role)) {
      return new Response(JSON.stringify({ error: 'Sem permissão para gerenciar o feed' }), {
        status: 403,
        headers: corsJson,
      })
    }

    // A partir daqui usamos service-role porque `ical_sync_tokens` não tem
    // policy de leitura para clientes — somente esta função acessa.
    const admin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    if (req.method === 'POST') {
      let body: any = {}
      try {
        body = await req.json()
      } catch {
        body = {}
      }

      if (body?.regenerate) {
        // Revoga todos os tokens ativos e cria um novo
        await admin.from('ical_sync_tokens').update({ is_active: false }).eq('is_active', true)
        const newToken = 'prov_' + crypto.randomUUID().replace(/-/g, '')
        const { data: inserted, error: insertError } = await admin
          .from('ical_sync_tokens')
          .insert({ token: newToken, label: 'Feed de reservas', is_active: true })
          .select('token, is_active')
          .single()
        if (insertError) throw insertError
        return new Response(JSON.stringify({ success: true, ...inserted }), {
          status: 200,
          headers: corsJson,
        })
      }
      return new Response(JSON.stringify({ error: 'Ação não reconhecida' }), {
        status: 400,
        headers: corsJson,
      })
    }

    // GET — devolve o token ativo atual
    const { data: tokenRow, error: tokenError } = await admin
      .from('ical_sync_tokens')
      .select('token, is_active')
      .eq('is_active', true)
      .maybeSingle()

    if (tokenError) throw tokenError
    if (!tokenRow) {
      // Nenhum token ativo — cria um novo
      const newToken = 'prov_' + crypto.randomUUID().replace(/-/g, '')
      const { data: inserted, error: insertError } = await admin
        .from('ical_sync_tokens')
        .insert({ token: newToken, label: 'Feed de reservas', is_active: true })
        .select('token, is_active')
        .single()
      if (insertError) throw insertError
      return new Response(JSON.stringify({ success: true, ...inserted }), {
        status: 200,
        headers: corsJson,
      })
    }

    return new Response(JSON.stringify({ success: true, ...tokenRow }), {
      status: 200,
      headers: corsJson,
    })
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || 'Erro interno' }), {
      status: 500,
      headers: corsJson,
    })
  }
})
