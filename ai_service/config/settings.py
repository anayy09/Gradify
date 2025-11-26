import os
from typing import Dict, List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Configuration settings for the AI service"""
    
    # Service Configuration
    app_name: str = "Gradify AI Service"
    version: str = "1.0.0"
    host: str = "0.0.0.0"
    port: int = 8001
    debug: bool = False
    
    # AI Model Configuration
    ai_api_base_url: str = "https://api.ai.it.ufl.edu"
    ai_api_key: str = ""
    
    # Model Configuration
    models: Dict[str, str] = {
        'reasoning': 'llama-3.3-70b-instruct',
        'embeddings': 'nomic-embed-text-v1.5',
        'code_analysis': 'codestral-22b',
        'backup': 'gemma-3-27b-it'
    }
    
    # Rate Limiting
    max_requests_per_minute: int = 60
    batch_size: int = 10
    retry_attempts: int = 3
    request_timeout: int = 120
    
    # Database Configuration
    database_url: str = "postgresql+asyncpg://gradify_user:secure_password@localhost:5432/gradify_dev"
    
    # Redis Configuration
    redis_url: str = "redis://localhost:6379/0"
    cache_ttl: int = 3600  # 1 hour
    
    # GitHub Integration
    github_token: str = ""
    github_api_url: str = "https://api.github.com"
    
    # External API Configuration
    semantic_scholar_api_url: str = "https://api.semanticscholar.org/graph/v1"
    arxiv_api_url: str = "http://export.arxiv.org/api/query"
    
    # Vector Database Configuration
    embedding_dimension: int = 1536
    similarity_threshold: float = 0.7
    max_similarity_results: int = 10
    
    # Security
    secret_key: str = "your-secret-key-change-in-production"
    allowed_origins: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    # Logging
    log_level: str = "INFO"
    log_format: str = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


# Global settings instance
settings = Settings()
