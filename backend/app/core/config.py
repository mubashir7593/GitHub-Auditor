
from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    # Gemini configuration
    gemini_api_key: SecretStr
    embedding_model: str = "gemini-embedding-001"
    embedding_dimension: int = 768

    # Supabase configuration
    supabase_url: str | None = None
    supabase_publishable_key: SecretStr | None = None

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()
