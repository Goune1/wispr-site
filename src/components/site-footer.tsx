import Image from 'next/image'
import Link from 'next/link'
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-bg-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <div className="flex items-center gap-2.5 font-semibold">
            <Image src="/logo.png" alt="" width={22} height={22} className="rounded-md" />
            {SITE_NAME}
          </div>
          <p className="mt-3 text-sm text-fg-2">Enregistre ton cours, récupère tes notes. Pour Mac (Apple Silicon) et Windows.</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <span className="font-medium">Produit</span>
            <Link href="/#fonctionnalites" className="text-fg-2 hover:text-fg">Fonctionnalités</Link>
            <Link href="/#tarifs" className="text-fg-2 hover:text-fg">Tarifs</Link>
            <Link href="/#faq" className="text-fg-2 hover:text-fg">FAQ</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium">Légal</span>
            <Link href="/mentions-legales" className="text-fg-2 hover:text-fg">Mentions légales</Link>
            <Link href="/cgv" className="text-fg-2 hover:text-fg">CGV</Link>
            <Link href="/confidentialite" className="text-fg-2 hover:text-fg">Confidentialité</Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium">Contact</span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-fg-2 hover:text-fg">{CONTACT_EMAIL}</a>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-fg-3">© 2026 {SITE_NAME}</p>
      </div>
    </footer>
  )
}
