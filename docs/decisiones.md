# Decisiones

Qué se decidió, cuándo y por qué. Sirve para no volver a discutir a ciegas lo ya decidido: quien quiera cambiar algo sabe qué razones tiene que rebatir.

Cada decisión dice qué se eligió, por qué y qué se descartó. Si una decisión cambia, se reescribe su entrada con la fecha nueva; aquí solo está lo vigente.

## Producto

### Una app para dos personas de un mismo hogar (27-12-2026)

Apunta cosas de casa que hoy dependen de la memoria. Lo que cambia una persona lo ve la otra. Tiene que ser sencilla, gratuita y de código abierto, con los datos fuera del repo.

### Varios apartados en una sola app (27-12-2026)

Cada apartado (compra, compras grandes, pedidos, productos probados, regalos, mejoras, datos de casa) es un módulo independiente sobre una base común. Añadir uno no toca los demás.

### Orden de construcción (27-12-2026)

Esqueleto, mejoras, compra, productos probados, pedidos, compras grandes, regalos y datos de casa. «Mejoras» va primero porque es el módulo más simple y sirve para estrenar la base común.

### Mejoras: una lista de ideas para la propia app (29-12-2026)

Cada mejora tiene título, descripción opcional y estado: Pendiente, Hecha o Descartada. Cualquiera del hogar cambia o borra cualquiera, no se guarda quién la apuntó y lo más nuevo va arriba.

- **Por qué:** descartar una idea no es lo mismo que hacerla, y conviene que quede apuntado.
- **Descartado:** solo dos estados. Fotos, comentarios, prioridad y orden a mano no entran: pertenecen a otros apartados.

## Tecnología

### Web instalable (PWA) en vez de app nativa (27-12-2026)

- **Por qué:** una sola base de código para Android, iPhone y ordenador; se actualiza sola; no pasa por tiendas ni cuotas.
- **Descartado:** nativa solo para Android. Ganaba widget, avisos locales y sincronización con la app cerrada, pero perdía la actualización automática, el ordenador y el iPhone.

### Supabase para datos, usuarios y fotos (27-12-2026)

- **Por qué:** su plan gratuito cubre una base Postgres, usuarios, ficheros y tiempo real, y los permisos por fila permiten que el código sea público sin exponer datos.
- **Descartado:** guardar la base de datos en el propio móvil con copias periódicas. Queda como posible evolución: una copia completa en cada móvil con Supabase de punto de encuentro.

### React + TypeScript + Vite (27-12-2026)

- **Por qué:** es la combinación más documentada para una web de este tamaño, y Vite da la compilación y el plugin de PWA sin configuración propia.

### Oxlint y TypeScript 7 (27-12-2026)

- **Por qué:** es lo que genera hoy la plantilla oficial de Vite, y deja todas las piezas en su última versión.
- **Descartado:** ESLint con `typescript-eslint`, que en esa fecha solo admitía TypeScript por debajo de 6.1.

### Sin librería visual hasta que haya diseño (27-12-2026)

No se añade ninguna librería de componentes ni de estilos hasta decidir el diseño.

### TanStack Query para leer y escribir datos (29-12-2026)

Todos los módulos leen y escriben con TanStack Query. Su caché se guarda en el navegador (`localStorage`) una semana como mucho y se borra al salir.

- **Por qué:** da hecho lo que necesitan todos los módulos: caché, refresco al volver a la app, estados de carga y de error, y lectura sin conexión.
- **Descartado:** código propio en el núcleo.

### React Router para las direcciones (29-12-2026)

Cada pantalla tiene su dirección.

- **Por qué:** en la app instalada en Android, el botón atrás cierra la app si las pantallas no tienen dirección propia. Además, una pantalla se puede abrir o recargar directamente.
- **Descartado:** código propio, y no tener direcciones.

### Cloudflare Workers para publicar (29-12-2026)

La web son ficheros estáticos servidos por Cloudflare Workers, y Workers Builds los compila y publica desde GitHub.

- **Por qué:** gratis, con HTTPS y una URL de prueba por cada rama, que es lo que hace falta para probar la instalación en el móvil.
- **Descartado:** Cloudflare Pages, que era la elección del 27-12-2026. La propia documentación de Cloudflare manda a Workers los proyectos nuevos conectados a GitHub.

### Publicar antes de construir los módulos (29-12-2026)

La publicación se monta con la app todavía vacía: una pantalla de entrada y el nombre del hogar.

- **Por qué:** un móvil solo instala la app desde una dirección con HTTPS, así que es la única forma de probar cada módulo donde se va a usar. Y un fallo de publicación se arregla mejor con cuatro ficheros que con seis módulos.
- **Descartado:** publicar al final. Lo que se ve mientras tanto es una pantalla de entrada sin diseño, que sin cuenta no deja pasar.

## Datos

