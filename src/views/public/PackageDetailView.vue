<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { usePackagesStore } from '@/stores/packages'
import { SITE_CONFIG } from '@/config/site'
import { buildWhatsAppUrl, formatPriceType, formatPriceTypeLabel, formatRupiah } from '@/utils/format'
import { updatePageSEO } from '@/utils/seo'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const packagesStore = usePackagesStore()
const loadingDetail = ref(false)

const pkg = computed(() => packagesStore.getBySlug(String(route.params.slug || '')))

watch(
  () => route.params.slug,
  async (slug) => {
    if (!slug) return
    loadingDetail.value = true
    try {
      await packagesStore.fetchBySlug(String(slug))
    } catch {
      // Ditangani oleh empty state
    } finally {
      loadingDetail.value = false
    }
  },
  { immediate: true },
)

const sortedPhotos = computed(() => {
  if (!pkg.value?.photos?.length) {
    return [{ id: 0, path: '/images/susur-mahakam.jpg', url: '/images/susur-mahakam.jpg', sort_order: 1 }]
  }
  return [...pkg.value.photos].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
})

const activePhotoIndex = ref(0)

watch(
  pkg,
  (val) => {
    activePhotoIndex.value = 0
    if (val) {
      updatePageSEO({
        title: `${val.name} — ${val.destination}`,
        description: val.description.slice(0, 155),
      })
    } else {
      updatePageSEO({
        title: 'Paket Tidak Ditemukan',
        description: 'Paket wisata yang Anda cari tidak tersedia.',
      })
    }
  },
  { immediate: true },
)

const activePhoto = computed(
  () =>
    sortedPhotos.value[activePhotoIndex.value]?.url ||
    sortedPhotos.value[activePhotoIndex.value]?.path ||
    sortedPhotos.value[0]?.url ||
    sortedPhotos.value[0]?.path,
)

const askWaUrl = computed(() => {
  if (!pkg.value) return '#'
  return buildWhatsAppUrl(
    `Halo Admin ${SITE_CONFIG.brandName}, saya ingin bertanya lebih lanjut tentang paket "${pkg.value.name}" (${formatRupiah(pkg.value.price)} / ${formatPriceType(pkg.value.price_type)}).`,
  )
})
</script>

<template>
  <section v-if="loadingDetail && !pkg" class="section">
    <div class="container">
      <div class="empty-state">
        <p>Memuat detail paket wisata...</p>
      </div>
    </div>
  </section>

  <section v-else-if="pkg && pkg.is_active" class="detail-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/">Beranda</RouterLink>
        <AppIcon name="chevron-right" :size="14" />
        <RouterLink to="/paket">Katalog</RouterLink>
        <AppIcon name="chevron-right" :size="14" />
        <span>{{ pkg.name }}</span>
      </nav>

      <div class="detail-layout">
        <!-- Left Column -->
        <div class="detail-main">
          <!-- Gallery -->
          <div class="gallery">
            <div class="gallery-hero">
              <img :src="activePhoto" :alt="pkg.name" class="gallery-main-img" />
              <span v-if="pkg.is_featured" class="detail-badge">
                <AppIcon name="sparkles" :size="13" />
                Paket Unggulan
              </span>
            </div>

            <div v-if="sortedPhotos.length > 1" class="gallery-thumbs">
              <button
                v-for="(photo, idx) in sortedPhotos"
                :key="photo.id || idx"
                type="button"
                class="thumb-btn"
                :class="{ 'is-active': idx === activePhotoIndex }"
                :aria-label="`Tampilkan foto ${idx + 1}`"
                @click="activePhotoIndex = idx"
              >
                <img :src="photo.url || photo.path" :alt="`${pkg.name} foto ${idx + 1}`" loading="lazy" />
              </button>
            </div>
          </div>

          <div class="detail-header-block">
            <div class="detail-chips">
              <span class="badge badge-primary">
                <AppIcon name="map-pin" :size="13" />
                {{ pkg.destination }}
              </span>
              <span class="badge badge-neutral">
                <AppIcon name="clock" :size="13" />
                {{ pkg.duration }}
              </span>
              <span class="badge badge-accent">
                <AppIcon name="tag" :size="13" />
                {{ formatPriceTypeLabel(pkg.price_type) }}
              </span>
            </div>
            <h1 class="detail-title">{{ pkg.name }}</h1>
          </div>

          <!-- Description -->
          <div class="detail-section card card-body">
            <h2>Deskripsi Paket</h2>
            <p class="detail-desc">{{ pkg.description }}</p>
          </div>

          <!-- Itinerary -->
          <div v-if="pkg.itinerary?.length" class="detail-section card card-body">
            <h2>Rencana Perjalanan (Itinerary)</h2>
            <ol class="itinerary-list">
              <li v-for="(step, idx) in pkg.itinerary" :key="idx" class="itinerary-item">
                <span class="itinerary-num">{{ idx + 1 }}</span>
                <span class="itinerary-text">{{ step }}</span>
              </li>
            </ol>
          </div>

          <!-- Facilities -->
          <div v-if="pkg.facilities?.length" class="detail-section card card-body">
            <h2>Fasilitas Termasuk</h2>
            <ul class="facilities-grid">
              <li v-for="(fac, idx) in pkg.facilities" :key="idx" class="facility-item">
                <span class="facility-check">
                  <AppIcon name="check" :size="14" stroke-width="2.6" />
                </span>
                <span>{{ fac }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- Sticky Booking Sidebar -->
        <aside class="detail-sidebar">
          <div class="booking-box card card-body">
            <span class="price-caption">Harga Paket</span>
            <div class="price-display">
              <strong>{{ formatRupiah(pkg.price) }}</strong>
              <span>/ {{ formatPriceType(pkg.price_type) }}</span>
            </div>

            <div class="booking-box-meta">
              <div class="meta-row">
                <AppIcon name="clock" :size="16" />
                <span>Durasi: <strong>{{ pkg.duration }}</strong></span>
              </div>
              <div class="meta-row">
                <AppIcon name="map-pin" :size="16" />
                <span>Destinasi: <strong>{{ pkg.destination }}</strong></span>
              </div>
              <div class="meta-row">
                <AppIcon name="users" :size="16" />
                <span>Skema: <strong>{{ formatPriceTypeLabel(pkg.price_type) }}</strong></span>
              </div>
            </div>

            <div class="booking-box-actions">
              <RouterLink
                :to="{ path: '/booking', query: { paket: pkg.slug } }"
                class="btn btn-accent btn-lg btn-block"
              >
                Pesan Paket Ini
                <AppIcon name="arrow-right" :size="18" />
              </RouterLink>

              <a
                :href="askWaUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-whatsapp btn-block"
              >
                <AppIcon name="message-circle" :size="18" />
                Tanya via WhatsApp
              </a>
            </div>

            <p class="booking-box-note">
              <AppIcon name="shield" :size="15" />
              Tanpa pembayaran otomatis. Konfirmasi jadwal & pembayaran dilakukan aman bersama admin
              melalui WhatsApp.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </section>

  <section v-else class="section">
    <div class="container">
      <div class="empty-state">
        <div class="empty-state-icon">
          <AppIcon name="compass" :size="26" />
        </div>
        <h3>Paket wisata tidak tersedia</h3>
        <p>Paket ini mungkin sudah dinonaktifkan atau tautan yang Anda buka tidak sesuai.</p>
        <RouterLink to="/paket" class="btn btn-primary btn-sm">Kembali ke Katalog</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.detail-page {
  padding: 28px 0 72px;
  background: var(--color-bg-alt);
}

.breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--color-text-muted);
  margin-bottom: 22px;
}

