# Arquitectura

Cómo funciona HomeNomicon hoy. Este documento dice solo lo vigente: si un cambio altera algo de lo que cuenta, se actualiza en ese mismo cambio. El porqué de cada elección está en [decisiones.md](decisiones.md).

## Qué hay hoy

Una app instalable con una puerta: se entra con correo y contraseña y la app enseña el nombre del hogar de quien ha entrado. Detrás hay una base de datos con hogares, miembros y permisos por fila. La web se publica sola en Cloudflare cada vez que cambia `main`. No hay módulos todavía.

## Piezas

| Pieza             | Para qué                                                  | Dónde se configura                |
| ----------------- | --------------------------------------------------------- | --------------------------------- |
| React 19          | La interfaz                                               | `src/`                            |
| TypeScript 7      | Tipos; `tsc -b` solo comprueba, no genera ficheros        | `tsconfig*.json`                  |
| Vite 8            | Servidor de desarrollo y compilación a `dist/`            | `vite.config.ts`                  |
| `vite-plugin-pwa` | Manifiesto y service worker: instalación y sin conexión   | `vite.config.ts`                  |
| Supabase          | Base de datos Postgres, usuarios y API                    | `supabase/`                       |
| `supabase-js`     | El cliente con el que la app habla con Supabase           | `src/core/supabase.ts`            |
| CLI de Supabase   | Copia local en Docker, migraciones, tests de base y tipos | `supabase/config.jsonc`           |
| Cloudflare        | Compila y sirve en internet lo que hay en `main`          | `wrangler.jsonc` y su panel       |
| Oxlint            | Revisión del código                                       | `.oxlintrc.json`                  |
| Prettier          | Formato: sin punto y coma, comillas simples               | `.prettierrc.json`                |
| Vitest            | Tests del código                                          | bloque `test` de `vite.config.ts` |
| pgTAP             | Tests de la base de datos                                 | `supabase/tests/`                 |

## Recorrido de una carga

1. El navegador pide `index.html`, que carga `src/main.tsx`.
2. `src/main.tsx` monta el componente `App` (`src/App.tsx`) en `#root`.
3. `App` pregunta al núcleo si hay sesión guardada en el navegador.
4. Si no la hay, enseña la pantalla de entrada. Al entrar, Supabase comprueba correo y contraseña y devuelve una sesión, que queda guardada.
5. Con sesión, `App` pide el hogar. La petición va con la sesión, y la base de datos devuelve solo las filas del hogar de esa persona.
6. En la versión compilada, `registerSW.js` registra el service worker `sw.js`, que guarda en caché los ficheros de la app. Cuando se publica una versión nueva se actualiza solo (`registerType: 'autoUpdate'`).

El service worker solo existe en la versión compilada (`npm run build` y `npm run preview`), no en `npm run dev`. Guarda los ficheros de la app, no los datos: sin conexión la app abre y la sesión se mantiene, pero el hogar no se lee.

## Datos

Todo cuelga de un hogar. El detalle de las reglas y los comandos está en [supabase/README.md](../supabase/README.md).

Hay dos bases con las mismas tablas: la copia local, para desarrollar y pasar los tests, y el proyecto real de Supabase, que es el que usa la web publicada.

| Tabla               | Qué guarda                        |
| ------------------- | --------------------------------- |
| `households`        | Los hogares                       |
| `household_members` | Qué usuario pertenece a qué hogar |

- **Usuarios:** los gestiona Supabase. El registro está cerrado: los usuarios, los hogares y sus miembros se crean a mano.
- **Permisos por fila:** cada tabla solo deja leer las filas del hogar de quien pregunta. Lo decide la función `private.my_household_ids()`, que devuelve los hogares de la sesión; todas las políticas la usan.
- **Sin sesión no se lee nada**, y desde la app no se puede crear, cambiar ni borrar hogares ni miembros.
- **La clave que lleva la app es pública** por diseño: va dentro del código que se descarga el navegador. Lo que protege los datos son los permisos por fila y el registro cerrado.
- **Cambios en la base:** solo con ficheros de migración en `supabase/migrations/`. En la copia local los aplica la CLI; en el proyecto real se aplican a mano.

