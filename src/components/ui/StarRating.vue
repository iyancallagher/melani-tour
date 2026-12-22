<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 0,
  },
  interactive: {
    type: Boolean,
    default: false,
  },
  size: {
    type: Number,
    default: 18,
  },
})

const emit = defineEmits(['update:modelValue'])
const hoverVal = ref(0)

function isFilled(star) {
  const target = props.interactive && hoverVal.value ? hoverVal.value : props.modelValue
  return star <= target
}
</script>

<template>
  <div
    class="star-rating"
    :class="{ 'is-interactive': interactive }"
    :aria-label="`Rating ${modelValue} dari 5 bintang`"
    @mouseleave="hoverVal = 0"
  >
    <button
      v-for="star in 5"
      :key="star"
      type="button"
      class="star-btn"
      :class="{ 'is-filled': isFilled(star) }"
      :disabled="!interactive"
      :aria-label="`Beri rating ${star} bintang`"
      @mouseenter="interactive && (hoverVal = star)"
      @click="interactive && emit('update:modelValue', star)"
    >
      <AppIcon :name="isFilled(star) ? 'star-filled' : 'star'" :size="size" />
    </button>
  </div>
</template>

<style scoped>
.star-rating {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.star-btn {
  background: none;
  border: none;
  padding: 0;
  color: #cbd5dc;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: default;
  transition: transform var(--transition-fast), color var(--transition-fast);
}

.star-btn.is-filled {
  color: #f59e0b;
}

.star-rating.is-interactive .star-btn {
  cursor: pointer;
  padding: 3px;
}

.star-rating.is-interactive .star-btn:hover {
  transform: scale(1.15);
}
</style>
