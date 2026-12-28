import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from './supabase.ts'

export type SignInResult = 'ok' | 'invalid' | 'failed'

// undefined: todavía no se sabe; null: no hay sesión.
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null>()

  useEffect(() => {
    // Al suscribirse, Supabase avisa enseguida con la sesión guardada.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  return session
}

export async function signIn(
  email: string,
  password: string,
): Promise<SignInResult> {
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (!error) return 'ok'
  return error.code === 'invalid_credentials' ? 'invalid' : 'failed'
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}
