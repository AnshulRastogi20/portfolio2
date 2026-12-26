create or replace view public.site_events_30d with (security_invoker = on) as
  select event,
         path,
         coalesce(props ->> 'product', props ->> 'to', props ->> 'film', props ->> 'label', '') as detail,
         count(*)::int as times,
         count(distinct visit_id)::int as visits
    from public.site_events
   where created_at > now() - interval '30 days'
   group by 1, 2, 3;
