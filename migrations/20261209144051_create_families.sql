-- create families
--
-- One row is one family chart. Its owner edits it; anyone holding the share
-- link reads it without signing in, through shared_family() below.

create table public.families (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  title      text not null default '' check (char_length(title) <= 80),
  -- The people and how they are related: parents, partners and nicknames.
  -- No real names are asked for. Capped so one row cannot grow without limit.
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) <= 262144),
  -- The secret part of the share link. Null means the family is not shared.
  share_id   uuid unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index families_owner_idx on public.families (owner_id);

alter table public.families enable row level security;

create policy "families_select_own" on public.families for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "families_insert_own" on public.families for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "families_update_own" on public.families for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "families_delete_own" on public.families for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.families to authenticated;

create function public.touch_updated_at() returns trigger
  language plpgsql set search_path = ''
  as $$ begin new.updated_at := now(); return new; end $$;

create trigger families_touch before update on public.families
  for each row execute function public.touch_updated_at();

-- Reading by share link. The table itself stays owner-only, so nobody can
-- list other people's families; this returns exactly one family to whoever
-- knows its share id, and never the owner's id.
create function public.shared_family(share uuid)
  returns table (title text, data jsonb, updated_at timestamptz)
  language sql stable security definer set search_path = ''
  as $$
    select f.title, f.data, f.updated_at
    from public.families f
    where f.share_id = share
  $$;

revoke execute on function public.shared_family(uuid) from public;
grant execute on function public.shared_family(uuid) to anon, authenticated;
