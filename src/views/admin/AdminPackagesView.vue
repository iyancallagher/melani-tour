<script setup>
import { ref, computed, onMounted } from 'vue'
import { resolvePackagePhotoUrl } from '@/lib/supabase'
import { usePackagesStore } from '@/stores/packages'
import { useBookingsStore } from '@/stores/bookings'
import { useToastStore } from '@/stores/toast'
import { formatPriceType, formatPriceTypeLabel, formatRupiah } from '@/utils/format'
import { compressImageToWebP } from '@/utils/image'
import AppModal from '@/components/ui/AppModal.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const packagesStore = usePackagesStore()
const bookingsStore = useBookingsStore()
const toast = useToastStore()

const search = ref('')
const modalOpen = ref(false)
const editingId = ref(null)
const photoUrlInput = ref('')
const uploading = ref(false)

const deleteTarget = ref(null)
const saving = ref(false)
const seeding = ref(false)

onMounted(() => {
  packagesStore.fetchPackages(true).catch(() => {})
  bookingsStore.fetchBookings(true).catch(() => {})
})

const form = ref(createEmptyForm())

function createEmptyForm() {
  return {
    name: '',
    destination: '',
    duration: '',
    price_type: 'per_person',
    price: 0,
    description: '',
    itineraryText: '',
    facilitiesText: '',
    is_active: true,
    is_featured: false,
    photos: [],
  }
}

const filteredPackages = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return packagesStore.packages
  return packagesStore.packages.filter(
    (p) => p.name.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q),
  )
})

function openCreateModal() {
  editingId.value = null
  form.value = createEmptyForm()
  photoUrlInput.value = ''
  modalOpen.value = true
}

function openEditModal(pkg) {
  editingId.value = pkg.id
  form.value = {
    name: pkg.name,
    destination: pkg.destination,
    duration: pkg.duration,
    price_type: pkg.price_type || 'per_person',
    price: pkg.price,
    description: pkg.description,
    itineraryText: (pkg.itinerary || []).join('\n'),
    facilitiesText: (pkg.facilities || []).join('\n'),
    is_active: Boolean(pkg.is_active),
    is_featured: Boolean(pkg.is_featured),
    photos: (pkg.photos || []).map((ph) => ({ ...ph })),
  }
  photoUrlInput.value = ''
  modalOpen.value = true
}

