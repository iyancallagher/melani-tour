<script setup>
import { ref, computed, onMounted } from 'vue'
import { ORDER_STATUSES, PAYMENT_STATUSES, useBookingsStore } from '@/stores/bookings'
import { useToastStore } from '@/stores/toast'
import {
  buildWhatsAppUrl,
  formatDateID,
  formatDateShort,
  formatPriceTypeLabel,
  formatRupiah,
} from '@/utils/format'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const bookingsStore = useBookingsStore()
const toast = useToastStore()

const search = ref('')
const statusFilter = ref('all')
const paymentFilter = ref('all')
const detailTarget = ref(null)

onMounted(() => {
  bookingsStore.fetchBookings(true).catch(() => {})
})

const filteredBookings = computed(() => {
  const q = search.value.trim().toLowerCase()
  return bookingsStore.sortedBookings.filter((b) => {
    const matchQ =
      !q ||
      b.code.toLowerCase().includes(q) ||
      b.customer_name.toLowerCase().includes(q) ||
      b.package_name.toLowerCase().includes(q) ||
      b.whatsapp.includes(q)
    const matchStatus = statusFilter.value === 'all' || b.status === statusFilter.value
    const matchPay = paymentFilter.value === 'all' || b.payment_status === paymentFilter.value
    return matchQ && matchStatus && matchPay
  })
})

async function onOrderStatusChange(booking, newStatus) {
  try {
    await bookingsStore.updateOrderStatus(booking.id, newStatus)
    toast.success(`Status pesanan ${booking.code} diubah menjadi "${newStatus}".`)
  } catch (err) {
    toast.error(err.message || 'Gagal mengubah status pesanan.')
  }
}

async function onPaymentStatusChange(booking, newPaymentStatus) {
  try {
    await bookingsStore.updatePaymentStatus(booking.id, newPaymentStatus)
    toast.success(`Status bayar ${booking.code} diubah menjadi "${newPaymentStatus}".`)
  } catch (err) {
    toast.error(err.message || 'Gagal mengubah status pembayaran.')
  }
}

function chatCustomerUrl(booking) {
  const msg = `Halo ${booking.customer_name}, kami dari Admin Melani Tour menindaklanjuti pesanan Anda dengan kode ${booking.code} untuk paket "${booking.package_name}" (berangkat ${formatDateID(booking.departure_date)}).`
  return buildWhatsAppUrl(msg, booking.whatsapp)
}
</script>

