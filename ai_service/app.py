from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import logging
import asyncio
from contextlib import asynccontextmanager

from config.settings import settings
from models.research_analyzer import ResearchAnalyzer
from models.project_analyzer import ProjectAnalyzer
from models.embedding_manager import EmbeddingManager
from services.litellm_client import LiteLLMClient
from services.github_service import GitHubService
from services.semantic_scholar import SemanticScholarService, ArXivService


# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.log_level),
    format=settings.log_format
)
logger = logging.getLogger(__name__)

# Initialize services
research_analyzer = ResearchAnalyzer()
project_analyzer = ProjectAnalyzer()
embedding_manager = EmbeddingManager()
llm_client = LiteLLMClient()
github_service = GitHubService()
semantic_scholar = SemanticScholarService()
arxiv_service = ArXivService()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan management"""
    logger.info("Starting Gradify AI Service")
    yield
    logger.info("Shutting down Gradify AI Service")


# Initialize FastAPI app
app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    description="AI-powered intelligence layer for Gradify academic management system",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Pydantic models for request/response
class ResearchPaperAnalysisRequest(BaseModel):
    paper_content: str = Field(..., description="Text content of the research paper")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Additional metadata")


class ResearchSuggestionRequest(BaseModel):
    user_profile: Dict[str, Any] = Field(..., description="User's academic profile")
    research_history: List[Dict[str, Any]] = Field(..., description="User's research history")


class ProjectAnalysisRequest(BaseModel):
    github_url: str = Field(..., description="GitHub repository URL")


class ProjectRecommendationRequest(BaseModel):
    user_skills: List[str] = Field(..., description="User's current skills")
    learning_goals: List[str] = Field(..., description="User's learning goals")
    experience_level: str = Field("intermediate", description="User's experience level")


class CollaborationRequest(BaseModel):
    user_profile: Dict[str, Any] = Field(..., description="User's academic profile")
    research_interests: List[str] = Field(..., description="User's research interests")


class EmbeddingRequest(BaseModel):
    text: str = Field(..., description="Text to generate embedding for")


class SimilarityRequest(BaseModel):
    query_embedding: List[float] = Field(..., description="Query embedding vector")
    entity_type: str = Field(..., description="Type of entities to search")
    limit: Optional[int] = Field(10, description="Maximum number of results")


# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": settings.app_name, "version": settings.version}


# Research Analysis Endpoints
@app.post("/api/v1/research/analyze-paper")
async def analyze_research_paper(request: ResearchPaperAnalysisRequest):
    """Analyze a research paper and extract insights"""
    try:
        result = await research_analyzer.analyze_research_paper(
            request.paper_content, request.metadata
        )
        return JSONResponse(content=result)
    except Exception as e:
        logger.error(f"Error analyzing research paper: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/research/suggestions")
async def generate_research_suggestions(request: ResearchSuggestionRequest):
    """Generate personalized research topic suggestions"""
    try:
        suggestions = await research_analyzer.generate_research_topic_suggestions(
            request.user_profile, request.research_history
        )
        return JSONResponse(content={"suggestions": suggestions})
    except Exception as e:
        logger.error(f"Error generating research suggestions: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/research/trends")
async def get_research_trends(field: str = "Computer Science"):
    """Get current research trends in a field"""
    try:
        trends = await research_analyzer.analyze_research_trends(field)
        return JSONResponse(content=trends)
    except Exception as e:
        logger.error(f"Error getting research trends: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/research/collaborations")
async def find_collaboration_opportunities(request: CollaborationRequest):
    """Find potential collaboration opportunities"""
    try:
        opportunities = await research_analyzer.find_collaboration_opportunities(
            request.user_profile, request.research_interests
        )
        return JSONResponse(content={"opportunities": opportunities})
    except Exception as e:
        logger.error(f"Error finding collaboration opportunities: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Project Analysis Endpoints
@app.post("/api/v1/projects/analyze-repository")
async def analyze_repository(request: ProjectAnalysisRequest):
    """Analyze a GitHub repository"""
    try:
        analysis = await project_analyzer.analyze_repository(request.github_url)
        return JSONResponse(content=analysis)
    except Exception as e:
        logger.error(f"Error analyzing repository: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/projects/recommendations")
async def get_project_recommendations(request: ProjectRecommendationRequest):
    """Get personalized project recommendations"""
    try:
        recommendations = await project_analyzer.recommend_projects(
            request.user_skills, request.learning_goals, request.experience_level
        )
        return JSONResponse(content={"recommendations": recommendations})
    except Exception as e:
        logger.error(f"Error getting project recommendations: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/projects/trending-technologies")
async def get_trending_technologies():
    """Get current trending technologies"""
    try:
        trends = await project_analyzer.get_trending_technologies()
        return JSONResponse(content=trends)
    except Exception as e:
        logger.error(f"Error getting trending technologies: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/projects/analyze-user/{username}")
async def analyze_user_projects(username: str):
    """Analyze all projects in a user's GitHub profile"""
    try:
        analysis = await project_analyzer.analyze_user_projects(username)
        return JSONResponse(content=analysis)
    except Exception as e:
        logger.error(f"Error analyzing user projects: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Embedding and Similarity Endpoints
@app.post("/api/v1/embeddings/generate")
async def generate_embedding(request: EmbeddingRequest):
    """Generate embedding for text"""
    try:
        embedding = await llm_client.generate_embedding(request.text)
        return JSONResponse(content={"embedding": embedding, "dimension": len(embedding)})
    except Exception as e:
        logger.error(f"Error generating embedding: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/v1/embeddings/similarity-search")
async def similarity_search(request: SimilarityRequest):
    """Find similar embeddings"""
    try:
        results = await embedding_manager.find_similar_embeddings(
            request.query_embedding, request.entity_type, request.limit
        )
        return JSONResponse(content={"results": results})
    except Exception as e:
        logger.error(f"Error in similarity search: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Academic Data Endpoints
@app.get("/api/v1/academic/search-papers")
async def search_papers(query: str, limit: int = 20):
    """Search for academic papers"""
    try:
        papers = await semantic_scholar.search_papers(query, limit=limit)
        return JSONResponse(content={"papers": papers})
    except Exception as e:
        logger.error(f"Error searching papers: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/academic/paper/{paper_id}")
async def get_paper_details(paper_id: str):
    """Get detailed information about a specific paper"""
    try:
        paper = await semantic_scholar.get_paper_details(paper_id)
        return JSONResponse(content={"paper": paper})
    except Exception as e:
        logger.error(f"Error getting paper details: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/academic/arxiv-recent")
async def get_recent_arxiv_papers(days: int = 7, limit: int = 50):
    """Get recent CS papers from arXiv"""
    try:
        papers = await arxiv_service.get_recent_cs_papers(days)
        return JSONResponse(content={"papers": papers[:limit]})
    except Exception as e:
        logger.error(f"Error getting recent arXiv papers: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Utility Endpoints
@app.post("/api/v1/utils/analyze-text")
async def analyze_text(text: str, analysis_type: str = "general"):
    """Analyze text using LLM"""
    try:
        if analysis_type == "code":
            result = await llm_client.analyze_code(text)
        else:
            messages = [
                {"role": "system", "content": "You are a helpful text analyzer."},
                {"role": "user", "content": f"Analyze this text: {text}"}
            ]
            result = await llm_client.generate_completion(messages)
        
        return JSONResponse(content={"analysis": result})
    except Exception as e:
        logger.error(f"Error analyzing text: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Background task for processing embeddings
@app.post("/api/v1/background/process-embeddings")
async def process_embeddings_background(
    background_tasks: BackgroundTasks,
    entity_ids: List[str],
    entity_type: str,
    text_contents: List[str]
):
    """Process embeddings in background"""
    async def process_embeddings():
        for entity_id, text in zip(entity_ids, text_contents):
            try:
                await embedding_manager.generate_and_store_embedding(
                    entity_id, entity_type, text
                )
                await asyncio.sleep(1)  # Rate limiting
            except Exception as e:
                logger.error(f"Error processing embedding for {entity_id}: {e}")
    
    background_tasks.add_task(process_embeddings)
    return JSONResponse(content={"message": "Embedding processing started", "count": len(entity_ids)})


# Error handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions"""
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail, "status_code": exc.status_code}
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle general exceptions"""
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "status_code": 500}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level=settings.log_level.lower()
    )
