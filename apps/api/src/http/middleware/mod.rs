mod handle_inertia_requests;

use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::User;

pub use handle_inertia_requests::HandleInertiaRequests;

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}

#[middleware]
pub async fn require_admin(
    auth: Auth<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    let Some(user) = auth.user().await? else {
        laravel::abort!(401);
    };

    if !user.is_admin() {
        laravel::abort!(403);
    }

    Ok(next.run(request).await)
}
