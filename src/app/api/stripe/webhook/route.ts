import type Stripe from 'stripe'
import { stripe, syncSubscription } from '@/lib/stripe'

// Événements à cocher dans Stripe > Developers > Webhooks (endpoint https://<domaine>/api/stripe/webhook).
// Tous se ramènent à « relire l'abonnement et recopier son état dans profiles ».
const SUBSCRIPTION_EVENTS = new Set<Stripe.Event['type']>([
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed'
])

export async function POST(request: Request): Promise<Response> {
  const api = stripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!api || !secret) {
    console.error('[stripe] webhook reçu sans STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET')
    return new Response('Stripe non configuré', { status: 503 })
  }

  // Le corps brut est indispensable à la vérification de la signature : ne pas le parser avant.
  const payload = await request.text()
  let event: Stripe.Event
  try {
    event = await api.webhooks.constructEventAsync(payload, request.headers.get('stripe-signature') ?? '', secret)
  } catch {
    return new Response('Signature invalide', { status: 400 })
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const { subscription } = event.data.object
      if (subscription) await syncSubscription(typeof subscription === 'string' ? subscription : subscription.id)
    } else if (SUBSCRIPTION_EVENTS.has(event.type)) {
      await syncSubscription((event.data.object as Stripe.Subscription).id)
    }
  } catch (error) {
    // 500 : Stripe renverra l'événement plus tard (jusqu'à 3 jours).
    console.error(`[stripe] webhook ${event.type} ${event.id}`, error)
    return new Response('Erreur de traitement', { status: 500 })
  }
  return Response.json({ received: true })
}
