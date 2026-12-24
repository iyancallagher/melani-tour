<script setup>
import { ref, onMounted } from 'vue'
import { useSiteContentStore } from '@/stores/siteContent'
import { useToastStore } from '@/stores/toast'
import { compressImageToWebP } from '@/utils/image'
import AppIcon from '@/components/ui/AppIcon.vue'

const siteContent = useSiteContentStore()
const toast = useToastStore()

const activeTab = ref('hero')
const saving = ref(false)
const uploading = ref(false)

const heroForm = ref({ ...siteContent.hero })
const ctaForm = ref({ ...siteContent.cta })
const generalForm = ref({ ...siteContent.general })
const benefitsForm = ref(siteContent.benefits.map((b) => ({ ...b })))
const destinationsForm = ref(siteContent.destinations.map((d) => ({ ...d })))
const galleryForm = ref((siteContent.gallery || []).map((g) => ({ ...g })))

const iconOptions = [
  { value: 'award', label: 'Penghargaan / Sejak 2023' },
  { value: 'message-circle', label: 'WhatsApp / Chat' },
  { value: 'shield', label: 'Perisai / Transparan & Aman' },
  { value: 'compass', label: 'Kompas / Pemandu Lokal' },
  { value: 'ship', label: 'Perahu / Wisata Sungai' },
  { value: 'map-pin', label: 'Lokasi / Destinasi' },
  { value: 'sparkles', label: 'Bintang / Unggulan' },
  { value: 'users', label: 'Rombongan / Keluarga' },
]

function syncFormsFromStore() {
  heroForm.value = { ...siteContent.hero }
  ctaForm.value = { ...siteContent.cta }
  generalForm.value = { ...siteContent.general }
  benefitsForm.value = siteContent.benefits.map((b) => ({ ...b }))
  destinationsForm.value = siteContent.destinations.map((d) => ({ ...d }))
  galleryForm.value = (siteContent.gallery || []).map((g) => ({ ...g }))
}

onMounted(async () => {
  await siteContent.fetchContents(true)
  syncFormsFromStore()
})

