<script setup>
import StarRating from '@/components/ui/StarRating.vue'
import { formatDateID } from '@/utils/format'

defineProps({
  item: {
    type: Object,
    required: true,
  },
})

function initials(name) {
  return String(name || 'W')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('')
}
</script>

<template>
  <article class="testi-card">
    <div class="testi-top">
      <StarRating :model-value="item.rating" :size="17" />
      <span class="testi-date">{{ formatDateID(item.created_at) }}</span>
    </div>

    <p class="testi-comment">“{{ item.comment }}”</p>

    <div class="testi-author">
      <div class="testi-avatar" aria-hidden="true">{{ initials(item.name) }}</div>
      <div class="testi-author-info">
        <strong class="testi-name">{{ item.name }}</strong>
        <span class="testi-pkg">{{ item.package_name || 'Wisatawan Melani Tour' }}</span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.testi-card {
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 22px;
  box-shadow: var(--shadow-xs);
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
}

.testi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.testi-date {
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.testi-comment {
  color: var(--color-text-secondary);
  font-size: 0.94rem;
  line-height: 1.65;
  flex: 1;
}

.testi-author {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}

.testi-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-weight: 800;
  font-size: 0.85rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.testi-author-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.testi-name {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--color-text);
}

.testi-pkg {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
