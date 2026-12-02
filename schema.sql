create table if not exists public.bots (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users on delete cascade,
 url text not null, draft jsonb not null, published jsonb, created_at timestamptz default now()
);
create table if not exists public.requests (
 id bigint generated always as identity primary key, bot_id uuid not null references public.bots on delete cascade,
 email text not null, details text not null, created_at timestamptz default now()
);
alter table public.bots enable row level security;
alter table public.requests enable row level security;
revoke all on public.bots, public.requests from anon, authenticated;

