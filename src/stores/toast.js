import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const items = ref([])
  let nextId = 1

  function show(message, type = 'info', duration = 3800) {
    const id = nextId++
    items.value.push({ id, message, type })
    if (duration > 0) {
      setTimeout(() => remove(id), duration)
    }
    return id
  }

  function success(message, duration = 3800) {
    return show(message, 'success', duration)
  }

  function error(message, duration = 4500) {
    return show(message, 'error', duration)
  }

  function warning(message, duration = 4200) {
    return show(message, 'warning', duration)
  }

  function remove(id) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  return { items, show, success, error, warning, remove }
})