### Tablas preparadas para sincronizar (27-12-2026)

Todo cuelga de un hogar. Cada tabla lleva permisos por fila, `id` UUID creado en el cliente, `updated_at` y `deleted_at` (borrado suave). El servidor es la fuente de verdad y lo local es caché.

- **Por qué:** permite leer sin conexión desde el principio y añadir escritura sin conexión más adelante sin rehacer las tablas.

### Sin conexión: leer desde el principio, escribir se decidirá (27-12-2026)

La lectura sin conexión entra desde el principio: se enseña lo último leído. Escribir sin conexión no se puede: el intento falla y la pantalla avisa. Si también se podrá marcar y editar sin conexión se decidirá después de usar de verdad la lista de la compra.

### Base de desarrollo en local (28-12-2026)

Se desarrolla contra una copia local de Supabase en Docker, que se reconstruye entera desde `supabase/migrations/` y `supabase/seed.sql`. Solo arrancan los servicios que se usan.

- **Por qué:** los cambios de tablas se prueban sin tocar datos reales, y cualquiera que copie el repo tiene la misma base con dos comandos.
- **Descartado:** desarrollar contra el proyecto real.

### En la base real, las migraciones se aplican a mano (29-12-2026)

El proyecto real de Supabase recibe cada migración a mano, en su editor de SQL, de quien mantiene el repo. Supabase no está conectado a GitHub y la CLI no se usa contra él.

- **Por qué:** lo que cambia la base con los datos de verdad lo lee una persona antes de aplicarlo.
- **Descartado:** que Supabase aplique solo las migraciones al llegar a `main`, y `supabase db push`.
- **Consecuencia:** Supabase no guarda el historial de migraciones aplicadas. Si algún día se usa `db push`, antes hay que marcar las ya aplicadas con `supabase migration repair --status applied`.

### Registro cerrado y entrada con contraseña (28-12-2026)

No hay registro: los usuarios, el hogar y sus miembros se crean a mano. Se entra con correo y contraseña.

- **Por qué:** la app es para un hogar concreto. Con el registro cerrado, la clave pública que lleva la app no sirve para crear cuentas.
- **Descartado:** el enlace por correo, que depende de que el correo llegue, y la cuenta de Google, que obliga a dar de alta la app en otro servicio.

### Permisos explícitos y una función común para el hogar (28-12-2026)

Cada tabla quita todos los permisos a quien no ha entrado y a quien sí, y concede solo los que la app necesita. Las políticas de permisos por fila preguntan por el hogar con `private.my_household_ids()`.

- **Por qué:** no depende de los permisos que Supabase dé por defecto a las tablas nuevas, y la regla «¿es de mi hogar?» está escrita una sola vez.

### Tests de la base aparte de los del código (28-12-2026)

Los permisos por fila se comprueban con tests dentro de la base (`npm run test:db`), que necesitan Docker. `npm test` sigue sin necesitarlo.

- **Por qué:** que cada hogar vea solo lo suyo es lo que permite que el código sea público; tiene que vigilarlo un test. Separarlos deja las comprobaciones rápidas sin dependencias.

## Repo

### Código público, datos privados (27-12-2026)

En el repo no entran secretos, datos reales, fotos ni nombres de personas.

### Licencia MIT (27-12-2026)

- **Por qué:** corta y permisiva; cualquiera puede copiar el código y cambiarlo en su copia.
- **Descartado:** AGPL-3.0, que obliga a publicar los cambios a quien lo ofrezca modificado.

### Idiomas (27-12-2026)

Código y tablas en inglés; interfaz, documentación y commits en español.

### Documentación dentro del repo (27-12-2026)

`docs/arquitectura.md`, este documento y una ficha por módulo junto a su código. Los documentos dicen solo lo vigente y se actualizan en el mismo cambio que los altera.

- **Por qué:** cualquier persona o agente de IA tiene que poder entender cada parte sin preguntar.

### Diseño en artefactos de Claude, doble (27-12-2026)

Los diseños se hacen en artefactos de Claude, no en Figma, y cada pantalla se diseña para escritorio y para móvil.

### Comprobaciones automáticas y `main` protegida (28-12-2026)

GitHub pasa lint, tipos, tests, compilación y los tests de la base de datos en cada PR. A `main` solo se llega por PR y con esas comprobaciones en verde; no admite subidas directas. Cada PR entra como un solo commit y no necesita la aprobación de otra persona.

- **Por qué:** lo que se publica sale de `main`, así que lo que entra tiene que estar comprobado en una máquina limpia y no solo en el PC de quien lo escribió. Los tests de la base van incluidos porque son los que vigilan los permisos por fila.
- **Descartado:** cumplir la norma a mano, sin que GitHub la exija; pasar los tests de la base solo en el PC; exigir una aprobación, porque quienes mantienen el repo trabajan juntos.
