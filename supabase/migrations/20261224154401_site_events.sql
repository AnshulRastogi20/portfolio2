-- The site's own analytics (src/tracking/siteEvents.ts): page views, clicks, forms sent, checkouts opened, film progress.
-- No names, emails or form text; the checks below bound what a row can hold. Additive only.
-- Undo: supabase/rollbacks/20261224154401_site_events.sql

create table if not exists public.site_events (
  id uuid primary key,
  event text not null check (event ~ '^[a-z0-9_]{2,40}$'),
  visit_id uuid,
  path text not null check (char_length(path) <= 200),
  referrer text check (char_length(referrer) <= 200),
  utm jsonb not null default '{}'::jsonb check (jsonb_typeof(utm) = 'object' and char_length(utm::text) <= 2500),
  props jsonb not null default '{}'::jsonb check (jsonb_typeof(props) = 'object' and char_length(props::text) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists site_events_created_at_idx on public.site_events (created_at desc);

alter table public.site_events enable row level security;

revoke all on public.site_events from anon, authenticated;
-- created_at is left out on purpose: a browser cannot backdate a row.
grant insert (id, event, visit_id, path, referrer, utm, props) on public.site_events to anon, authenticated;
grant select on public.site_events to authenticated;
grant all on public.site_events to service_role;

create policy "Anyone can record a site event" on public.site_events
  for insert to anon, authenticated with check (true);
create policy "Admins can read site events" on public.site_events
  for select to authenticated using (public.has_role(auth.uid(), 'admin'::public.app_role));

-- What the dashboard's Traffic tab reads. security_invoker keeps the admin-only policy above in force.
create or replace view public.site_events_30d with (security_invoker = on) as
  select event,
         path,
         coalesce(props ->> 'product', props ->> 'to', props ->> 'film', props ->> 'label', '') as detail,
         count(*)::int as times,
         count(distinct visit_id)::int as visits
    from public.site_events
   where created_at > now() - interval '30 days'
   group by 1, 2, 3;

revoke all on public.site_events_30d from anon, authenticated;
grant select on public.site_events_30d to authenticated, service_role;
