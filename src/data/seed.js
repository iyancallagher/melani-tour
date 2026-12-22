import { hashPassword } from '@/utils/security'

/**
 * Data awal untuk demo lokal (localStorage).
 * Pada implementasi backend Laravel, data ini digantikan oleh MySQL Seeder.
 */

export async function createDefaultAdmin() {
  // Akun default admin: admin / melani2026 (disimpan dalam bentuk hash SHA-256)
  const passwordHash = await hashPassword('melani2026')
  return {
    id: 1,
    username: 'admin',
    name: 'Pemilik Melani Tour',
    password_hash: passwordHash,
  }
}

export const INITIAL_PACKAGES = [
  {
    id: 1,
    name: 'Susur Sungai Mahakam Sunset',
    slug: 'susur-sungai-mahakam-sunset',
    destination: 'Tenggarong & Sungai Mahakam',
    duration: '1 Hari (Sore – Malam)',
    price_type: 'per_person', // per_person | per_group
    price: 275000,
    is_active: true,
    is_featured: true,
    description:
      'Nikmati pengalaman magis menyusuri Sungai Mahakam saat senja dari dermaga Tenggarong. Anda akan berlayar dengan perahu wisata nyaman sambil menikmati panorama Jembatan Kutai Kartanegara, siluet Pulau Kumala, serta kuliner khas Kutai di atas kapal.',
    itinerary: [
      '15.30 WITA — Kumpul & registrasi di Dermaga Tenggarong',
      '16.00 WITA — Pelayaran santai menyusuri tepian Kota Tenggarong',
      '17.15 WITA — Spot foto terbaik Jembatan Kutai Kartanegara & golden hour',
      '18.15 WITA — Menikmati hidangan ringan khas Kutai & teh hangat',
      '19.30 WITA — Kembali ke dermaga, tur selesai',
    ],
    facilities: [
      'Perahu wisata beratap & pelampung keselamatan',
      'Pemandu wisata lokal berpengalaman',
      'Snack tradisional Kutai & air mineral',
      'Dokumentasi foto bersama',
      'Asuransi perjalanan lokal',
    ],
    photos: [
      { id: 101, path: '/images/susur-mahakam.jpg', sort_order: 1 },
      { id: 102, path: '/images/pulau-kumala.jpg', sort_order: 2 },
    ],
  },
  {
    id: 2,
    name: 'City Tour Tenggarong & Pulau Kumala',
    slug: 'city-tour-tenggarong-pulau-kumala',
    destination: 'Tenggarong',
    duration: '1 Hari Penuh',
    price_type: 'per_person',
    price: 350000,
    is_active: true,
    is_featured: true,
    description:
      'Jelajahi ikon sejarah dan rekreasi Kota Raja dalam satu hari. Dari kemegahan peninggalan Kesultanan Kutai Kartanegara ing Martadipura di Museum Mulawarman hingga suasana asri Pulau Kumala di tengah Sungai Mahakam.',
    itinerary: [
      '08.30 WITA — Penjemputan di titik kumpul Tenggarong / Samarinda',
      '09.30 WITA — Kunjungan sejarah ke Museum Mulawarman & Kedaton Kutai',
      '12.00 WITA — Makan siang kuliner khas Kutai (Gence Ruan / Nasi Bekepor)',
      '13.30 WITA — Menyeberang ke Pulau Kumala & eksplorasi menara pandang',
      '16.00 WITA — Belanja oleh-oleh khas Kutai Kartanegara & kembali',
    ],
    facilities: [
      'Transportasi AC pulang-pergi',
      'Tiket masuk Museum Mulawarman & Pulau Kumala',
      'Makan siang khas daerah 1x',
      'Pemandu wisata ramah',
      'Air mineral selama perjalanan',
    ],
    photos: [
      { id: 201, path: '/images/pulau-kumala.jpg', sort_order: 1 },
      { id: 202, path: '/images/museum-mulawarman.jpg', sort_order: 2 },
    ],
  },
  {
    id: 3,
    name: 'Private Trip Heritage Kutai',
    slug: 'private-trip-heritage-kutai',
    destination: 'Tenggarong',
    duration: 'Half Day (4–5 Jam)',
    price_type: 'per_group',
    price: 1250000,
    is_active: true,
    is_featured: true,
    description:
      'Paket rombongan eksklusif hingga 6 orang untuk keluarga, tamu dinas, atau komunitas yang ingin mengenal lebih dekat sejarah Kesultanan Kutai tanpa digabung dengan peserta lain.',
    itinerary: [
      '09.00 WITA — Penjemputan privat di hotel area Tenggarong',
      '09.30 WITA — Tur terpandu Museum Mulawarman & Koleksi Keraton',
      '11.00 WITA — Kunjungan ke Makam Raja-Raja Kutai & Jembatan Kartanegara',
      '12.30 WITA — Foto bersama di tepian Mahakam & drop-off hotel',
    ],
    facilities: [
      'Armada privat AC (maksimal 6 peserta)',
      'Driver sekaligus pemandu sejarah lokal',
      'Tiket masuk semua objek wisata',
      'Air mineral & suvenir gantungan kunci Kutai',
    ],
    photos: [
      { id: 301, path: '/images/museum-mulawarman.jpg', sort_order: 1 },
      { id: 302, path: '/images/susur-mahakam.jpg', sort_order: 2 },
    ],
  },
  {
    id: 4,
    name: 'Ekspedisi Danau Semayang & Pesut',
    slug: 'ekspedisi-danau-semayang-pesut',
    destination: 'Kota Bangun & Danau Semayang',
    duration: '2 Hari 1 Malam',
    price_type: 'per_person',
    price: 980000,
    is_active: true,
    is_featured: false,
    description:
      'Petualangan ekowisata menyusuri kawasan lahan basah Kota Bangun, Desa Wisata Pela, dan Danau Semayang. Kesempatan langka menyaksikan Pesut Mahakam di habitat aslinya saat matahari terbit.',
    itinerary: [
      'Hari 1: Keberangkatan dari Tenggarong menuju Kota Bangun, check-in homestay tepi sungai, susur sore mencari Pesut Mahakam',
      'Hari 1 Malam: Makan malam ikan sungai segar & berbagi cerita konservasi bersama warga lokal',
      'Hari 2: Sunrise cruise Danau Semayang, sarapan terapung, kunjungan pengrajin lokal',
      'Hari 2 Siang: Kembali menuju Tenggarong, perjalanan selesai',
    ],
    facilities: [
      'Transportasi darat Tenggarong – Kota Bangun PP',
      'Penginapan homestay warga tepi sungai (1 malam)',
      'Perahu klotok eksklusif pengamatan Pesut',
      'Makan 3x & kopi/teh pagi',
      'Pemandu konservasi lokal',
    ],
    photos: [
      { id: 401, path: '/images/danau-semayang.jpg', sort_order: 1 },
      { id: 402, path: '/images/susur-mahakam.jpg', sort_order: 2 },
    ],
  },
  {
    id: 5,
    name: 'Wisata Budaya Desa Dayak Pampang',
    slug: 'wisata-budaya-desa-dayak-pampang',
    destination: 'Desa Budaya Pampang',
    duration: '1 Hari',
    price_type: 'per_person',
    price: 420000,
    is_active: true,
    is_featured: false,
    description:
      'Kenali kekayaan budaya Dayak Kenyah di Rumah Lamin Adat Pemung Tawai. Saksikan pertunjukan tari tradisional, ukiran kayu ulin khas Kalimantan, serta sesi foto mengenakan busana adat.',
    itinerary: [
      '09.00 WITA — Berangkat dari Tenggarong menuju Desa Pampang',
      '10.30 WITA — Tur arsitektur Lamin Adat & edukasi sejarah Dayak Kenyah',
      '12.00 WITA — Makan siang bersama & waktu istirahat',
      '13.30 WITA — Pertunjukan tari adat & sesi foto kostum tradisional',
      '15.30 WITA — Belanja kerajinan manik-manik & kembali ke Tenggarong',
    ],
    facilities: [
      'Transportasi AC pulang-pergi',
      'Tiket masuk desa wisata & pertunjukan tari',
      'Makan siang 1x & air mineral',
      'Pemandu lokal Melani Tour',
    ],
    photos: [
      { id: 501, path: '/images/desa-pampang.jpg', sort_order: 1 },
      { id: 502, path: '/images/museum-mulawarman.jpg', sort_order: 2 },
    ],
  },
  {
    id: 6,
    name: 'Open Trip Kepulauan Derawan & Maratua',
    slug: 'open-trip-derawan-maratua',
    destination: 'Berau & Derawan',
    duration: '4 Hari 3 Malam',
    price_type: 'per_person',
    price: 3450000,
    is_active: true,
    is_featured: false,
    description:
      'Liburan bahari impian di perairan jernih Kalimantan Timur. Snorkeling bersama penyu di Derawan, ubur-ubur tanpa sengat di Kakaban, laguna toska Maratua, hingga pesona Sangalaki.',
    itinerary: [
      'Hari 1: Kedatangan di Tanjung Redeb, transfer dermaga Tanjung Batu, speedboat ke Pulau Derawan',
      'Hari 2: Island hopping Pulau Maratua, Pulau Kakaban (Danau Ubur-Ubur), dan Pulau Sangalaki',
      'Hari 3: Snorkeling spot terumbu karang, santai pantai, sunset dermaga',
      'Hari 4: Sarapan, belanja oleh-oleh Berau, transfer kembali ke bandara',
    ],
    facilities: [
      'Penginapan pinggir pantai AC (3 malam)',
      'Speedboat island hopping & BBM',
      'Alat snorkeling lengkap & pelampung',
      'Makan sesuai itinerary & air mineral',
      'Dokumentasi underwater & tour leader',
    ],
    photos: [
      { id: 601, path: '/images/derawan-maratua.jpg', sort_order: 1 },
      { id: 602, path: '/images/danau-semayang.jpg', sort_order: 2 },
    ],
  },
]

