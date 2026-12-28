import { useState, type FormEvent } from 'react'
import { signIn } from './session.ts'

export function LoginScreen() {
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    setBusy(true)
    setNotice('')
    const result = await signIn(
      String(form.get('email')),
      String(form.get('password')),
    )
    setBusy(false)

    if (result === 'invalid') setNotice('Correo o contraseña incorrectos.')
    if (result === 'failed') setNotice('No se ha podido entrar.')
  }

  return (
    <main>
      <h1>HomeNomicon</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label>
            Correo{' '}
            <input name="email" type="email" autoComplete="username" required />
          </label>
        </p>
        <p>
          <label>
            Contraseña{' '}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
        </p>
        <button disabled={busy}>Entrar</button>
        {notice && <p role="alert">{notice}</p>}
      </form>
    </main>
  )
}
