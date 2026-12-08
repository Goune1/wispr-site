// Batterie de tests du webhook Stripe, de bout en bout, contre la sandbox Stripe et la base Supabase.
//
//   npm run dev                 (dans un autre terminal ; le serveur doit tourner)
//   npm run test:webhooks       (BASE_URL=http://localhost:3000 par défaut)
//
// Le script crée des comptes et des clients Stripe jetables (webhook-test-…@example.com), de vrais
// abonnements de test, puis envoie au webhook des événements signés avec STRIPE_WEBHOOK_SECRET et
// vérifie le profil dans Supabase après chacun. Tout est supprimé à la fin, même en cas d'échec.
// Refuse de tourner avec une clé live.
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env
const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
for (const [name, value] of Object.entries({ STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY })) {
  if (!value) { console.error(`${name} manquant dans .env.local`); process.exit(1) }
}
if (!STRIPE_SECRET_KEY.startsWith('sk_test_') && !STRIPE_SECRET_KEY.startsWith('rk_test_')) {
  console.error('Clé Stripe live détectée : ce script ne tourne qu’en mode test.'); process.exit(1)
}

const stripe = new Stripe(STRIPE_SECRET_KEY)
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
const WEBHOOK = `${BASE_URL}/api/stripe/webhook`
const run = Date.now().toString(36)

// ---------- Petits outils ----------

let passed = 0
const failures = []
function check(label, condition, detail = '') {
  if (condition) { passed += 1; console.log(`  ✓ ${label}`) }
  else { failures.push(label); console.log(`  ✗ ${label}${detail ? `  →  ${detail}` : ''}`) }
}
const section = (title) => console.log(`\n${title}`)

async function post(body, signature) {
  const headers = { 'content-type': 'application/json' }
  if (signature !== undefined) headers['stripe-signature'] = signature
  const response = await fetch(WEBHOOK, { method: 'POST', body, headers })
  return response.status
}

// Envoie un événement correctement signé, comme le ferait Stripe.
async function sendEvent(type, object) {
  const payload = JSON.stringify({
    id: `evt_test_${run}_${Math.random().toString(36).slice(2, 10)}`,
    object: 'event',
    api_version: Stripe.API_VERSION,
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    pending_webhooks: 0,
    request: { id: null, idempotency_key: null },
    type,
    data: { object }
  })
  return post(payload, stripe.webhooks.generateTestHeaderString({ payload, secret: STRIPE_WEBHOOK_SECRET }))
}

async function profile(userId) {
  const { data, error } = await db
    .from('profiles')
    .select('plan, stripe_customer_id, stripe_subscription_id, subscription_status, billing_period, current_period_end, cancel_at_period_end')
    .eq('id', userId)
    .single()
  if (error) throw new Error(`Lecture du profil : ${error.message}`)
  return data
}

const users = []
const customers = []

async function createUser(label) {
  const { data, error } = await db.auth.admin.createUser({ email: `webhook-test-${run}-${label}@example.com`, password: `Test-${run}-${Math.random()}`, email_confirm: true })
  if (error) throw new Error(`Création du compte de test : ${error.message}`)
  users.push(data.user.id)
  return data.user.id
}

async function createCustomer(metadata = {}) {
  const customer = await stripe.customers.create({ email: `webhook-test-${run}@example.com`, metadata: { test_run: run, ...metadata } })
  customers.push(customer.id)
  const pm = await stripe.paymentMethods.attach('pm_card_visa', { customer: customer.id })
  await stripe.customers.update(customer.id, { invoice_settings: { default_payment_method: pm.id } })
  return customer.id
}

const prices = {}
async function price(key) {
  if (!prices[key]) {
    const found = (await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 })).data[0]
    if (!found) throw new Error(`Prix ${key} introuvable : lancer npm run stripe:setup`)
    prices[key] = found.id
  }
  return prices[key]
}

async function subscribe(customer, key, extra = {}) {
  return stripe.subscriptions.create({ customer, items: [{ price: await price(key) }], ...extra })
}

// ---------- Tests ----------

