import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'

/**
 * Store autentikasi admin menggunakan Supabase Auth.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const session = ref(null)
  const initialized = ref(false)
  let authListenerBound = false

  const isAuthenticated = computed(() => Boolean(session.value && user.value))

  const adminDisplayName = computed(
    () =>
      user.value?.user_metadata?.name ||
      user.value?.user_metadata?.full_name ||
      user.value?.email?.split('@')[0] ||
      'Admin',
  )

  async function ensureInitialized() {
    if (initialized.value) return
    const { data } = await supabase.auth.getSession()
    session.value = data.session || null
    user.value = data.session?.user || null

    if (!authListenerBound) {
      authListenerBound = true
      supabase.auth.onAuthStateChange((_event, newSession) => {
        session.value = newSession || null
        user.value = newSession?.user || null
      })
    }

    initialized.value = true
  }

  async function login(email, password) {
    await ensureInitialized()
    const cleanEmail = String(email || '').trim()
    const cleanPass = String(password || '')

    if (!cleanEmail || !cleanPass) {
      throw new Error('Email dan password wajib diisi.')
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPass,
    })

    if (error) {
      if (error.message.toLowerCase().includes('invalid login')) {
        throw new Error('Email atau password tidak sesuai.')
      }
      throw new Error(error.message)
    }

    session.value = data.session
    user.value = data.user
    return data.session
  }

  async function logout() {
    await supabase.auth.signOut()
    session.value = null
    user.value = null
  }

  return {
    user,
    session,
    adminDisplayName,
    isAuthenticated,
    ensureInitialized,
    login,
    logout,
  }
})
