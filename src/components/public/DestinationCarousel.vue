<script setup>
import { ref } from 'vue'
import { resolvePackagePhotoUrl } from '@/lib/supabase'
import AppIcon from '@/components/ui/AppIcon.vue'

defineProps({
  items: {
    type: Array,
    required: true,
  },
})

const trackRef = ref(null)

function scrollTrack(direction) {
  if (!trackRef.value) return
  const step = Math.max(280, Math.round(trackRef.value.clientWidth * 0.72))
  trackRef.value.scrollBy({
    left: direction === 'next' ? step : -step,
    behavior: 'smooth',
  })
}
</script>

<template>
  <div class="carousel-wrap">
    <div class="carousel-controls">
      <button
        type="button"
        class="carousel-btn"
        aria-label="Geser destinasi ke kiri"
        @click="scrollTrack('prev')"
      >
        <AppIcon name="chevron-left" :size="20" />
      </button>
      <button
        type="button"
        class="carousel-btn"
        aria-label="Geser destinasi ke kanan"
        @click="scrollTrack('next')"
      >
        <AppIcon name="chevron-right" :size="20" />
      </button>
    </div>

    <div ref="trackRef" class="carousel-track">
      <RouterLink
        v-for="item in items"
        :key="item.id"
        :to="{ path: '/paket', query: { cari: item.query } }"
        class="dest-card"
      >
        <div class="dest-media">
          <img
            :src="resolvePackagePhotoUrl(item.image)"
            :alt="item.name"
            loading="lazy"
            decoding="async"
            class="dest-img"
          />
          <div class="dest-overlay">
            <h3 class="dest-name">{{ item.name }}</h3>
            <p class="dest-sub">{{ item.subtitle }}</p>
            <span class="dest-cta">
              Lihat Paket
              <AppIcon name="arrow-right" :size="15" />
            </span>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.carousel-wrap {
  position: relative;
}

.carousel-controls {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 16px;
}

.carousel-btn {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-full);
  border: 1.5px solid var(--color-border-strong);
  background: #fff;
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.carousel-btn:hover {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #fff;
}

.carousel-track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 84%;
  gap: 20px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-bottom: 6px;
}

.carousel-track::-webkit-scrollbar {
  display: none;
}

@media (min-width: 640px) {
  .carousel-track {
    grid-auto-columns: 46%;
  }
}

@media (min-width: 1024px) {
  .carousel-track {
    grid-auto-columns: 31%;
  }
}

.dest-card {
  scroll-snap-align: start;
  display: block;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.dest-media {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--color-primary-dark);
}

.dest-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 450ms ease;
}

.dest-card:hover .dest-img {
  transform: scale(1.06);
}

.dest-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(7, 47, 65, 0.92) 0%,
    rgba(7, 47, 65, 0.42) 52%,
    rgba(7, 47, 65, 0.06) 100%
  );
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  color: #fff;
}

.dest-name {
  color: #fff;
  font-size: 1.2rem;
  font-weight: 800;
}

.dest-sub {
  margin-top: 6px;
  font-size: 0.85rem;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.86);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dest-cta {
  margin-top: 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #ffb870;
}
</style>
