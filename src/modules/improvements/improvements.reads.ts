import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../core/supabase.ts'
import { isStatus, type Status } from './improvements.rules.ts'

export type Improvement = {
  id: string
  title: string
  description: string | null
  status: Status
}

// La clave con la que la lista se guarda en la caché, una por hogar.
export const improvementsKey = (householdId: string) =>
  ['improvements', householdId] as const

// Lo más nuevo, arriba. Lo borrado no se enseña: lo excluye la app, no la base.
export async function readImprovements(
  householdId: string,
): Promise<Improvement[]> {
  const { data, error } = await supabase
    .from('improvements')
    .select('id, title, description, status')
    .eq('household_id', householdId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map((row) => ({
    ...row,
    status: isStatus(row.status) ? row.status : 'pending',
  }))
}

export function useImprovements(householdId: string) {
  return useQuery({
    queryKey: improvementsKey(householdId),
    queryFn: () => readImprovements(householdId),
  })
}
