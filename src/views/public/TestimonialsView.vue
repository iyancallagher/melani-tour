<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBookingsStore } from '@/stores/bookings'
import { useTestimonialsStore } from '@/stores/testimonials'
import { useToastStore } from '@/stores/toast'
import TestimonialCard from '@/components/public/TestimonialCard.vue'
import StarRating from '@/components/ui/StarRating.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const bookingsStore = useBookingsStore()
const testimonialsStore = useTestimonialsStore()
const toast = useToastStore()

const bookingCodeInput = ref('')
const verifiedBooking = ref(null)
const lookupError = ref('')

const rating = ref(5)
const comment = ref('')
const submitSuccess = ref(false)
const verifying = ref(false)
const submitting = ref(false)

onMounted(() => {
  testimonialsStore.fetchTestimonials(false, { approvedOnly: true }).catch(() => {})
})

const approved = computed(() => testimonialsStore.approvedTestimonials)

async function verifyCode() {
  lookupError.value = ''
  verifiedBooking.value = null
  submitSuccess.value = false

  const code = bookingCodeInput.value.trim().toUpperCase()
  if (!code) {
    lookupError.value = 'Masukkan kode pesanan Anda terlebih dahulu.'
    return
  }

  verifying.value = true
  try {
    const found = await bookingsStore.verifyCodeRemote(code)
    if (!found) {
      lookupError.value =
        'Kode pesanan tidak ditemukan atau verifikasi kode belum diaktifkan di Supabase.'
      return
    }

    if (found.status === 'Dibatalkan') {
      lookupError.value = 'Pesanan yang berstatus Dibatalkan tidak dapat diberikan ulasan.'
      return
    }

    verifiedBooking.value = found
  } catch (err) {
    lookupError.value = err.message || 'Gagal memeriksa kode pesanan.'
  } finally {
    verifying.value = false
  }
}

