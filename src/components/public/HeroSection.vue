<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { usePackagesStore } from '@/stores/packages'
import { useSiteContentStore } from '@/stores/siteContent'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()
const packagesStore = usePackagesStore()
const siteContent = useSiteContentStore()

const form = reactive({ paket: '', tanggal: '', peserta: 1 })
const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD waktu lokal

function submitSearch() {
  const query = { peserta: form.peserta }
  if (form.paket) query.paket = form.paket
  if (form.tanggal) query.tanggal = form.tanggal
  router.push({ path: '/booking', query })
}
</script>

<template>
  <div class="hero-wrap">
    <section class="hero">
      <img
        :src="siteContent.resolveImage(siteContent.hero.image)"
        alt="Wisata perahu di Sungai Mahakam Tenggarong"
        class="hero-bg"
        fetchpriority="high"
      />

      <div class="container hero-inner">
        <div class="hero-content">
          <span class="hero-eyebrow">{{ siteContent.hero.eyebrow }}</span>
          <h1 class="hero-title">{{ siteContent.hero.title }}</h1>
          <p class="hero-desc">{{ siteContent.hero.description }}</p>
          <RouterLink to="/paket" class="pill-btn">
            {{ siteContent.hero.primaryCta }}
            <AppIcon name="arrow-right" :size="18" />
          </RouterLink>
        </div>
      </div>
    </section>

    <div class="container search-container">
      <form class="search-bar" @submit.prevent="submitSearch">
        <label class="field">
          <AppIcon name="map-pin" :size="22" />
          <span class="field-text">
            <strong>Paket Wisata</strong>
            <select v-model="form.paket">
              <option value="">Mau ke mana?</option>
              <option v-for="pkg in packagesStore.activePackages" :key="pkg.id" :value="pkg.id">
                {{ pkg.name || pkg.title }}
              </option>
            </select>
          </span>
        </label>

        <label class="field">
          <AppIcon name="calendar" :size="22" />
          <span class="field-text">
            <strong>Tanggal</strong>
            <input v-model="form.tanggal" type="date" :min="today" />
          </span>
        </label>

        <label class="field">
          <AppIcon name="users" :size="22" />
          <span class="field-text">
            <strong>Peserta</strong>
            <input v-model.number="form.peserta" type="number" min="1" required />
          </span>
        </label>

        <button type="submit" class="pill-btn">
          Cari Paket
          <AppIcon name="arrow-right" :size="18" />
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 560px;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center right;
}

.hero-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  padding-top: 56px;
  padding-bottom: 96px;
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  max-width: 560px;
}

.hero-eyebrow {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #000000;
}

.hero-eyebrow::after {
  content: '';
  width: 80px;
  height: 1px;
  background: rgba(255, 255, 255, 0.25);
}

.hero-title {
  letter-spacing: -0.025em;
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  font-weight: 800;
  line-height: 1.05;
  color: #ffffff;
}

.hero-desc {
  max-width: 440px;
  font-size: 1.1rem;
  line-height: 1.6;
  color: #ffffff;
}

.pill-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 15px 28px;
  border: 0;
  border-radius: 999px;
  background: #0d0d0d;
  color: #fff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  transition: transform 0.2s;
}

.pill-btn:hover {
  transform: translateY(-2px);
}

.search-container {
  position: relative;
  z-index: 2;
  margin-top: -48px;
  margin-bottom: 32px;
}

.search-bar {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  padding: 20px;
  background: #fff;
  border-radius: 28px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.14);
}

.field {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.field-text {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.field-text strong {
  font-size: 0.85rem;
}

.field-text input,
.field-text select {
  width: 100%;
  border: 0;
  padding: 2px 0;
  background: transparent;
  font: inherit;
  font-size: 0.9rem;
  color: #666;
}

@media (min-width: 900px) {
  .search-bar {
    grid-template-columns: 1.3fr 1fr 0.8fr auto;
    align-items: center;
    padding: 14px 14px 14px 28px;
    border-radius: 999px;
  }

  .field + .field {
    border-left: 1px solid #e5e5e5;
    padding-left: 20px;
  }
}
</style>