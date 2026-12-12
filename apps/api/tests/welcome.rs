use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login_from_root(app: Application) {
    app.get("/").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn authenticated_users_are_redirected_to_app_from_root(
    app: Application,
) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    app.get("/")
        .acting_as(&user)
        .await
        .assert_redirect_to("/app");

    Ok(())
}
