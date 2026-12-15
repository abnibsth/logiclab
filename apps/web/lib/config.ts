export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:8005"
).replace(/\/+$/, "");

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
).replace(/\/+$/, "");

export function appPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${APP_URL}${normalized}`;
}

export function sitePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}

export interface ProductFact {
  value: string;
  label: string;
  detail: string;
}

export const PRODUCT_FACTS: ProductFact[] = [
  {
    value: "40 soal",
    label: "Terkurasi untuk latihan aktif",
    detail: "Algoritma, logika bisnis backend, dan debugging JavaScript",
  },
  {
    value: "7 topik",
    label: "Urutan bertahap dengan prasyarat",
    detail: "Dari fungsi dasar hingga struktur data dan aturan bisnis",
  },
  {
    value: "90 hari",
    label: "Saran ritme kurikulum",
    detail: "Fleksibel mengikuti target 15–60 menit dan jadwal review",
  },
  {
    value: "1 paket",
    label: "Simulasi Foundation 30 menit",
    detail: "4 soal bertimer server tanpa hint maupun editorial",
  },
];

export interface LearningCategory {
  number: string;
  title: string;
  problem: string;
  outcome: string;
  href: string;
  linkLabel: string;
}

export const LEARNING_CATEGORIES: LearningCategory[] = [
  {
    number: "01",
    title: "Algoritma & pola inti",
    problem:
      "Buntu saat layar editor kosong meski sudah menonton banyak tutorial.",
    outcome:
      "Latih percabangan, string, array, hash map, stack, queue, pencarian biner, dan pengurutan secara bertahap dengan kontrak input/output jelas.",
    href: "/challenges?kind=algorithm",
    linkLabel: "Lihat soal algoritma",
  },
  {
    number: "02",
    title: "Logika bisnis backend",
    problem:
      "Latihan algoritma murni sering tidak mencerminkan aturan domain kerja nyata.",
    outcome:
      "Kerjakan kalkulasi keranjang integer rupiah, tier diskon non-kumulatif, agregasi stok SKU, dan deteksi bentrok jadwal interval.",
    href: "/challenges?kind=business",
    linkLabel: "Lihat soal logika bisnis",
  },
  {
    number: "03",
    title: "Debugging kode eksisting",
    problem:
      "Kandidat junior sering lebih terbiasa menyalin kode baru daripada melacak cacat di kode lama.",
    outcome:
      "Baca kode yang sudah ada, temukan bug terminasi atau batas indeks, lalu perbaiki tanpa merusak kontrak fungsi.",
    href: "/challenges?kind=debugging",
    linkLabel: "Lihat soal debugging",
  },
  {
    number: "04",
    title: "Review otomatis & simulasi waktu",
    problem:
      "Konsep cepat lupa dan tempo pengerjaan mudah berantakan saat tes berbatas waktu.",
    outcome:
      "Jadwal review 1, 3, 7, 14, dan 30 hari menjaga retensi, dilengkapi paket Foundation 30 menit bertimer server.",
    href: "/interview",
    linkLabel: "Pelajari simulasi",
  },
];

export interface QuickChallengeOption {
  id: string;
  label: string;
}

export interface QuickChallengeItem {
  id: string;
  number: string;
  category: string;
  title: string;
  prompt: string;
  code: string;
  options: QuickChallengeOption[];
  correctOptionId: string;
  explanation: string;
  relatedSlug: string;
  relatedTitle: string;
}

/**
 * Deterministic code-tracing and logical-reasoning warm-up items.
 * Evaluated purely against fixed expected answers — never simulates server code execution.
 */
export const QUICK_CHALLENGES: QuickChallengeItem[] = [
  {
    id: "negative-modulo",
    number: "01",
    category: "Code tracing · Dasar",
    title: "Jebakan operator modulo pada bilangan negatif",
    prompt:
      "Apa nilai yang dikembalikan ketika fungsi di bawah ini dipanggil dengan oddOrEven(-3)?",
    code: `function oddOrEven(n) {\n  return n % 2 === 1 ? "odd" : "even";\n}\n\noddOrEven(-3);`,
    options: [
      { id: "a", label: '"odd"' },
      { id: "b", label: '"even"' },
      { id: "c", label: "undefined" },
      { id: "d", label: "RangeError" },
    ],
    correctOptionId: "b",
    explanation:
      'Di JavaScript, -3 % 2 menghasilkan -1, bukan 1. Karena -1 === 1 bernilai false, fungsi yang salah ini mengembalikan "even". Solusi yang benar memeriksa n % 2 === 0.',
    relatedSlug: "odd-or-even",
    relatedTitle: "Odd or Even",
  },
  {
    id: "sliding-window-left",
    number: "02",
    category: "Code tracing · Menengah",
    title: "Pointer kiri yang mundur pada sliding window",
    prompt:
      'Fungsi ini mencoba mencari panjang substring terpanjang tanpa karakter berulang. Apa yang dikembalikan saat dipanggil dengan longest("abba")?',
    code: `function longest(s) {\n  const last = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    if (last.has(s[right])) left = last.get(s[right]) + 1;\n    last.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n\nlongest("abba");`,
    options: [
      { id: "a", label: "2" },
      { id: "b", label: "3" },
      { id: "c", label: "4" },
      { id: "d", label: "1" },
    ],
    correctOptionId: "b",
    explanation:
      'Saat right = 3 ("a"), last.get("a") adalah 0 sehingga left mundur dari 2 menjadi 1. Akibatnya right - left + 1 dihitung 3 (padahal jawaban benar 2). Wajib periksa last.get(ch) >= left agar left tidak pernah mundur.',
    relatedSlug: "longest-unique-substring",
    relatedTitle: "Longest Unique Substring",
  },
  {
    id: "discount-shipping-rule",
    number: "03",
    category: "Logika bisnis · Mudah",
    title: "Batas gratis ongkir sebelum vs sesudah diskon",
    prompt:
      "Aturan bisnis: subtotal >= 100.000 mendapat diskon 10%, dan gratis ongkir berlaku jika subtotal sebelum diskon >= 300.000. Untuk subtotal = 300.000 dan shippingFee = 20.000, berapakah nilai total yang benar?",
    code: `// Input: subtotal = 300000, shippingFee = 20000\n// Diskon 10% = Math.floor((300000 * 10) / 100) = 30000\n// Syarat ongkir: subtotal awal >= 300000 -> shipping = 0\n// total = subtotal - discount + shipping`,
    options: [
      { id: "a", label: "290.000 (diskon 30.000, ongkir 20.000)" },
      { id: "b", label: "270.000 (diskon 30.000, ongkir 0)" },
      { id: "c", label: "240.000 (diskon 60.000, ongkir 0)" },
      { id: "d", label: "300.000 (tanpa diskon, ongkir 0)" },
    ],
    correctOptionId: "b",
    explanation:
      "Syarat gratis ongkir dievaluasi dari subtotal awal (300.000 >= 300.000 -> gratis ongkir), bukan dari angka setelah diskon (270.000). Jadi total = 300.000 - 30.000 + 0 = 270.000.",
    relatedSlug: "discount-engine",
    relatedTitle: "Discount Engine",
  },
];

