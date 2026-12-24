<script setup>
import { computed, onMounted } from 'vue'
import { usePackagesStore } from '@/stores/packages'
import { useTestimonialsStore } from '@/stores/testimonials'
import { useSiteContentStore } from '@/stores/siteContent'
import { buildWhatsAppUrl } from '@/utils/format'
import PackageCard from '@/components/public/PackageCard.vue'
import DestinationCarousel from '@/components/public/DestinationCarousel.vue'
import TestimonialCard from '@/components/public/TestimonialCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import HeroSection from '@/components/public/HeroSection.vue'
import GallerySection from '@/components/public/GallerySection.vue'

const packagesStore = usePackagesStore()
const testimonialsStore = useTestimonialsStore()
const siteContent = useSiteContentStore()

onMounted(() => {
  siteContent.fetchContents().catch(() => {})
  packagesStore.fetchPackages().catch(() => {})
  testimonialsStore.fetchTestimonials(false, { approvedOnly: true }).catch(() => {})
})

const featured = computed(() => packagesStore.featuredPackages)
const testimonials = computed(() => testimonialsStore.approvedTestimonials.slice(0, 3))

const ctaWaUrl = computed(() =>
  buildWhatsAppUrl(
    `Halo Admin ${siteContent.general.brandName}, saya ingin konsultasi rencana liburan dan paket wisata yang tersedia.`,
    siteContent.general.whatsappAdmin,
  ),
)
</script>

<template>
  <!-- 2. Hero -->
  <HeroSection />

  <!-- 3. Strip Keunggulan -->
  <section class="benefits-strip">
    <div class="container">
      <div class="benefits-grid">
        <div v-for="item in siteContent.benefits" :key="item.title" class="benefit-item">
          <div class="benefit-icon">
            <AppIcon :name="item.icon" :size="22" />
          </div>
          <div>
            <h3 class="benefit-title">{{ item.title }}</h3>
            <p class="benefit-desc">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 4. Paket Unggulan -->
  <section class="section">
    <div class="container">
      <div class="section-header-row">
        <div class="section-header" style="margin-bottom: 0">
          <span class="eyebrow">Paket Unggulan</span>
          <h2 class="section-title">Pilihan Liburan Paling Diminati</h2>
          <p class="section-subtitle">
            Paket terkurasi untuk solo traveler, pasangan, keluarga, maupun rombongan instansi.
          </p>
        </div>
        <RouterLink to="/paket" class="btn btn-outline">
          Lihat Semua Paket
          <AppIcon name="arrow-right" :size="17" />
        </RouterLink>
      </div>

      <div v-if="featured.length" class="grid-cards">
        <PackageCard v-for="pkg in featured" :key="pkg.id" :pkg="pkg" />
      </div>
      <div v-else class="empty-state">
        <p>Belum ada paket unggulan saat ini. Lihat seluruh katalog kami.</p>
        <RouterLink to="/paket" class="btn btn-primary btn-sm">Buka Katalog</RouterLink>
      </div>
    </div>
  </section>

  <!-- 5. Destinasi Favorit (Carousel) -->
  <section class="section section-alt">
    <div class="container">
      <div class="section-header" style="margin-bottom: 20px">
        <span class="eyebrow eyebrow-primary">Destinasi Favorit</span>
        <h2 class="section-title">Sudut Terbaik Kalimantan Timur</h2>
        <p class="section-subtitle">
          Geser untuk menjelajahi ikon wisata unggulan di Tenggarong, pedalaman Mahakam, hingga
          pesisir Derawan.
        </p>
      </div>

      <DestinationCarousel :items="siteContent.destinations" />
    </div>
  </section>
  
  <GallerySection />

  <!-- 6. Testimoni -->
  <section class="section">
    <div class="container">
      <div class="section-header-row">
        <div class="section-header" style="margin-bottom: 0">
          <span class="eyebrow">Testimoni Pelanggan</span>
          <h2 class="section-title">Cerita dari Wisatawan Kami</h2>
          <p class="section-subtitle">
            Ulasan asli dari pelanggan terverifikasi yang telah bepergian bersama Melani Tour.
          </p>
        </div>
        <RouterLink to="/testimoni" class="btn btn-outline">
          Semua Ulasan
          <AppIcon name="arrow-right" :size="17" />
        </RouterLink>
      </div>

      <div v-if="testimonials.length" class="grid-cards">
        <TestimonialCard v-for="item in testimonials" :key="item.id" :item="item" />
      </div>
      <div v-else class="empty-state">
        <p>Belum ada testimoni yang ditampilkan.</p>
      </div>
    </div>
  </section>

  <!-- 7. Ajakan Penutup -->
  <section class="section section-primary cta-section">
    <div class="container cta-inner">
      <span class="eyebrow eyebrow-light">
        <AppIcon name="sparkles" :size="14" />
        {{ siteContent.cta.eyebrow }}
      </span>
      <h2 class="cta-title">{{ siteContent.cta.title }}</h2>
      <p class="cta-desc">
        {{ siteContent.cta.description }}
      </p>
      <div class="cta-actions">
        <a :href="ctaWaUrl" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg">
          <AppIcon name="message-circle" :size="20" />
          {{ siteContent.cta.whatsappLabel }}
        </a>
        <RouterLink to="/booking" class="btn btn-outline-light btn-lg">
          {{ siteContent.cta.bookingLabel }}
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>


/* Benefits Strip */
.benefits-strip {
  background: var(--color-bg-alt);
  border-bottom: 1px solid var(--color-border);
  padding: 40px 0;
}

.benefits-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 22px;
}

@media (min-width: 640px) {
  .benefits-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .benefits-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 24px;
  }
}

.benefit-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.benefit-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid var(--color-border);
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: var(--shadow-xs);
}

.benefit-title {
  font-size: 0.96rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.benefit-desc {
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

/* CTA Penutup */
.cta-section {
  text-align: center;
}

.cta-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  max-width: 720px;
}

.cta-title {
  color: #fff;
  font-size: clamp(1.75rem, 3.2vw, 2.5rem);
  font-weight: 800;
}

.cta-desc {
  color: rgba(255, 255, 255, 0.86);
  font-size: 1.02rem;
  max-width: 580px;
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 8px;
}
</style>
