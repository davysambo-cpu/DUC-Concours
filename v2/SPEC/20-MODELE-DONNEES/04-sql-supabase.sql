-- DUC CONCOURS V2 — Schéma de base de données
-- Compatible Supabase (PostgreSQL 15+)
-- Exécution : SQL Editor de Supabase, ou `psql -f sql/supabase-schema.sql`
--
-- PRINCIPE : la base cloud ne contient JAMAIS les questions. Elle ne stocke
-- que les comptes, les sessions, les signalements et le suivi administratif.
-- Le catalogue est embarqué dans l'application (voir 05-base-locale-dexie.md).

-- ===========================================================================
-- 1. TYPES DE RÉFÉRENCE
-- ===========================================================================

-- Les énumérations sont des tables de référence, pas des types ENUM :
-- ajouter une valeur ne nécessite pas de migration destructrice.
create table if not exists public.roles (
  code varchar(20) primary key,
  libelle varchar(80) not null,
  autorise_acces_plateforme boolean not null default true
);

insert into public.roles (code, libelle, autorise_acces_plateforme) values
  ('etudiant', 'Candidat', true),
  ('admin', 'Administrateur', true)
on conflict (code) do nothing;

create table if not exists public.modes_session (
  code varchar(30) primary key,
  libelle varchar(80) not null,
  chronometre boolean not null default true,
  actif boolean not null default true
);

insert into public.modes_session (code, libelle, chronometre) values
  ('standard',          'Concours blanc global',            true),
  ('unidisciplinaire',  'Entraînement par matière',          true),
  ('entrainement',      'Révision libre',                    false),
  ('specialite',        'Concours blanc de spécialité',      true)
on conflict (code) do nothing;

create table if not exists public.statuts_signalement (
  code varchar(20) primary key,
  libelle varchar(80) not null,
  terminal boolean not null default false
);

insert into public.statuts_signalement (code, libelle, terminal) values
  ('nouveau',  'À traiter',   false),
  ('corrige',  'Corrigé',     true),
  ('rejete',   'Non retenu',  true)
on conflict (code) do nothing;

-- ===========================================================================
-- 2. COMPTES
-- ===========================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email varchar(150) unique not null,
  nom_complet varchar(100) not null,
  role varchar(20) not null default 'etudiant'
    references public.roles(code) on update cascade,
  est_autorise boolean not null default false,
  date_inscription timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_est_autorise_idx on public.profiles (est_autorise);

-- ===========================================================================
-- 3. SESSIONS
-- ===========================================================================

create table if not exists public.exam_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  local_session_id varchar(64) not null,
  mode varchar(30) not null references public.modes_session(code),
  epreuve_id varchar(80),
  matiere varchar(50),
  score_total integer not null check (score_total >= 0),
  total_questions integer not null check (total_questions > 0),
  duree_secondes integer not null check (duree_secondes >= 0),
  date_passage timestamptz not null,
  date_synchronisation timestamptz not null default now(),
  constraint unique_user_local_session unique (user_id, local_session_id)
);

create index if not exists exam_sessions_user_id_idx on public.exam_sessions (user_id);
create index if not exists exam_sessions_date_passage_idx on public.exam_sessions (date_passage desc);

-- ===========================================================================
-- 4. SIGNALEMENTS
-- ===========================================================================

create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id varchar(64) not null,
  commentaire text,
  statut varchar(20) not null default 'nouveau'
    references public.statuts_signalement(code),
  date_signalement timestamptz not null default now(),
  constraint unique_user_question unique (user_id, question_id)
);

create index if not exists question_reports_user_id_idx on public.question_reports (user_id);
create index if not exists question_reports_statut_idx on public.question_reports (statut);

-- ===========================================================================
-- 5. SUIVI DES DÉCISIONS ADMINISTRATIVES
-- ===========================================================================

create table if not exists public.report_reviews (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.question_reports(id) on delete cascade,
  admin_id uuid not null references public.profiles(id) on delete cascade,
  note text,
  ancien_statut varchar(20),
  nouveau_statut varchar(20) not null,
  created_at timestamptz not null default now()
);

create index if not exists report_reviews_report_id_idx on public.report_reviews (report_id);

-- ===========================================================================
-- 6. FONCTIONS
-- ===========================================================================

-- Création automatique du profil à l'inscription.
create or replace function public.creer_profil_nouvel_utilisateur()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, nom_complet)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data->>'nom_complet', ''), 'Candidat')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists apres_creation_utilisateur on auth.users;
create trigger apres_creation_utilisateur
  after insert on auth.users
  for each row execute procedure public.creer_profil_nouvel_utilisateur();

revoke execute on function public.creer_profil_nouvel_utilisateur() from public, anon, authenticated;

-- Autorité d'administration : utilisée par TOUTES les politiques RLS.
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and est_autorise is true
  );
$$;

revoke execute on function public.est_admin() from public, anon;
grant execute on function public.est_admin() to authenticated;

-- Compteur de signalements en attente, pour le badge de l'espace de gestion.
create or replace function public.compter_signalements_en_attente()
returns integer
language sql
stable
security definer set search_path = public
as $$
  select count(*)::integer from public.question_reports where statut = 'nouveau';
$$;

revoke execute on function public.compter_signalements_en_attente() from public, anon;
grant execute on function public.compter_signalements_en_attente() to authenticated;

-- ===========================================================================
-- 7. SÉCURITÉ AU NIVEAU LIGNE (RLS)
-- ===========================================================================

alter table public.profiles enable row level security;
alter table public.exam_sessions enable row level security;
alter table public.question_reports enable row level security;
alter table public.report_reviews enable row level security;

-- 7.1 Profils -------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  using (id = (select auth.uid()) or (select public.est_admin()));

drop policy if exists profiles_admin_update_access on public.profiles;
revoke update on public.profiles from anon, authenticated;
revoke update (est_autorise) on public.profiles from anon, authenticated;
grant update (est_autorise) on public.profiles to authenticated;
create policy profiles_admin_update_access
  on public.profiles for update to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- 7.2 Sessions ------------------------------------------------------
drop policy if exists exam_sessions_select_own_or_admin on public.exam_sessions;
create policy exam_sessions_select_own_or_admin
  on public.exam_sessions for select
  using (user_id = (select auth.uid()) or (select public.est_admin()));

drop policy if exists exam_sessions_insert_own on public.exam_sessions;
create policy exam_sessions_insert_own
  on public.exam_sessions for insert
  with check (user_id = (select auth.uid()));

-- 7.3 Signalements --------------------------------------------------
drop policy if exists question_reports_insert_own on public.question_reports;
create policy question_reports_insert_own
  on public.question_reports for insert
  with check (user_id = (select auth.uid()));

drop policy if exists question_reports_select_admin on public.question_reports;
create policy question_reports_select_admin
  on public.question_reports for select
  using ((select public.est_admin()));

drop policy if exists question_reports_update_admin on public.question_reports;
create policy question_reports_update_admin
  on public.question_reports for update
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- 7.4 Suivi administratif --------------------------------------------
drop policy if exists report_reviews_admin_all on public.report_reviews;
create policy report_reviews_admin_all
  on public.report_reviews for all to authenticated
  using ((select public.est_admin()))
  with check ((select public.est_admin()));

-- ===========================================================================
-- 8. DROITS
-- ===========================================================================

grant select on public.profiles, public.exam_sessions,
                 public.question_reports, public.report_reviews to authenticated;
grant insert on public.exam_sessions, public.question_reports,
                 public.report_reviews to authenticated;
grant update on public.question_reports to authenticated;
grant select on public.roles, public.modes_session, public.statuts_signalement to authenticated;
