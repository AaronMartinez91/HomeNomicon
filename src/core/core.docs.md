# Núcleo

## Para qué sirve

Lo común a todos los módulos: la conexión con Supabase, la sesión de quien entra, el hogar al que pertenece y la caché de datos.

## Cómo se usa

| Fichero             | Qué da                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `supabase.ts`       | `supabase`: el único cliente de Supabase de la app. Todo lo que lee o escribe datos lo importa de aquí                   |
| `session.ts`        | `useSession()`: la sesión (`undefined` mientras no se sabe, `null` si no hay). `signIn(correo, contraseña)`, `signOut()` |
| `household.ts`      | `useHousehold()`: el hogar de quien ha entrado (`data` es `undefined` mientras no se sabe y `null` si no tiene)          |
| `cache.ts`          | `queryClient` y `persistOptions`: la caché de datos y su copia en el navegador. `clearCache()`: la vacía                 |
| `LoginScreen.tsx`   | La pantalla de entrada: correo, contraseña y **Entrar**                                                                  |
| `database.types.ts` | Los tipos de las tablas. Se genera con `npm run db:types`: no se edita a mano                                            |

`src/App.tsx` decide qué se ve: nada mientras no se sabe si hay sesión, la pantalla de entrada si no la hay y, si la hay, la cabecera (con **Salir**) y la pantalla de la dirección pedida: el menú o un apartado.

Un módulo nuevo:

1. Lee con `useQuery` y escribe con `useMutation`, de `@tanstack/react-query`, sobre `supabase`. La clave de cada lectura empieza por el nombre del módulo y lleva el `id` del hogar.
2. Exporta una pantalla que recibe `household`, y se apunta en la lista `modules` de `src/App.tsx` con su dirección y su nombre en el menú.

## Qué pasa por detrás

1. `supabase.ts` crea el cliente con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Si falta alguna, la app no arranca y lo dice en la consola.
2. `useSession()` se suscribe a los cambios de sesión del cliente. Supabase avisa nada más suscribirse con la sesión guardada en el navegador, así que no hace falta pedirla aparte.
3. `signIn` distingue tres resultados: `ok`, `invalid` (correo o contraseña incorrectos) y `failed` (cualquier otro fallo, por ejemplo sin conexión).
4. La sesión se guarda en el navegador y se renueva sola: se entra una vez por dispositivo.
5. `useHousehold()` pide los hogares sin más filtro que el borrado suave. Quien decide cuáles se ven es la base de datos, con los permisos por fila.
6. `src/main.tsx` envuelve la app en la caché (`PersistQueryClientProvider`) y en el gestor de direcciones (`BrowserRouter`). Al arrancar, la caché recupera lo guardado en el navegador; después guarda cada cambio.
7. Lo leído se vuelve a pedir al abrir una pantalla, al volver a la app y al recuperar la conexión. Sin conexión se enseña lo guardado.
8. Cuando deja de haber sesión, `App` llama a `clearCache()`.

## Datos

- Lee `households`. No escribe en ninguna tabla.
- `households` y `household_members` no se pueden crear, cambiar ni borrar desde la app: no tienen permiso de escritura. Se crean a mano en la base.
- No hay registro: los usuarios se crean a mano. Cómo se hace en local está en `supabase/README.md`.
- No usar la clave secreta de Supabase en `src/`: todo lo que hay aquí viaja al navegador.
- No guardar datos en el navegador por otra vía que la caché: es lo único que `clearCache()` borra al salir.

## Decisiones vigentes

- Se entra con correo y contraseña. No hay pantalla para recuperarla: se cambia a mano en el panel de Supabase.
- Un usuario, un hogar. La tabla de miembros admitiría varios; la app usa el más antiguo.
- La copia de la caché vive en `localStorage`, con la clave `homenomicon-cache`, y caduca a la semana.
- Sin conexión no se escribe: las escrituras se intentan siempre (`networkMode: 'always'`), fallan y la pantalla avisa.
- La pantalla de entrada, la cabecera y el menú no tienen estilo: son provisionales hasta que haya diseño.

## Trampas

- En una escritura, `onSettled` no debe devolver la relectura (`invalidateQueries`): TanStack Query espera a que termine antes de marcar el error, y sin conexión el aviso tardaría varios segundos.
- TanStack Query no mira si hay conexión al arrancar: solo se entera cuando el navegador avisa de un cambio. Si la app se abre ya sin conexión, intenta leer, falla y sigue enseñando lo guardado.
- `gcTime` no puede ser menor que `maxAge` en `cache.ts`: lo recuperado del navegador se descartaría antes de usarse.
- Si cambia una tabla, hay que regenerar `database.types.ts` en el mismo cambio.
- Las variables `VITE_*` se leen al arrancar o compilar: después de cambiar `.env.local` hay que reiniciar `npm run dev`.