export interface CurriculumStage {
  number: string;
  days: string;
  title: string;
  challengeCountLabel: string;
  summary: string;
  topicSlugs: string[];
  topics: string[];
  sampleLinks: { slug: string; title: string }[];
  outcome: string;
}

export const CURRICULUM_STAGES: CurriculumStage[] = [
  {
    number: "01",
    days: "Hari 1–15",
    title: "Fondasi Pemrograman",
    challengeCountLabel: "10 soal",
    summary:
      "Bangun ketepatan logika percabangan, perulangan, aritmetika integer bertanda, dan kontrak fungsi murni.",
    topicSlugs: ["fundamentals"],
    topics: ["Dasar Logika & Fungsi"],
    sampleLinks: [
      { slug: "odd-or-even", title: "Odd or Even" },
      { slug: "fizzbuzz", title: "FizzBuzz" },
      { slug: "fibonacci-sequence", title: "Fibonacci Sequence" },
      { slug: "prime-number", title: "Prime Number" },
      { slug: "leap-year", title: "Leap Year" },
      { slug: "star-pyramid", title: "Star Pyramid" },
    ],
    outcome:
      "Mampu menerjemahkan aturan dasar menjadi fungsi bersih tanpa salah tanda batas atau trailing whitespace.",
  },
  {
    number: "02",
    days: "Hari 16–35",
    title: "String, Array & Hash Map",
    challengeCountLabel: "20 soal",
    summary:
      "Latih pola wawancara paling sering muncul: frekuensi karakter, dua pointer, sliding window, Kadane, dan prefix/suffix.",
    topicSlugs: ["strings", "arrays-hashing"],
    topics: ["String & Frekuensi Karakter", "Array & Hash Map"],
    sampleLinks: [
      { slug: "palindrome-checker", title: "Palindrome Checker" },
      { slug: "valid-anagram", title: "Valid Anagram" },
      { slug: "longest-unique-substring", title: "Longest Unique Substring" },
      { slug: "two-sum", title: "Two Sum" },
      { slug: "maximum-subarray", title: "Maximum Subarray" },
      { slug: "product-except-self", title: "Product Except Self" },
    ],
    outcome:
      "Mampu menurunkan solusi brute force O(n²) menjadi lintasan linear O(n) dengan pemilihan Map/Set yang tepat.",
  },
  {
    number: "03",
    days: "Hari 36–55",
    title: "Struktur Data & Algoritma",
    challengeCountLabel: "5 soal",
    summary:
      "Implementasikan struktur LIFO/FIFO, pencarian biner O(log n), serta algoritma pengurutan tanpa mengandalkan sort bawaan.",
    topicSlugs: ["stacks-queues", "searching-sorting"],
    topics: ["Stack & Queue", "Pencarian & Pengurutan"],
    sampleLinks: [
      { slug: "valid-parentheses", title: "Valid Parentheses" },
      { slug: "implement-queue", title: "Implement Queue" },
      { slug: "binary-search", title: "Binary Search" },
      { slug: "bubble-sort", title: "Bubble Sort" },
      { slug: "merge-sort", title: "Merge Sort" },
    ],
    outcome:
      "Memahami kapan memakai stack/queue, menjaga batas indeks pencarian biner, dan menerapkan divide-and-conquer.",
  },
  {
    number: "04",
    days: "Hari 56–75",
    title: "Logika Bisnis Backend & Debugging",
    challengeCountLabel: "5 soal",
    summary:
      "Hadapi aturan domain nyata: kalkulasi keranjang rupiah integer, diskon bertingkat, agregasi stok SKU, konflik jadwal, dan perbaikan bug.",
    topicSlugs: ["business-logic", "debugging"],
    topics: ["Logika Bisnis Backend", "Debugging & Perbaikan Kode"],
    sampleLinks: [
      { slug: "shopping-cart-calculator", title: "Shopping Cart Calculator" },
      { slug: "discount-engine", title: "Discount Engine" },
      { slug: "stock-validation", title: "Stock Validation" },
      { slug: "booking-conflict", title: "Booking Conflict" },
      { slug: "fix-infinite-loop", title: "Fix Infinite Loop" },
    ],
    outcome:
      "Terbiasa membaca kode eksisting, menangkap cacat logika halusan, dan menulis aturan bisnis deterministik.",
  },
  {
    number: "05",
    days: "Hari 76–90",
    title: "Review & Simulasi Assessment",
    challengeCountLabel: "Review otomatis + 1 paket simulasi",
    summary:
      "Kuatkan daya ingat lewat jadwal spaced repetition otomatis dan uji konsistensi pengerjaan di bawah timer server 30 menit.",
    topicSlugs: [],
    topics: ["Antrean Spaced Repetition", "Foundation Coding Assessment"],
    sampleLinks: [],
    outcome:
      "Memastikan pola yang sudah dipelajari tetap bisa ditulis ulang secara mandiri di bawah tekanan waktu.",
  },
];

