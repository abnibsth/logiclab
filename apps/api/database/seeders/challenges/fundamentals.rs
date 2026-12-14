use serde_json::json;

use super::{CaseSpec, ChallengeSpec, make_editorial, make_hints};

pub fn challenges() -> Vec<ChallengeSpec> {
    vec![
        ChallengeSpec {
            slug: "odd-or-even",
            title: "Odd or Even",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "oddOrEven(n)",
            statement: "Tulis fungsi `oddOrEven(n)` yang menerima sebuah bilangan bulat bertanda (positif, nol, atau negatif) dan mengembalikan `\"even\"` jika `n` genap, atau `\"odd\"` jika `n` ganjil.",
            constraints: "-10^9 <= n <= 10^9, n bilangan bulat. Nol (0) termasuk genap.",
            examples: json!([
                { "input": "n = 4", "output": "\"even\"", "explanation": "4 habis dibagi 2." },
                { "input": "n = -3", "output": "\"odd\"", "explanation": "-3 tidak habis dibagi 2." }
            ]),
            starter_code: "function oddOrEven(n) {\n    // Tulis solusi kamu di sini\n    return 'even';\n}\n",
            hint_levels: make_hints(
                "Perhatikan hasil operator `%` di JavaScript untuk bilangan negatif: `-3 % 2` adalah `-1`.",
                "Periksa kondisi genap dengan `n % 2 === 0`.",
                "Kembalikan `n % 2 === 0 ? 'even' : 'odd'`."
            ),
            editorial: make_editorial(
                "Mengecek `n % 2 === 0` bekerja konsisten untuk angka positif, nol, dan negatif.",
                "Waktu O(1), ruang O(1).",
                "Mengecek `n % 2 === 1` gagal untuk bilangan ganjil negatif seperti -3.",
                "function oddOrEven(n) {\n    return n % 2 === 0 ? 'even' : 'odd';\n}"
            ),
            reference_code: "function oddOrEven(n) {\n    return n % 2 === 0 ? 'even' : 'odd';\n}",
            known_wrong_label: "Memeriksa n % 2 === 1",
            known_wrong_code: "function oddOrEven(n) {\n    return n % 2 === 1 ? 'odd' : 'even';\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[4]", expected_json: "\"even\"", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[-3]", expected_json: "\"odd\"", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "\"even\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[-8]", expected_json: "\"even\"", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[999999999]", expected_json: "\"odd\"", category: "large" },
            ],
        },
        ChallengeSpec {
            slug: "fizzbuzz",
            title: "FizzBuzz",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "fizzBuzz(n)",
            statement: "Tulis fungsi `fizzBuzz(n)` yang mengembalikan array berisi `n` string untuk setiap angka `i` dari `1` sampai `n`.\n\nAturan:\n- `\"FizzBuzz\"` jika `i` habis dibagi 3 dan 5.\n- `\"Fizz\"` jika `i` hanya habis dibagi 3.\n- `\"Buzz\"` jika `i` hanya habis dibagi 5.\n- String desimal dari `i` untuk selainnya.",
            constraints: "0 <= n <= 1000, n bilangan bulat. Jika n = 0, kembalikan [].",
            examples: json!([
                { "input": "n = 5", "output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]", "explanation": "3 menjadi Fizz dan 5 menjadi Buzz." },
                { "input": "n = 0", "output": "[]", "explanation": "Rentang 1..0 kosong." }
            ]),
            starter_code: "function fizzBuzz(n) {\n    // Tulis solusi kamu di sini\n    return [];\n}\n",
            hint_levels: make_hints(
                "Cek angka yang habis dibagi 3 dan 5 sekaligus seperti 15 dan 30.",
                "Evaluasi kondisi gabungan `i % 15 === 0` sebelum kondisi 3 atau 5.",
                "Loop `i = 1..=n`, push \"FizzBuzz\" / \"Fizz\" / \"Buzz\" / `String(i)`."
            ),
            editorial: make_editorial(
                "Iterasi 1..n dan evaluasi kelipatan 15 sebelum kelipatan 3 dan 5.",
                "Waktu O(n), ruang output O(n).",
                "Menempatkan `i % 3 === 0` lebih dulu menyebabkan 15 tercetak sebagai \"Fizz\".",
                "function fizzBuzz(n) {\n    const res = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 15 === 0) res.push('FizzBuzz');\n        else if (i % 3 === 0) res.push('Fizz');\n        else if (i % 5 === 0) res.push('Buzz');\n        else res.push(String(i));\n    }\n    return res;\n}"
            ),
            reference_code: "function fizzBuzz(n) {\n    const res = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 15 === 0) res.push('FizzBuzz');\n        else if (i % 3 === 0) res.push('Fizz');\n        else if (i % 5 === 0) res.push('Buzz');\n        else res.push(String(i));\n    }\n    return res;\n}",
            known_wrong_label: "Urutan cabang modulo salah",
            known_wrong_code: "function fizzBuzz(n) {\n    const res = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 3 === 0) res.push('Fizz');\n        else if (i % 5 === 0) res.push('Buzz');\n        else if (i % 15 === 0) res.push('FizzBuzz');\n        else res.push(String(i));\n    }\n    return res;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[5]", expected_json: "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[0]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[1]", expected_json: "[\"1\"]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[3]", expected_json: "[\"1\",\"2\",\"Fizz\"]", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[15]", expected_json: "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]", category: "combined_divisors" },
                CaseSpec { visibility: "hidden", input_json: "[30]", expected_json: "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\",\"16\",\"17\",\"Fizz\",\"19\",\"Buzz\",\"Fizz\",\"22\",\"23\",\"Fizz\",\"Buzz\",\"26\",\"Fizz\",\"28\",\"29\",\"FizzBuzz\"]", category: "combined_divisors" },
            ],
        },
        ChallengeSpec {
            slug: "fibonacci-sequence",
            title: "Fibonacci Sequence",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "fibonacci(n)",
            statement: "Tulis fungsi `fibonacci(n)` yang mengembalikan array berisi `n` suku pertama deret Fibonacci, dimulai dari `0, 1, 1, 2, 3, 5, ...`.",
            constraints: "0 <= n <= 50. Untuk n = 0 kembalikan [], n = 1 kembalikan [0].",
            examples: json!([
                { "input": "n = 6", "output": "[0, 1, 1, 2, 3, 5]" },
                { "input": "n = 1", "output": "[0]" }
            ]),
            starter_code: "function fibonacci(n) {\n    // Kembalikan n suku pertama Fibonacci\n    return [];\n}\n",
            hint_levels: make_hints(
                "Tangani kasus batas n = 0 dan n = 1 terlebih dahulu.",
                "Gunakan iterasi dengan array hasil agar berjalan dalam O(n).",
                "Jika n <= 0 return []; jika n === 1 return [0]. Mulai res = [0, 1], loop sampai panjang n dengan `res[i-1] + res[i-2]`."
            ),
            editorial: make_editorial(
                "Pendekatan iteratif membangun deret dari dua suku awal tanpa overhead rekursi eksponensial.",
                "Waktu O(n), ruang O(n).",
                "Lupa menangani n = 0 atau n = 1 menyebabkan panjang array melebihi n.",
                "function fibonacci(n) {\n    if (n <= 0) return [];\n    if (n === 1) return [0];\n    const res = [0, 1];\n    for (let i = 2; i < n; i++) res.push(res[i - 1] + res[i - 2]);\n    return res;\n}"
            ),
            reference_code: "function fibonacci(n) {\n    if (n <= 0) return [];\n    if (n === 1) return [0];\n    const res = [0, 1];\n    for (let i = 2; i < n; i++) res.push(res[i - 1] + res[i - 2]);\n    return res;\n}",
            known_wrong_label: "Lupa kasus n = 1",
            known_wrong_code: "function fibonacci(n) {\n    const res = [0, 1];\n    for (let i = 2; i < n; i++) res.push(res[i - 1] + res[i - 2]);\n    return res;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[6]", expected_json: "[0,1,1,2,3,5]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[1]", expected_json: "[0]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[2]", expected_json: "[0,1]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[10]", expected_json: "[0,1,1,2,3,5,8,13,21,34]", category: "normal" },
            ],
        },
        ChallengeSpec {
            slug: "prime-number",
            title: "Prime Number",
            topic_slug: "fundamentals",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "isPrime(n)",
            statement: "Tulis fungsi `isPrime(n)` yang mengembalikan `true` jika bilangan bulat `n` adalah bilangan prima, dan `false` jika bukan.",
            constraints: "-10^6 <= n <= 10^9. Bilangan kurang dari 2 bukan prima.",
            examples: json!([
                { "input": "n = 7", "output": "true" },
                { "input": "n = 1", "output": "false" }
            ]),
            starter_code: "function isPrime(n) {\n    return false;\n}\n",
            hint_levels: make_hints(
                "Semua bilangan <= 1 bukan prima. Angka 2 adalah satu-satunya prima genap.",
                "Cukup uji pembagi hingga akar kuadrat `i * i <= n`.",
                "Tolak n < 2. Jika n === 2 return true; jika n % 2 === 0 return false; loop i = 3, i*i <= n, i += 2."
            ),
            editorial: make_editorial(
                "Jika n memiliki faktor lebih besar dari sqrt(n), pasti ada pasangan faktornya yang <= sqrt(n).",
                "Waktu O(sqrt(n)), ruang O(1).",
                "Menganggap 1 atau bilangan negatif sebagai prima.",
                "function isPrime(n) {\n    if (n < 2) return false;\n    if (n === 2) return true;\n    if (n % 2 === 0) return false;\n    for (let i = 3; i * i <= n; i += 2) {\n        if (n % i === 0) return false;\n    }\n    return true;\n}"
            ),
            reference_code: "function isPrime(n) {\n    if (n < 2) return false;\n    if (n === 2) return true;\n    if (n % 2 === 0) return false;\n    for (let i = 3; i * i <= n; i += 2) {\n        if (n % i === 0) return false;\n    }\n    return true;\n}",
            known_wrong_label: "Menganggap 1 adalah prima",
            known_wrong_code: "function isPrime(n) {\n    if (n <= 0) return false;\n    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;\n    return true;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[7]", expected_json: "true", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[1]", expected_json: "false", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[2]", expected_json: "true", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[-7]", expected_json: "false", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[49]", expected_json: "false", category: "square" },
                CaseSpec { visibility: "hidden", input_json: "[97]", expected_json: "true", category: "normal" },
            ],
        },
        ChallengeSpec {
            slug: "factorial",
            title: "Factorial",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "factorial(n)",
            statement: "Tulis fungsi `factorial(n)` yang mengembalikan nilai faktorial `n!` untuk bilangan bulat non-negatif `n`. Berdasarkan definisi, `0! = 1`.",
            constraints: "0 <= n <= 18 (hasil selalu berada dalam batas safe integer JavaScript).",
            examples: json!([
                { "input": "n = 5", "output": "120" },
                { "input": "n = 0", "output": "1" }
            ]),
            starter_code: "function factorial(n) {\n    return 1;\n}\n",
            hint_levels: make_hints(
                "0! dan 1! keduanya bernilai 1.",
                "Kalikan akumulator mulai dari 1 untuk setiap angka dari 2 hingga n.",
                "let acc = 1; for (let i = 2; i <= n; i++) acc *= i; return acc;"
            ),
            editorial: make_editorial(
                "Perkalian iteratif dari 2 sampai n menghindari batas stack dan otomatis menangani n = 0.",
                "Waktu O(n), ruang O(1).",
                "Mengembalikan 0 saat n = 0.",
                "function factorial(n) {\n    let acc = 1;\n    for (let i = 2; i <= n; i++) acc *= i;\n    return acc;\n}"
            ),
            reference_code: "function factorial(n) {\n    let acc = 1;\n    for (let i = 2; i <= n; i++) acc *= i;\n    return acc;\n}",
            known_wrong_label: "0! mengembalikan 0",
            known_wrong_code: "function factorial(n) {\n    if (n === 0) return 0;\n    let acc = 1;\n    for (let i = 2; i <= n; i++) acc *= i;\n    return acc;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[5]", expected_json: "120", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[0]", expected_json: "1", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[1]", expected_json: "1", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[10]", expected_json: "3628800", category: "normal" },
            ],
        },
        ChallengeSpec {
            slug: "reverse-number",
            title: "Reverse Number",
            topic_slug: "fundamentals",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "reverseNumber(n)",
            statement: "Tulis fungsi `reverseNumber(n)` yang membalik urutan digit bilangan bulat `n`. Pertahankan tanda negatif jika ada, dan hilangkan angka nol di depan hasil.",
            constraints: "-10^9 <= n <= 10^9, n bilangan bulat.",
            examples: json!([
                { "input": "n = 1230", "output": "321" },
                { "input": "n = -450", "output": "-54" }
            ]),
            starter_code: "function reverseNumber(n) {\n    return 0;\n}\n",
            hint_levels: make_hints(
                "Simpan tanda negatif di awal, lalu proses nilai absolutnya.",
                "Ambil digit terakhir dengan `x % 10` dan geser dengan `Math.floor(x / 10)`.",
                "sign = n < 0 ? -1 : 1; x = Math.abs(n); rev = 0; while (x > 0) { rev = rev * 10 + (x % 10); x = Math.floor(x / 10); } return rev === 0 ? 0 : sign * rev;"
            ),
            editorial: make_editorial(
                "Membangun angka terbalik lewat modulo 10 otomatis membuang nol di akhir input sambil menjaga tanda.",
                "Waktu O(log10 |n|), ruang O(1).",
                "Mengembalikan `-0` saat memproses 0 atau kehilangan tanda minus.",
                "function reverseNumber(n) {\n    const sign = n < 0 ? -1 : 1;\n    let x = Math.abs(n);\n    let rev = 0;\n    while (x > 0) {\n        rev = rev * 10 + (x % 10);\n        x = Math.floor(x / 10);\n    }\n    return rev === 0 ? 0 : sign * rev;\n}"
            ),
            reference_code: "function reverseNumber(n) {\n    const sign = n < 0 ? -1 : 1;\n    let x = Math.abs(n);\n    let rev = 0;\n    while (x > 0) {\n        rev = rev * 10 + (x % 10);\n        x = Math.floor(x / 10);\n    }\n    return rev === 0 ? 0 : sign * rev;\n}",
            known_wrong_label: "Menghilangkan tanda negatif",
            known_wrong_code: "function reverseNumber(n) {\n    return Number(String(Math.abs(n)).split('').reverse().join(''));\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[1230]", expected_json: "321", category: "trailing_zero" },
                CaseSpec { visibility: "public", input_json: "[-450]", expected_json: "-54", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "0", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[1000]", expected_json: "1", category: "trailing_zero" },
                CaseSpec { visibility: "hidden", input_json: "[-7]", expected_json: "-7", category: "negative" },
            ],
        },
        ChallengeSpec {
            slug: "sum-of-digits",
            title: "Sum of Digits",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "sumOfDigits(n)",
            statement: "Tulis fungsi `sumOfDigits(n)` yang menjumlahkan seluruh digit dari nilai absolut bilangan bulat `n`.",
            constraints: "-10^9 <= n <= 10^9, n bilangan bulat.",
            examples: json!([
                { "input": "n = 1234", "output": "10" },
                { "input": "n = -905", "output": "14" }
            ]),
            starter_code: "function sumOfDigits(n) {\n    return 0;\n}\n",
            hint_levels: make_hints(
                "Ubah input menjadi nilai non-negatif dengan `Math.abs(n)` terlebih dahulu.",
                "Ambil digit satuan lewat `x % 10`, tambahkan ke total, lalu bagi 10 dibulatkan ke bawah.",
                "let x = Math.abs(n), sum = 0; while (x > 0) { sum += x % 10; x = Math.floor(x / 10); } return sum;"
            ),
            editorial: make_editorial(
                "Ekstraksi digit aritmetika menjumlahkan setiap digit dalam satu lintasan tanpa konversi string.",
                "Waktu O(log10 |n|), ruang O(1).",
                "Lupa memakai `Math.abs` menyebabkan digit negatif atau karakter '-' masuk ke perhitungan.",
                "function sumOfDigits(n) {\n    let x = Math.abs(n);\n    let sum = 0;\n    while (x > 0) {\n        sum += x % 10;\n        x = Math.floor(x / 10);\n    }\n    return sum;\n}"
            ),
            reference_code: "function sumOfDigits(n) {\n    let x = Math.abs(n);\n    let sum = 0;\n    while (x > 0) {\n        sum += x % 10;\n        x = Math.floor(x / 10);\n    }\n    return sum;\n}",
            known_wrong_label: "Tidak menangani bilangan negatif",
            known_wrong_code: "function sumOfDigits(n) {\n    let x = n, sum = 0;\n    while (x > 0) { sum += x % 10; x = Math.floor(x / 10); }\n    return sum;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[1234]", expected_json: "10", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[-905]", expected_json: "14", category: "negative" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "0", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[999999]", expected_json: "54", category: "large" },
            ],
        },
        ChallengeSpec {
            slug: "leap-year",
            title: "Leap Year",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "isLeapYear(year)",
            statement: "Tulis fungsi `isLeapYear(year)` yang mengembalikan `true` jika `year` adalah tahun kabisat kalender Gregorian, dan `false` jika bukan.\n\nAturan: habis dibagi 400, atau habis dibagi 4 tetapi tidak habis dibagi 100.",
            constraints: "1 <= year <= 9999, bilangan bulat.",
            examples: json!([
                { "input": "year = 2024", "output": "true" },
                { "input": "year = 1900", "output": "false" }
            ]),
            starter_code: "function isLeapYear(year) {\n    return false;\n}\n",
            hint_levels: make_hints(
                "Tahun abad seperti 1900 bukan kabisat, kecuali habis dibagi 400 seperti 2000.",
                "Gabungkan dua kondisi boolean dengan operator `||` dan `&&`.",
                "return year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);"
            ),
            editorial: make_editorial(
                "Ekspresi boolean tunggal menangkap aturan kabisat Gregorian termasuk pengecualian abad.",
                "Waktu O(1), ruang O(1).",
                "Hanya memeriksa `year % 4 === 0` gagal pada tahun 1900 dan 2100.",
                "function isLeapYear(year) {\n    return year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);\n}"
            ),
            reference_code: "function isLeapYear(year) {\n    return year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);\n}",
            known_wrong_label: "Lupa pengecualian abad 100",
            known_wrong_code: "function isLeapYear(year) {\n    return year % 4 === 0;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[2024]", expected_json: "true", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[1900]", expected_json: "false", category: "century" },
                CaseSpec { visibility: "hidden", input_json: "[2000]", expected_json: "true", category: "century" },
                CaseSpec { visibility: "hidden", input_json: "[2023]", expected_json: "false", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[2100]", expected_json: "false", category: "century" },
            ],
        },
        ChallengeSpec {
            slug: "number-pattern",
            title: "Number Pattern",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "numberPattern(rows)",
            statement: "Tulis fungsi `numberPattern(rows)` yang mengembalikan array string pola angka segitiga. Baris ke-`r` (1-indexed) berisi angka `1` sampai `r` dipisahkan oleh satu spasi tanpa spasi di akhir baris.",
            constraints: "0 <= rows <= 50. Jika rows = 0 kembalikan [].",
            examples: json!([
                { "input": "rows = 3", "output": "[\"1\", \"1 2\", \"1 2 3\"]" },
                { "input": "rows = 0", "output": "[]" }
            ]),
            starter_code: "function numberPattern(rows) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Setiap baris bisa dibuat dengan menggabungkan array angka memakai `.join(' ')`.",
                "Gunakan loop luar untuk baris 1..rows dan loop dalam 1..r.",
                "Untuk r = 1..=rows: kumpulkan 1..=r ke array sementara lalu push `line.join(' ')`."
            ),
            editorial: make_editorial(
                "Memakai `.join(' ')` menjamin tidak ada trailing space pada akhir tiap string baris.",
                "Waktu O(rows^2), ruang output O(rows^2).",
                "Menambahkan spasi setelah setiap angka meninggalkan spasi ekstra di ujung string.",
                "function numberPattern(rows) {\n    const result = [];\n    for (let r = 1; r <= rows; r++) {\n        const nums = [];\n        for (let c = 1; c <= r; c++) nums.push(String(c));\n        result.push(nums.join(' '));\n    }\n    return result;\n}"
            ),
            reference_code: "function numberPattern(rows) {\n    const result = [];\n    for (let r = 1; r <= rows; r++) {\n        const nums = [];\n        for (let c = 1; c <= r; c++) nums.push(String(c));\n        result.push(nums.join(' '));\n    }\n    return result;\n}",
            known_wrong_label: "Ada trailing space",
            known_wrong_code: "function numberPattern(rows) {\n    const result = [];\n    for (let r = 1; r <= rows; r++) {\n        let s = '';\n        for (let c = 1; c <= r; c++) s += c + ' ';\n        result.push(s);\n    }\n    return result;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[3]", expected_json: "[\"1\",\"1 2\",\"1 2 3\"]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[0]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[1]", expected_json: "[\"1\"]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[4]", expected_json: "[\"1\",\"1 2\",\"1 2 3\",\"1 2 3 4\"]", category: "normal" },
            ],
        },
        ChallengeSpec {
            slug: "star-pyramid",
            title: "Star Pyramid",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "starPyramid(height)",
            statement: "Tulis fungsi `starPyramid(height)` yang mengembalikan array string piramida bintang rata tengah setinggi `height` baris. Baris ke-`r` (1-indexed) memiliki `height - r` spasi di kiri diikuti `2 * r - 1` karakter `*`, tanpa spasi di sisi kanan.",
            constraints: "0 <= height <= 50. Jika height = 0 kembalikan [].",
            examples: json!([
                { "input": "height = 3", "output": "[\"  *\", \" ***\", \"*****\"]" },
                { "input": "height = 1", "output": "[\"*\"]" }
            ]),
            starter_code: "function starPyramid(height) {\n    return [];\n}\n",
            hint_levels: make_hints(
                "Hitung jumlah spasi kiri dan jumlah bintang sebagai fungsi dari nomor baris `r`.",
                "Spasi kiri = `height - r`, jumlah bintang = `2 * r - 1`.",
                "Untuk r = 1..=height, push `' '.repeat(height - r) + '*'.repeat(2 * r - 1)`."
            ),
            editorial: make_editorial(
                "Setiap baris dibentuk deterministik tanpa spasi kanan dengan `String.prototype.repeat`.",
                "Waktu O(height^2), ruang output O(height^2).",
                "Menambahkan spasi kanan membuat string tidak cocok dengan kontrak tanpa trailing space.",
                "function starPyramid(height) {\n    const lines = [];\n    for (let r = 1; r <= height; r++) {\n        lines.push(' '.repeat(height - r) + '*'.repeat(2 * r - 1));\n    }\n    return lines;\n}"
            ),
            reference_code: "function starPyramid(height) {\n    const lines = [];\n    for (let r = 1; r <= height; r++) {\n        lines.push(' '.repeat(height - r) + '*'.repeat(2 * r - 1));\n    }\n    return lines;\n}",
            known_wrong_label: "Menambahkan spasi di sisi kanan",
            known_wrong_code: "function starPyramid(height) {\n    const lines = [];\n    for (let r = 1; r <= height; r++) {\n        const pad = ' '.repeat(height - r);\n        lines.push(pad + '*'.repeat(2 * r - 1) + pad);\n    }\n    return lines;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[3]", expected_json: "[\"  *\",\" ***\",\"*****\"]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[1]", expected_json: "[\"*\"]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[4]", expected_json: "[\"   *\",\"  ***\",\" *****\",\"*******\"]", category: "normal" },
            ],
        },
    ]
}
