use laravel::db::seeder;
use laravel::model::create;
use serde_json::{Value, json};

use crate::models::{
    Challenge, ChallengeTopic, ChallengeVersion, LanguageTemplate, ReferenceSolution, TestCase,
    Topic,
};

struct TopicSpec {
    slug: &'static str,
    name: &'static str,
    description: &'static str,
    display_order: i32,
    prerequisites: Value,
}

struct CaseSpec {
    visibility: &'static str,
    input_json: &'static str,
    expected_json: &'static str,
    category: &'static str,
}

struct ChallengeSpec {
    slug: &'static str,
    title: &'static str,
    topic_slug: &'static str,
    difficulty: &'static str,
    kind: &'static str,
    estimated_minutes: i32,
    function_signature: &'static str,
    statement: &'static str,
    constraints: &'static str,
    examples: Value,
    starter_code: &'static str,
    hint_levels: Value,
    editorial: Value,
    reference_code: &'static str,
    known_wrong_label: &'static str,
    known_wrong_code: &'static str,
    cases: Vec<CaseSpec>,
}

#[seeder]
pub async fn curriculum() -> laravel::Result<()> {
    let topic_specs = [
        TopicSpec {
            slug: "fundamentals",
            name: "Dasar Logika & Fungsi",
            description: "Percabangan, perulangan, aritmetika integer, dan kontrak fungsi murni.",
            display_order: 1,
            prerequisites: json!([]),
        },
        TopicSpec {
            slug: "strings",
            name: "String & Frekuensi Karakter",
            description: "Normalisasi teks ASCII, pencocokan pola, dan penghitungan frekuensi.",
            display_order: 2,
            prerequisites: json!(["fundamentals"]),
        },
        TopicSpec {
            slug: "arrays-hashing",
            name: "Array & Hash Map",
            description: "Pencarian pasangan nilai, kompleksitas waktu O(n), dan indeks batas.",
            display_order: 3,
            prerequisites: json!(["fundamentals"]),
        },
        TopicSpec {
            slug: "business-logic",
            name: "Logika Bisnis Backend",
            description: "Aturan diskon, validasi stok, aritmetika rupiah integer, dan batas kondisi.",
            display_order: 4,
            prerequisites: json!(["fundamentals", "arrays-hashing"]),
        },
        TopicSpec {
            slug: "debugging",
            name: "Debugging & Perbaikan Kode",
            description: "Membaca kode yang sudah ada, menemukan cacat logika, dan memperbaikinya tanpa merusak kontrak.",
            display_order: 5,
            prerequisites: json!(["fundamentals"]),
        },
    ];

    for spec in topic_specs {
        Topic::first_or_create(
            Topic::slug.eq(spec.slug),
            create!(Topic {
                name: spec.name,
                description: spec.description,
                display_order: spec.display_order,
                prerequisites: spec.prerequisites,
                ..
            }),
        )
        .await?;
    }

    for spec in challenge_specs() {
        seed_challenge(spec).await?;
    }

    Ok(())
}

