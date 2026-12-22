<script setup>
import { computed, onMounted } from 'vue'
import { usePackagesStore } from '@/stores/packages'
import { useBookingsStore } from '@/stores/bookings'
import { useTestimonialsStore } from '@/stores/testimonials'
import { formatDateShort, formatRupiah } from '@/utils/format'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import StarRating from '@/components/ui/StarRating.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const packagesStore = usePackagesStore()
const bookingsStore = useBookingsStore()
const testimonialsStore = useTestimonialsStore()

onMounted(() => {
  packagesStore.fetchPackages(true).catch(() => {})
  bookingsStore.fetchBookings(true).catch(() => {})
  testimonialsStore.fetchTestimonials(true).catch(() => {})
})

const recentBookings = computed(() => bookingsStore.sortedBookings.slice(0, 5))
const pendingReviews = computed(() =>
  testimonialsStore.testimonials.filter((t) => t.status === 'pending').slice(0, 3),
)

const kpis = computed(() => [
  {
    label: 'Paket Aktif',
    value: packagesStore.activePackages.length,
    sub: `Dari total ${packagesStore.packages.length} paket`,
    icon: 'package',
    tone: 'primary',
    to: '/admin/paket',
  },
  {
    label: 'Pesanan Baru',
    value: bookingsStore.pendingCount,
    sub: 'Menunggu konfirmasi admin',
    icon: 'clipboard',
    tone: 'accent',
    to: '/admin/pesanan',
  },
  {
    label: 'Pendapatan Lunas',
    value: formatRupiah(bookingsStore.paidRevenue),
    sub: `${bookingsStore.bookings.length} total pesanan tercatat`,
    icon: 'wallet',
    tone: 'success',
    to: '/admin/pesanan',
  },
  {
    label: 'Ulasan Pending',
    value: testimonialsStore.pendingCount,
    sub: `${testimonialsStore.approvedTestimonials.length} ulasan tayang`,
    icon: 'message-square',
    tone: 'info',
    to: '/admin/testimoni',
  },
])
</script>

<template>
  <div class="dashboard-page">
    <div class="kpi-grid">
      <RouterLink v-for="kpi in kpis" :key="kpi.label" :to="kpi.to" class="kpi-card card">
        <div class="kpi-top">
          <span class="kpi-label">{{ kpi.label }}</span>
          <span class="kpi-icon" :class="`tone-${kpi.tone}`">
            <AppIcon :name="kpi.icon" :size="20" />
          </span>
        </div>
        <strong class="kpi-value">{{ kpi.value }}</strong>
        <span class="kpi-sub">{{ kpi.sub }}</span>
      </RouterLink>
    </div>

    <div class="dash-grid">
      <!-- Pesanan Terbaru -->
      <div class="card">
        <div class="panel-head">
          <div>
            <h2>Pesanan Terbaru</h2>
            <p class="text-muted">5 pesanan terakhir yang masuk melalui website.</p>
          </div>
          <RouterLink to="/admin/pesanan" class="btn btn-outline btn-sm">Kelola Semua</RouterLink>
        </div>

        <div class="table-wrap" style="border: none; border-radius: 0">
          <table class="data-table" style="min-width: 580px">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Pelanggan</th>
                <th>Paket</th>
                <th>Berangkat</th>
                <th>Status</th>
                <th>Bayar</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in recentBookings" :key="b.id">
                <td><strong class="text-primary">{{ b.code }}</strong></td>
                <td>{{ b.customer_name }}</td>
                <td>{{ b.package_name }}</td>
                <td>{{ formatDateShort(b.departure_date) }}</td>
                <td><StatusBadge :value="b.status" /></td>
                <td><StatusBadge :value="b.payment_status" /></td>
              </tr>
              <tr v-if="!recentBookings.length">
                <td colspan="6" style="text-align: center; padding: 28px" class="text-muted">
                  Belum ada pesanan masuk.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Ulasan Menunggu Moderasi & Aksi Cepat -->
      <div class="dash-side">
        <div class="card card-body">
          <div class="panel-head-inline">
            <h2>Aksi Cepat</h2>
          </div>
          <div class="quick-actions">
            <RouterLink to="/admin/paket" class="btn btn-primary btn-block">
              <AppIcon name="plus" :size="17" />
              Kelola & Tambah Paket
            </RouterLink>
            <RouterLink to="/admin/pesanan" class="btn btn-outline btn-block">
              <AppIcon name="clipboard" :size="17" />
              Konfirmasi Pesanan
            </RouterLink>
            <RouterLink to="/admin/testimoni" class="btn btn-outline btn-block">
              <AppIcon name="message-square" :size="17" />
              Moderasi Ulasan
            </RouterLink>
          </div>
        </div>

        <div class="card card-body">
          <div class="panel-head-inline">
            <h2>Ulasan Menunggu Moderasi</h2>
            <RouterLink to="/admin/testimoni" class="text-primary fw-700" style="font-size: 0.84rem">
              Lihat
            </RouterLink>
          </div>

          <div v-if="pendingReviews.length" class="pending-list">
            <div v-for="rev in pendingReviews" :key="rev.id" class="pending-item">
              <div class="flex items-center justify-between gap-2">
                <strong>{{ rev.name }}</strong>
                <StarRating :model-value="rev.rating" :size="14" />
              </div>
              <p>{{ rev.comment }}</p>
            </div>
          </div>
          <p v-else class="text-muted" style="font-size: 0.88rem">
            Tidak ada ulasan baru yang menunggu persetujuan.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.kpi-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.kpi-label {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--color-text-secondary);
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.kpi-icon.tone-primary {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}
.kpi-icon.tone-accent {
  background: var(--color-accent-soft);
  color: var(--color-accent-dark);
}
.kpi-icon.tone-success {
  background: var(--color-success-bg);
  color: var(--color-success);
}
.kpi-icon.tone-info {
  background: var(--color-info-bg);
  color: var(--color-info);
}

.kpi-value {
  font-size: 1.6rem;
  font-weight: 800;
  color: var(--color-text);
  letter-spacing: -0.02em;
}

.kpi-sub {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.dash-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: start;
}

@media (min-width: 1180px) {
  .dash-grid {
    grid-template-columns: 1.6fr 0.9fr;
  }
}

.panel-head {
  padding: 18px 20px;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.panel-head h2,
.panel-head-inline h2 {
  font-size: 1.05rem;
  font-weight: 800;
}

.panel-head p {
  font-size: 0.82rem;
  margin-top: 2px;
}

.panel-head-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.dash-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pending-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pending-item {
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-alt);
  border: 1px solid var(--color-border);
}

.pending-item strong {
  font-size: 0.88rem;
}

.pending-item p {
  font-size: 0.83rem;
  color: var(--color-text-secondary);
  margin-top: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
