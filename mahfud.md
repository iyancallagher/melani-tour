# PRD Website E-Catalogue & Booking Melani Tour

23 Des 2026 · @iyan

## 1. Ringkasan produk

Melani Tour membutuhkan website responsif berisi katalog paket wisata dan booking online. Konfirmasi dan pembayaran dilakukan lewat WhatsApp admin, tanpa payment gateway. Melani Tour berdiri Juli 2023 di Tenggarong, Kutai Kartanegara. Pengembangan memakai metode R&D model ADDIE.

### Tujuan

- Calon wisatawan bisa melihat paket, harga, dan itinerary tanpa login.
- Pesanan tercatat di database, bukan hanya di chat.
- Pemilik bisa mengelola paket, pesanan, dan ulasan sendiri.

### Pengguna

| Peran | Login | Kebutuhan utama |
| --- | --- | --- |
| Pelanggan | Tidak | Mencari paket, memesan, memberi ulasan, menghubungi pemilik |
| Admin (pemilik) | Ya | Mengelola paket, pesanan, pembayaran manual, ulasan |

### Di luar lingkup

Payment gateway dan akun pelanggan tidak termasuk dalam versi ini.

## 2. Kebutuhan fungsional

Prioritas di bawah adalah usulan: P1 wajib untuk rilis pertama, P2 menyusul sebelum evaluasi.

### Pelanggan

| ID | Fitur | Kriteria selesai | Prioritas |
| --- | --- | --- | --- |
| F01 | Beranda | Profil usaha, keunggulan, paket unggulan (foto, nama, harga), menu Katalog/Testimoni/Kontak, tombol Lihat Paket dan Pesan Sekarang | P1 |
| F02 | Katalog | Kartu berisi foto, nama, durasi, harga; hanya paket aktif yang tampil | P1 |
| F03 | Cari dan saring | Hasil berubah berdasarkan nama atau destinasi; ada pesan jika kosong | P1 |
| F04 | Detail paket | Deskripsi, itinerary, fasilitas, durasi, harga, galeri, tombol Pesan | P1 |
| F05 | Booking | Isi nama, nomor WhatsApp, paket, tanggal berangkat; paket terisi otomatis dari halaman detail | P1 |
| F06 | Simpan dan arahkan | Pesanan tersimpan berstatus Menunggu Konfirmasi, lalu WhatsApp admin terbuka dengan ringkasan pesanan | P1 |
| F07 | Tombol WhatsApp dan kontak | Tombol mengambang di semua halaman publik; nomor, Instagram @melani.tour, lokasi Tenggarong | P1 |
| F08 | Testimoni | Daftar ulasan yang disetujui; formulir rating dan komentar | P2 |

### Admin

| ID | Fitur | Kriteria selesai | Prioritas |
| --- | --- | --- | --- |
| A01 | Login dan logout | Username dan password; password di-hash; sesi berakhir saat logout | P1 |
| A02 | CRUD paket | Nama, deskripsi, itinerary, fasilitas, durasi, harga, foto; bisa dinonaktifkan atau dihapus | P1 |
| A03 | Daftar pesanan | Tabel berisi data pelanggan, paket, tanggal berangkat | P1 |
| A04 | Ubah status | Menunggu Konfirmasi, Dikonfirmasi, Selesai, Dibatalkan | P1 |
| A05 | Tandai lunas | Status bayar dicatat terpisah dari status pesanan | P1 |
| A06 | Moderasi ulasan | Setujui, tampilkan, sembunyikan, hapus | P2 |
| A07 | Ringkasan dashboard | Jumlah paket, pesanan baru, ulasan | P2 |

### Aturan validasi (usulan)

- Tanggal keberangkatan tidak boleh sebelum hari ini.
- Nomor WhatsApp hanya angka dan disimpan dalam format 62xxx.
- Harga pada pesanan disalin saat booking, agar tidak berubah jika harga paket diedit.
- Paket yang sudah punya pesanan hanya bisa dinonaktifkan, tidak dihapus.

## 3. Panduan desain

