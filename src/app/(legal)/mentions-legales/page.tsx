import type { Metadata } from 'next'
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site'

export const metadata: Metadata = { title: 'Mentions légales', alternates: { canonical: '/mentions-legales' } }

// TODO: mentions légales définitives (statut juridique, SIREN, adresse, directeur de publication).
export default function MentionsLegales() {
  return (
    <>
      <h1>Mentions légales</h1>
      <h2>Éditeur du site</h2>
      <p>{SITE_NAME} est édité par [Nom ou raison sociale], [statut juridique], immatriculé sous le numéro [SIREN], dont le siège est situé [adresse].</p>
      <p>Directeur de la publication : [Nom]. Contact : {CONTACT_EMAIL}.</p>
      <h2>Hébergement</h2>
      <p>Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
      <p>Les inscriptions à la liste d’information sont stockées chez Supabase, [région du projet à préciser].</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les contenus du site (textes, visuels, logo) sont la propriété de [Nom], sauf mention contraire. Toute reproduction sans autorisation est interdite.</p>
    </>
  )
}
