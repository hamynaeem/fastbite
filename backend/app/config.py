from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:4200/cafe_bite_db"
    JWT_SECRET_KEY: str = "fastbite-super-secret-dev-key-2026-change-in-prod"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    ADMIN_EMAIL: str = "admin@fastbite.com"
    ADMIN_PASSWORD: str = "admin123"
    ADMIN_NAME: str = "FastBite Admin"
    CORS_ORIGINS: str = "http://localhost:4200,http://127.0.0.1:4300"
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 5

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
