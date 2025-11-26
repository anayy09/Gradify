from typing import List, Dict, Any, Optional
import json
import logging
from services.litellm_client import LiteLLMClient
from services.github_service import GitHubService


class ProjectAnalyzer:
    """Project recommendation and analysis engine"""
    
    def __init__(self):
        self.llm_client = LiteLLMClient()
        self.github_service = GitHubService()
        self.logger = logging.getLogger(__name__)
    
    async def analyze_repository(self, github_url: str) -> Dict[str, Any]:
        """
        Comprehensive repository analysis:
        1. Extract repository metadata and statistics
        2. Analyze README.md for project description
        3. Examine code structure and technology stack
        4. Assess project complexity and learning value
        5. Generate skill-based recommendations
        """
        try:
            # Parse GitHub URL to get owner and repo
            owner, repo = self._parse_github_url(github_url)
            
            # Get repository data from GitHub
            repo_data = await self.github_service.get_repository_details(owner, repo)
            
            # Analyze technology stack
            tech_stack = await self._analyze_technology_stack(repo_data)
            
            # Assess project complexity
            complexity = await self._calculate_complexity_score(repo_data, tech_stack)
            
            # Determine skill requirements
            skills = await self._extract_skill_requirements(repo_data, tech_stack)
            
            # Generate learning value assessment
            learning_value = await self._assess_learning_value(repo_data, tech_stack, complexity)
            
            # Generate project recommendations
            recommendations = await self._generate_project_insights(
                repo_data, tech_stack, complexity, skills, learning_value
            )
            
            return {
                "repository_url": github_url,
                "basic_info": {
                    "name": repo_data["info"].get("name", ""),
                    "description": repo_data["info"].get("description", ""),
                    "stars": repo_data["info"].get("stargazers_count", 0),
                    "forks": repo_data["info"].get("forks_count", 0),
                    "language": repo_data["info"].get("language", ""),
                    "created_at": repo_data["info"].get("created_at", ""),
                    "updated_at": repo_data["info"].get("updated_at", "")
                },
                "tech_stack": tech_stack,
                "complexity_analysis": complexity,
                "required_skills": skills,
                "learning_value": learning_value,
                "recommendations": recommendations,
                "analysis_timestamp": repo_data.get("analysis_timestamp")
            }
            
        except Exception as e:
            self.logger.error(f"Error analyzing repository {github_url}: {e}")
            raise e
    
    async def recommend_projects(
        self, 
        user_skills: List[str], 
        learning_goals: List[str],
        experience_level: str = "intermediate"
    ) -> List[Dict[str, Any]]:
        """Generate personalized project recommendations"""
        try:
            # Generate project recommendations using LLM
            recommendations = await self._generate_project_recommendations(
                user_skills, learning_goals, experience_level
            )
            
            # Enhance recommendations with real project examples
            enhanced_recommendations = []
            for rec in recommendations:
                enhanced_rec = await self._enhance_recommendation_with_examples(rec)
                enhanced_recommendations.append(enhanced_rec)
            
            return enhanced_recommendations
            
        except Exception as e:
            self.logger.error(f"Error generating project recommendations: {e}")
            return []
    
    async def analyze_user_projects(self, github_username: str) -> Dict[str, Any]:
        """Analyze all projects in a user's GitHub profile"""
        try:
            # Get user repositories
            user_repos = await self.github_service.analyze_user_repositories(github_username)
            
            # Analyze skill progression
            skill_analysis = await self._analyze_skill_progression(user_repos)
            
            # Generate portfolio recommendations
            portfolio_recommendations = await self._generate_portfolio_recommendations(
                user_repos, skill_analysis
            )
            
            return {
                "username": github_username,
                "total_repositories": len(user_repos),
                "skill_analysis": skill_analysis,
                "portfolio_summary": {
                    "languages_used": skill_analysis.get("languages", []),
                    "frameworks_used": skill_analysis.get("frameworks", []),
                    "project_types": skill_analysis.get("project_types", []),
                    "complexity_distribution": skill_analysis.get("complexity_distribution", {})
                },
                "recommendations": portfolio_recommendations,
                "next_steps": await self._generate_next_steps(skill_analysis)
            }
            
        except Exception as e:
            self.logger.error(f"Error analyzing user projects for {github_username}: {e}")
            return {}
    
    async def get_trending_technologies(self) -> Dict[str, Any]:
        """Get current trending technologies and frameworks"""
        try:
            # This would typically fetch from multiple sources
            # For now, we'll use LLM knowledge combined with some real data
            trending_analysis = await self._analyze_technology_trends()
            
            return {
                "trending_languages": trending_analysis.get("languages", []),
                "trending_frameworks": trending_analysis.get("frameworks", []),
                "emerging_technologies": trending_analysis.get("emerging", []),
                "declining_technologies": trending_analysis.get("declining", []),
                "recommendations_by_category": {
                    "web_development": trending_analysis.get("web_dev", []),
                    "mobile_development": trending_analysis.get("mobile_dev", []),
                    "data_science": trending_analysis.get("data_science", []),
                    "ai_ml": trending_analysis.get("ai_ml", []),
                    "devops": trending_analysis.get("devops", [])
                },
                "learning_priorities": trending_analysis.get("priorities", []),
                "analysis_date": "2025-01-24"
            }
            
        except Exception as e:
            self.logger.error(f"Error getting trending technologies: {e}")
            return {}
    
    def _parse_github_url(self, github_url: str) -> tuple:
        """Parse GitHub URL to extract owner and repository name"""
        try:
            # Handle various GitHub URL formats
            url = github_url.replace("https://github.com/", "").replace("http://github.com/", "")
            if url.endswith("/"):
                url = url[:-1]
            if url.endswith(".git"):
                url = url[:-4]
            
            parts = url.split("/")
            if len(parts) >= 2:
                return parts[0], parts[1]
            else:
                raise ValueError("Invalid GitHub URL format")
                
        except Exception as e:
            self.logger.error(f"Error parsing GitHub URL {github_url}: {e}")
            raise e
    
    async def _analyze_technology_stack(self, repo_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze technology stack from repository data"""
        try:
            # Extract languages from GitHub API
            languages = repo_data.get("languages", {})
            
            # Extract dependencies
            dependencies = await self.github_service.extract_dependencies(
                repo_data["info"]["owner"]["login"],
                repo_data["info"]["name"]
            )
            
            # Analyze README and code structure with LLM
            readme_content = repo_data.get("readme", "")
            tech_analysis = await self._llm_tech_analysis(readme_content, dependencies)
            
            return {
                "languages": languages,
                "primary_language": max(languages.items(), key=lambda x: x[1])[0] if languages else "Unknown",
                "dependencies": dependencies,
                "frameworks": tech_analysis.get("frameworks", []),
                "databases": tech_analysis.get("databases", []),
                "tools": tech_analysis.get("tools", []),
                "deployment_platforms": tech_analysis.get("deployment", []),
                "architecture_patterns": tech_analysis.get("patterns", [])
            }
            
        except Exception as e:
            self.logger.error(f"Error analyzing technology stack: {e}")
            return {
                "languages": {},
                "primary_language": "Unknown",
                "dependencies": {},
                "frameworks": [],
                "databases": [],
                "tools": [],
                "deployment_platforms": [],
                "architecture_patterns": []
            }
    
    async def _llm_tech_analysis(
        self, 
        readme_content: str, 
        dependencies: Dict[str, List[str]]
    ) -> Dict[str, Any]:
        """Use LLM to analyze technology stack from README and dependencies"""
        
        prompt = f"""
        Analyze this project's technology stack based on README and dependencies:
        
        README Content: {readme_content[:3000]}
        Dependencies: {json.dumps(dependencies, indent=2)}
        
        Extract and categorize in JSON format:
        {{
            "frameworks": ["list of frameworks used"],
            "databases": ["list of databases used"],
            "tools": ["list of development tools"],
            "deployment": ["list of deployment platforms"],
            "patterns": ["list of architecture patterns"],
            "category": "web_app|mobile_app|library|tool|data_science|ai_ml|game|other"
        }}
        
        Focus on identifying specific technologies and their purposes.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert at analyzing software projects and technology stacks."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.3)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error in LLM tech analysis: {e}")
            return {
                "frameworks": [],
                "databases": [],
                "tools": [],
                "deployment": [],
                "patterns": [],
                "category": "other"
            }
    
    async def _calculate_complexity_score(
        self, 
        repo_data: Dict[str, Any], 
        tech_stack: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Calculate project complexity score"""
        try:
            complexity_factors = {
                "code_size": 0,
                "language_diversity": 0,
                "dependency_count": 0,
                "file_structure": 0,
                "architecture": 0
            }
            
            # Code size factor (based on repository size)
            size_kb = repo_data["info"].get("size", 0)
            if size_kb > 10000:  # > 10MB
                complexity_factors["code_size"] = 8
            elif size_kb > 1000:  # > 1MB
                complexity_factors["code_size"] = 6
            elif size_kb > 100:   # > 100KB
                complexity_factors["code_size"] = 4
            else:
                complexity_factors["code_size"] = 2
            
            # Language diversity
            language_count = len(tech_stack.get("languages", {}))
            complexity_factors["language_diversity"] = min(language_count * 2, 10)
            
            # Dependency count
            total_deps = sum(len(deps) for deps in tech_stack.get("dependencies", {}).values())
            complexity_factors["dependency_count"] = min(total_deps // 5, 10)
            
            # File structure complexity (based on repo structure)
            structure = repo_data.get("structure", [])
            folder_count = len([item for item in structure if item.get("type") == "dir"])
            complexity_factors["file_structure"] = min(folder_count, 10)
            
            # Architecture complexity (based on frameworks and patterns)
            framework_count = len(tech_stack.get("frameworks", []))
            pattern_count = len(tech_stack.get("patterns", []))
            complexity_factors["architecture"] = min((framework_count + pattern_count) * 2, 10)
            
            # Calculate overall score
            overall_score = sum(complexity_factors.values()) / len(complexity_factors)
            
            return {
                "overall_score": round(overall_score, 1),
                "factors": complexity_factors,
                "level": self._complexity_level(overall_score),
                "explanation": self._complexity_explanation(complexity_factors)
            }
            
        except Exception as e:
            self.logger.error(f"Error calculating complexity score: {e}")
            return {
                "overall_score": 5.0,
                "factors": {},
                "level": "medium",
                "explanation": "Unable to calculate complexity"
            }
    
    async def _extract_skill_requirements(
        self, 
        repo_data: Dict[str, Any], 
        tech_stack: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Extract skill requirements for the project"""
        try:
            required_skills = {
                "programming_languages": list(tech_stack.get("languages", {}).keys()),
                "frameworks": tech_stack.get("frameworks", []),
                "databases": tech_stack.get("databases", []),
                "tools": tech_stack.get("tools", []),
                "concepts": [],
                "experience_level": "intermediate"
            }
            
            # Use LLM to identify conceptual skills
            readme_content = repo_data.get("readme", "")
            conceptual_skills = await self._identify_conceptual_skills(readme_content, tech_stack)
            required_skills["concepts"] = conceptual_skills.get("concepts", [])
            required_skills["experience_level"] = conceptual_skills.get("experience_level", "intermediate")
            
            return required_skills
            
        except Exception as e:
            self.logger.error(f"Error extracting skill requirements: {e}")
            return {
                "programming_languages": [],
                "frameworks": [],
                "databases": [],
                "tools": [],
                "concepts": [],
                "experience_level": "intermediate"
            }
    
    async def _identify_conceptual_skills(
        self, 
        readme_content: str, 
        tech_stack: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Identify conceptual skills required using LLM"""
        
        prompt = f"""
        Based on this project description and technology stack, identify the conceptual skills required:
        
        Project Description: {readme_content[:2000]}
        Technology Stack: {json.dumps(tech_stack, indent=2)}
        
        Provide in JSON format:
        {{
            "concepts": ["list of programming concepts/patterns required"],
            "experience_level": "beginner|intermediate|advanced",
            "prerequisites": ["list of prerequisite knowledge"],
            "learning_curve": "easy|moderate|steep"
        }}
        
        Focus on programming concepts, design patterns, and domain knowledge.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert at identifying programming skills and concepts."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.3)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error identifying conceptual skills: {e}")
            return {
                "concepts": [],
                "experience_level": "intermediate",
                "prerequisites": [],
                "learning_curve": "moderate"
            }
    
    async def _assess_learning_value(
        self, 
        repo_data: Dict[str, Any], 
        tech_stack: Dict[str, Any], 
        complexity: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Assess the learning value of the project"""
        try:
            learning_factors = {
                "educational_concepts": 0,
                "modern_practices": 0,
                "documentation_quality": 0,
                "code_quality": 0,
                "real_world_application": 0
            }
            
            # Assess based on README quality and content
            readme_content = repo_data.get("readme", "")
            learning_assessment = await self._llm_learning_assessment(
                readme_content, tech_stack, complexity
            )
            
            return {
                "overall_score": learning_assessment.get("overall_score", 5),
                "factors": learning_assessment.get("factors", learning_factors),
                "strengths": learning_assessment.get("strengths", []),
                "learning_outcomes": learning_assessment.get("learning_outcomes", []),
                "target_audience": learning_assessment.get("target_audience", "intermediate"),
                "estimated_time": learning_assessment.get("estimated_time", "1-2 weeks")
            }
            
        except Exception as e:
            self.logger.error(f"Error assessing learning value: {e}")
            return {
                "overall_score": 5,
                "factors": {},
                "strengths": [],
                "learning_outcomes": [],
                "target_audience": "intermediate",
                "estimated_time": "1-2 weeks"
            }
    
    async def _llm_learning_assessment(
        self, 
        readme_content: str, 
        tech_stack: Dict[str, Any], 
        complexity: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Use LLM to assess learning value"""
        
        prompt = f"""
        Assess the learning value of this project for CS students:
        
        Project Description: {readme_content[:2000]}
        Technology Stack: {json.dumps(tech_stack, indent=2)[:1000]}
        Complexity: {json.dumps(complexity, indent=2)}
        
        Provide assessment in JSON format:
        {{
            "overall_score": <1-10>,
            "factors": {{
                "educational_concepts": <1-10>,
                "modern_practices": <1-10>,
                "documentation_quality": <1-10>,
                "code_quality": <1-10>,
                "real_world_application": <1-10>
            }},
            "strengths": ["list of learning strengths"],
            "learning_outcomes": ["list of what students will learn"],
            "target_audience": "beginner|intermediate|advanced",
            "estimated_time": "time to understand/build"
        }}
        
        Focus on educational value and practical skills development.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert educator assessing project learning value."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.4)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error in LLM learning assessment: {e}")
            return {
                "overall_score": 5,
                "factors": {
                    "educational_concepts": 5,
                    "modern_practices": 5,
                    "documentation_quality": 5,
                    "code_quality": 5,
                    "real_world_application": 5
                },
                "strengths": [],
                "learning_outcomes": [],
                "target_audience": "intermediate",
                "estimated_time": "1-2 weeks"
            }
    
    def _complexity_level(self, score: float) -> str:
        """Convert complexity score to level"""
        if score >= 8:
            return "very_high"
        elif score >= 6:
            return "high"
        elif score >= 4:
            return "medium"
        elif score >= 2:
            return "low"
        else:
            return "very_low"
    
    def _complexity_explanation(self, factors: Dict[str, float]) -> str:
        """Generate explanation for complexity score"""
        high_factors = [k for k, v in factors.items() if v >= 7]
        if high_factors:
            return f"High complexity due to: {', '.join(high_factors)}"
        else:
            return "Moderate complexity suitable for learning"
    
    async def _generate_project_insights(
        self, 
        repo_data: Dict[str, Any], 
        tech_stack: Dict[str, Any], 
        complexity: Dict[str, Any], 
        skills: Dict[str, Any], 
        learning_value: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate comprehensive project insights and recommendations"""
        
        context = {
            "tech_stack": tech_stack,
            "complexity": complexity,
            "skills": skills,
            "learning_value": learning_value
        }
        
        prompt = f"""
        Provide comprehensive insights and recommendations for this project:
        
        Analysis Context: {json.dumps(context, indent=2)[:3000]}
        
        Generate insights in JSON format:
        {{
            "key_insights": ["list of key insights about the project"],
            "strengths": ["project strengths"],
            "areas_for_improvement": ["potential improvements"],
            "learning_path": ["step-by-step learning recommendations"],
            "similar_projects": ["suggestions for similar projects to explore"],
            "next_level_projects": ["projects to tackle after mastering this one"],
            "career_relevance": "how this project relates to career development"
        }}
        
        Provide actionable insights for CS students and developers.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert project advisor providing comprehensive insights."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.6, max_tokens=2000)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error generating project insights: {e}")
            return {
                "key_insights": [],
                "strengths": [],
                "areas_for_improvement": [],
                "learning_path": [],
                "similar_projects": [],
                "next_level_projects": [],
                "career_relevance": ""
            }
    
    async def _generate_project_recommendations(
        self, 
        user_skills: List[str], 
        learning_goals: List[str], 
        experience_level: str
    ) -> List[Dict[str, Any]]:
        """Generate personalized project recommendations using LLM"""
        
        prompt = f"""
        Generate 5 personalized project recommendations for a CS student:
        
        Current Skills: {user_skills}
        Learning Goals: {learning_goals}
        Experience Level: {experience_level}
        
        For each project, provide:
        {{
            "title": "Project name",
            "description": "Detailed project description",
            "learning_objectives": ["what the student will learn"],
            "technology_stack": ["technologies to use"],
            "estimated_duration": "time to complete",
            "difficulty_level": <1-10>,
            "step_by_step_guide": ["high-level implementation steps"],
            "resources": ["helpful resources and tutorials"],
            "portfolio_value": <1-10>,
            "industry_relevance": "how relevant to current industry trends"
        }}
        
        Focus on projects that bridge current skills with learning goals.
        Respond with a JSON array of 5 project recommendations.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert project advisor for CS students."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.7, max_tokens=4000)
            recommendations = json.loads(response)
            return recommendations if isinstance(recommendations, list) else []
        except Exception as e:
            self.logger.error(f"Error generating project recommendations: {e}")
            return []
    
    async def _enhance_recommendation_with_examples(self, recommendation: Dict[str, Any]) -> Dict[str, Any]:
        """Enhance recommendation with real project examples"""
        # This could fetch real GitHub repositories as examples
        # For now, we'll add some general enhancements
        
        recommendation["example_repositories"] = []
        recommendation["community_resources"] = []
        recommendation["deployment_options"] = []
        
        # You could implement actual GitHub search here
        return recommendation
    
    async def _analyze_skill_progression(self, user_repos: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze skill progression from user's repositories"""
        if not user_repos:
            return {}
        
        languages = {}
        frameworks = []
        project_types = []
        complexity_scores = []
        
        for repo in user_repos:
            # Extract languages
            repo_languages = repo.get("languages", {})
            for lang, bytes_count in repo_languages.items():
                languages[lang] = languages.get(lang, 0) + bytes_count
            
            # Extract other data from analysis
            # This would need the full analysis for each repo
        
        return {
            "languages": list(languages.keys()),
            "frameworks": frameworks,
            "project_types": project_types,
            "complexity_distribution": {
                "beginner": 0,
                "intermediate": 0,
                "advanced": 0
            },
            "progression_trend": "improving",  # This would be calculated
            "recommended_next_skills": []
        }
    
    async def _generate_portfolio_recommendations(
        self, 
        user_repos: List[Dict[str, Any]], 
        skill_analysis: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate portfolio improvement recommendations"""
        # Implementation would analyze the portfolio and suggest improvements
        return []
    
    async def _generate_next_steps(self, skill_analysis: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate next steps for skill development"""
        # Implementation would suggest next learning steps
        return []
    
    async def _analyze_technology_trends(self) -> Dict[str, Any]:
        """Analyze current technology trends using LLM knowledge"""
        
        prompt = """
        Provide current technology trends analysis for 2025:
        
        Analyze in JSON format:
        {
            "languages": ["trending programming languages"],
            "frameworks": ["trending frameworks"],
            "emerging": ["emerging technologies"],
            "declining": ["declining technologies"],
            "web_dev": ["web development trends"],
            "mobile_dev": ["mobile development trends"],
            "data_science": ["data science trends"],
            "ai_ml": ["AI/ML trends"],
            "devops": ["DevOps trends"],
            "priorities": ["top learning priorities for CS students"]
        }
        
        Focus on technologies relevant for CS students and recent graduates.
        """
        
        messages = [
            {"role": "system", "content": "You are an expert technology trend analyst."},
            {"role": "user", "content": prompt}
        ]
        
        try:
            response = await self.llm_client.generate_completion(messages, temperature=0.6)
            return json.loads(response)
        except Exception as e:
            self.logger.error(f"Error analyzing technology trends: {e}")
            return {
                "languages": [],
                "frameworks": [],
                "emerging": [],
                "declining": [],
                "web_dev": [],
                "mobile_dev": [],
                "data_science": [],
                "ai_ml": [],
                "devops": [],
                "priorities": []
            }
