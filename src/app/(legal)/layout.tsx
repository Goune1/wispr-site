import type { ReactNode } from 'react'

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-fg-2 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul]:text-fg-2">
      <p className="!mt-0 mb-8 rounded-xl border border-rec/40 bg-rec-soft px-4 py-3 text-sm !text-fg">
        Page provisoire : ce contenu est un modèle à faire relire avant la mise en ligne. Les passages entre crochets sont à compléter.
      </p>
      {children}
    </article>
  )
}
