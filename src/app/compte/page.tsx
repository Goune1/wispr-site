import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Suspense, type ReactNode } from 'react'
import { signOut } from '@/app/(auth)/actions'
import { getCurrentUser } from '@/lib/auth'
import { billingProfile, hasPaidSubscription, type BillingProfile } from '@/lib/billing'
import { formatEuros, PAID_PLAN_IDS, parseOffer, PLAN_PRICES, type BillingPeriod, type PaidPlanId } from '@/lib/plans'
import { OFFERS } from '@/lib/site'
import { stripe, syncSubscription } from '@/lib/stripe'

export const metadata: Metadata = { title: 'Mon compte', robots: { index: false } }

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export default function AccountPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-20">
      <h1 className="text-3xl font-semibold tracking-tight">Mon compte</h1>
      <Suspense fallback={<p className="mt-6 text-sm text-fg-3">Chargement…</p>}>
        <AccountDetails searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

const BUTTON = 'inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold transition'
const PRIMARY = `${BUTTON} bg-fg text-bg hover:opacity-90`
const SECONDARY = `${BUTTON} border border-line-strong hover:bg-surface-2`

const dateFr = (iso: string): string => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
const planName = (plan: PaidPlanId): string => OFFERS.find((offer) => offer.id === plan)?.name ?? plan
const periodLabel = (period: BillingPeriod): string => (period === 'monthly' ? 'mensuel' : 'annuel')

// Retour de Stripe Checkout : on synchronise tout de suite sans attendre le webhook, pour que
// la nouvelle formule s'affiche dès l'arrivée sur la page. Le webhook repassera derrière sans effet.
async function syncCheckout(sessionId: string, userId: string): Promise<void> {
  const api = stripe()
  if (!api || !sessionId.startsWith('cs_')) return
  try {
    const session = await api.checkout.sessions.retrieve(sessionId)
    if (session.client_reference_id !== userId || !session.subscription) return
    await syncSubscription(typeof session.subscription === 'string' ? session.subscription : session.subscription.id)
  } catch (error) {
    console.error('[stripe] synchronisation au retour du checkout', error)
  }
}

async function AccountDetails({ searchParams }: { searchParams: SearchParams }) {
  // Le proxy redirige déjà les visiteurs non connectés ; on revérifie ici, au plus près des données.
  const user = await getCurrentUser()
  if (!user) redirect('/connexion')

  const params = await searchParams
  const paiement = typeof params.paiement === 'string' ? params.paiement : null
  if (paiement === 'ok' && typeof params.session_id === 'string') await syncCheckout(params.session_id, user.id)

  const profile = await billingProfile(user.id)
  const chosen = parseOffer(params.offre)

  return (
    <div className="mt-6 space-y-6">
      {paiement === 'ok' && <Notice tone="ok">Merci ! Ton abonnement est actif. Le nouveau crédit IA est disponible tout de suite dans l’app.</Notice>}
      {paiement === 'erreur' && <Notice tone="error">Le paiement n’a pas pu démarrer. Réessaie dans un instant ou écris-nous si ça persiste.</Notice>}
      {paiement === 'indisponible' && <Notice tone="error">Le paiement en ligne n’est pas encore ouvert.</Notice>}

      <section className="rounded-2xl border border-line bg-surface p-6">
        <p className="text-sm text-fg-2">Connecté avec</p>
        <p className="mt-1 font-medium">{user.email}</p>
        <form action={signOut} className="mt-6">
          <button type="submit" className={SECONDARY}>Se déconnecter</button>
        </form>
      </section>

      {profile && <Subscription profile={profile} />}
      {profile && !hasPaidSubscription(profile) && <Upgrade chosen={chosen} />}
    </div>
  )
}

