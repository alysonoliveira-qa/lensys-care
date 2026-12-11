import React, { Suspense } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import AccessBlockedScreen from '@/components/subscription/AccessBlockedScreen'
import BillingNotice from '@/components/subscription/BillingNotice'
import ReadOnlyNotice from '@/components/subscription/ReadOnlyNotice'
import TrialNotice from '@/components/subscription/TrialNotice'
import {
  getAuthenticatedShellData,
  getPendingAlertsCountForClinic,
} from '@/lib/authenticated-shell'
import { isReadOnlyPathWhileBlocked, PATHNAME_HEADER } from '@/lib/plans/access-block'
import { resolveBillingIssue } from '@/lib/plans/billing-status'
import { resolveTrialStatus } from '@/lib/plans/trial-status'

async function TopBarWithPendingAlerts({ clinicId }: { clinicId: string }) {
  const pendingAlertsCount = await getPendingAlertsCountForClinic(clinicId)

  return <TopBar initialPendingCount={pendingAlertsCount} />
}

export default async function AuthenticatedShellLayout({
  children,
  mainClassName = 'flex-1 min-w-0 overflow-y-auto p-4 md:p-6',
}: {
  children: React.ReactNode
  mainClassName?: string
}) {
  const shellData = await getAuthenticatedShellData()

  if (!shellData) {
    redirect('/login')
  }

  const teste = resolveTrialStatus(shellData.subscription)
  const cobranca = resolveBillingIssue(shellData.subscription)
  const isOwner = shellData.profile.role === 'OWNER'
  // Assinatura encerrada bloqueia o painel, Essencial incluído — menos a consulta
  // de pacientes, que segue em somente leitura. Pagamento pendente não bloqueia:
  // o Stripe ainda está tentando, e a faixa basta.
  const encerrada = cobranca === 'assinatura-encerrada'
  const somenteLeitura = encerrada && isReadOnlyPathWhileBlocked(headers().get(PATHNAME_HEADER))
  const bloqueado = encerrada && !somenteLeitura

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        initialAuthEmail={shellData.userEmail}
        initialClinic={{ name: shellData.profile.clinic_name }}
        initialProfile={{
          full_name: shellData.profile.full_name,
          preferred_name: shellData.profile.preferred_name,
          role: shellData.profile.role,
          clinic_id: shellData.profile.clinic_id,
          clinic: { name: shellData.profile.clinic_name },
        }}
        // Só plano e status: `stripe_subscription_id` não tem por que atravessar
        // para o payload do cliente, e a sidebar nunca precisou dele.
        initialSubscription={
          shellData.subscription
            ? { plan: shellData.subscription.plan, status: shellData.subscription.status }
            : null
        }
      />

      <div className="flex-1 flex min-w-0 flex-col overflow-hidden">
        <Suspense fallback={<TopBar initialPendingCount={0} />}>
          <TopBarWithPendingAlerts clinicId={shellData.profile.clinic_id} />
        </Suspense>

        {/* Excludentes: o teste só fala de TRIALING, a cobrança de PAST_DUE/CANCELED. */}
        <TrialNotice resolucao={teste} podeAssinar={isOwner} />
        {!encerrada && (
          <BillingNotice
            problema={cobranca}
            clinicId={shellData.profile.clinic_id}
            podeResolver={isOwner}
          />
        )}
        {somenteLeitura && <ReadOnlyNotice podeReativar={isOwner} />}

        <main className={mainClassName}>
          {bloqueado ? (
            <AccessBlockedScreen clinicId={shellData.profile.clinic_id} podeReativar={isOwner} />
          ) : children}
        </main>
      </div>
    </div>
  )
}