async function handleSubmit() {
  if (!verifiedBooking.value) {
    toast.warning('Verifikasi kode pesanan terlebih dahulu.')
    return
  }

  submitting.value = true
  try {
    await testimonialsStore.submitTestimonial({
      booking: verifiedBooking.value,
      rating: rating.value,
      comment: comment.value,
    })
    submitSuccess.value = true
    verifiedBooking.value = null
    bookingCodeInput.value = ''
    rating.value = 5
    comment.value = ''
    toast.success('Terima kasih! Ulasan Anda menunggu moderasi admin sebelum ditampilkan.')
  } catch (err) {
    toast.error(err.message || 'Gagal mengirim ulasan.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="page-banner">
    <div class="container">
      <span class="eyebrow eyebrow-light">Testimoni Pelanggan</span>
      <h1>Ulasan Terverifikasi</h1>
      <p>
        Semua ulasan berasal dari wisatawan yang memiliki kode pesanan valid dan dimoderasi oleh
        admin sebelum ditampilkan.
      </p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="rating-summary card card-body">
        <div class="rating-score">
          <strong>{{ testimonialsStore.averageRating || '5.0' }}</strong>
          <div>
            <StarRating :model-value="Math.round(Number(testimonialsStore.averageRating) || 5)" />
            <span class="text-muted" style="font-size: 0.85rem; display: block; margin-top: 3px">
              Dari {{ approved.length }} ulasan yang disetujui
            </span>
          </div>
        </div>
        <a href="#form-ulasan" class="btn btn-accent">
          Tulis Ulasan
          <AppIcon name="arrow-right" :size="16" />
        </a>
      </div>

      <div v-if="approved.length" class="grid-cards mt-4">
        <TestimonialCard v-for="item in approved" :key="item.id" :item="item" />
      </div>
      <div v-else class="empty-state mt-4">
        <p>Belum ada ulasan yang ditampilkan saat ini.</p>
      </div>
    </div>
  </section>

  <!-- Formulir Kirim Ulasan (khusus pemilik kode pesanan valid) -->
  <section id="form-ulasan" class="section section-alt">
    <div class="container">
      <div class="review-form-wrap card card-body">
        <div class="review-form-head">
          <span class="eyebrow eyebrow-primary">
            <AppIcon name="shield" :size="13" />
            Khusus Pelanggan Terverifikasi
          </span>
          <h2>Bagikan Pengalaman Anda</h2>
          <p class="text-secondary">
            Masukkan <strong>kode pesanan</strong> Anda (contoh format: <code>MT-20261222-412</code>)
            untuk memverifikasi pemesanan sebelum mengisi rating dan komentar.
          </p>
        </div>

        <div v-if="submitSuccess" class="alert-success">
          <AppIcon name="check-circle" :size="20" />
          <div>
            <strong>Ulasan berhasil dikirim!</strong>
            <p>Admin akan meninjau dan menyetujui ulasan Anda agar tampil di halaman ini.</p>
          </div>
        </div>

        <!-- Langkah 1: Verifikasi Kode Pesanan -->
        <form class="verify-row" @submit.prevent="verifyCode">
          <div class="form-group" style="flex: 1">
            <label for="booking_code" class="form-label">Kode Pesanan</label>
            <input
              id="booking_code"
              v-model="bookingCodeInput"
              type="text"
              class="form-control"
              placeholder="Contoh: MT-20261222-412"
              style="text-transform: uppercase"
            />
          </div>
          <button type="submit" class="btn btn-primary verify-btn" :disabled="verifying">
            <AppIcon name="check" :size="17" />
            {{ verifying ? 'Memeriksa...' : 'Cek Kode' }}
          </button>
        </form>
        <p v-if="lookupError" class="form-error" style="margin-top: -8px">{{ lookupError }}</p>

        <!-- Langkah 2: Form Rating & Komentar (tampil setelah kode valid) -->
        <form v-if="verifiedBooking" class="review-fields" @submit.prevent="handleSubmit">
          <div class="verified-banner">
            <AppIcon name="check-circle" :size="19" />
            <div>
              <strong>Kode terverifikasi: {{ verifiedBooking.code }}</strong>
              <span>
                {{ verifiedBooking.customer_name }} — {{ verifiedBooking.package_name }}
              </span>
            </div>
          </div>

          <div class="form-group">
            <span class="form-label">Beri Rating</span>
            <div class="rating-picker">
              <StarRating v-model="rating" interactive :size="28" />
              <span class="rating-picker-text">{{ rating }} / 5 bintang</span>
            </div>
          </div>

          <div class="form-group">
            <label for="review_comment" class="form-label">Komentar Ulasan</label>
            <textarea
              id="review_comment"
              v-model="comment"
              class="form-control"
              rows="4"
              placeholder="Ceritakan pengalaman seru Anda selama berwisata bersama Melani Tour..."
            />
          </div>

          <button type="submit" class="btn btn-accent btn-lg" :disabled="submitting">
            {{ submitting ? 'Mengirim...' : 'Kirim Ulasan' }}
            <AppIcon name="arrow-right" :size="17" />
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rating-summary {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
}

@media (min-width: 640px) {
  .rating-summary {
    flex-direction: row;
    align-items: center;
  }
}

.rating-score {
  display: flex;
  align-items: center;
  gap: 16px;
}

.rating-score strong {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--color-primary);
  line-height: 1;
}

.review-form-wrap {
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-form-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.review-form-head h2 {
  font-size: 1.45rem;
  font-weight: 800;
}

.review-form-head code {
  background: var(--color-primary-soft);
  color: var(--color-primary);
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 0.88em;
  font-weight: 700;
}

.verify-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (min-width: 640px) {
  .verify-row {
    flex-direction: row;
    align-items: flex-end;
  }
}

.verify-btn {
  height: 46px;
}

.verified-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: var(--color-success-bg);
  color: var(--color-success);
}

.verified-banner strong {
  display: block;
  font-size: 0.94rem;
}

.verified-banner span {
  font-size: 0.85rem;
  opacity: 0.9;
}

.review-fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.rating-picker {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rating-picker-text {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-text-secondary);
}

.alert-success {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-sm);
  background: var(--color-success-bg);
  color: var(--color-success);
}

.alert-success p {
  font-size: 0.88rem;
  margin-top: 2px;
}
</style>
