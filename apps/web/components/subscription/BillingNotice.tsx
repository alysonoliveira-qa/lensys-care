import React from 'react'
import { AlertTriangle } from 'lucide-react'

import type { ProblemaDeCobranca } from '@/lib/plans/billing-status'
import UpdatePaymentButton from './UpdatePaymentButton'

export interface BillingNoticeProps {
  problema: ProblemaDeCobranca
  /** Só o OWNER mexe em cobrança — para os demais a faixa informa, sem botão. */
  podeResolver: boolean
}

/**
 * Faixa de pagamento recusado. Avisa, não bloqueia: o Stripe ainda está
 * tentando cobrar. Assinatura encerrada não passa por aqui — essa vira a
 * `AccessBlockedScreen`. Quem decide o estado é `resolveBillingIssue`.
 */
export default function BillingNotice({ problema, podeResolver }: BillingNoticeProps) {
  if (problema !== 'pagamento-pendente') {
    return null
  }

  return (
    <div
      role="status"
      data-cy="billing-notice"
      data-estado={problema}
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-100 md:px-6"
    >
      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />

      <span className="font-medium">Não conseguimos cobrar a mensalidade.</span>
      <span className="text-muted-foreground">
        Atualize a forma de pagamento para não perder o acesso.
      </span>

      {podeResolver && <UpdatePaymentButton />}
    </div>
  )
}
