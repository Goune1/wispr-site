import type { Metadata } from 'next'
import { formatEuros, PLAN_PRICES } from '@/lib/plans'
import { FAIR_USE_NOTE, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = { title: 'Conditions générales de vente', alternates: { canonical: '/cgv' } }

// TODO: CGV définitives, à faire relire (droit de rétractation, médiation de la consommation, etc.).
export default function Cgv() {
  return (
    <>
      <h1>Conditions générales de vente</h1>
      <h2>1. Objet</h2>
      <p>Les présentes conditions encadrent la souscription aux offres payantes de {SITE_NAME} : Étudiant et Illimité. L’offre Découverte est gratuite.</p>
      <h2>2. Offres et crédit IA</h2>
      <p>Chaque offre donne accès à un crédit mensuel de traitement par intelligence artificielle (rédaction du cours, fiche de révision, fusion). L’enregistrement et la transcription sont réalisés sur l’ordinateur de l’utilisateur et ne sont pas limités.</p>
      <p>{FAIR_USE_NOTE}</p>
      <h2>3. Prix et paiement</h2>
      <p>
        Les prix sont indiqués en euros TTC : Étudiant {formatEuros(PLAN_PRICES.student.monthly)} par mois ou {formatEuros(PLAN_PRICES.student.yearly)} par an ;
        Illimité {formatEuros(PLAN_PRICES.pro.monthly)} par mois ou {formatEuros(PLAN_PRICES.pro.yearly)} par an. Le paiement se fait par carte bancaire via Stripe,
        à la souscription puis à chaque échéance. Une facture est disponible dans l’espace Mon compte.
      </p>
      <h2>4. Durée et résiliation</h2>
      <p>L’abonnement est sans engagement et se renouvelle automatiquement à chaque échéance (mois ou année). Il peut être résilié à tout moment depuis Mon compte ; il reste actif jusqu’à la fin de la période payée, puis le compte repasse à l’offre Découverte. Un changement de formule en cours de période est calculé au prorata.</p>
      <h2>5. Droit de rétractation</h2>
      <p>Le crédit IA est disponible dès le paiement. En s’abonnant, l’utilisateur demande expressément l’exécution immédiate du service et reconnaît perdre son droit de rétractation de 14 jours (article L221-28 du Code de la consommation). [À faire valider.]</p>
      <h2>6. Responsabilité</h2>
      <p>Les textes produits par l’IA peuvent contenir des erreurs. Ils sont un outil de révision et ne remplacent pas le cours de l’enseignant. [À compléter.]</p>
      <h2>7. Droit applicable et litiges</h2>
      <p>Les présentes conditions sont soumises au droit français. [Médiateur de la consommation à préciser.]</p>
    </>
  )
}
