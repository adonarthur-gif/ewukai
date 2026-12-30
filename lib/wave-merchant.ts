// No redirects, custom query parameters or alternate hosts for static CI codes.
export function waveMerchantId(link: string) {
  if (/\s/.test(link)) return null
  return /^https:\/\/pay\.wave\.com\/m\/(M_ci_[A-Za-z0-9_-]{4,80})\/c\/ci\/(?:\?src=p)?$/.exec(link)?.[1] ?? null
}

export function payableInvoice(invoice?: {
  status?: string | null
  invoice_number?: string | null
  total_xof?: number | string | null
} | null) {
  const amount = Number(invoice?.total_xof)
  return invoice?.status === 'open' && !!invoice.invoice_number?.trim()
    && Number.isSafeInteger(amount) && amount > 0
}

// Bind subscription checkout to the supplied PDF without publishing the
// merchant link in the public repository. Rotation requires a new review.
export async function matchesSubscriptionQr(link: string, beneficiary: string, destination: string) {
  if (!waveMerchantId(link)) return false
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([link, beneficiary, destination])))
  return Buffer.from(digest).toString('hex') === '8a7d1be484473297a4b6218373703faa7c8e43b28cc025460a278fc9c4822146'
}
