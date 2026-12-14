use laravel::db::seeder;
use laravel::model::create;
use serde_json::{Value, json};

use super::challenges::{ChallengeSpec, all_p0_challenges};
use crate::models::{
    AssessmentPack, AssessmentPackItem, Challenge, ChallengeTopic, ChallengeVersion,
    LanguageTemplate, ReferenceSolution, TestCase, Topic,
};

struct TopicSpec {
    slug: &'static str,
    name: &'static str,
    description: &'static str,
    display_order: i32,
    prerequisites: Value,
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
            description: "Normalisasi teks ASCII, pencocokan pola, sliding window, dan penghitungan frekuensi.",
            display_order: 2,
            prerequisites: json!(["fundamentals"]),
        },
        TopicSpec {
            slug: "arrays-hashing",
            name: "Array & Hash Map",
            description: "Pencarian pasangan nilai, dua pointer, Kadane, prefix/suffix, dan kompleksitas O(n).",
            display_order: 3,
            prerequisites: json!(["fundamentals"]),
        },
        TopicSpec {
            slug: "stacks-queues",
            name: "Stack & Queue",
            description: "Struktur LIFO dan FIFO, validasi struktur bersarang, serta simulasi antrean.",
            display_order: 4,
            prerequisites: json!(["arrays-hashing"]),
        },
        TopicSpec {
            slug: "searching-sorting",
            name: "Pencarian & Pengurutan",
            description: "Binary search O(log n) dan implementasi algoritma sorting tanpa fungsi bawaan.",
            display_order: 5,
            prerequisites: json!(["arrays-hashing"]),
        },
        TopicSpec {
            slug: "business-logic",
            name: "Logika Bisnis Backend",
            description: "Kalkulasi keranjang, aturan diskon, validasi stok SKU, dan konflik jadwal interval.",
            display_order: 6,
            prerequisites: json!(["fundamentals", "arrays-hashing"]),
        },
        TopicSpec {
            slug: "debugging",
            name: "Debugging & Perbaikan Kode",
            description: "Membaca kode eksisting, menemukan cacat logika, dan memperbaikinya tanpa merusak kontrak.",
            display_order: 7,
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

    for spec in all_p0_challenges() {
        seed_challenge(spec).await?;
    }

    seed_foundation_assessment_pack().await?;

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

async fn seed_foundation_assessment_pack() -> laravel::Result<()> {
    let pack = AssessmentPack::first_or_create(
        AssessmentPack::slug.eq("foundation-30"),
        create!(AssessmentPack {
            title: "Foundation Coding Assessment",
            role_label: "Foundation · 30 menit",
            description: "Simulasi 30 menit berisi 3 soal fungsi dasar/mudah dan 1 soal debugging. Timer berjalan di server dan bertahan setelah refresh.",
            duration_sec: 1800,
            rules: json!([
                "Batas waktu 30 menit berjalan segera setelah sesi dimulai dan tidak dapat dijeda.",
                "Hint, editorial, dan detail hidden test case dinonaktifkan selama sesi berlangsung.",
                "Kamu dapat berpindah soal secara bebas dan menandai soal untuk ditinjau ulang.",
                "Jawaban tersimpan terakhir akan otomatis dikumpulkan saat waktu habis."
            ]),
            published_version: 1,
            active: true,
            ..
        }),
    )
    .await?;

    let pack_slugs = [
        ("odd-or-even", 100, 1),
        ("fizzbuzz", 100, 2),
        ("discount-engine", 100, 3),
        ("fix-infinite-loop", 100, 4),
    ];

    for (slug, points, order) in pack_slugs {
        let Some(challenge) = Challenge::first_where(Challenge::slug.eq(slug)).await? else {
            continue;
        };
        let Some(version) = ChallengeVersion::query()
            .filter(
                ChallengeVersion::challenge_id.eq(challenge.id)
                    & ChallengeVersion::status.eq("published"),
            )
            .order_by(ChallengeVersion::version.desc())
            .first()
            .await?
        else {
            continue;
        };

        AssessmentPackItem::first_or_create(
            AssessmentPackItem::assessment_pack_id.eq(pack.id)
                & AssessmentPackItem::pack_version.eq(1)
                & AssessmentPackItem::challenge_version_id.eq(version.id),
            create!(AssessmentPackItem {
                points,
                display_order: order,
                ..
            }),
        )
        .await?;
    }

    Ok(())
}
