import { SITE_CONFIG } from '@/config/site'

/**
 * Perbarui judul halaman dan meta description untuk SEO dasar tiap rute/paket.
 */
export function updatePageSEO({ title, description }) {
  const fullTitle = title ? `${title} | ${SITE_CONFIG.brandName}` : `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`
  document.title = fullTitle

  let meta = document.querySelector('meta[name="description"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'description')
    document.head.appendChild(meta)
  }
  meta.setAttribute(
    'content',
    description ||
      'Melani Tour menyediakan katalog paket wisata Tenggarong, Kutai Kartanegara, dan Kalimantan Timur dengan pemesanan mudah lewat WhatsApp.',
  )
}
