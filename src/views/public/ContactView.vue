<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSiteContentStore } from '@/stores/siteContent'
import { buildWhatsAppUrl } from '@/utils/format'
import AppIcon from '@/components/ui/AppIcon.vue'

const siteContent = useSiteContentStore()
const senderName = ref('')
const topic = ref('Tanya Paket Wisata')
const messageText = ref('')

onMounted(() => {
  siteContent.fetchContents().catch(() => {})
})

const directWaUrl = computed(() =>
  buildWhatsAppUrl(
    `Halo Admin ${siteContent.general.brandName}, saya ingin bertanya mengenai layanan wisata Anda.`,
    siteContent.general.whatsappAdmin,
  ),
)

function sendQuickWhatsApp() {
  const namePart = senderName.value.trim() ? `Nama: ${senderName.value.trim()}\n` : ''
  const body =
    messageText.value.trim() ||
    `Halo Admin ${siteContent.general.brandName}, saya ingin berkonsultasi mengenai paket wisata.`
  const full = `Halo Admin ${siteContent.general.brandName},\n${namePart}Keperluan: ${topic.value}\n\n${body}`
  window.open(buildWhatsAppUrl(full, siteContent.general.whatsappAdmin), '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <section class="page-banner">
    <div class="container">
      <span class="eyebrow eyebrow-light">Kontak Kami</span>
      <h1>Hubungi Melani Tour</h1>
      <p>
        Tim kami siap membantu pertanyaan jadwal, ketersediaan paket, maupun rencana perjalanan
        khusus di Tenggarong dan Kalimantan Timur.
      </p>
    </div>
  </section>

  <section class="section section-alt">
    <div class="container contact-grid">
      <div class="contact-cards">
        <a
          :href="directWaUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="card card-body info-card"
        >
          <span class="info-icon wa">
            <AppIcon name="message-circle" :size="22" />
          </span>
          <div>
            <h3>WhatsApp Admin</h3>
            <p class="info-value">{{ siteContent.general.whatsappDisplay }}</p>
            <span class="info-hint">Respon cepat untuk pemesanan & konfirmasi</span>
          </div>
        </a>

        <a
          :href="siteContent.general.instagramUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="card card-body info-card"
        >
          <span class="info-icon ig">
            <AppIcon name="instagram" :size="22" />
          </span>
          <div>
            <h3>Instagram Resmi</h3>
            <p class="info-value">{{ siteContent.general.instagramHandle }}</p>
            <span class="info-hint">Dokumentasi trip terbaru & promo musiman</span>
          </div>
        </a>

        <div class="card card-body info-card">
          <span class="info-icon loc">
            <AppIcon name="map-pin" :size="22" />
          </span>
          <div>
            <h3>Lokasi Usaha</h3>
            <p class="info-value">{{ siteContent.general.location }}</p>
            <span class="info-hint">{{ siteContent.general.address }}</span>
            <a
              :href="siteContent.general.mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="map-link"
            >
              Buka di Google Maps
              <AppIcon name="external-link" :size="14" />
            </a>
          </div>
        </div>

        <div class="card card-body info-card">
          <span class="info-icon time">
            <AppIcon name="clock" :size="22" />
          </span>
          <div>
            <h3>Jam Layanan</h3>
            <p class="info-value">{{ siteContent.general.operatingHours }}</p>
            <span class="info-hint">Melayani sejak {{ siteContent.general.founded }}</span>
          </div>
        </div>
      </div>

      <form class="card card-body quick-wa-form" @submit.prevent="sendQuickWhatsApp">
        <div>
          <h2>Kirim Pesan Cepat ke WhatsApp</h2>
          <p class="text-secondary" style="font-size: 0.92rem; margin-top: 6px">
            Tulis pertanyaan Anda di bawah ini, lalu tekan tombol kirim untuk langsung membuka chat
            dengan admin.
          </p>
        </div>

        <div class="form-group">
          <label for="c_name" class="form-label">Nama Anda</label>
          <input
            id="c_name"
            v-model="senderName"
            type="text"
            class="form-control"
            placeholder="Contoh: Siti Aminah"
          />
        </div>

        <div class="form-group">
          <label for="c_topic" class="form-label">Topik Pertanyaan</label>
          <select id="c_topic" v-model="topic" class="form-control">
            <option>Tanya Paket Wisata</option>
            <option>Konfirmasi Pembayaran</option>
            <option>Request Private / Rombongan</option>
            <option>Lainnya</option>
          </select>
        </div>

        <div class="form-group">
          <label for="c_msg" class="form-label">Pesan</label>
          <textarea
            id="c_msg"
            v-model="messageText"
            class="form-control"
            rows="4"
            placeholder="Tulis rencana tanggal, jumlah orang, atau pertanyaan Anda..."
          />
        </div>

        <button type="submit" class="btn btn-whatsapp btn-lg btn-block">
          <AppIcon name="message-circle" :size="20" />
          Kirim via WhatsApp
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.contact-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: start;
}

@media (min-width: 1024px) {
  .contact-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.contact-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

a.info-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.info-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-icon.wa {
  background: var(--color-whatsapp-soft);
  color: #159947;
}

.info-icon.ig {
  background: #fdf2f8;
  color: #be185d;
}

.info-icon.loc {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.info-icon.time {
  background: var(--color-accent-soft);
  color: var(--color-accent-dark);
}

.info-card h3 {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.info-value {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--color-text);
  margin-top: 2px;
}

.info-hint {
  display: block;
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.map-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 8px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-primary);
}

.map-link:hover {
  text-decoration: underline;
}

.quick-wa-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.quick-wa-form h2 {
  font-size: 1.32rem;
  font-weight: 800;
}
</style>
