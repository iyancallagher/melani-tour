import { SITE_CONFIG } from '@/config/site'

const HASH_SALT = 'melanitour_salt_2026_'

/**
 * Hash password menggunakan Web Crypto SHA-256 dengan fallback deterministik
 * sehingga password tidak pernah disimpan dalam bentuk plaintext.
 */
export async function hashPassword(plainPassword) {
  const input = `${HASH_SALT}${plainPassword}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Fallback ringan jika SubtleCrypto tidak tersedia (mis. konteks HTTP non-localhost)
  let h1 = 0xdeadbeef ^ input.length
  let h2 = 0x41c6ce57 ^ input.length
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
}

/**
 * Pembatasan kirim formulir (anti-spam sederhana di sisi klien).
 * Pada versi backend Laravel, gunakan RateLimiter/throttle middleware.
 */
export function checkRateLimit(actionKey, maxRequests = 5, windowMs = 60 * 1000) {
  const storageKey = `${SITE_CONFIG.storagePrefix}rl_${actionKey}`
  const now = Date.now()
  let timestamps = []
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      timestamps = JSON.parse(raw).filter((ts) => now - ts < windowMs)
    }
  } catch {
    timestamps = []
  }

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0]
    const waitSeconds = Math.ceil((windowMs - (now - oldest)) / 1000)
    return { allowed: false, waitSeconds }
  }

  return { allowed: true, waitSeconds: 0 }
}

export function recordRateLimitHit(actionKey, windowMs = 60 * 1000) {
  const storageKey = `${SITE_CONFIG.storagePrefix}rl_${actionKey}`
  const now = Date.now()
  let timestamps = []
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      timestamps = JSON.parse(raw).filter((ts) => now - ts < windowMs)
    }
  } catch {
    timestamps = []
  }
  timestamps.push(now)
  try {
    localStorage.setItem(storageKey, JSON.stringify(timestamps))
  } catch {
    // Abaikan jika quota penuh
  }
}
