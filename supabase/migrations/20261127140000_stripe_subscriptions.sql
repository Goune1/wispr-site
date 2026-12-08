-- Abonnements Stripe : appliquée sur le projet Supabase « wispr » (qypkvvjsrabzzubantvs).
-- Les tables plans / profiles / usage_* viennent de wispr-saas/supabase/migrations.
--
-- Seul le webhook Stripe du site (/api/stripe/webhook, clé service_role) écrit ces colonnes.
-- profiles n'a aucune politique UPDATE : un utilisateur ne peut pas changer sa formule lui-même.

alter table public.profiles
  add column stripe_customer_id text unique,
  add column stripe_subscription_id text,
  -- Statut Stripe brut (active, trialing, past_due, canceled, unpaid, incomplete…), null si jamais abonné.
  add column subscription_status text,
  add column billing_period text check (billing_period in ('monthly', 'yearly')),
  add column current_period_end timestamptz,
  add column cancel_at_period_end boolean not null default false;

create index profiles_stripe_subscription_idx on public.profiles(stripe_subscription_id);

-- Crédit gratuit ramené de 0,50 $ à 0,30 $ (~2 cours de 1h30) : assez pour essayer,
-- et une perte limitée tant que les comptes peuvent être créés sans confirmer l'e-mail.
update public.plans set monthly_budget_micros = 300000 where id = 'free';
