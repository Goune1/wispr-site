// Crée ou met à jour dans Stripe les produits, les prix et le portail client de FAC Transcript,
// à partir de src/lib/plans.json. Idempotent : on peut le relancer après avoir changé un prix.
//
//   npm run stripe:setup            (lit STRIPE_SECRET_KEY et NEXT_PUBLIC_SITE_URL dans .env.local)
//
// À lancer une fois avec la clé de test (sk_test_…), puis une fois avec la clé live le jour de l'ouverture.
import Stripe from 'stripe'
import catalog from '../src/lib/plans.json' with { type: 'json' }

const key = process.env.STRIPE_SECRET_KEY
if (!key) {
  console.error('STRIPE_SECRET_KEY manquant (.env.local).')
  process.exit(1)
}
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://factranscript.fr').replace(/\/$/, '')
const stripe = new Stripe(key)
const mode = key.startsWith('sk_live_') || key.startsWith('rk_live_') ? 'LIVE' : 'test'
console.log(`Stripe en mode ${mode}\n`)

const INTERVALS = { monthly: 'month', yearly: 'year' }
const portalProducts = []

for (const [planId, plan] of Object.entries(catalog.plans)) {
  // Identifiant de produit fixe (fac_student) : pas de doublon si on relance le script.
  const productId = `fac_${planId}`
  // Code fiscal obligatoire avec Managed Payments (Stripe vendeur officiel, gère la TVA) :
  // « AIaaS - Cloud Based & Downloaded - Personal Use » = app installée + traitement IA dans le cloud.
  const fields = { name: `FAC Transcript ${plan.name}`, description: plan.description, metadata: { plan: planId }, tax_code: 'txcd_10105003' }
  let product
  try {
    product = await stripe.products.update(productId, fields)
    console.log(`Produit ${productId} mis à jour`)
  } catch (error) {
    if (error?.code !== 'resource_missing') throw error
    product = await stripe.products.create({ id: productId, ...fields })
    console.log(`Produit ${productId} créé`)
  }

  const priceIds = []
  for (const [period, amount] of Object.entries(plan.prices)) {
    const lookupKey = `fac_${planId}_${period}`
    const existing = (await stripe.prices.list({ lookup_keys: [lookupKey], active: true, limit: 1 })).data[0]
    const interval = INTERVALS[period]
    if (existing && existing.unit_amount === amount && existing.currency === catalog.currency && existing.recurring?.interval === interval && existing.product === productId) {
      console.log(`  ${lookupKey} : ${amount / 100} € inchangé (${existing.id})`)
      priceIds.push(existing.id)
      continue
    }
    // Un prix Stripe n'est pas modifiable : on en crée un nouveau qui reprend la lookup_key.
    // Les abonnés existants gardent l'ancien prix tant qu'on ne les migre pas.
    const price = await stripe.prices.create({
      product: productId,
      currency: catalog.currency,
      unit_amount: amount,
      recurring: { interval },
      tax_behavior: 'inclusive',
      lookup_key: lookupKey,
      transfer_lookup_key: true,
      nickname: `${plan.name} ${period === 'monthly' ? 'mensuel' : 'annuel'}`,
      metadata: { plan: planId, period }
    })
    if (existing) await stripe.prices.update(existing.id, { active: false })
    console.log(`  ${lookupKey} : ${amount / 100} € ${existing ? `remplace ${existing.id} → ` : 'créé '}${price.id}`)
    priceIds.push(price.id)
  }
  portalProducts.push({ product: product.id, prices: priceIds })
}

// Portail client : changer de formule ou de période, carte bancaire, factures, résiliation en fin de période.
const portalConfig = {
  business_profile: {
    headline: 'FAC Transcript : gère ton abonnement',
    privacy_policy_url: `${siteUrl}/confidentialite`,
    terms_of_service_url: `${siteUrl}/cgv`
  },
  default_return_url: `${siteUrl}/compte`,
  features: {
    customer_update: { enabled: true, allowed_updates: ['address', 'name'] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: {
      enabled: true,
      mode: 'at_period_end',
      cancellation_reason: { enabled: true, options: ['too_expensive', 'unused', 'missing_features', 'switched_service', 'other'] }
    },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ['price'],
      products: portalProducts,
      proration_behavior: 'create_prorations'
    }
  }
}
const current = (await stripe.billingPortal.configurations.list({ is_default: true, limit: 1 })).data[0]
if (current) {
  await stripe.billingPortal.configurations.update(current.id, portalConfig)
  console.log(`\nPortail client mis à jour (${current.id})`)
} else {
  // Une configuration créée par l'API n'est pas celle « par défaut » : le site doit la désigner.
  const created = await stripe.billingPortal.configurations.create(portalConfig)
  console.log(`\nPortail client créé : ajouter STRIPE_PORTAL_CONFIGURATION=${created.id} dans .env.local et sur Vercel`)
}

console.log(`
Reste à faire dans le dashboard Stripe (mode ${mode}) :
  1. Developers > Webhooks > Add endpoint : ${siteUrl}/api/stripe/webhook
     Événements : checkout.session.completed, customer.subscription.created, customer.subscription.updated,
     customer.subscription.deleted, customer.subscription.paused, customer.subscription.resumed
     Copier le « Signing secret » (whsec_…) dans STRIPE_WEBHOOK_SECRET.
  2. Settings > Billing > Subscriptions and emails : relances des paiements échoués, puis « cancel the subscription ».
  3. Settings > Checkout and Payment Links : cocher « Limit customers to one subscription ».`)
