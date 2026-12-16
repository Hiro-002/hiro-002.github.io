-- Mirzo hub: run this once in Supabase → SQL Editor → New query → Run.
-- Everything the site stores lives in one table, one row per item.

create table if not exists public.items (
  collection text not null,            -- 'posts' | 'places' | 'links' | 'settings'
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (collection, id)
);

alter table public.items enable row level security;

-- Let the website reach the table (the rules below still decide who can do what).
grant usage on schema public to anon, authenticated;
grant select on public.items to anon;
grant select, insert, update, delete on public.items to authenticated;

-- Anyone can read the site.
drop policy if exists "anyone can read" on public.items;
create policy "anyone can read" on public.items for select using (true);

-- Only a signed-in user can change things. Turn OFF public sign-ups
-- (Authentication → Sign In / Providers → "Allow new users to sign up")
-- so the only signed-in user is you.
drop policy if exists "owner can insert" on public.items;
create policy "owner can insert" on public.items for insert to authenticated with check (true);
drop policy if exists "owner can update" on public.items;
create policy "owner can update" on public.items for update to authenticated using (true) with check (true);
drop policy if exists "owner can delete" on public.items;
create policy "owner can delete" on public.items for delete to authenticated using (true);

-- Visitors can join a trip, change their own dates, leave, and post a message.
-- These functions touch only the rsvps / comments of one place.

create or replace function public.place_rsvp(place_id text, rsvp jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cur jsonb; nxt jsonb;
begin
  if rsvp->>'id' is null or length(coalesce(rsvp->>'name','')) = 0 or length(rsvp::text) > 4000 then
    raise exception 'bad rsvp';
  end if;
  rsvp := jsonb_build_object(
    'id', rsvp->>'id', 'name', left(rsvp->>'name', 60),
    'choice', case when rsvp->>'choice' = 'in' then 'in' else 'maybe' end,
    'dates', coalesce(rsvp->'dates', '[]'::jsonb));
  select coalesce(data->'rsvps', '[]'::jsonb) into cur from items where collection = 'places' and id = place_id for update;
  if not found then raise exception 'no such place'; end if;
  select coalesce(jsonb_agg(r), '[]'::jsonb) into nxt from jsonb_array_elements(cur) r where r->>'id' <> rsvp->>'id';
  nxt := nxt || jsonb_build_array(rsvp);
  update items set data = jsonb_set(data, '{rsvps}', nxt) where collection = 'places' and id = place_id;
  return nxt;
end $$;

create or replace function public.place_unrsvp(place_id text, rsvp_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cur jsonb; nxt jsonb;
begin
  select coalesce(data->'rsvps', '[]'::jsonb) into cur from items where collection = 'places' and id = place_id for update;
  if not found then raise exception 'no such place'; end if;
  select coalesce(jsonb_agg(r), '[]'::jsonb) into nxt from jsonb_array_elements(cur) r where r->>'id' <> rsvp_id;
  update items set data = jsonb_set(data, '{rsvps}', nxt) where collection = 'places' and id = place_id;
  return nxt;
end $$;

create or replace function public.place_comment(place_id text, comment jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cur jsonb; nxt jsonb;
begin
  if comment->>'id' is null or length(coalesce(comment->>'name','')) = 0 or length(coalesce(comment->>'text','')) = 0 then
    raise exception 'bad comment';
  end if;
  comment := jsonb_build_object(
    'id', comment->>'id', 'name', left(comment->>'name', 60),
    'tag', left(coalesce(comment->>'tag', 'Comment'), 20), 'text', left(comment->>'text', 1000));
  select coalesce(data->'comments', '[]'::jsonb) into cur from items where collection = 'places' and id = place_id for update;
  if not found then raise exception 'no such place'; end if;
  nxt := jsonb_build_array(comment) || cur;
  update items set data = jsonb_set(data, '{comments}', nxt) where collection = 'places' and id = place_id;
  return nxt;
end $$;

grant execute on function public.place_rsvp(text, jsonb) to anon, authenticated;
grant execute on function public.place_unrsvp(text, text) to anon, authenticated;
grant execute on function public.place_comment(text, jsonb) to anon, authenticated;
