import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Client serveur uniquement : la clé service_role ne doit jamais partir vers le navigateur.
// La table est protégée par RLS sans politique publique, donc seul ce client peut y écrire.
let client: SupabaseClient | null | undefined

export function supabaseAdmin(): SupabaseClient | null {
  if (client !== undefined) return client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  client = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null
  return client
}
