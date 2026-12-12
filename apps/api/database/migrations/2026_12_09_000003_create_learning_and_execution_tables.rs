use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("drafts", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("language").length(32);
            table.text("source");
            table.integer("revision").default(1);
            table.timestamps();

            table.unique(["user_id", "challenge_version_id", "language"]);
            table.index(["user_id", "updated_at"]);
        })
        .await?;

    tx.schema()
        .create("submissions", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("language").length(32);
            table.text("source");
            table.string("mode").length(16);
            table.string("status").length(32).default("queued");
            table.text("custom_input_json").nullable();
            table.string("idempotency_key").length(128).nullable();
            table.integer("passed_count").default(0);
            table.integer("total_count").default(0);
            table.integer("runtime_ms").nullable();
            table.integer("memory_kb").nullable();
            table.text("error_message").nullable();
            table.timestamp("completed_at").nullable();
            table.timestamps();

            table.unique(["user_id", "idempotency_key"]);
            table.index(["user_id", "challenge_version_id", "created_at"]);
            table.index(["status", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("case_results", |table| {
            table.id();
            table
                .foreign_id("submission_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("test_case_id")
                .nullable()
                .references("test_cases")
                .null_on_delete();
            table.string("visibility").length(16);
            table.string("category").length(32).default("normal");
            table.string("outcome").length(32);
            table.integer("runtime_ms").nullable();
            table.integer("memory_kb").nullable();
            table.text("sanitized_actual").nullable();
            table.text("sanitized_expected").nullable();
            table.text("sanitized_stderr").nullable();
            table.integer("display_order").default(0);
            table.timestamps();

            table.index(["submission_id", "display_order"]);
        })
        .await?;

    tx.schema()
        .create("learning_events", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("event_type").length(48);
            table.jsonb("metadata").default("{}");
            table.string("dedupe_key").length(128).nullable();
            table.timestamp("occurred_at");

            table.unique(["user_id", "dedupe_key"]);
            table.index(["user_id", "challenge_version_id", "event_type"]);
        })
        .await?;

    tx.schema()
        .create("user_challenge_progress", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("challenge_id")
                .constrained()
                .cascade_on_delete();
            table
                .foreign_id("accepted_version_id")
                .nullable()
                .references("challenge_versions")
                .null_on_delete();
            table.timestamp("first_accepted_at").nullable();
            table.boolean("independent_first_solve").default(false);
            table.integer("attempt_count").default(0);
            table.string("last_status").length(32).default("attempted");
            table.timestamp("last_attempt_at");
            table.timestamps();

            table.unique(["user_id", "challenge_id"]);
        })
        .await?;

    tx.schema()
        .create("review_items", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.timestamp("due_at");
            table.integer("interval_days").default(1);
            table.integer("review_count").default(0);
            table.string("last_result").length(32);
            table.string("reason").length(64);
            table.timestamps();

            table.unique(["user_id", "challenge_version_id"]);
            table.index(["user_id", "due_at"]);
        })
        .await?;

    tx.schema()
        .create("notes", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.text("content");
            table.boolean("bookmarked").default(false);
            table.timestamps();

            table.unique(["user_id", "challenge_version_id"]);
        })
        .await?;

    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table
                .foreign_id("admin_id")
                .nullable()
                .references("users")
                .null_on_delete();
            table.string("action").length(64);
            table.string("target_type").length(64);
            table.string("target_id").length(64);
            table.jsonb("metadata").default("{}");
            table.timestamp("created_at");

            table.index(["target_type", "target_id"]);
        })
        .await
}
