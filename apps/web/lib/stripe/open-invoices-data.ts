import { prisma } from '@/lib/db'
import { getStripe } from './client'
import { summarizeOpenInvoices, type OpenInvoicesSummary, type StripeOpenInvoiceLike } from './open-invoices'

/**
 * Faturas em aberto da clínica, lidas ao vivo do Stripe.
 *
 * Ao vivo de propósito: o banco não guarda link de pagamento nem a data da
 * próxima tentativa, e só a clínica com pagamento pendente chega aqui — a
 * chamada não pesa para quem está em dia. Quem chama renderiza dentro de um
 * Suspense, para a página não esperar o Stripe.
 *
 * `null` em qualquer falha: o aviso cai para o texto genérico, nunca some.
 */
export async function getOpenInvoicesSummary(clinicId: string): Promise<OpenInvoicesSummary | null> {
  try {
    const customer = await prisma.stripeCustomer.findUnique({
      where: { clinic_id: clinicId },
      select: { stripe_customer_id: true },
    })

    if (!customer) return null

    const invoices = await getStripe().invoices.list({
      customer: customer.stripe_customer_id,
      status: 'open',
      limit: 10,
    })

    return summarizeOpenInvoices(invoices.data as unknown as StripeOpenInvoiceLike[])
  } catch (error) {
    console.error(`[stripe] falha ao ler faturas em aberto da clínica ${clinicId}:`, error)
    return null
  }
}
