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
  <section class="hero">
    <div class="container hero-grid">
      <div class="hero-content">
        <span class="eyebrow eyebrow-light">
          <AppIcon name="map-pin" :size="14" />
          {{ siteContent.hero.eyebrow }}
        </span>

        <h1 class="hero-title">
          {{ siteContent.hero.title }}
        </h1>

        <p class="hero-desc">
          {{ siteContent.hero.description }}
        </p>

        <div class="hero-actions">
          <RouterLink to="/paket" class="btn btn-accent btn-lg">
            {{ siteContent.hero.primaryCta }}
            <AppIcon name="arrow-right" :size="19" />
          </RouterLink>
          <RouterLink to="/booking" class="btn btn-outline-light btn-lg">
            {{ siteContent.hero.secondaryCta }}
          </RouterLink>
        </div>

        <div class="hero-stats">
          <div class="hero-stat">
            <strong>{{ packagesStore.activePackages.length }}+</strong>
            <span>Paket Aktif</span>
          </div>
          <div class="hero-stat-divider" />
          <div class="hero-stat">
            <strong>{{ testimonialsStore.averageRating || '5.0' }}/5</strong>
            <span>Rating Tamu</span>
          </div>
          <div class="hero-stat-divider" />
          <div class="hero-stat">
            <strong>100%</strong>
            <span>Lokal & Amanah</span>
          </div>
        </div>
      </div>

      <div class="hero-visual">
        <div class="hero-photo-frame">
          <img
            :src="siteContent.resolveImage(siteContent.hero.image)"
            alt="Wisata perahu di Sungai Mahakam Tenggarong saat matahari terbit"
            class="hero-img"
            fetchpriority="high"
          />
          <div class="hero-floating-card">
            <span class="floating-icon">
              <AppIcon name="ship" :size="20" />
            </span>
            <div>
              <strong>{{ siteContent.hero.floatingTitle }}</strong>
              <span>{{ siteContent.hero.floatingSubtitle }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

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
.hero {
  background: linear-gradient(135deg, #073346 0%, var(--color-primary) 58%, #0e6082 100%);
  color: #fff;
  padding: 52px 0 64px;
  overflow: hidden;
  position: relative;
}

.hero::before {
  content: '';
  position: absolute;
  top: -120px;
  right: -120px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(242, 140, 40, 0.22) 0%, transparent 70%);
  pointer-events: none;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  align-items: center;
  position: relative;
  z-index: 1;
}

@media (min-width: 1024px) {
  .hero {
    padding: 76px 0 88px;
  }
  .hero-grid {
    grid-template-columns: 1.08fr 0.92fr;
    gap: 52px;
  }
}

.hero-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.hero-title {
  color: #fff;
  font-size: clamp(2rem, 4.2vw, 3.2rem);
  font-weight: 800;
  line-height: 1.14;
  letter-spacing: -0.025em;
}

.text-accent-bright {
  color: #ffa94d;
}

.hero-desc {
  color: rgba(255, 255, 255, 0.86);
  font-size: 1.04rem;
  line-height: 1.7;
  max-width: 540px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}

.hero-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px 24px;
  margin-top: 12px;
  padding-top: 22px;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.hero-stat {
  display: flex;
  flex-direction: column;
}

.hero-stat strong {
  font-size: 1.35rem;
  font-weight: 800;
  color: #fff;
}

.hero-stat span {
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.74);
  font-weight: 500;
}

.hero-stat-divider {
  width: 1px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
}

.hero-photo-frame {
  position: relative;
  border-radius: var(--radius-xl);
  overflow: visible;
}

.hero-img {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: var(--radius-xl);
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.34);
  border: 3px solid rgba(255, 255, 255, 0.18);
}

@media (min-width: 1024px) {
  .hero-img {
    aspect-ratio: 5 / 4;
  }
}

.hero-floating-card {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: -18px;
  background: #fff;
  color: var(--color-text);
  padding: 14px 18px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  display: flex;
  align-items: center;
  gap: 14px;
}

@media (min-width: 640px) {
  .hero-floating-card {
    right: auto;
    left: -18px;
    bottom: 24px;
    min-width: 260px;
  }
}

.floating-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--color-accent-soft);
  color: var(--color-accent-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hero-floating-card strong {
  display: block;
  font-size: 0.94rem;
  font-weight: 800;
}

.hero-floating-card span {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  font-weight: 600;
}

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
