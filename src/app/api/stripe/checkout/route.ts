import { getCurrentUser } from '@/lib/auth'
import { billingProfile, hasPaidSubscription } from '@/lib/billing'
import { lookupKey, parseOffer } from '@/lib/plans'
import { stripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase'

const redirect = (url: string | URL): Response => Response.redirect(url, 303)

// Formulaire « Choisir Étudiant / Illimité » (page Tarifs ou Mon compte) : crée une session
// Stripe Checkout et y redirige. Champ attendu : offre=student-monthly | pro-yearly…
export async function POST(request: Request): Promise<Response> {
  const origin = new URL(request.url).origin
  const form = await request.formData().catch(() => null)
  const offerValue = form?.get('offre')
  const offer = parseOffer(offerValue)
  if (!offer) return redirect(new URL('/#tarifs', origin))

  // Pas connecté : on crée le compte d'abord, l'offre suit dans l'URL jusqu'à Mon compte.
  const user = await getCurrentUser()
  if (!user) return redirect(new URL(`/inscription?offre=${offerValue}`, origin))

  const api = stripe()
  const admin = supabaseAdmin()
  if (!api || !admin) {
    console.error('[stripe] STRIPE_SECRET_KEY ou Supabase manquant : checkout impossible.')
    return redirect(new URL('/compte?paiement=indisponible', origin))
  }

  try {
    const profile = await billingProfile(user.id)
    if (!profile) return redirect(new URL('/compte?paiement=erreur', origin))

    // Déjà abonné : changer de formule ou de période passe par le portail Stripe (prorata géré par Stripe),
    // jamais par un second abonnement.
    if (hasPaidSubscription(profile) && profile.stripeCustomerId) {
      const portal = await api.billingPortal.sessions.create({ customer: profile.stripeCustomerId, return_url: `${origin}/compte`, configuration: process.env.STRIPE_PORTAL_CONFIGURATION || undefined })
      return redirect(portal.url)
    }

    let customerId = profile.stripeCustomerId
    if (!customerId) {
      const customer = await api.customers.create({ email: profile.email, metadata: { user_id: user.id } }, { idempotencyKey: `customer-${user.id}` })
      customerId = customer.id
      const { error } = await admin.from('profiles').update({ stripe_customer_id: customerId }).eq('id', user.id)
      if (error) throw new Error(error.message)
    }

    const prices = await api.prices.list({ lookup_keys: [lookupKey(offer.plan, offer.period)], active: true, limit: 1 })
    const price = prices.data[0]
    if (!price) throw new Error(`Prix introuvable pour ${lookupKey(offer.plan, offer.period)} : lancer npm run stripe:setup.`)

    const session = await api.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      client_reference_id: user.id,
      line_items: [{ price: price.id, quantity: 1 }],
      subscription_data: { metadata: { user_id: user.id } },
      allow_promotion_codes: true,
      locale: 'fr',
      success_url: `${origin}/compte?paiement=ok&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/compte?offre=${offerValue}`
      // Pas de custom_text : incompatible avec Managed Payments (activé par défaut sur le compte Stripe).
      // La renonciation au droit de rétractation est dans les CGV.
    })
    if (!session.url) throw new Error('Session Checkout sans URL.')
    return redirect(session.url)
  } catch (error) {
    console.error('[stripe] checkout', error)
    return redirect(new URL('/compte?paiement=erreur', origin))
  }
}
