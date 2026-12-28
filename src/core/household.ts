import { supabase } from './supabase.ts'

export type Household = { id: string; name: string }

// La app trabaja con un solo hogar por usuario: si hubiera varios, el más antiguo.
// Los permisos por fila ya limitan la lectura a los hogares de quien ha entrado.
export async function readHousehold(): Promise<Household | null> {
  const { data, error } = await supabase
    .from('households')
    .select('id, name')
    .is('deleted_at', null)
    .order('created_at')
    .limit(1)
    .maybeSingle()

  if (error) throw error
  return data
}
