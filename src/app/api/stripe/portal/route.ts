import { getCurrentUser } from '@/lib/auth'
import { billingProfile } from '@/lib/billing'
import { stripe } from '@/lib/stripe'

// Bouton « Gérer mon abonnement » : portail client Stripe (changer de formule, carte, factures, résiliation).
export async function POST(request: Request): Promise<Response> {
  const origin = new URL(request.url).origin
  const user = await getCurrentUser()
  if (!user) return Response.redirect(new URL('/connexion', origin), 303)

  const api = stripe()
  if (!api) return Response.redirect(new URL('/compte?paiement=indisponible', origin), 303)

  try {
    const profile = await billingProfile(user.id)
    if (!profile?.stripeCustomerId) return Response.redirect(new URL('/compte#offres', origin), 303)
    const session = await api.billingPortal.sessions.create({ customer: profile.stripeCustomerId, return_url: `${origin}/compte`, configuration: process.env.STRIPE_PORTAL_CONFIGURATION || undefined, locale: 'fr' })
    return Response.redirect(session.url, 303)
  } catch (error) {
    console.error('[stripe] portail', error)
    return Response.redirect(new URL('/compte?paiement=erreur', origin), 303)
  }
}
