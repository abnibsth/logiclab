use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("assessment_packs", |table| {
            table.id();
            table.string("slug").length(64).unique();
            table.string("title").length(160);
            table.string("role_label").length(80);
            table.text("description");
            table.integer("duration_sec").default(1800);
            table.jsonb("rules").default("[]");
            table.integer("published_version").default(1);
            table.boolean("active").default(true);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("assessment_pack_items", |table| {
            table.id();
            table
                .foreign_id("assessment_pack_id")
                .references("assessment_packs")
                .cascade_on_delete();
            table.integer("pack_version").default(1);
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.integer("points").default(100);
            table.integer("display_order").default(1);
            table.timestamps();

            table.unique([
                "assessment_pack_id",
                "pack_version",
                "challenge_version_id",
            ]);
        })
        .await?;

    tx.schema()
        .create("assessment_sessions", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("assessment_pack_id")
                .references("assessment_packs")
                .cascade_on_delete();
            table.integer("pack_version").default(1);
            table.timestamp("started_at");
            table.timestamp("deadline_at");
            table.string("status").length(24).default("active");
            table.integer("score_percent").nullable();
            table.jsonb("result_summary").nullable();
            table.timestamp("finished_at").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
            table.index(["status", "deadline_at"]);
        })
        .await?;

    tx.schema()
        .create("assessment_answers", |table| {
            table.id();
            table
                .foreign_id("assessment_session_id")
                .references("assessment_sessions")
                .cascade_on_delete();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("language").length(32).default("javascript");
            table.text("source");
            table.integer("revision").default(1);
            table.boolean("marked_for_review").default(false);
            table
                .foreign_id("best_submission_id")
                .nullable()
                .references("submissions")
                .null_on_delete();
            table.integer("best_score_points").default(0);
            table.integer("submitted_count").default(0);
            table.timestamps();

            table.unique(["assessment_session_id", "challenge_version_id"]);
        })
        .await?;

    tx.schema()
        .alter("submissions", |table| {
            table
                .foreign_id("assessment_session_id")
                .nullable()
                .references("assessment_sessions")
                .null_on_delete();
            table.timestamp("admitted_at").nullable();
            table.index(["assessment_session_id", "challenge_version_id"]);
        })
        .await
}
