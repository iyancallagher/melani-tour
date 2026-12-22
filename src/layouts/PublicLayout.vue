<script setup>
import PublicHeader from '@/components/public/PublicHeader.vue'
import PublicFooter from '@/components/public/PublicFooter.vue'
import FloatingWhatsApp from '@/components/public/FloatingWhatsApp.vue'
</script>

<template>
  <div class="public-shell">
    <PublicHeader />
    <main class="public-main">
      <RouterView />
    </main>
    <PublicFooter />
    <FloatingWhatsApp />
  </div>
</template>

<style scoped>
.public-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.public-main {
  flex: 1;
}
</style>
