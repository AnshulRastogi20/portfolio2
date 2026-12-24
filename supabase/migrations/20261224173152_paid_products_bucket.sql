-- The private bucket the paid files are handed out from (server/pay/services.js). Additive only.
-- No policy on purpose: only the service role can read or write it. Buyers get five-minute signed links after their payment is checked.
-- Undo: supabase/rollbacks/20261224173152_paid_products_bucket.sql

insert into storage.buckets (id, name, public)
values ('paid-products', 'paid-products', false)
on conflict (id) do update set public = false;
