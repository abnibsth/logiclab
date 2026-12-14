use serde_json::json;

use super::{CaseSpec, ChallengeSpec, make_editorial, make_hints};

pub fn challenges() -> Vec<ChallengeSpec> {
    vec![
        ChallengeSpec {
            slug: "reverse-string",
            title: "Reverse String",
            topic_slug: "strings",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "reverseString(text)",
            statement: "Tulis fungsi `reverseString(text)` yang membalik urutan karakter dari string ASCII `text`.",
            constraints: "0 <= text.length <= 50000. String kosong mengembalikan \"\".",
            examples: json!([
                { "input": "text = \"logic\"", "output": "\"cigol\"" },
                { "input": "text = \"\"", "output": "\"\"" }
            ]),
            starter_code: "function reverseString(text) {\n    return '';\n}\n",
            hint_levels: make_hints(
                "Karakter terakhir menjadi karakter pertama pada hasil.",
                "Iterasi dari indeks terakhir ke 0 atau gunakan array karakter.",
                "Loop `i = text.length - 1` turun sampai `0`, kumpulkan karakter lalu gabungkan."
            ),
            editorial: make_editorial(
                "Iterasi mundur dan penggabungan array berjalan linear untuk teks ASCII.",
                "Waktu O(n), ruang O(n).",
                "Lupa menangani string kosong atau mengubah huruf besar/kecil.",
                "function reverseString(text) {\n    const out = [];\n    for (let i = text.length - 1; i >= 0; i--) out.push(text[i]);\n    return out.join('');\n}"
            ),
            reference_code: "function reverseString(text) {\n    const out = [];\n    for (let i = text.length - 1; i >= 0; i--) out.push(text[i]);\n    return out.join('');\n}",
            known_wrong_label: "Membuang karakter pertama",
            known_wrong_code: "function reverseString(text) {\n    let out = '';\n    for (let i = text.length - 1; i > 0; i--) out += text[i];\n    return out;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"logic\"]", expected_json: "\"cigol\"", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"\"]", expected_json: "\"\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"a\"]", expected_json: "\"a\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"Rust 2026\"]", expected_json: "\"6202 tsuR\"", category: "spaces" },
            ],
        },
        ChallengeSpec {
            slug: "palindrome-checker",
            title: "Palindrome Checker",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "isPalindrome(text)",
            statement: "Tulis fungsi `isPalindrome(text)` yang mengembalikan `true` jika `text` adalah palindrom setelah hanya mempertahankan huruf dan angka ASCII (`a-z`, `0-9`) serta mengabaikan perbedaan huruf besar/kecil.",
            constraints: "0 <= text.length <= 50000. String kosong atau tanpa alfanumerik dianggap palindrom (`true`).",
            examples: json!([
                { "input": "text = \"Kasur ini rusak!\"", "output": "true" },
                { "input": "text = \"hello\"", "output": "false" }
            ]),
            starter_code: "function isPalindrome(text) {\n    return false;\n}\n",
            hint_levels: make_hints(
                "Hapus tanda baca & spasi lalu ubah seluruh huruf menjadi huruf kecil.",
                "Gunakan dua pointer dari kiri dan kanan menuju tengah.",
                "clean = text.toLowerCase().replace(/[^a-z0-9]/g, ''); bandingkan clean[l] dengan clean[r] sambil l < r."
            ),
            editorial: make_editorial(
                "Normalisasi karakter alfanumerik diikuti dua pointer membandingkan pasangan simetris dalam O(n).",
                "Waktu O(n), ruang O(n) (atau O(1) dengan pointer langsung).",
                "Lupa mempertahankan digit angka atau gagal menangani huruf kapital.",
                "function isPalindrome(text) {\n    const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');\n    let l = 0, r = clean.length - 1;\n    while (l < r) {\n        if (clean[l] !== clean[r]) return false;\n        l++; r--;\n    }\n    return true;\n}"
            ),
            reference_code: "function isPalindrome(text) {\n    const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');\n    let l = 0, r = clean.length - 1;\n    while (l < r) {\n        if (clean[l] !== clean[r]) return false;\n        l++; r--;\n    }\n    return true;\n}",
            known_wrong_label: "Tidak menormalisasi tanda baca dan huruf besar",
            known_wrong_code: "function isPalindrome(text) {\n    return text === text.split('').reverse().join('');\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"Kasur ini rusak!\"]", expected_json: "true", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"hello\"]", expected_json: "false", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[\" \"]", expected_json: "true", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"0P\"]", expected_json: "false", category: "alphanumeric" },
                CaseSpec { visibility: "hidden", input_json: "[\"A man, a plan, a canal: Panama\"]", expected_json: "true", category: "punctuation" },
            ],
        },
        ChallengeSpec {
            slug: "count-vowels",
            title: "Count Vowels",
            topic_slug: "strings",
            difficulty: "beginner",
            kind: "algorithm",
            estimated_minutes: 8,
            function_signature: "countVowels(text)",
            statement: "Tulis fungsi `countVowels(text)` yang menghitung jumlah huruf vokal ASCII (`a, e, i, o, u`) pada `text` tanpa membedakan huruf besar dan kecil.",
            constraints: "0 <= text.length <= 50000.",
            examples: json!([
                { "input": "text = \"LogicLab\"", "output": "3" },
                { "input": "text = \"rhythm\"", "output": "0" }
            ]),
            starter_code: "function countVowels(text) {\n    return 0;\n}\n",
            hint_levels: make_hints(
                "Huruf vokal yang dihitung adalah a, e, i, o, u (besar maupun kecil).",
                "Simpan himpunan vokal dalam `Set` untuk pengecekan O(1).",
                "Iterasi setiap karakter `text.toLowerCase()`, tambah counter jika ada di Set vokal."
            ),
            editorial: make_editorial(
                "Satu lintasan karakter menggunakan `Set` vokal menghitung seluruh kemunculan secara akurat.",
                "Waktu O(n), ruang O(1).",
                "Lupa menghitung huruf vokal kapital seperti 'A' atau 'E'.",
                "function countVowels(text) {\n    const vowels = new Set(['a', 'e', 'i', 'o', 'u']);\n    let count = 0;\n    for (const ch of text.toLowerCase()) {\n        if (vowels.has(ch)) count++;\n    }\n    return count;\n}"
            ),
            reference_code: "function countVowels(text) {\n    const vowels = new Set(['a', 'e', 'i', 'o', 'u']);\n    let count = 0;\n    for (const ch of text.toLowerCase()) {\n        if (vowels.has(ch)) count++;\n    }\n    return count;\n}",
            known_wrong_label: "Hanya menghitung huruf kecil",
            known_wrong_code: "function countVowels(text) {\n    const vowels = new Set(['a', 'e', 'i', 'o', 'u']);\n    let count = 0;\n    for (const ch of text) if (vowels.has(ch)) count++;\n    return count;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"LogicLab\"]", expected_json: "3", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"rhythm\"]", expected_json: "0", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[\"AEIOU\"]", expected_json: "5", category: "uppercase" },
                CaseSpec { visibility: "hidden", input_json: "[\"\"]", expected_json: "0", category: "boundary" },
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
            statement: "Diberikan dua string ASCII huruf kecil `s` dan `t`, kembalikan `true` jika `t` adalah anagram dari `s`, dan `false` jika bukan.",
            constraints: "0 <= s.length, t.length <= 50000. Hanya huruf kecil ASCII (a-z).",
            examples: json!([
                { "input": "s = \"anagram\", t = \"nagaram\"", "output": "true" },
                { "input": "s = \"rat\", t = \"car\"", "output": "false" }
            ]),
            starter_code: "function isAnagram(s, t) {\n    return false;\n}\n",
            hint_levels: make_hints(
                "Jika panjang kedua string berbeda, langsung kembalikan `false`.",
                "Hitung frekuensi tiap huruf di `s`, lalu kurangi dengan huruf di `t`.",
                "Gunakan Map: tambah frekuensi untuk `s`, kurangi untuk `t`, jika nilai menjadi negatif return false."
            ),
            editorial: make_editorial(
                "Penghitung frekuensi karakter menyelesaikan pengecekan anagram dalam O(n) tanpa sorting.",
                "Waktu O(n), ruang O(1) untuk alfabet tetap.",
                "Membandingkan karakter unik (`Set`) gagal pada \"aabb\" vs \"abbb\".",
                "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const counts = new Map();\n    for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);\n    for (const ch of t) {\n        const next = (counts.get(ch) || 0) - 1;\n        if (next < 0) return false;\n        counts.set(ch, next);\n    }\n    return true;\n}"
            ),
            reference_code: "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const counts = new Map();\n    for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);\n    for (const ch of t) {\n        const next = (counts.get(ch) || 0) - 1;\n        if (next < 0) return false;\n        counts.set(ch, next);\n    }\n    return true;\n}",
            known_wrong_label: "Hanya membandingkan karakter unik",
            known_wrong_code: "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    return [...new Set(s)].sort().join('') === [...new Set(t)].sort().join('');\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"anagram\",\"nagaram\"]", expected_json: "true", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"rat\",\"car\"]", expected_json: "false", category: "normal" },
                CaseSpec { visibility: "hidden", input_json: "[\"\",\"\"]", expected_json: "true", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"aabb\",\"abbb\"]", expected_json: "false", category: "frequency" },
                CaseSpec { visibility: "hidden", input_json: "[\"ab\",\"a\"]", expected_json: "false", category: "length" },
            ],
        },
        ChallengeSpec {
            slug: "first-unique-character",
            title: "First Unique Character",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "firstUniqueChar(s)",
            statement: "Tulis fungsi `firstUniqueChar(s)` yang mengembalikan indeks karakter pertama yang muncul tepat satu kali di `s`, atau `-1` jika semua karakter berulang.",
            constraints: "0 <= s.length <= 50000. Peka huruf besar/kecil.",
            examples: json!([
                { "input": "s = \"logiclab\"", "output": "1" },
                { "input": "s = \"aabb\"", "output": "-1" }
            ]),
            starter_code: "function firstUniqueChar(s) {\n    return -1;\n}\n",
            hint_levels: make_hints(
                "Kamu perlu tahu total kemunculan tiap karakter sebelum menentukan karakter unik pertama.",
                "Gunakan dua lintasan (two-pass): pertama hitung frekuensi, kedua cari indeks pertama berfrekuensi 1.",
                "Pass 1 isi Map frekuensi; Pass 2 loop `i = 0..s.length-1`, jika `freq.get(s[i]) === 1` return `i`; akhirnya return -1."
            ),
            editorial: make_editorial(
                "Dua lintasan dengan Map menjaga kompleksitas linear sambil mempertahankan urutan asli string.",
                "Waktu O(n), ruang O(k) jumlah karakter unik.",
                "Hanya mengecek apakah karakter belum terlihat di kiri (mengabaikan kemunculan di kanan).",
                "function firstUniqueChar(s) {\n    const freq = new Map();\n    for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);\n    for (let i = 0; i < s.length; i++) {\n        if (freq.get(s[i]) === 1) return i;\n    }\n    return -1;\n}"
            ),
            reference_code: "function firstUniqueChar(s) {\n    const freq = new Map();\n    for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);\n    for (let i = 0; i < s.length; i++) {\n        if (freq.get(s[i]) === 1) return i;\n    }\n    return -1;\n}",
            known_wrong_label: "Mengembalikan karakter bukan indeks",
            known_wrong_code: "function firstUniqueChar(s) {\n    const freq = new Map();\n    for (const ch of s) freq.set(ch, (freq.get(ch) || 0) + 1);\n    for (const ch of s) if (freq.get(ch) === 1) return ch;\n    return -1;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"logiclab\"]", expected_json: "1", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"aabb\"]", expected_json: "-1", category: "none" },
                CaseSpec { visibility: "hidden", input_json: "[\"\"]", expected_json: "-1", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"z\"]", expected_json: "0", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"abacaba\"]", expected_json: "3", category: "normal" },
            ],
        },
        ChallengeSpec {
            slug: "character-frequency",
            title: "Character Frequency",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "charFrequency(text)",
            statement: "Tulis fungsi `charFrequency(text)` yang mengembalikan objek berisi jumlah kemunculan setiap karakter pada string `text`.",
            constraints: "0 <= text.length <= 50000. String kosong mengembalikan objek kosong `{}`.",
            examples: json!([
                { "input": "text = \"aba\"", "output": "{ \"a\": 2, \"b\": 1 }" },
                { "input": "text = \"\"", "output": "{}" }
            ]),
            starter_code: "function charFrequency(text) {\n    return {};\n}\n",
            hint_levels: make_hints(
                "Setiap karakter pada string menjadi key di objek hasil dengan nilai jumlah kemunculannya.",
                "Gunakan `Object.create(null)` atau objek biasa dengan `Object.hasOwn` agar aman terhadap properti bawaan.",
                "Buat `counts = {}`. Untuk tiap `ch` di `text`, set `counts[ch] = (counts[ch] || 0) + 1`."
            ),
            editorial: make_editorial(
                "Satu kali iterasi membangun peta frekuensi secara deterministik.",
                "Waktu O(n), ruang O(k).",
                "Mengembalikan Map alih-alih plain object menyebabkan serialisasi JSON menjadi `{}`.",
                "function charFrequency(text) {\n    const counts = Object.create(null);\n    for (const ch of text) counts[ch] = (counts[ch] || 0) + 1;\n    return { ...counts };\n}"
            ),
            reference_code: "function charFrequency(text) {\n    const counts = Object.create(null);\n    for (const ch of text) counts[ch] = (counts[ch] || 0) + 1;\n    return { ...counts };\n}",
            known_wrong_label: "Mengembalikan Map alih-alih objek",
            known_wrong_code: "function charFrequency(text) {\n    const m = new Map();\n    for (const ch of text) m.set(ch, (m.get(ch) || 0) + 1);\n    return m;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"aba\"]", expected_json: "{\"a\":2,\"b\":1}", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"\"]", expected_json: "{}", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"a A\"]", expected_json: "{\"a\":1,\" \":1,\"A\":1}", category: "case_space" },
            ],
        },
        ChallengeSpec {
            slug: "longest-common-prefix",
            title: "Longest Common Prefix",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "longestCommonPrefix(words)",
            statement: "Tulis fungsi `longestCommonPrefix(words)` yang mengembalikan awalan bersama terpanjang dari seluruh string di dalam array `words`. Jika array kosong atau tidak ada awalan bersama, kembalikan `\"\"`.",
            constraints: "0 <= words.length <= 1000, 0 <= words[i].length <= 200.",
            examples: json!([
                { "input": "words = [\"flower\",\"flow\",\"flight\"]", "output": "\"fl\"" },
                { "input": "words = [\"dog\",\"car\"]", "output": "\"\"" }
            ]),
            starter_code: "function longestCommonPrefix(words) {\n    return '';\n}\n",
            hint_levels: make_hints(
                "Jika `words` kosong, hasilnya selalu string kosong.",
                "Mulai dengan `prefix = words[0]` lalu potong terus dari belakang sampai setiap kata diawali `prefix`.",
                "Untuk setiap kata berikutnya: while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1)."
            ),
            editorial: make_editorial(
                "Horizontal scanning menyusutkan kandidat prefix dengan cepat dan berhenti dini saat prefix kosong.",
                "Waktu O(S) dengan S total karakter, ruang O(1) tambahan.",
                "Mengakses `words[0]` tanpa mengecek array kosong menyebabkan error.",
                "function longestCommonPrefix(words) {\n    if (words.length === 0) return '';\n    let prefix = words[0];\n    for (let i = 1; i < words.length; i++) {\n        while (!words[i].startsWith(prefix)) {\n            prefix = prefix.slice(0, -1);\n            if (!prefix) return '';\n        }\n    }\n    return prefix;\n}"
            ),
            reference_code: "function longestCommonPrefix(words) {\n    if (words.length === 0) return '';\n    let prefix = words[0];\n    for (let i = 1; i < words.length; i++) {\n        while (!words[i].startsWith(prefix)) {\n            prefix = prefix.slice(0, -1);\n            if (!prefix) return '';\n        }\n    }\n    return prefix;\n}",
            known_wrong_label: "Crash pada array kosong",
            known_wrong_code: "function longestCommonPrefix(words) {\n    let prefix = words[0];\n    for (const w of words) while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1);\n    return prefix;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[[\"flower\",\"flow\",\"flight\"]]", expected_json: "\"fl\"", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[[\"dog\",\"car\"]]", expected_json: "\"\"", category: "none" },
                CaseSpec { visibility: "hidden", input_json: "[[]]", expected_json: "\"\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[[\"alone\"]]", expected_json: "\"alone\"", category: "single" },
                CaseSpec { visibility: "hidden", input_json: "[[\"ab\",\"a\"]]", expected_json: "\"a\"", category: "shorter_second" },
            ],
        },
        ChallengeSpec {
            slug: "string-compression",
            title: "String Compression",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 12,
            function_signature: "compressString(text)",
            statement: "Tulis fungsi `compressString(text)` yang melakukan run-length encoding pada karakter berurutan: setiap run karakter `c` yang berulang `k` kali ditulis sebagai `c` diikuti angka `k` (misal `\"aaabbc\"` menjadi `\"a3b2c1\"`). String kosong mengembalikan `\"\"`.",
            constraints: "0 <= text.length <= 50000.",
            examples: json!([
                { "input": "text = \"aaabbc\"", "output": "\"a3b2c1\"" },
                { "input": "text = \"a\"", "output": "\"a1\"" }
            ]),
            starter_code: "function compressString(text) {\n    return '';\n}\n",
            hint_levels: make_hints(
                "Hitung panjang setiap blok karakter berurutan yang sama.",
                "Ketika karakter berubah (atau mencapai akhir string), tulis `karakter + jumlah`.",
                "Loop `i = 0..text.length`: catat `run = 1`; selama `i + 1 < text.length && text[i + 1] === text[i]` increment `i` dan `run`; push `text[i] + run`."
            ),
            editorial: make_editorial(
                "Mengelompokkan karakter berurutan dalam satu lintasan menghindari bug lupa flush grup terakhir.",
                "Waktu O(n), ruang O(n).",
                "Lupa menambahkan grup karakter terakhir setelah loop selesai.",
                "function compressString(text) {\n    const parts = [];\n    for (let i = 0; i < text.length; i++) {\n        let count = 1;\n        while (i + 1 < text.length && text[i + 1] === text[i]) {\n            count++;\n            i++;\n        }\n        parts.push(text[i] + String(count));\n    }\n    return parts.join('');\n}"
            ),
            reference_code: "function compressString(text) {\n    const parts = [];\n    for (let i = 0; i < text.length; i++) {\n        let count = 1;\n        while (i + 1 < text.length && text[i + 1] === text[i]) {\n            count++;\n            i++;\n        }\n        parts.push(text[i] + String(count));\n    }\n    return parts.join('');\n}",
            known_wrong_label: "Lupa flush karakter terakhir",
            known_wrong_code: "function compressString(text) {\n    let out = '', count = 1;\n    for (let i = 1; i < text.length; i++) {\n        if (text[i] === text[i - 1]) count++;\n        else { out += text[i - 1] + count; count = 1; }\n    }\n    return out;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"aaabbc\"]", expected_json: "\"a3b2c1\"", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"a\"]", expected_json: "\"a1\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"\"]", expected_json: "\"\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"aabaa\"]", expected_json: "\"a2b1a2\"", category: "non_adjacent" },
            ],
        },
        ChallengeSpec {
            slug: "reverse-words",
            title: "Reverse Words",
            topic_slug: "strings",
            difficulty: "easy",
            kind: "algorithm",
            estimated_minutes: 10,
            function_signature: "reverseWords(sentence)",
            statement: "Tulis fungsi `reverseWords(sentence)` yang membalik urutan kata dalam kalimat `sentence`. Hapus spasi di awal/akhir dan normalkan beberapa spasi berurutan di antara kata menjadi satu spasi tunggal.",
            constraints: "0 <= sentence.length <= 50000.",
            examples: json!([
                { "input": "sentence = \"  think first   code better \"", "output": "\"better code first think\"" },
                { "input": "sentence = \"   \"", "output": "\"\"" }
            ]),
            starter_code: "function reverseWords(sentence) {\n    return '';\n}\n",
            hint_levels: make_hints(
                "Hati-hati dengan spasi ganda atau spasi di awal/akhir kalimat.",
                "Gunakan `.trim()` dan pisahkan kata menggunakan regex `/\\s+/`.",
                "trimmed = sentence.trim(); if (!trimmed) return ''; return trimmed.split(/\\s+/).reverse().join(' ');"
            ),
            editorial: make_editorial(
                "Trim diikuti split whitespace regex membersihkan seluruh spasi ekstra sebelum membalik urutan kata.",
                "Waktu O(n), ruang O(n).",
                "Memakai `split(' ')` tanpa filter menghasilkan string kosong yang menambah spasi ganda.",
                "function reverseWords(sentence) {\n    const trimmed = sentence.trim();\n    if (!trimmed) return '';\n    return trimmed.split(/\\s+/).reverse().join(' ');\n}"
            ),
            reference_code: "function reverseWords(sentence) {\n    const trimmed = sentence.trim();\n    if (!trimmed) return '';\n    return trimmed.split(/\\s+/).reverse().join(' ');\n}",
            known_wrong_label: "Memakai split(' ') tanpa normalisasi",
            known_wrong_code: "function reverseWords(sentence) {\n    return sentence.split(' ').reverse().join(' ');\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"  think first   code better \"]", expected_json: "\"better code first think\"", category: "whitespace" },
                CaseSpec { visibility: "public", input_json: "[\"   \"]", expected_json: "\"\"", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"single\"]", expected_json: "\"single\"", category: "single" },
                CaseSpec { visibility: "hidden", input_json: "[\"a\\tb  c\"]", expected_json: "\"c b a\"", category: "tabs" },
            ],
        },
        ChallengeSpec {
            slug: "longest-unique-substring",
            title: "Longest Unique Substring",
            topic_slug: "strings",
            difficulty: "medium",
            kind: "algorithm",
            estimated_minutes: 18,
            function_signature: "longestUniqueSubstring(s)",
            statement: "Tulis fungsi `longestUniqueSubstring(s)` yang mengembalikan panjang substring terpanjang dari `s` tanpa karakter yang berulang.",
            constraints: "0 <= s.length <= 50000.",
            examples: json!([
                { "input": "s = \"abcabcbb\"", "output": "3" },
                { "input": "s = \"bbbbb\"", "output": "1" }
            ]),
            starter_code: "function longestUniqueSubstring(s) {\n    return 0;\n}\n",
            hint_levels: make_hints(
                "Substring harus berurutan (contiguous), berbeda dengan subsequence.",
                "Gunakan teknik sliding window dengan Map yang menyimpan indeks terakhir setiap karakter.",
                "Pelihara `left = 0`. Untuk tiap `right`: jika `lastSeen.get(ch) >= left`, geser `left = lastSeen.get(ch) + 1`. Perbarui `best = Math.max(best, right - left + 1)`."
            ),
            editorial: make_editorial(
                "Sliding window dengan posisi terakhir karakter menghindari pengecekan ulang dan berjalan dalam O(n).",
                "Waktu O(n), ruang O(min(n, alfabet)).",
                "Memundurkan `left` ketika bertemu karakter lama yang sudah berada di luar window aktif (misal pada \"abba\").",
                "function longestUniqueSubstring(s) {\n    const lastSeen = new Map();\n    let left = 0, best = 0;\n    for (let right = 0; right < s.length; right++) {\n        const ch = s[right];\n        if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n            left = lastSeen.get(ch) + 1;\n        }\n        lastSeen.set(ch, right);\n        best = Math.max(best, right - left + 1);\n    }\n    return best;\n}"
            ),
            reference_code: "function longestUniqueSubstring(s) {\n    const lastSeen = new Map();\n    let left = 0, best = 0;\n    for (let right = 0; right < s.length; right++) {\n        const ch = s[right];\n        if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n            left = lastSeen.get(ch) + 1;\n        }\n        lastSeen.set(ch, right);\n        best = Math.max(best, right - left + 1);\n    }\n    return best;\n}",
            known_wrong_label: "Lupa menjaga left tidak mundur pada abba",
            known_wrong_code: "function longestUniqueSubstring(s) {\n    const lastSeen = new Map();\n    let left = 0, best = 0;\n    for (let right = 0; right < s.length; right++) {\n        if (lastSeen.has(s[right])) left = lastSeen.get(s[right]) + 1;\n        lastSeen.set(s[right], right);\n        best = Math.max(best, right - left + 1);\n    }\n    return best;\n}",
            cases: vec![
                CaseSpec { visibility: "public", input_json: "[\"abcabcbb\"]", expected_json: "3", category: "normal" },
                CaseSpec { visibility: "public", input_json: "[\"bbbbb\"]", expected_json: "1", category: "duplicates" },
                CaseSpec { visibility: "hidden", input_json: "[\"\"]", expected_json: "0", category: "boundary" },
                CaseSpec { visibility: "hidden", input_json: "[\"abba\"]", expected_json: "2", category: "window_left" },
                CaseSpec { visibility: "hidden", input_json: "[\"pwwkew\"]", expected_json: "3", category: "normal" },
            ],
        },
    ]
}
