from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    app_name: str = "BADM 558 Course Platform"
    debug: bool = True

    # Database
    database_url: str = "postgresql://postgres:postgres@localhost:5432/badm558"

    # JWT
    secret_key: str = "your-secret-key-change-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # AWS (for status checking)
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "us-east-1"

    # File storage
    upload_dir: str = "./uploads"

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()
