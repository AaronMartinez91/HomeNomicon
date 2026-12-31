import { useEffect, type ComponentType } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { clearCache } from './core/cache.ts'
import { useHousehold, type Household } from './core/household.ts'
import { LoginScreen } from './core/LoginScreen.tsx'
import { signOut, useSession } from './core/session.ts'
import { ImprovementsScreen } from './modules/improvements/ImprovementsScreen.tsx'

type Module = {
  path: string
  label: string
  Screen: ComponentType<{ household: Household }>
}

// Los apartados de la app. Añadir uno es añadir una línea aquí.
const modules: Module[] = [
  { path: 'mejoras', label: 'Mejoras', Screen: ImprovementsScreen },
]

function App() {
  const session = useSession()

  useEffect(() => {
    if (session === null) void clearCache()
  }, [session])

  if (session === undefined) return null
  if (session === null) return <LoginScreen />
  return <Home key={session.user.id} />
}

// Marco provisional, sin estilo, hasta que haya diseño: cabecera, menú y la
// pantalla del apartado elegido.
function Home() {
  const household = useHousehold()
  const current = household.data

  return (
    <>
      <header>
        <Link to="/">HomeNomicon</Link>
        <button onClick={() => void signOut()}>Salir</button>
      </header>
      <main>
        {current && (
          <Routes>
            <Route index element={<Menu household={current} />} />
            {modules.map(({ path, Screen }) => (
              <Route
                key={path}
                path={path}
                element={<Screen household={current} />}
              />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
        {current === null && (
          <p role="alert">Tu usuario no pertenece a ningún hogar.</p>
        )}
        {household.isError && !current && (
          <p role="alert">No se ha podido leer el hogar.</p>
        )}
        {household.isPending && household.isPaused && (
          <p role="alert">Sin conexión.</p>
        )}
      </main>
    </>
  )
}

function Menu({ household }: { household: Household }) {
  return (
    <>
      <h1>{household.name}</h1>
      <nav>
        <ul>
          {modules.map(({ path, label }) => (
            <li key={path}>
              <Link to={`/${path}`}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

export default App
