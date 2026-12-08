// Maquette stylisée de l'interface réelle (barre latérale, carte d'enregistrement, onglets du cours),
// avec les couleurs sombres de l'app. TODO: remplacer par une vraie capture une fois l'app prête à être montrée.

const SUBJECTS = [
  { name: 'Droit constitutionnel', count: 6, active: true },
  { name: 'Histoire du droit', count: 4 },
  { name: 'Introduction à l’économie', count: 5 },
  { name: 'Méthodologie', count: 2 }
]

export function AppMockup() {
  return (
    <figure className="relative">
      <div
        className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f0f0f] text-[#ececec] shadow-2xl shadow-black/25 ring-1 ring-black/5"
        role="img"
        aria-label="Aperçu de FAC Transcript : un cours de droit constitutionnel en cours d’enregistrement, et sa fiche de révision."
      >
        {/* Barre de titre */}
        <div className="flex h-9 items-center gap-2 border-b border-white/[.07] bg-[#151515] px-3.5">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[210px_minmax(0,1fr)]">
          {/* Barre latérale */}
          <aside className="hidden flex-col gap-1 border-r border-white/[.075] bg-[#151515] p-2.5 text-[12.5px] sm:flex">
            <div className="flex items-center gap-2 px-1.5 pb-2.5 pt-1 font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" width={18} height={18} className="rounded" />
              FAC Transcript
            </div>
            <div className="mb-1.5 overflow-hidden rounded-lg border border-[#e5484d]/35 bg-[#e5484d]/[.07]">
              <div className="flex items-center gap-2.5 px-2.5 pb-2 pt-2.5">
                <span className="rec-dot size-2 flex-none rounded-full bg-[#e5484d]" />
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-[12px] font-semibold">Ch. 3 : la Ve République</strong>
                  <small className="block truncate text-[11px] text-[#a3a3a3]">Droit constitutionnel</small>
                </span>
                <span className="text-[12px] font-medium tabular-nums">1:42:18</span>
              </div>
              <div className="grid grid-cols-2 border-t border-[#e5484d]/20 text-[11px] font-medium text-[#a3a3a3]">
                <span className="py-1.5 text-center">Pause</span>
                <span className="py-1.5 text-center text-[#f19b98]">Terminer</span>
              </div>
            </div>
            <span className="rounded-md px-2 py-1.5 text-[#a3a3a3]">Accueil</span>
            <span className="flex items-center justify-between rounded-md px-2 py-1.5 text-[#a3a3a3]">
              Rechercher <kbd className="rounded border border-white/10 px-1 text-[10px] text-[#6b6b6b]">⌘ K</kbd>
            </span>
            <span className="mt-2.5 px-2 text-[10.5px] font-medium uppercase tracking-wider text-[#6b6b6b]">Matières</span>
            {SUBJECTS.map((s) => (
              <span key={s.name} className={`flex items-center justify-between rounded-md px-2 py-1.5 ${s.active ? 'bg-white/[.09] font-medium text-[#ececec]' : 'text-[#a3a3a3]'}`}>
                <span className="truncate">{s.name}</span>
                <em className="not-italic text-[11px] text-[#6b6b6b]">{s.count}</em>
              </span>
            ))}
          </aside>

          {/* Page du cours */}
          <div className="min-w-0">
            <div className="border-b border-white/[.075] px-5 pt-4 sm:px-6">
              <p className="text-[11px] text-[#6b6b6b]">Droit constitutionnel · mardi 14 h · 2 h 51</p>
              <h3 className="mt-1 text-[17px] font-semibold tracking-tight">Ch. 2 : le contrôle de constitutionnalité</h3>
              <div className="mt-2 flex gap-1 text-[12.5px] font-medium">
                <span className="relative px-2 py-2.5 text-[#ececec] after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded after:bg-[#ececec]">Fiche</span>
                <span className="px-2 py-2.5 text-[#6b6b6b]">Cours complet</span>
                <span className="px-2 py-2.5 text-[#6b6b6b]">Mes notes</span>
              </div>
            </div>
            <div className="space-y-3.5 px-5 py-5 text-[12.5px] leading-relaxed sm:px-6">
              <div>
                <p className="font-semibold">À retenir</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#c9c9c9]">
                  <li>Le Conseil constitutionnel vérifie qu’une loi respecte la Constitution.</li>
                  <li>Contrôle <strong className="text-[#ececec]">a priori</strong> : avant la promulgation.</li>
                  <li>Contrôle <strong className="text-[#ececec]">a posteriori</strong> : la QPC, depuis 2010.</li>
                </ul>
              </div>
              <div>
                <p className="font-semibold">Définitions</p>
                <div className="mt-1.5 rounded-lg border border-white/[.075] bg-[#181818] p-3 text-[#c9c9c9]">
                  <strong className="text-[#ececec]">Bloc de constitutionnalité</strong> : l’ensemble des textes de valeur constitutionnelle qui servent de référence au contrôle.
                </div>
              </div>
              <div className="hidden sm:block">
                <p className="font-semibold">Questions d’auto-évaluation</p>
                <p className="mt-1.5 text-[#a3a3a3]">Qui peut saisir le Conseil constitutionnel, et à quel moment ?</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-fg-3">Aperçu de l’interface. Exemple de contenu.</figcaption>
    </figure>
  )
}
