import { describe, expect, it } from 'vitest'
import {
  isStatus,
  STATUS_LABELS,
  STATUSES,
  toDraft,
} from './improvements.rules.ts'

describe('toDraft', () => {
  it('trims the title and the description', () => {
    expect(toDraft('  Modo oscuro ', '  Para la noche.  ')).toEqual({
      title: 'Modo oscuro',
      description: 'Para la noche.',
    })
  })

  it('stores an empty description as no description', () => {
    expect(toDraft('Modo oscuro', '   ')).toEqual({
      title: 'Modo oscuro',
      description: null,
    })
  })

  it('rejects an improvement without a title', () => {
    expect(toDraft('   ', 'Solo descripción')).toBeNull()
  })
})

describe('statuses', () => {
  it('has a label for every status', () => {
    expect(STATUSES.map((status) => STATUS_LABELS[status])).toEqual([
      'Pendiente',
      'Hecha',
      'Descartada',
    ])
  })

  it('recognises only the known statuses', () => {
    expect(isStatus('done')).toBe(true)
    expect(isStatus('later')).toBe(false)
  })
})
