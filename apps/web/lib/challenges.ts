export type ChallengeDifficulty = "beginner" | "easy" | "medium" | "hard";
export type ChallengeKind = "algorithm" | "business" | "debugging";

export interface PublicTopic {
  slug: string;
  name: string;
  description: string;
  displayOrder: number;
  prerequisites: string[];
  stageNumber: string;
}

export interface PublicChallengeExample {
  input: string;
  output: string;
  explanation?: string;
}

/**
 * Strictly public challenge metadata synchronized with the 40 published P0 challenges
 * in apps/api/database/seeders/. Hidden test cases, reference solutions, known-wrong
 * implementations, and restricted editorials are intentionally excluded.
 */
export interface PublicChallenge {
  number: number;
  slug: string;
  title: string;
  topicSlug: string;
  difficulty: ChallengeDifficulty;
  kind: ChallengeKind;
  estimatedMinutes: number;
  functionSignature: string;
  statement: string;
  constraints: string;
  examples: PublicChallengeExample[];
  starterCode: string;
  publicCaseCount: number;
  hiddenCaseCount: number;
}

export const PUBLIC_TOPICS: PublicTopic[] = [
  {
    slug: "fundamentals",
    name: "Dasar Logika & Fungsi",
    description:
      "Percabangan, perulangan, aritmetika integer, dan kontrak fungsi murni.",
    displayOrder: 1,
    prerequisites: [],
    stageNumber: "01",
  },
  {
    slug: "strings",
    name: "String & Frekuensi Karakter",
    description:
      "Normalisasi teks ASCII, pencocokan pola, sliding window, dan penghitungan frekuensi.",
    displayOrder: 2,
    prerequisites: ["fundamentals"],
    stageNumber: "02",
  },
  {
    slug: "arrays-hashing",
    name: "Array & Hash Map",
    description:
      "Pencarian pasangan nilai, dua pointer, Kadane, prefix/suffix, dan kompleksitas O(n).",
    displayOrder: 3,
    prerequisites: ["fundamentals"],
    stageNumber: "02",
  },
  {
    slug: "stacks-queues",
    name: "Stack & Queue",
    description:
      "Struktur LIFO dan FIFO, validasi struktur bersarang, serta simulasi antrean.",
    displayOrder: 4,
    prerequisites: ["arrays-hashing"],
    stageNumber: "03",
  },
  {
    slug: "searching-sorting",
    name: "Pencarian & Pengurutan",
    description:
      "Binary search O(log n) dan implementasi algoritma sorting tanpa fungsi bawaan.",
    displayOrder: 5,
    prerequisites: ["arrays-hashing"],
    stageNumber: "03",
  },
  {
    slug: "business-logic",
    name: "Logika Bisnis Backend",
    description:
      "Kalkulasi keranjang, aturan diskon, validasi stok SKU, dan konflik jadwal interval.",
    displayOrder: 6,
    prerequisites: ["fundamentals", "arrays-hashing"],
    stageNumber: "04",
  },
  {
    slug: "debugging",
    name: "Debugging & Perbaikan Kode",
    description:
      "Membaca kode eksisting, menemukan cacat logika, dan memperbaikinya tanpa merusak kontrak.",
    displayOrder: 7,
    prerequisites: ["fundamentals"],
    stageNumber: "04",
  },
];