export interface RecruitmentStage {
  step: string;
  name: string;
  whatIsTested: string;
  howToPrepare: string;
}

export const RECRUITMENT_STAGES: RecruitmentStage[] = [
  {
    step: "01",
    name: "Online Coding Assessment",
    whatIsTested:
      "Ketepatan logika, kasus batas (edge case), kompleksitas dasar, dan manajemen waktu 30–90 menit tanpa bantuan eksternal.",
    howToPrepare:
      "Biasakan membaca kontrak input/output dengan teliti dan berlatih paket simulasi bertimer tanpa membuka hint.",
  },
  {
    step: "02",
    name: "Live Coding Interview",
    whatIsTested:
      "Cara mengklarifikasi soal yang ambigu, menyusun pendekatan sebelum mengetik, debugging langsung, dan menganalisis kompleksitas.",
    howToPrepare:
      "Latih membunyikan alasan di balik pemilihan struktur data, uji manual dengan contoh kecil, dan evaluasi perbaikan kompleksitas.",
  },
  {
    step: "03",
    name: "Technical Discussion & System Basics",
    whatIsTested:
      "Pemahaman HTTP/REST, relasi database & indeks SQL, autentikasi, transaksi, error handling, serta trade-off arsitektur proyekmu.",
    howToPrepare:
      "Siapkan penjelasan mengapa kamu memilih skema tabel, validasi, dan penanganan error di proyek portofolio sendiri.",
  },
  {
    step: "04",
    name: "Take-Home / Practical Task",
    whatIsTested:
      "Keterbacaan kode, pemisahan aturan bisnis, validasi input, pengujian kasus pinggiran, dan kerapian dokumentasi.",
    howToPrepare:
      "Latih soal logika bisnis backend dan biasakan menulis fungsi murni yang mudah diuji terhadap kasus batas.",
  },
];

