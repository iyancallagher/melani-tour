<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBookingsStore } from '@/stores/bookings'
import { useTestimonialsStore } from '@/stores/testimonials'
import { useToastStore } from '@/stores/toast'
import AppLogo from '@/components/ui/AppLogo.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const bookingsStore = useBookingsStore()
const testimonialsStore = useTestimonialsStore()
const toast = useToastStore()

const collapsed = ref(false)
const mobileOpen = ref(false)

const navItems = [
  { label: 'Dashboard', to: '/admin', icon: 'dashboard', exact: true },
  { label: 'Kelola Paket', to: '/admin/paket', icon: 'package' },
  { label: 'Kelola Pesanan', to: '/admin/pesanan', icon: 'clipboard', badge: 'bookings' },
  { label: 'Moderasi Ulasan', to: '/admin/testimoni', icon: 'message-square', badge: 'reviews' },
  { label: 'Kelola Konten', to: '/admin/konten', icon: 'image' },
]

function isActive(item) {
  if (item.exact) return route.path === item.to
  return route.path.startsWith(item.to)
}

function getBadgeCount(type) {
  if (type === 'bookings') return bookingsStore.pendingCount
  if (type === 'reviews') return testimonialsStore.pendingCount
  return 0
}

async function handleLogout() {
  await auth.logout()
  toast.success('Anda telah keluar dari panel admin.')
  router.push('/admin/login')
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  },
)
</script>

<template>
  <div class="admin-shell" :class="{ 'is-collapsed': collapsed }">
    <div v-if="mobileOpen" class="sidebar-backdrop" @click="mobileOpen = false" />

    <aside class="admin-sidebar" :class="{ 'is-mobile-open': mobileOpen }">
      <div class="sidebar-header">
        <RouterLink to="/admin" class="sidebar-brand">
          <AppLogo light :compact="collapsed" />
        </RouterLink>
        <button
          type="button"
          class="sidebar-close-mobile"
          aria-label="Tutup sidebar"
          @click="mobileOpen = false"
        >
          <AppIcon name="x" :size="20" />
        </button>
      </div>

      <nav class="sidebar-nav" aria-label="Menu Admin">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="sidebar-link"
          :class="{ 'is-active': isActive(item) }"
          :title="collapsed ? item.label : undefined"
        >
          <AppIcon :name="item.icon" :size="20" class="sidebar-icon" />
          <span v-if="!collapsed" class="sidebar-label">{{ item.label }}</span>
          <span
            v-if="item.badge && getBadgeCount(item.badge) > 0"
            class="sidebar-badge"
            :class="{ 'is-dot': collapsed }"
          >
            {{ collapsed ? '' : getBadgeCount(item.badge) }}
          </span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer">
        <RouterLink to="/" class="sidebar-link" :title="collapsed ? 'Lihat Website' : undefined">
          <AppIcon name="external-link" :size="19" class="sidebar-icon" />
          <span v-if="!collapsed" class="sidebar-label">Lihat Website</span>
        </RouterLink>
        <button
          type="button"
          class="sidebar-link sidebar-logout"
          :title="collapsed ? 'Logout' : undefined"
          @click="handleLogout"
        >
          <AppIcon name="logout" :size="19" class="sidebar-icon" />
          <span v-if="!collapsed" class="sidebar-label">Logout</span>
        </button>
      </div>
    </aside>

    <div class="admin-content-wrap">
      <header class="admin-topbar">
        <div class="topbar-left">
          <button
            type="button"
            class="topbar-toggle mobile-only"
            aria-label="Buka menu sidebar"
            @click="mobileOpen = true"
          >
            <AppIcon name="menu" :size="21" />
          </button>
          <button
            type="button"
            class="topbar-toggle desktop-only"
            :aria-label="collapsed ? 'Perluas sidebar' : 'Lipat sidebar'"
            @click="collapsed = !collapsed"
          >
            <AppIcon name="panel-left" :size="20" />
          </button>
          <div class="topbar-title-group">
            <h1 class="topbar-title">{{ route.meta.title || 'Panel Admin' }}</h1>
          </div>
        </div>

        <div class="topbar-right">
          <span class="admin-user-pill">
            <span class="user-avatar">{{ auth.adminDisplayName[0] || 'A' }}</span>
            <span class="user-name">{{ auth.adminDisplayName }}</span>
          </span>
        </div>
      </header>

      <main class="admin-main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  background: var(--color-bg-alt);
  display: flex;
}

.admin-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: #072f41;
  color: rgba(255, 255, 255, 0.85);
  display: flex;
  flex-direction: column;
  z-index: 200;
  transform: translateX(-100%);
  transition: transform var(--transition-base), width var(--transition-base);
}

.admin-sidebar.is-mobile-open {
  transform: translateX(0);
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(7, 47, 65, 0.5);
  z-index: 190;
}

.sidebar-header {
  height: 72px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-close-mobile {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: #fff;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sidebar-nav {
  padding: 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.sidebar-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  color: rgba(255, 255, 255, 0.78);
  font-size: 0.92rem;
  font-weight: 600;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  transition: all var(--transition-fast);
}

.sidebar-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.sidebar-link.is-active {
  background: var(--color-accent);
  color: #fff;
  box-shadow: 0 6px 16px rgba(242, 140, 40, 0.25);
}

.sidebar-icon {
  flex-shrink: 0;
}

.sidebar-badge {
  margin-left: auto;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: var(--radius-full);
  background: #ef4444;
  color: #fff;
  font-size: 0.72rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sidebar-badge.is-dot {
  position: absolute;
  top: 8px;
  right: 8px;
  min-width: 9px;
  width: 9px;
  height: 9px;
  padding: 0;
}

.sidebar-footer {
  padding: 14px 12px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sidebar-logout:hover {
  background: rgba(239, 68, 68, 0.18);
  color: #fca5a5;
}

.admin-content-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-topbar {
  position: sticky;
  top: 0;
  z-index: 80;
  height: 72px;
  background: #fff;
  border-bottom: 1px solid var(--color-border);
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.topbar-toggle {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: #fff;
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.topbar-toggle:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.desktop-only {
  display: none;
}

.topbar-title {
  font-size: 1.15rem;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.admin-user-pill {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 5px 12px 5px 5px;
  border-radius: var(--radius-full);
  background: var(--color-bg-alt);
  border: 1px solid var(--color-border);
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-full);
  background: var(--color-primary);
  color: #fff;
  font-size: 0.82rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.user-name {
  display: none;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--color-text);
}

@media (min-width: 640px) {
  .user-name {
    display: inline;
  }
}

.admin-main {
  padding: 22px 20px 44px;
  flex: 1;
}

@media (min-width: 1024px) {
  .admin-sidebar {
    transform: translateX(0);
  }
  .admin-content-wrap {
    margin-left: var(--sidebar-width);
    transition: margin-left var(--transition-base);
  }
  .admin-shell.is-collapsed .admin-sidebar {
    width: var(--sidebar-collapsed);
  }
  .admin-shell.is-collapsed .admin-content-wrap {
    margin-left: var(--sidebar-collapsed);
  }
  .admin-shell.is-collapsed .sidebar-header {
    justify-content: center;
    padding: 0 12px;
  }
  .admin-shell.is-collapsed .sidebar-link {
    justify-content: center;
    padding: 12px;
  }
  .sidebar-close-mobile,
  .mobile-only {
    display: none;
  }
  .desktop-only {
    display: inline-flex;
  }
  .admin-topbar {
    padding: 0 28px;
  }
  .admin-main {
    padding: 28px 28px 48px;
  }
}
</style>
