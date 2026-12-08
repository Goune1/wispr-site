// Toutes les valeurs à fixer avant la mise en ligne sont regroupées ici (les prix sont dans plans.json).
// Cherche « TODO » dans le projet pour la liste complète.
import { formatEuros, PLAN_PRICES, type BillingPeriod, type PaidPlanId } from './plans'

// TODO: domaine définitif (sert aux métadonnées, à l'Open Graph et au sitemap).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://factranscript.fr'

export const SITE_NAME = 'FAC Transcript'
export const SITE_TAGLINE = 'Écoute ton cours. FAC Transcript s’occupe des notes.'
export const SITE_DESCRIPTION =
  'Enregistre ton cours magistral et récupère un cours rédigé et une fiche de révision prête à apprendre. Application pour Mac et Windows, transcription sur ton ordinateur.'

// Dépôt GitHub qui héberge les releases de l'app.
// Doit rester public : les fichiers d'une release privée ne sont pas téléchargeables.
export const GITHUB_REPO = 'Goune1/wispr'
export const GITHUB_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases/latest`

// Routes du site qui redirigent vers le .dmg / .exe de la dernière release (src/app/telecharger).
// Le visiteur télécharge directement le fichier, sans voir la page GitHub.
export const DOWNLOAD_MAC_URL = '/telecharger/mac'
export const DOWNLOAD_WINDOWS_URL = '/telecharger/windows'

// TODO: adresse de contact réelle.
export const CONTACT_EMAIL = 'contact@factranscript.fr'

export type { BillingPeriod } from './plans'

export interface Offer {
  id: 'free' | PaidPlanId // mêmes identifiants que la table Supabase public.plans
  name: string
  pitch: string
  price: Record<BillingPeriod, string>
  priceNote: Record<BillingPeriod, string>
  features: string[]
  cta: string
  // Offre gratuite : lien de téléchargement. Offres payantes : formulaire vers /api/stripe/checkout.
  href?: string
  highlighted?: boolean
  fairUse?: boolean
}

// Annuel = 10 mois payés pour 12.
export const YEARLY_DISCOUNT_LABEL = '2 mois offerts'

function paidPrices(plan: PaidPlanId): Pick<Offer, 'price' | 'priceNote'> {
  const { monthly, yearly } = PLAN_PRICES[plan]
  return {
    price: { monthly: formatEuros(monthly), yearly: formatEuros(Math.round(yearly / 12)) },
    priceNote: { monthly: 'par mois', yearly: `par mois, soit ${formatEuros(yearly)} par an` }
  }
}

export const OFFERS: Offer[] = [
  {
    id: 'free',
    name: 'Découverte',
    pitch: 'Pour essayer sur tes premiers cours.',
    price: { monthly: '0 €', yearly: '0 €' },
    priceNote: { monthly: 'gratuit, sans carte bancaire', yearly: 'gratuit, sans carte bancaire' },
    features: [
      'Enregistrement et transcription illimités',
      'Crédit IA pour environ 2 cours par mois',
      'Cours rédigés et fiches de révision',
      'Export Markdown et Notion'
    ],
    cta: 'Télécharger gratuitement',
    href: '#telecharger'
  },
  {
    id: 'student',
    name: 'Étudiant',
    pitch: 'Pour suivre tout ton semestre.',
    ...paidPrices('student'),
    features: [
      'Enregistrement et transcription illimités',
      'Crédit IA pour environ 20 cours par mois',
      'Fusion de plusieurs séances en un cours',
      'Tout ce qu’il y a dans Découverte'
    ],
    cta: 'Choisir Étudiant',
    highlighted: true
  },
  {
    id: 'pro',
    name: 'Illimité',
    pitch: 'Pour les gros volumes, prépa ou partiels.',
    ...paidPrices('pro'),
    features: [
      'Enregistrement et transcription illimités',
      'IA en usage intensif* (environ 50 cours par mois)',
      'Fusion de plusieurs séances en un cours',
      'Tout ce qu’il y a dans Étudiant'
    ],
    cta: 'Choisir Illimité',
    fairUse: true
  }
]

export const FAIR_USE_NOTE =
  '* Usage raisonnable : l’offre Illimité couvre un usage intensif et normal d’un étudiant. Un plafond mensuel existe pour éviter les abus ; si tu l’atteins, la transcription continue de fonctionner et le crédit IA revient au début du mois suivant.'
