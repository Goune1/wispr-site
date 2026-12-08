'use client'

import Link from 'next/link'
import { useActionState, useSyncExternalStore } from 'react'
import { signIn, signUp, type AuthState } from './actions'

const INPUT = 'h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-sm outline-none placeholder:text-fg-3 focus:border-accent'

const noSubscribe = () => () => {}
const readOffer = (): string => new URLSearchParams(window.location.search).get('offre') ?? ''

export function AuthForm({ mode }: { mode: 'signin' | 'signup' }) {
  const signup = mode === 'signup'
  const [state, action, pending] = useActionState<AuthState, FormData>(signup ? signUp : signIn, {})
  // Offre choisie sur la page Tarifs (?offre=student-monthly) : lue après le chargement pour garder
  // la page statique, puis transmise à l'action qui renvoie vers le paiement.
  const offer = useSyncExternalStore(noSubscribe, readOffer, () => '')
  const otherPage = `${signup ? '/connexion' : '/inscription'}${offer ? `?offre=${encodeURIComponent(offer)}` : ''}`

  return (
    <form action={action} className="mt-8 space-y-4">
      {offer && <input type="hidden" name="offre" value={offer} />}
      <div>
        <label htmlFor="email" className="block text-sm font-medium">Adresse e-mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" defaultValue={state.email} placeholder="ton.adresse@mail.fr" className={`mt-1.5 ${INPUT}`} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium">Mot de passe</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={signup ? 8 : undefined}
          maxLength={72}
          autoComplete={signup ? 'new-password' : 'current-password'}
          className={`mt-1.5 ${INPUT}`}
        />
        {signup && <p className="mt-1.5 text-xs text-fg-3">8 caractères minimum.</p>}
      </div>

      {state.error && (
        <p role="alert" className="rounded-xl border border-rec/40 bg-rec-soft px-3.5 py-2.5 text-sm">{state.error}</p>
      )}

      <button type="submit" disabled={pending} className="h-11 w-full rounded-xl bg-fg text-sm font-semibold text-bg transition hover:opacity-90 disabled:opacity-60">
        {pending ? 'Un instant…' : signup ? 'Créer mon compte' : 'Me connecter'}
      </button>

      <p className="text-center text-sm text-fg-2">
        {signup ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
        <Link href={otherPage} className="font-medium text-fg underline underline-offset-4">
          {signup ? 'Se connecter' : 'Créer un compte'}
        </Link>
      </p>
    </form>
  )
}