async function handleFileUpload(event) {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  uploading.value = true
  try {
    for (const file of files) {
      const webpDataUrl = await compressImageToWebP(file, { maxWidth: 960, quality: 0.78 })
      const blob = await (await fetch(webpDataUrl)).blob()
      const webpFile = new File([blob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' })

      form.value.photos.push({
        id: Date.now() + Math.random(),
        path: '',
        url: webpDataUrl,
        file: webpFile,
        ext: 'webp',
        sort_order: form.value.photos.length + 1,
      })
    }
    toast.success(`${files.length} foto dikompres ke WebP dan siap diunggah saat disimpan.`)
  } catch (err) {
    toast.error(err.message || 'Gagal memproses gambar.')
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

function addPhotoByUrl() {
  const url = photoUrlInput.value.trim()
  if (!url) return
  form.value.photos.push({
    id: Date.now(),
    path: url,
    url: resolvePackagePhotoUrl(url),
    sort_order: form.value.photos.length + 1,
  })
  photoUrlInput.value = ''
}

function removePhoto(index) {
  form.value.photos.splice(index, 1)
}

function movePhoto(index, dir) {
  const target = index + dir
  if (target < 0 || target >= form.value.photos.length) return
  const arr = [...form.value.photos]
  const [moved] = arr.splice(index, 1)
  arr.splice(target, 0, moved)
  form.value.photos = arr
}

async function savePackage() {
  if (!form.value.name.trim() || !form.value.destination.trim() || !form.value.duration.trim()) {
    toast.warning('Nama paket, destinasi, dan durasi wajib diisi.')
    return
  }
  if (!form.value.description.trim()) {
    toast.warning('Deskripsi paket wajib diisi.')
    return
  }

  const payload = {
    name: form.value.name,
    destination: form.value.destination,
    duration: form.value.duration,
    price_type: form.value.price_type,
    price: Number(form.value.price) || 0,
    description: form.value.description,
    itinerary: form.value.itineraryText.split('\n'),
    facilities: form.value.facilitiesText.split('\n'),
    is_active: form.value.is_active,
    is_featured: form.value.is_featured,
    photos: form.value.photos,
  }

  saving.value = true
  try {
    if (editingId.value) {
      await packagesStore.updatePackage(editingId.value, payload)
      toast.success('Paket wisata berhasil diperbarui di Supabase.')
    } else {
      await packagesStore.createPackage(payload)
      toast.success('Paket wisata baru berhasil disimpan ke Supabase.')
    }
    modalOpen.value = false
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan paket.')
  } finally {
    saving.value = false
  }
}

async function handleToggleActive(pkg) {
  try {
    await packagesStore.toggleActive(pkg.id)
    toast.success(
      pkg.is_active ? `Paket "${pkg.name}" diaktifkan.` : `Paket "${pkg.name}" dinonaktifkan.`,
    )
  } catch (err) {
    toast.error(err.message || 'Gagal mengubah status paket.')
  }
}

async function handleToggleFeatured(pkg) {
  try {
    await packagesStore.toggleFeatured(pkg.id)
    toast.success(
      pkg.is_featured
        ? `Paket "${pkg.name}" ditandai unggulan.`
        : `Paket "${pkg.name}" dihapus dari unggulan.`,
    )
  } catch (err) {
    toast.error(err.message || 'Gagal mengubah status unggulan.')
  }
}

function requestDelete(pkg) {
  if (bookingsStore.hasBookingsForPackage(pkg.id)) {
    toast.warning(
      'Paket ini sudah memiliki riwayat pesanan sehingga hanya bisa dinonaktifkan, tidak bisa dihapus.',
    )
    return
  }
  deleteTarget.value = pkg
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await packagesStore.deletePackage(deleteTarget.value.id, (id) =>
      bookingsStore.hasBookingsForPackage(id),
    )
    toast.success(`Paket "${deleteTarget.value.name}" berhasil dihapus.`)
    deleteTarget.value = null
  } catch (err) {
    toast.error(err.message)
  }
}

async function handleSeedPackages() {
  seeding.value = true
  try {
    await packagesStore.seedInitialPackages()
    toast.success('6 paket wisata contoh berhasil dimasukkan ke Supabase!')
  } catch (err) {
    toast.error(err.message || 'Gagal mengisi data awal ke Supabase.')
  } finally {
    seeding.value = false
  }
}
</script>

<template>
  <div class="admin-page">
    <div class="page-toolbar">
      <div class="search-box">
        <AppIcon name="search" :size="18" class="search-icon" />
        <input
          v-model="search"
          type="search"
          class="form-control"
          style="padding-left: 40px"
          placeholder="Cari nama paket atau destinasi..."
        />
      </div>

      <div class="flex gap-2 flex-wrap">
        <button
          v-if="packagesStore.loaded && !packagesStore.packages.length"
          type="button"
          class="btn btn-outline"
          :disabled="seeding"
          @click="handleSeedPackages"
        >
          <AppIcon name="sparkles" :size="17" />
          {{ seeding ? 'Mengisi...' : 'Isi 6 Paket Contoh' }}
        </button>
        <button type="button" class="btn btn-accent" @click="openCreateModal">
          <AppIcon name="plus" :size="18" />
          Tambah Paket Baru
        </button>
      </div>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Paket Wisata</th>
            <th>Durasi</th>
            <th>Harga</th>
            <th>Pesanan</th>
            <th>Status</th>
            <th>Unggulan</th>
            <th style="text-align: right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in filteredPackages" :key="pkg.id">
            <td>
              <div class="pkg-cell">
                <img
                  :src="pkg.photos?.[0]?.url || pkg.photos?.[0]?.path || '/images/susur-mahakam.jpg'"
                  :alt="pkg.name"
                  class="pkg-thumb"
                />
                <div>
                  <strong class="pkg-cell-name">{{ pkg.name }}</strong>
                  <span class="pkg-cell-dest">{{ pkg.destination }}</span>
                </div>
              </div>
            </td>
            <td>{{ pkg.duration }}</td>
            <td>
              <strong>{{ formatRupiah(pkg.price) }}</strong>
              <span class="cell-sub">/ {{ formatPriceType(pkg.price_type) }}</span>
            </td>
            <td>
              <span
                class="badge"
                :class="
                  bookingsStore.countBookingsForPackage(pkg.id) > 0
                    ? 'badge-info'
                    : 'badge-neutral'
                "
              >
                {{ bookingsStore.countBookingsForPackage(pkg.id) }} pesanan
              </span>
            </td>
            <td>
              <button
                type="button"
                class="toggle-chip"
                :class="pkg.is_active ? 'is-on' : 'is-off'"
                @click="handleToggleActive(pkg)"
              >
                {{ pkg.is_active ? 'Aktif' : 'Nonaktif' }}
              </button>
            </td>
            <td>
              <button
                type="button"
                class="star-toggle"
                :class="{ 'is-on': pkg.is_featured }"
                :title="pkg.is_featured ? 'Hapus dari unggulan' : 'Jadikan unggulan'"
                @click="handleToggleFeatured(pkg)"
              >
                <AppIcon :name="pkg.is_featured ? 'star-filled' : 'star'" :size="18" />
              </button>
            </td>
            <td>
              <div class="row-actions">
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  title="Edit paket"
                  @click="openEditModal(pkg)"
                >
                  <AppIcon name="edit" :size="15" />
                  Edit
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="
                    bookingsStore.hasBookingsForPackage(pkg.id)
                      ? 'btn-ghost'
                      : 'btn-danger-soft'
                  "
                  :title="
                    bookingsStore.hasBookingsForPackage(pkg.id)
                      ? 'Tidak dapat dihapus karena sudah ada pesanan (nonaktifkan saja)'
                      : 'Hapus paket'
                  "
                  @click="requestDelete(pkg)"
                >
                  <AppIcon name="trash" :size="15" />
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!filteredPackages.length">
            <td colspan="7" style="text-align: center; padding: 36px" class="text-muted">
              Tidak ada paket wisata yang cocok.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="rule-note">
      <AppIcon name="info" :size="16" />
      <span>
        Sesuai aturan validasi, paket yang sudah memiliki riwayat pesanan hanya dapat
        <strong>dinonaktifkan</strong> dan tidak dapat dihapus.
      </span>
    </p>

    <!-- Create/Edit Modal -->
    <AppModal
      :open="modalOpen"
      :title="editingId ? 'Edit Paket Wisata' : 'Tambah Paket Wisata Baru'"
      max-width="760px"
      @close="modalOpen = false"
    >
      <form id="pkg-form" class="modal-form" @submit.prevent="savePackage">
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Nama Paket <span class="req">*</span></label>
            <input
              v-model="form.name"
              type="text"
              class="form-control"
              placeholder="Contoh: Susur Sungai Mahakam Sunset"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label">Destinasi <span class="req">*</span></label>
            <input
              v-model="form.destination"
              type="text"
              class="form-control"
              placeholder="Contoh: Tenggarong"
              required
            />
          </div>
        </div>

        <div class="form-row-3">
          <div class="form-group">
            <label class="form-label">Durasi <span class="req">*</span></label>
            <input
              v-model="form.duration"
              type="text"
              class="form-control"
              placeholder="Contoh: 1 Hari Penuh"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label">Tipe Harga <span class="req">*</span></label>
            <select v-model="form.price_type" class="form-control">
              <option value="per_person">{{ formatPriceTypeLabel('per_person') }}</option>
              <option value="per_group">{{ formatPriceTypeLabel('per_group') }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Harga (Rp) <span class="req">*</span></label>
            <input
              v-model.number="form.price"
              type="number"
              min="0"
              step="5000"
              class="form-control"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Deskripsi Lengkap <span class="req">*</span></label>
          <textarea
            v-model="form.description"
            class="form-control"
            rows="3"
            placeholder="Jelaskan daya tarik utama paket wisata ini..."
            required
          />
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Itinerary (1 baris per agenda)</label>
            <textarea
              v-model="form.itineraryText"
              class="form-control"
              rows="5"
              placeholder="08.00 WITA — Kumpul di titik temu&#10;09.00 WITA — Mulai wisata..."
            />
          </div>
          <div class="form-group">
            <label class="form-label">Fasilitas (1 baris per fasilitas)</label>
            <textarea
              v-model="form.facilitiesText"
              class="form-control"
              rows="5"
              placeholder="Transportasi AC&#10;Pemandu wisata lokal&#10;Makan siang 1x"
            />
          </div>
        </div>

        <!-- Photo Manager -->
        <div class="form-group">
          <label class="form-label">Foto Paket (otomatis dikompres ke WebP)</label>
          <div class="upload-bar">
            <label class="btn btn-outline btn-sm upload-label">
              <AppIcon name="upload" :size="16" />
              {{ uploading ? 'Memproses...' : 'Unggah Foto' }}
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                :disabled="uploading"
                @change="handleFileUpload"
              />
            </label>
            <div class="url-add">
              <input
                v-model="photoUrlInput"
                type="text"
                class="form-control"
                placeholder="Atau tempel URL / path foto (mis. /images/pulau-kumala.jpg)"
              />
              <button type="button" class="btn btn-outline btn-sm" @click="addPhotoByUrl">
                Tambah
              </button>
            </div>
          </div>

          <div v-if="form.photos.length" class="photo-grid">
            <div v-for="(ph, idx) in form.photos" :key="ph.id || idx" class="photo-item">
              <img :src="ph.url || ph.path" alt="Preview foto paket" />
              <span v-if="idx === 0" class="cover-pill">Sampul</span>
              <div class="photo-actions">
                <button
                  type="button"
                  :disabled="idx === 0"
                  title="Geser kiri"
                  @click="movePhoto(idx, -1)"
                >
                  <AppIcon name="chevron-left" :size="14" />
                </button>
                <button
                  type="button"
                  :disabled="idx === form.photos.length - 1"
                  title="Geser kanan"
                  @click="movePhoto(idx, 1)"
                >
                  <AppIcon name="chevron-right" :size="14" />
                </button>
                <button
                  type="button"
                  class="del-ph"
                  title="Hapus foto"
                  @click="removePhoto(idx)"
                >
                  <AppIcon name="trash" :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="switch-row">
          <label class="checkbox-label">
            <input v-model="form.is_active" type="checkbox" />
            <span>Tampilkan di katalog publik (Aktif)</span>
          </label>
          <label class="checkbox-label">
            <input v-model="form.is_featured" type="checkbox" />
            <span>Tandai sebagai Paket Unggulan di Beranda</span>
          </label>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-outline" @click="modalOpen = false">Batal</button>
        <button type="submit" form="pkg-form" class="btn btn-primary" :disabled="saving">
          {{ saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambahkan Paket' }}
        </button>
      </template>
    </AppModal>

    <!-- Delete Confirmation Modal -->
    <AppModal
      :open="Boolean(deleteTarget)"
      title="Hapus Paket Wisata?"
      max-width="440px"
      @close="deleteTarget = null"
    >
      <p class="text-secondary">
        Paket <strong>{{ deleteTarget?.name }}</strong> akan dihapus permanen dari katalog. Lanjutkan?
      </p>
      <template #footer>
        <button type="button" class="btn btn-outline" @click="deleteTarget = null">Batal</button>
        <button type="button" class="btn btn-danger" @click="confirmDelete">Ya, Hapus</button>
      </template>
    </AppModal>
  </div>
</template>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.page-toolbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (min-width: 640px) {
  .page-toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.search-box {
  position: relative;
  width: 100%;
  max-width: 360px;
}

.search-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--color-text-muted);
}

.pkg-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 220px;
}

.pkg-thumb {
  width: 62px;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.pkg-cell-name {
  display: block;
  font-size: 0.92rem;
  color: var(--color-text);
}

.pkg-cell-dest {
  display: block;
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.cell-sub {
  display: block;
  font-size: 0.76rem;
  color: var(--color-text-muted);
}

.toggle-chip {
  padding: 5px 12px;
  border-radius: var(--radius-full);
  border: none;
  font-size: 0.75rem;
  font-weight: 700;
}

.toggle-chip.is-on {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.toggle-chip.is-off {
  background: #eef2f5;
  color: var(--color-text-muted);
}

.star-toggle {
  border: none;
  background: transparent;
  color: #cbd5dc;
  padding: 4px;
}

.star-toggle.is-on {
  color: #f59e0b;
}

.row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.rule-note {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--color-text-secondary);
}

.rule-note svg {
  color: var(--color-primary);
  flex-shrink: 0;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row-3 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 640px) {
  .form-row-3 {
    grid-template-columns: repeat(3, 1fr);
  }
}

.upload-bar {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (min-width: 640px) {
  .upload-bar {
    flex-direction: row;
    align-items: center;
  }
}

.upload-label {
  cursor: pointer;
  flex-shrink: 0;
}

.url-add {
  display: flex;
  gap: 8px;
  flex: 1;
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
  margin-top: 8px;
}

.photo-item {
  position: relative;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  aspect-ratio: 4 / 3;
}

.photo-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-pill {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 7px;
  border-radius: 99px;
  background: var(--color-primary);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
}

.photo-actions {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(7, 47, 65, 0.72);
  display: flex;
  justify-content: space-around;
  padding: 4px;
}

.photo-actions button {
  background: transparent;
  border: none;
  color: #fff;
  padding: 2px 4px;
  border-radius: 4px;
}

.photo-actions button:disabled {
  opacity: 0.35;
}

.photo-actions button.del-ph:hover {
  color: #fca5a5;
}

.switch-row {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 6px;
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
</style>