async function handleHeroUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const webpDataUrl = await compressImageToWebP(file, { maxWidth: 1400, quality: 0.8 })
    const blob = await (await fetch(webpDataUrl)).blob()
    const webpFile = new File([blob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' })
    const path = await siteContent.uploadSiteImage(webpFile, 'site/hero')
    heroForm.value.image = path
    toast.success('Foto Hero berhasil diunggah. Klik Simpan untuk menerapkan.')
  } catch (err) {
    toast.error(err.message || 'Gagal mengunggah foto Hero.')
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

async function handleDestinationUpload(index, event) {
  const file = event.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const webpDataUrl = await compressImageToWebP(file, { maxWidth: 960, quality: 0.78 })
    const blob = await (await fetch(webpDataUrl)).blob()
    const webpFile = new File([blob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' })
    const path = await siteContent.uploadSiteImage(webpFile, 'site/destinations')
    destinationsForm.value[index].image = path
    toast.success('Foto destinasi berhasil diunggah.')
  } catch (err) {
    toast.error(err.message || 'Gagal mengunggah foto destinasi.')
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

async function uploadGalleryImage(file) {
  const webpDataUrl = await compressImageToWebP(file, { maxWidth: 1200, quality: 0.78 })
  const blob = await (await fetch(webpDataUrl)).blob()
  const webpFile = new File([blob], `${crypto.randomUUID()}.webp`, { type: 'image/webp' })
  return siteContent.uploadSiteImage(webpFile, 'site/gallery')
}

async function handleGalleryAdd(event) {
  const files = [...(event.target.files || [])]
  if (!files.length) return
  uploading.value = true
  try {
    for (const file of files) {
      const path = await uploadGalleryImage(file)
      galleryForm.value.push({ id: `gal-${crypto.randomUUID()}`, title: '', image: path })
    }
    toast.success('Foto galeri berhasil diunggah. Klik Simpan untuk menerapkan.')
  } catch (err) {
    toast.error(err.message || 'Gagal mengunggah foto galeri.')
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

async function handleGalleryReplace(item, event) {
  const file = event.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    item.image = await uploadGalleryImage(file)
    toast.success('Foto berhasil diganti. Klik Simpan untuk menerapkan.')
  } catch (err) {
    toast.error(err.message || 'Gagal mengganti foto.')
  } finally {
    uploading.value = false
    event.target.value = ''
  }
}

function removeGallery(idx) {
  galleryForm.value.splice(idx, 1)
}

function moveGallery(idx, dir) {
  const target = idx + dir
  if (target < 0 || target >= galleryForm.value.length) return
  const [moved] = galleryForm.value.splice(idx, 1)
  galleryForm.value.splice(target, 0, moved)
}

function addBenefit() {
  benefitsForm.value.push({
    icon: 'sparkles',
    title: 'Keunggulan Baru',
    desc: 'Jelaskan nilai tambah layanan Melani Tour di sini.',
  })
}

function removeBenefit(idx) {
  if (benefitsForm.value.length <= 1) {
    toast.warning('Minimal harus ada 1 poin keunggulan.')
    return
  }
  benefitsForm.value.splice(idx, 1)
}

function addDestination() {
  destinationsForm.value.push({
    id: `dest-${Date.now()}`,
    name: 'Destinasi Baru',
    subtitle: 'Deskripsi singkat destinasi wisata menarik di Kalimantan Timur.',
    image: '/images/susur-mahakam.jpg',
    query: '',
  })
}

function removeDestination(idx) {
  if (destinationsForm.value.length <= 1) {
    toast.warning('Minimal harus ada 1 destinasi favorit.')
    return
  }
  destinationsForm.value.splice(idx, 1)
}

function moveDestination(idx, dir) {
  const target = idx + dir
  if (target < 0 || target >= destinationsForm.value.length) return
  const arr = [...destinationsForm.value]
  const [moved] = arr.splice(idx, 1)
  arr.splice(target, 0, moved)
  destinationsForm.value = arr
}

async function saveHeroAndCta() {
  saving.value = true
  try {
    await siteContent.saveSection('hero', { ...heroForm.value })
    await siteContent.saveSection('cta', { ...ctaForm.value })
    toast.success('Section Hero & Ajakan Penutup berhasil disimpan!')
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan section.')
  } finally {
    saving.value = false
  }
}

async function saveBenefits() {
  saving.value = true
  try {
    await siteContent.saveSection(
      'benefits',
      benefitsForm.value.map((b) => ({
        icon: b.icon || 'award',
        title: String(b.title || '').trim(),
        desc: String(b.desc || '').trim(),
      })),
    )
    toast.success('Strip Keunggulan berhasil disimpan!')
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan keunggulan.')
  } finally {
    saving.value = false
  }
}

async function saveDestinations() {
  saving.value = true
  try {
    await siteContent.saveSection(
      'destinations',
      destinationsForm.value.map((d) => ({
        id: d.id || `dest-${Date.now()}`,
        name: String(d.name || '').trim(),
        subtitle: String(d.subtitle || '').trim(),
        image: String(d.image || '').trim() || '/images/susur-mahakam.jpg',
        query: String(d.query || '').trim(),
      })),
    )
    toast.success('Section Destinasi Favorit berhasil disimpan!')
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan destinasi favorit.')
  } finally {
    saving.value = false
  }
}

async function saveGallery() {
  saving.value = true
  try {
    await siteContent.saveSection(
      'gallery',
      galleryForm.value.map((g) => ({
        id: g.id,
        title: String(g.title || '').trim(),
        image: g.image,
      })),
    )
    toast.success('Galeri berhasil disimpan!')
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan galeri.')
  } finally {
    saving.value = false
  }
}

async function saveGeneral() {
  saving.value = true
  try {
    await siteContent.saveSection('general', { ...generalForm.value })
    toast.success('Profil usaha & kontak WhatsApp berhasil disimpan!')
  } catch (err) {
    toast.error(err.message || 'Gagal menyimpan profil & kontak.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="admin-page">
    <div class="tabs-bar">
      <button
        type="button"
        class="tab-btn"
        :class="{ 'is-active': activeTab === 'hero' }"
        @click="activeTab = 'hero'"
      >
        Hero & Ajakan Penutup
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ 'is-active': activeTab === 'benefits' }"
        @click="activeTab = 'benefits'"
      >
        Strip Keunggulan
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ 'is-active': activeTab === 'destinations' }"
        @click="activeTab = 'destinations'"
      >
        Destinasi Favorit
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ 'is-active': activeTab === 'gallery' }"
        @click="activeTab = 'gallery'"
      >
        Galeri
      </button>
      <button
        type="button"
        class="tab-btn"
        :class="{ 'is-active': activeTab === 'general' }"
        @click="activeTab = 'general'"
      >
        Profil, Kontak & Footer
      </button>
    </div>

    <!-- Tab 1: Hero & CTA -->
    <form v-if="activeTab === 'hero'" class="section-editor" @submit.prevent="saveHeroAndCta">
      <div class="card card-body editor-card">
        <h2>Section Hero (Beranda Atas)</h2>
        <div class="form-group">
          <label class="form-label">Label Kecil (Eyebrow)</label>
          <input v-model="heroForm.eyebrow" type="text" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label">Judul Utama</label>
          <input v-model="heroForm.title" type="text" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label">Paragraf Deskripsi</label>
          <textarea v-model="heroForm.description" class="form-control" rows="3" required />
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Teks Tombol Utama</label>
            <input v-model="heroForm.primaryCta" type="text" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label">Teks Tombol Kedua</label>
            <input v-model="heroForm.secondaryCta" type="text" class="form-control" required />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Kartu Mengambang — Judul</label>
            <input v-model="heroForm.floatingTitle" type="text" class="form-control" />
          </div>
          <div class="form-group">
            <label class="form-label">Kartu Mengambang — Subjudul</label>
            <input v-model="heroForm.floatingSubtitle" type="text" class="form-control" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Foto Hero</label>
          <div class="img-edit-row">
            <img :src="siteContent.resolveImage(heroForm.image)" alt="Preview Hero" class="img-preview-lg" />
            <div class="img-edit-controls">
              <label class="btn btn-outline btn-sm upload-label">
                <AppIcon name="upload" :size="16" />
                {{ uploading ? 'Mengunggah...' : 'Unggah Foto Baru' }}
                <input type="file" accept="image/*" hidden :disabled="uploading" @change="handleHeroUpload" />
              </label>
              <input
                v-model="heroForm.image"
                type="text"
                class="form-control"
                placeholder="Path storage atau /images/hero-mahakam.jpg"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="card card-body editor-card">
        <h2>Section Ajakan Penutup (CTA Bawah)</h2>
        <div class="form-group">
          <label class="form-label">Label Kecil</label>
          <input v-model="ctaForm.eyebrow" type="text" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label">Judul Ajakan</label>
          <input v-model="ctaForm.title" type="text" class="form-control" required />
        </div>
        <div class="form-group">
          <label class="form-label">Paragraf Ajakan</label>
          <textarea v-model="ctaForm.description" class="form-control" rows="2" required />
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Tombol WhatsApp</label>
            <input v-model="ctaForm.whatsappLabel" type="text" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label">Tombol Booking</label>
            <input v-model="ctaForm.bookingLabel" type="text" class="form-control" required />
          </div>
        </div>
      </div>

      <div class="save-bar">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan Hero & Ajakan Penutup' }}
        </button>
      </div>
    </form>

    <!-- Tab 2: Strip Keunggulan -->
    <form v-else-if="activeTab === 'benefits'" class="section-editor" @submit.prevent="saveBenefits">
      <div class="editor-head-row">
        <div>
          <h2>Strip Keunggulan</h2>
          <p class="text-muted">Poin keunggulan yang tampil tepat di bawah Hero Beranda.</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" @click="addBenefit">
          <AppIcon name="plus" :size="16" />
          Tambah Poin
        </button>
      </div>

      <div class="cards-2col">
        <div v-for="(item, idx) in benefitsForm" :key="idx" class="card card-body editor-card">
          <div class="flex items-center justify-between gap-2">
            <strong>Poin #{{ idx + 1 }}</strong>
            <button type="button" class="btn btn-danger-soft btn-sm" @click="removeBenefit(idx)">
              <AppIcon name="trash" :size="14" />
            </button>
          </div>
          <div class="form-group">
            <label class="form-label">Ikon</label>
            <select v-model="item.icon" class="form-control">
              <option v-for="opt in iconOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Judul</label>
            <input v-model="item.title" type="text" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi Singkat</label>
            <textarea v-model="item.desc" class="form-control" rows="2" required />
          </div>
        </div>
      </div>

      <div class="save-bar">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan Strip Keunggulan' }}
        </button>
      </div>
    </form>

    <!-- Tab 3: Destinasi Favorit -->
    <form
      v-else-if="activeTab === 'destinations'"
      class="section-editor"
      @submit.prevent="saveDestinations"
    >
      <div class="editor-head-row">
        <div>
          <h2>Carousel Destinasi Favorit</h2>
          <p class="text-muted">Kartu destinasi geser di Beranda yang mengarah ke pencarian katalog.</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" @click="addDestination">
          <AppIcon name="plus" :size="16" />
          Tambah Destinasi
        </button>
      </div>

      <div class="cards-2col">
        <div v-for="(dest, idx) in destinationsForm" :key="dest.id || idx" class="card card-body editor-card">
          <div class="flex items-center justify-between gap-2">
            <strong>Destinasi #{{ idx + 1 }}</strong>
            <div class="flex gap-1">
              <button
                type="button"
                class="btn btn-outline btn-sm"
                :disabled="idx === 0"
                @click="moveDestination(idx, -1)"
              >
                <AppIcon name="chevron-left" :size="14" />
              </button>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                :disabled="idx === destinationsForm.length - 1"
                @click="moveDestination(idx, 1)"
              >
                <AppIcon name="chevron-right" :size="14" />
              </button>
              <button
                type="button"
                class="btn btn-danger-soft btn-sm"
                @click="removeDestination(idx)"
              >
                <AppIcon name="trash" :size="14" />
              </button>
            </div>
          </div>

          <div class="img-edit-row">
            <img
              :src="siteContent.resolveImage(dest.image)"
              :alt="dest.name"
              class="img-preview-sm"
            />
            <div class="img-edit-controls">
              <label class="btn btn-outline btn-sm upload-label">
                <AppIcon name="upload" :size="15" />
                {{ uploading ? 'Mengunggah...' : 'Ganti Foto' }}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  :disabled="uploading"
                  @change="handleDestinationUpload(idx, $event)"
                />
              </label>
              <input v-model="dest.image" type="text" class="form-control" />
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label">Nama Destinasi</label>
              <input v-model="dest.name" type="text" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label">Kata Kunci Cari Katalog</label>
              <input
                v-model="dest.query"
                type="text"
                class="form-control"
                placeholder="Mis. Mahakam, Derawan"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Deskripsi Pendek</label>
            <textarea v-model="dest.subtitle" class="form-control" rows="2" required />
          </div>
        </div>
      </div>

      <div class="save-bar">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan Destinasi Favorit' }}
        </button>
      </div>
    </form>

    <!-- Tab Galeri -->
    <form v-else-if="activeTab === 'gallery'" class="section-editor" @submit.prevent="saveGallery">
      <div class="editor-head-row">
        <div>
          <h2>Galeri Foto</h2>
          <p class="text-muted">6 foto teratas tampil di Beranda, semuanya tampil di halaman Galeri.</p>
        </div>
        <label class="btn btn-outline btn-sm upload-label">
          <AppIcon name="upload" :size="16" />
          {{ uploading ? 'Mengunggah...' : 'Unggah Foto' }}
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            :disabled="uploading"
            @change="handleGalleryAdd"
          />
        </label>
      </div>

      <p v-if="!galleryForm.length" class="text-muted">
        Belum ada foto galeri. Klik "Unggah Foto" untuk menambahkan.
      </p>

      <div class="cards-2col">
        <div v-for="(photo, idx) in galleryForm" :key="photo.id || idx" class="card card-body editor-card">
          <div class="flex items-center justify-between gap-2">
            <strong>Foto #{{ idx + 1 }}</strong>
            <div class="flex gap-1">
              <button
                type="button"
                class="btn btn-outline btn-sm"
                aria-label="Geser ke urutan sebelumnya"
                :disabled="idx === 0"
                @click="moveGallery(idx, -1)"
              >
                <AppIcon name="chevron-left" :size="14" />
              </button>
              <button
                type="button"
                class="btn btn-outline btn-sm"
                aria-label="Geser ke urutan berikutnya"
                :disabled="idx === galleryForm.length - 1"
                @click="moveGallery(idx, 1)"
              >
                <AppIcon name="chevron-right" :size="14" />
              </button>
              <button
                type="button"
                class="btn btn-danger-soft btn-sm"
                aria-label="Hapus foto"
                @click="removeGallery(idx)"
              >
                <AppIcon name="trash" :size="14" />
              </button>
            </div>
          </div>

          <div class="img-edit-row">
            <img
              :src="siteContent.resolveImage(photo.image)"
              :alt="photo.title || 'Foto galeri'"
              class="img-preview-sm"
            />
            <div class="img-edit-controls">
              <label class="btn btn-outline btn-sm upload-label">
                <AppIcon name="upload" :size="15" />
                {{ uploading ? 'Mengunggah...' : 'Ganti Foto' }}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  :disabled="uploading"
                  @change="handleGalleryReplace(photo, $event)"
                />
              </label>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Keterangan Foto (opsional)</label>
            <input v-model="photo.title" type="text" class="form-control" />
          </div>
        </div>
      </div>

      <div class="save-bar">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="saving || uploading">
          {{ saving ? 'Menyimpan...' : 'Simpan Galeri' }}
        </button>
      </div>
    </form>

    <!-- Tab 4: Profil, Kontak & Footer -->
    <form v-else class="section-editor" @submit.prevent="saveGeneral">
      <div class="card card-body editor-card">
        <h2>Identitas Usaha, Kontak WhatsApp & Footer</h2>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Nama Brand</label>
            <input v-model="generalForm.brandName" type="text" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label">Berdiri Sejak</label>
            <input v-model="generalForm.founded" type="text" class="form-control" required />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Nomor WhatsApp Admin (format 62xxx)</label>
            <input
              v-model="generalForm.whatsappAdmin"
              type="text"
              class="form-control"
              placeholder="6281234567890"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label">Tampilan Nomor WhatsApp</label>
            <input
              v-model="generalForm.whatsappDisplay"
              type="text"
              class="form-control"
              placeholder="+62 812-3456-7890"
              required
            />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Handle Instagram</label>
            <input v-model="generalForm.instagramHandle" type="text" class="form-control" />
          </div>
          <div class="form-group">
            <label class="form-label">URL Instagram</label>
            <input v-model="generalForm.instagramUrl" type="url" class="form-control" />
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label">Lokasi Singkat</label>
            <input v-model="generalForm.location" type="text" class="form-control" />
          </div>
          <div class="form-group">
            <label class="form-label">Jam Layanan</label>
            <input v-model="generalForm.operatingHours" type="text" class="form-control" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Alamat Lengkap (Halaman Kontak)</label>
          <input v-model="generalForm.address" type="text" class="form-control" />
        </div>

        <div class="form-group">
          <label class="form-label">Link Google Maps</label>
          <input v-model="generalForm.mapsUrl" type="url" class="form-control" />
        </div>

        <div class="form-group">
          <label class="form-label">Deskripsi Singkat di Footer</label>
          <textarea v-model="generalForm.footerDesc" class="form-control" rows="3" />
        </div>
      </div>

      <div class="save-bar">
        <button type="submit" class="btn btn-primary btn-lg" :disabled="saving">
          {{ saving ? 'Menyimpan...' : 'Simpan Profil & Kontak' }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tabs-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tab-btn {
  padding: 9px 15px;
  border-radius: var(--radius-full);
  border: 1.5px solid var(--color-border);
  background: #fff;
  color: var(--color-text-secondary);
  font-size: 0.86rem;
  font-weight: 700;
  transition: all var(--transition-fast);
}

.tab-btn.is-active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.section-editor {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.editor-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.editor-card h2 {
  font-size: 1.12rem;
  font-weight: 800;
  color: var(--color-primary-dark);
}

.editor-head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.editor-head-row h2 {
  font-size: 1.12rem;
  font-weight: 800;
}

.editor-head-row p {
  font-size: 0.85rem;
}

.cards-2col {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 900px) {
  .cards-2col {
    grid-template-columns: repeat(2, 1fr);
  }
}

.img-edit-row {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
}

.img-preview-lg {
  width: 160px;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 10px;
  border: 1px solid var(--color-border);
}

.img-preview-sm {
  width: 104px;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  flex-shrink: 0;
}

.img-edit-controls {
  flex: 1;
  min-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.upload-label {
  width: fit-content;
  cursor: pointer;
}

.save-bar {
  display: flex;
  justify-content: flex-end;
}
</style>