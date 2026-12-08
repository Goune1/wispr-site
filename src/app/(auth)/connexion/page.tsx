import type { Metadata } from 'next'
import { AuthForm } from '../auth-form'

export const metadata: Metadata = { title: 'Connexion', robots: { index: false } }

export default function LoginPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Connexion</h1>
      <p className="mt-2 text-sm text-fg-2">Content de te revoir.</p>
      <AuthForm mode="signin" />
    </>
  )
}
