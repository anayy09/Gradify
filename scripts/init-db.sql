-- Initialize PostgreSQL for Gradify with AI extensions
-- This script runs automatically when the database container starts

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgvector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create AI-specific database if it doesn't exist
SELECT 'CREATE DATABASE gradify_ai' WHERE NOT EXISTS (
    SELECT FROM pg_database WHERE datname = 'gradify_ai'
)\gexec

-- Connect to AI database and create embeddings table
\c gradify_ai;

-- Create embeddings table for AI vector storage
CREATE TABLE IF NOT EXISTS embeddings (
    id SERIAL PRIMARY KEY,
    entity_id VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    content_hash VARCHAR(64) NOT NULL,
    embedding VECTOR(1536), -- nomic-embed-text-v1.5 dimensions
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(entity_id, entity_type, content_hash)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_embeddings_entity ON embeddings(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS idx_embeddings_type ON embeddings(entity_type);
CREATE INDEX IF NOT EXISTS idx_embeddings_hash ON embeddings(content_hash);
CREATE INDEX IF NOT EXISTS idx_embeddings_created ON embeddings(created_at);

-- Create vector similarity index (ivfflat for cosine similarity)
CREATE INDEX IF NOT EXISTS idx_embeddings_vector ON embeddings USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Create cache table for AI responses
CREATE TABLE IF NOT EXISTS ai_cache (
    id SERIAL PRIMARY KEY,
    cache_key VARCHAR(255) UNIQUE NOT NULL,
    cache_value JSONB NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_cache_key ON ai_cache(cache_key);
CREATE INDEX IF NOT EXISTS idx_ai_cache_expires ON ai_cache(expires_at);

-- Create AI suggestions tracking table
CREATE TABLE IF NOT EXISTS ai_suggestions_tracking (
    id SERIAL PRIMARY KEY,
    suggestion_id UUID NOT NULL,
    user_id UUID NOT NULL,
    type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'generated',
    confidence_score DECIMAL(3,2),
    user_feedback TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    viewed_at TIMESTAMP,
    acted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_suggestions_user ON ai_suggestions_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_type ON ai_suggestions_tracking(type);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_status ON ai_suggestions_tracking(status);

-- Grant permissions for the AI service
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO gradify_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO gradify_user;

-- Switch back to main database
\c gradify;

-- Ensure main database has the required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create indexes for full-text search on research content
-- (These will be created when the Go models are migrated)

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Performance tuning settings
ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements,auto_explain';
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET work_mem = '4MB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
ALTER SYSTEM SET random_page_cost = 1.1;
ALTER SYSTEM SET effective_io_concurrency = 200;

-- Reload configuration
SELECT pg_reload_conf();
