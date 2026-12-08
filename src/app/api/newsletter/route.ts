import { supabaseAdmin } from '@/lib/supabase'

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export async function POST(request: Request): Promise<Response> {
  let email = ''
  let website = ''
  try {
    const body = (await request.json()) as { email?: unknown; website?: unknown }
    email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    website = typeof body.website === 'string' ? body.website : ''
  } catch {
    return Response.json({ error: 'Requête invalide.' }, { status: 400 })
  }

  // Champ piège invisible : un humain le laisse vide. On répond « ok » pour ne rien apprendre aux robots.
  if (website) return Response.json({ ok: true })
  if (!EMAIL.test(email) || email.length > 254) {
    return Response.json({ error: 'Cette adresse e-mail ne semble pas valide.' }, { status: 400 })
  }

  const supabase = supabaseAdmin()
  if (!supabase) {
    console.warn('[newsletter] SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant : inscription ignorée.')
    return Response.json({ error: 'L’inscription n’est pas encore ouverte. Réessaie bientôt.' }, { status: 503 })
  }

  const { error } = await supabase.from('newsletter_signups').insert({ email, source: 'site' })
  // 23505 = déjà inscrit : on ne le signale pas pour ne pas révéler qui est dans la liste.
  if (error && error.code !== '23505') {
    console.error('[newsletter]', error.message)
    return Response.json({ error: 'Impossible d’enregistrer ton adresse pour le moment.' }, { status: 500 })
  }
  return Response.json({ ok: true })
}
