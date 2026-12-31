-- Mejoras: ideas para mejorar la propia app. Es la primera tabla en la que
-- la app escribe.

create table public.improvements (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id),
  title text not null check (btrim(title) <> ''),
  description text,
  status text not null default 'pending'
    check (status in ('pending', 'done', 'discarded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index improvements_household_id_idx
  on public.improvements (household_id);

create trigger improvements_set_updated_at
  before update on public.improvements
  for each row execute function private.set_updated_at();

-- Permisos explícitos, columna a columna: al crear no se eligen las fechas y
-- al cambiar no se puede mover una mejora a otro hogar. No hay permiso de
-- borrado: se borra marcando deleted_at.
revoke all on table public.improvements from anon, authenticated;
grant select on table public.improvements to authenticated;
grant insert (id, household_id, title, description, status)
  on table public.improvements to authenticated;
grant update (title, description, status, deleted_at)
  on table public.improvements to authenticated;

alter table public.improvements enable row level security;

create policy "members read the improvements of their household"
  on public.improvements
  for select
  to authenticated
  using (household_id in (select private.my_household_ids()));

create policy "members add improvements to their household"
  on public.improvements
  for insert
  to authenticated
  with check (household_id in (select private.my_household_ids()));

create policy "members change the improvements of their household"
  on public.improvements
  for update
  to authenticated
  using (household_id in (select private.my_household_ids()))
  with check (household_id in (select private.my_household_ids()));
