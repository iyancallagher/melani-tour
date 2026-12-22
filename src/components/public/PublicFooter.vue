<script setup>
import { computed, onMounted } from 'vue'
import { useSiteContentStore } from '@/stores/siteContent'
import { buildWhatsAppUrl } from '@/utils/format'
import AppLogo from '@/components/ui/AppLogo.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const siteContent = useSiteContentStore()

onMounted(() => {
  siteContent.fetchContents().catch(() => {})
})

const waUrl = computed(() =>
  buildWhatsAppUrl(
    `Halo ${siteContent.general.brandName}, saya ingin bertanya tentang paket wisata di Tenggarong & Kalimantan Timur.`,
    siteContent.general.whatsappAdmin,
  ),
)
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-col-brand">
        <AppLogo light />
        <p class="footer-desc">
          {{ siteContent.general.footerDesc }}
        </p>
        <div class="footer-socials">
          <a
            :href="waUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="social-pill"
            aria-label="WhatsApp Melani Tour"
          >
            <AppIcon name="message-circle" :size="17" />
            WhatsApp
          </a>
          <a
            :href="siteContent.general.instagramUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="social-pill"
            aria-label="Instagram Melani Tour"
          >
            <AppIcon name="instagram" :size="17" />
            {{ siteContent.general.instagramHandle }}
          </a>
        </div>
      </div>

      <div>
        <h4 class="footer-heading">Jelajahi</h4>
        <ul class="footer-links">
          <li><RouterLink to="/">Beranda</RouterLink></li>
          <li><RouterLink to="/paket">Katalog Paket</RouterLink></li>
          <li><RouterLink to="/booking">Booking Online</RouterLink></li>
          <li><RouterLink to="/testimoni">Testimoni Pelanggan</RouterLink></li>
          <li><RouterLink to="/kontak">Kontak Kami</RouterLink></li>
        </ul>
      </div>

      <div>
        <h4 class="footer-heading">Kontak & Lokasi</h4>
        <ul class="footer-contact-list">
          <li>
            <AppIcon name="map-pin" :size="17" class="contact-icon" />
            <span>{{ siteContent.general.location }}</span>
          </li>
          <li>
            <AppIcon name="phone" :size="17" class="contact-icon" />
            <a :href="waUrl" target="_blank" rel="noopener noreferrer">
              {{ siteContent.general.whatsappDisplay }}
            </a>
          </li>
          <li>
            <AppIcon name="instagram" :size="17" class="contact-icon" />
            <a :href="siteContent.general.instagramUrl" target="_blank" rel="noopener noreferrer">
              {{ siteContent.general.instagramHandle }}
            </a>
          </li>
          <li>
            <AppIcon name="clock" :size="17" class="contact-icon" />
            <span>{{ siteContent.general.operatingHours }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="container footer-bottom-inner">
        <p>© {{ new Date().getFullYear() }} {{ siteContent.general.brandName }}. Seluruh hak cipta dilindungi.</p>
        <RouterLink to="/admin/login" class="admin-entry">
          <AppIcon name="lock" :size="14" />
          Panel Admin
        </RouterLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: #072f41;
  color: rgba(255, 255, 255, 0.82);
  padding-top: 64px;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  padding-bottom: 48px;
}

@media (min-width: 768px) {
  .footer-grid {
    grid-template-columns: 1.5fr 0.8fr 1.2fr;
  }
}

.footer-desc {
  margin-top: 16px;
  font-size: 0.93rem;
  line-height: 1.7;
  max-width: 390px;
  color: rgba(255, 255, 255, 0.74);
}

.footer-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.social-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 14px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all var(--transition-fast);
}

.social-pill:hover {
  background: rgba(255, 255, 255, 0.2);
}

.footer-heading {
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 16px;
}

.footer-links,
.footer-contact-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 0.92rem;
}

.footer-links a {
  color: rgba(255, 255, 255, 0.74);
  transition: color var(--transition-fast);
}

.footer-links a:hover {
  color: var(--color-accent);
}

.footer-contact-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: rgba(255, 255, 255, 0.78);
}

.footer-contact-list a:hover {
  color: #fff;
  text-decoration: underline;
}

.contact-icon {
  flex-shrink: 0;
  margin-top: 3px;
  color: var(--color-accent);
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  padding: 20px 0;
}

.footer-bottom-inner {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 0.84rem;
  color: rgba(255, 255, 255, 0.62);
}

@media (min-width: 640px) {
  .footer-bottom-inner {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.admin-entry {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.66);
  font-weight: 600;
  transition: color var(--transition-fast);
}

.admin-entry:hover {
  color: #fff;
}
</style>
