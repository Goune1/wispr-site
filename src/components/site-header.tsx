import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { getCurrentUser } from '@/lib/auth'
import { SITE_NAME } from '@/lib/site'

const NAV = [
  { href: '/#fonctionnalites', label: 'Fonctionnalités' },
  { href: '/#confidentialite', label: 'Confidentialité' },
  { href: '/#tarifs', label: 'Tarifs' },
  { href: '/#faq', label: 'FAQ' }
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <Image src="/logo.png" alt="" width={26} height={26} className="rounded-md" priority />
          {SITE_NAME}
        </Link>
        <nav aria-label="Navigation principale" className="hidden items-center gap-7 text-sm text-fg-2 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-fg">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          {/* Lit la session : rendu à la requête, le reste de l'en-tête reste statique. */}
          <Suspense fallback={<AccountLinkView href="/connexion" label="Connexion" />}>
            <AccountLink />
          </Suspense>
          <Link href="/#telecharger" className="inline-flex h-9 items-center rounded-lg bg-fg px-3.5 text-sm font-semibold text-bg transition hover:opacity-90">
            Télécharger
          </Link>
        </div>
      </div>
    </header>
  )
}

async function AccountLink() {
  const user = await getCurrentUser()
  return user ? <AccountLinkView href="/compte" label="Mon compte" /> : <AccountLinkView href="/connexion" label="Connexion" />
}

function AccountLinkView({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="text-sm text-fg-2 transition hover:text-fg">
      {label}
    </Link>
  )
}
