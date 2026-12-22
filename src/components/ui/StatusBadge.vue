<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: String,
    required: true,
  },
})

const badgeClass = computed(() => {
  switch (props.value) {
    case 'Menunggu Konfirmasi':
    case 'pending':
      return 'badge-warning'
    case 'Dikonfirmasi':
      return 'badge-info'
    case 'Selesai':
    case 'Lunas':
    case 'approved':
      return 'badge-success'
    case 'Dibatalkan':
    case 'Belum Lunas':
      return 'badge-danger'
    case 'hidden':
      return 'badge-neutral'
    default:
      return 'badge-neutral'
  }
})

const label = computed(() => {
  if (props.value === 'pending') return 'Menunggu Moderasi'
  if (props.value === 'approved') return 'Disetujui'
  if (props.value === 'hidden') return 'Disembunyikan'
  return props.value
})
</script>

<template>
  <span class="badge" :class="badgeClass">{{ label }}</span>
</template>
