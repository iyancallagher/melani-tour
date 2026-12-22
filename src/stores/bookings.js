import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { useSiteContentStore } from '@/stores/siteContent'
import { SITE_CONFIG } from '@/config/site'
import {
  formatDateID,
  formatPriceTypeLabel,
  formatRupiah,
  generateBookingCode,
  getTodayISO,
  isValidWhatsApp,
  normalizeWhatsApp,
  buildWhatsAppUrl,
} from '@/utils/format'
import { checkRateLimit, recordRateLimitHit } from '@/utils/security'

export const ORDER_STATUSES = [
  'Menunggu Konfirmasi',
  'Dikonfirmasi',
  'Selesai',
  'Dibatalkan',
]

export const PAYMENT_STATUSES = ['Belum Lunas', 'Lunas']

function mapBookingRow(row) {
  return {
    id: row.id,
    code: row.code,
    package_id: row.package_id,
    package_name: row.packages?.name || row.package_name || `Paket #${row.package_id}`,
    customer_name: row.customer_name,
    whatsapp: row.whatsapp,
    departure_date: row.departure_date,
    price_type: row.price_type || 'per_person',
    unit_price: Number(row.price) || 0,
    participants: Number(row.participants) || 1,
    total_price: Number(row.price) || 0,
    notes: row.notes || '',
    status: row.status || 'Menunggu Konfirmasi',
    payment_status: row.payment_status || 'Belum Lunas',
    created_at: row.created_at || row.departure_date,
  }
}

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref(null)

  const pendingCount = computed(
    () => bookings.value.filter((b) => b.status === 'Menunggu Konfirmasi').length,
  )

  const paidRevenue = computed(() =>
    bookings.value
      .filter((b) => b.payment_status === 'Lunas' && b.status !== 'Dibatalkan')
      .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0),
  )

  const sortedBookings = computed(() =>
    [...bookings.value].sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0)),
  )

  async function fetchBookings(force = false) {
    if (loaded.value && !force) return bookings.value
    loading.value = true
    error.value = null
    try {
      const { data, error: sbError } = await supabase
        .from('bookings')
        .select('*, packages(name)')
        .order('id', { ascending: false })

      if (sbError) throw sbError
      bookings.value = (data || []).map(mapBookingRow)
      loaded.value = true
      return bookings.value
    } catch (err) {
      error.value = err.message || 'Gagal memuat daftar pesanan.'
      throw err
    } finally {
      loading.value = false
    }
  }

  function hasBookingsForPackage(packageId) {
    return bookings.value.some((b) => Number(b.package_id) === Number(packageId))
  }

  function countBookingsForPackage(packageId) {
    return bookings.value.filter((b) => Number(b.package_id) === Number(packageId)).length
  }

  /**
   * Cek kode pesanan untuk form ulasan pelanggan.
   * Mendukung RPC `verify_booking_code` jika dibuat di Supabase, atau fallback query langsung.
   */
  async function verifyCodeRemote(code) {
    const normalized = String(code || '').trim().toUpperCase()
    if (!normalized) return null

    // 1. Cek di state lokal (jika admin atau baru dibuat)
    const localHit = bookings.value.find((b) => b.code.toUpperCase() === normalized)
    if (localHit) return localHit

    // 2. Coba RPC verify_booking_code (aman untuk RLS anon)
    const { data: rpcData, error: rpcErr } = await supabase.rpc('verify_booking_code', {
      p_code: normalized,
    })
    if (!rpcErr && rpcData) {
      const row = Array.isArray(rpcData) ? rpcData[0] : rpcData
      if (row) return mapBookingRow(row)
    }

    // 3. Fallback query langsung jika RLS SELECT diizinkan
    const { data: directData } = await supabase
      .from('bookings')
      .select('id, code, package_id, customer_name, status, packages(name)')
      .ilike('code', normalized)
      .maybeSingle()

    if (directData) return mapBookingRow(directData)
    return null
  }

  function buildBookingWhatsAppMessage(booking) {
    const lines = [
      `Halo Admin ${SITE_CONFIG.brandName}, saya ingin mengonfirmasi pemesanan paket wisata berikut:`,
      '',
      `Kode Pesanan: ${booking.code}`,
      `Nama: ${booking.customer_name}`,
      `WhatsApp: ${booking.whatsapp}`,
      `Paket: ${booking.package_name}`,
      `Tanggal Berangkat: ${formatDateID(booking.departure_date)}`,
      `Tipe Harga: ${formatPriceTypeLabel(booking.price_type)}`,
    ]

    if (booking.price_type === 'per_person' && booking.participants > 1) {
      lines.push(`Jumlah Peserta: ${booking.participants} orang`)
      lines.push(`Harga Satuan: ${formatRupiah(booking.unit_price)} / orang`)
    }

    lines.push(`Total Harga: ${formatRupiah(booking.total_price)}`)
    if (booking.notes) {
      lines.push(`Catatan: ${booking.notes}`)
    }
    lines.push('')
    lines.push('Mohon informasi ketersediaan dan instruksi pembayarannya. Terima kasih!')
    return lines.join('\n')
  }

  function buildBookingWhatsAppUrl(booking) {
    const siteContent = useSiteContentStore()
    return buildWhatsAppUrl(
      buildBookingWhatsAppMessage(booking),
      siteContent.general.whatsappAdmin || SITE_CONFIG.whatsappAdmin,
    )
  }

  async function createBooking({
    customer_name,
    whatsapp,
    pkg,
    departure_date,
    participants,
    notes,
  }) {
    const rl = checkRateLimit('booking', 4, 2 * 60 * 1000)
    if (!rl.allowed) {
      throw new Error(
        `Terlalu banyak percobaan pemesanan. Mohon tunggu ${rl.waitSeconds} detik lagi.`,
      )
    }

    const cleanName = String(customer_name || '').trim()
    if (cleanName.length < 2) {
      throw new Error('Nama lengkap minimal 2 karakter.')
    }

    if (!isValidWhatsApp(whatsapp)) {
      throw new Error('Nomor WhatsApp tidak valid. Gunakan angka format 08xxx atau 628xxx.')
    }

    if (!pkg || !pkg.is_active) {
      throw new Error('Silakan pilih paket wisata yang aktif.')
    }

    const today = getTodayISO()
    if (!departure_date || departure_date < today) {
      throw new Error('Tanggal keberangkatan tidak boleh sebelum hari ini.')
    }

    const isPerPerson = pkg.price_type !== 'per_group'
    const count = isPerPerson ? Math.max(1, Math.min(100, Math.floor(Number(participants) || 1))) : 1
    const unitPrice = Number(pkg.price) || 0
    const totalPrice = isPerPerson ? unitPrice * count : unitPrice

    const code = generateBookingCode(bookings.value.map((b) => b.code))
    const normalizedWa = normalizeWhatsApp(whatsapp)

    // Hanya kirim kolom inti sesuai schema Supabase (mahfud.md)
    const insertPayload = {
      code,
      package_id: pkg.id,
      customer_name: cleanName,
      whatsapp: normalizedWa,
      departure_date,
      price: totalPrice,
      status: 'Menunggu Konfirmasi',
      payment_status: 'Belum Lunas',
    }

    // Tidak menggunakan .select() agar tetap sukses meski RLS membatasi SELECT oleh anon
    const { error: sbError } = await supabase.from('bookings').insert(insertPayload)
    if (sbError) {
      throw new Error(`Gagal menyimpan pesanan ke database: ${sbError.message}`)
    }

    const booking = {
      id: Date.now(),
      code,
      package_id: pkg.id,
      package_name: pkg.name,
      customer_name: cleanName,
      whatsapp: normalizedWa,
      departure_date,
      price_type: isPerPerson ? 'per_person' : 'per_group',
      unit_price: unitPrice,
      participants: count,
      total_price: totalPrice,
      notes: String(notes || '').trim(),
      status: 'Menunggu Konfirmasi',
      payment_status: 'Belum Lunas',
      created_at: new Date().toISOString(),
    }

    bookings.value.unshift(booking)
    recordRateLimitHit('booking', 2 * 60 * 1000)

    return {
      booking,
      whatsappUrl: buildBookingWhatsAppUrl(booking),
    }
  }

  async function updateOrderStatus(id, status) {
    if (!ORDER_STATUSES.includes(status)) return
    const { error: sbError } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
    if (sbError) throw sbError

    const item = bookings.value.find((b) => Number(b.id) === Number(id))
    if (item) item.status = status
    return item
  }

  async function updatePaymentStatus(id, paymentStatus) {
    if (!PAYMENT_STATUSES.includes(paymentStatus)) return
    const { error: sbError } = await supabase
      .from('bookings')
      .update({ payment_status: paymentStatus })
      .eq('id', id)
    if (sbError) throw sbError

    const item = bookings.value.find((b) => Number(b.id) === Number(id))
    if (item) item.payment_status = paymentStatus
    return item
  }

  return {
    bookings,
    loading,
    loaded,
    error,
    sortedBookings,
    pendingCount,
    paidRevenue,
    fetchBookings,
    hasBookingsForPackage,
    countBookingsForPackage,
    verifyCodeRemote,
    buildBookingWhatsAppUrl,
    createBooking,
    updateOrderStatus,
    updatePaymentStatus,
  }
})
