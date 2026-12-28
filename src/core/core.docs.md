# Núcleo

## Para qué sirve

Lo común a todos los módulos. Hoy: la conexión con Supabase, la sesión de quien entra y el hogar al que pertenece.

## Cómo se usa

| Fichero             | Qué da                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `supabase.ts`       | `supabase`: el único cliente de Supabase de la app. Todo lo que lee o escribe datos lo importa de aquí                   |
| `session.ts`        | `useSession()`: la sesión (`undefined` mientras no se sabe, `null` si no hay). `signIn(correo, contraseña)`, `signOut()` |
| `household.ts`      | `readHousehold()`: el hogar de quien ha entrado, o `null` si no tiene                                                    |
| `LoginScreen.tsx`   | La pantalla de entrada: correo, contraseña y **Entrar**                                                                  |
| `database.types.ts` | Los tipos de las tablas. Se genera con `npm run db:types`: no se edita a mano                                            |

`src/App.tsx` decide qué se ve: nada mientras no se sabe si hay sesión, la pantalla de entrada si no la hay y, si la hay, el nombre del hogar con el botón **Salir**.

## Qué pasa por detrás

1. `supabase.ts` crea el cliente con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Si falta alguna, la app no arranca y lo dice en la consola.
2. `useSession()` se suscribe a los cambios de sesión del cliente. Supabase avisa nada más suscribirse con la sesión guardada en el navegador, así que no hace falta pedirla aparte.
3. `signIn` distingue tres resultados: `ok`, `invalid` (correo o contraseña incorrectos) y `failed` (cualquier otro fallo, por ejemplo sin conexión).
4. La sesión se guarda en el navegador y se renueva sola: se entra una vez por dispositivo.
5. `readHousehold()` pide los hogares sin más filtro que el borrado suave. Quien decide cuáles se ven es la base de datos, con los permisos por fila.

## Datos

- Lee `households`. No escribe en ninguna tabla.
- `households` y `household_members` no se pueden crear, cambiar ni borrar desde la app: no tienen permiso de escritura. Se crean a mano en la base.
- No hay registro: los usuarios se crean a mano. Cómo se hace en local está en `supabase/README.md`.
- No usar la clave secreta de Supabase en `src/`: todo lo que hay aquí viaja al navegador.

## Decisiones vigentes

- Se entra con correo y contraseña. No hay pantalla para recuperarla: se cambia a mano en el panel de Supabase.
- Un usuario, un hogar. La tabla de miembros admitiría varios; la app usa el más antiguo.
- La pantalla de entrada y la de después de entrar no tienen estilo: son provisionales hasta que haya diseño.

## Trampas

- Sin conexión la sesión se mantiene, pero el hogar no se lee: todavía no hay caché de datos. Llega con el primer módulo.
- Si cambia una tabla, hay que regenerar `database.types.ts` en el mismo cambio.
- Las variables `VITE_*` se leen al arrancar o compilar: después de cambiar `.env.local` hay que reiniciar `npm run dev`.
