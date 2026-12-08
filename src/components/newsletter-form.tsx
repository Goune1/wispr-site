'use client'

import { useState, type FormEvent } from 'react'

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done' } | { kind: 'error'; message: string }

export function NewsletterForm() {
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setState({ kind: 'sending' })
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.get('email'), website: data.get('website') })
      })
      const body = (await response.json().catch(() => ({}))) as { error?: string }
      setState(response.ok ? { kind: 'done' } : { kind: 'error', message: body.error ?? 'Une erreur est survenue.' })
    } catch {
      setState({ kind: 'error', message: 'Connexion impossible. Réessaie dans un instant.' })
    }
  }

  if (state.kind === 'done') {
    return <p className="text-sm text-fg-2" role="status">C’est noté. On t’écrira seulement pour les vraies nouveautés.</p>
  }

  return (
    <form onSubmit={submit} className="text-left">
      <label htmlFor="newsletter-email" className="block text-center text-sm font-medium">Pas encore le bon moment ? Reçois les nouveautés.</label>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="ton.adresse@mail.fr"
          className="h-11 flex-1 rounded-xl border border-line-strong bg-surface px-3.5 text-sm outline-none placeholder:text-fg-3 focus:border-accent"
        />
        {/* Champ piège pour les robots, invisible pour les humains. */}
        <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button type="submit" disabled={state.kind === 'sending'} className="h-11 rounded-xl border border-line-strong bg-surface px-4 text-sm font-semibold transition hover:bg-surface-2 disabled:opacity-60">
          {state.kind === 'sending' ? 'Envoi…' : 'M’inscrire'}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-fg-3" role={state.kind === 'error' ? 'alert' : undefined}>
        {state.kind === 'error' ? state.message : 'Pas de spam. Désinscription en un clic. Voir la politique de confidentialité.'}
      </p>
    </form>
  )
}
