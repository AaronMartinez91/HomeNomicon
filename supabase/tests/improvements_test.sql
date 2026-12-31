begin;

create extension if not exists pgtap with schema extensions;

select plan(16);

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

insert into public.improvements (id, household_id, title) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'Mejora de la casa uno'),
  ('00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000b2', 'Mejora de la casa dos');

-- Un miembro de la primera casa.
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';

select results_eq(
  $$ select title from public.improvements $$,
  array['Mejora de la casa uno'],
  'a member reads only the improvements of their own household'
);

select lives_ok(
  $$ insert into public.improvements (id, household_id, title, description)
     values (
       '00000000-0000-0000-0000-0000000000c3',
       '00000000-0000-0000-0000-0000000000b1',
       'Otra mejora',
       'Con descripción'
     ) $$,
  'a member adds an improvement to their household'
);

select lives_ok(
  $$ update public.improvements
     set title = 'Mejora cambiada', status = 'done'
     where id = '00000000-0000-0000-0000-0000000000c1' $$,
  'a member changes an improvement of their household'
);

select lives_ok(
  $$ update public.improvements
     set deleted_at = now()
     where id = '00000000-0000-0000-0000-0000000000c3' $$,
  'a member removes an improvement by marking it as deleted'
);

select throws_ok(
  $$ insert into public.improvements (household_id, title)
     values ('00000000-0000-0000-0000-0000000000b2', 'En casa ajena') $$,
  '42501',
  null,
  'a member cannot add an improvement to another household'
);

select throws_ok(
  $$ insert into public.improvements (household_id, title)
     values ('00000000-0000-0000-0000-0000000000b1', '   ') $$,
  '23514',
  null,
  'an improvement needs a title'
);

select throws_ok(
  $$ insert into public.improvements (household_id, title, status)
     values ('00000000-0000-0000-0000-0000000000b1', 'Con estado raro', 'later') $$,
  '23514',
  null,
  'an improvement only takes the known statuses'
);

select throws_ok(
  $$ update public.improvements
     set household_id = '00000000-0000-0000-0000-0000000000b2' $$,
  '42501',
  null,
  'a member cannot move an improvement to another household'
);

select throws_ok(
  $$ update public.improvements set created_at = now() $$,
  '42501',
  null,
  'a member cannot change the dates of an improvement'
);

select throws_ok(
  $$ delete from public.improvements $$,
  '42501',
  null,
  'a member cannot delete an improvement for good'
);

-- Un miembro de la segunda casa.
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a3';

select results_eq(
  $$ select title from public.improvements $$,
  array['Mejora de la casa dos'],
  'a member of another household does not read the first one'
);

select lives_ok(
  $$ update public.improvements
     set title = 'Cambiada desde fuera'
     where household_id = '00000000-0000-0000-0000-0000000000b1' $$,
  'a change from another household is not an error'
);

-- De vuelta en la primera casa: el cambio de fuera no ha tocado nada.
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a2';

select is_empty(
  $$ select id from public.improvements where title = 'Cambiada desde fuera' $$,
  'and it changes nothing'
);

-- Alguien a quien se dio de baja.
set local request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a4';

select is_empty(
  $$ select title from public.improvements $$,
  'a removed member reads nothing'
);

-- Sin sesión.
set local role anon;
set local request.jwt.claim.sub = '';

select throws_ok(
  $$ select title from public.improvements $$,
  '42501',
  null,
  'without a session improvements cannot be read'
);

select throws_ok(
  $$ insert into public.improvements (household_id, title)
     values ('00000000-0000-0000-0000-0000000000b1', 'Sin sesión') $$,
  '42501',
  null,
  'without a session improvements cannot be added'
);

select * from finish();

rollback;
