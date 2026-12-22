<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { usePackagesStore } from '@/stores/packages'
import { useBookingsStore } from '@/stores/bookings'
import { useToastStore } from '@/stores/toast'
import {
  formatDateID,
  formatPriceType,
  formatPriceTypeLabel,
  formatRupiah,
  getTodayISO,
  isValidWhatsApp,
  normalizeWhatsApp,
} from '@/utils/format'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const packagesStore = usePackagesStore()
const bookingsStore = useBookingsStore()
const toast = useToastStore()

const today = getTodayISO()

const form = ref({
  customer_name: '',
  whatsapp: '',
  package_slug: '',
  departure_date: today,
  participants: 1,
  notes: '',
})

const errors = ref({})
const submittedResult = ref(null)
const submitting = ref(false)

onMounted(() => {
  packagesStore.fetchPackages().catch(() => {})
})

// Auto-fill paket jika diarahkan dari halaman detail (?paket=slug)
watch(
  () => route.query.paket,
  (slug) => {
    if (slug && packagesStore.activePackages.some((p) => p.slug === slug)) {
      form.value.package_slug = String(slug)
    }
  },
  { immediate: true },
)

const selectedPackage = computed(
  () => packagesStore.activePackages.find((p) => p.slug === form.value.package_slug) || null,
)

const isPerPerson = computed(() => selectedPackage.value?.price_type !== 'per_group')

const estimatedTotal = computed(() => {
  if (!selectedPackage.value) return 0
  if (isPerPerson.value) {
    return (Number(selectedPackage.value.price) || 0) * Math.max(1, Number(form.value.participants) || 1)
  }
  return Number(selectedPackage.value.price) || 0
})

function sanitizeWhatsappInput() {
  form.value.whatsapp = form.value.whatsapp.replace(/[^\d+\s-]/g, '')
}

function validate() {
  const e = {}
  if (form.value.customer_name.trim().length < 2) {
    e.customer_name = 'Masukkan nama lengkap minimal 2 karakter.'
  }
  if (!isValidWhatsApp(form.value.whatsapp)) {
    e.whatsapp = 'Masukkan nomor WhatsApp aktif (contoh: 081234567890).'
  }
  if (!selectedPackage.value) {
    e.package_slug = 'Pilih salah satu paket wisata yang tersedia.'
  }
  if (!form.value.departure_date || form.value.departure_date < today) {
    e.departure_date = 'Tanggal keberangkatan tidak boleh sebelum hari ini.'
  }
  if (isPerPerson.value && (!Number(form.value.participants) || Number(form.value.participants) < 1)) {
    e.participants = 'Jumlah peserta minimal 1 orang.'
  }
  errors.value = e
  return Object.keys(e).length === 0
}

