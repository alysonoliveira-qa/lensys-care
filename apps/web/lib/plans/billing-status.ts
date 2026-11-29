// ─────────────────────────────────────────────────────────────────────────────
// lib/plans/billing-status.ts
// Problema de cobrança de uma assinatura que já passou pelo Stripe.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Complemento de `resolveTrialStatus`: aquele cuida de quem ainda não pagou
 * nada; este, de quem assinou e parou de pagar.
 *
 * Os dois estados já eram gravados pelo webhook — `PAST_DUE` em
 * `invoice.payment_failed`, `CANCELED` em `customer.subscription.deleted` — mas
 * nada os lia. Como o acesso ao plano base não depende de status, a clínica com
 * cartão recusado seguia usando tudo sem saber de nada, e o Stripe desistia das
 * novas tentativas sem que ninguém trocasse o cartão.
 *
 * Pagamento pendente só avisa. Assinatura encerrada bloqueia o painel —
 * decisão de 29/11/2026, que vale também para o Essencial.
 */
export type ProblemaDeCobranca =
  /** Nada a dizer. */
  | 'nenhum'
  /** Cobrança recusada; o Stripe ainda está tentando de novo. */
  | 'pagamento-pendente'
  /** O Stripe encerrou a assinatura (tentativas esgotadas ou cancelamento). Bloqueia. */
  | 'assinatura-encerrada'

export interface AssinaturaParaCobranca {
  status: string | null
}

export function resolveBillingIssue(assinatura: AssinaturaParaCobranca | null): ProblemaDeCobranca {
  switch (assinatura?.status) {
    case 'PAST_DUE':
      return 'pagamento-pendente'
    // Só o webhook grava CANCELED (o cadastro nasce TRIALING), então esta linha
    // sempre é de uma clínica que já teve assinatura no Stripe.
    case 'CANCELED':
      return 'assinatura-encerrada'
    default:
      return 'nenhum'
  }
}
