import { useState, type FormEvent } from 'react'
import type { Household } from '../../core/household.ts'
import { useImprovements, type Improvement } from './improvements.reads.ts'
import {
  isStatus,
  STATUS_LABELS,
  STATUSES,
  toDraft,
  type ImprovementDraft,
} from './improvements.rules.ts'
import { useImprovementWrites } from './improvements.writes.ts'

// Pantalla provisional, sin estilo, hasta que haya diseño.
export function ImprovementsScreen({ household }: { household: Household }) {
  const improvements = useImprovements(household.id)
  const { add, change, remove } = useImprovementWrites(household.id)
  const [editingId, setEditingId] = useState<string | null>(null)

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const draft = readDraft(form)

    if (draft) add.mutate(draft, { onSuccess: () => form.reset() })
  }

  function handleSave(id: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const draft = readDraft(event.currentTarget)

    if (!draft) return
    change.mutate({ id, changes: draft })
    setEditingId(null)
  }

  return (
    <>
      <h1>Mejoras</h1>
      <form onSubmit={handleAdd}>
        <Fields />
        <button disabled={add.isPending}>Añadir</button>
      </form>
      {(add.isError || change.isError || remove.isError) && (
        <p role="alert">No se ha podido guardar.</p>
      )}
      {improvements.isError && !improvements.data && (
        <p role="alert">No se han podido leer las mejoras.</p>
      )}
      {improvements.isPending && improvements.isPaused && (
        <p role="alert">Sin conexión.</p>
      )}
      <ul>
        {improvements.data?.map((item) => (
          <li key={item.id}>
            {editingId === item.id ? (
              <form onSubmit={(event) => handleSave(item.id, event)}>
                <Fields item={item} />
                <button>Guardar</button>{' '}
                <button type="button" onClick={() => setEditingId(null)}>
                  Cancelar
                </button>
              </form>
            ) : (
              <>
                <strong>{item.title}</strong>
                {item.description && <p>{item.description}</p>}
                <p>
                  <label>
                    Estado{' '}
                    <select
                      value={item.status}
                      onChange={(event) => {
                        const status = event.target.value

                        if (isStatus(status)) {
                          change.mutate({ id: item.id, changes: { status } })
                        }
                      }}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </label>{' '}
                  <button onClick={() => setEditingId(item.id)}>Editar</button>{' '}
                  <button
                    onClick={() => {
                      if (window.confirm('¿Borrar esta mejora?')) {
                        remove.mutate(item.id)
                      }
                    }}
                  >
                    Borrar
                  </button>
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

function Fields({ item }: { item?: Improvement }) {
  return (
    <>
      <p>
        <label>
          Título <input name="title" defaultValue={item?.title} required />
        </label>
      </p>
      <p>
        <label>
          Descripción{' '}
          <textarea name="description" defaultValue={item?.description ?? ''} />
        </label>
      </p>
    </>
  )
}

function readDraft(form: HTMLFormElement): ImprovementDraft | null {
  const data = new FormData(form)

  return toDraft(String(data.get('title')), String(data.get('description')))
}
