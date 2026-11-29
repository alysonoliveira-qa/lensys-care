import React from 'react'
import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'

import type { ProblemaDeCobranca } from '@/lib/plans/billing-status'
import UpdatePaymentButton from './UpdatePaymentButton'

export interface BillingNoticeProps {
  problema: ProblemaDeCobranca
  /** Só o OWNER mexe em cobrança — para os demais a faixa informa, sem botão. */
  podeResolver: boolean
}

const TEXTOS: Record<Exclude<ProblemaDeCobranca, 'nenhum'>, { titulo: string; complemento: string }> = {
  'pagamento-pendente': {
    titulo: 'Não conseguimos cobrar a mensalidade.',
    complemento: 'Atualize a forma de pagamento para manter a assinatura ativa.',
  },
  'assinatura-encerrada': {
    titulo: 'Sua assinatura foi encerrada.',
    complemento: 'O acesso segue liberado, mas a mensalidade não está sendo paga.',
  },
}

/**
 * Faixa de problema de cobrança. Avisa, **não bloqueia** — mesma decisão da
 * `TrialNotice`, e pelo mesmo motivo. Quem decide o estado é `resolveBillingIssue`.
 */
export default function BillingNotice({ problema, podeResolver }: BillingNoticeProps) {
  if (problema === 'nenhum') {
    return null
  }

  const texto = TEXTOS[problema]

  return (
    <div
      role="status"
      data-cy="billing-notice"
      data-estado={problema}
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-100 md:px-6"
    >
      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />

      <span className="font-medium">{texto.titulo}</span>
      <span className="text-muted-foreground">{texto.complemento}</span>

      {podeResolver &&
        (problema === 'pagamento-pendente' ? (
          <UpdatePaymentButton />
        ) : (
          <Link
            href="/subscription"
            className="ml-auto rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Reativar assinatura
          </Link>
        ))}
    </div>
  )
}
