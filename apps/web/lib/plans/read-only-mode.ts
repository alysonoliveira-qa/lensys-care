import { getAuthenticatedShellData } from '@/lib/authenticated-shell'
import { resolveBillingIssue } from './billing-status'

/**
 * `true` quando a assinatura da clínica foi encerrada e as páginas liberadas
 * (ver `isReadOnlyPathWhileBlocked`) devem esconder tudo que altera dados.
 *
 * Lê o mesmo `getAuthenticatedShellData` do layout, que é memoizado por
 * requisição — chamar daqui não custa outra consulta.
 */
export async function isClinicReadOnly(): Promise<boolean> {
  const shellData = await getAuthenticatedShellData()

  return resolveBillingIssue(shellData?.subscription ?? null) === 'assinatura-encerrada'
}
