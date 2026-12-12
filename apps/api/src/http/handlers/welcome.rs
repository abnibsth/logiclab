use laravel::auth::Auth;
use laravel::prelude::*;

use crate::http::handlers::{auth, today};
use crate::models::User;

pub async fn show(auth: Auth<User>) -> laravel::Result<Redirect> {
    if auth.check().await? {
        return Ok(redirect!(today::show));
    }

    Ok(redirect!(auth::show_login))
}
