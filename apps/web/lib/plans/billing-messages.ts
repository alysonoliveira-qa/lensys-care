// ─────────────────────────────────────────────────────────────────────────────
// lib/plans/billing-messages.ts
// Texto dos avisos de cobrança. Puro.
// ─────────────────────────────────────────────────────────────────────────────

import { formatCurrency } from '@/lib/financeiro/financeiro-normalizers'
import { formatBillingDate, type OpenInvoicesSummary } from '@/lib/stripe/open-invoices'

export interface BillingMessage {
  titulo: string
  complemento: string
}

/**
 * Aviso de pagamento pendente. O cliente precisa saber três coisas: o que está
 * devendo, até quando, e o que acontece se não pagar. Sem o resumo do Stripe
 * (falha ou nada em aberto), cai para o texto genérico.
 *
 * O "até quando" é a próxima tentativa, não uma data de bloqueio: o Stripe não
 * expõe quando vai desistir, e prometer uma data que ele não cumpre seria pior
 * do que não dar data nenhuma.
 */
export function buildPastDueMessage(
  resumo: OpenInvoicesSummary | null,
  agora: Date = new Date()
): BillingMessage {
  if (!resumo) {
    return {
      titulo: 'Não conseguimos cobrar a mensalidade.',
      complemento:
        'Regularize o pagamento: se as novas tentativas falharem, o acesso ao sistema é suspenso.',
    }
  }

  const titulo =
    resumo.count === 1
      ? `A mensalidade de ${formatBillingDate(resumo.oldestDate)} (${formatCurrency(resumo.totalCents)}) não foi paga.`
      : `${resumo.count} mensalidades em aberto, desde ${formatBillingDate(resumo.oldestDate)} (${formatCurrency(resumo.totalCents)} no total).`

  const complemento =
    resumo.nextAttempt && resumo.nextAttempt.getTime() > agora.getTime()
      ? `Vamos tentar o cartão de novo em ${formatBillingDate(resumo.nextAttempt)}. Se não passar, o acesso ao sistema é suspenso.`
      : 'As tentativas no cartão acabaram: pague agora para não ter o acesso suspenso.'

  return { titulo, complemento }
}

export interface UltimaFalha {
  amount_cents: number
  created_at: Date
}

/**
 * Por que a assinatura foi encerrada. Com uma cobrança ainda falha no banco, dá
 * para dizer qual; sem ela (cancelamento pelo portal, ou fatura paga depois do
 * encerramento), o texto não chuta motivo.
 */
export function buildCanceledReason(ultimaFalha: UltimaFalha | null): string {
  if (!ultimaFalha) {
    return 'A assinatura foi encerrada e o acesso ao sistema está suspenso.'
  }

  return (
    `A assinatura foi encerrada porque a mensalidade de ${formatBillingDate(ultimaFalha.created_at)} ` +
    `(${formatCurrency(ultimaFalha.amount_cents)}) não foi paga, e o acesso ao sistema está suspenso.`
  )
}

/**
 * O ponto que confundiu o primeiro cliente: depois do encerramento, pagar a
 * fatura atrasada quita a dívida, mas não traz a assinatura de volta.
 */
export const CANCELED_REACTIVATION_NOTE =
  'Para voltar a usar, escolha um plano abaixo: isso abre uma assinatura nova e cobra a primeira mensalidade na hora. ' +
  'Pagar uma mensalidade atrasada depois do encerramento não reativa a assinatura.'

/** Contato para quem pagou e continua bloqueado — o caso que o texto acima não resolve. */
export const SUPPORT_EMAIL = 'alnacoretec@gmail.com'
