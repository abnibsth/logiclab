use laravel::console::{Console, command};

use crate::services::assessment::reconcile_expired_sessions;

/// Reconcile expired and finalizing timed assessment sessions.
#[command("assessments:reconcile")]
async fn reconcile_assessments(console: &mut Console) -> laravel::Result<()> {
    let processed = reconcile_expired_sessions().await?;
    console.line(format!("Reconciled {processed} assessment session(s)."));
    Ok(())
}
