-- Base común: hogar, miembros y permisos por fila.
-- Todo lo demás cuelga de un hogar y reutiliza private.my_household_ids().

-- Esquema para funciones internas: no se expone por la API.
create schema private;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.household_members (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (household_id, user_id)
);

create index household_members_user_id_idx
  on public.household_members (user_id);

create trigger households_set_updated_at
  before update on public.households
  for each row execute function private.set_updated_at();

create trigger household_members_set_updated_at
  before update on public.household_members
  for each row execute function private.set_updated_at();

-- Hogares del usuario que hace la petición. Es security definer para poder
-- leer household_members sin que su propia política se llame a sí misma.
create function private.my_household_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id
  from public.household_members
  where user_id = (select auth.uid())
    and deleted_at is null
$$;

revoke execute on function private.my_household_ids() from public;
grant usage on schema private to authenticated;
grant execute on function private.my_household_ids() to authenticated;

-- Permisos explícitos: quien ha entrado solo lee; sin sesión, nada.
-- Hogares y miembros se crean a mano, no desde la app.
revoke all on table public.households from anon, authenticated;
revoke all on table public.household_members from anon, authenticated;
grant select on table public.households to authenticated;
grant select on table public.household_members to authenticated;

alter table public.households enable row level security;
alter table public.household_members enable row level security;

create policy "members read their household"
  on public.households
  for select
  to authenticated
  using (id in (select private.my_household_ids()));

create policy "members read the members of their household"
  on public.household_members
  for select
  to authenticated
  using (household_id in (select private.my_household_ids()));