function Notice({ tone, children }: { tone: 'ok' | 'error'; children: ReactNode }) {
  const style = tone === 'ok' ? 'border-ok/40 bg-surface' : 'border-rec/40 bg-rec-soft'
  return <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${style}`}>{children}</p>
}

function Subscription({ profile }: { profile: BillingProfile }) {
  const paid = hasPaidSubscription(profile)
  const percent = profile.budgetMicros > 0 ? Math.min(100, Math.round(profile.usedMicros / profile.budgetMicros * 100)) : 100
  const now = new Date()
  const reset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString()

  return (
    <section className="rounded-2xl border border-line bg-surface p-6">
      <p className="text-sm text-fg-2">Formule</p>
      <p className="mt-1 text-lg font-semibold">
        {profile.planLabel}
        {paid && profile.billingPeriod && <span className="ml-2 text-sm font-normal text-fg-2">({periodLabel(profile.billingPeriod)})</span>}
      </p>

      {paid && profile.currentPeriodEnd && (
        <p className="mt-1 text-sm text-fg-2">
          {profile.cancelAtPeriodEnd
            ? `Résilié : reste actif jusqu’au ${dateFr(profile.currentPeriodEnd)}, puis retour à l’offre Découverte.`
            : `Renouvellement le ${dateFr(profile.currentPeriodEnd)}.`}
        </p>
      )}
      {profile.subscriptionStatus === 'past_due' && (
        <p className="mt-3 rounded-xl border border-rec/40 bg-rec-soft px-3.5 py-2.5 text-sm">
          Le dernier paiement a échoué. Mets à jour ta carte pour garder ton offre.
        </p>
      )}

      <div className="mt-6">
        <div className="flex justify-between text-sm">
          <span className="text-fg-2">Crédit IA utilisé ce mois-ci</span>
          <span className="font-medium">{percent} %</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full rounded-full ${percent >= 100 ? 'bg-rec' : 'bg-accent'}`} style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-xs text-fg-3">Se renouvelle le {dateFr(reset)}. La transcription reste illimitée.</p>
      </div>

      {profile.stripeCustomerId && (
        <form action="/api/stripe/portal" method="post" className="mt-6">
          <button type="submit" className={paid ? PRIMARY : SECONDARY}>
            {paid ? 'Gérer mon abonnement' : 'Mes factures'}
          </button>
          {paid && <p className="mt-2 text-xs text-fg-3">Changer de formule, de carte, télécharger tes factures ou résilier.</p>}
        </form>
      )}
    </section>
  )
}

function Upgrade({ chosen }: { chosen: { plan: PaidPlanId; period: BillingPeriod } | null }) {
  return (
    <section id="offres" className="rounded-2xl border border-line bg-surface p-6">
      <h2 className="text-lg font-semibold">Passer à une offre payante</h2>

      {chosen && (
        <form action="/api/stripe/checkout" method="post" className="mt-4 rounded-xl border border-fg p-4">
          <input type="hidden" name="offre" value={`${chosen.plan}-${chosen.period}`} />
          <p className="text-sm">
            Offre choisie : <strong>{planName(chosen.plan)}</strong>, {periodLabel(chosen.period)},{' '}
            {formatEuros(PLAN_PRICES[chosen.plan][chosen.period])} {chosen.period === 'monthly' ? 'par mois' : 'par an'}.
          </p>
          <button type="submit" className={`mt-3 w-full ${PRIMARY}`}>Continuer vers le paiement</button>
        </form>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {PAID_PLAN_IDS.map((plan) => (
          <div key={plan} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{planName(plan)}</p>
            <p className="mt-1 text-sm text-fg-2">{OFFERS.find((offer) => offer.id === plan)?.pitch}</p>
            <div className="mt-4 space-y-2">
              {(['monthly', 'yearly'] as const).map((period) => (
                <form key={period} action="/api/stripe/checkout" method="post">
                  <input type="hidden" name="offre" value={`${plan}-${period}`} />
                  <button type="submit" className={`w-full ${SECONDARY}`}>
                    {formatEuros(PLAN_PRICES[plan][period])} {period === 'monthly' ? '/ mois' : '/ an'}
                  </button>
                </form>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-fg-3">Prix TTC. Paiement sécurisé par Stripe. Sans engagement : résiliable à tout moment.</p>
    </section>
  )
}
