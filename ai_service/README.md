# Gradify AI Service

AI-powered intelligence layer for the Gradify academic management system.

## Features

- **Research Analysis**: AI-powered analysis of research papers and academic content
- **Project Recommendations**: Intelligent project suggestions based on skills and goals
- **Research Topic Suggestions**: Personalized research direction recommendations
- **Collaboration Discovery**: Find potential research collaboration opportunities
- **Technology Trend Analysis**: Current trends in programming and research technologies
- **Semantic Search**: Vector-based similarity search for papers and projects

## Setup

### Prerequisites

- Python 3.8+
- PostgreSQL with pgvector extension
- Redis (optional, for caching)

### Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Run the service:
```bash
python app.py
```

The service will start on `http://localhost:8001`

## API Endpoints

### Research Analysis
- `POST /api/v1/research/analyze-paper` - Analyze research paper content
- `POST /api/v1/research/suggestions` - Get personalized research suggestions
- `GET /api/v1/research/trends` - Get current research trends
- `POST /api/v1/research/collaborations` - Find collaboration opportunities

### Project Analysis
- `POST /api/v1/projects/analyze-repository` - Analyze GitHub repository
- `POST /api/v1/projects/recommendations` - Get project recommendations
- `GET /api/v1/projects/trending-technologies` - Get trending technologies
- `GET /api/v1/projects/analyze-user/{username}` - Analyze user's projects

### Embeddings & Similarity
- `POST /api/v1/embeddings/generate` - Generate text embeddings
- `POST /api/v1/embeddings/similarity-search` - Find similar content

### Academic Data
- `GET /api/v1/academic/search-papers` - Search academic papers
- `GET /api/v1/academic/paper/{paper_id}` - Get paper details
- `GET /api/v1/academic/arxiv-recent` - Get recent arXiv papers

## Configuration

The service uses the following configuration:

- **AI Models**: LiteLLM integration with University of Florida API
- **Embedding Model**: nomic-embed-text-v1.5 (1536 dimensions)
- **Reasoning Model**: llama-3.3-70b-instruct
- **Code Analysis**: codestral-22b

## Integration

This AI service is designed to work with the Gradify backend Go application. The backend calls this service for AI-powered features and stores results in the main database.

## Development

Run in development mode:
```bash
uvicorn app:app --host 0.0.0.0 --port 8001 --reload
```

## Architecture

- **FastAPI**: Modern Python web framework
- **LiteLLM**: Unified interface for multiple LLM providers
- **Vector Database**: PostgreSQL with pgvector for similarity search
- **Caching**: Redis for performance optimization
- **External APIs**: GitHub, Semantic Scholar, arXiv integration