Desain meniru pola tata letak [labuanbajotour.com](https://labuanbajotour.com/), dengan logo, foto, teks, dan warna milik Melani Tour sendiri.

### Susunan beranda

| Urutan | Bagian | Isi untuk Melani Tour |
| --- | --- | --- |
| 1 | Navbar | Logo, Beranda, Katalog, Testimoni, Kontak; menu hamburger di ponsel |
| 2 | Hero | Label kecil, judul besar, paragraf singkat, tombol Lihat Paket dan Pesan Sekarang, foto destinasi |
| 3 | Strip keunggulan | Empat poin singkat, misalnya sejak 2023 dan pesan lewat WhatsApp |
| 4 | Paket unggulan | Kartu foto besar dengan nama, durasi, harga, tautan detail |
| 5 | Destinasi favorit | Carousel geser berisi foto dan deskripsi pendek |
| 6 | Testimoni | Ulasan yang sudah disetujui |
| 7 | Ajakan penutup | Judul ajakan dan tombol Chat WhatsApp |
| 8 | Footer | Profil singkat, tautan, kontak, Instagram |

### Gaya visual (usulan)

Warna dan font situs referensi belum diperiksa secara visual. Nilai berikut adalah usulan bertema laut dan sungai.

| Elemen | Nilai |
| --- | --- |
| Warna utama | Biru tua #0B4F6C |
| Warna aksi | Oranye #F28C28 |
| Tombol WhatsApp | Hijau #25D366 |
| Latar | Putih dan abu muda #F5F7F8, berselang-seling antarbagian |
| Font | Plus Jakarta Sans |
| Kartu | Sudut membulat, bayangan tipis, foto rasio 4:3 |

### Responsif

Kartu tampil 1 kolom di ponsel, 2 di tablet, 3 di desktop. Panel admin memakai sidebar yang bisa dilipat.

## 4. Rancangan teknis

Usulan stack adalah Vue 3 dengan Laravel dan Inertia, karena login, database, dan unggah foto membutuhkan backend.

| Lapisan | Pilihan |
| --- | --- |
| Frontend | Vue 3 (Composition API), Inertia.js |
| UI | Tailwind CSS, shadcn-vue, ikon @lucide/vue |
| Backend | Laravel |
| Database | MySQL |
| Foto | Laravel Storage |

### Halaman dan rute

| Rute | Halaman |
| --- | --- |
| / | Beranda |
| /paket | Katalog |
| /paket/{slug} | Detail paket |
| /booking | Formulir pemesanan |
| /testimoni | Ulasan |
| /kontak | Kontak |
| /admin/login | Login admin |
| /admin | Dashboard |
| /admin/paket | Kelola paket |
| /admin/pesanan | Kelola pesanan |
| /admin/testimoni | Moderasi ulasan |

### Struktur database

| Tabel | Kolom utama |
| --- | --- |
| users | id, username, password |
| packages | id, name, slug, destination, description, itinerary, facilities, duration, price, is\_active, is\_featured |
| package\_photos | id, package\_id, path, sort\_order |
| bookings | id, code, package\_id, customer\_name, whatsapp, departure\_date, price, status, payment\_status |
| testimonials | id, package\_id (opsional), name, rating, comment, is\_approved |

### Format pesan WhatsApp

Setelah data tersimpan, pelanggan diarahkan ke `https://wa.me/{nomor_admin}?text={pesan}`. Pesan di-encode dan berisi kode pesanan, nama, paket, tanggal berangkat, dan harga.

## 5. Non-fungsional

Website harus nyaman di ponsel, aman untuk data pelanggan, dan mudah dikelola satu orang.

- **Kinerja:** foto dikompres ke WebP dan dimuat secara lazy.
- **Keamanan:** rute admin dilindungi middleware, input divalidasi di server, unggahan dibatasi ke gambar.
- **Anti-spam:** formulir booking dan ulasan diberi batas jumlah kirim.
- **SEO dasar:** judul dan deskripsi unik per paket.

### Perlu dikonfirmasi ke pemilik

- [ ] Apakah harga per orang atau per rombongan? Jika per orang, formulir butuh jumlah peserta.
- [ ] Adakah kuota atau tanggal yang tidak tersedia?
- [ ] Berapa nomor WhatsApp admin?
- [ ] Siapa yang boleh mengirim ulasan: semua orang atau hanya pemilik kode pesanan?
