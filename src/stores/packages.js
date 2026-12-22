import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase, resolvePackagePhotoUrl } from '@/lib/supabase'
import { INITIAL_PACKAGES } from '@/data/seed'
import { slugify } from '@/utils/format'

function normalizeListField(val) {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean)
  if (typeof val === 'string') {
    const trimmed = val.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed.map((s) => String(s).trim()).filter(Boolean)
      } catch {
        // Fallback newline split
      }
    }
    return trimmed
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

function mapPackageRow(row) {
  const photos = Array.isArray(row.package_photos)
    ? [...row.package_photos]
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((ph) => ({
          ...ph,
          url: resolvePackagePhotoUrl(ph.path),
        }))
    : []

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    destination: row.destination || '',
    duration: row.duration || '',
    price_type: row.price_type === 'per_group' ? 'per_group' : 'per_person',
    price: Number(row.price) || 0,
    is_active: Boolean(row.is_active),
    is_featured: Boolean(row.is_featured),
    description: row.description || '',
    itinerary: normalizeListField(row.itinerary),
    facilities: normalizeListField(row.facilities),
    photos,
    created_at: row.created_at,
  }
}

export const usePackagesStore = defineStore('packages', () => {
  const packages = ref([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref(null)

  const activePackages = computed(() => packages.value.filter((p) => p.is_active))

  const featuredPackages = computed(() =>
    packages.value.filter((p) => p.is_active && p.is_featured).slice(0, 6),
  )

  const uniqueDestinations = computed(() => {
    const set = new Set(activePackages.value.map((p) => p.destination).filter(Boolean))
    return Array.from(set).sort()
  })

  async function fetchPackages(force = false) {
    if (loaded.value && !force) return packages.value
    loading.value = true
    error.value = null
    try {
      const { data, error: sbError } = await supabase
        .from('packages')
        .select('*, package_photos(id, package_id, path, sort_order)')
        .order('id', { ascending: false })

      if (sbError) throw sbError
      packages.value = (data || []).map(mapPackageRow)
      loaded.value = true
      return packages.value
    } catch (err) {
      error.value = err.message || 'Gagal memuat paket wisata dari Supabase.'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchBySlug(slug) {
    const existing = getBySlug(slug)
    if (existing) return existing
    const { data, error: sbError } = await supabase
      .from('packages')
      .select('*, package_photos(id, package_id, path, sort_order)')
      .eq('slug', slug)
      .maybeSingle()

    if (sbError) throw sbError
    if (!data) return null
    const mapped = mapPackageRow(data)
    if (!packages.value.some((p) => p.id === mapped.id)) {
      packages.value.push(mapped)
    }
    return mapped
  }

  function getBySlug(slug) {
    return packages.value.find((p) => p.slug === slug) || null
  }

  function getById(id) {
    return packages.value.find((p) => Number(p.id) === Number(id)) || null
  }

  function generateUniqueSlug(name, excludeId = null) {
    const base = slugify(name) || 'paket-wisata'
    let candidate = base
    let counter = 2
    while (
      packages.value.some((p) => p.slug === candidate && Number(p.id) !== Number(excludeId))
    ) {
      candidate = `${base}-${counter++}`
    }
    return candidate
  }

  async function syncPhotos(packageId, photos) {
    const { error: delErr } = await supabase
      .from('package_photos')
      .delete()
      .eq('package_id', packageId)
    if (delErr) throw delErr

    const uploadedPhotos = []
    for (let idx = 0; idx < (photos || []).length; idx++) {
      const ph = photos[idx]
      let storagePath = ph.path

      if (ph.file) {
        const ext = ph.ext || ph.file.name?.split('.').pop() || 'webp'
        const targetPath = `${packageId}/${crypto.randomUUID()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('package-photos')
          .upload(targetPath, ph.file, {
            contentType: ph.file.type || 'image/webp',
            upsert: false,
          })
        if (uploadError) throw uploadError
        storagePath = targetPath
      }

      if (storagePath) {
        uploadedPhotos.push({
          package_id: packageId,
          path: storagePath,
          sort_order: idx + 1,
        })
      }
    }

    const finalPhotos = uploadedPhotos.length
      ? uploadedPhotos
      : [{ package_id: packageId, path: '/images/susur-mahakam.jpg', sort_order: 1 }]

    const { data, error: insErr } = await supabase
      .from('package_photos')
      .insert(finalPhotos)
      .select('id, package_id, path, sort_order')

    if (insErr) throw insErr
    return data || []
  }

  async function createPackage(payload) {
    const slug = generateUniqueSlug(payload.name)
    const rowPayload = {
      name: payload.name.trim(),
      slug,
      destination: payload.destination.trim(),
      duration: payload.duration.trim(),
      price_type: payload.price_type === 'per_group' ? 'per_group' : 'per_person',
      price: Math.max(0, Number(payload.price) || 0),
      is_active: Boolean(payload.is_active),
      is_featured: Boolean(payload.is_featured),
      description: payload.description.trim(),
      itinerary: normalizeListField(payload.itinerary),
      facilities: normalizeListField(payload.facilities),
    }

    const { data, error: sbError } = await supabase
      .from('packages')
      .insert(rowPayload)
      .select('*')
      .single()

    if (sbError) throw sbError

    const savedPhotos = await syncPhotos(data.id, payload.photos)
    const mapped = mapPackageRow({ ...data, package_photos: savedPhotos })
    packages.value.unshift(mapped)
    return mapped
  }

  async function updatePackage(id, payload) {
    const current = getById(id)
    if (!current) throw new Error('Paket tidak ditemukan.')

    const slug =
      payload.name.trim() !== current.name
        ? generateUniqueSlug(payload.name, id)
        : current.slug

    const rowPayload = {
      name: payload.name.trim(),
      slug,
      destination: payload.destination.trim(),
      duration: payload.duration.trim(),
      price_type: payload.price_type === 'per_group' ? 'per_group' : 'per_person',
      price: Math.max(0, Number(payload.price) || 0),
      is_active: Boolean(payload.is_active),
      is_featured: Boolean(payload.is_featured),
      description: payload.description.trim(),
      itinerary: normalizeListField(payload.itinerary),
      facilities: normalizeListField(payload.facilities),
    }

    const { data, error: sbError } = await supabase
      .from('packages')
      .update(rowPayload)
      .eq('id', id)
      .select('*')
      .single()

    if (sbError) throw sbError

    const savedPhotos = await syncPhotos(id, payload.photos)
    const mapped = mapPackageRow({ ...data, package_photos: savedPhotos })
    const idx = packages.value.findIndex((p) => Number(p.id) === Number(id))
    if (idx !== -1) packages.value[idx] = mapped
    return mapped
  }

  async function toggleActive(id) {
    const pkg = getById(id)
    if (!pkg) return
    const nextVal = !pkg.is_active
    const { error: sbError } = await supabase
      .from('packages')
      .update({ is_active: nextVal })
      .eq('id', id)
    if (sbError) throw sbError
    pkg.is_active = nextVal
    return pkg
  }

  async function toggleFeatured(id) {
    const pkg = getById(id)
    if (!pkg) return
    const nextVal = !pkg.is_featured
    const { error: sbError } = await supabase
      .from('packages')
      .update({ is_featured: nextVal })
      .eq('id', id)
    if (sbError) throw sbError
    pkg.is_featured = nextVal
    return pkg
  }

  async function deletePackage(id, hasBookingsCheck) {
    if (hasBookingsCheck && hasBookingsCheck(id)) {
      throw new Error(
        'Paket ini sudah memiliki riwayat pesanan sehingga tidak dapat dihapus. Silakan nonaktifkan paket saja.',
      )
    }

    const { error: photoErr } = await supabase
      .from('package_photos')
      .delete()
      .eq('package_id', id)
    if (photoErr) throw photoErr

    const { error: sbError } = await supabase.from('packages').delete().eq('id', id)
    if (sbError) throw sbError

    packages.value = packages.value.filter((p) => Number(p.id) !== Number(id))
  }

  /**
   * Isi data awal Melani Tour ke Supabase jika tabel packages masih kosong.
   */
  async function seedInitialPackages() {
    for (const item of INITIAL_PACKAGES) {
      await createPackage({
        name: item.name,
        destination: item.destination,
        duration: item.duration,
        price_type: item.price_type,
        price: item.price,
        is_active: item.is_active,
        is_featured: item.is_featured,
        description: item.description,
        itinerary: item.itinerary,
        facilities: item.facilities,
        photos: item.photos,
      })
    }
    await fetchPackages(true)
  }

  return {
    packages,
    loading,
    loaded,
    error,
    activePackages,
    featuredPackages,
    uniqueDestinations,
    fetchPackages,
    fetchBySlug,
    getBySlug,
    getById,
    createPackage,
    updatePackage,
    toggleActive,
    toggleFeatured,
    deletePackage,
    seedInitialPackages,
  }
})
