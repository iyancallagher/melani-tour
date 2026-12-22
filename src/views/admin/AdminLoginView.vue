<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import AppLogo from '@/components/ui/AppLogo.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const toast = useToastStore()

const email = ref('')
const password = ref('')
const showPass = ref(false)
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    toast.success('Selamat datang kembali di Panel Admin Melani Tour!')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
    router.replace(redirect)
  } catch (err) {
    errorMsg.value = err.message || 'Gagal masuk. Periksa kembali kredensial Anda.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card card card-body">
      <div class="login-brand">
        <AppLogo />
        <h1>Login Admin</h1>
        <p class="text-secondary">Masuk untuk mengelola paket wisata, pesanan, dan moderasi ulasan.</p>
      </div>

      <div v-if="errorMsg" class="login-error">
        <AppIcon name="alert" :size="18" />
        <span>{{ errorMsg }}</span>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="email" class="form-label">Email Admin</label>
          <input
            id="email"
            v-model="email"
            type="email"
            class="form-control"
            placeholder="admin@melanitour.id"
            autocomplete="email"
            required
          />
        </div>

        <div class="form-group">
          <label for="password" class="form-label">Password</label>
          <div class="pass-wrap">
            <input
              id="password"
              v-model="password"
              :type="showPass ? 'text' : 'password'"
              class="form-control pass-input"
              placeholder="Masukkan password"
              autocomplete="current-password"
              required
            />
            <button
              type="button"
              class="pass-toggle"
              :aria-label="showPass ? 'Sembunyikan password' : 'Lihat password'"
              @click="showPass = !showPass"
            >
              <AppIcon :name="showPass ? 'eye-off' : 'eye'" :size="18" />
            </button>
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-lg btn-block" :disabled="loading">
          <AppIcon name="lock" :size="18" />
          {{ loading ? 'Memverifikasi...' : 'Masuk ke Dashboard' }}
        </button>
      </form>

      <div class="demo-hint">
        <div>
          <strong>Autentikasi Supabase Auth</strong>
          <span>Masuk menggunakan email &amp; password akun admin yang terdaftar di Supabase Auth.</span>
        </div>
      </div>

      <RouterLink to="/" class="back-home">
        <AppIcon name="arrow-left" :size="15" />
        Kembali ke Beranda
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #073346 0%, var(--color-primary) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}

.login-card {
  width: 100%;
  max-width: 440px;
  padding: 32px 28px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.login-brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.login-brand h1 {
  font-size: 1.45rem;
  font-weight: 800;
  margin-top: 6px;
}

.login-brand p {
  font-size: 0.9rem;
}

.login-error {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--color-danger-bg);
  color: var(--color-danger);
  font-size: 0.88rem;
  font-weight: 600;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.pass-wrap {
  position: relative;
}

.pass-input {
  padding-right: 44px;
}

.pass-toggle {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
}

.pass-toggle:hover {
  background: var(--color-bg-alt);
  color: var(--color-text);
}

.demo-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--color-primary-soft);
  font-size: 0.8rem;
  color: var(--color-primary-dark);
}

.demo-hint strong {
  display: block;
  margin-bottom: 2px;
}

.demo-hint code {
  background: #fff;
  padding: 1px 5px;
  border-radius: 4px;
  font-weight: 700;
}

.back-home {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.back-home:hover {
  color: var(--color-primary);
}
</style>