export const FAVORITE_DESTINATIONS = [
  {
    id: 'dest-1',
    name: 'Sungai Mahakam',
    subtitle: 'Ikon pelayaran senja dengan panorama jembatan dan angin sungai yang tenang.',
    image: '/images/susur-mahakam.jpg',
    query: 'Mahakam',
  },
  {
    id: 'dest-2',
    name: 'Pulau Kumala',
    subtitle: 'Pulau rekreasi hijau di tengah sungai lengkap dengan menara pandang dan taman budaya.',
    image: '/images/pulau-kumala.jpg',
    query: 'Tenggarong',
  },
  {
    id: 'dest-3',
    name: 'Museum Mulawarman',
    subtitle: 'Jejak kejayaan Kesultanan Kutai Kartanegara dalam bangunan bersejarah yang megah.',
    image: '/images/museum-mulawarman.jpg',
    query: 'Tenggarong',
  },
  {
    id: 'dest-4',
    name: 'Danau Semayang',
    subtitle: 'Surga lahan basah pagi hari dan habitat alami Pesut Mahakam yang langka.',
    image: '/images/danau-semayang.jpg',
    query: 'Semayang',
  },
  {
    id: 'dest-5',
    name: 'Desa Budaya Pampang',
    subtitle: 'Kehangatan tradisi, rumah lamin ukir, dan tarian Dayak Kenyah yang memukau.',
    image: '/images/desa-pampang.jpg',
    query: 'Pampang',
  },
  {
    id: 'dest-6',
    name: 'Kepulauan Derawan',
    subtitle: 'Air laut sebening kristal, terumbu karang, dan dermaga kayu nan eksotis.',
    image: '/images/derawan-maratua.jpg',
    query: 'Derawan',
  },
]

