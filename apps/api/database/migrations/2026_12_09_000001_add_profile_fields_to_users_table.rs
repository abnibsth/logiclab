use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("role").length(32).default("learner");
            table.string("locale").length(16).default("id");
            table.string("timezone").length(64).default("Asia/Jakarta");
            table.string("target_role").length(64).nullable();
            table.string("preferred_language").length(32).default("javascript");
            table.integer("daily_budget_minutes").default(30);
            table.string("experience_level").length(32).nullable();
            table.timestamp("onboarding_completed_at").nullable();
        })
        .await
}