export type AvailabilityStatus = "available" | "partial" | "planned";

export interface InterviewPracticeCategory {
  id: string;
  title: string;
  status: AvailabilityStatus;
  statusLabel: string;
  summary: string;
  currentScope: string;
  href?: string;
  ctaLabel?: string;
}

export const INTERVIEW_PRACTICE_CATEGORIES: InterviewPracticeCategory[] = [
  {
    id: "coding-assessments",
    title: "Coding assessments",
    status: "available",
    statusLabel: "Tersedia sekarang",
    summary:
      "Soal implementasi fungsi JavaScript dengan validasi test case deterministik dan simulasi berbatas waktu server.",
    currentScope:
      "40 soal terbit + paket Foundation Coding Assessment (30 menit, 4 soal, tanpa hint).",
    href: "/challenges",
    ctaLabel: "Jelajahi 40 soal",
  },
  {
    id: "debugging",
    title: "Debugging",
    status: "available",
    statusLabel: "Tersedia sekarang",
    summary:
      "Membaca kode eksisting yang mengandung cacat logika dan memperbaikinya tanpa merusak kontrak output.",
    currentScope:
      "Tersedia di jalur latihan dan menjadi salah satu soal wajib pada paket Foundation. Bank soal debugging tambahan sedang diperluas.",
    href: "/challenges/fix-infinite-loop",
    ctaLabel: "Lihat contoh soal",
  },
  {
    id: "backend-engineering",
    title: "Backend engineering",
    status: "partial",
    statusLabel: "Sebagian tersedia",
    summary:
      "Aturan bisnis backend nyata seperti kalkulasi keranjang integer, diskon bertingkat, validasi stok SKU, dan bentrok jadwal.",
    currentScope:
      "4 soal aturan bisnis murni aktif sekarang. Latihan REST API & tugas proyek terisolasi direncanakan pada tahap berikutnya.",
    href: "/challenges?topic=business-logic",
    ctaLabel: "Lihat soal bisnis",
  },
  {
    id: "code-tracing",
    title: "Code tracing",
    status: "partial",
    statusLabel: "Pratinjau · ekspansi direncanakan",
    summary:
      "Melacak nilai variabel, alur percabangan, dan bug pointer tanpa menjalankan editor secara langsung.",
    currentScope:
      "Tersedia sebagai Quick Challenge interaktif di beranda. Modul bank soal code tracing terdedikasi masuk tahap pengembangan berikutnya.",
    href: "/#quick-challenge",
    ctaLabel: "Coba Quick Challenge",
  },
  {
    id: "logical-reasoning",
    title: "Logical reasoning",
    status: "partial",
    statusLabel: "Pratinjau · ekspansi direncanakan",
    summary:
      "Penalaran kondisi majemuk, kasus batas numerik, dan analisis aturan bisnis sebelum menulis implementasi.",
    currentScope:
      "Soal pemanasan tersedia di Quick Challenge. Modul tes penalaran logika dan pseudocode terstruktur masuk tahap berikutnya.",
    href: "/#quick-challenge",
    ctaLabel: "Coba Quick Challenge",
  },
  {
    id: "sql-database",
    title: "SQL and database",
    status: "planned",
    statusLabel: "Tahap berikutnya",
    summary:
      "Query PostgreSQL (JOIN, GROUP BY, agregasi, subquery, window function) dengan verifikasi hasil tabel deterministik.",
    currentScope:
      "Belum dipublikasikan. Menunggu lingkungan sandbox PostgreSQL sekali-pakai yang terisolasi.",
  },
  {
    id: "technical-communication",
    title: "Technical communication",
    status: "planned",
    statusLabel: "Tahap berikutnya",
    summary:
      "Bank pertanyaan konsep inti (HTTP, REST, autentikasi, indeks SQL, ACID, concurrency, kompleksitas) dengan rubrik evaluasi.",
    currentScope:
      "Panduan struktur penjelasan sudah tersedia di halaman Panduan; modul latihan tanya-jawab interaktif masuk tahap berikutnya.",
    href: "/guides",
    ctaLabel: "Baca panduan",
  },
  {
    id: "project-defense",
    title: "Project defense",
    status: "planned",
    statusLabel: "Tahap berikutnya",
    summary:
      "Latihan mempertahankan keputusan arsitektur, skema data, dan trade-off teknis dari proyek portofoliomu sendiri.",
    currentScope:
      "Kerangka persiapan tersedia di halaman Panduan; sesi simulasi mock live coding & rubrik direncanakan pada tahap lanjutan.",
    href: "/guides",
    ctaLabel: "Baca kerangka",
  },
];

