<script setup>
import { onMounted } from 'vue'
import { useSiteContentStore } from '@/stores/siteContent'
import GallerySection from '@/components/public/GallerySection.vue'

const siteContent = useSiteContentStore()

onMounted(() => {
  siteContent.fetchContents().catch(() => {})
})
</script>

<template>
  <GallerySection semua />
</template>