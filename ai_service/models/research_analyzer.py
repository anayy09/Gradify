from typing import List, Dict, Any, Optional
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from services.litellm_client import LiteLLMClient
from services.semantic_scholar import SemanticScholarService, ArXivService
import logging
import json


class ResearchAnalyzer:
    """Comprehensive research analysis and recommendation engine"""
    
    def __init__(self):
        self.llm_client = LiteLLMClient()
        self.semantic_scholar = SemanticScholarService()
        self.arxiv = ArXivService()
        self.logger = logging.getLogger(__name__)
    
    async def analyze_research_paper(self, paper_content: str, metadata: Dict[str, Any] = None) -> Dict[str, Any]:
        """
        Complete paper analysis pipeline:
        1. Extract and clean text content
        2. Generate semantic embeddings
        3. Extract research themes and methodologies
        4. Identify key contributions and limitations
        5. Generate topic suggestions
        """
        try:
            # Clean and preprocess text
            clean_text = self._preprocess_research_text(paper_content)
            
            # Generate embeddings for semantic search
            embeddings = await self.llm_client.generate_embedding(clean_text)
            
            # Extract research metadata using LLM
            extracted_metadata = await self._extract_research_metadata(clean_text)
            
            # Find similar papers
            similar_papers = await self._find_similar_papers(embeddings, extracted_metadata)
            
            # Generate research suggestions
            suggestions = await self._generate_research_suggestions(
                clean_text, extracted_metadata, similar_papers
            )
            
            return {
                "embeddings": embeddings,
                "metadata": extracted_metadata,
                "similar_papers": similar_papers,
                "suggestions": suggestions,
                "analysis_summary": {
                    "research_areas": extracted_metadata.get("research_areas", []),
                    "methodologies": extracted_metadata.get("methodologies", []),
                    "contributions": extracted_metadata.get("contributions", []),
                    "novelty_score": extracted_metadata.get("novelty_score", 0),
                    "technical_depth": extracted_metadata.get("technical_depth", 0)
                }
            }
            
        except Exception as e:
            self.logger.error(f"Error analyzing research paper: {e}")
            raise e
    
    async def generate_research_topic_suggestions(
        self, 
        user_profile: Dict[str, Any], 
        research_history: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Generate personalized research topic suggestions"""
        try:
            # Analyze user's research patterns
            research_profile = await self._analyze_research_profile(user_profile, research_history)
            
            # Get trending topics in user's areas
            trending_topics = await self._get_trending_research_topics(research_profile["areas"])
            
            # Identify research gaps
            research_gaps = await self._identify_research_gaps(research_profile, trending_topics)
            
            # Generate personalized suggestions
            suggestions = await self._generate_personalized_suggestions(
                research_profile, trending_topics, research_gaps
            )
            
            return suggestions
            
        except Exception as e:
            self.logger.error(f"Error generating research suggestions: {e}")
            return []
    
    async def find_collaboration_opportunities(
        self, 
        user_profile: Dict[str, Any],
        research_interests: List[str]
    ) -> List[Dict[str, Any]]:
        """Find potential collaboration opportunities"""
        try:
            opportunities = []
            
            for interest in research_interests:
                # Search for recent papers in the area
                papers = await self.semantic_scholar.search_papers(interest, limit=20)
                
                # Analyze authors and their work
                for paper in papers:
                    if paper.get("authors"):
                        for author in paper["authors"]:
                            opportunity = {
                                "author_name": author.get("name", ""),
                                "author_id": author.get("authorId", ""),
                                "shared_interest": interest,
                                "recent_paper": {
                                    "title": paper.get("title", ""),
                                    "year": paper.get("year", ""),
                                    "citation_count": paper.get("citationCount", 0)
                                },
                                "collaboration_potential": self._calculate_collaboration_potential(
                                    user_profile, author, paper
                                )
                            }
                            opportunities.append(opportunity)
            
            # Sort by collaboration potential
            opportunities.sort(key=lambda x: x["collaboration_potential"], reverse=True)
            
            return opportunities[:20]  # Return top 20 opportunities
            
        except Exception as e:
            self.logger.error(f"Error finding collaboration opportunities: {e}")
            return []
    
    async def analyze_research_trends(self, field: str = "Computer Science") -> Dict[str, Any]:
        """Analyze current research trends in a field"""
        try:
            # Get trending papers
            trending_papers = await self.semantic_scholar.get_trending_papers(field, limit=100)
            
            # Get recent arXiv papers
            recent_arxiv = await self.arxiv.get_recent_cs_papers(days=30)
            
            # Analyze trends using LLM
            trend_analysis = await self._analyze_trends_with_llm(trending_papers, recent_arxiv)
            
            return {
                "field": field,
                "trending_topics": trend_analysis.get("trending_topics", []),
                "emerging_areas": trend_analysis.get("emerging_areas", []),
                "hot_keywords": trend_analysis.get("hot_keywords", []),
                "research_gaps": trend_analysis.get("research_gaps", []),
                "future_directions": trend_analysis.get("future_directions", []),
                "analysis_date": "2025-01-24",
                "data_sources": {
                    "semantic_scholar_papers": len(trending_papers),
                    "arxiv_papers": len(recent_arxiv)
                }
            }
            
        except Exception as e:
            self.logger.error(f"Error analyzing research trends: {e}")
            return {}
    
    def _preprocess_research_text(self, text: str) -> str:
        """Clean and preprocess research paper text"""
        if not text:
            return ""
        
        # Remove excessive whitespace and newlines
        text = " ".join(text.split())
        
        # Remove common artifacts from PDF extraction
        text = text.replace("", "")  # Remove bullet points
        text = text.replace("", "")  # Remove special characters
        
        # Truncate if too long
        max_chars = 10000
        if len(text) > max_chars:
            text = text[:max_chars] + "..."
        
        return text
    
    async def _extract_research_metadata(self, text: str) -> Dict[str, Any]:
        """Extract research metadata using LLM"""
        prompt = f"""
        Analyze this research paper and extract structured metadata.
        
        Paper content: {text[:6000]}
        
        Extract and provide in JSON format:
        {{
            "research_areas": ["list of research areas/domains"],
            "methodologies": ["list of methodologies used"],
            "contributions": ["list of key contributions"],
            "limitations": ["list of limitations mentioned"],
            "future_work": ["list of future work suggestions"],
            "keywords": ["list of important keywords"],
            "technical_depth": <score 1-10>,
            "novelty_score": <score 1-10>,
            "reproducibility": <score 1-10>,
            "impact_potential": <score 1-10>
        }}
        
        Respond only with valid JSON.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert research analyst. Extract metadata from papers accurately."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.3)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error extracting metadata: {e}")
            return {
                "research_areas": [],
                "methodologies": [],
                "contributions": [],
                "limitations": [],
                "future_work": [],
                "keywords": [],
                "technical_depth": 5,
                "novelty_score": 5,
                "reproducibility": 5,
                "impact_potential": 5
            }
    
    async def _find_similar_papers(self, embeddings: List[float], metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Find similar papers using embeddings and metadata"""
        try:
            similar_papers = []
            
            # Search using keywords from metadata
            for keyword in metadata.get("keywords", [])[:3]:  # Limit to top 3 keywords
                papers = await self.semantic_scholar.search_papers(keyword, limit=10)
                similar_papers.extend(papers)
            
            # Remove duplicates and limit results
            seen_ids = set()
            unique_papers = []
            for paper in similar_papers:
                paper_id = paper.get("paperId")
                if paper_id and paper_id not in seen_ids:
                    seen_ids.add(paper_id)
                    unique_papers.append(paper)
            
            return unique_papers[:15]  # Return top 15 similar papers
            
        except Exception as e:
            self.logger.error(f"Error finding similar papers: {e}")
            return []
    
    async def _generate_research_suggestions(
        self, 
        text: str, 
        metadata: Dict[str, Any], 
        similar_papers: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Generate research suggestions based on analysis"""
        
        similar_papers_summary = self._summarize_similar_papers(similar_papers)
        
        prompt = f"""
        Based on this research paper analysis, generate 5 specific research suggestions.
        
        Paper metadata: {json.dumps(metadata, indent=2)}
        Similar papers: {similar_papers_summary}
        
        For each suggestion, provide:
        {{
            "title": "Research suggestion title",
            "description": "Detailed description of the research direction",
            "methodology": "Suggested methodology/approach",
            "potential_impact": "Expected impact and significance",
            "difficulty_level": <1-10>,
            "timeline": "Estimated timeline",
            "required_resources": ["list of required resources"],
            "collaboration_opportunities": ["potential collaborators/institutions"]
        }}
        
        Focus on novel, feasible research directions that build upon the current work.
        Respond with a JSON array of 5 suggestions.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert research advisor generating innovative research suggestions."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.7, max_tokens=3000)
            suggestions = json.loads(response)
            return suggestions if isinstance(suggestions, list) else []
        except Exception as e:
            self.logger.error(f"Error generating research suggestions: {e}")
            return []
    
    async def _analyze_research_profile(
        self, 
        user_profile: Dict[str, Any], 
        research_history: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Analyze user's research profile and patterns"""
        
        research_areas = set()
        methodologies = set()
        keywords = set()
        
        # Extract information from research history
        for paper in research_history:
            if paper.get("research_area"):
                research_areas.add(paper["research_area"])
            
            if paper.get("keywords"):
                keywords.update(paper["keywords"])
            
            if paper.get("methodology"):
                methodologies.update(paper["methodology"])
        
        # Include user profile interests
        if user_profile.get("research_interests"):
            research_areas.update(user_profile["research_interests"])
        
        return {
            "areas": list(research_areas),
            "methodologies": list(methodologies),
            "keywords": list(keywords),
            "experience_level": self._assess_experience_level(research_history),
            "paper_count": len(research_history),
            "primary_focus": self._identify_primary_focus(research_history)
        }
    
    async def _get_trending_research_topics(self, areas: List[str]) -> List[Dict[str, Any]]:
        """Get trending topics in specified research areas"""
        trending_topics = []
        
        for area in areas:
            try:
                papers = await self.semantic_scholar.get_trending_papers(area, limit=20)
                recent_arxiv = await self.arxiv.search_preprints(area, max_results=10)
                
                topics = {
                    "area": area,
                    "trending_papers": papers[:5],
                    "recent_preprints": recent_arxiv[:3],
                    "hot_keywords": self._extract_trending_keywords(papers + recent_arxiv)
                }
                trending_topics.append(topics)
                
            except Exception as e:
                self.logger.warning(f"Error getting trends for {area}: {e}")
                continue
        
        return trending_topics
    
    async def _identify_research_gaps(
        self, 
        research_profile: Dict[str, Any], 
        trending_topics: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Identify potential research gaps using LLM analysis"""
        
        profile_summary = json.dumps(research_profile, indent=2)
        trends_summary = json.dumps([t["hot_keywords"] for t in trending_topics], indent=2)
        
        prompt = f"""
        Identify research gaps and opportunities based on the user's profile and current trends.
        
        User Research Profile: {profile_summary}
        Current Trends: {trends_summary}
        
        Identify 3-5 research gaps in JSON format:
        {{
            "gap_title": "Title of the research gap",
            "description": "Detailed description of the gap",
            "opportunity": "Research opportunity this gap presents",
            "feasibility": <1-10>,
            "impact_potential": <1-10>,
            "required_expertise": ["list of required skills/knowledge"],
            "interdisciplinary_potential": true/false
        }}
        
        Focus on gaps that align with the user's expertise but push boundaries.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert at identifying research gaps and opportunities."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.7)
            gaps = json.loads(response)
            return gaps if isinstance(gaps, list) else []
        except Exception as e:
            self.logger.error(f"Error identifying research gaps: {e}")
            return []
    
    async def _generate_personalized_suggestions(
        self,
        research_profile: Dict[str, Any],
        trending_topics: List[Dict[str, Any]],
        research_gaps: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Generate personalized research suggestions"""
        
        context = {
            "profile": research_profile,
            "trends": trending_topics,
            "gaps": research_gaps
        }
        
        prompt = f"""
        Generate 5 personalized research topic suggestions based on:
        
        Context: {json.dumps(context, indent=2)[:4000]}
        
        For each suggestion, provide:
        {{
            "topic_title": "Research topic title",
            "research_question": "Specific research question to address",
            "motivation": "Why this topic is important now",
            "approach": "Suggested research approach",
            "expected_outcomes": ["list of expected outcomes"],
            "timeline": "Estimated timeline (e.g., '6-12 months')",
            "difficulty": <1-10>,
            "innovation_potential": <1-10>,
            "alignment_score": <1-10>
        }}
        
        Ensure suggestions are personalized, innovative, and feasible.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert research advisor providing personalized guidance."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.8, max_tokens=3000)
            suggestions = json.loads(response)
            return suggestions if isinstance(suggestions, list) else []
        except Exception as e:
            self.logger.error(f"Error generating personalized suggestions: {e}")
            return []
    
    def _summarize_similar_papers(self, papers: List[Dict[str, Any]]) -> str:
        """Create a summary of similar papers"""
        if not papers:
            return "No similar papers found."
        
        summary_parts = []
        for paper in papers[:5]:  # Limit to top 5
            title = paper.get("title", "Unknown")
            year = paper.get("year", "Unknown")
            citations = paper.get("citationCount", 0)
            summary_parts.append(f"- {title} ({year}, {citations} citations)")
        
        return "\n".join(summary_parts)
    
    def _calculate_collaboration_potential(
        self, 
        user_profile: Dict[str, Any], 
        author: Dict[str, Any], 
        paper: Dict[str, Any]
    ) -> float:
        """Calculate collaboration potential score"""
        score = 0.0
        
        # Recent activity (higher for recent papers)
        year = paper.get("year", 0)
        if year >= 2023:
            score += 0.3
        elif year >= 2020:
            score += 0.2
        
        # Citation impact
        citations = paper.get("citationCount", 0)
        if citations > 100:
            score += 0.3
        elif citations > 10:
            score += 0.2
        elif citations > 0:
            score += 0.1
        
        # Random factor for diversity
        import random
        score += random.uniform(0.0, 0.4)
        
        return min(score, 1.0)
    
    def _assess_experience_level(self, research_history: List[Dict[str, Any]]) -> str:
        """Assess user's research experience level"""
        paper_count = len(research_history)
        
        if paper_count >= 10:
            return "experienced"
        elif paper_count >= 3:
            return "intermediate"
        else:
            return "beginner"
    
    def _identify_primary_focus(self, research_history: List[Dict[str, Any]]) -> str:
        """Identify user's primary research focus"""
        if not research_history:
            return "unknown"
        
        areas = {}
        for paper in research_history:
            area = paper.get("research_area", "general")
            areas[area] = areas.get(area, 0) + 1
        
        if areas:
            return max(areas, key=areas.get)
        return "general"
    
    def _extract_trending_keywords(self, papers: List[Dict[str, Any]]) -> List[str]:
        """Extract trending keywords from papers"""
        keywords = {}
        
        for paper in papers:
            # Extract from title
            title = paper.get("title", "").lower()
            words = title.split()
            for word in words:
                if len(word) > 3:  # Filter short words
                    keywords[word] = keywords.get(word, 0) + 1
            
            # Extract from fields of study
            fields = paper.get("fieldsOfStudy", [])
            for field in fields:
                if field:
                    keywords[field.lower()] = keywords.get(field.lower(), 0) + 2
        
        # Sort by frequency and return top keywords
        sorted_keywords = sorted(keywords.items(), key=lambda x: x[1], reverse=True)
        return [keyword for keyword, count in sorted_keywords[:10] if count > 1]
    
    async def _analyze_trends_with_llm(
        self, 
        trending_papers: List[Dict[str, Any]], 
        recent_arxiv: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Analyze research trends using LLM"""
        
        # Prepare data summary
        trending_titles = [p.get("title", "") for p in trending_papers[:20]]
        arxiv_titles = [p.get("title", "") for p in recent_arxiv[:20]]
        
        prompt = f"""
        Analyze current research trends based on these recent papers:
        
        Trending Papers: {trending_titles[:10]}
        Recent arXiv Papers: {arxiv_titles[:10]}
        
        Provide analysis in JSON format:
        {{
            "trending_topics": ["list of trending research topics"],
            "emerging_areas": ["list of emerging research areas"],
            "hot_keywords": ["list of hot keywords"],
            "research_gaps": ["list of identified research gaps"],
            "future_directions": ["list of future research directions"]
        }}
        
        Focus on Computer Science and related fields.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert research trend analyst."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.6)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error analyzing trends with LLM: {e}")
            return {
                "trending_topics": [],
                "emerging_areas": [],
                "hot_keywords": [],
                "research_gaps": [],
                "future_directions": []
            }
