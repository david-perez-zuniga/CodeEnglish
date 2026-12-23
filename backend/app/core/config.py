from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str
    admin_email: str
    database_url: str
    database_ram_url: str
    url_localhost_frontend: str
    url_alternativa_frontend: str
    url_frontend_produccion: str
    model_config = SettingsConfigDict(env_file=".env", extra="forbid")
    secret_key: str
    algorithm: str
    access_token_expire_minutes: int
    log_level: str = "INFO"
    # Orígenes extra permitidos por CORS, separados por coma (ej. el túnel de
    # Cloudflare del frontend). Los tres orígenes de siempre se mantienen.
    extra_cors_origins: str = ""
    # Regex opcional para orígenes dinámicos (ej. https://.*\.trycloudflare\.com)
    cors_origin_regex: str = r"https://.*\.trycloudflare\.com"
    # Marcar las cookies de sesión como Secure (activar sólo con HTTPS real).
    cookie_secure: bool = False


settings = Settings()


def get_settings():
    return settings
