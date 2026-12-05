-- Run after schema.sql. Embeddings live in the bot snapshot JSON so publishing
-- switches settings and passages atomically.
create extension if not exists vector with schema extensions;

create or replace function public.getbot_passage_similarity(query_embedding text, candidates jsonb)
returns table(i integer, similarity double precision)
language sql stable security invoker
set search_path = ''
as $$
  select (item->>'i')::integer,
         1 - ((item->>'embedding')::extensions.vector(256)
           operator(extensions.<=>) query_embedding::extensions.vector(256))
  from pg_catalog.jsonb_array_elements(candidates) as item;
$$;
revoke all on function public.getbot_passage_similarity(text, jsonb) from public, anon, authenticated;
grant execute on function public.getbot_passage_similarity(text, jsonb) to service_role;

create table if not exists public.getbot_rate_limits (
  bucket_key text primary key,
  expires_at timestamptz not null,
  hits integer not null
);
alter table public.getbot_rate_limits enable row level security;
revoke all on public.getbot_rate_limits from anon, authenticated;
grant select, insert, update, delete on public.getbot_rate_limits to service_role;

create or replace function public.getbot_take_rate_limit(bucket text, max_hits integer)
returns boolean
language sql security invoker
set search_path = ''
as $$
  insert into public.getbot_rate_limits as limits(bucket_key, expires_at, hits)
  values (bucket, statement_timestamp() + interval '1 minute', 1)
  on conflict (bucket_key) do update
  set expires_at = case when limits.expires_at <= statement_timestamp()
      then excluded.expires_at else limits.expires_at end,
      hits = case when limits.expires_at <= statement_timestamp()
      then 1 else least(limits.hits, max_hits) + 1 end
  returning hits <= max_hits;
$$;
revoke all on function public.getbot_take_rate_limit(text, integer) from public, anon, authenticated;
grant execute on function public.getbot_take_rate_limit(text, integer) to service_role;
