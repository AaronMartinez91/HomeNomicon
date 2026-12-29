# CLAUDE.md

HomeNomicon: web instalable para dos personas que apunta cosas del hogar. Proyecto personal, de código abierto.

## El repo es público

- Nunca entran secretos, claves privadas, datos reales, fotos ni nombres de personas: ni en código, ni en tests, ni en commits, ni en documentación. Los ejemplos usan datos inventados.
- Las variables de entorno se documentan por nombre en `ONBOARDING.md`, nunca por valor. Los `.env*` están en `.gitignore`.
- Las notas y preferencias privadas de quien trabaja aquí van en `CLAUDE.local.md`, que no se sube.

## Conducta

1. Piensa antes de programar: di lo que supones; si hay dos lecturas, enséñalas; si hay algo más simple, dilo.
2. Lo mínimo que resuelve: nada que no se haya pedido ni abstracciones para un solo uso.
3. Toca solo lo necesario: no mejores lo de al lado; si ves algo, avisa.
4. Define cómo se comprueba antes de empezar, y compruébalo.

## Tecnología

- Web instalable (PWA): React + TypeScript + Vite. Datos, usuarios y fotos: Supabase. Alojamiento: Cloudflare Workers, que publica solo desde GitHub.
- No se ha elegido librería visual: no añadas ninguna hasta que se decida el diseño.

## Estructura

- Núcleo y módulos. Un módulo es una carpeta `src/modules/<modulo>/` con sus pantallas, sus lecturas, sus escrituras y sus reglas con test al lado. Un módulo no importa de otro: lo común va a `src/core/`.
- Sin ficheros `index.ts` ni reexportaciones.
- Código y tablas en inglés; interfaz, documentación y commits en español.

## Documentación

- El repo se explica solo: cualquier persona o agente tiene que poder entender cada parte sin preguntar. Antes de tocar una parte, lee su documento.
- `docs/arquitectura.md`: cómo funciona el conjunto hoy. `docs/decisiones.md`: qué se decidió, cuándo y por qué. `supabase/README.md`: la base de datos.
- Cada módulo tiene su ficha junto al código, `src/modules/<modulo>/<modulo>.docs.md`, y el núcleo la suya, `src/core/core.docs.md`: para qué sirve, cómo se usa, qué pasa por detrás, datos (tablas que usa y qué no usar), decisiones vigentes y trampas.
- Los documentos dicen solo lo vigente. Si un cambio altera lo que dice uno, se actualiza en el mismo cambio. Un test comprueba que cada módulo tiene su ficha.

## Diseño

- Los diseños se hacen en artefactos de Claude, no en Figma, y siempre dobles: escritorio y móvil.

## Datos (28-12-2026)

- Todo cuelga de un hogar. Toda tabla nace con permisos por fila (RLS), `id` UUID creado en el cliente, `updated_at` y `deleted_at` (borrado suave).
- El servidor es la fuente de verdad; lo local es caché.
- La base solo cambia con migraciones en `supabase/migrations/`. Las reglas de toda tabla y los comandos están en `supabase/README.md`: léelo antes de tocar la base.
- Se desarrolla contra la copia local de Supabase. La CLI no se usa con `--remote` salvo petición expresa de quien manda en el repo.

## Después de cada cambio

- `npm run lint`, `npm run typecheck` y `npm test`, los tres en verde.
- Si el cambio toca `supabase/`: además `npm run test:db` en verde, y `npm run db:types` si cambia alguna tabla. Los dos necesitan la copia local arrancada. `test:db` pasa también en cada PR.

## Git

- `main` es lo publicado y está protegida: no admite subidas directas. Una rama por cambio, con PR aunque trabaje uno solo: la PR pasa las comprobaciones (`.github/workflows/ci.yml`) y da la URL de prueba para el móvil.
- Commits `tipo(zona): qué cambia`, con `feat`, `fix`, `refactor`, `style`, `perf`, `docs` o `test`. Sin `chore`.
