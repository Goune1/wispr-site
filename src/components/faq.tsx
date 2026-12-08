import type { ReactNode } from 'react'
import { PlusIcon } from './icons'

export const FAQ_ITEMS: { q: string; a: ReactNode; text: string }[] = [
  {
    q: 'Sur quels ordinateurs ça marche ?',
    text: 'Sur les Mac avec puce Apple (M1, M2, M3, M4 et suivants) et sur les PC Windows 64 bits. Les Mac Intel ne sont pas pris en charge. Sur PC, une carte graphique NVIDIA accélère la transcription, mais elle n’est pas obligatoire.',
    a: <>Sur les <strong>Mac avec puce Apple</strong> (M1, M2, M3, M4 et suivants) et sur les <strong>PC Windows 64 bits</strong>. Les Mac Intel ne sont pas pris en charge. Sur PC, une carte graphique NVIDIA accélère la transcription, mais elle n’est pas obligatoire.</>
  },
  {
    q: 'Est-ce que ça marche hors ligne ?',
    text: 'Oui pour l’essentiel. Au premier lancement, l’app télécharge une fois le moteur de transcription (Whisper, quelques centaines de Mo). Ensuite, enregistrer et transcrire fonctionnent sans internet. La rédaction du cours, la fiche et la fusion ont besoin d’une connexion : tu peux les lancer plus tard, une fois connecté.',
    a: <>Oui pour l’essentiel. Au premier lancement, l’app télécharge une fois le moteur de transcription (Whisper, quelques centaines de Mo). Ensuite, <strong>enregistrer et transcrire fonctionnent sans internet</strong>. La rédaction du cours, la fiche et la fusion ont besoin d’une connexion : tu peux les lancer plus tard, une fois connecté.</>
  },
  {
    q: 'Que deviennent mes données ?',
    text: 'L’audio ne quitte jamais ton ordinateur : il est transcrit en local et conservé dans le dossier de ton choix. Pour rédiger le cours et la fiche, seul le texte (transcription et notes) est envoyé à notre serveur, qui le fait traiter par Claude (Anthropic) puis renvoie le résultat. Tes cours sont stockés sur ton ordinateur, pas chez nous. Le détail est dans la politique de confidentialité.',
    a: <>L’audio <strong>ne quitte jamais ton ordinateur</strong> : il est transcrit en local et conservé dans le dossier de ton choix. Pour rédiger le cours et la fiche, seul le texte (transcription et notes) est envoyé à notre serveur, qui le fait traiter par Claude (Anthropic) puis renvoie le résultat. Tes cours sont stockés sur ton ordinateur, pas chez nous. Le détail est dans la <a className="underline" href="/confidentialite">politique de confidentialité</a>.</>
  },
  {
    q: 'Comment fonctionne le crédit IA ?',
    text: 'Chaque offre donne un crédit IA mensuel, consommé quand l’IA rédige un cours, crée une fiche ou fusionne des séances. Un long cours consomme plus qu’un court. L’app t’affiche le pourcentage utilisé et la date de renouvellement, au début de chaque mois. La transcription ne consomme rien : elle est illimitée dans toutes les offres.',
    a: <>Chaque offre donne un crédit IA mensuel, consommé quand l’IA rédige un cours, crée une fiche ou fusionne des séances. Un long cours consomme plus qu’un court. L’app t’affiche le pourcentage utilisé et la date de renouvellement, au début de chaque mois. <strong>La transcription ne consomme rien</strong> : elle est illimitée dans toutes les offres.</>
  },
  {
    // TODO: confirmer ces conditions de résiliation dans les CGV et la config Stripe.
    q: 'Je peux résilier quand je veux ?',
    text: 'Oui, sans engagement. Tu gardes ton offre jusqu’à la fin de la période payée, puis tu repasses sur Découverte. Tes cours restent sur ton ordinateur et tu continues à enregistrer et transcrire gratuitement.',
    a: <>Oui, sans engagement. Tu gardes ton offre jusqu’à la fin de la période payée, puis tu repasses sur Découverte. Tes cours restent sur ton ordinateur et tu continues à enregistrer et transcrire gratuitement.</>
  },
  {
    q: 'Est-ce que j’ai le droit d’enregistrer en amphi ?',
    text: 'Ça dépend de ton établissement et de ton enseignant. Un cours est une œuvre de son auteur : demande l’accord du professeur avant d’enregistrer, et garde les enregistrements pour ton usage personnel, sans les diffuser. Beaucoup acceptent volontiers quand on leur explique que c’est pour réviser.',
    a: <>Ça dépend de ton établissement et de ton enseignant. Un cours est une œuvre de son auteur : <strong>demande l’accord du professeur</strong> avant d’enregistrer, et garde les enregistrements pour ton usage personnel, sans les diffuser. Beaucoup acceptent volontiers quand on leur explique que c’est pour réviser.</>
  }
]

export function Faq() {
  return (
    <div className="mx-auto max-w-3xl divide-y divide-line rounded-2xl border border-line bg-surface">
      {FAQ_ITEMS.map((item) => (
        <details key={item.q} className="group px-5 sm:px-6">
          <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-medium">
            {item.q}
            <PlusIcon size={18} className="faq-chevron flex-none text-fg-3 transition-transform" />
          </summary>
          <p className="-mt-1 pb-5 leading-relaxed text-fg-2">{item.a}</p>
        </details>
      ))}
    </div>
  )
}
