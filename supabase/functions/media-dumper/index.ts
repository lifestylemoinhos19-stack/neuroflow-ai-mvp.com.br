import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    let body: any = {}
    try {
      body = await req.json()
    } catch {}

    const { action = 'dump', bucket = 'public-assets', path = '' } = body

    if (action === 'get_file' && path) {
      const { data, error } = await supabase.storage.from(bucket).download(path)
      if (error || !data) {
        return new Response(JSON.stringify({ error: error?.message || 'Download failed' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const buffer = await data.arrayBuffer()
      const bytes = new Uint8Array(buffer)
      let binary = ''
      const len = bytes.byteLength
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i])
      }
      const base64 = btoa(binary)

      return new Response(
        JSON.stringify({
          bucket,
          path,
          size: len,
          contentType: data.type || 'image/jpeg',
          base64,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      )
    }

    // Default: list all active images across suites, spa_services, gallery_items, pacotes, system_settings
    const { data: suites } = await supabase
      .from('suites')
      .select('id, name, image_url, imagens_adicionais')
    const { data: spaServices } = await supabase
      .from('spa_services')
      .select('id, name, image_url, additional_images')
    const { data: galleryItems } = await supabase
      .from('gallery_items')
      .select('id, title, image_url')
    const { data: pacotes } = await supabase.from('pacotes').select('id, nome, image_url')
    const { data: systemSettings } = await supabase.from('system_settings').select('key, value')

    const allUrls: string[] = []
    suites?.forEach((s: any) => {
      if (s.image_url) allUrls.push(s.image_url)
      if (Array.isArray(s.imagens_adicionais)) allUrls.push(...s.imagens_adicionais)
    })
    spaServices?.forEach((s: any) => {
      if (s.image_url) allUrls.push(s.image_url)
      if (Array.isArray(s.additional_images)) allUrls.push(...s.additional_images)
    })
    galleryItems?.forEach((g: any) => {
      if (g.image_url) allUrls.push(g.image_url)
    })
    pacotes?.forEach((p: any) => {
      if (p.image_url) allUrls.push(p.image_url)
    })

    return new Response(
      JSON.stringify({
        totalUrls: allUrls.length,
        uniqueUrls: Array.from(new Set(allUrls)),
        suites,
        spaServices,
        galleryItems,
        pacotes,
        systemSettings,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
