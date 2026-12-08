# Site vitrine FAC Transcript

Next.js (App Router) + TypeScript + Tailwind v4, police Geist. Supabase sert uniquement à la liste « Reçois les nouveautés ».
Les comptes utilisateurs restent gérés par le serveur de l’app (`wispr_win-macos/saas/server`) et sont créés depuis l’app.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # facultatif : sans Supabase, le site marche et le formulaire répond « pas encore ouvert »
npm run dev
```

## Supabase

1. Créer un projet, puis appliquer `supabase/migrations/20261124000000_newsletter_signups.sql` (SQL editor ou `supabase db push`).
2. Renseigner `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` dans `.env.local` et dans les variables Vercel.
   La clé service_role n'est lue que par la route serveur `/api/newsletter` ; la table a RLS activé sans politique publique.

## Où modifier quoi

- Prix (centimes TTC) : `src/lib/plans.json`, puis `npm run stripe:setup` pour les reporter dans Stripe
- Offres, liens de téléchargement, domaine, contact : `src/lib/site.ts`
- Textes de la page : `src/components/sections.tsx`, `faq.tsx`, `pricing.tsx`
- Maquette de l'app (à remplacer par une capture) : `src/components/app-mockup.tsx`
- Pages légales : `src/app/(legal)/`

Liste des points à compléter : `grep -rn TODO src supabase`.

## Paiements (Stripe)

Abonnements Étudiant et Illimité, mensuels ou annuels, via Stripe Checkout et le portail client Stripe.

1. Remplir `STRIPE_SECRET_KEY` (clé de test `sk_test_…`) dans `.env.local`.
2. `npm run stripe:setup` : crée les produits `fac_student` / `fac_pro`, les 4 prix (lookup keys `fac_<offre>_<monthly|yearly>`) et le portail client. Relançable sans risque ; un prix modifié dans `plans.json` crée un nouveau prix Stripe (les abonnés existants gardent l'ancien).
3. Webhook : endpoint `https://<domaine>/api/stripe/webhook` avec les événements listés à la fin du script, secret dans `STRIPE_WEBHOOK_SECRET`. En local : `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
4. Mêmes variables sur Vercel. Refaire 1 à 3 avec la clé live le jour de l'ouverture.

Fonctionnement : le webhook relit l'abonnement chez Stripe et recopie son état dans `profiles` (`plan`, `stripe_*`, `subscription_status`, `current_period_end`…). Le serveur de l'app lit `profiles.plan` pour le quota : rien à changer côté app. Statuts `active`, `trialing`, `past_due` = formule payante, sinon retour à `free`.

Tests du webhook : `npm run test:webhooks` (serveur lancé avec `npm run dev`). Crée des comptes et abonnements de test jetables dans la sandbox et Supabase, vérifie 37 cas (signature, souscription, changement de formule, résiliation, rejeu, événements dans le désordre…), puis nettoie tout. Refuse une clé live.

Routes : `POST /api/stripe/checkout` (champ `offre=student-monthly`…), `POST /api/stripe/portal`, `POST /api/stripe/webhook`. Un visiteur non connecté passe par l'inscription, puis retrouve l'offre choisie sur Mon compte.