export interface AssessmentPackInfo {
  slug: string;
  name: string;
  status: "available" | "planned";
  duration: string;
  questions: string;
  language: string;
  difficulty: string;
  description: string;
}

export const ASSESSMENT_PACKS: AssessmentPackInfo[] = [
  {
    slug: "foundation-30",
    name: "Foundation Coding Assessment",
    status: "available",
    duration: "30 menit",
    questions: "4 soal",
    language: "JavaScript",
    difficulty: "Dasar – Mudah",
    description:
      "3 soal implementasi fungsi dasar/mudah dan 1 soal debugging. Timer server, hint nonaktif, dan kumpul otomatis saat waktu habis.",
  },
  {
    slug: "general-coding-70",
    name: "General Coding Assessment",
    status: "planned",
    duration: "70 menit",
    questions: "4 soal",
    language: "JavaScript",
    difficulty: "Mudah – Menengah",
    description:
      "Format simulasi internal dengan tingkat kesulitan meningkat (string, array, hash map, dan algoritma). Dipublikasikan setelah pool soal diperluas.",
  },
  {
    slug: "sql-45",
    name: "SQL Assessment",
    status: "planned",
    duration: "45 menit",
    questions: "5 soal",
    language: "PostgreSQL",
    difficulty: "Mudah – Menengah",
    description:
      "Latihan query relasional, agregasi, dan analisis data. Dipublikasikan setelah sandbox PostgreSQL terisolasi aktif dan terverifikasi.",
  },
  {
    slug: "junior-backend-90",
    name: "Junior Backend Assessment",
    status: "planned",
    duration: "90 menit",
    questions: "Campuran teknis",
    language: "JavaScript + SQL",
    difficulty: "Mudah – Menengah",
    description:
      "Kombinasi logika bisnis backend, debugging, dan query SQL dalam satu sesi. Menunggu kesiapan seluruh tipe soal pendukung.",
  },
  {
    slug: "mock-live-45",
    name: "Mock Live Coding",
    status: "planned",
    duration: "45 menit",
    questions: "1–2 soal + tanya jawab",
    language: "JavaScript",
    difficulty: "Mudah – Menengah",
    description:
      "Alur terstruktur dari klarifikasi kebutuhan, penjelasan pendekatan, implementasi, hingga pertanyaan lanjutan kompleksitas.",
  },
];

