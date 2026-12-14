use serde_json::json;

use super::{CaseSpec, ChallengeSpec, make_editorial, make_hints};

pub fn challenges() -> Vec<ChallengeSpec> {
    vec![
        ChallengeSpec {
            slug: "valid-parentheses",
            title: "Valid Parentheses",
            topic_slug: "stacks-queues",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "isValidParentheses(s)",
            statement: "Tulis fungsi `isValidParentheses(s)` yang memvalidasi string berisi tanda kurung `()`, `[]`, dan `{}`. Kurung buka harus ditutup oleh jenis yang sama dalam urutan yang benar. String kosong dianggap valid (`true`).",
            constraints: "0 <= s.length <= 50000.",
            examples: json!([
                { "input": "s = \"({[]})\"", "output": "true" },
                { "input": "s = \"([)]\"", "output": "false" }
            ]),
            starter_code: "function isValidParentheses(s) {\n    return false;\n}\n",
            hint_levels: make_hints(
                "Kurung buka terakhir yang dibuka harus menjadi yang pertama ditutup (LIFO).",
                "Gunakan stack (array) untuk menyimpan kurung buka atau pasangan tutup yang diharapkan.",
                "Push pasangan tutup saat bertemu kurung buka; saat kurung tutup, pastikan `stack.pop() === ch`. Di akhir pastikan `stack.length === 0`."
            ),
            editorial: make_editorial(
                "Stack menjamin urutan penutupan kurung cocok dalam satu lintasan O(n).",
                "Waktu O(n), ruang O(n).",
                "Hanya menghitung jumlah kurung tanpa stack meloloskan kasus `\"([)]\"`.",
                "function isValidParentheses(s) {\n    const pairs = { '(': ')', '[': ']', '{': '}' };\n    const stack = [];\n    for (const ch of s) {\n        if (pairs[ch]) stack.push(pairs[ch]);\n        else if (stack.pop() !== ch) return false;\n    }\n    return stack.length === 0;\n}"
            ),
            reference_code: "function isValidParentheses(s) {\n    const pairs = { '(': ')', '[': ']', '{': '}' };\n    const stack = [];\n    for (const ch of s) {\n        if (pairs[ch]) stack.push(pairs[ch]);\n        else if (stack.pop() !== ch) return false;\n    }\n    return stack.length === 0;\n}",
            known_wrong_label: "Hanya menghitung jumlah kurung",
            known_wrong_code: "function isValidParentheses(s) {\n    let c = 0;\n    for (const ch of s) c += '([{'.includes(ch) ? 1 : -1;\n    return c === 0;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"({[]})\"]", expected_json: "true", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"([)]\"]", expected_json: "false", category: "ordering" },
                CaseSpec { visibility: "hidden", input_json: "[\"\"]", expected_json: "true", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"(((\"]", expected_json: "false", category: "unclosed" },
                CaseSpec { visibility: "hidden", input_json: "[\"]\"]", expected_json: "false", category: "extra_close" },
            ],
        },
        ChallengeSpec {
            slug: "implement-queue",
            title: "Implement Queue",
            topic_slug: "stacks-queues",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 15,
            function_signature: "runQueue(commands)",
            statement: "Simulasikan struktur data Queue (FIFO) dari daftar perintah `commands`. Setiap perintah berbentuk:\n- `[\"enqueue\", value]` — masukkan `value` ke belakang antrean (tidak menghasilkan output).\n- `[\"dequeue\"]` — keluarkan elemen terdepan dan tambahkan ke array output (atau `null` jika kosong).\n- `[\"peek\"]` — baca elemen terdepan tanpa menghapus dan tambahkan ke array output (atau `null` jika kosong).\n\nKembalikan array berisi seluruh hasil dari perintah `dequeue` dan `peek`.",
            constraints: "0 <= commands.length <= 50000.",
            examples: json!([
                { "input": "commands = [[\"enqueue\",1],[\"enqueue\",2],[\"peek\"],[\"dequeue\"],[\"dequeue\"],[\"dequeue\"]]", "output": "[1, 1, 2, null]" }
            ]),
            starter_code: "function runQueue(commands) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Queue bersifat FIFO (First-In, First-Out).",
                "Gunakan array + indeks `head` agar operasi `dequeue` berjalan O(1) tanpa `shift()`.",
                "enqueue: `items.push(val)`; peek: `head < items.length ? items[head] : null`; dequeue: ambil `items[head++]` jika tidak kosong."
            ),
            editorial: make_editorial(
                "Memakai pointer `head` menghindari pergeseran O(n) milik `Array.prototype.shift`.",
                "Waktu O(n), ruang O(n).",
                "Memakai `pop()` (LIFO/stack) alih-alih FIFO, atau mengembalikan `undefined` saat kosong.",
                "function runQueue(commands) {\n    const items = [];\n    let head = 0;\n    const out = [];\n    for (const cmd of commands) {\n        const [op, val] = cmd;\n        if (op === 'enqueue') items.push(val);\n        else if (op === 'peek') out.push(head < items.length ? items[head] : null);\n        else if (op === 'dequeue') out.push(head < items.length ? items[head++] : null);\n    }\n    return out;\n}"
            ),
            reference_code: "function runQueue(commands) {\n    const items = [];\n    let head = 0;\n    const out = [];\n    for (const cmd of commands) {\n        const [op, val] = cmd;\n        if (op === 'enqueue') items.push(val);\n        else if (op === 'peek') out.push(head < items.length ? items[head] : null);\n        else if (op === 'dequeue') out.push(head < items.length ? items[head++] : null);\n    }\n    return out;\n}",
            known_wrong_label: "Memakai pop() (LIFO)",
            known_wrong_code: "function runQueue(commands) {\n    const items = [], out = [];\n    for (const [op, val] of commands) {\n        if (op === 'enqueue') items.push(val);\n        else if (op === 'dequeue') out.push(items.length ? items.pop() : null);\n    }\n    return out;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[[\"enqueue\",1],[\"enqueue\",2],[\"peek\"],[\"dequeue\"],[\"dequeue\"],[\"dequeue\"]]]", expected_json: "[1,1,2,null]", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[[[\"dequeue\"],[\"peek\"]]]", expected_json: "[null,null]", category: "empty" },
                CaseSpec { visibility: "hidden", input_json: "[[[\"enqueue\",10],[\"dequeue\"],[\"enqueue\",20],[\"peek\"]]]", expected_json: "[10,20]", category: "interleaved" },
            ],
        },
        ChallengeSpec {
            slug: "binary-search",
            title: "Binary Search",
            topic_slug: "searching-sorting",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "binarySearch(nums, target)",
            statement: "Diberikan array bilangan bulat unik `nums` yang sudah terurut menaik dan integer `target`, kembalikan indeks `target` jika ditemukan, atau `-1` jika tidak ada.",
            constraints: "0 <= nums.length <= 100000.",
            examples: json!([
                { "input": "nums = [-1, 0, 3, 5, 9, 12], target = 9", "output": "4" },
                { "input": "nums = [-1, 0, 3, 5, 9, 12], target = 2", "output": "-1" }
            ]),
            starter_code: "function binarySearch(nums, target) {\n    return -1;\n}\n",
            hint_levels: make_hints(
                "Bagi ruang pencarian menjadi dua setiap iterasi.",
                "Gunakan `left = 0`, `right = nums.length - 1`, dan loop selama `left <= right`.",
                "mid = left + Math.floor((right - left) / 2); bandingkan `nums[mid]` dengan `target`, geser `left = mid + 1` atau `right = mid - 1`."
            ),
            editorial: make_editorial(
                "Binary search mempersempit rentang pencarian setengahnya tiap langkah hingga O(log n).",
                "Waktu O(log n), ruang O(1).",
                "Memakai kondisi `left < right` melewatkan elemen tunggal ketika `left === right`.",
                "function binarySearch(nums, target) {\n    let left = 0, right = nums.length - 1;\n    while (left <= right) {\n        const mid = left + Math.floor((right - left) / 2);\n        if (nums[mid] === target) return mid;\n        if (nums[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}"
            ),
            reference_code: "function binarySearch(nums, target) {\n    let left = 0, right = nums.length - 1;\n    while (left <= right) {\n        const mid = left + Math.floor((right - left) / 2);\n        if (nums[mid] === target) return mid;\n        if (nums[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}",
            known_wrong_label: "Kondisi loop left < right gagal di 1 elemen",
            known_wrong_code: "function binarySearch(nums, target) {\n    let l = 0, r = nums.length - 1;\n    while (l < r) {\n        const m = Math.floor((l + r) / 2);\n        if (nums[m] === target) return m;\n        if (nums[m] < target) l = m + 1; else r = m - 1;\n    }\n    return -1;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[-1,0,3,5,9,12],9]", expected_json: "4", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[-1,0,3,5,9,12],2]", expected_json: "-1", category: "not_found" },
                CaseSpec { visibility: "hidden", input_json: "[[5],5]", expected_json: "0", category: "single" },
                CaseSpec { visibility: "hidden", input_json: "[[],5]", expected_json: "-1", category: "boundary" },
            ],
        },
        ChallengeSpec {
            slug: "bubble-sort",
            title: "Bubble Sort",
            topic_slug: "searching-sorting",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "bubbleSort(nums)",
            statement: "Implementasikan algoritma Bubble Sort pada fungsi `bubbleSort(nums)` untuk mengurutkan array bilangan bulat secara menaik tanpa menggunakan `Array.prototype.sort()`. Kembalikan array hasil terurut.",
            constraints: "0 <= nums.length <= 2000.",
            examples: json!([
                { "input": "nums = [5, 1, 4, 2, 8]", "output": "[1, 2, 4, 5, 8]" },
                { "input": "nums = [3, -1, 0]", "output": "[-1, 0, 3]" }
            ]),
            starter_code: "function bubbleSort(nums) {\n    const arr = [...nums];\n    // Implementasikan bubble sort tanpa .sort()\n    return arr;\n}\n",
            hint_levels: make_hints(
                "Bandingkan pasangan elemen bersebelahan dan tukar jika elemen kiri lebih besar.",
                "Setiap pass luar menempatkan elemen terbesar tersisa di posisi paling kanan.",
                "Loop `i = 0..n-1`, loop `j = 0..n-2-i`: jika `arr[j] > arr[j+1]`, tukar keduanya. Hentikan dini jika tidak ada pertukaran."
            ),
            editorial: make_editorial(
                "Bubble sort dengan flag `swapped` berhenti dalam O(n) jika input sudah terurut.",
                "Waktu O(n^2) worst-case, O(n) best-case, ruang O(1) in-place.",
                "Off-by-one pada batas loop dalam (`j < n - i`) menyebabkan perbandingan dengan `undefined`.",
                "function bubbleSort(nums) {\n    const arr = [...nums];\n    for (let i = 0; i < arr.length; i++) {\n        let swapped = false;\n        for (let j = 0; j < arr.length - 1 - i; j++) {\n            if (arr[j] > arr[j + 1]) {\n                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n                swapped = true;\n            }\n        }\n        if (!swapped) break;\n    }\n    return arr;\n}"
            ),
            reference_code: "function bubbleSort(nums) {\n    const arr = [...nums];\n    for (let i = 0; i < arr.length; i++) {\n        let swapped = false;\n        for (let j = 0; j < arr.length - 1 - i; j++) {\n            if (arr[j] > arr[j + 1]) {\n                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n                swapped = true;\n            }\n        }\n        if (!swapped) break;\n    }\n    return arr;\n}",
            known_wrong_label: "Mengurutkan menurun bukan menaik",
            known_wrong_code: "function bubbleSort(nums) {\n    const arr = [...nums];\n    for (let i = 0; i < arr.length; i++) {\n        for (let j = 0; j < arr.length - 1 - i; j++) {\n            if (arr[j] < arr[j + 1]) [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n        }\n    }\n    return arr;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[5,1,4,2,8]]", expected_json: "[1,2,4,5,8]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[3,-1,0]]", expected_json: "[-1,0,3]", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[[]]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[10,2,100,1]]", expected_json: "[1,2,10,100]", category: "numeric" },
            ],
        },
        ChallengeSpec {
            slug: "merge-sort",
            title: "Merge Sort",
            topic_slug: "searching-sorting",
            difficulty: "medium",
            kind: "algorithm",
            estimated_minutes: 18,
            function_signature: "mergeSort(nums)",
            statement: "Implementasikan algoritma Merge Sort (divide and conquer) pada fungsi `mergeSort(nums)` untuk mengurutkan array bilangan bulat secara menaik tanpa menggunakan `Array.prototype.sort()`.",
            constraints: "0 <= nums.length <= 50000.",
            examples: json!([
                { "input": "nums = [38, 27, 43, 3, 9, 82, 10]", "output": "[3, 9, 10, 27, 38, 43, 82]" },
                { "input": "nums = [1]", "output": "[1]" }
            ]),
            starter_code: "function mergeSort(nums) {\n    // Implementasikan divide & conquer merge sort\n    return nums;\n}\n",
            hint_levels: make_hints(
                "Base case: array dengan panjang <= 1 sudah terurut.",
                "Belah array di tengah, urutkan kedua bagian secara rekursif, lalu gabungkan dengan two-pointer merge.",
                "mid = Math.floor(nums.length / 2); left = mergeSort(nums.slice(0, mid)); right = mergeSort(nums.slice(mid)); return merge(left, right)."
            ),
            editorial: make_editorial(
                "Merge sort menjamin kompleksitas waktu O(n log n) stabil di semua kasus.",
                "Waktu O(n log n), ruang O(n).",
                "Lupa base case `nums.length <= 1` menyebabkan stack overflow.",
                "function mergeSort(nums) {\n    if (nums.length <= 1) return [...nums];\n    const mid = Math.floor(nums.length / 2);\n    const left = mergeSort(nums.slice(0, mid));\n    const right = mergeSort(nums.slice(mid));\n    const out = [];\n    let i = 0, j = 0;\n    while (i < left.length && j < right.length) {\n        if (left[i] <= right[j]) out.push(left[i++]);\n        else out.push(right[j++]);\n    }\n    return out.concat(left.slice(i), right.slice(j));\n}"
            ),
            reference_code: "function mergeSort(nums) {\n    if (nums.length <= 1) return [...nums];\n    const mid = Math.floor(nums.length / 2);\n    const left = mergeSort(nums.slice(0, mid));\n    const right = mergeSort(nums.slice(mid));\n    const out = [];\n    let i = 0, j = 0;\n    while (i < left.length && j < right.length) {\n        if (left[i] <= right[j]) out.push(left[i++]);\n        else out.push(right[j++]);\n    }\n    return out.concat(left.slice(i), right.slice(j));\n}",
            known_wrong_label: "Lupa menggabungkan sisa array kanan",
            known_wrong_code: "function mergeSort(nums) {\n    if (nums.length <= 1) return [...nums];\n    const mid = Math.floor(nums.length / 2);\n    const left = mergeSort(nums.slice(0, mid));\n    const right = mergeSort(nums.slice(mid));\n    const out = [];\n    let i = 0, j = 0;\n    while (i < left.length && j < right.length) out.push(left[i] <= right[j] ? left[i++] : right[j++]);\n    return out;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[38,27,43,3,9,82,10]]", expected_json: "[3,9,10,27,38,43,82]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[1]]", expected_json: "[1]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[]]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[5,-2,5,0,-10]]", expected_json: "[-10,-2,0,5,5]", category: "duplicates_negative" },
            ],
        },
        ChallengeSpec {
            slug: "shopping-cart-calculator",
            title: "Shopping Cart Calculator",
            topic_slug: "business-logic",
            difficulty: "easy",
            kind: "business",
            estimated_minutes: 12,
            function_signature: "calculateCart(items)",
            statement: "Diberikan array `items` berisi objek `{ price, qty }` (bilangan bulat non-negatif dalam rupiah), kembalikan objek `{ totalItems, subtotal }` di mana `totalItems` adalah total seluruh kuantitas dan `subtotal` adalah jumlah `price * qty` untuk semua item. Item dengan `qty <= 0` diabaikan.",
            constraints: "0 <= items.length <= 10000; price dan qty integer >= 0.",
            examples: json!([
                { "input": "items = [{ price: 25000, qty: 2 }, { price: 10000, qty: 3 }]", "output": "{ totalItems: 5, subtotal: 80000 }" },
                { "input": "items = []", "output": "{ totalItems: 0, subtotal: 0 }" }
            ]),
            starter_code: "function calculateCart(items) {\n    return { totalItems: 0, subtotal: 0 };\n}\n",
            hint_levels: make_hints(
                "Abaikan item dengan `qty <= 0`.",
                "Akumulasikan `totalItems += item.qty` dan `subtotal += item.price * item.qty`.",
                "Loop `items`: if (item.qty <= 0) continue; totalItems += item.qty; subtotal += item.price * item.qty."
            ),
            editorial: make_editorial(
                "Satu lintasan dengan validasi `qty > 0` menghitung total kuantitas dan subtotal dalam aritmetika integer.",
                "Waktu O(n), ruang O(1).",
                "Menghitung `items.length` alih-alih menjumlahkan `qty`.",
                "function calculateCart(items) {\n    let totalItems = 0, subtotal = 0;\n    for (const item of items) {\n        if (item.qty <= 0) continue;\n        totalItems += item.qty;\n        subtotal += item.price * item.qty;\n    }\n    return { totalItems, subtotal };\n}"
            ),
            reference_code: "function calculateCart(items) {\n    let totalItems = 0, subtotal = 0;\n    for (const item of items) {\n        if (item.qty <= 0) continue;\n        totalItems += item.qty;\n        subtotal += item.price * item.qty;\n    }\n    return { totalItems, subtotal };\n}",
            known_wrong_label: "Memakai items.length sebagai totalItems",
            known_wrong_code: "function calculateCart(items) {\n    let subtotal = 0;\n    for (const item of items) subtotal += item.price * item.qty;\n    return { totalItems: items.length, subtotal };\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[{\"price\":25000,\"qty\":2},{\"price\":10000,\"qty\":3}]]", expected_json: "{\"totalItems\":5,\"subtotal\":80000}", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[]]", expected_json: "{\"totalItems\":0,\"subtotal\":0}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[{\"price\":50000,\"qty\":0},{\"price\":15000,\"qty\":1}]]", expected_json: "{\"totalItems\":1,\"subtotal\":15000}", category: "zero_qty" },
            ],
        },
        ChallengeSpec {
            slug: "discount-engine",
            title: "Discount Engine",
            topic_slug: "business-logic",
            difficulty: "easy",
            kind: "business",
            estimated_minutes: 15,
            function_signature: "calculateTotal(subtotal, shippingFee)",
            statement: "Implementasikan fungsi `calculateTotal(subtotal, shippingFee)` yang mengembalikan `{ discount, shipping, total }` dalam bilangan bulat rupiah.\n\nAturan:\n1. Diskon tidak kumulatif: `subtotal >= 500000` -> 20%; `subtotal >= 100000` -> 10%; selainnya -> 0. Dibulatkan ke bawah (`Math.floor`).\n2. Gratis ongkir (`shipping = 0`) jika `subtotal >= 300000` berdasarkan subtotal **sebelum** diskon; selainnya `shippingFee`.\n3. `total = subtotal - discount + shipping`.",
            constraints: "0 <= subtotal <= 10^9, 0 <= shippingFee <= 10^6, integer.",
            examples: json!([
                { "input": "subtotal = 150000, shippingFee = 20000", "output": "{ discount: 15000, shipping: 20000, total: 155000 }" },
                { "input": "subtotal = 500000, shippingFee = 20000", "output": "{ discount: 100000, shipping: 0, total: 400000 }" }
            ]),
            starter_code: "function calculateTotal(subtotal, shippingFee) {\n    return { discount: 0, shipping: shippingFee, total: subtotal + shippingFee };\n}\n",
            hint_levels: make_hints(
                "Hitung diskon dan syarat gratis ongkir secara terpisah dari subtotal awal.",
                "Periksa tier `>= 500000` sebelum `>= 100000`.",
                "discount = subtotal >= 500000 ? Math.floor((subtotal * 20) / 100) : subtotal >= 100000 ? Math.floor((subtotal * 10) / 100) : 0; shipping = subtotal >= 300000 ? 0 : shippingFee; total = subtotal - discount + shipping."
            ),
            editorial: make_editorial(
                "Aritmetika integer dan evaluasi syarat ongkir pra-diskon menjaga hasil persis di seluruh batas tier.",
                "Waktu O(1), ruang O(1).",
                "Mengecek gratis ongkir setelah diskon gagal pada subtotal 300000.",
                "function calculateTotal(subtotal, shippingFee) {\n    let discount = 0;\n    if (subtotal >= 500000) discount = Math.floor((subtotal * 20) / 100);\n    else if (subtotal >= 100000) discount = Math.floor((subtotal * 10) / 100);\n    const shipping = subtotal >= 300000 ? 0 : shippingFee;\n    return { discount, shipping, total: subtotal - discount + shipping };\n}"
            ),
            reference_code: "function calculateTotal(subtotal, shippingFee) {\n    let discount = 0;\n    if (subtotal >= 500000) discount = Math.floor((subtotal * 20) / 100);\n    else if (subtotal >= 100000) discount = Math.floor((subtotal * 10) / 100);\n    const shipping = subtotal >= 300000 ? 0 : shippingFee;\n    return { discount, shipping, total: subtotal - discount + shipping };\n}",
            known_wrong_label: "Cek gratis ongkir setelah diskon",
            known_wrong_code: "function calculateTotal(subtotal, shippingFee) {\n    const discount = subtotal >= 500000 ? Math.floor((subtotal * 20) / 100) : subtotal >= 100000 ? Math.floor((subtotal * 10) / 100) : 0;\n    const after = subtotal - discount;\n    const shipping = after >= 300000 ? 0 : shippingFee;\n    return { discount, shipping, total: after + shipping };\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[150000,20000]", expected_json: "{\"discount\":15000,\"shipping\":20000,\"total\":155000}", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[500000,20000]", expected_json: "{\"discount\":100000,\"shipping\":0,\"total\":400000}", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[0,20000]", expected_json: "{\"discount\":0,\"shipping\":20000,\"total\":20000}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[99999,20000]", expected_json: "{\"discount\":0,\"shipping\":20000,\"total\":119999}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[100000,20000]", expected_json: "{\"discount\":10000,\"shipping\":20000,\"total\":110000}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[299999,20000]", expected_json: "{\"discount\":29999,\"shipping\":20000,\"total\":290000}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[300000,20000]", expected_json: "{\"discount\":30000,\"shipping\":0,\"total\":270000}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[499999,20000]", expected_json: "{\"discount\":49999,\"shipping\":0,\"total\":450000}", category: "boundary" },
            ],
        },
        ChallengeSpec {
            slug: "stock-validation",
            title: "Stock Validation",
            topic_slug: "business-logic",
            difficulty: "easy",
            kind: "business",
            estimated_minutes: 15,
            function_signature: "validateStock(inventory, requests)",
            statement: "Diberikan objek `inventory` (`{ [sku]: availableQty }`) dan array `requests` berisi `{ sku, qty }`. SKU yang sama bisa muncul beberapa kali dalam `requests` sehingga total permintaannya harus dijumlahkan terlebih dahulu. Kembalikan `{ ok: true, missing: [] }` jika semua permintaan terpenuhi, atau `{ ok: false, missing }` dengan `missing` berisi daftar SKU yang stoknya kurang atau tidak tersedia (urut alfabetis).",
            constraints: "0 <= requests.length <= 10000; qty >= 1.",
            examples: json!([
                { "input": "inventory = { A: 5, B: 2 }, requests = [{ sku: \"A\", qty: 3 }, { sku: \"A\", qty: 3 }]", "output": "{ ok: false, missing: [\"A\"] }" }
            ]),
            starter_code: "function validateStock(inventory, requests) {\n    return { ok: true, missing: [] };\n}\n",
            hint_levels: make_hints(
                "SKU duplikat dalam `requests` harus diagregasi sebelum dibandingkan dengan `inventory`.",
                "Gunakan Map untuk menjumlahkan permintaan per SKU, lalu bandingkan dengan `inventory[sku] ?? 0`.",
                "Agregasi `needed.set(sku, (needed.get(sku) || 0) + qty)`. Kumpulkan SKU dengan `qty > (inventory[sku] ?? 0)`, urutkan alfabetis."
            ),
            editorial: make_editorial(
                "Agregasi permintaan mencegah celah di mana dua baris SKU sama lolos pengecekan terpisah padahal melebihi stok.",
                "Waktu O(r + m log m), ruang O(r).",
                "Mengecek tiap baris `requests` secara terpisah gagal saat satu SKU diminta dua kali.",
                "function validateStock(inventory, requests) {\n    const needed = new Map();\n    for (const req of requests) {\n        needed.set(req.sku, (needed.get(req.sku) || 0) + req.qty);\n    }\n    const missing = [];\n    for (const [sku, qty] of needed.entries()) {\n        const avail = Object.prototype.hasOwnProperty.call(inventory, sku) ? inventory[sku] : 0;\n        if (qty > avail) missing.push(sku);\n    }\n    missing.sort();\n    return { ok: missing.length === 0, missing };\n}"
            ),
            reference_code: "function validateStock(inventory, requests) {\n    const needed = new Map();\n    for (const req of requests) {\n        needed.set(req.sku, (needed.get(req.sku) || 0) + req.qty);\n    }\n    const missing = [];\n    for (const [sku, qty] of needed.entries()) {\n        const avail = Object.prototype.hasOwnProperty.call(inventory, sku) ? inventory[sku] : 0;\n        if (qty > avail) missing.push(sku);\n    }\n    missing.sort();\n    return { ok: missing.length === 0, missing };\n}",
            known_wrong_label: "Tidak menjumlahkan SKU duplikat",
            known_wrong_code: "function validateStock(inventory, requests) {\n    const missing = [];\n    for (const r of requests) if (r.qty > (inventory[r.sku] || 0)) missing.push(r.sku);\n    return { ok: missing.length === 0, missing };\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[{\"A\":5,\"B\":2},[{\"sku\":\"A\",\"qty\":3},{\"sku\":\"A\",\"qty\":3}]]", expected_json: "{\"ok\":false,\"missing\":[\"A\"]}", category: "duplicate_sku" },
                CaseSpec { visibility: "public", input_json: "[{\"A\":5},[{\"sku\":\"A\",\"qty\":5}]]", expected_json: "{\"ok\":true,\"missing\":[]}", category: "exact" },
                CaseSpec { visibility: "hidden", input_json: "[{\"A\":1},[{\"sku\":\"Z\",\"qty\":1},{\"sku\":\"B\",\"qty\":1}]]", expected_json: "{\"ok\":false,\"missing\":[\"B\",\"Z\"]}", category: "unknown_sku" },
            ],
        },
        ChallengeSpec {
            slug: "booking-conflict",
            title: "Booking Conflict",
            topic_slug: "business-logic",
            difficulty: "medium",
            kind: "business",
            estimated_minutes: 15,
            function_signature: "hasBookingConflict(bookings)",
            statement: "Diberikan array jadwal ruang rapat `bookings` berisi pasangan `[start, end]` dengan interval half-open `[start, end)` (`start < end`). Jadwal yang hanya bersentuhan di ujung (misal `[9, 10]` dan `[10, 11]`) **tidak** bentrok. Kembalikan `true` jika ada minimal dua jadwal yang saling tumpang tindih.",
            constraints: "0 <= bookings.length <= 50000; integer start < end.",
            examples: json!([
                { "input": "bookings = [[10, 12], [9, 10], [12, 14]]", "output": "false" },
                { "input": "bookings = [[9, 11], [10, 12]]", "output": "true" }
            ]),
            starter_code: "function hasBookingConflict(bookings) {\n    return false;\n}\n",
            hint_levels: make_hints(
                "Urutkan jadwal berdasarkan waktu mulai (`start`) terlebih dahulu.",
                "Setelah terurut, cukup periksa apakah `current.start < previous.end`.",
                "Sort salinan `bookings` berdasarkan `a[0] - b[0]`. Loop `i = 1..n-1`: jika `sorted[i][0] < sorted[i - 1][1]` return true."
            ),
            editorial: make_editorial(
                "Mengurutkan interval berdasarkan waktu mulai membuat deteksi bentrok cukup membandingkan jadwal bersebelahan dalam O(n log n).",
                "Waktu O(n log n), ruang O(n).",
                "Memakai `<=` menganggap jadwal bersebelahan `[9, 10)` dan `[10, 11)` sebagai bentrok.",
                "function hasBookingConflict(bookings) {\n    const sorted = [...bookings].sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n    for (let i = 1; i < sorted.length; i++) {\n        if (sorted[i][0] < sorted[i - 1][1]) return true;\n    }\n    return false;\n}"
            ),
            reference_code: "function hasBookingConflict(bookings) {\n    const sorted = [...bookings].sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n    for (let i = 1; i < sorted.length; i++) {\n        if (sorted[i][0] < sorted[i - 1][1]) return true;\n    }\n    return false;\n}",
            known_wrong_label: "Memakai <= sehingga interval bersebelahan bentrok",
            known_wrong_code: "function hasBookingConflict(bookings) {\n    const sorted = [...bookings].sort((a, b) => a[0] - b[0]);\n    for (let i = 1; i < sorted.length; i++) if (sorted[i][0] <= sorted[i - 1][1]) return true;\n    return false;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[[10,12],[9,10],[12,14]]]", expected_json: "false", category: "adjacent" },
                CaseSpec { visibility: "public", input_json: "[[[9,11],[10,12]]]", expected_json: "true", category: "overlap" },
                CaseSpec { visibility: "hidden", input_json: "[[]]", expected_json: "false", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[[1,5],[2,3]]]", expected_json: "true", category: "nested" },
            ],
        },
        ChallengeSpec {
            slug: "fix-infinite-loop",
            title: "Fix Infinite Loop",
            topic_slug: "debugging",
            difficulty: "beginner",
            kind: "debugging",
            estimated_minutes: 10,
            function_signature: "countdown(start)",
            statement: "Fungsi `countdown(start)` seharusnya mengembalikan array hitungan mundur dari `start` sampai `0` (inklusif). Jika `start < 0`, kembalikan `[]`.\n\nKode awal di editor memiliki bug yang menyebabkan infinite loop. Perbaiki logikanya agar berhenti dengan benar.",
            constraints: "-100 <= start <= 1000, bilangan bulat.",
            examples: json!([
                { "input": "start = 3", "output": "[3, 2, 1, 0]" },
                { "input": "start = -2", "output": "[]" }
            ]),
            starter_code: "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    let current = start;\n    while (current >= 0) {\n        result.push(current);\n        // Bug: nilai current tidak bergerak menuju 0\n        current = current + 1;\n    }\n    return result;\n}\n",
            hint_levels: make_hints(
                "Amati arah perubahan `current` terhadap kondisi berhenti `current >= 0`.",
                "Kurangi `current` sebesar 1 pada setiap iterasi, bukan ditambah.",
                "Ubah `current = current + 1;` menjadi `current = current - 1;`."
            ),
            editorial: make_editorial(
                "Mengubah increment menjadi decrement membuat variabel loop selalu konvergen menuju kondisi terminasi.",
                "Waktu O(start), ruang O(start).",
                "Mengubah kondisi menjadi `current > 0` menyebabkan angka 0 terlewat.",
                "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    for (let current = start; current >= 0; current--) result.push(current);\n    return result;\n}"
            ),
            reference_code: "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    for (let current = start; current >= 0; current--) result.push(current);\n    return result;\n}",
            known_wrong_label: "Off-by-one tidak menyertakan 0",
            known_wrong_code: "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    for (let current = start; current > 0; current--) result.push(current);\n    return result;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[3]", expected_json: "[3,2,1,0]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[-2]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "[0]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[5]", expected_json: "[5,4,3,2,1,0]", category: "normal" },
            ],
        },
    ]
}
