import { describe, expect, it } from 'vitest'

import { resolveBillingIssue } from '@/lib/plans/billing-status'

describe('resolveBillingIssue', () => {
  it('avisa pagamento pendente com PAST_DUE', () => {
    expect(resolveBillingIssue({ status: 'PAST_DUE' })).toBe('pagamento-pendente')
  })

  it('avisa assinatura encerrada com CANCELED', () => {
    expect(resolveBillingIssue({ status: 'CANCELED' })).toBe('assinatura-encerrada')
  })

  it.each(['ACTIVE', 'TRIALING', null])('não avisa com status %s', (status) => {
    expect(resolveBillingIssue({ status })).toBe('nenhum')
  })

  it('não avisa sem assinatura', () => {
    expect(resolveBillingIssue(null)).toBe('nenhum')
  })
})