export const INITIAL_BOOKINGS = [
  {
    id: 1,
    code: 'MT-20261205-101',
    package_id: 1,
    package_name: 'Susur Sungai Mahakam Sunset',
    customer_name: 'Rina Marlina',
    whatsapp: '6281345678901',
    departure_date: '2026-12-10',
    price_type: 'per_person',
    unit_price: 275000,
    participants: 3,
    total_price: 825000,
    notes: 'Mohon siapkan kursi di dekat dek depan.',
    status: 'Selesai',
    payment_status: 'Lunas',
    created_at: '2026-12-05T09:15:00.000Z',
  },
  {
    id: 2,
    code: 'MT-20261212-204',
    package_id: 2,
    package_name: 'City Tour Tenggarong & Pulau Kumala',
    customer_name: 'Budi Santoso',
    whatsapp: '6285298765432',
    departure_date: '2026-12-16',
    price_type: 'per_person',
    unit_price: 350000,
    participants: 2,
    total_price: 700000,
    notes: 'Jemput di area hotel dekat museum.',
    status: 'Selesai',
    payment_status: 'Lunas',
    created_at: '2026-12-12T13:40:00.000Z',
  },
  {
    id: 3,
    code: 'MT-20261219-307',
    package_id: 3,
    package_name: 'Private Trip Heritage Kutai',
    customer_name: 'Hendra Wijaya',
    whatsapp: '6282155667788',
    departure_date: '2026-12-28',
    price_type: 'per_group',
    unit_price: 1250000,
    participants: 1,
    total_price: 1250000,
    notes: 'Rombongan keluarga 5 orang dewasa.',
    status: 'Dikonfirmasi',
    payment_status: 'Lunas',
    created_at: '2026-12-19T16:10:00.000Z',
  },
  {
    id: 4,
    code: 'MT-20261222-412',
    package_id: 5,
    package_name: 'Wisata Budaya Desa Dayak Pampang',
    customer_name: 'Dwi Lestari',
    whatsapp: '6287811223344',
    departure_date: '2026-12-30',
    price_type: 'per_person',
    unit_price: 420000,
    participants: 4,
    total_price: 1680000,
    notes: '',
    status: 'Menunggu Konfirmasi',
    payment_status: 'Belum Lunas',
    created_at: '2026-12-22T07:50:00.000Z',
  },
]

