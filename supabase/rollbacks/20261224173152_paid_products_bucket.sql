-- Removes the bucket only while it is empty: paid files are never dropped by an undo.
select set_config('storage.allow_delete_query', 'true', false);
delete from storage.buckets b
where b.id = 'paid-products' and not exists (select 1 from storage.objects o where o.bucket_id = b.id);
