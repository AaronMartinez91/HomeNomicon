# Puesta en marcha

Lo necesario para arrancar el proyecto en un PC nuevo. Si un cambio añade una variable de entorno, una herramienta o un paso, se apunta aquí en ese mismo cambio.

## Qué hace falta

- Node 22.22 o superior y npm. Se desarrolla con Node 26 LTS; la versión que usan las comprobaciones automáticas está en `.nvmrc`.
- Git.
- Docker (en Windows, Docker Desktop), encendido: la base de datos de desarrollo es una copia local de Supabase que corre dentro.

## Arranque

```bash
npm install
npx supabase start
```

`npx supabase start` descarga la primera vez las imágenes de Supabase y tarda unos minutos. Al acabar enseña la URL y las claves de la copia local; se pueden volver a ver con `npx supabase status`.

Copia `.env.example` a `.env.local` y rellena las dos variables con esos valores. Después:

```bash
npx supabase db reset
npm run dev
```

`npx supabase db reset` crea las tablas y carga los usuarios de prueba. `npm run dev` abre la app en `http://localhost:5173`: se entra con `uno@example.com` y la contraseña `homenomicon`.

Al terminar, `npx supabase stop` para la copia local y libera el PC.

## Comandos

| Comando             | Qué hace                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`       | Arranca la app en local                                                                   |
| `npm run build`     | Comprueba los tipos y genera la versión publicable en `dist/`                             |
| `npm run preview`   | Sirve en local lo generado por `build`, con la instalación y el modo sin conexión activos |
| `npm run lint`      | Revisa el código (Oxlint) y el formato (Prettier)                                         |
| `npm run format`    | Arregla el formato                                                                        |
| `npm run typecheck` | Comprueba los tipos de TypeScript                                                         |
| `npm test`          | Pasa los tests del código (Vitest). No necesita Docker                                    |
| `npm run test:db`   | Pasa los tests de la base de datos. Necesita la copia local arrancada                     |
| `npm run db:types`  | Regenera los tipos de las tablas a partir de la copia local                               |

Los comandos de la base de datos están en [supabase/README.md](supabase/README.md).

## Variables de entorno

Se listan por nombre, nunca por valor. Van en `.env.local`, que no se sube.

| Variable                        | Qué es                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | La dirección de la API de Supabase                                                                      |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | La clave publicable de Supabase. Viaja al navegador: lo que protege los datos son los permisos por fila |

La clave secreta de Supabase no se usa en la app y no va en ningún fichero del repo.

## Publicación

Para desarrollar no hace falta. La web se publica sola: Cloudflare compila y sirve lo que llega a `main`, y da una URL de prueba a cada PR. Cómo funciona está en [docs/arquitectura.md](docs/arquitectura.md#publicación).

Quien monte su propia copia necesita una cuenta de Cloudflare y un proyecto de Supabase, y en Cloudflare:

- conectar su repo desde **Workers & Pages**, con el nombre que diga `name` en `wrangler.jsonc`;
- poner `npm run build` como comando de compilación;
- añadir las dos variables de arriba como variables de compilación, con los valores de su proyecto de Supabase.

## Qué leer primero

- `README.md`: qué es y en qué estado está.
- `CLAUDE.md`: las normas de trabajo, para personas y para agentes de IA.
- `docs/arquitectura.md`: cómo funciona hoy.
- `docs/decisiones.md`: qué se decidió, cuándo y por qué.
- `src/core/core.docs.md` y `supabase/README.md`: el núcleo y la base de datos.
- `src/modules/<modulo>/<modulo>.docs.md`: la ficha del módulo que vayas a tocar.

## Notas privadas

Si trabajas con Claude Code y quieres instrucciones solo para ti (preferencias, rutas de tu PC), ponlas en un `CLAUDE.local.md` en la raíz. Está en `.gitignore` y se carga junto a `CLAUDE.md`.

## Problemas conocidos

- **Windows, Node 24.11 a 24.13 y una ruta con letras no ASCII** (por ejemplo, una tilde en la carpeta de usuario): Node no borra ficheros con `fs.rmSync`, así que `npm run build` no vacía `dist/` y el generador de Vite deja ficheros de más. Se arregla actualizando Node.
- `npm audit` avisa de vulnerabilidades moderadas en `glob` y `minimatch`, que llegan por `workbox-build` (lo usa `vite-plugin-pwa` al compilar). No viajan al navegador. El arreglo que propone npm es una bajada de versión forzada: no se aplica.
- **La primera descarga de Supabase carga mucho el PC** durante unos minutos. Después solo arrancan los servicios que se usan; los demás están apagados en `supabase/config.jsonc`.
