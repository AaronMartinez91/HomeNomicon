# Mejoras

## Para qué sirve

La lista compartida de ideas para mejorar la propia app. Cualquiera del hogar apunta una, la edita, le cambia el estado o la borra, y el resto la ve.

## Cómo se usa

Está en `/mejoras`. Arriba, el formulario para apuntar una mejora; debajo, la lista, con lo más nuevo primero.

| Fichero                      | Qué da                                                                                        |
| ---------------------------- | --------------------------------------------------------------------------------------------- |
| `ImprovementsScreen.tsx`     | La pantalla. Recibe el hogar de quien ha entrado                                              |
| `improvements.reads.ts`      | `useImprovements(hogar)`: la lista. `improvementsKey(hogar)`: su clave en la caché            |
| `improvements.writes.ts`     | `useImprovementWrites(hogar)`: `add`, `change` y `remove`                                     |
| `improvements.rules.ts`      | Los estados y sus nombres, y `toDraft`, que limpia lo escrito y rechaza una mejora sin título |
| `improvements.rules.test.ts` | Los tests de esas reglas                                                                      |

Una mejora tiene título, descripción (opcional) y estado: `pending` (Pendiente), `done` (Hecha) o `discarded` (Descartada).

## Qué pasa por detrás

1. La lista se pide a Supabase filtrada por hogar y sin lo borrado, y queda en la caché del núcleo: sin conexión se enseña la última leída.
2. Se vuelve a pedir al abrir la pantalla, al volver a la app y después de cada escritura. No hay tiempo real: lo que cambia otra persona se ve en el siguiente refresco.
3. Añadir crea la fila con un `id` generado en el navegador.
4. Cambiar el estado o el texto se enseña al momento y se deshace si la base lo rechaza.
5. Borrar marca `deleted_at`; la fila se queda en la base.

## Datos

- Tabla `improvements`. La app lee, crea y cambia; no borra de verdad.
- Solo puede escribir `id`, `household_id`, `title`, `description` y `status` al crear, y `title`, `description`, `status` y `deleted_at` al cambiar. Las fechas las pone la base, y una mejora no se puede mover de hogar.
- Los valores de `status` los limita la base con un `check`. Si se añade uno, cambian a la vez la migración y `improvements.rules.ts`.

## Decisiones vigentes

- Cualquier miembro del hogar cambia o borra cualquier mejora. No se guarda quién la apuntó.
- Tres estados y un solo orden: lo más nuevo, arriba. Sin fotos, comentarios, prioridad ni orden a mano.
- Sin conexión se lee, pero no se escribe: el intento falla y lo dice.
- La pantalla no tiene estilo: es provisional hasta que haya diseño.

## Trampas

- Las políticas de la base no filtran por `deleted_at`: es `readImprovements` quien excluye lo borrado.
- Al añadir sin conexión el formulario conserva lo escrito, pero no se guarda nada hasta que se vuelve a pulsar **Añadir** con conexión.
