import 'server-only'
import { supabaseAdmin } from './supabase'

// Profil vu depuis le site : formule, abonnement Stripe, consommation du mois.
export interface BillingProfile {
  id: string
  email: string
  plan: string
  planLabel: string
  budgetMicros: number
  stripeCustomerId: string | null
  subscriptionStatus: string | null
  billingPeriod: 'monthly' | 'yearly' | null
  currentPeriodEnd: string | null
  cancelAtPeriodEnd: boolean
  usedMicros: number
}

interface Row {
  id: string
  email: string
  plan: string
  stripe_customer_id: string | null
  subscription_status: string | null
  billing_period: 'monthly' | 'yearly' | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  plans: { label: string; monthly_budget_micros: number } | null
}

// Lu avec la clé service_role : le site en a besoin côté serveur (checkout, portail) même pour
// des colonnes que le RLS laisserait lire, et l'appelant a déjà vérifié la session.
export async function billingProfile(userId: string): Promise<BillingProfile | null> {
  const admin = supabaseAdmin()
  if (!admin) return null
  const period = new Date().toISOString().slice(0, 7)
  const [profile, usage] = await Promise.all([
    admin
      .from('profiles')
      .select('id, email, plan, stripe_customer_id, subscription_status, billing_period, current_period_end, cancel_at_period_end, plans(label, monthly_budget_micros)')
      .eq('id', userId)
      .maybeSingle<Row>(),
    admin.from('usage_periods').select('cost_micros').eq('user_id', userId).eq('period', period).maybeSingle<{ cost_micros: number }>()
  ])
  if (profile.error) throw new Error(profile.error.message)
  const row = profile.data
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    plan: row.plan,
    planLabel: row.plans?.label ?? row.plan,
    budgetMicros: Number(row.plans?.monthly_budget_micros ?? 0),
    stripeCustomerId: row.stripe_customer_id,
    subscriptionStatus: row.subscription_status,
    billingPeriod: row.billing_period,
    currentPeriodEnd: row.current_period_end,
    cancelAtPeriodEnd: row.cancel_at_period_end,
    usedMicros: Number(usage.data?.cost_micros ?? 0)
  }
}

export const hasPaidSubscription = (profile: BillingProfile): boolean =>
  profile.subscriptionStatus === 'active' || profile.subscriptionStatus === 'trialing' || profile.subscriptionStatus === 'past_due'
