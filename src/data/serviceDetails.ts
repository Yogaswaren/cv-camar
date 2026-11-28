export const SERVICE_DETAILS_INTRO = {
  kicker: 'LAYANAN LENGKAP',
  titleLine1: 'Jasa Pengaspalan Jalan,',
  titleLine2: 'Halaman, dan Parkiran.',
  description:
    'Kami melayani pekerjaan dari persiapan lahan sampai pengaspalan dalam satu paket, dengan tahapan kerja yang rapi supaya hasilnya rata, kuat, dan awet.',
  audienceLabel: 'Cocok untuk',
  audience: ['Halaman rumah', 'Ruko', 'Kantor', 'Parkiran', 'Jalan lingkungan', 'Area pabrik'],
}

export type ServicePackage = {
  number: string
  title: string
  note?: string
  steps: { label?: string; text: string }[]
}

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    number: '01',
    title: 'Persiapan Lahan',
    note: 'Lahan siap dikerjakan',
    steps: [
      { label: 'Pembersihan lahan', text: 'membersihkan semak, rumput, akar, sampah, dan sisa bangunan.' },
      { label: 'Pembukaan lahan', text: 'membuka dan meratakan lahan agar siap dikerjakan.' },
      { label: 'Pengangkutan tanah', text: 'mengangkut tanah galian atau sisa keluar lokasi, atau menimbun dan meratakan sesuai elevasi.' },
    ],
  },
  {
    number: '02',
    title: 'Pengaspalan Baru',
    note: 'Dasar tanah atau pasir',
    steps: [
      { text: 'Dasar tanah atau pasir diratakan, lalu dihampar sirtu dan dipadatkan dengan baby roller atau wales.' },
      { text: 'Base course dihampar dan dipadatkan, dengan kemiringan dan saluran pembuangan air diatur agar tidak ada genangan.' },
      { text: 'Batu split dihampar di atas base yang sudah padat, lalu dipadatkan lagi.' },
      { text: 'Permukaan disiram aspal panas sebagai perekat.' },
      { text: 'Hotmix dihampar dengan tebal 3 cm, jenis HRS Sand Sheet, HRS, HRS Super, atau AC-WC sesuai kebutuhan.' },
    ],
  },
  {
    number: '03',
    title: 'Perbaikan Aspal Berlubang',
    note: 'Tanpa bongkar total, lebih hemat waktu dan biaya',
    steps: [
      { text: 'Permukaan aspal lama dibersihkan dari tanah dan material lepas.' },
      { text: 'Base course dihampar pada bagian yang rusak, lalu dipadatkan.' },
      { text: 'Batu split dihampar di atas base yang sudah padat.' },
      { text: 'Permukaan disiram aspal panas.' },
      { text: 'Hotmix dihampar sampai permukaan rata dan siap dilalui kendaraan.' },
    ],
  },
]

export type LayerTone = 'hotmix' | 'aspal' | 'split' | 'base' | 'sirtu'

/** Urutan dari lapisan paling atas ke paling bawah (seperti penampang jalan). */
export const LAYER_FUNCTIONS = {
  kicker: 'PENAMPANG JALAN',
  titleLine1: 'Fungsi setiap',
  titleLine2: 'lapisan.',
  description:
    'Setiap lapisan punya tugas sendiri. Dikerjakan berurutan dari bawah ke atas, hasilnya kokoh menahan beban kendaraan dan air.',
  groundLabel: 'Dasar tanah atau pasir',
  groundText: 'Diratakan lebih dulu sebelum lapisan pertama dihampar.',
  items: [
    { tone: 'hotmix' as LayerTone, name: 'Hotmix', meta: 'Tebal 3 cm', text: 'Lapisan permukaan yang halus, tahan gesekan roda, dan melindungi lapisan di bawahnya dari air dan cuaca.' },
    { tone: 'aspal' as LayerTone, name: 'Aspal panas siram', meta: 'Perekat', text: 'Perekat antara batu split dan hotmix, mengisi celah antarbatu, dan membuat lapisan lebih kedap air.' },
    { tone: 'split' as LayerTone, name: 'Batu split', meta: 'Penguat', text: 'Lapisan penguat yang saling mengunci, tahan beban berat, dan tidak mudah bergelombang.' },
    { tone: 'base' as LayerTone, name: 'Base course', meta: 'Pondasi', text: 'Pondasi yang menyebarkan beban kendaraan ke tanah agar tidak amblas, menjaga permukaan tetap rata, dan membantu mengatur aliran air.' },
    { tone: 'sirtu' as LayerTone, name: 'Sirtu (pasir batu)', meta: 'Lapisan dasar', text: 'Lapisan dasar di atas tanah atau pasir. Memperkuat dan menstabilkan dasar, serta membuat permukaan lebih rata dan padat sebelum base course dihampar.' },
  ],
}

export const HOTMIX_TYPES = {
  kicker: 'LAPIS PERMUKAAN',
  titleLine1: 'Pilihan jenis',
  titleLine2: 'hotmix.',
  description: 'Jenis hotmix dipilih sesuai fungsi lokasi, beban kendaraan, dan anggaran.',
  loadLabel: 'Kekuatan beban',
  footnote: 'Ketebalan hotmix menyesuaikan jenis campuran dan spesifikasi pekerjaan.',
  items: [
    { name: 'HRS Sand Sheet', alias: 'Latasir', level: 1, levelText: 'Beban ringan', use: 'Halaman & jalan lingkungan', text: 'Lapis tipis aspal dan pasir yang halus dan rapat.' },
    { name: 'HRS', alias: 'Hot Rolled Sheet', level: 2, levelText: 'Ringan – sedang', use: 'Lalu lintas ringan sampai sedang', text: 'Campuran bergradasi senjang dengan permukaan rapat, kedap air, dan lentur.' },
    { name: 'HRS Super', alias: 'Mutu lebih tinggi', level: 3, levelText: 'Beban lebih berat', use: 'Area kendaraan lebih berat', text: 'HRS dengan mutu lebih tinggi untuk area dengan beban kendaraan lebih berat.' },
    { name: 'AC-WC', alias: 'Asphalt Concrete – Wearing Course', level: 4, levelText: 'Padat & berat', use: 'Jalan lalu lintas padat dan berat', text: 'Campuran bergradasi menerus yang lebih kuat dan tahan deformasi.' },
  ],
}

export const ADVANTAGES = {
  kicker: 'KEUNGGULAN KAMI',
  titleLine1: 'Hubungi kami untuk',
  titleLine2: 'survei lokasi dan penawaran harga.',
  items: [
    'Satu paket dari lahan kosong sampai jadi',
    'Pengerjaan bertahap dan rapi',
    'Drainase diperhitungkan',
    'Jenis hotmix disesuaikan kebutuhan dan anggaran',
  ],
}