export interface GuideSection {
  id: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  points: { heading: string; detail: string }[];
  practiceLinks: { slug: string; title: string }[];
}

export const INTERVIEW_GUIDES: GuideSection[] = [
  {
    id: "kerangka-5-langkah",
    number: "01",
    category: "Metodologi",
    title: "Kerangka 5 langkah memecah soal coding tanpa panik",
    summary:
      "Kesalahan terbesar kandidat junior adalah langsung mengetik kode pada menit pertama sebelum memastikan kontrak input dan kasus pinggiran.",
    points: [
      {
        heading: "1. Ulangi kontrak input & output dengan kalimat sendiri",
        detail:
          "Pastikan tipe data masukan, rentang ukuran (misal n = 0 atau angka negatif), dan bentuk return value (array, objek, boolean, atau null).",
      },
      {
        heading: "2. Buat 2–3 contoh kecil termasuk kasus batas",
        detail:
          "Selalu uji di kertas/komentar: input kosong, satu elemen, nilai duplikat, dan angka negatif sebelum menulis loop.",
      },
      {
        heading: "3. Nyatakan pendekatan paling sederhana dulu (brute force)",
        detail:
          "Menyebutkan solusi O(n²) yang benar jauh lebih baik daripada diam. Dari situ identifikasi pekerjaan berulang yang bisa dipangkas dengan Map, Set, atau dua pointer.",
      },
      {
        heading: "4. Tulis kode bersih per bagian, lalu trace manual",
        detail:
          "Jalankan baris demi baris secara mental pada contoh batas (misal loop berhenti di <= atau <, apakah return mengembalikan -0 atau undefined).",
      },
      {
        heading: "5. Nyatakan kompleksitas waktu & ruang secara ringkas",
        detail:
          "Sebutkan biaya waktu (misal O(n) satu lintasan) dan ruang tambahan (misal O(n) untuk Map) tanpa menghafal istilah yang tidak dipahami.",
      },
    ],
    practiceLinks: [
      { slug: "two-sum", title: "Two Sum" },
      { slug: "valid-anagram", title: "Valid Anagram" },
      { slug: "discount-engine", title: "Discount Engine" },
    ],
  },
  {
    id: "checklist-edge-case",
    number: "02",
    category: "Ketelitian",
    title: "Checklist edge case wajib sebelum klik Submit",
    summary:
      "Mayoritas kegagalan pada hidden test case berasal dari 6 pola kesalahan berulang yang bisa dicek dalam 60 detik.",
    points: [
      {
        heading: "Input kosong & elemen tunggal",
        detail:
          "Apakah fungsi aman saat menerima [], \"\", atau n = 0 tanpa mengakses indeks 0 yang bernilai undefined?",
      },
      {
        heading: "Bilangan nol, negatif, dan batas tepat (<= vs <)",
        detail:
          "Periksa -3 % 2 === -1 di JavaScript, nilai batas tepat seperti subtotal === 300000, dan interval bersebelahan [9, 10) vs [10, 11).",
      },
      {
        heading: "Duplikat & urutan asli",
        detail:
          "Apakah nilai duplikat merusak hasil seperti pada secondLargest([5, 5, 3]) atau permintaan SKU sama berulang pada validateStock?",
      },
      {
        heading: "Sort numerik vs leksikografis di JavaScript",
        detail:
          "Array.prototype.sort() tanpa komparator mengurutkan [10, 2] menjadi [10, 2] karena dianggap string. Selalu tulis (a, b) => a - b jika mengurutkan angka.",
      },
    ],
    practiceLinks: [
      { slug: "second-largest-number", title: "Second Largest Number" },
      { slug: "stock-validation", title: "Stock Validation" },
      { slug: "booking-conflict", title: "Booking Conflict" },
    ],
  },
  {
    id: "pola-kompleksitas",
    number: "03",
    category: "Algoritma & Struktur Data",
    title: "Peta cepat pola wawancara junior engineer",
    summary:
      "Kenali sinyal soal sehingga kamu tahu struktur data atau pola mana yang paling masuk akal dicoba terlebih dahulu.",
    points: [
      {
        heading: "Butuh pencarian pasangan / frekuensi cepat -> Map atau Set",
        detail:
          "Mengubah pencarian O(n) di dalam loop menjadi O(1) rata-rata. Cocok untuk Two Sum, Valid Anagram, First Unique Character, dan agregasi SKU.",
      },
      {
        heading: "Substring atau subarray berurutan -> Sliding Window / Kadane",
        detail:
          "Pertahankan batas kiri dan kanan tanpa mengulang dari awal setiap indeks. Pastikan pointer kiri tidak pernah mundur.",
      },
      {
        heading: "Struktur bersarang atau urutan antrean -> Stack / Queue",
        detail:
          "Gunakan stack untuk validasi kurung (LIFO) dan array + pointer head untuk queue (FIFO) agar dequeue tetap O(1).",
      },
      {
        heading: "Data sudah terurut -> Binary Search atau Two Pointers",
        detail:
          "Gunakan left <= right untuk binary search O(log n) dan dua pointer untuk menggabungkan dua array terurut dalam O(n + m).",
      },
    ],
    practiceLinks: [
      { slug: "longest-unique-substring", title: "Longest Unique Substring" },
      { slug: "valid-parentheses", title: "Valid Parentheses" },
      { slug: "binary-search", title: "Binary Search" },
    ],
  },
  {
    id: "komunikasi-portofolio",
    number: "04",
    category: "Technical Discussion",
    title: "Cara menjelaskan solusi & proyek portofolio secara terstruktur",
    summary:
      "Interviewer junior backend menilai kejernihan berpikir saat kamu menjelaskan trade-off nyata—bukan seberapa banyak buzzword yang disebut.",
    points: [
      {
        heading: "Mulai dari konteks masalah dan batasan",
        detail:
          "Jelaskan apa masalah yang diselesaikan proyekmu, siapa penggunanya, dan batasan data atau aturan bisnis terpentingnya.",
      },
      {
        heading: "Jelaskan satu alur data dari ujung ke ujung",
        detail:
          "Tunjukkan perjalanan satu request penting: validasi input, aturan bisnis di service, transaksi database, hingga respons error yang aman.",
      },
      {
        heading: "Jujur tentang kelemahan dan rencana perbaikan",
        detail:
          "Menyebutkan satu bottleneck nyata (misalnya query yang belum terindeks atau batas race condition) beserta cara mengatasinya jauh lebih meyakinkan daripada mengklaim proyekmu sempurna.",
      },
    ],
    practiceLinks: [
      { slug: "shopping-cart-calculator", title: "Shopping Cart Calculator" },
      { slug: "fix-infinite-loop", title: "Fix Infinite Loop" },
    ],
  },
];

