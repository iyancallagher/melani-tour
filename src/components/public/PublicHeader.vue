<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppLogo from '@/components/ui/AppLogo.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const mobileOpen = ref(false)

const navLinks = [
  { label: 'Beranda', to: '/' },
  { label: 'Katalog', to: '/paket' },
  { label: 'Galeri', to: '/galeri' }, 
  { label: 'Testimoni', to: '/testimoni' },
  { label: 'Kontak', to: '/kontak' },
]

function isActive(to) {
  if (to === '/') return route.path === '/'
  return route.path.startsWith(to)
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  },
)
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="header-brand" aria-label="Beranda Melani Tour">
        <AppLogo />
      </RouterLink>

      <nav class="desktop-nav" aria-label="Navigasi utama">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="nav-link"
          :class="{ 'is-active': isActive(link.to) }"
        >
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="header-actions">
        <RouterLink to="/booking" class="btn btn-accent btn-sm desktop-cta">
          Pesan Sekarang
        </RouterLink>
        <button
          type="button"
          class="hamburger-btn"
          :aria-expanded="mobileOpen"
          aria-label="Toggle menu navigasi"
          @click="mobileOpen = !mobileOpen"
        >
          <AppIcon :name="mobileOpen ? 'x' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <Transition name="slide-down">
      <div v-if="mobileOpen" class="mobile-menu">
        <div class="container mobile-menu-inner">
          <RouterLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="mobile-nav-link"
            :class="{ 'is-active': isActive(link.to) }"
          >
            {{ link.label }}
            <AppIcon name="chevron-right" :size="16" />
          </RouterLink>
          <div class="mobile-menu-cta">
            <RouterLink to="/booking" class="btn btn-accent btn-block">
              Pesan Sekarang
            </RouterLink>
            <RouterLink to="/admin/login" class="mobile-admin-link">
              Login Admin
            </RouterLink>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 90;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border);
  height: var(--header-height);
}

.header-inner {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.desktop-nav {
  display: none;
  align-items: center;
  gap: 6px;
}

.nav-link {
  padding: 8px 14px;
  border-radius: var(--radius-xs);
  font-size: 0.93rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  transition: all var(--transition-fast);
}

.nav-link:hover {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.nav-link.is-active {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.desktop-cta {
  display: none;
}

.hamburger-btn {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: #fff;
  color: var(--color-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.mobile-menu {
  position: absolute;
  top: var(--header-height);
  left: 0;
  right: 0;
  background: #fff;
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-md);
}

.mobile-menu-inner {
  padding-top: 12px;
  padding-bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 14px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  color: var(--color-text);
}

.mobile-nav-link.is-active {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.mobile-menu-cta {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
}

.mobile-admin-link {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

@media (min-width: 768px) {
  .desktop-nav {
    display: flex;
  }
  .desktop-cta {
    display: inline-flex;
  }
  .hamburger-btn {
    display: none;
  }
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 180ms ease;
}
.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
