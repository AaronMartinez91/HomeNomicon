import { useEffect, useState } from 'react'
import { readHousehold, type Household } from './core/household.ts'
import { LoginScreen } from './core/LoginScreen.tsx'
import { signOut, useSession } from './core/session.ts'

function App() {
  const session = useSession()

  if (session === undefined) return null
  if (session === null) return <LoginScreen />
  return <Home key={session.user.id} />
}

// Pantalla provisional hasta que haya diseño y módulos: demuestra que la sesión
// y la lectura del hogar funcionan.
function Home() {
  // undefined: leyendo; null: el usuario no tiene hogar.
  const [household, setHousehold] = useState<Household | null>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let current = true

    readHousehold().then(
      (found) => {
        if (current) setHousehold(found)
      },
      () => {
        if (current) setFailed(true)
      },
    )

    return () => {
      current = false
    }
  }, [])

  return (
    <main>
      <h1>HomeNomicon</h1>
      {household && <p>{household.name}</p>}
      {household === null && (
        <p role="alert">Tu usuario no pertenece a ningún hogar.</p>
      )}
      {failed && <p role="alert">No se ha podido leer el hogar.</p>}
      <button onClick={() => void signOut()}>Salir</button>
    </main>
  )
}

export default App
