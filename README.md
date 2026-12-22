# Melani Tour — Website E-Catalogue & Booking

Website katalog paket wisata dan pemesanan online **Melani Tour** berbasis **Vue 3 + Vite + Pinia + Vue Router** yang tersinkronisasi dengan **Supabase** (Database, Auth, dan Storage).

## Konfigurasi Environment
Pastikan file `.env` berisi kredensial proyek Supabase Anda:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Konfigurasi bisnis (nomor WhatsApp admin, alamat, Instagram `@melani.tour`) berada di `src/config/site.js`.

## Sinkronisasi Database Supabase
Aplikasi ini terhubung langsung ke tabel berikut:
- `packages` (`id, name, slug, destination, description, itinerary, facilities, duration, price, is_active, is_featured`)
- `package_photos` (`id, package_id, path, sort_order`)
- `bookings` (`id, code, package_id, customer_name, whatsapp, departure_date, price, status, payment_status`)
- `testimonials` (`id, package_id, name, rating, comment, is_approved, created_at`)
- **Supabase Auth** untuk login admin di `/admin/login` (menggunakan email & password user di Supabase Auth).

### Opsional: Verifikasi Kode Pesanan & Storage Foto
Jika ingin mengaktifkan verifikasi kode pesanan di `/testimoni` (saat tabel `bookings` dilindungi RLS) dan penyimpanan foto di Supabase Storage bucket `package-photos`, jalankan SQL di [`supabase/schema-sync.sql`](./supabase/schema-sync.sql) pada **Supabase SQL Editor**.

### Mengisi Data Contoh
Jika tabel `packages` masih kosong, login ke `/admin/login`, buka menu **Kelola Paket**, lalu klik tombol **Isi 6 Paket Contoh**.

## Menjalankan Proyek

```sh
npm install
npm run dev
```

Build produksi:

```sh
npm run build
```

> Catatan: pada Windows PowerShell dengan execution policy ketat, gunakan `npm.cmd run dev` / `npm.cmd run build`.
