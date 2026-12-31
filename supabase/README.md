# Base de datos

La base de datos, los usuarios y los permisos de HomeNomicon, como ficheros. Con ellos cualquiera levanta en su PC una copia local de Supabase idéntica, sin datos reales.

## Qué hay aquí

| Fichero o carpeta | Qué es                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `config.jsonc`    | La configuración de la copia local: qué servicios arrancan, puertos y reglas de acceso               |
| `migrations/`     | Los cambios de la base, en orden. Son la única forma de crear o cambiar tablas, funciones y permisos |
| `seed.sql`        | Datos de prueba inventados. Solo valen en local                                                      |
| `tests/`          | Tests de la base (pgTAP). Comprueban los permisos por fila                                           |

## Comandos

Todos necesitan Docker encendido.

| Comando                               | Qué hace                                                                          |
| ------------------------------------- | --------------------------------------------------------------------------------- |
| `npx supabase start`                  | Arranca la copia local. La primera vez descarga las imágenes y tarda unos minutos |
| `npx supabase stop`                   | La para. Los datos se conservan hasta el siguiente `db reset`                     |
| `npx supabase status`                 | Enseña la URL, las claves locales y la dirección del panel                        |
| `npx supabase db reset`               | Borra la base local, aplica todas las migraciones y carga `seed.sql`              |
| `npx supabase migration new <nombre>` | Crea un fichero de migración vacío                                                |
| `npm run test:db`                     | Pasa los tests de `tests/`                                                        |
| `npm run db:types`                    | Regenera `src/core/database.types.ts` a partir de la base local                   |

La CLI trabaja siempre contra la copia local. Solo toca un proyecto real de Supabase si se le pasa `--remote`.

## La base real

La web publicada usa un proyecto real de Supabase con estas mismas tablas. Cada migración se le aplica a mano, en su editor de SQL; `seed.sql` y los tests no se aplican nunca ahí. El porqué y lo que implica están en [docs/decisiones.md](../docs/decisiones.md).

Los tests de `tests/` pasan también en cada PR: el trabajo `database` de `.github/workflows/ci.yml` arranca una copia local en la máquina de GitHub.

## Servicios apagados

Para no cargar el PC, `config.jsonc` solo arranca lo que se usa: la base, los usuarios, la API y el panel. Están apagados el tiempo real (`realtime`), los ficheros (`storage`), las funciones de servidor (`edge_runtime`), el registro de actividad (`analytics`) y el correo de pruebas (`local_smtp`). Cada uno se enciende en el cambio que lo necesite.

## Usuarios de prueba

El registro está cerrado (`enable_signup` en `config.jsonc`), así que `seed.sql` crea tres usuarios, todos con la contraseña `homenomicon`:

| Correo              | Hogar          |
| ------------------- | -------------- |
| `uno@example.com`   | Casa de prueba |
| `dos@example.com`   | Casa de prueba |
| `fuera@example.com` | Otra casa      |

`fuera@example.com` sirve para comprobar que desde un hogar no se ve el otro.

`seed.sql` deja además tres mejoras en «Casa de prueba», una en cada estado, y una en «Otra casa».

## Reglas de toda tabla

- Cuelga de un hogar: lleva `household_id`.
- Lleva `id` UUID (lo crea el cliente; el valor por defecto es para lo que se inserta a mano), `created_at`, `updated_at` con el disparador `private.set_updated_at()` y `deleted_at` para el borrado suave.
- Permisos explícitos: se quita todo a `anon` y a `authenticated` y se concede solo lo que la app necesita.
- Si la app escribe en la tabla, el alta y el cambio se conceden columna a columna: nunca las fechas `created_at` y `updated_at`, ni `household_id` en el cambio. No se concede el borrado: se borra marcando `deleted_at`.
- Permisos por fila activados, con políticas que preguntan «¿es de mi hogar?» con `household_id in (select private.my_household_ids())`. Las de cambio lo preguntan dos veces, para la fila de antes y para la de después (`using` y `with check`).
- Un fichero de test en `tests/` por tabla, con lo que un miembro puede hacer y lo que no puede alguien de otro hogar.

El test `tests/rls_enabled_test.sql` falla si alguna tabla de `public` se queda sin permisos por fila.

## Trampas

- Las políticas no filtran por `deleted_at`: lo borrado se sigue pudiendo leer, y es la app la que lo excluye. Solo `private.my_household_ids()` ignora a los miembros dados de baja.
- `seed.sql` escribe directamente en las tablas internas de usuarios de Supabase (`auth.users` y `auth.identities`). Si una versión nueva de Supabase cambia esas tablas, los usuarios de prueba dejarán de poder entrar y habrá que ajustarlo.
- Las funciones internas viven en el esquema `private`, que no se expone por la API. No se ponen en `public`.
