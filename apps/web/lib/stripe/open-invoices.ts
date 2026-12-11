// ─────────────────────────────────────────────────────────────────────────────
// lib/stripe/open-invoices.ts
// Resumo das faturas em aberto, para dizer ao cliente o que ele deve. Puro.
// ─────────────────────────────────────────────────────────────────────────────

import { toDate } from './stripe-normalizers'

export interface StripeOpenInvoiceLike {
  created?: number | null
  amount_remaining?: number | null
  next_payment_attempt?: number | null
  hosted_invoice_url?: string | null
}

export interface OpenInvoicesSummary {
  /** Quantas faturas estão em aberto. */
  count: number
  /** Soma do que falta pagar, em centavos. */
  totalCents: number
  /** Data da fatura mais antiga — a "mensalidade de DD/MM" do aviso. */
  oldestDate: Date
  /**
   * Próxima tentativa automática no cartão. `null` quando o Stripe já fez a
   * última: a próxima coisa a acontecer é o encerramento da assinatura.
   */
  nextAttempt: Date | null
  /** Página do Stripe para pagar a fatura mais antiga, se houver. */
  payUrl: string | null
}

/**
 * `null` quando não há nada em aberto (ou nada com data e valor legíveis).
 *
 * O link de pagamento é o da fatura mais antiga: o Stripe tenta as faturas em
 * ordem, e quitar a de novembro antes da de dezembro é o que tira a
 * assinatura do atraso.
 */
export function summarizeOpenInvoices(
  invoices: StripeOpenInvoiceLike[]
): OpenInvoicesSummary | null {
  const legiveis = invoices
    .map((invoice) => ({
      invoice,
      created: toDate(invoice.created),
      amount: typeof invoice.amount_remaining === 'number' ? invoice.amount_remaining : 0,
    }))
    .filter((item): item is typeof item & { created: Date } => item.created !== null && item.amount > 0)
    .sort((a, b) => a.created.getTime() - b.created.getTime())

  if (legiveis.length === 0) return null

  const maisAntiga = legiveis[0]
  const tentativas = legiveis
    .map((item) => toDate(item.invoice.next_payment_attempt))
    .filter((date): date is Date => date !== null)
    .sort((a, b) => a.getTime() - b.getTime())

  return {
    count: legiveis.length,
    totalCents: legiveis.reduce((soma, item) => soma + item.amount, 0),
    oldestDate: maisAntiga.created,
    nextAttempt: tentativas[0] ?? null,
    payUrl: maisAntiga.invoice.hosted_invoice_url || null,
  }
}

/**
 * Dia e mês em São Paulo. Fatura e tentativa são instantes de verdade (não
 * hora de parede como `appointment_date`), então o fuso explícito é o certo:
 * getter UTC jogaria uma cobrança das 22h para o dia seguinte.
 */
export function formatBillingDate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(date)
}
