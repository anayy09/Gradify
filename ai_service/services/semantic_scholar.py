import asyncio
import logging
import aiohttp
from typing import Dict, List, Optional, Any
from config.settings import settings


class SemanticScholarService:
    """Service for interacting with Semantic Scholar API for academic paper analysis"""
    
    def __init__(self):
        self.api_url = settings.semantic_scholar_api_url
        self.headers = {
            "User-Agent": "Gradify-AI-Service",
            "Accept": "application/json"
        }
        self.logger = logging.getLogger(__name__)
    
    async def search_papers(
        self, 
        query: str, 
        fields: List[str] = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Search for papers using Semantic Scholar API"""
        if fields is None:
            fields = [
                "paperId", "title", "abstract", "authors", "venue", 
                "year", "citationCount", "influentialCitationCount",
                "fieldsOfStudy", "s2FieldsOfStudy", "publicationDate"
            ]
        
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.api_url}/paper/search"
                params = {
                    "query": query,
                    "limit": limit,
                    "fields": ",".join(fields)
                }
                
                async with session.get(url, headers=self.headers, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data.get("data", [])
                    else:
                        self.logger.error(f"Semantic Scholar API error: {response.status}")
                        return []
                        
        except Exception as e:
            self.logger.error(f"Error searching papers: {e}")
            return []
    
    async def get_paper_details(self, paper_id: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a specific paper"""
        fields = [
            "paperId", "title", "abstract", "authors", "venue", "year",
            "citationCount", "influentialCitationCount", "references",
            "citations", "fieldsOfStudy", "s2FieldsOfStudy", 
            "publicationDate", "journal", "externalIds"
        ]
        
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.api_url}/paper/{paper_id}"
                params = {"fields": ",".join(fields)}
                
                async with session.get(url, headers=self.headers, params=params) as response:
                    if response.status == 200:
                        return await response.json()
                    else:
                        self.logger.error(f"Error getting paper details: {response.status}")
                        return None
                        
        except Exception as e:
            self.logger.error(f"Error getting paper details: {e}")
            return None
    
    async def get_trending_papers(
        self, 
        field: str = "Computer Science",
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """Get trending papers in a specific field"""
        query = f"fieldsOfStudy:{field}"
        
        try:
            papers = await self.search_papers(query, limit=limit)
            
            # Sort by recent citation activity (influentialCitationCount)
            trending_papers = sorted(
                papers,
                key=lambda x: x.get("influentialCitationCount", 0),
                reverse=True
            )
            
            return trending_papers[:limit//2]  # Return top half
            
        except Exception as e:
            self.logger.error(f"Error getting trending papers: {e}")
            return []
    
    async def get_author_papers(self, author_name: str) -> List[Dict[str, Any]]:
        """Get papers by a specific author"""
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.api_url}/author/search"
                params = {"query": author_name}
                
                async with session.get(url, headers=self.headers, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        authors = data.get("data", [])
                        
                        if authors:
                            author_id = authors[0]["authorId"]
                            return await self._get_author_papers_by_id(author_id)
                    
                    return []
                    
        except Exception as e:
            self.logger.error(f"Error getting author papers: {e}")
            return []
    
    async def _get_author_papers_by_id(self, author_id: str) -> List[Dict[str, Any]]:
        """Get papers by author ID"""
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.api_url}/author/{author_id}/papers"
                params = {
                    "fields": "paperId,title,abstract,venue,year,citationCount",
                    "limit": 50
                }
                
                async with session.get(url, headers=self.headers, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data.get("data", [])
                    
                    return []
                    
        except Exception as e:
            self.logger.error(f"Error getting author papers by ID: {e}")
            return []
    
    async def get_paper_citations(self, paper_id: str) -> List[Dict[str, Any]]:
        """Get papers that cite the given paper"""
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.api_url}/paper/{paper_id}/citations"
                params = {
                    "fields": "paperId,title,authors,venue,year,citationCount",
                    "limit": 100
                }
                
                async with session.get(url, headers=self.headers, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data.get("data", [])
                    
                    return []
                    
        except Exception as e:
            self.logger.error(f"Error getting paper citations: {e}")
            return []
    
    async def get_paper_references(self, paper_id: str) -> List[Dict[str, Any]]:
        """Get papers referenced by the given paper"""
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{self.api_url}/paper/{paper_id}/references"
                params = {
                    "fields": "paperId,title,authors,venue,year,citationCount",
                    "limit": 100
                }
                
                async with session.get(url, headers=self.headers, params=params) as response:
                    if response.status == 200:
                        data = await response.json()
                        return data.get("data", [])
                    
                    return []
                    
        except Exception as e:
            self.logger.error(f"Error getting paper references: {e}")
            return []


class ArXivService:
    """Service for interacting with arXiv API for preprint analysis"""
    
    def __init__(self):
        self.api_url = settings.arxiv_api_url
        self.logger = logging.getLogger(__name__)
    
    async def search_preprints(
        self, 
        query: str, 
        max_results: int = 50,
        sort_by: str = "submittedDate",
        sort_order: str = "descending"
    ) -> List[Dict[str, Any]]:
        """Search for preprints on arXiv"""
        try:
            async with aiohttp.ClientSession() as session:
                params = {
                    "search_query": query,
                    "max_results": max_results,
                    "sortBy": sort_by,
                    "sortOrder": sort_order
                }
                
                async with session.get(self.api_url, params=params) as response:
                    if response.status == 200:
                        content = await response.text()
                        return self._parse_arxiv_response(content)
                    else:
                        self.logger.error(f"arXiv API error: {response.status}")
                        return []
                        
        except Exception as e:
            self.logger.error(f"Error searching arXiv preprints: {e}")
            return []
    
    async def get_recent_cs_papers(self, days: int = 7) -> List[Dict[str, Any]]:
        """Get recent Computer Science papers from arXiv"""
        # Search for papers in CS categories from the last week
        query = "cat:cs.*"
        
        try:
            papers = await self.search_preprints(
                query=query,
                max_results=100,
                sort_by="submittedDate",
                sort_order="descending"
            )
            
            # Filter by submission date (last N days)
            import datetime
            cutoff_date = datetime.datetime.now() - datetime.timedelta(days=days)
            
            recent_papers = []
            for paper in papers:
                if paper.get("published"):
                    try:
                        pub_date = datetime.datetime.fromisoformat(paper["published"].replace("Z", "+00:00"))
                        if pub_date >= cutoff_date:
                            recent_papers.append(paper)
                    except:
                        continue
            
            return recent_papers
            
        except Exception as e:
            self.logger.error(f"Error getting recent CS papers: {e}")
            return []
    
    def _parse_arxiv_response(self, xml_content: str) -> List[Dict[str, Any]]:
        """Parse arXiv XML response into structured data"""
        try:
            import xml.etree.ElementTree as ET
            
            root = ET.fromstring(xml_content)
            namespace = {"atom": "http://www.w3.org/2005/Atom"}
            
            papers = []
            for entry in root.findall("atom:entry", namespace):
                paper = {}
                
                # Extract basic information
                title_elem = entry.find("atom:title", namespace)
                if title_elem is not None:
                    paper["title"] = title_elem.text.strip()
                
                summary_elem = entry.find("atom:summary", namespace)
                if summary_elem is not None:
                    paper["abstract"] = summary_elem.text.strip()
                
                published_elem = entry.find("atom:published", namespace)
                if published_elem is not None:
                    paper["published"] = published_elem.text.strip()
                
                # Extract authors
                authors = []
                for author in entry.findall("atom:author", namespace):
                    name_elem = author.find("atom:name", namespace)
                    if name_elem is not None:
                        authors.append(name_elem.text.strip())
                paper["authors"] = authors
                
                # Extract arXiv ID
                id_elem = entry.find("atom:id", namespace)
                if id_elem is not None:
                    arxiv_id = id_elem.text.split("/")[-1]
                    paper["arxiv_id"] = arxiv_id
                
                # Extract categories
                categories = []
                for category in entry.findall("atom:category", namespace):
                    term = category.get("term")
                    if term:
                        categories.append(term)
                paper["categories"] = categories
                
                papers.append(paper)
            
            return papers
            
        except Exception as e:
            self.logger.error(f"Error parsing arXiv response: {e}")
            return []