## Instalación como app

El manifiesto se genera al compilar a partir del bloque `manifest` de `vite.config.ts`: nombre, colores e iconos. Los iconos están en `public/` y son provisionales.

## Carpetas

| Carpeta        | Qué contiene                                                                     |
| -------------- | -------------------------------------------------------------------------------- |
| `src/`         | El código de la app                                                              |
| `src/core/`    | Lo común a todos los módulos: cliente, sesión y hogar. Su ficha: `core.docs.md`  |
| `src/modules/` | Un módulo por carpeta, con su ficha `<modulo>.docs.md`. Todavía no existe        |
| `supabase/`    | Configuración de la copia local, migraciones, datos de prueba y tests de la base |
| `public/`      | Ficheros que se copian tal cual a `dist/`: iconos                                |
| `tests/`       | Tests guardianes del repo                                                        |
| `docs/`        | Este documento y las decisiones                                                  |

Los tests de una regla viven junto a su código, dentro de `src/`. En `tests/` solo están los que vigilan el repo entero.

## Tests guardianes

`tests/repo.guard.test.ts` falla si:

- `.gitignore` deja de ignorar los `.env` o `CLAUDE.local.md`;
- aparece un fichero `index.ts` o `index.tsx` dentro de `src/`;
- existe `src/core/` sin `core.docs.md`, o un módulo sin su `<modulo>.docs.md`.

`supabase/tests/rls_enabled_test.sql` falla si alguna tabla de `public` no tiene activados los permisos por fila.

## Comprobaciones automáticas

`.github/workflows/ci.yml` le dice a GitHub que, en cada PR y en cada cambio que llega a `main`, instale el proyecto en una máquina limpia y pase lo mismo que se pasa a mano. Son dos trabajos, y los dos usan la versión de Node que dice `.nvmrc`:

| Trabajo    | Qué pasa                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| `code`     | `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`                                    |
| `database` | Arranca la copia local de Supabase (solo la base y el servicio de usuarios) y pasa `npm run test:db` |

`main` está protegida: no admite subidas directas ni borrados, y una PR solo se puede mezclar con los dos trabajos en verde.

## Publicación

Cloudflare está conectado al repo (Workers Builds) y publica sin que nadie lance nada:

| Cuándo                      | Qué hace Cloudflare                               | Resultado                               |
| --------------------------- | ------------------------------------------------- | --------------------------------------- |
| Llega un cambio a `main`    | Instala, `npm run build` y `npx wrangler deploy`  | La web publicada pasa a esa versión     |
| Se sube cualquier otra rama | Instala, `npm run build` y `npx wrangler preview` | Una URL de prueba, que escribe en la PR |

- **Qué se sirve:** solo los ficheros de `dist/`. No hay código de servidor.
- **`wrangler.jsonc`:** dice qué carpeta se sirve y que cualquier dirección que no sea un fichero devuelve `index.html`. Su `name` tiene que ser el mismo que el del proyecto en Cloudflare, o la compilación falla.
- **Variables:** `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` están puestas en Cloudflare como variables de compilación, con los valores del proyecto real de Supabase. Vite las incrusta en el código al compilar. No están en el repo.
- **Versión de Node:** la de `.nvmrc`, la misma que usan las comprobaciones automáticas.
- **Lo que no está en el repo:** la conexión con GitHub, los comandos y las variables viven en el panel de Cloudflare.
- **Las URL de prueba son públicas y usan la base real:** no hay otra. Sin cuenta no se pasa de la pantalla de entrada.

Para validar `wrangler.jsonc` sin publicar: `npm run build` y después `npx wrangler deploy --dry-run`.

## Decidido y todavía sin construir

- **Copia nocturna** de la base real.
- **Fotos y tiempo real:** con el primer módulo que los necesite. Sus servicios están apagados en la copia local.
- **Lectura de datos sin conexión:** con el primer módulo.
- **Estructura:** módulos sobre el núcleo. Un módulo no importa de otro.
