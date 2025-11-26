import asyncio
import logging
import aiohttp
from typing import Dict, List, Optional, Any
from config.settings import settings


class GitHubService:
    """Service for interacting with GitHub API to analyze repositories"""
    
    def __init__(self):
        self.token = settings.github_token
        self.api_url = settings.github_api_url
        self.headers = {
            "Authorization": f"Bearer {self.token}",
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "Gradify-AI-Service"
        }
        self.logger = logging.getLogger(__name__)
    
    async def get_repository_details(self, owner: str, repo: str) -> Dict[str, Any]:
        """Get comprehensive repository information"""
        try:
            async with aiohttp.ClientSession() as session:
                # Get basic repository info
                repo_info = await self._get_repo_info(session, owner, repo)
                
                # Get repository languages
                languages = await self._get_repo_languages(session, owner, repo)
                
                # Get README content
                readme = await self._get_readme_content(session, owner, repo)
                
                # Get repository structure
                structure = await self._get_repo_structure(session, owner, repo)
                
                # Get recent commits
                commits = await self._get_recent_commits(session, owner, repo)
                
                return {
                    "info": repo_info,
                    "languages": languages,
                    "readme": readme,
                    "structure": structure,
                    "commits": commits,
                    "analysis_timestamp": asyncio.get_event_loop().time()
                }
                
        except Exception as e:
            self.logger.error(f"Error fetching repository details for {owner}/{repo}: {e}")
            raise e
    
    async def analyze_user_repositories(self, username: str) -> List[Dict[str, Any]]:
        """Analyze all public repositories for a user"""
        try:
            async with aiohttp.ClientSession() as session:
                repos = await self._get_user_repositories(session, username)
                
                analyzed_repos = []
                for repo in repos[:10]:  # Limit to first 10 repos to avoid rate limits
                    try:
                        analysis = await self.get_repository_details(username, repo["name"])
                        analyzed_repos.append(analysis)
                        # Rate limiting
                        await asyncio.sleep(1)
                    except Exception as e:
                        self.logger.warning(f"Failed to analyze repo {repo['name']}: {e}")
                        continue
                
                return analyzed_repos
                
        except Exception as e:
            self.logger.error(f"Error analyzing user repositories for {username}: {e}")
            raise e
    
    async def extract_dependencies(self, owner: str, repo: str) -> Dict[str, List[str]]:
        """Extract dependencies from various package files"""
        dependencies = {
            "npm": [],
            "python": [],
            "go": [],
            "maven": [],
            "gradle": [],
            "composer": [],
            "cargo": []
        }
        
        try:
            async with aiohttp.ClientSession() as session:
                # Check for package.json (Node.js)
                package_json = await self._get_file_content(session, owner, repo, "package.json")
                if package_json:
                    dependencies["npm"] = self._parse_package_json(package_json)
                
                # Check for requirements.txt (Python)
                requirements = await self._get_file_content(session, owner, repo, "requirements.txt")
                if requirements:
                    dependencies["python"] = self._parse_requirements_txt(requirements)
                
                # Check for go.mod (Go)
                go_mod = await self._get_file_content(session, owner, repo, "go.mod")
                if go_mod:
                    dependencies["go"] = self._parse_go_mod(go_mod)
                
                # Check for pom.xml (Maven)
                pom_xml = await self._get_file_content(session, owner, repo, "pom.xml")
                if pom_xml:
                    dependencies["maven"] = self._parse_pom_xml(pom_xml)
                
                return {k: v for k, v in dependencies.items() if v}  # Return only non-empty lists
                
        except Exception as e:
            self.logger.error(f"Error extracting dependencies for {owner}/{repo}: {e}")
            return dependencies
    
    async def _get_repo_info(self, session: aiohttp.ClientSession, owner: str, repo: str) -> Dict[str, Any]:
        """Get basic repository information"""
        url = f"{self.api_url}/repos/{owner}/{repo}"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                return await response.json()
            else:
                raise Exception(f"GitHub API error: {response.status}")
    
    async def _get_repo_languages(self, session: aiohttp.ClientSession, owner: str, repo: str) -> Dict[str, int]:
        """Get repository languages and their byte counts"""
        url = f"{self.api_url}/repos/{owner}/{repo}/languages"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                return await response.json()
            else:
                return {}
    
    async def _get_readme_content(self, session: aiohttp.ClientSession, owner: str, repo: str) -> str:
        """Get README content"""
        url = f"{self.api_url}/repos/{owner}/{repo}/readme"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                readme_data = await response.json()
                if readme_data.get("content"):
                    import base64
                    content = base64.b64decode(readme_data["content"]).decode("utf-8")
                    return content
            return ""
    
    async def _get_repo_structure(self, session: aiohttp.ClientSession, owner: str, repo: str) -> List[Dict[str, Any]]:
        """Get repository file structure"""
        url = f"{self.api_url}/repos/{owner}/{repo}/contents"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                return await response.json()
            else:
                return []
    
    async def _get_recent_commits(self, session: aiohttp.ClientSession, owner: str, repo: str, limit: int = 10) -> List[Dict[str, Any]]:
        """Get recent commits"""
        url = f"{self.api_url}/repos/{owner}/{repo}/commits?per_page={limit}"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                return await response.json()
            else:
                return []
    
    async def _get_user_repositories(self, session: aiohttp.ClientSession, username: str) -> List[Dict[str, Any]]:
        """Get user's public repositories"""
        url = f"{self.api_url}/users/{username}/repos?type=public&sort=updated&per_page=50"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                return await response.json()
            else:
                return []
    
    async def _get_file_content(self, session: aiohttp.ClientSession, owner: str, repo: str, file_path: str) -> Optional[str]:
        """Get content of a specific file"""
        url = f"{self.api_url}/repos/{owner}/{repo}/contents/{file_path}"
        async with session.get(url, headers=self.headers) as response:
            if response.status == 200:
                file_data = await response.json()
                if file_data.get("content"):
                    import base64
                    content = base64.b64decode(file_data["content"]).decode("utf-8")
                    return content
            return None
    
    def _parse_package_json(self, content: str) -> List[str]:
        """Parse package.json dependencies"""
        try:
            import json
            data = json.loads(content)
            deps = []
            if "dependencies" in data:
                deps.extend(list(data["dependencies"].keys()))
            if "devDependencies" in data:
                deps.extend(list(data["devDependencies"].keys()))
            return deps
        except:
            return []
    
    def _parse_requirements_txt(self, content: str) -> List[str]:
        """Parse requirements.txt dependencies"""
        try:
            lines = content.split("\n")
            deps = []
            for line in lines:
                line = line.strip()
                if line and not line.startswith("#"):
                    # Extract package name (before any version specifiers)
                    package = line.split("==")[0].split(">=")[0].split("<=")[0].split("~=")[0].strip()
                    if package:
                        deps.append(package)
            return deps
        except:
            return []
    
    def _parse_go_mod(self, content: str) -> List[str]:
        """Parse go.mod dependencies"""
        try:
            lines = content.split("\n")
            deps = []
            in_require_block = False
            
            for line in lines:
                line = line.strip()
                if line.startswith("require ("):
                    in_require_block = True
                    continue
                elif line == ")" and in_require_block:
                    in_require_block = False
                    continue
                elif in_require_block or line.startswith("require "):
                    if not line.startswith("//") and line:
                        # Extract module name
                        parts = line.replace("require ", "").split()
                        if parts:
                            deps.append(parts[0])
            return deps
        except:
            return []
    
    def _parse_pom_xml(self, content: str) -> List[str]:
        """Parse pom.xml dependencies (basic parsing)"""
        try:
            import re
            # Simple regex to find artifactId in dependencies
            pattern = r'<artifactId>([^<]+)</artifactId>'
            matches = re.findall(pattern, content)
            return matches
        except:
            return []
