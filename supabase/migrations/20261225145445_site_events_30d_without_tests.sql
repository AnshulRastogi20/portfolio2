-- The Traffic tab's view leaves test visits out: rows from the test shop (props.test, src/tracking/track.ts) and visits a tester opened with
-- utm_source=sight-test. Same columns; replacing a view keeps its grants. Undo: supabase/rollbacks, same file name.
create or replace view public.site_events_30d with (security_invoker = on) as
  select event,
         path,
         coalesce(props ->> 'product', props ->> 'to', props ->> 'film', props ->> 'label', '') as detail,
         count(*)::int as times,
         count(distinct visit_id)::int as visits
    from public.site_events
   where created_at > now() - interval '30 days'
     and not (props ? 'test')
     and coalesce(utm ->> 'utm_source', '') <> 'sight-test'
   group by 1, 2, 3;
