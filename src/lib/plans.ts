// Catalogue des offres payantes. Les montants vivent dans plans.json, lu aussi par
// scripts/stripe-setup.mjs : changer un prix = modifier plans.json puis relancer le script.
import catalog from './plans.json'

export type PaidPlanId = 'student' | 'pro'
export type BillingPeriod = 'monthly' | 'yearly'

export const PAID_PLAN_IDS: PaidPlanId[] = ['student', 'pro']
export const BILLING_PERIODS: BillingPeriod[] = ['monthly', 'yearly']

// Prix TTC en centimes d'euro.
export const PLAN_PRICES: Record<PaidPlanId, Record<BillingPeriod, number>> = {
  student: catalog.plans.student.prices,
  pro: catalog.plans.pro.prices
}

// Clé stable (lookup_key Stripe) : le site retrouve le prix sans stocker d'identifiant price_….
export const lookupKey = (plan: PaidPlanId, period: BillingPeriod): string => `fac_${plan}_${period}`

export function isPaidPlan(value: unknown): value is PaidPlanId {
  return typeof value === 'string' && (PAID_PLAN_IDS as string[]).includes(value)
}

export function isBillingPeriod(value: unknown): value is BillingPeriod {
  return typeof value === 'string' && (BILLING_PERIODS as string[]).includes(value)
}

// « student-monthly » : offre choisie avant la connexion, gardée dans l'URL jusqu'au paiement.
export function parseOffer(value: unknown): { plan: PaidPlanId; period: BillingPeriod } | null {
  if (typeof value !== 'string') return null
  const [plan, period] = value.split('-')
  return isPaidPlan(plan) && isBillingPeriod(period) ? { plan, period } : null
}

export function formatEuros(cents: number): string {
  const euros = cents / 100
  return `${Number.isInteger(euros) ? euros : euros.toFixed(2).replace('.', ',')} €`
}