async fn seed_challenge(spec: ChallengeSpec) -> laravel::Result<()> {
    let challenge = Challenge::first_or_create(
        Challenge::slug.eq(spec.slug),
        create!(Challenge { .. }),
    )
    .await?;

    let existing_version = ChallengeVersion::query()
        .filter(ChallengeVersion::challenge_id.eq(challenge.id) & ChallengeVersion::version.eq(1))
        .first()
        .await?;

    if existing_version.is_some() {
        return Ok(());
    }

    let version = create!(ChallengeVersion {
        challenge_id: challenge.id,
        version: 1,
        title: spec.title,
        locale: "id",
        difficulty: spec.difficulty,
        kind: spec.kind,
        estimated_minutes: spec.estimated_minutes,
        statement: spec.statement,
        constraints: spec.constraints,
        examples: spec.examples,
        function_signature: spec.function_signature,
        comparison_mode: "json_exact",
        runtime_limits: json!({
            "cpu_ms": 2000,
            "wall_ms": 5000,
            "memory_kb": 262144,
            "output_bytes": 65536
        }),
        hint_levels: spec.hint_levels,
        editorial: Some(spec.editorial),
        status: "published",
        published_at: laravel::now(),
    })
    .await?;

    if let Some(topic) = Topic::first_where(Topic::slug.eq(spec.topic_slug)).await? {
        create!(ChallengeTopic {
            challenge_version_id: version.id,
            topic_id: topic.id,
        })
        .await?;
    }

    create!(LanguageTemplate {
        challenge_version_id: version.id,
        language: "javascript",
        filename: "solution.js",
        starter_code: spec.starter_code,
        pinned_runtime: "node-22",
    })
    .await?;

    for (idx, case) in spec.cases.into_iter().enumerate() {
        create!(TestCase {
            challenge_version_id: version.id,
            visibility: case.visibility,
            input_json: case.input_json,
            expected_json: case.expected_json,
            weight: 1,
            mandatory: true,
            display_order: (idx + 1) as i32,
            category: case.category,
        })
        .await?;
    }

    create!(ReferenceSolution {
        challenge_version_id: version.id,
        language: "javascript",
        kind: "reference",
        label: "Solusi referensi",
        code: spec.reference_code,
    })
    .await?;

    create!(ReferenceSolution {
        challenge_version_id: version.id,
        language: "javascript",
        kind: "known_wrong",
        label: spec.known_wrong_label,
        code: spec.known_wrong_code,
    })
    .await?;

    Ok(())
}