async function main() {
  console.log(`Webhook testé : ${WEBHOOK}  (run ${run})`)
  const reachable = await fetch(`${BASE_URL}/`).then(() => true, () => false)
  if (!reachable) { console.error(`\nLe serveur ne répond pas sur ${BASE_URL} : lancer npm run dev d’abord.`); process.exit(1) }

  section('1. Signature')
  check('sans en-tête stripe-signature → 400', (await post('{}')) === 400)
  check('signature fausse → 400', (await post('{}', 't=1,v1=deadbeef')) === 400)
  const tampered = JSON.stringify({ id: 'evt_x', type: 'invoice.paid', data: { object: {} } })
  const signedOther = stripe.webhooks.generateTestHeaderString({ payload: '{"autre":"corps"}', secret: STRIPE_WEBHOOK_SECRET })
  check('corps modifié après signature → 400', (await post(tampered, signedOther)) === 400)
  const old = JSON.stringify({ id: 'evt_old', type: 'invoice.paid', data: { object: {} } })
  const oldSig = stripe.webhooks.generateTestHeaderString({ payload: old, secret: STRIPE_WEBHOOK_SECRET, timestamp: Math.floor(Date.now() / 1000) - 3600 })
  check('signature vieille d’une heure (rejeu) → 400', (await post(old, oldSig)) === 400)
  check('événement signé mais non géré (invoice.paid) → 200', (await sendEvent('invoice.paid', { id: 'in_test' })) === 200)
  check('checkout.session.completed sans abonnement → 200', (await sendEvent('checkout.session.completed', { id: 'cs_test', object: 'checkout.session', subscription: null })) === 200)

  section('2. Souscription Étudiant mensuel (checkout.session.completed)')
  const userA = await createUser('a')
  const customerA = await createCustomer({ user_id: userA })
  await db.from('profiles').update({ stripe_customer_id: customerA }).eq('id', userA)
  check('profil de départ en free', (await profile(userA)).plan === 'free')
  const subA = await subscribe(customerA, 'fac_student_monthly')
  check('abonnement Stripe actif', subA.status === 'active', subA.status)
  check('webhook → 200', (await sendEvent('checkout.session.completed', { id: `cs_test_${run}`, object: 'checkout.session', mode: 'subscription', customer: customerA, subscription: subA.id, client_reference_id: userA })) === 200)
  let p = await profile(userA)
  check('plan = student', p.plan === 'student', p.plan)
  check('période = monthly', p.billing_period === 'monthly', p.billing_period)
  check('statut = active', p.subscription_status === 'active', p.subscription_status)
  check('stripe_subscription_id enregistré', p.stripe_subscription_id === subA.id)
  check('fin de période dans ~1 mois', p.current_period_end && new Date(p.current_period_end) > new Date(Date.now() + 25 * 86400e3))
  check('pas de résiliation programmée', p.cancel_at_period_end === false)

  section('3. Changement de formule : Illimité annuel (customer.subscription.updated)')
  const upgraded = await stripe.subscriptions.update(subA.id, { items: [{ id: subA.items.data[0].id, price: await price('fac_pro_yearly') }], proration_behavior: 'none' })
  check('webhook → 200', (await sendEvent('customer.subscription.updated', upgraded)) === 200)
  p = await profile(userA)
  check('plan = pro', p.plan === 'pro', p.plan)
  check('période = yearly', p.billing_period === 'yearly', p.billing_period)

  section('4. Résiliation en fin de période, puis annulation de la résiliation')
  const canceling = await stripe.subscriptions.update(subA.id, { cancel_at_period_end: true })
  check('webhook → 200', (await sendEvent('customer.subscription.updated', canceling)) === 200)
  p = await profile(userA)
  check('cancel_at_period_end = true', p.cancel_at_period_end === true)
  check('garde son offre jusqu’à la fin de la période', p.plan === 'pro', p.plan)
  const resumed = await stripe.subscriptions.update(subA.id, { cancel_at_period_end: false })
  await sendEvent('customer.subscription.updated', resumed)
  check('résiliation annulée → cancel_at_period_end = false', (await profile(userA)).cancel_at_period_end === false)

  section('5. Fin d’abonnement (customer.subscription.deleted)')
  const deleted = await stripe.subscriptions.cancel(subA.id)
  check('webhook → 200', (await sendEvent('customer.subscription.deleted', deleted)) === 200)
  p = await profile(userA)
  check('retour en free', p.plan === 'free', p.plan)
  check('statut = canceled', p.subscription_status === 'canceled', p.subscription_status)

  section('6. Événements en double ou dans le désordre')
  // Un vieux « created » qui arrive après la suppression : le webhook relit Stripe, il ne doit rien réactiver.
  check('vieil événement created rejoué → 200', (await sendEvent('customer.subscription.created', { ...subA, status: 'active' })) === 200)
  check('reste en free (état relu chez Stripe, pas dans l’événement)', (await profile(userA)).plan === 'free')
  check('même événement envoyé deux fois → 200', (await sendEvent('customer.subscription.deleted', deleted)) === 200 && (await sendEvent('customer.subscription.deleted', deleted)) === 200)

  section('7. Réabonnement, puis événement de l’ancien abonnement')
  const subB = await subscribe(customerA, 'fac_student_yearly')
  await sendEvent('customer.subscription.created', subB)
  p = await profile(userA)
  check('nouvel abonnement → student yearly', p.plan === 'student' && p.billing_period === 'yearly', `${p.plan} ${p.billing_period}`)
  await sendEvent('customer.subscription.deleted', deleted)
  p = await profile(userA)
  check('la fin de l’ancien abonnement n’écrase pas le nouveau', p.plan === 'student' && p.stripe_subscription_id === subB.id, `${p.plan} ${p.stripe_subscription_id}`)

  section('8. Abonnement impayé (incomplete) en parallèle')
  const subIncomplete = await subscribe(customerA, 'fac_pro_monthly', { payment_behavior: 'default_incomplete' })
  check('abonnement Stripe incomplete', subIncomplete.status === 'incomplete', subIncomplete.status)
  await sendEvent('customer.subscription.created', subIncomplete)
  p = await profile(userA)
  check('un abonnement non payé ne donne pas Illimité', p.plan === 'student' && p.stripe_subscription_id === subB.id, `${p.plan} ${p.stripe_subscription_id}`)
  await stripe.subscriptions.cancel(subIncomplete.id)

  section('9. Compte retrouvé par la métadonnée user_id (client créé hors du site)')
  const userC = await createUser('c')
  const customerC = await createCustomer() // aucun lien dans profiles
  const subC = await subscribe(customerC, 'fac_pro_monthly', { metadata: { user_id: userC } })
  check('webhook → 200', (await sendEvent('customer.subscription.created', subC)) === 200)
  p = await profile(userC)
  check('plan = pro', p.plan === 'pro', p.plan)
  check('stripe_customer_id rattaché au profil', p.stripe_customer_id === customerC, p.stripe_customer_id)

  section('10. Cas d’erreur')
  const orphanCustomer = await createCustomer()
  const orphan = await subscribe(orphanCustomer, 'fac_student_monthly')
  check('abonnement sans compte associé → 200, ignoré', (await sendEvent('customer.subscription.created', orphan)) === 200)
  check('abonnement inexistant chez Stripe → 500 (Stripe réessaiera)', (await sendEvent('customer.subscription.updated', { id: 'sub_inexistant_123', object: 'subscription' })) === 500)
}

async function cleanup() {
  for (const id of customers) await stripe.customers.del(id).catch((e) => console.error(`  nettoyage client ${id} : ${e.message}`))
  for (const id of users) await db.auth.admin.deleteUser(id).then(({ error }) => error && console.error(`  nettoyage compte ${id} : ${error.message}`))
}

try {
  await main()
} catch (error) {
  failures.push(`exception : ${error.message}`)
  console.error('\nErreur inattendue :', error)
} finally {
  console.log(`\nNettoyage : ${customers.length} client(s) Stripe, ${users.length} compte(s) Supabase`)
  await cleanup()
  console.log(`\n${passed} réussi(s), ${failures.length} échec(s)`)
  if (failures.length) { failures.forEach((f) => console.log(`  - ${f}`)); process.exitCode = 1 }
}
