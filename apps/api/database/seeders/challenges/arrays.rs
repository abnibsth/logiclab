use serde_json::json;

use super::{CaseSpec, ChallengeSpec, make_editorial, make_hints};

pub fn challenges() -> Vec<ChallengeSpec> {
    vec![
        ChallengeSpec {
            slug: "maximum-and-minimum",
            title: "Maximum and Minimum",
            topic_slug: "arrays-hashing",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "minMax(nums)",
            statement: "Diberikan array bilangan bulat tak-kosong `nums`, kembalikan objek `{ min, max }` yang berisi nilai terkecil dan terbesar dalam satu lintasan.",
            constraints: "1 <= nums.length <= 100000, -10^9 <= nums[i] <= 10^9.",
            examples: json!([
                { "input": "nums = [3, -2, 7, 1]", "output": "{ min: -2, max: 7 }" },
                { "input": "nums = [-5]", "output": "{ min: -5, max: -5 }" }
            ]),
            starter_code: "function minMax(nums) {\n    return { min: nums[0], max: nums[0] };\n}\n",
            hint_levels: make_hints(
                "Inisialisasi `min` dan `max` dengan `nums[0]`, bukan angka 0.",
                "Perbarui keduanya dalam satu loop dari indeks 1 hingga akhir.",
                "let min = nums[0], max = nums[0]; for (let i = 1; i < nums.length; i++) { if (nums[i] < min) min = nums[i]; if (nums[i] > max) max = nums[i]; } return { min, max };"
            ),
            editorial: make_editorial(
                "Memulai dari elemen pertama bekerja aman untuk array berisi seluruh angka negatif maupun satu elemen.",
                "Waktu O(n), ruang O(1).",
                "Menginisialisasi `max = 0` gagal saat seluruh elemen negatif.",
                "function minMax(nums) {\n    let min = nums[0], max = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        if (nums[i] < min) min = nums[i];\n        if (nums[i] > max) max = nums[i];\n    }\n    return { min, max };\n}"
            ),
            reference_code: "function minMax(nums) {\n    let min = nums[0], max = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        if (nums[i] < min) min = nums[i];\n        if (nums[i] > max) max = nums[i];\n    }\n    return { min, max };\n}",
            known_wrong_label: "Inisialisasi max = 0",
            known_wrong_code: "function minMax(nums) {\n    let min = 0, max = 0;\n    for (const n of nums) { if (n < min) min = n; if (n > max) max = n; }\n    return { min, max };\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[3,-2,7,1]]", expected_json: "{\"min\":-2,\"max\":7}", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[-5]]", expected_json: "{\"min\":-5,\"max\":-5}", category: "single" },
                CaseSpec { visibility: "hidden", input_json: "[[-10,-3,-20]]", expected_json: "{\"min\":-20,\"max\":-3}", category: "all_negative" },
                CaseSpec { visibility: "hidden", input_json: "[[4,4,4]]", expected_json: "{\"min\":4,\"max\":4}", category: "duplicates" },
            ],
        },
        ChallengeSpec {
            slug: "second-largest-number",
            title: "Second Largest Number",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "secondLargest(nums)",
            statement: "Tulis fungsi `secondLargest(nums)` yang mengembalikan nilai terbesar kedua yang **berbeda** (distinct) dari array `nums`, atau `null` jika tidak ada.",
            constraints: "0 <= nums.length <= 100000, -10^9 <= nums[i] <= 10^9.",
            examples: json!([
                { "input": "nums = [5, 1, 5, 3]", "output": "3" },
                { "input": "nums = [4, 4]", "output": "null" }
            ]),
            starter_code: "function secondLargest(nums) {\n    return null;\n}\n",
            hint_levels: make_hints(
                "Nilai duplikat dari angka terbesar tidak dihitung sebagai terbesar kedua.",
                "Lacak dua variabel `first = null` dan `second = null` dalam satu lintasan.",
                "Untuk setiap `n`: jika `n === first` lanjut; jika `first === null || n > first` geser `second = first; first = n`; else if `second === null || n > second` set `second = n`."
            ),
            editorial: make_editorial(
                "Melacak `first` dan `second` dalam satu pass bekerja dalam O(n) tanpa mengubah array.",
                "Waktu O(n), ruang O(1).",
                "Mengurutkan lalu mengambil `nums[nums.length - 2]` gagal bila nilai terbesar muncul dua kali.",
                "function secondLargest(nums) {\n    let first = null, second = null;\n    for (const n of nums) {\n        if (n === first) continue;\n        if (first === null || n > first) {\n            second = first;\n            first = n;\n        } else if (second === null || n > second) {\n            second = n;\n        }\n    }\n    return second;\n}"
            ),
            reference_code: "function secondLargest(nums) {\n    let first = null, second = null;\n    for (const n of nums) {\n        if (n === first) continue;\n        if (first === null || n > first) {\n            second = first;\n            first = n;\n        } else if (second === null || n > second) {\n            second = n;\n        }\n    }\n    return second;\n}",
            known_wrong_label: "Tidak menyaring duplikat terbesar",
            known_wrong_code: "function secondLargest(nums) {\n    if (nums.length < 2) return null;\n    const s = [...nums].sort((a, b) => b - a);\n    return s[1];\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[5,1,5,3]]", expected_json: "3", category: "duplicates" },
                CaseSpec { visibility: "public", input_json: "[[4,4]]", expected_json: "null", category: "all_equal" },
                CaseSpec { visibility: "hidden", input_json: "[[]]", expected_json: "null", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[-5,-1,-3]]", expected_json: "-3", category: "negative" },
            ],
        },
        ChallengeSpec {
            slug: "remove-duplicates",
            title: "Remove Duplicates",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "removeDuplicates(nums)",
            statement: "Tulis fungsi `removeDuplicates(nums)` yang mengembalikan array baru berisi elemen unik dari `nums` dengan mempertahankan urutan kemunculan pertama.",
            constraints: "0 <= nums.length <= 100000.",
            examples: json!([
                { "input": "nums = [3, 1, 3, 2, 1]", "output": "[3, 1, 2]" },
                { "input": "nums = []", "output": "[]" }
            ]),
            starter_code: "function removeDuplicates(nums) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Urutan kemunculan pertama wajib dipertahankan (jangan diurutkan).",
                "Gunakan `Set` untuk melacak elemen yang sudah pernah muncul.",
                "Buat `seen = new Set()` dan `out = []`. Push ke `out` hanya jika `!seen.has(x)` lalu `seen.add(x)`."
            ),
            editorial: make_editorial(
                "`Set` menjaga urutan penyisipan dan pengecekan keanggotaan O(1) rata-rata.",
                "Waktu O(n), ruang O(n).",
                "Mengurutkan array lebih dulu merusak urutan kemunculan pertama.",
                "function removeDuplicates(nums) {\n    const seen = new Set();\n    const out = [];\n    for (const n of nums) {\n        if (!seen.has(n)) {\n            seen.add(n);\n            out.push(n);\n        }\n    }\n    return out;\n}"
            ),
            reference_code: "function removeDuplicates(nums) {\n    const seen = new Set();\n    const out = [];\n    for (const n of nums) {\n        if (!seen.has(n)) {\n            seen.add(n);\n            out.push(n);\n        }\n    }\n    return out;\n}",
            known_wrong_label: "Mengurutkan hasil sehingga merusak urutan",
            known_wrong_code: "function removeDuplicates(nums) {\n    return [...new Set(nums)].sort((a, b) => a - b);\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[3,1,3,2,1]]", expected_json: "[3,1,2]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[]]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[0,-1,0,-1,2]]", expected_json: "[0,-1,2]", category: "negative" },
            ],
        },
        ChallengeSpec {
            slug: "missing-number",
            title: "Missing Number",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "missingNumber(nums)",
            statement: "Diberikan array `nums` berisi `n` bilangan bulat unik dari rentang `0..n`, kembalikan satu bilangan yang hilang dari rentang tersebut.",
            constraints: "1 <= nums.length <= 100000.",
            examples: json!([
                { "input": "nums = [3, 0, 1]", "output": "2" },
                { "input": "nums = [0, 1]", "output": "2" }
            ]),
            starter_code: "function missingNumber(nums) {\n    return 0;\n}\n",
            hint_levels: make_hints(
                "Jumlah seluruh bilangan dari 0 sampai n diketahui dengan rumus deret aritmetika.",
                "Hitung `expected = n * (n + 1) / 2` lalu kurangi dengan jumlah elemen `nums`.",
                "const n = nums.length; let sum = 0; for (const x of nums) sum += x; return (n * (n + 1)) / 2 - sum;"
            ),
            editorial: make_editorial(
                "Selisih jumlah Gauss `n*(n+1)/2` dengan total elemen menemukan angka hilang dalam O(n) waktu dan O(1) ruang.",
                "Waktu O(n), ruang O(1).",
                "Lupa bahwa angka 0 atau angka `n` bisa menjadi nilai yang hilang.",
                "function missingNumber(nums) {\n    const n = nums.length;\n    let sum = 0;\n    for (const x of nums) sum += x;\n    return (n * (n + 1)) / 2 - sum;\n}"
            ),
            reference_code: "function missingNumber(nums) {\n    const n = nums.length;\n    let sum = 0;\n    for (const x of nums) sum += x;\n    return (n * (n + 1)) / 2 - sum;\n}",
            known_wrong_label: "Asumsi rentang dimulai dari 1",
            known_wrong_code: "function missingNumber(nums) {\n    const n = nums.length + 1;\n    return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[3,0,1]]", expected_json: "2", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[0,1]]", expected_json: "2", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[1]]", expected_json: "0", category: "missing_zero" },
                CaseSpec { visibility: "hidden", input_json: "[[9,6,4,2,3,5,7,0,1]]", expected_json: "8", category: "normal" },
            ],
        },
        ChallengeSpec {
            slug: "two-sum",
            title: "Two Sum",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 15,
            function_signature: "twoSum(nums, target)",
            statement: "Diberikan array bilangan bulat `nums` dan integer `target`, kembalikan dua indeks berbeda `[i, j]` dalam urutan menaik (`i < j`) sehingga `nums[i] + nums[j] === target`.",
            constraints: "2 <= nums.length <= 100000; tepat satu pasangan valid; kembalikan indeks.",
            examples: json!([
                { "input": "nums = [2, 7, 11, 15], target = 9", "output": "[0, 1]" },
                { "input": "nums = [3, 2, 4], target = 6", "output": "[1, 2]" }
            ]),
            starter_code: "function twoSum(nums, target) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Untuk setiap nilai `nums[i]`, cari apakah `target - nums[i]` sudah pernah dilihat.",
                "Simpan `nilai -> indeks` ke dalam `Map` sambil iterasi.",
                "Cek `seen.has(target - nums[i])` dulu, baru `seen.set(nums[i], i)`."
            ),
            editorial: make_editorial(
                "One-pass Map menemukan pasangan komplemen dalam O(n) sekaligus mencegah pemakaian indeks yang sama dua kali.",
                "Waktu O(n) rata-rata, ruang O(n).",
                "Memakai indeks yang sama dua kali pada target = 2 * nums[i].",
                "function twoSum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const need = target - nums[i];\n        if (seen.has(need)) return [seen.get(need), i];\n        seen.set(nums[i], i);\n    }\n    return [];\n}"
            ),
            reference_code: "function twoSum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const need = target - nums[i];\n        if (seen.has(need)) return [seen.get(need), i];\n        seen.set(nums[i], i);\n    }\n    return [];\n}",
            known_wrong_label: "Memakai indeks yang sama dua kali",
            known_wrong_code: "function twoSum(nums, target) {\n    for (let i = 0; i < nums.length; i++) {\n        for (let j = 0; j < nums.length; j++) {\n            if (nums[i] + nums[j] === target) return [i, j];\n        }\n    }\n    return [];\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[2,7,11,15],9]", expected_json: "[0,1]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[3,2,4],6]", expected_json: "[1,2]", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[[3,3],6]", expected_json: "[0,1]", category: "duplicates" },
                CaseSpec { visibility: "hidden", input_json: "[[-5,2,7],2]", expected_json: "[0,2]", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[[0,4,3,0],0]", expected_json: "[0,3]", category: "zeroes" },
            ],
        },
        ChallengeSpec {
            slug: "move-zeroes",
            title: "Move Zeroes",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "moveZeroes(nums)",
            statement: "Tulis fungsi `moveZeroes(nums)` yang memindahkan seluruh angka `0` ke bagian akhir array sambil menjaga urutan relatif elemen bukan nol, lalu mengembalikan array hasilnya.",
            constraints: "0 <= nums.length <= 100000.",
            examples: json!([
                { "input": "nums = [0, 1, 0, 3, 12]", "output": "[1, 3, 12, 0, 0]" },
                { "input": "nums = [0]", "output": "[0]" }
            ]),
            starter_code: "function moveZeroes(nums) {\n    return nums;\n}\n",
            hint_levels: make_hints(
                "Urutan relatif angka bukan nol tidak boleh berubah.",
                "Gunakan pointer penulisan `write = 0` untuk menempatkan setiap elemen bukan nol, lalu isi sisanya dengan 0.",
                "Salin ke array baru atau in-place: pindahkan `nums[i] !== 0` ke posisi `write++`, lalu isi `write..length` dengan 0."
            ),
            editorial: make_editorial(
                "Dua pointer menuliskan elemen non-nol secara stabil lalu mengisi slot tersisa dengan nol.",
                "Waktu O(n), ruang O(1) tambahan (atau O(n) jika membuat salinan).",
                "Menukar angka nol dengan elemen paling belakang merusak urutan relatif.",
                "function moveZeroes(nums) {\n    const res = [...nums];\n    let write = 0;\n    for (let i = 0; i < res.length; i++) {\n        if (res[i] !== 0) res[write++] = res[i];\n    }\n    while (write < res.length) res[write++] = 0;\n    return res;\n}"
            ),
            reference_code: "function moveZeroes(nums) {\n    const res = [...nums];\n    let write = 0;\n    for (let i = 0; i < res.length; i++) {\n        if (res[i] !== 0) res[write++] = res[i];\n    }\n    while (write < res.length) res[write++] = 0;\n    return res;\n}",
            known_wrong_label: "Menghapus nol tanpa memindahkannya ke akhir",
            known_wrong_code: "function moveZeroes(nums) {\n    return nums.filter((x) => x !== 0);\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[0,1,0,3,12]]", expected_json: "[1,3,12,0,0]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[0]]", expected_json: "[0]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[]]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[-1,0,-2,0]]", expected_json: "[-1,-2,0,0]", category: "negative" },
            ],
        },
        ChallengeSpec {
            slug: "merge-sorted-arrays",
            title: "Merge Sorted Arrays",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "mergeSorted(a, b)",
            statement: "Diberikan dua array bilangan bulat `a` dan `b` yang masing-masing sudah terurut menaik, gabungkan keduanya menjadi satu array terurut menaik dengan mempertahankan seluruh elemen duplikat.",
            constraints: "0 <= a.length, b.length <= 50000.",
            examples: json!([
                { "input": "a = [1, 3, 5], b = [2, 3, 6]", "output": "[1, 2, 3, 3, 5, 6]" },
                { "input": "a = [], b = [1, 2]", "output": "[1, 2]" }
            ]),
            starter_code: "function mergeSorted(a, b) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Manfaatkan fakta bahwa kedua array sudah terurut menaik.",
                "Gunakan dua pointer `i` untuk `a` dan `j` untuk `b`, ambil elemen lebih kecil setiap langkah.",
                "While `i < a.length && j < b.length`, push yang lebih kecil; lalu tambahkan sisa `a` atau `b`."
            ),
            editorial: make_editorial(
                "Two-pointer merge menggabungkan dua daftar terurut dalam waktu linear O(n + m).",
                "Waktu O(n + m), ruang O(n + m).",
                "Memakai `sort()` tanpa komparator numerik mengurutkan angka secara leksikografis (\"10\" < \"2\").",
                "function mergeSorted(a, b) {\n    const out = [];\n    let i = 0, j = 0;\n    while (i < a.length && j < b.length) {\n        if (a[i] <= b[j]) out.push(a[i++]);\n        else out.push(b[j++]);\n    }\n    while (i < a.length) out.push(a[i++]);\n    while (j < b.length) out.push(b[j++]);\n    return out;\n}"
            ),
            reference_code: "function mergeSorted(a, b) {\n    const out = [];\n    let i = 0, j = 0;\n    while (i < a.length && j < b.length) {\n        if (a[i] <= b[j]) out.push(a[i++]);\n        else out.push(b[j++]);\n    }\n    while (i < a.length) out.push(a[i++]);\n    while (j < b.length) out.push(b[j++]);\n    return out;\n}",
            known_wrong_label: "Memakai sort() leksikografis default",
            known_wrong_code: "function mergeSorted(a, b) {\n    return [...a, ...b].sort();\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[1,3,5],[2,3,6]]", expected_json: "[1,2,3,3,5,6]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[],[1,2]]", expected_json: "[1,2]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[-5,10],[2,100]]", expected_json: "[-5,2,10,100]", category: "numeric_order" },
                CaseSpec { visibility: "hidden", input_json: "[[],[]]", expected_json: "[]", category: "boundary" },
            ],
        },
        ChallengeSpec {
            slug: "rotate-array",
            title: "Rotate Array",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "rotateArray(nums, k)",
            statement: "Tulis fungsi `rotateArray(nums, k)` yang menggeser elemen array `nums` ke kanan sebanyak `k` langkah non-negatif, lalu mengembalikan array hasilnya.",
            constraints: "0 <= nums.length <= 100000, 0 <= k <= 10^9.",
            examples: json!([
                { "input": "nums = [1, 2, 3, 4, 5], k = 2", "output": "[4, 5, 1, 2, 3]" },
                { "input": "nums = [], k = 3", "output": "[]" }
            ]),
            starter_code: "function rotateArray(nums, k) {\n    return nums;\n}\n",
            hint_levels: make_hints(
                "Jika `k` lebih besar dari panjang array, lakukan `k % nums.length`.",
                "Rotasi ke kanan sebesar `step` memindahkan `step` elemen terakhir ke depan.",
                "if (nums.length === 0) return []; const step = k % nums.length; if (step === 0) return [...nums]; return [...nums.slice(-step), ...nums.slice(0, nums.length - step)];"
            ),
            editorial: make_editorial(
                "Reduksi `k % n` menangani nilai `k` sangat besar dalam O(n) tanpa menggeser satu per satu.",
                "Waktu O(n), ruang O(n).",
                "Lupa menangani array kosong (modulo 0 menghasilkan NaN) atau `step === 0` pada `slice(-0)`.",
                "function rotateArray(nums, k) {\n    const n = nums.length;\n    if (n === 0) return [];\n    const step = k % n;\n    if (step === 0) return [...nums];\n    return [...nums.slice(n - step), ...nums.slice(0, n - step)];\n}"
            ),
            reference_code: "function rotateArray(nums, k) {\n    const n = nums.length;\n    if (n === 0) return [];\n    const step = k % n;\n    if (step === 0) return [...nums];\n    return [...nums.slice(n - step), ...nums.slice(0, n - step)];\n}",
            known_wrong_label: "Lupa modulo k % length",
            known_wrong_code: "function rotateArray(nums, k) {\n    return [...nums.slice(nums.length - k), ...nums.slice(0, nums.length - k)];\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[1,2,3,4,5],2]", expected_json: "[4,5,1,2,3]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[],3]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[1,2,3],7]", expected_json: "[3,1,2]", category: "k_gt_len" },
                CaseSpec { visibility: "hidden", input_json: "[[1,2,3],0]", expected_json: "[1,2,3]", category: "zero_shift" },
            ],
        },
        ChallengeSpec {
            slug: "maximum-subarray",
            title: "Maximum Subarray",
            topic_slug: "arrays-hashing",
            difficulty: "medium",
            kind: "algorithm",
            estimated_minutes: 15,
            function_signature: "maxSubarray(nums)",
            statement: "Diberikan array bilangan bulat tak-kosong `nums`, temukan subarray berurutan (minimal 1 elemen) dengan jumlah terbesar dan kembalikan nilai jumlah tersebut.",
            constraints: "1 <= nums.length <= 100000, -10^5 <= nums[i] <= 10^5.",
            examples: json!([
                { "input": "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", "output": "6" },
                { "input": "nums = [-3, -1, -2]", "output": "-1" }
            ]),
            starter_code: "function maxSubarray(nums) {\n    return nums[0];\n}\n",
            hint_levels: make_hints(
                "Jika seluruh angka negatif, jawabannya adalah angka negatif terbesar (bukan 0).",
                "Gunakan algoritma Kadane: pada setiap elemen, pilih memulai subarray baru atau melanjutkan yang sebelumnya.",
                "curr = nums[0]; best = nums[0]; for i = 1..n-1: curr = Math.max(nums[i], curr + nums[i]); best = Math.max(best, curr)."
            ),
            editorial: make_editorial(
                "Algoritma Kadane menentukan jumlah maksimum yang berakhir di setiap indeks dalam satu lintasan O(n).",
                "Waktu O(n), ruang O(1).",
                "Menginisialisasi `best = 0` menghasilkan 0 pada input yang seluruhnya negatif.",
                "function maxSubarray(nums) {\n    let curr = nums[0], best = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        curr = Math.max(nums[i], curr + nums[i]);\n        best = Math.max(best, curr);\n    }\n    return best;\n}"
            ),
            reference_code: "function maxSubarray(nums) {\n    let curr = nums[0], best = nums[0];\n    for (let i = 1; i < nums.length; i++) {\n        curr = Math.max(nums[i], curr + nums[i]);\n        best = Math.max(best, curr);\n    }\n    return best;\n}",
            known_wrong_label: "Reset best ke 0 pada semua-negatif",
            known_wrong_code: "function maxSubarray(nums) {\n    let curr = 0, best = 0;\n    for (const x of nums) { curr = Math.max(0, curr + x); best = Math.max(best, curr); }\n    return best;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[-2,1,-3,4,-1,2,1,-5,4]]", expected_json: "6", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[-3,-1,-2]]", expected_json: "-1", category: "all_negative" },
                CaseSpec { visibility: "hidden", input_json: "[[5]]", expected_json: "5", category: "single" },
                CaseSpec { visibility: "hidden", input_json: "[[1,2,3,4]]", expected_json: "10", category: "all_positive" },
            ],
        },
        ChallengeSpec {
            slug: "product-except-self",
            title: "Product Except Self",
            topic_slug: "arrays-hashing",
            difficulty: "medium",
            kind: "algorithm",
            estimated_minutes: 18,
            function_signature: "productExceptSelf(nums)",
            statement: "Diberikan array integer `nums`, kembalikan array `answer` di mana `answer[i]` adalah hasil perkalian seluruh elemen `nums` kecuali `nums[i]`, tanpa menggunakan operator pembagian.",
            constraints: "2 <= nums.length <= 50000. Perhatikan kasus yang memuat satu atau lebih angka nol.",
            examples: json!([
                { "input": "nums = [1, 2, 3, 4]", "output": "[24, 12, 8, 6]" },
                { "input": "nums = [-1, 1, 0, -3, 3]", "output": "[0, 0, 9, 0, 0]" }
            ]),
            starter_code: "function productExceptSelf(nums) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Hasil untuk indeks `i` adalah (perkalian elemen di kiri `i`) × (perkalian elemen di kanan `i`).",
                "Lakukan dua lintasan: lintasan kiri-ke-kanan untuk prefix product, lalu kanan-ke-kiri untuk suffix product.",
                "Isi `res` dengan prefix product; lalu iterasi dari kanan sambil kalikan `res[i] *= suffix` dan `suffix *= nums[i]`. Normalkan `-0` menjadi `0`."
            ),
            editorial: make_editorial(
                "Perkalian prefix dan suffix menyelesaikan soal dalam O(n) tanpa pembagian dan otomatis aman terhadap nol.",
                "Waktu O(n), ruang O(1) di luar array output.",
                "Membagi total perkalian dengan `nums[i]` menghasilkan NaN saat ada angka 0; hati-hati juga dengan `-0` di JavaScript.",
                "function productExceptSelf(nums) {\n    const n = nums.length;\n    const res = new Array(n).fill(1);\n    let prefix = 1;\n    for (let i = 0; i < n; i++) {\n        res[i] = prefix;\n        prefix *= nums[i];\n    }\n    let suffix = 1;\n    for (let i = n - 1; i >= 0; i--) {\n        const val = res[i] * suffix;\n        res[i] = val === 0 ? 0 : val;\n        suffix *= nums[i];\n    }\n    return res;\n}"
            ),
            reference_code: "function productExceptSelf(nums) {\n    const n = nums.length;\n    const res = new Array(n).fill(1);\n    let prefix = 1;\n    for (let i = 0; i < n; i++) {\n        res[i] = prefix;\n        prefix *= nums[i];\n    }\n    let suffix = 1;\n    for (let i = n - 1; i >= 0; i--) {\n        const val = res[i] * suffix;\n        res[i] = val === 0 ? 0 : val;\n        suffix *= nums[i];\n    }\n    return res;\n}",
            known_wrong_label: "Memakai pembagian total / nums[i]",
            known_wrong_code: "function productExceptSelf(nums) {\n    const total = nums.reduce((a, b) => a * b, 1);\n    return nums.map((x) => total / x);\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[1,2,3,4]]", expected_json: "[24,12,8,6]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[-1,1,0,-3,3]]", expected_json: "[0,0,9,0,0]", category: "single_zero" },
                CaseSpec { visibility: "hidden", input_json: "[[0,0,5]]", expected_json: "[0,0,0]", category: "multiple_zeroes" },
                CaseSpec { visibility: "hidden", input_json: "[[2,3]]", expected_json: "[3,2]", category: "boundary" },
            ],
        },
    ]
}
