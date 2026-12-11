import React from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'

import PlanActivationCards from '@/app/dashboard/planos/PlanActivationCards'
import { prisma } from '@/lib/db'
import {
  buildCanceledReason,
  CANCELED_REACTIVATION_NOTE,
  SUPPORT_EMAIL,
} from '@/lib/plans/billing-messages'

export interface AccessBlockedScreenProps {
  clinicId: string
  /** Só o OWNER assina — os demais recebem a explicação e quem procurar. */
  podeReativar: boolean
}

/**
 * Tela que substitui qualquer página do painel quando a assinatura foi
 * encerrada no Stripe. Os planos ficam aqui mesmo, e não em `/subscription`,
 * para que reativar não dependa de a rota de planos escapar do bloqueio.
 */
export default async function AccessBlockedScreen({ clinicId, podeReativar }: AccessBlockedScreenProps) {
  // A cobrança falha mais recente explica o encerramento. Paga depois do fim
  // (status já SUCCEEDED) ela some daqui, e o texto não chuta motivo.
  const ultimaFalha = await prisma.payment.findFirst({
    where: { clinic_id: clinicId, status: 'FAILED' },
    orderBy: { created_at: 'desc' },
    select: { amount_cents: true, created_at: true },
  })

  return (
    <div className="mx-auto max-w-5xl space-y-7" data-cy="access-blocked">
      <section className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
          <Lock className="h-5 w-5" />
          <h1 className="text-xl font-bold">Sua assinatura foi encerrada</h1>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          {buildCanceledReason(ultimaFalha)} Seus dados continuam guardados.
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          {podeReativar
            ? CANCELED_REACTIVATION_NOTE
            : 'Fale com o proprietário da clínica para reativar a assinatura.'}
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Já pagou e continua vendo esta tela? Escreva para{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Assinatura encerrada')}`}
            className="font-semibold text-primary underline-offset-4 hover:underline"
            data-cy="access-blocked-support"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          As fichas dos pacientes seguem disponíveis para consulta e impressão.{' '}
          <Link href="/patients" className="font-semibold text-primary underline-offset-4 hover:underline">
            Consultar fichas
          </Link>
        </p>
      </section>

      {podeReativar ? <PlanActivationCards currentPlan={null} canManagePlan /> : null}
    </div>
  )
}
