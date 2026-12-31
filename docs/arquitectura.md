# Arquitectura

Cómo funciona HomeNomicon hoy. Este documento dice solo lo vigente: si un cambio altera algo de lo que cuenta, se actualiza en ese mismo cambio. El porqué de cada elección está en [decisiones.md](decisiones.md).

## Qué hay hoy

Una app instalable con una puerta y un apartado. Se entra con correo y contraseña, y la app enseña el hogar de quien ha entrado y un menú con sus apartados. Hoy hay uno: **Mejoras**, la lista de ideas para mejorar la propia app. Detrás hay una base de datos con hogares, miembros, mejoras y permisos por fila. La web se publica sola en Cloudflare cada vez que cambia `main`.

## Piezas

| Pieza             | Para qué                                                       | Dónde se configura                |
| ----------------- | -------------------------------------------------------------- | --------------------------------- |
| React 19          | La interfaz                                                    | `src/`                            |
| TypeScript 7      | Tipos; `tsc -b` solo comprueba, no genera ficheros             | `tsconfig*.json`                  |
| Vite 8            | Servidor de desarrollo y compilación a `dist/`                 | `vite.config.ts`                  |
| `vite-plugin-pwa` | Manifiesto y service worker: instalación y sin conexión        | `vite.config.ts`                  |
| React Router      | Una dirección por pantalla                                     | `src/main.tsx` y `src/App.tsx`    |
| TanStack Query    | Lee y escribe los datos, los guarda en caché y en el navegador | `src/core/cache.ts`               |
| Supabase          | Base de datos Postgres, usuarios y API                         | `supabase/`                       |
| `supabase-js`     | El cliente con el que la app habla con Supabase                | `src/core/supabase.ts`            |
| CLI de Supabase   | Copia local en Docker, migraciones, tests de base y tipos      | `supabase/config.jsonc`           |
| Cloudflare        | Compila y sirve en internet lo que hay en `main`               | `wrangler.jsonc` y su panel       |
| Oxlint            | Revisión del código                                            | `.oxlintrc.json`                  |
| Prettier          | Formato: sin punto y coma, comillas simples                    | `.prettierrc.json`                |
| Vitest            | Tests del código                                               | bloque `test` de `vite.config.ts` |
| pgTAP             | Tests de la base de datos                                      | `supabase/tests/`                 |

## Recorrido de una carga

1. El navegador pide `index.html`, que carga `src/main.tsx`.
2. `src/main.tsx` monta el componente `App` (`src/App.tsx`) en `#root`, dentro de la caché de datos y del gestor de direcciones, y recupera lo último que se leyó en ese navegador.
3. `App` pregunta al núcleo si hay sesión guardada en el navegador.
4. Si no la hay, enseña la pantalla de entrada. Al entrar, Supabase comprueba correo y contraseña y devuelve una sesión, que queda guardada.
5. Con sesión, `App` pide el hogar. La petición va con la sesión, y la base de datos devuelve solo las filas del hogar de esa persona.
6. Con el hogar, `App` enseña la pantalla de la dirección pedida: el menú o un apartado, que pide sus propios datos.
7. En la versión compilada, `registerSW.js` registra el service worker `sw.js`, que guarda en caché los ficheros de la app. Cuando se publica una versión nueva se actualiza solo (`registerType: 'autoUpdate'`).

El service worker solo existe en la versión compilada (`npm run build` y `npm run preview`), no en `npm run dev`. Guarda los ficheros de la app; los datos los guarda la caché de datos.

## Pantallas y direcciones

| Dirección      | Qué se ve                                  |
| -------------- | ------------------------------------------ |
| `/`            | El nombre del hogar y el menú de apartados |
| `/mejoras`     | El apartado Mejoras                        |
| Cualquier otra | Lleva a `/`                                |

- Los apartados están en la lista `modules` de `src/App.tsx`: dirección, nombre en el menú y pantalla. Añadir un apartado es añadir una línea ahí.
- Cada pantalla de apartado recibe el hogar de quien ha entrado.
- Sin sesión, cualquier dirección enseña la pantalla de entrada; al entrar se ve la pantalla que se había pedido.
- Un módulo no importa de otro: lo común va al núcleo.

## Datos en la app

Los módulos leen y escriben con TanStack Query sobre el cliente de Supabase. La configuración común está en `src/core/cache.ts`.

