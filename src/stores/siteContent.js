import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, resolvePackagePhotoUrl } from '@/lib/supabase'
import { SITE_CONFIG } from '@/config/site'
import { FAVORITE_DESTINATIONS } from '@/data/seed'

export const DEFAULT_SITE_CONTENT = {
  general: {
    brandName: SITE_CONFIG.brandName,
    tagline: 'Tenggarong · Kukar',
    founded: SITE_CONFIG.founded,
    location: SITE_CONFIG.location,
    address: SITE_CONFIG.address,
    whatsappAdmin: SITE_CONFIG.whatsappAdmin,
    whatsappDisplay: SITE_CONFIG.whatsappDisplay,
    instagramHandle: SITE_CONFIG.instagramHandle,
    instagramUrl: SITE_CONFIG.instagramUrl,
    operatingHours: SITE_CONFIG.operatingHours,
    mapsUrl: SITE_CONFIG.mapsUrl,
    footerDesc: `Biro perjalanan wisata lokal yang berdiri sejak ${SITE_CONFIG.founded} di ${SITE_CONFIG.location}. Siap menemani liburan sungai, budaya, dan bahari Kalimantan Timur Anda.`,
  },
  hero: {
    eyebrow: 'Tenggarong, Kutai Kartanegara · Sejak 2023',
    title: 'Jelajahi Pesona Mahakam & Kalimantan Timur Tanpa Ribet',
    description:
      'Temukan pilihan paket wisata sungai, sejarah Kesultanan Kutai, budaya Dayak, hingga liburan bahari Derawan. Lihat jadwal dan harga secara transparan, lalu pesan langsung bersama admin Melani Tour.',
    primaryCta: 'Lihat Paket',
    secondaryCta: 'Pesan Sekarang',
    image: '/images/hero-mahakam.jpg',
    floatingTitle: 'Susur Sungai Mahakam',
    floatingSubtitle: 'Favorit Wisatawan · Setiap Sore',
  },
  benefits: [
    {
      icon: 'award',
      title: 'Berdiri Sejak Juli 2023',
      desc: 'Berbasis di Tenggarong dengan pemahaman mendalam destinasi lokal Kutai Kartanegara.',
    },
    {
      icon: 'message-circle',
      title: 'Pesan Mudah via WhatsApp',
      desc: 'Isi formulir singkat, pesanan tercatat rapi, lalu lanjut konfirmasi langsung dengan admin.',
    },
    {
      icon: 'shield',
      title: 'Harga Transparan',
      desc: 'Tersedia paket per orang maupun per rombongan tanpa biaya tersembunyi.',
    },
    {
      icon: 'compass',
      title: 'Pemandu Lokal Ramah',
      desc: 'Didampingi tim lokal berpengalaman untuk perjalanan aman, nyaman, dan berkesan.',
    },
  ],
  destinations: FAVORITE_DESTINATIONS.map((d) => ({ ...d })),
  gallery: [],
  cta: {
    eyebrow: 'Siap Berangkat?',
    title: 'Rencanakan Liburan Impian Anda Bersama Melani Tour',
    description:
      'Bingung memilih paket yang pas atau ingin itinerary khusus rombongan? Diskusikan langsung bersama admin kami melalui WhatsApp.',
    whatsappLabel: 'Chat WhatsApp Sekarang',
    bookingLabel: 'Isi Form Booking',
  },
}

function cloneDefault(key) {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT[key]))
}

export const useSiteContentStore = defineStore('siteContent', () => {
  const general = ref(cloneDefault('general'))
  const hero = ref(cloneDefault('hero'))
  const benefits = ref(cloneDefault('benefits'))
  const destinations = ref(cloneDefault('destinations'))
  const gallery = ref(cloneDefault('gallery'))
  const cta = ref(cloneDefault('cta'))

  const loaded = ref(false)
  const loading = ref(false)

  function applySection(key, data) {
    if (!data) return
    if (key === 'general') {
      general.value = { ...cloneDefault('general'), ...data }
    } else if (key === 'hero') {
      hero.value = { ...cloneDefault('hero'), ...data }
    } else if (key === 'benefits' && Array.isArray(data.items)) {
      benefits.value = data.items
    } else if (key === 'destinations' && Array.isArray(data.items)) {
      destinations.value = data.items
    } else if (key === 'gallery' && Array.isArray(data.items)) {
      gallery.value = data.items
    } else if (key === 'cta') {
      cta.value = { ...cloneDefault('cta'), ...data }
    }
  }

  async function fetchContents(force = false) {
    if (loaded.value && !force) return
    loading.value = true
    try {
      const { data, error } = await supabase.from('site_contents').select('key, data')
      if (error) throw error
      for (const row of data || []) {
        applySection(row.key, row.data)
      }
      loaded.value = true
    } catch {
      // Gunakan default jika tabel belum dibuat atau belum diisi
    } finally {
      loading.value = false
    }
  }

  async function saveSection(key, payload) {
    const dbPayload = Array.isArray(payload) ? { items: payload } : payload
    const { error } = await supabase
      .from('site_contents')
      .upsert({ key, data: dbPayload, updated_at: new Date().toISOString() }, { onConflict: 'key' })

    if (error) throw error
    applySection(key, dbPayload)
  }

  async function uploadSiteImage(file, prefix = 'site') {
    const ext = file.name?.split('.').pop() || 'webp'
    const path = `${prefix}/${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('package-photos')
      .upload(path, file, { contentType: file.type || 'image/webp', upsert: false })
    if (uploadError) throw uploadError
    return path
  }

  function resolveImage(path) {
    return resolvePackagePhotoUrl(path)
  }

  return {
    general,
    hero,
    benefits,
    destinations,
    gallery,
    cta,
    loaded,
    loading,
    fetchContents,
    saveSection,
    uploadSiteImage,
    resolveImage,
  }
})