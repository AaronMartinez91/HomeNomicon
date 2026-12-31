export const STATUSES = ['pending', 'done', 'discarded'] as const

export type Status = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<Status, string> = {
  pending: 'Pendiente',
  done: 'Hecha',
  discarded: 'Descartada',
}

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value)
}

export type ImprovementDraft = { title: string; description: string | null }

// De lo que se escribe a lo que se guarda: sin espacios sobrantes, y una
// descripción vacía es «sin descripción». Sin título no hay mejora.
export function toDraft(
  title: string,
  description: string,
): ImprovementDraft | null {
  const cleanTitle = title.trim()

  if (!cleanTitle) return null
  return { title: cleanTitle, description: description.trim() || null }
}