- **Caché:** lo leído queda en memoria y, además, guardado en el navegador (`localStorage`) durante una semana como mucho.
- **Refresco:** los datos se vuelven a pedir al abrir una pantalla, al volver a la app, al recuperar la conexión y después de cada escritura. No hay tiempo real.
- **Sin conexión:** la app abre y enseña lo último leído. Un intento de escribir falla enseguida y la pantalla lo avisa: no se guarda para más tarde.
- **Al salir:** se borra todo lo leído, de la memoria y del navegador.

## Datos

Todo cuelga de un hogar. El detalle de las reglas y los comandos está en [supabase/README.md](../supabase/README.md).

Hay dos bases con las mismas tablas: la copia local, para desarrollar y pasar los tests, y el proyecto real de Supabase, que es el que usa la web publicada.

| Tabla               | Qué guarda                        |
| ------------------- | --------------------------------- |
| `households`        | Los hogares                       |
| `household_members` | Qué usuario pertenece a qué hogar |
| `improvements`      | Las ideas para mejorar la app     |

- **Usuarios:** los gestiona Supabase. El registro está cerrado: los usuarios, los hogares y sus miembros se crean a mano.
- **Permisos por fila:** cada tabla solo deja leer y escribir las filas del hogar de quien pregunta. Lo decide la función `private.my_household_ids()`, que devuelve los hogares de la sesión; todas las políticas la usan.
- **Sin sesión no se lee nada**, y desde la app no se puede crear, cambiar ni borrar hogares ni miembros.
- **Escritura:** la app solo escribe en `improvements`, y solo en las columnas que tiene concedidas. Ninguna tabla tiene permiso de borrado: se borra marcando `deleted_at`.
- **La clave que lleva la app es pública** por diseño: va dentro del código que se descarga el navegador. Lo que protege los datos son los permisos por fila y el registro cerrado.
- **Cambios en la base:** solo con ficheros de migración en `supabase/migrations/`. En la copia local los aplica la CLI; en el proyecto real se aplican a mano.

## Instalación como app

El manifiesto se genera al compilar a partir del bloque `manifest` de `vite.config.ts`: nombre, colores e iconos. Los iconos están en `public/` y son provisionales.

## Carpetas

| Carpeta        | Qué contiene                                                                           |
| -------------- | -------------------------------------------------------------------------------------- |
| `src/`         | El código de la app                                                                    |
| `src/core/`    | Lo común a todos los módulos: cliente, sesión, hogar y caché. Su ficha: `core.docs.md` |
| `src/modules/` | Un módulo por carpeta, con su ficha `<modulo>.docs.md`. Hoy: `improvements` (Mejoras)  |
| `supabase/`    | Configuración de la copia local, migraciones, datos de prueba y tests de la base       |
| `public/`      | Ficheros que se copian tal cual a `dist/`: iconos                                      |
| `tests/`       | Tests guardianes del repo                                                              |
| `docs/`        | Este documento y las decisiones                                                        |

Dentro de un módulo, cada fichero tiene un papel: la pantalla (`<Nombre>Screen.tsx`), las lecturas (`<modulo>.reads.ts`), las escrituras (`<modulo>.writes.ts`) y las reglas (`<modulo>.rules.ts`) con su test al lado.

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
- **`wrangler.jsonc`:** dice qué carpeta se sirve y que cualquier dirección que no sea un fichero devuelve `index.html`; por eso se puede abrir o recargar `/mejoras` directamente. Su `name` tiene que ser el mismo que el del proyecto en Cloudflare, o la compilación falla. El bloque `previews` va vacío porque la URL de prueba usa los mismos ajustes que la web publicada, pero tiene que estar: sin él, `npx wrangler preview` falla y la rama se queda sin URL de prueba.
- **Variables:** `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` están puestas en Cloudflare como variables de compilación, con los valores del proyecto real de Supabase. Vite las incrusta en el código al compilar. No están en el repo.
- **Versión de Node:** la de `.nvmrc`, la misma que usan las comprobaciones automáticas.
- **Lo que no está en el repo:** la conexión con GitHub, los comandos y las variables viven en el panel de Cloudflare.
- **Las URL de prueba son públicas y usan la base real:** no hay otra. Sin cuenta no se pasa de la pantalla de entrada. Una rama que necesita una tabla nueva no funciona en su URL de prueba hasta que su migración está aplicada en la base real.

Para validar `wrangler.jsonc` sin publicar: `npm run build` y después `npx wrangler deploy --dry-run`.

## Decidido y todavía sin construir

- **Copia nocturna** de la base real.
- **Fotos y tiempo real:** con el primer módulo que los necesite. Sus servicios están apagados en la copia local.
- **Diseño:** las pantallas no tienen estilo; son provisionales hasta que se decida.
