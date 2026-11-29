import React from 'react'
import Link from 'next/link'
import { Lock } from 'lucide-react'

/**
 * Faixa das páginas que seguem abertas em somente leitura com a assinatura
 * encerrada. O link vai para `/subscription`, que mostra a tela de bloqueio com
 * os planos — é de lá que o OWNER reativa.
 */
export default function ReadOnlyNotice({ podeReativar }: { podeReativar: boolean }) {
  return (
    <div
      role="status"
      data-cy="read-only-notice"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-900 dark:text-amber-100 md:px-6"
    >
      <Lock className="h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />

      <span className="font-medium">Assinatura encerrada.</span>
      <span className="text-muted-foreground">
        As fichas seguem disponíveis para consulta e impressão, sem edição.
      </span>

      {podeReativar ? (
        <Link
          href="/subscription"
          className="ml-auto rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Reativar assinatura
        </Link>
      ) : null}
    </div>
  )
}
