export function normalizeWhatsAppNumber(phone?: string | null) {
  if (!phone) return ''

  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''

  if (digits.startsWith('62')) return digits
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('8')) return `62${digits}`

  return digits
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string) {
  const normalized = normalizeWhatsAppNumber(phone)
  if (!normalized) return '#'

  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}
