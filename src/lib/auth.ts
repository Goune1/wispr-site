import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { connection } from 'next/server'

export function authConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY)
}

// Client lié à la session de l'utilisateur (cookies). Utilise la clé publique, donc soumis au RLS.
export async function supabaseSession() {
  const cookieStore = await cookies()
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(toSet) {
        // Échoue pendant le rendu d'un Server Component (cookies en lecture seule) :
        // sans conséquence, le proxy rafraîchit déjà la session à chaque requête.
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {}
      }
    }
  })
}

export type CurrentUser = { id: string; email: string }

// Lit la session et vérifie le jeton. Renvoie null si personne n'est connecté.
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!authConfigured()) return null
  // getClaims() lit l'heure (Date.now) pour vérifier l'expiration du jeton :
  // on force l'exécution à la requête, sinon le prerender (y compris le prefetch avec cookies) bloque.
  await connection()
  const supabase = await supabaseSession()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims?.sub) return null
  return { id: claims.sub, email: typeof claims.email === 'string' ? claims.email : '' }
}
