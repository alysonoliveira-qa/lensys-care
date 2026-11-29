import { describe, expect, it } from 'vitest'

import { isReadOnlyPathWhileBlocked } from '@/lib/plans/access-block'

describe('isReadOnlyPathWhileBlocked', () => {
  it.each(['/patients', '/patients/abc-123'])('libera a consulta em %s', (path) => {
    expect(isReadOnlyPathWhileBlocked(path)).toBe(true)
  })

  it.each([
    '/patients/new',
    '/patients/abc-123/edit',
    '/exams/new',
    '/exams/abc/edit',
    '/agenda',
    '/financeiro',
    '/subscription',
    '/account',
    '/patientsx',
    '',
    null,
  ])('bloqueia %s', (path) => {
    expect(isReadOnlyPathWhileBlocked(path)).toBe(false)
  })
})
