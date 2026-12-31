import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../core/supabase.ts'
import { improvementsKey, type Improvement } from './improvements.reads.ts'
import type { ImprovementDraft, Status } from './improvements.rules.ts'

export type ImprovementChanges = Partial<ImprovementDraft & { status: Status }>

// El id lo crea el cliente, como en toda tabla.
export async function addImprovement(
  householdId: string,
  draft: ImprovementDraft,
): Promise<void> {
  const { error } = await supabase
    .from('improvements')
    .insert({ id: crypto.randomUUID(), household_id: householdId, ...draft })

  if (error) throw error
}

export async function changeImprovement(
  id: string,
  changes: ImprovementChanges,
): Promise<void> {
  const { error } = await supabase
    .from('improvements')
    .update(changes)
    .eq('id', id)

  if (error) throw error
}

// Borrado suave: la fila se queda en la base, marcada.
export async function removeImprovement(id: string): Promise<void> {
  const { error } = await supabase
    .from('improvements')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw error
}

export function useImprovementWrites(householdId: string) {
  const queryClient = useQueryClient()
  const queryKey = improvementsKey(householdId)
  // Salga bien o mal, la lista se vuelve a pedir: manda la base. No se espera
  // a esa lectura: si no, un fallo sin conexión tardaría en avisar.
  const onSettled = () => {
    void queryClient.invalidateQueries({ queryKey })
  }

  const add = useMutation({
    mutationFn: (draft: ImprovementDraft) => addImprovement(householdId, draft),
    onSettled,
  })

  const change = useMutation({
    mutationFn: ({
      id,
      changes,
    }: {
      id: string
      changes: ImprovementChanges
    }) => changeImprovement(id, changes),
    // El cambio se enseña al momento y se deshace si la base lo rechaza.
    onMutate: async ({ id, changes }) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<Improvement[]>(queryKey)

      queryClient.setQueryData<Improvement[]>(queryKey, (list) =>
        list?.map((item) => (item.id === id ? { ...item, ...changes } : item)),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous)
    },
    onSettled,
  })

  const remove = useMutation({ mutationFn: removeImprovement, onSettled })

  return { add, change, remove }
}
