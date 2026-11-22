
from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):

    # Gemini configuration
    gemini_api_key: SecretStr
    embedding_model: str = "gemini-embedding-001"
    embedding_dimension: int = 768
    generation_model: str = "gemini-3.5-flash-lite"

    # Supabase configuration
    supabase_url: str | None = None
    supabase_publishable_key: SecretStr | None = None
    supabase_secret_key: SecretStr

    # GitHub OAuth configuration
    github_client_id: str | None = None
    github_client_secret: SecretStr | None = None
    github_redirect_uri: str = (
        "http://127.0.0.1:8000/github/callback"
    )

    # GitHub token encryption
    github_token_encryption_key: SecretStr

    # GitHub OAuth state protection
    github_oauth_state_secret: SecretStr

    # Environment configuration
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
