from functools import lru_cache
from typing import List, Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    APP_NAME: str = "GharSe"
    APP_ENV: str = "development"
    DEBUG: bool = True
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str
    DATABASE_POOL_SIZE: int = 10
    DATABASE_MAX_OVERFLOW: int = 20

    # Supabase Auth
    SUPABASE_URL: str
    SUPABASE_ANON_KEY: str
    SUPABASE_SERVICE_ROLE_KEY: str
    SUPABASE_JWT_ISSUER: Optional[str] = None
    SUPABASE_JWT_AUDIENCE: str = "authenticated"

    # LLM
    LLM_PROVIDER: str = "openai"  # openai, anthropic
    LLM_API_KEY: str
    LLM_MODEL: str = "gpt-4o-mini"
    LLM_TIMEOUT: float = 4.0

    # Embeddings
    EMBEDDING_MODEL: str = "intfloat/multilingual-e5-small"
    EMBEDDING_DIM: int = 384
    EMBEDDING_BATCH_SIZE: int = 32

    # Frontend
    FRONTEND_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    
    @property
    def frontend_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.FRONTEND_ORIGINS.split(",")]

    # Swiggy MCP
    SWIGGY_MCP_ENABLED: bool = False
    SWIGGY_MCP_SERVER_URL: Optional[str] = None
    SWIGGY_MCP_AUTH_TOKEN: Optional[str] = None
    SWIGGY_DISCOVERY_ENABLED: bool = False
    SWIGGY_MENU_LOOKUP_ENABLED: bool = False
    SWIGGY_TRACKING_ENABLED: bool = False

    # Storage
    SUPABASE_STORAGE_URL: Optional[str] = None
    SUPABASE_STORAGE_BUCKET: str = "gharse-files"

    # Rate limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW: int = 60

    # Timezone
    DEFAULT_TIMEZONE: str = "Asia/Kolkata"

    # Demo mode
    DEMO_MODE: bool = True

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()