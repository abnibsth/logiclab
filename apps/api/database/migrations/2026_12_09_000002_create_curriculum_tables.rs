use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("topics", |table| {
            table.id();
            table.string("slug").length(64).unique();
            table.string("name").length(128);
            table.text("description");
            table.integer("display_order").default(0);
            table.jsonb("prerequisites").default("[]");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("challenges", |table| {
            table.id();
            table.string("slug").length(128).unique();
            table.timestamp("archived_at").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("challenge_versions", |table| {
            table.id();
            table.foreign_id("challenge_id").constrained().cascade_on_delete();
            table.integer("version").default(1);
            table.string("title").length(255);
            table.string("locale").length(16).default("id");
            table.string("difficulty").length(24);
            table.string("kind").length(32).default("algorithm");
            table.integer("estimated_minutes").default(15);
            table.text("statement");
            table.text("constraints");
            table.jsonb("examples").default("[]");
            table.string("function_signature").length(255);
            table.string("comparison_mode").length(32).default("json_exact");
            table.jsonb("runtime_limits").default("{}");
            table.jsonb("hint_levels").default("[]");
            table.jsonb("editorial").nullable();
            table.string("status").length(24).default("draft");
            table.timestamp("published_at").nullable();
            table.timestamps();

            table.unique(["challenge_id", "version"]);
            table.index(["status", "difficulty"]);
        })
        .await?;

    tx.schema()
        .create("challenge_topics", |table| {
            table.id();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.foreign_id("topic_id").constrained().cascade_on_delete();

            table.unique(["challenge_version_id", "topic_id"]);
        })
        .await?;

    tx.schema()
        .create("language_templates", |table| {
            table.id();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("language").length(32);
            table.string("filename").length(64).default("solution.js");
            table.text("starter_code");
            table.string("pinned_runtime").length(64).default("node-22");
            table.timestamps();

            table.unique(["challenge_version_id", "language"]);
        })
        .await?;

    tx.schema()
        .create("test_cases", |table| {
            table.id();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("visibility").length(16);
            table.text("input_json");
            table.text("expected_json");
            table.integer("weight").default(1);
            table.boolean("mandatory").default(true);
            table.integer("display_order").default(0);
            table.string("category").length(32).default("normal");
            table.timestamps();

            table.index(["challenge_version_id", "visibility", "display_order"]);
        })
        .await?;

    tx.schema()
        .create("reference_solutions", |table| {
            table.id();
            table
                .foreign_id("challenge_version_id")
                .references("challenge_versions")
                .cascade_on_delete();
            table.string("language").length(32);
            table.string("kind").length(24);
            table.string("label").length(128);
            table.text("code");
            table.timestamp("validated_at").nullable();
            table.timestamps();
        })
        .await
}
