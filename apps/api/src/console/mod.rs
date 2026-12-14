mod inspire;
mod reconcile_assessments;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.command("assessments:reconcile").every_minute();
}
