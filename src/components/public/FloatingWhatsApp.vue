<script setup>
import { computed } from 'vue'
import { useSiteContentStore } from '@/stores/siteContent'
import { buildWhatsAppUrl } from '@/utils/format'
import AppIcon from '@/components/ui/AppIcon.vue'

const siteContent = useSiteContentStore()

const waUrl = computed(() =>
  buildWhatsAppUrl(
    `Halo Admin ${siteContent.general.brandName}, saya tertarik dengan paket wisata Anda. Boleh minta informasi lengkap?`,
    siteContent.general.whatsappAdmin,
  ),
)
</script>

<template>
  <a
    :href="waUrl"
    target="_blank"
    rel="noopener noreferrer"
    class="wa-fab"
    aria-label="Chat WhatsApp admin Melani Tour"
    title="Chat WhatsApp Melani Tour"
  >
    <AppIcon name="message-circle" :size="24" stroke-width="2.2" />
    <span class="wa-fab-label">Chat WhatsApp</span>
  </a>
</template>

<style scoped>
.wa-fab {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 80;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  border-radius: var(--radius-full);
  background: var(--color-whatsapp);
  color: #fff;
  font-weight: 700;
  font-size: 0.9rem;
  box-shadow: 0 10px 26px rgba(37, 211, 102, 0.42);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast),
    background var(--transition-fast);
}

.wa-fab:hover {
  background: var(--color-whatsapp-dark);
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(37, 211, 102, 0.48);
}

.wa-fab-label {
  display: none;
}

@media (min-width: 640px) {
  .wa-fab {
    right: 26px;
    bottom: 26px;
    padding: 13px 20px;
  }
  .wa-fab-label {
    display: inline;
  }
}
</style>
