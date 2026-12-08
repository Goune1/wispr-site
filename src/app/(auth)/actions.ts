'use server'

import { redirect } from 'next/navigation'
import { authConfigured, supabaseSession } from '@/lib/auth'
import { parseOffer } from '@/lib/plans'
import { supabaseAdmin } from '@/lib/supabase'

export type AuthState = { error?: string; email?: string }

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const MIN_PASSWORD = 8

function readForm(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  return { email, password }
}

// Après connexion : Mon compte, avec l'offre choisie sur la page Tarifs s'il y en a une (validée, pas d'URL libre).
function accountUrl(formData: FormData): string {
  const offre = formData.get('offre')
  return parseOffer(offre) ? `/compte?offre=${offre}#offres` : '/compte'
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readForm(formData)
  if (!EMAIL.test(email) || email.length > 254) return { error: 'Cette adresse e-mail ne semble pas valide.', email }
  if (password.length < MIN_PASSWORD) return { error: `Le mot de passe doit faire au moins ${MIN_PASSWORD} caractères.`, email }
  if (password.length > 72) return { error: 'Le mot de passe est trop long (72 caractères maximum).', email }

  const admin = supabaseAdmin()
  if (!admin || !authConfigured()) return { error: 'La création de compte n’est pas encore ouverte.', email }

  // Création côté serveur avec l'adresse déjà confirmée : aucun e-mail de vérification n'est envoyé,
  // quel que soit le réglage « Confirm email » du projet Supabase.
  const { error: createError } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
  if (createError) {
    if (createError.code === 'email_exists' || createError.code === 'user_already_exists') {
      return { error: 'Un compte existe déjà avec cette adresse. Connecte-toi plutôt.', email }
    }
    if (createError.code === 'weak_password') return { error: 'Ce mot de passe est trop faible. Choisis-en un plus long ou plus varié.', email }
    console.error('[auth] signUp', createError.code, createError.message)
    return { error: 'Impossible de créer le compte pour le moment.', email }
  }

  const supabase = await supabaseSession()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    console.error('[auth] signIn après signUp', error.code, error.message)
    redirect('/connexion')
  }
  redirect(accountUrl(formData))
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = readForm(formData)
  if (!email || !password) return { error: 'Renseigne ton adresse e-mail et ton mot de passe.', email }
  if (!authConfigured()) return { error: 'La connexion n’est pas encore ouverte.', email }

  const supabase = await supabaseSession()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    if (error.code === 'invalid_credentials') return { error: 'Adresse e-mail ou mot de passe incorrect.', email }
    console.error('[auth] signIn', error.code, error.message)
    return { error: 'Connexion impossible pour le moment.', email }
  }
  redirect(accountUrl(formData))
}

export async function signOut(): Promise<void> {
  if (authConfigured()) {
    const supabase = await supabaseSession()
    await supabase.auth.signOut()
  }
  redirect('/')
}
