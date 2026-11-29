// ─────────────────────────────────────────────────────────────────────────────
// lib/plans/access-block.ts
// O que continua aberto com a assinatura encerrada.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Header com a rota da requisição, gravado pelo middleware. Existe só para o
 * layout do painel, que no App Router não recebe o pathname.
 */
export const PATHNAME_HEADER = 'x-lensys-pathname'

/**
 * Assinatura encerrada bloqueia o painel, mas a ficha clínica fica em consulta:
 * lista de pacientes e ficha de cada um, sem criar, editar nem excluir. A
 * impressão do receituário (`/exams/[id]/print`) nem passa pelo painel, então
 * segue aberta sem constar aqui.
 *
 * Decisão de 29/11/2026: o histórico do paciente é da clínica, e cortar a
 * consulta a ele por falta de pagamento pesa mais do que o bloqueio ganha.
 *
 * `/patients/new` e `/patients/[id]/edit` ficam de fora de propósito.
 */
export function isReadOnlyPathWhileBlocked(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  if (pathname === '/patients') return true

  const match = /^\/patients\/([^/]+)$/.exec(pathname)

  return match !== null && match[1] !== 'new'
}
