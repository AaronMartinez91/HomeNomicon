-- Datos de prueba de la base local. Se cargan con `npx supabase db reset`.
-- Todo es inventado y solo vale en local: en la base real los usuarios y el
-- hogar se crean a mano.
--
-- Usuarios, los tres con la contraseña «homenomicon»:
--   uno@example.com y dos@example.com  ->  Casa de prueba
--   fuera@example.com                  ->  Otra casa

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change,
  email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000',
  seed_user.id,
  'authenticated',
  'authenticated',
  seed_user.email,
  extensions.crypt('homenomicon', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{}',
  now(),
  now(),
  '',
  '',
  '',
  ''
from (
  values
    ('11111111-1111-4111-8111-111111111111'::uuid, 'uno@example.com'),
    ('22222222-2222-4222-8222-222222222222'::uuid, 'dos@example.com'),
    ('33333333-3333-4333-8333-333333333333'::uuid, 'fuera@example.com')
) as seed_user (id, email);

insert into auth.identities (
  user_id,
  provider_id,
  provider,
  identity_data,
  last_sign_in_at,
  created_at,
  updated_at
)
select
  id,
  id::text,
  'email',
  jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
  now(),
  now(),
  now()
from auth.users;

insert into public.households (id, name) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Casa de prueba'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Otra casa');

insert into public.household_members (household_id, user_id) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-1111-4111-8111-111111111111'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '22222222-2222-4222-8222-222222222222'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '33333333-3333-4333-8333-333333333333');

insert into public.improvements (household_id, title, description, status, created_at) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Buscar en todos los apartados', 'Un solo buscador para toda la app.', 'pending', now() - interval '3 days'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Modo oscuro', null, 'done', now() - interval '2 days'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Avisos por correo', 'Descartada: nadie los quería.', 'discarded', now() - interval '1 day'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Mejora de la otra casa', null, 'pending', now());
