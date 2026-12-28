# Puesta en marcha

Lo necesario para arrancar el proyecto en un PC nuevo. Si un cambio añade una variable de entorno, una herramienta o un paso, se apunta aquí en ese mismo cambio.

## Qué hace falta

- Node 22.12 o superior y npm. Se desarrolla con Node 26 LTS; la versión que usan las comprobaciones automáticas está en `.nvmrc`.
- Git.

## Arranque

```bash
npm install
npm run dev
```

`npm run dev` abre la app en `http://localhost:5173`.

## Comandos

| Comando             | Qué hace                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`       | Arranca la app en local                                                                   |
| `npm run build`     | Comprueba los tipos y genera la versión publicable en `dist/`                             |
| `npm run preview`   | Sirve en local lo generado por `build`, con la instalación y el modo sin conexión activos |
| `npm run lint`      | Revisa el código (Oxlint) y el formato (Prettier)                                         |
| `npm run format`    | Arregla el formato                                                                        |
| `npm run typecheck` | Comprueba los tipos de TypeScript                                                         |
| `npm test`          | Pasa los tests (Vitest)                                                                   |

## Variables de entorno

Ninguna todavía. Cuando existan se listan aquí por nombre, nunca por valor, y se añade un `.env.example`.

## Qué leer primero

- `README.md`: qué es y en qué estado está.
- `CLAUDE.md`: las normas de trabajo, para personas y para agentes de IA.
- `docs/arquitectura.md`: cómo funciona hoy.
- `docs/decisiones.md`: qué se decidió, cuándo y por qué.

## Notas privadas

Si trabajas con Claude Code y quieres instrucciones solo para ti (preferencias, rutas de tu PC), ponlas en un `CLAUDE.local.md` en la raíz. Está en `.gitignore` y se carga junto a `CLAUDE.md`.

## Problemas conocidos

- **Windows, Node 24.11 a 24.13 y una ruta con letras no ASCII** (por ejemplo, una tilde en la carpeta de usuario): Node no borra ficheros con `fs.rmSync`, así que `npm run build` no vacía `dist/` y el generador de Vite deja ficheros de más. Se arregla actualizando Node.
- `npm audit` avisa de vulnerabilidades moderadas en `glob` y `minimatch`, que llegan por `workbox-build` (lo usa `vite-plugin-pwa` al compilar). No viajan al navegador. El arreglo que propone npm es una bajada de versión forzada: no se aplica.
