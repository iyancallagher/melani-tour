import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'
import { checkRateLimit, recordRateLimitHit } from '@/utils/security'

function mapTestimonialRow(row) {
  const isApproved = Boolean(row.is_approved)
  return {
    id: row.id,
    package_id: row.package_id || null,
    package_name: row.packages?.name || row.package_name || 'Wisatawan Melani Tour',
    name: row.name,
    rating: Number(row.rating) || 5,
    comment: row.comment,
    is_approved: isApproved,
    status: isApproved ? 'approved' : 'pending',
    created_at: row.created_at,
  }
}

export const useTestimonialsStore = defineStore('testimonials', () => {
  const testimonials = ref([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref(null)

  const approvedTestimonials = computed(() =>
    testimonials.value
      .filter((t) => t.is_approved)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
  )

  const pendingCount = computed(
    () => testimonials.value.filter((t) => !t.is_approved).length,
  )

  const averageRating = computed(() => {
    const list = approvedTestimonials.value
    if (!list.length) return 0
    const sum = list.reduce((acc, item) => acc + (Number(item.rating) || 0), 0)
    return (sum / list.length).toFixed(1)
  })

  async function fetchTestimonials(force = false, { approvedOnly = false } = {}) {
    if (loaded.value && !force) return testimonials.value
    loading.value = true
    error.value = null
    try {
      let query = supabase
        .from('testimonials')
        .select('id, package_id, name, rating, comment, is_approved, created_at, packages(name)')
        .order('created_at', { ascending: false })

      if (approvedOnly) {
        query = query.eq('is_approved', true)
      }

      const { data, error: sbError } = await query
      if (sbError) throw sbError

      testimonials.value = (data || []).map(mapTestimonialRow)
      loaded.value = true
      return testimonials.value
    } catch (err) {
      error.value = err.message || 'Gagal memuat ulasan.'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function submitTestimonial({ booking, rating, comment, displayName }) {
    const rl = checkRateLimit('testimonial', 3, 2 * 60 * 1000)
    if (!rl.allowed) {
      throw new Error(`Terlalu banyak pengiriman ulasan. Mohon tunggu ${rl.waitSeconds} detik lagi.`)
    }

    if (!booking) {
      throw new Error('Kode pesanan tidak ditemukan. Pastikan kode sesuai bukti booking Anda.')
    }

    if (booking.status === 'Dibatalkan') {
      throw new Error('Pesanan yang dibatalkan tidak dapat diberikan ulasan.')
    }

    const numericRating = Math.floor(Number(rating) || 0)
    if (numericRating < 1 || numericRating > 5) {
      throw new Error('Pilih rating bintang 1 sampai 5.')
    }

    const cleanComment = String(comment || '').trim()
    if (cleanComment.length < 10) {
      throw new Error('Komentar ulasan minimal 10 karakter.')
    }

    const payload = {
      package_id: booking.package_id || null,
      name: String(displayName || booking.customer_name).trim(),
      rating: numericRating,
      comment: cleanComment,
      is_approved: false,
    }

    const { error: sbError } = await supabase.from('testimonials').insert(payload)
    if (sbError) {
      throw new Error(`Gagal menyimpan ulasan: ${sbError.message}`)
    }

    recordRateLimitHit('testimonial', 2 * 60 * 1000)
    return payload
  }

  async function approve(id) {
    const { error: sbError } = await supabase
      .from('testimonials')
      .update({ is_approved: true })
      .eq('id', id)
    if (sbError) throw sbError

    const item = testimonials.value.find((t) => Number(t.id) === Number(id))
    if (item) {
      item.is_approved = true
      item.status = 'approved'
    }
  }

  async function hide(id) {
    const { error: sbError } = await supabase
      .from('testimonials')
      .update({ is_approved: false })
      .eq('id', id)
    if (sbError) throw sbError

    const item = testimonials.value.find((t) => Number(t.id) === Number(id))
    if (item) {
      item.is_approved = false
      item.status = 'pending'
    }
  }

  async function remove(id) {
    const { error: sbError } = await supabase.from('testimonials').delete().eq('id', id)
    if (sbError) throw sbError

    testimonials.value = testimonials.value.filter((t) => Number(t.id) !== Number(id))
  }

  return {
    testimonials,
    loading,
    loaded,
    error,
    approvedTestimonials,
    pendingCount,
    averageRating,
    fetchTestimonials,
    submitTestimonial,
    approve,
    hide,
    remove,
  }
})
