import type { Metadata } from 'next'
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = { title: 'Politique de confidentialité', alternates: { canonical: '/confidentialite' } }

// TODO: politique de confidentialité définitive (base légale, durées, sous-traitants, transferts hors UE).
export default function Confidentialite() {
  return (
    <>
      <h1>Politique de confidentialité</h1>
      <h2>Ce qui reste sur ton ordinateur</h2>
      <ul>
        <li>Les enregistrements audio : ils sont transcrits sur ton ordinateur et ne nous sont jamais envoyés.</li>
        <li>Tes cours, transcriptions, fiches et notes personnelles : ils sont stockés localement par l’application.</li>
      </ul>
      <h2>Ce que nous traitons</h2>
      <ul>
        <li>Ton compte : adresse e-mail, mot de passe (stocké uniquement sous forme hachée) et offre souscrite.</li>
        <li>Ta consommation de crédit IA : nombre et coût des traitements, pour appliquer le quota mensuel.</li>
        <li>Le texte que tu envoies au traitement IA (transcription, notes) : il est transmis à Anthropic (modèle Claude) pour produire le résultat, puis renvoyé à l’application. Nous ne conservons pas ce texte sur notre serveur. [Durée de conservation chez Anthropic à préciser.]</li>
        <li>Si tu t’inscris à la liste d’information : ton adresse e-mail, stockée chez Supabase.</li>
      </ul>
      <h2>Tes droits</h2>
      <p>Tu peux accéder à tes données, les rectifier ou les supprimer en écrivant à {CONTACT_EMAIL}. Tu peux aussi saisir la CNIL.</p>
      <h2>Contact</h2>
      <p>Responsable du traitement : [Nom], éditeur de {SITE_NAME}.</p>
    </>
  )
}
