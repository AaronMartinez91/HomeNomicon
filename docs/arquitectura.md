# Arquitectura

Cómo funciona HomeNomicon hoy. Este documento dice solo lo vigente: si un cambio altera algo de lo que cuenta, se actualiza en ese mismo cambio. El porqué de cada elección está en [decisiones.md](decisiones.md).

## Qué hay hoy

Un esqueleto: una pantalla con el título, que se instala como app y abre sin conexión. No hay datos, usuarios ni módulos.

## Piezas

| Pieza             | Para qué                                                | Dónde se configura                |
| ----------------- | ------------------------------------------------------- | --------------------------------- |
| React 19          | La interfaz                                             | `src/`                            |
| TypeScript 7      | Tipos; `tsc -b` solo comprueba, no genera ficheros      | `tsconfig*.json`                  |
| Vite 8            | Servidor de desarrollo y compilación a `dist/`          | `vite.config.ts`                  |
| `vite-plugin-pwa` | Manifiesto y service worker: instalación y sin conexión | `vite.config.ts`                  |
| Oxlint            | Revisión del código                                     | `.oxlintrc.json`                  |
| Prettier          | Formato: sin punto y coma, comillas simples             | `.prettierrc.json`                |
| Vitest            | Tests                                                   | bloque `test` de `vite.config.ts` |

## Recorrido de una carga

1. El navegador pide `index.html`, que carga `src/main.tsx`.
2. `src/main.tsx` monta el componente `App` (`src/App.tsx`) en `#root`.
3. En la versión compilada, `registerSW.js` registra el service worker `sw.js`.
4. El service worker guarda en caché los ficheros de la app. Desde entonces abre sin conexión.
5. Cuando se publica una versión nueva, el service worker se actualiza solo (`registerType: 'autoUpdate'`).

El service worker solo existe en la versión compilada (`npm run build` y `npm run preview`), no en `npm run dev`.

## Instalación como app

El manifiesto se genera al compilar a partir del bloque `manifest` de `vite.config.ts`: nombre, colores e iconos. Los iconos están en `public/` y son provisionales.

## Carpetas

| Carpeta        | Qué contiene                                                              |
| -------------- | ------------------------------------------------------------------------- |
| `src/`         | El código de la app                                                       |
| `src/core/`    | Lo común a todos los módulos. Todavía no existe                           |
| `src/modules/` | Un módulo por carpeta, con su ficha `<modulo>.docs.md`. Todavía no existe |
| `public/`      | Ficheros que se copian tal cual a `dist/`: iconos                         |
| `tests/`       | Tests guardianes del repo                                                 |
| `docs/`        | Este documento y las decisiones                                           |

Los tests de una regla viven junto a su código, dentro de `src/`. En `tests/` solo están los que vigilan el repo entero.

## Tests guardianes

`tests/repo.guard.test.ts` falla si:

- `.gitignore` deja de ignorar los `.env` o `CLAUDE.local.md`;
- aparece un fichero `index.ts` o `index.tsx` dentro de `src/`;
- existe `src/core/` sin `core.docs.md`, o un módulo sin su `<modulo>.docs.md`.

## Comprobaciones automáticas

`.github/workflows/ci.yml` le dice a GitHub que, en cada PR y en cada cambio que llega a `main`, instale el proyecto en una máquina limpia y pase lo mismo que se pasa a mano: `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. Usa la versión de Node que dice `.nvmrc`.

`main` está protegida: no admite subidas directas ni borrados, y una PR solo se puede mezclar con las comprobaciones en verde.

## Decidido y todavía sin construir

- **Datos:** Supabase (Postgres, usuarios, ficheros y tiempo real). Todo cuelga de un hogar; cada tabla lleva permisos por fila, `id` UUID creado en el cliente, `updated_at` y `deleted_at`. El servidor es la fuente de verdad y lo local es caché.
- **Estructura:** núcleo y módulos. Un módulo no importa de otro.
- **Publicación:** Cloudflare Pages, con una URL de prueba por cada rama.
