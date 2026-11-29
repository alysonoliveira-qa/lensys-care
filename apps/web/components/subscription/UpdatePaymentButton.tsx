'use client'

import { useState } from 'react'

/**
 * Abre o portal do Stripe direto da faixa de cobrança, onde o cliente troca o
 * cartão. Mandar para `/subscription` primeiro só acrescentaria um clique a
 * quem já está com o pagamento atrasado.
 */
export default function UpdatePaymentButton() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function openPortal() {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/stripe/portal', { method: 'POST' })
      const data = await response.json()

      if (!response.ok || !data.url) {
        setError(data.message ?? 'Não foi possível abrir o portal de cobrança.')
        setLoading(false)
        return
      }

      window.location.href = data.url
    } catch {
      setError('Não foi possível abrir o portal de cobrança.')
      setLoading(false)
    }
  }

  return (
    <span className="ml-auto flex items-center gap-2">
      {error && <span className="text-xs font-medium text-red-600">{error}</span>}
      <button
        type="button"
        onClick={openPortal}
        disabled={loading}
        data-cy="billing-notice-update-payment"
        className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {loading ? 'Abrindo...' : 'Atualizar pagamento'}
      </button>
    </span>
  )
}
