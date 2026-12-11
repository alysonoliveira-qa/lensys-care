import { describe, expect, it } from 'vitest'

import {
  buildCanceledReason,
  buildPastDueMessage,
} from '@/lib/plans/billing-messages'
import { summarizeOpenInvoices } from '@/lib/stripe/open-invoices'

// 14/11/2026 12:00 em São Paulo.
const NOV_14 = Date.UTC(2026, 10, 14, 15) / 1000
const DEZ_14 = Date.UTC(2026, 11, 14, 15) / 1000
const AGORA = new Date(Date.UTC(2026, 10, 20, 15))

describe('summarizeOpenInvoices', () => {
  it('devolve null sem nada em aberto', () => {
    expect(summarizeOpenInvoices([])).toBeNull()
    expect(summarizeOpenInvoices([{ created: NOV_14, amount_remaining: 0 }])).toBeNull()
  })

  it('soma, usa a fatura mais antiga para data e link, e a tentativa mais próxima', () => {
    const resumo = summarizeOpenInvoices([
      { created: DEZ_14, amount_remaining: 7990, hosted_invoice_url: 'https://pay/dez', next_payment_attempt: DEZ_14 + 86400 },
      { created: NOV_14, amount_remaining: 7990, hosted_invoice_url: 'https://pay/nov', next_payment_attempt: null },
    ])

    expect(resumo).toEqual({
      count: 2,
      totalCents: 15980,
      oldestDate: new Date(NOV_14 * 1000),
      nextAttempt: new Date((DEZ_14 + 86400) * 1000),
      payUrl: 'https://pay/nov',
    })
  })
})

describe('buildPastDueMessage', () => {
  it('cai para o texto genérico sem resumo', () => {
    expect(buildPastDueMessage(null, AGORA).titulo).toBe('Não conseguimos cobrar a mensalidade.')
  })

  it('diz valor, data e próxima tentativa de uma mensalidade', () => {
    const msg = buildPastDueMessage(
      {
        count: 1,
        totalCents: 7990,
        oldestDate: new Date(NOV_14 * 1000),
        nextAttempt: new Date(Date.UTC(2026, 10, 22, 15)),
        payUrl: null,
      },
      AGORA
    )

    expect(msg.titulo).toBe('A mensalidade de 14/11 (R$ 79,90) não foi paga.')
    expect(msg.complemento).toContain('22/11')
  })

  it('avisa que as tentativas acabaram quando não há próxima', () => {
    const msg = buildPastDueMessage(
      { count: 2, totalCents: 15980, oldestDate: new Date(NOV_14 * 1000), nextAttempt: null, payUrl: null },
      AGORA
    )

    expect(msg.titulo).toBe('2 mensalidades em aberto, desde 14/11 (R$ 159,80 no total).')
    expect(msg.complemento).toContain('tentativas no cartão acabaram')
  })
})

describe('buildCanceledReason', () => {
  it('cita a mensalidade não paga quando existe', () => {
    expect(
      buildCanceledReason({ amount_cents: 7990, created_at: new Date(NOV_14 * 1000) })
    ).toContain('mensalidade de 14/11 (R$ 79,90) não foi paga')
  })

  it('não chuta motivo sem cobrança falha', () => {
    expect(buildCanceledReason(null)).not.toContain('não foi paga')
  })
})
