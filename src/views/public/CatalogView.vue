<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePackagesStore } from '@/stores/packages'
import PackageCard from '@/components/public/PackageCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const router = useRouter()
const packagesStore = usePackagesStore()

onMounted(() => {
  packagesStore.fetchPackages().catch(() => {})
})

const searchQuery = ref(String(route.query.cari || ''))
const selectedDestination = ref('all')
const selectedPriceType = ref('all')

watch(
  () => route.query.cari,
  (val) => {
    if (typeof val === 'string') {
      searchQuery.value = val
    }
  },
)

const filteredPackages = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return packagesStore.activePackages.filter((pkg) => {
    const matchQuery =
      !q ||
      pkg.name.toLowerCase().includes(q) ||
      pkg.destination.toLowerCase().includes(q) ||
      pkg.description.toLowerCase().includes(q)
    const matchDest =
      selectedDestination.value === 'all' || pkg.destination === selectedDestination.value
    const matchType =
      selectedPriceType.value === 'all' || pkg.price_type === selectedPriceType.value
    return matchQuery && matchDest && matchType
  })
})

function resetFilters() {
  searchQuery.value = ''
  selectedDestination.value = 'all'
  selectedPriceType.value = 'all'
  if (route.query.cari) {
    router.replace({ path: '/paket' })
  }
}

const hasActiveFilters = computed(
  () =>
    searchQuery.value.trim() !== '' ||
    selectedDestination.value !== 'all' ||
    selectedPriceType.value !== 'all',
)
</script>

<template>
  <section class="page-banner">
    <div class="container">
      <span class="eyebrow eyebrow-light">Katalog Wisata</span>
      <h1>Pilih Paket Liburan Anda</h1>
      <p>
        Jelajahi seluruh paket aktif Melani Tour. Cari berdasarkan nama paket atau destinasi, lalu
        pesan langsung tanpa perlu membuat akun.
      </p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <!-- Filter Bar -->
      <div class="filter-bar card">
        <div class="search-wrap">
          <AppIcon name="search" :size="19" class="search-icon" />
          <input
            v-model="searchQuery"
            type="search"
            class="form-control search-input"
            placeholder="Cari nama paket atau destinasi (mis. Mahakam, Derawan)..."
            aria-label="Cari paket wisata"
          />
        </div>

        <select
          v-model="selectedDestination"
          class="form-control filter-select"
          aria-label="Saring berdasarkan destinasi"
        >
          <option value="all">Semua Destinasi</option>
          <option v-for="dest in packagesStore.uniqueDestinations" :key="dest" :value="dest">
            {{ dest }}
          </option>
        </select>

        <select
          v-model="selectedPriceType"
          class="form-control filter-select"
          aria-label="Saring berdasarkan tipe harga"
        >
          <option value="all">Semua Tipe Harga</option>
          <option value="per_person">Per Orang</option>
          <option value="per_group">Per Rombongan</option>
        </select>

        <button
          v-if="hasActiveFilters"
          type="button"
          class="btn btn-outline btn-sm reset-btn"
          @click="resetFilters"
        >
          <AppIcon name="x" :size="15" />
          Reset
        </button>
      </div>

      <div class="result-meta">
        <span>
          Menampilkan <strong>{{ filteredPackages.length }}</strong> paket wisata aktif
          <template v-if="searchQuery.trim()">
            untuk kata kunci “<strong>{{ searchQuery.trim() }}</strong>”
          </template>
        </span>
      </div>

      <div v-if="packagesStore.loading && !packagesStore.loaded" class="empty-state">
        <p>Memuat katalog paket wisata...</p>
      </div>

      <div v-else-if="filteredPackages.length" class="grid-cards">
        <PackageCard v-for="pkg in filteredPackages" :key="pkg.id" :pkg="pkg" />
      </div>

      <div v-else class="empty-state">
        <div class="empty-state-icon">
          <AppIcon name="search" :size="24" />
        </div>
        <h3>Paket wisata tidak ditemukan</h3>
        <p>
          Tidak ada paket aktif yang cocok dengan pencarian atau filter Anda. Coba gunakan kata
          kunci lain atau tampilkan semua paket.
        </p>
        <button type="button" class="btn btn-primary btn-sm" @click="resetFilters">
          Tampilkan Semua Paket
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.filter-bar {
  padding: 16px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

@media (min-width: 768px) {
  .filter-bar {
    grid-template-columns: 1.6fr 1fr 0.9fr auto;
    align-items: center;
    padding: 16px 20px;
  }
}

.search-wrap {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
  pointer-events: none;
}

.search-input {
  padding-left: 42px;
}

.reset-btn {
  height: 44px;
}

.result-meta {
  font-size: 0.9rem;
  color: var(--color-text-secondary);
  margin-bottom: 20px;
}
</style>
