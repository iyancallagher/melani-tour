<script setup>
import { computed } from 'vue'
import { formatPriceType, formatRupiah } from '@/utils/format'
import AppIcon from '@/components/ui/AppIcon.vue'

const props = defineProps({
  pkg: {
    type: Object,
    required: true,
  },
})

const coverPhoto = computed(() => {
  const photos = props.pkg.photos || []
  const sorted = [...photos].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  return sorted[0]?.url || sorted[0]?.path || '/images/susur-mahakam.jpg'
})
</script>

<template>
  <article class="pkg-card">
    <RouterLink :to="`/paket/${pkg.slug}`" class="pkg-media">
      <img
        :src="coverPhoto"
        :alt="pkg.name"
        loading="lazy"
        decoding="async"
        class="pkg-img"
      />
      <span v-if="pkg.is_featured" class="pkg-badge">
        <AppIcon name="sparkles" :size="13" />
        Unggulan
      </span>
      <span class="pkg-type-chip" :class="pkg.price_type === 'per_group' ? 'is-group' : ''">
        {{ pkg.price_type === 'per_group' ? 'Per Rombongan' : 'Per Orang' }}
      </span>
    </RouterLink>

    <div class="pkg-body">
      <div class="pkg-meta">
        <span class="pkg-meta-item">
          <AppIcon name="map-pin" :size="14" />
          {{ pkg.destination }}
        </span>
        <span class="pkg-meta-item">
          <AppIcon name="clock" :size="14" />
          {{ pkg.duration }}
        </span>
      </div>

      <RouterLink :to="`/paket/${pkg.slug}`" class="pkg-title-link">
        <h3 class="pkg-title">{{ pkg.name }}</h3>
      </RouterLink>

      <div class="pkg-footer">
        <div class="pkg-price-wrap">
          <span class="pkg-price-label">Mulai dari</span>
          <div class="pkg-price-row">
            <strong class="pkg-price">{{ formatRupiah(pkg.price) }}</strong>
            <span class="pkg-unit">/ {{ formatPriceType(pkg.price_type) }}</span>
          </div>
        </div>

        <RouterLink :to="`/paket/${pkg.slug}`" class="btn btn-primary btn-sm">
          Detail
          <AppIcon name="arrow-right" :size="15" />
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.pkg-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);
  overflow: hidden;
  transition: transform var(--transition-base), box-shadow var(--transition-base),
    border-color var(--transition-base);
}

.pkg-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--color-border-strong);
}

.pkg-media {
  position: relative;
  display: block;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--color-bg-alt);
}

.pkg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 420ms ease;
}

.pkg-card:hover .pkg-img {
  transform: scale(1.05);
}

.pkg-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: var(--radius-full);
  background: var(--color-accent);
  color: #fff;
  font-size: 0.74rem;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
}

.pkg-type-chip {
  position: absolute;
  bottom: 12px;
  right: 12px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: rgba(11, 79, 108, 0.88);
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
  backdrop-filter: blur(6px);
}

.pkg-type-chip.is-group {
  background: rgba(19, 37, 48, 0.88);
}

.pkg-body {
  padding: 18px 20px 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 10px;
}

.pkg-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  font-weight: 500;
}

.pkg-meta-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.pkg-meta-item svg {
  color: var(--color-primary);
  flex-shrink: 0;
}

.pkg-title-link:hover .pkg-title {
  color: var(--color-primary);
}

.pkg-title {
  font-size: 1.12rem;
  font-weight: 800;
  line-height: 1.32;
  transition: color var(--transition-fast);
}

.pkg-footer {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
}

.pkg-price-wrap {
  display: flex;
  flex-direction: column;
}

.pkg-price-label {
  font-size: 0.73rem;
  color: var(--color-text-muted);
  font-weight: 600;
}

.pkg-price-row {
  display: flex;
  align-items: baseline;
  gap: 4px;
  flex-wrap: wrap;
}

.pkg-price {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--color-primary);
}

.pkg-unit {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  font-weight: 600;
}
</style>
