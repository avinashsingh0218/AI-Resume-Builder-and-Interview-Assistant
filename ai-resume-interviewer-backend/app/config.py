from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str

    # Azure OpenAI
    AZURE_OPENAI_ENDPOINT: str
    AZURE_OPENAI_API_KEY: str
    AZURE_OPENAI_DEPLOYMENT: str
    AZURE_OPENAI_API_VERSION: str = "2024-02-01"

    # Standard OpenAI for TTS/STT
    OPENAI_API_KEY: str = ""

    # JWT
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # SMTP — Email Verification & Feedback
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM_EMAIL: str = ""
    FRONTEND_URL: str = "http://localhost:3000"

    # Weekly Feedback
    WEEKLY_FEEDBACK_ENABLED: bool = True
    ADMIN_EMAIL_LIST: str = ""  # Comma-separated emails

    # Chat PDF
    MAX_PDF_SIZE_MB: int = 5

    class Config:
        env_file = ".env"


settings = Settings()