async function handleSubmit() {
  if (!validate()) {
    toast.warning('Mohon periksa kembali data formulir pemesanan Anda.')
    return
  }

  submitting.value = true
  try {
    const result = await bookingsStore.createBooking({
      customer_name: form.value.customer_name,
      whatsapp: form.value.whatsapp,
      pkg: selectedPackage.value,
      departure_date: form.value.departure_date,
      participants: form.value.participants,
      notes: form.value.notes,
    })

    submittedResult.value = result
    toast.success(`Pesanan ${result.booking.code} berhasil disimpan!`)

    // Buka WhatsApp admin secara otomatis dengan ringkasan pesanan ter-encode
    window.open(result.whatsappUrl, '_blank', 'noopener,noreferrer')
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan pesanan.')
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  submittedResult.value = null
  form.value = {
    customer_name: '',
    whatsapp: '',
    package_slug: '',
    departure_date: today,
    participants: 1,
    notes: '',
  }
  errors.value = {}
}

function copyBookingCode() {
  if (!submittedResult.value?.booking?.code) return
  navigator.clipboard?.writeText(submittedResult.value.booking.code)
  toast.success('Kode pesanan berhasil disalin!')
}
</script>

<template>
  <section class="page-banner">
    <div class="container">
      <span class="eyebrow eyebrow-light">Booking Online</span>
      <h1>Formulir Pemesanan Paket</h1>
      <p>
        Data pesanan Anda tersimpan rapi di sistem dengan kode unik, lalu Anda langsung diarahkan ke
        WhatsApp admin untuk konfirmasi & pembayaran manual.
      </p>
    </div>
  </section>

  <section class="section section-alt">
    <div class="container">
      <!-- Confirmation View -->
      <div v-if="submittedResult" class="success-card card card-body">
        <div class="success-icon">
          <AppIcon name="check-circle" :size="36" />
        </div>
        <h2>Pesanan Berhasil Tercatat!</h2>
        <p class="text-secondary">
          Simpan kode pesanan Anda di bawah ini. Kode ini digunakan untuk konfirmasi dengan admin dan
          mengirim ulasan setelah perjalanan selesai.
        </p>

        <div class="code-box">
          <span class="code-label">Kode Pesanan Anda</span>
          <div class="code-row">
            <strong class="code-value">{{ submittedResult.booking.code }}</strong>
            <button type="button" class="btn btn-outline btn-sm" @click="copyBookingCode">
              Salin
            </button>
          </div>
        </div>

        <div class="confirm-summary">
          <div class="summary-line">
            <span>Status Pesanan</span>
            <span class="badge badge-warning">{{ submittedResult.booking.status }}</span>
          </div>
          <div class="summary-line">
            <span>Nama Pemesan</span>
            <strong>{{ submittedResult.booking.customer_name }}</strong>
          </div>
          <div class="summary-line">
            <span>WhatsApp</span>
            <strong>{{ submittedResult.booking.whatsapp }}</strong>
          </div>
          <div class="summary-line">
            <span>Paket Wisata</span>
            <strong>{{ submittedResult.booking.package_name }}</strong>
          </div>
          <div class="summary-line">
            <span>Tanggal Berangkat</span>
            <strong>{{ formatDateID(submittedResult.booking.departure_date) }}</strong>
          </div>
          <div class="summary-line">
            <span>Skema Harga</span>
            <strong>{{ formatPriceTypeLabel(submittedResult.booking.price_type) }}</strong>
          </div>
          <div v-if="submittedResult.booking.price_type === 'per_person'" class="summary-line">
            <span>Jumlah Peserta</span>
            <strong>{{ submittedResult.booking.participants }} orang</strong>
          </div>
          <div class="summary-line total">
            <span>Total Harga</span>
            <strong>{{ formatRupiah(submittedResult.booking.total_price) }}</strong>
          </div>
        </div>

        <div class="success-actions">
          <a
            :href="submittedResult.whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-whatsapp btn-lg"
          >
            <AppIcon name="message-circle" :size="20" />
            Buka WhatsApp Admin
          </a>
          <button type="button" class="btn btn-outline btn-lg" @click="resetForm">
            Buat Pesanan Baru
          </button>
        </div>
        <p class="form-hint" style="text-align: center">
          Jika tab WhatsApp tidak terbuka otomatis karena popup blocker, klik tombol hijau di atas.
        </p>
      </div>

      <!-- Booking Form -->
      <div v-else class="booking-layout">
        <form class="card card-body booking-form" novalidate @submit.prevent="handleSubmit">
          <div class="form-header">
            <h2>Data Pemesan & Perjalanan</h2>
            <p class="text-secondary" style="font-size: 0.9rem">
              Lengkapi data dengan benar agar admin mudah menghubungi Anda.
            </p>
          </div>

          <div class="form-group">
            <label for="customer_name" class="form-label">
              Nama Lengkap <span class="req">*</span>
            </label>
            <input
              id="customer_name"
              v-model="form.customer_name"
              type="text"
              class="form-control"
              :class="{ 'is-invalid': errors.customer_name }"
              placeholder="Contoh: Rina Marlina"
              autocomplete="name"
            />
            <span v-if="errors.customer_name" class="form-error">{{ errors.customer_name }}</span>
          </div>

          <div class="form-group">
            <label for="whatsapp" class="form-label">
              Nomor WhatsApp Aktif <span class="req">*</span>
            </label>
            <input
              id="whatsapp"
              v-model="form.whatsapp"
              type="tel"
              inputmode="numeric"
              class="form-control"
              :class="{ 'is-invalid': errors.whatsapp }"
              placeholder="Contoh: 081234567890"
              @input="sanitizeWhatsappInput"
            />
            <span v-if="errors.whatsapp" class="form-error">{{ errors.whatsapp }}</span>
            <span v-else-if="form.whatsapp" class="form-hint">
              Akan disimpan dalam format internasional: <strong>{{ normalizeWhatsApp(form.whatsapp) }}</strong>
            </span>
          </div>

          <div class="form-group">
            <label for="package_slug" class="form-label">
              Pilih Paket Wisata <span class="req">*</span>
            </label>
            <select
              id="package_slug"
              v-model="form.package_slug"
              class="form-control"
              :class="{ 'is-invalid': errors.package_slug }"
            >
              <option value="" disabled>-- Pilih paket wisata --</option>
              <option v-for="pkg in packagesStore.activePackages" :key="pkg.id" :value="pkg.slug">
                {{ pkg.name }} — {{ formatRupiah(pkg.price) }} / {{ formatPriceType(pkg.price_type) }}
              </option>
            </select>
            <span v-if="errors.package_slug" class="form-error">{{ errors.package_slug }}</span>
          </div>

          <div class="form-row-2">
            <div class="form-group">
              <label for="departure_date" class="form-label">
                Tanggal Keberangkatan <span class="req">*</span>
              </label>
              <input
                id="departure_date"
                v-model="form.departure_date"
                type="date"
                :min="today"
                class="form-control"
                :class="{ 'is-invalid': errors.departure_date }"
              />
              <span v-if="errors.departure_date" class="form-error">{{ errors.departure_date }}</span>
            </div>

            <div v-if="selectedPackage && isPerPerson" class="form-group">
              <label for="participants" class="form-label">
                Jumlah Peserta (Orang) <span class="req">*</span>
              </label>
              <input
                id="participants"
                v-model.number="form.participants"
                type="number"
                min="1"
                max="100"
                class="form-control"
                :class="{ 'is-invalid': errors.participants }"
              />
              <span v-if="errors.participants" class="form-error">{{ errors.participants }}</span>
            </div>

            <div v-else-if="selectedPackage && !isPerPerson" class="form-group">
              <span class="form-label">Skema Harga Paket</span>
              <div class="flat-price-info">
                <AppIcon name="users" :size="17" />
                <span>Harga tetap <strong>per rombongan</strong></span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label for="notes" class="form-label">Catatan Tambahan (Opsional)</label>
            <textarea
              id="notes"
              v-model="form.notes"
              class="form-control"
              rows="3"
              placeholder="Contoh: Lokasi penjemputan, jumlah anak, atau permintaan khusus..."
            />
          </div>

          <button type="submit" class="btn btn-accent btn-lg btn-block" :disabled="submitting">
            <AppIcon name="message-circle" :size="20" />
            {{ submitting ? 'Menyimpan Pesanan...' : 'Simpan & Lanjut ke WhatsApp' }}
          </button>
        </form>

        <!-- Summary Sidebar -->
        <aside class="summary-sidebar">
          <div class="card card-body summary-card">
            <h3>Ringkasan Pesanan</h3>

            <template v-if="selectedPackage">
              <div class="summary-pkg">
                <img
                  :src="selectedPackage.photos?.[0]?.url || selectedPackage.photos?.[0]?.path || '/images/susur-mahakam.jpg'"
                  :alt="selectedPackage.name"
                  class="summary-thumb"
                />
                <div>
                  <span class="badge badge-primary" style="margin-bottom: 6px">
                    {{ formatPriceTypeLabel(selectedPackage.price_type) }}
                  </span>
                  <strong>{{ selectedPackage.name }}</strong>
                  <span class="summary-pkg-sub">{{ selectedPackage.duration }}</span>
                </div>
              </div>

              <div class="summary-rows">
                <div class="summary-line">
                  <span>Harga Paket</span>
                  <strong>
                    {{ formatRupiah(selectedPackage.price) }} /
                    {{ formatPriceType(selectedPackage.price_type) }}
                  </strong>
                </div>
                <div v-if="isPerPerson" class="summary-line">
                  <span>Jumlah Peserta</span>
                  <strong>{{ Math.max(1, Number(form.participants) || 1) }} orang</strong>
                </div>
                <div class="summary-line">
                  <span>Tanggal Berangkat</span>
                  <strong>{{ formatDateID(form.departure_date) }}</strong>
                </div>
                <div class="summary-line total">
                  <span>Estimasi Total</span>
                  <strong>{{ formatRupiah(estimatedTotal) }}</strong>
                </div>
              </div>
            </template>

            <div v-else class="summary-empty">
              <AppIcon name="compass" :size="28" />
              <p>Pilih paket wisata terlebih dahulu untuk melihat rincian estimasi harga.</p>
            </div>

            <div class="info-box">
              <AppIcon name="info" :size="17" />
              <span>
                Harga disalin saat pemesanan sehingga tidak berubah bila harga paket diperbarui di
                kemudian hari.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.booking-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: start;
}