.breadcrumb a:hover {
  color: var(--color-primary);
}

.breadcrumb span {
  color: var(--color-text);
  font-weight: 600;
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: start;
}

@media (min-width: 1024px) {
  .detail-layout {
    grid-template-columns: 1.55fr 0.85fr;
  }
}

.detail-main {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.gallery-hero {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: #d7e3e9;
  box-shadow: var(--shadow-sm);
}

.gallery-main-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}

.detail-badge {
  position: absolute;
  top: 16px;
  left: 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-full);
  background: var(--color-accent);
  color: #fff;
  font-size: 0.78rem;
  font-weight: 700;
}

.gallery-thumbs {
  display: flex;
  gap: 10px;
  margin-top: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.thumb-btn {
  width: 96px;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 2.5px solid transparent;
  padding: 0;
  background: none;
  flex-shrink: 0;
  opacity: 0.72;
  transition: all var(--transition-fast);
}

.thumb-btn.is-active,
.thumb-btn:hover {
  border-color: var(--color-primary);
  opacity: 1;
}

.thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.detail-title {
  font-size: clamp(1.65rem, 3vw, 2.25rem);
  font-weight: 800;
}

.detail-section h2 {
  font-size: 1.18rem;
  font-weight: 800;
  margin-bottom: 14px;
  color: var(--color-primary-dark);
}

.detail-desc {
  color: var(--color-text-secondary);
  line-height: 1.75;
  white-space: pre-line;
}

.itinerary-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.itinerary-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.itinerary-num {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-full);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 800;
  font-size: 0.84rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.itinerary-text {
  padding-top: 3px;
  color: var(--color-text-secondary);
  line-height: 1.6;
}

.facilities-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 640px) {
  .facilities-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.facility-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: var(--color-text-secondary);
  font-size: 0.94rem;
}

.facility-check {
  width: 22px;
  height: 22px;
  border-radius: var(--radius-full);
  background: var(--color-success-bg);
  color: var(--color-success);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 2px;
}

@media (min-width: 1024px) {
  .detail-sidebar {
    position: sticky;
    top: calc(var(--header-height) + 20px);
  }
}

.booking-box {
  box-shadow: var(--shadow-md);
}

.price-caption {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.price-display {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 4px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--color-border);
}

.price-display strong {
  font-size: 1.85rem;
  font-weight: 800;
  color: var(--color-primary);
}

.price-display span {
  font-size: 0.92rem;
  color: var(--color-text-muted);
  font-weight: 600;
}

.booking-box-meta {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 0;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.9rem;
  color: var(--color-text-secondary);
}

.meta-row svg {
  color: var(--color-primary);
  flex-shrink: 0;
}

.booking-box-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.booking-box-note {
  margin-top: 16px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--color-text-muted);
  line-height: 1.5;
  padding: 12px;
  border-radius: var(--radius-sm);
  background: var(--color-bg-alt);
}

.booking-box-note svg {
  color: var(--color-primary);
  flex-shrink: 0;
  margin-top: 2px;
}
</style>
