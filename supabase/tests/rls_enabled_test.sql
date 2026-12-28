begin;

create extension if not exists pgtap with schema extensions;

select plan(1);

-- Guardián: una tabla nueva sin permisos por fila hace fallar este test.
select is_empty(
  $$ select tablename from pg_tables where schemaname = 'public' and not rowsecurity $$,
  'every table in public has row level security enabled'
);

select * from finish();

rollback;