export const PUBLIC_CHALLENGES: PublicChallenge[] = [
  {
    number: 1,
    slug: "odd-or-even",
    title: "Odd or Even",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "oddOrEven(n)",
    statement:
      'Tulis fungsi oddOrEven(n) yang menerima sebuah bilangan bulat bertanda (positif, nol, atau negatif) dan mengembalikan "even" jika n genap, atau "odd" jika n ganjil.',
    constraints: "-10^9 <= n <= 10^9, n bilangan bulat. Nol (0) termasuk genap.",
    examples: [
      { input: "n = 4", output: '"even"', explanation: "4 habis dibagi 2." },
      {
        input: "n = -3",
        output: '"odd"',
        explanation: "-3 tidak habis dibagi 2.",
      },
    ],
    starterCode: `function oddOrEven(n) {\n  // Tulis solusi kamu di sini\n  return 'even';\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 2,
    slug: "fizzbuzz",
    title: "FizzBuzz",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "fizzBuzz(n)",
    statement:
      'Tulis fungsi fizzBuzz(n) yang mengembalikan array berisi n string untuk setiap angka i dari 1 sampai n. Aturan: "FizzBuzz" jika i habis dibagi 3 dan 5, "Fizz" jika hanya habis dibagi 3, "Buzz" jika hanya habis dibagi 5, atau string desimal dari i untuk selainnya.',
    constraints: "0 <= n <= 1000, n bilangan bulat. Jika n = 0, kembalikan [].",
    examples: [
      {
        input: "n = 5",
        output: '["1","2","Fizz","4","Buzz"]',
        explanation: "3 menjadi Fizz dan 5 menjadi Buzz.",
      },
      {
        input: "n = 0",
        output: "[]",
        explanation: "Rentang 1..0 kosong.",
      },
    ],
    starterCode: `function fizzBuzz(n) {\n  // Tulis solusi kamu di sini\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 4,
  },
  {
    number: 3,
    slug: "fibonacci-sequence",
    title: "Fibonacci Sequence",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "fibonacci(n)",
    statement:
      "Tulis fungsi fibonacci(n) yang mengembalikan array berisi n suku pertama deret Fibonacci, dimulai dari 0, 1, 1, 2, 3, 5, ...",
    constraints:
      "0 <= n <= 50. Untuk n = 0 kembalikan [], n = 1 kembalikan [0].",
    examples: [
      { input: "n = 6", output: "[0, 1, 1, 2, 3, 5]" },
      { input: "n = 1", output: "[0]" },
    ],
    starterCode: `function fibonacci(n) {\n  // Kembalikan n suku pertama Fibonacci\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 4,
    slug: "prime-number",
    title: "Prime Number",
    topicSlug: "fundamentals",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "isPrime(n)",
    statement:
      "Tulis fungsi isPrime(n) yang mengembalikan true jika bilangan bulat n adalah bilangan prima, dan false jika bukan.",
    constraints: "-10^6 <= n <= 10^9. Bilangan kurang dari 2 bukan prima.",
    examples: [
      { input: "n = 7", output: "true" },
      { input: "n = 1", output: "false" },
    ],
    starterCode: `function isPrime(n) {\n  return false;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 4,
  },
  {
    number: 5,
    slug: "factorial",
    title: "Factorial",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "factorial(n)",
    statement:
      "Tulis fungsi factorial(n) yang mengembalikan nilai faktorial n! untuk bilangan bulat non-negatif n. Berdasarkan definisi, 0! = 1.",
    constraints:
      "0 <= n <= 18 (hasil selalu berada dalam batas safe integer JavaScript).",
    examples: [
      { input: "n = 5", output: "120" },
      { input: "n = 0", output: "1" },
    ],
    starterCode: `function factorial(n) {\n  return 1;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 6,
    slug: "reverse-number",
    title: "Reverse Number",
    topicSlug: "fundamentals",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "reverseNumber(n)",
    statement:
      "Tulis fungsi reverseNumber(n) yang membalik urutan digit bilangan bulat n. Pertahankan tanda negatif jika ada, dan hilangkan angka nol di depan hasil.",
    constraints: "-10^9 <= n <= 10^9, n bilangan bulat.",
    examples: [
      { input: "n = 1230", output: "321" },
      { input: "n = -450", output: "-54" },
    ],
    starterCode: `function reverseNumber(n) {\n  return 0;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 7,
    slug: "sum-of-digits",
    title: "Sum of Digits",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "sumOfDigits(n)",
    statement:
      "Tulis fungsi sumOfDigits(n) yang menjumlahkan seluruh digit dari nilai absolut bilangan bulat n.",
    constraints: "-10^9 <= n <= 10^9, n bilangan bulat.",
    examples: [
      { input: "n = 1234", output: "10" },
      { input: "n = -905", output: "14" },
    ],
    starterCode: `function sumOfDigits(n) {\n  return 0;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 8,
    slug: "leap-year",
    title: "Leap Year",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "isLeapYear(year)",
    statement:
      "Tulis fungsi isLeapYear(year) yang mengembalikan true jika year adalah tahun kabisat kalender Gregorian, dan false jika bukan. Aturan: habis dibagi 400, atau habis dibagi 4 tetapi tidak habis dibagi 100.",
    constraints: "1 <= year <= 9999, bilangan bulat.",
    examples: [
      { input: "year = 2024", output: "true" },
      { input: "year = 1900", output: "false" },
    ],
    starterCode: `function isLeapYear(year) {\n  return false;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 9,
    slug: "number-pattern",
    title: "Number Pattern",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "numberPattern(rows)",
    statement:
      "Tulis fungsi numberPattern(rows) yang mengembalikan array string pola angka segitiga. Baris ke-r (1-indexed) berisi angka 1 sampai r dipisahkan oleh satu spasi tanpa spasi di akhir baris.",
    constraints: "0 <= rows <= 50. Jika rows = 0 kembalikan [].",
    examples: [
      { input: "rows = 3", output: '["1", "1 2", "1 2 3"]' },
      { input: "rows = 0", output: "[]" },
    ],
    starterCode: `function numberPattern(rows) {\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 10,
    slug: "star-pyramid",
    title: "Star Pyramid",
    topicSlug: "fundamentals",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "starPyramid(height)",
    statement:
      "Tulis fungsi starPyramid(height) yang mengembalikan array string piramida bintang rata tengah setinggi height baris. Baris ke-r (1-indexed) memiliki height - r spasi di kiri diikuti 2 * r - 1 karakter *, tanpa spasi di sisi kanan.",
    constraints: "0 <= height <= 50. Jika height = 0 kembalikan [].",
    examples: [
      { input: "height = 3", output: '["  *", " ***", "*****"]' },
      { input: "height = 1", output: '["*"]' },
    ],
    starterCode: `function starPyramid(height) {\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 11,
    slug: "reverse-string",
    title: "Reverse String",
    topicSlug: "strings",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "reverseString(text)",
    statement:
      "Tulis fungsi reverseString(text) yang membalik urutan karakter dari string ASCII text.",
    constraints:
      '0 <= text.length <= 50000. String kosong mengembalikan "".',
    examples: [
      { input: 'text = "logic"', output: '"cigol"' },
      { input: 'text = ""', output: '""' },
    ],
    starterCode: `function reverseString(text) {\n  return '';\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 12,
    slug: "palindrome-checker",
    title: "Palindrome Checker",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "isPalindrome(text)",
    statement:
      "Tulis fungsi isPalindrome(text) yang mengembalikan true jika text adalah palindrom setelah hanya mempertahankan huruf dan angka ASCII (a-z, 0-9) serta mengabaikan perbedaan huruf besar/kecil.",
    constraints:
      "0 <= text.length <= 50000. String kosong atau tanpa alfanumerik dianggap palindrom (true).",
    examples: [
      { input: 'text = "Kasur ini rusak!"', output: "true" },
      { input: 'text = "hello"', output: "false" },
    ],
    starterCode: `function isPalindrome(text) {\n  return false;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 13,
    slug: "count-vowels",
    title: "Count Vowels",
    topicSlug: "strings",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "countVowels(text)",
    statement:
      "Tulis fungsi countVowels(text) yang menghitung jumlah huruf vokal ASCII (a, e, i, o, u) pada text tanpa membedakan huruf besar dan kecil.",
    constraints: "0 <= text.length <= 50000.",
    examples: [
      { input: 'text = "LogicLab"', output: "3" },
      { input: 'text = "rhythm"', output: "0" },
    ],
    starterCode: `function countVowels(text) {\n  return 0;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 14,
    slug: "valid-anagram",
    title: "Valid Anagram",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "isAnagram(s, t)",
    statement:
      "Diberikan dua string ASCII huruf kecil s dan t, kembalikan true jika t adalah anagram dari s, dan false jika bukan.",
    constraints:
      "0 <= s.length, t.length <= 50000. Hanya huruf kecil ASCII (a-z).",
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true" },
      { input: 's = "rat", t = "car"', output: "false" },
    ],
    starterCode: `function isAnagram(s, t) {\n  return false;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 15,
    slug: "first-unique-character",
    title: "First Unique Character",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "firstUniqueChar(s)",
    statement:
      "Tulis fungsi firstUniqueChar(s) yang mengembalikan indeks karakter pertama yang muncul tepat satu kali di s, atau -1 jika semua karakter berulang.",
    constraints: "0 <= s.length <= 50000. Peka huruf besar/kecil.",
    examples: [
      { input: 's = "logiclab"', output: "1" },
      { input: 's = "aabb"', output: "-1" },
    ],
    starterCode: `function firstUniqueChar(s) {\n  return -1;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 16,
    slug: "character-frequency",
    title: "Character Frequency",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "charFrequency(text)",
    statement:
      "Tulis fungsi charFrequency(text) yang mengembalikan objek berisi jumlah kemunculan setiap karakter pada string text.",
    constraints:
      "0 <= text.length <= 50000. String kosong mengembalikan objek kosong {}.",
    examples: [
      { input: 'text = "aba"', output: '{ "a": 2, "b": 1 }' },
      { input: 'text = ""', output: "{}" },
    ],
    starterCode: `function charFrequency(text) {\n  return {};\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 1,
  },
  {
    number: 17,
    slug: "longest-common-prefix",
    title: "Longest Common Prefix",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "longestCommonPrefix(words)",
    statement:
      'Tulis fungsi longestCommonPrefix(words) yang mengembalikan awalan bersama terpanjang dari seluruh string di dalam array words. Jika array kosong atau tidak ada awalan bersama, kembalikan "".',
    constraints: "0 <= words.length <= 1000, 0 <= words[i].length <= 200.",
    examples: [
      { input: 'words = ["flower","flow","flight"]', output: '"fl"' },
      { input: 'words = ["dog","car"]', output: '""' },
    ],
    starterCode: `function longestCommonPrefix(words) {\n  return '';\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 18,
    slug: "string-compression",
    title: "String Compression",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "compressString(text)",
    statement:
      'Tulis fungsi compressString(text) yang melakukan run-length encoding pada karakter berurutan: setiap run karakter c yang berulang k kali ditulis sebagai c diikuti angka k (misal "aaabbc" menjadi "a3b2c1"). String kosong mengembalikan "".',
    constraints: "0 <= text.length <= 50000.",
    examples: [
      { input: 'text = "aaabbc"', output: '"a3b2c1"' },
      { input: 'text = "a"', output: '"a1"' },
    ],
    starterCode: `function compressString(text) {\n  return '';\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 19,
    slug: "reverse-words",
    title: "Reverse Words",
    topicSlug: "strings",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "reverseWords(sentence)",
    statement:
      "Tulis fungsi reverseWords(sentence) yang membalik urutan kata dalam kalimat sentence. Hapus spasi di awal/akhir dan normalkan beberapa spasi berurutan di antara kata menjadi satu spasi tunggal.",
    constraints: "0 <= sentence.length <= 50000.",
    examples: [
      {
        input: 'sentence = "  think first   code better "',
        output: '"better code first think"',
      },
      { input: 'sentence = "   "', output: '""' },
    ],
    starterCode: `function reverseWords(sentence) {\n  return '';\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 20,
    slug: "longest-unique-substring",
    title: "Longest Unique Substring",
    topicSlug: "strings",
    difficulty: "medium",
    kind: "algorithm",
    estimatedMinutes: 18,
    functionSignature: "longestUniqueSubstring(s)",
    statement:
      "Tulis fungsi longestUniqueSubstring(s) yang mengembalikan panjang substring terpanjang dari s tanpa karakter yang berulang.",
    constraints: "0 <= s.length <= 50000.",
    examples: [
      { input: 's = "abcabcbb"', output: "3" },
      { input: 's = "bbbbb"', output: "1" },
    ],
    starterCode: `function longestUniqueSubstring(s) {\n  return 0;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 21,
    slug: "maximum-and-minimum",
    title: "Maximum and Minimum",
    topicSlug: "arrays-hashing",
    difficulty: "beginner",
    kind: "algorithm",
    estimatedMinutes: 8,
    functionSignature: "minMax(nums)",
    statement:
      "Diberikan array bilangan bulat tak-kosong nums, kembalikan objek { min, max } yang berisi nilai terkecil dan terbesar dalam satu lintasan.",
    constraints: "1 <= nums.length <= 100000, -10^9 <= nums[i] <= 10^9.",
    examples: [
      { input: "nums = [3, -2, 7, 1]", output: "{ min: -2, max: 7 }" },
      { input: "nums = [-5]", output: "{ min: -5, max: -5 }" },
    ],
    starterCode: `function minMax(nums) {\n  return { min: nums[0], max: nums[0] };\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 22,
    slug: "second-largest-number",
    title: "Second Largest Number",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "secondLargest(nums)",
    statement:
      "Tulis fungsi secondLargest(nums) yang mengembalikan nilai terbesar kedua yang berbeda (distinct) dari array nums, atau null jika tidak ada.",
    constraints: "0 <= nums.length <= 100000, -10^9 <= nums[i] <= 10^9.",
    examples: [
      { input: "nums = [5, 1, 5, 3]", output: "3" },
      { input: "nums = [4, 4]", output: "null" },
    ],
    starterCode: `function secondLargest(nums) {\n  return null;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 23,
    slug: "remove-duplicates",
    title: "Remove Duplicates",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "removeDuplicates(nums)",
    statement:
      "Tulis fungsi removeDuplicates(nums) yang mengembalikan array baru berisi elemen unik dari nums dengan mempertahankan urutan kemunculan pertama.",
    constraints: "0 <= nums.length <= 100000.",
    examples: [
      { input: "nums = [3, 1, 3, 2, 1]", output: "[3, 1, 2]" },
      { input: "nums = []", output: "[]" },
    ],
    starterCode: `function removeDuplicates(nums) {\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 1,
  },
  {
    number: 24,
    slug: "missing-number",
    title: "Missing Number",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "missingNumber(nums)",
    statement:
      "Diberikan array nums berisi n bilangan bulat unik dari rentang 0..n, kembalikan satu bilangan yang hilang dari rentang tersebut.",
    constraints: "1 <= nums.length <= 100000.",
    examples: [
      { input: "nums = [3, 0, 1]", output: "2" },
      { input: "nums = [0, 1]", output: "2" },
    ],
    starterCode: `function missingNumber(nums) {\n  return 0;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 25,
    slug: "two-sum",
    title: "Two Sum",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 15,
    functionSignature: "twoSum(nums, target)",
    statement:
      "Diberikan array bilangan bulat nums dan integer target, kembalikan dua indeks berbeda [i, j] dalam urutan menaik (i < j) sehingga nums[i] + nums[j] === target.",
    constraints:
      "2 <= nums.length <= 100000; tepat satu pasangan valid; kembalikan indeks.",
    examples: [
      { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]" },
      { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]" },
    ],
    starterCode: `function twoSum(nums, target) {\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 26,
    slug: "move-zeroes",
    title: "Move Zeroes",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 10,
    functionSignature: "moveZeroes(nums)",
    statement:
      "Tulis fungsi moveZeroes(nums) yang memindahkan seluruh angka 0 ke bagian akhir array sambil menjaga urutan relatif elemen bukan nol, lalu mengembalikan array hasilnya.",
    constraints: "0 <= nums.length <= 100000.",
    examples: [
      { input: "nums = [0, 1, 0, 3, 12]", output: "[1, 3, 12, 0, 0]" },
      { input: "nums = [0]", output: "[0]" },
    ],
    starterCode: `function moveZeroes(nums) {\n  return nums;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 27,
    slug: "merge-sorted-arrays",
    title: "Merge Sorted Arrays",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "mergeSorted(a, b)",
    statement:
      "Diberikan dua array bilangan bulat a dan b yang masing-masing sudah terurut menaik, gabungkan keduanya menjadi satu array terurut menaik dengan mempertahankan seluruh elemen duplikat.",
    constraints: "0 <= a.length, b.length <= 50000.",
    examples: [
      { input: "a = [1, 3, 5], b = [2, 3, 6]", output: "[1, 2, 3, 3, 5, 6]" },
      { input: "a = [], b = [1, 2]", output: "[1, 2]" },
    ],
    starterCode: `function mergeSorted(a, b) {\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 28,
    slug: "rotate-array",
    title: "Rotate Array",
    topicSlug: "arrays-hashing",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "rotateArray(nums, k)",
    statement:
      "Tulis fungsi rotateArray(nums, k) yang menggeser elemen array nums ke kanan sebanyak k langkah non-negatif, lalu mengembalikan array hasilnya.",
    constraints: "0 <= nums.length <= 100000, 0 <= k <= 10^9.",
    examples: [
      { input: "nums = [1, 2, 3, 4, 5], k = 2", output: "[4, 5, 1, 2, 3]" },
      { input: "nums = [], k = 3", output: "[]" },
    ],
    starterCode: `function rotateArray(nums, k) {\n  return nums;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 29,
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    topicSlug: "arrays-hashing",
    difficulty: "medium",
    kind: "algorithm",
    estimatedMinutes: 15,
    functionSignature: "maxSubarray(nums)",
    statement:
      "Diberikan array bilangan bulat tak-kosong nums, temukan subarray berurutan (minimal 1 elemen) dengan jumlah terbesar dan kembalikan nilai jumlah tersebut.",
    constraints: "1 <= nums.length <= 100000, -10^5 <= nums[i] <= 10^5.",
    examples: [
      { input: "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", output: "6" },
      { input: "nums = [-3, -1, -2]", output: "-1" },
    ],
    starterCode: `function maxSubarray(nums) {\n  return nums[0];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 30,
    slug: "product-except-self",
    title: "Product Except Self",
    topicSlug: "arrays-hashing",
    difficulty: "medium",
    kind: "algorithm",
    estimatedMinutes: 18,
    functionSignature: "productExceptSelf(nums)",
    statement:
      "Diberikan array integer nums, kembalikan array answer di mana answer[i] adalah hasil perkalian seluruh elemen nums kecuali nums[i], tanpa menggunakan operator pembagian.",
    constraints:
      "2 <= nums.length <= 50000. Perhatikan kasus yang memuat satu atau lebih angka nol.",
    examples: [
      { input: "nums = [1, 2, 3, 4]", output: "[24, 12, 8, 6]" },
      { input: "nums = [-1, 1, 0, -3, 3]", output: "[0, 0, 9, 0, 0]" },
    ],
    starterCode: `function productExceptSelf(nums) {\n  return [];\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 31,
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    topicSlug: "stacks-queues",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "isValidParentheses(s)",
    statement:
      "Tulis fungsi isValidParentheses(s) yang memvalidasi string berisi tanda kurung (), [], dan {}. Kurung buka harus ditutup oleh jenis yang sama dalam urutan yang benar. String kosong dianggap valid (true).",
    constraints: "0 <= s.length <= 50000.",
    examples: [
      { input: 's = "({[]})"', output: "true" },
      { input: 's = "([)]"', output: "false" },
    ],
    starterCode: `function isValidParentheses(s) {\n  return false;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 3,
  },
  {
    number: 32,
    slug: "implement-queue",
    title: "Implement Queue",
    topicSlug: "stacks-queues",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 15,
    functionSignature: "runQueue(commands)",
    statement:
      'Simulasikan struktur data Queue (FIFO) dari daftar perintah commands: ["enqueue", value] memasukkan value ke belakang antrean; ["dequeue"] mengeluarkan elemen terdepan ke output (atau null jika kosong); ["peek"] membaca elemen terdepan tanpa menghapus (atau null jika kosong). Kembalikan array hasil dari perintah dequeue dan peek.',
    constraints: "0 <= commands.length <= 50000.",
    examples: [
      {
        input:
          'commands = [["enqueue",1],["enqueue",2],["peek"],["dequeue"],["dequeue"],["dequeue"]]',
        output: "[1, 1, 2, null]",
      },
    ],
    starterCode: `function runQueue(commands) {\n  return [];\n}`,
    publicCaseCount: 1,
    hiddenCaseCount: 2,
  },
  {
    number: 33,
    slug: "binary-search",
    title: "Binary Search",
    topicSlug: "searching-sorting",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "binarySearch(nums, target)",
    statement:
      "Diberikan array bilangan bulat unik nums yang sudah terurut menaik dan integer target, kembalikan indeks target jika ditemukan, atau -1 jika tidak ada.",
    constraints: "0 <= nums.length <= 100000.",
    examples: [
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 9", output: "4" },
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 2", output: "-1" },
    ],
    starterCode: `function binarySearch(nums, target) {\n  return -1;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 34,
    slug: "bubble-sort",
    title: "Bubble Sort",
    topicSlug: "searching-sorting",
    difficulty: "easy",
    kind: "algorithm",
    estimatedMinutes: 12,
    functionSignature: "bubbleSort(nums)",
    statement:
      "Implementasikan algoritma Bubble Sort pada fungsi bubbleSort(nums) untuk mengurutkan array bilangan bulat secara menaik tanpa menggunakan Array.prototype.sort(). Kembalikan array hasil terurut.",
    constraints: "0 <= nums.length <= 2000.",
    examples: [
      { input: "nums = [5, 1, 4, 2, 8]", output: "[1, 2, 4, 5, 8]" },
      { input: "nums = [3, -1, 0]", output: "[-1, 0, 3]" },
    ],
    starterCode: `function bubbleSort(nums) {\n  const arr = [...nums];\n  // Implementasikan bubble sort tanpa .sort()\n  return arr;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 35,
    slug: "merge-sort",
    title: "Merge Sort",
    topicSlug: "searching-sorting",
    difficulty: "medium",
    kind: "algorithm",
    estimatedMinutes: 18,
    functionSignature: "mergeSort(nums)",
    statement:
      "Implementasikan algoritma Merge Sort (divide and conquer) pada fungsi mergeSort(nums) untuk mengurutkan array bilangan bulat secara menaik tanpa menggunakan Array.prototype.sort().",
    constraints: "0 <= nums.length <= 50000.",
    examples: [
      {
        input: "nums = [38, 27, 43, 3, 9, 82, 10]",
        output: "[3, 9, 10, 27, 38, 43, 82]",
      },
      { input: "nums = [1]", output: "[1]" },
    ],
    starterCode: `function mergeSort(nums) {\n  // Implementasikan divide & conquer merge sort\n  return nums;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 36,
    slug: "shopping-cart-calculator",
    title: "Shopping Cart Calculator",
    topicSlug: "business-logic",
    difficulty: "easy",
    kind: "business",
    estimatedMinutes: 12,
    functionSignature: "calculateCart(items)",
    statement:
      "Diberikan array items berisi objek { price, qty } (bilangan bulat non-negatif dalam rupiah), kembalikan objek { totalItems, subtotal } di mana totalItems adalah total seluruh kuantitas dan subtotal adalah jumlah price * qty untuk semua item. Item dengan qty <= 0 diabaikan.",
    constraints: "0 <= items.length <= 10000; price dan qty integer >= 0.",
    examples: [
      {
        input: "items = [{ price: 25000, qty: 2 }, { price: 10000, qty: 3 }]",
        output: "{ totalItems: 5, subtotal: 80000 }",
      },
      { input: "items = []", output: "{ totalItems: 0, subtotal: 0 }" },
    ],
    starterCode: `function calculateCart(items) {\n  return { totalItems: 0, subtotal: 0 };\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 1,
  },
  {
    number: 37,
    slug: "discount-engine",
    title: "Discount Engine",
    topicSlug: "business-logic",
    difficulty: "easy",
    kind: "business",
    estimatedMinutes: 15,
    functionSignature: "calculateTotal(subtotal, shippingFee)",
    statement:
      "Implementasikan fungsi calculateTotal(subtotal, shippingFee) yang mengembalikan { discount, shipping, total } dalam bilangan bulat rupiah. Aturan: (1) Diskon tidak kumulatif: subtotal >= 500000 mendapat 20%, subtotal >= 100000 mendapat 10%, dibulatkan ke bawah; (2) Gratis ongkir (shipping = 0) jika subtotal sebelum diskon >= 300000; (3) total = subtotal - discount + shipping.",
    constraints: "0 <= subtotal <= 10^9, 0 <= shippingFee <= 10^6, integer.",
    examples: [
      {
        input: "subtotal = 150000, shippingFee = 20000",
        output: "{ discount: 15000, shipping: 20000, total: 155000 }",
      },
      {
        input: "subtotal = 500000, shippingFee = 20000",
        output: "{ discount: 100000, shipping: 0, total: 400000 }",
      },
    ],
    starterCode: `function calculateTotal(subtotal, shippingFee) {\n  return { discount: 0, shipping: shippingFee, total: subtotal + shippingFee };\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 6,
  },
  {
    number: 38,
    slug: "stock-validation",
    title: "Stock Validation",
    topicSlug: "business-logic",
    difficulty: "easy",
    kind: "business",
    estimatedMinutes: 15,
    functionSignature: "validateStock(inventory, requests)",
    statement:
      "Diberikan objek inventory ({ [sku]: availableQty }) dan array requests berisi { sku, qty }. SKU yang sama bisa muncul beberapa kali dalam requests sehingga total permintaannya harus dijumlahkan terlebih dahulu. Kembalikan { ok: true, missing: [] } jika semua terpenuhi, atau { ok: false, missing } dengan daftar SKU kurang/tidak tersedia secara alfabetis.",
    constraints: "0 <= requests.length <= 10000; qty >= 1.",
    examples: [
      {
        input:
          'inventory = { A: 5, B: 2 }, requests = [{ sku: "A", qty: 3 }, { sku: "A", qty: 3 }]',
        output: '{ ok: false, missing: ["A"] }',
      },
    ],
    starterCode: `function validateStock(inventory, requests) {\n  return { ok: true, missing: [] };\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 1,
  },
  {
    number: 39,
    slug: "booking-conflict",
    title: "Booking Conflict",
    topicSlug: "business-logic",
    difficulty: "medium",
    kind: "business",
    estimatedMinutes: 15,
    functionSignature: "hasBookingConflict(bookings)",
    statement:
      "Diberikan array jadwal ruang rapat bookings berisi pasangan [start, end] dengan interval half-open [start, end) (start < end). Jadwal yang hanya bersentuhan di ujung (misal [9, 10] dan [10, 11]) tidak bentrok. Kembalikan true jika ada minimal dua jadwal yang saling tumpang tindih.",
    constraints: "0 <= bookings.length <= 50000; integer start < end.",
    examples: [
      {
        input: "bookings = [[10, 12], [9, 10], [12, 14]]",
        output: "false",
      },
      { input: "bookings = [[9, 11], [10, 12]]", output: "true" },
    ],
    starterCode: `function hasBookingConflict(bookings) {\n  return false;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
  {
    number: 40,
    slug: "fix-infinite-loop",
    title: "Fix Infinite Loop",
    topicSlug: "debugging",
    difficulty: "beginner",
    kind: "debugging",
    estimatedMinutes: 10,
    functionSignature: "countdown(start)",
    statement:
      "Fungsi countdown(start) seharusnya mengembalikan array hitungan mundur dari start sampai 0 (inklusif). Jika start < 0, kembalikan []. Kode awal di editor memiliki bug yang menyebabkan infinite loop. Perbaiki logikanya agar berhenti dengan benar.",
    constraints: "-100 <= start <= 1000, bilangan bulat.",
    examples: [
      { input: "start = 3", output: "[3, 2, 1, 0]" },
      { input: "start = -2", output: "[]" },
    ],
    starterCode: `function countdown(start) {\n  if (start < 0) return [];\n  const result = [];\n  let current = start;\n  while (current >= 0) {\n    result.push(current);\n    // Bug: nilai current tidak bergerak menuju 0\n    current = current + 1;\n  }\n  return result;\n}`,
    publicCaseCount: 2,
    hiddenCaseCount: 2,
  },
];

export function formatChallengeNumber(num: number): string {
  return String(num).padStart(2, "0");
}

export function formatDifficulty(difficulty: ChallengeDifficulty): string {
  switch (difficulty) {
    case "beginner":
      return "Dasar";
    case "easy":
      return "Mudah";
    case "medium":
      return "Menengah";
    case "hard":
      return "Sulit";
  }
}

export function formatKind(kind: ChallengeKind): string {
  switch (kind) {
    case "algorithm":
      return "Algoritma";
    case "business":
      return "Logika Bisnis";
    case "debugging":
      return "Debugging";
  }
}

export function getTopicBySlug(slug: string): PublicTopic | undefined {
  return PUBLIC_TOPICS.find((topic) => topic.slug === slug);
}

export function getChallengeBySlug(slug: string): PublicChallenge | undefined {
  return PUBLIC_CHALLENGES.find((challenge) => challenge.slug === slug);
}

export function getChallengesByTopic(topicSlug: string): PublicChallenge[] {
  return PUBLIC_CHALLENGES.filter(
    (challenge) => challenge.topicSlug === topicSlug,
  );
}

export function getAdjacentChallenges(slug: string): {
  previous: PublicChallenge | null;
  next: PublicChallenge | null;
} {
  const index = PUBLIC_CHALLENGES.findIndex((c) => c.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? PUBLIC_CHALLENGES[index - 1] : null,
    next:
      index < PUBLIC_CHALLENGES.length - 1
        ? PUBLIC_CHALLENGES[index + 1]
        : null,
  };
}
