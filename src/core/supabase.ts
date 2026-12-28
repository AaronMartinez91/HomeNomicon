import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types.ts'

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL
const publishableKey: string | undefined = import.meta.env
  .VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  throw new Error(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY. Mira ONBOARDING.md.',
  )
}

export const supabase = createClient<Database>(url, publishableKey)
