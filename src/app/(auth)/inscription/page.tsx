import type { Metadata } from 'next'
import { AuthForm } from '../auth-form'

export const metadata: Metadata = { title: 'Créer un compte', robots: { index: false } }

export default function SignupPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Créer un compte</h1>
      <p className="mt-2 text-sm text-fg-2">Gratuit, sans carte bancaire. Ton compte est actif tout de suite.</p>
      <AuthForm mode="signup" />
    </>
  )
}
