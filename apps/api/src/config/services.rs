use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct Judge0 {
    #[env("JUDGE0_URL")]
    pub url: Option<String>,
    #[env("JUDGE0_API_KEY")]
    pub api_key: Option<String>,
    #[env("JUDGE0_API_HOST")]
    pub api_host: Option<String>,
    #[env("JUDGE0_JS_LANGUAGE_ID", default = 102)]
    pub js_language_id: u32,
}

impl Judge0 {
    pub fn is_configured(&self) -> bool {
        self.url
            .as_deref()
            .map(str::trim)
            .is_some_and(|value| !value.is_empty())
    }
}