<template>
  <div class="admin-page">
    <div class="filter-toolbar card">
      <div class="search-box">
        <AppIcon name="search" :size="18" class="search-icon" />
        <input
          v-model="search"
          type="search"
          class="form-control"
          style="padding-left: 40px"
          placeholder="Cari kode, nama pelanggan, WA, atau paket..."
        />
      </div>

      <select v-model="statusFilter" class="form-control" aria-label="Filter status pesanan">
        <option value="all">Semua Status Pesanan</option>
        <option v-for="st in ORDER_STATUSES" :key="st" :value="st">{{ st }}</option>
      </select>

      <select v-model="paymentFilter" class="form-control" aria-label="Filter status pembayaran">
        <option value="all">Semua Status Bayar</option>
        <option v-for="ps in PAYMENT_STATUSES" :key="ps" :value="ps">{{ ps }}</option>
      </select>
    </div>

    <div class="table-wrap">
      <table class="data-table" style="min-width: 980px">
        <thead>
          <tr>
            <th>Kode & Tanggal</th>
            <th>Pelanggan</th>
            <th>Paket Wisata</th>
            <th>Berangkat</th>
            <th>Total Harga</th>
            <th>Status Pesanan</th>
            <th>Status Bayar</th>
            <th style="text-align: right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in filteredBookings" :key="b.id">
            <td>
              <strong class="text-primary">{{ b.code }}</strong>
              <span class="cell-sub">{{ formatDateShort(b.created_at) }}</span>
            </td>
            <td>
              <strong>{{ b.customer_name }}</strong>
              <span class="cell-sub">{{ b.whatsapp }}</span>
            </td>
            <td>
              <span class="fw-600">{{ b.package_name }}</span>
              <span class="cell-sub">
                {{ formatPriceTypeLabel(b.price_type) }}
                <template v-if="b.price_type === 'per_person'"> · {{ b.participants }} org</template>
              </span>
            </td>
            <td>{{ formatDateShort(b.departure_date) }}</td>
            <td>
              <strong>{{ formatRupiah(b.total_price) }}</strong>
            </td>
            <td>
              <select
                :value="b.status"
                class="inline-select"
                aria-label="Ubah status pesanan"
                @change="onOrderStatusChange(b, $event.target.value)"
              >
                <option v-for="st in ORDER_STATUSES" :key="st" :value="st">{{ st }}</option>
              </select>
            </td>
            <td>
              <select
                :value="b.payment_status"
                class="inline-select"
                :class="b.payment_status === 'Lunas' ? 'is-paid' : 'is-unpaid'"
                aria-label="Ubah status pembayaran"
                @change="onPaymentStatusChange(b, $event.target.value)"
              >
                <option v-for="ps in PAYMENT_STATUSES" :key="ps" :value="ps">{{ ps }}</option>
              </select>
            </td>
            <td>
              <div class="row-actions">
                <a
                  :href="chatCustomerUrl(b)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-whatsapp btn-sm"
                  title="Hubungi pelanggan via WhatsApp"
                >
                  <AppIcon name="message-circle" :size="15" />
                </a>
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  title="Detail pesanan"
                  @click="detailTarget = b"
                >
                  <AppIcon name="eye" :size="15" />
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!filteredBookings.length">
            <td colspan="8" style="text-align: center; padding: 36px" class="text-muted">
              Belum ada data pesanan yang cocok dengan filter.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Detail Modal -->
    <AppModal
      :open="Boolean(detailTarget)"
      :title="`Detail Pesanan ${detailTarget?.code || ''}`"
      max-width="560px"
      @close="detailTarget = null"
    >
      <div v-if="detailTarget" class="detail-list">
        <div class="detail-row">
          <span>Status Pesanan</span>
          <StatusBadge :value="detailTarget.status" />
        </div>
        <div class="detail-row">
          <span>Status Pembayaran</span>
          <StatusBadge :value="detailTarget.payment_status" />
        </div>
        <div class="detail-row">
          <span>Nama Pelanggan</span>
          <strong>{{ detailTarget.customer_name }}</strong>
        </div>
        <div class="detail-row">
          <span>Nomor WhatsApp</span>
          <strong>{{ detailTarget.whatsapp }}</strong>
        </div>
        <div class="detail-row">
          <span>Paket Wisata</span>
          <strong>{{ detailTarget.package_name }}</strong>
        </div>
        <div class="detail-row">
          <span>Tanggal Keberangkatan</span>
          <strong>{{ formatDateID(detailTarget.departure_date) }}</strong>
        </div>
        <div class="detail-row">
          <span>Skema & Harga Satuan (snapshot)</span>
          <strong>
            {{ formatRupiah(detailTarget.unit_price) }}
            ({{ formatPriceTypeLabel(detailTarget.price_type) }})
          </strong>
        </div>
        <div v-if="detailTarget.price_type === 'per_person'" class="detail-row">
          <span>Jumlah Peserta</span>
          <strong>{{ detailTarget.participants }} orang</strong>
        </div>
        <div class="detail-row total">
          <span>Total Tagihan</span>
          <strong>{{ formatRupiah(detailTarget.total_price) }}</strong>
        </div>
        <div v-if="detailTarget.notes" class="notes-box">
          <span>Catatan Pelanggan:</span>
          <p>{{ detailTarget.notes }}</p>
        </div>
      </div>

      <template #footer>
        <a
          v-if="detailTarget"
          :href="chatCustomerUrl(detailTarget)"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp"
        >
          <AppIcon name="message-circle" :size="17" />
          Chat Pelanggan
        </a>
        <button type="button" class="btn btn-outline" @click="detailTarget = null">Tutup</button>
      </template>
    </AppModal>
  </div>
</template>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.filter-toolbar {
  padding: 14px 16px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 768px) {
  .filter-toolbar {
    grid-template-columns: 1.6fr 1fr 1fr;
  }
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
}

.cell-sub {
  display: block;
  font-size: 0.77rem;
  color: var(--color-text-muted);
  margin-top: 2px;
}

.inline-select {
  padding: 6px 10px;
  border-radius: var(--radius-xs);
  border: 1.5px solid var(--color-border-strong);
  background: #fff;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-text);
  outline: none;
}

.inline-select.is-paid {
  border-color: #86efac;
  background: var(--color-success-bg);
  color: var(--color-success);
}

.inline-select.is-unpaid {
  border-color: #fca5a5;
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.92rem;
  color: var(--color-text-secondary);
}

.detail-row strong {
  color: var(--color-text);
  text-align: right;
}

.detail-row.total {
  padding-top: 12px;
  border-top: 1.5px dashed var(--color-border-strong);
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text);
}

.detail-row.total strong {
  font-size: 1.25rem;
  color: var(--color-primary);
}

.notes-box {
  margin-top: 6px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-alt);
  font-size: 0.88rem;
}

.notes-box span {
  font-weight: 700;
  color: var(--color-text-secondary);
  display: block;
  margin-bottom: 4px;
}
</style>
