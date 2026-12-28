begin;

create extension if not exists pgtap with schema extensions;

select plan(9);

-- Datos inventados. «uno» y «dos» comparten la primera casa, «tres» está en la
-- segunda y a «cuatro» se le dio de baja de la primera. Los correos no coinciden
-- con los de seed.sql: el test tiene que pasar con y sin datos de prueba.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'test-uno@example.com'),
  ('00000000-0000-0000-0000-0000000000a2', 'test-dos@example.com'),
  ('00000000-0000-0000-0000-0000000000a3', 'test-tres@example.com'),
  ('00000000-0000-0000-0000-0000000000a4', 'test-cuatro@example.com');

insert into public.households (id, name) values
  ('00000000-0000-0000-0000-0000000000b1', 'Casa uno'),
  ('00000000-0000-0000-0000-0000000000b2', 'Casa dos');

insert into public.household_members (household_id, user_id, deleted_at) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a1', null),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a2', null),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a3', null),
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000a4', now());

-- Un miembro de la primera casa.
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';

select results_eq(
  $$ select name from public.households $$,
  array['Casa uno'],
  'a member reads only their own household'
);

select set_eq(
  $$ select user_id from public.household_members where deleted_at is null $$,
  array[
    '00000000-0000-0000-0000-0000000000a1',
    '00000000-0000-0000-0000-0000000000a2'
  ]::uuid[],
  'a member reads only the members of their own household'
);

select throws_ok(
  $$ insert into public.households (name) values ('Casa nueva') $$,
  '42501',
  null,
  'a member cannot create a household from the app'
);

select throws_ok(
  $$ update public.households set name = 'Otro nombre' $$,
  '42501',
  null,
  'a member cannot change a household from the app'
);

select throws_ok(
  $$ delete from public.household_members $$,
  '42501',
  null,
  'a member cannot remove members from the app'
);

-- Un miembro de la segunda casa.
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a3';

select results_eq(
  $$ select name from public.households $$,
  array['Casa dos'],
  'a member of another household does not read the first one'
);

-- Alguien a quien se dio de baja.
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a4';

select is_empty(
  $$ select name from public.households $$,
  'a removed member reads nothing'
);

-- Sin sesión.
set local role anon;
set local request.jwt.claim.sub = '';

select throws_ok(
  $$ select name from public.households $$,
  '42501',
  null,
  'without a session households cannot be read'
);

select throws_ok(
  $$ select user_id from public.household_members $$,
  '42501',
  null,
  'without a session members cannot be read'
);

select * from finish();

rollback;