export interface FaqItem {
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Mulai Belajar",
    question: "Apakah LogicLab cocok untuk pemula dan fresh graduate?",
    answer:
      "Ya. Kurikulum dimulai dari 10 soal fondasi seperti Odd or Even, FizzBuzz, dan Sum of Digits sebelum masuk ke String, Array, Struktur Data, dan Logika Bisnis Backend. Saat membuat akun, kamu dapat memilih target latihan 15–60 menit per hari dan mengikuti diagnostik opsional tanpa dilabeli lemah jika dilewati.",
  },
  {
    category: "Mulai Belajar",
    question: "Apakah LogicLab gratis dan bagaimana cara mulai menggunakannya?",
    answer:
      "Ya, LogicLab gratis digunakan pada rilis saat ini tanpa langganan atau kartu kredit. Kamu dapat membaca seluruh daftar 40 soal dan contoh publiknya tanpa masuk, lalu membuat akun gratis saat ingin membuka editor kode, menyimpan draft, dan mengirimkan solusi untuk dinilai.",
  },
  {
    category: "Penilaian & Editor",
    question: "Bahasa pemrograman apa saja yang didukung saat ini?",
    answer:
      "Saat ini seluruh 40 soal terbit dan paket simulasi Foundation menggunakan JavaScript agar alur latihan dari logika dasar sampai aturan bisnis backend konsisten. Latihan SQL (PostgreSQL terisolasi) dan bahasa tambahan direncanakan pada tahap berikutnya setelah lingkungan eksekusinya terverifikasi.",
  },
  {
    category: "Penilaian & Editor",
    question: "Bagaimana kode jawaban dievaluasi?",
    answer:
      "Kode dijalankan di layanan eksekusi terisolasi (terpisah dari server aplikasi utama) dan dibandingkan secara deterministik terhadap test case terstruktur—bukan berdasarkan opini AI. Tombol Run code menguji contoh publik atau input kustom, sedangkan Submit menilai solusi terhadap seluruh kasus wajib termasuk kasus batas tersembunyi di server.",
  },
  {
    category: "Penilaian & Editor",
    question: "Apakah kasus uji tersembunyi atau solusi referensi bisa dilihat langsung?",
    answer:
      "Tidak. Input, expected output kasus tersembunyi, dan solusi referensi disimpan di server. Di mode latihan, kamu dapat membuka hint bertahap (3 level berurutan) dan editorial setelah lolos atau memilih membukanya secara sadar—tetapi penyelesaian berbantuan dicatat terpisah dari penyelesaian mandiri. Di mode assessment, hint dan editorial dinonaktifkan penuh.",
  },
  {
    category: "Kurikulum & Review",
    question: "Bagaimana cara kerja jadwal review otomatis (spaced repetition)?",
    answer:
      "Setiap hasil Submit otomatis memperbarui jadwal pengulangan. Soal yang belum lolos atau selesai dengan bantuan hint/editorial dijadwalkan ulang 1 hari kemudian. Soal yang lolos mandiri dijadwalkan ulang pada hari ke-3, lalu meningkat ke 7, 14, dan 30 hari setiap kali kamu berhasil mengulangnya secara mandiri saat jatuh tempo.",
  },
  {
    category: "Kurikulum & Review",
    question: "Apakah bab di kurikulum terkunci sampai bab sebelumnya selesai?",
    answer:
      "Tidak. Prasyarat topik bersifat rekomendasi untuk membantumu belajar secara berurutan tanpa bolong di fondasi, tetapi kamu bebas membuka bab atau soal mana pun sesuai kebutuhan persiapanmu.",
  },
  {
    category: "Simulasi Assessment",
    question: "Bagaimana cara kerja simulasi technical assessment di LogicLab?",
    answer:
      "Paket Foundation berisi 4 soal (3 soal logika dasar/mudah dan 1 soal debugging) dengan batas waktu 30 menit yang dikendalikan server. Timer tidak dapat dijeda dan tetap akurat meski halaman dimuat ulang. Hint dan editorial dinonaktifkan selama sesi, dan draft terakhir dikumpulkan otomatis ketika waktu habis.",
  },
  {
    category: "Simulasi Assessment",
    question: "Apa yang terjadi jika layanan eksekusi sedang offline saat latihan atau simulasi?",
    answer:
      "Gangguan layanan eksekusi dilaporkan secara jujur dan tidak pernah dicatat sebagai jawaban salah atau mengurangi progres. Draft kodemu tetap tersimpan, dan sesi simulasi baru ditahan sementara sampai layanan eksekusi kembali aktif.",
  },
  {
    category: "Privasi & Cakupan",
    question: "Apakah soal LogicLab adalah soal bocoran perusahaan atau menjamin lolos interview?",
    answer:
      "Tidak. Seluruh soal ditulis ulang secara original mengikuti pola teknis umum rekrutmen software engineer dan backend developer. LogicLab juga tidak memunculkan skor kesiapan interview fiktif maupun menjanjikan kelulusan di perusahaan tertentu; progres diukur dari bukti nyata penyelesaian mandiri dan review.",
  },
];
