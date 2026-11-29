import React from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'

import PlanActivationCards from '@/app/dashboard/planos/PlanActivationCards'

export interface AccessBlockedScreenProps {
  /** Só o OWNER assina — os demais recebem a explicação e quem procurar. */
  podeReativar: boolean
}

/**
 * Tela que substitui qualquer página do painel quando a assinatura foi
 * encerrada no Stripe. Os planos ficam aqui mesmo, e não em `/subscription`,
 * para que reativar não dependa de a rota de planos escapar do bloqueio.
 */
export default function AccessBlockedScreen({ podeReativar }: AccessBlockedScreenProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-7" data-cy="access-blocked">
      <section className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
        <div className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
          <Lock className="h-5 w-5" />
          <h1 className="text-xl font-bold">Sua assinatura foi encerrada</h1>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          {podeReativar
            ? 'O acesso ao sistema fica suspenso até a assinatura ser reativada. Seus dados continuam guardados: escolha um plano abaixo para voltar a usar.'
            : 'O acesso ao sistema fica suspenso até a assinatura ser reativada. Seus dados continuam guardados. Fale com o proprietário da clínica para reativar.'}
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
