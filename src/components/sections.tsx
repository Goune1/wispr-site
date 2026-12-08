import type { ReactNode } from 'react'
import { AppMockup } from './app-mockup'
import { DownloadButtons } from './download-buttons'
import {
  CardIcon, CheckIcon, ClockIcon, CloudOffIcon, ExportIcon, LaptopIcon, LockIcon, MergeIcon, MicIcon,
  NotesIcon, PenIcon, SearchIcon, ShieldIcon, SparkIcon
} from './icons'

export function SectionHeading({ eyebrow, title, children, center = false }: {
  eyebrow: string; title: ReactNode; children?: ReactNode; center?: boolean
}) {
  return (
    <div className={center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="text-sm font-semibold text-accent">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg text-fg-2 text-pretty">{children}</p>}
    </div>
  )
}

/* 1. Hero */
export function Hero() {
  return (
    <section id="telecharger" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[480px] max-w-4xl rounded-full bg-accent-soft blur-3xl" />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-10 lg:pb-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-fg-2">
            <span className="rec-dot size-2 rounded-full bg-rec" />
            Pour les cours magistraux, même de 3 heures
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
            Écoute ton cours.<br />
            <span className="text-fg-2">On s’occupe des notes.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-fg-2 text-pretty">
            Tu enregistres l’amphi. Tu récupères un cours rédigé, propre et fidèle, et une fiche de révision prête à apprendre.
          </p>
          <div className="mt-8"><DownloadButtons /></div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-fg-2">
            <li className="flex items-center gap-1.5"><CheckIcon size={16} className="text-ok" />Gratuit pour commencer</li>
            <li className="flex items-center gap-1.5"><CheckIcon size={16} className="text-ok" />Transcription illimitée</li>
            <li className="flex items-center gap-1.5"><CheckIcon size={16} className="text-ok" />L’audio reste sur ton ordi</li>
          </ul>
          <p className="mt-3 text-xs text-fg-3">Mac avec puce Apple (M1 et suivants) · Windows 64 bits</p>
        </div>
        <AppMockup />
      </div>
    </section>
  )
}

/* 2. Le problème */
const PROBLEMS = [
  { icon: ClockIcon, title: '3 heures d’amphi', text: 'Au bout d’une heure, tu décroches. Le prof continue, et une partie du cours file sans toi.' },
  { icon: PenIcon, title: 'Des notes à trous', text: 'Tu écris au lieu d’écouter, tu rates la moitié des explications et tu ne te relis plus.' },
  { icon: NotesIcon, title: 'Des révisions la veille', text: 'Au moment de réviser, tu dois tout remettre au propre à partir de notes incomplètes.' }
]

export function Problem() {
  return (
    <section className="border-y border-line bg-bg-soft">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading eyebrow="Le problème" title="Prendre des notes et comprendre en même temps, c’est dur.">
          Les cours magistraux sont longs, denses, et le support du prof ne suffit jamais. Résultat : tu révises à partir de ce que tu as eu le temps d’écrire.
        </SectionHeading>
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {PROBLEMS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-line bg-surface p-6">
              <Icon className="text-fg-3" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-fg-2">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* 3. Comment ça marche */
const STEPS = [
  { n: '1', title: 'Enregistre', text: 'Lance l’enregistrement au début du cours et écoute. Tu peux mettre en pause à la pause café, ou importer un audio que tu as déjà.' },
  { n: '2', title: 'Transcris', text: 'À la fin du cours, ton ordinateur transcrit tout, mot pour mot. Sans envoyer ton audio nulle part.' },
  { n: '3', title: 'Révise', text: 'L’IA transforme la transcription en cours rédigé et en fiche de révision, avec des questions pour t’entraîner.' }
]

export function HowItWorks() {
  return (
    <section id="comment" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading eyebrow="Comment ça marche" title="Trois étapes, et tu n’as qu’à faire la première." center />
      <ol className="mt-12 grid gap-4 md:grid-cols-3">
        {STEPS.map((step) => (
          <li key={step.n} className="relative rounded-2xl border border-line bg-surface p-6">
            <span className="flex size-9 items-center justify-center rounded-full bg-fg text-sm font-semibold text-bg">{step.n}</span>
            <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 text-fg-2">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* 4. Fonctionnalités */
const FEATURES = [
  { icon: MicIcon, title: 'Des cours de plusieurs heures', text: 'Enregistre l’amphi entier, avec pause et reprise. Le temps de pause n’est pas compté. Tu peux aussi importer un fichier audio.' },
  { icon: LockIcon, title: 'Transcription privée', text: 'Elle se fait sur ton ordinateur, accélérée par sa puce graphique quand c’est possible. Ton audio ne quitte jamais ta machine et il est toujours conservé.' },
  { icon: SparkIcon, title: 'Un cours rédigé', text: 'La transcription brute devient un cours propre et fidèle, sans « euh » ni répétitions. Si un passage est douteux, il est marqué « À vérifier » au lieu d’être inventé.' },
  { icon: CardIcon, title: 'Une fiche de révision', text: 'Générée automatiquement, adaptée à la matière, avec définitions, points à retenir et questions d’auto-évaluation.' },
  { icon: MergeIcon, title: 'Fusion de séances', text: 'Un chapitre étalé sur plusieurs cours devient un seul document. Les redites disparaissent, les compléments sont intégrés, les contradictions signalées.' },
  { icon: PenIcon, title: 'Tes notes perso', text: 'Un éditeur riche pour noter ce que le prof écrit au tableau, avec des images en glisser-déposer ou copier-coller. La fiche en tient compte.' },
  { icon: SearchIcon, title: 'Tout est rangé', text: 'Une matière par cours, un filtre par matière et une recherche qui retrouve tout, même sans accents ni dans le bon ordre.' },
  { icon: ExportIcon, title: 'Export en un clic', text: 'Copie le cours, exporte-le en Markdown ou envoie-le directement dans Notion.' },
  { icon: ShieldIcon, title: 'Rien ne se perd', text: 'Si l’ordinateur plante, l’audio reste intact et chaque étape peut être relancée. L’app te prévient quand une mise à jour est disponible.' }
]

export function Features() {
  return (
    <section id="fonctionnalites" className="border-y border-line bg-bg-soft">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading eyebrow="Fonctionnalités" title="Tout ce qu’il faut entre l’amphi et le partiel.">
          Pensé pour les cours longs et les révisions, pas pour les réunions.
        </SectionHeading>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="bg-surface p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><Icon /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-2">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* 5. Confidentialité */
const PRIVACY = [
  { icon: LaptopIcon, title: 'Transcrit sur ton ordinateur', text: 'La reconnaissance vocale tourne sur ta machine. Aucun fichier audio n’est envoyé sur internet.' },
  { icon: CloudOffIcon, title: 'Fonctionne sans réseau', text: 'Une fois l’app installée, enregistrer et transcrire marchent hors ligne, même dans un amphi sans wifi.' },
  { icon: ShieldIcon, title: 'Seul le texte voyage', text: 'Pour rédiger le cours et la fiche, seul le texte (la transcription et tes notes) est envoyé à notre serveur. Jamais le son.' }
]

export function Privacy() {
  return (
    <section id="confidentialite" className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading eyebrow="Confidentialité" title="Ton audio reste sur ton ordinateur.">
          La voix de ton prof et tes cours ne partent pas sur un serveur. La transcription se fait en local, et l’audio est gardé chez toi, dans un dossier que tu choisis.
        </SectionHeading>
        <ul className="grid gap-4">
          {PRIVACY.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
              <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-surface-2 text-fg"><Icon /></span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-fg-2">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* 8. Appel à l'action final */
export function FinalCta({ newsletter }: { newsletter: ReactNode }) {
  return (
    <section className="px-5 pb-20">
      <div className="mx-auto max-w-4xl rounded-3xl border border-line bg-bg-soft px-6 py-14 text-center sm:px-12">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Ton prochain cours, tu l’écoutes vraiment.</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-fg-2">
          Télécharge l’app, crée ton compte gratuit directement dedans et enregistre ton prochain amphi.
        </p>
        <div className="mt-8"><DownloadButtons align="center" /></div>
        <div className="mx-auto mt-10 max-w-md border-t border-line pt-8">{newsletter}</div>
      </div>
    </section>
  )
}