fn challenge_specs() -> Vec<ChallengeSpec> {
    vec![
        ChallengeSpec {
            slug: "fizzbuzz",
            title: "FizzBuzz",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "fizzBuzz(n)",
            statement: "Tulis fungsi `fizzBuzz(n)` yang mengembalikan array berisi `n` string untuk setiap angka `i` dari `1` sampai `n`.\n\nAturan untuk setiap angka `i`:\n- Kembalikan `\"FizzBuzz\"` jika `i` habis dibagi 3 dan 5.\n- Kembalikan `\"Fizz\"` jika `i` hanya habis dibagi 3.\n- Kembalikan `\"Buzz\"` jika `i` hanya habis dibagi 5.\n- Selain itu, kembalikan angka `i` sebagai string desimal.\n\nJangan mencetak ke console; cukup kembalikan array hasil.",
            constraints: "0 <= n <= 1000, n adalah bilangan bulat. Jika n = 0, kembalikan array kosong [].",
            examples: json!([
                {
                    "input": "n = 5",
                    "output": "[\"1\", \"2\", \"Fizz\", \"4\", \"Buzz\"]",
                    "explanation": "Angka 3 menjadi Fizz dan angka 5 menjadi Buzz."
                },
                {
                    "input": "n = 0",
                    "output": "[]",
                    "explanation": "Tidak ada angka pada rentang 1..0."
                }
            ]),
            starter_code: "function fizzBuzz(n) {\n    // Tulis solusi kamu di sini\n    return [];\n}\n",
            hint_levels: json!([
                { "level": 1, "title": "Klarifikasi aturan", "body": "Periksa urutan kondisi untuk angka yang habis dibagi 3 dan 5 sekaligus, misalnya 15." },
                { "level": 2, "title": "Teknik", "body": "Gunakan operator modulo (`i % 3 === 0` dan `i % 5 === 0`) di dalam perulangan dari 1 sampai n." },
                { "level": 3, "title": "Pseudocode", "body": "Siapkan array `result = []`. Untuk `i = 1..=n`: jika `i % 15 === 0` push \"FizzBuzz\", else if `i % 3 === 0` push \"Fizz\", else if `i % 5 === 0` push \"Buzz\", else push `String(i)`." }
            ]),
            editorial: json!({
                "summary": "Iterasi dari 1 sampai n dan evaluasi kondisi gabungan (habis dibagi 15) sebelum kondisi satuan 3 atau 5.",
                "complexity": "Waktu O(n), ruang output O(n).",
                "pitfalls": "Menempatkan pengecekan `i % 3 === 0` sebelum `i % 15 === 0` menyebabkan angka 15 menghasilkan \"Fizz\" alih-alih \"FizzBuzz\".",
                "reference_code": "function fizzBuzz(n) {\n    const result = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 15 === 0) result.push('FizzBuzz');\n        else if (i % 3 === 0) result.push('Fizz');\n        else if (i % 5 === 0) result.push('Buzz');\n        else result.push(String(i));\n    }\n    return result;\n}"
            }),
            reference_code: "function fizzBuzz(n) {\n    const result = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 15 === 0) result.push('FizzBuzz');\n        else if (i % 3 === 0) result.push('Fizz');\n        else if (i % 5 === 0) result.push('Buzz');\n        else result.push(String(i));\n    }\n    return result;\n}",
            known_wrong_label: "Urutan cabang modulo salah",
            known_wrong_code: "function fizzBuzz(n) {\n    const result = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 3 === 0) result.push('Fizz');\n        else if (i % 5 === 0) result.push('Buzz');\n        else if (i % 15 === 0) result.push('FizzBuzz');\n        else result.push(String(i));\n    }\n    return result;\n}",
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
            slug: "odd-or-even",
            title: "Odd or Even",
            topic_slug: "fundamentals",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "oddOrEven(n)",
            statement: "Tulis fungsi `oddOrEven(n)` yang menerima sebuah bilangan bulat bertanda (positif, nol, atau negatif) dan mengembalikan `\"even\"` jika `n` genap, atau `\"odd\"` jika `n` ganjil.",
            constraints: "-10^9 <= n <= 10^9, n adalah bilangan bulat. Nol (0) termasuk genap.",
            examples: json!([
                { "input": "n = 4", "output": "\"even\"", "explanation": "4 habis dibagi 2." },
                { "input": "n = -3", "output": "\"odd\"", "explanation": "-3 tidak habis dibagi 2." }
            ]),
            starter_code: "function oddOrEven(n) {\n    // Tulis solusi kamu di sini\n    return 'even';\n}\n",
            hint_levels: json!([
                { "level": 1, "title": "Klarifikasi angka negatif", "body": "Perhatikan perilaku operator `%` di JavaScript saat `n` bernilai negatif: `-3 % 2` menghasilkan `-1`, bukan `1`." },
                { "level": 2, "title": "Teknik", "body": "Cek `n % 2 === 0` untuk bilangan genap, lalu sisanya pasti ganjil." },
                { "level": 3, "title": "Pseudocode", "body": "Kembalikan `n % 2 === 0 ? \"even\" : \"odd\"`." }
            ]),
            editorial: json!({
                "summary": "Memeriksa `n % 2 === 0` aman untuk bilangan positif, nol, dan negatif karena sisa bagi 0 selalu bernilai 0.",
                "complexity": "Waktu O(1), ruang O(1).",
                "pitfalls": "Memeriksa `n % 2 === 1` gagal pada bilangan ganjil negatif seperti -3 karena hasil `-3 % 2` di JavaScript adalah -1.",
                "reference_code": "function oddOrEven(n) {\n    return n % 2 === 0 ? 'even' : 'odd';\n}"
            }),
            reference_code: "function oddOrEven(n) {\n    return n % 2 === 0 ? 'even' : 'odd';\n}",
            known_wrong_label: "Memeriksa n % 2 === 1 (gagal di negatif)",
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
            slug: "two-sum",
            title: "Two Sum",
            topic_slug: "arrays-hashing",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 15,
            function_signature: "twoSum(nums, target)",
            statement: "Diberikan array bilangan bulat `nums` dan integer `target`, kembalikan dua indeks berbeda `[i, j]` dalam urutan menaik (`i < j`) sehingga `nums[i] + nums[j] === target`.\n\nDijamin selalu ada tepat satu pasangan indeks yang valid. Jangan menggunakan elemen pada indeks yang sama dua kali.",
            constraints: "2 <= nums.length <= 100000; -10^9 <= nums[i], target <= 10^9. Kembalikan indeks, bukan nilai elemen.",
            examples: json!([
                { "input": "nums = [2, 7, 11, 15], target = 9", "output": "[0, 1]", "explanation": "nums[0] + nums[1] = 2 + 7 = 9." },
                { "input": "nums = [3, 2, 4], target = 6", "output": "[1, 2]", "explanation": "nums[1] + nums[2] = 2 + 4 = 6." }
            ]),
            starter_code: "function twoSum(nums, target) {\n    // Tulis solusi kamu di sini\n    return [];\n}\n",
            hint_levels: json!([
                { "level": 1, "title": "Klarifikasi komplemen", "body": "Untuk setiap angka `x`, angka pasangan yang kamu cari adalah `target - x`." },
                { "level": 2, "title": "Teknik Hash Map", "body": "Simpan angka yang sudah dilihat ke dalam `Map` (`nilai -> indeks`) saat melakukan satu kali iterasi." },
                { "level": 3, "title": "Pseudocode", "body": "Buat `seen = new Map()`. Untuk `i = 0..nums.length-1`: hitung `need = target - nums[i]`. Jika `seen.has(need)`, kembalikan `[seen.get(need), i]`. Setelah itu simpan `seen.set(nums[i], i)`." }
            ]),
            editorial: json!({
                "summary": "Gunakan `Map` untuk menyimpan nilai yang telah dikunjungi beserta indeksnya agar pencarian komplemen berjalan dalam O(1) rata-rata.",
                "complexity": "Waktu O(n) rata-rata, ruang O(n).",
                "pitfalls": "Memasukkan seluruh elemen ke Map sebelum mencari dapat memakai indeks yang sama dua kali pada kasus seperti `[3, 2, 4], target = 6`.",
                "reference_code": "function twoSum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const need = target - nums[i];\n        if (seen.has(need)) {\n            return [seen.get(need), i];\n        }\n        seen.set(nums[i], i);\n    }\n    return [];\n}"
            }),
            reference_code: "function twoSum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const need = target - nums[i];\n        if (seen.has(need)) {\n            return [seen.get(need), i];\n        }\n        seen.set(nums[i], i);\n    }\n    return [];\n}",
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
            slug: "discount-engine",
            title: "Discount Engine",
            topic_slug: "business-logic",
            difficulty: "easy",
            kind: "business",
            estimated_minutes: 15,
            function_signature: "calculateTotal(subtotal, shippingFee)",
            statement: "Implementasikan aturan kalkulasi transaksi backend pada fungsi `calculateTotal(subtotal, shippingFee)` yang mengembalikan objek `{ discount, shipping, total }` dalam bilangan bulat rupiah.\n\nAturan bisnis:\n1. Diskon tidak kumulatif (ambil tier tertinggi yang cocok):\n   - `subtotal >= 500000` -> diskon 20%\n   - `subtotal >= 100000` -> diskon 10%\n   - Selain itu -> diskon 0\n2. Nilai diskon dibulatkan ke bawah ke rupiah terdekat (`Math.floor`).\n3. Gratis ongkir (`shipping = 0`) jika `subtotal >= 300000`, dievaluasi dari `subtotal` **sebelum** diskon; selain itu `shipping = shippingFee`.\n4. `total = subtotal - discount + shipping`.",
            constraints: "subtotal dan shippingFee adalah bilangan bulat non-negatif. 0 <= subtotal <= 10^9, 0 <= shippingFee <= 10^6.",
            examples: json!([
                { "input": "subtotal = 150000, shippingFee = 20000", "output": "{ discount: 15000, shipping: 20000, total: 155000 }", "explanation": "Diskon 10% (15000), ongkir tetap 20000 karena subtotal < 300000." },
                { "input": "subtotal = 500000, shippingFee = 20000", "output": "{ discount: 100000, shipping: 0, total: 400000 }", "explanation": "Diskon 20% (100000), gratis ongkir karena subtotal >= 300000." }
            ]),
            starter_code: "function calculateTotal(subtotal, shippingFee) {\n    // Kembalikan { discount, shipping, total }\n    return { discount: 0, shipping: shippingFee, total: subtotal + shippingFee };\n}\n",
            hint_levels: json!([
                { "level": 1, "title": "Pisahkan aturan", "body": "Hitung diskon dan ongkir secara independen menggunakan `subtotal` awal." },
                { "level": 2, "title": "Urutan tier & pembulatan", "body": "Cek tier `>= 500000` sebelum `>= 100000`. Gunakan `Math.floor(subtotal * 20 / 100)` atau `Math.floor(subtotal * 0.2)` dengan hati-hati (aritmetika integer lebih aman)." },
                { "level": 3, "title": "Pseudocode", "body": "Jika `subtotal >= 500000` discount = `Math.floor((subtotal * 20) / 100)`, else if `subtotal >= 100000` discount = `Math.floor((subtotal * 10) / 100)`, else 0. `shipping = subtotal >= 300000 ? 0 : shippingFee`. `total = subtotal - discount + shipping`." }
            ]),
            editorial: json!({
                "summary": "Evaluasi aturan diskon dan syarat gratis ongkir dari nilai subtotal sebelum diskon menggunakan aritmetika integer agar bebas kesalahan floating-point.",
                "complexity": "Waktu O(1), ruang O(1).",
                "pitfalls": "Mengevaluasi gratis ongkir dari `subtotal - discount` akan gagal pada batas 300000 (karena setelah diskon 10% menjadi 270000 < 300000).",
                "reference_code": "function calculateTotal(subtotal, shippingFee) {\n    let discount = 0;\n    if (subtotal >= 500000) {\n        discount = Math.floor((subtotal * 20) / 100);\n    } else if (subtotal >= 100000) {\n        discount = Math.floor((subtotal * 10) / 100);\n    }\n    const shipping = subtotal >= 300000 ? 0 : shippingFee;\n    return { discount, shipping, total: subtotal - discount + shipping };\n}"
            }),
            reference_code: "function calculateTotal(subtotal, shippingFee) {\n    let discount = 0;\n    if (subtotal >= 500000) {\n        discount = Math.floor((subtotal * 20) / 100);\n    } else if (subtotal >= 100000) {\n        discount = Math.floor((subtotal * 10) / 100);\n    }\n    const shipping = subtotal >= 300000 ? 0 : shippingFee;\n    return { discount, shipping, total: subtotal - discount + shipping };\n}",
            known_wrong_label: "Mengecek gratis ongkir setelah diskon",
            known_wrong_code: "function calculateTotal(subtotal, shippingFee) {\n    const discount = subtotal >= 500000 ? Math.floor((subtotal * 20) / 100) : subtotal >= 100000 ? Math.floor((subtotal * 10) / 100) : 0;\n    const afterDiscount = subtotal - discount;\n    const shipping = afterDiscount >= 300000 ? 0 : shippingFee;\n    return { discount, shipping, total: afterDiscount + shipping };\n}",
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
            slug: "valid-anagram",
            title: "Valid Anagram",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "isAnagram(s, t)",
            statement: "Diberikan dua string ASCII huruf kecil `s` dan `t`, kembalikan `true` jika `t` adalah anagram dari `s`, dan `false` jika bukan.\n\nDua string disebut anagram jika memiliki panjang sama dan frekuensi setiap karakternya identik.",
            constraints: "0 <= s.length, t.length <= 50000. String hanya berisi huruf kecil ASCII (a-z).",
            examples: json!([
                { "input": "s = \"anagram\", t = \"nagaram\"", "output": "true", "explanation": "Frekuensi setiap huruf identik." },
                { "input": "s = \"rat\", t = \"car\"", "output": "false", "explanation": "Huruf 't' dan 'c' tidak cocok." }
            ]),
            starter_code: "function isAnagram(s, t) {\n    // Tulis solusi kamu di sini\n    return false;\n}\n",
            hint_levels: json!([
                { "level": 1, "title": "Pengecekan awal", "body": "Jika `s.length !== t.length`, langsung kembalikan `false`." },
                { "level": 2, "title": "Hitung frekuensi", "body": "Gunakan array ukuran 26 atau objek/Map untuk menghitung kemunculan tiap karakter di `s`, lalu kurangi dengan karakter di `t`." },
                { "level": 3, "title": "Pseudocode", "body": "Hitung `counts[ch] += 1` untuk `s`. Untuk setiap `ch` di `t`, jika `!counts[ch]` return `false`, else `counts[ch] -= 1`. Kembalikan `true`." }
            ]),
            editorial: json!({
                "summary": "Hitung frekuensi karakter dengan struktur penghitung tetap O(1) alfabet ASCII atau Map agar kompleksitas waktu O(n).",
                "complexity": "Waktu O(n), ruang O(1) untuk 26 huruf ASCII.",
                "pitfalls": "Hanya mengecek himpunan karakter unik (`Set`) gagal pada input seperti `\"aabb\"` dan `\"abbb\"`.",
                "reference_code": "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const counts = new Map();\n    for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);\n    for (const ch of t) {\n        const next = (counts.get(ch) || 0) - 1;\n        if (next < 0) return false;\n        counts.set(ch, next);\n    }\n    return true;\n}"
            }),
            reference_code: "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const counts = new Map();\n    for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);\n    for (const ch of t) {\n        const next = (counts.get(ch) || 0) - 1;\n        if (next < 0) return false;\n        counts.set(ch, next);\n    }\n    return true;\n}",
            known_wrong_label: "Hanya membandingkan karakter unik",
            known_wrong_code: "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const a = [...new Set(s)].sort().join('');\n    const b = [...new Set(t)].sort().join('');\n    return a === b;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"anagram\",\"nagaram\"]", expected_json: "true", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"rat\",\"car\"]", expected_json: "false", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[\"\",\"\"]", expected_json: "true", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"aabb\",\"abbb\"]", expected_json: "false", category: "frequency" },
                CaseSpec { visibility: "hidden", input_json: "[\"ab\",\"a\"]", expected_json: "false", category: "length" },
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
            statement: "Fungsi `countdown(start)` seharusnya mengembalikan array hitungan mundur dari `start` sampai `0` (inklusif). Jika `start < 0`, kembalikan array kosong `[]`.\n\nKode awal di editor memiliki bug yang menyebabkan infinite loop. Perbaiki logika perulangannya agar fungsi berhenti dengan benar dan mengembalikan hasil sesuai kontrak.",
            constraints: "-100 <= start <= 1000, start adalah bilangan bulat.",
            examples: json!([
                { "input": "start = 3", "output": "[3, 2, 1, 0]", "explanation": "Menghitung mundur dari 3 hingga 0." },
                { "input": "start = -2", "output": "[]", "explanation": "Input negatif menghasilkan array kosong." }
            ]),
            starter_code: "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    let current = start;\n    while (current >= 0) {\n        result.push(current);\n        // Bug: nilai current tidak bergerak menuju 0\n        current = current + 1;\n    }\n    return result;\n}\n",
            hint_levels: json!([
                { "level": 1, "title": "Amati kondisi berhenti", "body": "Perulangan berhenti ketika `current < 0`, tetapi apa yang terjadi pada nilai `current` di setiap iterasi?" },
                { "level": 2, "title": "Arah perubahan variabel", "body": "Alih-alih menambah `current`, kurangi `current` sebesar 1 setiap iterasi." },
                { "level": 3, "title": "Perbaikan", "body": "Ubah `current = current + 1;` menjadi `current = current - 1;`." }
            ]),
            editorial: json!({
                "summary": "Variabel loop bergerak menjauh dari kondisi terminasi (`current >= 0`). Mengubah increment menjadi decrement memastikan loop berhenti dalam `start + 1` langkah.",
                "complexity": "Waktu O(start), ruang O(start).",
                "pitfalls": "Lupa menangani `start = 0` (harus mengembalikan `[0]`, bukan `[]`) atau input negatif.",
                "reference_code": "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    for (let current = start; current >= 0; current--) {\n        result.push(current);\n    }\n    return result;\n}"
            }),
            reference_code: "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    for (let current = start; current >= 0; current--) {\n        result.push(current);\n    }\n    return result;\n}",
            known_wrong_label: "Off-by-one tidak menyertakan nol",
            known_wrong_code: "function countdown(start) {\n    if (start < 0) return [];\n    const result = [];\n    for (let current = start; current > 0; current--) {\n        result.push(current);\n    }\n    return result;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[3]", expected_json: "[3,2,1,0]", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[-2]", expected_json: "[]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[0]", expected_json: "[0]", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[5]", expected_json: "[5,4,3,2,1,0]", category: "normal" },
            ],
        },
    ]
}
