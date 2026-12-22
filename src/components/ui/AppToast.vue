<script setup>
import { useToastStore } from '@/stores/toast'
import AppIcon from './AppIcon.vue'

const toast = useToastStore()

function iconName(type) {
  if (type === 'success') return 'check-circle'
  if (type === 'error') return 'alert'
  if (type === 'warning') return 'alert'
  return 'info'
}
</script>

<template>
  <div class="toast-container" aria-live="polite" aria-atomic="true">
    <TransitionGroup name="toast">
      <div
        v-for="item in toast.items"
        :key="item.id"
        class="toast-item"
        :class="`toast-${item.type}`"
        role="status"
      >
        <AppIcon :name="iconName(item.type)" :size="18" class="toast-icon" />
        <span class="toast-message">{{ item.message }}</span>
        <button class="toast-close" aria-label="Tutup notifikasi" @click="toast.remove(item.id)">
          <AppIcon name="x" :size="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(360px, calc(100vw - 32px));
  pointer-events: none;
}

.toast-item {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 13px 14px;
  border-radius: var(--radius-sm);
  background: #fff;
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-md);
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--color-text);
}

.toast-success {
  border-left: 4px solid var(--color-success);
}
.toast-success .toast-icon {
  color: var(--color-success);
}

.toast-error {
  border-left: 4px solid var(--color-danger);
}
.toast-error .toast-icon {
  color: var(--color-danger);
}

.toast-warning {
  border-left: 4px solid var(--color-warning);
}
.toast-warning .toast-icon {
  color: var(--color-warning);
}

.toast-info {
  border-left: 4px solid var(--color-primary);
}
.toast-info .toast-icon {
  color: var(--color-primary);
}

.toast-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.toast-message {
  flex: 1;
  line-height: 1.45;
}

.toast-close {
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  padding: 2px;
  border-radius: 6px;
}

.toast-close:hover {
  color: var(--color-text);
  background: var(--color-bg-alt);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 220ms ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(24px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(24px) scale(0.96);
}
</style>
