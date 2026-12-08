-- Inscriptions à la liste « Reçois les nouveautés » du site vitrine.
-- Les comptes de l'app restent gérés par saas/server : cette table ne contient que des e-mails volontaires.

create table if not exists public.newsletter_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'site',
  created_at timestamptz not null default now(),
  constraint newsletter_signups_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint newsletter_signups_email_length check (char_length(email) <= 254)
);

create unique index if not exists newsletter_signups_email_key on public.newsletter_signups (lower(email));

-- RLS activé sans aucune politique : ni anon ni authenticated n'ont accès.
-- Seule la route /api/newsletter (clé service_role, côté serveur) peut insérer.
alter table public.newsletter_signups enable row level security;
