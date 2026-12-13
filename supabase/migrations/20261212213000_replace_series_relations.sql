-- RM58 fix 5 (row d-53, I16): relations.ts rewrote series_relations as a delete of every row, then batched inserts,
-- with no transaction, so a failed insert left the table short. The rewrite is now this one function, called once:
-- a function body is one transaction, so the delete and the insert land together or not at all, and a failed insert
-- (a bad id, a duplicate key) leaves the table as it was. Postgres's own way (a database function called once over
-- rpc), not a client-side retry. Only the service role (the ingest scripts) may call it.
create or replace function public.replace_series_relations(rows jsonb)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  n integer;
begin
  if rows is null or jsonb_typeof(rows) <> 'array' then
    raise exception 'replace_series_relations: rows must be a json array, got %', coalesce(jsonb_typeof(rows), 'null');
  end if;
  -- an empty list is never a rewrite: it would empty the table (the builder's note, added at the merge)
  if jsonb_array_length(rows) = 0 then
    raise exception 'replace_series_relations: an empty list is refused, the table is left as it was';
  end if;
  delete from public.series_relations where true;
  insert into public.series_relations (from_series, to_series, kind)
    select r.from_series, r.to_series, r.kind
    from jsonb_to_recordset(rows) as r(from_series text, to_series text, kind text);
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.replace_series_relations(jsonb) from public, anon, authenticated;
grant execute on function public.replace_series_relations(jsonb) to service_role;
comment on function public.replace_series_relations(jsonb) is 'RM58 fix 5: the whole series_relations table replaced in one transaction (relations.ts, I16)';
