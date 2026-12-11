import React, { Suspense } from 'react'
import { AlertTriangle } from 'lucide-react'

import type { ProblemaDeCobranca } from '@/lib/plans/billing-status'
import { buildPastDueMessage, type BillingMessage } from '@/lib/plans/billing-messages'
import { getOpenInvoicesSummary } from '@/lib/stripe/open-invoices-data'
import UpdatePaymentButton from './UpdatePaymentButton'

export interface BillingNoticeProps {
  problema: ProblemaDeCobranca
  clinicId: string
  /** Só o OWNER mexe em cobrança — para os demais a faixa informa, sem botão. */
  podeResolver: boolean
}

/**
 * Faixa de pagamento recusado. Avisa, não bloqueia: o Stripe ainda está
 * tentando cobrar. Assinatura encerrada não passa por aqui — essa vira a
 * `AccessBlockedScreen`. Quem decide o estado é `resolveBillingIssue`.
 *
 * O valor, a data e o link de pagamento vêm do Stripe ao vivo, dentro de um
 * Suspense: a página não espera por eles, e enquanto não chegam (ou se a
 * leitura falhar) a faixa mostra o texto genérico.
 */
export default function BillingNotice({ problema, clinicId, podeResolver }: BillingNoticeProps) {
  if (problema !== 'pagamento-pendente') {
    return null
  }

  const generico = (
    <PastDueBanner mensagem={buildPastDueMessage(null)} payUrl={null} podeResolver={podeResolver} />
  )

  return (
    <Suspense fallback={generico}>
      <PastDueBannerWithInvoices clinicId={clinicId} podeResolver={podeResolver} />
    </Suspense>
  )
}

async function PastDueBannerWithInvoices({
  clinicId,
  podeResolver,
}: {
  clinicId: string
  podeResolver: boolean
}) {
  const resumo = await getOpenInvoicesSummary(clinicId)

  return (
    <PastDueBanner
      mensagem={buildPastDueMessage(resumo)}
      payUrl={resumo?.payUrl ?? null}
      podeResolver={podeResolver}
    />
  )
}

function PastDueBanner({
  mensagem,
  payUrl,
  podeResolver,
}: {
  mensagem: BillingMessage
  payUrl: string | null
  podeResolver: boolean
}) {
  return (
    <div
      role="status"
      data-cy="billing-notice"
      data-estado="pagamento-pendente"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-100 md:px-6"
    >
      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />

      <span className="font-medium">{mensagem.titulo}</span>
      <span className="text-muted-foreground">{mensagem.complemento}</span>

      {podeResolver && (
        <span className="ml-auto flex flex-wrap items-center gap-2">
          {/* Pagar a fatura é o caminho direto; trocar o cartão faz o Stripe
              tentar de novo, mas só na próxima tentativa agendada. */}
          {payUrl ? (
            <a
              href={payUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cy="billing-notice-pay-now"
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Pagar agora
            </a>
          ) : null}
          <UpdatePaymentButton variant={payUrl ? 'secondary' : 'primary'} />
        </span>
      )}
    </div>
  )
}
