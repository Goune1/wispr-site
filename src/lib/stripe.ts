import 'server-only'
import Stripe from 'stripe'
import { supabaseAdmin } from './supabase'
import { isBillingPeriod, isPaidPlan, type BillingPeriod, type PaidPlanId } from './plans'

let client: Stripe | null | undefined

export function stripe(): Stripe | null {
  if (client !== undefined) return client
  const key = process.env.STRIPE_SECRET_KEY
  client = key ? new Stripe(key) : null
  return client
}

// Statuts pour lesquels l'utilisateur garde sa formule payante. past_due : Stripe retente le
// paiement pendant quelques jours, on ne coupe pas tout de suite ; au bout des relances, Stripe
// passe l'abonnement en canceled ou unpaid (réglage Billing > Subscriptions and emails).
const ENTITLED = new Set<Stripe.Subscription.Status>(['active', 'trialing', 'past_due'])

export function planFromPrice(price: Stripe.Price): { plan: PaidPlanId; period: BillingPeriod } | null {
  const { plan, period } = price.metadata ?? {}
  if (isPaidPlan(plan) && isBillingPeriod(period)) return { plan, period }
  // Repli sur la lookup_key (fac_student_monthly) si les métadonnées ont été effacées dans le dashboard.
  const match = price.lookup_key?.match(/^fac_(\w+?)_(monthly|yearly)$/)
  return match && isPaidPlan(match[1]) && isBillingPeriod(match[2]) ? { plan: match[1], period: match[2] } : null
}

interface ProfileLink {
  id: string
  stripe_subscription_id: string | null
}

async function findProfile(subscription: Stripe.Subscription): Promise<ProfileLink | null> {
  const admin = supabaseAdmin()
  if (!admin) throw new Error('Supabase non configuré (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).')
  const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id

  const byCustomer = await admin.from('profiles').select('id, stripe_subscription_id').eq('stripe_customer_id', customerId).maybeSingle<ProfileLink>()
  if (byCustomer.error) throw new Error(byCustomer.error.message)
  if (byCustomer.data) return byCustomer.data

  // Client créé hors du site (dashboard) : on se rabat sur l'identifiant posé en métadonnée au checkout.
  const userId = subscription.metadata?.user_id
  if (!userId) return null
  const byId = await admin.from('profiles').select('id, stripe_subscription_id').eq('id', userId).maybeSingle<ProfileLink>()
  if (byId.error) throw new Error(byId.error.message)
  return byId.data
}

// Recopie l'état d'un abonnement Stripe dans profiles. On relit toujours l'abonnement chez Stripe
// plutôt que de faire confiance au contenu de l'événement : les webhooks peuvent arriver dans le
// désordre ou en double, la dernière version de l'abonnement est la seule qui compte.
export async function syncSubscription(subscriptionId: string): Promise<void> {
  const api = stripe()
  const admin = supabaseAdmin()
  if (!api || !admin) throw new Error('Stripe ou Supabase non configuré.')

  const subscription = await api.subscriptions.retrieve(subscriptionId)
  const profile = await findProfile(subscription)
  if (!profile) {
    console.error('[stripe] abonnement sans compte associé', subscription.id)
    return
  }

  const item = subscription.items.data[0]
  const offer = item ? planFromPrice(item.price) : null
  const entitled = ENTITLED.has(subscription.status) && offer !== null

  // Un ancien abonnement qui se termine ne doit pas écraser l'abonnement actuel du compte.
  if (!entitled && profile.stripe_subscription_id && profile.stripe_subscription_id !== subscription.id) return

  const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id
  const { error } = await admin
    .from('profiles')
    .update({
      plan: entitled ? offer.plan : 'free',
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      subscription_status: subscription.status,
      billing_period: offer?.period ?? null,
      current_period_end: item ? new Date(item.current_period_end * 1000).toISOString() : null,
      cancel_at_period_end: subscription.cancel_at_period_end || subscription.cancel_at !== null
    })
    .eq('id', profile.id)
  if (error) throw new Error(`Mise à jour du profil impossible : ${error.message}`)
}
