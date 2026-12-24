<script setup>
import { computed } from 'vue'
import { useSiteContentStore } from '@/stores/siteContent'

const props = defineProps({
  semua: { type: Boolean, default: false }, // true = tampilkan semua foto (halaman galeri)
})

const siteContent = useSiteContentStore()

// di beranda hanya 6 foto
const photos = computed(() => {
  // pakai foto galeri dari admin; kalau masih kosong, pakai foto destinasi
  const all = siteContent.gallery?.length ? siteContent.gallery : siteContent.destinations || []
  return props.semua ? all : all.slice(0, 6)
})
</script>

<template>
  <section v-if="photos.length" class="section">
    <div class="container">
      <div class="section-header-row">
        <div class="section-header" style="margin-bottom: 0">
          <span class="eyebrow">Galeri</span>
          <component :is="semua ? 'h1' : 'h2'" class="section-title">
            Momen Perjalanan Bersama Kami
          </component>
          <p class="section-subtitle">
            Cuplikan keindahan Kalimantan Timur yang bisa kamu kunjungi.
          </p>
        </div>
        <RouterLink v-if="!semua" to="/galeri" class="btn btn-outline">Lihat Semua Foto</RouterLink>
      </div>

      <div class="bento">
        <figure v-for="(item, index) in photos" :key="index" class="bento-item">
          <img
            :src="siteContent.resolveImage(item.image)"
            :alt="item.title || item.name || 'Foto galeri'"
            loading="lazy"
          />
          <figcaption v-if="item.title || item.name">{{ item.title || item.name }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* HP: 2 kolom */
.bento {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-auto-rows: 150px;
  grid-auto-flow: dense;
  gap: 12px;
}

.bento-item {
  position: relative;
  margin: 0;
  overflow: hidden;
  border-radius: 20px;
}

.bento-item:nth-child(6n + 1) {
  grid-column: span 2;
  grid-row: span 2;
}

.bento-item:nth-child(6n + 2),
.bento-item:nth-child(6n + 5),
.bento-item:nth-child(6n) {
  grid-column: span 2;
}

.bento-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.bento-item:hover img {
  transform: scale(1.06);
}

.bento-item figcaption {
  position: absolute;
  left: 12px;
  bottom: 12px;
  max-width: calc(100% - 24px);
  padding: 6px 14px;
  border-radius: 999px;
  background: #fff;
  color: #0d0d0d;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Desktop: 4 kolom */
@media (min-width: 900px) {
  .bento {
    grid-template-columns: repeat(4, 1fr);
    grid-auto-rows: 210px;
    gap: 16px;
  }
}
</style>