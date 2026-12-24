import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { updatePageSEO } from '@/utils/seo'

import PublicLayout from '@/layouts/PublicLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'

import HomeView from '@/views/public/HomeView.vue'
import CatalogView from '@/views/public/CatalogView.vue'
import PackageDetailView from '@/views/public/PackageDetailView.vue'
import BookingView from '@/views/public/BookingView.vue'
import TestimonialsView from '@/views/public/TestimonialsView.vue'
import ContactView from '@/views/public/ContactView.vue'
import GalleryView from '@/views/public/GalleryView.vue'

import AdminLoginView from '@/views/admin/AdminLoginView.vue'
import AdminDashboardView from '@/views/admin/AdminDashboardView.vue'
import AdminPackagesView from '@/views/admin/AdminPackagesView.vue'
import AdminBookingsView from '@/views/admin/AdminBookingsView.vue'
import AdminTestimonialsView from '@/views/admin/AdminTestimonialsView.vue'
import AdminSectionsView from '@/views/admin/AdminSectionsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: PublicLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
          meta: {
            title: 'Paket Wisata Tenggarong & Kalimantan Timur',
            description:
              'Melani Tour — Katalog paket wisata Tenggarong, Sungai Mahakam, Pulau Kumala, Budaya Dayak, dan Derawan sejak Juli 2023. Pesan mudah lewat WhatsApp.',
          },
        },
        {
          path: 'paket',
          name: 'catalog',
          component: CatalogView,
          meta: {
            title: 'Katalog Paket Wisata',
            description:
              'Cari dan saring pilihan paket wisata aktif Melani Tour berdasarkan nama, destinasi, maupun tipe harga per orang dan per rombongan.',
          },
        },
        {
          path: 'paket/:slug',
          name: 'package-detail',
          component: PackageDetailView,
          meta: {
            title: 'Detail Paket Wisata',
          },
        },
        {
          path: 'booking',
          name: 'booking',
          component: BookingView,
          meta: {
            title: 'Booking Online',
            description:
              'Isi formulir pemesanan paket wisata Melani Tour, dapatkan kode pesanan unik, dan lanjutkan konfirmasi via WhatsApp admin.',
          },
        },
        {
          path: 'testimoni',
          name: 'testimonials',
          component: TestimonialsView,
          meta: {
            title: 'Testimoni Pelanggan',
            description:
              'Baca ulasan asli wisatawan terverifikasi yang telah menikmati perjalanan bersama Melani Tour.',
          },
        },
        {
          path: 'kontak',
          name: 'contact',
          component: ContactView,
          meta: {
            title: 'Kontak & Lokasi',
            description:
              'Hubungi Melani Tour melalui WhatsApp, Instagram @melani.tour, atau kunjungi lokasi kami di Tenggarong, Kutai Kartanegara.',
          },
        },
         {
          path: 'galeri',
          name: 'gallery',
          component: GalleryView,
          meta: {
            title: 'Galeri Foto',
            description:
              'Lihat momen perjalanan dan keindahan destinasi wisata Kalimantan Timur bersama Melani Tour.',
          },
        },
      ],
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: AdminLoginView,
      meta: {
        title: 'Login Admin',
        guestOnly: true,
      },
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'admin-dashboard',
          component: AdminDashboardView,
          meta: { title: 'Dashboard Admin' },
        },
        {
          path: 'paket',
          name: 'admin-packages',
          component: AdminPackagesView,
          meta: { title: 'Kelola Paket Wisata' },
        },
        {
          path: 'pesanan',
          name: 'admin-bookings',
          component: AdminBookingsView,
          meta: { title: 'Kelola Pesanan' },
        },
        {
          path: 'testimoni',
          name: 'admin-testimonials',
          component: AdminTestimonialsView,
          meta: { title: 'Moderasi Ulasan' },
        },
        {
          path: 'konten',
          name: 'admin-sections',
          component: AdminSectionsView,
          meta: { title: 'Kelola Konten Website' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.ensureInitialized()

  if (to.matched.some((r) => r.meta.requiresAuth) && !auth.isAuthenticated) {
    return { path: '/admin/login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { path: '/admin' }
  }

  return true
})

router.afterEach((to) => {
  if (to.name !== 'package-detail') {
    updatePageSEO({
      title: to.meta.title,
      description: to.meta.description,
    })
  }
})

export default router
