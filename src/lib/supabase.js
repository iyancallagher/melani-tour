import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    '[MelaniTour] VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diatur di .env',
  )
}

export const supabase = createClient(supabaseUrl || '', supabaseKey || '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

/**
 * Resolve nilai `path` dari tabel `package_photos` menjadi URL siap tampil.
 * - URL penuh (`http/https/data/blob`) atau aset lokal (`/images/...`) dipakai langsung.
 * - Storage path relatif (`12/uuid.webp`) di-resolve dari bucket `package-photos`.
 */
export function resolvePackagePhotoUrl(path) {
  if (!path) return '/images/susur-mahakam.jpg'
  if (/^(https?:\/\/|data:|blob:|\/)/i.test(path)) {
    return path
  }
  const { data } = supabase.storage.from('package-photos').getPublicUrl(path)
  return data?.publicUrl || path
}
