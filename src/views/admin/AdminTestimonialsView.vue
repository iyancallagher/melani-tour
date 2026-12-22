<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTestimonialsStore } from '@/stores/testimonials'
import { useToastStore } from '@/stores/toast'
import { formatDateShort } from '@/utils/format'
import StarRating from '@/components/ui/StarRating.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const store = useTestimonialsStore()
const toast = useToastStore()

const activeTab = ref('all')
const deleteTarget = ref(null)

onMounted(() => {
  store.fetchTestimonials(true).catch(() => {})
})

const tabs = computed(() => [
  { key: 'all', label: 'Semua', count: store.testimonials.length },
  {
    key: 'pending',
    label: 'Menunggu Moderasi',
    count: store.testimonials.filter((t) => t.status === 'pending').length,
  },
  {
    key: 'approved',
    label: 'Disetujui',
    count: store.testimonials.filter((t) => t.status === 'approved').length,
  },
  {
    key: 'hidden',
    label: 'Disembunyikan',
    count: store.testimonials.filter((t) => t.status === 'hidden').length,
  },
])

const filteredList = computed(() => {
  const list = [...store.testimonials].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at),
  )
  if (activeTab.value === 'all') return list
  return list.filter((t) => t.status === activeTab.value)
})

async function approveItem(item) {
  try {
    await store.approve(item.id)
    toast.success(`Ulasan dari ${item.name} disetujui dan tampil di website.`)
  } catch (err) {
    toast.error(err.message || 'Gagal menyetujui ulasan.')
  }
}

async function hideItem(item) {
  try {
    await store.hide(item.id)
    toast.info(`Ulasan dari ${item.name} disembunyikan dari publik.`)
  } catch (err) {
    toast.error(err.message || 'Gagal menyembunyikan ulasan.')
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await store.remove(deleteTarget.value.id)
    toast.success('Ulasan berhasil dihapus.')
    deleteTarget.value = null
  } catch (err) {
    toast.error(err.message || 'Gagal menghapus ulasan.')
  }
}
</script>

<template>
  <div class="admin-page">
    <div class="tabs-bar">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="tab-btn"
        :class="{ 'is-active': activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
        <span class="tab-count">{{ tab.count }}</span>
      </button>
    </div>

    <div v-if="filteredList.length" class="reviews-grid">
      <article v-for="item in filteredList" :key="item.id" class="card card-body review-card">
        <div class="review-head">
          <div>
            <strong>{{ item.name }}</strong>
            <span class="review-meta">
              {{ item.package_name }} · Kode: <code>{{ item.booking_code }}</code>
            </span>
          </div>
          <StatusBadge :value="item.status" />
        </div>

        <div class="flex items-center justify-between gap-2">
          <StarRating :model-value="item.rating" :size="16" />
          <span class="text-muted" style="font-size: 0.78rem">
            {{ formatDateShort(item.created_at) }}
          </span>
        </div>

        <p class="review-text">“{{ item.comment }}”</p>

        <div class="review-actions">
          <button
            v-if="item.status !== 'approved'"
            type="button"
            class="btn btn-success-soft btn-sm"
            @click="approveItem(item)"
          >
            <AppIcon name="check" :size="15" />
            Setujui & Tampilkan
          </button>
          <button
            v-if="item.status === 'approved'"
            type="button"
            class="btn btn-outline btn-sm"
            @click="hideItem(item)"
          >
            <AppIcon name="eye-off" :size="15" />
            Sembunyikan
          </button>
          <button
            type="button"
            class="btn btn-danger-soft btn-sm"
            @click="deleteTarget = item"
          >
            <AppIcon name="trash" :size="15" />
            Hapus
          </button>
        </div>
      </article>
    </div>

    <div v-else class="empty-state">
      <div class="empty-state-icon">
        <AppIcon name="message-square" :size="24" />
      </div>
      <h3>Tidak ada ulasan pada kategori ini</h3>
      <p>Ulasan pelanggan yang masuk menggunakan kode pesanan valid akan muncul di sini.</p>
    </div>

    <AppModal
      :open="Boolean(deleteTarget)"
      title="Hapus Ulasan?"
      max-width="420px"
      @close="deleteTarget = null"
    >
      <p class="text-secondary">
        Ulasan dari <strong>{{ deleteTarget?.name }}</strong> akan dihapus permanen. Lanjutkan?
      </p>
      <template #footer>
        <button type="button" class="btn btn-outline" @click="deleteTarget = null">Batal</button>
        <button type="button" class="btn btn-danger" @click="confirmDelete">Ya, Hapus</button>
      </template>
    </AppModal>
  </div>
</template>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tabs-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border-radius: var(--radius-full);
  border: 1.5px solid var(--color-border);
  background: #fff;
  color: var(--color-text-secondary);
  font-size: 0.86rem;
  font-weight: 700;
  transition: all var(--transition-fast);
}

.tab-btn.is-active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.tab-count {
  padding: 2px 7px;
  border-radius: var(--radius-full);
  background: rgba(11, 79, 108, 0.1);
  font-size: 0.75rem;
}

.tab-btn.is-active .tab-count {
  background: rgba(255, 255, 255, 0.22);
}

.reviews-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 900px) {
  .reviews-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.review-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.review-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.review-head strong {
  display: block;
  font-size: 1rem;
}

.review-meta {
  display: block;
  font-size: 0.78rem;
  color: var(--color-text-muted);
  margin-top: 2px;
}

.review-meta code {
  background: var(--color-bg-alt);
  padding: 1px 5px;
  border-radius: 4px;
  font-weight: 700;
  color: var(--color-primary);
}

.review-text {
  color: var(--color-text-secondary);
  font-size: 0.92rem;
  line-height: 1.6;
  flex: 1;
}

.review-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}
</style>
