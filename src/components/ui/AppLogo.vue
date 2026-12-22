<script setup>
defineProps({
  light: {
    type: Boolean,
    default: false,
  },
  compact: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <span class="brand-logo" :class="{ 'is-light': light }">
    <span class="brand-mark">
      <img src="/images/logo.jpeg" alt="Logo Melani Tour" class="brand-img" />
    </span>
    <span v-if="!compact" class="brand-text">
      <strong class="brand-name">Melani Tour</strong>
      <span class="brand-sub">Tenggarong · Kukar</span>
    </span>
  </span>
</template>

<style scoped>
.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  box-shadow: 0 4px 12px rgba(11, 79, 108, 0.12);
}

.brand-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.brand-logo.is-light .brand-mark {
  background: #fff;
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.brand-name {
  font-size: 1.08rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--color-primary);
}

.brand-sub {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--color-text-muted);
  margin-top: 2px;
}

.brand-logo.is-light .brand-name {
  color: #fff;
}

.brand-logo.is-light .brand-sub {
  color: rgba(255, 255, 255, 0.72);
}
</style>