@media (min-width: 1024px) {
  .booking-layout {
    grid-template-columns: 1.35fr 0.85fr;
  }
}

.booking-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-header h2 {
  font-size: 1.3rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.flat-price-info {
  height: 45px;
  padding: 0 14px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

@media (min-width: 1024px) {
  .summary-sidebar {
    position: sticky;
    top: calc(var(--header-height) + 20px);
  }
}

.summary-card h3 {
  font-size: 1.12rem;
  font-weight: 800;
  margin-bottom: 16px;
}

.summary-pkg {
  display: flex;
  gap: 14px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border);
}

.summary-thumb {
  width: 90px;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.summary-pkg strong {
  display: block;
  font-size: 0.96rem;
  line-height: 1.3;
}

.summary-pkg-sub {
  display: block;
  font-size: 0.8rem;
  color: var(--color-text-muted);
  margin-top: 3px;
}

.summary-rows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 0;
}

.summary-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.9rem;
  color: var(--color-text-secondary);
}

.summary-line strong {
  color: var(--color-text);
  text-align: right;
}

.summary-line.total {
  margin-top: 6px;
  padding-top: 12px;
  border-top: 1.5px dashed var(--color-border-strong);
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text);
}

.summary-line.total strong {
  font-size: 1.28rem;
  color: var(--color-primary);
}

.summary-empty {
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
}

.info-box {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-alt);
  color: var(--color-text-secondary);
  font-size: 0.82rem;
  line-height: 1.5;
}

.info-box svg {
  color: var(--color-primary);
  flex-shrink: 0;
  margin-top: 2px;
}

/* Confirmation card */
.success-card {
  max-width: 680px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.success-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto;
  border-radius: var(--radius-full);
  background: var(--color-success-bg);
  color: var(--color-success);
  display: flex;
  align-items: center;
  justify-content: center;
}

.success-card h2 {
  font-size: 1.6rem;
  font-weight: 800;
}

.code-box {
  background: var(--color-primary-soft);
  border: 1.5px dashed var(--color-primary);
  border-radius: var(--radius-md);
  padding: 16px 20px;
}

.code-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-primary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: 6px;
}

.code-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.code-value {
  font-size: 1.45rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--color-primary-dark);
}

.confirm-summary {
  text-align: left;
  background: var(--color-bg-alt);
  border-radius: var(--radius-md);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.success-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}
</style>
