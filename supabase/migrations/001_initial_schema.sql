-- ================================================================
-- BuildAI — Initial Schema
-- Run via: supabase db push  OR paste in Supabase SQL editor
-- ================================================================

-- ── Projects ─────────────────────────────────────────────────────
create table if not exists public.projects (
  id            text primary key,
  user_id       uuid not null references auth.users(id) on delete cascade,
  name          text not null default 'Untitled App',
  description   text,
  pages         jsonb not null default '[]'::jsonb,
  theme         jsonb not null default '{}'::jsonb,
  database_schema jsonb default '[]'::jsonb,
  published_url text,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── RLS — only owners can read/write their projects ──────────────
alter table public.projects enable row level security;

create policy "Users can manage their own projects"
  on public.projects for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Auto-update updated_at ────────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger projects_updated_at
  before update on public.projects
  for each row execute procedure public.handle_updated_at();

-- ── User profiles ─────────────────────────────────────────────────
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  avatar_url text,
  plan       text not null default 'free',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view and update own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Templates ──────────────────────────────────────────────────────
create table if not exists public.templates (
  id          text primary key,
  name        text not null,
  description text,
  category    text,
  thumbnail   text,
  pages       jsonb not null default '[]'::jsonb,
  theme       jsonb not null default '{}'::jsonb,
  is_public   boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.templates enable row level security;
create policy "Anyone can read public templates"
  on public.templates for select using (is_public = true);

-- ── Indexes ───────────────────────────────────────────────────────
create index if not exists projects_user_id_idx  on public.projects(user_id);
create index if not exists projects_updated_idx  on public.projects(updated_at desc);
create index if not exists templates_category_idx on public.templates(category);
