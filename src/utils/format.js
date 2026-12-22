import { SITE_CONFIG } from '@/config/site'

/**
 * Format angka ke Rupiah (mis. Rp350.000)
 */
export function formatRupiah(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

/**
 * Label tipe harga paket
 */
export function formatPriceType(priceType) {
  return priceType === 'per_group' ? 'rombongan' : 'orang'
}

export function formatPriceTypeLabel(priceType) {
  return priceType === 'per_group' ? 'Per Rombongan' : 'Per Orang'
}

/**
 * Format tanggal ISO (YYYY-MM-DD) ke Bahasa Indonesia
 */
export function formatDateID(dateStr) {
  if (!dateStr) return '-'
  const date = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/**
 * Format tanggal singkat untuk tabel admin
 */
export function formatDateShort(dateStr) {
  if (!dateStr) return '-'
  const date = new Date(dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/**
 * Tanggal hari ini dalam format YYYY-MM-DD (zona waktu lokal)
 */
export function getTodayISO() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Normalisasi nomor WhatsApp ke format 62xxx (hanya angka).
 * Mengembalikan string kosong jika tidak valid.
 */
export function normalizeWhatsApp(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('62')) return digits
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('8')) return `62${digits}`
  return digits
}

/**
 * Validasi nomor WhatsApp Indonesia (min 10 digit, max 15 digit, mulai 628 atau 62)
 */
export function isValidWhatsApp(raw) {
  const normalized = normalizeWhatsApp(raw)
  return /^62\d{8,13}$/.test(normalized)
}

/**
 * Bangun URL WhatsApp dengan pesan ter-encode
 */
export function buildWhatsAppUrl(message, targetNumber = SITE_CONFIG.whatsappAdmin) {
  const phone = normalizeWhatsApp(targetNumber)
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

/**
 * Buat slug ramah URL
 */
export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

/**
 * Generate kode pesanan unik, mis. MT-20261223-482
 */
export function generateBookingCode(existingCodes = []) {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const datePart = `${y}${m}${d}`

  for (let i = 0; i < 50; i++) {
    const seq = String(Math.floor(100 + Math.random() * 900))
    const code = `MT-${datePart}-${seq}`
    if (!existingCodes.includes(code)) return code
  }
  return `MT-${datePart}-${Date.now().toString().slice(-4)}`
}