export const INITIAL_TESTIMONIALS = [
  {
    id: 1,
    booking_code: 'MT-20261205-101',
    package_id: 1,
    package_name: 'Susur Sungai Mahakam Sunset',
    name: 'Rina Marlina',
    rating: 5,
    comment:
      'Pemandangan sunset di Sungai Mahakam benar-benar tenang dan indah. Tim Melani Tour sangat ramah, tepat waktu, dan camilan khas Kutainya enak banget!',
    status: 'approved', // pending | approved | hidden
    is_approved: true,
    created_at: '2026-12-11T10:00:00.000Z',
  },
  {
    id: 2,
    booking_code: 'MT-20261212-204',
    package_id: 2,
    package_name: 'City Tour Tenggarong & Pulau Kumala',
    name: 'Budi Santoso',
    rating: 5,
    comment:
      'Cocok sekali untuk liburan keluarga. Penjelasan sejarah di Museum Mulawarman informatif dan proses pesan lewat WhatsApp sangat cepat tanpa ribet.',
    status: 'approved',
    is_approved: true,
    created_at: '2026-12-17T14:20:00.000Z',
  },
  {
    id: 3,
    booking_code: 'MT-20261118-088',
    package_id: 4,
    package_name: 'Ekspedisi Danau Semayang & Pesut',
    name: 'Nadia Putri',
    rating: 5,
    comment:
      'Pengalaman tak terlupakan melihat langsung Pesut Mahakam di pagi hari! Homestay bersih dan pemandu lokalnya sangat peduli pada kenyamanan peserta.',
    status: 'approved',
    is_approved: true,
    created_at: '2026-11-22T08:45:00.000Z',
  },
  {
    id: 4,
    booking_code: 'MT-20261219-307',
    package_id: 3,
    package_name: 'Private Trip Heritage Kutai',
    name: 'Hendra Wijaya',
    rating: 4,
    comment:
      'Pelayanan privatnya rapi dan fleksibel mengikuti waktu keluarga kami. Sangat direkomendasikan untuk tamu luar daerah yang baru pertama ke Tenggarong.',
    status: 'pending',
    is_approved: false,
    created_at: '2026-12-21T19:00:00.000Z',
  },
]
