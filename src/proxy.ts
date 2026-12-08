import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED = ['/compte']
const GUEST_ONLY = ['/connexion', '/inscription']

// Rafraîchit le jeton Supabase (cookies) et aiguille selon l'état de connexion.
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return NextResponse.next()

  let response = NextResponse.next({ request })
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      }
    }
  })

  const { data } = await supabase.auth.getClaims()
  const loggedIn = Boolean(data?.claims?.sub)
  const path = request.nextUrl.pathname

  const target = !loggedIn && PROTECTED.some((p) => path.startsWith(p))
    ? '/connexion'
    : loggedIn && GUEST_ONLY.some((p) => path.startsWith(p))
      ? '/compte'
      : null
  if (!target) return response

  const redirect = NextResponse.redirect(new URL(target, request.url))
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}

export const config = {
  // Pas sur les fichiers statiques, les images ni les routes API.
  matcher: ['/((?!api|_next/static|_next/image|.*\\.(?:png|jpg|jpeg|svg|ico|webp|txt|xml)$).*)']
}
